# docs-site — docs + wiki, two sites one system

an interactive hitchhiker's guide to oz's life and cognitive/operational
ecosystem, a living documentation system, the living wiki all grown up.
foundation built overnight Dec 11, 2026.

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
- **living wiki.** `content/wiki.json` migrated by `tools/migrate_wiki.py`
  from the living-wiki-explorer dataset (copy, never a move): 19 branches,
  208 entries with full bodies. the explorer's static entry pages + plates
  did not migrate in this pass.

## regenerate

```bash
python3 tools/extract_docs.py gigglebitch-core ~/workspace/gigglebitch-core/gigglebitch --ext py
python3 tools/extract_docs.py docs-site . --ext js,py
python3 tools/migrate_wiki.py   # refresh wiki copy from the explorer dataset
python3 tools/make_og.py        # og image + touch icon (deterministic)
```

new generated project: run the extractor, add the manifest `generated`
path, add one static `require` line in `api/_store.js` (dynamic requires
don't bundle — see the comment there).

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

- porkbun 2fa code to wire the `docs` and `wiki` dns records — og urls already point
  at https://docs.casuconsulto.click/ as final.
- github remote (gh unauthenticated on the vm; local repo only for now).
- documentation pass for player/dashboard/music/rng/hub (manifest
  placeholders are in), and prose expansion for the seed sections.
