# 01 riff, verdict, repair

directing, not prompting, is the direction of travel; it is just not how the direction usually gets spoken. the honest title is the loop oz actually runs: riff, verdict, repair — verdict used as a verb throughout this manual, meaning to judge a proposed structure and rule on it: yes, no, not like that, that part is mine. the structure being verdict-ed is usually a spec: oz does not arrive with one, tacitus drafts it from the riff, and then they iterate on the spec together. specification happens; it just isn't oz's first move, it's the loop's second artifact.

## what actually happens

the judgment is oz's. the tidy grammar for it was tacitus — oz's ai agent, his instance of Muse, the agent product he runs — naming the pattern after the fact.

the opening move is very often a riff, not a brief: "it would be cool if..." [[01.1]](/projects/how-i-talk-to-the-machine/prose/17-provenance.md#evidence-01-1). no definition of done, no proof, few constraints. tacitus structures the riff into a spec — a written design document: what gets built, what it must not do, what counts as done — and oz verdicts and repairs the spec, round by round, until it says what he meant. directing happens, but on the second turn, not the first, and it happens on a document both of them can point at.

when oz does front-load, it is real direction [[01.2]](/projects/how-i-talk-to-the-machine/prose/17-provenance.md#evidence-01-2): architecture nailed down before another system goes in, because edge cases pile up otherwise — state, constraint, and the failure mode, in his own words. the faithful-port rule — a port being an existing project recreated in a new home — constraint with its exception built in, then a check of every other port. briefs for another agent (a second ai instance handed a task of its own) that must stand on their own: source folder, expected counts, where every file lives, what to do if one is missing. the deployment budget — a cap on how often his sites may be shipped live in a day, because the hosting service limits it — a formula, borrowing only with his confirmation plus a written justification he has to argue for, a ledger with reasons. that is direction at system scale, and it is his. translate before you conclude this is a software diary: oz builds software, so his examples wear overalls, but the move is domain-free. front-loading an inbox cleanup sounds like "sort into money, legal, and jobs; show me counts and samples before you delete anything; the mixed pile stays untouched until i verdict it" — state, constraint, failure mode, no code anywhere. the inbox and writing versions get full chapters later (12 and 13); the loop is the same one.

and the authorship boundary is policed, not decorative [[01.3]](/projects/how-i-talk-to-the-machine/prose/17-provenance.md#evidence-01-3). when tacitus announced "no building tonight," oz took the decision back in so many words. taste, judgment, and authorship stay human because he keeps taking them back.

one more real piece: as standing rules accumulated — rules written down in files the agent re-reads, so they survive between conversations — the asks got terser, not richer — down to "yes, ship it live" [[01.4]](/projects/how-i-talk-to-the-machine/prose/17-provenance.md#evidence-01-4). that is not less direction. the direction moved into files the agent re-reads, so a two-word verdict carries it. see [context as infrastructure](/projects/how-i-talk-to-the-machine/prose/06-context-as-infrastructure.md).

## why it works / what it costs

the machine is very good at filling gaps and very bad at knowing which gaps matter. every unspecified detail gets filled with the most average plausible choice. riff-verdict-repair works because the verdict is where oz's judgment actually lives: he is better at recognizing the wrong structure than at specifying the right one in advance, and the drafted spec gives that judgment something concrete to work on — wrong in useful, visible ways, in writing, before anything is built on top of it. iterating on a spec he didn't have to author is the whole trick: the specification still exists, it just gets produced by the loop instead of preceding it.

the cost is exactly the gap-filling. a riff with no constraints invites average-plausible choices, and some of them ship before the verdict catches them. the loop also depends on the repair half being honest — see [correction as one-line repair](/projects/how-i-talk-to-the-machine/prose/07-correction-as-one-line-repair.md) — and on standing rules existing, which took five weeks of failures to accumulate. a beginner copying the riff without the rules or the verdict discipline is not copying the method. they are copying the first turn of it.

a five-part grammar for directing — state, constraints, edge cases, acceptance criteria, proof — is a decent suggestion oz does not actually speak per task; it appears nowhere in the record, the documented history of oz and tacitus working together, before this handbook [[01.5]](/projects/how-i-talk-to-the-machine/prose/17-provenance.md#evidence-01-5), so it lives in the [aspirational appendix](/projects/how-i-talk-to-the-machine/prose/16-aspirational-appendix.md) as a trial for a new reader and for oz.

## steal this part

steal the loop, in order. riff out loud without polishing it ([dictate, don't type](/projects/how-i-talk-to-the-machine/prose/02-dictate-dont-type.md) is how the riff gets out). then make the machine draft the spec from the riff before anything gets built. then verdict and repair the spec like it matters, round by round, because that iteration is the directing.

phrasing oz actually uses to open: "it would be cool if..." — that is the whole first move, and it is allowed to be that small. phrasing tacitus suggests, labeled as such, for the second move: "here's the riff. draft the spec from it, tell me what you're assuming, and don't build anything until i've verdict-ed the spec." and when a decision turns out to be yours, say so in words. oz's version is "those are mine to make, fam." yours can be politer. the naming is the part that works.

## where oz breaks it

open-slot handoffs — unspecified detail handed to the machine to fill — are routine in oz's asks, not occasional [[01.6]](/projects/how-i-talk-to-the-machine/prose/17-provenance.md#evidence-01-6). sometimes that is wise delegation, sometimes it is the exact gap-filling this chapter warns about, and the record does not always separate the two. flat abdication on small calls is also routine [[01.7]](/projects/how-i-talk-to-the-machine/prose/17-provenance.md#evidence-01-7). some of that is scoped trust. none of it is directing. and terse garbled asks sometimes need rescue before they are buildable at all — a garbled request about a music app only became a task after oz confirmed what he had meant.

## the shadow pattern

riff-verdict-repair's shadow is the prompt-template cargo cult: "act as a world-class email expert, think step by step, here is my inbox, do your best." it has the costume of direction — a role, a ritual phrase, a confident tone — and none of the judgment. no riff of your own, no spec to iterate, no verdict, no repair. the magic words are doing the work your taste was supposed to do, which means nobody is directing; the template is. the tell: you are copying phrasing you cannot explain, hoping the incantation is load-bearing. the exit is one line: delete the costume, say the riff in your own boring words, and verdict what comes back.

next: [02 dictate first, typing as a surgical tool](/projects/how-i-talk-to-the-machine/prose/02-dictate-dont-type.md) — how the riff gets out of your head in the first place.
