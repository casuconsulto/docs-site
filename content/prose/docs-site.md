# docs-site — the operators manual

this site. the home of the operators manual: an interactive hitchhiker's
guide to oz's life and cognitive/operational ecosystem, a living
documentation system, the living wiki all grown up.

## how it works

- **one function.** `api/router.js` is the only vercel function. every url
  rewrites to it with a `?path=` param and it dispatches to
  underscore-prefixed handler modules (`_home`, `_project`, `_wiki`,
  `_data`) — the same router pattern the projects hub bouncer uses, so
  tomorrow's ssr kit can absorb this site as one more route table.
- **manifest-driven.** `manifest.json` declares each project: name, slug,
  description, prose location, endpoints, generated-docs location. the
  index and per-project sections render from it. adding a project is a
  manifest entry plus prose, not new page code.
- **server-rendered, dumb-client friendly.** full html on arrival; js is
  enhancement only (the search filter). every page links its json and txt
  twins (`link rel=alternate` in the head, visible links in the footer),
  and `/api/manifest.json` is the machine-readable front door.
- **generated code docs.** `tools/extract_docs.py` pulls docstrings out of
  source (python via `ast`, javascript via jsdoc blocks) into
  `content/generated/<slug>.json`; the site renders them. this site's own
  code is one of the sources — born documented.
- **prose + wiki.** hand-written prose lives in `content/prose/` (tcpbot's
  reference manuals are the model section). the living wiki section is a
  copy of the living-wiki-explorer dataset, migrated by
  `tools/migrate_wiki.py`; the originals are untouched.

## rationale

no prebaked assets unless the thing inherently is a blob. ideally
everything is an entry plus a manifest, rendered on demand; prebaking
belongs at the cdn edge cache, not in repos. this foundation is the static
end of that spectrum — manifest + committed generated json, rendered by one
function — shaped so the database-backed version is a swap of the data
layer, not a rewrite.
