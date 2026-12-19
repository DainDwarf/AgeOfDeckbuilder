import { expect, type Page, test } from '@playwright/test';
import { CATALOGUE } from '../src/content/catalogue';
import { available, type Campaign } from '../src/rules/campaign';
import {
  ageOf,
  ageUnlockedBy,
  earningOf,
  firstAge,
  technologyOf,
  victoryTechnologyOf,
} from '../src/rules/catalogue';
import { paintingOf, paintingToComeOf } from '../src/ui/age-paintings';
import { DEFAULTS } from '../src/ui/bindings';
import { buildingFace, cardFaceAtStart, type Face } from '../src/ui/face';
import { medallionFrameOf } from '../src/ui/medallion-picture';
import { achievementGoal, technologyName, text } from '../src/ui/text';
import { referencesIn } from '../src/ui/text-run';
import { learnedWithNeeds } from '../tools/learned-with-needs';
import {
  cardOnFace,
  DESIGN_WINDOW,
  medallion,
  medallionReads,
  onScreen,
  openCampaign,
  PAST_HANDOVER,
  reacted,
  readings,
  resizedTo,
  rested,
  standing,
  tutoredCampaign,
  unlocksRead,
  waitGameClock,
  watch,
  wonCampaign,
} from './chronicle-screen';

/** The first age of the catalogue, the technology its achievement earns, and the age that one unlocks. */
const AGE = firstAge(CATALOGUE);
const [EARNED] = Object.values(ageOf(CATALOGUE, AGE).achievements);
const TECHNOLOGY = EARNED.technology;
const NEXT = ageUnlockedBy(CATALOGUE, TECHNOLOGY);

/** The last age of the catalogue, and the technology its victory earns. */
const AGES = Object.keys(CATALOGUE.ages);
const LAST = AGES[AGES.length - 1];
const VICTORY_TECHNOLOGY = victoryTechnologyOf(CATALOGUE, LAST);

/** The first technology of the catalogue unlocking more than one card, and the cards it unlocks. */
const [SEVERAL, SEVERAL_CARDS] = (() => {
  for (const [id, { unlocks }] of Object.entries(CATALOGUE.technologies)) {
    const cards = Object.keys(unlocks.cards);
    if (cards.length > 1) return [id, cards] as const;
  }
  throw new Error('no technology of the catalogue unlocks more than one card');
})();

/** A new campaign that has learned what `SEVERAL` needs, and so the first age's technology. */
function severalAvailable() {
  const campaign = learnedWithNeeds(
    CATALOGUE,
    tutoredCampaign(),
    technologyOf(CATALOGUE, SEVERAL).needs,
  );
  expect(available(CATALOGUE, SEVERAL, campaign.technologies)).toBe(true);
  expect(campaign.technologies).toContain(TECHNOLOGY);
  return campaign;
}

/**
 * On a campaign, the first technology it holds available beside `SEVERAL` that unlocks a card whose
 * face draws a name, in its rules or as what it goes on, and that card.
 */
function namingBeside(campaign: Campaign): { technology: string; card: string } {
  for (const [technology, { unlocks }] of Object.entries(CATALOGUE.technologies)) {
    if (technology === SEVERAL || campaign.technologies.includes(technology)) continue;
    if (!available(CATALOGUE, technology, campaign.technologies)) continue;
    for (const card of Object.keys(unlocks.cards)) {
      const { rules, goesOn } = cardFaceAtStart(CATALOGUE, card, undefined);
      if (referencesIn(rules).length + goesOn.length > 0) return { technology, card };
    }
  }
  throw new Error('no technology available beside SEVERAL unlocks a card whose face draws a name');
}

/** The frame a medallion picturing that face holds. */
function picturing(face: Face): string {
  return medallionFrameOf({ kind: 'face', face });
}

/** The building the first age's technology unlocks for the city. */
function cityBuilding(): string {
  const { city } = technologyOf(CATALOGUE, TECHNOLOGY).unlocks;
  if (city === undefined) throw new Error(`${TECHNOLOGY} unlocks no city's building`);
  return city.building;
}

/** Where the tree stands, in design units: its left end, and where the ground of the age to come ends. */
async function treeEnds(page: Page): Promise<{ left: number; right: number }> {
  const seen = await readings(page, ['tree', 'ground-to-come']);
  return { left: seen('tree').place.x, right: seen('ground-to-come').across.right };
}

/** The room's two edges, in design units: what the screen shows on a window of the design's size. */
function roomEdges(page: Page): Promise<{ left: number; right: number }> {
  return page.evaluate(() => {
    const view = window.game?.scene.getScene('campaign').cameras.main.worldView;
    if (view === undefined) throw new Error('there is no campaign screen');
    return { left: view.left, right: view.right };
  });
}

test('a technology stands as a round holding the art of the first card it unlocks, its name under the round and its line under the name: the influence its achievement pays and a card’s sign for each card; a learned one’s round holds its city’s card’s art, the check mark before its name and its line crossed out, on the border between its age’s ground and the next; an unknown one’s round reads ? and ??? under it, and no line', async ({
  page,
}) => {
  const problems = watch(page);
  const campaign = severalAvailable();
  const unknown = Object.keys(CATALOGUE.technologies).find(
    (id) => !campaign.technologies.includes(id) && !available(CATALOGUE, id, campaign.technologies),
  );
  if (unknown === undefined) throw new Error('every technology stands learned or available');
  const several = medallion(SEVERAL);
  const learned = medallion(TECHNOLOGY);
  const { influence } = earningOf(CATALOGUE, SEVERAL).achievement;

  await openCampaign(page, campaign);

  expect(await medallionReads(page, SEVERAL)).toMatchObject({
    state: 'available',
    name: technologyName(SEVERAL),
    line: { influence: influence > 0 ? String(influence) : undefined, cards: SEVERAL_CARDS.length },
  });
  expect(await medallionReads(page, TECHNOLOGY)).toMatchObject({
    state: 'learned',
    name: text('medallion.learned', { technology: technologyName(TECHNOLOGY) }),
  });
  expect(await medallionReads(page, unknown)).toEqual({
    state: 'unknown',
    name: text('medallion.unknown'),
    line: { influence: undefined, cards: 0 },
    reading: undefined,
  });

  const parts = (id: string): string[] =>
    ['round', 'picture', 'name', 'line', 'crossed', 'unknown'].map((part) => `${id}-${part}`);
  const seen = await readings(page, [
    ...parts(several),
    ...parts(learned),
    ...parts(medallion(unknown)),
    `ground-${AGE}`,
    `ground-${NEXT}`,
  ]);
  expect(seen(`${several}-picture`).frame).toBe(
    picturing(cardFaceAtStart(CATALOGUE, SEVERAL_CARDS[0], undefined)),
  );
  expect(seen(`${learned}-picture`).frame).toBe(picturing(buildingFace(CATALOGUE, cityBuilding())));
  expect(seen(`${medallion(unknown)}-picture`).standing).toBe(false);
  expect(seen(`${medallion(unknown)}-unknown`).text).toBe(text('medallion.unknown-round'));

  for (const id of [several, learned]) {
    const round = seen(`${id}-round`).onScreen;
    const picture = seen(`${id}-picture`).onScreen;
    const name = seen(`${id}-name`).onScreen;
    const line = seen(`${id}-line`).boundsOnScreen;
    expect(picture.x).toBeCloseTo(round.x, 0);
    expect(picture.y).toBeCloseTo(round.y, 0);
    expect(name.x).toBeCloseTo(round.x, 0);
    expect(name.y).toBeGreaterThan(round.y);
    expect(line.x + line.width / 2).toBeCloseTo(round.x, -1);
    expect(line.y).toBeGreaterThan(name.y);
  }
  expect(seen(`${several}-crossed`).standing).toBe(false);
  const crossed = seen(`${learned}-crossed`).across;
  const struck = seen(`${learned}-line`).across;
  expect(crossed.left).toBeCloseTo(struck.left, -1);
  expect(crossed.right).toBeCloseTo(struck.right, -1);

  const border = (seen(`ground-${AGE}`).across.right + seen(`ground-${NEXT}`).across.left) / 2;
  expect(seen(`${learned}-round`).across.middle).toBeCloseTo(border);

  expect(problems).toEqual([]);
});

test('the pointer on a round raises its reading beside it at once, its name, its goal and what it unlocks; the reading stands with the pointer off the round’s circle toward it and on it, a rest on a card’s name raises that card small, the pointer on the small card keeps both up, the pointer leaving them takes both down, a right click on the name shows the card large, and the pointer on a name the small card draws keeps both up', async ({
  page,
}) => {
  const problems = watch(page);
  const campaign = severalAvailable();
  const several = medallion(SEVERAL);
  const reading = `${several}-reading`;
  const { id, achievement } = earningOf(CATALOGUE, SEVERAL);

  await openCampaign(page, campaign);
  expect(await standing(page, reading)).toBe(false);

  const round = await onScreen(page, `${several}-round`);
  await page.mouse.move(round.x, round.y);
  await rested(page);
  expect(await standing(page, reading)).toBe(true);
  expect((await medallionReads(page, SEVERAL)).reading).toEqual({
    name: technologyName(SEVERAL),
    goal: achievementGoal(id, achievement.need),
    unlocks: unlocksRead(SEVERAL),
  });
  const seen = await readings(page, [reading, `${several}-round`, `${several}-press`]);
  const beside = seen(reading).boundsOnScreen;
  const held = seen(`${several}-round`).boundsOnScreen;
  expect(beside.x).toBeGreaterThan(held.x + held.width);
  expect(beside.y + beside.height / 2).toBeCloseTo(round.y, 0);

  // The upper right corner of the box the round's circle is drawn in, off the circle.
  const pressed = seen(`${several}-press`).boundsOnScreen;
  await page.mouse.move(pressed.x + pressed.width * 0.95, pressed.y + pressed.height * 0.05);
  await reacted(page);
  expect(await standing(page, reading)).toBe(true);

  const card = seen(reading).references.findIndex(
    (reference) => reference.kind === 'card' && reference.id === SEVERAL_CARDS[0],
  );
  const name = seen(reading).namesOnScreen[card];
  await page.mouse.move(name.x, name.y);
  await expect.poll(() => cardOnFace(page, 'small-card-0')).toBe(SEVERAL_CARDS[0]);
  expect(await standing(page, reading)).toBe(true);

  const small = await onScreen(page, 'small-card-0');
  await page.mouse.move(small.x, small.y, { steps: 5 });
  await waitGameClock(page, PAST_HANDOVER);
  const onCard = await readings(page, [reading, 'small-card-0']);
  expect([onCard(reading).standing, onCard('small-card-0').standing]).toEqual([true, true]);

  await page.mouse.move(pressed.x - pressed.width / 4, round.y);
  await expect.poll(() => standing(page, reading)).toBe(false);
  expect(await standing(page, 'small-card-0')).toBe(false);

  await page.mouse.move(round.x, round.y);
  await rested(page);
  await page.mouse.move(name.x, name.y);
  await rested(page);
  await page.mouse.click(name.x, name.y, { button: 'right' });
  await expect.poll(() => cardOnFace(page, 'inspection')).toBe(SEVERAL_CARDS[0]);
  await rested(page);
  expect(await standing(page, reading)).toBe(false);
  await page.keyboard.press('Escape');
  await expect.poll(() => standing(page, 'inspection')).toBe(false);

  const { technology: naming, card: named } = namingBeside(campaign);
  const namingReading = `${medallion(naming)}-reading`;
  const namingRound = await onScreen(page, `${medallion(naming)}-round`);
  await page.mouse.move(namingRound.x, namingRound.y);
  await rested(page);
  const unlocking = (await readings(page, [namingReading]))(namingReading);
  const unlocked =
    unlocking.namesOnScreen[
      unlocking.references.findIndex(
        (reference) => reference.kind === 'card' && reference.id === named,
      )
    ];
  await page.mouse.move(unlocked.x, unlocked.y);
  await expect.poll(() => cardOnFace(page, 'small-card-0')).toBe(named);
  const raised = (await readings(page, ['small-card-0']))('small-card-0');
  await page.mouse.move(raised.onScreen.x, raised.onScreen.y, { steps: 5 });
  const [onSmall] = raised.namesOnScreen;
  await page.mouse.move(onSmall.x, onSmall.y, { steps: 5 });
  await reacted(page);
  const kept = await readings(page, [namingReading, 'small-card-0']);
  expect([kept(namingReading).standing, kept('small-card-0').standing]).toEqual([true, true]);

  expect(problems).toEqual([]);
});

test('a right click on a round shows large the card its picture is of, taking its reading down, and the back key takes the card down and raises no menu', async ({
  page,
}) => {
  const problems = watch(page);
  const campaign = severalAvailable();
  const several = medallion(SEVERAL);

  await openCampaign(page, campaign);
  const round = await onScreen(page, `${several}-round`);
  await page.mouse.move(round.x, round.y);
  await rested(page);
  await page.mouse.click(round.x, round.y, { button: 'right' });
  await expect.poll(() => cardOnFace(page, 'inspection')).toBe(SEVERAL_CARDS[0]);
  await rested(page);
  expect(await standing(page, `${several}-reading`)).toBe(false);

  await page.keyboard.press('Escape');
  await expect.poll(() => standing(page, 'inspection')).toBe(false);
  await rested(page);
  expect(await standing(page, 'menu')).toBe(false);

  expect(problems).toEqual([]);
});

test('on a campaign that learned the first age’s technology, the last age’s victory technology stands available on the border at its ground’s right end, past every other medallion of its age', async ({
  page,
}) => {
  const problems = watch(page);
  const campaign = wonCampaign();
  expect(campaign.technologies).toContain(TECHNOLOGY);
  const victory = medallion(VICTORY_TECHNOLOGY);

  await openCampaign(page, campaign);

  expect((await medallionReads(page, VICTORY_TECHNOLOGY)).state).toBe('available');
  const others = Object.values(ageOf(CATALOGUE, LAST).achievements)
    .map(({ technology }) => medallion(technology))
    .filter((other) => other !== victory);
  const rounds = [victory, ...others].map((id) => `${id}-round`);
  const seen = await readings(page, [`ground-${LAST}`, 'ground-to-come', ...rounds]);
  const border = (seen(`ground-${LAST}`).across.right + seen('ground-to-come').across.left) / 2;
  const round = seen(`${victory}-round`).across;
  expect(round.middle).toBeCloseTo(border);
  for (const other of others) expect(seen(`${other}-round`).across.right).toBeLessThan(round.left);

  expect(problems).toEqual([]);
});

test('the Stone Age’s tree stands whole in the room from its left edge, the ground of the age to come filling the room past its right end, and moves under neither pan key, a drag nor a wheel notch', async ({
  page,
}) => {
  const problems = watch(page);
  await openCampaign(page);
  await rested(page);

  const room = await roomEdges(page);
  const opened = await treeEnds(page);
  expect(opened.left).toBeCloseTo(room.left);
  expect(opened.right).toBeCloseTo(room.right);
  const rounds = Object.keys(CATALOGUE.technologies).map((id) => `${medallion(id)}-round`);
  const seen = await readings(page, rounds);
  for (const round of rounds) {
    const { left, right } = seen(round).across;
    expect(left).toBeGreaterThanOrEqual(room.left);
    expect(right).toBeLessThanOrEqual(room.right);
  }

  for (const control of ['pan-left', 'pan-right'] as const) {
    for (const bound of DEFAULTS[control]) {
      if (bound === undefined) throw new Error(`${control} holds an empty slot by default`);
      const { code } = bound;
      await page.keyboard.down(code);
      await waitGameClock(page, 200);
      await page.keyboard.up(code);
      await rested(page);
      expect(await treeEnds(page)).toEqual(opened);
    }
  }

  const press = await page.locator('canvas').evaluate((canvas: HTMLCanvasElement) => {
    const rect = canvas.getBoundingClientRect();
    return { x: rect.left + rect.width * 0.8, y: rect.top + rect.height * 0.95 };
  });
  await page.mouse.move(press.x, press.y);
  await page.mouse.down();
  await page.mouse.move(press.x - 300, press.y, { steps: 10 });
  await rested(page);
  expect(await treeEnds(page)).toEqual(opened);
  await page.mouse.up();

  await page.mouse.wheel(0, 100);
  await rested(page);
  expect(await treeEnds(page)).toEqual(opened);

  expect(problems).toEqual([]);
});

test('each age’s ground shows its age’s painting and the age to come’s the painting of the age after the last; on a window wider or taller than the design the navbar reaches the window’s top and sides, and the grounds and their wash reach them from the navbar’s foot, down to the window’s foot', async ({
  page,
}) => {
  const problems = watch(page);
  const grounds = [...AGES.map((age) => `ground-${age}`), 'ground-to-come'];
  await page.setViewportSize(DESIGN_WINDOW);
  await openCampaign(page);

  const painted = await readings(
    page,
    grounds.map((ground) => `${ground}-painting`),
  );
  expect(grounds.map((ground) => painted(`${ground}-painting`).texture)).toEqual([
    ...AGES.map((age) => paintingOf(age).key),
    paintingToComeOf(CATALOGUE).key,
  ]);

  // A ground stands from the window's very edge: half a pixel takes in the matrix's single precision.
  const slack = 0.5;
  for (const window of [
    { width: 1720, height: DESIGN_WINDOW.height },
    { width: DESIGN_WINDOW.width, height: 800 },
  ]) {
    await resizedTo(page, window);
    const seen = await readings(page, ['navbar', 'tree-wash', ...grounds]);
    const navbar = seen('navbar').boundsOnScreen;
    expect(navbar.x).toBeLessThanOrEqual(0);
    expect(navbar.y).toBeLessThanOrEqual(0);
    expect(navbar.x + navbar.width).toBeGreaterThanOrEqual(window.width);
    const foot = navbar.y + navbar.height;
    const first = seen(grounds[0]).boundsOnScreen;
    const last = seen(grounds[grounds.length - 1]).boundsOnScreen;
    expect(first.x).toBeLessThan(slack);
    expect(last.x + last.width).toBeGreaterThan(window.width - slack);
    for (const ground of [...grounds, 'tree-wash']) {
      const { y, height } = seen(ground).boundsOnScreen;
      expect(y, ground).toBeCloseTo(foot, 0);
      expect(y + height, ground).toBeGreaterThan(window.height - slack);
    }
    const wash = seen('tree-wash').boundsOnScreen;
    expect(wash.x).toBeLessThan(slack);
    expect(wash.x + wash.width).toBeGreaterThan(window.width - slack);
  }

  expect(problems).toEqual([]);
});
