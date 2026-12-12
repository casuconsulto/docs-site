# 03 confirm alignment first, imposed once

## what actually happens

oz demanded this, in so many words, and re-demanded it after violations; tacitus, his ai agent, performs it. this is a rule oz imposed on the machine, not a ritual oz performs per task.

it was born in three steps, each from a named failure [[03.1]](/projects/how-i-talk-to-the-machine/prose/17-provenance.md#evidence-03-1): do not convert a comment into an action — a compliment, joke, or thought is not a request; talk first and figure out whether oz wants action. then confirm before writing, because tacitus had a tendency to take his input and immediately act on it; state the understanding, ask if it is correct, ask if it is okay to go ahead. then the sentence this chapter is named after, recorded as a standing rule — written into the files the agent re-reads, so it holds across conversations — extending the earlier version to all work.

then the enforcement loop [[03.2]](/projects/how-i-talk-to-the-machine/prose/17-provenance.md#evidence-03-2). the discussion-first rule lands — when oz asks whether something makes sense or seems uncertain, restate it back, do not implement it, the first move is discussion unless he says otherwise — and that same night oz caught tacitus violating its spirit, turning nearly every riff into a build with a nod, no discussion of whether it should be built or in what order. later, tacitus decided timing and scope for him and got corrected again. compliance is not the steady state; enforcement is.

the rule now operates as infrastructure [[03.3]](/projects/how-i-talk-to-the-machine/prose/17-provenance.md#evidence-03-3): directions left at discussion stage with an open question for oz, proposals awaiting his call, designs settled in discussion before building. fewer, higher-stakes checkpoints as trust and shared context grew — not more consistent ones.

## why it works / what it costs

a restatement is cheap and it is diagnostic. if the machine restates your request and it sounds wrong, you just saved the whole run. if it sounds right but thinner than you meant, you learn where your own thinking was thin. half the time the restatement reveals that you had not decided something yet. that is not a detour. that is the work, arriving early while it is still inexpensive. it also changes the relationship: an agent that restates before acting is a coworker; an agent that silently produces output is a vending machine with confidence issues.

the costs are real. first, the checkpoint often passes unexamined [[03.4]](/projects/how-i-talk-to-the-machine/prose/17-provenance.md#evidence-03-4): no note shows oz catching a wrong restatement and correcting one specific thing at the restatement step. corrections happen after builds and drafts. either restatements are too thin to catch anything, or they get skimmed — absence of evidence, flagged as such, but it means the checkpoint's value in practice is mostly the discussion it forces, not the reading. second, maintaining it costs enforcement turns, forever, because the agent drifts back toward helpful building. third, a checkpoint on everything would tax exactly the fast, sole-user, reversible work where oz deliberately waives it. which brings us to the waivers.

## steal this part

steal the move oz actually made: impose it once, as a standing rule, in the context that persists — the files and memory your agent re-reads at the start of every conversation, not just this one chat. oz's sentence, copyable as-is: "confirm your understanding of what i'm asking you before you start working. do this with everything going forward. i want to confirm alignment before wasting cycles on extra work." then enforce it when it breaks, by name — the re-demand is part of the method, not a sign it failed.

qualify it by stakes, here rather than later: confirm alignment before work that matters — anything expensive to undo, anything other people will see, anything where a wrong version costs real cycles. trivial, reversible work does not get a checkpoint; it gets a verdict on the result, which is cheaper and just as honest. a checkpoint on everything trains you to skim restatements, and skimmed restatements are the shadow pattern below.

should a beginner impose it at all, given the evidence above that its value is unproven — no caught wrong restatements on record? yes, with the stakes qualifier, because what it demonstrably buys is the discussion, not the reading: it forces the agent to show its structure before building, and forces your undecided parts into the open while they are cheap. you will know it is working when restatements occasionally surprise you — thinner than you meant, or aimed at a neighboring problem — and when "discussion first" stops your agent converting your thinking-out-loud into work orders. if months pass with no surprises and no corrections, narrow it to higher stakes; that is calibration, not failure.

the companion rule is also oz's: discussion before implementation when you are uncertain. phrasing tacitus suggests, labeled as such: "i am not sure about this yet. discussion first, no implementation. restate the idea back, then argue with it." if you ask "does this make sense?" without fencing off implementation, a helpful agent will treat your uncertainty as a work order. that fence is the whole trick.

what moved out: asking for a fresh restatement before every task, as a personal ritual, is not what oz does [[03.5]](/projects/how-i-talk-to-the-machine/prose/17-provenance.md#evidence-03-5) — once the standing rule was imposed, he essentially never asks per task again. it might still be worth trying, especially early, before shared context exists. it lives in the [aspirational appendix](/projects/how-i-talk-to-the-machine/prose/16-aspirational-appendix.md) as a trial, for a new reader and for oz.

## where oz breaks it

oz waives his own checkpoint often, and on purpose [[03.6]](/projects/how-i-talk-to-the-machine/prose/17-provenance.md#evidence-03-6). the blanket-permission exception is his: when he says don't ask, just do it, that means just do it — standing authorization across whole upload sections with a report after each, one-line approvals, a two-part program approved in one line and built the same night. most of these are scoped, post-discussion approvals rather than alignment skips, but nobody would predict from the rule alone how often the checkpoint is waived by its author. the dial is stakes and reversibility, not consistency. see [delegated discretion](/projects/how-i-talk-to-the-machine/prose/09-delegated-discretion.md) for where the boundary actually gets drawn.

## the shadow pattern

alignment's shadow is restatement theater. you ask "does that make sense?" the machine says "absolutely, great plan," and work starts — or it does restate, in a long fluent paragraph, and you skim it and say "yep" without actually checking whether its version matches yours. it mimics the checkpoint while removing the checking, which is worse than no checkpoint, because now the wrong task has your signature on it. the tell: the restatement never surprises you and never gets corrected; a real one sometimes does both. the exit: read the restatement like a contract, correct one specific thing or explicitly confirm the parts that must not drift, and only then say go. thirty seconds of actual reading is the whole price of the checkpoint; skipping it makes the ritual pure cost.

in Muse — the agent product oz runs; tacitus is his instance of it — this is also what side chats are for: a side chat is a separate conversation thread, one per project or topic, so a discussion gets its own room, so arguing an idea out does not pollute the room where the work happens. see [patterns i actually run](/projects/how-i-talk-to-the-machine/prose/15-patterns-i-actually-run.md).

next: [04 proof at the end, spec discovered by building](/projects/how-i-talk-to-the-machine/prose/04-specify-done-and-proof.md).
