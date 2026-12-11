import { expect } from '@playwright/test';
import { CATALOGUE } from '../src/content/catalogue';
import { ageOf, fullHealth, unitKind } from '../src/rules/catalogue';
import { apply, outcome } from '../src/rules/chronicle';
import { enemyEntering } from '../src/rules/enemies';
import { neighbours, type TileCoords, tileKey } from '../src/rules/map';
import { unitDamaged } from '../src/rules/schedule';
import { inSight } from '../src/rules/sight';
import { walked } from '../src/rules/stages';
import type { Chronicle } from '../src/rules/state';
import { reachable, relationsOf, type UnitStats, unitAt } from '../src/rules/units';
import { freshUnitFace } from '../src/ui/face';
import { LOOK } from '../src/ui/look';
import { text } from '../src/ui/text';
import {
  campKind,
  chronicleOf,
  click,
  clockInstalled,
  consoleKey,
  counted,
  dragUnit,
  drawnFaces,
  enter,
  faceCounts,
  fading,
  firstSeed,
  framesUntil,
  freeFor,
  glyphs,
  glyphsOf,
  heldClock,
  nearestUncharted,
  neutralInFog,
  onDesignedSpeed,
  openSaved,
  panelFace,
  playerCityTile,
  playersOf,
  readings,
  rested,
  ringedTile,
  riverRuns,
  SCOUT,
  settledOn,
  shownCard,
  standing,
  tileOnScreen,
  turnStopped,
  unitEntered,
  watch,
} from './chronicle-screen';
import { ownBoot, test } from './shared-page';

/** The settle card that enters the scout. */
const FIRST_SCOUT = 'first-scout';

/** The chronicle the step leaves, or none where the rules refuse the move. */
function stepped(chronicle: Chronicle, to: TileCoords): Chronicle | undefined {
  const [unit] = playersOf(chronicle);
  const moved = outcome(apply(CATALOGUE, chronicle, { type: 'move', unit: unit.id, tile: to }));
  return moved === chronicle ? undefined : moved;
}

/**
 * Seed 1's turn 1 with the first scout on the city, and the first neighbour whose round trip leaves
 * the map showing all three states at once: the tile it stepped onto in sight, a tile it charted from
 * there and no longer sees in fog, and a tile nobody has seen uncharted.
 */
function roundTrip(): {
  scouted: Chronicle;
  out: TileCoords;
  back: Chronicle;
  fog: TileCoords;
  uncharted: TileCoords;
} {
  const scouted = settledOn(1, [FIRST_SCOUT]);
  const city = playerCityTile(scouted);
  const before = new Set(scouted.snapshots.map(tileKey));
  for (const out of neighbours(city)) {
    const there = stepped(scouted, out);
    const back = there && stepped(there, city);
    if (back === undefined) continue;
    const seen = inSight(CATALOGUE, back);
    const chartedTiles = new Set(back.snapshots.map(tileKey));
    const fog = back.snapshots.find(
      (snapshot) => !seen.has(tileKey(snapshot)) && !before.has(tileKey(snapshot)),
    );
    const uncharted = back.tiles.find((tile) => !chartedTiles.has(tileKey(tile)));
    if (fog === undefined || uncharted === undefined) continue;
    return {
      scouted,
      out,
      back,
      fog: { q: fog.q, r: fog.r },
      uncharted: { q: uncharted.q, r: uncharted.r },
    };
  }
  throw new Error('no round trip of the scout off the city leaves a tile in fog');
}

/**
 * The first seed whose turn 1, the first scout on the city, runs rivers along no charted tile, and
 * the first landing of the scout's, in the order the rules list them, that charts one; and the
 * chronicle the step leaves.
 */
function riverUncharted(): { scouted: Chronicle; landing: TileCoords; stepped: Chronicle } {
  return firstSeed('charts a river on the scout’s first step', (seed) => {
    const scouted = settledOn(seed, [FIRST_SCOUT]);
    if (scouted.rivers.length === 0 || riverRuns(scouted) > 0) return undefined;
    const [scout] = playersOf(scouted);
    for (const { tile } of reachable(CATALOGUE, scouted, scout)) {
      const moved = stepped(scouted, tile);
      if (moved !== undefined && riverRuns(moved) > 0)
        return { scouted, landing: tile, stepped: moved };
    }
    return undefined;
  });
}

/**
 * The first seed's turn 1 with a lone scout entered out of the city's sight, taken down to the damage
 * of an enemy of the camp's kind entered beside it as a raider, whose end of turn attacks it on tiles
 * the attack leaves out of sight; and the scout's tile.
 */
function attackedUnseen(): { chronicle: Chronicle; alone: TileCoords } {
  return firstSeed('attacks a scout where its sight alone holds the tiles', (seed) => {
    const settled = settledOn(seed);
    const citySees = inSight(CATALOGUE, settled);
    const kind = campKind(settled);
    const { raider } = ageOf(CATALOGUE, settled.age).camp.scripts;
    const scout = unitKind(CATALOGUE, SCOUT);
    const enemy = unitKind(CATALOGUE, kind);
    const unseenFor = (stats: UnitStats, at: TileCoords): boolean =>
      !citySees.has(tileKey(at)) && freeFor(settled, stats, at);

    for (const { q, r } of settled.tiles) {
      const alone = { q, r };
      if (!unseenFor(scout, alone)) continue;
      const beside = neighbours(alone).find((at) => unseenFor(enemy, at));
      if (beside === undefined) continue;
      const entered = unitEntered(
        unitEntered(settled, { type: SCOUT, faction: 'player', tile: alone }),
        enemyEntering(kind, raider, beside),
      );
      const chronicle = unitDamaged(entered, alone, scout.health - enemy.damage).chronicle;
      const unseen = [...walked(apply(CATALOGUE, chronicle, { type: 'end-turn' }))].some(
        (stage) => {
          if (stage.kind !== 'group' || stage.name !== 'attack') return false;
          if (tileKey(stage.target) !== tileKey(alone)) return false;
          const left = inSight(CATALOGUE, stage.chronicle);
          return !left.has(tileKey(stage.attacker)) && !left.has(tileKey(alone));
        },
      );
      if (unseen) return { chronicle, alone };
    }
    return undefined;
  });
}

test('the map draws a tile in sight live, a tile in fog darkened by the fog’s tint, and an uncharted tile as his void', async ({
  page,
}) => {
  const problems = watch(page);
  const run = roundTrip();
  const city = playerCityTile(run.scouted);
  const [out, fog, uncharted] = [run.out, run.fog, run.uncharted].map(tileKey);

  await openSaved(page, run.scouted);

  // Before the scout steps out, the tile it will see from there is uncharted like any other.
  const before = await readings(page, [`tile-${fog}`, `void-${fog}`]);
  expect(before(`tile-${fog}`).standing).toBe(false);
  expect(before(`void-${fog}`).standing).toBe(true);

  await dragUnit(page, city, run.out);
  await dragUnit(page, run.out, city);
  expect(await chronicleOf(page)).toEqual(run.back);

  const after = await readings(
    page,
    [out, fog, uncharted].flatMap((key) => [`tile-${key}`, `void-${key}`]),
  );
  expect(after(`tile-${out}`).standing).toBe(true);
  expect(after(`tile-${out}`).tint).toBeUndefined();
  expect(after(`void-${out}`).standing).toBe(false);

  expect(after(`tile-${fog}`).standing).toBe(true);
  expect(after(`tile-${fog}`).tint).toBe(LOOK.fog);
  expect(after(`void-${fog}`).standing).toBe(false);

  expect(after(`tile-${uncharted}`).standing).toBe(false);
  expect(after(`void-${uncharted}`).standing).toBe(true);

  // The map draws a face for every tile it has ever seen, each of them in fog darkened.
  const seen = inSight(CATALOGUE, run.back);
  expect(await faceCounts(page)).toEqual({
    shown: run.back.snapshots.length,
    inFog: run.back.snapshots.filter((snapshot) => !seen.has(tileKey(snapshot))).length,
  });

  expect(problems).toEqual([]);
});

test('the overlay, the inspection and a press read what the map draws, and widen with it', async ({
  page,
}) => {
  const problems = watch(page);
  const { chronicle: stood, campaign, fog } = neutralInFog();
  const uncharted = nearestUncharted(stood);
  const kept = stood.snapshots.find((snapshot) => tileKey(snapshot) === tileKey(fog))?.unit;
  if (kept === undefined) throw new Error('the snapshot of the tile in fog keeps no unit');
  expect(kept.faction).toBe('neutral');
  expect(kept.stats.health).not.toBe(unitAt(stood.units, fog)?.stats.health);
  expect(relationsOf(stood)).toBe('hostile');

  await openSaved(page, stood, campaign);

  // The overlay glyphs the tiles the map draws, each from the faces it draws.
  await page.keyboard.press('Tab');
  await expect.poll(() => glyphs(page)).toEqual(glyphsOf(stood, drawnFaces(stood)));

  // The click selects the unit the tile in fog keeps, and the inspection opens on its card as it
  // was last seen: its health as kept, and Hostile as the neutral stands now.
  const fogged = await tileOnScreen(page, fog);
  await page.mouse.click(fogged.x, fogged.y);
  await expect.poll(() => ringedTile(page)).toBe(tileKey(fog));
  await page.keyboard.press('i');
  await expect.poll(() => shownCard(page)).toBe('unit');
  const face = await panelFace(page);
  expect([face.card, face.rules]).toEqual([
    freshUnitFace(CATALOGUE, kept.stats.type, kept.faction, false).id,
    text('face.hostile'),
  ]);
  expect(face.stats.find(({ stat }) => stat === 'health')?.number).toBe(
    text('reading.over', { count: kept.stats.health, over: fullHealth(CATALOGUE, kept.stats) }),
  );

  // A press on an uncharted tile lands off the map, on his void: it rings nothing and inspects nothing.
  expect(await standing(page, `void-${tileKey(uncharted)}`)).toBe(true);
  const dark = await tileOnScreen(page, uncharted);
  await page.mouse.click(dark.x, dark.y);
  await rested(page);
  await rested(page);
  expect(await ringedTile(page)).toBeUndefined();
  expect(await shownCard(page)).toBeUndefined();

  await consoleKey(page);
  await enter(page, 'uncharted');
  await consoleKey(page);

  // The veil off, the map draws the whole disc and no void: the overlay widens with it, and the press lands.
  expect(await standing(page, `void-${tileKey(uncharted)}`)).toBe(false);
  expect(await glyphs(page)).toEqual(glyphsOf(stood, stood.tiles));
  await page.mouse.click(dark.x, dark.y);
  await expect.poll(() => ringedTile(page)).toBe(tileKey(uncharted));

  expect(problems).toEqual([]);
});

test('the map draws no river between two uncharted tiles, and draws one along a tile just charted', async ({
  page,
}) => {
  const problems = watch(page);
  const run = riverUncharted();

  await openSaved(page, run.scouted);

  // The map runs rivers, and every edge of them lies between two tiles nobody has charted yet.
  expect(await counted(page, 'river')).toBe(0);

  await dragUnit(page, playerCityTile(run.scouted), run.landing);
  expect(await chronicleOf(page)).toEqual(run.stepped);
  expect(await counted(page, 'river')).toBe(riverRuns(run.stepped));

  expect(problems).toEqual([]);
});

ownBoot(
  'an attack that kills the unit whose sight alone held its tiles plays before the fog covers them',
  async ({ page }) => {
    const problems = watch(page);
    const { chronicle: stood, alone } = attackedUnseen();
    const mark = `unit-${tileKey(alone)}`;
    const face = `tile-${tileKey(alone)}`;
    expect(playersOf(outcome(apply(CATALOGUE, stood, { type: 'end-turn' })))).toEqual([]);
    onDesignedSpeed(page);

    await clockInstalled(page);
    await openSaved(page, stood);
    await heldClock(page);
    await click(page, 'end-turn');

    await framesUntil(page, fading, 'the fade', tileKey(alone));
    expect((await readings(page, [face]))(face).tint).not.toBe(LOOK.fog);

    await page.clock.resume();
    await turnStopped(page, stood.turn);
    const after = await readings(page, [mark, face]);
    expect(after(face).tint).toBe(LOOK.fog);
    expect(after(mark).standing).toBe(false);

    expect(problems).toEqual([]);
  },
);
