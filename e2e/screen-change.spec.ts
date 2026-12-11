import { expect } from '@playwright/test';
import { INTO_NOTHING } from '../src/ui/animation-speed';
import {
  changeOver,
  click,
  clockAhead,
  clockInstalled,
  heldClock,
  openCampaign,
  screenChanged,
  watch,
} from './chronicle-screen';
import { ownBoot } from './shared-page';

/** The scenes a screen stands on, the chronicle screen's by its UI's. */
const SCREENS = ['main-menu', 'campaign', 'launch', 'collection', 'ui'];

ownBoot(
  'a second press on the navbar and the back key change nothing while a change of screen plays, and the screen pressed for stands once it has',
  async ({ page }) => {
    const problems = watch(page);
    await clockInstalled(page);
    await openCampaign(page);
    await heldClock(page);

    await click(page, 'navbar-launch');
    await clockAhead(page, INTO_NOTHING / 2);
    expect(await page.evaluate(changeOver)).toBe(false);
    await click(page, 'navbar-collection');
    await page.keyboard.press('Escape');

    await page.clock.resume();
    await screenChanged(page);
    const standing = await page.evaluate(
      (screens) => screens.filter((key) => window.game?.scene.isActive(key) === true),
      SCREENS,
    );
    expect(standing).toEqual(['launch']);

    expect(problems).toEqual([]);
  },
);
