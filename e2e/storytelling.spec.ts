import { expect, test } from '@playwright/test';
import { CATALOGUE } from '../src/content/catalogue';
import { gained } from '../src/rules/cards';
import { cardOf } from '../src/rules/catalogue';
import { apply, outcome } from '../src/rules/chronicle';
import { arrived } from '../src/rules/city';
import { unitDamaged } from '../src/rules/schedule';
import type { CardId, Chronicle } from '../src/rules/state';
import { unitAt } from '../src/rules/units';
import { cardName, text } from '../src/ui/text';
import {
  campaignWith,
  chronicleOf,
  civilizationOpened,
  dragOut,
  endedTurn,
  idsOf,
  offeredOn,
  openSaved,
  paidFor,
  paidInHand,
  playedAtNothing,
  playerCityTile,
  readings,
  refusalLines,
  refusalSaid,
  restedOnDeal,
  settledOn,
  standing,
  take,
  watch,
  withOnTop,
} from './chronicle-screen';

/** The card that deals the exhaust pile. */
const STORYTELLING = 'storytelling';

/** A new campaign with a copy of the card added to its deck. */
const CAMPAIGN = campaignWith([STORYTELLING]);

/**
 * The unit card at that place in the hand played on its city's tile, an idle population arrived for
 * it and its cost gained, and the unit it entered killed there by its health in damage.
 */
function unitPlayed(chronicle: Chronicle, index: number): Chronicle {
  const { cost } = cardOf(CATALOGUE, chronicle.hand[index].id);
  const paid = gained(arrived(chronicle, 'player').chronicle, cost).chronicle;
  const played = playedAtNothing(paid, index);
  const city = playerCityTile(played);
  const entered = unitAt(played.units, city);
  if (entered === undefined) throw new Error(`turn ${played.turn} enters no unit on the city`);
  return unitDamaged(played, city, entered.stats.health).chronicle;
}

/**
 * The first seed's turn 1 from the campaign two turns on, each drawing a hand of the deck's unit cards
 * added on top and playing every unit card held, then a turn more drawing the card added on top, paid.
 */
function exhaustedTwoHands(): { readonly chronicle: Chronicle; readonly index: number } {
  const settled = settledOn(1, [], CAMPAIGN);
  const units = [...new Set(civilizationOpened(CAMPAIGN).cards)].filter(
    (id) => cardOf(CATALOGUE, id).kind === 'unit',
  );
  const hand: CardId[] = settled.hand.map((_, at) => units[at % units.length]);
  let chronicle = settled;
  for (let turn = 0; turn < 2; turn += 1) {
    chronicle = endedTurn(withOnTop(chronicle, hand));
    for (let index = chronicle.hand.length - 1; index >= 0; index -= 1) {
      if (cardOf(CATALOGUE, chronicle.hand[index].id).kind === 'unit') {
        chronicle = unitPlayed(chronicle, index);
      }
    }
  }
  const drawn = endedTurn(withOnTop(chronicle, [STORYTELLING]));
  if (!idsOf(drawn.hand).includes(STORYTELLING)) {
    throw new Error(`turn ${drawn.turn} draws no ${STORYTELLING}`);
  }
  return paidFor(drawn, STORYTELLING);
}

test('storytelling played over an exhaust pile holding more cards than a row raises the deal window under its name, dealing the cards the rules deal, every one standing, and a left click on one leaves the chronicle the take leaves, the piles counting it', async ({
  page,
}) => {
  const problems = watch(page);
  const { chronicle: opened, index } = exhaustedTwoHands();
  const dealt = playedAtNothing(opened, index);
  const offered = offeredOn(dealt);
  const chosen = offered.length - 1;
  const taken = outcome(apply(CATALOGUE, dealt, { type: 'take', at: chosen }));
  const cards = offered.map((_, place) => `deal-card-${place}`);
  const past = `deal-card-${offered.length}`;

  await openSaved(page, opened, CAMPAIGN);
  await dragOut(page, index);
  await restedOnDeal(page);
  const shown = await readings(page, ['deal-title', 'deal-lore', ...cards, past]);

  expect(await chronicleOf(page)).toEqual(dealt);
  expect(shown('deal-title').text).toBe(cardName(STORYTELLING));
  expect(shown('deal-lore').text).toBe(text('deal.card'));
  expect(cards.map((name) => shown(name).card)).toEqual(offered);
  expect(cards.filter((name) => !shown(name).standing)).toEqual([]);
  expect(shown(cards[cards.length - 1]).boundsOnScreen.y).toBeGreaterThan(
    shown(cards[0]).boundsOnScreen.y,
  );
  expect(shown(past).standing).toBe(false);

  await take(page, chosen);
  const counts = await readings(page, ['draw-pile-count', 'exhaust-pile-count']);

  expect(await standing(page, 'deal')).toBe(false);
  expect(await chronicleOf(page)).toEqual(taken);
  expect([counts('draw-pile-count').text, counts('exhaust-pile-count').text]).toEqual([
    String(taken.drawPile.length),
    String(taken.exhaustPile.length),
  ]);
  expect(problems).toEqual([]);
});

test('storytelling played over an empty exhaust pile is refused over the card with its sentence, and the chronicle stands', async ({
  page,
}) => {
  const problems = watch(page);
  const { chronicle: opened, index } = paidInHand(STORYTELLING, CAMPAIGN);

  await openSaved(page, opened, CAMPAIGN);
  await dragOut(page, index);

  await expect.poll(() => refusalLines(page)).toEqual(refusalSaid(opened, STORYTELLING));
  expect(await standing(page, 'deal')).toBe(false);
  expect(await chronicleOf(page)).toEqual(opened);
  expect(problems).toEqual([]);
});
