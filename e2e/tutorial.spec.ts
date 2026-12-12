import { expect, type Page } from '@playwright/test';
import { CATALOGUE } from '../src/content/catalogue';
import { tutorialSeen } from '../src/rules/campaign';
import { freshCampaign } from '../src/rules/save';
import { onSettlePhase } from '../src/rules/state';
import { text } from '../src/ui/text';
import {
  canvasOf,
  capstoneClosed,
  click,
  type Frame,
  heldSave,
  launchedAs,
  onScreen,
  openedOnCapstone,
  readings,
  rested,
  standing,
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
