# The others' tutorials

**Line:** The others' tutorials — a camp, an enemy, a site, an enemy prepared. Done when the chronicle screen raises the camp's tutorial the first time a camp stands charted, the enemy's the first time an enemy stands in sight, the site's the first time a site stands charted, and the prepare's the first time an enemy in sight stands prepared, each beside its thing on the map, raised in that order where met at one moment; each kept seen in the save; `e2e/tutorial.spec.ts` passes.

**Spec:** [`docs/CHRONICLE-SCREEN.md`](../../docs/CHRONICLE-SCREEN.md), a new section after _The map's tutorials_. [`docs/INTERFACE.md`](../../docs/INTERFACE.md) _The tutorials_ stands as written: the rule that meets, queues and raises is the one every tutorial uses.

In `CHRONICLE-SCREEN.md`, after _The map's tutorials_, a section **The others' tutorials ✅**:

> **The camp's tutorial** is raised the first time a camp stands charted, in sight or remembered in fog, and **the site's** the first time a site does. Each has one paragraph, talking about the camp or the site nearest the player's city among those the screen shows; the camp's sign is the enemy's, the site's is the site's.
>
> **The enemy's tutorial** is raised the first time an enemy stands in sight. Its one paragraph talks about the enemy in sight nearest the player's city among those the screen shows, and its sign is the enemy's.
>
> **The prepare's tutorial** is raised the first time an enemy in sight stands prepared, whatever it prepared. Its one paragraph talks about the prepared enemy in sight nearest the player's city, and its sign is the mark that enemy wears.
>
> Where the screen shows no such thing, the paragraph's panel stands on the screen's middle with no arrow. Before the player's city stands, nearest the player's city is nearest the disc's centre. Met at one moment, the camp's is raised first, then the enemy's, the site's and the prepare's.

The player-facing sentences, each its own entry (a tutorial's sentences end in a period, `DOGMAS.md` _Writing rules_); the paragraphs are the user's, corrected to the glossary and the rules at the intake, the prepare's drafted at the intake and reworded by the user:

| Tutorial | Name | Paragraph | Talks about |
| --- | --- | --- | --- |
| Camp | `Camp` | `Enemies enter the map from camps. If your units kill them and capture the camp, it leaves the map and you choose one reward.` | the camp charted nearest the player's city that the screen shows |
| Enemy | `Enemy` | `Enemies attack your units, and may pillage your buildings or even capture your city.` | the enemy in sight nearest the player's city that the screen shows |
| Site | `Site` | `A site pays once. A unit of yours standing on it through the end of turn captures it, and the site leaves the map.` | the site charted nearest the player's city that the screen shows |
| Prepare | `Prepare` | `This enemy prepares on its tile. Unless it is killed before the next end of turn, it pillages everything built there, or, on your city's tile, captures your city and the chronicle ends in defeat.` | the prepared enemy in sight nearest the player's city |

**Doc-impact:** `docs/CHRONICLE-SCREEN.md`.

**Scope:**

- In: the four tutorials, their names, sentences, signs and things; the save's list of tutorials grown by four.
- Out: the general raise, the panel, the scrim, Skip tutorials and Reset tutorials stand as they are; no pan of the map to bring a thing into view; the trophy's tutorial, which stands over the capture's window, is the next line; the neutral, the Stone Age's, has no tutorial in this rung.
- Corner cases decided:
  - A camp or a site stands charted where the map draws it: on a tile in sight, or remembered in fog as it was last seen. One captured or placed while its tile stood in fog is met as the map shows it, not as the rules hold it.
  - An enemy is a unit of the enemy faction; a unit of the neutral's, hostile or not, meets neither the enemy's tutorial nor the prepare's.
  - The prepare's thing is any prepare, a capture's or a pillage's, on any tile; its sign is the prepare mark of the enemy its paragraph talks about, the capture's flag or the pillage's fire. That enemy is the one nearest the player's city among the prepared enemies in sight; where the screen does not show it, the panel stands on the middle with no arrow and the sign is still its mark.
  - The camps keep further from the centre than the opening sees (`docs/MAP.md`), so none of the four is met as turn 1 opens on a dealt map; a site charted on the settle phase is met there and waits behind the settle phase's tutorial as the general rule queues it.
  - Met during the end of turn's play-out (an enemy walking into sight, a prepare), a tutorial waits for nothing to play out, and behind a capture's or an event's window, as the general rule says.
  - A campaign that pressed Skip tutorials before this line meets the four new ones, and Skip tutorials stands live again until they are seen: the save needs no care before the Bronze Age.
- Reconcile, all taken:
  1. A camp and a site charted are read off the rules' snapshots, the fog tutorial's reading: nothing new in the rules.
  2. An enemy prepared is read off the rules' unit state, never off the mark the map draws.
  3. Each thing's tile is carried onto the UI through the one path the city's, the unit's and the tile in fog's take, nearest the player's city as the tile in fog is.
  4. The log's lines for a prepare and a capture stay as they are beside the tutorials.

**Traps:**

- What a tile in fog shows is its snapshot (`snapshots` in `src/rules/state.ts`, "as it was last seen"); what stands in sight is `inSight` (`src/rules/sight.ts`). Both are the rules', never the map's drawing: the fog veil switched off by the debug console changes what is drawn, not what is charted or in sight.
- `TUTORIALS`' order (`src/rules/campaign.ts`) is the order of a simultaneous raise: the four join after `worker-action`, camp, enemy, site, prepare.
- The things on the map are boxed by `tileShown` and the nearest-to-the-city walk beside `nearestInFog` in `src/ui/chronicle-scene.ts`; the prepare marks are `PreparedAs` (`src/rules/enemies.ts`) and `CastSymbol`s already (`capture`, `pillage` in `src/ui/cast.ts`), as are `enemy` and `site`.
- The meets are read on every leaf of a play-out (`tutorialsMet.read`); an enemy in sight is a set over the whole chronicle, so read it once per reading, not once per tutorial.
- `tutoredCampaign()` (`e2e/chronicle-screen.ts`) has seen every id of `TUTORIALS`, so the specs opening chronicles with camps, sites or enemies in sight raise none of the new ones; a spec planting its own campaign is checked for a tutorial standing on its scrim, every spec that walks into sight of a camp or enters an enemy through the debug console among them.
- The glossary lint reads every new entry; the sentences above pass as written.

**Plan:**

1. `src/rules/campaign.ts`: the four tutorials join `TUTORIALS` after the worker action's; the campaign's and the save's tests read them. Leaves the save carrying them and Skip tutorials marking them.
2. `src/ui/tutorials-met.ts` and its test: each tutorial's thing read off the chronicle — a camp and a site charted, an enemy in sight, an enemy in sight prepared. Leaves the meets answerable.
3. `src/ui/text.ts`, `src/ui/tutorial.ts`, `src/ui/chronicle-scene.ts`: the four tutorials as the screen shows them, each paragraph's thing read off the screen as it stands, the prepare's sign read off the enemy it talks about. Leaves them raised by the rule.
4. `e2e/tutorial.spec.ts` (and `e2e/chronicle-screen.ts` for any helper): a chronicle planted with a camp holding its guard in sight, a site charted and an enemy prepared on the city's tile raises the camp's, the enemy's, the site's and the prepare's in turn, each beside its tile, the prepare's wearing the capture's flag, each kept seen in the save.
5. `docs/CHRONICLE-SCREEN.md`: the section above.

**Verify:** `npm run check`, `npm test`, `npm run lint`; the proof spec `npx playwright test e2e/tutorial.spec.ts -x`. CI proves the whole suite on the push, the specs that open on enemies, camps or sites in sight among it, on `tutoredCampaign()`.
