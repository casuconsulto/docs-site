# 06 context as infrastructure

## the pattern

the tenth conversation is easier than the first only if you build the context on purpose. standing rules, memory, and files are not features you turn on; they are infrastructure you maintain, like a workshop where the tools hang in the same place every time. every correction that matters becomes a standing rule. every fact that matters lives in a file the agent can re-read, not in a chat scrollback it half-remembers.

the load-bearing split: a facts bank and voice examples are two different piles, and they never merge. the facts bank is verified truth about you: jobs held, dates, skills, accomplishments, constraints, things you will and will not do. voice examples are samples of how you write: old messages, past applications, anything in your actual cadence. the agent draws claims only from the first pile and style only from the second.

## why it works

voice without facts is plausible fiction in your voice, which is worse than generic ai voice because it feels trustworthy. an application that sounds exactly like you claiming a certification you do not have is not a style success. it is a lie with good rhythm. keeping the piles separate makes that failure structurally hard instead of merely discouraged.

provenance is the other half: mine versus its, kept explicit. which words are yours, which the machine drafted, which decisions you made and which it made inside boundaries you set. when authorship blurs, accountability blurs with it, and you end up defending sentences you never actually agreed to. the index of this manual carries a provenance note for exactly this reason.

## phrasing you can copy

- "here is my facts bank. you may only claim things that are in it. if a question needs a fact that is not there, flag it for me instead of inventing one."
- "here are samples of my writing. match the cadence, not the content. the content comes from the facts bank."
- "that correction is a standing rule now. record it where you will actually re-read it, and confirm where it lives."

## the failure it prevents

starting from zero every session, re-teaching the same lessons, and the slow invention of a fictional you. it also prevents the opposite rot: context so stale the agent confidently acts on last year's facts. infrastructure needs maintenance, which is [correction as one-line repair](/projects/how-i-talk-to-the-machine/prose/07-correction-as-one-line-repair.md) applied to the files themselves. the manual you are reading is the same idea at site scale; see [docs-site](/projects/docs-site/) for how it is put together, and the [methods branch](https://wiki.casuconsulto.click/methods/) for the personal side.

## the shadow pattern

context's shadow is hoarding. everything gets dumped into memory — every chat, every draft, every half-true fact from March — because saving feels like building infrastructure. it is not; it is a junk drawer with a search function. the agent now re-reads stale facts with total confidence, and the voice pile quietly becomes a facts pile because it is bigger and more fluent. it mimics the workshop while burying the tools. the tell: you cannot say where a claim came from, or when the fact it rests on was last true. the exit: two piles, kept separate and pruned — verified facts with dates, voice samples for cadence only — and delete context like you mean it.

in Muse the furniture has names: a soul file for persona, a conventions file for how work gets done, memory for facts and decisions. oz's lowercase rule lives there — trivial, visible, written once, never re-negotiated. the full inventory is in [patterns i actually run](/projects/how-i-talk-to-the-machine/prose/15-patterns-i-actually-run.md).

next: [correction as one-line repair](/projects/how-i-talk-to-the-machine/prose/07-correction-as-one-line-repair.md).
