import { expect, type Page, test } from '@playwright/test';
import { CATALOGUE } from '../src/content/catalogue';
import { openingChoices, pinned, unpinned } from '../src/rules/campaign';
import { achievementOf, capstoneOf, firstAge } from '../src/rules/catalogue';
import { capstoneCountOn, countOn } from '../src/rules/chronicle';
import { tileKey } from '../src/rules/map';
import { type Chronicle, capstoneLanded } from '../src/rules/state';
import { withAge } from '../src/ui/launch-layout';
import { css, LOOK } from '../src/ui/look';
import { LEDGER } from '../src/ui/pinned-layout';
import {
  achievementGoal,
  capstoneLays,
  capstonePasses,
  technologyName,
  text,
} from '../src/ui/text';
import {
  aimed,
  beforeTheLanding,
  capstoneClosed,
  cardOnFace,
  chronicleOf,
  cleared,
  click,
  DESIGN_WINDOW,
  dragOut,
  fromMainMenu,
  HOLDING,
  HUNT,
  LEDGER_PANEL,
  LEDGER_TAB,
  LEDGER_TAB_GLOW,
  mainMenuThenContinue,
  mapFrame,
  medallion,
  namedIn,
  nameOnScreen,
  onScreen,
  openSaved,
  paidOnDeer,
  pieceOnScreenOf,
  pinnedAchievement,
  plantCampaign,
  playedOn,
  playedOut,
  pressed,
  reachedByClaims,
  readings,
  readNames,
  rested,
  rowOf,
  settledOn,
  standing,
  standsFor,
  textOf,
  tooltipLines,
  tooltipUp,
  WIDE,
  watch,
  wonCampaign,
} from './chronicle-screen';

/** The technology whose achievement counts the hunts played. */
const HUNTING = 'trapping';

/** The ledger's tab's sign and the tally it reads folded. */
const SIGN = `${LEDGER_TAB}-sign`;
const TALLY = `${LEDGER_PANEL}-tally`;

/**
 * The frame the ledger's rows stand in, which stops a press over the map; the capstone's row at the
 * ledger's top, its name, its word, its count, what passes it, what it lays on every turn and its glow.
 */
const ROWS_FRAME = 'pinned-achievements-rows-frame';
const CAPSTONE = 'pinned-capstone';
const CAPSTONE_NAME = `${CAPSTONE}-name`;
const CAPSTONE_WORD = `${CAPSTONE}-word`;
const CAPSTONE_COUNT = `${CAPSTONE}-count`;
const CAPSTONE_GOAL = `${CAPSTONE}-goal`;
const CAPSTONE_LAYS = `${CAPSTONE}-lays`;
const CAPSTONE_GLOW = `${CAPSTONE}-glow`;

/** What the technology's pinned achievement draws, read in one question. */
function partsOf(technology: string): string[] {
  return ['name', 'goal', 'goal-run', 'count'].map(
    (part) => `${pinnedAchievement(technology)}-${part}`,
  );
}

/** The technologies the campaign pins whose achievements the chronicle reads, in its order. */
function stackedIn(chronicle: Chronicle, pins: readonly string[]): string[] {
  return chronicle.achievements
    .map(({ id }) => achievementOf(CATALOGUE, chronicle.age, id).technology)
    .filter((technology) => pins.includes(technology));
}

/** Whether each medallion wears the pin's edge, and whether its badge, read in one question. */
async function pinsWorn(page: Page, technologies: readonly string[]): Promise<boolean[][]> {
  const parts = technologies.map((technology) =>
    ['pin', 'badge'].map((part) => `${medallion(technology)}-${part}`),
  );
  const seen = await readings(page, parts.flat());
  return parts.map((worn) => worn.map((part) => seen(part).standing));
}

/** A medallion wearing its pin's edge and badge both, or neither. */
const PINNED = [true, true];
const UNPINNED = [false, false];

test('on a campaign that has learned the first age’s technology, every available medallion wears its pin; a left click on a pinned round takes its pin off in the save, the others standing, and a left click on a round not pinned pins it again', async ({
  page,
}) => {
  const problems = watch(page);
  const campaign = wonCampaign();
  const [first, second] = campaign.pins;
  expect(second).toBeDefined();
  await readNames(page);
  await plantCampaign(page, campaign);
  await page.goto('/');
  await fromMainMenu(page, 'campaign');
  expect(await pinsWorn(page, [first, second])).toEqual([PINNED, PINNED]);

  const offFirst = await pressed(page, `${medallion(first)}-round`, campaign, (held) =>
    unpinned(held, first),
  );
  expect(await pinsWorn(page, [first, second])).toEqual([UNPINNED, PINNED]);

  const offBoth = await pressed(page, `${medallion(second)}-round`, offFirst, (held) =>
    unpinned(held, second),
  );
  expect(await pinsWorn(page, [first, second])).toEqual([UNPINNED, UNPINNED]);

  await pressed(page, `${medallion(first)}-round`, offBoth, (held) =>
    pinned(CATALOGUE, held, first),
  );
  expect(await pinsWorn(page, [first, second])).toEqual([PINNED, UNPINNED]);

  expect(problems).toEqual([]);
});

test('a chronicle of the second age beside a campaign pinning a technology it reads shows that technology’s name, its goal and its count over its need, and a card played on screen that moves the count moves the reading', async ({
  page,
}) => {
  const problems = watch(page);
  const campaign = wonCampaign();
  const paid = paidOnDeer(HUNT, [], campaign);
  const hunted = playedOn(paid.chronicle, paid.index, paid.tile);
  const { id } = rowOf(paid.chronicle, HUNTING);
  const { need } = achievementOf(CATALOGUE, paid.chronicle.age, id);
  const countIn = (chronicle: Chronicle): string =>
    text('achievement.count', {
      count: countOn(CATALOGUE, chronicle, rowOf(chronicle, HUNTING)),
      need,
    });
  const [name, goal, run, count] = partsOf(HUNTING);
  expect(campaign.pins).toContain(HUNTING);
  expect(need).toBeGreaterThan(1);
  expect(countIn(hunted)).not.toBe(countIn(paid.chronicle));

  await openSaved(page, paid.chronicle, campaign);
  const seen = await readings(page, partsOf(HUNTING));
  expect(seen(name).text).toBe(technologyName(HUNTING));
  expect(seen(goal).text).toBe(achievementGoal(id, need));
  expect(seen(run).shows).toBe(true);
  expect(seen(count).text).toBe(countIn(paid.chronicle));
  expect(seen(count).shows).toBe(true);

  await dragOut(page, paid.index);
  await aimed(page);
  await click(page, `tile-${tileKey(paid.tile)}`);
  await playedOut(page);
  await expect.poll(() => chronicleOf(page)).toEqual(hunted);
  expect(await textOf(page, count)).toBe(countIn(hunted));

  expect(problems).toEqual([]);
});

test('a chronicle of the second age stands the pinned achievements it reads in one ledger, a row to each in its order under the capstone’s, each row meeting the one over it along a rule, and one it has reached reads the check mark and its name alone in a fainter ink, in no well, as tall as that line, the rows under it closing up and the last reaching the ledger’s foot', async ({
  page,
}) => {
  const problems = watch(page);
  const campaign = wonCampaign();
  const reached = reachedByClaims(campaign);
  const stack = stackedIn(reached, campaign.pins);
  const at = stack.indexOf(HOLDING);
  const [name, , run, count] = partsOf(HOLDING);
  expect(stack.length).toBeGreaterThan(2);
  expect(at).toBeGreaterThanOrEqual(0);
  expect(at).toBeLessThan(stack.length - 1);
  const each = (part: string): string[] =>
    stack.map((technology) => `${pinnedAchievement(technology)}-${part}`);

  await openSaved(page, reached, campaign);
  const seen = await readings(page, [
    ...partsOf(HOLDING),
    ...stack.map(pinnedAchievement),
    ...each('name'),
    ...each('rule'),
    LEDGER_PANEL,
    ROWS_FRAME,
    CAPSTONE,
  ]);
  expect(seen(name).text).toBe(
    text('achievement.reached', { achievement: technologyName(HOLDING) }),
  );
  expect(seen(run).shows).toBe(false);
  expect(seen(count).shows).toBe(false);
  expect(each('name').map((named) => seen(named).ink)).toEqual(
    stack.map((technology) =>
      css(rowOf(reached, technology).reached ? LOOK.reachedAchievementInk : LOOK.charcoalInk),
    ),
  );
  const lefts = each('name').map((named) => seen(named).boundsOnScreen.x);
  for (const left of lefts) expect(left).toBeCloseTo(lefts[0]);
  expect(each('rule').map((rule) => seen(rule).standing)).toEqual(stack.map(() => true));

  // A row stands from its rule down to the next row's, the last down to the ledger's foot less the
  // panel's reach under it, the capstone's from the ledger's top down to the first rule.
  const ledger = pieceOnScreenOf(seen(LEDGER_PANEL));
  const { unit } = seen(each('rule')[0]).onScreen;
  const tops = each('rule').map((rule) => seen(rule).boundsOnScreen.y);
  const bottoms = [...tops.slice(1), ledger.y + ledger.height - LEDGER.foot * unit];
  const capstone = seen(CAPSTONE).boundsOnScreen;
  expect(seen(ROWS_FRAME).boundsOnScreen.y).toBeCloseTo(ledger.y);
  expect(capstone.y + capstone.height).toBeLessThanOrEqual(tops[0]);
  const drawn = stack.map((technology) => seen(pinnedAchievement(technology)).boundsOnScreen);
  for (const [index, box] of drawn.entries()) {
    expect(box.y).toBeCloseTo(tops[index]);
    expect(box.y + box.height).toBeLessThan(bottoms[index]);
  }
  const rowHeights = tops.map((top, index) => bottoms[index] - top);
  expect(rowHeights[at]).toBeCloseTo(tops[0] - ledger.y);
  for (const [index, technology] of stack.entries()) {
    if (rowOf(reached, technology).reached) expect(rowHeights[index]).toBeCloseTo(rowHeights[at]);
    else expect(rowHeights[index]).toBeGreaterThan(rowHeights[at]);
  }
  // The last row reaches the ledger's foot: under what it draws, it stands as far as a row drawing as
  // much stands under it elsewhere in the ledger.
  const under = drawn.map((box, index) => bottoms[index] - (box.y + box.height));
  const last = stack.length - 1;
  const alike = stack
    .slice(0, last)
    .flatMap((technology, index) =>
      rowOf(reached, technology).reached === rowOf(reached, stack[last]).reached &&
      Math.abs(drawn[index].height - drawn[last].height) < 0.5
        ? [index]
        : [],
    );
  expect(alike.length).toBeGreaterThan(0);
  for (const index of alike) expect(under[last]).toBeCloseTo(under[index], 1);

  expect(problems).toEqual([]);
});

test('a ledger holding the capstone’s row alone stands as far under its tab as over it, the frame stopping a press over it covering the ledger down to its foot, and folds to its tab wearing its triangle alone, in its middle', async ({
  page,
}) => {
  const problems = watch(page);
  const won = wonCampaign();
  const campaign = won.pins.reduce(unpinned, won);
  const chronicle = settledOn(1, [], campaign);
  expect(stackedIn(chronicle, won.pins).length).toBeGreaterThan(0);
  expect(stackedIn(chronicle, campaign.pins)).toEqual([]);

  await openSaved(page, chronicle, campaign);
  const seen = await readings(page, [ROWS_FRAME, LEDGER_PANEL, LEDGER_TAB]);
  const ledger = pieceOnScreenOf(seen(LEDGER_PANEL));
  const tab = pieceOnScreenOf(seen(LEDGER_TAB));
  const frame = seen(ROWS_FRAME).boundsOnScreen;
  expect(ledger.y + ledger.height - (tab.y + tab.height)).toBeCloseTo(tab.y - ledger.y);
  expect(frame.y).toBeCloseTo(ledger.y);
  expect(frame.y + frame.height).toBeCloseTo(ledger.y + ledger.height);

  await click(page, LEDGER_TAB);
  await expect.poll(() => standing(page, LEDGER_PANEL)).toBe(false);
  await rested(page);
  const folded = await readings(page, [LEDGER_TAB, SIGN, TALLY]);
  const closed = pieceOnScreenOf(folded(LEDGER_TAB));
  expect([folded(SIGN).standing, folded(TALLY).standing]).toEqual([true, false]);
  expect(folded(SIGN).onScreen.y).toBeCloseTo(closed.y + closed.height / 2, 0);

  expect(problems).toEqual([]);
});

test('the pinned achievements’ ledger stands against the screen’s left edge and runs on past it, under the resource bar, at one height on the design window and on a wide one, and its tab shows past its outer edge, its inner end under the ledger', async ({
  page,
}) => {
  const problems = watch(page);
  const campaign = wonCampaign();
  const { chronicle } = paidOnDeer(HUNT, [], campaign);

  /** Where the rows' frame, the ledger, its tab, the resource bar and the map's frame stand on the page. */
  const laidOut = async () => {
    const seen = await readings(page, [ROWS_FRAME, LEDGER_PANEL, LEDGER_TAB, 'resource-bar']);
    return {
      row: seen(ROWS_FRAME).boundsOnScreen,
      unit: seen(ROWS_FRAME).onScreen.unit,
      ledger: pieceOnScreenOf(seen(LEDGER_PANEL)),
      tab: pieceOnScreenOf(seen(LEDGER_TAB)),
      bar: seen('resource-bar').boundsOnScreen,
      frame: await mapFrame(page),
    };
  };

  await page.setViewportSize(DESIGN_WINDOW);
  await openSaved(page, chronicle, campaign);
  const narrow = await laidOut();
  expect(narrow.row.x).toBeCloseTo(narrow.frame.x);
  expect(narrow.ledger.x).toBeLessThan(narrow.frame.x);
  expect(narrow.ledger.x + narrow.ledger.width).toBeCloseTo(narrow.row.x + narrow.row.width);
  expect(narrow.ledger.y).toBeCloseTo(narrow.row.y);
  expect(narrow.row.y).toBeGreaterThan(narrow.bar.y + narrow.bar.height);
  const right = narrow.row.x + narrow.row.width;
  expect(narrow.tab.x).toBeLessThan(right);
  expect(narrow.tab.x + narrow.tab.width).toBeGreaterThan(right);
  expect(narrow.tab.y).toBeGreaterThan(narrow.row.y);

  await page.setViewportSize(WIDE);
  await expect.poll(async () => (await mapFrame(page)).width).toBeCloseTo(WIDE.width, 0);
  await rested(page);
  const wide = await laidOut();
  expect(wide.row.x).toBeCloseTo(wide.frame.x);
  expect((wide.row.y - wide.frame.y) / wide.unit).toBeCloseTo(
    (narrow.row.y - narrow.frame.y) / narrow.unit,
  );

  expect(problems).toEqual([]);
});

test('a left click on the tab folds the ledger into the screen’s edge and lets the card being aimed go: no row stands, and the tab stands alone on the edge at the height it stood, its sign turned, reading the tally the rules give, and naming itself under it on the rest; a second click brings the rows back, and the chronicle screen opened again by Continue with the ledger folded stands unfolded', async ({
  page,
}) => {
  const problems = watch(page);
  const campaign = wonCampaign();
  const paid = paidOnDeer(HUNT, [], campaign);
  const stack = stackedIn(paid.chronicle, campaign.pins);
  const names = [
    CAPSTONE_NAME,
    ...stack.map((technology) => `${pinnedAchievement(technology)}-name`),
  ];
  const tally = text('achievement.tally', {
    reached: stack.filter((technology) => rowOf(paid.chronicle, technology).reached).length,
    pinned: stack.length,
  });
  expect(stack.length).toBeGreaterThan(0);

  /** What the ledger and its tab show, in one question to the page. */
  const laidOut = async () => {
    const seen = await readings(page, [
      ...names,
      ROWS_FRAME,
      LEDGER_PANEL,
      LEDGER_TAB,
      SIGN,
      TALLY,
    ]);
    return {
      rows: names.map((name) => seen(name).standing),
      ledger: seen(LEDGER_PANEL).standing,
      tab: pieceOnScreenOf(seen(LEDGER_TAB)),
      turn: seen(SIGN).axes.x.x,
      tally: seen(TALLY).standing ? seen(TALLY).text : undefined,
      edge: seen(ROWS_FRAME).boundsOnScreen.x,
    };
  };
  const unfolded = { rows: names.map(() => true), ledger: true, tally: undefined };

  await openSaved(page, paid.chronicle, campaign);
  const open = await laidOut();
  expect(open).toMatchObject(unfolded);
  expect(open.turn).toBeGreaterThan(0);

  await click(page, `hand-${paid.index}`);
  await aimed(page);
  await click(page, LEDGER_TAB);
  await expect.poll(() => standing(page, 'aim')).toBe(false);
  await rested(page);
  const folded = await laidOut();
  expect(folded).toMatchObject({ rows: names.map(() => false), ledger: false, tally });
  expect(folded.tab.x).toBeLessThan(open.edge);
  expect(folded.tab.x + folded.tab.width).toBeGreaterThan(open.edge);
  expect(folded.tab.y).toBeCloseTo(open.tab.y);
  expect(folded.turn).toBeLessThan(0);
  expect(await chronicleOf(page)).toEqual(paid.chronicle);

  const at = await onScreen(page, LEDGER_TAB);
  await page.mouse.move(at.x, at.y);
  await expect.poll(() => tooltipUp(page, 'tooltip-ui')).toBe(true);
  expect(await tooltipLines(page, 'tooltip-ui')).toEqual([
    { text: text('button.pinned-achievements'), bold: false },
  ]);
  const bubble = (await readings(page, ['tooltip-ui']))('tooltip-ui').boundsOnScreen;
  expect(bubble.y).toBeGreaterThan(folded.tab.y + folded.tab.height);

  await click(page, LEDGER_TAB);
  await expect.poll(async () => (await laidOut()).ledger).toBe(true);
  const back = await laidOut();
  expect(back).toMatchObject(unfolded);
  expect(back.turn).toBeGreaterThan(0);

  await click(page, LEDGER_TAB);
  await expect.poll(async () => (await laidOut()).ledger).toBe(false);
  await click(page, 'menu-button');
  await expect.poll(() => standing(page, 'menu')).toBe(true);
  await mainMenuThenContinue(page);
  await expect.poll(() => standing(page, 'capstone')).toBe(true);
  await capstoneClosed(page);
  expect(await laidOut()).toMatchObject(unfolded);

  expect(problems).toEqual([]);
});

test('a chronicle whose capstone has not landed stands the capstone’s row on its one line reading the word, with no glow open or folded; one whose capstone has landed stands the row reading its count, what passes it and what it lays on every turn, its glow standing and none round the tab, a name in the row showing its small card on the rest and a left click on the row raising the capstone’s window; folded, the glow stands round the tab', async ({
  page,
}) => {
  const problems = watch(page);
  const campaign = wonCampaign();
  const { before, landed } = beforeTheLanding(
    'lands a capstone laying something on every turn, dealing nothing',
    (before, landed) =>
      landed.deals.length === 0 && capstoneLays(landed.timeline.capstone.id) !== undefined
        ? { before, landed }
        : undefined,
    { campaign, readied: cleared },
  );
  const { id } = landed.timeline.capstone;
  const { need } = capstoneOf(CATALOGUE, id);
  const passes = capstonePasses(id, need);
  const [named] = namedIn(passes);
  const first = `${pinnedAchievement(stackedIn(landed, campaign.pins)[0])}-rule`;
  const parts = [
    CAPSTONE_NAME,
    CAPSTONE_WORD,
    CAPSTONE_COUNT,
    CAPSTONE_GOAL,
    CAPSTONE_LAYS,
    CAPSTONE_GLOW,
    LEDGER_TAB_GLOW,
    LEDGER_PANEL,
    first,
  ];
  expect([capstoneLanded(before), capstoneLanded(landed)]).toEqual([false, true]);
  expect(named).toBeDefined();

  await openSaved(page, before, campaign);
  const open = await readings(page, parts);
  expect(
    [
      CAPSTONE_WORD,
      CAPSTONE_COUNT,
      CAPSTONE_GOAL,
      CAPSTONE_LAYS,
      CAPSTONE_GLOW,
      LEDGER_TAB_GLOW,
    ].map((part) => open(part).standing),
  ).toEqual([true, false, false, false, false, false]);
  expect(open(CAPSTONE_WORD).text).toBe(text('capstone.word'));
  await click(page, LEDGER_TAB);
  await expect.poll(() => standing(page, LEDGER_PANEL)).toBe(false);
  await rested(page);
  expect(await standing(page, LEDGER_TAB_GLOW)).toBe(false);

  await openSaved(page, landed, campaign);
  const seen = await readings(page, parts);
  expect(
    [
      CAPSTONE_WORD,
      CAPSTONE_COUNT,
      CAPSTONE_GOAL,
      CAPSTONE_LAYS,
      CAPSTONE_GLOW,
      LEDGER_TAB_GLOW,
    ].map((part) => seen(part).standing),
  ).toEqual([false, need > 1, true, true, true, false]);
  expect([seen(CAPSTONE_COUNT).text, seen(CAPSTONE_GOAL).text, seen(CAPSTONE_LAYS).text]).toEqual([
    text('achievement.count', { count: capstoneCountOn(CATALOGUE, landed), need }),
    passes,
    capstoneLays(id),
  ]);
  const name = seen(CAPSTONE_NAME).boundsOnScreen;
  const goal = seen(CAPSTONE_GOAL).boundsOnScreen;
  const lays = seen(CAPSTONE_LAYS).boundsOnScreen;
  const foot = seen(first).boundsOnScreen.y;
  expect(open(first).boundsOnScreen.y).toBeLessThan(goal.y + goal.height);
  expect(goal.y).toBeGreaterThan(name.y + name.height / 2);
  expect(lays.y).toBeGreaterThan(goal.y + goal.height / 2);
  expect(foot).toBeGreaterThan(lays.y + lays.height / 2);

  const at = await nameOnScreen(page, `${CAPSTONE}-face`);
  await page.mouse.move(at.x, at.y);
  await expect.poll(() => cardOnFace(page, 'small-card-0')).toBe(standsFor(named));
  await click(page, CAPSTONE_NAME);
  await expect.poll(() => standing(page, 'capstone')).toBe(true);
  await capstoneClosed(page);
  expect(await chronicleOf(page)).toEqual(landed);

  await click(page, LEDGER_TAB);
  await expect.poll(() => standing(page, LEDGER_PANEL)).toBe(false);
  await rested(page);
  const folded = await readings(page, [CAPSTONE_GLOW, LEDGER_TAB_GLOW]);
  expect([folded(CAPSTONE_GLOW).standing, folded(LEDGER_TAB_GLOW).standing]).toEqual([false, true]);

  expect(problems).toEqual([]);
});

test('a chronicle of the first age beside a campaign pinning a technology of the second shows nothing of it: the ledger and its tab stand with the capstone’s row alone', async ({
  page,
}) => {
  const problems = watch(page);
  const campaign = wonCampaign();
  const choices = withAge(
    CATALOGUE,
    campaign,
    openingChoices(CATALOGUE, campaign),
    firstAge(CATALOGUE),
  );
  const chronicle = settledOn(1, [], campaign, choices);
  expect(campaign.pins).toContain(HUNTING);

  await openSaved(page, chronicle, campaign, choices);
  const shown = [pinnedAchievement(HUNTING), LEDGER_PANEL, LEDGER_TAB, CAPSTONE_NAME];
  const seen = await readings(page, shown);
  expect(shown.map((name) => seen(name).standing)).toEqual([false, true, true, true]);

  expect(problems).toEqual([]);
});
