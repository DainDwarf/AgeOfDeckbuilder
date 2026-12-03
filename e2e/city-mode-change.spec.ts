import { expect, type Page, test } from '@playwright/test';
import { CATALOGUE } from '../src/content/catalogue';
import { apply, outcome } from '../src/rules/chronicle';
import { CENTRE, distance, type TileCoords, tileKey } from '../src/rules/map';
import type { Chronicle } from '../src/rules/state';
import { ANIMATION_SPEEDS } from '../src/ui/animation-speed';
import { TILE_SIZE } from '../src/ui/marks';
import {
  begun,
  chronicleOf,
  cityModeChanged,
  claimedAt,
  clockAhead,
  dragOutOfFrame,
  eastOf,
  FRAME,
  type Frame,
  firstSeed,
  heldClock,
  inCityMode,
  inside,
  launchedAs,
  mapFrame,
  type OnScreen,
  onDesignedSpeed,
  onScreen,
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

/**
 * How long into the mode's coming in its parts are read midway, on the page's clock: the city's tile
 * changed, the outermost ring started.
 */
const MIDWAY_IN = 250;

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

/** The tile the city holds farthest from its own: one on the outermost ring. */
function outermostOf(chronicle: Chronicle): TileCoords {
  const city = playerCityTile(chronicle);
  const [farthest] = [...chronicle.held].sort(
    (one, other) => distance(city, other) - distance(city, one),
  );
  return farthest;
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

/** The page's clock moved on a frame at a time until city mode's change has ended; how long that took. */
async function changeEnded(page: Page): Promise<number> {
  let took = 0;
  while (!(await page.evaluate(cityModeChanged))) {
    if (took > 3000) throw new Error('city mode’s change never ended');
    await clockAhead(page, FRAME);
    took += FRAME;
  }
  return took;
}

/** The city key pressed on a held clock, and the change it began begun. */
async function cityKeyPressed(page: Page): Promise<void> {
  await page.keyboard.press('c');
  await begun(page);
}

/** The chronicle opened on the page's clock, held there once it stands. */
async function openedOnHeldClock(page: Page, chronicle: Chronicle): Promise<void> {
  await page.clock.install();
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

test('a click on the city’s tile while the mode is still coming in acts at once: the first selects it, the second takes its population off it', async ({
  page,
}) => {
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
  for (let took = 0; (await chronicleOf(page)).assigned.length > 0; ) {
    if (took > 1000) throw new Error('the click never took the population off the city’s tile');
    await clockAhead(page, FRAME);
    took += FRAME;
  }
  const read = await readings(page, ['city-mode-population-piece']);
  expect(read('city-mode-population-piece').strengths[0]).toBeLessThan(1);
  expect(await chronicleOf(page)).toEqual(unassigned);

  await changeEnded(page);
  expect(await inCityMode(page)).toBe(true);

  expect(problems).toEqual([]);
});

test('midway in, the frame stands partly faded, the city’s own tile has taken on the mode ahead of the outermost ring, and the population’s counts stand between the badge and their own place; a second press turns it all back, and the badge lands on the city’s tile', async ({
  page,
}) => {
  const problems = watch(page);
  const chronicle = threeRings();
  const city = playerCityTile(chronicle);
  const badge = `population-${tileKey(city)}-number`;
  const outermost = `empty-disc-${tileKey(outermostOf(chronicle))}`;
  const counts = 'city-mode-idle-value';

  await openedOnHeldClock(page, chronicle);
  const home = await onScreen(page, counts);
  const stood = await pieceOnScreen(page, badge);
  expect(home.y).toBeLessThan(stood.y);

  await cityKeyPressed(page);
  await clockAhead(page, MIDWAY_IN);
  const midway = await readings(page, ['city-frame', 'assigned', outermost, counts]);
  const [frame] = midway('city-frame').strengths;
  expect(frame).toBeGreaterThan(0);
  expect(frame).toBeLessThan(1);
  const [own] = midway('assigned').strengths;
  const [outer] = midway(outermost).strengths;
  expect(own).toBeGreaterThan(outer);
  expect(outer).toBeLessThan(1);
  const flying = midway(counts).onScreen;
  expect(flying.y).toBeGreaterThan(home.y + 1);
  expect(flying.y).toBeLessThan(stood.y + stood.height);

  await cityKeyPressed(page);
  await changeEnded(page);
  expect(await inCityMode(page)).toBe(false);
  expect(await pieceOnScreen(page, badge)).toEqual(stood);
  expect((await readings(page, [badge]))(badge).strengths).toEqual([1]);

  expect(problems).toEqual([]);
});

for (const speed of [ANIMATION_SPEEDS[0], ANIMATION_SPEEDS[ANIMATION_SPEEDS.length - 1]]) {
  test(`at ×${speed}, city mode comes in over six tenths of a second and goes over four`, async ({
    page,
  }) => {
    const problems = watch(page);
    if (speed === ANIMATION_SPEEDS[0]) onDesignedSpeed(page);

    await openedOnHeldClock(page, threeRings());
    await cityKeyPressed(page);
    const coming = await changeEnded(page);
    expect(coming).toBeGreaterThanOrEqual(600 - 2 * FRAME);
    expect(coming).toBeLessThanOrEqual(600 + 2 * FRAME);
    await cityKeyPressed(page);
    const going = await changeEnded(page);
    expect(going).toBeGreaterThanOrEqual(400 - 2 * FRAME);
    expect(going).toBeLessThanOrEqual(400 + 2 * FRAME);

    expect(problems).toEqual([]);
  });
}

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
