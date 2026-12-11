import { expect, type Page } from '@playwright/test';
import { CATALOGUE } from '../src/content/catalogue';
import { apply, outcome } from '../src/rules/chronicle';
import { CENTRE, distance, tileKey } from '../src/rules/map';
import type { Chronicle } from '../src/rules/state';
import { OUT_OF_NOTHING } from '../src/ui/animation-speed';
import type { ChronicleScene } from '../src/ui/chronicle-scene';
import { TILE_SIZE } from '../src/ui/marks';
import {
  begun,
  chronicleOf,
  cityModeChanged,
  claimedAt,
  clockAhead,
  clockInstalled,
  dragOutOfFrame,
  eastOf,
  FRAME,
  type Frame,
  firstSeed,
  framesUntil,
  heldClock,
  inCityMode,
  inside,
  launchedAs,
  mapFrame,
  type OnScreen,
  openSaved,
  pieceOnScreen,
  playedOn,
  playerCityTile,
  readings,
  ringedTile,
  settledOn,
  tileOnScreen,
  watch,
} from './chronicle-screen';
import { ownBoot, test } from './shared-page';

/**
 * The first turn after the settle with two tiles east of the city claimed, its tiles held in three
 * rings and its one population on its own tile.
 */
function threeRings(): Chronicle {
  const chronicle = firstSeed('claims the two tiles east of the city on its turn 1', (seed) => {
    const bare = settledOn(seed);
    const east = eastOf(playerCityTile(bare));
    const once = claimedAt(bare, east);
    return once === undefined ? undefined : claimedAt(once, eastOf(east));
  });
  const city = playerCityTile(chronicle);
  expect(chronicle.assigned).toEqual([city]);
  expect(Math.max(...chronicle.held.map((tile) => distance(city, tile)))).toBe(2);
  return chronicle;
}

/** Whether a tile's middle on the page stands a tile clear of every edge of the frame. */
function clearOfTheEdges(at: OnScreen, frame: Frame): boolean {
  const clear = TILE_SIZE * at.unit;
  return (
    at.x - frame.x >= clear &&
    frame.x + frame.width - at.x >= clear &&
    at.y - frame.y >= clear &&
    frame.y + frame.height - at.y >= clear
  );
}

/** In the page: whether the chronicle the screen stands on has no population assigned. */
function noneAssigned(): boolean {
  return window.game?.scene.getScene<ChronicleScene>('ui').chronicle.assigned.length === 0;
}

/** The city key pressed on a held clock, and the change it began begun. */
async function cityKeyPressed(page: Page): Promise<void> {
  await page.keyboard.press('c');
  await begun(page);
}

/** The chronicle opened on the page's clock, held there once it stands. */
async function openedOnHeldClock(page: Page, chronicle: Chronicle): Promise<void> {
  await clockInstalled(page);
  await openSaved(page, chronicle);
  await heldClock(page);
}

test('the city key pans the map, its zoom standing, until every tile the city holds stands a tile clear of the frame’s edges, and pans nothing where every one does already', async ({
  page,
}) => {
  const problems = watch(page);
  const chronicle = threeRings();
  const city = playerCityTile(chronicle);

  await openSaved(page, chronicle);
  const frame = await mapFrame(page);
  for (const tile of chronicle.held) {
    expect(clearOfTheEdges(await tileOnScreen(page, tile), frame)).toBe(true);
  }
  const stood = await tileOnScreen(page, city);
  await page.keyboard.press('c');
  await expect.poll(() => inCityMode(page)).toBe(true);
  expect(await tileOnScreen(page, city)).toEqual(stood);
  await page.keyboard.press('c');
  await expect.poll(() => inCityMode(page)).toBe(false);

  await dragOutOfFrame(page, city);
  const away = await tileOnScreen(page, city);
  expect(inside(away, frame)).toBe(false);
  await page.keyboard.press('c');
  await expect.poll(() => inCityMode(page)).toBe(true);
  for (const tile of chronicle.held) {
    expect(clearOfTheEdges(await tileOnScreen(page, tile), frame)).toBe(true);
  }
  expect((await tileOnScreen(page, city)).unit).toBeCloseTo(away.unit, 6);

  const held = await tileOnScreen(page, city);
  await page.keyboard.press('c');
  await expect.poll(() => inCityMode(page)).toBe(false);
  expect(await tileOnScreen(page, city)).toEqual(held);

  expect(problems).toEqual([]);
});

ownBoot(
  'a click on the city’s tile while the mode is still coming in acts at once: the first selects it, the second takes its population off it',
  async ({ page }) => {
    const problems = watch(page);
    const chronicle = threeRings();
    const city = playerCityTile(chronicle);
    const unassigned = outcome(apply(CATALOGUE, chronicle, { type: 'assign', tile: city }));
    expect(unassigned.assigned).toEqual([]);

    await openedOnHeldClock(page, chronicle);
    await cityKeyPressed(page);

    const at = await tileOnScreen(page, city);
    await page.mouse.click(at.x, at.y);
    await clockAhead(page, FRAME);
    expect(await ringedTile(page)).toBe(tileKey(city));
    await page.mouse.click(at.x, at.y);
    await framesUntil(page, noneAssigned, 'the population off the city’s tile');
    const read = await readings(page, ['city-mode-population-piece']);
    expect(read('city-mode-population-piece').strengths[0]).toBeLessThan(1);
    expect(await chronicleOf(page)).toEqual(unassigned);

    await framesUntil(page, cityModeChanged, 'city mode’s change');
    expect(await inCityMode(page)).toBe(true);

    expect(problems).toEqual([]);
  },
);

ownBoot(
  'a second press while city mode is still coming in turns it back, the mode off and the badge on the city’s tile',
  async ({ page }) => {
    const problems = watch(page);
    const chronicle = threeRings();
    const city = playerCityTile(chronicle);
    const badge = `population-${tileKey(city)}-number`;

    await openedOnHeldClock(page, chronicle);
    const stood = await pieceOnScreen(page, badge);

    await cityKeyPressed(page);
    await clockAhead(page, OUT_OF_NOTHING / 2);
    expect(await page.evaluate(cityModeChanged)).toBe(false);

    await page.keyboard.press('c');
    await page.clock.resume();
    expect(await inCityMode(page)).toBe(false);
    expect(await pieceOnScreen(page, badge)).toEqual(stood);
    expect((await readings(page, [badge]))(badge).strengths).toEqual([1]);

    expect(problems).toEqual([]);
  },
);

test('on the settle phase, the phase’s frame and panel are gone once city mode has come in, and back where they stood once it has gone', async ({
  page,
}) => {
  const problems = watch(page);
  const settling = playedOn(launchedAs(1), 0, CENTRE);
  const names = ['settle-phase-frame', 'settle-phase'];

  await openSaved(page, settling);
  const before = await readings(page, names);
  expect(before('settle-phase').shows).toBe(true);
  expect(before('settle-phase-frame').strengths).toEqual([1]);

  await page.keyboard.press('c');
  await expect.poll(() => inCityMode(page)).toBe(true);
  const inMode = await readings(page, names);
  expect(inMode('settle-phase').shows).toBe(false);
  expect(inMode('settle-phase-frame').shows).toBe(false);

  await page.keyboard.press('c');
  await expect.poll(() => inCityMode(page)).toBe(false);
  const after = await readings(page, names);
  expect(after('settle-phase').shows).toBe(true);
  expect(after('settle-phase').place).toEqual(before('settle-phase').place);
  expect(after('settle-phase-frame').strengths).toEqual([1]);

  expect(problems).toEqual([]);
});
