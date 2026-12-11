import { expect } from '@playwright/test';
import { CATALOGUE } from '../src/content/catalogue';
import { bought, type Campaign, priceOf, unaffordableIn } from '../src/rules/campaign';
import { freshCampaign } from '../src/rules/save';
import { DEFAULTS } from '../src/ui/bindings';
import { PANEL } from '../src/ui/chrome-kit';
import { browseOf, SCROLLBAR_ROOM, stacksOf } from '../src/ui/collection-layout';
import { css, darkeningOf, LOOK } from '../src/ui/look';
import { cardName, civilizationName, text } from '../src/ui/text';
import { learnedWithNeeds, technologiesEarnedIn } from '../tools/learned-with-needs';
import {
  boughtPlayed,
  cardOnFace,
  clockAhead,
  clockInstalled,
  cursorOverCanvas,
  dragBetween,
  FRAME,
  heldClock,
  heldFor,
  heldSave,
  offsetOf,
  onScreen,
  openCollection,
  panKeys,
  pannedToEndsThenTapped,
  pieceWorn,
  pieceWornOf,
  pressed,
  reading,
  readings,
  readOrder,
  rested,
  standing,
  textOf,
  titleOf,
  watch,
  wheel,
  wonCampaign,
} from './chronicle-screen';
import { ownBoot, test } from './shared-page';

/** The browse a right click on a pile raises. */
const BROWSE = 'civilization-browse';

/** A new campaign, as the bare address with no save opens on. */
const CAMPAIGN = freshCampaign(CATALOGUE);

/** The collection's stacks in the order the screen stands them in. */
const STACKS = stacksOf(CATALOGUE, CAMPAIGN.collection, cardName);

/** How many stacks a line holds. */
const ACROSS = 7;

/** The collection mode's two panels, and the frames they are cut at. */
const COLLECTION_PANEL = 'collection-panel';
const COLLECTION_FRAME = `${COLLECTION_PANEL}-frame`;
const CIVILIZATIONS_PANEL = 'civilizations-panel';
const CIVILIZATIONS_FRAME = `${CIVILIZATIONS_PANEL}-frame`;

/** The thumbs of the collection mode's two panels' scrollbars. */
const COLLECTION_THUMB = `${COLLECTION_PANEL}-thumb`;
const CIVILIZATIONS_THUMB = `${CIVILIZATIONS_PANEL}-thumb`;

/** A new campaign that has learned every technology the Stone Age's achievements earn, each with its needs. */
function stoneAgeLearned(): Campaign {
  const [, stoneAge] = Object.keys(CATALOGUE.ages);
  if (stoneAge === undefined) throw new Error('the catalogue lists no second age');
  return learnedWithNeeds(CATALOGUE, CAMPAIGN, technologiesEarnedIn(CATALOGUE, stoneAge));
}

test('the navbar’s Collection opens the collection screen on a new campaign, Collection sunk, each panel on the kit’s panel: each card owned stands once reading its copies and its price, seven to a line in the collection’s order, and each civilization’s pile stands face down at rest, neither ringed nor dimmed, in the middle of the room its panel’s scrollbar leaves, its civilization’s name under it over its two counts, the city section’s card among its settle cards', async ({
  page,
}) => {
  const problems = watch(page);
  await openCollection(page);

  const owned = new Set(CAMPAIGN.collection.map(({ id }) => id));
  const seen = await readings(page, [
    'navbar-collection',
    `${COLLECTION_PANEL}-paper`,
    `${CIVILIZATIONS_PANEL}-paper`,
    CIVILIZATIONS_FRAME,
    ...Object.keys(CATALOGUE.cards).map((id) => `collection-card-${id}`),
    ...STACKS.flatMap(({ id }) => [`collection-card-${id}-copies`, `collection-card-${id}-price`]),
    ...Object.keys(CAMPAIGN.civilizations).flatMap((id) => [
      `collection-civilization-${id}`,
      `collection-civilization-${id}-card`,
      `collection-civilization-${id}-name`,
      `collection-civilization-${id}-counts`,
    ]),
  ]);

  expect(pieceWornOf(seen('navbar-collection'))).toEqual({ piece: 'inactive-tab' });
  expect(seen(`${COLLECTION_PANEL}-paper`).frame).toBe(PANEL.frame);
  expect(seen(`${CIVILIZATIONS_PANEL}-paper`).frame).toBe(PANEL.frame);

  expect(STACKS.map(({ id }) => id).sort()).toEqual([...owned].sort());
  expect(STACKS.length).toBeGreaterThan(ACROSS);
  for (const id of Object.keys(CATALOGUE.cards)) {
    expect(seen(`collection-card-${id}`).count).toBe(owned.has(id) ? 1 : 0);
  }

  const placed: { id: string; at: { x: number; y: number } }[] = [];
  for (const { id } of STACKS) {
    const copies = CAMPAIGN.collection.filter((card) => card.id === id).length;
    expect(seen(`collection-card-${id}`).card).toBe(id);
    expect(seen(`collection-card-${id}-copies`).text).toBe(text('collection.copies', { copies }));
    expect(seen(`collection-card-${id}-price`).text).toBe(
      text('collection.price', { price: priceOf(CATALOGUE, CAMPAIGN, id) }),
    );
    placed.push({ id, at: seen(`collection-card-${id}`).place });
  }
  const read = readOrder(placed, ({ at }) => at);
  expect(read.map(({ id }) => id)).toEqual(STACKS.map(({ id }) => id));
  const [first] = read;
  expect(read.filter(({ at }) => at.y === first.at.y)).toHaveLength(ACROSS);

  const rightmost = Math.max(...placed.map(({ at }) => at.x));
  const frame = seen(CIVILIZATIONS_FRAME).across;
  for (const [id, civilization] of Object.entries(CAMPAIGN.civilizations)) {
    const pile = `collection-civilization-${id}`;
    expect(seen(`${pile}-card`).card).toBeUndefined();
    expect(seen(`${pile}-name`).text).toBe(civilizationName(id));
    expect(seen(`${pile}-name`).ink).toBe(css(LOOK.charcoalInk));
    expect(seen(`${pile}-counts`).onScreen.y).toBeGreaterThan(seen(`${pile}-name`).onScreen.y);
    expect(seen(`${pile}-counts`).text).toBe(
      text('pile.counts', {
        cards: civilization.cards.length,
        settle: civilization.settle.length + 1,
      }),
    );
    expect(seen(`${pile}-card`).place.x).toBeGreaterThan(rightmost);
    expect(seen(`${pile}-card`).ringed).toBe(false);
    expect(seen(`${pile}-counts`).ink).toBe(css(LOOK.deckCounts));
    const { left, right } = seen(pile).across;
    expect(left - frame.left).toBeCloseTo(frame.right - SCROLLBAR_ROOM - right, 0);
  }

  expect(problems).toEqual([]);
});

ownBoot(
  'on a campaign a won chronicle paid into, the price of a card still affordable once a copy of it is bought is a button of the kit’s bright silver, its hover look under the pointer, and a press on it buys a copy of it at once: the save holds the campaign the buy makes, the stack one copy more and its price doubled, and a second press sent at once buys nothing, the price under the pointer holding still standing in its live look with no hover and the arrow over it; once the copy has played, with no move of the pointer, the price wears its hover look, the pointing hand over it, the navbar reads the influence left, and a press buys again; the price of an unaffordable card stands greyed on the kit’s steel darkened, the arrow over it, and a press on it buys nothing',
  async ({ page }) => {
    const problems = watch(page);
    const campaign = wonCampaign();
    const firstLines = stacksOf(CATALOGUE, campaign.collection, cardName).slice(0, 2 * ACROSS);
    const card = firstLines.find(
      ({ id }) => !unaffordableIn(CATALOGUE, bought(CATALOGUE, campaign, id), id),
    );
    const greyed = firstLines.find(({ id }) => unaffordableIn(CATALOGUE, campaign, id));
    if (card === undefined || greyed === undefined) {
      throw new Error(
        'the won campaign’s first lines hold no card affordable after a buy and no unaffordable card',
      );
    }
    const after = bought(CATALOGUE, campaign, card.id);

    await clockInstalled(page);
    await openCollection(page, campaign);
    const buy = `collection-card-${card.id}-buy`;
    const greyedBuy = `collection-card-${greyed.id}-buy`;
    const opened = await readings(page, ['reading-influence-value', buy, greyedBuy]);
    expect(opened('reading-influence-value').text).toBe(String(campaign.influence));
    expect(pieceWornOf(opened(buy))).toEqual({ piece: 'silver', look: 'normal' });
    expect(pieceWornOf(opened(greyedBuy))).toEqual({ piece: 'steel' });
    expect(opened(greyedBuy).tint).toBe(darkeningOf(LOOK.greyedButton));

    const button = opened(buy).onScreen;
    await page.mouse.move(button.x, button.y);
    await rested(page);
    expect(await cursorOverCanvas(page)).toBe('pointing hand');
    expect(await pieceWorn(page, buy)).toEqual({ piece: 'silver', look: 'hover' });

    await heldClock(page);
    await page.mouse.click(button.x, button.y);
    await page.mouse.click(button.x, button.y);
    await clockAhead(page, 2 * FRAME);
    expect((await heldSave(page)).campaign).toEqual(after);
    const pressedNow = await readings(page, [
      `collection-card-${card.id}-copies`,
      `collection-card-${card.id}-price`,
      buy,
    ]);
    expect(pressedNow(`collection-card-${card.id}-copies`).text).toBe(
      text('collection.copies', { copies: card.copies + 1 }),
    );
    expect(pressedNow(`collection-card-${card.id}-price`).text).toBe(
      text('collection.price', { price: priceOf(CATALOGUE, after, card.id) }),
    );
    expect(pieceWornOf(pressedNow(buy))).toEqual({ piece: 'silver', look: 'normal' });
    expect(await cursorOverCanvas(page)).toBe('arrow');

    await page.clock.resume();
    await boughtPlayed(page, card.id);
    expect(await pieceWorn(page, buy)).toEqual({ piece: 'silver', look: 'hover' });
    expect(await cursorOverCanvas(page)).toBe('pointing hand');
    await expect.poll(() => textOf(page, 'reading-influence-value')).toBe(String(after.influence));

    const again = await pressed(page, buy, after, (held) => bought(CATALOGUE, held, card.id));

    const unaffordable = await onScreen(page, greyedBuy);
    await page.mouse.move(unaffordable.x, unaffordable.y);
    await rested(page);
    expect(await cursorOverCanvas(page)).toBe('arrow');

    await page.mouse.click(unaffordable.x, unaffordable.y);
    await rested(page);
    expect((await heldSave(page)).campaign).toEqual(again);
    await expect.poll(() => textOf(page, 'reading-influence-value')).toBe(String(again.influence));

    expect(problems).toEqual([]);
  },
);

test('in the collection mode a right click on a civilization’s pile, on its counts, raises its browse and opens no deck editing mode, and the back key closes the browse onto the collection mode and raises no menu', async ({
  page,
}) => {
  const problems = watch(page);
  await openCollection(page);
  const [civilization] = Object.keys(CAMPAIGN.civilizations);
  const { count, stacks } = browseOf(CATALOGUE, CAMPAIGN, civilization, cardName);

  const counts = await onScreen(page, `collection-civilization-${civilization}-counts`);
  await page.mouse.click(counts.x, counts.y, { button: 'right' });
  await expect.poll(() => standing(page, BROWSE)).toBe(true);
  await rested(page);
  expect(await titleOf(page, BROWSE)).toBe(
    text('browse.civilization', { civilization: civilizationName(civilization), count }),
  );
  const raised = await readings(page, [`${BROWSE}-card-0`, 'deck-editing-mode']);
  expect(raised(`${BROWSE}-card-0`).card).toBe(stacks[0].id);
  expect(raised('deck-editing-mode').standing).toBe(false);

  await page.keyboard.press('Escape');
  await expect.poll(() => standing(page, BROWSE)).toBe(false);
  await rested(page);
  const closed = await readings(page, ['collection-mode', 'menu']);
  expect(closed('collection-mode').standing).toBe(true);
  expect(closed('menu').standing).toBe(false);

  expect(problems).toEqual([]);
});

test('on the collection screen the pointer on a stack is the arrow, a right click on it shows its card large, and the back key takes it down and raises no menu', async ({
  page,
}) => {
  const problems = watch(page);
  await openCollection(page);
  const [{ id }] = STACKS;

  const card = await onScreen(page, `collection-card-${id}`);
  await page.mouse.move(card.x, card.y);
  await rested(page);
  expect(await cursorOverCanvas(page)).toBe('arrow');

  await page.mouse.click(card.x, card.y, { button: 'right' });
  await expect.poll(() => cardOnFace(page, 'inspection')).toBe(id);
  await rested(page);

  await page.keyboard.press('Escape');
  await expect.poll(() => standing(page, 'inspection')).toBe(false);
  await rested(page);
  expect(await standing(page, 'menu')).toBe(false);

  expect(problems).toEqual([]);
});

test('on a campaign holding the Stone Age’s technologies the collection panel opens at its top holding more than its room, its scrollbar’s thumb at the frame’s top, and the civilizations panel wears no scrollbar; the wheel over it, a press held on it and the keys that pan up and down with the pointer on it move it and stop it at its first line and its last, the thumb following it down and back, and the wheel and those keys over the civilizations panel and the keys that pan left and right move it nothing', async ({
  page,
}) => {
  const problems = watch(page);
  const { down, up } = panKeys();
  const offset = (): Promise<number> => offsetOf(page, COLLECTION_PANEL);
  const thumbTop = async (): Promise<number> => (await reading(page, COLLECTION_THUMB)).place.y;

  await openCollection(page, stoneAgeLearned());
  const opened = await readings(page, [
    COLLECTION_PANEL,
    CIVILIZATIONS_PANEL,
    COLLECTION_FRAME,
    CIVILIZATIONS_FRAME,
    COLLECTION_THUMB,
    CIVILIZATIONS_THUMB,
  ]);
  const { overflow } = opened(COLLECTION_PANEL).scrolled;
  expect(opened(COLLECTION_PANEL).scrolled.offset).toBe(0);
  expect(overflow).toBeGreaterThan(0);
  expect(opened(CIVILIZATIONS_PANEL).scrolled).toEqual({ offset: 0, overflow: 0 });
  const frame = opened(COLLECTION_FRAME).onScreen;
  const beside = opened(CIVILIZATIONS_FRAME).onScreen;
  const frameTop =
    opened(COLLECTION_FRAME).place.y -
    opened(COLLECTION_FRAME).boundsOnScreen.height / frame.unit / 2;
  expect(opened(COLLECTION_THUMB).place.y).toBeCloseTo(frameTop);
  expect(opened(CIVILIZATIONS_THUMB).standing).toBe(false);

  await wheel(page, 120, COLLECTION_FRAME);
  await expect.poll(offset).toBeGreaterThan(0);
  expect(await offset()).toBeLessThan(overflow);
  await wheel(page, 4000, COLLECTION_FRAME);
  await expect.poll(offset).toBe(overflow);
  expect(await thumbTop()).toBeGreaterThan(frameTop);
  await wheel(page, -4000, COLLECTION_FRAME);
  await expect.poll(offset).toBe(0);
  expect(await thumbTop()).toBeCloseTo(frameTop);
  await wheel(page, 120, CIVILIZATIONS_FRAME);
  await rested(page);
  await rested(page);
  expect(await offset()).toBe(0);

  await dragBetween(page, frame, { x: frame.x, y: frame.y - 120 * frame.unit });
  await expect.poll(offset).toBeGreaterThanOrEqual(120);
  expect(await offset()).toBeLessThanOrEqual(overflow);
  await wheel(page, -4000, COLLECTION_FRAME);
  await expect.poll(offset).toBe(0);
  await rested(page);

  const tapped = await pannedToEndsThenTapped(page, overflow, COLLECTION_PANEL);

  for (const control of ['pan-left', 'pan-right'] as const) {
    for (const slot of DEFAULTS[control]) {
      if (slot === undefined) continue;
      expect(await heldFor(page, slot.code, 200, COLLECTION_PANEL)).toBe(tapped);
    }
  }

  expect(await heldFor(page, up, 200, COLLECTION_PANEL)).toBe(0);
  expect(await heldFor(page, down, 200, COLLECTION_PANEL)).toBeGreaterThan(tapped);

  await wheel(page, -4000, COLLECTION_FRAME);
  await expect.poll(offset).toBe(0);
  await page.mouse.move(beside.x, beside.y);
  await rested(page);
  expect(await heldFor(page, down, 200, COLLECTION_PANEL)).toBe(0);

  expect(problems).toEqual([]);
});
