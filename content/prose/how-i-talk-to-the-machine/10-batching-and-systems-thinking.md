# 10 batching and systems thinking, when the data is not trusted

## what actually happens

the systems instinct is oz's; tacitus, oz's agent, executes the aggregates and invents the copyable phrasing. there is no record of oz ever saying "aggregate first, samples second, rules third." that sentence is a compression of what he does, not a quote.

what he does, in his cleanest run of it: survey counts first, samples to confirm which piles were pure bulk, the mixed pile flagged and held back for sender-level sorting instead of being swept along, a small test batch verified before the bulk run, and the held pile's survey left awaiting his approval rather than executed. counts, samples, pilot, rule, approval gate. that run is this chapter, almost line for line. [[10.1]](/projects/how-i-talk-to-the-machine/prose/17-provenance.md#evidence-10-1)

it is not the only one. a guitar-recording pipeline got the same treatment: inventory first, one file probed before the bulk run of hundreds, and when oz caught the first pass grading its own homework, the contaminated rows were deleted and the work redone blind. [[10.2]](/projects/how-i-talk-to-the-machine/prose/17-provenance.md#evidence-10-2) and counts over anecdotes is a demand he makes in his own words, not a suggestion tacitus brings him — pushing back on slow intake, insisting on a systematic count of everything over rough minimum estimates. [[10.3]](/projects/how-i-talk-to-the-machine/prose/17-provenance.md#evidence-10-3)

parking is also a real oz move: things get named as not-now, with him as the one who says when it is time. [[10.4]] the stealable form is one sentence — "park that, write down what would unpark it, and i'll say when" — because a parked idea with an unpark condition is a decision, and an unparked maybe is just accumulation.(/projects/how-i-talk-to-the-machine/prose/17-provenance.md#evidence-10-4)

the honest shape, though, is conditional. the aggregate instinct came first; pilot and sequencing discipline came later, and largely post-failure. and the whole pattern applies to data he distrusts. design decisions he trusts get the opposite treatment, which is the next sections' problem.

## why it works / what it costs

it works because most big piles are not thousands of decisions. they are one decision repeated thousands of times, wearing different subject lines. a sender count teaches in one pass what reading messages individually burns quota — the connected service's allowance for agent reads — time, and attention to learn: four hundred of these are the same newsletter, so the category call is one call, not four hundred. find the level where one decision covers a thousand cases, make that decision carefully with samples in front of you, then let machinery apply it. individual attention is the scarcest resource in the system, yours and the machine's, so spend it where the aggregates say it matters — the mixed pile, the ambiguous remainder, the borderline sample.

Thomas — this manual's first intended reader — hit Gmail's access limit sorting his inbox, and the limit was doing him a favor: it was the system announcing the approach did not scale. the staged version, first worked through for him, is [worked example: the inbox](/projects/how-i-talk-to-the-machine/prose/12-worked-example-the-inbox.md), labeled there as a construction, because it is one.

what it costs: the survey pass is real work before any visible progress, and it can feel like stalling while the mess sits there. samples can lie if the pile is mixed, which is why the mixed pile of update emails got held instead of trusted. and batching amplifies whatever it touches, including a wrong rule, at machine speed — which is why [verification over trust](/projects/how-i-talk-to-the-machine/prose/11-verification-over-trust.md) comes next. one more cost, specific to oz: the discipline is confidence-dependent, so it evaporates exactly when he is most certain, and certainty is not evidence.

## steal this part

the stealable core is small. when a job involves thousands of anything — emails, postings, files — do not start by processing items. start by counting them: by sender, by domain, by type, by date. sample the big piles, especially the borderline cases. hold any pile the samples say is mixed. pilot the rule on a small real batch and verify it before the bulk run. then let the rule handle whole piles at once, and spend your attention on the ambiguous remainder.

phrasing you can copy, written by tacitus as a compression, not quoted from oz:

- "do not read these one at a time. counts first, by sender and type, then three samples from each big pile. hold anything mixed. propose rules, pilot on a small batch, report with proof before bulk."

one related suggestion — pulling all the metadata (senders, subjects, dates, not message bodies) in one batch and processing it with a local script — is not borne out by his record, so it lives in the [aspirational appendix](/projects/how-i-talk-to-the-machine/prose/16-aspirational-appendix.md) as a trial, for a new reader and for oz.

## where oz breaks it

loudly, and on a schedule. rollouts without pilots are also a standing oz move: one decision covering everything, made by fiat and applied everywhere at once, no exceptions. [[10.5]](/projects/how-i-talk-to-the-machine/prose/17-provenance.md#evidence-10-5) that is systems thinking, but the pilot step is skipped precisely when he is most certain.

the loudest counterexample is deploys: production deploys — shipping updates to his live websites — fired per small increment until they blew through the hosting service's daily limit, the opposite of batching, and that is what forced two rules into existence: a deployment budget rationing how often anything ships, and preview-first, checking every change on a staging copy before it goes live. [[10.6]](/projects/how-i-talk-to-the-machine/prose/17-provenance.md#evidence-10-6) batching there was learned by hitting that limit, the exact failure this chapter warns about.

sequencing leaks too. the deploy set for the hub — the front page linking all his project sites — was copied incompletely again and again, leaving live pages returning not-found errors each time, until a script made the checklist mechanical. [[10.7]](/projects/how-i-talk-to-the-machine/prose/17-provenance.md#evidence-10-7) the sequence existed as intention; it did not hold as practice until it was code. and parking only happens for builds he wants stopped — ideas he wants kept warm accumulate as unparked maybes in memory instead of parked items with an unpark condition.

so the condition: pilot discipline is oz's default for data he does not trust, not for design decisions he does. his batching and his site-wide fiat rollouts are the same move at different confidence levels.

## the shadow pattern

batching's shadow is earnestness at scale: reading ten thousand emails one by one, carefully, because thoroughness feels like virtue — right up until the access limit ends the experiment. its cousin is automation before understanding: building the watcher, the scorer, and the sender before one aggregate has told you what the piles even are. and the quiet third is the pilot that never ends, eternally testing one category because graduating would require a decision. all three mimic systems thinking while spending the scarcest resource — attention, quota, nerve — at the wrong level. the tell: lots of motion, no counts. the exit: aggregate first, sample the big piles, hold the mixed ones, and give the pilot a graduation condition before it starts.

next: [11 verification over trust, after the fake lands](/projects/how-i-talk-to-the-machine/prose/11-verification-over-trust.md).
