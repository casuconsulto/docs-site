# 04 proof at the end, spec discovered by building

## what actually happens

the honest version first: oz almost never opens a task by specifying done. the audit of nov 5 – dec 11, 2026 scores this chapter 5/10 overall, and the average hides a split — specifying done up front is about 3/10, demanding proof at report time is about 8/10. provenance is mixed: roughly half oz-enforced, a third tacitus-or-system default, the rest oz-spontaneous. the chapter used to describe the first behavior. his actual pattern is the second one.

launches are exploratory dictation, not specs. the daw engine started as "idk, i kinda just want to tell it to go all out and do the whole thing as far as it feasibly can" — the anti-spec, which duly produced a completeness overclaim he later corrected. dec 7, a whole instruction was "just make a builder thing for it." the shape gets filled in by tacitus, and oz verdicts what comes back.

what he does specify, hard, is proof — usually after a plausible fake has burned him once, converted into a standing rule. nov 19: Suno generations require the full settings list shown and confirmed before anything generates, never on a bare go-ahead. nov 23–25: ports must be faithful recreations of the original, verified in a real browser before being called live. dec 11: tests run on code get published in the repo, and a failing test from oz is the spec, not to be weakened to green. by december the reports carry proof labels — curl, jsdom, headless, cloud browser, oz's actual phone — with "phone check still owed" carried as an open item instead of rounded up to done. note whose hands those are: tacitus performs the labeling. oz's part is enforcing it, correcting overclaims, and being the decisive check himself, because he keeps finding the gap between checked and checked-on-the-actual-surface.

the tidy version — every task gets outcome, constraints, what must not change, and what counts as proof, all up front — is good advice that his record does not show him following. it now lives in the [aspirational appendix](/projects/how-i-talk-to-the-machine/prose/16-aspirational-appendix.md), as a trial for Thomas and for oz, not as a description of either.

## why it works / what it costs

proof-at-the-end works because oz's judgment is strongest at verdict time. he may not know what done looks like before the thing exists, but he knows a fake when he uses the surface, and a labeled proof level tells him exactly how much of the claim is still load-bearing on trust. claimed, checked, and checked on the actual surface are three different epistemic objects wearing one confident tone, and forcing the label separates them.

the cost is real: spec discovered by building means building the wrong thing sometimes, and the completeness overclaim, the port shortcut, and the hollow success all get discovered late — after the fluent report, not before the run. november oz specified constraints mainly where something irreversible was near; the december proof discipline accreted failure by failure. he was burned into it, and the burning was the tuition.

## steal this part

you do not need oz's launch style to steal his report discipline. when the agent reports back, make it label the proof: what it claimed, what it checked against a source, and what still needs your eyes on the actual thing — the real inbox, the real phone, the real form. ask "what is still unverified?" and treat a report that names its own thin spots as worth more than one claiming completeness. and when a fake slips through, do what he does: convert that specific failure into a standing check, so that class of fake dies earlier next time. see [verification over trust](/projects/how-i-talk-to-the-machine/prose/11-verification-over-trust.md) for the same discipline pointed at reports.

## where oz breaks it

acceptance by adjective is common at his review time: "looks good enough" (dec 6), and a dec 4 list approved with "looks good to me" after which all six proposed settings were built without each being justified. "or whatever" clusters exactly on technical specification and edge-case handoffs — the places done-definitions live are the places he delegates. and dec 10, the proof bar gets lowered on purpose: "just deploy it as it is. i'm the only person who uses any of these things so it's not like we're impacting anyone besides me if it's broken." sole-user stakes, sole-user standard. that is a choice, not a lapse, but it means the proof discipline has a stakes-shaped hole in it, which is the next chapter's whole subject.

## the shadow pattern

the shadow is acceptance criteria as decoration: "make it good, professional, in my voice, high quality," maybe with a checklist nobody checks the result against. it mimics specifying done while specifying only adjectives, and adjectives cannot fail, so everything passes and the machine awards itself full marks. oz's version is subtler — real proof labels on the report, adjective acceptance at the verdict — but the shape is the same: the check exists and the judgment skips it. the tell: you cannot describe what a failing result would look like, or you can and you waved it through anyway because it looked fine. the exit: name one observable check per claim — counts, samples, the actual surface — and run that check before the adjective. if failure is unimaginable, done was never defined, no matter how good the report sounded.

next: [the stakes dial](/projects/how-i-talk-to-the-machine/prose/05-staged-autonomy.md).
