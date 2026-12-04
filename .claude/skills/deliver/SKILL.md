---
name: deliver
description: Execute one dossiered BOARD.md line end to end — implement through the implementer agent, land code + docs + line deletion as one change, get the egress-reviewer's verdict, commit and push, hand back once CI and the visual check have landed, stop. Use when asked to deliver, implement, do, or take the next line.
---

# Deliver

One board line per invocation: the top line with a dossier link, unless the user names another. A line without a dossier is not delivered — say so and stop; `/intake` comes first.

## 1. Load the line

Read the line, its dossier, the `docs/` sections the dossier names, and `DOGMAS.md`. If the dossier leaves a design question open, the line contradicts the docs it names, or the dossier's plan contradicts a rule in `DOGMAS.md` — a gameplay test on real content is the one that has happened — stop: it goes back through `/intake`. Nothing is pitched here; the design was settled at intake.

## 2. Implement

Spawn the `implementer` agent with a brief containing:

- the board line and its done-condition, verbatim;
- the dossier's path;
- the `docs/` pages that are the spec for this change, by path and section heading — the implementer reads the sections named, not the whole page;
- the doc-impact list;
- `docs/PHASER.md`, named as the page to read first, when the line touches `src/ui/`, `src/main.ts` or `e2e/`;
- what to run to verify (`npm run fmt`, then typecheck, tests, the dossier's one proof spec or none); any other spec is the implementer's to run for a question it has, named in the report with the question, and nothing counts them;
- the standing instruction: _the design is the spec; a gap is a Deviation in your report, not a change to the design; anything the dossier did not foresee goes in the report_;
- the standing instruction: _after spawning any child or background task, finish finite work and end your turn_.

Then end the turn. The agent's completion resumes you. Never implement the line inline while an agent is running it, and never sleep, poll, or read to wait.

## 3. Land the trinity

On the agent's report, check that the unit of work is whole:

- code changed and verification passed (the report says which commands ran and their result);
- every doc-impact `docs/` page updated, or "none" justified in one line;
- the design pages untouched except where the line's done-condition is a design change;
- the board line deleted and its dossier removed;
- the board is no longer than you found it minus this line — a discovery is in the report, never on the board;
- the report's _Deviations_ section is present, and every item in it is relayed to the user;
- the report's _Authored_ section is present and complete: every entry the diff adds or changes in `src/ui/text.ts` or `src/ui/event-text.ts` and every sentence it adds or changes under `docs/` or in `DOGMAS.md` is either verbatim in the dossier's Spec or listed there; one that is neither is added to the list yourself before the hand-back.

A deviation or a discovery in the report that states a fact about the game is checked against the tree and the `docs/` page that owns it before it is relayed; one that cannot be checked cheaply is relayed as unverified.

Fix omissions yourself if they are mechanical (a missed doc line, a leftover dossier); anything that touches the design goes back to the user.

## 4. Review

Spawn the `egress-reviewer` with: the diff (`git diff` plus the list of untracked files), the `docs/` page paths in the doc-impact, the board line text, the implementer's Verification section as given with the instruction to run no spec and no suite it shows green, its Deviations section as given, and nothing about the implementation conversation. End the turn; its verdict resumes you.

- **Blocking findings** go back to the implementer agent that did the work, continued with SendMessage so it keeps its context, with the finding quoted. A fresh implementer is spawned only when that agent is gone. After two rejection rounds, stop and hand the disagreement to the user compressed to its inflexion point.
- **What could be tidied** — an advisory finding or an implementer's discovery in the code or the tests that asks no design question — goes back to that implementer the same way and is tidied in the line, before the commit, and never offered as a follow-up line or parked; the commit names it, and the hand-back counts it.
- **Any other advisory finding** — one that touches a design page, a sentence the dossier wrote, or a choice the dossier made — is relayed in one line, not acted on unless the user says so.

## 5. Commit

Once the review is LOOKS GOOD (or its blocking findings are fixed): check `CLAUDE.md` and the touched `docs/` pages for staleness, fix in the same commit, run `npm run fmt`, write the message to a scratchpad file, `git commit -F`. One commit per line, its subject `Deliver: <title>`. Then push, which sends every unpushed commit on `main` with it, take the run's id from `gh run list`, and watch it in the background with `gh run watch <id> --exit-status`.

## 6. Hand back

After the push, the visual check the dossier's Verify plans starts unasked, before any file under `src/` is edited, and the turn ends. The hand-back is written once the run's verdict and the visual check's report have both landed, and it holds the picks and the verdicts, nothing else:

- **the picks**, each two options with a recommendation. An authored sentence is a pick, quoted with its key or page and where a player or reader meets it: kept as written or reworded. A detail the design left open that changes what the screen looks like is a pick, with what to see on screen;
- **the verdicts**, one line: the commit, the review's, CI's and the visual check's, one word each, a red spec or a failed check named;
- one line counting the deviations, advisories, discoveries and tidies answered nothing, each by the precedent it follows; they stay in the conversation for the asking.

No summary of the work and no word on the next line. Then stop — the user answers the picks and orders what becomes a fold, a shave or a `/todo`; a red spec becomes a fold or a board line on the user's say; the next line is a new invocation.

What the user leaves unordered — an advisory, a discovery, a question they did not answer — is parked in the project memory's `project-status.md`, one line under its heading, for `/upkeep`'s triage.

The hand-back ends with the upkeep reminder when one is due: count the `Deliver:` commits since the last `Upkeep:` commit, and the days since it. At 20 lines or more, 30 days or more, or parked leftovers past 100 lines, the report's last line says so with the numbers — _"23 lines and 34 days since the last upkeep."_ It is a reminder, never a stop: the hand-back ends as it would, the next `/deliver` runs as it would, and the reminder returns at every hand-back until an upkeep lands.

## Notifications

Send a PushNotification at exactly the turns that block on the user: the hand-back awaiting the feel check, and a mid-run stop that needs their decision. One line naming what is waiting. No other turn notifies.
