import { expect, type Page, test } from '@playwright/test';
import type Phaser from 'phaser';
import { CATALOGUE } from '../src/content/catalogue';
import { achievementOf } from '../src/rules/catalogue';
import { apply, outcome } from '../src/rules/chronicle';
import { claimable } from '../src/rules/city';
import { type TileCoords, tileKey } from '../src/rules/map';
import { charted } from '../src/rules/sight';
import type { Chronicle } from '../src/rules/state';
import { ANIMATION_SPEEDS, INTO_NOTHING, OUT_OF_NOTHING } from '../src/ui/animation-speed';
import { FLOURISH } from '../src/ui/flourish';
import { css, LOOK } from '../src/ui/look';
import { latticeAt } from '../src/ui/marks';
import { OUT_STAY, ROW_AT_REST } from '../src/ui/row-flourish';
import { technologyName, text } from '../src/ui/text';
import {
  carriedUnder,
  chronicleOf,
  claimedOnScreen,
  click,
  clockAhead,
  cultureGained,
  FRAME,
  framesUntil,
  HOLDING,
  heldClock,
  lastClaimToHolding,
  latticeOnScreen,
  onDesignedSpeed,
  onLattice,
  openSaved,
  pinnedAchievement,
  playerCityTile,
  playing,
  readings,
  rested,
  ringedTile,
  rowOf,
  tileOnScreen,
  watch,
  wonCampaign,
} from './chronicle-screen';

/** The ledger's panel, the folded tab, the tally it reads, and the row a folded ledger brings out. */
const PANEL = 'pinned-achievements';
const TAB = 'pinned-achievements-tab';
const TALLY = 'pinned-achievements-tally';
const OUT = 'pinned-achievements-out';

const CAMPAIGN = wonCampaign();

/** The row of the achievement the claim reaches. */
const ROW = pinnedAchievement(HOLDING);

/** The technologies the campaign pins whose achievements the chronicle reads, in its order. */
function stackedIn(chronicle: Chronicle): string[] {
  return chronicle.achievements
    .map(({ id }) => achievementOf(CATALOGUE, chronicle.age, id).technology)
    .filter((technology) => CAMPAIGN.pins.includes(technology));
}

/**
 * The chronicle one claim short of the achievement earning `HOLDING`, its claim's culture gained and
 * charted as a command is; the tiles whose claim reaches it, in the order the rules list them.
 */
function oneClaimShort(): { paid: Chronicle; reaching: TileCoords[] } {
  const paid = charted(CATALOGUE, cultureGained(lastClaimToHolding(CAMPAIGN).before));
  const reaching = claimable(CATALOGUE, paid, 'player').filter(
    (tile) => rowOf(claimedOn(paid, tile), HOLDING).reached,
  );
  expect(rowOf(paid, HOLDING).reached).toBe(false);
  expect(reaching.length).toBeGreaterThan(0);
  return { paid, reaching };
}

/** The chronicle a claim of the tile leaves. */
function claimedOn(chronicle: Chronicle, tile: TileCoords): Chronicle {
  return outcome(apply(CATALOGUE, chronicle, { type: 'claim', tile }));
}

/** The tally the folded tab reads on the chronicle. */
function tallyOn(chronicle: Chronicle): string {
  const stack = stackedIn(chronicle);
  return text('achievement.tally', {
    reached: stack.filter((technology) => rowOf(chronicle, technology).reached).length,
    pinned: stack.length,
  });
}

/** In the page: each flourish over a row of the ledger that shows, and the colours its marks wear. */
function rowFlourishes(): { row: string; colours: number[] }[] {
  const marks = (window.shownIn?.('pinned-flourishes') ?? []) as Phaser.GameObjects.Layer[];
  // A mark is `rowFlourishMark`'s in `src/ui/ledger-flourish.ts`: the line, the glints, the flare, the ring.
  return marks.map((mark) => {
    const ring = mark.list.at(-1) as Phaser.GameObjects.Arc;
    const images = mark.list.slice(1, -1) as Phaser.GameObjects.Image[];
    return {
      row: mark.name.replace(/^flourish-/, ''),
      colours: [...new Set([...images.map(({ tint }) => tint), ring.strokeColor])],
    };
  });
}

/** In the page: whether a flourish shows over a row of the ledger. */
function rowFlourishing(): boolean {
  return (window.shownIn?.('pinned-flourishes') ?? []).length > 0;
}

/** In the page: whether no flourish shows over a row of the ledger. */
function noRowFlourish(): boolean {
  return (window.shownIn?.('pinned-flourishes') ?? []).length === 0;
}

/** In the page: whether the goal of the row of that name stands partly faded, neither whole nor gone. */
function goalFading(row: string): boolean {
  const goal = window.named?.(`${row}-goal-run`)?.object as
    | Phaser.GameObjects.Container
    | undefined;
  return goal?.visible === true && goal.alpha > 0 && goal.alpha < 1;
}

/** In the page: whether the row of that name reads its name in that ink. */
function nameInk({ row, ink }: { row: string; ink: string }): boolean {
  const name = window.named?.(`${row}-name`)?.object as Phaser.GameObjects.Text | undefined;
  return name?.style.color === ink;
}

/** In the page: whether the folded tab has given way whole to the row a folded ledger brings out. */
function outWhole(): boolean {
  const tab = window.named?.('pinned-achievements-tab')?.object as Phaser.GameObjects.NineSlice;
  return tab.alpha === 0;
}

/** In the page: whether the folded tab is coming back, the row brought out going. */
function outGoing(): boolean {
  const tab = window.named?.('pinned-achievements-tab')?.object as Phaser.GameObjects.NineSlice;
  return tab.alpha > 0;
}

/** In the page: whether the row a folded ledger brought out has gone back into the edge. */
function outGone(): boolean {
  const back = window.named?.('pinned-achievements-out')?.object as Phaser.GameObjects.NineSlice;
  return !back.visible;
}

/** The parts of the ledger read in one question: what each reads, its ink, its strength and where it stands. */
async function ledgerAsShown(page: Page, chronicle: Chronicle): Promise<unknown[]> {
  const parts = [
    PANEL,
    'pinned-achievements-rows-frame',
    'pinned-capstone',
    ...stackedIn(chronicle).flatMap((technology) =>
      ['', '-rule', '-name', '-count', '-goal-run', '-check'].map(
        (part) => `${pinnedAchievement(technology)}${part}`,
      ),
    ),
  ];
  const seen = await readings(page, parts);
  return parts.map((part) => {
    const read = seen(part);
    return {
      part,
      standing: read.standing,
      text: read.text,
      ink: read.ink,
      strengths: read.strengths,
      bounds: read.boundsOnScreen,
    };
  });
}

/** The chronicle opened on the page's clock, the clock held there. */
async function openedOnHeldClock(page: Page, chronicle: Chronicle): Promise<void> {
  await page.clock.install();
  await openSaved(page, chronicle, CAMPAIGN);
  await heldClock(page);
}

test('a claim reaching a pinned achievement plays the row’s flourish in influence’s gold while the row closes, a press meanwhile acting at once, and the row comes to rest as the ledger stands opened on that chronicle', async ({
  page,
}) => {
  const problems = watch(page);
  const { paid, reaching } = oneClaimShort();
  const tile = rightmost(reaching);
  const claimed = claimedOn(paid, tile);
  const city = playerCityTile(paid);
  onDesignedSpeed(page);

  await openedOnHeldClock(page, paid);
  await claimedOnScreen(page, tile);
  await framesUntil(page, goalFading, 'the row closing', ROW);

  expect(await playing(page)).toBe(false);
  expect(await chronicleOf(page)).toEqual(claimed);
  expect(await page.evaluate(rowFlourishes)).toEqual([{ row: ROW, colours: [LOOK.influence] }]);
  const closing = await readings(page, [`${ROW}-check`, `${ROW}-name`]);
  expect(closing(`${ROW}-check`).standing).toBe(true);
  expect(closing(`${ROW}-name`).text).toBe(technologyName(HOLDING));

  const at = await tileOnScreen(page, city);
  await page.mouse.click(at.x, at.y);
  await clockAhead(page, FRAME);
  expect(await ringedTile(page)).toBe(tileKey(city));
  expect(await page.evaluate(rowFlourishing)).toBe(true);

  await framesUntil(page, noRowFlourish, 'the flourish ending');
  await framesUntil(page, nameInk, 'the name in the reached ink', {
    row: ROW,
    ink: css(LOOK.reachedAchievementInk),
  });
  await clockAhead(page, FRAME);
  const played = await ledgerAsShown(page, claimed);
  await page.clock.resume();

  await openSaved(page, claimed, CAMPAIGN);
  expect(played).toEqual(await ledgerAsShown(page, claimed));

  expect(problems).toEqual([]);
});

/**
 * Of the tiles whose claim reaches the achievement, the one standing farthest right on the map, so it
 * stays on the screen with the city carried to its left edge.
 */
function rightmost(tiles: readonly TileCoords[]): TileCoords {
  return tiles.reduce((right, tile) => (latticeAt(tile).x > latticeAt(right).x ? tile : right));
}

/**
 * The ledger folded on the chronicle one claim short, the city carried under the folded tab so that
 * city mode comes in with the city's charted tiles under where the row comes out, and the tile
 * claimed on the page's held clock.
 */
async function claimedFolded(page: Page, paid: Chronicle, tile: TileCoords): Promise<void> {
  await page.clock.install();
  await openSaved(page, paid, CAMPAIGN);
  await click(page, TAB);
  await rested(page);
  await carriedUnder(page, playerCityTile(paid), TAB);
  await heldClock(page);
  await claimedOnScreen(page, tile);
}

/**
 * A tile the chronicle has charted, other than the one handed, whose middle stands on the page inside
 * that box, a tile's quarter clear of its edges.
 */
async function chartedTileWithin(
  page: Page,
  chronicle: Chronicle,
  box: { x: number; y: number; width: number; height: number },
  but: TileCoords,
): Promise<TileCoords> {
  const lattice = await latticeOnScreen(page);
  const { middle, alongQ } = lattice;
  const clear = Math.hypot(alongQ.x - middle.x, alongQ.y - middle.y) / 4;
  const within = chronicle.snapshots.find((tile) => {
    if (tileKey(tile) === tileKey(but)) return false;
    const { x, y } = onLattice(lattice, tile);
    return (
      x > box.x + clear &&
      x < box.x + box.width - clear &&
      y > box.y + clear &&
      y < box.y + box.height - clear
    );
  });
  if (within === undefined) throw new Error('no charted tile stands under the box');
  return { q: within.q, r: within.r };
}

test('with the ledger folded, a claim reaching a pinned achievement brings its row out of the edge, a press over it landing on the map under it, and it goes back with the folded tab reading the tally the rules give', async ({
  page,
}) => {
  const problems = watch(page);
  const { paid, reaching } = oneClaimShort();
  const tile = rightmost(reaching);
  const claimed = claimedOn(paid, tile);
  expect(tallyOn(claimed)).not.toBe(tallyOn(paid));
  onDesignedSpeed(page);

  await claimedFolded(page, paid, tile);
  await framesUntil(page, outWhole, 'the row out whole');

  const out = await readings(page, [OUT, PANEL, `${ROW}-name`, `${ROW}-rule`]);
  expect(out(OUT).standing).toBe(true);
  expect(out(PANEL).standing).toBe(false);
  expect(out(`${ROW}-name`).standing).toBe(true);
  expect(out(`${ROW}-rule`).standing).toBe(false);

  const under = await chartedTileWithin(page, claimed, out(OUT).boundsOnScreen, tile);
  const at = await tileOnScreen(page, under);
  await page.mouse.click(at.x, at.y);
  await clockAhead(page, FRAME);
  expect(await ringedTile(page)).toBe(tileKey(under));
  expect((await readings(page, [PANEL]))(PANEL).standing).toBe(false);

  await framesUntil(page, outGone, 'the row gone back');
  const back = await readings(page, [OUT, PANEL, TAB, TALLY]);
  expect(back(OUT).standing).toBe(false);
  expect(back(PANEL).standing).toBe(false);
  expect(back(TAB).strengths).toEqual([1]);
  expect(back(TALLY).text).toBe(tallyOn(claimed));
  expect(await chronicleOf(page)).toEqual(claimed);

  expect(problems).toEqual([]);
});

for (const speed of [ANIMATION_SPEEDS[0], ANIMATION_SPEEDS[ANIMATION_SPEEDS.length - 1]]) {
  test(`at ×${speed}, a folded ledger’s row comes out and goes back at the wall clock’s pace and stays its moment after the row comes to rest, while the row’s flourish plays over its own length at that speed`, async ({
    page,
  }) => {
    const problems = watch(page);
    const { paid, reaching } = oneClaimShort();
    if (speed === ANIMATION_SPEEDS[0]) onDesignedSpeed(page);

    await claimedFolded(page, paid, rightmost(reaching));
    const within = (took: number, span: number, late = 2 * FRAME): void => {
      expect(took).toBeGreaterThanOrEqual(span - 2 * FRAME);
      expect(took).toBeLessThanOrEqual(span + late);
    };

    within(await framesUntil(page, outWhole, 'the row out whole'), OUT_OF_NOTHING);
    expect(await page.evaluate(rowFlourishing)).toBe(true);
    const flourished = await framesUntil(page, noRowFlourish, 'the flourish ending');
    within(flourished, FLOURISH.length / speed);
    const stayed = flourished + (await framesUntil(page, outGoing, 'the row going back'));
    // The stay is 50 of the held clock's frames exactly, and Phaser sums a tween's frames in floats
    // (`time - this.time * 1000`, TweenManager.js:662) that fall short of it on about one start in
    // fifty, the stay then ending a frame later.
    within(stayed, ROW_AT_REST / speed + OUT_STAY, 3 * FRAME);
    within(await framesUntil(page, outGone, 'the row gone back'), INTO_NOTHING);

    expect(problems).toEqual([]);
  });
}
