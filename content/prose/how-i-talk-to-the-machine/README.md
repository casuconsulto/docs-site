# how i talk to the machine

a field manual for working with an ai agent, built from how oz, the human author, actually works with tacitus, his ai agent — an instance of Muse, the agent product this manual assumes — day to day — and then audited against five weeks of notes about that work to make sure "actually" was doing real work in that sentence. it is written for anyone learning to work with an agent like this, and meant to travel. the first intended reader is Thomas, who had just started when it was written — his first project was sorting an overflowing Gmail inbox, his next idea a job-application watcher that answers in his own voice — so the worked examples carry his name. he is the first consumer, not the only one. if you are not Thomas, welcome anyway; the examples are his, the patterns are yours to steal.

## who is who, for strangers

oz is the human. tacitus is his ai agent, running in Muse, the agent product this manual assumes; when the manual says "the agent" or "the machine," that is tacitus, and when it says "you," it means you in oz's chair, directing your own agent. Thomas is a friend who had just started using Muse when this was written and asked how oz does it; he is the first reader, not the subject. the lowercase throughout, oz's name included, is deliberate house style, not a rendering error. and calibrate confidence accordingly: this is five weeks of one working relationship, audited against five weeks of notes on it — opportunity-based judgments about how often things happened when they could have, not every message counted. a field manual, not a law of nature.

## how this manual is layered

there are no magic prompts, and this is not authoritative or canonical. nothing here is the correct way to use an ai. the first version described a tidier oz than the record supports, so oz had it checked against the actual history of how he and tacitus work, and the manual was rebuilt in layers — stated here once, because everything else hangs off it. chapters 01 to 11 and 15 are the realistic method: what oz demonstrably does, including where he breaks his own patterns. chapters 12 and 13 are worked examples built from that method — constructions, labeled as such, not things oz has run. chapter 14 is a synthesis, a starter kit assembled from the chapters before it. chapter 16 is an appendix of aspirational suggestions oz has not actually lived, written as actionable trials to run rather than advice to trust. chapter 17 carries the provenance: where each claim came from, how it was checked, scores and counterexamples, and the dated evidence, which the main chapters footnote with markers like [01.2] instead of interrupting the prose with it. read the method first; flip to the back when you want to know why you should believe it. steal what fits, adapt what almost fits, and judge every pattern by whether it works for you.

three terms carry the structure. a *shadow pattern* is a move that looks like the pattern and feels like the work but quietly inverts it — same motions, opposite effect; chapters 01 to 11 end with one — chapter 14 carries a compact shadow list mid-chapter and chapter 15 folds its shadows inline — because the shadows are where beginners actually live, and where oz lives a fair amount of the time too. the *appendix* is chapter 16. *provenance* is chapter 17, the receipts.

## what you will be able to do

- open with a messy riff instead of a polished prompt; on substantial work, have the agent draft the spec from the riff and iterate on that spec together — directing by verdict and repair on a document, instead of specifying everything up front yourself (chapters 01 to 03).
- tell a claimed result from a checked one, and make the agent label which is which before you trust a report (chapters 04 and 11).
- set autonomy by stakes and reversibility — hard gates on messages that send in your name and on irreversible work other people will see, full send where you judge the blast radius to be yours alone, knowing that judgment is sometimes wrong (chapter 05) — and run a real project, an overflowing inbox or a job hunt, through those gates (chapters 12 and 13).

## what your agent needs for this to work

the patterns assume capabilities, not a brand. check yours against this list:

- **persistent files or memory** the agent re-reads across conversations: standing rules, context, and corrections live there (chapters 03, 06, 07, 15). this is the load-bearing one.
- **connected accounts** it can act through with your approval — email, calendar, files — for the worked examples and anything that touches your real data (chapters 10, 12, 13, 15).
- **scheduled or background work** that runs while you are not watching and reports back, ideally only when there is something to report (chapters 13 and 15).
- **approval gates**: a way for the agent to draft and wait — exact-text approval before a composed message sends in your name, with named exemptions for trusted automated senders you have deliberately let off the leash (chapters 05 and 13).

no persistence? the manual still works, degraded. paste your standing rules into the start of each chat and re-paste after long gaps; the riff-spec-verdict loop, dictation, alignment checkpoints, proof labels, and the stakes dial all survive, because they live in the conversation. what dies is compounding: rules you corrected once will need correcting again, context will not accumulate, and scheduled machinery has nothing to stand on. treat that as the trial version, and judge any agent upgrade by whether it gives the rules somewhere to live.

## how to read this

read it in order once, then come back to single chapters when something goes sideways. chapters 01 to 11 each take one pattern in the same shape: what actually happens, why it works and what it costs, the part you can steal, where oz breaks it, and its shadow pattern. the worked examples, starter kit, and machinery chapter (12 to 15) break that shape on purpose, each in its own way. the prose talks about specific instances in general terms and footnotes the actual evidence into chapter 17, numbered by chapter, so a claim and its receipts are one tap apart. the two worked examples are constructions, first worked through for Thomas and labeled as such, because the inbox is where you learn the moves cheaply before the stakes involve an employer.

- [01 riff, verdict, repair](/projects/how-i-talk-to-the-machine/prose/01-directing-not-prompting.md)
- [02 dictate first, typing as a surgical tool](/projects/how-i-talk-to-the-machine/prose/02-dictate-dont-type.md)
- [03 confirm alignment first, imposed once and re-demanded](/projects/how-i-talk-to-the-machine/prose/03-confirm-alignment-first.md)
- [04 proof at the end, spec drafted from the riff](/projects/how-i-talk-to-the-machine/prose/04-specify-done-and-proof.md)
- [05 the stakes dial: gated where it can't be undone, full send where it can](/projects/how-i-talk-to-the-machine/prose/05-staged-autonomy.md)
- [06 context he commissions, tacitus maintains, unpruned where it counts](/projects/how-i-talk-to-the-machine/prose/06-context-as-infrastructure.md)
- [07 correction as a plain diff, then machinery](/projects/how-i-talk-to-the-machine/prose/07-correction-as-one-line-repair.md)
- [08 pushback, demanded and re-demanded](/projects/how-i-talk-to-the-machine/prose/08-pushback-by-default.md)
- [09 delegated discretion, or whatever](/projects/how-i-talk-to-the-machine/prose/09-delegated-discretion.md)
- [10 batching and systems thinking, when the data is not trusted](/projects/how-i-talk-to-the-machine/prose/10-batching-and-systems-thinking.md)
- [11 verification over trust, after the fake lands](/projects/how-i-talk-to-the-machine/prose/11-verification-over-trust.md)
- [12 worked example: the inbox, a construction](/projects/how-i-talk-to-the-machine/prose/12-worked-example-the-inbox.md)
- [13 worked example: job applications, a construction](/projects/how-i-talk-to-the-machine/prose/13-worked-example-job-applications.md)
- [14 starter kit and cheat sheet](/projects/how-i-talk-to-the-machine/prose/14-starter-kit-and-cheat-sheet.md)
- [15 patterns i actually run](/projects/how-i-talk-to-the-machine/prose/15-patterns-i-actually-run.md)
- [16 appendix: aspirational, actionable, unproven](/projects/how-i-talk-to-the-machine/prose/16-aspirational-appendix.md)
- [17 provenance and evidence: where this manual came from, and how much of it is true](/projects/how-i-talk-to-the-machine/prose/17-provenance.md)

## where this goes next

this manual is also the base the ai series on YouTube will probably be derived from — effectively interacting with ai, taught from a real working relationship instead of prompt tips. Thomas is the audience of one the series starts with; the manual is written so it does not have to stop there.

the method is oz's and the prose was drafted by tacitus; the full account of authorship and checking is in [17 provenance and evidence: where this manual came from, and how much of it is true](/projects/how-i-talk-to-the-machine/prose/17-provenance.md), in the back where it belongs.
