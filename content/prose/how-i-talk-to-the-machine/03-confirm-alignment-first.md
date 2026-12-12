# 03 confirm alignment first

## the pattern

before any work that matters, ask for a restatement, not a result. "confirm your understanding of what i am asking before you start working." that one sentence, used consistently, is worth more than any clever prompt structure, because most failures are not execution failures. they are two different tasks wearing the same words, discovered three hours in.

the companion rule: discussion before implementation. when you are uncertain what you want, say so, and make the conversation argue it out before anything gets built. do not build on a maybe. a maybe that gets built becomes a fact you now have to maintain, and unbuilding is always more expensive than arguing.

## why it works

a restatement is cheap and it is diagnostic. if the machine restates your request and it sounds wrong, you just saved the whole run. if it sounds right but thinner than you meant, you learn where your own thinking was thin. half the time the restatement reveals that *you* had not decided something yet. that is not a detour. that is the work, arriving early while it is still inexpensive.

it also changes the relationship. an agent that restates before acting is a coworker. an agent that silently produces output is a vending machine with confidence issues.

## phrasing you can copy

- "before you start: restate what i am asking, what done looks like, and what you will not touch. i will correct anything that is off."
- "i am not sure about this yet. discussion first, no implementation. restate the idea back, then argue with it."
- "does this make sense, or am i missing something? do not build anything until we agree on what it is."

that last one matters more than it looks. "does this make sense" is a request for judgment, and if you do not explicitly fence off implementation, a helpful agent will treat your uncertainty as a work order.

## the failure it prevents

the long, competent, well-executed run in the wrong direction. also its cousin: you thinking out loud, the machine building the thought, and you now owning a project you never actually chose. alignment first keeps authorship where it belongs, which connects to [delegated discretion](/projects/how-i-talk-to-the-machine/prose/09-delegated-discretion.md): knowing which decisions are yours starts with noticing when a decision is happening.

## the shadow pattern

alignment's shadow is restatement theater. you ask "does that make sense?" the machine says "absolutely, great plan," and work starts — or it does restate, in a long fluent paragraph, and you skim it and say "yep" without actually checking whether its version matches yours. it mimics the checkpoint while removing the checking, which is worse than no checkpoint, because now the wrong task has your signature on it. the tell: the restatement never surprises you and never gets corrected; a real one sometimes does both. the exit: read the restatement like a contract, correct one specific thing or explicitly confirm the parts that must not drift, and only then say go. thirty seconds of actual reading is the whole price of the checkpoint; skipping it makes the ritual pure cost.

in Muse, this is also what side chats are for: a discussion gets its own room, so arguing an idea out does not pollute the room where the work happens. see [patterns i actually run](/projects/how-i-talk-to-the-machine/prose/15-patterns-i-actually-run.md).

next: [specify done and proof](/projects/how-i-talk-to-the-machine/prose/04-specify-done-and-proof.md).
