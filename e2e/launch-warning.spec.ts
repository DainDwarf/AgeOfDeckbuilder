import { expect, type Page, test } from '@playwright/test';
import { CATALOGUE } from '../src/content/catalogue';
import {
  type Campaign,
  type Choices,
  openingChoices,
  type Payment,
  paidGivenUp,
} from '../src/rules/campaign';
import { achievementOf, firstAge } from '../src/rules/catalogue';
import { freshCampaign } from '../src/rules/save';
import { addedToDrawPileTop } from '../src/rules/schedule';
import type { Chronicle } from '../src/rules/state';
import { inCollectionOrder } from '../src/ui/collection-layout';
import { withAge } from '../src/ui/launch-layout';
import { css, LOOK } from '../src/ui/look';
import { SAVE_ENTRY } from '../src/ui/save-entry';
import { cardName, technologyName, text } from '../src/ui/text';
import {
  chronicleOf,
  chronicleRaised,
  click,
  consoleKey,
  enter,
  heldSave,
  influenceCardGaining,
  launchedAs,
  launchScreenOver,
  onScreen,
  reachedByClaims,
  reading,
  readings,
  rested,
  settledOn,
  standing,
  storedUnder,
  watch,
  withOnTop,
  wonCampaign,
} from './chronicle-screen';

const WARNING = 'launch-warning';

/** A row of the warning's ledger as it reads: its words, copies, influence and ink, and whether it is struck. */
type RowRead = {
  reads: string | undefined;
  copies: string | undefined;
  influence: string | undefined;
  ink: string | undefined;
  crossed: boolean;
};

/**
 * The rows the ledger of the payment reads, the achievements of the age then the influence cards that
 * carry influence in the collection's order, in the window's ink, a card the payment did not pay
 * struck in the unpaid ink.
 */
function rowsOf(payment: Payment, age: string): RowRead[] {
  const ink = css(LOOK.charcoalInk);
  const reached = payment.achievements.map((id): RowRead => {
    const { technology, influence } = achievementOf(CATALOGUE, age, id);
    return {
      reads: text('achievement.reached', { achievement: technologyName(technology) }),
      copies: undefined,
      influence: influence > 0 ? String(influence) : undefined,
      ink,
      crossed: false,
    };
  });
  const carrying = payment.cards.filter(({ influence }) => influence > 0);
  const kept = inCollectionOrder(CATALOGUE, carrying, cardName).map(
    ({ id, copies, influence, paid }): RowRead => ({
      reads: cardName(id),
      copies: copies > 1 ? text('collection.row-copies', { copies }) : undefined,
      influence: String(influence),
      ink: paid ? ink : css(LOOK.unpaidInk),
      crossed: !paid,
    }),
  );
  return [...reached, ...kept];
}

/**
 * A chronicle launched from the campaign that has reached an achievement, a trophy and a challenge
 * that gain influence laid on top of its draw pile.
 */
function holdingEverything(campaign: Campaign): Chronicle {
  return withOnTop(reachedByClaims(campaign), [
    influenceCardGaining('trophy', (influence) => influence > 0),
    influenceCardGaining('challenge', (influence) => influence > 0),
  ]);
}

/** Launch pressed on the launch screen, and the warning it raises waited for and rested on. */
async function warned(page: Page): Promise<void> {
  await rested(page);
  await click(page, 'launch-button');
  await expect.poll(() => standing(page, WARNING)).toBe(true);
  await rested(page);
}

/**
 * The warning down onto the launch screen, no menu raised in its place, the choices selected as
 * they were and the save as it was kept.
 */
async function takenDown(page: Page, choices: Choices, kept: string | null): Promise<void> {
  const options = [
    `launch-age-${choices.age}`,
    `launch-region-${choices.region}`,
    `launch-civilization-${choices.civilization}`,
  ];
  await expect.poll(() => standing(page, WARNING)).toBe(false);
  const seen = await readings(page, ['menu', 'launch-button', ...options]);
  expect(seen('menu').standing).toBe(false);
  expect(seen('launch-button').standing).toBe(true);
  expect(options.map((option) => seen(option).selected)).toEqual(options.map(() => true));
  expect(await storedUnder(page, SAVE_ENTRY)).toBe(kept);
}

/** The save's campaign and its chronicle, waited for until they are the ones handed. */
async function keptAs(
  page: Page,
  campaign: Campaign,
  chronicle: Chronicle,
  civilization: string,
): Promise<void> {
  await expect
    .poll(async () => {
      const held = await heldSave(page);
      return { campaign: held.campaign, chronicle: held.chronicle };
    })
    .toEqual({ campaign, chronicle: { chronicle, civilization } });
}

test('Launch over a saved chronicle that has reached an achievement and holds a trophy and a challenge raises the warning reading the ledger of what that defeat pays, each row’s influence, the challenge’s row struck and the influence paid in all; Back, the back key and a press on the scrim each take it down onto the choices and the save as they were, and Launch gone through opens the new chronicle on those choices and the campaign so paid', async ({
  page,
}) => {
  const problems = watch(page);
  const campaign = wonCampaign();
  const saved = holdingEverything(campaign);
  const paid = paidGivenUp(CATALOGUE, campaign, saved);
  const rows = rowsOf(paid, saved.age);
  const first = firstAge(CATALOGUE);
  expect(first).not.toBe(saved.age);
  const choices = withAge(CATALOGUE, campaign, openingChoices(CATALOGUE, campaign), first);

  expect(paid.achievements).not.toEqual([]);
  expect(paid.cards.filter(({ influence }) => influence > 0).map(({ paid }) => paid)).toEqual(
    expect.arrayContaining([true, false]),
  );

  await launchScreenOver(page, saved, campaign);
  await click(page, `launch-age-${first}`);
  await expect.poll(async () => (await reading(page, `launch-age-${first}`)).selected).toBe(true);
  const kept = await storedUnder(page, SAVE_ENTRY);

  await warned(page);
  const named = rows.map((_, at) => `${WARNING}-row-${at}`);
  const seen = await readings(page, [
    `${WARNING}-title`,
    'launch.warning',
    'launch.pays',
    ...named.flatMap((row) => [row, `${row}-copies`, `${row}-influence`, `${row}-crossed`]),
    `${WARNING}-row-${rows.length}`,
    `${WARNING}-total-label`,
    `${WARNING}-total`,
    `${WARNING}-through-label`,
    `${WARNING}-back-label`,
  ]);
  expect(seen(`${WARNING}-title`).text).toBe(text('navbar.chronicle'));
  expect(seen('launch.warning').text).toBe(text('launch.warning'));
  expect(seen('launch.pays').text).toBe(text('launch.pays'));
  expect(
    named.map(
      (row): RowRead => ({
        reads: seen(row).text,
        copies: seen(`${row}-copies`).text,
        influence: seen(`${row}-influence`).text,
        ink: seen(row).ink,
        crossed: seen(`${row}-crossed`).standing,
      }),
    ),
  ).toEqual(rows);
  expect(
    named
      .filter((row) => seen(`${row}-influence`).standing)
      .map((row) => seen(`${row}-influence`).ink),
  ).toEqual(rows.filter(({ influence }) => influence !== undefined).map(({ ink }) => ink));
  expect(seen(`${WARNING}-row-${rows.length}`).standing).toBe(false);
  expect(seen(`${WARNING}-total-label`).text).toBe(text('label.influence'));
  expect(seen(`${WARNING}-total`).text).toBe(String(paid.influence));
  expect(seen(`${WARNING}-through-label`).text).toBe(text('launch.button'));
  expect(seen(`${WARNING}-back-label`).text).toBe(text('control.back'));

  await click(page, `${WARNING}-back`);
  await takenDown(page, choices, kept);

  await warned(page);
  await page.keyboard.press('Escape');
  await takenDown(page, choices, kept);

  await warned(page);
  // The Menu button stands under the scrim, clear of the window's box.
  const scrim = await onScreen(page, 'menu-button');
  await page.mouse.click(scrim.x, scrim.y);
  await takenDown(page, choices, kept);

  await warned(page);
  await click(page, `${WARNING}-through`);
  await chronicleRaised(page);
  const chronicle = await chronicleOf(page);
  expect(chronicle).toEqual(launchedAs(chronicle.seed, paid.campaign, choices));
  await keptAs(page, paid.campaign, chronicle, choices.civilization);
  expect(await standing(page, WARNING)).toBe(false);

  expect(problems).toEqual([]);
});

test('Launch over a saved chronicle that has reached no achievement and holds only a trophy that gains none opens the new chronicle at once', async ({
  page,
}) => {
  const problems = watch(page);
  const campaign = freshCampaign(CATALOGUE);
  const saved = addedToDrawPileTop(
    CATALOGUE,
    settledOn(1),
    influenceCardGaining('trophy', (influence) => influence === 0),
  ).chronicle;
  expect(saved.achievements.filter(({ reached }) => reached)).toEqual([]);

  await launchScreenOver(page, saved, campaign);
  await rested(page);
  await click(page, 'launch-button');
  expect(await standing(page, WARNING)).toBe(false);
  await chronicleRaised(page);
  const chronicle = await chronicleOf(page);
  expect(chronicle).toEqual(launchedAs(chronicle.seed, campaign));

  expect(problems).toEqual([]);
});

test('the console’s seed with a number on the launch screen, over a saved chronicle that has reached an achievement and holds a trophy and a challenge, raises no warning and pays that chronicle as Launch does, the new chronicle launched on the campaign so paid', async ({
  page,
}) => {
  const problems = watch(page);
  const campaign = wonCampaign();
  const saved = holdingEverything(campaign);
  const paid = paidGivenUp(CATALOGUE, campaign, saved);
  const choices = openingChoices(CATALOGUE, campaign);
  const seed = 90210;
  expect(paid.campaign).not.toEqual(campaign);

  await launchScreenOver(page, saved, campaign);
  await consoleKey(page);
  await enter(page, `seed ${seed}`);
  await chronicleRaised(page);
  expect(await standing(page, WARNING)).toBe(false);
  const chronicle = await chronicleOf(page);
  expect(chronicle).toEqual(launchedAs(seed, paid.campaign, choices));
  await keptAs(page, paid.campaign, chronicle, choices.civilization);

  expect(problems).toEqual([]);
});
