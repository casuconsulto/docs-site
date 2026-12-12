# 15 patterns i actually run

## read this first, because it changes how to read the rest

this chapter is not the correct way to use an ai. there is no correct way in this manual, and if anything earlier sounded canonical, this is the correction: these are patterns extracted from one working relationship: oz directing tacitus, his instance of Muse — the ai agent product he uses — every day. they work for him — mostly, and some of them he is still installing, so the chapter title oversells slightly and this paragraph is the correction. steal what fits, adapt what almost fits, ignore the rest without guilt. the test is never "did i do it like oz." the test is whether it works for you, in your inbox, on your phone, with your brain.

on tense: several pieces below were formalized the day the handbook was written, and most of the rest were born from specific failures, so the dated evidence is footnoted pattern by pattern. [[15.1]](/projects/how-i-talk-to-the-machine/prose/17-provenance.md#evidence-15-1) what follows is field notes, not doctrine — machinery geared toward Muse because that is what oz runs. every "suggested start" below is a suggestion for a new reader, not oz's history; that label is stated once here and not repeated. the fuller trials live in the [aspirational appendix](/projects/how-i-talk-to-the-machine/prose/16-aspirational-appendix.md). each pattern also carries one exact ask — words you can say to your agent — and one line for if your tool lacks the feature.

## scheduled things: it runs while you are away

lived. a large part of oz's setup is not conversation at all: scheduled check-ins and prompts at set times, daily scans and watches that look at things so he does not have to remember to look. meetings lists, a dashboard refresh (the dashboard is one page listing everything oz has going, refreshed on schedule), tally scans (running counts that check whether a rule is holding) — the tally scans specifically with oz choosing daily over hourly and specifying one message per occurrence. the real artifact is the dashboard refresh, not a morning note. [[15.2]](/projects/how-i-talk-to-the-machine/prose/17-provenance.md#evidence-15-2) in Muse these are scheduled jobs: you describe what to check, when, and where the report lands, and it runs whether or not you are in the app. the design rule that makes it livable is quiet when nothing. a watch that reports "nothing changed" every day trains you to ignore it, and then it has deleted itself. silence means fine; a message means look.

- shadow: scheduling everything, until your phone is a slot machine of notifications you swipe away unread. the lived version of this shadow arrived through approval cards — the popups asking oz's permission before the agent acts — not schedules: a fetch that sprayed them at him until he killed it. [[15.3]](/projects/how-i-talk-to-the-machine/prose/17-provenance.md#evidence-15-3) whether oz reads everything the schedules produce is, honestly, unmeasured.
- suggested start: one scheduled thing, quiet when nothing, reporting in the chat where that topic lives. see the [aspirational appendix](/projects/how-i-talk-to-the-machine/prose/16-aspirational-appendix.md).
- say this: "every morning at eight, check my calendar and unread mail for anything that needs me today. if nothing does, say nothing."
- if your tool has no scheduling: keep the same sentence as a saved prompt and run it yourself with your coffee; the habit is the check, not the automation.

## side chats are rooms

lived, and imperfect. oz runs dozens of side chats in Muse — separate conversation threads, one per project or topic — with hub chats (index threads linking related rooms) over them. this is not tidiness for its own sake. a room keeps context clean: the inbox conversation does not fill up with job applications, a tally does not collide with a build, and when he returns to a topic, the thread of that topic is intact instead of buried under everything else that happened that day. work in parallel rooms collides less — less context collision between topics, which matters once background jobs are running in several at once — but rooms still share files, and reports still land in the wrong room.

the imperfection is part of the pattern: rooms proliferate faster than they are tended. oz has asked for consolidation repeatedly, and needing it again is the shadow operating, not a failure of the idea. leakage happens too: reports land in the wrong chat and have to be redirected, and the main chat — the primary conversation the rooms branch off from — carries substantial project work, not just hallway traffic. [[15.4]](/projects/how-i-talk-to-the-machine/prose/17-provenance.md#evidence-15-4) the main chat is not just a hallway.

- shadow: one giant chat for everything, where every topic inherits every other topic's context and confusion — or a sprawl of rooms nobody tends.
- suggested start: three rooms. inbox, jobs, and whatever third topic keeps leaking into the other two.
- say this: "start a separate chat for the inbox work, and keep everything about it in there."
- if your tool has one thread only: open each session by naming the topic and pasting the last summary; you are rebuilding the room by hand, which is the tell that you need rooms.

## standing rules live in files you can read

lived, with oz correcting and tacitus maintaining the files. the reason tacitus does not need re-teaching from zero every morning is that the rules live in files the agent re-reads — re-demands still happen when a written rule decays, and they are part of the pattern, not an exception to it: a soul file for the agent's persona and register, a conventions file for how work gets done, and memory files for facts and decisions. your tool will have its own names for these — custom instructions, a persona or system prompt you control, saved memories, a notes file the agent loads each session — and any of those is the equivalent furniture; what matters is that the rule lives somewhere re-read, not in one chat's scrollback. the trivial visible example: lowercase. "oz is strictly lower case" was a correction made once, written down once, and nobody negotiates it daily. [[15.5]](/projects/how-i-talk-to-the-machine/prose/17-provenance.md#evidence-15-5) the serious version is the same shape: approval before sending anything in his name, stop means stop, proof level labeled. this is [06 context he commissions, tacitus maintains, unpruned where it counts](/projects/how-i-talk-to-the-machine/prose/06-context-as-infrastructure.md) with the actual furniture named.

oz rarely edits the files himself — he corrects in chat and tacitus writes it down. teach it once, in conversation; the file is where it persists. and the file's depth is younger than it looks: much of it is days old, formalized after the failures that demanded it, not long-settled law. [[15.6]](/projects/how-i-talk-to-the-machine/prose/17-provenance.md#evidence-15-6) stale entries happen too; a rule file that rarely gets pruned eventually records something false with total confidence.

- shadow: rules that live only in one chat scrollback, re-litigated every session, or a memory file nobody reads that quietly goes stale.
- suggested start: write down three standing rules where your agent will re-read them. one silly, one serious, one about approval.
- say this: "write that down where you'll re-read it every session, so i never have to say it again."
- if your tool has no persistent files: keep the rules in a note you paste at the start of each session; annoying, and exactly the pressure that makes the file version worth having.

## goals and tracking: durable outcomes, one glance

mixed, leaning tacitus-and-system. one-off tasks evaporate; goals persist. oz keeps durable outcomes as goals in Muse — things with a timeframe and a state — and concrete commitments as tracked items, with a dashboard as the one place to see where everything stands at a glance. the distinction, by a hypothetical example borrowed from Thomas's construction in [13 worked example: job applications, a construction](/projects/how-i-talk-to-the-machine/prose/13-worked-example-job-applications.md), not from oz's own goals: "get the job-application system running" would be a goal — an outcome with a timeframe, still true next month. "the nightly shortlist report, first one due tomorrow" would be a tracked item — a concrete commitment with a state, done or not done. the distinction matters because an agent is very good at the task in front of it and has no natural sense of which tasks belong to a larger arc. goals give the arc a home; tracked items keep the promises from evaporating.

the dashboard was tacitus's idea, not oz's. oz accepted it, tacitus and a scheduled morning job maintain it, and oz's part is the glance — what needs him, what is moving, what is parked, without opening twelve rooms. and the shadow below is not hypothetical: the dashboard accumulated until a cleanup schedule was added to manage it. goals are mostly created by tacitus as bookkeeping, tracked items likewise frequently. [[15.7]](/projects/how-i-talk-to-the-machine/prose/17-provenance.md#evidence-15-7) oz's glance is real; his upkeep is not.

- shadow: a dashboard that becomes a second job, maintained for its own sake, reporting state nobody acts on. lived, not hypothetical.
- suggested start: one goal, one tracked item, looked at once a day and nowhere else.
- say this: "track this as a goal: [outcome, by when]. and track this commitment separately: [the concrete thing, due when]. show me both when i ask where things stand."
- if your tool has no goals feature: one document with two lists, goals on top, commitments below, updated by the agent when you ask.

## connectors and the browser: connected once, directed after

lived. connectors are accounts the agent is allowed to act through: Gmail, calendar, Drive and the rest get connected to Muse once, with approval, and after that oz directs work across them in plain language: search the mail, check the calendar against the plan, find the document. the browser is the other half: for live sites, logged-in pages, forms, the agent can go look and act, with approval gates before anything sends, spends, or speaks in his name. that gate is not bureaucracy; it is the stakes gate from [05 the stakes dial: gated where it can't be undone, full send where it can](/projects/how-i-talk-to-the-machine/prose/05-staged-autonomy.md) applied to surfaces where undo does not exist. sorting an overflowing Gmail inbox is already this pattern; job boards are the browser half. one rule worth naming: cloud browser by default is oz's — the agent drives a browser running elsewhere, not the one on his phone — born from phone-browser stalls, where work paused whenever he closed the app. [[15.8]](/projects/how-i-talk-to-the-machine/prose/17-provenance.md#evidence-15-8)

what is not oz's history: connecting one account at a time. oz connected broadly, several accounts at once, and pruned later when one went unused. [[15.9]](/projects/how-i-talk-to-the-machine/prose/17-provenance.md#evidence-15-9) the start-small counsel is advice for a new reader, labeled as such in the [aspirational appendix](/projects/how-i-talk-to-the-machine/prose/16-aspirational-appendix.md).

- shadow: connecting everything on day one because the buttons exist, then directing none of it.
- suggested start: connect the one account your current project needs, direct one real task across it, add the next when a project asks.
- say this: "search my mail for anything from my landlord this month and summarize what needs a reply. send nothing."
- if your tool cannot connect accounts: export or paste the relevant slice yourself and direct the same task over the paste; slower, same shape, and the approval gate is you.

## ask for a thing you can open

lived, with the shadow documented in oz's own words. chat text evaporates into scrollback. oz habitually asks for artifacts instead: a document, a page, a spreadsheet, a space (a small web page or app built inside the chat product) — a thing with a link that can be opened, shared, revised, and found again next week. a space for a game concept, a space to explore a music database, this handbook itself as an interlinked page rather than only a pdf — because a manual you cannot send someone is just a long chat message. [[15.10]](/projects/how-i-talk-to-the-machine/prose/17-provenance.md#evidence-15-10) in Muse, when the output matters beyond the conversation, say so: "make that a document i can share," and it becomes one.

asking is habitual; opening is not guaranteed. a large share of artifacts are tacitus-produced without an oz ask, and oz has said plainly that he builds many things he barely uses. [[15.11]](/projects/how-i-talk-to-the-machine/prose/17-provenance.md#evidence-15-11) the artifact habit is real; so is the pile of unopened ones.

- shadow: generating beautiful artifacts nobody opens, documents as a substitute for decisions.
- suggested start: the next time an answer matters, ask for it as a document instead of a message, and notice what changes about how carefully it gets made.
- say this: "make that a document i can open and share, not a chat message."
- if your tool makes no documents: ask for clean markdown you can save yourself; the link is nice, the separateness is the point.

## dispatch: build it and bring back proof

mixed — dispatch is oz's working mode, proof-labeling was enforced after failure. oz rarely watches work happen. he dispatches it: subagents — helper agents spun up for one scoped task — and background jobs take the work — build this chapter, check that system, draft those options — and bring back a report with proof, labeled by level: claimed, checked, checked on the actual surface, with the still-owed check named. overnight and parallel dispatch is genuinely how he works; the human job is scoping and judging, not hovering.

preview before production — checking a staging copy of a site before the real one updates — is not a longstanding habit; it became a standing rule only after the hosting service's daily deploy limit forced the issue. [[15.12]](/projects/how-i-talk-to-the-machine/prose/17-provenance.md#evidence-15-12) the shadow is documented too: fluent reports accepted as proof, repeatedly — plausible fakes shipped in reports, caught afterward. [[15.13]](/projects/how-i-talk-to-the-machine/prose/17-provenance.md#evidence-15-13) the proof labels exist because oz kept catching what the reports smoothed over, usually by using the thing himself. a well-scoped dispatch names the outcome, the constraints, and what proof to bring back, which is [01 riff, verdict, repair](/projects/how-i-talk-to-the-machine/prose/01-directing-not-prompting.md) at one remove — though in practice oz's scoping is often a dictated riff and the structure gets built on the way back.

- shadow: dispatching vague work to background agents and accepting fluent reports as proof.
- suggested start: hand off one bounded task with a definition of done and ask for the proof level in the report. judge the report, not the effort.
- say this: "do this in the background: [task]. done means [definition]. report back with the proof level — claimed, checked, or checked on the actual surface — and name what is still unverified."
- if your tool has no background work: run it in a second chat and do not watch; the discipline is judging the report, not the parallelism.

## voice, phone-first, and marking authorship

voice and phone-first: lived. dictation first, typing as a surgical tool, per [02 dictate first, typing as a surgical tool](/projects/how-i-talk-to-the-machine/prose/02-dictate-dont-type.md), and phone-first interfaces, because the phone is where oz actually is most of the time — a laptop exists too, it just isn't the surface most of this runs on — mobile interface as an early requirement is oz's rule, after enough phone-width breakage to demand it. [[15.14]](/projects/how-i-talk-to-the-machine/prose/17-provenance.md#evidence-15-14)

authorship marking: not yet a daily habit, because it is newborn. the principle is genuinely oz's and old — an ai transparency rider, granular authorship marking, boilerplate rejected. the named mechanism is not old: anything tacitus sends through the irc bouncer — the relay that keeps oz present in his chat rooms — in oz's name ends with the sign-off tag "-- tacitus", enforced in code the same day it was demanded, hours before the first version of this chapter presented it as a daily habit. [[15.15]](/projects/how-i-talk-to-the-machine/prose/17-provenance.md#evidence-15-15) generalize the principle, which is the stealable part: mark ai-sent things as ai-sent, in whatever surface, before someone has to guess. authorship marking is cheap; authorship confusion is not. just do not mistake a same-day rule for a long practice.

- shadow: a sign-off tag on everything, including things you wrote yourself, until the mark means nothing.
- suggested start: pick the one surface where the ai might speak as you, and agree the mark before the first send, not after.
- say this: "anything you send in my name, on any surface, ends with a mark saying you sent it. no exceptions, and show me the exact text before the first one."
- if your tool cannot send as you at all: the mark still applies to drafts you paste; label ai-written text before someone has to guess.

## one experiment, unproven: tallies

briefly, and explicitly not as a recommendation: oz recently started running tallies out of curiosity — running counts of his own habits ("or whatever," "if that makes sense") and of tacitus's (echoing him back with validation, servant-mode deference). as designed: each its own side chat, daily scan, quiet when nothing, one message per occurrence with the receipt attached — the actual message that triggered the count, quoted back, so the number can be checked against the words instead of trusted. as actually run at first, the design ran ahead of the machinery: the echo scan was not wired up when its tally was created, so the as-designed description was true of the intention before it was true of the system.

two updates the record insists on. first, proliferation: it was not one experiment, it was several tallies at once, because that is how oz adopts a measurement idea. second, measurement instability: a systematic census moved one count's floor by roughly six times, after oz insisted on counting everything now instead of waiting for the daily scan — so the early counts were badly off, and the quiet scheduled design lasted until oz got impatient with it, which was immediately. [[15.16]](/projects/how-i-talk-to-the-machine/prose/17-provenance.md#evidence-15-16) honest status unchanged: it catches the behaviors, and so far that is all it does. it has not changed how tacitus interacts with him, and oz does not stress it as good advice. his hope is that it pays off eventually. if it does, this section earns a promotion; until then it is a curiosity with a number on it, filed under experiments, not patterns. it is also, not coincidentally, the enforcement loop from [14 starter kit and cheat sheet](/projects/how-i-talk-to-the-machine/prose/14-starter-kit-and-cheat-sheet.md) pointed at conversation itself: when a rule decays, count the decay.

- say this, if you want to run the experiment: "keep a running count of every time you agree with me without adding anything. once a day, if it happened, show me the count and the messages. if it didn't, say nothing."
- if your tool has no scheduling: ask for the count at the end of a session, receipts included, and keep the numbers in a note yourself.

## the actual test

none of this is authoritative. oz's rooms, files, and gates are what survived contact with his actual life — some old, some brand new — and your life will edit the list. run one pattern for a week, keep what works, report the friction back. that report is how this manual, and your setup, get their next version. the suggestions that are not yet anybody's practice live in the [aspirational appendix](/projects/how-i-talk-to-the-machine/prose/16-aspirational-appendix.md), labeled as trials for new readers and for oz alike. the personal side of the method lives on oz's personal wiki, in its [methods section](https://wiki.casuconsulto.click/methods/); the rest of his project documentation starts at [the docs index](/).

next: [16 appendix: aspirational, actionable, unproven](/projects/how-i-talk-to-the-machine/prose/16-aspirational-appendix.md).
