import { expect, type Page, test } from '@playwright/test';
import type Phaser from 'phaser';
import { CATALOGUE } from '../src/content/catalogue';
import { aimOf } from '../src/rules/cards';
import { cardOf } from '../src/rules/catalogue';
import { admitted, unitsToAct } from '../src/rules/chronicle';
import { type TileCoords, tileKey } from '../src/rules/map';
import { unitDamaged } from '../src/rules/schedule';
import type { Unit } from '../src/rules/units';
import { bobShare } from '../src/ui/bob';
import { BOB_TO_REST, UNIT_BOB } from '../src/ui/breath';
import {
  begun,
  campaignWith,
  carriedBetween,
  chronicleOf,
  cityModeChanged,
  click,
  clockAhead,
  embarkedATurnOn,
  enemiesOf,
  FRAME,
  fiveUnits,
  framesUntil,
  HEAL,
  handLive,
  heldClock,
  idsOf,
  onScreen,
  openSaved,
  playersOf,
  RAFT,
  tileOnScreen,
  watch,
} from './chronicle-screen';

/** How far the page's clock moves between two readings of the units' bobs, a frame drawn at each. */
const STEP = 100;

/** How near its rest a part stands at rest: the hair a motion's end can leave (docs/PHASER.md). */
const HAIR = 1e-5;

/**
 * Where a unit's mark stands its painting, its halo and his canoe about the mark's own point, where it
 * stands every other part, and whether his canoe, its health bar and its faction sign show.
 */
type PartsShown = {
  painting: number;
  halo: number;
  canoe: number;
  others: number[];
  canoeShown: boolean;
  barShown: boolean;
  signShown: boolean;
};

/** What the marks of the units on these tiles stand, in one question to the page. */
function partsOn(page: Page, tiles: readonly TileCoords[]): Promise<PartsShown[]> {
  return page.evaluate(
    (keys) =>
      keys.map((key) => {
        const mark = window.named?.(`unit-${key}`)?.object as
          | Phaser.GameObjects.Container
          | undefined;
        if (mark === undefined) throw new Error(`no unit’s mark stands on ${key}`);
        // `unitMarker` in `src/ui/map-marks.ts`: his canoe, the halo, the painting, then its faction
        // sign's disc and glyph, its badge's, and its health bar.
        const [canoe, halo, painting, ...others] = mark.list as Phaser.GameObjects.Image[];
        const [sign] = others;
        const bar = others[others.length - 1];
        return {
          painting: painting.y,
          halo: halo.y,
          canoe: canoe.y,
          others: others.map(({ y }) => y),
          canoeShown: canoe.visible,
          barShown: bar.visible,
          signShown: sign.visible,
        };
      }),
    tiles.map(tileKey),
  );
}

/** Whether a part risen that far stands at rest. */
function atRest(rise: number): boolean {
  return Math.abs(rise) < HAIR;
}

/**
 * How high each unit handed stands into its bob, in the order handed: how far its painting stands
 * over `rest`, where a painting at rest stands.
 */
async function risesNow(page: Page, units: readonly Unit[], rest: number): Promise<number[]> {
  const parts = await partsOn(
    page,
    units.map(({ tile }) => tile),
  );
  return parts.map(({ painting }) => rest - painting);
}

/** How high each unit handed stands into its bob at each step of the clock for that long, by its number. */
async function risesOver(
  page: Page,
  units: readonly Unit[],
  rest: number,
  span: number,
): Promise<Map<number, number[]>> {
  const rises = new Map<number, number[]>(units.map(({ id }) => [id, []]));
  for (let gone = 0; gone < span; gone += STEP) {
    await clockAhead(page, STEP);
    const now = await risesNow(page, units, rest);
    units.forEach(({ id }, at) => {
      rises.get(id)?.push(now[at]);
    });
  }
  return rises;
}

/**
 * Each unit in `bob` risen at some step of a whole bob on the clock, and each in `still` at rest at
 * every step of it.
 */
async function bobbing(
  page: Page,
  bob: readonly Unit[],
  still: readonly Unit[],
  rest: number,
): Promise<void> {
  const read = await risesOver(page, [...bob, ...still], rest, UNIT_BOB);
  for (const unit of bob) expect(risesOf(read, unit).every(atRest)).toBe(false);
  for (const unit of still) restsFrom(read, unit, 0);
}

/**
 * The clock moved on a step at a time until `done` answers in the page, each unit handed at rest at
 * every step from `from` on.
 */
async function stillUntil(
  page: Page,
  units: readonly Unit[],
  rest: number,
  done: () => boolean,
  from: number,
): Promise<void> {
  let took = 0;
  do {
    if (took > 20_000) throw new Error('what holds the units still never ended');
    await clockAhead(page, STEP);
    took += STEP;
    if (took >= from) expect((await risesNow(page, units, rest)).every(atRest)).toBe(true);
  } while (!(await page.evaluate(done)));
}

/** The rises read of a unit, which throws where none were. */
function risesOf(read: Map<number, number[]>, unit: Unit): number[] {
  const rises = read.get(unit.id);
  if (rises === undefined) throw new Error(`the unit numbered ${unit.id} was never read`);
  return rises;
}

/**
 * A unit at rest at every step read once `from` has passed after the first, whose frame moves
 * nothing a motion added in it (docs/PHASER.md).
 */
function restsFrom(read: Map<number, number[]>, unit: Unit, from: number): void {
  const later = risesOf(read, unit).slice(Math.ceil(from / STEP));
  expect(later.length).toBeGreaterThan(0);
  expect(later.every(atRest)).toBe(true);
}

/**
 * A unit at rest from the reading's start until its share of one bob has passed, then risen within a
 * few steps: its first step risen comes after its share and no more than those steps after it.
 */
function startsOnItsBeat(read: Map<number, number[]>, unit: Unit): void {
  const first = risesOf(read, unit).findIndex((rise) => !atRest(rise));
  expect(first).toBeGreaterThanOrEqual(0);
  const wait = bobShare(unit.id) * UNIT_BOB;
  expect((first + 1) * STEP).toBeGreaterThanOrEqual(wait);
  expect((first + 1) * STEP).toBeLessThanOrEqual(wait + 4 * STEP);
}

/** In the page: whether the mark of the unit on that tile has ended every motion of its own. */
function homeSlid(key: string): boolean {
  const mark = window.named?.(`unit-${key}`)?.object;
  return mark !== undefined && window.game?.scene.getScene('map').tweens.isTweening(mark) === false;
}

/** Where a painting at rest stands: the enemy's, which never bobs. */
async function restOf(page: Page, enemy: Unit): Promise<number> {
  const [parts] = await partsOn(page, [enemy.tile]);
  return parts.painting;
}

/** How far a unit's painting, its halo and his canoe stand over the places they stood at rest. */
function liftOf(
  rest: PartsShown,
  now: PartsShown,
): { painting: number; halo: number; canoe: number } {
  return {
    painting: rest.painting - now.painting,
    halo: rest.halo - now.halo,
    canoe: rest.canoe - now.canoe,
  };
}

test('a unit of the player’s still to act, embarked and hurt, bobs from rest its share of one bob after its selection leaves it, its painting, its halo and its canoe rising together, eased at both ends, to the top half a bob on and back at rest at its end, its health bar, its faction sign and every other part standing still, at the wall clock’s pace on the fastest speed', async ({
  page,
}) => {
  const problems = watch(page);
  const campaign = campaignWith([RAFT]);
  const { chronicle: embarked, warrior, water } = embarkedATurnOn(campaign);
  const chronicle = unitDamaged(embarked, water, 1).chronicle;
  expect(unitsToAct(CATALOGUE, chronicle).has(warrior.id)).toBe(true);

  await page.clock.install();
  await openSaved(page, chronicle, campaign);
  await click(page, 'faction-signs-button');
  const at = await tileOnScreen(page, water);
  await heldClock(page);

  await page.mouse.click(at.x, at.y);
  await begun(page);
  await clockAhead(page, BOB_TO_REST);
  const [rest] = await partsOn(page, [water]);
  expect(rest).toMatchObject({ canoeShown: true, barShown: true, signShown: true });

  await page.mouse.click(at.x, at.y);
  await begun(page);
  await clockAhead(page, bobShare(warrior.id) * UNIT_BOB - FRAME);
  expect(await partsOn(page, [water])).toEqual([rest]);
  let frames = 0;
  let now = rest;
  while (atRest(liftOf(rest, now).painting)) {
    if (frames === 3) throw new Error('the unit never rose after its share of one bob');
    await clockAhead(page, FRAME);
    frames += 1;
    [now] = await partsOn(page, [water]);
  }

  await clockAhead(page, UNIT_BOB / 8 - FRAME);
  const [eighth] = await partsOn(page, [water]);
  await clockAhead(page, UNIT_BOB / 4);
  const [threeEighths] = await partsOn(page, [water]);
  await clockAhead(page, UNIT_BOB / 8);
  const [top] = await partsOn(page, [water]);

  const lift = liftOf(rest, top);
  expect(lift.painting).toBeGreaterThan(0);
  expect(lift.halo).toBeCloseTo(lift.painting, 6);
  expect(lift.canoe).toBeCloseTo(lift.painting, 6);
  expect(liftOf(rest, eighth).painting / lift.painting).toBeLessThan(1 / 4);
  expect(liftOf(rest, threeEighths).painting / lift.painting).toBeGreaterThan(3 / 4);
  for (const read of [eighth, threeEighths, top]) {
    expect(read.others).toEqual(rest.others);
    const { halo, canoe, painting } = liftOf(rest, read);
    expect(halo).toBeCloseTo(painting, 6);
    expect(canoe).toBeCloseTo(painting, 6);
  }

  await clockAhead(page, UNIT_BOB / 2);
  const [ended] = await partsOn(page, [water]);
  expect(ended.others).toEqual(rest.others);
  for (const rise of Object.values(liftOf(rest, ended))) expect(atRest(rise)).toBe(true);

  expect(problems).toEqual([]);
});

test('a dimmed unit of the player’s and an enemy never bob, and the unit selected and each unit a card being aimed admits come to rest within the coming to rest and stand still, each bobbing again from rest on its beat once that has left it', async ({
  page,
}) => {
  const problems = watch(page);
  const campaign = campaignWith([HEAL]);
  const { chronicle, spent, stepper } = fiveUnits(campaign);
  const heal = aimOf(cardOf(CATALOGUE, HEAL));
  if (heal.aim !== 'unit') throw new Error(`${HEAL} is aimed at no unit`);
  const admits = new Set(admitted(CATALOGUE, chronicle, heal).map(tileKey));
  const players = playersOf(chronicle);
  const healed = players.filter(({ tile }) => admits.has(tileKey(tile)));
  expect(healed.length).toBeGreaterThan(1);
  expect(healed.map(({ id }) => id)).not.toContain(stepper.id);
  const [enemy] = enemiesOf(chronicle);
  const lit = players.filter(({ id }) => unitsToAct(CATALOGUE, chronicle).has(id));
  expect(lit.map(({ id }) => id)).not.toContain(spent[0].id);
  const neverBob = [...spent, enemy];
  const watched = [...players, enemy];

  await page.clock.install();
  await openSaved(page, chronicle, campaign);
  const card = await onScreen(page, `hand-${idsOf(chronicle.hand).indexOf(HEAL)}`);
  const at = await tileOnScreen(page, stepper.tile);
  await heldClock(page);
  const rest = await restOf(page, enemy);

  await bobbing(page, lit, neverBob, rest);

  await page.mouse.click(at.x, at.y);
  const selected = await risesOver(page, watched, rest, BOB_TO_REST + UNIT_BOB / 2);
  restsFrom(selected, stepper, BOB_TO_REST);
  for (const unit of healed) expect(risesOf(selected, unit).every(atRest)).toBe(false);

  await page.mouse.click(card.x, card.y);
  const aimed = await risesOver(page, watched, rest, UNIT_BOB + 4 * STEP);
  for (const unit of healed) restsFrom(aimed, unit, BOB_TO_REST);
  startsOnItsBeat(aimed, stepper);

  await page.keyboard.press('Escape');
  const letGo = await risesOver(page, watched, rest, UNIT_BOB + 4 * STEP);
  for (const unit of healed) startsOnItsBeat(letGo, unit);

  for (const read of [selected, aimed, letGo]) {
    for (const unit of neverBob) restsFrom(read, unit, 0);
  }

  expect(problems).toEqual([]);
});

test('a unit of the player’s that bobbed, spent by its step, stands still dimmed once the selection has left it, while the units still to act bob on', async ({
  page,
}) => {
  const problems = watch(page);
  const campaign = campaignWith([HEAL]);
  const { chronicle, stepper, to, stepped } = fiveUnits(campaign);
  const [enemy] = enemiesOf(chronicle);
  const lit = playersOf(chronicle).filter(({ id }) => unitsToAct(CATALOGUE, chronicle).has(id));
  expect(unitsToAct(CATALOGUE, stepped).has(stepper.id)).toBe(false);
  const [chosen, ...others] = lit.filter(({ id }) => id !== stepper.id);
  expect(others.length).toBeGreaterThan(0);
  const spentNow = playersOf(stepped).find(({ id }) => id === stepper.id);
  if (spentNow === undefined) throw new Error('the stepper is gone after its step');

  await page.clock.install();
  await openSaved(page, chronicle, campaign);
  const from = await tileOnScreen(page, stepper.tile);
  const onto = await tileOnScreen(page, to);
  const elsewhere = await tileOnScreen(page, chosen.tile);
  await heldClock(page);
  const rest = await restOf(page, enemy);

  await bobbing(page, lit, [enemy], rest);

  await page.mouse.click(from.x, from.y);
  await begun(page);
  await page.mouse.click(onto.x, onto.y);
  await begun(page);
  await framesUntil(page, handLive, 'the step’s end');
  expect(await chronicleOf(page)).toEqual(stepped);

  await page.mouse.click(elsewhere.x, elsewhere.y);
  const after = await risesOver(page, [spentNow, ...others], rest, UNIT_BOB + 4 * STEP);
  restsFrom(after, spentNow, BOB_TO_REST);
  for (const unit of others) expect(risesOf(after, unit).every(atRest)).toBe(false);

  expect(problems).toEqual([]);
});

test('a unit of the player’s a held press carries comes to rest within the coming to rest and stands still while it is carried, the units still to act bobbing on, and bobs again from rest on its beat once it is let go on its own tile', async ({
  page,
}) => {
  const problems = watch(page);
  const campaign = campaignWith([HEAL]);
  const { chronicle, stepper, to } = fiveUnits(campaign);
  const [enemy] = enemiesOf(chronicle);
  const lit = playersOf(chronicle).filter(({ id }) => unitsToAct(CATALOGUE, chronicle).has(id));
  const others = lit.filter(({ id }) => id !== stepper.id);
  expect(others.length).toBeGreaterThan(0);

  await page.clock.install();
  await openSaved(page, chronicle, campaign);
  const home = await tileOnScreen(page, stepper.tile);
  const away = await tileOnScreen(page, to);
  await heldClock(page);
  const rest = await restOf(page, enemy);

  await bobbing(page, lit, [enemy], rest);

  await carriedBetween(page, home, away);
  const carried = await risesOver(page, lit, rest, BOB_TO_REST + UNIT_BOB);
  restsFrom(carried, stepper, BOB_TO_REST);
  for (const unit of others) expect(risesOf(carried, unit).every(atRest)).toBe(false);

  await page.mouse.move(home.x, home.y, { steps: 5 });
  await page.mouse.up();
  await framesUntil(page, homeSlid, 'the slide home’s end', tileKey(stepper.tile));
  const letGo = await risesOver(page, [stepper], rest, UNIT_BOB + 4 * STEP);
  startsOnItsBeat(letGo, stepper);
  expect(await chronicleOf(page)).toEqual(chronicle);

  expect(problems).toEqual([]);
});

test('every unit of the player’s comes to rest as city mode comes in and stands still until the mode has gone, each bobbing again from rest on its beat after', async ({
  page,
}) => {
  const problems = watch(page);
  const campaign = campaignWith([HEAL]);
  const { chronicle } = fiveUnits(campaign);
  const [enemy] = enemiesOf(chronicle);
  const players = playersOf(chronicle);
  const lit = players.filter(({ id }) => unitsToAct(CATALOGUE, chronicle).has(id));

  await page.clock.install();
  await openSaved(page, chronicle, campaign);
  await heldClock(page);
  const rest = await restOf(page, enemy);

  await bobbing(page, lit, [enemy], rest);

  await page.keyboard.press('c');
  const inMode = await risesOver(page, players, rest, BOB_TO_REST + UNIT_BOB / 2);
  for (const unit of players) restsFrom(inMode, unit, BOB_TO_REST);

  await page.keyboard.press('c');
  await stillUntil(page, players, rest, cityModeChanged, 0);

  const after = await risesOver(page, players, rest, UNIT_BOB + 4 * STEP);
  for (const unit of lit) startsOnItsBeat(after, unit);

  expect(problems).toEqual([]);
});

test('every unit of the player’s comes to rest as End turn is pressed and stands still while the end of turn plays out, each bobbing again from rest on its beat once it has ended', async ({
  page,
}) => {
  const problems = watch(page);
  const campaign = campaignWith([HEAL]);
  const { chronicle } = fiveUnits(campaign);
  const [enemy] = enemiesOf(chronicle);
  const players = playersOf(chronicle);
  const lit = players.filter(({ id }) => unitsToAct(CATALOGUE, chronicle).has(id));

  await page.clock.install();
  await openSaved(page, chronicle, campaign);
  const button = await onScreen(page, 'end-turn');
  await heldClock(page);
  const rest = await restOf(page, enemy);

  await bobbing(page, lit, [enemy], rest);

  await page.mouse.click(button.x, button.y);
  await stillUntil(page, players, rest, handLive, BOB_TO_REST + STEP);

  const next = await chronicleOf(page);
  const acting = playersOf(next).filter(({ id }) => unitsToAct(CATALOGUE, next).has(id));
  expect(acting.length).toBeGreaterThan(1);
  const after = await risesOver(page, acting, rest, UNIT_BOB + 4 * STEP);
  for (const unit of acting) startsOnItsBeat(after, unit);

  expect(problems).toEqual([]);
});
