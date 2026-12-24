# wiki + docs — index

what it is (wiki): the docs-site wiki face: personal documentation of oz's life, served as a snapshot of the living-wiki explorer dataset generated 2026-11-23 (19 branches, 208 entries with full text; journal branch listed with no readable entries).
what it is (docs): documentation for the whole estate, one codebase with the wiki.

agents: read this first. refreshed 2026-12-24 against the deploy-budget registry + directory listing; edit freely, facts over prose.

readme heading: docs-site — one codebase, two websites (docs + wiki)

registry projects served from this directory:

- wiki: channels preview, preview_mode service, canonical https://wiki.casuconsulto.click/, preview https://wiki.preview.casuconsulto.click/. canonical routes to the same preview-wiki unit (:8014, mode=wiki) — a preview deploy is a canonical content change.
- docs: channels preview, preview_mode service, canonical https://docs.casuconsulto.click/, preview https://docs.preview.casuconsulto.click/. canonical routes to the preview-docs unit (:8011, mode=docs) — same warning.

top level:

- api/: node router + handlers (the router contract; box serving is the python port).
- assets/: stylesheets, theme assets, icons, social-preview images, fonts.
- casu-plugin.js: vendored casu plug-in declaration.
- casu.json: embed identity declarations for both faces.
- content/: prose/ hand-written manuals, generated/ code-reference json, wiki.json snapshot dataset.
- docs/: history.md (design/build record; deploy section superseded by README).
- embed/: rendered home snapshots the embed gate validates (regenerate: node tools/make-embed-snapshots.js).
- index.md: this index.
- manifest.json: project manifest both faces render from (15 projects).
- middleware.js: legacy preview-switch front-door reference; not in the staged preview-service set.
- README.md: project readme: what/how/run/deploy.
- site.json: which face a deployment serves (docs|wiki; SITE_MODE overrides).
- tests/: handbook, deployment-budget chapter, embed, middleware, theme, preview-server tests.
- tools/: extract_docs.py (docstrings to generated json), migrate_wiki.py (explorer dataset copy to content/wiki.json — running it changes what the public wiki serves), preview-server.py (box serving process, both faces), make-embed-snapshots.js, make_og.py, build-themes.py.
- vercel.json: shell rewrite/header config consumed by the box shim (legacy filename, current routing; casu kb vercel-exit).

deploy/doctor: casu front gate (casu explain deploy, casu explain manifest); no vercel deploys, driver channels only. preview deploy = canonical content change for both faces; flip is oz's call.
