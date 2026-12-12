# 13 worked example: job applications

## the pattern

the project: watch email and job boards for postings Thomas might fit, fill in and send applications, answer company-specific short-answer questions in his voice rather than standard ai voice, and report nightly. it sounds simple with one twist. it is actually several projects wearing a trench coat, and the voice part is twist three. here is the staging that makes it survivable, built from [staged autonomy](/projects/how-i-talk-to-the-machine/prose/05-staged-autonomy.md) and [context as infrastructure](/projects/how-i-talk-to-the-machine/prose/06-context-as-infrastructure.md).

## the stages

stage zero, the two piles. a facts bank: roles held, dates, skills with evidence, accomplishments with numbers where numbers exist, constraints like location, schedule, pay floor, dealbreakers. and voice samples: past applications, cover letters, messages where he sounds like himself on a good day. claims come only from pile one, cadence only from pile two. a short answer that needs a fact not in the bank gets flagged for him, never invented. never invent experience is a red line, not a preference.

stage one, watch and score, read-only. the agent scans the sources on a schedule, dedupes postings (the same job will appear four times wearing different hats), scores fit against the facts bank and constraints, and reports the shortlist with reasons. he marks which ones it got wrong. those marks are tuning data, and they are the most valuable output of this stage. nothing is applied to. the nightly report lives here, before any sending exists, where it is a control instead of an autopsy.

stage two, draft queue. for approved postings, the agent drafts the full application, short answers included, into a queue he reviews. he edits. every edit is a lesson with a return address: too formal becomes a voice rule, a claim he cuts becomes a facts-bank correction, a question type that keeps appearing becomes a prepared answer he has approved once and can reuse. this is [correction as one-line repair](/projects/how-i-talk-to-the-machine/prose/07-correction-as-one-line-repair.md) at project scale. never send unreviewed until trust is earned is the second red line.

stage three, approve-and-send. he approves each application, the agent submits, and the log records where, when, what version of the answers, and what came back. the log matters because portals lose things, employers ask questions months later, and memory is not an audit trail. see [verification over trust](/projects/how-i-talk-to-the-machine/prose/11-verification-over-trust.md).

stage four, limited auto-send, maybe. only for a narrow category that has earned it: high fit, low stakes, question types with approved answers, employers he has already approved applying to. everything else stays in the queue. some people never promote past stage three and that is a legitimate final state, not a failure. the watching, scoring, and drafting were ninety percent of the value anyway. auto-submit is the last ten percent and the most brittle, because job boards fight automation with bot checks and weird forms, and a form that breaks halfway can leave a half-application with his name on it.

## phrasing you can copy

"build my facts bank with me first, then voice samples. after that: watch and score only, nightly shortlist with reasons, apply to nothing. when the shortlist matches my judgment for a while, we move to drafts i edit. sending waits until i say a category has earned it."

## the failure it prevents

applications spammed in an almost-voice claiming almost-true things, duplicate applications to the same employer, and a nightly report that reads like a list of things already done to his reputation. Thomas's instinct was tune first, spam never. this staging is that instinct with gates on it. the scheduled-watching machinery underneath is the same family as [bidipoqo](/projects/bidipoqo/); the gates are what make it safe to run.

## the shadow pattern

the job hunt's shadow is spam dressed as diligence, with a voice-perfect invented résumé riding along. fifty applications a night feels like hustle; the short answers sound exactly like Thomas, including the certification he does not have, because the voice pile was allowed to write checks the facts pile cannot cash. it mimics the whole system — watcher, drafts, nightly report — while inverting every gate that made it safe. the tell: volume is the metric you brag about and you cannot name what any single application claimed. the exit: back to the draft queue, claims only from the facts bank, and let fit — not count — be the number that goes up. employers can smell volume; it reads as desperation with good formatting.

next: [starter kit and cheat sheet](/projects/how-i-talk-to-the-machine/prose/14-starter-kit-and-cheat-sheet.md).
