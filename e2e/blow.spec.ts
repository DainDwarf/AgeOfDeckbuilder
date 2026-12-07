import { expect, type Page, test } from '@playwright/test';
import type Phaser from 'phaser';
import { CATALOGUE } from '../src/content/catalogue';
import { apply, outcome, type UnitCommand } from '../src/rules/chronicle';
import { tileKey } from '../src/rules/map';
import { inSight } from '../src/rules/sight';
import { walked } from '../src/rules/stages';
import type { Chronicle } from '../src/rules/state';
import { type Unit, unitAt } from '../src/rules/units';
import { BLOW, BLOW_BITS, BLOW_FILES } from '../src/ui/blow-flourish';
import {
  ARCHER,
  attackedOnHeldClock,
  type BarShown,
  barOf,
  bumping,
  campKind,
  chronicleOf,
  clockAhead,
  enemyEnteredOn,
  FRAME,
  firstSeed,
  framesUntil,
  freeGround,
  handLive,
  noFlourish,
  playerCityTile,
  playersOf,
  settledOn,
  unitEntered,
  warriorBesideAnEnemy,
  watch,
} from './chronicle-screen';

/**
 * What the map shows of a blow on a tile: the file each mark of the blow's flourish standing there is
 * drawn from, nothing where none stands, how many flourishes the map shows, and the bar the unit on
 * the tile wears.
 */
type BlowShown = { marks: string[] | undefined; flourishes: number; bar: BarShown | undefined };

/** In the page: what the map shows of a blow on the tile of that key. */
function blowShown(key: string): BlowShown {
  const flourishes = window.shownIn?.('flourishes') ?? [];
  const flourish = flourishes.find(({ name }) => name === `blow-flourish-${key}`) as
    | Phaser.GameObjects.Layer
    | undefined;
  const shown = (flourish?.list ?? []) as Phaser.GameObjects.Image[];
  return {
    marks:
      flourish === undefined
        ? undefined
        : shown.filter(({ visible }) => visible).map(({ texture }) => texture.key),
    flourishes: flourishes.length,
    bar: window.unitMarkOn?.(key)?.bar,
  };
}

/** Which of a blow's marks show among the files handed, by what each is drawn from. */
function marked(marks: readonly string[] | undefined): Record<string, boolean> | undefined {
  if (marks === undefined) return undefined;
  const shows = (keys: readonly string[]): boolean => marks.some((key) => keys.includes(key));
  return {
    slash: shows([BLOW_FILES.slash.key]),
    streak: shows([BLOW_FILES.streak.key]),
    glint: shows([BLOW_FILES.glint.key]),
    bits: shows(BLOW_BITS.dirts),
  };
}

/** A few frames into the swell of the unit on the tile of that key: a mark has no strength at its start. */
async function intoTheSwell(page: Page, key: string): Promise<void> {
  await framesUntil(page, bumping, 'the swell', key);
  await clockAhead(page, 3 * FRAME);
}

/**
 * The first seed's turn 1 with an archer of the player's entered on the city's tile and an enemy of
 * the camp's kind entered with the raider script on a tile two from it in sight, and the two units.
 */
function archerTwoFromAnEnemy(): { chronicle: Chronicle; archer: Unit; enemy: Unit } {
  return firstSeed('stands an enemy in sight two tiles from its city', (seed) => {
    const settled = settledOn(seed);
    const armed = unitEntered(settled, {
      type: ARCHER,
      faction: 'player',
      tile: playerCityTile(settled),
    });
    const [archer] = playersOf(armed);
    for (const tile of freeGround(armed, campKind(armed), 2)) {
      const beset = enemyEnteredOn(armed, tile);
      if (beset !== undefined && inSight(CATALOGUE, beset.chronicle).has(tileKey(tile))) {
        return { ...beset, archer };
      }
    }
    return undefined;
  });
}

test('an attack that leaves its target standing shows no flourish before the blow, then the slash, the glint and the bits on the unit attacked and no streak, then the bits alone, then no flourish with the unit standing at the health the rules leave it', async ({
  page,
}) => {
  const problems = watch(page);
  const { chronicle, warrior, enemy } = warriorBesideAnEnemy();
  const attack: UnitCommand = { type: 'attack', unit: warrior.id, tile: enemy.tile };
  const attacked = outcome(apply(CATALOGUE, chronicle, attack));
  const standing = unitAt(attacked.units, enemy.tile);
  if (standing === undefined) throw new Error('the attack kills the enemy');
  if (warrior.stats.range !== 1) throw new Error('the warrior’s range is not one');
  const key = tileKey(enemy.tile);

  await attackedOnHeldClock(page, chronicle, attack, warrior.tile);
  expect(await page.evaluate(noFlourish)).toBe(true);

  await intoTheSwell(page, key);
  expect(marked((await page.evaluate(blowShown, key)).marks)).toEqual({
    slash: true,
    streak: false,
    glint: true,
    bits: true,
  });

  await clockAhead(page, BLOW.light);
  expect(marked((await page.evaluate(blowShown, key)).marks)).toEqual({
    slash: false,
    streak: false,
    glint: false,
    bits: true,
  });

  await clockAhead(page, BLOW.bits - BLOW.light);
  await framesUntil(page, handLive, 'the attack played out');
  expect(await page.evaluate(blowShown, key)).toEqual({
    marks: undefined,
    flourishes: 0,
    bar: barOf(standing, undefined),
  });
  expect(await chronicleOf(page)).toEqual(attacked);

  expect(problems).toEqual([]);
});

test('an attack from a unit of a longer range shows the streak and no slash', async ({ page }) => {
  const problems = watch(page);
  const { chronicle, archer, enemy } = archerTwoFromAnEnemy();
  if (archer.stats.range <= 1) throw new Error('the archer’s range is one');
  const attack: UnitCommand = { type: 'attack', unit: archer.id, tile: enemy.tile };
  const played = [...walked(apply(CATALOGUE, chronicle, attack))];
  const attacks = played.filter((stage) => stage.kind === 'group' && stage.name === 'attack');
  if (attacks.length !== 1 || played.some((stage) => stage.name === 'move')) {
    throw new Error('the archer does not attack the enemy from where it stands');
  }
  const key = tileKey(enemy.tile);

  await attackedOnHeldClock(page, chronicle, attack, archer.tile);

  await intoTheSwell(page, key);
  expect(marked((await page.evaluate(blowShown, key)).marks)).toMatchObject({
    slash: false,
    streak: true,
  });

  expect(problems).toEqual([]);
});
