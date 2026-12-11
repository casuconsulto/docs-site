# etymography

words have family trees and most of them are drama. etymography is one
database with several views for exploring it: start at a modern word,
work back to its roots, find the cousins it doesn't talk to anymore.

- database: `data.json` + `schema-01.md` + `validate.py` in the
  etymology-explorer repo. messy bulk import in progress, no
  hand-checking required — the mess is load-bearing, families are
  curated or imported per the schema.
- views: force graph (the constellation), 2d dasher-inspired continuous
  navigation (the zoom), 3d waypoint spheres (parked, possibly
  forever, possibly until a tuesday gets weird).
- live: https://wordspace.casuconsulto.click

## config

- `ETYMOGRAPHY_SITE_URL` — the site's own url, stamped into og tags by
  the build; default `https://wordspace.casuconsulto.click/`.
- `WIKTIONARY_API_BASE` — wiktionary rest api base used by the import
  scripts; default `https://en.wiktionary.org/api/rest_v1`.

seed prose, Dec 11 2026 — expand during the documentation pass.
