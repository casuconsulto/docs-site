# bidipoqo / wake-trigger

pub-sub wake so scripts can trigger work in muse. a publisher signs an
event, the event points at a payload on the configured trusted domain
(default `*.casuconsulto.click`), a hook polling a spool file every 5
seconds wakes tacitus, tacitus calls the harness to verify and extract the
payload, does the work, and writes the result back to a reply spool.

- v1 uses a local spool file as the queue. no broker yet, that is v2.
- events are signed with ed25519, not encrypted. what matters is proof the
  event came from oz, not secrecy.
- the harness is verifier / extractor, not a tool gate. it checks the host
  first, downloads the payload, verifies the signature, checks id /
  timestamp / expiry / replay, and hands back the verified payload +
  manifest. the worker then does the work however it decides.
- job types are a closed set: `freeform` and `deploy-wordspace`. unknown
  types are rejected.

design is in `SPEC.md` in the wake-trigger repo; the readme there is the
how-to. the api lives under `/bidipoqo` on api.casuconsulto.click, the page
on bidipoqo.casuconsulto.click.

seed prose, Dec 11 2026 — expand during the documentation pass.
