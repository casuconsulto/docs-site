# docs-site

one codebase that serves two websites about oz's projects and life
under casuconsulto.click (oz's personal domain; "casu" is the name
for the tooling/infrastructure around his projects):

- **https://docs.casuconsulto.click** — technical/operational
  documentation: a manual for each project, generated code
  reference, and handbook chapters on how the work gets done.
- **https://wiki.casuconsulto.click** — the "living wiki": personal,
  less formal documentation of oz's life and ideas, organized into
  branches of entries.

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
- **living wiki.** `content/wiki.json` is the wiki dataset: 19
  branches of entries with full text bodies, served as branch and
  entry pages on the wiki face.
- **machine-readable twins.** every HTML page also answers
  `?format=json` and `?format=txt`, linked via `rel=alternate` and
  the footer, and there are JSON endpoints (`/api/manifest.json`,
  `/api/projects/<slug>.json`, `/api/generated/<slug>.json`,
  `/api/wiki.json`, `/api/wiki/entry/<id>.json`). plain-text and
  script clients are first-class readers here.
- **shared themes.** both faces carry the casuconsulto theme
  selector (a set of visual themes shared across oz's sites);
  `assets/themes-docs.css` is the vendored stylesheet for this site.

pages are server-rendered HTML with full content on arrival;
JavaScript only enhances (search filtering, theme switching).

## how it works

a single serverless function, `api/router.js`, receives every URL
(`vercel.json` rewrites all non-asset paths to it with `?path=`) and
dispatches to handler modules beside it:

- `_home.js` — manual index
- `_project.js` — project sections, prose manuals, code reference
- `_wiki.js` — wiki home/branch/entry pages and the docs-face signpost
- `_data.js` — the JSON endpoints
- `_lib.js`, `_store.js` — shared layout/rendering and data loading

routes: docs face serves `/`, `/projects/<slug>/`,
`/projects/<slug>/prose/<file>`, `/projects/<slug>/code/`; wiki face
serves `/`, `/<branch>/`, `/entry/<id>/`.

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

for a local preview without the serverless platform,
`tools/preview-server.py` is a standard-library Python port of the
router (both faces, JSON/text twins, static assets):

```bash
python3 tools/preview-server.py --root . --port 8011 --mode docs
# or --mode wiki for the wiki face
```

## deploy

production is two Vercel projects (`docs` and `wiki`) running this
same code with different `site.json` modes. deploys go through oz's
internal deployment driver, preview first: changes land on a preview
host (docs.preview.casuconsulto.click /
wiki.preview.casuconsulto.click) and production is a deliberate,
batched release. a deploy counts as successful only when the
driver-minted token is observed live at `/.deploy-token` on the
deployed surface. the production file set is `api/ assets/ content/
manifest.json site.json vercel.json`; the preview server is
preview-only scaffolding and is never in it.

## notes

- written prose here is deliberately informal — seriously silly,
  lowercase except proper nouns — while generated reference aims for
  plain accuracy. that split is intentional, not drift.
- some manifest sections are placeholders awaiting their
  documentation pass; the manifest is the source of truth for what
  exists.
