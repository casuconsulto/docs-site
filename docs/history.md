# docs-site — history / design notes

material moved out of the README in the newcomer readme pass.

## origin

foundation built overnight dec 11, 2026: an interactive hitchhiker's
guide to oz's life and cognitive/operational ecosystem — the living
wiki all grown up. the two-faces split was oz's call that day:
docs.casuconsulto.click = technical/operational documentation (the
operators manual); wiki.casuconsulto.click = personal,
vibes-oriented documentation about oz's life (the living wiki). one
repo, one router, one data layer; `site.json` mode (or `SITE_MODE`
env) decides which face a deployment serves. manifest entries carry
`wiki_slug` / `docs_slug` cross-links rendered both ways; docs
answers `/wiki/*` with a signpost preserving deep links.

repo links in the manifest point at GitHub, not local paths — local
paths are useless to a public reader (oz, dec 11, 2026).

## voice rule

written prose is seriously silly, casu consulto absurdist energy,
humor first-class, vulnerability and maximal authenticity, lowercase
except proper nouns. dry boilerplate is fine for generated
reference; the written voice is never boring. accuracy first in
generated reference; voice lives in intros, section prose,
rationale. the joke is load-bearing or it isn't there.

## shape decisions

- one Vercel function (`api/router.js`), same router pattern as the
  projects hub bouncer, so a future ssr kit can absorb it as a route
  table. server-rendered html, full content on arrival, js
  enhancement only (search filter). every page answers
  `?format=json` / `?format=txt` with `rel=alternate` + footer
  links.
- generated code docs seeded with gigglebitch-core (real project)
  and this site's own code (46/46 docstrings at seed time).
- prose: tcpbot's reference manuals are the model section (copied,
  originals untouched); `content/prose/deployment-budget.md` links
  the specs in the deploy-budget repo rather than forking them.
  `content/prose/how-i-talk-to-the-machine/` (index + chapters) was
  built from how oz works with tacitus (his AI collaborator) and
  made to share with a beginner; field notes, explicitly
  non-canonical.
- casu themes: both faces carry the shared theme selector (dec 13,
  2026 rollout) — boot snippet inline in `api/_lib.js` layout,
  vendored `assets/themes-docs.css` (all themes via the docs
  adapter in the themes repo), hosted selector from
  themes.casuconsulto.click, `◐ theme` button in the topbar. default
  theme playa. contract is CONTRACT.md in the themes repo.
- living wiki: `content/wiki.json` migrated by
  `tools/migrate_wiki.py` from the living-wiki-explorer dataset
  (copy, never a move). the explorer's static entry pages + plates
  did not migrate in that pass.

## preview / deploy mechanics (as built)

superseded: both faces now run on the box as the `preview-docs` /
`preview-wiki` units and the canonical hostnames route to them;
vercel prod retired dec 18, 2026. current mechanics are in the
README deploy section. what follows is the original build record.

preview-first (oz, dec 11, 2026): iterate on the preview
environment (a server oz calls "cloudzy"), production is a
deliberate batched release. deploys go through the deployment
driver — no hand-staged copies, no deploy scripts:

```bash
# in the deploy-budget checkout:
driver/deploy.py docs --channel preview --what "..." --verified "..."
driver/deploy.py docs --what "..." --why-prod "..." --verified "..."
```

a preview deploy counts as successful only when the driver-minted
token is observed live at `/.deploy-token` on the preview surface.
under the hood the driver stages the production file set (`api/
assets/ content/ manifest.json site.json vercel.json`), rsyncs to
the preview box, restarts the preview service, ensures the caddy
handles, and curl-verifies a handbook chapter. the preview box has
no node, so `tools/preview-server.py` (stdlib python, port 8011)
ports the router — prefix-aware (`/docs` canonical on
preview.casuconsulto.click, `/preview/docs` legacy on
cloud.casuconsulto.click), root-relative links rewritten under the
prefix, og:url canonical production, `x-robots-tag: noindex` on
every response. the shim is preview-only, never in the production
deploy set.

production: vercel projects `docs` and `wiki`, scope `ozmos`, same
code, two faces. direct vercel cli deploys and hand-staged temp
dirs are retired; the driver's registry manifest knows the deploy
set and the linkage for both projects. `--what` says what ships,
`--why-prod` says why production now instead of the batch,
`--verified` says what was actually checked. success = token
observed live at `/.deploy-token` on docs.casuconsulto.click.

the wiki face is registered as slug `wiki` (wiki.casuconsulto.click,
preview wiki.preview.casuconsulto.click) with a load-bearing caveat
from the original build: the wiki copy needs `site.json` mode
flipped to `wiki`, and the driver did not flip it — so wiki deploys
were manual until that landed. do not let the driver ship the docs
face wearing a wiki name tag. curl-verify after: docs `/`, a project
section, `/projects/gigglebitch-core/code/`, `/wiki/` signpost,
`/assets/og-image.png`; wiki `/`, a branch, an entry,
`/assets/og-wiki.png` (200, image/png, 1200x630).

live on the first night (dec 11, 2026, pre-dns):
docs-sooty-one-21.vercel.app and wiki-six-iota.vercel.app, both
curl-verified. at that point wiki.casuconsulto.click still pointed
at the living-wiki-explorer project; moving it to the new wiki face
was oz's call, not done that night. (birth certificate, not a
status page.)

## waiting on oz (original list)

- documentation pass for player/dashboard/music/rng/hub (manifest
  placeholders in), and prose expansion for the seed sections.
