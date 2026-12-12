#!/usr/bin/env bash
# docs dev preview deploy (oz, Dec 11 2026 preview-first rule).
# stages the same file set as production, rsyncs to the cloudzy box,
# installs/restarts preview-docs.service (python shim, port 8011 —
# trackist holds 8010), ensures the caddy handles exist, curl-verifies
# the handbook. preview only: production is a deliberate batched
# release. see trackist docs/preview-environment.md for the shape.
set -euo pipefail
cd "$(dirname "$0")/.."
SSH=(ssh -i /home/hatch/.ssh/id_ed25519 -o IdentitiesOnly=yes
     -o StrictHostKeyChecking=accept-new -o ProxyCommand=none -p 22
     tacitus@cloud.casuconsulto.click)
RSYNC=(rsync -az
       -e "ssh -i /home/hatch/.ssh/id_ed25519 -o IdentitiesOnly=yes -o StrictHostKeyChecking=accept-new -o ProxyCommand=none -p 22")
STAGE="$(mktemp -d)/dist"; mkdir -p "$STAGE"
cp -r api assets content "$STAGE/"
cp manifest.json site.json vercel.json "$STAGE/"
# deploy token (driver-minted, oz dec 11 2026): ship it when the
# driver placed one in cwd; success = token observed live
[ -f .deploy-token ] && cp .deploy-token "$STAGE/" || true
"${SSH[@]}" 'mkdir -p /srv/preview/docs/dist'
"${RSYNC[@]}" --delete "$STAGE/" tacitus@cloud.casuconsulto.click:/srv/preview/docs/dist/
"${RSYNC[@]}" tools/preview-server.py \
  tacitus@cloud.casuconsulto.click:/srv/preview/docs/
# unit carries both prefixes: canonical /docs on
# preview.casuconsulto.click, legacy /preview/docs on cloud.
"${SSH[@]}" 'sudo tee /etc/systemd/system/preview-docs.service >/dev/null <<UNIT
[Unit]
Description=docs dev preview (cloudzy preview environment)
After=network.target
[Service]
User=tacitus
WorkingDirectory=/srv/preview/docs
ExecStart=/usr/bin/python3 /srv/preview/docs/preview-server.py --root /srv/preview/docs/dist --port 8011 --prefix /docs --prefix /preview/docs
Restart=on-failure
[Install]
WantedBy=multi-user.target
UNIT
sudo systemctl daemon-reload
sudo systemctl enable --now preview-docs
sudo systemctl restart preview-docs'
# caddy handles, idempotent: canonical /docs on the preview host,
# legacy /preview/docs on cloud (before trackist legacy /preview/*).
"${SSH[@]}" 'sudo python3 - <<PY
import shutil, subprocess, sys
path = "/etc/caddy/Caddyfile"
src = open(path).read()
if "preview-docs" in src:
    print("caddy: docs handles already present")
    sys.exit(0)
shutil.copy(path, path + ".bak-preview-docs")
docs_canonical = (
    "\t# preview-docs (docs-site handbook preview)\n"
    "\t@docs path /docs /docs/*\n"
    "\thandle @docs {\n"
    "\t\treverse_proxy 127.0.0.1:8011\n"
    "\t}\n")
docs_legacy = (
    "\t# preview-docs legacy (docs-site handbook preview)\n"
    "\t@previewdocs path /preview/docs /preview/docs/*\n"
    "\thandle @previewdocs {\n"
    "\t\treverse_proxy 127.0.0.1:8011\n"
    "\t}\n")
assert "\t@trackist path" in src and "\t@preview path" in src
src = src.replace("\t@trackist path", docs_canonical + "\t@trackist path", 1)
src = src.replace("\t@preview path", docs_legacy + "\t@preview path", 1)
open(path, "w").write(src)
subprocess.run(["caddy", "validate", "--config", path], check=True)
subprocess.run(["systemctl", "reload", "caddy"], check=True)
print("caddy: docs handles added, validated, reloaded")
PY'
URL=https://preview.casuconsulto.click/docs/projects/how-i-talk-to-the-machine/
for i in 1 2 3 4 5; do
  curl -sf "$URL" -o /tmp/docs-preview-check.html && break
  sleep 2
done
grep -q 'how i talk to the machine' /tmp/docs-preview-check.html
grep -q 'https://wiki.casuconsulto.click/methods/' /tmp/docs-preview-check.html
curl -sf "${URL}prose/02-dictate-dont-type.md" -o /tmp/docs-preview-chapter.html
grep -q 'typing as a surgical tool' /tmp/docs-preview-chapter.html
curl -sf "${URL}prose/05-staged-autonomy.md" -o /tmp/docs-preview-renumbered.html
grep -q 'autopsy, not a control' /tmp/docs-preview-renumbered.html
curl -sf "${URL}?format=txt" -o /tmp/docs-preview.txt
grep -q 'field manual' /tmp/docs-preview.txt
curl -sf https://cloud.casuconsulto.click/preview/docs/projects/how-i-talk-to-the-machine/ \
  -o /tmp/docs-preview-legacy.html
grep -q 'how i talk to the machine' /tmp/docs-preview-legacy.html
# existing preview + up service still answer
curl -sf -o /dev/null https://preview.casuconsulto.click/trackist/
curl -sf -o /dev/null https://up.casuconsulto.click/ || true
echo "preview live: $URL"
