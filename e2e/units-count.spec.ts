import { expect, type Page, test } from '@playwright/test';
import { CATALOGUE } from '../src/content/catalogue';
import { unitKind } from '../src/rules/catalogue';
import { apply, byHand, outcome, unitsToAct } from '../src/rules/chronicle';
import { CENTRE, type TileCoords, tileKey } from '../src/rules/map';
import { type Chronicle, dealWaiting } from '../src/rules/state';
import { type Unit, unitAt, unitOf } from '../src/rules/units';
import { darkeningOf, LOOK } from '../src/ui/look';
import { text } from '../src/ui/text';
import {
  campaignWith,
  chronicleOf,
  click,
  DESIGN_WINDOW,
  dealMinimized,
  dragUnit,
  firstSeed,
  freeFor,
  freeGround,
  HEAL,
  hurtBesideAnEnemy,
  idsOf,
  launchedAs,
  onScreen,
  openSaved,
  pieceOnScreenOf,
  pieceWorn,
  playedOn,
  playerCityTile,
  playersOf,
  readings,
  resizedTo,
  rested,
  restedOnDeal,
  ringedTile,
  SCOUT,
  settledOn,
  spentOn,
  standing,
  stoppedOnDeal,
  tooltipLines,
  tooltipUp,
  unitEntered,
  unitMarksOn,
  WARRIOR,
  WIDE,
  watch,
} from './chronicle-screen';

const CAMPAIGN = campaignWith([HEAL]);

/** The count's button and the count it reads. */
const BUTTON = 'units-to-act';
const COUNT = 'units-to-act-count';

/** Five units of the player's, two of them spent, and the step that spends a third. */
type FiveUnits = {
  readonly chronicle: Chronicle;
  readonly spent: readonly Unit[];
  readonly stepper: Unit;
  readonly to: TileCoords;
  readonly stepped: Chronicle;
};

/**
 * `hurtBesideAnEnemy`'s chronicle with three warriors of the player's entered two and three tiles off
 * the city, the first two each spent by the step `spentOn` finds, and that step for the third.
 */
function fiveUnits(): FiveUnits {
  const { chronicle: hurt } = hurtBesideAnEnemy(CAMPAIGN);
  const warrior = unitKind(CATALOGUE, WARRIOR);
  let grown = hurt;
  const spent: number[] = [];
  for (const tile of [2, 3].flatMap((away) => freeGround(hurt, WARRIOR, away))) {
    if (!freeFor(grown, warrior, tile)) continue;
    const entered = unitEntered(grown, { type: WARRIOR, faction: 'player', tile });
    const unit = unitAt(entered.units, tile);
    const step = unit === undefined ? undefined : spentOn(entered, unit, spent);
    if (unit === undefined || step === undefined) continue;
    if (spent.length < 2) {
      grown = step.after;
      spent.push(unit.id);
      continue;
    }
    const players = playersOf(entered);
    const acting = players.filter(({ id }) => !spent.includes(id)).map(({ id }) => id);
    if (players.length !== 5 || [...unitsToAct(CATALOGUE, entered)].join() !== acting.join()) {
      throw new Error(
        'the five units of the player’s are not three that can still act and two spent',
      );
    }
    return {
      chronicle: entered,
      spent: spent.flatMap((id) => unitOf(entered.units, id) ?? []),
      stepper: unit,
      to: step.to,
      stepped: step.after,
    };
  }
  throw new Error('no ground off the city takes three warriors each spent by one step');
}

/**
 * The chronicle with every unit of the player's that can still act spent, one after another: the
 * first unit its attack reaches attacked, or else the step that spends its last move points taken.
 */
function everyUnitSpent(chronicle: Chronicle): Chronicle {
  let left = chronicle;
  for (const id of unitsToAct(CATALOGUE, chronicle)) {
    const unit = unitOf(left.units, id);
    if (unit === undefined) throw new Error(`no unit numbered ${id} stands`);
    const [target] = byHand(CATALOGUE, left, unit).targets;
    const next =
      target === undefined
        ? spentOn(left, unit, [])?.after
        : outcome(apply(CATALOGUE, left, { type: 'attack', unit: id, tile: target.tile }));
    if (next === undefined) throw new Error(`nothing spends the unit numbered ${id}`);
    left = next;
  }
  if (unitsToAct(CATALOGUE, left).size > 0) {
    throw new Error('a unit of the player’s can still act once each has attacked or stepped');
  }
  return left;
}

/** Seed 1's settle phase with the city settled on the centre and its first worker entered on it. */
function settlingWithAWorker(): Chronicle {
  const settling = playedOn(launchedAs(1), 0, CENTRE);
  return playedOn(settling, idsOf(settling.hand).indexOf('first-worker'), playerCityTile(settling));
}

/** The first seed's turn 1 with a scout of the player's entered on its city, stopped on its first deal. */
function dealtOverAScout(): Chronicle {
  return firstSeed(
    'stops on its first deal with a unit of the player’s that can still act',
    (seed) => {
      const settled = settledOn(seed);
      const scouted = unitEntered(settled, {
        type: SCOUT,
        faction: 'player',
        tile: playerCityTile(settled),
      });
      const dealt = stoppedOnDeal(scouted);
      const acts = dealWaiting(dealt) && dealt.ending === undefined;
      return acts && unitsToAct(CATALOGUE, dealt).size > 0 ? dealt : undefined;
    },
  );
}

/**
 * The count the button reads and where it stands on the page, nothing while it is down, and where End
 * turn and End turn's chip stand, in one question to the page.
 */
async function countShown(page: Page) {
  const read = await readings(page, [BUTTON, COUNT, 'end-turn', 'end-turn-count-chip']);
  const standsUp = read(BUTTON).standing;
  return {
    count: standsUp ? read(COUNT).text : undefined,
    button: standsUp ? pieceOnScreenOf(read(BUTTON)) : undefined,
    endTurn: pieceOnScreenOf(read('end-turn')),
    chip: pieceOnScreenOf(read('end-turn-count-chip')),
  };
}

/** The button reading the count, centred over End turn and clear of its chip. */
async function readsOverEndTurn(page: Page, count: number): Promise<void> {
  const shown = await countShown(page);
  expect(shown.count).toBe(String(count));
  const { button, endTurn, chip } = shown;
  if (button === undefined) throw new Error('the count of units to act is down');
  expect(button.x + button.width / 2).toBeCloseTo(endTurn.x + endTurn.width / 2, 0);
  expect(button.y + button.height).toBeLessThan(chip.y);
}

test('a button over End turn reads the count of the player’s units that can still act, centred over End turn and clear of its chip, on the smallest window and on a wide one', async ({
  page,
}) => {
  const problems = watch(page);
  const { chronicle } = fiveUnits();
  const count = unitsToAct(CATALOGUE, chronicle).size;

  await page.setViewportSize(DESIGN_WINDOW);
  await openSaved(page, chronicle, CAMPAIGN);
  await readsOverEndTurn(page, count);

  await resizedTo(page, WIDE);
  await readsOverEndTurn(page, count);

  expect(problems).toEqual([]);
});

test('a step that leaves a unit nothing to do takes it off the count as the map dims it, and with every unit of the player’s spent the button is down', async ({
  page,
}) => {
  const problems = watch(page);
  const { chronicle, stepper, to, stepped } = fiveUnits();
  const dim = darkeningOf(LOOK.unitDim);

  await openSaved(page, chronicle, CAMPAIGN);
  await dragUnit(page, stepper.tile, to);

  expect(await chronicleOf(page)).toEqual(stepped);
  await expect
    .poll(async () => (await countShown(page)).count)
    .toBe(String(unitsToAct(CATALOGUE, stepped).size));
  expect((await unitMarksOn(page, [to]))[0]?.painting).toBe(dim);

  await openSaved(page, everyUnitSpent(stepped), CAMPAIGN);
  expect(await standing(page, BUTTON)).toBe(false);

  expect(problems).toEqual([]);
});

test('the button is down on the settle phase, and while a deal stands, its window whole or minimized, though units of the player’s can still act', async ({
  page,
}) => {
  const problems = watch(page);
  const settling = settlingWithAWorker();
  const dealt = dealtOverAScout();
  expect(unitsToAct(CATALOGUE, settling).size).toBeGreaterThan(0);

  await openSaved(page, settling);
  expect(await standing(page, BUTTON)).toBe(false);

  await openSaved(page, dealt);
  await restedOnDeal(page);
  expect(await standing(page, BUTTON)).toBe(false);
  await dealMinimized(page);
  expect(await standing(page, BUTTON)).toBe(false);

  expect(problems).toEqual([]);
});

test('the rest on the button raises its name over it, and a left click on it leaves the selection and the map’s view as they stood, the button wearing neither the hover look nor the pressed look', async ({
  page,
}) => {
  const problems = watch(page);
  const { chronicle, spent } = fiveUnits();
  const [selected] = spent;
  const face = `tile-${tileKey(selected.tile)}`;

  await openSaved(page, chronicle, CAMPAIGN);
  await click(page, face);
  await expect.poll(() => ringedTile(page)).toBe(tileKey(selected.tile));
  const stood = await onScreen(page, face);

  const button = await onScreen(page, BUTTON);
  await page.mouse.move(button.x, button.y);
  await expect.poll(() => tooltipUp(page, 'tooltip-ui')).toBe(true);
  expect(await tooltipLines(page, 'tooltip-ui')).toEqual([
    { text: text('button.units-to-act'), bold: false },
  ]);
  const raised = await readings(page, ['tooltip-ui', BUTTON]);
  const bubble = raised('tooltip-ui').boundsOnScreen;
  expect(bubble.y + bubble.height).toBeLessThan(pieceOnScreenOf(raised(BUTTON)).y);
  expect(await pieceWorn(page, BUTTON)).toEqual({ piece: 'silver', look: 'normal' });

  await page.mouse.down();
  await rested(page);
  expect(await pieceWorn(page, BUTTON)).toEqual({ piece: 'silver', look: 'normal' });
  await page.mouse.up();
  await rested(page);

  expect(await ringedTile(page)).toBe(tileKey(selected.tile));
  expect(await onScreen(page, face)).toEqual(stood);
  expect(await chronicleOf(page)).toEqual(chronicle);
  expect(problems).toEqual([]);
});
