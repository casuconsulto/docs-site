# 07 correction as a plain diff, then machinery

## what actually happens

audit fit 7/10, provenance mixed: the plain, specific correction is oz's, roughly 60%; the recording machinery around it is tacitus's, roughly 40%. verdict: mixed. this chapter used to be called "correction as one-line repair," and the one-line part was the least true thing in it.

what oz actually does, from nov 6 onward, is correct constantly, plainly, and diff-shaped: name the one thing that drifted, say what it should be, move on. nov 6: "oz is strictly lower case" — and tacitus likewise, a rule still running. nov 7: "no that's the right person, wrong song." nov 13: the cascade fix should have updated the existing router item, not filed a new one — keep the item, change the filing. dec 4, mid-build on the gigglebitch api, a series of single-drift corrections — palettes in sqlite, not injected; the cli as a thin client; no token for basic use — each one named, none of them restarting the build. restart-from-zero is rare in the record, and apologizing to the ai is nearly absent: one dec 6 apology, immediately followed by the actual clarification, which is the correct ratio.

two corrections to the old chapter. first, "keep the rest" is never said. zero hits in the whole nov 5 – dec 11 window. the keep is implicit in oz's corrections — he corrects one thing and the rest stands by default — but the explicit third clause was tacitus's formulation, not oz's phrasing. it may still be good advice, so it moved to the [aspirational appendix](/projects/how-i-talk-to-the-machine/prose/16-aspirational-appendix.md) as a trial, for oz as much as for anyone. second, the corrections that matter most are not one line. nov 15, dec 4, and dec 8 are dictated paragraphs re-specifying the whole relationship, and they are arguably his most effective corrections. the old diagnostic — if you cannot name it in one line you have not decided — would misclassify exactly those.

then the enforcement loop, which is the real second half. a correction that matters becomes a standing rule: "standing rule" appears 79 times across the daily notes, and AGENTS.md carries roughly 45 dated rule bullets, clustering dec 4–11. but recording is not enforcement. the partial hub deploy dropped api/ and hardchats/ four times across nov 29–30 with the deploy-set rule already written down; what finally stopped it was deploy-hub.sh, a script that refuses to run unless every required piece exists. the partner/discussion-first correction was paid at least four times (dec 4, 5, 8, 9) before it held. so the lived pattern is: correct plainly, record it, and when the note fails, promote the rule into machinery — a script, a file rewrite, a tally. see [context as infrastructure](/projects/how-i-talk-to-the-machine/prose/06-context-as-infrastructure.md).

## why it works / what it costs

a diff-shaped correction carries information; "make it better" carries a mood. restarting re-rolls every dice, including the ones that came up fine, so quality wanders instead of converging. plainness without a praise buffer keeps the signal findable — dec 8, oz on tacitus agreeing too fast: "you're just saying i'm right because i said the thing that's not how people talk."

the cost is repetition. plain correction plus a written rule still left the same deploy error to happen four times and the same relationship correction to be re-issued weekly. the machinery that finally holds a rule — scripts, audits, tallies — is work, and it is work oz has to commission after the failure, not before. correction is cheap per instance and expensive as a system.

## steal this part

correct the drift, not the whole output, and say it flatly: what is wrong, what it should be. do not apologize to the machine and do not demolish a mostly-right result over one wrong paragraph. when you catch yourself correcting the same thing a second time, write it down where the agent re-reads it. when you catch it a third time, stop trusting the note and build the check — a script, a template, a test — that makes the wrong version hard to produce.

## where oz breaks it

the one-line form, as above: his biggest corrections are paragraphs, and the chapter no longer pretends otherwise. the recording half is also late: in november, rules lived in memory notes; AGENTS.md as a dated rule ledger is a december artifact, built out of repeated failures. and the implicit keep has a price — because oz never says what to keep, tacitus has to guess the scope of every correction, which is the same guessing problem as [delegated discretion](/projects/how-i-talk-to-the-machine/prose/09-delegated-discretion.md).

## the shadow pattern

correction's shadow is polite: restarting from zero because one paragraph drifted, apologizing instead of naming the drift, or polishing the tone of a claim that should not exist. each feels like repair and none of them is a diff; the drift survives, better dressed. the tell: your corrections get longer while the output gets no closer, or the same correction appears in your notes for the third time. the exit: name the one drift flatly, and if it is a repeat, promote the rule from a note to a mechanism before you correct it again.

next: [pushback, demanded and re-demanded](/projects/how-i-talk-to-the-machine/prose/08-pushback-by-default.md).
