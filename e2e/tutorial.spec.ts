import { expect, type Page } from '@playwright/test';
import { CATALOGUE } from '../src/content/catalogue';
import { tutorialSeen, tutorialsForgotten, tutorialsTurned } from '../src/rules/campaign';
import { freshCampaign } from '../src/rules/save';
import { onSettlePhase } from '../src/rules/state';
import { css, darkeningOf, LOOK } from '../src/ui/look';
import { text } from '../src/ui/text';
import {
  canvasOf,
  capstoneClosed,
  click,
  type Frame,
  heldSave,
  intoSettings,
  launchedAs,
  mainMenuOver,
  mainMenuThenContinue,
  onScreen,
  openedOnCapstone,
  pieceWornOf,
  pressContinue,
  pressed,
  readings,
  rested,
  standing,
  textOf,
  watch,
} from './chronicle-screen';
import { test } from './shared-page';

/** What the tutorial reads: its name, which paragraph it stands on of how many, the paragraph, and its button. */
type TutorialRead = { name?: string; place?: string; paragraph?: string; button?: string };

/** What the tutorial standing reads, and where its panel and the thing named stand on the page. */
async function tutorialBeside(
  page: Page,
  thing: string,
): Promise<{ read: TutorialRead; panel: Frame; thing: Frame }> {
  const seen = await readings(page, [
    'tutorial-name',
    'tutorial-place',
    'tutorial-paragraph',
    'tutorial-button-label',
    'tutorial-panel',
    thing,
  ]);
  return {
    read: {
      name: seen('tutorial-name').text,
      place: seen('tutorial-place').text,
      paragraph: seen('tutorial-paragraph').text,
      button: seen('tutorial-button-label').text,
    },
    panel: seen('tutorial-panel').boundsOnScreen,
    thing: seen(thing).boundsOnScreen,
  };
}

test('on a new campaign the capstone’s window closes onto the settle phase’s tutorial, a paragraph at a time beside what it talks about, which no press on the scrim moves; Got it takes it down for good, kept seen in the save', async ({
  page,
}) => {
  const problems = watch(page);
  const campaign = freshCampaign(CATALOGUE);
  const opened = launchedAs(1, campaign);
  expect(onSettlePhase(opened)).toBe(true);
  expect(campaign.tutorialsSeen).toEqual([]);

  await openedOnCapstone(page, opened, campaign);
  expect(await standing(page, 'tutorial')).toBe(false);
  await capstoneClosed(page);
  await expect.poll(() => standing(page, 'tutorial')).toBe(true);
  await rested(page);

  const first = await tutorialBeside(page, 'settle-phase-panel');
  expect(first.read).toEqual({
    name: text('settle-panel.name'),
    place: text('tutorial.place', { at: 1, of: 3 }),
    paragraph: text('tutorial.settle-phase.opens'),
    button: text('tutorial.next'),
  });
  expect(first.panel.y).toBeGreaterThan(first.thing.y + first.thing.height);

  const canvas = await canvasOf(page);
  await page.mouse.click(canvas.left + 20, canvas.top + 20);
  await rested(page);
  await page.mouse.click(canvas.left + 20, canvas.top + 20, { button: 'right' });
  await rested(page);
  const lit = await onScreen(page, 'settle-phase-name');
  await page.mouse.click(lit.x, lit.y);
  await rested(page);
  expect((await tutorialBeside(page, 'settle-phase-panel')).read).toEqual(first.read);
  expect(await standing(page, 'menu')).toBe(false);

  await page.keyboard.press('Escape');
  await expect
    .poll(async () => (await tutorialBeside(page, 'hand-0')).read.place)
    .toBe(text('tutorial.place', { at: 2, of: 3 }));
  await rested(page);
  const second = await tutorialBeside(page, 'hand-0');
  expect(second.read).toEqual({
    ...first.read,
    place: text('tutorial.place', { at: 2, of: 3 }),
    paragraph: text('tutorial.settle-phase.hand'),
  });
  expect(second.panel.y + second.panel.height).toBeLessThan(second.thing.y);
  expect(await standing(page, 'menu')).toBe(false);

  await click(page, 'tutorial-button');
  await expect
    .poll(async () => (await tutorialBeside(page, 'end-turn')).read.place)
    .toBe(text('tutorial.place', { at: 3, of: 3 }));
  await rested(page);
  const third = await tutorialBeside(page, 'end-turn');
  expect(third.read).toEqual({
    ...first.read,
    place: text('tutorial.place', { at: 3, of: 3 }),
    paragraph: text('tutorial.settle-phase.end'),
    button: text('tutorial.got-it'),
  });
  expect(third.panel.y + third.panel.height).toBeLessThan(third.thing.y);

  await click(page, 'tutorial-button');
  await expect.poll(() => standing(page, 'tutorial')).toBe(false);
  await expect
    .poll(async () => (await heldSave(page)).campaign)
    .toEqual(tutorialSeen(campaign, 'settle-phase'));
  await rested(page);
  const card = await onScreen(page, 'hand-0');
  await page.mouse.click(card.x, card.y, { button: 'right' });
  await expect.poll(() => standing(page, 'inspection')).toBe(true);

  await openedOnCapstone(page, opened, tutorialSeen(campaign, 'settle-phase'));
  await capstoneClosed(page);
  await rested(page);
  expect(await standing(page, 'tutorial')).toBe(false);

  expect(problems).toEqual([]);
});

/** Gameplay pressed on Settings standing, and the window waited for. */
async function intoGameplay(page: Page): Promise<void> {
  await click(page, 'settings-gameplay');
  await expect.poll(() => standing(page, 'gameplay')).toBe(true);
  await rested(page);
}

/** The capstone's window the chronicle just opened stands under, closed. */
async function pastCapstone(page: Page): Promise<void> {
  await expect.poll(() => standing(page, 'capstone')).toBe(true);
  await rested(page);
  await capstoneClosed(page);
}

test('Settings lists Gameplay third, its Tutorials row reading On over Reset tutorials and Back; Reset tutorials forgets the tutorials seen and stands greyed, reacting to no press; the row turned Off keeps the settle phase’s tutorial down as the capstone’s window closes, unseen, and turned On again the next opening raises it', async ({
  page,
}) => {
  const problems = watch(page);
  const campaign = tutorialSeen(freshCampaign(CATALOGUE), 'settle-phase');
  const opened = launchedAs(1, campaign);
  const row = 'gameplay-tutorials';
  const reset = 'gameplay-reset-tutorials';

  await mainMenuOver(page, opened, campaign);
  await click(page, 'main-menu-settings');
  await expect.poll(() => standing(page, 'settings')).toBe(true);
  await rested(page);
  const listed = ['settings-controls', 'settings-graphics', 'settings-gameplay'];
  const settings = await readings(page, [...listed, 'settings-gameplay-label']);
  const downward = listed.map((name) => settings(name).onScreen.y);
  expect(downward).toEqual([...downward].sort((one, other) => one - other));
  expect(settings('settings-gameplay-label').text).toBe(text('menu.gameplay'));

  await intoGameplay(page);
  const gameplay = await readings(page, [
    'gameplay-title',
    row,
    `${row}-label`,
    reset,
    `${reset}-label`,
    'gameplay-back',
  ]);
  expect(gameplay('gameplay-title').text).toBe(text('menu.gameplay'));
  expect(gameplay(`${row}-label`).text).toBe(text('graphics.on'));
  expect(gameplay(`${reset}-label`).text).toBe(text('gameplay.reset-tutorials'));
  expect(gameplay(`${reset}-label`).ink).toBe(css(LOOK.metalInk));
  expect(pieceWornOf(gameplay(reset))).toEqual({ piece: 'silver', look: 'normal' });
  expect(gameplay(reset).tint).toBeUndefined();
  const stacked = [row, reset, 'gameplay-back'].map((name) => gameplay(name).onScreen.y);
  expect(stacked).toEqual([...stacked].sort((one, other) => one - other));

  const forgotten = await pressed(page, reset, campaign, tutorialsForgotten);
  const greyed = await readings(page, [reset, `${reset}-label`]);
  expect(pieceWornOf(greyed(reset))).toEqual({ piece: 'steel' });
  expect(greyed(reset).tint).toBe(darkeningOf(LOOK.greyedButton));
  expect(greyed(`${reset}-label`).ink).toBe(css(LOOK.greyedButtonInk));
  await click(page, reset);
  await rested(page);
  expect(await standing(page, 'gameplay')).toBe(true);
  expect((await heldSave(page)).campaign).toEqual(forgotten);

  const off = await pressed(page, row, forgotten, tutorialsTurned);
  expect(await textOf(page, `${row}-label`)).toBe(text('graphics.off'));
  await page.keyboard.press('Escape');
  await expect.poll(() => standing(page, 'settings')).toBe(true);
  await page.keyboard.press('Escape');
  await expect.poll(() => standing(page, 'settings')).toBe(false);

  await pressContinue(page);
  await pastCapstone(page);
  expect(await standing(page, 'tutorial')).toBe(false);
  expect((await heldSave(page)).campaign).toEqual(off);

  await intoSettings(page);
  await intoGameplay(page);
  await pressed(page, row, off, tutorialsTurned);
  expect(await textOf(page, `${row}-label`)).toBe(text('graphics.on'));
  await page.keyboard.press('Escape');
  await expect.poll(() => standing(page, 'settings')).toBe(true);
  await page.keyboard.press('Escape');
  await expect.poll(() => standing(page, 'menu')).toBe(true);
  await mainMenuThenContinue(page);
  await pastCapstone(page);
  await expect.poll(() => standing(page, 'tutorial')).toBe(true);

  expect(problems).toEqual([]);
});
