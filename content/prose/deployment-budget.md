# deployment budget + ingest — shipping without eating the quota

on Dec 11 2026 we made 103 production deployments in a day and
vercel's free tier, which allows 100 per rolling 24 hours across
every project combined, quite reasonably told us to sit down.
trackist alone had 29. the dashboard had 18, the player 15, the
hub 13 — and most of those weren't code, they were content wearing
a deployment costume: data syncs, card edits, theme definitions,
shipped by uploading a whole site because that was the only door.

this chapter is the fix, in two halves. the **deployment budget**
governs the scarce channel: every vercel deployment is a tracked
request with a reason, projects get allotments, and overspend has
to be argued for out loud. **ingest** shrinks how much traffic
needs that channel at all: content, data, and templates publish as
standard-form bundles to our own infrastructure and render on
demand, no quota but our own disk. one rations the bridge, the
other builds a second road so the bridge stops being the commute.

status, honestly: oz approved the build Dec 11 2026, budget first,
then ingest, and the budget starts in shadow mode (below) before
it is allowed to block anything. this chapter describes the system
as specified and rolling out. the specs are the source of truth —
[the budget spec](https://github.com/ozmos343/deploy-budget/blob/main/SPEC.md)
and [the ingest spec](https://github.com/ozmos343/deploy-budget/blob/main/INGEST-SPEC.md)
in ozmos343/deploy-budget, archived with every other spec in
[ozmos343/specs](https://github.com/ozmos343/specs). if this prose
and a spec disagree, the spec wins and this chapter has a bug.

## three channels, choose deliberately

every shipment picks a channel. the default question is no longer
"deploy it" but "which channel does this change belong in" — and
the answer is ingest unless the change is genuinely code.

| channel | carries | quota | governed by |
|---|---|---|---|
| vercel deploy | shell, router, middleware, new code | 100 per rolling 24h, all projects | the budget |
| ingest | content, data, templates, fragments, static assets | ours | the ingest spec |
| preview | work in progress, verification | ours | the preview environment |

- **vercel** stays in front as the permanent router and edge. its
  deployments become rare, deliberate, batched releases of actual
  code — and each one spends from the budget below.
- **ingest** is `api.casuconsulto.click/ingest/<project>` on the
  ec2 box. publishing there costs nothing scarce, so content moves
  at whatever pace the work actually moves.
- **preview** is the cloudzy box, `preview.casuconsulto.click` and
  per-project staging hosts. iterate there, verify there, and only
  promote what survived. preview deploys are not vercel deployments
  and never count against anything. user-facing, this mode is
  called **development** (oz, dec 13 2026): when a canonical url
  serves it, the pill reads "(under development)", and
  `?env=dev` / `?env=development` work as aliases for
  `?env=preview`. the identifiers — channel name, hostnames,
  cookie values, `x-served-from` — stay `preview`.

code-shaped iteration (trackist's 29) is answered by preview-first.
content-shaped churn (the dashboard's 18) is answered by ingest.
the budget governs whatever still genuinely needs vercel.

## the budget rules

the budget is policy, the limit is physics, and both are checked
on every deployment. a budget-legal deploy that vercel would
reject is still gated, because arithmetic does not care about our
feelings.

- **the window** is a rolling 24 hours, mirroring vercel's. no
  calendar reset, no rollover of unused allotment. yesterday's
  restraint does not bank today's spree.
- **the pool**: 90 of the 100 are allocatable. the held-back 10
  are physics headroom plus the defect-fix reserve.
- **the allotment** per project is
  `floor(90 / deployed projects)`, where a deployed project is a
  vercel project under the ozmos scope with at least one
  deployment in the trailing 30 days, recomputed daily. at 28
  projects that is 3 deployments per project per rolling 24h,
  which is either plenty or a sign the work belongs in preview or
  ingest.
- **the reserve** is whatever is left:
  `100 - allotment * deployed projects` (16 at 28 projects). a
  deployment charges, in order: the project's own unused
  allotment, then a borrowed slot, then reserve, then overdraft.
- **borrowing** only works from a project with unused allotment in
  the current window — the donor actually gives something up, no
  borrowing from an empty chair. it requires oz's explicit
  confirmation naming the donor and oz's written justification.
  the driver proposes the donor with the largest unused allotment;
  oz confirms or picks another. borrowed slots create no debt
  beyond the window. the ledger remembers, the math does not.
- **defect fixes** draw from reserve with a justification but no
  donor hunt, per the standing rule that fixes to shipped work go
  immediately. broken in production outranks tidy bookkeeping.
- **overdraft** is only reachable by bypass or by reconciliation
  discovering unaccounted deployments. it is a reported state,
  never a silent one: negative headroom, and the next deploys
  require borrowing until the window clears.
- **the hard gate**: at a rolling vercel count of 100, nothing
  deploys regardless of budget state. the api reports when the
  next slot frees — oldest deployment in the window plus 24h — so
  "wait" comes with a timestamp instead of a shrug.
- a deployment is any vercel deployment creation, production or
  preview, ready or error. the attempt consumes the slot, so the
  attempt is what counts. failed deploys are not free just because
  they were also embarrassing.

## reason vs justification — two fields, two authors

every deployment is a tracked request, including gated and denied
ones. how often the gate bites is itself a stat worth having.

- the **reason** comes from tacitus, the requesting agent: why
  this deploy is warranted at all. three structured fields, not
  free text, because free text decays into boilerplate:
  `reason_what` (what ships, concretely — feature, commit),
  `reason_why_prod` (why production now, why not batch or
  preview), and `reason_verified` (what was actually checked
  before asking). a request that cannot fill all three is a deploy
  that should not happen, and the empty field says so.
- the **justification** comes from oz: why *overspending* is
  warranted. it exists only on borrows and reserve draws, it is
  preserved verbatim, and the driver never invents one and never
  self-confirms. overspend is argued, not taken.

automated requesters (crons) use pre-registered reason templates
with the specifics filled in — what ships: the shell diff; why
prod: scheduled sync; verified: the script's own curl checks. the
ledger keeps requester, project, environment, status, charge
source (`allotment`, `borrowed:<donor>`, `reserve`, `overdraft`),
deployment id and url, and outcome, so reporting can answer "who
shipped what, why, and what did it cost" without archaeology.

## the driver — one door

all deployments route through one driver script — prod, preview,
and ingest shipments alike: chats, scripts, and crons. it is the
only sanctioned deploy path, which is what makes the budget a
system instead of a suggestion (oz, Dec 11 2026 ~23:25 cst).

```bash
deploy <project> [--channel prod|preview] \
  --what "..." --why-prod "..." --verified "..." \
  [--requester <chat-or-cron-name>] \
  [--borrow-from <project> --justification "..." --confirmed] \
  [--dry-run]
```

`--channel preview` stages the deploy set, rsyncs it to
`/srv/preview/<label>/dist/` on the cloudzy box, and verifies it
at `<label>.preview.casuconsulto.click` — label is the root
subdomain (tunes, glitch, barback; hub for the apex), wildcard
dns and the generic preview-host service mean every project's
vhost is ready before its first deploy. preview is unbudgeted;
the reason fields are still mandatory. projects that own a
preview shim (trackist, tunes, docs) run their own
deploy-preview script through the driver, or the driver refuses
rather than clobber the shim.

the driver reads the project's deploy config from the registry
(source dir, deploy set or existing deploy script, vercel project,
verify urls — existing scripts like deploy-hub.sh become callees,
not casualties), creates the request via the budget api, and on
approval runs the deploy, records the outcome, runs the project's
verify checks, and records whether it verified live.

exit codes are the contract, because agents read exit codes more
reliably than vibes:

| exit | meaning |
|---|---|
| 0 | deployed |
| 2 | needs borrow — json on stdout naming the proposed donor |
| 3 | hard gated — next-slot-free included |
| 4 | budget api unreachable, failed closed |
| 5 | deploy failed, and the failure is recorded |
| 6 | usage error, usually missing reason fields |
| 7 | deployed, but the deploy token was not observed live |

on exit 2 the requesting agent brings the justification prompt to
oz in chat and resubmits with `--borrow-from`, `--justification`,
and `--confirmed` once oz has actually said the words. on exit 3,
wait for the timestamp or move the work to preview/ingest, which
is usually the real answer wearing a fake moustache.

`--dry-run` creates no request and deploys nothing; it prints the
gate decision that would apply. ask before spending, free of
charge.

if the api is unreachable the driver fails closed (exit 4) —
except `--emergency` with a justification, which deploys, logs the
request locally, and syncs it to the ledger when the api returns.
emergencies show in reporting as emergencies. the escape hatch
exists, and it leaves footprints.

## deploy tokens — success means observed live

every deployment mints a unique token, `<label>-<128-bit
base32>`, generated by the driver, recorded in the ledger at
request time, and injected into the artifact as `/.deploy-token`.
after deploying, the driver fetches that file back from the live
surface — canonical host for prod, preview vhost for preview,
the active-bundle surface for ingest — cache-busted, and
compares. **a deployment is successful only when its minted
token is observed live.** mismatch or absence is outcome
`unverified`, exit 7, however green the deploy command looked; a
script that drops `.deploy-token` from its deploy set reads
unverified until it ships the file, which is the point — the
ledger now distinguishes "the command exited 0" from "the thing
that is live is the thing we shipped."

the token is a proof-of-deployment nonce, publicly fetchable by
design. it is not a credential and grants no access, so the
ledger stores it in full. bypass deployments have no token, and
that absence is exactly how they stay distinguishable: live, but
not sanctioned, and visibly so.

## new projects start deploy-ready

future projects start the same way, and the start is executable:

```bash
driver/new-project.py <label> [--canonical <host>] [--slug <slug>]
```

registry entry, preview directory, caddy vhost block
(backup/validate/reload, neighbors verified), next steps printed.
preview vhost ready before the first deploy, deploys through the
driver from day one, token on every shipment. no project should
ever again be invented first and wired into shipping later.

## shadow mode first, gate second

the system earns the right to block. rollout, in order:

1. **shadow mode**: api, ledger, and reconciliation live; the
   driver records requests and reports gate decisions but does
   not block. exit criterion: the ledger matches vercel's count
   for three consecutive days. until the bookkeeping provably
   agrees with physics, it gets to observe, not govern.
2. **gate on**: the driver blocks on needs-borrow and the hard
   gate. the AGENTS.md standing rule — all deployments through
   the driver, token observed live or it did not succeed — is
   already written (Dec 11 2026); enforcement flips when shadow
   exits, and until then nobody claims gating that is not on.
3. **sweep the callers**: deploy-hub.sh, the dashboard sync cron,
   per-project deploy scripts, dash refresh — each routed through
   the driver with its requester name and reason template. until
   swept, their deploys reconcile as unaccounted, which is the
   visible to-do list, written by the system itself.
4. **dashboard module** ships once the api state is trusted.

reconciliation is what makes "all deployments route through the
driver" a verifiable claim instead of a hope: the api polls
vercel's deployment list (every 15 minutes, and lazily on read if
stale), matches by deployment id, and any unmatched deployment
becomes a ledger entry with requester `unaccounted`, status
`bypass`, no reason, charged to its project. v1 is convention plus
detection, not a credential hard gate — if bypasses actually
happen, that evidence justifies the hard gate later. legibility is
the enforcement.

## ingest — the standard form

an ingest deployment is a bundle: files plus a manifest that
describes them completely enough that the receiving side needs no
project-specific knowledge to validate, store, activate, verify,
or roll back. the manifest carries the project, commit, build
time, kind, every file with its sha256 and size, entrypoints,
verify checks, and provenance.

- **kinds**: `data` (records the ssr layer renders from),
  `template` (rendering code/templates the ssr service loads),
  `assets` (static files served as-is), `fragment` (a component
  other properties embed via the registry). one bundle may carry
  several kinds; the manifest says which.
- **content-addressed storage**: files are stored by sha256.
  re-ingesting unchanged files costs nothing, and identical
  bundles dedupe to the same activation. shipping the same thing
  twice is a no-op, not a second helping.
- **provenance is part of the form**: requester, the same
  reason-field discipline as the budget ledger, and test results
  (suite, pass/fail counts, report hash). an ingest with no
  provenance is rejected, same as a deployment request with no
  reason. unbudgeted does not mean unexamined.
- **verify checks travel with the bundle**: urls plus expectations
  (status, contains). a bundle that fails its own verification
  does not stay active. it brought its own exam and flunked it.
- **no secrets in bundles.** configuration and credentials live in
  the service environment, never in the artifact; the ingester
  scans for credential-shaped content and rejects. the manifest
  schema is versioned (`"form": 1`) and unknown versions are
  rejected rather than guessed at.

activation is a pointer flip, not a copy. submitting a bundle
validates and stores it without activating; activating flips the
project's active pointer atomically, runs the bundle's verify
checks against the live urls, and records the outcome. on verify
failure it flips back automatically — auto-rollback, no human
required at 2am — and the previous bundle remains addressable.
manual rollback is one call, no rebuild, exercised without
ceremony when verify or eyeballs say so. the ssr service reads the
active bundle per request (or caches keyed by bundle id, so
activation is also cache invalidation), which means the canonical
url never changes while what renders behind it does.

every ingest shipment also lands in the deployment ledger with
channel `ingest` and charge `unbudgeted`, reason fields and
provenance attached. one ledger for every channel; the vercel
line flattening over time is the measurable goal, and the
per-project reporting is the scoreboard for each migration (hub
first as the proof, then dashboard data, player data, themes —
the dec 11 audit, in order).

## reporting — where to look

both apis live on the ec2 box behind the existing caddy router at
api.casuconsulto.click, alongside gigglebitch at root and bidipoqo
under `/bidipoqo`: budget at `/budget`, ingest at `/ingest`.
bearer-token auth on reads and writes. **the ledger is not
public** — reasons and justifications are internal deliberation,
reads are authed, and the dashboard's public view never carries
them. aggregate counts may go public later, by oz's call only.

budget api surface:

- `GET /budget` — rolling vercel count, next slot free at,
  denominator, allotment, reserve remaining, per-project
  used/allotment/borrowed/lent/headroom.
- `POST /budget/requests` — create a request with reason fields;
  returns `approved`, `needs_borrow` with a proposed donor, or
  `hard_gated` with next-slot-free.
- `POST /budget/requests/:id/borrow` — attach donor,
  justification, confirmation; re-runs the gate.
- `POST /budget/requests/:id/outcome` — deployment id, url,
  ready/error, verified-live.
- `GET /budget/ledger` — entries filterable by project,
  requester, status, window; reasons and justifications inline.
- `POST /budget/reconcile` — ingest vercel's deployment list,
  charge and flag the unaccounted.

ingest api surface:

- `POST /ingest/<project>` — submit manifest + files; validated,
  stored content-addressed, not activated; returns the bundle id.
- `POST /ingest/<project>/activate` — flip the pointer, run
  verify, flip back on failure.
- `POST /ingest/<project>/rollback` — flip to the previous bundle.
- `GET /ingest/<project>` — active bundle, previous bundle,
  recent history with provenance.
- `GET /ingest` — every project's active bundle and last ingest
  time: what is live, since when, shipped by whom.

the dashboard module — budget state with per-project bars, the
request ledger with bypasses flagged, authed view only — lands in
the dashboard as a wired-in module consuming this api, once the
api state is trusted. it is a client, not a second source of
truth. until then the api and ledger are the reporting.

## runbook — when the gate bites

- **exit 2, needs borrow**: the project is out of allotment. first
  ask whether this is actually vercel-shaped work, or content
  that belongs in ingest, or iteration that belongs in preview.
  if it truly ships to production now, bring oz the proposed
  donor and ask for the justification in his words; resubmit with
  `--borrow-from`, `--justification`, `--confirmed`. never invent
  the justification, never self-confirm.
- **exit 3, hard gated**: the rolling count is at 100 and physics
  has spoken. the response carries next-slot-free (oldest
  deployment in window + 24h). preview and ingest keep working;
  only vercel waits. batch the release for when the slot frees.
- **exit 4, api unreachable**: check the budget service on the ec2
  box (`api.casuconsulto.click/budget`) before concluding anything
  else is broken. preview work on the cloudzy box is unaffected.
  `--emergency` exists for genuine emergencies and syncs its log
  entry when the api returns; routine impatience is not one.
- **a bypass shows in the ledger**: something deployed outside
  the driver. find the caller and sweep it through the driver
  with a requester name and reason template. the bypass entry is
  the to-do list item; deleting the evidence is not on the list.
- **reconciliation looks stale**: if the vercel api is down, the
  gate uses the last known rolling count plus ledger charges
  since, and says so. stale data is labeled, never silently
  trusted. wait for fresh data before arguing with the numbers.
- **borrowing every day**: then the allotment formula is wrong,
  not oz. reporting shows borrow frequency per project precisely
  so the formula gets revisited on evidence instead of endured.
- **a bad bundle activated**: verify failure flips it back on its
  own; manual rollback is `POST /ingest/<project>/rollback`, one
  call, previous bundle byte-identical. blast radius is one
  project, one pointer.
- **ingest api down**: shipping pauses, the site does not. ingest
  being down never takes anything live down with it; channel-1
  deploys remain available under budget for genuine emergencies.

## the toggle: preview on the canonical url

dec 12 2026, oz corrected the design: the ssr layer is the
router. no middleware reading flags, no global config, no dns
flips. a project's canonical url hits a dumb vercel shell whose
only job is rewriting page traffic to the ssr router on the ec2
box (`api.casuconsulto.click/ssr/<slug>/`). the router reads a
per-project switch — server-side, per request — and serves
either prod (the project's active ingest bundle) or preview
(fetched from `<label>.preview.casuconsulto.click`, badge
injected, noindex stripped so the canonical url stays
indexable). rng went first.

flipping is a driver command with a reason, ledger-recorded
like everything else here:

    driver/switch.py flip rng preview --reason "eyeball it"
    driver/switch.py flip rng prod --reason "verified"

visitors can override for themselves with `?env=preview` or
`?env=prod` (sticks in a cookie; `?env=clear` drops it), every
response carries `x-served-from: prod|preview|prod-fallback`,
and if the preview origin falls over the canonical url fails
open to prod instead of falling over with it. the badge — a
small pink "preview" pill, bottom-left — is how you know. tap
it to clear your override. contract and onboarding:
deploy-budget `docs/toggle.md`.

the whole apparatus exists so that shipping stays deliberate at
whatever speed the work moves: content at ingest speed, iteration
at preview speed, production code at budget speed, and every bit
of it written down with a reason. the quota stopped being
invisible the day it bit us. now it has a ledger, a door, and —
most importantly — a second road.
