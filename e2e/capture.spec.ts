import { expect, type Page, test } from '@playwright/test';
import type Phaser from 'phaser';
import { CATALOGUE } from '../src/content/catalogue';
import { apply, outcome } from '../src/rules/chronicle';
import { tileKey } from '../src/rules/map';
import type { ChronicleScene } from '../src/ui/chronicle-scene';
import { LOOK } from '../src/ui/look';
import {
  borderStrokesShown,
  campBeside,
  chronicleOf,
  click,
  clockAhead,
  FRAME,
  framesUntil,
  heldClock,
  noFlourish,
  onDesignedSpeed,
  openSaved,
  WARRIOR,
  watch,
} from './chronicle-screen';

/**
 * What the map shows of a capture on a tile: the size its building's pieces stand at, nothing where
 * they are not shown; whether the capture's flourish and its flag stand; whether the deal's window
 * stands; and whether the hand is dead.
 */
type CaptureShown = {
  building: number | undefined;
  flourish: boolean;
  flag: boolean;
  deal: boolean;
  dead: boolean;
};

/** In the page: what the map shows of a capture on the tile of that key. */
function captureIn(key: string): CaptureShown {
  const pieces = (window.shownIn?.('buildings') ?? []).find(
    ({ name }) => name === `building-pieces-${key}`,
  ) as Phaser.GameObjects.Container | undefined;
  const flourish = (window.shownIn?.('flourishes') ?? []).find(
    ({ name }) => name === `capture-flourish-${key}`,
  ) as Phaser.GameObjects.Layer | undefined;
  const flag = flourish?.list.find(({ name }) => name === `capture-flag-${key}`) as
    | Phaser.GameObjects.Container
    | undefined;
  return {
    building: pieces?.scale,
    flourish: flourish !== undefined,
    flag: flag?.visible === true,
    deal: window.readName?.('deal').standing === true,
    dead: window.game?.scene.getScene<ChronicleScene>('ui').playing === true,
  };
}

function captureShown(page: Page, key: string): Promise<CaptureShown> {
  return page.evaluate(captureIn, key);
}

/** In the page: whether the building's pieces of that name stand smaller than they stand at rest. */
function leaving(name: string): boolean {
  const pieces = window.shownIn?.('buildings')?.find((shown) => shown.name === name) as
    | Phaser.GameObjects.Container
    | undefined;
  return pieces !== undefined && pieces.scale < 1;
}

/** In the page: whether no building's pieces of that name stand. */
function gone(name: string): boolean {
  return window.shownIn?.('buildings')?.every((shown) => shown.name !== name) === true;
}

/** In the page: whether the deal's window stands. */
function dealStanding(): boolean {
  return window.readName?.('deal').standing === true;
}

/** In the page: whether the deal's window has risen whole, its rise ended on the scrim's stratum at full strength. */
function dealRisen(): boolean {
  const stratum = window.named?.('scrim')?.object as Phaser.GameObjects.Layer | undefined;
  return window.readName?.('deal').standing === true && stratum?.alpha === 1;
}

/** The strengths the enemies' border stands drawn at, one to each stroke of its line. */
async function enemyBorder(page: Page): Promise<number[]> {
  return (await borderStrokesShown(page))
    .filter(({ colour }) => colour === LOOK.enemy)
    .map(({ strength }) => strength);
}

test('a camp the player captures as the turn ends stands whole with no flourish, then smaller than it stands under the capture’s flag with no window, then gone with its border fading, the flag still standing and no window, then the reward’s window standing and no flourish', async ({
  page,
}) => {
  const problems = watch(page);
  const { chronicle, camp } = campBeside((tile) => ({ type: WARRIOR, faction: 'player', tile }));
  const captured = outcome(apply(CATALOGUE, chronicle, { type: 'end-turn' }));
  const key = tileKey(camp);

  onDesignedSpeed(page);
  await page.clock.install();
  await openSaved(page, chronicle);
  expect(await enemyBorder(page)).not.toEqual([]);
  expect((await enemyBorder(page)).every((strength) => strength === 1)).toBe(true);
  await heldClock(page);
  await click(page, 'end-turn');

  let shown = await captureShown(page, key);
  for (let took = 0; !shown.flourish; took += FRAME) {
    expect(shown).toMatchObject({ building: 1, flag: false, deal: false });
    if (took > 3000) throw new Error('the capture never came');
    await clockAhead(page, FRAME);
    shown = await captureShown(page, key);
  }

  const pieces = `building-pieces-${key}`;
  await framesUntil(page, leaving, 'the camp leaving', pieces);
  shown = await captureShown(page, key);
  expect(shown).toMatchObject({ flourish: true, flag: true, deal: false, dead: true });
  expect(shown.building).toBeGreaterThan(0);
  expect(shown.building).toBeLessThan(1);

  await framesUntil(page, gone, 'the camp gone', pieces);
  shown = await captureShown(page, key);
  expect(shown).toMatchObject({ building: undefined, flag: true, deal: false, dead: true });
  const fading = await enemyBorder(page);
  expect(fading).not.toEqual([]);
  expect(fading.every((strength) => strength < 1)).toBe(true);

  await framesUntil(page, dealStanding, 'the deal');
  expect(await page.evaluate(noFlourish)).toBe(true);
  await framesUntil(page, dealRisen, 'the deal risen');
  shown = await captureShown(page, key);
  expect(shown).toMatchObject({ flourish: false, deal: true, dead: false });
  expect(await enemyBorder(page)).toEqual([]);
  expect(await chronicleOf(page)).toEqual(captured);
  expect(captured.deals).toMatchObject([{ of: 'capture' }]);

  expect(problems).toEqual([]);
});
