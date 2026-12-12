# 10 batching and systems thinking, when the data is not trusted

## what actually happens

audit score, from the dec 11, 2026 survey of nov 5 – dec 11: fit 7/10, provenance mixed — oz's systems instinct about 60%, tacitus executing the aggregates and inventing the copyable phrasing about 40%. nobody has evidence oz ever said "aggregate first, samples second, rules third." that sentence is a compression of what he does, not a quote.

what he does, dated. dec 1, 2026, cleaning up two Gmail accounts: survey counts first (one account 64,422 messages, promotions 24,300, social 13,381, updates 25,294; the other 78,533), samples to confirm promotions and social were pure bulk, updates flagged as mixed and held back for sender-level sorting instead of being swept along. then a test-first batch of 5 messages, verified, before the bulk run trashed 75,903. part 2 was a read-only sender survey — trash 27,599, keep 6,405, ambiguous 99 — left awaiting his approval rather than executed. counts, samples, pilot, rule, approval gate. that run is this chapter, almost line for line, and it is the strongest evidence in it.

it is not the only one. nov 18, 2026, a guitar-recording pipeline: inventory first (293 files, deduped by hash to 258 unique), one file probed through Suno before the bulk run of hundreds, and when oz caught the first pass grading its own homework, 72 contaminated rows were deleted and the work redone blind. dec 6, 2026, oz pushing back on slow intake in his own words: "are we just gonna do one family at a time? a more rapid intake route woud be desirable." dec 9–10, the tallies: backfill floors replaced by a systematic census of all 102 chats at his insistence — "can't you just do the systematic one now lol." counts over anecdotes is a demand he makes, not a suggestion tacitus brings him.

parking is also a real oz move with dates: a static explorer variant parked nov 18, a journal review parked nov 23 ("not important right now"), an easter egg parked dec 6 with "do not build yet," shared auth parked dec 10. named as not-now, with him as the one who says when it is time.

the honest shape, though, is conditional. the aggregate instinct is there from mid-november. pilot and sequencing discipline is mostly december, and largely post-failure. and the whole pattern applies to data he distrusts. design decisions he trusts get the opposite treatment, which is the next sections' problem.

## why it works / what it costs

it works because most big piles are not thousands of decisions. they are one decision repeated thousands of times, wearing different subject lines. a sender count teaches in one pass what reading messages individually burns quota, time, and attention to learn: four hundred of these are the same newsletter, so the category call is one call, not four hundred. find the level where one decision covers a thousand cases, make that decision carefully with samples in front of you, then let machinery apply it. individual attention is the scarcest resource in the system, yours and the machine's, so spend it where the aggregates say it matters — the mixed pile, the ambiguous 99, the borderline sample.

Thomas hit Gmail's access limit sorting his inbox, and the limit was doing him a favor: it was the system announcing the approach did not scale. the staged version built for him is [worked example: the inbox](/projects/how-i-talk-to-the-machine/prose/12-worked-example-the-inbox.md), labeled there as a construction, because it is one.

what it costs: the survey pass is real work before any visible progress, and it can feel like stalling while the mess sits there. samples can lie if the pile is mixed, which is why the updates pile got held instead of trusted. and batching amplifies whatever it touches, including a wrong rule, at machine speed — which is why [verification over trust](/projects/how-i-talk-to-the-machine/prose/11-verification-over-trust.md) comes next. one more cost, specific to oz: the discipline is confidence-dependent, so it evaporates exactly when he is most certain, and certainty is not evidence.

## steal this part

the stealable core is small. when a job involves thousands of anything — emails, postings, files — do not start by processing items. start by counting them: by sender, by domain, by type, by date. sample the big piles, especially the borderline cases. hold any pile the samples say is mixed. pilot the rule on a small real batch and verify it before the bulk run. then let the rule handle whole piles at once, and spend your attention on the ambiguous remainder.

phrasing you can copy, written by tacitus as a compression, not quoted from oz:

- "do not read these one at a time. counts first, by sender and type, then three samples from each big pile. hold anything mixed. propose rules, pilot on a small batch, report with proof before bulk."
- "park that idea. write it down as parked, with what would unpark it. today is read-only."

one suggestion that used to sit in this chapter dressed as oz's method — pulling all the metadata in one batch and processing it with a local script, quota math included — is not borne out by his record. it moved to the [aspirational appendix](/projects/how-i-talk-to-the-machine/prose/16-aspirational-appendix.md) as a trial worth running, for Thomas and for oz.

## where oz breaks it

loudly, and on a schedule. rollouts without pilots are also a standing oz move: opengraph treatment on the hub and all 17 subdomains dec 5–6, 2026, no exceptions; theme/palette/font selector on every new hub property dec 11; lowercase typography site-wide dec 11. one decision covering everything is systems thinking, but the decision is made by fiat and applied everywhere at once. the pilot step is skipped precisely when he is most certain.

dec 11, 2026 is the loudest counterexample in the record: 103 production deploys in a rolling day against a 100/day limit. that is the opposite of batching — deploy every increment — and it is what forced the deployment-budget and preview-first rules into existence that same evening. batching there was learned from quota death, the exact failure this chapter warns about, one day before the handbook was written.

sequencing leaks too. the hub deploy set was copied incompletely four times (nov 27, 29, and 30 twice), 404ing live surfaces each time, until a script made the checklist mechanical. the sequence existed as intention; it did not hold as practice until it was code. and parking only happens for builds he wants stopped — ideas he wants kept warm accumulate as unparked maybes in memory instead of parked items with an unpark condition.

so the condition the old version of this chapter missed: pilot discipline is oz's default for data he does not trust, not for design decisions he does. his batching and his site-wide fiat rollouts are the same move at different confidence levels.

## the shadow pattern

batching's shadow is earnestness at scale: reading ten thousand emails one by one, carefully, because thoroughness feels like virtue — right up until the access limit ends the experiment. its cousin is automation before understanding: building the watcher, the scorer, and the sender before one aggregate has told you what the piles even are. and the quiet third is the pilot that never ends, eternally testing one category because graduating would require a decision. all three mimic systems thinking while spending the scarcest resource — attention, quota, nerve — at the wrong level. the tell: lots of motion, no counts. the exit: aggregate first, sample the big piles, hold the mixed ones, and give the pilot a graduation condition before it starts.

next: [verification over trust](/projects/how-i-talk-to-the-machine/prose/11-verification-over-trust.md).
