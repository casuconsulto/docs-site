# etymography

one database, several views for exploring it. start at a modern word, work
back to its roots, find other words that share a root.

- database: `data.json` + `schema-01.md` + `validate.py` in the
  etymology-explorer repo; messy bulk import in progress, no hand-checking
  required. families are curated or imported, see the schema.
- views: force graph, 2d dasher-inspired continuous navigation, 3d waypoint
  spheres (parked).
- live: https://wordspace.casuconsulto.click

## config

- `ETYMOGRAPHY_SITE_URL` — the site's own url, stamped into og tags by the
  build; default `https://wordspace.casuconsulto.click/`.
- `WIKTIONARY_API_BASE` — wiktionary rest api base used by the import
  scripts; default `https://en.wiktionary.org/api/rest_v1`.

seed prose, Dec 11 2026 — expand during the documentation pass.
