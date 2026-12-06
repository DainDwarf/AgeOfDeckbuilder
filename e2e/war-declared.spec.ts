import { expect, test } from '@playwright/test';
import { CATALOGUE } from '../src/content/catalogue';
import { neutralOf } from '../src/rules/catalogue';
import { apply, declaresWar, outcome, type UnitCommand } from '../src/rules/chronicle';
import { warDeclared } from '../src/rules/city';
import { neighbours, type TileCoords, tileAt, tileKey } from '../src/rules/map';
import { answerCase } from '../src/rules/schedule';
import { inSight } from '../src/rules/sight';
import type { Chronicle } from '../src/rules/state';
import { relationsOf, unitAt } from '../src/rules/units';
import type { ChronicleScene } from '../src/ui/chronicle-scene';
import { text } from '../src/ui/text';
import { TURN_BANNER_LENGTH } from '../src/ui/turn-banner-shape';
import {
  besideTheNeutralCity,
  broughtIn,
  chronicleOf,
  click,
  clockAhead,
  FRAME,
  firstDealtAlone,
  framesUntil,
  heldClock,
  kindEntered,
  neutralAge,
  neutralCampaign,
  offeredOn,
  onDesignedSpeed,
  openSaved,
  readings,
  readingsAndUnitMarks,
  rested,
  restedOnDeal,
  ringedTile,
  seedOneFreed,
  standing,
  tileOnScreen,
  unitEntered,
  watch,
  wonCampaign,
} from './chronicle-screen';

const BANNER = 'turn-banner';
const WORDS = 'turn-banner-title';

/** The warning a step onto a tile the neutral holds raises at peace. */
const WARNING = 'move-warning';

/** The warning an attack on a unit of the neutral's raises at peace. */
const ATTACK_WARNING = 'attack-warning';

/** The event whose answer declares war, and that answer. */
const GRIEVANCE = 'grievance';
const ESCALATE = 'escalate';

const CAMPAIGN = neutralCampaign();

/** In the page: whether the turn's banner stands. */
function bannerStanding(): boolean {
  return window.readName?.('turn-banner').standing === true;
}

/** In the page: whether the object of that name stands. */
function namedStanding(name: string): boolean {
  return window.readName?.(name).standing === true;
}

/** In the page: whether the chronicle screen has played out what it was handed, the hand live. */
function handLive(): boolean {
  return window.game?.scene.getScene<ChronicleScene>('ui').playing === false;
}

/** In the page: whether the turn's banner stands, and whether the hand is dead under it. */
function bannerAndHand(): { banner: boolean; dead: boolean } {
  return {
    banner: window.readName?.('turn-banner').standing === true,
    dead: window.game?.scene.getScene<ChronicleScene>('ui').playing === true,
  };
}

/**
 * `besideTheNeutralCity`'s turn with a unit of the neutral's entered, as its script enters one, on
 * the first tile beside the neutral's city in sight that leaves the warrior's move landing it on the
 * city; that chronicle, the move, the tile the warrior leaves, and the tile of theirs.
 */
function theirsInSight(): {
  chronicle: Chronicle;
  move: UnitCommand;
  from: TileCoords;
  theirs: TileCoords;
} {
  const { chronicle: beside, move, from } = besideTheNeutralCity();
  const seen = inSight(CATALOGUE, beside);
  const kind = kindEntered(beside);
  const { guard } = neutralOf(CATALOGUE, neutralAge()).scripts;
  for (const theirs of neighbours(move.tile)) {
    if (!seen.has(tileKey(theirs)) || tileAt(beside.tiles, theirs) === undefined) continue;
    if (unitAt(beside.units, theirs) !== undefined) continue;
    const chronicle = unitEntered(beside, {
      type: kind,
      faction: 'neutral',
      script: guard,
      tile: theirs,
    });
    if (unitAt(chronicle.units, theirs)?.faction !== 'neutral') continue;
    const lands = unitAt(outcome(apply(CATALOGUE, chronicle, move)).units, move.tile);
    if (declaresWar(CATALOGUE, chronicle, move) && lands?.id === move.unit) {
      return { chronicle, move, from, theirs };
    }
  }
  throw new Error('no unit of the neutral’s in sight beside its city leaves the warrior’s step');
}

/**
 * `besideTheNeutralCity`'s turn with a unit of the neutral's entered, as its script enters one, on
 * the first tile beside the warrior in sight it attacks from where it stands; that chronicle, the
 * attack, the warrior's tile, the tile of theirs, and the chronicle the attack's declaration leaves.
 */
function theirsBeside(): {
  chronicle: Chronicle;
  attack: UnitCommand;
  from: TileCoords;
  theirs: TileCoords;
  declared: Chronicle;
} {
  const { chronicle: beside, move, from } = besideTheNeutralCity();
  const seen = inSight(CATALOGUE, beside);
  const kind = kindEntered(beside);
  const { guard } = neutralOf(CATALOGUE, neutralAge()).scripts;
  for (const theirs of neighbours(from)) {
    if (!seen.has(tileKey(theirs)) || tileAt(beside.tiles, theirs) === undefined) continue;
    if (unitAt(beside.units, theirs) !== undefined) continue;
    const chronicle = unitEntered(beside, {
      type: kind,
      faction: 'neutral',
      script: guard,
      tile: theirs,
    });
    if (unitAt(chronicle.units, theirs)?.faction !== 'neutral') continue;
    const attack: UnitCommand = { type: 'attack', unit: move.unit, tile: theirs };
    if (!declaresWar(CATALOGUE, chronicle, attack)) continue;
    const stages = apply(CATALOGUE, chronicle, attack);
    if (stages.some((stage) => stage.kind === 'change' && stage.name === 'move')) continue;
    const group = stages.find((stage) => stage.kind === 'group' && stage.name === 'attack');
    const declaration =
      group?.kind === 'group'
        ? group.stages.find((stage) => stage.kind === 'change' && stage.name === 'relations')
        : undefined;
    if (declaration !== undefined) {
      return { chronicle, attack, from, theirs, declared: declaration.chronicle };
    }
  }
  throw new Error(
    'no unit of the neutral’s in sight beside the warrior is attacked where it stands',
  );
}

test('a step onto the neutral’s land gone through at the warning lands the banner reading War declared over the unit not yet moved, the neutral hostile and a stamp standing on a unit of theirs in sight, and the unit lands only once the banner has gone, the stamps gone with it', async ({
  page,
}) => {
  const problems = watch(page);
  const { chronicle, move, from, theirs } = theirsInSight();
  const landed = outcome(apply(CATALOGUE, chronicle, move));
  const stamp = `war-stamp-${tileKey(theirs)}`;

  onDesignedSpeed(page);
  await page.clock.install();
  await openSaved(page, chronicle, CAMPAIGN);
  await broughtIn(page, move.tile);
  const unit = await tileOnScreen(page, from);
  await page.mouse.click(unit.x, unit.y);
  await expect.poll(() => ringedTile(page)).toBe(tileKey(from));
  await rested(page);
  const city = await tileOnScreen(page, move.tile);
  await page.mouse.click(city.x, city.y);
  await expect.poll(() => standing(page, WARNING)).toBe(true);
  await rested(page);
  await heldClock(page);
  await click(page, `${WARNING}-through`);

  let stood = await framesUntil(page, namedStanding, 'the stamp on theirs', stamp);
  const held = await readingsAndUnitMarks(page, [BANNER, WORDS, stamp], [from, move.tile]);
  expect([held.read(BANNER).standing, held.read(WORDS).text, held.read(stamp).standing]).toEqual([
    true,
    text('chronicle.war-declared'),
    true,
  ]);
  expect(relationsOf(await chronicleOf(page))).toBe('hostile');

  for (;;) {
    const { read, unitMarkOn } = await readingsAndUnitMarks(page, [BANNER], [from, move.tile]);
    if (!read(BANNER).standing) break;
    expect([unitMarkOn(from) !== undefined, unitMarkOn(move.tile)]).toEqual([true, undefined]);
    if (stood > TURN_BANNER_LENGTH + 4 * FRAME) throw new Error('the banner never went');
    await clockAhead(page, FRAME);
    stood += FRAME;
  }
  expect(stood).toBeGreaterThanOrEqual(TURN_BANNER_LENGTH - 2 * FRAME);
  expect(stood).toBeLessThanOrEqual(TURN_BANNER_LENGTH + 2 * FRAME);

  await framesUntil(page, handLive, 'the step played out');
  const after = await readingsAndUnitMarks(page, [BANNER, stamp], [from, move.tile]);
  expect([after.read(BANNER).standing, after.read(stamp).standing]).toEqual([false, false]);
  expect([after.unitMarkOn(from), after.unitMarkOn(move.tile) !== undefined]).toEqual([
    undefined,
    true,
  ]);
  expect(await chronicleOf(page)).toEqual(landed);

  expect(problems).toEqual([]);
});

test('an attack on a unit of the neutral’s beside the warrior gone through at the warning lands the banner with the screen standing on the neutral hostile, the unit attacked untouched, and the attack plays only once the banner has gone', async ({
  page,
}) => {
  const problems = watch(page);
  const { chronicle, attack, from, theirs, declared } = theirsBeside();
  const landed = outcome(apply(CATALOGUE, chronicle, attack));
  expect(relationsOf(declared)).toBe('hostile');

  onDesignedSpeed(page);
  await page.clock.install();
  await openSaved(page, chronicle, CAMPAIGN);
  await broughtIn(page, theirs);
  const unit = await tileOnScreen(page, from);
  await page.mouse.click(unit.x, unit.y);
  await expect.poll(() => ringedTile(page)).toBe(tileKey(from));
  await rested(page);
  const untouched = (await readingsAndUnitMarks(page, [], [theirs])).unitMarkOn(theirs)?.bar;
  const target = await tileOnScreen(page, theirs);
  await page.mouse.click(target.x, target.y);
  await expect.poll(() => standing(page, ATTACK_WARNING)).toBe(true);
  await rested(page);
  await heldClock(page);
  await click(page, `${ATTACK_WARNING}-through`);

  let stood = await framesUntil(page, bannerStanding, 'the banner');
  expect(await chronicleOf(page)).toEqual(declared);
  for (;;) {
    const { read, unitMarkOn } = await readingsAndUnitMarks(page, [BANNER], [theirs]);
    if (!read(BANNER).standing) break;
    expect(unitMarkOn(theirs)?.bar).toEqual(untouched);
    if (stood > TURN_BANNER_LENGTH + 4 * FRAME) throw new Error('the banner never went');
    await clockAhead(page, FRAME);
    stood += FRAME;
  }
  expect(stood).toBeGreaterThanOrEqual(TURN_BANNER_LENGTH - 2 * FRAME);

  await framesUntil(page, handLive, 'the attack played out');
  expect(await chronicleOf(page)).toEqual(landed);

  expect(problems).toEqual([]);
});

test('the grievance’s answer that declares war lands the banner reading War declared with the hand dead under it, and the hand is live once its length has passed', async ({
  page,
}) => {
  const problems = watch(page);
  const campaign = wonCampaign();
  const dealt = firstDealtAlone(GRIEVANCE, campaign);
  const at = offeredOn(dealt).indexOf(ESCALATE);
  const after = outcome(apply(CATALOGUE, dealt, { type: 'take', at }));
  expect(answerCase(CATALOGUE, dealt, GRIEVANCE, ESCALATE)).toBe('war');

  onDesignedSpeed(page);
  await page.clock.install();
  await openSaved(page, dealt, campaign);
  await restedOnDeal(page);
  await heldClock(page);
  await click(page, `deal-card-${at}`);

  await framesUntil(page, bannerStanding, 'the banner');
  const read = await readings(page, [WORDS]);
  expect(read(WORDS).text).toBe(text('chronicle.war-declared'));

  let stood = 0;
  for (let seen = await page.evaluate(bannerAndHand); seen.banner; ) {
    expect(seen.dead).toBe(true);
    if (stood > TURN_BANNER_LENGTH + 4 * FRAME) throw new Error('the banner never went');
    await clockAhead(page, FRAME);
    stood += FRAME;
    seen = await page.evaluate(bannerAndHand);
  }
  expect(stood).toBeGreaterThanOrEqual(TURN_BANNER_LENGTH - 2 * FRAME);
  await framesUntil(page, handLive, 'the hand live');
  expect(await chronicleOf(page)).toEqual(after);

  expect(problems).toEqual([]);
});

test('a chronicle opened on a hostile neutral lands no banner', async ({ page }) => {
  const problems = watch(page);
  const hostile = warDeclared(seedOneFreed().chronicle).chronicle;

  await openSaved(page, hostile, CAMPAIGN);
  const read = await readings(page, [BANNER, WORDS]);
  expect([read(BANNER).standing, read(WORDS).text]).toEqual([false, '']);

  expect(problems).toEqual([]);
});
