import { expect, type Page } from '@playwright/test';
import type Phaser from 'phaser';
import { CATALOGUE } from '../src/content/catalogue';
import { achievementOf } from '../src/rules/catalogue';
import { apply, outcome } from '../src/rules/chronicle';
import { claimable } from '../src/rules/city';
import { type TileCoords, tileKey } from '../src/rules/map';
import { charted } from '../src/rules/sight';
import type { Chronicle } from '../src/rules/state';
import { OUT_OF_NOTHING } from '../src/ui/animation-speed';
import { FLOURISH } from '../src/ui/flourish';
import { latticeAt } from '../src/ui/marks';
import { text } from '../src/ui/text';
import {
  begun,
  carriedUnder,
  chronicleOf,
  claimedOnScreen,
  click,
  clockAhead,
  clockInstalled,
  cultureGained,
  FRAME,
  framesUntil,
  HOLDING,
  heldClock,
  LEDGER_PANEL,
  LEDGER_TAB,
  lastClaimToHolding,
  latticeOnScreen,
  namedStanding,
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
import { ownBoot } from './shared-page';

/** The tally the folded ledger's tab reads, and the row a folded ledger brings out. */
const TALLY = `${LEDGER_PANEL}-tally`;
const OUT = `${LEDGER_PANEL}-out`;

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

/** In the page: whether a flourish shows over a row of the ledger. */
function rowFlourishing(): boolean {
  return (window.shownIn?.('pinned-flourishes') ?? []).length > 0;
}

/** In the page: whether the row a folded ledger brought out has gone back into the edge. */
function outGone(): boolean {
  const back = window.named?.('pinned-achievements-out')?.object as Phaser.GameObjects.NineSlice;
  return !back.visible;
}

/** The parts of the ledger read in one question: what each reads, its ink, its strength and where it stands. */
async function ledgerAsShown(page: Page, chronicle: Chronicle): Promise<unknown[]> {
  const parts = [
    LEDGER_PANEL,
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

ownBoot(
  'a press on a tile while the row of a pinned achievement a claim reaches plays its flourish acts at once, the flourish going on, and once it has ended the ledger reads as it reads on that chronicle opened again',
  async ({ page }) => {
    const problems = watch(page);
    const { paid, reaching } = oneClaimShort();
    const tile = rightmost(reaching);
    const claimed = claimedOn(paid, tile);
    const city = playerCityTile(paid);
    onDesignedSpeed(page);

    await clockInstalled(page);
    await openSaved(page, claimed, CAMPAIGN);
    const opened = await ledgerAsShown(page, claimed);

    await openSaved(page, paid, CAMPAIGN);
    await heldClock(page);
    await claimedOnScreen(page, tile);
    await framesUntil(page, rowFlourishing, 'the row’s flourish');
    await clockAhead(page, FLOURISH.length / 2);
    expect(await playing(page)).toBe(false);
    expect(await chronicleOf(page)).toEqual(claimed);

    const at = await tileOnScreen(page, city);
    await page.mouse.click(at.x, at.y);
    await clockAhead(page, FRAME);
    expect(await ringedTile(page)).toBe(tileKey(city));
    expect(await page.evaluate(rowFlourishing)).toBe(true);

    await page.clock.resume();
    await expect.poll(() => ledgerAsShown(page, claimed)).toEqual(opened);

    expect(problems).toEqual([]);
  },
);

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
  await clockInstalled(page);
  await openSaved(page, paid, CAMPAIGN);
  await click(page, LEDGER_TAB);
  await rested(page);
  await carriedUnder(page, playerCityTile(paid), LEDGER_TAB);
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

ownBoot(
  'with the ledger folded, a claim reaching a pinned achievement brings its row out of the edge, a press over it landing on the map under it and opening no panel, and once it has gone back the folded tab reads the tally the rules give on the chronicle the claim leaves',
  async ({ page }) => {
    const problems = watch(page);
    const { paid, reaching } = oneClaimShort();
    const tile = rightmost(reaching);
    const claimed = claimedOn(paid, tile);
    expect(tallyOn(claimed)).not.toBe(tallyOn(paid));
    onDesignedSpeed(page);

    await claimedFolded(page, paid, tile);
    await framesUntil(page, namedStanding, 'the row out of the edge', OUT);
    await begun(page);
    await clockAhead(page, OUT_OF_NOTHING);

    const out = await readings(page, [OUT, LEDGER_PANEL, `${ROW}-name`, `${ROW}-rule`]);
    expect(out(OUT).standing).toBe(true);
    expect(out(LEDGER_PANEL).standing).toBe(false);
    expect(out(`${ROW}-name`).standing).toBe(true);
    expect(out(`${ROW}-rule`).standing).toBe(false);

    const under = await chartedTileWithin(page, claimed, out(OUT).boundsOnScreen, tile);
    const at = await tileOnScreen(page, under);
    await page.mouse.click(at.x, at.y);
    await clockAhead(page, FRAME);
    expect(await ringedTile(page)).toBe(tileKey(under));
    expect((await readings(page, [LEDGER_PANEL]))(LEDGER_PANEL).standing).toBe(false);

    await page.clock.resume();
    await page.waitForFunction(outGone);
    const back = await readings(page, [OUT, LEDGER_PANEL, LEDGER_TAB, TALLY]);
    expect(back(OUT).standing).toBe(false);
    expect(back(LEDGER_PANEL).standing).toBe(false);
    expect(back(LEDGER_TAB).strengths).toEqual([1]);
    expect(back(TALLY).text).toBe(tallyOn(claimed));
    expect(await chronicleOf(page)).toEqual(claimed);

    expect(problems).toEqual([]);
  },
);
