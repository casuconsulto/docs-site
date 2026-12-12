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


def get(port, path):
    with urllib.request.urlopen("http://127.0.0.1:%d%s" % (port, path), timeout=5) as r:
        return r.status, r.headers, r.read().decode("utf-8", "replace")


def main():
    port = free_port()
    proc = subprocess.Popen(
        [sys.executable, os.path.join(ROOT, "tools", "preview-server.py"),
         "--root", ROOT, "--port", str(port),
         "--prefix", "/docs", "--prefix", "/preview/docs"],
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
        assert 'href="https://github.com/ozmos343/docs-site"' in body, "repo links to github"
        assert "~/workspace" not in body and "local:" not in body, "no local paths rendered"

        status, _, body = get(port, "/docs/api/manifest.json")
        slugs = [p["slug"] for p in json.loads(body)["projects"]]
        assert "how-i-talk-to-the-machine" in slugs


        status, _, body = get(port, "/docs/projects/how-i-talk-to-the-machine/prose/01-directing-not-prompting.md")
        assert status == 200 and '<sup class="fn">' in body and "[01.2]" in body, "evidence footnote renders"
        assert "nov 15" not in body.lower(), "dated evidence lives in chapter 17, not prose"
        assert "01 riff, verdict, repair" in body, "nav label is the chapter h1"
        assert "01-directing-not-prompting</a>" not in body, "nav label is not the filename slug"


        print("test_preview: ok (section, chapter, txt/json, prefixes, og, noindex, assets, manifest)")
    finally:
        proc.terminate()
        proc.wait(timeout=5)


if __name__ == "__main__":
    main()
