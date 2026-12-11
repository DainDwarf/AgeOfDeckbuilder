import { expect, type Page } from '@playwright/test';
import { type TileCoords, tileKey } from '../src/rules/map';
import {
  herdDealt,
  inside,
  mapFrame,
  onScreen,
  openSaved,
  rested,
  restedOnDeal,
  standing,
  stoppedTurn,
  take,
  tileOnScreen,
  watch,
} from './chronicle-screen';
import { test } from './shared-page';

/**
 * Holds the pan keys until the tile stands off the frame: sideways first, then up or down, each held
 * until the tile is out or the map stands against its bounds.
 */
async function pushOut(page: Page, coord: TileCoords): Promise<void> {
  const frame = await mapFrame(page);
  const middle = { x: frame.x + frame.width / 2, y: frame.y + frame.height / 2 };
  for (const axis of ['x', 'y'] as const) {
    let at = await tileOnScreen(page, coord);
    if (!inside(at, frame)) return;
    // The frame pans away from the side the tile stands on, so the tile goes on towards it.
    const key = axis === 'x' ? (at.x < middle.x ? 'd' : 'a') : at.y < middle.y ? 's' : 'w';
    await page.keyboard.down(key);
    for (;;) {
      await rested(page);
      const now = await tileOnScreen(page, coord);
      const still = now.x === at.x && now.y === at.y;
      at = now;
      if (!inside(at, frame) || still) break;
    }
    await page.keyboard.up(key);
    await rested(page);
  }
}

test("an answer's charted tile, out of the frame under the deal window, is brought into it and drawn", async ({
  page,
}) => {
  const problems = watch(page);
  // The end of turn stops on the deal, and the take plays the rest of it out.
  const run = herdDealt();
  const key = tileKey(run.tile);

  await openSaved(page, run.before);
  await rested(page);

  // A tile near the middle of the disc leaves a frame at full width only zoomed in, and under the
  // deal window the map hears no key: it is zoomed and panned before the turn ends.
  const frame = await mapFrame(page);
  const unzoomed = await tileOnScreen(page, run.tile);
  await page.mouse.move(frame.x + frame.width / 2, frame.y + frame.height / 2);
  for (let notch = 0; notch < 2; notch++) await page.keyboard.press('=');
  await rested(page);
  expect((await tileOnScreen(page, run.tile)).unit).toBeGreaterThan(unzoomed.unit);

  await pushOut(page, run.tile);
  await stoppedTurn(page);
  await restedOnDeal(page);
  expect(inside(await tileOnScreen(page, run.tile), frame)).toBe(false);
  expect(await standing(page, `tile-${key}`)).toBe(false);
  expect(await standing(page, `feature-${key}`)).toBe(false);

  await take(page, run.at);
  await rested(page);

  expect(await standing(page, 'deal')).toBe(false);
  expect(await standing(page, `tile-${key}`)).toBe(true);
  expect(await standing(page, `feature-${key}`)).toBe(true);
  expect(inside(await onScreen(page, `tile-${key}`), frame)).toBe(true);
  expect(inside(await onScreen(page, `feature-${key}`), frame)).toBe(true);

  expect(problems).toEqual([]);
});
