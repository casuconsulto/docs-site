# bidipoqo / wake-trigger

a doorbell for an ai. scripts sign an event, the event points at a
payload on a trusted domain, a hook polling a spool file every 5
seconds wakes tacitus up, the harness verifies the signature like a
bouncer who actually reads ids, the work gets done, and the result
lands in a reply spool. pub-sub, but the subscriber is a person-shaped
process with opinions.

- v1 uses a local spool file as the queue. no broker yet, that is v2.
  files are queues if you're brave enough and the scale is honest.
- events are signed with ed25519, not encrypted. what matters is proof
  the event came from oz, not secrecy. the payload can shout; it just
  has to shout in oz's voice, cryptographically.
- the harness is verifier / extractor, not a tool gate. host check,
  download, signature, id / timestamp / expiry / replay — then it hands
  back the verified payload and the worker works however it decides.
  trust is verified at the door, not micromanaged in the kitchen.
- job types are a closed set: `freeform` and `deploy-wordspace`.
  unknown types are rejected. the doorbell only rings in two notes.

design is in `SPEC.md` in the wake-trigger repo; the readme there is
the how-to. api under `/bidipoqo` on api.casuconsulto.click, page on
bidipoqo.casuconsulto.click.

seed prose, Dec 11 2026 — expand during the documentation pass.
