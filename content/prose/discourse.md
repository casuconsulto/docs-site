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
- `GET /discourse/manifest.json` → version 1.0, statuses and turn kinds
  declared, endpoint map included. dumb clients welcome: index and
  single-discourse reads have json and txt twins, no javascript
  required anywhere.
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
the top of the queue instead of waiting for a batch. integration is
manual: tacitus drafts, oz approves, the commentary is marked
integrated / held / declined so nothing silently vanishes. raw
commentary is never served publicly by the api, full stop.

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
fragment is proven live; wiring a specific property page to
fetch-and-include it is per-property work, and the daily cad-pems ssr
wiring is still owed — do not claim an embed that is not on a page.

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

## honest edges (not landed, do not claim)

- visitor commentary is stored, flagged, and queued; the scheduled
  processing sweep and side-chat mirroring are a later phase.
  integration today is manual, by tacitus, with oz approving.
- embedding is proven at the fragment level; no consuming property
  page ssr-wires it yet (daily cad-pems wiring owed).
- the cads journal-attach fix from the spec (attach a journal payload
  to an existing entry) is a separate careful pass, still owed.
- open questions in the spec stay open until oz rules: public revision
  history depth, subject-type governance, approval granularity for
  trivial revisions, pin visibility, commentary cadence and withdrawal.

the margin is queryable now. the thinking still has to happen in the
room.
