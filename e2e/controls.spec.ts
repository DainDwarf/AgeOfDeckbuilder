import { expect, type Page, test } from '@playwright/test';
import type { Wheeled } from '../src/ui/bindings';
import { ZOOM_PER_NOTCH } from '../src/ui/map-zoom';
import {
  bareTile,
  browse,
  capstoneClosed,
  click,
  heldFor,
  intoControls,
  launchedAs,
  liftedName,
  nameOnScreen,
  offsetOf,
  onScreen,
  openSaved,
  outOfControls,
  overflowingPiles,
  pannedToEndsThenTapped,
  pieceOnScreenOf,
  pieceWorn,
  pieceWornOf,
  readings,
  reloadedOnCapstone,
  rested,
  ringedTile,
  scrolled,
  scrolledInto,
  settledOn,
  shownCard,
  slotReads,
  standing,
  textOf,
  tileOnScreen,
  waitGameClock,
  watch,
  wheel,
} from './chronicle-screen';

const OPENED = settledOn(1);

const BARE = bareTile(OPENED);

/** Every slot of the Controls window as it reads before a single key has been rebound. */
const AS_FOUND = [
  ['W', '↑'],
  ['A', '←'],
  ['S', '↓'],
  ['D', '→'],
  ['=', ''],
  ['-', ''],
  ['C', ''],
  ['Tab', ''],
  ['F', ''],
  ['I', ''],
  ['E', ''],
  ['Escape', ''],
];

const LISTED = [
  'pan-up',
  'pan-left',
  'pan-down',
  'pan-right',
  'zoom-in',
  'zoom-out',
  'city',
  'yields',
  'icons',
  'inspect',
  'next-unit',
  'back',
];

/** Every slot the Controls window lists, row by row, as it reads them. */
async function rows(page: Page): Promise<string[][]> {
  const read: string[][] = [];
  for (const control of LISTED) {
    read.push([await slotReads(page, control, 0), await slotReads(page, control, 1)]);
  }
  return read;
}

/** How far the map moved down the screen under a press held for a dozen frames. */
async function heldThrough(
  page: Page,
  down: () => Promise<void>,
  up: () => Promise<void>,
): Promise<number> {
  const before = await tileOnScreen(page, BARE);
  await down();
  for (let frame = 0; frame < 12; frame++) await rested(page);
  await up();
  await rested(page);
  await rested(page);
  return (await tileOnScreen(page, BARE)).y - before.y;
}

/** How far the map moved down the screen under a key held, under a modifier or not. */
function heldBy(page: Page, key: string, under?: string): Promise<number> {
  return heldThrough(
    page,
    async () => {
      if (under !== undefined) await page.keyboard.down(under);
      await page.keyboard.down(key);
    },
    async () => {
      await page.keyboard.up(key);
      if (under !== undefined) await page.keyboard.up(under);
    },
  );
}

/**
 * One press of a place, under a layout that prints something else on it. Playwright's own keyboard
 * prints what the US layout does on the place it types, so a press the two disagree on is sent to
 * the page itself.
 */
function sendKey(page: Page, type: 'keydown' | 'keyup', code: string, key: string): Promise<void> {
  return page.evaluate(
    ([type, code, key]) => {
      window.dispatchEvent(new KeyboardEvent(type, { code, key, bubbles: true, cancelable: true }));
    },
    [type, code, key],
  );
}

/** How far the map moved down the screen under such a place held. */
function heldAs(page: Page, code: string, key: string): Promise<number> {
  return heldThrough(
    page,
    () => sendKey(page, 'keydown', code, key),
    () => sendKey(page, 'keyup', code, key),
  );
}

/** How far the map moved down the screen under a mouse button held over a bare tile. */
async function heldByButton(
  page: Page,
  button: 'middle' | 'right',
  under?: string,
): Promise<number> {
  const over = await tileOnScreen(page, BARE);
  await page.mouse.move(over.x, over.y);
  return heldThrough(
    page,
    async () => {
      if (under !== undefined) await page.keyboard.down(under);
      await page.mouse.down({ button });
    },
    async () => {
      await page.mouse.up({ button });
      if (under !== undefined) await page.keyboard.up(under);
    },
  );
}

/** How far a drag of a bare tile with that button carried the map down the screen. */
async function draggedBy(page: Page, button: 'left' | 'right', by: number): Promise<number> {
  const before = await tileOnScreen(page, BARE);
  await page.mouse.move(before.x, before.y);
  await page.mouse.down({ button });
  await page.mouse.move(before.x, before.y + by / 2, { steps: 5 });
  await page.mouse.move(before.x, before.y + by, { steps: 5 });
  await page.mouse.up({ button });
  await rested(page);
  await rested(page);
  return (await tileOnScreen(page, BARE)).y - before.y;
}

/** How much larger the map stands after a gesture made with the pointer over a bare tile. */
async function grewBy(page: Page, gesture: () => Promise<void>): Promise<number> {
  const before = await tileOnScreen(page, BARE);
  await page.mouse.move(before.x, before.y);
  await gesture();
  await rested(page);
  await rested(page);
  return (await tileOnScreen(page, BARE)).unit / before.unit;
}

/** How much larger the map stands after a notch of the wheel with the pointer brought to that point. */
async function notchedOver(page: Page, at: { x: number; y: number }): Promise<number> {
  const before = await tileOnScreen(page, BARE);
  await page.mouse.move(at.x, at.y, { steps: 5 });
  await page.mouse.wheel(0, -100);
  await rested(page);
  await rested(page);
  return (await tileOnScreen(page, BARE)).unit / before.unit;
}

/** What the button of one of the wheel's two rows reads. */
function wheelReads(page: Page, wheeled: Wheeled): Promise<string | undefined> {
  return textOf(page, `controls-wheel-${wheeled}-label`);
}

test('a slot takes the next key pressed, and keeps it across a reload', async ({ page }) => {
  const problems = watch(page);

  await openSaved(page, OPENED);
  await intoControls(page);
  expect(await rows(page)).toEqual(AS_FOUND);

  await click(page, 'controls-pan-up-1');
  await expect.poll(() => slotReads(page, 'pan-up', 1)).toBe('Press a key');
  await page.keyboard.press('k');
  await expect.poll(() => slotReads(page, 'pan-up', 1)).toBe('K');

  await reloadedOnCapstone(page);
  await capstoneClosed(page);
  await intoControls(page);
  expect(await slotReads(page, 'pan-up', 1)).toBe('K');
  expect(await slotReads(page, 'pan-up', 0)).toBe('W');

  await click(page, 'controls-back');
  await expect.poll(() => standing(page, 'settings')).toBe(true);
  await page.keyboard.press('Escape');
  await expect.poll(() => standing(page, 'menu')).toBe(true);
  await page.keyboard.press('Escape');
  await expect.poll(() => standing(page, 'menu')).toBe(false);

  // The frame pans up, so what stands on the map comes down the screen.
  expect(await heldBy(page, 'k')).toBeGreaterThan(40);
  expect(Math.abs(await heldBy(page, 'ArrowUp'))).toBeLessThan(1);

  expect(problems).toEqual([]);
});

test("each slot sits in a well, the one waiting for its key in the kit's field, an empty one reading nothing; the wheel's two rows stand under the back key's row past the rule; Default wears the bright silver beside Back's gold", async ({
  page,
}) => {
  const problems = watch(page);

  await openSaved(page, OPENED);
  await intoControls(page);
  const seen = await readings(page, [
    'controls-pan-up-1',
    'controls-city-1',
    'controls-city-1-label',
    'controls-back-0',
    'controls-rule',
    'controls-wheel-zoom',
    'controls-wheel-scroll',
    'controls-default',
    'controls-back',
  ]);
  expect(pieceWornOf(seen('controls-pan-up-1'))).toEqual({ piece: 'inactive-tab' });
  expect(pieceWornOf(seen('controls-city-1'))).toEqual({ piece: 'inactive-tab' });
  expect(seen('controls-city-1-label').text).toBe('');
  const backRow = pieceOnScreenOf(seen('controls-back-0'));
  const rule = seen('controls-rule').boundsOnScreen;
  const zoom = pieceOnScreenOf(seen('controls-wheel-zoom'));
  const scroll = pieceOnScreenOf(seen('controls-wheel-scroll'));
  expect(rule.y).toBeGreaterThan(backRow.y + backRow.height);
  expect(zoom.y).toBeGreaterThan(rule.y + rule.height);
  expect(scroll.y).toBeGreaterThan(zoom.y + zoom.height);
  expect(pieceWornOf(seen('controls-wheel-zoom'))).toEqual({ piece: 'inactive-tab' });
  expect(pieceWornOf(seen('controls-wheel-scroll'))).toEqual({ piece: 'inactive-tab' });
  expect(pieceWornOf(seen('controls-default'))).toEqual({ piece: 'silver', look: 'normal' });
  expect(pieceWornOf(seen('controls-back'))).toEqual({ piece: 'gold', look: 'normal' });

  await click(page, 'controls-pan-up-1');
  await expect.poll(() => pieceWorn(page, 'controls-pan-up-1')).toEqual({ piece: 'field' });
  await page.keyboard.press('k');
  await expect.poll(() => pieceWorn(page, 'controls-pan-up-1')).toEqual({ piece: 'inactive-tab' });

  expect(problems).toEqual([]);
});

test("a control fires on its key's place, and a key that prints nothing binds there", async ({
  page,
}) => {
  const problems = watch(page);

  await openSaved(page, OPENED);

  // The place W stands on in the US layout, under a layout that prints Z on it. The frame pans up,
  // so what stands on the map comes down the screen.
  expect(await heldAs(page, 'KeyW', 'z')).toBeGreaterThan(40);

  await intoControls(page);
  await click(page, 'controls-city-1');
  await expect.poll(() => slotReads(page, 'city', 1)).toBe('Press a key');
  await sendKey(page, 'keydown', 'BracketLeft', 'Dead');
  await expect.poll(() => slotReads(page, 'city', 1)).toBe('[');

  expect(problems).toEqual([]);
});

test('a key bound to a second slot leaves the slot that had it', async ({ page }) => {
  const problems = watch(page);

  await openSaved(page, OPENED);
  await intoControls(page);

  await click(page, 'controls-pan-left-0');
  await page.keyboard.press('w');
  await expect.poll(() => slotReads(page, 'pan-left', 0)).toBe('W');
  expect(await slotReads(page, 'pan-up', 0)).toBe('');
  expect(await slotReads(page, 'pan-up', 1)).toBe('↑');

  expect(problems).toEqual([]);
});

test('the back key binds like any other, and the Back button closes without it', async ({
  page,
}) => {
  const problems = watch(page);

  await openSaved(page, OPENED);
  await intoControls(page);

  await click(page, 'controls-pan-down-1');
  await page.keyboard.press('Escape');
  await expect.poll(() => slotReads(page, 'pan-down', 1)).toBe('Escape');
  expect(await slotReads(page, 'back', 0)).toBe('');
  expect(await slotReads(page, 'back', 1)).toBe('');

  // Escape backs nothing out any more, so the key that used to leaves the window standing.
  await page.keyboard.press('Escape');
  await rested(page);
  await rested(page);
  expect(await standing(page, 'controls')).toBe(true);

  await click(page, 'controls-back');
  await expect.poll(() => standing(page, 'settings')).toBe(true);
  await click(page, 'settings-controls');
  await expect.poll(() => standing(page, 'controls')).toBe(true);

  await click(page, 'controls-back-0');
  await page.keyboard.press('b');
  await expect.poll(() => slotReads(page, 'back', 0)).toBe('B');

  await page.keyboard.press('b');
  await expect.poll(() => standing(page, 'settings')).toBe(true);

  expect(problems).toEqual([]);
});

// Tab is the browser's key to move on with, and the game keeps it: a slot listening takes it like
// any other, and it stays where the player put it.
test('a slot takes the Tab key, which the game holds on to', async ({ page }) => {
  const problems = watch(page);

  await openSaved(page, OPENED);
  await intoControls(page);

  await click(page, 'controls-pan-up-1');
  await page.keyboard.press('Tab');
  await expect.poll(() => slotReads(page, 'pan-up', 1)).toBe('Tab');
  expect(await slotReads(page, 'yields', 0)).toBe('');

  await outOfControls(page);

  // The frame pans up, so what stands on the map comes down the screen.
  expect(await heldBy(page, 'Tab')).toBeGreaterThan(40);

  expect(problems).toEqual([]);
});

test("a chord is the browser's, and binds nothing", async ({ page }) => {
  const problems = watch(page);

  await openSaved(page, OPENED);
  await intoControls(page);

  await click(page, 'controls-pan-up-1');
  await expect.poll(() => slotReads(page, 'pan-up', 1)).toBe('Press a key');

  await page.keyboard.press('Control+k');
  await rested(page);
  await rested(page);
  expect(await slotReads(page, 'pan-up', 1)).toBe('Press a key');

  await page.keyboard.press('Control');
  await rested(page);
  await rested(page);
  expect(await slotReads(page, 'pan-up', 1)).toBe('Press a key');

  await page.keyboard.press('k');
  await expect.poll(() => slotReads(page, 'pan-up', 1)).toBe('K');

  await click(page, 'controls-pan-down-0');
  const slot = await onScreen(page, 'controls-pan-down-0');
  await page.mouse.click(slot.x, slot.y, { button: 'middle' });
  await expect.poll(() => slotReads(page, 'pan-down', 0)).toBe('Middle click');

  await outOfControls(page);

  // The button binds a pan and presses nothing on the map; under a chord it does neither.
  const tile = await tileOnScreen(page, BARE);
  await page.keyboard.down('Control');
  await page.mouse.click(tile.x, tile.y, { button: 'middle' });
  await page.keyboard.up('Control');
  await rested(page);
  await rested(page);
  expect(await ringedTile(page)).toBeUndefined();
  expect(await shownCard(page)).toBeUndefined();

  expect(await grewBy(page, () => page.mouse.wheel(0, -100))).toBeCloseTo(ZOOM_PER_NOTCH, 2);
  expect(
    await grewBy(page, async () => {
      await page.keyboard.down('Control');
      await page.mouse.wheel(0, -100);
      await page.keyboard.up('Control');
    }),
  ).toBeCloseTo(1, 2);

  // The button is held over the bare tile, which a held pan may carry off the canvas: it goes first.
  expect(Math.abs(await heldByButton(page, 'middle', 'Control'))).toBeLessThan(1);
  // The button pans the frame down, so what stands on the map goes up the screen.
  expect(await heldByButton(page, 'middle')).toBeLessThan(-40);

  expect(Math.abs(await heldBy(page, 'k', 'Control'))).toBeLessThan(1);
  // The frame pans back up, so what stands on the map comes down the screen again.
  expect(await heldBy(page, 'k')).toBeGreaterThan(40);

  expect(problems).toEqual([]);
});

test('a slot bound to the space bar says so, instead of reading empty', async ({ page }) => {
  const problems = watch(page);

  await openSaved(page, OPENED);
  await intoControls(page);

  await click(page, 'controls-pan-up-0');
  await page.keyboard.press('Space');
  await expect.poll(() => slotReads(page, 'pan-up', 0)).toBe('Space');

  expect(problems).toEqual([]);
});

test('Default puts every key back where it began', async ({ page }) => {
  const problems = watch(page);

  await openSaved(page, OPENED);
  await intoControls(page);

  await click(page, 'controls-pan-up-0');
  await page.keyboard.press('k');
  await expect.poll(() => slotReads(page, 'pan-up', 0)).toBe('K');
  await click(page, 'controls-back-0');
  await page.keyboard.press('b');
  await expect.poll(() => slotReads(page, 'back', 0)).toBe('B');

  await click(page, 'controls-default');
  await expect.poll(() => rows(page)).toEqual(AS_FOUND);

  expect(problems).toEqual([]);
});

test('a slot takes a mouse button, and the button then pans the way a key does', async ({
  page,
}) => {
  const problems = watch(page);

  await openSaved(page, OPENED);
  await intoControls(page);

  await click(page, 'controls-pan-up-1');
  await expect.poll(() => slotReads(page, 'pan-up', 1)).toBe('Press a key');
  const slot = await onScreen(page, 'controls-pan-up-1');
  await page.mouse.click(slot.x, slot.y, { button: 'middle' });
  await expect.poll(() => slotReads(page, 'pan-up', 1)).toBe('Middle click');
  expect(await slotReads(page, 'pan-up', 0)).toBe('W');

  await outOfControls(page);

  // The frame pans up, so what stands on the map comes down the screen.
  expect(await heldByButton(page, 'middle')).toBeGreaterThan(40);

  expect(problems).toEqual([]);
});

test('the zooms stand on = and -, the wheel zooms beside them, and a slot listening takes no notch', async ({
  page,
}) => {
  const problems = watch(page);

  await openSaved(page, OPENED);

  expect(await grewBy(page, () => page.keyboard.press('='))).toBeCloseTo(ZOOM_PER_NOTCH, 2);
  expect(await grewBy(page, () => page.keyboard.press('-'))).toBeCloseTo(1 / ZOOM_PER_NOTCH, 2);
  expect(await grewBy(page, () => page.mouse.wheel(0, -100))).toBeCloseTo(ZOOM_PER_NOTCH, 2);

  await intoControls(page);
  await click(page, 'controls-zoom-in-1');
  await expect.poll(() => slotReads(page, 'zoom-in', 1)).toBe('Press a key');

  expect(await notchedOver(page, await onScreen(page, 'controls-zoom-in-1'))).toBeCloseTo(1, 2);
  expect(await slotReads(page, 'zoom-in', 1)).toBe('Press a key');

  await page.keyboard.press('e');
  await expect.poll(() => slotReads(page, 'zoom-in', 1)).toBe('E');
  expect(await slotReads(page, 'zoom-in', 0)).toBe('=');
  await outOfControls(page);

  expect(await grewBy(page, () => page.keyboard.press('e'))).toBeCloseTo(ZOOM_PER_NOTCH, 2);
  expect(await grewBy(page, () => page.mouse.wheel(0, -100))).toBeCloseTo(ZOOM_PER_NOTCH, 2);

  expect(problems).toEqual([]);
});

test('a notch zooms the map over the Menu button and over a small card raised from the hand', async ({
  page,
}) => {
  const problems = watch(page);

  await openSaved(page, launchedAs(1));
  expect(await notchedOver(page, await onScreen(page, 'menu-button'))).toBeCloseTo(
    ZOOM_PER_NOTCH,
    2,
  );

  const card = await onScreen(page, 'hand-0');
  const lying = await nameOnScreen(page, 'hand-0');
  await page.mouse.move(card.x, card.y);
  const name = await liftedName(page, lying);
  await page.mouse.move(name.x, name.y, { steps: 5 });
  await expect.poll(() => standing(page, 'small-card-0')).toBe(true);
  expect(await notchedOver(page, await onScreen(page, 'small-card-0'))).toBeCloseTo(
    ZOOM_PER_NOTCH,
    2,
  );
  expect(await standing(page, 'small-card-0')).toBe(true);

  expect(problems).toEqual([]);
});

test('under a browse the map hears no pan, no zoom and no notch, and a pan key held as it rose pans no further', async ({
  page,
}) => {
  const problems = watch(page);

  await openSaved(page, OPENED);

  await page.keyboard.down('w');
  await browse(page, 'draw-pile');
  await rested(page);
  const risen = await tileOnScreen(page, BARE);
  for (let frame = 0; frame < 12; frame++) await rested(page);
  const held = await tileOnScreen(page, BARE);
  await page.keyboard.up('w');
  expect(Math.abs(held.y - risen.y)).toBeLessThan(1);

  expect(Math.abs(await heldBy(page, 'w'))).toBeLessThan(1);
  expect(await grewBy(page, () => page.keyboard.press('='))).toBeCloseTo(1, 2);
  expect(await grewBy(page, () => page.mouse.wheel(0, -100))).toBeCloseTo(1, 2);

  await page.keyboard.press('Escape');
  await expect.poll(() => standing(page, 'browse')).toBe(false);
  expect(await grewBy(page, () => page.keyboard.press('='))).toBeCloseTo(ZOOM_PER_NOTCH, 2);

  expect(problems).toEqual([]);
});

test('a press on a row of the wheel turns the map or what scrolls the other way, kept across a reload, and Default turns both back', async ({
  page,
}) => {
  const problems = watch(page);

  await openSaved(page, overflowingPiles());
  await intoControls(page);
  expect(await wheelReads(page, 'zoom')).toBe('Up zooms in');
  expect(await wheelReads(page, 'scroll')).toBe('Up scrolls up');

  await click(page, 'controls-pan-up-0');
  await expect.poll(() => slotReads(page, 'pan-up', 0)).toBe('Press a key');
  await click(page, 'controls-wheel-zoom');
  await expect.poll(() => wheelReads(page, 'zoom')).toBe('Up zooms out');
  expect(await slotReads(page, 'pan-up', 0)).toBe('W');
  await scrolledInto(page, 'controls', 'controls-wheel-scroll');
  await click(page, 'controls-wheel-scroll');
  await expect.poll(() => wheelReads(page, 'scroll')).toBe('Up scrolls down');

  await reloadedOnCapstone(page);
  await capstoneClosed(page);

  expect(await grewBy(page, () => page.mouse.wheel(0, -100))).toBeCloseTo(1 / ZOOM_PER_NOTCH, 2);

  await browse(page, 'draw-pile');
  const { overflow } = await scrolled(page);
  await wheel(page, -4000);
  await expect.poll(() => offsetOf(page)).toBe(overflow);
  await wheel(page, 120);
  await expect.poll(() => offsetOf(page)).toBeLessThan(overflow);
  await page.keyboard.press('Escape');
  await expect.poll(() => standing(page, 'browse')).toBe(false);

  await intoControls(page);
  expect(await wheelReads(page, 'zoom')).toBe('Up zooms out');
  expect(await wheelReads(page, 'scroll')).toBe('Up scrolls down');
  await click(page, 'controls-default');
  await expect.poll(() => wheelReads(page, 'zoom')).toBe('Up zooms in');
  expect(await wheelReads(page, 'scroll')).toBe('Up scrolls up');
  await outOfControls(page);

  expect(await grewBy(page, () => page.mouse.wheel(0, -100))).toBeCloseTo(ZOOM_PER_NOTCH, 2);
  await browse(page, 'draw-pile');
  await wheel(page, 120);
  await expect.poll(() => offsetOf(page)).toBeGreaterThan(0);

  expect(problems).toEqual([]);
});

test('a right click leaves a window standing, and the back key still steps out of it', async ({
  page,
}) => {
  const problems = watch(page);

  await openSaved(page, OPENED);
  await intoControls(page);

  // The middle of the design space: the windows stand on it, and bare map lies under them.
  const middle = await onScreen(page, 'controls');
  await page.mouse.click(middle.x, middle.y, { button: 'right' });
  await rested(page);
  await rested(page);
  expect(await standing(page, 'controls')).toBe(true);

  await outOfControls(page);

  await page.keyboard.press('Escape');
  await expect.poll(() => standing(page, 'menu')).toBe(true);

  expect(problems).toEqual([]);
});

test('a right drag carries the map as a left drag does, and the button on its own binds nothing', async ({
  page,
}) => {
  const problems = watch(page);

  await openSaved(page, OPENED);

  expect(await draggedBy(page, 'left', 120)).toBeCloseTo(120, 0);
  expect(await draggedBy(page, 'right', -120)).toBeCloseTo(-120, 0);
  // A drag is no press on the tile it started over, whichever button carried it.
  expect(await ringedTile(page)).toBeUndefined();
  expect(await shownCard(page)).toBeUndefined();

  expect(Math.abs(await heldByButton(page, 'right'))).toBeLessThan(1);

  expect(problems).toEqual([]);
});

test('a press anywhere else lets go of the slot that was listening', async ({ page }) => {
  const problems = watch(page);

  await openSaved(page, OPENED);
  await intoControls(page);

  await click(page, 'controls-pan-up-0');
  await expect.poll(() => slotReads(page, 'pan-up', 0)).toBe('Press a key');
  await click(page, 'controls-pan-right-1');
  await expect.poll(() => slotReads(page, 'pan-right', 1)).toBe('Press a key');
  expect(await slotReads(page, 'pan-up', 0)).toBe('W');

  await click(page, 'controls-default');
  await expect.poll(() => rows(page)).toEqual(AS_FOUND);
  await page.keyboard.press('k');
  await rested(page);
  await rested(page);
  expect(await rows(page)).toEqual(AS_FOUND);

  expect(problems).toEqual([]);
});

test('the two pan keys scroll the rows of the window, the wheel scrolls them while a slot listens, and a key a slot takes scrolls nothing until it is let go of', async ({
  page,
}) => {
  const problems = watch(page);
  const panel = 'controls-rows';
  const frame = `${panel}-frame`;

  await openSaved(page, OPENED);
  await intoControls(page);
  const { overflow, offset } = await scrolled(page, panel);
  expect(offset).toBe(0);
  await pannedToEndsThenTapped(page, overflow, panel);
  await wheel(page, -4000, frame);
  await expect.poll(() => offsetOf(page, panel)).toBe(0);

  await click(page, 'controls-pan-down-1');
  await expect.poll(() => slotReads(page, 'pan-down', 1)).toBe('Press a key');
  await wheel(page, 4000, frame);
  await expect.poll(() => offsetOf(page, panel)).toBe(overflow);
  expect(await slotReads(page, 'pan-down', 1)).toBe('Press a key');
  await wheel(page, -4000, frame);
  await expect.poll(() => offsetOf(page, panel)).toBe(0);

  await page.keyboard.down('k');
  await expect.poll(() => slotReads(page, 'pan-down', 1)).toBe('K');
  await waitGameClock(page, 200);
  expect(await offsetOf(page, panel)).toBe(0);
  await page.keyboard.up('k');
  await rested(page);

  expect(await heldFor(page, 'k', 200, panel)).toBeGreaterThan(0);

  expect(problems).toEqual([]);
});
