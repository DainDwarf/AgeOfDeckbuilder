import { expect, type Page } from '@playwright/test';
import { CATALOGUE } from '../src/content/catalogue';
import { type Campaign, type Choices, openingChoices, paidAbandoned } from '../src/rules/campaign';
import { firstAge } from '../src/rules/catalogue';
import { freshCampaign } from '../src/rules/save';
import { addedToDrawPileTop } from '../src/rules/schedule';
import type { Chronicle } from '../src/rules/state';
import { withAge } from '../src/ui/launch-layout';
import { SAVE_ENTRY } from '../src/ui/save-entry';
import { text } from '../src/ui/text';
import {
  chronicleOf,
  chronicleRaised,
  click,
  consoleKey,
  enter,
  heldSave,
  holdingEverything,
  influenceCardGaining,
  launchedAs,
  launchScreenOver,
  launchWarned,
  onScreen,
  reading,
  readings,
  settledOn,
  standing,
  storedUnder,
  warningRead,
  watch,
  windowRowsOf,
  wonCampaign,
} from './chronicle-screen';
import { test } from './shared-page';

const WARNING = 'launch-warning';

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

test('Launch over a saved chronicle that has reached an achievement and holds a trophy and a challenge raises the warning reading the payout of that defeat, each row’s influence, the challenge’s row struck and the influence paid in all; Back, the back key and a press on the scrim each take it down onto the choices and the save as they were, and Launch gone through opens the new chronicle on those choices and the campaign so paid', async ({
  page,
}) => {
  const problems = watch(page);
  const campaign = wonCampaign();
  const saved = holdingEverything(campaign);
  const paid = paidAbandoned(CATALOGUE, campaign, saved);
  const rows = windowRowsOf(paid, saved.age);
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

  await launchWarned(page);
  expect(await warningRead(page, WARNING, 'launch.warning', rows.length)).toEqual({
    title: text('navbar.chronicle'),
    sentence: text('launch.warning'),
    line: text('abandon.pays'),
    rows,
    past: false,
    label: text('label.influence'),
    total: String(paid.influence),
    through: text('launch.button'),
    back: text('control.back'),
  });

  await click(page, `${WARNING}-back`);
  await takenDown(page, choices, kept);

  await launchWarned(page);
  await page.keyboard.press('Escape');
  await takenDown(page, choices, kept);

  await launchWarned(page);
  // The Menu button stands under the scrim, clear of the window's box.
  const scrim = await onScreen(page, 'menu-button');
  await page.mouse.click(scrim.x, scrim.y);
  await takenDown(page, choices, kept);

  await launchWarned(page);
  await click(page, `${WARNING}-through`);
  await chronicleRaised(page);
  const chronicle = await chronicleOf(page);
  expect(chronicle).toEqual(launchedAs(chronicle.seed, paid.campaign, choices));
  await keptAs(page, paid.campaign, chronicle, choices.civilization);
  expect(await standing(page, WARNING)).toBe(false);

  expect(problems).toEqual([]);
});

test('Launch over a saved chronicle that has reached no achievement and holds only a trophy that gains none raises the warning reading its sentence alone over Launch and Back, no line and no payout, and Launch gone through opens the new chronicle on the campaign as it was', async ({
  page,
}) => {
  const problems = watch(page);
  const campaign = freshCampaign(CATALOGUE);
  const saved = addedToDrawPileTop(
    CATALOGUE,
    settledOn(1),
    influenceCardGaining('trophy', (influence) => influence === 0),
  ).chronicle;
  const paid = paidAbandoned(CATALOGUE, campaign, saved);
  expect(paid.achievements).toEqual([]);
  expect(paid.cards.filter(({ influence }) => influence > 0)).toEqual([]);

  await launchScreenOver(page, saved, campaign);
  await launchWarned(page);
  expect(await warningRead(page, WARNING, 'launch.warning', 0)).toEqual({
    title: text('navbar.chronicle'),
    sentence: text('launch.warning'),
    line: undefined,
    rows: [],
    past: false,
    label: undefined,
    total: undefined,
    through: text('launch.button'),
    back: text('control.back'),
  });

  await click(page, `${WARNING}-through`);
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
  const paid = paidAbandoned(CATALOGUE, campaign, saved);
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
