import { expect, type Page, test } from '@playwright/test';
import type Phaser from 'phaser';
import { CATALOGUE } from '../src/content/catalogue';
import { freshCampaign } from '../src/rules/save';
import { css, LOOK } from '../src/ui/look';
import type { NavbarScreen } from '../src/ui/navbar';
import { text } from '../src/ui/text';
import {
  campaignShown,
  chronicleButton,
  chronicleOf,
  click,
  cursorAt,
  cursorOverCanvas,
  fromMainMenu,
  mainMenuShown,
  onScreen,
  openSaved,
  type PieceWorn,
  pieceWornOf,
  plantCampaign,
  readings,
  readNames,
  rested,
  settledOn,
  standing,
  textOf,
  tooltipLines,
  tooltipUp,
  watch,
  wonCampaign,
} from './chronicle-screen';

/** What the navbar's influence reads. */
function influenceReads(page: Page): Promise<string | undefined> {
  return textOf(page, 'reading-influence-value');
}

/** How the navbar's button for that screen stands: the piece of the kit it wears, and the ink its word reads in. */
async function buttonOf(
  page: Page,
  screen: NavbarScreen,
): Promise<{ worn: PieceWorn; ink: string | undefined }> {
  const seen = await readings(page, [`navbar-${screen}`, `navbar-${screen}-label`]);
  return { worn: pieceWornOf(seen(`navbar-${screen}`)), ink: seen(`navbar-${screen}-label`).ink };
}

const IN_ITS_WELL = { worn: { piece: 'inactive-tab' }, ink: css(LOOK.charcoalInk) };
const AS_BUTTON = { worn: { piece: 'silver', look: 'normal' }, ink: css(LOOK.metalInk) };

/** What every text the screen shows on the navbar reads, left to right. */
function navbarReads(page: Page, screen: NavbarScreen): Promise<string[]> {
  return page.evaluate((key) => {
    const strip = window.named?.('navbar')?.object as Phaser.GameObjects.Zone | undefined;
    const scene = window.game?.scene.getScene(key);
    if (strip === undefined || scene === undefined) throw new Error(`there is no navbar on ${key}`);
    const over = strip.getBounds();
    const texts: Phaser.GameObjects.Text[] = [];
    const walk = (list: Phaser.GameObjects.GameObject[]): void => {
      for (const child of list) {
        if ((child as Phaser.GameObjects.Container).visible === false) continue;
        if (child.type === 'Text') texts.push(child as Phaser.GameObjects.Text);
        const inside = (child as Phaser.GameObjects.Container).list;
        if (Array.isArray(inside)) walk(inside);
      }
    };
    walk(scene.children.list);
    return texts
      .map((label) => ({ label, at: label.getBounds() }))
      .filter(({ at }) => at.top >= over.top && at.bottom <= over.bottom)
      .sort((one, other) => one.at.x - other.at.x)
      .map(({ label }) => label.text);
  }, screen);
}

test('Campaign on the main menu of a bare address with no save opens the campaign screen, the navbar reading the three screens’ words and a new campaign’s influence with no word, Campaign sunk in its well under the arrow and Chronicle standing as a button', async ({
  page,
}) => {
  const problems = watch(page);
  await readNames(page);

  await page.goto('/');
  await fromMainMenu(page, 'campaign');

  expect(await page.evaluate(() => window.game?.scene.isActive('ui'))).toBe(false);
  expect(await navbarReads(page, 'campaign')).toEqual([
    text('navbar.campaign'),
    text('navbar.chronicle'),
    text('navbar.collection'),
    String(freshCampaign(CATALOGUE).influence),
  ]);
  expect(await buttonOf(page, 'campaign')).toEqual(IN_ITS_WELL);
  expect(await buttonOf(page, 'launch')).toEqual(AS_BUTTON);
  expect(await buttonOf(page, 'collection')).toEqual(AS_BUTTON);

  const tree = await page.evaluateHandle(() => window.named?.('tree')?.object);
  const sunk = await onScreen(page, 'navbar-campaign');
  expect(await cursorAt(page, sunk)).toBe('arrow');
  expect(await buttonOf(page, 'campaign')).toEqual(IN_ITS_WELL);
  await page.mouse.click(sunk.x, sunk.y);
  await rested(page);
  expect(await page.evaluate((was) => window.named?.('tree')?.object === was, tree)).toBe(true);

  const chronicle = await onScreen(page, 'navbar-launch');
  expect(await cursorAt(page, chronicle)).toBe('pointing hand');
  expect((await buttonOf(page, 'launch')).worn).toEqual({ piece: 'silver', look: 'hover' });

  expect(problems).toEqual([]);
});

test('on a campaign a won chronicle paid into, the navbar reads its influence, and the pointer resting on the reading raises its tooltip under the help sign, its name over its sentence', async ({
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
  expect(await tooltipLines(page, 'tooltip-campaign')).toEqual([
    { text: text('label.influence'), bold: true },
    { text: text('tooltip.influence'), bold: false },
  ]);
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

  expect(await buttonOf(page, 'launch')).toEqual(IN_ITS_WELL);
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
  expect(await buttonOf(page, 'campaign')).toEqual(IN_ITS_WELL);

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
