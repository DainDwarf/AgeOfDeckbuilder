---
name: visual-check
description: Verify a UI change after making it — layout, overlap, clipping, contrast, console errors, interaction states — through the ui-check agent, then hand the app to the user for the feel check. Use after any change to a scene, a widget, a colour, or the theme.
---

# Visual check

Two passes, never interchangeable:

- The **mechanical** pass — does it render, does anything overlap or clip, does the console throw — runs in the `ui-check` agent.
- The **judgment** pass — does it feel right to play — is the user's, always. A PASS from the agent means "nothing is broken", never "done". Hand the app over and let the user look.

## Never drive the browser from this session

Every browser call belongs to the `ui-check` agent: the Playwright driver script, the screenshots, the pixel reads. Screenshots are bulky and this context is the one that has to stay readable. No hook enforces it — Playwright arrives through an ordinary `node` command, which nothing can match on — so it is on the session to keep the line.

## Steps

1. **Get the app up** — the `run` skill.
2. **Forge the save the check opens on** (`npm run forge`), unless the check stands on a new campaign's first screens.
3. **Spawn `ui-check`** with the URL, the forged file's path and a concrete checklist: what changed, what "correct" looks like, the exact path to reach it from that save, what to capture. Brief the check, not the implementation.
4. **End the turn.** The agent's report resumes you.
5. **Relay its report** — per-step PASS/FAIL/CONCERN and anything flagged. A finding is relayed as what the agent saw; a cause — an order, a layer, a missing state — is named only once read in the code and the `docs/` page that owns it. Strip any caveat about the user's save; the agent drives its own empty profile and cannot reach it.
6. **Hand the app to the user** for the feel check, with what to look at.

## A rendering defect the agent saw

The agent renders on SwiftShader, software WebGL; the user renders on a GPU, and the two can disagree at the pixel level (a rotated card's text tearing on one and not the other, phaserjs/phaser#7372). When the report holds a **rendering** defect — a torn quad, a wedge cut out of text, a letter from another object, a missing triangle, as opposed to a layout, overlap or logic finding — relay it as the agent labelled it, _seen on <renderer>; hardware unverified_, and **ask the user whether their display shows the same** at the place named. Their answer decides what it is:

- They see it: a bug, a `/todo` line on their word.
- They do not: a rasteriser-dependent defect, still a line on their word — it will break on some other GPU, OS or configuration, and it blinds every screenshot the agent takes of that place — but as its own line with its own workaround, the way the tearing became _Rotated Texts stop tearing_.

Never code around it inside the line being delivered, and never let it change what the line was meant to build.

## Scope

A check opens on a forged save and is reached from it in a few presses. The agent never plays its way to a state: it plays no card and ends no turn to get somewhere, and the brief never asks it to. A state no forged save reaches in a few presses is not automated: it is left to its spec, or the user gets precise manual instructions instead.

## Colour work

When the change touches colour, ask for the colour-vision-deficiency pass as well. Colour-only signals — nothing but hue distinguishing two states — are what must survive; a labelled signal just shouldn't look broken. A CONCERN from a simulation matrix is a reason to measure, not a bug.
