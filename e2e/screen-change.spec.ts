import { expect, type Page, test } from '@playwright/test';
import type Phaser from 'phaser';
import { INTO_NOTHING, OUT_OF_NOTHING } from '../src/ui/animation-speed';
import {
  changeOver,
  click,
  FRAME,
  heldClock,
  openCampaign,
  pieceWorn,
  readings,
  watch,
} from './chronicle-screen';

/** The scenes a screen stands on, the chronicle screen's by its UI's. */
const SCREENS = ['main-menu', 'campaign', 'launch', 'collection', 'ui'];

/**
 * How far the page's clock may read apart, at a step a span is measured from or to, from where the
 * dark's tweens read it in that step.
 */
const SLACK = 5;

/** What one step left standing: when, how strong the dark stood along the top and in the room, and which screens stood. */
type StepSeen = { at: number; strip: number; room: number; screens: string[] };

declare global {
  interface Window {
    stepsSeen?: StepSeen[];
  }
}

/** Every step of the pages this one loads from now on recorded, as the dark's tweens have moved it in that step. */
async function recordSteps(page: Page): Promise<void> {
  await page.addInitScript((screens) => {
    const seen: StepSeen[] = [];
    window.stepsSeen = seen;
    let held: Phaser.Game | undefined;
    Object.defineProperty(window, 'game', {
      configurable: true,
      get: () => held,
      set: (game: Phaser.Game) => {
        held = game;
        // The first step comes after the boot has started every scene.
        game.events.once('prestep', () => {
          const scene = game.scene.getScene('screen-change');
          const strength = (name: string): number =>
            (scene.children.getByName(name) as Phaser.GameObjects.Rectangle).alpha;
          scene.events.on('update', () => {
            seen.push({
              at: Date.now(),
              strip: strength('screen-change-strip'),
              room: strength('screen-change-room'),
              screens: screens.filter((key) => game.scene.isActive(key)),
            });
          });
        });
      },
    });
  }, SCREENS);
}

/** Every step recorded since the page loaded, the one now standing last. */
function stepsSeen(page: Page): Promise<StepSeen[]> {
  return page.evaluate(() => {
    if (window.stepsSeen === undefined) throw new Error('no step is recorded on this page');
    return [...window.stepsSeen];
  });
}

/** The steps of one change: those the screen it left stood in, then those of the screen it opened. */
function halvesOf(
  steps: readonly StepSeen[],
  left: string,
  opened: string,
): { out: StepSeen[]; in: StepSeen[] } {
  const into = steps.findIndex(({ screens }) => screens.includes(opened));
  expect(into).toBeGreaterThan(0);
  const out = steps.slice(0, into);
  for (const { screens } of out) expect(screens).toEqual([left]);
  for (const { screens } of steps.slice(into)) expect(screens).toEqual([opened]);
  return { out, in: steps.slice(into) };
}

/** Whether each strength stands at or over the one before it. */
function rising(strengths: readonly number[]): boolean {
  return strengths.every((strength, at) => at === 0 || strength >= strengths[at - 1]);
}

/**
 * The steps of a fade in, the first whole, expected to fall to nothing and no sooner than a third of a
 * second after it.
 */
function expectFadedIn(steps: readonly StepSeen[], rooms: (step: StepSeen) => number[]): void {
  const [first] = steps;
  expect(rooms(first).every((strength) => strength === 1)).toBe(true);
  expect(rising(steps.map(({ room }) => room).reverse())).toBe(true);
  const last = steps[steps.length - 1];
  expect(rooms(last).every((strength) => strength === 0)).toBe(true);
  const whole = [...steps].reverse().find(({ room }) => room === 1);
  const none = steps.find(({ room }) => room === 0);
  if (whole === undefined || none === undefined) throw new Error('the dark never fell from whole');
  expect(none.at - whole.at).toBeGreaterThanOrEqual(OUT_OF_NOTHING - SLACK);
}

/**
 * The steps a change spent on the screen it left, from before the press: the dark expected to rise
 * from nothing to whole, no sooner than a fifth of a second after the last step it stood at nothing.
 */
function expectFadedOut(steps: readonly StepSeen[], rooms: (step: StepSeen) => number[]): void {
  expect(steps[0].room).toBe(0);
  expect(rising(steps.map(({ room }) => room))).toBe(true);
  expect(rooms(steps[steps.length - 1]).every((strength) => strength === 1)).toBe(true);
  const nothing = [...steps].reverse().find(({ room }) => room === 0);
  const whole = steps.find(({ room }) => room === 1);
  if (nothing === undefined || whole === undefined) throw new Error('the dark never rose whole');
  expect(whole.at - nothing.at).toBeGreaterThanOrEqual(INTO_NOTHING - SLACK);
}

/** The room's dark alone. */
const ROOM_ALONE = ({ room }: StepSeen): number[] => [room];

/** How many steps the page has recorded. */
async function stepsSoFar(page: Page): Promise<number> {
  return (await stepsSeen(page)).length;
}

/** The page's clock moved on a frame at a time, that long, a frame drawn at each. */
async function framesFor(page: Page, span: number): Promise<void> {
  for (let left = span; left > 0; left -= FRAME) await page.clock.fastForward(FRAME);
}

test('a press on the navbar sinks its button and lifts the one standing at once, and the room alone fades out and in under the navbar, a second press on it and the back key changing nothing meanwhile', async ({
  page,
}) => {
  const problems = watch(page);
  await page.clock.install();
  await recordSteps(page);
  await openCampaign(page);
  await heldClock(page);

  const pressed = await stepsSoFar(page);
  await click(page, 'navbar-launch');
  expect(await pieceWorn(page, 'navbar-launch')).toEqual({ piece: 'inactive-tab' });
  expect(await pieceWorn(page, 'navbar-campaign')).toEqual({ piece: 'silver', look: 'normal' });

  await framesFor(page, INTO_NOTHING / 2);
  const midway = (await stepsSeen(page)).at(-1);
  expect(midway?.screens).toEqual(['campaign']);
  expect(midway?.room).toBeGreaterThan(0);
  expect(midway?.room).toBeLessThan(1);

  await click(page, 'navbar-collection');
  await page.keyboard.press('Escape');
  expect(await pieceWorn(page, 'navbar-launch')).toEqual({ piece: 'inactive-tab' });
  expect(await pieceWorn(page, 'navbar-collection')).toEqual({ piece: 'silver', look: 'normal' });

  for (let took = 0; !(await page.evaluate(changeOver)); took += FRAME) {
    if (took > 2000) throw new Error('the change from the campaign screen never ended');
    await page.clock.fastForward(FRAME);
  }

  const steps = (await stepsSeen(page)).slice(pressed - 1);
  for (const { strip } of steps) expect(strip).toBe(0);
  const { out, in: opening } = halvesOf(steps, 'campaign', 'launch');
  expectFadedOut(out, ROOM_ALONE);
  expectFadedIn(opening, ROOM_ALONE);
  expect(await pieceWorn(page, 'navbar-launch')).toEqual({ piece: 'inactive-tab' });

  const seen = await readings(page, ['screen-change-room', 'navbar']);
  const navbar = seen('navbar').boundsOnScreen;
  expect(seen('screen-change-room').boundsOnScreen.y).toBeCloseTo(navbar.y + navbar.height, 3);

  expect(problems).toEqual([]);
});
