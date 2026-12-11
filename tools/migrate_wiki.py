#!/usr/bin/env python3
"""migrate_wiki.py — copy the living wiki into content/wiki.json for SSR.

Source: ~/workspace/vercel-apps/living-wiki-explorer/data.json (the explorer's
generated dataset: 19 branches, 936 readable entries with full markdown
bodies, generated 2026-11-23 from the Google Drive living wiki).

This is a COPY, never a move: the explorer and its data stay exactly where
they are. The output keeps everything the docs site needs to server-render
the wiki section — branch index, per-branch entry listings, and full entry
pages — in one JSON file the router requires statically:

    {"generated": ..., "source": ..., "stats": {...},
     "branches": [{"id", "name", "slug", "path", "count",
                   "entries": [{"id", "title", "path", "modified",
                                "excerpt", "body", "truncated"}]}]}

Plates (images) and the journal branch (0 readable entries in the source)
are not migrated; that remainder is noted on the wiki index page. Re-running
this script refreshes the copy from whatever the explorer dataset holds.
"""

import json
import os
import re
import sys

SOURCE = os.path.expanduser(
    "~/workspace/vercel-apps/living-wiki-explorer/data.json")
OUT = os.path.join(os.path.dirname(__file__), "..", "content", "wiki.json")


def slugify(name):
    """Turn a branch name into a URL slug (lowercase, dashes, ascii-ish)."""
    slug = re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-")
    return slug or "branch"


def migrate(source=SOURCE, out=OUT):
    """Read the explorer dataset, reshape it, write content/wiki.json.

    Branch slugs are made unique with a numeric suffix on collision, since
    branch names are human prose ("Night Packet — Topic Queue") and two
    could slugify alike. Entry bodies are carried verbatim.
    """
    with open(source, encoding="utf-8") as fh:
        data = json.load(fh)
    branches, seen = [], set()
    for branch in data["branches"]:
        slug, n = slugify(branch["name"]), 2
        while slug in seen:
            slug = f"{slugify(branch['name'])}-{n}"
            n += 1
        seen.add(slug)
        entries = [{
            "id": e["id"], "title": e["title"], "path": e["path"],
            "modified": e.get("modified"), "excerpt": e.get("excerpt", ""),
            "body": e.get("body", ""), "truncated": bool(e.get("truncated")),
        } for e in branch.get("entries", [])]
        branches.append({
            "id": branch["id"], "name": branch["name"], "slug": slug,
            "path": branch.get("path", ""), "count": branch.get("count", 0),
            "entries": entries,
        })
    doc = {
        "generated": data.get("generated"),
        "source": data.get("source"),
        "migratedFrom": "vercel-apps/living-wiki-explorer/data.json (copy; original untouched)",
        "stats": data.get("stats", {}),
        "branches": branches,
    }
    with open(out, "w", encoding="utf-8") as fh:
        json.dump(doc, fh, ensure_ascii=False)
    readable = sum(len(b["entries"]) for b in branches)
    print(f"wiki: {len(branches)} branches, {readable} readable entries "
          f"-> {out} ({os.path.getsize(out)} bytes)")
    return doc


if __name__ == "__main__":
    migrate(*sys.argv[1:3])
