import { expect, test } from '@playwright/test';
import { CATALOGUE } from '../src/content/catalogue';
import { aimOf } from '../src/rules/cards';
import { cardOf } from '../src/rules/catalogue';
import { admitted } from '../src/rules/chronicle';
import { tileKey } from '../src/rules/map';
import { ANIMATION_SPEEDS, speedAfter } from '../src/ui/animation-speed';
import { AIM_BREATH, SELECTION_BREATH } from '../src/ui/breath';
import { LOOK } from '../src/ui/look';
import { text } from '../src/ui/text';
import {
  begun,
  campaignWith,
  click,
  clockAhead,
  clockHeldOn,
  HEAL,
  hurtBesideAnEnemy,
  launchedAs,
  marksShown,
  onScreen,
  type RimShown,
  selectedRim,
  standing,
  textOf,
  type UnitRingShown,
  walkedIntoGraphics,
  watch,
} from './chronicle-screen';

const CAMPAIGN = campaignWith([HEAL]);

/** A rim as it stands, whatever tile it is on. */
function asWorn({ band, strength, line }: RimShown): Omit<RimShown, 'tile'> {
  return { band, strength, line };
}

test('a selected tile’s rim falls from its strength at rest, its band deepening, to its deepest half a breath on, and is back at rest at the breath’s end', async ({
  page,
}) => {
  const problems = watch(page);
  const { chronicle, bare } = hurtBesideAnEnemy(CAMPAIGN);

  const at = await clockHeldOn(page, bare, chronicle, CAMPAIGN);
  await page.mouse.click(at.x, at.y);
  const rest = await selectedRim(page);
  expect(rest.tile).toBe(tileKey(bare));

  await begun(page);
  await clockAhead(page, SELECTION_BREATH / 4);
  const falling = await selectedRim(page);
  await clockAhead(page, SELECTION_BREATH / 4);
  const deepest = await selectedRim(page);

  expect(deepest.band).not.toBe(rest.band);
  expect(deepest.strength).toBeLessThan(rest.strength);
  expect(deepest.line / rest.line).toBeCloseTo(deepest.strength / rest.strength, 1);
  expect(falling.strength).toBeLessThan(rest.strength);
  expect(falling.strength).toBeGreaterThan(deepest.strength);

  await clockAhead(page, SELECTION_BREATH / 2);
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

  const at = await clockHeldOn(page, lit[0], opened);
  const card = await onScreen(page, 'hand-0');

  await page.mouse.click(at.x, at.y);
  const rest = asWorn(await selectedRim(page));
  await begun(page);
  await clockAhead(page, AIM_BREATH / 2);
  const quarter = asWorn(await selectedRim(page));
  await clockAhead(page, AIM_BREATH / 2);
  const deepest = asWorn(await selectedRim(page));
  expect(quarter).not.toEqual(deepest);
  expect(deepest).not.toEqual(rest);

  await page.mouse.click(card.x, card.y);
  const aimed = (await marksShown(page)).aimed;
  expect(aimed.map(({ tile }) => tile)).toEqual(lit.map(tileKey).sort());
  expect(aimed.map(asWorn)).toEqual(lit.map(() => rest));

  await begun(page);
  await clockAhead(page, AIM_BREATH / 2);
  expect((await marksShown(page)).aimed.map(asWorn)).toEqual(lit.map(() => deepest));
  await clockAhead(page, AIM_BREATH / 2);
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

  const at = await clockHeldOn(page, city, chronicle, CAMPAIGN);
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
  await clockAhead(page, SELECTION_BREATH / 4);
  const quarter = (await marksShown(page)).rings;
  const attackLargest = sizeOn(quarter, enemyKey);
  expect(attackLargest).toBeGreaterThan(1);
  expect(quarter).toEqual(ringsAt(sizeOn(quarter, cityKey), attackLargest));
  await clockAhead(page, SELECTION_BREATH / 4);
  const half = (await marksShown(page)).rings;
  const grown = sizeOn(half, cityKey);
  expect(grown).toBeGreaterThan(1);
  expect(attackLargest).toBe(grown);
  expect(half).toEqual(ringsAt(grown, 1));
  await clockAhead(page, SELECTION_BREATH / 2);
  expect((await marksShown(page)).rings).toEqual(ringsAt(1, 1));

  await page.mouse.click(card.x, card.y);
  expect((await marksShown(page)).rings).toEqual(selectionRingsAt(healed, 1));
  await begun(page);
  await clockAhead(page, AIM_BREATH / 2);
  expect((await marksShown(page)).rings).toEqual(selectionRingsAt(healed, grown));
  await clockAhead(page, AIM_BREATH / 2);
  expect((await marksShown(page)).rings).toEqual(selectionRingsAt(healed, 1));

  expect(problems).toEqual([]);
});

test('a press on Animation speed while the selected tile’s rim breathes leaves its breath at the pace it was', async ({
  page,
}) => {
  const problems = watch(page);
  const { chronicle, bare } = hurtBesideAnEnemy(CAMPAIGN);
  const fastest = ANIMATION_SPEEDS[ANIMATION_SPEEDS.length - 1];

  const at = await clockHeldOn(page, bare, chronicle, CAMPAIGN);
  await page.mouse.click(at.x, at.y);
  const rest = await selectedRim(page);
  await begun(page);
  await clockAhead(page, SELECTION_BREATH / 2);
  const deepest = await selectedRim(page);
  expect(deepest).not.toEqual(rest);

  const breathed = SELECTION_BREATH / 2 + (await walkedIntoGraphics(page));
  await click(page, 'graphics-animation-speed');
  expect(await textOf(page, 'graphics-animation-speed-label')).toBe(
    text('graphics.speed', { speed: speedAfter(fastest) }),
  );

  const toDeepest =
    (((SELECTION_BREATH / 2 - breathed) % SELECTION_BREATH) + SELECTION_BREATH) % SELECTION_BREATH;
  await clockAhead(page, toDeepest + SELECTION_BREATH);
  expect(await selectedRim(page)).toEqual(deepest);
  await clockAhead(page, SELECTION_BREATH / 2);
  expect(await selectedRim(page)).toEqual(rest);

  expect(problems).toEqual([]);
});

test('a render that keeps the selection leaves the selected tile’s rim where its breath stands', async ({
  page,
}) => {
  const problems = watch(page);
  const { chronicle, bare, city } = hurtBesideAnEnemy(CAMPAIGN);
  const sign = `faction-sign-${tileKey(city)}`;

  const at = await clockHeldOn(page, bare, chronicle, CAMPAIGN);
  const button = await onScreen(page, 'faction-signs-button');
  await page.mouse.click(at.x, at.y);
  const rest = await selectedRim(page);
  await begun(page);
  await clockAhead(page, SELECTION_BREATH / 4);
  const falling = await selectedRim(page);
  expect(falling).not.toEqual(rest);
  expect(await standing(page, sign)).toBe(false);

  await page.mouse.click(button.x, button.y);
  expect(await standing(page, sign)).toBe(true);
  expect(await selectedRim(page)).toEqual(falling);

  expect(problems).toEqual([]);
});
