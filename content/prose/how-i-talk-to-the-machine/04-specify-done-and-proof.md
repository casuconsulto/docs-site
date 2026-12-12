# 04 proof at the end, spec discovered by building

## what actually happens

the honest version first: oz almost never opens a task by specifying done. the split is the whole story — specifying done up front is rare, demanding proof at report time is reliable. this chapter describes the second behavior, because that is the one that actually happens.

launches are exploratory dictation, not specs oz wrote — he almost never arrives with one. the spec gets drafted by tacitus, oz's ai agent, from the riff, and oz iterates on it: verdict, repair, verdict again. so specification is real, it just lives one turn in, in a document the agent authored and oz directs. what stays rare is oz specifying done himself, up front, in his opening move — and when the spec iteration gets skipped entirely, the anti-spec launch duly produces completeness overclaims he later corrects. [[04.1]](/projects/how-i-talk-to-the-machine/prose/17-provenance.md#evidence-04-1)

what he does specify, hard, is proof — usually after a plausible fake has burned him once, converted into a standing rule. the general ladder, which travels to any domain: a result is *claimed* (the agent says it did the thing), *checked against a source* (counts, samples, the underlying records), or *checked on the real thing* (the actual inbox, form, phone, or page a person will touch). each rung is worth more than the one below, and a report that does not say which rung it reached is claiming the top by tone. oz's instance of the ladder wears developer labels — reports carry proof labels naming how a claim was checked: curl (fetching the page as raw text), jsdom (a simulated browser inside a test), headless (an automated real browser nobody is watching), cloud browser (a real browser the agent drives), oz's actual phone — with "phone check still owed" carried as an open item instead of rounded up to done. [[04.2]](/projects/how-i-talk-to-the-machine/prose/17-provenance.md#evidence-04-2) your labels will differ; the ladder is the pattern. note whose hands those are: tacitus performs the labeling. oz's part is enforcing it, correcting overclaims, and being the decisive check himself, because he keeps finding the gap between checked and checked-on-the-actual-surface.

the tidy version — oz himself opening every task with outcome, constraints, what must not change, and what counts as proof, all up front — is good advice that his record does not show him following. his version routes the same content through the agent-drafted spec and his verdicts on it. it now lives in the [aspirational appendix](/projects/how-i-talk-to-the-machine/prose/16-aspirational-appendix.md), as a trial for a new reader and for oz, not as a description of either.

## why it works / what it costs

proof-at-the-end works because oz's judgment is strongest at verdict time. he may not know what done looks like before the thing exists, but he knows a fake when he uses the surface, and a labeled proof level tells him exactly how much of the claim is still load-bearing on trust. claimed, checked against a source, and checked on the real thing are three different kinds of claim wearing one confident tone, and forcing the label separates them.

the cost is real: spec discovered by building means building the wrong thing sometimes, and the completeness overclaim, the port shortcut (rebuilding a project loosely instead of recreating it faithfully), and the hollow success all get discovered late — after the fluent report, not before the run. constraints get specified mainly where something irreversible is near; the proof discipline accreted failure by failure. he was burned into it, and the burning was the tuition. [[04.3]](/projects/how-i-talk-to-the-machine/prose/17-provenance.md#evidence-04-3)

## steal this part

you do not need oz's launch style to steal his report discipline. when the agent reports back, make it label the proof: what it claimed, what it checked against a source, and what still needs your eyes on the actual thing — the real inbox, the real phone, the real form. ask "what is still unverified?" and treat a report that names its own thin spots as worth more than one claiming completeness. and when a fake slips through, do what he does: convert that specific failure into a standing check — a written rule the agent re-reads and re-applies every time, so that class of fake dies earlier next time. see [verification over trust](/projects/how-i-talk-to-the-machine/prose/11-verification-over-trust.md) for the same discipline pointed at reports.

## where oz breaks it

acceptance by adjective is common at his review time, including lists approved wholesale after which every proposed item gets built without each being justified. "or whatever" clusters exactly on technical specification and edge-case handoffs — the places done-definitions live are the places he delegates. and the proof bar sometimes gets lowered on purpose: sole-user stakes, sole-user standard. that is a choice, not a lapse, but it means the proof discipline has a stakes-shaped hole in it, which is the next chapter's whole subject. [[04.4]](/projects/how-i-talk-to-the-machine/prose/17-provenance.md#evidence-04-4)

## the shadow pattern

the shadow is acceptance criteria as decoration: "make it good, professional, in my voice, high quality," maybe with a checklist nobody checks the result against. it mimics specifying done while specifying only adjectives, and adjectives cannot fail, so everything passes and the machine awards itself full marks. oz's version is subtler — real proof labels on the report, adjective acceptance at the verdict — but the shape is the same: the check exists and the judgment skips it. the tell: you cannot describe what a failing result would look like, or you can and you waved it through anyway because it looked fine. the exit: name one observable check per claim — counts, samples, the actual surface — and run that check before the adjective. if failure is unimaginable, done was never defined, no matter how good the report sounded.

next: [05 the stakes dial: gated where it can't be undone, full send where it can](/projects/how-i-talk-to-the-machine/prose/05-staged-autonomy.md).
