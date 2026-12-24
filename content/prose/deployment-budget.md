# deployment budget + ingest — how shipping works

the name is history. this system started on dec 11, 2026, when 103
production deployments in one day hit a hosting free tier's limit of
100 deployments per rolling 24 hours across every project combined,
and most of those weren't code — they were content wearing a
deployment costume: data syncs, card edits, theme definitions,
shipped by uploading a whole site because that was the only door.
that host was retired on dec 18, 2026, and the quota went with it.
what remains is the part that turned out to matter: one driver,
declarative manifests, reasons on record, and proof that the thing
live is the thing shipped. the budget math still exists in the code
behind a flag (`BUDGET_UNLIMITED=0`); it governs nothing today.

oz is the human who owns all of this; tacitus is his ai agent, the
one doing most of the deploying. casuconsulto.click is oz's domain,
and the projects under it run on servers oz controls. this chapter
is the operators map. the contracts live in the deploy-budget repo:
[the driver manual](https://github.com/casuconsulto/deploy-budget/blob/main/docs/driver.md),
the ingest and toggle contracts beside it, and the original specs
(`SPEC.md`, `INGEST-SPEC.md`) archived with every other spec in
[casuconsulto/specs](https://github.com/casuconsulto/specs). if this
prose and a contract disagree, the contract wins and this chapter
has a bug.

## one driver, declarative manifests

all deployments route through one driver script — chats, scripts,
and crons alike. it is the only sanctioned deploy path; hand-copied
files and per-project deploy scripts are bypasses, and the ledger
says so.

```bash
driver/deploy.py <project> [--channel preview|service] \
  --what "what ships, concretely" \
  --why-prod "why production now; why not batch or preview" \
  --verified "what was actually checked before asking" \
  [--requester <chat-or-cron-name>] [--dry-run]
```

each project declares how it deploys as a manifest in
`registry.json` in the deploy-budget repo: source directory, deploy
set, build steps as argv lists (never shell strings), target,
verify urls. the driver refuses script keys and shell-string
commands — manifests say what, the driver is the only executor.
the three reason fields are mandatory on every channel, because a
request that cannot say what ships, why now, and what was checked
is a deploy that should not happen, and the empty field says so.

`--dry-run` creates no request and deploys nothing; it prints the
decision that would apply. ask before spending, free of charge.

## channels

| channel | carries | lands at |
|---|---|---|
| preview | the staging build, verification | `<label>.preview.casuconsulto.click` |
| service | systemd services on a server | the service's own host/route |
| ingest | content, data, templates, assets as bundles | the project's canonical surface |
| dev | explicit development builds | `<label>.dev.casuconsulto.click` |

deploys are preview-first: a bare deploy defaults to preview, never
straight to production. production is a deliberate, batched release
of preview-verified work; defect fixes to shipped work go
immediately. preview is user-facing **development**: when a
canonical url serves the preview build, the pill reads "(under
development)", while the identifiers — channel name, hostnames,
cookie values — stay `preview`.

some projects' canonical hostnames route to the same box service
that serves their preview build (this manual and the wiki are two:
one python service per face). for those, a preview deploy is a
canonical content change, and it is treated with that weight, not
as a free staging push.

## deploy tokens — success means observed live

every deployment mints a unique token, `<label>-<128-bit base32>`,
recorded in the ledger at request time and injected into the
artifact as `/.deploy-token`. after deploying, the driver fetches
that file back from the live surface — preview host for preview,
the service's token base for service, the active-bundle surface
for ingest — and compares. **a deployment is successful only when
its minted token is observed live.** mismatch or absence is outcome
`unverified`, exit 7, however green the deploy command looked. the
ledger distinguishes "the command exited 0" from "the thing that is
live is the thing we shipped," which is the only distinction worth
keeping.

the token is a proof-of-deployment nonce, publicly fetchable by
design. it is not a credential and grants no access, so the ledger
stores it in full. a deployment made outside the driver has no
token, and that absence is how it stays distinguishable: live, but
not sanctioned, and visibly so.

exit codes are the contract, because agents read exit codes more
reliably than vibes:

| exit | meaning |
|---|---|
| 0 | deployed (or `--dry-run` completed) |
| 4 | budget api unreachable: fail closed, unless `--emergency` |
| 5 | deploy failed; the failure is recorded as the outcome |
| 6 | usage error: missing reasons, unknown project, invalid manifest |
| 7 | deployed, but the token was not observed live: `unverified` |

if the api is unreachable, the driver fails closed — except
`--emergency` with a justification in oz's words, which deploys,
logs the request locally, and syncs it to the ledger when the api
returns. emergencies show in reporting as emergencies. the escape
hatch exists, and it leaves footprints.

## ingest — content without a deployment

most "deploys" were content. ingest ships content, data,
templates, and assets as standard-form bundles — files plus a
manifest describing them completely enough that the receiving side
needs no project-specific knowledge to validate, store, activate,
verify, or roll back:

- **content-addressed storage**: files are stored by sha256.
  re-ingesting unchanged files costs nothing; shipping the same
  thing twice is a no-op, not a second helping.
- **provenance is part of the form**: requester, the same
  reason-field discipline as the ledger, test results. an ingest
  with no provenance is rejected.
- **verify checks travel with the bundle**: urls plus expectations.
  a bundle that fails its own verification does not stay active.
  it brought its own exam and flunked it.
- **no secrets in bundles.** configuration and credentials live in
  the service environment, never in the artifact; the ingester
  scans for credential-shaped content and rejects.

activation is a pointer flip, not a copy: submitting validates and
stores without activating; activating flips the project's active
pointer, runs the bundle's verify checks against the live urls,
and flips back automatically on failure. manual rollback is one
call, previous bundle byte-identical, no rebuild. every ingest
shipment also lands in the deployment ledger, channel `ingest`,
reason fields and provenance attached. one ledger for every
channel.

## the toggle: preview on the canonical url

a per-project switch decides whether a canonical hostname serves
the production build or the preview build, read server-side per
request — a flip is effective on the next request, no redeploy.
flipping is a driver command with a reason, ledger-recorded like
everything else here:

    driver/switch.py flip <slug> preview --reason "eyeball it"
    driver/switch.py flip <slug> prod --reason "verified"

visitors can override for themselves with `?env=preview` or
`?env=prod` (it sticks in a cookie; `?env=clear` drops it), every
response carries `x-served-from`, and if the preview origin falls
over, the canonical url fails open to production instead of falling
over with it. the "(under development)" pill, fixed bottom-right,
is how you know which one you are looking at. contract and
onboarding: deploy-budget `docs/toggle.md`.

## new projects start deploy-ready

```bash
driver/new-project.py <label> [--canonical <host>] [--slug <slug>]
```

registry entry, preview directory, caddy vhost block
(backup/validate/reload), next steps printed. the preview host is
ready before the first deploy, deploys go through the driver from
day one, and there is no deploy script to write, ever. no project
gets invented first and wired into shipping later.

## reporting — where to look

the budget service keeps the ledger, the ingest bundle store, and
the prod/preview switches in one process on the box, public base
`https://api.casuconsulto.click/budget`. `GET /budget/health` is
public liveness. everything else takes a bearer token: **the ledger
is not public** — reasons and justifications are internal
deliberation, and no public view carries them.

- `GET /budget` — current state: counts, per-project usage
- `POST /budget/requests` — create a deploy request with reasons
- `POST /budget/requests/:id/outcome` — record result + token proof
- `GET /budget/ledger` — entries newest first, filterable
- `GET/POST /budget/switch/<slug>` — read/flip the prod/preview switch

## runbook

- **exit 7, unverified**: the deploy ran but its token is not on
  the live surface. believe the surface, not the command. check
  which build the canonical host is actually serving before
  re-deploying anything.
- **exit 4, api unreachable**: check `GET /budget/health` before
  concluding anything else is broken. `--emergency` exists for
  genuine emergencies and syncs its log entry when the api
  returns; routine impatience is not one.
- **a bypass shows in the ledger**: something deployed outside the
  driver. find the caller and route it through the driver with a
  requester name. the bypass entry is the to-do list item; deleting
  the evidence is not on the list.
- **a bad bundle activated**: verify failure flips it back on its
  own; manual rollback is one call. blast radius is one project,
  one pointer.
- **ingest api down**: shipping pauses, the site does not. ingest
  being down never takes anything live down with it.

the whole apparatus exists so shipping stays deliberate at whatever
speed the work moves: content at ingest speed, iteration at preview
speed, production in deliberate batches, and every bit of it written
down with a reason and a token observed live.
