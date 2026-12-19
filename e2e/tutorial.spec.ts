import { expect, type Page, test } from '@playwright/test';
import { CATALOGUE } from '../src/content/catalogue';
import {
  available,
  type Campaign,
  everyTutorialSeen,
  learningsShown,
  openingChoices,
  paidInto,
  type Tutorial,
  tutorialSeen,
  tutorialsForgotten,
} from '../src/rules/campaign';
import { ageOf } from '../src/rules/catalogue';
import { apply, outcome, reckoned } from '../src/rules/chronicle';
import { claimable, claimWaiting, warDeclared } from '../src/rules/city';
import { enemyEntering, preparedAs } from '../src/rules/enemies';
import { distance, type TileCoords, tileAt, tileKey } from '../src/rules/map';
import { CORE_RESOURCES, RESOURCES } from '../src/rules/resources';
import { freshCampaign } from '../src/rules/save';
import { offered } from '../src/rules/schedule';
import { chartedAt, inSight, tilesInFog } from '../src/rules/sight';
import { type Chronicle, dealWaiting, onSettlePhase } from '../src/rules/state';
import { unitAt } from '../src/rules/units';
import { glyphFileOf } from '../src/ui/cast';
import { stacksOf } from '../src/ui/collection-layout';
import { dealtAnswerTexts } from '../src/ui/event-text';
import { css, darkeningOf, LOOK } from '../src/ui/look';
import { buildingName, cardName, text, unitName } from '../src/ui/text';
import {
  chartedAs,
  enemiesInSight,
  firstInHand,
  firstNamingChallenge,
  firstTrophyDealt,
  nearestFirst,
  nearestPrepared,
  type TutoredKind,
} from '../src/ui/tutorials-met';
import {
  beforeTheLanding,
  campBuiltBeside,
  campKind,
  canvasOf,
  capstoneClosed,
  changeOver,
  chronicleOf,
  civilizationBrowsed,
  claimMarked,
  click,
  cultureGained,
  cursorOverCanvas,
  dealMinimized,
  dragOutOfFrame,
  endedTurn,
  type Frame,
  firstAdmitted,
  firstDealtAlone,
  firstSeed,
  freeGround,
  fromMainMenu,
  hazardsAdded,
  heldSave,
  hungry,
  inCityMode,
  inside,
  intoSettings,
  kindLabelOnScreen,
  landed,
  launchedAs,
  launchedFromScreen,
  mainMenuOver,
  mainMenuShown,
  mainMenuThenContinue,
  mapFrame,
  medallion,
  neutralCampaign,
  onDesignedSpeed,
  onScreen,
  openCollection,
  openedOnCapstone,
  openLaunch,
  openSaved,
  PAST_REST,
  paidWin,
  payoutHeld,
  payoutLetGo,
  pieceWorn,
  pieceWornOf,
  pilePressed,
  playerCityTile,
  playersOf,
  playTheWin,
  pressContinue,
  pressed,
  type Reading,
  reading,
  readings,
  rested,
  restedOnDeal,
  ringedLitAndInspecting,
  ringedTile,
  screenOpened,
  seedOneFreed,
  settledOn,
  settlingOn,
  sitesOf,
  standing,
  stoppedTurn,
  summaryRead,
  take,
  tileOnScreen,
  tooltipUp,
  treeStands,
  tutoredAs,
  tutoredCampaign,
  unitEntered,
  victoryShown,
  WARRIOR,
  waitGameClock,
  watch,
  wonCampaign,
} from './chronicle-screen';

/** The event the minimized window stands. */
const LEAN_SEASON = 'lean-season';

/** An event dealing an answer whose text names a challenge. */
const STRANGERS = 'strangers';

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

const SKIP = 'gameplay-skip-tutorials';
const RESET = 'gameplay-reset-tutorials';

/** How a button of a window stands live: the kit's silver, untinted, its label in the metal's ink. */
const LIVE = {
  worn: { piece: 'silver', look: 'normal' },
  tint: undefined,
  ink: css(LOOK.metalInk),
};

/** How a button of a window stands greyed: the kit's steel, darkened, its label in the greyed ink. */
const GREYED = {
  worn: { piece: 'steel' },
  tint: darkeningOf(LOOK.greyedButton),
  ink: css(LOOK.greyedButtonInk),
};

/** How Skip tutorials and Reset tutorials stand, in that order, in one question to the page. */
async function tutorialButtons(page: Page) {
  const read = await readings(page, [SKIP, `${SKIP}-label`, RESET, `${RESET}-label`]);
  return [SKIP, RESET].map((name) => ({
    worn: pieceWornOf(read(name)),
    tint: read(name).tint,
    ink: read(`${name}-label`).ink,
  }));
}

test('Settings lists Gameplay last, Skip tutorials over Reset tutorials and Back, both live while one tutorial is seen; Skip tutorials marks every tutorial seen and stands greyed, reacting to no press, and the capstone’s window closes onto no settle phase’s tutorial; Reset tutorials forgets them all and stands greyed, Skip tutorials live again, and the next opening raises the settle phase’s tutorial', async ({
  page,
}) => {
  const problems = watch(page);
  const campaign = tutorialSeen(freshCampaign(CATALOGUE), 'city-mode');
  const opened = launchedAs(1, campaign);

  await mainMenuOver(page, opened, campaign);
  await click(page, 'main-menu-settings');
  await expect.poll(() => standing(page, 'settings')).toBe(true);
  await rested(page);
  const listed = ['settings-controls', 'settings-graphics', 'settings-sound', 'settings-gameplay'];
  const settings = await readings(page, [...listed, 'settings-gameplay-label']);
  const downward = listed.map((name) => settings(name).onScreen.y);
  expect(downward).toEqual([...downward].sort((one, other) => one - other));
  expect(settings('settings-gameplay-label').text).toBe(text('menu.gameplay'));

  await intoGameplay(page);
  const gameplay = await readings(page, [
    'gameplay-title',
    `${SKIP}-label`,
    `${RESET}-label`,
    SKIP,
    RESET,
    'gameplay-back',
  ]);
  expect(gameplay('gameplay-title').text).toBe(text('menu.gameplay'));
  expect(gameplay(`${SKIP}-label`).text).toBe(text('gameplay.skip-tutorials'));
  expect(gameplay(`${RESET}-label`).text).toBe(text('gameplay.reset-tutorials'));
  const stacked = [SKIP, RESET, 'gameplay-back'].map((name) => gameplay(name).onScreen.y);
  expect(stacked).toEqual([...stacked].sort((one, other) => one - other));
  expect(await tutorialButtons(page)).toEqual([LIVE, LIVE]);

  const skipped = await pressed(page, SKIP, campaign, everyTutorialSeen);
  expect(await tutorialButtons(page)).toEqual([GREYED, LIVE]);
  await click(page, SKIP);
  await rested(page);
  expect(await standing(page, 'gameplay')).toBe(true);
  expect((await heldSave(page)).campaign).toEqual(skipped);
  await page.keyboard.press('Escape');
  await expect.poll(() => standing(page, 'settings')).toBe(true);
  await page.keyboard.press('Escape');
  await expect.poll(() => standing(page, 'settings')).toBe(false);

  await pressContinue(page);
  await pastCapstone(page);
  await rested(page);
  expect(await standing(page, 'tutorial')).toBe(false);
  expect((await heldSave(page)).campaign).toEqual(skipped);

  await intoSettings(page);
  await intoGameplay(page);
  await pressed(page, RESET, skipped, tutorialsForgotten);
  expect(await tutorialButtons(page)).toEqual([LIVE, GREYED]);
  await page.keyboard.press('Escape');
  await expect.poll(() => standing(page, 'settings')).toBe(true);
  await page.keyboard.press('Escape');
  await expect.poll(() => standing(page, 'menu')).toBe(true);
  await mainMenuThenContinue(page);
  await pastCapstone(page);
  await expect
    .poll(async () => (await tutorialBeside(page, [])).read.name)
    .toBe(text('settle-panel.name'));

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

/** The settle card that enters the city's first worker on its tile. */
const FIRST_WORKER = 'first-worker';

/** The name the hand gives the first card of that kind it holds. */
function firstOfKind(chronicle: Chronicle, kind: TutoredKind): string {
  const card = firstInHand(CATALOGUE, chronicle, kind);
  if (card === undefined) throw new Error(`the hand holds no ${kind} card`);
  return `hand-${chronicle.hand.indexOf(card)}`;
}

/** Whether the chronicle's hand holds a card of each kind, and no deal stands on it. */
function dealsNoneHolding(chronicle: Chronicle, kinds: readonly TutoredKind[]): boolean {
  return (
    !dealWaiting(chronicle) &&
    kinds.every((kind) => firstInHand(CATALOGUE, chronicle, kind) !== undefined)
  );
}

test('a unit of the player’s selected on turn 1 raises the unit’s tutorial, beside the unit and then move’s and action’s readings on the summary; Got it leaves the unit selected, lighting where it goes, and keeps the tutorial seen in the save; a unit selected on the settle phase raises none', async ({
  page,
}) => {
  const problems = watch(page);
  const campaign = tutoredCampaign(['unit']);
  const seed = firstSeed('settles its first worker onto a turn 1 that deals nothing', (tried) =>
    dealWaiting(settledOn(tried, [FIRST_WORKER], campaign)) ? undefined : tried,
  );
  const settling = settlingOn(seed, [FIRST_WORKER], campaign);
  const settled = settledOn(seed, [FIRST_WORKER], campaign);
  const [worker] = playersOf(settled);
  const city = tileKey(playerCityTile(settled));
  expect(onSettlePhase(settling)).toBe(true);
  expect(playersOf(settling).map(({ tile }) => tileKey(tile))).toEqual([city]);
  expect(tileKey(worker.tile)).toBe(city);
  const unitRead = unitName(worker.stats.type);

  await openSaved(page, settling, campaign);
  await click(page, `tile-${city}`);
  await expect.poll(async () => (await summaryRead(page))?.name).toBe(unitRead);
  await rested(page);
  expect(await standing(page, 'tutorial')).toBe(false);

  await openSaved(page, settled, campaign);
  await click(page, `tile-${city}`);
  await expect.poll(() => standing(page, 'tutorial')).toBe(true);
  await rested(page);

  const first = await tutorialBeside(page, [`tile-${city}`]);
  expect(first.read).toEqual({
    name: text('tutorial.unit.name'),
    place: text('tutorial.place', { at: 1, of: 3 }),
    paragraph: text('tutorial.unit.selected'),
    button: text('tutorial.next'),
  });
  expect(inside(first.thing(`tile-${city}`).onScreen, first.panel)).toBe(false);

  await click(page, 'tutorial-button');
  const move = await tutorialReading(
    page,
    {
      ...first.read,
      place: text('tutorial.place', { at: 2, of: 3 }),
      paragraph: text('tutorial.unit.move'),
    },
    ['summary-move'],
  );
  const moveReading = move.thing('summary-move').boundsOnScreen;
  expect(move.panel.y).toBeGreaterThan(moveReading.y + moveReading.height);

  await click(page, 'tutorial-button');
  const action = await tutorialReading(
    page,
    {
      ...first.read,
      place: text('tutorial.place', { at: 3, of: 3 }),
      paragraph: text('tutorial.unit.action'),
      button: text('tutorial.got-it'),
    },
    ['summary-action'],
  );
  const actionReading = action.thing('summary-action').boundsOnScreen;
  expect(action.panel.y).toBeGreaterThan(actionReading.y + actionReading.height);

  await click(page, 'tutorial-button');
  await expect.poll(() => standing(page, 'tutorial')).toBe(false);
  await expect
    .poll(async () => (await heldSave(page)).campaign)
    .toEqual(tutorialSeen(campaign, 'unit'));
  const { ringed, lit } = await ringedLitAndInspecting(page);
  expect(ringed).toBe(city);
  expect(lit).toBeGreaterThan(0);
  expect((await summaryRead(page))?.name).toBe(unitRead);

  expect(problems).toEqual([]);
});

test('a unit of the player’s out of the frame selected by the units count raises the unit’s tutorial once the map stands centred on it, beside the unit', async ({
  page,
}) => {
  const problems = watch(page);
  const campaign = tutoredCampaign(['unit']);
  const opened = firstSeed(
    'settles onto a turn 1 that deals nothing, free ground for a warrior four tiles off the city',
    (seed) => {
      const settled = settledOn(seed, [], campaign);
      const [far] = freeGround(settled, WARRIOR, 4);
      if (dealWaiting(settled) || far === undefined) return undefined;
      return unitEntered(settled, { type: WARRIOR, faction: 'player', tile: far });
    },
  );
  const [warrior] = playersOf(opened);
  expect(playersOf(opened)).toHaveLength(1);
  const tile = `tile-${tileKey(warrior.tile)}`;

  await openSaved(page, opened, campaign);
  const frame = await mapFrame(page);
  await dragOutOfFrame(page, warrior.tile);
  expect(inside(await tileOnScreen(page, warrior.tile), frame)).toBe(false);

  await click(page, 'units-to-act');
  await expect.poll(() => standing(page, 'tutorial')).toBe(true);
  await rested(page);

  const raised = await tutorialBeside(page, [tile]);
  expect(raised.read).toEqual({
    name: text('tutorial.unit.name'),
    place: text('tutorial.place', { at: 1, of: 3 }),
    paragraph: text('tutorial.unit.selected'),
    button: text('tutorial.next'),
  });
  const unit = raised.thing(tile).onScreen;
  expect(
    Math.hypot(unit.x - (frame.x + frame.width / 2), unit.y - (frame.y + frame.height / 2)),
  ).toBeLessThan(unit.unit / 10);
  expect(inside(unit, raised.panel)).toBe(false);
  const across = raised.panel.x + raised.panel.width / 2 - unit.x;
  const down = raised.panel.y + raised.panel.height / 2 - unit.y;
  expect(Math.min(Math.abs(across), Math.abs(down))).toBeLessThan(1);

  expect(problems).toEqual([]);
});

test('a chronicle opened on turn 1 with a unit card and a worker action in hand raises the unit card’s tutorial and then the worker action’s, each card lifted out of the lane while its paragraph stands, whatever the pointer does, and back in it as the next is taken; beside idle’s reading, the exhaust pile and then the worker of the player’s in turn, both kept seen in the save', async ({
  page,
}) => {
  const problems = watch(page);
  const campaign = tutoredCampaign(['unit-card', 'worker-action']);
  const opened = firstSeed(
    'settles its first worker onto a turn 1 that deals nothing, a unit card and a worker action in hand',
    (seed) => {
      const settled = settledOn(seed, [FIRST_WORKER], campaign);
      return dealsNoneHolding(settled, ['unit', 'action']) ? settled : undefined;
    },
  );
  const unitCard = firstOfKind(opened, 'unit');
  const actionCard = firstOfKind(opened, 'action');
  const [worker] = playersOf(opened).filter(({ stats }) => stats.worker);
  const workerTile = `tile-${tileKey(worker.tile)}`;

  await openSaved(page, opened, campaign);
  await expect.poll(() => standing(page, 'tutorial')).toBe(true);
  await rested(page);

  const card = await tutorialBeside(page, [unitCard]);
  expect(card.read).toEqual({
    name: text('tutorial.unit-card.name'),
    place: text('tutorial.place', { at: 1, of: 3 }),
    paragraph: text('tutorial.unit-card.card'),
    button: text('tutorial.next'),
  });
  const lifted = card.thing(unitCard);
  expect(lifted.scale).toBe(LOOK.liftedCard);
  expect(card.panel.y + card.panel.height).toBeLessThan(lifted.boundsOnScreen.y);
  await page.mouse.move(lifted.onScreen.x, lifted.onScreen.y);
  await rested(page);
  const canvas = await canvasOf(page);
  await page.mouse.move(canvas.left + 20, canvas.top + 20);
  await rested(page);
  expect((await reading(page, unitCard)).scale).toBe(LOOK.liftedCard);

  await click(page, 'tutorial-button');
  const idle = await tutorialReading(
    page,
    {
      ...card.read,
      place: text('tutorial.place', { at: 2, of: 3 }),
      paragraph: text('tutorial.unit-card.idle'),
    },
    ['reading-idle', unitCard],
  );
  expect(idle.thing(unitCard).scale).toBe(1);
  const idleReading = idle.thing('reading-idle').boundsOnScreen;
  expect(idle.panel.y).toBeGreaterThan(idleReading.y + idleReading.height);

  await click(page, 'tutorial-button');
  const exhausted = await tutorialReading(
    page,
    {
      ...card.read,
      place: text('tutorial.place', { at: 3, of: 3 }),
      paragraph: text('tutorial.unit-card.exhausted'),
      button: text('tutorial.got-it'),
    },
    ['exhaust-pile-round'],
  );
  expect(exhausted.panel.y + exhausted.panel.height).toBeLessThan(
    exhausted.thing('exhaust-pile-round').boundsOnScreen.y,
  );

  await click(page, 'tutorial-button');
  const action = await tutorialReading(
    page,
    {
      name: text('tutorial.worker-action.name'),
      place: text('tutorial.place', { at: 1, of: 2 }),
      paragraph: text('tutorial.worker-action.card'),
      button: text('tutorial.next'),
    },
    [actionCard],
  );
  const liftedAction = action.thing(actionCard);
  expect(liftedAction.scale).toBe(LOOK.liftedCard);
  expect(action.panel.y + action.panel.height).toBeLessThan(liftedAction.boundsOnScreen.y);

  await click(page, 'tutorial-button');
  const working = await tutorialReading(
    page,
    {
      ...action.read,
      place: text('tutorial.place', { at: 2, of: 2 }),
      paragraph: text('tutorial.worker-action.worker'),
      button: text('tutorial.got-it'),
    },
    [workerTile, actionCard, 'tutorial-arrow'],
  );
  expect(working.thing(actionCard).scale).toBe(1);
  expect(inside(working.thing(workerTile).onScreen, working.panel)).toBe(false);
  expect(working.thing('tutorial-arrow').commandsHeld).toBeGreaterThan(0);

  await click(page, 'tutorial-button');
  await expect.poll(() => standing(page, 'tutorial')).toBe(false);
  await expect
    .poll(async () => (await heldSave(page)).campaign)
    .toEqual(tutorialSeen(tutorialSeen(campaign, 'unit-card'), 'worker-action'));

  expect(problems).toEqual([]);
});

test('with no worker of the player’s on the screen, the worker action’s second paragraph stands on the screen’s middle with no arrow', async ({
  page,
}) => {
  const problems = watch(page);
  const campaign = tutoredCampaign(['worker-action']);
  const opened = firstSeed(
    'settles onto a turn 1 that deals nothing, a worker action in hand',
    (seed) => {
      const settled = settledOn(seed, [], campaign);
      return dealsNoneHolding(settled, ['action']) ? settled : undefined;
    },
  );
  expect(playersOf(opened).filter(({ stats }) => stats.worker)).toEqual([]);

  await openSaved(page, opened, campaign);
  await expect.poll(() => standing(page, 'tutorial')).toBe(true);
  await rested(page);
  await click(page, 'tutorial-button');
  const alone = await tutorialReading(
    page,
    {
      name: text('tutorial.worker-action.name'),
      place: text('tutorial.place', { at: 2, of: 2 }),
      paragraph: text('tutorial.worker-action.worker'),
      button: text('tutorial.got-it'),
    },
    ['tutorial-arrow'],
  );
  const canvas = await canvasOf(page);
  expect(alone.panel.x + alone.panel.width / 2).toBeCloseTo(canvas.left + canvas.width / 2, 0);
  expect(alone.panel.y + alone.panel.height / 2).toBeCloseTo(canvas.top + canvas.height / 2, 0);
  expect(alone.thing('tutorial-arrow').commandsHeld).toBe(0);

  expect(problems).toEqual([]);
});

test('on the settle phase, once its tutorial is closed, the worker selected on the city raises nothing and the tile under it selected raises the tile’s tutorial, beside the tile, the summary and then the resource bar’s five core readings with the yield overlay button before them; Got it leaves the tile selected and keeps the tutorial seen in the save', async ({
  page,
}) => {
  const problems = watch(page);
  const campaign = tutoredCampaign(['settle-phase', 'tile']);
  const settling = settlingOn(1, [FIRST_WORKER], campaign);
  const city = playerCityTile(settling);
  const tile = `tile-${tileKey(city)}`;
  const [worker] = playersOf(settling);
  expect(onSettlePhase(settling)).toBe(true);
  expect(tileKey(worker.tile)).toBe(tileKey(city));
  const building = tileAt(settling.tiles, city)?.building;
  if (building === undefined) throw new Error('the city stands on no building');
  const lit = ['yield-overlay-button', ...CORE_RESOURCES.map((resource) => `reading-${resource}`)];

  await openSaved(page, settling, campaign);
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

  await click(page, tile);
  await expect.poll(async () => (await summaryRead(page))?.name).toBe(unitName(worker.stats.type));
  await rested(page);
  expect(await standing(page, 'tutorial')).toBe(false);

  await click(page, tile);
  await expect.poll(() => standing(page, 'tutorial')).toBe(true);
  await rested(page);

  const first = await tutorialBeside(page, [tile]);
  expect(first.read).toEqual({
    name: text('tutorial.tile.name'),
    place: text('tutorial.place', { at: 1, of: 3 }),
    paragraph: text('tutorial.tile.selected'),
    button: text('tutorial.next'),
  });
  expect(inside(first.thing(tile).onScreen, first.panel)).toBe(false);

  await click(page, 'tutorial-button');
  const summary = await tutorialReading(
    page,
    {
      ...first.read,
      place: text('tutorial.place', { at: 2, of: 3 }),
      paragraph: text('tutorial.tile.summary'),
    },
    ['summary-panel'],
  );
  const panel = summary.thing('summary-panel').boundsOnScreen;
  expect(summary.panel.y).toBeGreaterThan(panel.y + panel.height);

  await click(page, 'tutorial-button');
  const bar = await tutorialReading(
    page,
    {
      ...first.read,
      place: text('tutorial.place', { at: 3, of: 3 }),
      paragraph: text('tutorial.tile.readings'),
      button: text('tutorial.got-it'),
    },
    lit,
  );
  const boxes = lit.map((name) => bar.thing(name).boundsOnScreen);
  expect(bar.panel.y).toBeGreaterThan(Math.max(...boxes.map(({ y, height }) => y + height)));
  const left = Math.min(...boxes.map(({ x }) => x));
  const right = Math.max(...boxes.map(({ x, width }) => x + width));
  expect(bar.panel.x + bar.panel.width / 2).toBeCloseTo((left + right) / 2, 0);

  await click(page, 'tutorial-button');
  await expect.poll(() => standing(page, 'tutorial')).toBe(false);
  await expect
    .poll(async () => (await heldSave(page)).campaign)
    .toEqual(tutorialSeen(tutorialSeen(campaign, 'settle-phase'), 'tile'));
  expect(await ringedTile(page)).toBe(tileKey(city));
  expect((await summaryRead(page))?.name).toBe(buildingName(building));

  expect(problems).toEqual([]);
});

test('a chronicle opened on turn 1, the centre part fallen into fog where the city does not see and a unit card in hand, raises fog’s tutorial ahead of the unit card’s, beside the city’s own tile and then a tile in fog nearest it, kept seen in the save', async ({
  page,
}) => {
  const problems = watch(page);
  const campaign = tutoredCampaign(['fog', 'unit-card']);
  const opened = firstSeed(
    'settles onto a turn 1 that deals nothing, a unit card in hand',
    (seed) => {
      const settled = settledOn(seed, [], campaign);
      return dealsNoneHolding(settled, ['unit']) ? settled : undefined;
    },
  );
  const city = playerCityTile(opened);
  const cityTile = `tile-${tileKey(city)}`;
  const fogged = tilesInFog(CATALOGUE, opened).map((tile) => ({
    away: distance(city, tile),
    name: `tile-${tileKey(tile)}`,
  }));

  await openSaved(page, opened, campaign);
  await expect.poll(() => standing(page, 'tutorial')).toBe(true);
  await rested(page);

  const first = await tutorialBeside(page, [
    cityTile,
    'tutorial-arrow',
    ...fogged.map(({ name }) => name),
  ]);
  const canvas = await canvasOf(page);
  const shown = fogged.filter(({ name }) => {
    const box = first.thing(name).boundsOnScreen;
    return (
      box.x < canvas.right &&
      box.x + box.width > canvas.left &&
      box.y < canvas.bottom &&
      box.y + box.height > canvas.top
    );
  });
  const least = Math.min(...shown.map(({ away }) => away));
  const nearest = shown.find(({ away }) => away === least);
  if (nearest === undefined) throw new Error('the screen shows no tile in fog');
  const fogTile = nearest.name;
  expect(first.read).toEqual({
    name: text('tutorial.fog.name'),
    place: text('tutorial.place', { at: 1, of: 2 }),
    paragraph: text('tutorial.fog.city'),
    button: text('tutorial.next'),
  });
  expect(inside(first.thing(cityTile).onScreen, first.panel)).toBe(false);
  expect(first.thing('tutorial-arrow').commandsHeld).toBeGreaterThan(0);

  await click(page, 'tutorial-button');
  const second = await tutorialReading(
    page,
    {
      ...first.read,
      place: text('tutorial.place', { at: 2, of: 2 }),
      paragraph: text('tutorial.fog.tile'),
      button: text('tutorial.got-it'),
    },
    [fogTile, 'tutorial-arrow'],
  );
  expect(inside(second.thing(fogTile).onScreen, second.panel)).toBe(false);
  expect(second.thing('tutorial-arrow').commandsHeld).toBeGreaterThan(0);

  await click(page, 'tutorial-button');
  await expect
    .poll(async () => (await tutorialBeside(page, [])).read.name)
    .toBe(text('tutorial.unit-card.name'));
  expect((await heldSave(page)).campaign).toEqual(tutorialSeen(campaign, 'fog'));

  expect(problems).toEqual([]);
});

/**
 * The first seed's turn 2 whose turn 1, settled bare, ended with a raider on the city prepared to
 * capture it; the camp built beside the city holding a guard, the site nearest the city charted.
 */
function preparedBesideACamp(campaign: Campaign): {
  chronicle: Chronicle;
  camp: TileCoords;
  site: TileCoords;
} {
  return firstSeed(
    'ends turn 1 with an enemy on its city prepared to capture it, a tile beside the city taking a camp',
    (seed) => {
      const settled = settledOn(seed, [], campaign);
      const city = playerCityTile(settled);
      const kind = campKind(settled);
      const { raider, guard } = ageOf(CATALOGUE, settled.age).camp.scripts;
      const prepared = endedTurn(unitEntered(settled, enemyEntering(kind, raider, city)));
      const onCity = unitAt(prepared.units, city);
      if (onCity === undefined || preparedAs(prepared, onCity) !== 'capture') return undefined;
      const camped = campBuiltBeside(prepared, (camp) => ({
        ...enemyEntering(kind, guard, camp),
        camp,
      }));
      const [nearest] = nearestFirst(prepared, sitesOf(prepared));
      if (camped === undefined || nearest === undefined) return undefined;
      const site = { q: nearest.q, r: nearest.r };
      const chronicle = chartedAt(CATALOGUE, camped.chronicle, site);
      return { chronicle, camp: camped.camp, site };
    },
  );
}

test('a chronicle opened with a camp holding its guard in sight beside the city, a site in fog and an enemy prepared on the city’s tile raises the camp’s, the enemy’s, the site’s and the prepare’s tutorials in turn, each beside its tile and wearing its sign, the prepare’s the capture’s flag; each kept seen in the save', async ({
  page,
}) => {
  const problems = watch(page);
  const others = ['camp', 'enemy', 'site', 'prepare'] as const;
  const campaign = tutoredCampaign(others);
  const { chronicle, camp, site } = preparedBesideACamp(campaign);
  const city = playerCityTile(chronicle);
  const enemies = enemiesInSight(CATALOGUE, chronicle);
  expect(chartedAs(CATALOGUE, chronicle, 'camp')).toEqual([camp]);
  expect(chartedAs(CATALOGUE, chronicle, 'site')).toEqual([site]);
  expect(inSight(CATALOGUE, chronicle).has(tileKey(site))).toBe(false);
  expect(nearestFirst(chronicle, enemies)[0]).toMatchObject(city);
  expect(nearestPrepared(chronicle, enemies)).toEqual({ ...city, prepares: 'capture' });

  await openSaved(page, chronicle, campaign);
  await expect.poll(() => standing(page, 'tutorial')).toBe(true);

  const raised = [
    {
      name: text('tutorial.camp.name'),
      paragraph: text('tutorial.camp.camp'),
      sign: glyphFileOf('enemy'),
      tile: camp,
    },
    {
      name: text('tutorial.enemy.name'),
      paragraph: text('tutorial.enemy.enemy'),
      sign: glyphFileOf('enemy'),
      tile: city,
    },
    {
      name: text('tutorial.site.name'),
      paragraph: text('tutorial.site.site'),
      sign: glyphFileOf('site'),
      tile: site,
    },
    {
      name: text('tutorial.prepare.name'),
      paragraph: text('tutorial.prepare.enemy'),
      sign: glyphFileOf('capture'),
      tile: city,
    },
  ];
  for (const { name, paragraph, sign, tile } of raised) {
    const thing = `tile-${tileKey(tile)}`;
    const shown = await tutorialReading(
      page,
      {
        name,
        place: text('tutorial.place', { at: 1, of: 1 }),
        paragraph,
        button: text('tutorial.got-it'),
      },
      [thing, 'tutorial-arrow', 'tutorial-sign'],
    );
    expect(inside(shown.thing(thing).onScreen, shown.panel)).toBe(false);
    expect(shown.thing('tutorial-arrow').commandsHeld).toBeGreaterThan(0);
    expect(shown.thing('tutorial-sign').glyphsDrawn).toEqual([sign]);
    await click(page, 'tutorial-button');
  }
  await expect.poll(() => standing(page, 'tutorial')).toBe(false);
  await expect
    .poll(async () => (await heldSave(page)).campaign)
    .toEqual(others.reduce(tutorialSeen, campaign));

  expect(problems).toEqual([]);
});

/** How each of the named parts of a window stands: whether, where on the page, and how strongly drawn. */
function stoodAs(read: (name: string) => Reading, names: readonly string[]) {
  return names.map((name) => {
    const { standing: stands, onScreen: at, strengths } = read(name);
    return { name, stands, at, strengths };
  });
}

test('a capture’s window dealing trophies raises the trophy’s tutorial over it once it stands whole, wearing the capture’s flag, beside the row of rewards and then the first trophy of the row; the window stands under it as it stood, a rest on a kind label raising no bubble and a press on a reward taking or inspecting nothing; Got it leaves it live as it stood, the take landing, and keeps the tutorial seen in the save', async ({
  page,
}) => {
  const problems = watch(page);
  const campaign = neutralCampaign(['trophy']);
  const { chronicle: opened, city } = seedOneFreed();
  const besieged = warDeclared(
    unitEntered(opened, { type: WARRIOR, faction: 'player', tile: city }),
  ).chronicle;
  const dealt = outcome(apply(CATALOGUE, besieged, { type: 'end-turn' }));
  const [deal] = dealt.deals;
  const trophy = firstTrophyDealt(CATALOGUE, dealt);
  if (deal?.of !== 'capture' || trophy === undefined) {
    throw new Error('the neutral’s city’s capture deals no trophy');
  }
  const ids = offered(CATALOGUE, dealt, deal);
  const faces = ids.map((_, at) => `deal-card-${at}`);
  const counts = ids.flatMap((id, at) => (deal.rewards[id] > 1 ? [`deal-card-${at}-copies`] : []));
  const window = ['deal-title', 'deal-lore', 'deal-minimize', ...faces, ...counts];
  const first = faces[trophy];
  expect(faces.length).toBeGreaterThan(1);
  expect(counts.length).toBeGreaterThan(0);

  await openSaved(page, dealt, campaign);
  await restedOnDeal(page);
  await expect.poll(() => standing(page, 'tutorial')).toBe(true);
  await rested(page);

  const rewards = await tutorialBeside(page, [...window, 'tutorial-arrow', 'tutorial-sign']);
  expect(rewards.read).toEqual({
    name: text('tutorial.trophy.name'),
    place: text('tutorial.place', { at: 1, of: 2 }),
    paragraph: text('tutorial.trophy.rewards'),
    button: text('tutorial.next'),
  });
  expect(rewards.thing('tutorial-sign').glyphsDrawn).toEqual([glyphFileOf('capture')]);
  expect(rewards.thing('tutorial-arrow').commandsHeld).toBeGreaterThan(0);
  expect(faces.filter((face) => inside(rewards.thing(face).onScreen, rewards.panel))).toEqual([]);
  const under = stoodAs(rewards.thing, window);
  expect(under.every(({ stands }) => stands)).toBe(true);

  const label = await kindLabelOnScreen(page, first);
  await page.mouse.move(label.x, label.y, { steps: 5 });
  await waitGameClock(page, PAST_REST);
  expect(await tooltipUp(page, 'tooltip-overlay')).toBe(false);
  const face = await onScreen(page, first);
  await page.mouse.click(face.x, face.y, { button: 'right' });
  await page.mouse.click(face.x, face.y);
  await rested(page);
  expect(await standing(page, 'inspection')).toBe(false);
  expect(await chronicleOf(page)).toEqual(dealt);
  expect((await tutorialBeside(page, [])).read).toEqual(rewards.read);

  await click(page, 'tutorial-button');
  const trophied = await tutorialReading(
    page,
    {
      ...rewards.read,
      place: text('tutorial.place', { at: 2, of: 2 }),
      paragraph: text('tutorial.trophy.trophy'),
      button: text('tutorial.got-it'),
    },
    [first, 'tutorial-arrow'],
  );
  expect(inside(trophied.thing(first).onScreen, trophied.panel)).toBe(false);
  expect(trophied.thing('tutorial-arrow').commandsHeld).toBeGreaterThan(0);
  expect(trophied.panel).not.toEqual(rewards.panel);

  await click(page, 'tutorial-button');
  await expect.poll(() => standing(page, 'tutorial')).toBe(false);
  await expect
    .poll(async () => (await heldSave(page)).campaign)
    .toEqual(tutorialSeen(campaign, 'trophy'));
  await rested(page);
  expect(stoodAs(await readings(page, window), window)).toEqual(under);

  await take(page, trophy);
  expect(await chronicleOf(page)).toEqual(
    outcome(apply(CATALOGUE, dealt, { type: 'take', at: trophy })),
  );

  expect(problems).toEqual([]);
});

test('an event’s window raises the event’s tutorial over it once it stands whole, wearing the sign End turn wears while a deal stands, beside the title’s ribbon, the row of answers and the Minimize button in turn; the window stands under it as it stood, a press on an answer and on Minimize doing nothing; Got it leaves it live as it stood, the choice landing, and keeps the tutorial seen in the save', async ({
  page,
}) => {
  const problems = watch(page);
  const campaign = tutoredCampaign(['event']);
  const dealt = firstDealtAlone(LEAN_SEASON, campaign);
  const [deal] = dealt.deals;
  if (deal?.of !== 'event') throw new Error('the chronicle stands on no event’s deal');
  const answers = offered(CATALOGUE, dealt, deal).map((_, at) => `deal-card-${at}`);
  const window = ['deal-ribbon', 'deal-title', 'deal-lore', 'deal-minimize', ...answers];
  const chosen = firstAdmitted(dealt);

  await openSaved(page, dealt, campaign);
  await restedOnDeal(page);
  await expect.poll(() => standing(page, 'tutorial')).toBe(true);
  await rested(page);

  const titled = await tutorialBeside(page, [...window, 'tutorial-arrow', 'tutorial-sign']);
  expect(titled.read).toEqual({
    name: text('tutorial.event.name'),
    place: text('tutorial.place', { at: 1, of: 3 }),
    paragraph: text('tutorial.event.title'),
    button: text('tutorial.next'),
  });
  expect(titled.thing('tutorial-sign').glyphsDrawn).toEqual([glyphFileOf('deal-waiting-button')]);
  expect(titled.thing('tutorial-arrow').commandsHeld).toBeGreaterThan(0);
  expect(inside(titled.thing('deal-ribbon').onScreen, titled.panel)).toBe(false);
  const under = stoodAs(titled.thing, window);
  expect(under.every(({ stands }) => stands)).toBe(true);

  await click(page, 'tutorial-button');
  const row = await tutorialReading(
    page,
    {
      ...titled.read,
      place: text('tutorial.place', { at: 2, of: 3 }),
      paragraph: text('tutorial.event.answers'),
    },
    [...answers, 'deal-minimize', 'tutorial-arrow'],
  );
  expect(answers.filter((answer) => inside(row.thing(answer).onScreen, row.panel))).toEqual([]);
  expect(inside(row.thing('deal-minimize').onScreen, row.panel)).toBe(false);
  expect(row.thing('tutorial-arrow').commandsHeld).toBeGreaterThan(0);
  expect(row.panel).not.toEqual(titled.panel);

  await click(page, answers[chosen]);
  await click(page, 'deal-minimize');
  await rested(page);
  expect(await standing(page, 'minimized-deal-ribbon')).toBe(false);
  expect(await chronicleOf(page)).toEqual(dealt);
  expect((await tutorialBeside(page, [])).read).toEqual(row.read);

  await click(page, 'tutorial-button');
  const minimize = await tutorialReading(
    page,
    {
      ...titled.read,
      place: text('tutorial.place', { at: 3, of: 3 }),
      paragraph: text('tutorial.event.minimize'),
      button: text('tutorial.got-it'),
    },
    ['deal-minimize', 'tutorial-arrow'],
  );
  expect(inside(minimize.thing('deal-minimize').onScreen, minimize.panel)).toBe(false);
  expect(minimize.thing('tutorial-arrow').commandsHeld).toBeGreaterThan(0);
  expect(minimize.panel).not.toEqual(row.panel);

  await click(page, 'tutorial-button');
  await expect.poll(() => standing(page, 'tutorial')).toBe(false);
  await expect
    .poll(async () => (await heldSave(page)).campaign)
    .toEqual(tutorialSeen(campaign, 'event'));
  await rested(page);
  expect(stoodAs(await readings(page, window), window)).toEqual(under);

  await take(page, chosen);
  expect(await chronicleOf(page)).toEqual(
    outcome(apply(CATALOGUE, dealt, { type: 'take', at: chosen })),
  );

  expect(problems).toEqual([]);
});

/**
 * A Stone Age chronicle stopped on the strangers' deal, on a won campaign that has seen every tutorial
 * but those `unseen` names, and the place of the first answer whose text names a challenge.
 */
function strangersDealt(unseen: readonly Tutorial[]): {
  campaign: Campaign;
  dealt: Chronicle;
  naming: number;
} {
  const campaign = tutoredAs(wonCampaign(), unseen);
  const dealt = firstDealtAlone(STRANGERS, campaign);
  const naming = firstNamingChallenge(CATALOGUE, dealtAnswerTexts(CATALOGUE, dealt));
  if (naming === undefined) throw new Error('the strangers deal no answer naming a challenge');
  return { campaign, dealt, naming };
}

/** What the challenge's tutorial reads. */
function challengeRead(): TutorialRead {
  return {
    name: text('tutorial.challenge.name'),
    place: text('tutorial.place', { at: 1, of: 1 }),
    paragraph: text('tutorial.challenge.answer'),
    button: text('tutorial.got-it'),
  };
}

test('an event’s window dealing an answer whose text names a challenge raises the challenge’s tutorial over it once it stands whole, wearing influence’s sign, beside the first such answer; the window stands under it as it stood, a press on that answer taking nothing; Got it leaves it live as it stood, the choice landing, and keeps the tutorial seen in the save', async ({
  page,
}) => {
  const problems = watch(page);
  const { campaign, dealt, naming } = strangersDealt(['challenge']);
  const [deal] = dealt.deals;
  if (deal?.of !== 'event') throw new Error('the chronicle stands on no event’s deal');
  const answers = offered(CATALOGUE, dealt, deal).map((_, at) => `deal-card-${at}`);
  const window = ['deal-ribbon', 'deal-title', 'deal-lore', 'deal-minimize', ...answers];

  await openSaved(page, dealt, campaign);
  await restedOnDeal(page);
  await expect.poll(() => standing(page, 'tutorial')).toBe(true);
  await rested(page);

  const told = await tutorialBeside(page, [...window, 'tutorial-arrow', 'tutorial-sign']);
  expect(told.read).toEqual(challengeRead());
  expect(told.thing('tutorial-sign').glyphsDrawn).toEqual([glyphFileOf('influence')]);
  expect(told.thing('tutorial-arrow').commandsHeld).toBeGreaterThan(0);
  expect(inside(told.thing(answers[naming]).onScreen, told.panel)).toBe(false);
  const under = stoodAs(told.thing, window);
  expect(under.every(({ stands }) => stands)).toBe(true);

  await click(page, answers[naming]);
  await rested(page);
  expect(await chronicleOf(page)).toEqual(dealt);
  expect((await tutorialBeside(page, [])).read).toEqual(told.read);

  await click(page, 'tutorial-button');
  await expect.poll(() => standing(page, 'tutorial')).toBe(false);
  await expect
    .poll(async () => (await heldSave(page)).campaign)
    .toEqual(tutorialSeen(campaign, 'challenge'));
  await rested(page);
  expect(stoodAs(await readings(page, window), window)).toEqual(under);

  await take(page, naming);
  expect(await chronicleOf(page)).toEqual(
    outcome(apply(CATALOGUE, dealt, { type: 'take', at: naming })),
  );

  expect(problems).toEqual([]);
});

test('an event’s window dealing an answer whose text names a challenge, on a campaign that has seen neither the event’s tutorial nor the challenge’s, raises the event’s first and the challenge’s over the same window once its Got it closes it; both kept seen in the save', async ({
  page,
}) => {
  const problems = watch(page);
  const { campaign, dealt } = strangersDealt(['event', 'challenge']);
  const event = {
    name: text('tutorial.event.name'),
    button: text('tutorial.next'),
  };

  await openSaved(page, dealt, campaign);
  await restedOnDeal(page);
  await tutorialReading(
    page,
    {
      ...event,
      place: text('tutorial.place', { at: 1, of: 3 }),
      paragraph: text('tutorial.event.title'),
    },
    [],
  );
  await click(page, 'tutorial-button');
  await tutorialReading(
    page,
    {
      ...event,
      place: text('tutorial.place', { at: 2, of: 3 }),
      paragraph: text('tutorial.event.answers'),
    },
    [],
  );
  await click(page, 'tutorial-button');
  await tutorialReading(
    page,
    {
      ...event,
      place: text('tutorial.place', { at: 3, of: 3 }),
      paragraph: text('tutorial.event.minimize'),
      button: text('tutorial.got-it'),
    },
    [],
  );

  await click(page, 'tutorial-button');
  await tutorialReading(page, challengeRead(), []);
  expect(await standing(page, 'deal')).toBe(true);
  await expect
    .poll(async () => (await heldSave(page)).campaign)
    .toEqual(tutorialSeen(campaign, 'event'));

  await click(page, 'tutorial-button');
  await expect.poll(() => standing(page, 'tutorial')).toBe(false);
  await expect
    .poll(async () => (await heldSave(page)).campaign)
    .toEqual(tutorialSeen(tutorialSeen(campaign, 'event'), 'challenge'));
  expect(await chronicleOf(page)).toEqual(dealt);

  expect(problems).toEqual([]);
});

test('a chronicle opened on a turn with a hazard in hand raises the hazard’s tutorial, wearing the hazard’s sign, the hazard lifted out of the lane beside its first paragraph and back in it beside the resource bar’s five core readings; kept seen in the save', async ({
  page,
}) => {
  const problems = watch(page);
  const campaign = tutoredCampaign(['hazard']);
  const opened = firstSeed('draws a hazard onto a turn that deals nothing', (seed) => {
    const drawn = endedTurn(hazardsAdded(settledOn(seed, [], campaign), [0]));
    return drawn.ending === undefined && dealsNoneHolding(drawn, ['hazard']) ? drawn : undefined;
  });
  const hazard = firstOfKind(opened, 'hazard');
  const cores = CORE_RESOURCES.map((resource) => `reading-${resource}`);

  await openSaved(page, opened, campaign);
  await expect.poll(() => standing(page, 'tutorial')).toBe(true);
  await rested(page);

  const card = await tutorialBeside(page, [hazard, 'tutorial-sign']);
  expect(card.read).toEqual({
    name: text('tutorial.hazard.name'),
    place: text('tutorial.place', { at: 1, of: 2 }),
    paragraph: text('tutorial.hazard.card'),
    button: text('tutorial.next'),
  });
  expect(card.thing('tutorial-sign').glyphsDrawn).toEqual([glyphFileOf('hazard')]);
  const lifted = card.thing(hazard);
  expect(lifted.scale).toBe(LOOK.liftedCard);
  expect(card.panel.y + card.panel.height).toBeLessThan(lifted.boundsOnScreen.y);

  await click(page, 'tutorial-button');
  const bar = await tutorialReading(
    page,
    {
      ...card.read,
      place: text('tutorial.place', { at: 2, of: 2 }),
      paragraph: text('tutorial.hazard.readings'),
      button: text('tutorial.got-it'),
    },
    [...cores, hazard],
  );
  expect(bar.thing(hazard).scale).toBe(1);
  const bottoms = cores.map((name) => {
    const box = bar.thing(name).boundsOnScreen;
    return box.y + box.height;
  });
  expect(bar.panel.y).toBeGreaterThan(Math.max(...bottoms));

  await click(page, 'tutorial-button');
  await expect.poll(() => standing(page, 'tutorial')).toBe(false);
  await expect
    .poll(async () => (await heldSave(page)).campaign)
    .toEqual(tutorialSeen(campaign, 'hazard'));

  expect(problems).toEqual([]);
});

test('the capstone landing on an End turn press raises the capstone’s tutorial over its window once it stands whole, wearing the capstone’s sign, beside the capstone’s panel, the screen’s edges glowing on; the window stands under it as it stood, a press on the panel and beside it closing nothing; Got it leaves it live, its close landing the capstone, and keeps the tutorial seen in the save', async ({
  page,
}) => {
  const problems = watch(page);
  const campaign = tutoredCampaign(['capstone']);
  const { before, landed } = beforeTheLanding(
    'stands on an open turn the turn before the capstone lands',
    (before, landed) => ({ before, landed }),
    { campaign },
  );
  const window = [
    'capstone-ribbon',
    'capstone-title',
    'capstone-lore',
    'capstone-plate',
    'capstone-card-0',
  ];

  await openSaved(page, before, campaign);
  expect(await standing(page, 'tutorial')).toBe(false);
  await stoppedTurn(page);
  await expect.poll(() => standing(page, 'tutorial')).toBe(true);
  await rested(page);

  const told = await tutorialBeside(page, [
    ...window,
    'capstone-edges-glow',
    'tutorial-arrow',
    'tutorial-sign',
  ]);
  expect(told.read).toEqual({
    name: text('capstone.word'),
    place: text('tutorial.place', { at: 1, of: 1 }),
    paragraph: text('tutorial.capstone.panel'),
    button: text('tutorial.got-it'),
  });
  expect(told.thing('tutorial-sign').glyphsDrawn).toEqual([glyphFileOf('capstone')]);
  expect(told.thing('tutorial-arrow').commandsHeld).toBeGreaterThan(0);
  expect(inside(told.thing('capstone-plate').onScreen, told.panel)).toBe(false);
  expect(told.thing('capstone-edges-glow').standing).toBe(true);
  const under = stoodAs(told.thing, window);
  expect(under.every(({ stands }) => stands)).toBe(true);

  await click(page, 'capstone-card-0');
  const canvas = await canvasOf(page);
  await page.mouse.click(canvas.left + 20, canvas.top + 20);
  await rested(page);
  expect(stoodAs(await readings(page, window), window)).toEqual(under);
  expect((await tutorialBeside(page, [])).read).toEqual(told.read);

  await click(page, 'tutorial-button');
  await expect.poll(() => standing(page, 'tutorial')).toBe(false);
  await expect
    .poll(async () => (await heldSave(page)).campaign)
    .toEqual(tutorialSeen(campaign, 'capstone'));
  await rested(page);
  expect(stoodAs(await readings(page, window), window)).toEqual(under);

  await capstoneClosed(page);
  expect(await chronicleOf(page)).toEqual(landed);
  expect(await standing(page, 'capstone')).toBe(false);

  expect(problems).toEqual([]);
});

test('a chronicle played to its victory, on a campaign that has seen every tutorial but the ending’s, raises the ending’s tutorial over the ending screen once its payout stands whole and not while its rows come, wearing influence’s sign, beside the payout and then End chronicle; the screen stands under it as it stood, End chronicle taking no press and wearing no look under the pointer; Got it leaves End chronicle live, its press opening the campaign screen, and keeps the tutorial seen in the save', async ({
  page,
}) => {
  const problems = watch(page);
  const campaign = tutoredCampaign(['ending']);
  const { chronicle, index, tile, won } = landed();
  const paid = paidInto(CATALOGUE, campaign, won);
  const count =
    paid.achievements.length + paid.cards.filter(({ influence }) => influence > 0).length;
  const rows = Array.from({ length: count }, (_, at) => `ending-row-${at}`);
  const payout = [...rows, 'ending-total-label', 'ending-total'];
  const screen = ['ending-line', ...payout, 'end-chronicle', 'end-chronicle-label'];
  expect(rows.length).toBeGreaterThan(0);
  onDesignedSpeed(page);

  await playTheWin(page, chronicle, index, tile, campaign);
  await payoutHeld(page);
  await rested(page);
  expect(await standing(page, 'tutorial')).toBe(false);
  await payoutLetGo(page);
  await expect.poll(() => standing(page, 'tutorial')).toBe(true);
  expect(await victoryShown(page)).toBe(true);
  await rested(page);

  const told = await tutorialBeside(page, [...screen, 'tutorial-arrow', 'tutorial-sign']);
  expect(told.read).toEqual({
    name: text('tutorial.ending.name'),
    place: text('tutorial.place', { at: 1, of: 2 }),
    paragraph: text('tutorial.ending.payout'),
    button: text('tutorial.next'),
  });
  expect(told.thing('tutorial-sign').glyphsDrawn).toEqual([glyphFileOf('influence')]);
  expect(told.thing('tutorial-arrow').commandsHeld).toBeGreaterThan(0);
  expect(payout.filter((name) => inside(told.thing(name).onScreen, told.panel))).toEqual([]);
  const under = stoodAs(told.thing, screen);
  expect(under.every(({ stands }) => stands)).toBe(true);

  const button = await onScreen(page, 'end-chronicle');
  await page.mouse.move(button.x, button.y);
  await rested(page);
  expect(await cursorOverCanvas(page)).toBe('arrow');
  expect(await pieceWorn(page, 'end-chronicle')).toEqual({ piece: 'gold', look: 'normal' });
  await page.mouse.down();
  await page.mouse.up();
  await rested(page);
  expect(await page.evaluate(() => window.game?.scene.isActive('campaign'))).toBe(false);
  expect((await tutorialBeside(page, [])).read).toEqual(told.read);

  await click(page, 'tutorial-button');
  const ending = await tutorialReading(
    page,
    {
      ...told.read,
      place: text('tutorial.place', { at: 2, of: 2 }),
      paragraph: text('tutorial.ending.end-chronicle'),
      button: text('tutorial.got-it'),
    },
    ['end-chronicle', 'tutorial-arrow'],
  );
  expect(inside(ending.thing('end-chronicle').onScreen, ending.panel)).toBe(false);
  expect(ending.thing('tutorial-arrow').commandsHeld).toBeGreaterThan(0);
  expect(ending.panel).not.toEqual(told.panel);

  await click(page, 'tutorial-button');
  await expect.poll(() => standing(page, 'tutorial')).toBe(false);
  await expect
    .poll(async () => (await heldSave(page)).campaign)
    .toEqual(tutorialSeen(paid.campaign, 'ending'));
  await rested(page);
  expect(stoodAs(await readings(page, screen), screen)).toEqual(under);

  await page.mouse.move(button.x, button.y);
  await rested(page);
  expect(await cursorOverCanvas(page)).toBe('pointing hand');
  await page.mouse.down();
  await page.mouse.up();
  await screenOpened(page, 'campaign');

  expect(problems).toEqual([]);
});

/** Whether two frames on the page stand clear of each other. */
function clearOf(one: Frame, other: Frame): boolean {
  return (
    one.x + one.width <= other.x ||
    other.x + other.width <= one.x ||
    one.y + one.height <= other.y ||
    other.y + other.height <= one.y
  );
}

/** The things a paragraph talks about that the tutorial's panel stands over. */
function covered(
  shown: Awaited<ReturnType<typeof tutorialBeside>>,
  things: readonly string[],
): string[] {
  return things.filter((name) => !clearOf(shown.thing(name).boundsOnScreen, shown.panel));
}

test('on a campaign that has seen every tutorial but the launch screen’s, Chronicle on the main menu opens the launch screen under its tutorial, named Chronicle and wearing the sign End turn wears on the settle phase, beside the time arrow, the regions’ row, the civilizations’ row and Launch in turn; under it a press on Launch and on the navbar’s Campaign opens nothing, and the back key takes the next paragraph; Got it leaves the screen live and keeps the tutorial seen in the save, the back key leaving for the main menu once it is closed, and Chronicle there raising none', async ({
  page,
}) => {
  const problems = watch(page);
  const campaign = tutoredCampaign(['launch']);
  const { age } = openingChoices(CATALOGUE, campaign);
  const ages = Object.keys(CATALOGUE.ages).map((id) => `launch-age-${id}`);
  const regions = Object.keys(ageOf(CATALOGUE, age).regions).map((id) => `launch-region-${id}`);
  const piles = Object.keys(campaign.civilizations).map((id) => `launch-civilization-${id}`);

  await openLaunch(page, campaign);
  await expect.poll(() => standing(page, 'tutorial')).toBe(true);
  await rested(page);

  const arrow = await tutorialBeside(page, [...ages, 'tutorial-arrow', 'tutorial-sign']);
  expect(arrow.read).toEqual({
    name: text('navbar.chronicle'),
    place: text('tutorial.place', { at: 1, of: 4 }),
    paragraph: text('tutorial.launch.age'),
    button: text('tutorial.next'),
  });
  expect(arrow.thing('tutorial-sign').glyphsDrawn).toEqual([
    glyphFileOf('end-settle-phase-button'),
  ]);
  expect(arrow.thing('tutorial-arrow').commandsHeld).toBeGreaterThan(0);
  expect(covered(arrow, ages)).toEqual([]);

  await click(page, 'launch-button');
  await click(page, 'navbar-campaign');
  await rested(page);
  expect(await page.evaluate(changeOver)).toBe(true);
  expect(await standing(page, 'menu')).toBe(false);
  expect((await tutorialBeside(page, [])).read).toEqual(arrow.read);

  await page.keyboard.press('Escape');
  const row = await tutorialReading(
    page,
    {
      ...arrow.read,
      place: text('tutorial.place', { at: 2, of: 4 }),
      paragraph: text('tutorial.launch.region'),
    },
    [...regions, 'tutorial-arrow'],
  );
  expect(row.thing('tutorial-arrow').commandsHeld).toBeGreaterThan(0);
  expect(covered(row, regions)).toEqual([]);

  await click(page, 'tutorial-button');
  const civilizations = await tutorialReading(
    page,
    {
      ...arrow.read,
      place: text('tutorial.place', { at: 3, of: 4 }),
      paragraph: text('tutorial.launch.civilization'),
    },
    [...piles, 'tutorial-arrow'],
  );
  expect(civilizations.thing('tutorial-arrow').commandsHeld).toBeGreaterThan(0);
  expect(covered(civilizations, piles)).toEqual([]);

  await click(page, 'tutorial-button');
  const launch = await tutorialReading(
    page,
    {
      ...arrow.read,
      place: text('tutorial.place', { at: 4, of: 4 }),
      paragraph: text('tutorial.launch.launch'),
      button: text('tutorial.got-it'),
    },
    ['launch-button', 'tutorial-arrow'],
  );
  expect(launch.thing('tutorial-arrow').commandsHeld).toBeGreaterThan(0);
  expect(covered(launch, ['launch-button'])).toEqual([]);

  await click(page, 'tutorial-button');
  await expect.poll(() => standing(page, 'tutorial')).toBe(false);
  await expect
    .poll(async () => (await heldSave(page)).campaign)
    .toEqual(tutorialSeen(campaign, 'launch'));
  await rested(page);
  await civilizationBrowsed(page);
  await page.keyboard.press('Escape');
  await expect.poll(() => standing(page, 'civilization-browse')).toBe(false);
  await rested(page);

  await page.keyboard.press('Escape');
  await mainMenuShown(page);
  await fromMainMenu(page, 'launch');
  expect(await standing(page, 'tutorial')).toBe(false);
  await launchedFromScreen(page);

  expect(problems).toEqual([]);
});

test('on a campaign a won chronicle paid into, that has seen every tutorial but the campaign screen’s, the campaign screen plays its learnings and only then raises its tutorial, named Campaign and wearing the map marker path, beside the tree, the first available technology the room shows with its reading standing, and that technology’s round with its reading down; under it a press on a round and on the navbar’s Collection changes nothing and raises no reading, and the back key takes the next paragraph; Got it leaves the screen live and keeps the tutorial seen in the save, and the campaign screen opened again raises none', async ({
  page,
}) => {
  const problems = watch(page);
  const campaign = tutoredAs(paidWin(), ['campaign']);
  const shown = learningsShown(campaign);
  expect(campaign.unshown).not.toEqual([]);
  const availables = Object.keys(CATALOGUE.technologies).filter((id) =>
    available(CATALOGUE, id, campaign.technologies),
  );
  const rounds = availables.map((id) => `${medallion(id)}-round`);
  const readingsOf = availables.map((id) => `${medallion(id)}-reading`);

  await openLaunch(page, campaign);
  await click(page, 'navbar-campaign');
  const whilePlaying = await page.waitForFunction(() =>
    window.game?.scene.isActive('campaign') === true &&
    window.named?.('tree-learning') !== undefined
      ? { tutored: window.named?.('tutorial') !== undefined }
      : false,
  );
  expect(await whilePlaying.jsonValue()).toEqual({ tutored: false });
  await page.waitForFunction(treeStands);
  await expect.poll(() => standing(page, 'tutorial')).toBe(true);
  await rested(page);

  const tree = await tutorialBeside(page, ['tutorial-sign', ...rounds, ...readingsOf]);
  expect(tree.read).toEqual({
    name: text('navbar.campaign'),
    place: text('tutorial.place', { at: 1, of: 3 }),
    paragraph: text('tutorial.campaign.tree'),
    button: text('tutorial.next'),
  });
  expect(tree.thing('tutorial-sign').glyphsDrawn).toEqual([glyphFileOf('campaign-screen')]);
  expect(readingsOf.filter((name) => tree.thing(name).standing)).toEqual([]);
  const canvas = await canvasOf(page);
  const leftOf = (id: string): number => tree.thing(`${medallion(id)}-round`).boundsOnScreen.x;
  const shownInRoom = availables.filter((id) => {
    const { x, width } = tree.thing(`${medallion(id)}-round`).boundsOnScreen;
    return x >= canvas.left && x + width <= canvas.right;
  });
  const leftmost = Math.min(...shownInRoom.map(leftOf));
  const [pressedOn] = shownInRoom;
  if (pressedOn === undefined) throw new Error('the room shows no available technology');

  await click(page, `${medallion(pressedOn)}-round`);
  await click(page, 'navbar-collection');
  await rested(page);
  expect(await page.evaluate(changeOver)).toBe(true);
  expect(await page.evaluate(() => window.game?.scene.isActive('collection'))).toBe(false);
  expect(await standing(page, `${medallion(pressedOn)}-reading`)).toBe(false);
  expect((await heldSave(page)).campaign).toEqual(shown);
  expect((await tutorialBeside(page, [])).read).toEqual(tree.read);

  await page.keyboard.press('Escape');
  const technology = await tutorialReading(
    page,
    {
      ...tree.read,
      place: text('tutorial.place', { at: 2, of: 3 }),
      paragraph: text('tutorial.campaign.available'),
    },
    [
      ...rounds,
      ...availables.map((id) => `${medallion(id)}-name`),
      ...readingsOf,
      'tutorial-arrow',
    ],
  );
  const [first, ...more] = availables.filter(
    (id) => technology.thing(`${medallion(id)}-reading`).standing,
  );
  expect(more).toEqual([]);
  if (first === undefined) throw new Error('no reading stands on the second paragraph');
  expect(shownInRoom).toContain(first);
  expect(leftOf(first)).toBe(leftmost);
  const round = `${medallion(first)}-round`;
  const reading = `${medallion(first)}-reading`;
  expect(technology.thing('tutorial-arrow').commandsHeld).toBeGreaterThan(0);
  expect(covered(technology, [round, `${medallion(first)}-name`, reading])).toEqual([]);

  await click(page, 'tutorial-button');
  const pin = await tutorialReading(
    page,
    {
      ...tree.read,
      place: text('tutorial.place', { at: 3, of: 3 }),
      paragraph: text('tutorial.campaign.pin'),
      button: text('tutorial.got-it'),
    },
    [round, ...readingsOf, 'tutorial-arrow'],
  );
  expect(readingsOf.filter((name) => pin.thing(name).standing)).toEqual([]);
  expect(pin.thing('tutorial-arrow').commandsHeld).toBeGreaterThan(0);
  expect(covered(pin, [round])).toEqual([]);

  await click(page, 'tutorial-button');
  await expect.poll(() => standing(page, 'tutorial')).toBe(false);
  await expect
    .poll(async () => (await heldSave(page)).campaign)
    .toEqual(tutorialSeen(shown, 'campaign'));
  await rested(page);
  const at = await onScreen(page, round);
  await page.mouse.move(at.x, at.y);
  await expect.poll(() => standing(page, reading)).toBe(true);

  await page.keyboard.press('Escape');
  await mainMenuShown(page);
  await fromMainMenu(page, 'campaign');
  expect(await standing(page, 'tutorial')).toBe(false);

  expect(problems).toEqual([]);
});

test('on a campaign that has seen every tutorial but the collection’s and the deck’s, the collection screen opens under the collection’s tutorial, named Collection and wearing the sign a medallion’s line reads for a card unlocked, beside the collection, its first card’s price and the civilizations’ panel in turn; under it a press on a pile and on the navbar’s Campaign changes nothing, and the back key takes the next paragraph; Got it leaves the screen live, and a press on a pile opens the deck editing mode under the deck’s tutorial, named Deck and wearing the draw pile’s sign, beside the civilization’s panel and then the collection, under which a press on a stack and on the way back to the collection mode changes nothing; Got it leaves the mode live, each kept seen in the save and raised no more', async ({
  page,
}) => {
  const problems = watch(page);
  const campaign = tutoredCampaign(['collection', 'deck']);
  const [stack] = stacksOf(CATALOGUE, campaign.collection, cardName);
  const [civilization] = Object.keys(campaign.civilizations);
  if (stack === undefined || civilization === undefined) {
    throw new Error('the new campaign holds no card or no civilization');
  }
  const first = stack.id;
  const price = `collection-card-${first}-buy`;
  const pile = `collection-civilization-${civilization}`;

  await openCollection(page, campaign);
  await expect.poll(() => standing(page, 'tutorial')).toBe(true);
  await rested(page);

  const owned = await tutorialBeside(page, ['tutorial-sign']);
  expect(owned.read).toEqual({
    name: text('navbar.collection'),
    place: text('tutorial.place', { at: 1, of: 3 }),
    paragraph: text('tutorial.collection.collection'),
    button: text('tutorial.next'),
  });
  expect(owned.thing('tutorial-sign').glyphsDrawn).toEqual([glyphFileOf('unlocked-card')]);

  await click(page, pile);
  await click(page, 'navbar-campaign');
  await rested(page);
  expect(await page.evaluate(changeOver)).toBe(true);
  expect(await page.evaluate(() => window.game?.scene.isActive('campaign'))).toBe(false);
  expect(await standing(page, 'deck-editing-mode')).toBe(false);
  expect((await tutorialBeside(page, [])).read).toEqual(owned.read);

  await page.keyboard.press('Escape');
  const priced = await tutorialReading(
    page,
    {
      ...owned.read,
      place: text('tutorial.place', { at: 2, of: 3 }),
      paragraph: text('tutorial.collection.price'),
    },
    [price, 'tutorial-arrow'],
  );
  expect(priced.thing('tutorial-arrow').commandsHeld).toBeGreaterThan(0);
  expect(covered(priced, [price])).toEqual([]);

  await click(page, 'tutorial-button');
  const civilizations = await tutorialReading(
    page,
    {
      ...owned.read,
      place: text('tutorial.place', { at: 3, of: 3 }),
      paragraph: text('tutorial.collection.civilizations'),
      button: text('tutorial.got-it'),
    },
    ['civilizations-panel-paper', 'tutorial-arrow'],
  );
  expect(civilizations.thing('tutorial-arrow').commandsHeld).toBeGreaterThan(0);
  expect(covered(civilizations, ['civilizations-panel-paper'])).toEqual([]);

  await click(page, 'tutorial-button');
  await expect.poll(() => standing(page, 'tutorial')).toBe(false);
  const collectionSeen = tutorialSeen(campaign, 'collection');
  await expect.poll(async () => (await heldSave(page)).campaign).toEqual(collectionSeen);
  await rested(page);

  await pilePressed(page, civilization);
  await expect.poll(() => standing(page, 'tutorial')).toBe(true);
  await rested(page);
  const deck = await tutorialBeside(page, [
    'tutorial-sign',
    'civilization-panel-paper',
    'tutorial-arrow',
  ]);
  expect(deck.read).toEqual({
    name: text('collection.deck'),
    place: text('tutorial.place', { at: 1, of: 2 }),
    paragraph: text('tutorial.deck.civilization'),
    button: text('tutorial.next'),
  });
  expect(deck.thing('tutorial-sign').glyphsDrawn).toEqual([glyphFileOf('draw-pile')]);
  expect(deck.thing('tutorial-arrow').commandsHeld).toBeGreaterThan(0);
  expect(covered(deck, ['civilization-panel-paper'])).toEqual([]);

  await click(page, `collection-card-${first}`);
  await click(page, 'collection-to-collection');
  await rested(page);
  expect(await standing(page, 'deck-editing-mode')).toBe(true);
  expect((await heldSave(page)).campaign).toEqual(collectionSeen);
  expect((await tutorialBeside(page, [])).read).toEqual(deck.read);

  await page.keyboard.press('Escape');
  const beside = await tutorialReading(
    page,
    {
      ...deck.read,
      place: text('tutorial.place', { at: 2, of: 2 }),
      paragraph: text('tutorial.deck.collection'),
      button: text('tutorial.got-it'),
    },
    ['collection-panel-paper', 'tutorial-arrow'],
  );
  expect(beside.thing('tutorial-arrow').commandsHeld).toBeGreaterThan(0);
  expect(covered(beside, ['collection-panel-paper'])).toEqual([]);

  await click(page, 'tutorial-button');
  await expect.poll(() => standing(page, 'tutorial')).toBe(false);
  await expect
    .poll(async () => (await heldSave(page)).campaign)
    .toEqual(tutorialSeen(collectionSeen, 'deck'));
  await rested(page);
  await click(page, 'collection-to-collection');
  await expect.poll(() => standing(page, 'collection-mode')).toBe(true);
  await rested(page);
  await pilePressed(page, civilization);
  expect(await standing(page, 'tutorial')).toBe(false);

  await page.keyboard.press('Escape');
  await mainMenuShown(page);
  await fromMainMenu(page, 'collection');
  expect(await standing(page, 'tutorial')).toBe(false);

  expect(problems).toEqual([]);
});
