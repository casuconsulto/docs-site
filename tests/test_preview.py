#!/usr/bin/env python3
"""Preview shim tests: spawn tools/preview-server.py against the repo
root on an ephemeral port and check the handbook section, a chapter,
txt/json twins, prefix rewriting, canonical og:url, noindex header,
assets, and the legacy prefix. Plain stdlib: python3 tests/test_preview.py
"""

import json
import os
import socket
import subprocess
import sys
import time
import urllib.request

ROOT = os.path.join(os.path.dirname(__file__), "..")


def free_port():
    s = socket.socket()
    s.bind(("127.0.0.1", 0))
    port = s.getsockname()[1]
    s.close()
    return port


def get(port, path, host=None):
    req = urllib.request.Request("http://127.0.0.1:%d%s" % (port, path))
    if host:
        req.add_header("Host", host)
    try:
        with urllib.request.urlopen(req, timeout=5) as r:
            return r.status, r.headers, r.read().decode("utf-8", "replace")
    except urllib.error.HTTPError as e:
        return e.code, e.headers, e.read().decode("utf-8", "replace")


def main():
    port = free_port()
    proc = subprocess.Popen(
        [sys.executable, os.path.join(ROOT, "tools", "preview-server.py"),
         "--root", ROOT, "--port", str(port),
         "--prefix", "/docs", "--prefix", "/preview/docs",
         "--host-prefix", "docs.preview.casuconsulto.click="],
        stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True)
    try:
        for _ in range(50):
            try:
                get(port, "/docs/")
                break
            except Exception:
                time.sleep(0.1)
        else:
            raise AssertionError("preview server did not come up")

        status, headers, body = get(port, "/docs/projects/how-i-talk-to-the-machine/")
        assert status == 200
        assert "how i talk to the machine" in body
        assert headers.get("X-Robots-Tag") == "noindex, nofollow"
        assert 'property="og:url" content="https://docs.casuconsulto.click/projects/how-i-talk-to-the-machine/"' in body, "og canonical production"
        assert 'href="https://wiki.casuconsulto.click/methods/"' in body, "wiki cross-link"
        assert 'href="/docs/projects/how-i-talk-to-the-machine/prose/05-staged-autonomy.md"' in body, "chapter links prefix-rewritten"
        assert 'href="/projects/' not in body, "no root-relative links escape the prefix"

        status, _, body = get(port, "/docs/projects/how-i-talk-to-the-machine/prose/13-worked-example-job-applications.md")
        assert status == 200 and "never invent experience" in body

        status, headers, body = get(port, "/docs/projects/how-i-talk-to-the-machine/?format=txt")
        assert status == 200 and "text/plain" in headers.get("Content-Type")
        assert "field manual" in body

        status, _, body = get(port, "/docs/projects/how-i-talk-to-the-machine/?format=json")
        assert json.loads(body)["project"]["slug"] == "how-i-talk-to-the-machine"

        status, _, body = get(port, "/preview/docs/projects/how-i-talk-to-the-machine/")
        assert status == 200 and "how i talk to the machine" in body, "legacy prefix"

        status, headers, _ = get(port, "/docs/assets/site.css")
        assert status == 200 and "text/css" in headers.get("Content-Type")

        status, _, body = get(port, "/docs/projects/how-i-talk-to-the-machine/")
        assert 'href="https://github.com/casuconsulto/docs-site"' in body, "repo links to github"
        assert "~/workspace" not in body and "local:" not in body, "no local paths rendered"

        status, _, body = get(port, "/docs/api/manifest.json")
        slugs = [p["slug"] for p in json.loads(body)["projects"]]
        assert "how-i-talk-to-the-machine" in slugs


        status, _, body = get(port, "/docs/projects/how-i-talk-to-the-machine/prose/01-directing-not-prompting.md")
        assert status == 200 and '<sup class="fn">' in body and "[01.2]" in body, "evidence footnote renders"
        assert "nov 15" not in body.lower(), "dated evidence lives in chapter 17, not prose"
        assert "01 riff, verdict, repair" in body, "nav label is the chapter h1"
        assert "01-directing-not-prompting</a>" not in body, "nav label is not the filename slug"


        # preview vhost is root-shaped: docs.preview.../ serves the
        # manual at / with root-relative links, while the /docs
        # prefix (ssr preview_origin) keeps working on the same host
        status, _, body = get(port, "/", host="docs.preview.casuconsulto.click")
        assert status == 200 and "the operators manual" in body, "preview host root"
        assert 'href="/projects/' in body, "root host links root-relative"
        assert 'href="/docs/projects/' not in body, "no /docs prefix on root host"
        status, _, body = get(port, "/projects/how-i-talk-to-the-machine/",
                              host="docs.preview.casuconsulto.click")
        assert status == 200 and "how i talk to the machine" in body, "root host chapter"
        status, _, body = get(port, "/docs/projects/how-i-talk-to-the-machine/",
                              host="docs.preview.casuconsulto.click")
        assert status == 200 and "how i talk to the machine" in body, "ssr origin path on preview host"
        status, _, _ = get(port, "/assets/site.css",
                           host="docs.preview.casuconsulto.click")
        assert status == 200, "root host assets"
        status, _, _ = get(port, "/", host="preview.casuconsulto.click")
        assert status == 404, "unknown host root still 404"

        print("test_preview: ok (section, chapter, txt/json, prefixes, host-prefix root, og, noindex, assets, manifest)")
    finally:
        proc.terminate()
        proc.wait(timeout=5)

    # wiki face (--mode wiki, dec 20 2026): home/branch/entry, twins,
    # canonical og identity, root-shaped preview + canonical hosts
    port = free_port()
    proc = subprocess.Popen(
        [sys.executable, os.path.join(ROOT, "tools", "preview-server.py"),
         "--root", ROOT, "--port", str(port), "--mode", "wiki",
         "--prefix", "/wiki",
         "--host-prefix", "wiki.preview.casuconsulto.click=",
         "--host-prefix", "wiki.casuconsulto.click="],
        stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True)
    try:
        for _ in range(50):
            try:
                get(port, "/", host="wiki.preview.casuconsulto.click")
                break
            except Exception:
                time.sleep(0.1)
        else:
            raise AssertionError("wiki preview server did not come up")

        status, headers, body = get(port, "/", host="wiki.preview.casuconsulto.click")
        assert status == 200 and "the living wiki" in body, "wiki home"
        assert "<title>wiki.casuconsulto.click — the living wiki</title>" in body
        assert 'property="og:url" content="https://wiki.casuconsulto.click/"' in body
        assert 'property="og:image" content="https://wiki.casuconsulto.click/assets/og-wiki.png"' in body
        assert 'rel="canonical" href="https://wiki.casuconsulto.click/"' in body
        assert headers.get("X-Robots-Tag") == "noindex, nofollow"

        status, _, body = get(port, "/", host="wiki.casuconsulto.click")
        assert status == 200 and "the living wiki" in body, "canonical host root"

        status, _, body = get(port, "/api/wiki.json", host="wiki.preview.casuconsulto.click")
        branches = json.loads(body)["branches"]
        assert branches, "wiki index branches"
        slug = branches[0]["slug"]
        status, _, body = get(port, "/%s/" % slug, host="wiki.preview.casuconsulto.click")
        assert status == 200 and branches[0]["name"] in body, "branch page"
        status, _, body = get(port, "/?format=txt", host="wiki.preview.casuconsulto.click")
        assert status == 200 and "the living wiki" in body, "wiki txt twin"
        status, _, body = get(port, "/?format=json", host="wiki.preview.casuconsulto.click")
        assert json.loads(body)["branches"], "wiki json twin"
        status, _, _ = get(port, "/assets/og-wiki.png", host="wiki.preview.casuconsulto.click")
        assert status == 200, "wiki og asset"
        status, _, _ = get(port, "/no-such-branch/", host="wiki.preview.casuconsulto.click")
        assert status == 404, "unknown branch 404"
        print("test_preview wiki: ok (home, branch, twins, og identity, hosts, assets, 404)")
    finally:
        proc.terminate()
        proc.wait(timeout=5)


if __name__ == "__main__":
    main()
