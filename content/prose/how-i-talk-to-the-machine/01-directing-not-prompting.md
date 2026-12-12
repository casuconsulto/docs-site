# 01 riff, verdict, repair

this chapter used to be called "directing, not prompting," and that is still the direction of travel. it is just not how the direction usually gets spoken. the honest title is the loop oz actually runs: riff, verdict, repair.

## what actually happens

audit, nov 5 – dec 11, 2026: fit 6/10. provenance roughly 60% oz-spontaneous, 40% tacitus formalization. verdict: mixed. the judgment is oz's. the tidy grammar the old chapter taught was tacitus naming the pattern after the fact.

the opening move is very often a riff, not a brief: "it would be cool if..." (nov 27, dec 2, dec 7, twice). no definition of done, no proof, few constraints. tacitus structures the riff into something buildable, and oz verdicts the structure — yes, no, not like that, that part is mine. directing happens, but on the second turn, not the first.

when oz does front-load, it is real direction and it is dated. nov 15: "make sure that we have the architecture nailed down before we put in another one because we put in a billion of them and because the architecture is not fully nailed down or whatever it just it works but then edge cases pile up." state, constraint, and the failure mode, in his own words. nov 25, the faithful-port rule: a ported project must be "a faithful recreation of the original space in terms of features and content, while still maintaining the new design direction" — constraint with its exception built in, then an audit of every other port. nov 27, briefs for another agent must stand on their own: source folder, expected counts, where every file lives, what to do if one is missing. dec 11, the deployment budget: a formula, borrowing only with his confirmation plus a written justification he has to argue for, a ledger with reasons. that is direction at system scale, and it is his.

and the authorship boundary is policed, not decorative. dec 10, after tacitus announced "no building tonight," oz: "don't be doing that no building tonight thing. stop making those decisions. those are mine to make, fam." taste, judgment, and authorship stay human because he keeps taking them back.

one more real piece: as standing rules accumulated through late november and december, the asks got terser, not richer. "yes, ship it live," twice on dec 11. that is not less direction. the direction moved into files the agent re-reads, so a two-word verdict carries it. see [context as infrastructure](/projects/how-i-talk-to-the-machine/prose/06-context-as-infrastructure.md).

## why it works / what it costs

the machine is very good at filling gaps and very bad at knowing which gaps matter. every unspecified detail gets filled with the most average plausible choice. riff-verdict-repair works because the verdict is where oz's judgment actually lives: he is better at recognizing the wrong structure than at specifying the right one in advance, and the riff gives tacitus something concrete enough to be wrong in useful ways.

the cost is exactly the gap-filling. a riff with no constraints invites average-plausible choices, and some of them ship before the verdict catches them. the loop also depends on the repair half being honest — see [correction as one-line repair](/projects/how-i-talk-to-the-machine/prose/07-correction-as-one-line-repair.md) — and on standing rules existing, which took five weeks of failures to accumulate. a beginner copying the riff without the rules or the verdict discipline is not copying the method. they are copying the first turn of it.

the old chapter taught a five-part grammar — state, constraints, edge cases, acceptance criteria, proof — as if oz spoke it per task. he does not; that frame appears nowhere in the record before this handbook. it is a decent suggestion anyway, so it now lives where suggestions live: the [aspirational appendix](/projects/how-i-talk-to-the-machine/prose/16-aspirational-appendix.md), as a trial for Thomas and for oz.

## steal this part

steal the loop, in order. riff out loud without polishing it ([dictate, don't type](/projects/how-i-talk-to-the-machine/prose/02-dictate-dont-type.md) is how the riff gets out). then make the machine structure it before anything gets built. then verdict the structure like it matters, because that verdict is the directing.

phrasing oz actually uses to open: "it would be cool if..." — that is the whole first move, and it is allowed to be that small. phrasing tacitus suggests, labeled as such, for the second move: "here's the riff. structure it, tell me what you're assuming, and don't build anything until i verdict the structure." and when a decision turns out to be yours, say so in words. oz's version is "those are mine to make, fam." yours can be politer. the naming is the part that works.

## where oz breaks it

counted, not vibes: a dec 10 census of all 102 chats classified 716 hedge instances, and "or whatever" alone accounted for 167 open-slot handoffs — unspecified detail handed to the machine to fill. sometimes that is wise delegation, sometimes it is the exact gap-filling this chapter warns about, and the record does not always separate the two. flat abdication on small calls is also routine: nov 27 "idk your call," nov 28 "idc just get them up there. you don't need to prompt me and ask me. just do them," dec 5 "idc, just do it." some of that is scoped trust. none of it is directing. and terse garbled asks sometimes need rescue before they are buildable at all — dec 11's nanoloop request only became a task after oz confirmed what he had meant.

## the shadow pattern

every chapter in this manual has a shadow pattern, so learn the shape once: a shadow pattern looks like the pattern and feels like doing the work, but quietly inverts it. same motions, opposite effect. not just bad prompting — the seductive near-miss.

riff-verdict-repair's shadow is the prompt-template cargo cult: "act as a world-class email expert, think step by step, here is my inbox, do your best." it has the costume of direction — a role, a ritual phrase, a confident tone — and none of the judgment. no riff of your own, no verdict, no repair. the magic words are doing the work your taste was supposed to do, which means nobody is directing; the template is. the tell: you are copying phrasing you cannot explain, hoping the incantation is load-bearing. the exit is one line: delete the costume, say the riff in your own boring words, and verdict what comes back.

next: [dictate, don't type](/projects/how-i-talk-to-the-machine/prose/02-dictate-dont-type.md) — how the riff gets out of your head in the first place. the wiki-side version of the method lives in [methods](https://wiki.casuconsulto.click/methods/).
