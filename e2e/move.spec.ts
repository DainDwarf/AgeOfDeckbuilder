import { expect, test } from '@playwright/test';
import { CATALOGUE } from '../src/content/catalogue';
import { ageOf, unitKind } from '../src/rules/catalogue';
import { anythingByHand, apply, byHand, outcome } from '../src/rules/chronicle';
import { enemyEntering } from '../src/rules/enemies';
import {
  type Corner,
  cornersOf,
  movementCost,
  neighbours,
  type TileCoords,
  tileAt,
  tileKey,
  tileMiddle,
} from '../src/rules/map';
import { inSight } from '../src/rules/sight';
import { walked } from '../src/rules/stages';
import type { Chronicle } from '../src/rules/state';
import { pathTo, type Unit, unitAt, unitOf } from '../src/rules/units';
import { darkeningOf, LOOK, multiplied } from '../src/ui/look';
import {
  campKind,
  chronicleOf,
  click,
  dragUnit,
  firstSeed,
  freeFor,
  freeGround,
  onDesignedSpeed,
  openSaved,
  paintedOn,
  playedOut,
  playerCityTile,
  playersOf,
  ringedTile,
  SCOUT,
  settledOn,
  stoppedTurn,
  unitEntered,
  unitMarksOn,
  WARRIOR,
  watch,
} from './chronicle-screen';

/** What entering a tile of this chronicle costs; the search steps onto tiles a unit enters at all. */
function costOf(chronicle: Chronicle, coord: TileCoords): number {
  const cost = movementCost(CATALOGUE, tileAt(chronicle.tiles, coord), false);
  if (cost === undefined) throw new Error(`nothing crosses onto ${tileKey(coord)}`);
  return cost;
}

/**
 * The first seed's turn 1 with the first worker entered on the city's tile, and the two tiles that
 * worker crosses to, one step at a time.
 */
function stepped(): { chronicle: Chronicle; first: TileCoords; second: TileCoords } {
  return firstSeed('crosses its first worker two tiles in two steps', (seed) => {
    const chronicle = settledOn(seed, ['first-worker']);
    const [worker] = playersOf(chronicle);
    const city = playerCityTile(chronicle);
    for (const first of neighbours(city)) {
      const once = outcome(
        apply(CATALOGUE, chronicle, { type: 'move', unit: worker.id, tile: first }),
      );
      if (once === chronicle) continue;
      for (const second of neighbours(first)) {
        if (tileKey(second) === tileKey(city)) continue;
        const again = { type: 'move', unit: worker.id, tile: second } as const;
        if (outcome(apply(CATALOGUE, once, again)) !== once) return { chronicle, first, second };
      }
    }
    return undefined;
  });
}

/**
 * The first landing the rules offer a unit that spends its last move points and leaves it, and each
 * unit numbered in `idle`, with nothing to do by hand, and the chronicle the step leaves; nothing
 * where no landing does.
 */
function spentOn(
  chronicle: Chronicle,
  unit: Unit,
  idle: readonly number[],
): { to: TileCoords; after: Chronicle } | undefined {
  for (const { tile, cost } of byHand(CATALOGUE, chronicle, unit).landings) {
    if (cost !== unit.movePoints) continue;
    const after = outcome(apply(CATALOGUE, chronicle, { type: 'move', unit: unit.id, tile }));
    const stuck = [unit.id, ...idle].every((id) => {
      const standing = unitOf(after.units, id);
      return standing !== undefined && !anythingByHand(CATALOGUE, after, standing, false);
    });
    if (stuck) return { to: tile, after };
  }
  return undefined;
}

/**
 * The first seed's turn 1 with the first worker on the city's tile and a warrior entered beside it,
 * the warrior's landing then the worker's, each step spending the unit's last move points and leaving
 * both with nothing to do by hand, and the chronicle both steps leave.
 */
function spentOut(): {
  chronicle: Chronicle;
  warrior: Unit;
  worker: Unit;
  warriorTo: TileCoords;
  workerTo: TileCoords;
  both: Chronicle;
} {
  return firstSeed('spends the last move points of a worker and of a warrior beside it', (seed) => {
    const settled = settledOn(seed, ['first-worker']);
    const [worker] = playersOf(settled);
    for (const beside of neighbours(playerCityTile(settled))) {
      if (!freeFor(settled, unitKind(CATALOGUE, WARRIOR), beside)) continue;
      const chronicle = unitEntered(settled, { type: WARRIOR, faction: 'player', tile: beside });
      const warrior = unitAt(chronicle.units, beside);
      if (warrior === undefined) continue;
      const warriorSpent = spentOn(chronicle, warrior, []);
      if (warriorSpent === undefined) continue;
      const workerSpent = spentOn(warriorSpent.after, worker, [warrior.id]);
      if (workerSpent === undefined) continue;
      return {
        chronicle,
        warrior,
        worker,
        warriorTo: warriorSpent.to,
        workerTo: workerSpent.to,
        both: workerSpent.after,
      };
    }
    return undefined;
  });
}

/**
 * Whether the straight line between the middles of two tiles meets a third tile, its edge included,
 * read on the lattice the map's corners stand on: the map draws that lattice stretched and squashed,
 * which moves no line off a tile it meets.
 */
function meets(from: TileCoords, to: TileCoords, tile: TileCoords): boolean {
  const ends = [tileMiddle(from), tileMiddle(to)];
  const corners = cornersOf(tile);
  const across = (a: Corner, b: Corner): Corner => ({ x: a.y - b.y, y: b.x - a.x });
  const axes = [
    across(ends[0], ends[1]),
    ...corners.map((corner, at) => across(corner, corners[(at + 1) % corners.length])),
  ];
  return axes.every((axis) => {
    const along = (point: Corner): number => point.x * axis.x + point.y * axis.y;
    const line = ends.map(along);
    const hexagon = corners.map(along);
    return Math.max(...line) >= Math.min(...hexagon) && Math.max(...hexagon) >= Math.min(...line);
  });
}

/**
 * The first seed's turn 1 with a scout entered on the city's tile, and the first landing the rules
 * offer it whose path runs four tiles or more and passes two or more tiles the straight line between
 * its ends does not meet: the path, and where those tiles stand on it.
 */
function bentWalk(): { chronicle: Chronicle; path: TileCoords[]; off: number[] } {
  return firstSeed('walks a scout off its city along a bent path', (seed) => {
    const settled = settledOn(seed);
    const city = playerCityTile(settled);
    const chronicle = unitEntered(settled, { type: SCOUT, faction: 'player', tile: city });
    const scout = unitAt(chronicle.units, city);
    if (scout === undefined) return undefined;
    for (const { tile } of byHand(CATALOGUE, chronicle, scout).landings) {
      const path = pathTo(CATALOGUE, chronicle, scout, tile);
      if (path === undefined || path.length < 4) continue;
      const off = path.flatMap((at, index) => (meets(city, tile, at) ? [] : [index]));
      if (off.length >= 2) return { chronicle, path, off };
    }
    return undefined;
  });
}

/**
 * The first seed's bare turn 1 with a raider entered out of sight, on the first tile whose end of
 * turn is its one move, with no deal, along a path the rules answer whose landing alone is in sight:
 * the chronicle and the move's two tiles.
 */
function comingIntoSight(): { chronicle: Chronicle; from: TileCoords; to: TileCoords } {
  return firstSeed('walks a raider out of the fog into sight on its first end of turn', (seed) => {
    const opened = settledOn(seed);
    const { raider } = ageOf(CATALOGUE, opened.age).camp.scripts;
    const sighted = inSight(CATALOGUE, opened);
    for (const tile of [3, 4].flatMap((away) => freeGround(opened, campKind(opened), away))) {
      if (sighted.has(tileKey(tile))) continue;
      const chronicle = unitEntered(opened, enemyEntering(campKind(opened), raider, tile));
      const stages = [...walked(apply(CATALOGUE, chronicle, { type: 'end-turn' }))];
      const moves = stages.flatMap((stage) => (stage.name === 'move' ? [stage] : []));
      if (moves.length !== 1 || stages.some((stage) => stage.name === 'deal')) continue;
      const [{ from, to, before, chronicle: after }] = moves;
      const walker = unitAt(before.units, from);
      const path = walker === undefined ? undefined : pathTo(CATALOGUE, before, walker, to);
      if (path === undefined) continue;
      const seen = new Set([...inSight(CATALOGUE, before), ...inSight(CATALOGUE, after)]);
      const last = path.length - 1;
      if (path.every((at, index) => seen.has(tileKey(at)) === (index === last))) {
        return { chronicle, from, to };
      }
    }
    return undefined;
  });
}

type Point = { x: number; y: number };

/** How far a point stands from the straight line between two others, cut at its ends. */
function offSegment(point: Point, a: Point, b: Point): number {
  const run = { x: b.x - a.x, y: b.y - a.y };
  const share = ((point.x - a.x) * run.x + (point.y - a.y) * run.y) / (run.x ** 2 + run.y ** 2);
  const along = Math.min(Math.max(share, 0), 1);
  return Math.hypot(point.x - (a.x + along * run.x), point.y - (a.y + along * run.y));
}

test('a warrior that spends its last move points with no unit in its attack’s reach stands dimmed, and a worker that spends its last holding its action stands lit', async ({
  page,
}) => {
  const problems = watch(page);
  const { chronicle, warrior, worker, warriorTo, workerTo, both } = spentOut();

  await openSaved(page, chronicle);

  await dragUnit(page, warrior.tile, warriorTo);
  await dragUnit(page, worker.tile, workerTo);

  expect(await chronicleOf(page)).toEqual(both);
  expect(unitOf(both.units, worker.id)?.action).toBeGreaterThan(0);
  const dim = darkeningOf(LOOK.unitDim);
  await expect
    .poll(() => unitMarksOn(page, [warriorTo, workerTo]))
    .toEqual([
      {
        halo: multiplied(LOOK.civilization, dim),
        painting: dim,
        paintedAs: paintedOn(both, warriorTo),
      },
      {
        halo: LOOK.civilization,
        painting: undefined,
        paintedAs: paintedOn(both, workerTo),
      },
    ]);
  expect(problems).toEqual([]);
});

test('a unit crosses two tiles in two steps', async ({ page }) => {
  const problems = watch(page);
  const { chronicle, first, second } = stepped();
  const [worker] = playersOf(chronicle);
  const city = playerCityTile(chronicle);
  const once = outcome(apply(CATALOGUE, chronicle, { type: 'move', unit: worker.id, tile: first }));
  const twice = outcome(apply(CATALOGUE, once, { type: 'move', unit: worker.id, tile: second }));

  await openSaved(page, chronicle);

  // The first step: the unit is clicked, then the tile the map lights under it.
  await click(page, `tile-${tileKey(city)}`);
  await expect.poll(() => ringedTile(page)).toBe(tileKey(city));
  await click(page, `tile-${tileKey(first)}`);
  await playedOut(page);
  await expect
    .poll(async () => tileKey(playersOf(await chronicleOf(page))[0].tile))
    .toBe(tileKey(first));

  expect(await chronicleOf(page)).toEqual(once);
  expect(playersOf(once)[0].movePoints).toBe(worker.stats.move - costOf(chronicle, first));
  // The unit is selected again where it landed, so one more click is the next step.
  await expect.poll(() => ringedTile(page)).toBe(tileKey(first));

  // The second step: the unit is dragged onto the tile it lands on.
  await dragUnit(page, first, second);

  expect(await chronicleOf(page)).toEqual(twice);
  expect(playersOf(twice)[0].movePoints).toBe(
    worker.stats.move - costOf(chronicle, first) - costOf(chronicle, second),
  );
  expect(problems).toEqual([]);
});

test('a unit of the player’s sent along a bent path walks it through the middle of each tile, over a tile the straight line between its ends does not meet', async ({
  page,
}) => {
  const problems = watch(page);
  const { chronicle, path, off } = bentWalk();
  const [from] = path;
  const landing = path[path.length - 1];
  const scout = unitAt(chronicle.units, from);
  if (scout === undefined) throw new Error('no scout stands at the start of the path');
  const moved = outcome(
    apply(CATALOGUE, chronicle, { type: 'move', unit: scout.id, tile: landing }),
  );
  onDesignedSpeed(page);

  await openSaved(page, chronicle);
  await click(page, `tile-${tileKey(from)}`);
  await expect.poll(() => ringedTile(page)).toBe(tileKey(from));

  // A slow runner draws a step in a frame or two: the catch holds the map's tweens the frame it sees
  // the scout nearer the middle of a tile off the straight line than the middles beside it on the path.
  const caught = page.waitForFunction(
    (names) => {
      const placeOf = (name: string): { x: number; y: number } => {
        const object = window.named?.(name)?.object as Phaser.GameObjects.Image | undefined;
        if (object === undefined) throw new Error(`${name} is not on the map`);
        const { tx, ty } = object.getWorldTransformMatrix();
        return { x: tx, y: ty };
      };
      const marker = placeOf(names.marker);
      const middles = names.tiles.map(placeOf);
      const away = (index: number): number =>
        Math.hypot(marker.x - middles[index].x, marker.y - middles[index].y);
      const over = names.off.find(
        (index) => away(index) < away(index - 1) && away(index) < away(index + 1),
      );
      if (over === undefined) return undefined;
      window.game?.scene.getScene('map').tweens.pauseAll();
      return { over, marker, middles };
    },
    { marker: `unit-${tileKey(from)}`, tiles: path.map((tile) => `tile-${tileKey(tile)}`), off },
  );
  await click(page, `tile-${tileKey(landing)}`);
  const seen = await (await caught).jsonValue();
  if (seen === undefined) throw new Error('the catch let go of the scout unseen');
  const { over, marker, middles } = seen;
  await page.evaluate(() => {
    window.game?.scene.getScene('map').tweens.resumeAll();
  });
  await playedOut(page);

  // Nearer that middle than the two beside it, a scout on its path stands over that tile.
  const offPath = Math.min(
    offSegment(marker, middles[over - 1], middles[over]),
    offSegment(marker, middles[over], middles[over + 1]),
  );
  expect(offPath).toBeLessThan(0.01);
  expect(await chronicleOf(page)).toEqual(moved);
  expect(problems).toEqual([]);
});

test('a unit of another faction walking out of the fog is drawn at part strength across the step that brings it into sight, before it lands', async ({
  page,
}) => {
  const problems = watch(page);
  const { chronicle, from, to } = comingIntoSight();
  const committed = outcome(apply(CATALOGUE, chronicle, { type: 'end-turn' }));
  onDesignedSpeed(page);

  await openSaved(page, chronicle);

  // A slow runner draws a step in a frame or two: the catch holds the map's tweens the frame it sees
  // the raider's mark drawn at part strength.
  const caught = page.waitForFunction(
    (names) => {
      const marker = window.named?.(names.marker)?.object as
        | Phaser.GameObjects.Container
        | undefined;
      if (marker === undefined || !marker.visible || marker.alpha <= 0 || marker.alpha >= 1) {
        return undefined;
      }
      window.game?.scene.getScene('map').tweens.pauseAll();
      const face = window.named?.(names.landing)?.object as Phaser.GameObjects.Image | undefined;
      if (face === undefined) throw new Error(`${names.landing} is not on the map`);
      const at = marker.getWorldTransformMatrix();
      const landing = face.getWorldTransformMatrix();
      return { landed: Math.hypot(at.tx - landing.tx, at.ty - landing.ty) < 0.01 };
    },
    { marker: `unit-${tileKey(from)}`, landing: `tile-${tileKey(to)}` },
  );
  const ended = stoppedTurn(page);
  expect(await (await caught).jsonValue()).toEqual({ landed: false });

  await page.evaluate(() => {
    window.game?.scene.getScene('map').tweens.resumeAll();
  });
  await ended;
  expect(await chronicleOf(page)).toEqual(committed);

  expect(problems).toEqual([]);
});
