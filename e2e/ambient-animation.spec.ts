import { expect, type Page, test } from '@playwright/test';
import { CATALOGUE } from '../src/content/catalogue';
import { unitsToAct } from '../src/rules/chronicle';
import { AMBIENT_ANIMATION_ENTRY, serialiseAmbientAnimation } from '../src/ui/ambient-animation';
import { BOB_TO_REST, CAPSTONE_BREATH, SELECTION_BREATH, UNIT_BOB } from '../src/ui/breath';
import { STANDING_GLINT, VICTORY_LIGHT_FROM } from '../src/ui/ending-shape';
import { FLOURISH } from '../src/ui/flourish';
import { text } from '../src/ui/text';
import {
  beforeTheLanding,
  bobbing,
  campaignWith,
  capstoneClosed,
  click,
  clockAhead,
  clockHeldOn,
  endedOnHeldClock,
  enemiesOf,
  framesUntil,
  HEAL,
  handLive,
  hurtBesideAnEnemy,
  intoGraphics,
  LEDGER_TAB_GLOW,
  landed,
  landingWhole,
  namedStanding,
  openSaved,
  plantEntry,
  playedOnHeldClock,
  playersOf,
  RISE_STEP,
  readings,
  reloadedOnCapstone,
  rested,
  restOf,
  restsFrom,
  risesOver,
  selectedRim,
  settledOn,
  startsOnItsBeat,
  textOf,
  walkedIntoGraphics,
  watch,
} from './chronicle-screen';

const ROW = 'graphics-ambient-animation';
const LABEL = `${ROW}-label`;

/** The pages this one loads from now on opening with Ambient animation off, kept as a press keeps it. */
async function plantedOff(page: Page): Promise<void> {
  await plantEntry(page, AMBIENT_ANIMATION_ENTRY, serialiseAmbientAnimation(false));
}

/** What the row reads, On or Off. */
function reads(on: boolean): string {
  return text(on ? 'graphics.on' : 'graphics.off');
}

/** The strength each part of the glow round the folded ledger's tab stands at. */
async function tabGlow(page: Page): Promise<readonly number[]> {
  return (await readings(page, [LEDGER_TAB_GLOW]))(LEDGER_TAB_GLOW).strengths;
}

/** In the page: how many glints stand shown on the ending screen. */
function glintsShown(): number {
  return window.readName?.('ending-glint').strengths.length ?? 0;
}

test('Ambient animation reads Off where the system asks for less motion and On where it does not, following the system as it changes, until a press turns it: kept across a reload from then on, the system read no more', async ({
  page,
}) => {
  const problems = watch(page);
  const opened = settledOn(1);

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await openSaved(page, opened);
  await intoGraphics(page);
  expect(await textOf(page, LABEL)).toBe(reads(false));
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await expect.poll(() => textOf(page, LABEL)).toBe(reads(true));

  await click(page, ROW);
  await expect.poll(() => textOf(page, LABEL)).toBe(reads(false));
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await rested(page);
  expect(await textOf(page, LABEL)).toBe(reads(false));

  await reloadedOnCapstone(page);
  await capstoneClosed(page);
  await intoGraphics(page);
  expect(await textOf(page, LABEL)).toBe(reads(false));

  await click(page, ROW);
  await expect.poll(() => textOf(page, LABEL)).toBe(reads(true));
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await rested(page);
  expect(await textOf(page, LABEL)).toBe(reads(true));

  expect(problems).toEqual([]);
});

test('turned Off under the menu while the units still to act bob and the selected tile’s rim breathes, the rim stands at rest at once and each unit comes to rest within the coming to rest, both standing still; turned On, each unit bobs again from rest on its beat and the rim breathes again from rest', async ({
  page,
}) => {
  const problems = watch(page);
  const campaign = campaignWith([HEAL]);
  const { chronicle, bare } = hurtBesideAnEnemy(campaign);
  const [enemy] = enemiesOf(chronicle);
  const lit = playersOf(chronicle).filter(({ id }) => unitsToAct(CATALOGUE, chronicle).has(id));
  expect(lit.length).toBeGreaterThan(0);

  const at = await clockHeldOn(page, bare, chronicle, campaign);
  const rest = await restOf(page, enemy);
  await page.mouse.click(at.x, at.y);
  const rim = await selectedRim(page);
  await bobbing(page, lit, [enemy], rest);

  await walkedIntoGraphics(page);
  expect(await textOf(page, LABEL)).toBe(reads(true));
  await click(page, ROW);
  expect(await textOf(page, LABEL)).toBe(reads(false));
  expect(await selectedRim(page)).toEqual(rim);
  const off = await risesOver(page, [...lit, enemy], rest, BOB_TO_REST + UNIT_BOB);
  for (const unit of [...lit, enemy]) restsFrom(off, unit, BOB_TO_REST);
  expect(await selectedRim(page)).toEqual(rim);
  await clockAhead(page, SELECTION_BREATH / 4);
  expect(await selectedRim(page)).toEqual(rim);

  await click(page, ROW);
  expect(await textOf(page, LABEL)).toBe(reads(true));
  expect(await selectedRim(page)).toEqual(rim);
  const on = await risesOver(page, lit, rest, UNIT_BOB + 4 * RISE_STEP);
  for (const unit of lit) startsOnItsBeat(on, unit);
  await clockAhead(page, SELECTION_BREATH / 4);
  expect(await selectedRim(page)).not.toEqual(rim);

  expect(problems).toEqual([]);
});

test('with Ambient animation off, a capstone landing with the ledger folded brings the glow in round the tab as it lands and leaves it standing steady, no breath following; turned On, it breathes from there', async ({
  page,
}) => {
  const problems = watch(page);
  const { before } = beforeTheLanding(
    'stands on an open turn the turn before the capstone lands',
    (before, landed) => ({ before, landed }),
  );

  await plantedOff(page);
  await endedOnHeldClock(page, before, true);
  await landingWhole(page);
  await click(page, 'capstone-card-0');
  await framesUntil(page, namedStanding, 'the tab’s glow', LEDGER_TAB_GLOW);
  await framesUntil(page, handLive, 'the hand live');
  await clockAhead(page, CAPSTONE_BREATH);

  const steady = await tabGlow(page);
  expect(steady.length).toBeGreaterThan(0);
  for (let quarter = 0; quarter < 4; quarter++) {
    await clockAhead(page, CAPSTONE_BREATH / 4);
    expect(await tabGlow(page)).toEqual(steady);
  }

  await walkedIntoGraphics(page);
  expect(await tabGlow(page)).toEqual(steady);
  await click(page, ROW);
  expect(await textOf(page, LABEL)).toBe(reads(true));
  expect(await tabGlow(page)).toEqual(steady);
  await clockAhead(page, CAPSTONE_BREATH / 2);
  const deepest = await tabGlow(page);
  expect(deepest.length).toBe(steady.length);
  deepest.forEach((strength, part) => {
    expect(strength).toBeLessThan(steady[part]);
  });

  expect(problems).toEqual([]);
});

test('with Ambient animation off, a victory plays its first glints along its ribbon and keeps none after them, the glow behind its ribbon standing', async ({
  page,
}) => {
  const problems = watch(page);
  /** How long into the rise the first glints have played, and two cycles of the glints that stay. */
  const played = VICTORY_LIGHT_FROM + FLOURISH.length;
  const after = 2 * STANDING_GLINT.cycle;

  await plantedOff(page);
  await playedOnHeldClock(page, landed());
  for (let waited = 0; !(await page.evaluate(namedStanding, 'victory')); waited += RISE_STEP) {
    if (waited > 20_000) throw new Error('the victory never rose');
    await clockAhead(page, RISE_STEP);
  }
  const shown: number[] = [];
  for (let gone = 0; gone < played + after; gone += RISE_STEP) {
    await clockAhead(page, RISE_STEP);
    shown.push(await page.evaluate(glintsShown));
  }

  const first = shown.findIndex((count) => count > 0);
  const last = shown.length - 1 - [...shown].reverse().findIndex((count) => count > 0);
  expect(first).toBeGreaterThanOrEqual(0);
  expect((last - first) * RISE_STEP).toBeLessThanOrEqual(FLOURISH.length);
  expect((shown.length - 1 - last) * RISE_STEP).toBeGreaterThanOrEqual(after);
  expect((await readings(page, ['ending-glow']))('ending-glow').standing).toBe(true);

  expect(problems).toEqual([]);
});
