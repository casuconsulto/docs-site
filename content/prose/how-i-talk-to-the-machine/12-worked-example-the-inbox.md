# 12 worked example: the inbox, a construction

## what this is

this chapter is a construction, first worked through for Thomas — the manual's first intended reader — from real patterns, not a record of oz's own project. read it with your own inbox in the Thomas role. Thomas's goal, in his terms: sort an overflowing Gmail inbox into categories he can actually use — money, legal, jobs, and the rest. the constraint he learned the hard way, in his words: "it might be because i had it reading a lot of the email content instead of just subjects and senders." exactly right, and that diagnosis is his, not borrowed.

an earlier version of this chapter claimed oz's own cleanup ran "exactly this way." checked against the record, that claim does not hold. the numbers and staging below are lived. the clean method — one batch metadata pull, a local processing script, quota math — is a suggestion, labeled as one, with the details in the [aspirational appendix](/projects/how-i-talk-to-the-machine/prose/16-aspirational-appendix.md). this chapter keeps the two piles separate, because mixing them is how a manual starts lying.

## what oz actually did

dec 1, 2026, two Gmail accounts, directed in plain language through the connector. survey counts first: one account 64,422 messages (promotions 24,300, social 13,381, updates 25,294), the other 78,533. samples confirmed promotions and social were pure bulk; updates were flagged mixed and held for sender-level sorting instead of being swept. a test-first batch of 5 messages was verified before the bulk run. promotions and social were trashed in bulk — 75,903 messages, verified after. keeps were labeled by bucket that evening, 6,402 messages across 5 keep labels. part 2 was a read-only sender survey of the held pile — trash 27,599, keep 6,405, ambiguous 99 — proposed and left awaiting oz's approval, not executed. bodies were barely touched; the piles made the decisions.

what the record does not show: a metadata dump, a local script processing it, or any unit-cost quota reasoning. the run used category counters and samples through the Gmail connector. no access limit was hit, but it was also never at risk the way Thomas's body-first reading was. so the lived proof supports the staging — counts, samples, hold the mixed pile, test batch, bulk with verification, approval before part 2 — and not the tidier method the first draft retrofitted onto it. see [batching and systems thinking](/projects/how-i-talk-to-the-machine/prose/10-batching-and-systems-thinking.md) for the pattern with its conditions attached.

## the suggested staging

what follows is advice assembled from the lived staging above plus suggestions that are not borne out by oz's record. each stage is cheap, reversible, and produces evidence for the next. that design goal is the point; the specific machinery in stage one is the unproven part.

stage one, map the mess, move nothing. suggestion, not oz's method: one batch pull of metadata for everything in scope — sender, subject, date, labels, ids, no bodies — then a script aggregates it locally by sender and domain, volume over time, oldest and newest in each big pile. the reasoning is that body-first reading spends quota and model attention on text that sender plus subject already decided; the quota arithmetic behind that claim, and how to trial it, live in the [aspirational appendix](/projects/how-i-talk-to-the-machine/prose/16-aspirational-appendix.md). what oz's record does support is the output shape: counts and samples first, a map of the mess rather than a cleaned mess, proof you can spot-check against a search in Gmail.

stage two, propose the scheme. categories with definitions tight enough to argue with: money means bills, statements, payment notices; legal means anything with a case, a court, a contract, a deadline; jobs means postings, applications, recruiters; everything else gets named piles too, because "other" is where important mail goes to be forgotten. three sample messages per category, chosen to be borderline, because borderline samples are where your judgment and the agent's either match or visibly do not. you approve, adjust, or rename. nothing has moved yet. this stage is borrowed directly from how the dec 1 run held its mixed pile for a human decision.

stage three, rules before bulk. for each approved category, a filter recipe: which senders, which subject patterns, which labels. the agent may not be able to create Gmail filters directly; it can write the recipes for you to create, and it can apply labels in batches you approve pile by pile. pilot on one category, the safest one, test-batch style like the 5-message check on dec 1, and verify on the actual surface: open Gmail, look at the label, confirm the right mail is in it and the wrong mail is not. that is checked-on-the-actual-surface proof, per [specify done and proof](/projects/how-i-talk-to-the-machine/prose/04-specify-done-and-proof.md).

stage four, bulk actions with approval. archive the newsletter pile, label the money pile, leave legal untouched except labeling, because legal is the category where a mistake has a deadline attached. deletion, if it ever happens, is its own explicit decision per pile, never a side effect of sorting. when in doubt, archive beats delete; archive is reversible and delete is a story you tell later. oz's run did trash in bulk, but only piles samples had shown to be pure, after a verified test batch, with the mixed pile held back — that ordering is the lesson, not the trash count.

## phrasing you can copy

written by tacitus as a compression, not quoted from oz, and note that stage one's machinery is the suggested part:

"stage one only: counts first, by sender and domain, date ranges, three samples from each big pile. read bodies only where sender plus subject cannot decide. move nothing, delete nothing. then propose categories: money, legal, jobs, plus whatever piles the data actually shows. i approve the scheme before anything moves."

## the failure it prevents

quota death on day one, a confident sort that buries the one message that mattered, and the irreversible cleanup performed at demo-level trust. [staged autonomy](/projects/how-i-talk-to-the-machine/prose/05-staged-autonomy.md) is doing the work; the inbox is just where you practice it cheaply before the job hunt raises the stakes. Thomas already paid the tuition on the first failure; the staging exists so he does not pay it twice.

mechanically, this is a connector doing what connectors are for: Gmail connected to Muse once, with approval, then directed in plain language. one honest correction to the usual advice, from oz's record: he connected broadly and pruned later, so "connect only what the project needs" is counsel for a new reader, not a description of oz. it lives with the other unproven suggestions in the [aspirational appendix](/projects/how-i-talk-to-the-machine/prose/16-aspirational-appendix.md).

## the shadow pattern

the inbox has two shadows. the first is earnest one-by-one body reading: thorough, careful, and dead by quota before the map exists. it mimics diligence while spending the budget on text that sender and subject already decided. the tell: hours in, lots of reading done, and still no counts, no piles, no map. the exit: stop reading, aggregate first, sample the big piles, and only then decide what deserves a body read. the second shadow is bulk-delete as cleanup. select all, delete, inbox zero, a clean number and a quiet hit of accomplishment — while the one legal message with a deadline goes out with four hundred newsletters. it mimics the staged sort because the inbox does get smaller, but it inverts the point: the categories were never about emptiness, they were about knowing what you have. the tell: you feel better and know less than before you started. the exit: archive beats delete, pile by pile, samples checked on the actual surface, mixed piles held for a human — reversible first, irreversible only as its own explicit decision.

next: [worked example: job applications](/projects/how-i-talk-to-the-machine/prose/13-worked-example-job-applications.md).
