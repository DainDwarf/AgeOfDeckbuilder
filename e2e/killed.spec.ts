import { expect, type Page, test } from '@playwright/test';
import type Phaser from 'phaser';
import { CATALOGUE } from '../src/content/catalogue';
import type { Campaign } from '../src/rules/campaign';
import { fullHealth, neutralOf } from '../src/rules/catalogue';
import { apply, outcome, type UnitCommand } from '../src/rules/chronicle';
import { warDeclared } from '../src/rules/city';
import { neighbours, type TileCoords, tileAt, tileKey } from '../src/rules/map';
import { inSight } from '../src/rules/sight';
import type { Chronicle } from '../src/rules/state';
import { type Unit, unitAt } from '../src/rules/units';
import { glyphFileOf } from '../src/ui/cast';
import type { ChronicleScene } from '../src/ui/chronicle-scene';
import { FLOURISH } from '../src/ui/flourish';
import { KILLED_FADE } from '../src/ui/killed-flourish';
import { CHECK_MARK_LANDING } from '../src/ui/row-flourish';
import {
  type BarShown,
  besideTheNeutralCity,
  chronicleOf,
  clockAhead,
  framesUntil,
  handLive,
  heldClock,
  neutralAge,
  neutralCampaign,
  noFlourish,
  onDesignedSpeed,
  openSaved,
  rested,
  ringedTile,
  tileOnScreen,
  unitEntered,
  WORKER,
  warriorBesideAHurtEnemy,
  watch,
} from './chronicle-screen';

/** The health bar a unit killed wears: all of it the grey of health lost, the heart at its foot. */
const EMPTY: BarShown = { held: 0, removed: 0, glyph: glyphFileOf('health') };

/**
 * What the map shows of a unit killed on a tile: its marker's size and strength and its bar's, the
 * bar, whether the hand is dead, and the size of the kill's skull over the tile.
 */
type KillShown = {
  unit: { scale: number; alpha: number; barStrength: number } | undefined;
  bar: BarShown | undefined;
  dead: boolean;
  skull: number | undefined;
};

/** In the page: what the map shows of a unit killed on the tile of that key. */
function killShown(key: string): KillShown {
  const marker = window.named?.(`unit-${key}`)?.object as Phaser.GameObjects.Container | undefined;
  const flourish = (window.shownIn?.('flourishes') ?? []).find(
    ({ name }) => name === `killed-flourish-${key}`,
  ) as Phaser.GameObjects.Layer | undefined;
  // The skull is the flourish's last mark (`killedFlourishMark` in `src/ui/map-flourish.ts`), and the
  // health bar the marker's last (`unitMarker` in `src/ui/map-marks.ts`).
  const skull = flourish?.list.at(-1) as Phaser.GameObjects.Container | undefined;
  const bar = marker?.list.at(-1) as Phaser.GameObjects.Container | undefined;
  return {
    unit:
      marker?.visible === true && bar !== undefined
        ? { scale: marker.scale, alpha: marker.alpha, barStrength: bar.alpha }
        : undefined,
    bar: window.unitMarkOn?.(key)?.bar,
    dead: window.game?.scene.getScene<ChronicleScene>('ui').playing === true,
    skull: skull?.scale,
  };
}

/** In the page: whether the unit on the tile of that key is bumped, larger than it stands. */
function bumping(key: string): boolean {
  const marker = window.named?.(`unit-${key}`)?.object as Phaser.GameObjects.Container | undefined;
  return marker?.visible === true && marker.scale > 1;
}

/** In the page: whether the unit on the tile of that key is fading, neither whole nor gone. */
function fading(key: string): boolean {
  const marker = window.named?.(`unit-${key}`)?.object as Phaser.GameObjects.Container | undefined;
  return marker?.visible === true && marker.alpha > 0 && marker.alpha < 1;
}

/**
 * The page opened on the chronicle on the designed speed and its clock, the attacker selected, the
 * clock held, and the attack made by a left click on the tile it aims at.
 */
async function attackedOnHeldClock(
  page: Page,
  chronicle: Chronicle,
  attack: UnitCommand,
  from: TileCoords,
  campaign?: Campaign,
): Promise<void> {
  onDesignedSpeed(page);
  await page.clock.install();
  await openSaved(page, chronicle, campaign);
  const attacker = await tileOnScreen(page, from);
  await page.mouse.click(attacker.x, attacker.y);
  await expect.poll(() => ringedTile(page)).toBe(tileKey(from));
  await rested(page);
  const target = await tileOnScreen(page, attack.tile);
  await heldClock(page);
  await page.mouse.click(target.x, target.y);
}

/**
 * `besideTheNeutralCity`'s turn, the neutral hostile, with a worker of the neutral's entered in sight
 * beside the warrior where its attack from where it stands kills it at its full health.
 */
function neutralWorkerBeside(): {
  chronicle: Chronicle;
  attack: UnitCommand;
  from: TileCoords;
  worker: Unit;
} {
  const { chronicle: beside, move, from } = besideTheNeutralCity();
  const hostile = warDeclared(beside).chronicle;
  const seen = inSight(CATALOGUE, hostile);
  const workers = neutralOf(CATALOGUE, neutralAge()).workers;
  if (workers === undefined) throw new Error('the neutral enters no worker');
  const { script } = workers;
  for (const tile of neighbours(from)) {
    if (!seen.has(tileKey(tile)) || tileAt(hostile.tiles, tile) === undefined) continue;
    if (unitAt(hostile.units, tile) !== undefined) continue;
    const chronicle = unitEntered(hostile, { type: WORKER, faction: 'neutral', script, tile });
    const worker = unitAt(chronicle.units, tile);
    if (worker?.faction !== 'neutral') continue;
    if (worker.stats.health < fullHealth(CATALOGUE, worker.stats)) continue;
    const attack: UnitCommand = { type: 'attack', unit: move.unit, tile };
    const stages = apply(CATALOGUE, chronicle, attack);
    if (stages.some((stage) => stage.kind === 'change' && stage.name === 'move')) continue;
    if (unitAt(outcome(stages).units, tile) === undefined)
      return { chronicle, attack, from, worker };
  }
  throw new Error('no worker of the neutral’s beside the warrior is killed at its full health');
}

test('an attack that kills shows the unit attacked whole with its bar empty and no flourish, then partly faded at its full size under the skull larger than at rest with the hand dead, then gone with the hand live under the flourish, its skull at rest, then no flourish', async ({
  page,
}) => {
  const problems = watch(page);
  const { chronicle, warrior, enemy } = warriorBesideAHurtEnemy();
  const attack: UnitCommand = { type: 'attack', unit: warrior.id, tile: enemy.tile };
  const attacked = outcome(apply(CATALOGUE, chronicle, attack));
  if (unitAt(attacked.units, enemy.tile) !== undefined) throw new Error('the attack kills nothing');
  const key = tileKey(enemy.tile);

  await attackedOnHeldClock(page, chronicle, attack, warrior.tile);

  await framesUntil(page, bumping, 'the bump', key);
  expect(await page.evaluate(killShown, key)).toMatchObject({
    unit: { alpha: 1, barStrength: 1 },
    bar: EMPTY,
    skull: undefined,
  });

  await framesUntil(page, fading, 'the fade', key);
  const faded = await page.evaluate(killShown, key);
  expect(faded).toMatchObject({ unit: { scale: 1 }, dead: true });
  expect(faded.skull).toBeGreaterThan(1);

  await clockAhead(page, Math.max(KILLED_FADE, CHECK_MARK_LANDING.length));
  await framesUntil(page, handLive, 'the attack played out');
  expect(await page.evaluate(killShown, key)).toMatchObject({ unit: undefined, skull: 1 });
  expect(await chronicleOf(page)).toEqual(attacked);

  await clockAhead(page, FLOURISH.length);
  expect(await page.evaluate(noFlourish)).toBe(true);

  expect(problems).toEqual([]);
});

test('an attack that kills a unit at its full health shows it wearing an empty bar at once as the blow lands', async ({
  page,
}) => {
  const problems = watch(page);
  const { chronicle, attack, from, worker } = neutralWorkerBeside();
  const key = tileKey(worker.tile);

  await attackedOnHeldClock(page, chronicle, attack, from, neutralCampaign());

  await framesUntil(page, bumping, 'the bump', key);
  expect(await page.evaluate(killShown, key)).toMatchObject({
    unit: { alpha: 1, barStrength: 1 },
    bar: EMPTY,
  });

  expect(problems).toEqual([]);
});
