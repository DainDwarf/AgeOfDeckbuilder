import { expect } from '@playwright/test';
import { onSettlePhase } from '../src/rules/state';
import { text } from '../src/ui/text';
import {
  capstoneClosed,
  chronicleOf,
  click,
  failedWords,
  fromMainMenu,
  launchedAs,
  launchedFromScreen,
  mainMenuShown,
  plantCampaign,
  plantSaved,
  pressContinue,
  readNames,
  rested,
  standing,
  textOf,
  tutoredCampaign,
  watch,
} from './chronicle-screen';
import { ownBoot } from './shared-page';

ownBoot(
  'on a save holding a chronicle still on its settle phase, the main menu’s Continue reads the settle phase',
  async ({ page }) => {
    const problems = watch(page);
    const saved = launchedAs(1);
    expect(onSettlePhase(saved)).toBe(true);

    await plantSaved(page, saved);
    await page.goto('/');
    await mainMenuShown(page);
    expect(await textOf(page, 'main-menu-continue-line')).toBe(text('launch.settle-phase'));

    expect(problems).toEqual([]);
  },
);

ownBoot(
  'the menu’s Main menu leaves the chronicle launched on the launch screen in its save, and Continue opens it as it stands',
  async ({ page }) => {
    const problems = watch(page);
    await readNames(page);
    await plantCampaign(page, tutoredCampaign());

    await page.goto('/');
    await fromMainMenu(page, 'launch');
    await launchedFromScreen(page);
    const launched = await chronicleOf(page);
    expect(onSettlePhase(launched)).toBe(true);

    await expect.poll(() => standing(page, 'capstone')).toBe(true);
    await rested(page);
    await capstoneClosed(page);
    await click(page, 'menu-button');
    await expect.poll(() => standing(page, 'menu')).toBe(true);
    await rested(page);
    await click(page, 'menu-main-menu');
    await mainMenuShown(page);
    expect(await standing(page, 'menu')).toBe(false);
    expect(await textOf(page, 'main-menu-continue-line')).toBe(text('launch.settle-phase'));

    await pressContinue(page);
    await expect.poll(() => standing(page, 'capstone')).toBe(true);
    expect(await chronicleOf(page)).toEqual(launched);

    expect(problems).toEqual([]);
  },
);

ownBoot('continue on a save holding no chronicle fails the boot', async ({ page }) => {
  const problems = watch(page);

  await page.goto('/?continue=1');

  const words = await failedWords(page);
  await expect(words).toHaveText('the save holds no chronicle to continue');
  await expect.poll(() => problems.length).toBeGreaterThan(0);
  expect(problems).toEqual([`page: ${await words.textContent()}`]);
  await expect(page.locator('canvas')).toHaveCount(0);
});
