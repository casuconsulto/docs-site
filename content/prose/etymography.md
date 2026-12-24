# etymography

words have family trees and most of them are drama. etymography is one
database with several views for exploring it: start at a modern word,
work back to its roots, find the cousins it doesn't talk to anymore.

- database: `data.json` + `schema-01.md` + `validate.py` in the
  etymography repo. families are curated or bulk-imported per the
  schema; the mess is load-bearing, no hand-checking required.
- views: force graph (the constellation) and 2d dasher-inspired
  continuous navigation (the zoom).
- live: https://wordspace.casuconsulto.click

## config

- `ETYMOGRAPHY_SITE_URL` — the site's own url, stamped into og tags by
  the build; default `https://wordspace.casuconsulto.click/`.
- `WIKTIONARY_API_BASE` — wiktionary rest api base used by the import
  scripts; default `https://en.wiktionary.org/api/rest_v1`.
