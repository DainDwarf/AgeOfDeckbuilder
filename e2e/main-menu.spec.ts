import { expect, type Page, test } from '@playwright/test';
import { CATALOGUE } from '../src/content/catalogue';
import { openingChoices } from '../src/rules/campaign';
import { freshCampaign } from '../src/rules/save';
import { onSettlePhase } from '../src/rules/state';
import { AMBIENT_ANIMATION_ENTRY } from '../src/ui/ambient-animation';
import { css, darkeningOf, LOOK } from '../src/ui/look';
import { MAIN_MENU_PICTURE, MAIN_MENU_SLIDE, slideTimeAt } from '../src/ui/main-menu-picture';
import type { NavbarScreen } from '../src/ui/navbar';
import { serialiseSwitch } from '../src/ui/storage';
import { text } from '../src/ui/text';
import { buildVersion } from '../tools/version';
import {
  AMBIENT_ANIMATION_ROW,
  cameraCuts,
  canvasOf,
  chronicleOf,
  chronicleRaised,
  click,
  clockAhead,
  clockInstalled,
  consoleKey,
  consoleLines,
  DESIGN_WINDOW,
  enter,
  expectCovering,
  type Frame,
  fromMainMenu,
  heldClock,
  heldSave,
  learnedCampaign,
  mainMenuShown,
  openSaved,
  pieceWornOf,
  plantCampaign,
  plantEntry,
  plantSaved,
  reacted,
  readings,
  readNames,
  resizedOnHeldClock,
  resizedTo,
  rested,
  scrimOnPage,
  settledOn,
  standing,
  textOf,
  tutoredCampaign,
  watch,
} from './chronicle-screen';

/** Every screen the main menu lists beside Continue, top down. */
const ENTRIES: readonly NavbarScreen[] = ['campaign', 'launch', 'collection'];

const PICTURE = 'main-menu-picture';

/** Whether each scene of these keys runs, in one question to the page. */
function running(page: Page, keys: readonly string[]): Promise<boolean[]> {
  return page.evaluate(
    (asked) => asked.map((key) => window.game?.scene.isActive(key) === true),
    keys,
  );
}

test('the bare address with no save boots the main menu: the game’s name over Start game in the gold, reading its word alone in its middle, then Campaign, Chronicle and Collection one under the other, Manage Save, Settings and Credits side by side and the version, and a press on Start game launches a chronicle on the launch screen’s opening choices, on its settle phase', async ({
  page,
}) => {
  const problems = watch(page);
  await readNames(page);

  await page.goto('/');
  await mainMenuShown(page);
  expect(await running(page, ['ui', 'campaign', 'launch', 'collection'])).toEqual([
    false,
    false,
    false,
    false,
  ]);

  const row = ['manage-save', 'settings', 'credits'];
  const seen = await readings(page, [
    'main-menu-title',
    'main-menu-continue',
    'main-menu-continue-label',
    'main-menu-continue-line',
    ...ENTRIES.flatMap((entry) => [`main-menu-${entry}`, `main-menu-${entry}-label`]),
    ...row.flatMap((window) => [`main-menu-${window}`, `main-menu-${window}-label`]),
    'main-menu-version',
    'menu-button',
  ]);
  expect(seen('main-menu-title').text).toBe(text('main-menu.title'));
  expect(seen('main-menu-continue-label').text).toBe(text('launch.start-game'));
  expect(seen('main-menu-continue-label').ink).toBe(css(LOOK.metalInk));
  expect(seen('main-menu-continue-line').standing).toBe(false);
  expect(pieceWornOf(seen('main-menu-continue'))).toEqual({ piece: 'gold', look: 'normal' });
  expect(seen('main-menu-continue').tint).toBeUndefined();
  expect(seen('main-menu-continue-label').onScreen.y).toBeCloseTo(
    seen('main-menu-continue').onScreen.y,
    0,
  );
  expect(ENTRIES.map((entry) => seen(`main-menu-${entry}-label`).text)).toEqual([
    text('navbar.campaign'),
    text('navbar.chronicle'),
    text('navbar.collection'),
  ]);
  expect(row.map((window) => seen(`main-menu-${window}-label`).text)).toEqual([
    text('menu.manage-save'),
    text('menu.settings'),
    text('menu.credits'),
  ]);
  expect(seen('main-menu-version').text).toBe(buildVersion());
  expect(seen('menu-button').standing).toBe(false);

  const column = ['main-menu-continue', ...ENTRIES.map((entry) => `main-menu-${entry}`)];
  const downward = [...column, 'main-menu-manage-save', 'main-menu-version'].map(
    (name) => seen(name).onScreen.y,
  );
  expect(downward).toEqual([...downward].sort((one, other) => one - other));
  expect(new Set(column.map((name) => seen(name).onScreen.x)).size).toBe(1);
  expect(row.map((window) => seen(`main-menu-${window}`).onScreen.y)).toEqual(
    row.map(() => seen('main-menu-manage-save').onScreen.y),
  );
  const across = row.map((window) => seen(`main-menu-${window}`).onScreen.x);
  expect(across).toEqual([...across].sort((one, other) => one - other));

  await click(page, 'main-menu-continue');
  await chronicleRaised(page);
  const { chronicle: launched } = await heldSave(page);
  if (launched === undefined) throw new Error('Start game kept no chronicle');
  const { chronicle, civilization } = launched;
  expect({ age: chronicle.age, region: chronicle.region, civilization }).toEqual(
    openingChoices(CATALOGUE, freshCampaign(CATALOGUE)),
  );
  expect(onSettlePhase(chronicle)).toBe(true);

  expect(problems).toEqual([]);
});

test('on a campaign that has learned a technology and a save holding no chronicle, Continue stands greyed, reading its word alone in its middle, and a press on it opens nothing', async ({
  page,
}) => {
  const problems = watch(page);
  await readNames(page);
  await plantCampaign(page, learnedCampaign());

  await page.goto('/');
  await mainMenuShown(page);
  const seen = await readings(page, [
    'main-menu-continue',
    'main-menu-continue-label',
    'main-menu-continue-line',
  ]);
  expect(seen('main-menu-continue-label').text).toBe(text('launch.continue'));
  expect(seen('main-menu-continue-label').ink).toBe(css(LOOK.greyedButtonInk));
  expect(seen('main-menu-continue-line').standing).toBe(false);
  expect(pieceWornOf(seen('main-menu-continue'))).toEqual({ piece: 'steel' });
  expect(seen('main-menu-continue').tint).toBe(darkeningOf(LOOK.greyedButton));
  expect(seen('main-menu-continue-label').onScreen.y).toBeCloseTo(
    seen('main-menu-continue').onScreen.y,
    0,
  );

  await click(page, 'main-menu-continue');
  await rested(page);
  expect(await running(page, ['main-menu', 'ui'])).toEqual([true, false]);

  expect(problems).toEqual([]);
});

/** Where the main menu's picture stands on the page. */
async function pictureOnPage(page: Page): Promise<Frame> {
  return (await readings(page, [PICTURE]))(PICTURE).boundsOnScreen;
}

test('the main menu opens on its picture standing where its slide starts, its middle right of the design’s; with Ambient animation turned on in Settings over the main menu the picture slides east, turned off it stands where it stood, and turned on again it slides on from there', async ({
  page,
}) => {
  const problems = watch(page);
  await plantEntry(page, AMBIENT_ANIMATION_ENTRY, serialiseSwitch(false));
  await readNames(page);

  await page.setViewportSize(DESIGN_WINDOW);
  await page.goto('/');
  await mainMenuShown(page);
  const start = await pictureOnPage(page);
  expect(start.x + start.width / 2).toBeCloseTo(
    DESIGN_WINDOW.width / 2 + MAIN_MENU_PICTURE.startsRight,
    3,
  );
  expect(start.y + start.height / 2).toBeCloseTo(DESIGN_WINDOW.height / 2, 3);

  await click(page, 'main-menu-settings');
  await expect.poll(() => standing(page, 'settings')).toBe(true);
  await rested(page);
  await click(page, 'settings-graphics');
  await expect.poll(() => standing(page, 'graphics')).toBe(true);
  await rested(page);
  await click(page, AMBIENT_ANIMATION_ROW);
  await expect.poll(async () => (await pictureOnPage(page)).x).toBeLessThan(start.x - 1);

  await click(page, AMBIENT_ANIMATION_ROW);
  await rested(page);
  const stood = (await pictureOnPage(page)).x;
  await reacted(page);
  expect((await pictureOnPage(page)).x).toBe(stood);

  await click(page, AMBIENT_ANIMATION_ROW);
  const slidOn: number[] = [];
  await expect
    .poll(async () => {
      const { x } = await pictureOnPage(page);
      slidOn.push(x);
      return x;
    })
    .toBeLessThan(stood);
  expect(Math.max(...slidOn)).toBeLessThanOrEqual(stood);

  expect(problems).toEqual([]);
});

test('on a window wider or taller than the design the picture and its wash reach the window’s edges, on the wider window at both ends of the picture’s way, the block keeping the design’s place, and the scrim Manage Save rises on covers the whole window', async ({
  page,
}) => {
  const problems = watch(page);
  await clockInstalled(page);
  await readNames(page);
  const parts = [PICTURE, 'main-menu-wash', 'main-menu-panel'];
  const wider = { width: 1920, height: DESIGN_WINDOW.height };
  const taller = { width: DESIGN_WINDOW.width, height: 800 };

  await page.setViewportSize(DESIGN_WINDOW);
  await page.goto('/');
  await mainMenuShown(page);
  const was = (await readings(page, parts))('main-menu-panel').boundsOnScreen;
  await heldClock(page);

  /** Where the picture stands, once it, its wash and the main menu reach the window's edges and the block keeps the design's place. */
  const covering = async (window: { width: number; height: number }): Promise<Frame> => {
    const seen = await readings(page, parts);
    expectCovering(seen(PICTURE).boundsOnScreen, window);
    expectCovering(seen('main-menu-wash').boundsOnScreen, window);
    expectCovering((await cameraCuts(page))['main-menu'], window);
    const panel = seen('main-menu-panel').boundsOnScreen;
    expect(panel.x - was.x).toBeCloseTo((window.width - DESIGN_WINDOW.width) / 2, 3);
    expect(panel.y - was.y).toBeCloseTo((window.height - DESIGN_WINDOW.height) / 2, 3);
    expect(panel.width).toBeCloseTo(was.width, 3);
    return seen(PICTURE).boundsOnScreen;
  };

  await resizedOnHeldClock(page, wider);
  const west = await covering(wider);
  expect(west.x).toBeCloseTo(0, 3);
  const unit = west.width / (MAIN_MENU_PICTURE.width * MAIN_MENU_PICTURE.unitsPerPixel);
  const length = (west.width - wider.width) / unit;
  await clockAhead(
    page,
    1000 * slideTimeAt(MAIN_MENU_SLIDE, length, { along: length, east: true }),
  );
  const east = await covering(wider);
  expect(east.x + east.width).toBeCloseTo(wider.width, 1);

  await resizedOnHeldClock(page, taller);
  await covering(taller);

  await page.clock.resume();
  await resizedTo(page, wider);
  await click(page, 'main-menu-manage-save');
  await expect.poll(() => standing(page, 'manage-save')).toBe(true);
  await rested(page);
  expectCovering(await scrimOnPage(page, 'menu'), wider);

  expect(problems).toEqual([]);
});

test('the main menu hears no key: the back key does nothing on it, and the console answers seed as no entry', async ({
  page,
}) => {
  const problems = watch(page);
  await readNames(page);

  await page.goto('/');
  await mainMenuShown(page);
  await page.keyboard.press('Escape');
  await rested(page);
  expect(await running(page, ['main-menu'])).toEqual([true]);
  expect(await standing(page, 'menu')).toBe(false);

  await consoleKey(page);
  await enter(page, 'seed');
  expect((await consoleLines(page)).filter((line) => line !== '')).toEqual([
    '> seed',
    text('console.no-entry', { line: 'seed' }),
    '> ',
  ]);

  expect(problems).toEqual([]);
});

test('on a save holding a chronicle Continue stands in the gold, reads the chronicle’s turn under its word, and opens it where it stood', async ({
  page,
}) => {
  const problems = watch(page);
  const saved = settledOn(1);
  await plantSaved(page, saved);

  await page.goto('/');
  await mainMenuShown(page);
  const seen = await readings(page, [
    'main-menu-continue',
    'main-menu-continue-label',
    'main-menu-continue-line',
  ]);
  expect(pieceWornOf(seen('main-menu-continue'))).toEqual({ piece: 'gold', look: 'normal' });
  expect(seen('main-menu-continue').tint).toBeUndefined();
  expect(seen('main-menu-continue-label').text).toBe(text('launch.continue'));
  expect(seen('main-menu-continue-label').ink).toBe(css(LOOK.metalInk));
  expect(seen('main-menu-continue-line').text).toBe(text('chronicle.turn', { turn: saved.turn }));
  expect(seen('main-menu-continue-line').onScreen.y).toBeGreaterThan(
    seen('main-menu-continue-label').onScreen.y,
  );

  await click(page, 'main-menu-continue');
  await page.waitForFunction(() => window.game?.scene.isActive('ui') === true);
  await expect.poll(() => standing(page, 'capstone')).toBe(true);
  expect(await chronicleOf(page)).toEqual(saved);

  expect(problems).toEqual([]);
});

test('Campaign, Chronicle and Collection each open their screen, and the back key leaves each for the main menu', async ({
  page,
}) => {
  const problems = watch(page);
  await readNames(page);
  await plantCampaign(page, tutoredCampaign());

  await page.goto('/');
  for (const entry of ENTRIES) {
    await fromMainMenu(page, entry);
    await page.keyboard.press('Escape');
    await mainMenuShown(page);
    expect(await running(page, [entry])).toEqual([false]);
    expect(await standing(page, 'menu')).toBe(false);
  }

  expect(problems).toEqual([]);
});

test('Manage Save, Settings and Credits open their windows over the main menu, each closing back onto it by Back, by the back key and by a press on the scrim, Controls stepping back to Settings', async ({
  page,
}) => {
  const problems = watch(page);
  await readNames(page);

  await page.goto('/');
  await mainMenuShown(page);

  /** The window the main menu's button of that name opens, standing over it. */
  const opened = async (window: string): Promise<void> => {
    await click(page, `main-menu-${window}`);
    await expect.poll(() => standing(page, window)).toBe(true);
    await rested(page);
  };
  /** The main menu standing alone once the window has closed. */
  const closedOnto = async (window: string): Promise<void> => {
    await expect.poll(() => standing(page, window)).toBe(false);
    expect(await standing(page, 'menu')).toBe(false);
    expect(await running(page, ['main-menu'])).toEqual([true]);
    await rested(page);
  };

  await opened('manage-save');
  await click(page, 'manage-save-back');
  await closedOnto('manage-save');

  await opened('settings');
  await click(page, 'settings-controls');
  await expect.poll(() => standing(page, 'controls')).toBe(true);
  await page.keyboard.press('Escape');
  await expect.poll(() => standing(page, 'settings')).toBe(true);
  await page.keyboard.press('Escape');
  await closedOnto('settings');

  await opened('credits');
  // The canvas's top left corner stands under the scrim, clear of the window's box.
  const canvas = await canvasOf(page);
  await page.mouse.click(canvas.left + 20, canvas.top + 20);
  await closedOnto('credits');

  expect(problems).toEqual([]);
});

test('the menu’s Main menu over a chronicle opens the main menu, the chronicle still in the save and Continue reading it', async ({
  page,
}) => {
  const problems = watch(page);
  const saved = settledOn(1);

  await openSaved(page, saved);
  await click(page, 'menu-button');
  await expect.poll(() => standing(page, 'menu')).toBe(true);
  await rested(page);
  await click(page, 'menu-main-menu');
  await mainMenuShown(page);

  expect(await running(page, ['ui', 'map'])).toEqual([false, false]);
  expect(await standing(page, 'menu')).toBe(false);
  expect((await heldSave(page)).chronicle?.chronicle).toEqual(saved);
  expect(await textOf(page, 'main-menu-continue-line')).toBe(
    text('chronicle.turn', { turn: saved.turn }),
  );

  expect(problems).toEqual([]);
});
