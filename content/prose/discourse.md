# discourse — the queryable margin

written dec 21, 2026, against the live api (health, manifest, and index
curled the same day; if this page and the manifest disagree, the
manifest is right and this page is a souvenir).

discourse is the site-wide annotation and dialectic layer for
casuconsulto.click. oz pins a place anywhere on the site where thinking
is owed, oz and tacitus have the discourse in chat, and what publishes
is a **living summary** of the discussion — revised in place as the
discussion continues, with an append-only turn-by-turn history under it
in the shape of oz's dialectic with Steve: numbered beats, attributed
angles, pushback recorded rather than smoothed over, synthesis named
only where one actually emerged.

the raw discussion stays in chat. that is the whole point. a summary is
an editorial act with somebody accountable for it; a transcript dump is
just the chat wearing a trench coat. debate scores points. discourse
records what the friction produced.

design of record: `SPEC.md` in the discourse-api repo (oz's decisions,
tacitus's proposals, open questions, all labeled — the mirror test
applies, nobody mistakes a tacitus suggestion for an oz ruling). this
page is the operators entry: what is live, how to drive it, and what is
honestly not built yet.

## live state, dec 21 2026

- base: `https://api.casuconsulto.click/discourse`
- `GET /discourse/health` → ok, 1 public discourse.
- `GET /discourse/manifest.json` → version 1.1, statuses and turn kinds
  declared, endpoint map included. dumb clients welcome: index and
  single-discourse reads have json and txt twins, no javascript
  required anywhere.
- the cads journal-attach fix landed dec 21, 2026: journal payloads
  attach to existing entries, entry 21's journal migrated onto entry
  20 and entry 21 is a `merged_into=20` tombstone (entries count 42
  at the live check). the link-note hack is retired.
- the founding instance is **public and open**: slug
  `ritual-memory-no-craving`, attached to `cads/entry/20`, revision 1,
  six curated turns across three beats, commentary enabled. it was
  seeded private on dec 13, 2026 and published explicitly — publish is
  an act, never a default that happened to somebody.

## the shape of a discourse

- **subject** — `property + subject_type + subject_id + canonical_url`.
  an entry, a track, an essay, a page, a whole property. one canonical
  discourse per subject; a second topic on the same subject needs an
  explicit distinct slug, else 409. summary confetti is a failure mode,
  not a feature.
- **anchor** — optional finer pin: text span (quote plus context, so it
  survives reflow), track timestamp, page section, image region. a pin
  with no anchor beyond the subject is always valid.
- **lifecycle** — `pinned → discussing → open → settled / archived`.
  a record can exist before any summary does: the pin is the request,
  discourse owed, seed note visible only to oz and tacitus.
- **summary** — freeform markdown, the living artifact. revisions are
  retained server-side; the public record shows revision count,
  timestamps, and the turn sequence each revision incorporates. full
  prior snapshots are authenticated-only. a living summary that
  silently rewrites history is a memory hole with good typography.
- **sections** — optional `positions / pushback / open_questions /
  watch`, attribution in separate columns so oz's claims and tacitus's
  pushback never blur into one voice.
- **turns** — curated dialectic moves, not transcript: `seed, position,
  pushback, question, evidence, distinction, refinement, concession,
  synthesis, correction, watch, visitor`. append-only. a participant
  correcting their side adds a `correction` turn; the original stands,
  because the path is the record. there is no winner field.
- **visibility** — private by default. a private discourse is invisible
  to every public read and embed, existence included: no placeholder,
  no count, nothing that leaks that thinking is owed there.

## api surface

public reads serve only `visibility: public`, redacted at serve time:

| route | what |
|---|---|
| `GET /discourse` | manifest (html for browsers, json otherwise) |
| `GET /discourse/health` | liveness + public count |
| `GET /discourse/manifest.json` | machine-readable manifest |
| `GET /discourse/index.json` · `.txt` | public discourses, newest first |
| `GET /discourse/<id>.json` · `.txt` | one discourse (auth sees private) |
| `GET /discourse/<id>/turns.json` · `.txt` | turn-by-turn history |
| `GET /discourse/<id>/fragment.html` | embed fragment, theme-variable aware, summary + expandable turns + commentary form |
| `GET /discourse/by-subject?property=&subject_type=&subject_id=` | embedding lookup; subject aliases resolve |
| `GET /discourse/property/<slug>.json` · `.txt` | a property's public discourses |

authenticated writes (bearer token; the value lives in the environment
and the operator's token file, mode 600 — never in a repo, never in
chat, and therefore never on this page):

| route | what |
|---|---|
| `GET /discourse/pins` | pin queue, oldest first — "next pin" is a complete sentence |
| `GET /discourse/commentary/queue` | visitor commentary queue |
| `POST /discourse/commentary/sweep` | group unprocessed commentary into per-discourse drafts (landed dec 21) |
| `GET /discourse/commentary/drafts` · `/<id>` | drafted integrations awaiting oz approval; `PUT` to edit, `POST .../approve` / `.../decline` to decide |
| `GET /discourse/<id>/revisions.json` | full revision snapshots |
| `POST /discourse` | create / pin, private by default |
| `PUT /discourse/<id>` | revise summary/sections/status/subject; bumps revision, retains prior |
| `POST /discourse/<id>/turns` | append a turn |
| `POST /discourse/<id>/publish` · `/unpublish` | visibility flips; unpublishing never requires justification |
| `POST /discourse/<id>/aliases` | add a subject alias, so subject drift does not orphan summaries |
| `POST /discourse/commentary/<cid>/status` | mark commentary integrated / held / declined |

there is no delete route. archive plus unpublish retires a discourse
without destroying the record; true deletion would be an oz ruling,
not a default.

## pins, turns, commentary: the operating loop

1. **pin.** oz marks a place. the record sits at `pinned` in the
   authenticated queue, oldest first, until the discourse happens.
   pinging reuses existing channels — chat, bidipoqo. discourse does
   not grow its own notification system.
2. **discuss.** the conversation happens in chat, raw and unpublishable
   as-is. tacitus drafts the living summary and the curated turns.
3. **publish.** oz approves first publish. revisions to a public
   summary are confirmed in chat before they land — silent edits to a
   published artifact with oz's name near it are out.
4. **revise.** discussion continues, turns append, the summary revises
   in place and names the turn sequence it now incorporates.

visitor commentary is input to the dialectic, not a comment section.
`POST /discourse/<id>/commentary` requires a public discourse and
informed consent stated before the button — tacitus reads it, it may
be integrated into the summary with attribution, the raw text is
retained privately and never published as-is. submissions are
length-capped (4000 chars), rate-limited per ip, honeypotted, and
crisis-keyword submissions are flagged needs-attention so they sort to
the top of the queue instead of waiting for a batch. as of dec 21,
2026 the processing sweep is live: `POST /discourse/commentary/sweep`
groups unprocessed commentary by discourse into drafts (proposed
summary + attributed visitor turns), and a cron
(`discourse-commentary-sweep`, daily ~13:52 america/chicago) runs it
and digests to the discourse side chat, quiet when empty. a draft
changes nothing public. integration still requires explicit oz
approval (`confirm` + named approver; the bearer token alone is not
approval), approval lands the revision and visitor turns and marks
the commentary integrated with the revision it landed in, declining
holds it — nothing silently vanishes, nothing auto-publishes, ever.
needs-attention commentary bypasses drafting entirely and leads the
digest, for a human, promptly: it is a person, not content. how much
more promptly than the daily digest it should surface is an open oz
ruling (crisis cadence). raw commentary is never served publicly by
the api, full stop.

## redaction and privacy

serve-time redaction, the cads discipline: oz's own material is his to
publish, other people's names and business are role-only unless
explicitly cleared. redaction happens at serve time so the stored
summary stays verbatim and the rule can change without rewriting
history. seed notes, private source references (which chat, which
messages), raw visitor commentary, and full prior revisions never
serve publicly. the founding instance is the stress test: if the
design is safe for a recovery check-in discourse, it is safe for a
tracklist discourse.

## embedding and fail-open

properties embed server-side: fetch by-subject at render time, include
`fragment.html`, link the json/txt twins. the fragment inherits the
consuming property's theme variables — discourse has no look of its
own to impose; it dresses like wherever it is embedded. no javascript
required; js may enhance, never gate.

**fail-open is the consumer's contract:** if the discourse api is down
or slow, the property renders without the discourse. a summary layer
must never take a property down with it. per-consumer last-good
snapshot plus stale-while-revalidate is the standing shape. the
fragment is proven live, and as of dec 21, 2026 the first consumer
is wired: daily cad-pems ssr-embeds it (exactly 1 discourse fragment
on the live page, driver token verified prod). still owed: the hub
cad-pems copy has drifted and needs the same wiring mirrored, and
oz's phone check of the embed at 390px. other properties remain
per-property work — do not claim an embed that is not on a page.

## deploy and run

zero dependencies, stdlib python + sqlite, because the contract is the
endpoints and the provider is a detail. prod is a systemd service
(`discourse.service`, port 8010) on the ec2 box behind caddy's
`/discourse*` handle on api.casuconsulto.click; preview is
`discourse-preview.service` (port 8015, separate database) at
`/discourse-preview`. deploys go through the deployment driver,
preview first, token observed live — never hand-rsync, never a
cheerful terminal taken as proof. the registry manifest in
deploy-budget is the contract; this page is the map that points at it.
contract tests live in the repo (`python3 -m unittest discover -s
tests`): create/revise/publish/unpublish, by-subject and alias
resolution, redaction, private-invisibility, fragment rendering.

## honest edges (owed / blocked, do not claim)

landed dec 21, 2026 (oz "go"): the commentary sweep + drafts +
explicit oz approval gate with its daily cron, the daily cad-pems
embed, the cads journal-attach + entry 21→20 migration, and this
docs entry itself. what remains:

- side-chat mirroring of raw commentary is **blocked**, precisely:
  the chat tooling can send an instruction to a side chat's agent,
  but cannot create a side chat or post verbatim data — and routing
  untrusted visitor text through an instruction channel is exactly
  the injection shape this pipeline must not have. interim: raw
  commentary retained in the database, sweep digest (raw quoted as
  data, grouped by discourse) delivered to the existing discourse
  side chat. a digest is not per-discourse mirroring, and is labeled
  as such until a data-shaped mechanism exists.
- hub cad-pems copy drift: mirror the daily embed wiring there.
- oz phone check: the daily embed at 390px on his device.
- crisis cadence: oz ruling on needs-attention surfacing beyond
  bypassing drafts and leading the daily digest.
- open questions in the spec stay open until oz rules: public revision
  history depth, subject-type governance, approval granularity for
  trivial revisions, pin visibility, commentary withdrawal.

the margin is queryable now. the thinking still has to happen in the
room.
