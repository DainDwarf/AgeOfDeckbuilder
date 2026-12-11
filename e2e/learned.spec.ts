import { expect, type Page } from '@playwright/test';
import { CATALOGUE } from '../src/content/catalogue';
import { available, learningsShown, unpinned } from '../src/rules/campaign';
import {
  click,
  clockAhead,
  clockInstalled,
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
import { ownBoot } from './shared-page';

/** How a medallion stands on a campaign that has learned those technologies. */
function stateOn(learned: readonly string[], technology: string): string {
  if (learned.includes(technology)) return 'learned';
  return available(CATALOGUE, technology, learned) ? 'available' : 'unknown';
}

/** In the page: the state each named medallion stands as. */
function statesOf(names: string[]): unknown[] {
  return names.map((name) => window.named?.(name)?.object.getData('state'));
}

/** In the page: whether the named picture stands drawn, visible and not see-through. */
function pictureShown(name: string): boolean {
  const picture = window.named?.(name)?.object as Phaser.GameObjects.Image | undefined;
  return picture?.visible === true && picture.alpha > 0;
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

ownBoot(
  'the campaign screen opened on a campaign the ending’s pay taught technologies takes no press on a technology made available until its part has played; the tree then stands as the campaign stands, the save holding nothing the screen did not show, and stands whole from its first frame opened again and after a reload',
  async ({ page }) => {
    const problems = watch(page);
    const paid = paidWin();
    const shown = learningsShown(paid);
    const order = paid.unshown.map(({ technology }) => technology);
    const before = paid.technologies.filter((technology) => !order.includes(technology));
    const technologies = Object.keys(CATALOGUE.technologies);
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

    await clockInstalled(page);
    await readNames(page);
    await plantCampaign(page, paid);
    await page.goto('/');
    await mainMenuShown(page);
    await openedOnHeldClock(page, 'main-menu-campaign');
    expect((await heldSave(page)).campaign).toEqual(shown);

    await framesUntil(
      page,
      pictureShown,
      'a technology made available coming out of the dark',
      `${medallion(target)}-picture`,
    );
    const at = await onScreen(page, `${medallion(target)}-round`);
    await page.mouse.click(at.x, at.y);
    await clockAhead(page, 3 * FRAME);
    expect(await page.evaluate(treeStands)).toBe(false);
    expect((await heldSave(page)).campaign).toEqual(shown);

    await page.clock.resume();
    await page.waitForFunction(treeStands);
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
  },
);
