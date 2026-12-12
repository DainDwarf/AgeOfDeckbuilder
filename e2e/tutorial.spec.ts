import { expect, type Page } from '@playwright/test';
import { CATALOGUE } from '../src/content/catalogue';
import { tutorialSeen, tutorialsForgotten, tutorialsTurned } from '../src/rules/campaign';
import { reckoned } from '../src/rules/chronicle';
import { claimable, claimWaiting } from '../src/rules/city';
import { tileKey } from '../src/rules/map';
import { RESOURCES } from '../src/rules/resources';
import { freshCampaign } from '../src/rules/save';
import { onSettlePhase } from '../src/rules/state';
import { css, darkeningOf, LOOK } from '../src/ui/look';
import { text } from '../src/ui/text';
import {
  canvasOf,
  capstoneClosed,
  claimMarked,
  click,
  cultureGained,
  dealMinimized,
  type Frame,
  firstDealtAlone,
  heldSave,
  hungry,
  inCityMode,
  inside,
  intoSettings,
  launchedAs,
  mainMenuOver,
  mainMenuThenContinue,
  onScreen,
  openedOnCapstone,
  openSaved,
  pieceWornOf,
  playerCityTile,
  pressContinue,
  pressed,
  type Reading,
  readings,
  rested,
  settledOn,
  standing,
  textOf,
  tutoredCampaign,
  watch,
} from './chronicle-screen';
import { test } from './shared-page';

/** The event the minimized window stands. */
const LEAN_SEASON = 'lean-season';

/** What the tutorial reads: its name, which paragraph it stands on of how many, the paragraph, and its button. */
type TutorialRead = { name?: string; place?: string; paragraph?: string; button?: string };

/** What the tutorial standing reads, where its panel stands on the page, and what the things named read. */
async function tutorialBeside(
  page: Page,
  things: readonly string[],
): Promise<{ read: TutorialRead; panel: Frame; thing: (name: string) => Reading }> {
  const seen = await readings(page, [
    'tutorial-name',
    'tutorial-place',
    'tutorial-paragraph',
    'tutorial-button-label',
    'tutorial-panel',
    ...things,
  ]);
  return {
    read: {
      name: seen('tutorial-name').text,
      place: seen('tutorial-place').text,
      paragraph: seen('tutorial-paragraph').text,
      button: seen('tutorial-button-label').text,
    },
    panel: seen('tutorial-panel').boundsOnScreen,
    thing: seen,
  };
}

/** The tutorial waited for until it reads that, then read once a frame has been drawn. */
async function tutorialReading(
  page: Page,
  read: TutorialRead,
  things: readonly string[],
): ReturnType<typeof tutorialBeside> {
  await expect.poll(async () => (await tutorialBeside(page, [])).read).toEqual(read);
  await rested(page);
  return tutorialBeside(page, things);
}

test('on a new campaign the capstone’s window closes onto the settle phase’s tutorial, a paragraph at a time beside what it talks about, which no press on the scrim moves; Got it takes it down for good, kept seen in the save', async ({
  page,
}) => {
  const problems = watch(page);
  const campaign = freshCampaign(CATALOGUE);
  const opened = launchedAs(1, campaign);
  expect(onSettlePhase(opened)).toBe(true);
  expect(campaign.tutorialsSeen).toEqual([]);

  await openedOnCapstone(page, opened, campaign);
  expect(await standing(page, 'tutorial')).toBe(false);
  await capstoneClosed(page);
  await expect.poll(() => standing(page, 'tutorial')).toBe(true);
  await rested(page);

  const first = await tutorialBeside(page, ['settle-phase-panel']);
  expect(first.read).toEqual({
    name: text('settle-panel.name'),
    place: text('tutorial.place', { at: 1, of: 3 }),
    paragraph: text('tutorial.settle-phase.opens'),
    button: text('tutorial.next'),
  });
  const panel = first.thing('settle-phase-panel').boundsOnScreen;
  expect(first.panel.y).toBeGreaterThan(panel.y + panel.height);

  const canvas = await canvasOf(page);
  await page.mouse.click(canvas.left + 20, canvas.top + 20);
  await rested(page);
  await page.mouse.click(canvas.left + 20, canvas.top + 20, { button: 'right' });
  await rested(page);
  const lit = await onScreen(page, 'settle-phase-name');
  await page.mouse.click(lit.x, lit.y);
  await rested(page);
  expect((await tutorialBeside(page, [])).read).toEqual(first.read);
  expect(await standing(page, 'menu')).toBe(false);

  await page.keyboard.press('Escape');
  const second = await tutorialReading(
    page,
    {
      ...first.read,
      place: text('tutorial.place', { at: 2, of: 3 }),
      paragraph: text('tutorial.settle-phase.hand'),
    },
    ['hand-0'],
  );
  expect(second.panel.y + second.panel.height).toBeLessThan(
    second.thing('hand-0').boundsOnScreen.y,
  );
  expect(await standing(page, 'menu')).toBe(false);

  await click(page, 'tutorial-button');
  const third = await tutorialReading(
    page,
    {
      ...first.read,
      place: text('tutorial.place', { at: 3, of: 3 }),
      paragraph: text('tutorial.settle-phase.end'),
      button: text('tutorial.got-it'),
    },
    ['end-turn'],
  );
  expect(third.panel.y + third.panel.height).toBeLessThan(third.thing('end-turn').boundsOnScreen.y);

  await click(page, 'tutorial-button');
  await expect.poll(() => standing(page, 'tutorial')).toBe(false);
  await expect
    .poll(async () => (await heldSave(page)).campaign)
    .toEqual(tutorialSeen(campaign, 'settle-phase'));
  await rested(page);
  const card = await onScreen(page, 'hand-0');
  await page.mouse.click(card.x, card.y, { button: 'right' });
  await expect.poll(() => standing(page, 'inspection')).toBe(true);

  await openedOnCapstone(page, opened, tutorialSeen(campaign, 'settle-phase'));
  await capstoneClosed(page);
  await rested(page);
  expect(await standing(page, 'tutorial')).toBe(false);

  expect(problems).toEqual([]);
});

/** Gameplay pressed on Settings standing, and the window waited for. */
async function intoGameplay(page: Page): Promise<void> {
  await click(page, 'settings-gameplay');
  await expect.poll(() => standing(page, 'gameplay')).toBe(true);
  await rested(page);
}

/** The capstone's window the chronicle just opened stands under, closed. */
async function pastCapstone(page: Page): Promise<void> {
  await expect.poll(() => standing(page, 'capstone')).toBe(true);
  await rested(page);
  await capstoneClosed(page);
}

test('Settings lists Gameplay third, its Tutorials row reading On over Reset tutorials and Back; Reset tutorials forgets the tutorials seen and stands greyed, reacting to no press; the row turned Off keeps the settle phase’s tutorial down as the capstone’s window closes, unseen, and turned On again the next opening raises it', async ({
  page,
}) => {
  const problems = watch(page);
  const campaign = tutorialSeen(freshCampaign(CATALOGUE), 'settle-phase');
  const opened = launchedAs(1, campaign);
  const row = 'gameplay-tutorials';
  const reset = 'gameplay-reset-tutorials';

  await mainMenuOver(page, opened, campaign);
  await click(page, 'main-menu-settings');
  await expect.poll(() => standing(page, 'settings')).toBe(true);
  await rested(page);
  const listed = ['settings-controls', 'settings-graphics', 'settings-gameplay'];
  const settings = await readings(page, [...listed, 'settings-gameplay-label']);
  const downward = listed.map((name) => settings(name).onScreen.y);
  expect(downward).toEqual([...downward].sort((one, other) => one - other));
  expect(settings('settings-gameplay-label').text).toBe(text('menu.gameplay'));

  await intoGameplay(page);
  const gameplay = await readings(page, [
    'gameplay-title',
    row,
    `${row}-label`,
    reset,
    `${reset}-label`,
    'gameplay-back',
  ]);
  expect(gameplay('gameplay-title').text).toBe(text('menu.gameplay'));
  expect(gameplay(`${row}-label`).text).toBe(text('graphics.on'));
  expect(gameplay(`${reset}-label`).text).toBe(text('gameplay.reset-tutorials'));
  expect(gameplay(`${reset}-label`).ink).toBe(css(LOOK.metalInk));
  expect(pieceWornOf(gameplay(reset))).toEqual({ piece: 'silver', look: 'normal' });
  expect(gameplay(reset).tint).toBeUndefined();
  const stacked = [row, reset, 'gameplay-back'].map((name) => gameplay(name).onScreen.y);
  expect(stacked).toEqual([...stacked].sort((one, other) => one - other));

  const forgotten = await pressed(page, reset, campaign, tutorialsForgotten);
  const greyed = await readings(page, [reset, `${reset}-label`]);
  expect(pieceWornOf(greyed(reset))).toEqual({ piece: 'steel' });
  expect(greyed(reset).tint).toBe(darkeningOf(LOOK.greyedButton));
  expect(greyed(`${reset}-label`).ink).toBe(css(LOOK.greyedButtonInk));
  await click(page, reset);
  await rested(page);
  expect(await standing(page, 'gameplay')).toBe(true);
  expect((await heldSave(page)).campaign).toEqual(forgotten);

  const off = await pressed(page, row, forgotten, tutorialsTurned);
  expect(await textOf(page, `${row}-label`)).toBe(text('graphics.off'));
  await page.keyboard.press('Escape');
  await expect.poll(() => standing(page, 'settings')).toBe(true);
  await page.keyboard.press('Escape');
  await expect.poll(() => standing(page, 'settings')).toBe(false);

  await pressContinue(page);
  await pastCapstone(page);
  expect(await standing(page, 'tutorial')).toBe(false);
  expect((await heldSave(page)).campaign).toEqual(off);

  await intoSettings(page);
  await intoGameplay(page);
  await pressed(page, row, off, tutorialsTurned);
  expect(await textOf(page, `${row}-label`)).toBe(text('graphics.on'));
  await page.keyboard.press('Escape');
  await expect.poll(() => standing(page, 'settings')).toBe(true);
  await page.keyboard.press('Escape');
  await expect.poll(() => standing(page, 'menu')).toBe(true);
  await mainMenuThenContinue(page);
  await pastCapstone(page);
  await expect.poll(() => standing(page, 'tutorial')).toBe(true);

  expect(problems).toEqual([]);
});

test('city mode entered by culture’s reading raises City mode’s tutorial once it has come in, beside the panel, the city’s own tile and food’s reading on the panel in turn, the claim staying aimed under it; Got it keeps it seen in the save, and the mode entered again raises none', async ({
  page,
}) => {
  const problems = watch(page);
  const campaign = tutoredCampaign(['city-mode']);
  const opened = settledOn(1, [], campaign);
  const city = `tile-${tileKey(playerCityTile(opened))}`;
  const claims = claimable(CATALOGUE, opened, 'player').map(tileKey).sort();
  expect(claims.length).toBeGreaterThan(0);

  await openSaved(page, opened, campaign);
  expect(await standing(page, 'tutorial')).toBe(false);
  await click(page, 'reading-culture');
  await expect.poll(() => standing(page, 'tutorial')).toBe(true);
  expect(await inCityMode(page)).toBe(true);
  await rested(page);

  const first = await tutorialBeside(page, ['city-mode-panel']);
  expect(first.read).toEqual({
    name: text('tutorial.city-mode.name'),
    place: text('tutorial.place', { at: 1, of: 3 }),
    paragraph: text('tutorial.city-mode.panel'),
    button: text('tutorial.next'),
  });
  const panel = first.thing('city-mode-panel').boundsOnScreen;
  expect(first.panel.y).toBeGreaterThan(panel.y + panel.height);

  await click(page, 'tutorial-button');
  const second = await tutorialReading(
    page,
    {
      ...first.read,
      place: text('tutorial.place', { at: 2, of: 3 }),
      paragraph: text('tutorial.city-mode.tile'),
    },
    [city],
  );
  expect(inside(second.thing(city).onScreen, second.panel)).toBe(false);

  await click(page, 'tutorial-button');
  const third = await tutorialReading(
    page,
    {
      ...first.read,
      place: text('tutorial.place', { at: 3, of: 3 }),
      paragraph: text('tutorial.city-mode.food'),
      button: text('tutorial.got-it'),
    },
    ['city-mode-food'],
  );
  const food = third.thing('city-mode-food').boundsOnScreen;
  expect(third.panel.y).toBeGreaterThan(food.y + food.height);

  await click(page, 'tutorial-button');
  await expect.poll(() => standing(page, 'tutorial')).toBe(false);
  await expect
    .poll(async () => (await heldSave(page)).campaign)
    .toEqual(tutorialSeen(campaign, 'city-mode'));
  expect(await claimMarked(page)).toEqual(claims);

  await page.keyboard.press('c');
  await expect.poll(() => inCityMode(page)).toBe(false);
  await page.keyboard.press('c');
  await expect.poll(() => inCityMode(page)).toBe(true);
  await rested(page);
  expect(await standing(page, 'tutorial')).toBe(false);

  expect(problems).toEqual([]);
});

test('under the deal window minimized, city mode entered raises City mode’s tutorial over it, and the window stands minimized once Got it closes it', async ({
  page,
}) => {
  const problems = watch(page);
  const campaign = tutoredCampaign(['city-mode']);
  const dealt = firstDealtAlone(LEAN_SEASON, campaign);

  await openSaved(page, dealt, campaign);
  await dealMinimized(page);
  await page.keyboard.press('c');
  await expect.poll(() => standing(page, 'tutorial')).toBe(true);
  for (const at of [1, 2, 3]) {
    await expect
      .poll(async () => (await tutorialBeside(page, [])).read.place)
      .toBe(text('tutorial.place', { at, of: 3 }));
    await rested(page);
    await click(page, 'tutorial-button');
  }
  await expect.poll(() => standing(page, 'tutorial')).toBe(false);
  await rested(page);
  const read = await readings(page, ['minimized-deal-ribbon', 'deal']);
  expect([read('minimized-deal-ribbon').standing, read('deal').standing]).toEqual([true, false]);
  expect(await inCityMode(page)).toBe(true);

  expect(problems).toEqual([]);
});

test('a chronicle opened with the claim waiting and a stock on its pill raises the claim’s tutorial, beside culture’s reading on the resource bar and then the tiles the city may claim, and once it is closed the stock’s, beside the reading on its pill and then idle’s; both kept seen in the save', async ({
  page,
}) => {
  const problems = watch(page);
  const campaign = tutoredCampaign(['claim', 'stock']);
  const opened = cultureGained(hungry());
  expect(claimWaiting(CATALOGUE, opened)).toBe(true);
  const taken = reckoned(CATALOGUE, opened)?.pastNothing ?? new Set();
  const pill = RESOURCES.find((resource) => taken.has(resource));
  if (pill === undefined) throw new Error('no stock of the chronicle stands on its pill');
  const tiles = claimable(CATALOGUE, opened, 'player').map((tile) => `tile-${tileKey(tile)}`);

  await openedOnCapstone(page, opened, campaign);
  expect(await standing(page, 'tutorial')).toBe(false);
  await capstoneClosed(page);
  await expect.poll(() => standing(page, 'tutorial')).toBe(true);
  await rested(page);

  const culture = await tutorialBeside(page, ['reading-culture']);
  expect(culture.read).toEqual({
    name: text('tutorial.claim.name'),
    place: text('tutorial.place', { at: 1, of: 2 }),
    paragraph: text('tutorial.claim.culture'),
    button: text('tutorial.next'),
  });
  const reading = culture.thing('reading-culture').boundsOnScreen;
  expect(culture.panel.y).toBeGreaterThan(reading.y + reading.height);

  await click(page, 'tutorial-button');
  const claimed = await tutorialReading(
    page,
    {
      ...culture.read,
      place: text('tutorial.place', { at: 2, of: 2 }),
      paragraph: text('tutorial.claim.tiles'),
      button: text('tutorial.got-it'),
    },
    tiles,
  );
  expect(tiles.filter((tile) => inside(claimed.thing(tile).onScreen, claimed.panel))).toEqual([]);

  await click(page, 'tutorial-button');
  const stock = await tutorialReading(
    page,
    {
      name: text('tutorial.stock.name'),
      place: text('tutorial.place', { at: 1, of: 2 }),
      paragraph: text('tutorial.stock.pill'),
      button: text('tutorial.next'),
    },
    [`reading-${pill}`],
  );
  const onPill = stock.thing(`reading-${pill}`).boundsOnScreen;
  expect(stock.panel.y).toBeGreaterThan(onPill.y + onPill.height);

  await click(page, 'tutorial-button');
  const idle = await tutorialReading(
    page,
    {
      ...stock.read,
      place: text('tutorial.place', { at: 2, of: 2 }),
      paragraph: text('tutorial.stock.idle'),
      button: text('tutorial.got-it'),
    },
    ['reading-idle'],
  );
  const idleReading = idle.thing('reading-idle').boundsOnScreen;
  expect(idle.panel.y).toBeGreaterThan(idleReading.y + idleReading.height);

  await click(page, 'tutorial-button');
  await expect.poll(() => standing(page, 'tutorial')).toBe(false);
  await expect
    .poll(async () => (await heldSave(page)).campaign)
    .toEqual(tutorialSeen(tutorialSeen(campaign, 'claim'), 'stock'));

  expect(problems).toEqual([]);
});
