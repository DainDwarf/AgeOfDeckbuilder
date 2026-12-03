import { expect, type Page, test } from '@playwright/test';
import type Phaser from 'phaser';
import { CATALOGUE } from '../src/content/catalogue';
import type { Campaign } from '../src/rules/campaign';
import { aimOf } from '../src/rules/cards';
import { cardOf } from '../src/rules/catalogue';
import { admitted } from '../src/rules/chronicle';
import { type TileCoords, tileKey } from '../src/rules/map';
import type { Chronicle } from '../src/rules/state';
import { ANIMATION_SPEEDS, speedAfter } from '../src/ui/animation-speed';
import { AIM_BREATH, SELECTION_BREATH } from '../src/ui/breath';
import { LOOK } from '../src/ui/look';
import { text } from '../src/ui/text';
import {
  campaignWith,
  click,
  HEAL,
  hurtBesideAnEnemy,
  launchedAs,
  onScreen,
  openSaved,
  standing,
  textOf,
  tileOnScreen,
  type UnitRingShown,
  watch,
} from './chronicle-screen';

const CAMPAIGN = campaignWith([HEAL]);

/** A frame's length on the page's clock. */
const FRAME = 16;

/** The longest the page's clock moves at once: a tween counts a longer gap as a frame's (docs/PHASER.md). */
const STEP = 250;

/**
 * A rim the map shows: its tile's key, the painting its band is, and how strong the band and the
 * line stand, to the hundredth.
 */
type RimShown = { tile: string; band: string; strength: number; line: number };

/**
 * The selected tile's rim while it shows, an aimed card's rims and every ring, those in tile key
 * order, a ring's size to the hundredth.
 */
type MarksShown = { selected: RimShown | undefined; aimed: RimShown[]; rings: UnitRingShown[] };

/** What the map shows of the selection and the aim, in one question to the page. */
function marksShown(page: Page): Promise<MarksShown> {
  return page.evaluate(() => {
    const hundredth = (value: number): number => Math.round(value * 100) / 100;
    const rimOf = (tile: string, [band, line]: Phaser.GameObjects.GameObject[]): RimShown => {
      const image = band as Phaser.GameObjects.Image;
      const edge = line as Phaser.GameObjects.Polygon;
      return {
        tile,
        band: image.texture.key,
        strength: hundredth(image.alpha),
        line: hundredth(edge.alpha * edge.strokeAlpha),
      };
    };
    const selected = window.named?.('selected')?.object;
    const rim = window.shownIn?.('selected');
    const aimed = window.shownIn?.('aim-lit') as Phaser.GameObjects.Container[] | undefined;
    const rings = window.ringsShown?.();
    if (selected === undefined || rim === undefined || aimed === undefined || rings === undefined) {
      throw new Error('the map is not on the chronicle screen');
    }
    const byTile = (one: { tile: string }, other: { tile: string }): number =>
      one.tile.localeCompare(other.tile);
    return {
      selected: rim.length === 0 ? undefined : rimOf(selected.getData('tile') as string, rim),
      aimed: aimed.map((mark) => rimOf(mark.getData('tile') as string, mark.list)).sort(byTile),
      rings: rings.map((ring) => ({ ...ring, size: hundredth(ring.size) })).sort(byTile),
    };
  });
}

/** The selected tile's rim, which throws where none shows. */
async function selectedRim(page: Page): Promise<RimShown> {
  const { selected } = await marksShown(page);
  if (selected === undefined) throw new Error('no selected tile shows its rim');
  return selected;
}

/** A rim as it stands, whatever tile it is on. */
function asWorn({ band, strength, line }: RimShown): Omit<RimShown, 'tile'> {
  return { band, strength, line };
}

/** The page's clock held from here: it moves only as `ahead` moves it. */
async function heldClock(page: Page): Promise<void> {
  const now = await page.evaluate(() => Date.now());
  // Ahead of the time read: the clock runs on until the pause lands, and a pause behind it throws.
  await page.clock.pauseAt(now + 1000);
}

/** The page's clock moved on that long, a frame drawn at each step. */
async function ahead(page: Page, span: number): Promise<void> {
  for (let left = span; left > 0; left -= STEP) {
    await page.clock.fastForward(Math.min(STEP, left));
  }
}

/**
 * Two frames drawn after the press that began a breath: a tween's first frame moves it nothing
 * (`BaseTween.js:561`, `TweenData.js:264`), so it counts from the second, a frame either way.
 */
async function begun(page: Page): Promise<void> {
  await ahead(page, FRAME);
  await ahead(page, FRAME);
}

/** The clock opened on the chronicle as its save holds it, and held there; where the tile stands on the page. */
async function heldOn(
  page: Page,
  tile: TileCoords,
  chronicle: Chronicle,
  campaign?: Campaign,
): Promise<{ x: number; y: number }> {
  await page.clock.install();
  await openSaved(page, chronicle, campaign);
  const at = await tileOnScreen(page, tile);
  await heldClock(page);
  return at;
}

/**
 * A left click on the named object, the clock moved on a frame at a time until the next stands and a
 * frame more, so its objects take a press; how long that took on the page's clock.
 */
async function walkedOn(page: Page, name: string, next: string): Promise<number> {
  await click(page, name);
  let took = 0;
  while (!(await standing(page, next))) {
    if (took > 2000) throw new Error(`${next} never stood after a click on ${name}`);
    await ahead(page, FRAME);
    took += FRAME;
  }
  await ahead(page, FRAME);
  return took + FRAME;
}

test('a selected tile’s rim falls from its strength at rest, its band deepening, to its deepest half a breath on, and is back at rest at the breath’s end', async ({
  page,
}) => {
  const problems = watch(page);
  const { chronicle, bare } = hurtBesideAnEnemy(CAMPAIGN);

  const at = await heldOn(page, bare, chronicle, CAMPAIGN);
  await page.mouse.click(at.x, at.y);
  const rest = await selectedRim(page);
  expect(rest.tile).toBe(tileKey(bare));

  await begun(page);
  await ahead(page, SELECTION_BREATH / 4);
  const falling = await selectedRim(page);
  await ahead(page, SELECTION_BREATH / 4);
  const deepest = await selectedRim(page);

  expect(deepest.band).not.toBe(rest.band);
  expect(deepest.strength).toBeLessThan(rest.strength);
  expect(deepest.line / rest.line).toBeCloseTo(deepest.strength / rest.strength, 1);
  expect(falling.strength).toBeLessThan(rest.strength);
  expect(falling.strength).toBeGreaterThan(deepest.strength);

  await ahead(page, SELECTION_BREATH / 2);
  expect(await selectedRim(page)).toEqual(rest);

  expect(problems).toEqual([]);
});

test('an aimed card’s rims breathe as one from rest, at its deepest when a selection’s breath is a quarter through, and back at rest at its half', async ({
  page,
}) => {
  const problems = watch(page);
  const opened = launchedAs(1);
  const settle = aimOf(cardOf(CATALOGUE, opened.hand[0].id));
  if (settle.aim !== 'tile') throw new Error(`${opened.hand[0].id} is aimed at no tile`);
  const lit = admitted(CATALOGUE, opened, settle);
  expect(lit.length).toBeGreaterThan(1);

  const at = await heldOn(page, lit[0], opened);
  const card = await onScreen(page, 'hand-0');

  await page.mouse.click(at.x, at.y);
  const rest = asWorn(await selectedRim(page));
  await begun(page);
  await ahead(page, AIM_BREATH / 2);
  const quarter = asWorn(await selectedRim(page));
  await ahead(page, AIM_BREATH / 2);
  const deepest = asWorn(await selectedRim(page));
  expect(quarter).not.toEqual(deepest);
  expect(deepest).not.toEqual(rest);

  await page.mouse.click(card.x, card.y);
  const aimed = (await marksShown(page)).aimed;
  expect(aimed.map(({ tile }) => tile)).toEqual(lit.map(tileKey).sort());
  expect(aimed.map(asWorn)).toEqual(lit.map(() => rest));

  await begun(page);
  await ahead(page, AIM_BREATH / 2);
  expect((await marksShown(page)).aimed.map(asWorn)).toEqual(lit.map(() => deepest));
  await ahead(page, AIM_BREATH / 2);
  expect((await marksShown(page)).aimed.map(asWorn)).toEqual(lit.map(() => rest));

  expect(problems).toEqual([]);
});

test('a selected unit’s ring grows to its largest half a breath on and back, the attack’s ring on the unit it marks growing from rest with it to an aimed card’s ring’s largest a quarter through and back at rest at the half, and an aimed card’s rings grow as one at twice that pace', async ({
  page,
}) => {
  const problems = watch(page);
  const { chronicle, index, city, enemy } = hurtBesideAnEnemy(CAMPAIGN);
  const heal = aimOf(cardOf(CATALOGUE, HEAL));
  if (heal.aim !== 'unit') throw new Error(`${HEAL} is aimed at no unit`);
  const healed = admitted(CATALOGUE, chronicle, heal).map(tileKey).sort();
  expect(healed.length).toBeGreaterThan(1);
  const [cityKey, enemyKey] = [city, enemy].map(tileKey);

  const at = await heldOn(page, city, chronicle, CAMPAIGN);
  const card = await onScreen(page, `hand-${index}`);

  /** The rings shown in the selection's white at that size. */
  const selectionRingsAt = (tiles: string[], size: number): UnitRingShown[] =>
    tiles.map((tile) => ({ tile, colour: LOOK.selected, size }));
  /** The selected unit's ring at that size and the attack's ring on the enemy at its own. */
  const ringsAt = (selected: number, attack: number): UnitRingShown[] =>
    [
      ...selectionRingsAt([cityKey], selected),
      { tile: enemyKey, colour: LOOK.attack, size: attack },
    ].sort((one, other) => one.tile.localeCompare(other.tile));
  const sizeOn = (rings: UnitRingShown[], key: string): number => {
    const ring = rings.find(({ tile }) => tile === key);
    if (ring === undefined) throw new Error(`no ring shows on ${key}`);
    return ring.size;
  };

  await page.mouse.click(at.x, at.y);
  expect((await marksShown(page)).rings).toEqual(ringsAt(1, 1));
  await begun(page);
  await ahead(page, SELECTION_BREATH / 4);
  const quarter = (await marksShown(page)).rings;
  const attackLargest = sizeOn(quarter, enemyKey);
  expect(attackLargest).toBeGreaterThan(1);
  expect(quarter).toEqual(ringsAt(sizeOn(quarter, cityKey), attackLargest));
  await ahead(page, SELECTION_BREATH / 4);
  const half = (await marksShown(page)).rings;
  const grown = sizeOn(half, cityKey);
  expect(grown).toBeGreaterThan(1);
  expect(attackLargest).toBe(grown);
  expect(half).toEqual(ringsAt(grown, 1));
  await ahead(page, SELECTION_BREATH / 2);
  expect((await marksShown(page)).rings).toEqual(ringsAt(1, 1));

  await page.mouse.click(card.x, card.y);
  expect((await marksShown(page)).rings).toEqual(selectionRingsAt(healed, 1));
  await begun(page);
  await ahead(page, AIM_BREATH / 2);
  expect((await marksShown(page)).rings).toEqual(selectionRingsAt(healed, grown));
  await ahead(page, AIM_BREATH / 2);
  expect((await marksShown(page)).rings).toEqual(selectionRingsAt(healed, 1));

  expect(problems).toEqual([]);
});

test('a press on Animation speed while the selected tile’s rim breathes leaves its breath at the pace it was', async ({
  page,
}) => {
  const problems = watch(page);
  const { chronicle, bare } = hurtBesideAnEnemy(CAMPAIGN);
  const fastest = ANIMATION_SPEEDS[ANIMATION_SPEEDS.length - 1];

  const at = await heldOn(page, bare, chronicle, CAMPAIGN);
  await page.mouse.click(at.x, at.y);
  const rest = await selectedRim(page);
  await begun(page);
  await ahead(page, SELECTION_BREATH / 2);
  const deepest = await selectedRim(page);
  expect(deepest).not.toEqual(rest);

  let breathed = SELECTION_BREATH / 2;
  breathed += await walkedOn(page, 'menu-button', 'menu');
  breathed += await walkedOn(page, 'menu-settings', 'settings');
  breathed += await walkedOn(page, 'settings-graphics', 'graphics');
  await click(page, 'graphics-animation-speed');
  expect(await textOf(page, 'graphics-animation-speed-label')).toBe(
    text('graphics.speed', { speed: speedAfter(fastest) }),
  );

  const toDeepest =
    (((SELECTION_BREATH / 2 - breathed) % SELECTION_BREATH) + SELECTION_BREATH) % SELECTION_BREATH;
  await ahead(page, toDeepest + SELECTION_BREATH);
  expect(await selectedRim(page)).toEqual(deepest);
  await ahead(page, SELECTION_BREATH / 2);
  expect(await selectedRim(page)).toEqual(rest);

  expect(problems).toEqual([]);
});

test('a render that keeps the selection leaves the selected tile’s rim where its breath stands', async ({
  page,
}) => {
  const problems = watch(page);
  const { chronicle, bare, city } = hurtBesideAnEnemy(CAMPAIGN);
  const sign = `faction-sign-${tileKey(city)}`;

  const at = await heldOn(page, bare, chronicle, CAMPAIGN);
  const button = await onScreen(page, 'faction-signs-button');
  await page.mouse.click(at.x, at.y);
  const rest = await selectedRim(page);
  await begun(page);
  await ahead(page, SELECTION_BREATH / 4);
  const falling = await selectedRim(page);
  expect(falling).not.toEqual(rest);
  expect(await standing(page, sign)).toBe(false);

  await page.mouse.click(button.x, button.y);
  expect(await standing(page, sign)).toBe(true);
  expect(await selectedRim(page)).toEqual(falling);

  expect(problems).toEqual([]);
});
