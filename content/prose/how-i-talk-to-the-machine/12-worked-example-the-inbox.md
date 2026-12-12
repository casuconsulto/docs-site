# 12 worked example: the inbox

## the pattern

here is the whole manual pointed at one overflowing Gmail inbox, staged so each step is cheap, reversible, and produces evidence for the next. the goal Thomas named: categories he can actually use, money, legal, jobs, and the rest. the constraint he learned the hard way, in his words: "it might be because i had it reading a lot of the email content instead of just subjects and senders." exactly right. the opening move should have been one batch pull-down of everything's metadata — sender, subject, date, labels, ids, no bodies — then have Muse write a script to process all of it locally: aggregate by sender and domain, categorize the piles, propose rules. the model reads bodies only for the ambiguous remainder and the samples. see [batching and systems thinking](/projects/how-i-talk-to-the-machine/prose/10-batching-and-systems-thinking.md).

the quota math is why this is not a preference. Gmail requests share per-minute and rolling 24-hour unit budgets, and the units scale per message: a metadata read costs roughly 20 units, a full read roughly 60. reading bodies one by one through the api burns budget about three times faster, and spends the model's attention on text that sender plus subject already decided. pull the metadata once, in bulk, and the script can re-sort it a hundred times locally for free. the api is for fetching; the thinking happens on your side of the wall.

lived proof, genericized: oz's own cleanup ran tens of thousands of messages across two accounts exactly this way — category and sender buckets first, promotions and social trashed in bulk (about 76k messages), keeps labeled by bucket, bodies barely touched, no limit hit. the piles made the decisions; the bodies were never the point.

## the stages

stage one, batch metadata pull, then local script. one pull-down of sender, subject, date, labels, and ids for everything in scope; a script aggregates by sender and domain, volume over time, oldest and newest in each big pile. no message bodies beyond a few samples per pile. done looks like a map of the mess, not a cleaned mess. proof: the counts themselves, which you can spot-check against a search in Gmail.

stage two, propose the scheme. categories with definitions tight enough to argue with: money means bills, statements, payment notices; legal means anything with a case, a court, a contract, a deadline; jobs means postings, applications, recruiters; everything else gets named piles too, because "other" is where important mail goes to be forgotten. three sample messages per category, chosen to be borderline, because borderline samples are where your judgment and the agent's either match or visibly do not. you approve, adjust, or rename. nothing has moved yet.

stage three, rules before bulk. for each approved category, a filter recipe: which senders, which subject patterns, which labels. the agent may not be able to create Gmail filters directly; it can absolutely write the recipes for you to create, and it can apply labels in batches you approve pile by pile. pilot on one category, the safest one, and verify on the actual surface: open Gmail, look at the label, confirm the right mail is in it and the wrong mail is not. that is checked-on-the-actual-surface proof, per [specify done and proof](/projects/how-i-talk-to-the-machine/prose/04-specify-done-and-proof.md).

stage four, bulk actions with approval. archive the newsletter pile, label the money pile, leave legal untouched except labeling, because legal is the category where a mistake has a deadline attached. deletion, if it ever happens, is its own explicit decision per pile, never a side effect of sorting. when in doubt, archive beats delete; archive is reversible and delete is a story you tell later.

## phrasing you can copy

"stage one only: one batch pull of metadata for everything — sender, subject, date, labels, ids, no bodies. write a script to process it locally: counts by sender and domain, date ranges, three samples from each big pile. read bodies only where sender plus subject cannot decide. move nothing, delete nothing. then propose categories: money, legal, jobs, plus whatever piles the data actually shows. i approve the scheme before anything moves."

## the failure it prevents

quota death on day one, a confident sort that buries the one message that mattered, and the irreversible cleanup performed at demo-level trust. [staged autonomy](/projects/how-i-talk-to-the-machine/prose/05-staged-autonomy.md) is doing the work; the inbox is just where you practice it cheaply before the job hunt raises the stakes.

## the shadow pattern

the inbox has two shadows. the first is earnest one-by-one body reading: thorough, careful, and dead by quota before the map exists — it mimics diligence while spending the budget on text that sender and subject already decided. the exit is the batch metadata pull and a local script. the second is bulk-delete as cleanup. select all, delete, inbox zero, a clean number and a quiet hit of accomplishment — while the one legal message with a deadline goes out with four hundred newsletters. it mimics the staged sort because the inbox does get smaller, but it inverts the point: the categories were never about emptiness, they were about knowing what you have. the tell: you feel better and know less than before you started. the exit: archive beats delete, pile by pile, with samples checked on the actual surface — reversible first, irreversible only as its own explicit decision.

mechanically, this is a connector doing what connectors are for: Gmail connected to Muse once, with approval, then directed in plain language. connect the account the project needs; do not connect everything because the buttons exist.

next: [worked example: job applications](/projects/how-i-talk-to-the-machine/prose/13-worked-example-job-applications.md).
