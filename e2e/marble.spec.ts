import { expect, type Page, test } from '@playwright/test';
import { CENTRE, tileKey } from '../src/rules/map';
import { MARBLE_FILE, MARBLE_REPEAT } from '../src/ui/marble-picture';
import {
  DESIGN_WINDOW,
  dragBetween,
  drawnIn,
  drawnUnder,
  expectCovering,
  type Frame,
  mapOrder,
  onScreen,
  openCollection,
  openSaved,
  readings,
  resizedTo,
  rested,
  settledOn,
  watch,
} from './chronicle-screen';

const MIDDLE = `tile-${tileKey(CENTRE)}`;

/** How far a place on the map read off the page strays from where it stands, at the most, in pixels of the page. */
const STRAY = 1e-3;

/**
 * Where the marble's first repeat stands from the middle tile, and how wide one repeat stands, both
 * in map units; that the marble draws the marble's texture, and where it stands on the page.
 */
async function marbleFromMiddle(page: Page): Promise<{
  from: { x: number; y: number };
  span: number;
  texture: string;
  bounds: Frame;
}> {
  const seen = await readings(page, [MIDDLE, 'map-marble']);
  const tile = seen(MIDDLE).onScreen;
  const { x, y, across } = seen('map-marble').repeat;
  return {
    from: { x: (x - tile.x) / tile.unit, y: (y - tile.y) / tile.unit },
    span: across / tile.unit,
    texture: seen('map-marble').texture,
    bounds: seen('map-marble').boundsOnScreen,
  };
}

test('the chronicle screen’s map stands on the marble beyond its disc, under its wash and the disc’s shadow, the marble fixed to the land through a wheel notch and a pan', async ({
  page,
}) => {
  const problems = watch(page);
  await openSaved(page, settledOn(1));
  const window = page.viewportSize();
  if (window === null) throw new Error('the page has no viewport');

  const { groups } = await mapOrder(page, []);
  expect(groups.slice(0, 2).map(({ name }) => name)).toEqual(['beyond-the-disc', 'terrain']);
  expect(await drawnIn(page, 'beyond-the-disc')).toEqual(['map-marble', 'map-wash', 'disc-shadow']);

  const opened = await marbleFromMiddle(page);
  expect(opened.texture).toBe(MARBLE_FILE.key);
  expect(opened.span).toBeCloseTo(MARBLE_REPEAT.chronicle, 1);
  expectCovering(opened.bounds, window, STRAY);

  const middle = await onScreen(page, MIDDLE);
  await page.mouse.move(middle.x, middle.y);
  await page.mouse.wheel(0, -100);
  await rested(page);
  await dragBetween(page, middle, { x: middle.x - 150, y: middle.y + 70 });
  await rested(page);

  const moved = await marbleFromMiddle(page);
  expect(moved.from.x).toBeCloseTo(opened.from.x, 1);
  expect(moved.from.y).toBeCloseTo(opened.from.y, 1);
  expect(moved.span).toBeCloseTo(MARBLE_REPEAT.chronicle, 1);
  expectCovering(moved.bounds, window, STRAY);

  expect(problems).toEqual([]);
});

test('the collection screen stands on the marble under its wash, both under the navbar and the panels, and on a window wider or taller than the design they reach the window’s edges, one repeat as wide as the marble’s grain there', async ({
  page,
}) => {
  const problems = watch(page);
  await page.setViewportSize(DESIGN_WINDOW);
  await openCollection(page);
  expect(
    await drawnUnder(page, [
      ['collection-marble', 'collection-wash'],
      ['collection-wash', 'navbar-panel'],
      ['collection-wash', 'collection'],
    ]),
  ).toEqual([true, true, true]);

  for (const window of [
    { width: 1720, height: DESIGN_WINDOW.height },
    { width: DESIGN_WINDOW.width, height: 800 },
  ]) {
    await resizedTo(page, window);
    const seen = await readings(page, ['collection-marble', 'collection-wash', 'navbar']);
    const navbar = seen('navbar').boundsOnScreen;
    for (const ground of ['collection-marble', 'collection-wash']) {
      const { x, y, width, height } = seen(ground).boundsOnScreen;
      expect(x).toBeLessThanOrEqual(0);
      expect(y).toBeLessThanOrEqual(navbar.y + navbar.height);
      expect(x + width).toBeGreaterThanOrEqual(window.width);
      expect(y + height).toBeGreaterThanOrEqual(window.height);
    }
    const marble = seen('collection-marble');
    expect(marble.texture).toBe(MARBLE_FILE.key);
    expect(marble.repeat.across / marble.placeOnScreen.unit).toBeCloseTo(
      MARBLE_REPEAT.collection,
      1,
    );
  }

  expect(problems).toEqual([]);
});
