import { expect, type Page } from '@playwright/test';
import { CATALOGUE } from '../src/content/catalogue';
import { type Campaign, paidAbandoned } from '../src/rules/campaign';
import { CENTRE } from '../src/rules/map';
import { freshCampaign } from '../src/rules/save';
import { type Chronicle, onSettlePhase } from '../src/rules/state';
import { SAVE_ENTRY } from '../src/ui/save-entry';
import { text } from '../src/ui/text';
import {
  chronicleOf,
  click,
  dealMinimized,
  defeatShown,
  firstDealt,
  heldSave,
  holdingEverything,
  launchedAs,
  mainMenuThenChronicle,
  onScreen,
  openSaved,
  pieceWornOf,
  playedOn,
  readings,
  rested,
  restedOnDeal,
  settledOn,
  standing,
  storedUnder,
  textOf,
  warningRead,
  watch,
  windowRowsOf,
  wonCampaign,
} from './chronicle-screen';
import { test } from './shared-page';

const WARNING = 'abandon-warning';

/** The menu's first window's buttons, top down, as it lists them over a chronicle in progress. */
const LISTED = ['manage-save', 'settings', 'credits', 'main-menu', 'abandon'].map(
  (press) => `menu-${press}`,
);

/** The menu raised by the Menu button, and its window rested on. */
async function menuRaised(page: Page): Promise<void> {
  await rested(page);
  await click(page, 'menu-button');
  await expect.poll(() => standing(page, 'menu')).toBe(true);
  await rested(page);
}

/** Abandon chronicle pressed on the menu standing, and the warning it raises waited for and rested on. */
async function warned(page: Page): Promise<void> {
  await click(page, 'menu-abandon');
  await expect.poll(() => standing(page, WARNING)).toBe(true);
  await rested(page);
}

/** The warning down onto the menu, Abandon chronicle listed there again, and the save as it was kept. */
async function steppedBack(page: Page, kept: string | null): Promise<void> {
  await expect.poll(() => standing(page, WARNING)).toBe(false);
  const seen = await readings(page, ['menu', 'menu-abandon']);
  expect([seen('menu').standing, seen('menu-abandon').standing]).toEqual([true, true]);
  expect(await storedUnder(page, SAVE_ENTRY)).toBe(kept);
  await rested(page);
}

/**
 * The warning's press gone through, and the defeat's ending screen it raises waited for, the menu
 * down and the save holding the campaign the abandon paid and no chronicle.
 */
async function abandonedOn(page: Page, campaign: Campaign, saved: Chronicle): Promise<void> {
  await click(page, `${WARNING}-through`);
  await expect.poll(() => defeatShown(page)).toBe(true);
  expect(await standing(page, 'menu')).toBe(false);
  expect(await heldSave(page)).toEqual({
    campaign: paidAbandoned(CATALOGUE, campaign, saved).campaign,
    chronicle: undefined,
    dropped: [],
  });
}

test('the menu over a chronicle in progress lists Abandon chronicle last, under Main menu, drawn as the buttons over it, and over the launch screen of the save still holding that chronicle it lists none', async ({
  page,
}) => {
  const problems = watch(page);

  await openSaved(page, settledOn(1));
  await menuRaised(page);
  const seen = await readings(page, [...LISTED, 'menu-abandon-label']);
  const tops = LISTED.map((name) => seen(name).onScreen.y);
  expect(LISTED.map((name) => seen(name).standing)).toEqual(LISTED.map(() => true));
  expect(tops).toEqual([...tops].sort((one, other) => one - other));
  expect(seen('menu-abandon-label').text).toBe(text('menu.abandon'));
  expect(pieceWornOf(seen('menu-abandon'))).toEqual(pieceWornOf(seen('menu-main-menu')));

  await mainMenuThenChronicle(page);
  await menuRaised(page);
  const over = await readings(page, LISTED);
  expect(LISTED.map((name) => over(name).standing)).toEqual([true, true, true, true, false]);

  expect(problems).toEqual([]);
});

test('Abandon chronicle over a chronicle that has reached an achievement and holds a trophy and a challenge raises the warning reading the payout of that defeat; Back, the back key and a press on the scrim each step back onto the menu, the save as it was; gone through, the defeat’s ending screen reads that the city was abandoned on its turn, the save holds the campaign so paid and no chronicle, and the menu over it lists no Abandon chronicle', async ({
  page,
}) => {
  const problems = watch(page);
  const campaign = wonCampaign();
  const saved = holdingEverything(campaign);
  const paid = paidAbandoned(CATALOGUE, campaign, saved);
  const rows = windowRowsOf(paid, saved.age);
  expect(paid.achievements).not.toEqual([]);
  expect(rows.map(({ crossed }) => crossed)).toEqual(expect.arrayContaining([true, false]));

  await openSaved(page, saved, campaign);
  const kept = await storedUnder(page, SAVE_ENTRY);
  await menuRaised(page);
  await warned(page);
  expect(await standing(page, 'menu')).toBe(false);
  expect(await warningRead(page, WARNING, 'abandon.warning', rows.length)).toEqual({
    title: text('navbar.chronicle'),
    sentence: text('abandon.warning'),
    line: text('abandon.pays'),
    rows,
    past: false,
    label: text('label.influence'),
    total: String(paid.influence),
    through: text('menu.abandon'),
    back: text('control.back'),
  });

  await click(page, `${WARNING}-back`);
  await steppedBack(page, kept);

  await warned(page);
  await page.keyboard.press('Escape');
  await steppedBack(page, kept);

  await warned(page);
  // The Menu button stands under the scrim, clear of the window's box.
  const scrim = await onScreen(page, 'menu-button');
  await page.mouse.click(scrim.x, scrim.y);
  await steppedBack(page, kept);
  expect(await chronicleOf(page)).toEqual(saved);

  await warned(page);
  await abandonedOn(page, campaign, saved);
  const ending = await readings(page, ['ending-line', 'ending-total']);
  expect(ending('ending-line').text).toBe(text('defeat.abandon', { turn: saved.turn }));
  expect(ending('ending-total').text).toBe(String(paid.influence));

  await page.keyboard.press('Escape');
  await expect.poll(() => standing(page, 'menu')).toBe(true);
  const over = await readings(page, LISTED);
  expect(LISTED.map((name) => over(name).standing)).toEqual([true, true, true, true, false]);

  expect(problems).toEqual([]);
});

test('Abandon chronicle over a chronicle on the settle phase, its city standing, that holds nothing its payout would read raises the warning reading its sentence alone over its two presses, and the ending screen reads that the chronicle was abandoned in the settle phase', async ({
  page,
}) => {
  const problems = watch(page);
  const campaign = freshCampaign(CATALOGUE);
  const saved = playedOn(launchedAs(1, campaign), 0, CENTRE);
  expect(onSettlePhase(saved)).toBe(true);
  expect(saved.city).toBeDefined();
  expect(windowRowsOf(paidAbandoned(CATALOGUE, campaign, saved), saved.age)).toEqual([]);

  await openSaved(page, saved, campaign);
  await menuRaised(page);
  await warned(page);
  expect(await warningRead(page, WARNING, 'abandon.warning', 0)).toEqual({
    title: text('navbar.chronicle'),
    sentence: text('abandon.warning'),
    line: undefined,
    rows: [],
    past: false,
    label: undefined,
    total: undefined,
    through: text('menu.abandon'),
    back: text('control.back'),
  });

  await abandonedOn(page, campaign, saved);
  expect(await textOf(page, 'ending-line')).toBe(text('defeat.abandon-settle-phase'));

  expect(problems).toEqual([]);
});

test('Abandon chronicle in the menu the back key raises over the deal window stands the chronicle on its ending screen in the deal’s place', async ({
  page,
}) => {
  const problems = watch(page);
  const campaign = freshCampaign(CATALOGUE);
  const saved = firstDealt(1);
  expect(saved.deals).not.toEqual([]);

  await openSaved(page, saved, campaign);
  await restedOnDeal(page);
  await page.keyboard.press('Escape');
  await expect.poll(() => standing(page, 'menu')).toBe(true);
  await rested(page);
  await warned(page);
  await abandonedOn(page, campaign, saved);
  const seen = await readings(page, ['deal', 'ending-line']);
  expect(seen('deal').standing).toBe(false);
  expect(seen('ending-line').text).toBe(text('defeat.abandon', { turn: saved.turn }));

  expect(problems).toEqual([]);
});

test('Abandon chronicle in the menu the Menu button raises over the deal window minimized stands the chronicle on its ending screen, the deal window and its minimized ribbon gone', async ({
  page,
}) => {
  const problems = watch(page);
  const campaign = freshCampaign(CATALOGUE);
  const saved = firstDealt(1);
  expect(saved.deals).not.toEqual([]);

  await openSaved(page, saved, campaign);
  await dealMinimized(page);
  await menuRaised(page);
  await warned(page);
  await abandonedOn(page, campaign, saved);
  const seen = await readings(page, ['deal', 'minimized-deal-ribbon', 'ending-line']);
  expect([seen('deal').standing, seen('minimized-deal-ribbon').standing]).toEqual([false, false]);
  expect(seen('ending-line').text).toBe(text('defeat.abandon', { turn: saved.turn }));

  expect(problems).toEqual([]);
});
