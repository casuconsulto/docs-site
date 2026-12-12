# 16 appendix: aspirational, actionable, unproven

## read this first, because it changes how to read everything before it

these are suggestions not yet borne out by how oz, the human, actually works with tacitus, his ai agent. the checking and scores are in [chapter 17, provenance and evidence](/projects/how-i-talk-to-the-machine/prose/17-provenance.md). here they are written as trials, not doctrine: each says who it is for — a new reader, oz himself, or both. Thomas, the manual's first intended reader, is the standing example of the new reader; if that is not you, read yourself into his slot — how to actually try it, how you will know whether it worked, and what it costs. an aspiration with no trial attached is just a compliment you pay your future self. these have trials.

the rule for promoting anything out of this appendix into the main text: it has to survive a month of real use and show up in the record unprompted. until then it lives here, labeled.

## the trial log (use this for every item)

keep one note — a file, a doc, a page in your notes app, wherever you will actually open it — titled "appendix trials." one entry per attempt, five short lines, written the same day:

- date + item number (for example: today, item 6).
- what you tried, in one sentence.
- what happened: worked, failed, or nothing noticed.
- the count the item asks for, if any (corrections, catches, exceptions).
- keep, drop, or keep testing — your call, with the reason in five words or fewer.

that log is what makes "survived a month" checkable instead of a vibe: after four weeks, an item promotes only if the log shows repeated unprompted use and at least one entry where it changed an outcome. no log entries, no promotion — for oz, whose log is his record, and for you.

## 1. the five-part directing grammar

the suggestion: open every substantial task with state, constraints, edge cases, acceptance criteria, and proof, in that shape, before any work starts. see [01 riff, verdict, repair](/projects/how-i-talk-to-the-machine/prose/01-directing-not-prompting.md) for what oz does instead (riff, agent-drafted spec, iterate by verdict and repair).

- who: both. a new reader, because a beginner has no verdict instinct yet and the grammar substitutes for one. oz, because his riff-first opening is exactly where tacitus guesses wrong about scope.
- trial: for one week, any task expected to take more than an hour gets the five parts dictated before the word "go." small tasks exempt; the exemption is what makes the rule survivable.
- worked if: correction turns in that week drop, and at least one edge case named up front actually occurs and is handled without a repair round.
- cost: two to five minutes per big task, and the specific discomfort of specifying something you would rather discover by building.

## 2. per-task alignment restatement

the suggestion: before work that matters, the agent restates the task and waits for a yes. oz imposed this rule verbatim and then essentially never asked for a restatement again — restatements still happen, but tacitus initiates them under the discussion-first rule and oz verdicts them, auditing by exception rather than requesting the ritual per task [[16.1]](/projects/how-i-talk-to-the-machine/prose/17-provenance.md#evidence-16-1). see [03 confirm alignment first, imposed once and re-demanded](/projects/how-i-talk-to-the-machine/prose/03-confirm-alignment-first.md).

- who: a new reader first, oz second. a beginner cannot yet tell a wrong restatement from a right one, which is the argument for practicing on cheap tasks.
- trial: ten tasks. ask for the restatement, correct it if needed, then release the work. log how many restatements were wrong in a way that would have wasted real effort.
- worked if: at least two of ten catch a real misunderstanding. if zero catch anything, the ritual is overhead for you and belongs back here.
- cost: one extra round trip per task, forever, unless you graduate to auditing by exception the way oz did — which only works after the exception sense is trained.

## 3. four things up front, every task

the suggestion: outcome, constraints, what must not change, and what counts as proof, stated before the run. oz's lived version is a spec drafted by the agent from his riff and iterated by verdict, with proof demanded at the end; oz specifying it all himself up front is the rare half. see [04 proof at the end, spec drafted from the riff](/projects/how-i-talk-to-the-machine/prose/04-specify-done-and-proof.md).

- who: both, with different failure modes. a new reader underspecifies because they do not know what can go wrong. oz underspecifies on purpose — "just make a builder thing for it" — because specifying feels slower than repairing, and sometimes it is.
- trial: pick the next three tasks where a wrong result would be expensive to unbuild. write the four things. leave cheap tasks alone.
- worked if: the expensive tasks need fewer mid-course corrections than your last three comparable ones.
- cost: the spec is a bet placed before you have information. sometimes the build was how you were going to get the information.

## 4. the staged-autonomy ladder

the suggestion: read-only, then draft-only, then approve-and-send, then limited auto-send with an auditable log, promoting a category only on evidence. oz stages gates constantly — read-only before write access, draft-and-approve before sends, preview before production — but by stakes times reversibility, category by category, not by promoting anything up a formal ladder: sends and spending gated hard, sole-user reversible work at full send immediately. the ladder as a system, with promotion on evidence, is the unproven part [[16.2]](/projects/how-i-talk-to-the-machine/prose/17-provenance.md#evidence-16-2). see [staged autonomy](/projects/how-i-talk-to-the-machine/prose/05-staged-autonomy.md).

- who: a new reader, mainly. the ladder is training wheels for judgment about stakes, and training wheels are for people who have not crashed yet. oz's version works because he has crashed in most of the relevant directions.
- trial: run the inbox sort and the job watcher on the ladder exactly as written in the worked examples — [the inbox](/projects/how-i-talk-to-the-machine/prose/12-worked-example-the-inbox.md) and [job applications](/projects/how-i-talk-to-the-machine/prose/13-worked-example-job-applications.md) — and do not skip a rung because a demo went well.
- worked if: every promotion decision can point at a log, and no category reaches auto-send on vibes.
- cost: slower. deliberately. the ladder's whole point is buying evidence with time.

## 5. the clean two-pile context split

the suggestion: a facts bank (verified claims only) and voice examples (style only), kept separate, with the agent drawing claims from the first pile and cadence from the second, flagging missing facts instead of inventing them. oz already has exactly these piles, pointed at himself: Markus, his self-dossier — a record of claims about him, the evidence for each, and verdicts on which hold up — plus a voice fingerprint, a profile of how he writes built from his own messages. what does not exist is the job-specific version of the bank, or a clean quarantine between the piles when drafting for an employer; and his rule and memory files, the notes and standing rules tacitus re-reads every session, are rarely pruned — consolidations happen elsewhere in his setup, but those files mostly only grow. see [06 context he commissions, tacitus maintains, unpruned where it counts](/projects/how-i-talk-to-the-machine/prose/06-context-as-infrastructure.md).

- who: anyone running the job-applications project, where an invented fact is a lie told to an employer. oz, for the pruning half: a context store that only grows eventually argues with itself.
- trial: new reader: build the job version of the facts bank before the first application draft, and reject any draft containing a claim not in it — claims from the facts pile, cadence from the voice pile, nothing leaking across. oz: one pruning pass a month, deleting or demoting stale rules, with the deletions logged.
- worked if: your drafts contain zero invented claims across the first twenty. oz's standing rules stop contradicting each other in ways tacitus has to guess about.
- cost: maintenance. infrastructure you do not maintain is just a pile with a title.

## 6. say "keep the rest" out loud

the suggestion: every correction names what drifted, what it should be, and explicitly what to keep. the record has zero instances of oz saying the keep clause; his keep is implicit, and tacitus infers it — how often correctly is uncounted. usually, presumably. see [correction as one-line repair](/projects/how-i-talk-to-the-machine/prose/07-correction-as-one-line-repair.md).

- who: both, cheaply. this is the smallest trial in the appendix.
- trial: one week of corrections with the keep clause spoken. count how many times the agent changes something outside the named drift anyway.
- worked if: out-of-scope changes drop to near zero. if they were already near zero, drop the clause and keep the change.
- cost: four words per correction.

## 7. steelman first, then attack

the suggestion: the agent states your idea in its strongest form before attacking the weak spots. oz demands the attack half and no echo; the steelman half is tacitus's formulation, thin in the record, and pushback itself had to be re-demanded about five times because it decays. see [pushback by default](/projects/how-i-talk-to-the-machine/prose/08-pushback-by-default.md).

- who: you, if your agent agrees with you too easily — oz asked for a coworker and got an echo often enough to start tallying it, keeping a running count of the behavior to check whether the rule against it is holding. if you are new, steal the no-echo half first; steelmanning your own half-formed idea can accidentally make it sound better than it is.
- trial: for your next five substantial proposals, tell your agent: steelman this in two sentences maximum, then attack it. after each one, log whether the steelman changed your understanding or just padded the reply.
- worked if: at least two of the five steelmans surface a strength or implication you had not seen. if they mostly pad, cut the steelman and keep the attack.
- cost: longer replies, and a new failure mode where the steelman becomes the sycophancy wearing a tie.

## 8. name the discretion boundary in advance

the suggestion: say which decisions are yours and which are "or whatever" slots, out loud, in the instruction. oz delegates enormously — his own tally — a running count kept to check a rule is holding — found "or whatever" doing open-slot work almost every time — but the boundary is discovered at the flinch, after tacitus guesses. see [delegated discretion](/projects/how-i-talk-to-the-machine/prose/09-delegated-discretion.md).

- who: both. a new reader, because an unnamed boundary defaults to the agent deciding things they care about. oz, because his flinches are real but arrive after the guess.
- trial: for one week, any instruction containing "or whatever" also names one thing that is not or-whatever. just one. the habit is the naming, not the completeness.
- worked if: flinch corrections drop, and the named keepers turn out to be the decisions that actually mattered.
- cost: a sentence per delegation, and confronting how many decisions you were handing over without noticing.

## 9. pilots before rollouts, even for design

the suggestion: small real run, evidence, then rollout — for everything, not just data you distrust. oz pilots data work beautifully, and previews and pilots exist elsewhere in his practice too — but the documented counterexamples are design decisions rolled out site-wide on fiat, which is how one day produced over a hundred production deploys — publishing website updates to the live sites — and forced a deployment budget, a rationing system for how often sites may be republished, into existence that evening [[16.3]](/projects/how-i-talk-to-the-machine/prose/17-provenance.md#evidence-16-3). see [batching and systems thinking](/projects/how-i-talk-to-the-machine/prose/10-batching-and-systems-thinking.md).

- who: oz, and anyone whose changes reach more than one place. you do not need websites for this: a new template, prompt, or workflow rolled out to every project you have is the same shape.
- trial: oz's version: the next site-wide change ships to one property — one of his websites — first, sits for a day, then spreads. your version: the next change you would apply everywhere — a template, a standing instruction, a new tool setting — goes to one project or one document first, sits for a day of real use, then spreads. log anything the pilot catches.
- worked if: the pilot catches at least one defect that would have multiplied, or a month passes with pilots catching nothing and the rule gets demoted back here with honors.
- cost: a day of delay on changes that feel obviously right. some of them are obviously right.

## 10. preview before production, always

the suggestion: nothing reaches the real surface without a preview deployment — publishing to a test copy of the site first — and a check there, before production, the live site readers actually see. as a habit this is younger than the practice around it: oz questioned a preview deployment, then made preview-first a rule the same day the manual was written [[16.4]](/projects/how-i-talk-to-the-machine/prose/17-provenance.md#evidence-16-4). see [verification over trust](/projects/how-i-talk-to-the-machine/prose/11-verification-over-trust.md).

- who: oz, as a rule still being installed; you, as a habit to start before there is a production anything to break.
- trial: thirty days with no exceptions that are not named as exceptions in the report. defect fixes to shipped work may go immediately, labeled as such. no websites? the same rule in miniature: nothing goes to a real recipient, a shared folder, or a live account without a draft copy you have looked at first — a preview is just a rehearsal surface, whatever yours is.
- worked if: the exception count is small, named, and boring. if exceptions are weekly and dramatic, the rule is aspirational and stays here.
- cost: the preview environment has to be maintained, or the rule dies the first time preview is broken and production is right there.

## 11. the metadata-dump inbox method

the suggestion: pull the metadata — sender, subject, date, and labels, the envelope information rather than the message body — for everything in bulk, process it locally with a script, and read bodies only for the ambiguous remainder, with quota math (the arithmetic of the mail service's access limits) estimating why body-by-body reading burns budget roughly three times faster — estimated, not measured. oz's actual cleanup ran the same staging without this exact method in the record, and hit no access limit doing it. see [the inbox worked example](/projects/how-i-talk-to-the-machine/prose/12-worked-example-the-inbox.md).

- who: anyone sorting a big inbox — Thomas, the first reader, hit a Gmail access limit reading content on his first attempt, and this is the fix aimed at that exact failure.
- trial: metadata first, counts by sender and domain, samples from the big piles, rules for whole piles, bodies last. report the counts before anything moves.
- worked if: the sort completes without hitting the limit, and the category scheme survives contact with samples.
- cost: writing the local processing script. which is also the point: the api, the service's programmatic interface, is for fetching; the thinking happens on your side of the wall.

## 12. connect one account at a time

the suggestion: connect the one account the current project needs — a connector is an account, like Gmail or a calendar, that you have authorized the agent to act through — direct one real task across it, add the next when a project asks. oz connected several services in one evening and dropped at least one eight days later for non-use [[16.5]](/projects/how-i-talk-to-the-machine/prose/17-provenance.md#evidence-16-5). see [patterns i actually run](/projects/how-i-talk-to-the-machine/prose/15-patterns-i-actually-run.md).

- who: a new reader. oz's connect-everything approach cost him little because he directs work across all of it daily; a beginner connecting everything directs none of it.
- trial: Gmail first, because the inbox is the project. calendar and the rest wait until a named task needs them.
- worked if: every connected account has a task it served in the last two weeks. unused connections get disconnected, not kept as decoration.
- cost: a setup interruption later, traded against a smaller blast radius now.

## 13. the first-week curriculum

the suggestion: a structured first week — one room per topic (a room is a side chat, a separate conversation thread kept for one project or topic), three standing rules (permanent instructions the agent re-reads), one scheduled thing, one artifact instead of a chat answer (an artifact is a thing built to be opened — a page, a document, a file — rather than text in the chat), one bounded dispatch with proof labeled (a dispatch is a job handed to a background agent, with the evidence for its result stated plainly). oz's actual first five weeks were failure-driven accretion, not a curriculum, and the cheat sheet phrasings are tacitus's compressions, not oz's quotes. see [starter kit and cheat sheet](/projects/how-i-talk-to-the-machine/prose/14-starter-kit-and-cheat-sheet.md).

- who: a new reader. oz is the control group that proves the curriculum is optional; you get to find out if it is faster.
- trial: run these seven days, one small exercise per day, each on a real task of yours, and log each in the trial log above.

  - day 1, one room: start a separate conversation thread for one real project and do that project's work only there. name it after the project.
  - day 2, dictate the riff: give the agent one task by voice, unedited, then ask it to draft a spec from what you said before building anything. verdict and repair the spec out loud.
  - day 3, three standing rules: write down three permanent instructions — how you want to be addressed, what never sends without your approval, how proof should be reported — and put them wherever your tool keeps standing instructions.
  - day 4, alignment once: on one task that matters, ask the agent to restate what you are asking before it starts. correct the restatement if needed, then release it.
  - day 5, one scheduled thing: set up one recurring job that reports only when there is something to report — a morning summary, a watch on one inbox label, anything quiet by default.
  - day 6, an artifact, not an answer: ask for one result as a thing you can open — a document, a page, a spreadsheet — instead of chat text, and actually open it.
  - day 7, one bounded dispatch: hand one scoped job to a background agent or a separate thread, with "done" and the proof you want stated up front. when it reports, check the proof before you believe the summary.

  then report the friction back — which days earned their place, which were theater. that report is the data this appendix runs on.
- worked if: by day seven there is one scheduled thing running quietly, three rules written down, and one result that exists as a thing you can open.
- cost: a week of doing exercises instead of only doing the project. the exercises are chosen to be the project in miniature, but miniature is still overhead.

## 14. correct the file, not the conversation — and open the artifacts

two small ones, paired because both are about oz's hand, not tacitus's. the suggestion: when a standing rule drifts, oz edits the rule file — the file of standing instructions tacitus re-reads — himself instead of correcting in chat and letting tacitus write it down; and artifacts oz asks for get opened, used, or deleted within a week, since asking is habitual and opening is not. see [patterns i actually run](/projects/how-i-talk-to-the-machine/prose/15-patterns-i-actually-run.md).

- who: oz, and you in miniature: you may not have rule files yet, but you have standing instructions somewhere and a pile of things the agent made you. both halves scale down.
- trial: one month. rule corrections land in the file with oz's own edit at least half the time; your version: when you correct a standing instruction, edit the instruction itself instead of only saying it in chat, at least half the time. every new artifact — anything the agent builds for you to open — gets a verdict within seven days: used, kept for a named reason, or deleted.
- worked if: the rule files stop being tacitus's diary of oz's corrections and start being oz's own text; the artifact count stops growing faster than the used count.
- cost: friction exactly where oz built the system to remove friction. that is why it is in the appendix and not the main text.

## 15. speaker-aware, stateful dictation

the suggestion: dictation that knows who is talking and lets you edit by voice — a scratch command, corrections applied to the stream instead of typed after. oz asked for both after real failures — roommate speech mixed into a decision message, a live aside during dictation — and neither is built [[16.6]](/projects/how-i-talk-to-the-machine/prose/17-provenance.md#evidence-16-6). see [dictate first, typing as a surgical tool](/projects/how-i-talk-to-the-machine/prose/02-dictate-dont-type.md).

- who: oz, as a build; you, as a measurement — dictation's garble tax, the repair work mistranscribed speech creates, is real even without other voices in the room, and you can size it before anyone builds anything.
- trial: oz's version: build the smallest version that handles one failure class (other-speaker bleed, or scratch-that) and run it for two weeks against the current dictate-then-type-edit flow. your version: for two weeks, log every dictation repair — what got garbled, whose voice, what it cost to fix. if the log is short, dictation is fine as-is; if one failure class dominates, you have the spec for the smallest fix worth asking for.
- worked if: repair turns caused by garble drop measurably, without the tool eating intentional asides.
- cost: a real build, maintained forever, to save seconds per message. the math only works at oz's dictation volume.

## how this appendix gets shorter

every item here is a bet. run the trial, keep the log, and promote what survives into the main chapters with its dates attached — or demote it further, into the bin, with the reason attached. the main text is the record. this appendix is the wishlist with homework. both are useful. only one of them is evidence.

back to the start: [how i talk to the machine](/projects/how-i-talk-to-the-machine/), or the personal counterpart in [methods](https://wiki.casuconsulto.click/methods/), on oz's personal wiki.
