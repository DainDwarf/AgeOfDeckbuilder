import { expect, type Page, test } from '@playwright/test';
import type Phaser from 'phaser';
import { CATALOGUE } from '../src/content/catalogue';
import { freshCampaign } from '../src/rules/save';
import { LOOK } from '../src/ui/look';
import { text } from '../src/ui/text';
import {
  campaignShown,
  chronicleButton,
  chronicleOf,
  click,
  cursorOverCanvas,
  fromMainMenu,
  mainMenuShown,
  onScreen,
  openSaved,
  plantCampaign,
  readNames,
  rested,
  settledOn,
  standing,
  textOf,
  tooltipText,
  tooltipUp,
  watch,
  wonCampaign,
} from './chronicle-screen';

/** What the bar's influence reads. */
function influenceReads(page: Page): Promise<string | undefined> {
  return textOf(page, 'reading-influence-value');
}

/**
 * How the navbar's button for that screen stands: sunk in its well, where the well stands and no
 * face does, or pressable in the fill its face is painted.
 */
function buttonOf(
  page: Page,
  screen: string,
): Promise<{ sunk: true } | { sunk: false; fill: number; pressable: boolean }> {
  return page.evaluate((name) => {
    const well = window.named?.(`navbar-${name}-well`);
    const face = window.named?.(`navbar-${name}`)?.object as
      | Phaser.GameObjects.Rectangle
      | undefined;
    if (well !== undefined && face === undefined) return { sunk: true as const };
    if (well !== undefined || face === undefined) throw new Error(`navbar-${name} stands as both`);
    return { sunk: false as const, fill: face.fillColor, pressable: face.input?.enabled === true };
  }, screen);
}

const AS_BUTTON = { sunk: false, fill: LOOK.button, pressable: true };

test('Campaign on the main menu of a bare address with no save opens the campaign screen, Campaign sunk, Chronicle standing as a button, and the bar reading a new campaign’s influence', async ({
  page,
}) => {
  const problems = watch(page);
  await readNames(page);

  await page.goto('/');
  await fromMainMenu(page, 'campaign');

  expect(await page.evaluate(() => window.game?.scene.isActive('ui'))).toBe(false);
  expect(await buttonOf(page, 'campaign')).toEqual({ sunk: true });
  expect(await buttonOf(page, 'launch')).toEqual(AS_BUTTON);
  expect(await influenceReads(page)).toBe(String(freshCampaign(CATALOGUE).influence));

  expect(problems).toEqual([]);
});

test('on a campaign a won chronicle paid into, the bar reads its influence, and the pointer resting on the reading raises its tooltip under the help sign', async ({
  page,
}) => {
  const problems = watch(page);
  const campaign = wonCampaign();
  expect(campaign.influence).not.toBe(freshCampaign(CATALOGUE).influence);

  await readNames(page);
  await plantCampaign(page, campaign);
  await page.goto('/');
  await fromMainMenu(page, 'campaign');
  expect(await influenceReads(page)).toBe(String(campaign.influence));

  const reading = await onScreen(page, 'reading-influence');
  await page.mouse.move(reading.x, reading.y);
  await expect.poll(() => tooltipUp(page, 'tooltip-campaign')).toBe(true);
  expect(await tooltipText(page, 'tooltip-campaign')).toBe(text('tooltip.influence'));
  expect(await cursorOverCanvas(page)).toBe('help sign');

  expect(problems).toEqual([]);
});

test('Chronicle opens the launch screen, Chronicle sunk there, the back key leaves it for the main menu, and Campaign on the navbar opens the campaign screen', async ({
  page,
}) => {
  const problems = watch(page);
  await readNames(page);

  await page.goto('/');
  await fromMainMenu(page, 'campaign');
  await chronicleButton(page);

  expect(await buttonOf(page, 'launch')).toEqual({ sunk: true });
  expect(await buttonOf(page, 'campaign')).toEqual(AS_BUTTON);
  expect(await influenceReads(page)).toBe(String(freshCampaign(CATALOGUE).influence));

  await page.keyboard.press('Escape');
  await mainMenuShown(page);
  expect(await standing(page, 'menu')).toBe(false);
  expect(await standing(page, 'launch')).toBe(false);

  await fromMainMenu(page, 'launch');
  await click(page, 'navbar-campaign');
  await campaignShown(page);
  expect(await standing(page, 'launch')).toBe(false);
  expect(await buttonOf(page, 'campaign')).toEqual({ sunk: true });

  expect(problems).toEqual([]);
});

test('over a chronicle the menu lists Main menu, and Main menu leaves the chronicle in its save for Continue to open as it stands', async ({
  page,
}) => {
  const problems = watch(page);
  const saved = settledOn(1);

  await openSaved(page, saved);
  await click(page, 'menu-button');
  await expect.poll(() => standing(page, 'menu')).toBe(true);
  expect(await standing(page, 'menu-main-menu')).toBe(true);

  await rested(page);
  await click(page, 'menu-main-menu');
  await mainMenuShown(page);
  expect(await page.evaluate(() => window.game?.scene.isActive('ui'))).toBe(false);
  expect(await standing(page, 'menu')).toBe(false);

  await fromMainMenu(page, 'launch');
  await click(page, 'launch-continue');
  await page.waitForFunction(() => window.game?.scene.isActive('ui') === true);
  await expect.poll(() => standing(page, 'capstone')).toBe(true);
  expect(await chronicleOf(page)).toEqual(saved);

  expect(problems).toEqual([]);
});

test('on the campaign screen the menu lists Main menu, the back key takes the menu down onto the screen, and with no menu standing the back key leaves for the main menu', async ({
  page,
}) => {
  const problems = watch(page);
  await readNames(page);

  await page.goto('/');
  await fromMainMenu(page, 'campaign');

  await click(page, 'menu-button');
  await expect.poll(() => standing(page, 'menu')).toBe(true);
  expect(await standing(page, 'menu-main-menu')).toBe(true);

  await page.keyboard.press('Escape');
  await expect.poll(() => standing(page, 'menu')).toBe(false);
  expect(await page.evaluate(() => window.game?.scene.isActive('campaign'))).toBe(true);

  await rested(page);
  await page.keyboard.press('Escape');
  await mainMenuShown(page);
  expect(await page.evaluate(() => window.game?.scene.isActive('campaign'))).toBe(false);

  expect(problems).toEqual([]);
});
