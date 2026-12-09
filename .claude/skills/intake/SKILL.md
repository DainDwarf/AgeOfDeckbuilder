---
name: intake
description: Take one BOARD.md line — the first without a dossier unless the user names one — and settle its design with the user: the forks, the contradictions with the docs, the scope. Ends with a task dossier a later delivery session executes with no design question left. Or cut one rung into lines when the user asks, or when no line waits. Use when asked to intake, design, prepare or cut a line or a rung.
---

# Intake

One board line per invocation: the first line with no dossier link, unless the user names another. The output is a dossier specific enough that the delivery session — another model, no memory of this conversation — opens no design question.

**Or one rung**, when the user names one or the Lines section holds no line waiting for intake: the first rung, unless the user names another. A rung is read and challenged as a line is, and the discussion settles what its lines are — the shared mechanism that links them, the order they land in, what each leaves standing — and no more: a line's own forks wait for its intake. A content rung is cut one piece of content per line, every line put down at once, the mechanism a piece needs riding inside its line as an inert commit. The output is the rung's lines on the Lines section, in order, each a title and one sentence, the rung deleted; the shared design that the lines rest on goes to the `docs/` pages in the same commit, since nothing durable cites a line. The first line's dossier is the next invocation.

## 1. Read

The line; the design pages, `docs/GLOSSARY.md` and `DOGMAS.md` where they touch it; the code it lands in, enough to know what it changes; for a line landing in `src/ui/`, `src/main.ts` or `e2e/`, `docs/PHASER.md`, which the dossier's Traps cite rather than restate. Time and measure what a number would settle. A balance line is measured before it is restated, by the instrument its number asks for: a map's number off maps dealt by a throwaway Vitest file under `tools/`, a play's number off its cell through the sim skill. The number served is the one the line turns on, as one table and three readings at most, then the line's question with its mechanical cause and the levers, no design and no analysis; the measurements after it are the user's to name.

## 2. Challenge

Seven checks, in order; stop at the first that decides the line's fate:

1. **Conflict.** Does it contradict a decision in a design page or a rule in `DOGMAS.md`? Surface it. Changing a decision is valid work — the done-condition is then the docs edit — but silently violating one is not. The dossier is held to the same check as the line: its Plan and its Verify are read against `DOGMAS.md` before it is written.
2. **Order.** Does a later line or rung rework the surface this line lays out or the content it fits? Ask in one sentence whether the line waits for it, before any mockup.
3. **Wheel.** For a line that builds a tool, a script, an analysis or a format: name the tool on the machine or in the ecosystem that does the job, and say why it does not serve, before any design. A job such a tool does becomes a skill recipe, not code. A line that names the thing to build — "a verb", "a tool" — is the shape this check catches: the name is the todo's, not a decision.
4. **Completability.** Can a done-condition be written — a state of the repo someone can check? If not, the line is docs content (a standing fact, a domain claim) or an idea: route it there and delete the line. A content line's checkable state is the content standing in its catalogue, the catalogue's coherence test passing and its age page saying so — never a test on the content: its numbers are tuning and change. A mechanism the content needs is held by one test on a fixture, and is its own line where it is a real boundary.
5. **Scope.** Can one delivery session hold the whole thing? Split only on a real abstraction boundary, never to defer the hard part; each part becomes its own line, and this pass dossiers the first. Estimate the delivery's size from the plan and the traps, in lines of code changed: 200–400 is ~20 min of implementer time, 700+ is 45 min or more. A line estimated past 700 is said so to the user, with a cut proposed on a real boundary, before the dossier is written.
6. **Novelty.** For a content line — an answer, a card, anything the rules resolve — does this content do something no content of its kind has done before? Then the mechanism is named in the dossier and gets its one test on the fixture: in this line where it is the one small helper the content needs, in a line ahead of it where it is a real boundary. A content line that reads as content alone and carries a mechanism unnamed is the shape this check catches.
7. **Doc-impact.** Name the `docs/` pages the work will change, or "none".

## 3. Discuss

Open with the restatement, in plain words and three sentences at most: what the line is for, what changes for the player, and what it takes away. Every clause of the line that removes or changes something the player sees is put to the user as a question, and so is every lean a memory holds; nothing is filed as following without a decision. Where the line, a rung still on the board and a design page disagree, say which and ask.

Then present what you found and the forks: one or two options each, with trade-offs and a recommendation, in prose. Before a fork is served, the board is read for a line or a rung that reworks the thing: where one does, today's is kept and the fork goes to that line. A pick-one prompt is for a scoping fact only. A UI change is pitched as a live mockup built from real values, the variables that change the answer as controls, one option marked recommended; a generator change is pitched running, and its dossier says whether the process is fixed or rolled and how wide it may vary. A mark that echoes a shipped one is ported from the game's own code, and a number the page states is computed by the page. Whether a painting, a frame or a glyph exists is searched for on the web and in the artist's own catalogue before it is said; the store alone never answers it. End the turn and wait; one fork may take several turns. The design pages first — much is pre-decided. A fork that is the implementer's — where a function lives, how a module is cut — is named as such and left out, and so is any choice the user could not tell apart in the game. A sentence about what the code does is checked against the code before it is said.

## 4. Reconcile

Once every fork is settled, and not before, search the tree for what already does each job the settled design names. Each likeness is put to the user in the player's terms, the standing one beside the projected one, with what differs between them, measured. For each, one of three is chosen, with a recommendation: the projected goes through the standing one as it is; the two become one, in the projected form or one between them, the standing one reshaped in this line or in a line ahead of it; or they stay apart, for a difference that is meant. A difference that is meant is what the shared door takes as a parameter; the rest goes. Nothing found is said in one line.

## 5. Write the dossier

A line whose work is `docs/` pages alone, or a measurement alone, with its context in this intake, gets no dossier: once its forks are settled the intake makes the edit, deletes the line, commits as `Deliver: <title>` and pushes; no implementer, no reviewer.

Otherwise, once every fork is settled and every likeness chosen, and not before, write `workflow/board/<slug>.md`:

```
# <Title>

**Line:** the board line, verbatim, with its done-condition.
**Spec:** the `docs/` pages and section headings that are the spec, the sentences to add or change in them, written out at a page's altitude (`DOGMAS.md` _Docs_: no number of the content or the look, no list of cases, no example naming content, no door), and every player-facing sentence the line foresees — a text-table entry, a card's text — written out.
**Doc-impact:** the pages, or "none — <why>".
**Scope:** what is in, what is out, the corner cases decided here and how, and what the reconcile chose for each likeness.
**Traps:** the non-local facts the implementer cannot see from the files it edits.
**Plan:** the files the change touches and the order the work lands in, each step by what it leaves standing. Never a function, a signature, or which function owns what: the implementer reads the code once, at the delivery, and decides that.
**Verify:** the commands to run; the one spec that proves the line, by name, or none; and the specs CI proves on the push.
```

Then rewrite the board line in its full form and link the dossier, the link relative to the board:

```
- **Title** — done-condition. Doc-impact: <pages | none>. [board/<slug>.md](board/<slug>.md)
```

Where a check ended the line instead — a docs edit made now, an idea, nothing — delete the line and say why in one sentence.

## Report

Commit the dossier and `workflow/BOARD.md` — and whatever a check moved, a docs edit or an idea — as `Intake: <title>`, staging those files alone; a dossier left uncommitted lands in the delivery's commit and the history loses the intake. Then one line: the dossier's path and what the delivery session will not have to decide, or the line's fate. Then hand the turn back; the delivery is a new invocation. A rung's cut commits the board and the docs pages as `Intake: Cut <title>`, and reports the lines as written, in order.
