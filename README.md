# docs-site — docs + wiki, two sites one system

an interactive hitchhiker's guide to oz's life and cognitive/operational
ecosystem, a living documentation system, the living wiki all grown up
and now legally allowed to operate heavy machinery. foundation built
overnight Dec 11, 2026, because apparently sleep is just a deploy window
with worse tooling. repo: https://github.com/ozmos343/docs-site
(public; manifest repo fields link to github the same way — local paths
are useless to a public reader, oz Dec 11 2026, and also a great way to
dox your own directory structure for no benefit).

**two faces (oz, Dec 11 2026):** docs.casuconsulto.click = technical /
operational documentation (the operators manual, for when the machine is
on fire and the fire has a runbook). wiki.casuconsulto.click
= personal, vibes-oriented documentation about oz's life (the living
wiki, for when the operator is the thing on fire). one repo, one router, one data layer; `site.json` mode (or
`SITE_MODE` env) decides which face a deployment serves — janus, but
config-driven. manifest entries
carry `wiki_slug` / `docs_slug` cross-links, rendered both ways; docs
answers `/wiki/*` with a signpost preserving deep links, because a 404
is just a signpost that gave up.

**voice rule:** written prose is seriously silly, casu consulto absurdist
energy, humor first-class, vulnerability and maximal authenticity,
lowercase except proper nouns. dry boilerplate is fine for generated
reference; the written voice is never boring. accuracy first in
generated reference; voice lives in intros, section prose, rationale.
the joke is load-bearing or it isn't there — decorative whimsy gets
evicted, structural whimsy gets a parking spot.

## shape

- **one vercel function.** `api/router.js` — every url rewrites to it with
  `?path=`, it dispatches to underscore-prefixed handlers (`_home`,
  `_project`, `_wiki`, `_data`, plus `_lib`/`_store`). one function to
  rule them all, which is either elegant or a hostage situation
  depending on how the debugging is going. same router pattern
  as the projects hub bouncer, so the ssr kit can absorb it as a route
  table. server-rendered html, full content on arrival, js enhancement
  only (search filter) — the page shows up already knowing things,
  like a guest who read the group chat. every page answers `?format=json` / `?format=txt`
  and links them via `rel=alternate` + footer — dumb clients welcome,
  they are honestly our favorite kind.
- **manifest-driven.** `manifest.json` declares each project (name, slug,
  description, prose location, endpoints, generated-docs location). index
  and sections render from it. adding a project = manifest entry + prose.
  no manifest entry, no project; the manifest is the bouncer and it does
  not care how famous your repo thinks it is.
- **generated code docs.** `tools/extract_docs.py` pulls docstrings from
  source (python via `ast`, js via jsdoc) into
  `content/generated/<slug>.json`. seeded with gigglebitch-core (real
  project) and this site's own code (born documented, 46/46 — the
  cobbler's children, for once, have shoes, and the shoes have docstrings).
- **prose.** `content/prose/` — tcpbot's reference manuals are the model
  section (copied, originals untouched); seed prose for the rest.
  `content/prose/deployment-budget.md` is the mechanism chapter for the
  deployment budget + ingest systems (three channels, allotments and
  borrowing, the driver, shadow mode, bundles, runbook), linking the
  specs in ozmos343/deploy-budget rather than forking them, because two
  copies of the truth is just a lie with a sibling.
  `content/prose/how-i-talk-to-the-machine/` is the handbook chapter set
  (index + 15 interlinked chapters: directing not prompting, dictation, alignment,
  staged autonomy, facts vs voice, worked examples, cheat sheet, and
  patterns i actually run — field notes, explicitly non-canonical), built
  from how oz works with tacitus and made to share with a beginner;
  docs primary, wiki `methods` branch cross-linked. tests:
  `node tests/test-handbook.js` (manifest, rendering, link integrity,
  router smoke) and `python3 tests/test_preview.py` (preview shim).
  yes, the documentation has tests. no, that is not a cry for help,
  it is how the links stay un-broken.
- **casu themes.** both faces carry the shared theme selector
  (dec 13 2026 rollout): boot snippet inline in `api/_lib.js`
  layout (data-host follows the face), vendored
  `assets/themes-docs.css` (all 14 themes via the docs adapter in
  ozmos343/themes), hosted selector from themes.casuconsulto.click,
  `◐ theme` button in the topbar. default theme playa — the
  black/green/pink/cyan face docs already wore. regenerate with
  `python3 tools/build-themes.py`; contract is CONTRACT.md in the
  themes repo. tests: `node tests/test-theme-adoption.mjs`.
- **living wiki.** `content/wiki.json` migrated by `tools/migrate_wiki.py`
  from the living-wiki-explorer dataset (copy, never a move — archaeology
  rules, we do not loot the tomb): 19 branches,
  208 entries with full bodies. the explorer's static entry pages + plates
  did not migrate in this pass.

## regenerate (internal: runs against oz's local checkouts)

```bash
python3 tools/extract_docs.py gigglebitch-core ~/workspace/gigglebitch-core/gigglebitch --ext py
python3 tools/extract_docs.py docs-site . --ext js,py
python3 tools/migrate_wiki.py   # refresh wiki copy from the explorer dataset
python3 tools/make_og.py        # og image + touch icon (deterministic)
python3 tools/build-themes.py   # assets/themes-docs.css from ozmos343/themes
```

new generated project: run the extractor, add the manifest `generated`
path, add one static `require` line in `api/_store.js` (dynamic requires
don't bundle — see the comment there; the bundler is a picky eater and
dynamic requires are not on the menu).

## preview

preview-first (oz, Dec 11 2026): iterate on the cloudzy preview
environment, production is a deliberate batched release, not a reflex.
deploys go through the deployment driver — no hand-staged copies, no
deploy scripts, the driver is the only door and it keeps a ledger of
who walked through it:

```bash
~/workspace/deploy-budget/driver/deploy.py docs --channel preview \
  --what "..." --verified "..."
```

that ships the docs face to docs.preview.casuconsulto.click (the wiki
face's registered preview host is wiki.preview.casuconsulto.click —
but see the wiki caveat under deploy, it applies here too). a preview
deploy counts as successful only when the driver-minted token is
observed live at `/.deploy-token` on the preview surface; a green
command with no token is a rumor, not a deploy. under the hood the
driver stages the production file set (`api/ assets/ content/ manifest.json
site.json vercel.json`), rsyncs to `/srv/preview/docs/dist/` on the box,
restarts `preview-docs.service`, ensures the caddy handles, and
curl-verifies the handbook chapter. the box has no node, so
`tools/preview-server.py` (stdlib python, port 8011; trackist holds
8010) ports the docs face of `api/router.js` — python in a node costume,
doing an extremely committed impression — home, sections, prose
manuals, code reference, wiki signpost, `/api/*` json, txt/json twins,
static assets — prefix-aware (`/docs` canonical on
preview.casuconsulto.click, `/preview/docs` legacy on
cloud.casuconsulto.click), root-relative links rewritten under the
prefix, og:url canonical production, `x-robots-tag: noindex` on every
response, because preview is a rehearsal and search engines do not get
invited to rehearsals. the shim is preview-only scaffolding, never in the production
deploy set. shape formalized in trackist `docs/preview-environment.md`.

## deploy

vercel projects `docs` and `wiki`, scope `ozmos`, same code, two faces,
one codebase having an identity it can actually sustain. production
deploys go through the deployment driver, preview-first and batched —
direct vercel cli deploys and hand-staged temp dirs are retired, the
driver's registry manifest already knows the deploy set
(`api/ assets/ content/ manifest.json site.json vercel.json`) and the
linkage for both projects is kept in this repo (`.vercel-docs/`,
`.vercel-wiki/`):

```bash
~/workspace/deploy-budget/driver/deploy.py docs \
  --what "..." --why-prod "..." --verified "..."
```

`--what` says what ships, `--why-prod` says why production now instead
of the batch, `--verified` says what was actually checked — three small
confessions that keep future-us from having to do forensics. success
means the driver-minted token observed live at `/.deploy-token` on
docs.casuconsulto.click; anything less is unverified, however cheerful
the terminal looked.

the wiki face is registered as slug `wiki` (wiki.casuconsulto.click,
preview wiki.preview.casuconsulto.click), but with a caveat that is
load-bearing: the wiki copy needs `site.json` mode flipped to
`wiki`, and the driver does not flip it yet — so wiki deploys manually
until then. do not let the driver ship the docs face wearing a wiki
name tag; that is exactly the kind of two-faces mixup this whole repo
exists to prevent. curl-verify after: docs `/`, a project section,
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
call, not done tonight. (that was the state on the night; the paragraph
stays as the birth certificate, not as a status page.)

## waiting on oz

- documentation pass for player/dashboard/music/rng/hub (manifest
  placeholders are in, holding the seats like coats on chairs), and prose expansion for the seed sections.
