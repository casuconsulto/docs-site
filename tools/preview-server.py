#!/usr/bin/env python3
"""Docs/wiki-face server for the box (the preview-docs/preview-wiki units).

The box has no node, so this stdlib-python server ports api/router.js
(home, project sections, prose manuals, generated code reference, wiki
signpost and branch/entry pages, /api/* json, ?format=txt/json twins,
static /assets). It is the serving process for both faces: the driver
stages it beside the dist tree as server_file, and the canonical
hostnames route to these units — a preview deploy of docs/wiki is a
canonical content change. Keep its rendered copy in sync with api/*.js.

Prefix-aware per docs/preview-environment.md (trackist repo): canonical
/docs on preview.casuconsulto.click, legacy /preview/docs on
cloud.casuconsulto.click. The docs.preview.casuconsulto.click vhost is
root-shaped (--host-prefix docs.preview.casuconsulto.click=, empty
prefix): / serves the manual with root-relative links, and /docs/...
still resolves on that host because the ssr preview_origin points at
https://docs.preview.casuconsulto.click/docs. Root-relative links are
rewritten under the prefix; og:url stays canonical. The server sends
x-robots-tag: noindex, nofollow; caddy strips it on canonical hosts.

Usage: preview-server.py --root <staged dist> --port 8011
       [--mode docs|wiki]
       [--prefix /docs] [--prefix /preview/docs]
       [--host-prefix docs.preview.casuconsulto.click=]

--mode wiki serves the living-wiki face (port of api/_wiki.js:
home, /<branch>/, /entry/<id>/, same json/txt twins and
/api/wiki.json) from content/wiki.json, the explorer-dataset
snapshot generated 2026-11-23. The explorer itself keeps its own
preview label (explorer.preview.casuconsulto.click).
"""

import argparse
import html
import json
import mimetypes
import os
import re
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qs, unquote, urlparse

BASE_URL = "https://docs.casuconsulto.click"
WIKI_URL = "https://wiki.casuconsulto.click"


def esc(value):
    """Escape text for html, mirroring api/_lib esc()."""
    return (str("" if value is None else value)
            .replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
            .replace('"', "&quot;"))


def inline(text):
    """Inline markdown on escaped text: code, evidence footnotes
    ([[01.2]](/path#anchor) -> superscript marker, mirroring api/_lib),
    links, bold, italic."""
    stash = []

    def keep(m):
        """Stash a code span so later inline passes leave it alone."""
        stash.append("<code>%s</code>" % m.group(1))
        return "\x00%d\x00" % (len(stash) - 1)

    out = re.sub(r"`([^`]+)`", keep, text)
    out = re.sub(r"\[\[([0-9]+\.[0-9]+)\]\]\((/[^)\s]*)\)",
                 r'<sup class="fn"><a href="\2">[\1]</a></sup>', out)
    out = re.sub(r"\[([^\]]+)\]\((https?:[^)\s]+|/[^)\s]*|#[^)\s]*)\)",
                 r'<a href="\2">\1</a>', out)
    out = re.sub(r"\*\*([^*]+)\*\*", r"<strong>\1</strong>", out)
    out = re.sub(r"(^|[^*])\*([^*\n]+)\*", r"\1<em>\2</em>", out)
    return re.sub(r"\x00(\d+)\x00", lambda m: stash[int(m.group(1))], out)


def render_markdown(md):
    """Port of api/_lib renderMarkdown: headings, fences, tables, flat
    lists, blockquotes, rules, paragraphs."""
    lines = str(md or "").replace("\r\n", "\n").split("\n")
    out, i = [], 0

    def is_table_sep(s):
        """True for a markdown table separator row (|---|---|)."""
        return bool(re.match(r"^\s*\|?[\s:|-]+\|?\s*$", s)) and "-" in s

    while i < len(lines):
        line = lines[i]
        if line.startswith("```"):
            buf, i = [], i + 1
            while i < len(lines) and not lines[i].startswith("```"):
                buf.append(lines[i]); i += 1
            i += 1
            out.append("<pre><code>%s</code></pre>" % esc("\n".join(buf)))
        elif re.match(r"^#{1,6}\s", line):
            level = len(re.match(r"^#+", line).group(0))
            text = re.sub(r"^#+\s*", "", line)
            hid = re.sub(r"^-|-$", "", re.sub(r"[^a-z0-9]+", "-", text.lower()))
            out.append('<h%d id="%s">%s</h%d>' % (level, esc(hid), inline(esc(text)), level))
            i += 1
        elif re.match(r"^\s*(-{3,}|\*{3,})\s*$", line):
            out.append("<hr>"); i += 1
        elif re.match(r"^\s*\|", line) and i + 1 < len(lines) and is_table_sep(lines[i + 1]):
            cells = lambda s: [c.strip() for c in re.sub(r"^\||\|$", "", s.strip()).split("|")]
            head, i, rows = cells(line), i + 2, []
            while i < len(lines) and re.match(r"^\s*\|", lines[i]):
                rows.append(cells(lines[i])); i += 1
            out.append('<div class="tablewrap"><table><thead><tr>'
                       + "".join("<th>%s</th>" % inline(esc(c)) for c in head)
                       + "</tr></thead><tbody>"
                       + "".join("<tr>" + "".join("<td>%s</td>" % inline(esc(c)) for c in r) + "</tr>" for r in rows)
                       + "</tbody></table></div>")
        elif re.match(r"^\s*([-*+]|\d+[.)])\s+", line):
            ordered = bool(re.match(r"^\s*\d", line))
            items = []
            while i < len(lines) and re.match(r"^\s*([-*+]|\d+[.)])\s+", lines[i]):
                items.append(re.sub(r"^\s*([-*+]|\d+[.)])\s+", "", lines[i])); i += 1
            tag = "ol" if ordered else "ul"
            out.append("<%s>%s</%s>" % (tag, "".join("<li>%s</li>" % inline(esc(t)) for t in items), tag))
        elif re.match(r"^\s*>\s?", line):
            buf = []
            while i < len(lines) and re.match(r"^\s*>\s?", lines[i]):
                buf.append(re.sub(r"^\s*>\s?", "", lines[i])); i += 1
            out.append("<blockquote>%s</blockquote>" % inline(esc(" ".join(buf))))
        elif not line.strip():
            i += 1
        else:
            buf, i = [line.strip()], i + 1
            while i < len(lines) and lines[i].strip() and not re.match(
                    r"^(#{1,6}\s|```|\s*([-*+]|\d+[.)])\s+|\s*>|\s*\|)", lines[i]):
                buf.append(lines[i].strip()); i += 1
            out.append("<p>%s</p>" % inline(esc(" ".join(buf))))
    return "\n".join(out)


def markdown_to_text(md):
    """Port of api/_lib markdownToText for the txt twin."""
    out = re.sub(r"\[\[([0-9]+\.[0-9]+)\]\]\(([^)]+)\)", r"[\1] (\2)", str(md or ""))
    out = re.sub(r"\[([^\]]+)\]\(([^)]+)\)", r"\1 (\2)", out)
    out = re.sub(r"\*\*([^*]+)\*\*", r"\1", out)
    return re.sub(r"`([^`]+)`", r"\1", out)


class Store:
    """Manifest + wiki + generated docs + prose, read from the staged root."""

    def __init__(self, root):
        """Load manifest, wiki snapshot, and generated docs from root."""
        self.root = root
        with open(os.path.join(root, "manifest.json")) as f:
            self.manifest = json.load(f)
        with open(os.path.join(root, "content", "wiki.json")) as f:
            self.wiki = json.load(f)
        self.generated = {}
        for slug in ("gigglebitch-core", "docs-site"):
            p = os.path.join(root, "content", "generated", slug + ".json")
            if os.path.exists(p):
                with open(p) as f:
                    self.generated[slug] = json.load(f)

    def project(self, slug):
        """Manifest entry for slug, or None."""
        return next((p for p in self.manifest["projects"] if p["slug"] == slug), None)

    def prose_for(self, project, file=None):
        """Prose payload for a project: single file, or one manual from
        a prose directory with sibling titles for the nav."""
        if not project.get("prose"):
            return None
        rel = re.sub(r"^content/", "", project["prose"])
        try:
            if rel.endswith("/"):
                d = os.path.join(self.root, "content", rel)
                files = sorted(f for f in os.listdir(d) if f.endswith(".md"))
                wanted = file if file in files else (project.get("proseIndex") or files[0])
                titles = {}
                for name in files:
                    with open(os.path.join(d, name)) as f:
                        h1 = re.search(r"^#\s+(.+)$", f.read(512), re.M)
                    if h1:
                        titles[name] = h1.group(1).strip()
                with open(os.path.join(d, wanted)) as f:
                    return {"markdown": f.read(), "files": files,
                            "titles": titles, "file": wanted}
            with open(os.path.join(self.root, "content", rel)) as f:
                return {"markdown": f.read(), "files": [], "file": None}
        except OSError as err:
            return {"markdown": "prose declared at `%s` but unreadable: %s" % (project["prose"], err),
                    "files": [], "file": None}


def layout(page, prefix):
    """Port of api/_lib layout for the docs face, prefix-aware links,
    canonical og:url on production."""
    title = ("docs.casuconsulto.click — the operators manual"
             if page["title"] == "the operators manual"
             else "%s — docs.casuconsulto.click" % page["title"])
    desc = page.get("description") or "the operators manual for oz's cognitive/operational ecosystem."
    url = BASE_URL + page.get("path", "/")
    sep = "&" if "?" in page.get("path", "") else "?"
    p = prefix
    body = page["bodyHtml"].replace('href="/', 'href="%s/' % p)
    return """<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>%s</title>
<meta name="description" content="%s">
<meta property="og:type" content="website">
<meta property="og:url" content="%s">
<meta property="og:site_name" content="docs.casuconsulto.click">
<meta property="og:title" content="%s">
<meta property="og:description" content="%s">
<meta property="og:image" content="%s/assets/og-image.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="docs.casuconsulto.click — operators manual, glitch halftone in neon green pink and cyan on black">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="%s">
<meta name="twitter:description" content="%s">
<meta name="twitter:image" content="%s/assets/og-image.png">
<meta name="theme-color" content="#07080a">
<link rel="canonical" href="%s">
<link rel="icon" type="image/png" href="%s/assets/apple-touch-icon.png">
<link rel="manifest" href="%s/assets/manifest.webmanifest">
<link rel="alternate" type="application/json" href="%s%s%sformat=json" title="this page as json">
<link rel="alternate" type="text/plain" href="%s%s%sformat=txt" title="this page as plain text">
<link rel="alternate" type="application/json" href="%s/api/manifest.json" title="projects manifest">
<link rel="apple-touch-icon" href="%s/assets/apple-touch-icon.png">
<link rel="stylesheet" href="%s/assets/site.css">
</head>
<body>
<div class="scanlines" aria-hidden="true"></div>
<header class="topbar">
<a class="brand" href="%s/">docs<span class="dot">.</span>casuconsulto<span class="dot">.</span>click</a>
<nav>
<a href="%s/">manual</a>
<a href="%s/">wiki.casuconsulto.click</a>
<a href="%s/api/manifest.json">manifest.json</a>
</nav>
</header>
<main>
%s
</main>
<footer>
<p>the operators manual — server-rendered, js is only an enhancement.
this page as <a href="%s%s%sformat=json">json</a> ·
<a href="%s%s%sformat=txt">txt</a> ·
<a href="%s/api/manifest.json">manifest</a> · <a href="%s/api/wiki.json">wiki index</a></p>
</footer>
<script src="%s/assets/enhance.js" defer></script>
</body>
</html>""" % (esc(title), esc(desc), esc(url), esc(title), esc(desc), BASE_URL,
              esc(title), esc(desc), BASE_URL,
              esc(url), p, p,
              p, page.get("path", "/"), sep, p, page.get("path", "/"), sep, p, p, p, p, p,
              WIKI_URL, p, body,
              p, page.get("path", "/"), sep, p, page.get("path", "/"), sep, p, p, p)



def layout_wiki(page, prefix):
    """Wiki-face layout: embed identity from casu.json wiki declaration."""
    title = ("wiki.casuconsulto.click — the living wiki"
             if page["title"] == "the living wiki"
             else "%s — wiki.casuconsulto.click" % page["title"])
    desc = page.get("description") or "the living wiki — personal, vibes-oriented documentation of oz's life."
    url = WIKI_URL + page.get("path", "/")
    sep = "&" if "?" in page.get("path", "") else "?"
    p = prefix
    body = page["bodyHtml"].replace('href="/', 'href="%s/' % p)
    return """<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>%s</title>
<meta name="description" content="%s">
<meta property="og:type" content="website">
<meta property="og:url" content="%s">
<meta property="og:site_name" content="wiki.casuconsulto.click">
<meta property="og:title" content="%s">
<meta property="og:description" content="%s">
<meta property="og:image" content="%s/assets/og-wiki.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="wiki.casuconsulto.click — the living wiki, glitch halftone in neon green pink and cyan on black">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="%s">
<meta name="twitter:description" content="%s">
<meta name="twitter:image" content="%s/assets/og-wiki.png">
<meta name="theme-color" content="#07080a">
<link rel="canonical" href="%s">
<link rel="icon" type="image/png" href="%s/assets/apple-touch-icon-wiki.png">
<link rel="manifest" href="%s/assets/manifest-wiki.webmanifest">
<link rel="alternate" type="application/json" href="%s%s%sformat=json" title="this page as json">
<link rel="alternate" type="text/plain" href="%s%s%sformat=txt" title="this page as plain text">
<link rel="alternate" type="application/json" href="%s/api/wiki.json" title="wiki index">
<link rel="apple-touch-icon" href="%s/assets/apple-touch-icon-wiki.png">
<link rel="stylesheet" href="%s/assets/site.css">
</head>
<body>
<div class="scanlines" aria-hidden="true"></div>
<header class="topbar">
<a class="brand" href="%s/">wiki<span class="dot">.</span>casuconsulto<span class="dot">.</span>click</a>
<nav>
<a href="%s/">the living wiki</a>
<a href="%s/">docs.casuconsulto.click</a>
<a href="%s/api/wiki.json">wiki.json</a>
</nav>
</header>
<main>
%s
</main>
<footer>
<p>the living wiki — server-rendered, js is only an enhancement.
this page as <a href="%s%s%sformat=json">json</a> ·
<a href="%s%s%sformat=txt">txt</a> ·
<a href="%s/api/wiki.json">wiki index</a></p>
</footer>
<script src="%s/assets/enhance.js" defer></script>
</body>
</html>""" % (esc(title), esc(desc), esc(url), esc(title), esc(desc), WIKI_URL,
              esc(title), esc(desc), WIKI_URL,
              esc(url), p, p,
              p, page.get("path", "/"), sep, p, page.get("path", "/"), sep, p,
              p, p,
              p, p, BASE_URL, p,
              body,
              p, page.get("path", "/"), sep, p, page.get("path", "/"), sep, p, p)


def docs_counterpart_html(store, branch_slug):
    """Port of api/_wiki docsCounterpartHtml."""
    projects = [pr for pr in store.manifest["projects"]
                if pr.get("wiki_slug") == branch_slug]
    if not projects:
        return ""
    items = "".join(
        '<li><a href="%s/projects/%s/">%s</a> — the operational version, over on docs</li>'
        % (BASE_URL, esc(pr.get("docs_slug") or pr["slug"]), esc(pr["name"]))
        for pr in projects)
    return ('<aside class="notice"><p class="kicker">meanwhile, in the engine room</p>'
            "<ul>%s</ul></aside>" % items)


def wiki_home_page(store):
    """Port of api/_wiki wikiHomePage."""
    wiki = store.wiki
    readable = sum(len(b["entries"]) for b in wiki["branches"])
    cards = "\n".join(
        '<article class="card" data-search="%s">\n<h3><a href="/%s/">%s</a></h3>\n'
        "<p>%d readable entries%s.</p>\n"
        '<p class="small"><code>%s</code></p>\n</article>'
        % (esc(b["name"].lower()), esc(b["slug"]), esc(b["name"]),
           len(b["entries"]),
           " of %s in the branch" % esc(b["count"]) if b.get("count", 0) > len(b["entries"]) else "",
           esc(b.get("path", "")))
        for b in wiki["branches"])
    body = """<p class="kicker">personal documentation, vibes division</p>
<h1>the living wiki</h1>
<p class="lede">this is the part of the manual that is not a manual. docs
is where the ecosystem explains how it runs; this is where oz explains
oz — motifs, night packets, hypotheses, the whole beautiful mess of a
life being documented while it's still being lived. no runbooks here.
runbooks are next door, wearing a tie.</p>
<p>%d branches, %d entries with full text.
this is a snapshot: the living-wiki explorer dataset generated
%s (source: %s),
copied here whole. the entries are oz's personal documentation as of
that date — motifs, night packets (overnight writing packets),
hypotheses — organized into branches. the journal branch is listed
with no readable entries; the snapshot carries none.</p>
<p class="small">machine-readable index:
<a href="/api/wiki.json">/api/wiki.json</a>. operational counterpart:
<a href="https://docs.casuconsulto.click/">docs.casuconsulto.click</a>.</p>
<label class="search">filter branches
<input id="section-search" type="search" placeholder="motifs, journal, identity…" autocomplete="section-search">
</label>
<div class="cards">
%s
</div>""" % (len(wiki["branches"]), readable,
             esc(wiki.get("generated") or "unknown"),
             esc(wiki.get("source") or "the living wiki"), cards)
    text = "\n".join(["the living wiki — wiki.casuconsulto.click", ""] +
                     ["- %s (/%s/) %d entries" % (b["name"], b["slug"], len(b["entries"]))
                      for b in wiki["branches"]])
    return {"title": "the living wiki",
            "description": "the living wiki — personal documentation of oz's life: motifs, night packets (overnight writing packets), hypotheses. a snapshot of the explorer dataset generated 2026-11-23: 19 branches, 208 entries with full text.",
            "path": "/", "bodyHtml": body, "text": text,
            "json": {"branches": [{"name": b["name"], "slug": b["slug"], "path": b.get("path"),
                                   "count": b.get("count"), "migrated": len(b["entries"])}
                                  for b in wiki["branches"]]}}


def wiki_branch_page(store, slug):
    """Port of api/_wiki wikiBranchPage."""
    branch = next((b for b in store.wiki["branches"] if b["slug"] == slug), None)
    if not branch:
        return None
    items = "\n".join(
        '<article class="card" data-search="%s">\n<h3><a href="/entry/%s/">%s</a></h3>\n'
        "<p>%s</p>\n"
        '<p class="small">%s%s</p>\n</article>'
        % (esc((e["title"] + " " + e.get("excerpt", "")).lower()[:300]),
           esc(e["id"]), esc(e["title"]), esc(e.get("excerpt", "")[:220]),
           esc(e.get("path", "")),
           " · " + esc(e["modified"]) if e.get("modified") else "")
        for e in branch["entries"])
    body = """<p class="kicker"><a href="/">the living wiki</a></p>
<h1>%s</h1>
<p class="lede">%d readable entries%s.</p>
%s
<label class="search">filter entries
<input id="section-search" type="search" placeholder="filter…" autocomplete="section-search">
</label>
<div class="cards">
%s
</div>""" % (esc(branch["name"]), len(branch["entries"]),
             " of %s in the branch" % esc(branch["count"])
             if branch.get("count", 0) > len(branch["entries"]) else "",
             docs_counterpart_html(store, slug),
             items or '<p>no readable entries in this branch in the snapshot.</p>')
    return {"title": "%s — the living wiki" % branch["name"],
            "description": "living wiki branch: %s, %d entries." % (branch["name"], len(branch["entries"])),
            "path": "/%s/" % slug, "bodyHtml": body,
            "text": "\n".join(["%s — /%s/" % (branch["name"], slug), ""] +
                              ["- %s (/entry/%s/)" % (e["title"], e["id"]) for e in branch["entries"]]),
            "json": {"branch": {"name": branch["name"], "slug": branch["slug"],
                                "path": branch.get("path"), "count": branch.get("count")},
                     "entries": [{"id": e["id"], "title": e["title"], "path": e.get("path"),
                                  "modified": e.get("modified")} for e in branch["entries"]]}}


def wiki_entry_page(store, entry_id):
    """Port of api/_wiki wikiEntryPage."""
    found = None
    for b in store.wiki["branches"]:
        for e in b["entries"]:
            if e["id"] == entry_id:
                found = (b, e)
                break
        if found:
            break
    if not found:
        return None
    branch, entry = found
    body = """<p class="kicker"><a href="/">the living wiki</a> / <a href="/%s/">%s</a></p>
<h1>%s</h1>
<p class="small"><code>%s</code>%s%s</p>
<section class="prose">%s</section>
%s""" % (esc(branch["slug"]), esc(branch["name"]), esc(entry["title"]),
         esc(entry.get("path", "")),
         " · modified " + esc(entry["modified"]) if entry.get("modified") else "",
         " · body truncated in source dataset" if entry.get("truncated") else "",
         render_markdown(entry.get("body", "")),
         docs_counterpart_html(store, branch["slug"]))
    return {"title": "%s — the living wiki" % entry["title"],
            "description": entry.get("excerpt", "")[:200],
            "path": "/entry/%s/" % entry_id, "bodyHtml": body,
            "text": "%s\n%s\n\n%s" % (entry["title"], entry.get("path", ""),
                                       markdown_to_text(entry.get("body", ""))),
            "json": {"branch": branch["name"], "entry": entry}}


def resolve_page_wiki(store, parts):
    """Wiki-face routing, mirroring api/router resolvePage mode=wiki."""
    if not parts:
        return wiki_home_page(store)
    if parts[0] == "entry" and len(parts) > 1:
        return wiki_entry_page(store, parts[1])
    if len(parts) == 1:
        return wiki_branch_page(store, parts[0])
    return None


def project_card(p):
    """Port of api/_home projectCard: one index card per project."""
    pending = p["status"] != "documented"
    badges = [] if pending else ['<span class="badge">documented</span>']
    if p.get("generated"):
        badges.append('<span class="badge code">generated code docs</span>')
    if p.get("live"):
        badges.append('<a class="badge live" href="%s">live ↗</a>' % esc(p["live"]))
    return ('<article class="card" data-search="%s">\n<h3><a href="/projects/%s/">%s</a></h3>\n'
            '<p>%s</p>\n<p class="badges">%s</p>\n</article>'
            % (esc((p["name"] + " " + p["description"]).lower()), esc(p["slug"]),
               esc(p["name"]), esc(p["description"]), " ".join(badges)))


def home_page(store):
    """Port of api/_home homePage."""
    all_p = store.manifest["projects"]
    documented = [p for p in all_p if p["status"] == "documented"]
    pending = [p for p in all_p if p["status"] != "documented"]
    branches = store.wiki["branches"]
    readable = sum(len(b["entries"]) for b in branches)
    body = """<p class="kicker">an interactive hitchhiker's guide to oz's life and cognitive/operational ecosystem</p>
<h1>the operators manual</h1>
<p class="lede">%s</p>
<p>here's the deal: oz (the human) builds an unreasonable number of
systems, often with tacitus (his ai agent), and
every one of them eventually needs explaining to somebody — future oz,
a collaborator, an agent waking up cold at 3am. this is where the
explaining lives, so nobody has to reverse-engineer a deploy script
from vibes and git blame. mechanism chapters written once, per-project
reference generated from manifests and docstrings so it can't rot,
prose hand-written in the house voice: seriously silly, because the
serious stuff goes down easier that way and because boring
documentation is documentation nobody reads, which is just a diary
with extra steps.</p>
<p>two sites, one system: this face (docs) is the operational story —
how the ecosystem runs. the personal story — motifs, night packets,
how oz runs — lives next door at
<a href="https://wiki.casuconsulto.click/">wiki.casuconsulto.click</a>.
sections cross-link both ways. family, not roommates.</p>
<label class="search">filter sections
<input id="section-search" type="search" placeholder="gigglebitch, irc, wake…" autocomplete="section-search">
</label>
<h2>projects</h2>
<div class="cards" id="project-cards">
%s
</div>
<h2>the other house</h2>
<article class="card" data-search="living wiki entries branches journal motifs identity personal vibes">
<h3><a href="https://wiki.casuconsulto.click/">the living wiki ↗</a></h3>
<p>%d branches, %d readable entries of
personal documentation — the vibes division, served as a snapshot of
the explorer dataset generated %s.
if docs is the engine room, the wiki is the captain's log.</p>
<p class="badges"><a class="badge live" href="https://wiki.casuconsulto.click/">browse ↗</a>
<a class="badge" href="/api/wiki.json">wiki index json</a></p>
</article>
<p class="small">machine-readable front door: <a href="/api/manifest.json">/api/manifest.json</a>.
every page on this site answers <code>?format=json</code> and <code>?format=txt</code>,
because dumb clients are clients too.</p>""" % (
        esc(store.manifest["site"]["description"]),
        "\n".join(project_card(p) for p in documented + pending),
        len(branches), readable, esc(store.wiki.get("generated") or "unknown"))
    text = "\n".join(
        ["the operators manual — docs.casuconsulto.click",
         store.manifest["site"]["description"], "", "projects:"]
        + ["- %s (/projects/%s/) %s" % (p["name"], p["slug"], p["description"])
           for p in all_p]
        + ["", "living wiki: /wiki/ — %d branches, %d readable entries" % (len(branches), readable),
           "manifest: /api/manifest.json"])
    return {"title": "the operators manual", "description": store.manifest["site"]["description"],
            "path": "/", "bodyHtml": body, "text": text,
            "json": {"site": store.manifest["site"], "projects": all_p,
                     "wiki": {"branches": len(branches), "readableEntries": readable}}}



def repo_html(repo):
    """Mirror of api/_project repoHtml: owner/repo refs link to github."""
    return re.sub(r"\b([a-z0-9-]+/[a-z0-9._-]+)",
                  r'<a href="https://github.com/\1"><code>\1</code></a>',
                  esc(repo), flags=re.I)

def project_page(store, slug, prose_file=None):
    """Port of api/_project projectPage."""
    p = store.project(slug)
    if not p:
        return None
    prose = store.prose_for(p, prose_file)
    generated = store.generated.get(slug)
    pending = p["status"] != "documented"
    meta = []
    if p.get("repo"):
        meta.append("<li>repo: %s</li>" % repo_html(p["repo"]))
    if p.get("live"):
        meta.append('<li>live: <a href="%s">%s</a></li>' % (esc(p["live"]), esc(p["live"])))
    if p.get("generated"):
        meta.append('<li>generated docs: <code>%s</code> — <a href="/projects/%s/code/">browse</a>'
                    ' · <a href="/api/generated/%s.json">json</a></li>'
                    % (esc(p["generated"]), esc(slug), esc(slug)))
    parts = ['<p class="kicker"><a href="/">manual</a> / projects</p>',
             "<h1>%s</h1>" % esc(p["name"]),
             '<p class="lede">%s</p>' % esc(p["description"])]
    parts.append('<ul class="meta">%s</ul>' % "".join(meta))
    if p.get("wiki_slug"):
        parts.append('<aside class="notice"><p class="kicker">the vibes version</p><p>this section '
                     'is the operational story. the personal one lives in the '
                     '<a href="https://wiki.casuconsulto.click/%s/">%s</a> branch of the living '
                     'wiki.</p></aside>'
                     % (esc(p["wiki_slug"]), esc(p["wiki_slug"].replace("-", " "))))
    if p.get("endpoints"):
        items = "".join('<li><a href="%s">%s</a> <code>%s</code></li>'
                        % (esc(e["url"]), esc(e["label"]), esc(e["url"])) for e in p["endpoints"])
        parts.append("<h2>endpoints &amp; surfaces</h2><ul>%s</ul>" % items)
    if prose:
        if prose["files"] and len(prose["files"]) >= 2:
            items = []
            for f in prose["files"]:
                label = prose.get("titles", {}).get(f) or \
                    f.replace(".md", "").replace("_", " ").lower()
                href = ("/projects/%s/" % p["slug"] if f == (p.get("proseIndex") or prose["files"][0])
                        else "/projects/%s/prose/%s" % (p["slug"], f))
                current = ' aria-current="page"' if f == prose["file"] else ""
                items.append('<li><a href="%s"%s>%s</a></li>' % (esc(href), current, esc(label)))
            parts.append('<nav class="prose-nav"><p class="kicker">manuals in this section</p>'
                         "<ul>%s</ul></nav>" % "".join(items))
        parts.append('<section class="prose">%s</section>' % render_markdown(prose["markdown"]))
    if generated:
        parts.append('<p class="notice">code reference generated from docstrings: %s modules, '
                     '%s symbols, %s documented — <a href="/projects/%s/code/">read it</a>.</p>'
                     % (generated["stats"]["modules"], generated["stats"]["symbols"],
                        generated["stats"]["documented"], esc(slug)))
    text = "\n".join(["%s — /projects/%s/" % (p["name"], slug), p["description"], "",
                      markdown_to_text(prose["markdown"]) if prose
                      else p["description"]])
    return {"title": p["name"], "description": p["description"],
            "path": ("/projects/%s/prose/%s" % (slug, prose_file)) if prose_file
                    else "/projects/%s/" % slug,
            "bodyHtml": "\n".join(parts), "text": text,
            "json": {"project": p, "proseFile": prose["file"] if prose else None,
                     "proseMarkdown": prose["markdown"] if prose else None,
                     "generated": generated["stats"] if generated else None}}


def code_page(store, slug):
    """Port of api/_project codePage (generated reference)."""
    p = store.project(slug)
    generated = store.generated.get(slug)
    if not p or not generated:
        return None
    mods = []
    for m in generated["modules"]:
        syms = []
        for s in m["symbols"]:
            doc = (render_markdown(s["doc"]) if s.get("doc") else
                   '<p class="small undocumented">undocumented — no docstring in source.</p>')
            syms.append('<div class="symbol">\n<h4><code>%s</code> <span class="badge">%s</span> '
                        '<span class="small">line %s</span></h4>\n%s\n</div>'
                        % (esc(s.get("signature") or s["name"]), esc(s["kind"]), esc(s["line"]), doc))
        mods.append('<section class="module"><h3><code>%s</code></h3>\n%s\n%s</section>'
                    % (esc(m["path"]), render_markdown(m["doc"]) if m.get("doc") else "",
                       "\n".join(syms)))
    body = ('<p class="kicker"><a href="/">manual</a> / <a href="/projects/%s/">%s</a> / code</p>\n'
            "<h1>%s — code reference</h1>\n"
            '<p class="lede">generated %s from docstrings in\n<code>%s</code> by '
            "<code>tools/extract_docs.py</code>:\n%s modules, %s symbols,\n%s documented. "
            "regenerate, don't hand-edit —\nthe source is the document.</p>\n"
            '<p class="small">raw: <a href="/api/generated/%s.json">/api/generated/%s.json</a></p>\n%s'
            % (esc(slug), esc(p["name"]), esc(p["name"]), esc(generated["generated"]),
               esc(generated["sourceRoot"]), generated["stats"]["modules"],
               generated["stats"]["symbols"], generated["stats"]["documented"],
               esc(slug), esc(slug), "\n".join(mods)))
    text_lines = ["%s code reference (generated %s)" % (p["name"], generated["generated"]), ""]
    for m in generated["modules"]:
        text_lines += ["## %s" % m["path"], m.get("doc") or ""]
        for s in m["symbols"]:
            text_lines += ["### %s" % (s.get("signature") or s["name"]),
                           s.get("doc") or "(undocumented)", ""]
    return {"title": "%s code reference" % p["name"],
            "description": "generated code documentation for %s, extracted from docstrings." % p["name"],
            "path": "/projects/%s/code/" % slug, "bodyHtml": body,
            "text": "\n".join(text_lines), "json": generated}


def wiki_signpost(parts):
    """Port of api/_wiki wikiSignpostPage."""
    target = WIKI_URL + "/" + "/".join(parts) + ("/" if parts else "")
    return {"title": "the wiki moved out",
            "description": "the living wiki lives at wiki.casuconsulto.click now — personal documentation, vibes division.",
            "path": "/wiki/" + "/".join(parts),
            "bodyHtml": ('<p class="kicker">two sites, one system</p>\n<h1>the wiki moved out</h1>\n'
                         '<p class="lede">docs is the operational manual — how the ecosystem runs.\n'
                         "the living wiki is the personal documentation — how oz runs, roughly,\n"
                         "on a good day. it has its own house now:</p>\n"
                         '<p><a href="%s">%s</a></p>\n'
                         "<p>same repo, same router, same data underneath. the two faces\n"
                         "cross-link: project sections here point at their wiki counterparts,\n"
                         "wiki branches point back at their operational versions. family, just\n"
                         "not roommates anymore.</p>" % (esc(target), esc(target))),
            "text": "the living wiki lives at %s" % target, "json": {"moved": target}}


def data_payload(store, parts):
    """Port of api/_data dataPayload."""
    if not parts:
        return None
    head = parts[0]
    arg = parts[1] if len(parts) > 1 else None
    if head == "manifest.json":
        return store.manifest
    if head == "projects" and arg:
        slug = re.sub(r"\.json$", "", arg)
        project = store.project(slug)
        if project:
            gen = store.generated.get(slug)
            return {"project": project, "generated": gen["stats"] if gen else None}
        return None
    if head == "generated" and arg:
        return store.generated.get(re.sub(r"\.json$", "", arg))
    if head == "wiki.json":
        wiki = store.wiki
        return {"generated": wiki.get("generated"), "source": wiki.get("source"),
                "stats": wiki.get("stats"),
                "branches": [{"name": b["name"], "slug": b["slug"], "path": b.get("path"),
                              "count": b.get("count"),
                              "entries": [{"id": e["id"], "title": e["title"],
                                           "path": e.get("path"), "modified": e.get("modified")}
                                          for e in b["entries"]]}
                             for b in wiki["branches"]]}
    if head == "wiki" and len(parts) > 2 and parts[1] == "entry":
        wanted = re.sub(r"\.json$", "", parts[2])
        for b in store.wiki["branches"]:
            for e in b["entries"]:
                if e["id"] == wanted:
                    return {"branch": b["name"], "entry": e}
        return None
    return None


def resolve_page(store, parts):
    """Docs-face routing, mirroring api/router resolvePage."""
    if not parts:
        return home_page(store)
    if parts[0] == "projects" and len(parts) > 1:
        if len(parts) > 2 and parts[2] == "code":
            return code_page(store, parts[1])
        if len(parts) > 3 and parts[2] == "prose":
            return project_page(store, parts[1], parts[3])
        if len(parts) == 2:
            return project_page(store, parts[1])
        return None
    if parts[0] == "wiki":
        return wiki_signpost(parts[1:])
    return None


def make_handler(store, prefixes, host_prefixes=None, mode="docs"):
    """Build the request handler bound to a store and url prefixes."""

    class Handler(BaseHTTPRequestHandler):
        """Request handler: token, assets, pages with json/txt twins."""

        protocol_version = "HTTP/1.1"

        def log_message(self, *args):
            """Silence per-request stderr logging."""
            pass

        def send_body(self, status, ctype, body):
            """Send a complete response (headers + body; HEAD: headers)."""
            data = body.encode("utf-8") if isinstance(body, str) else body
            self.send_response(status)
            self.send_header("Content-Type", ctype)
            self.send_header("Content-Length", str(len(data)))
            self.send_header("Cache-Control", "no-store")
            self.send_header("X-Robots-Tag", "noindex, nofollow")
            if self.command != "HEAD":
                self.end_headers()
                self.wfile.write(data)
            else:
                self.end_headers()

        def do_GET(self):
            """GET: route through handle_req."""
            self.handle_req()

        def do_HEAD(self):
            """HEAD: route through handle_req, body suppressed."""
            self.handle_req()

        def handle_req(self):
            """Route one request: deploy token, asset, page, or 404."""
            parsed = urlparse(self.path)
            raw = unquote(parsed.path)
            if raw == "/.deploy-token":
                # driver-minted proof-of-deployment nonce, served
                # root-shaped on the vhost regardless of prefix
                token_path = os.path.join(store.root, ".deploy-token")
                if os.path.isfile(token_path):
                    with open(token_path, "rb") as f:
                        return self.send_body(
                            200, "text/plain; charset=utf-8", f.read())
                return self.send_body(404, "text/plain; charset=utf-8",
                                      "not found\n")
            prefix = ""
            for cand in sorted(prefixes, key=len, reverse=True):
                if raw == cand or raw.startswith(cand + "/"):
                    prefix = cand
                    raw = raw[len(cand):] or "/"
                    break
            else:
                # root-shaped vhost (--host-prefix HOST=): no path
                # prefix to strip, links stay root-relative. Path
                # prefixes above win so /docs/... (the ssr
                # preview_origin) keeps working on the same host.
                host = (self.headers.get("Host") or "").split(":")[0].lower()
                if host_prefixes and host in host_prefixes:
                    prefix = host_prefixes[host]
                    if prefix and (raw == prefix
                                   or raw.startswith(prefix + "/")):
                        raw = raw[len(prefix):] or "/"
                elif prefixes:
                    return self.send_body(404, "text/plain; charset=utf-8", "not found\n")
            query = {k: v[0] for k, v in parse_qs(parsed.query).items()}
            if raw.startswith("/assets/"):
                return self.serve_asset(raw)
            path = "/" + "/".join(s for s in raw.split("/") if s)
            parts = [s for s in path.split("/") if s]
            if parts and parts[0] == "api":
                payload = data_payload(store, parts[1:])
                if payload is None:
                    return self.send_body(404, "application/json; charset=utf-8",
                                          json.dumps({"error": "unknown api route", "path": path}) + "\n")
                return self.send_body(200, "application/json; charset=utf-8",
                                      json.dumps(payload, indent=1, ensure_ascii=False) + "\n")
            page = (resolve_page_wiki(store, parts) if mode == "wiki"
                    else resolve_page(store, parts))
            status = 200
            if page is None:
                status = 404
                page = {"title": "not in the wiki" if mode == "wiki" else "not in the manual",
                        "description": "no such page in the living wiki." if mode == "wiki" else "no such page in the operators manual.",
                        "path": path,
                        "bodyHtml": ('<p class="kicker">404</p><h1>not in the manual</h1>\n'
                                     "<p><code>%s</code> isn't a section yet. the manual grows by\n"
                                     'manifest entry — <a href="/">back to the index</a>, or read\n'
                                     '<a href="/api/manifest.json">the manifest</a> to see what exists.</p>'
                                     % esc(path)),
                        "text": "404 not in the manual: %s\nindex: /  manifest: /api/manifest.json" % path,
                        "json": {"error": "not found", "path": path}}
            fmt = query.get("format")
            if fmt == "json":
                return self.send_body(status, "application/json; charset=utf-8",
                                      json.dumps(page["json"], indent=1, ensure_ascii=False) + "\n")
            if fmt == "txt":
                return self.send_body(status, "text/plain; charset=utf-8", page["text"] + "\n")
            render = layout_wiki if mode == "wiki" else layout
            return self.send_body(status, "text/html; charset=utf-8", render(page, prefix))

        def serve_asset(self, raw):
            """Serve a file under assets/ only; anything else 404s."""
            rel = os.path.normpath(raw.lstrip("/"))
            full = os.path.join(store.root, rel)
            if not full.startswith(os.path.join(store.root, "assets")) or not os.path.isfile(full):
                return self.send_body(404, "text/plain; charset=utf-8", "not found\n")
            ctype = mimetypes.guess_type(full)[0] or "application/octet-stream"
            if ctype.startswith("text/") or ctype in ("application/javascript",):
                ctype += "; charset=utf-8"
            with open(full, "rb") as f:
                return self.send_body(200, ctype, f.read())

    return Handler


def main():
    """Parse args, load the store, serve forever."""
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--root", required=True, help="staged docs-site root (dist)")
    ap.add_argument("--port", type=int, default=8011)
    ap.add_argument("--mode", choices=["docs", "wiki"], default="docs",
                    help="which face to serve (default docs)")
    ap.add_argument("--prefix", action="append", default=[],
                    help="url prefix to strip/re-add; repeatable")
    ap.add_argument("--host-prefix", action="append", default=[],
                    help="HOST=PREFIX root-shaped vhost (empty prefix "
                         "allowed); repeatable")
    args = ap.parse_args()
    host_prefixes = {}
    for item in args.host_prefix:
        if "=" not in item:
            ap.error("--host-prefix wants HOST=PREFIX, got %r" % item)
        host, prefix = item.split("=", 1)
        host_prefixes[host.lower()] = prefix.rstrip("/")
    store = Store(os.path.abspath(args.root))
    server = ThreadingHTTPServer(
        ("127.0.0.1", args.port),
        make_handler(store, args.prefix, host_prefixes, mode=args.mode))
    print("%s preview on 127.0.0.1:%d prefixes=%s hosts=%s"
          % (args.mode, args.port, args.prefix, host_prefixes), flush=True)
    server.serve_forever()


if __name__ == "__main__":
    main()
