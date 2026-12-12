# 10 batching and systems thinking

## the pattern

aggregate before you read everything. when the job involves thousands of anything (emails, postings, files), the first move is never to process items one at a time like a very earnest intern. the first move is counts: by sender, by domain, by type, by date. then samples from the big piles. then rules that handle whole piles at once. individual attention is the most expensive resource in the system, yours and the machine's, so spend it where the aggregates say it matters.

the companion moves: pilots before rollouts, one thing at a time in a named sequence, and parked concepts named as parked. a pilot is a small real run that produces evidence. a rollout is what evidence justifies. sequencing means stage two does not start until stage one reported back. parked means written down as deliberately not-now, so it stops leaking into every conversation as a maybe.

## why it works

Thomas hit Gmail's access limit sorting his inbox, and that limit was doing him a favor: it was the system announcing that the approach did not scale. reading ten thousand messages individually burns quota, time, and attention to learn what a sender count teaches in one pass, namely that four hundred of them are from the same newsletter and the category decision is really one decision, not four hundred.

systems thinking is mostly this: find the level where one decision covers a thousand cases, make that decision carefully with samples in front of you, then let machinery apply it. the agent is the machinery and also, if you direct it well, the thing that finds the level.

concretely, with Gmail: one batch pull-down of metadata for everything — sender, subject, date, labels, ids — then have Muse write a script to process all of it locally, instead of the model reading bodies one by one through the api. the quota is shared per-minute and rolling 24-hour unit budgets, scaling per message, and a full read costs roughly three times a metadata read (~60 units vs ~20), so body-first reading burns budget about 3x faster on text sender plus subject already decided. bodies are for the ambiguous remainder and the samples. the full staged version is [worked example: the inbox](/projects/how-i-talk-to-the-machine/prose/12-worked-example-the-inbox.md).

## phrasing you can copy

- "do not read messages one at a time. one batch pull of metadata — sender, subject, date, labels, ids — then write a script to process it locally: counts by sender and domain, oldest and newest per pile, three samples from each big pile. bodies only where metadata cannot decide. then propose rules."
- "pilot this on one category. report what happened, with proof, before we roll it to the rest."
- "park the auto-send idea. write it down as parked, with what would unpark it. today is read-only."

## the failure it prevents

quota death, attention death, and the rollout of an untested rule across your whole inbox or job hunt at machine speed. machinery amplifies whatever it touches, including mistakes, which is why [verification over trust](/projects/how-i-talk-to-the-machine/prose/11-verification-over-trust.md) comes next and why the inbox example in [worked example: the inbox](/projects/how-i-talk-to-the-machine/prose/12-worked-example-the-inbox.md) is staged the way it is.

## the shadow pattern

batching's shadow is earnestness at scale: reading ten thousand emails one by one, carefully, because thoroughness feels like virtue — right up until Gmail's access limit ends the experiment. its cousin is automation before understanding, building the watcher, the scorer, and the sender before one aggregate has told you what the piles even are. and the quiet third: the pilot that never ends, eternally testing one category because graduating would require a decision. all three mimic systems thinking while spending the scarcest resource — attention, quota, nerve — at the wrong level. the tell: lots of motion, no counts. the exit: aggregate first, sample the big piles, and give the pilot a graduation condition before it starts.

next: [verification over trust](/projects/how-i-talk-to-the-machine/prose/11-verification-over-trust.md).
