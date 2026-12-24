# docs-site

one codebase that serves two websites about oz's projects and life
under casuconsulto.click (oz's personal domain; "casu" is the name
for the tooling/infrastructure around his projects):

- **https://docs.casuconsulto.click** — technical/operational
  documentation: a manual for each project, generated code
  reference, and handbook chapters on how the work gets done.
- **https://wiki.casuconsulto.click** — the "living wiki": personal,
  less formal documentation of oz's life and ideas, organized into
  branches of entries. it serves a snapshot dataset (below).

both faces share one router, one data layer, and one theme system.
which face a deployment serves is decided by `site.json` (`mode`:
`docs` or `wiki`), overridable with the `SITE_MODE` environment
variable. entries cross-link between the faces (`wiki_slug` /
`docs_slug` in the manifest); the docs face answers `/wiki/*` with a
signpost page that preserves deep links to the wiki.

history/design notes: [docs/history.md](docs/history.md).

## what it does

- **manifest-driven project manual.** `manifest.json` declares each
  documented project (name, slug, description, prose location,
  endpoints, generated-docs location — 15 projects at present). the
  index and section pages render from it; adding a project means a
  manifest entry plus prose, no new code.
- **written prose.** `content/prose/` holds hand-written manuals per
  project, including a chapter set on deployment mechanics
  (`deployment-budget.md`) and `how-i-talk-to-the-machine/`, a
  handbook on directing AI agents, written to share with beginners.
- **generated code reference.** `tools/extract_docs.py` pulls
  docstrings from source code (Python via `ast`, JavaScript via
  JSDoc comments) into `content/generated/<slug>.json`, rendered as
  `/projects/<slug>/code/` pages.
- **living wiki.** `content/wiki.json` is the wiki dataset: a
  snapshot of the living-wiki explorer dataset generated
  2026-11-23 — 19 branches, 208 entries with full text bodies —
  served as branch and entry pages on the wiki face. the journal
  branch is listed with no readable entries; the snapshot carries
  none.
- **machine-readable twins.** every HTML page also answers
  `?format=json` and `?format=txt`, linked via `rel=alternate` and
  the footer, and there are JSON endpoints (`/api/manifest.json`,
  `/api/projects/<slug>.json`, `/api/generated/<slug>.json`,
  `/api/wiki.json`, `/api/wiki/entry/<id>.json`). plain-text and
  script clients are first-class readers here.
- **shared themes.** both faces carry the casuconsulto theme
  selector (24 visual themes shared across oz's sites, each a
  reskin with palettes inside it);
  `assets/themes-docs.css` is the vendored stylesheet for this site.

pages are server-rendered HTML with full content on arrival;
JavaScript only enhances (search filtering, theme switching).

## how it works

a single router, `api/router.js`, receives every URL with a
`?path=` param and dispatches to handler modules beside it:

- `_home.js` — manual index
- `_project.js` — project sections, prose manuals, code reference
- `_wiki.js` — wiki home/branch/entry pages and the docs-face signpost
- `_data.js` — the JSON endpoints
- `_lib.js`, `_store.js` — shared layout/rendering and data loading

routes: docs face serves `/`, `/projects/<slug>/`,
`/projects/<slug>/prose/<file>`, `/projects/<slug>/code/`; wiki face
serves `/`, `/<branch>/`, `/entry/<id>/`.

on the box there is no node, so `tools/preview-server.py` — a
standard-library python port of the same router, rendered copy kept
in sync with `api/*.js` — is the serving process for both faces
(one systemd unit per face, `preview-docs` / `preview-wiki`; the
canonical hostnames route to them). `vercel.json` is legacy shell
rewrite/header config the box shim consumes: legacy filename,
current routing.

one bundling constraint worth knowing: data files are loaded with
static `require()` calls in `api/_store.js` because the deploy
bundler only includes files it can see literally. adding a generated
project means the extractor run, a manifest `generated` path, and
one static require line there.

## structure

- `api/` — the router and its handlers (above)
- `content/prose/` — hand-written manuals and handbook chapters
- `content/generated/` — generated code-reference JSON
- `content/wiki.json` — living-wiki dataset
- `manifest.json` — the project manifest both faces render from
- `site.json` — which face this deployment serves (`docs`/`wiki`)
- `assets/` — stylesheets, theme assets, icons, social-preview images
- `embed/` — static embed snapshots of each face's home page
- `tools/` — content generators and the preview server (below)
- `tests/` — manifest/rendering/link/router/theme/preview tests

## run / regenerate

there is no package install; the site is plain Node.js serverless
code plus Python tooling. the test suite runs directly:

```bash
node tests/test-handbook.js        # manifest, rendering, links, router smoke
node tests/test-theme-adoption.mjs # theme selector wiring
python3 tests/test_preview.py      # preview server
```

regenerating content (the extractor reads a local checkout of the
project being documented):

```bash
python3 tools/extract_docs.py <slug> <path-to-checkout> --ext py    # or js,py
python3 tools/extract_docs.py docs-site . --ext js,py               # this site itself
python3 tools/migrate_wiki.py    # refresh content/wiki.json from its source dataset
python3 tools/make_og.py         # social-preview image + touch icon
python3 tools/build-themes.py    # assets/themes-docs.css from the themes repo
```

for a local preview, `tools/preview-server.py` serves both faces
(JSON/text twins, static assets) with no dependencies:

```bash
python3 tools/preview-server.py --root . --port 8011 --mode docs
# or --mode wiki for the wiki face
```

## deploy

both faces run on oz's box as the `preview-docs` and
`preview-wiki` systemd units (registry slugs `docs` and `wiki` in
the deploy-budget registry, channel `preview` only), and the
canonical hostnames route to those same units. there is no separate
production build: a preview deploy of either face is a canonical
content change, and it is treated with that weight.

deploys go through the deployment driver (deploy-budget repo),
never hand-copied:

```bash
driver/deploy.py docs --channel preview \
  --what "..." --why-prod "..." --verified "..."
driver/deploy.py wiki --channel preview \
  --what "..." --why-prod "..." --verified "..."
```

the driver stages `api/ assets/ content/ manifest.json site.json
vercel.json` plus `tools/preview-server.py` as the server file,
rsyncs to the box, restarts the unit, and verifies. a deploy counts
as successful only when the driver-minted token is observed live at
`/.deploy-token` on the preview host
(docs.preview.casuconsulto.click / wiki.preview.casuconsulto.click).
flipping what canonical serves beyond that is oz's call.

## notes

- written prose here is deliberately informal — seriously silly,
  lowercase except proper nouns — while generated reference aims for
  plain accuracy. that split is intentional, not drift.
- the manifest is the source of truth for what exists: sections
  with prose render it, sections without render their manifest
  entry (description, repo, live link, endpoints).
