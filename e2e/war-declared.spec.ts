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
  handLive,
  heldClock,
  kindEntered,
  namedStanding,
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

/** The warning an attack on a unit of the neutral's raises at peace. */
const ATTACK_WARNING = 'attack-warning';

/** The event whose answer declares war, and that answer. */
const GRIEVANCE = 'grievance';
const ESCALATE = 'escalate';

const CAMPAIGN = neutralCampaign();

/** In the page: whether the turn's banner stands, and whether the hand is dead under it. */
function bannerAndHand(): { banner: boolean; dead: boolean } {
  return {
    banner: window.readName?.('turn-banner').standing === true,
    dead: window.game?.scene.getScene<ChronicleScene>('ui').playing === true,
  };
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

  let stood = await framesUntil(page, namedStanding, 'the banner', BANNER);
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

  await framesUntil(page, namedStanding, 'the banner', BANNER);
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
