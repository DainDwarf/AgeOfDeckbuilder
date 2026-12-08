import { expect, type Page, test } from '@playwright/test';
import { CATALOGUE } from '../src/content/catalogue';
import { available, learningsShown, unpinned } from '../src/rules/campaign';
import { technologyOf } from '../src/rules/catalogue';
import {
  click,
  clockAhead,
  FRAME,
  framesUntil,
  fromNavbar,
  heldClock,
  heldSave,
  mainMenuShown,
  medallion,
  onScreen,
  paidWin,
  plantCampaign,
  pressed,
  readings,
  readNames,
  rested,
  treeStands,
  watch,
} from './chronicle-screen';

/** How a medallion stands on a campaign that has learned those technologies. */
function stateOn(learned: readonly string[], technology: string): string {
  if (learned.includes(technology)) return 'learned';
  return available(CATALOGUE, technology, learned) ? 'available' : 'unknown';
}

/** In the page: the state each named medallion stands as. */
function statesOf(names: string[]): unknown[] {
  return names.map((name) => window.named?.(name)?.object.getData('state'));
}

/** In the page: which of the stamps stand, and which of the pictures stand drawn, visible and not see-through. */
function partsShown({ stamps, pictures }: { stamps: string[]; pictures: string[] }): {
  stamps: string[];
  pictures: string[];
} {
  const objectOf = (name: string) =>
    window.named?.(name)?.object as Phaser.GameObjects.Image | undefined;
  return {
    stamps: stamps.filter((name) => objectOf(name)?.visible === true),
    pictures: pictures.filter((name) => {
      const picture = objectOf(name);
      return picture?.visible === true && picture.alpha > 0;
    }),
  };
}

/** The campaign screen a press on the named entry opens on the held clock, waited for to its first frame. */
async function openedOnHeldClock(page: Page, entry: string): Promise<void> {
  await heldClock(page);
  await click(page, entry);
  await framesUntil(
    page,
    () => window.game?.scene.isActive('campaign') === true,
    'the campaign screen',
  );
}

test('the campaign screen opened on a campaign the ending’s pay taught technologies stands its tree as it stood before them and plays each, a technology made available coming out of the dark once one that makes it so has started and taking no press until its part has played; the tree then stands as the campaign stands, the save holding nothing not shown from the screen’s opening, and stands whole from its first frame opened again and after a reload', async ({
  page,
}) => {
  const problems = watch(page);
  const paid = paidWin();
  const shown = learningsShown(paid);
  const order = paid.unshown.map(({ technology }) => technology);
  const before = paid.technologies.filter((technology) => !order.includes(technology));
  const technologies = Object.keys(CATALOGUE.technologies);
  const stood = technologies.map((technology) => stateOn(before, technology));
  const stands = technologies.map((technology) => stateOn(paid.technologies, technology));
  const opened = technologies.filter(
    (technology) =>
      stateOn(before, technology) === 'unknown' &&
      stateOn(paid.technologies, technology) === 'available',
  );
  const [target] = opened;
  const holders = technologies.map(medallion);
  expect(order.some((technology) => stateOn(before, technology) === 'available')).toBe(true);
  expect(target).toBeDefined();
  expect(opened.every((technology) => shown.pins.includes(technology))).toBe(true);

  await page.clock.install();
  await readNames(page);
  await plantCampaign(page, paid);
  await page.goto('/');
  await mainMenuShown(page);
  await openedOnHeldClock(page, 'main-menu-campaign');
  expect(await page.evaluate(statesOf, holders)).toEqual(stood);
  expect((await heldSave(page)).campaign).toEqual(shown);

  const at = await onScreen(page, `${medallion(target)}-round`);
  await page.mouse.click(at.x, at.y);
  await clockAhead(page, 3 * FRAME);
  expect((await heldSave(page)).campaign).toEqual(shown);

  const started = new Map<string, number>();
  const came = new Map<string, number>();
  const parts = {
    stamps: order.map((technology) => `${medallion(technology)}-stamp`),
    pictures: opened.map((technology) => `${medallion(technology)}-picture`),
  };
  for (let took = 0; !(await page.evaluate(treeStands)); took += FRAME) {
    if (took > 15000) throw new Error('the learnings never played out');
    const seen = await page.evaluate(partsShown, parts);
    for (const [at, technology] of order.entries()) {
      if (seen.stamps.includes(parts.stamps[at]) && !started.has(technology)) {
        started.set(technology, took);
      }
    }
    for (const [at, technology] of opened.entries()) {
      if (seen.pictures.includes(parts.pictures[at]) && !came.has(technology)) {
        came.set(technology, took);
      }
    }
    await clockAhead(page, FRAME);
  }
  for (const technology of opened) {
    const makers = technologyOf(CATALOGUE, technology).needs.filter((need) => order.includes(need));
    expect(makers.length).toBeGreaterThan(0);
    for (const maker of makers) {
      expect(started.get(maker)).toBeLessThan(came.get(technology) ?? Number.NEGATIVE_INFINITY);
    }
  }
  expect(started.size).toBe(order.length);

  await page.clock.resume();
  await rested(page);
  expect(await page.evaluate(statesOf, holders)).toEqual(stands);
  const badges = opened.map((technology) => `${medallion(technology)}-badge`);
  const after = await readings(page, [...badges, `${medallion(target)}-reading`]);
  expect(badges.map((badge) => after(badge).standing)).toEqual(opened.map(() => true));
  expect(after(`${medallion(target)}-reading`).standing).toBe(true);

  const unpinnedOne = await pressed(page, `${medallion(target)}-round`, shown, (held) =>
    unpinned(held, target),
  );
  expect(unpinnedOne.unshown).toEqual([]);

  await fromNavbar(page, 'launch');
  await openedOnHeldClock(page, 'navbar-campaign');
  expect(await page.evaluate(treeStands)).toBe(true);
  expect(await page.evaluate(statesOf, holders)).toEqual(stands);
  await page.clock.resume();

  await page.reload();
  await mainMenuShown(page);
  await openedOnHeldClock(page, 'main-menu-campaign');
  expect(await page.evaluate(treeStands)).toBe(true);
  expect(await page.evaluate(statesOf, holders)).toEqual(stands);
  await page.clock.resume();

  expect(problems).toEqual([]);
});
