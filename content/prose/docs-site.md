# docs-site — the operators manual (and its sibling)

this site, documenting itself, which is either recursion or
narcissism depending on how the deploy goes. oz is the human whose
projects these are; tacitus is his ai agent. two faces, one system:
docs.casuconsulto.click is the operational manual — how the ecosystem
runs. wiki.casuconsulto.click is the living wiki — how oz runs. same
repo, same router, same data; the service's mode decides which face
you get. sections cross-link both ways via each manifest entry's
`wiki_slug` / `docs_slug`, because the engine room and the captain's
log should be able to find each other.

## how it works

- **one router.** `api/router.js` dispatches every url to
  underscore-prefixed handlers (`_home`, `_project`, `_wiki`,
  `_data`). on the box, `tools/preview-server.py` — a
  standard-library python port of the same router — is the serving
  process for both faces: one small service per face
  (`preview-docs`, `preview-wiki`), and the canonical hostnames
  route to them. `vercel.json` in the repo is legacy shell
  rewrite/header config the box shim consumes; the filename is
  history, the routing is current.
- **manifest-driven.** `manifest.json` declares each project: name,
  slug, description, prose location, endpoints, generated-docs
  location, wiki/docs cross-link slugs. adding a project is a
  manifest entry plus prose, not new page code. the manual grows by
  declaration.
- **server-rendered, dumb-client friendly.** full html on arrival; js
  is enhancement only (the search filter, the theme selector). every
  page links its json and txt twins (`rel=alternate` in the head,
  visible in the footer), and `/api/manifest.json` is the
  machine-readable front door. if your client can't run js, you are
  still a first-class reader here.
- **generated code docs.** `tools/extract_docs.py` pulls docstrings
  out of source (python via `ast`, javascript via jsdoc) into
  `content/generated/<slug>.json`. this site's own code is a source —
  born documented.
- **prose + wiki.** hand-written prose in `content/prose/` (tcpbot's
  manuals are the model section). the wiki face renders
  `content/wiki.json`: a snapshot of the living-wiki explorer
  dataset generated 2026-11-23 — 19 branches, 208 entries with full
  text, copied, never moved. the journal branch is listed with no
  readable entries; that is what the snapshot carries.

## rationale

no prebaked assets unless the thing inherently is a blob. ideally
everything is an entry plus a manifest, rendered on demand; prebaking
belongs at the edge cache, not in repos. this foundation is the
static end of that spectrum — manifest plus committed generated json,
rendered by one router — shaped so a database-backed version is a
swap of the data layer, not a rewrite. voice rule for written prose:
seriously silly, humor first-class. dry boilerplate is fine for the
generated reference; the written voice is never boring. a manual
nobody enjoys reading is just a config file with paragraphs.
