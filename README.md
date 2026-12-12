# docs-site — docs + wiki, two sites one system

an interactive hitchhiker's guide to oz's life and cognitive/operational
ecosystem, a living documentation system, the living wiki all grown up.
foundation built overnight Dec 11, 2026. repo: https://github.com/ozmos343/docs-site
(public; manifest repo fields link to github the same way — local paths
are useless to a public reader, oz Dec 11 2026).

**two faces (oz, Dec 11 2026):** docs.casuconsulto.click = technical /
operational documentation (the operators manual). wiki.casuconsulto.click
= personal, vibes-oriented documentation about oz's life (the living
wiki). one repo, one router, one data layer; `site.json` mode (or
`SITE_MODE` env) decides which face a deployment serves. manifest entries
carry `wiki_slug` / `docs_slug` cross-links, rendered both ways; docs
answers `/wiki/*` with a signpost preserving deep links.

**voice rule:** written prose is seriously silly, casu consulto absurdist
energy, humor first-class, vulnerability and maximal authenticity,
lowercase except proper nouns. dry boilerplate is fine for generated
reference; the written voice is never boring. accuracy first in
generated reference; voice lives in intros, section prose, rationale.

## shape

- **one vercel function.** `api/router.js` — every url rewrites to it with
  `?path=`, it dispatches to underscore-prefixed handlers (`_home`,
  `_project`, `_wiki`, `_data`, plus `_lib`/`_store`). same router pattern
  as the projects hub bouncer, so the ssr kit can absorb it as a route
  table. server-rendered html, full content on arrival, js enhancement
  only (search filter). every page answers `?format=json` / `?format=txt`
  and links them via `rel=alternate` + footer — dumb clients welcome.
- **manifest-driven.** `manifest.json` declares each project (name, slug,
  description, prose location, endpoints, generated-docs location). index
  and sections render from it. adding a project = manifest entry + prose.
- **generated code docs.** `tools/extract_docs.py` pulls docstrings from
  source (python via `ast`, js via jsdoc) into
  `content/generated/<slug>.json`. seeded with gigglebitch-core (real
  project) and this site's own code (born documented, 46/46).
- **prose.** `content/prose/` — tcpbot's reference manuals are the model
  section (copied, originals untouched); seed prose for the rest.
  `content/prose/deployment-budget.md` is the mechanism chapter for the
  deployment budget + ingest systems (three channels, allotments and
  borrowing, the driver, shadow mode, bundles, runbook), linking the
  specs in ozmos343/deploy-budget rather than forking them.
  `content/prose/how-i-talk-to-the-machine/` is the handbook chapter set
  (index + 15 interlinked chapters: directing not prompting, dictation, alignment,
  staged autonomy, facts vs voice, worked examples, cheat sheet, and
  patterns i actually run — field notes, explicitly non-canonical), built
  from how oz works with tacitus and made to share with a beginner;
  docs primary, wiki `methods` branch cross-linked. tests:
  `node tests/test-handbook.js` (manifest, rendering, link integrity,
  router smoke) and `python3 tests/test_preview.py` (preview shim).
- **living wiki.** `content/wiki.json` migrated by `tools/migrate_wiki.py`
  from the living-wiki-explorer dataset (copy, never a move): 19 branches,
  208 entries with full bodies. the explorer's static entry pages + plates
  did not migrate in this pass.

## regenerate (internal: runs against oz's local checkouts)

```bash
python3 tools/extract_docs.py gigglebitch-core ~/workspace/gigglebitch-core/gigglebitch --ext py
python3 tools/extract_docs.py docs-site . --ext js,py
python3 tools/migrate_wiki.py   # refresh wiki copy from the explorer dataset
python3 tools/make_og.py        # og image + touch icon (deterministic)
```

new generated project: run the extractor, add the manifest `generated`
path, add one static `require` line in `api/_store.js` (dynamic requires
don't bundle — see the comment there).

## preview

preview-first (oz, Dec 11 2026): iterate on the cloudzy preview
environment, production is a deliberate batched release. one command:

```bash
tools/deploy-preview.sh
```

stages the production file set (`api/ assets/ content/ manifest.json
site.json vercel.json`), rsyncs to `/srv/preview/docs/dist/` on the box,
restarts `preview-docs.service`, ensures the caddy handles, and
curl-verifies the handbook chapter. the box has no node, so
`tools/preview-server.py` (stdlib python, port 8011; trackist holds
8010) ports the docs face of `api/router.js` — home, sections, prose
manuals, code reference, wiki signpost, `/api/*` json, txt/json twins,
static assets — prefix-aware (`/docs` canonical on
preview.casuconsulto.click, `/preview/docs` legacy on
cloud.casuconsulto.click), root-relative links rewritten under the
prefix, og:url canonical production, `x-robots-tag: noindex` on every
response. the shim is preview-only scaffolding, never in the production
deploy set. shape formalized in trackist `docs/preview-environment.md`.

## deploy

vercel projects `docs` and `wiki`, scope `ozmos`, same code. deploy each
from a temp dir named exactly the project containing only
`api/ assets/ content/ manifest.json site.json vercel.json` plus
`.vercel/` linkage; the wiki copy gets `site.json` mode flipped to
`wiki`. linkage for both kept in this repo (`.vercel-docs/`,
`.vercel-wiki/`). curl-verify after: docs `/`, a project section,
`/projects/gigglebitch-core/code/`, `/wiki/` signpost,
`/assets/og-image.png`; wiki `/`, a branch, an entry,
`/assets/og-wiki.png` (200, image/png, 1200x630).

live tonight (Dec 11, 2026, pre-dns): docs face
https://docs-sooty-one-21.vercel.app · wiki face
https://wiki-six-iota.vercel.app — both curl-verified (index, project
section, tcpbot prose, generated code docs, wiki branch + entry,
json/txt twins, og images 200 image/png 1200x630, cross-links both
ways). note: wiki.casuconsulto.click currently points at the
living-wiki-explorer project — moving it to the new wiki face is oz's
call, not done tonight.

## waiting on oz

- documentation pass for player/dashboard/music/rng/hub (manifest
  placeholders are in), and prose expansion for the seed sections.
