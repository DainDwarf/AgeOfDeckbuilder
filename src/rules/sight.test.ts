import { expect, test } from 'vitest';
import { entered, fullHealth } from './catalogue';
import { apply, outcome } from './chronicle';
import { cultureThreshold } from './city';
import {
  aimedAt,
  aimedAtNothing,
  CATALOGUE,
  CITY,
  CIVILIZATION,
  camping,
  cityOf,
  claimOf,
  EMBARKED_MOVE,
  field,
  NO_DEALS,
  namesOf,
  onlyStocks,
  opening,
  plains,
  QUIET,
  REGION,
  SCRIPT,
  settledOn,
} from './fixtures';
import {
  distance,
  MOVE_POINT,
  neighbours,
  type Terrain,
  type Tile,
  type TileCoords,
  tileKey,
} from './map';
import { seedRng } from './rng';
import { charted, chartedAt, inSight, tilesInFog } from './sight';
import { type Stage, walked } from './stages';
import type { Chronicle, CitySection, NeutralCity, Snapshot } from './state';
import { type UnitStats, unitAt } from './units';

/** The city's own tile and the six around it. */
const RING: readonly TileCoords[] = [CITY, ...neighbours(CITY)];

/** How far the ground below reaches: enough that every tile these tests name lies on it. */
const RADIUS = 8;

/** Where the unit under test stands, far enough out that the city sees none of the tiles around it. */
const WATCHER: TileCoords = { q: 0, r: 5 };

/** How far the unit under test sees: the fixture's own number, not a unit of content's. */
const SIGHT = 2;

/** How far the fixture's city sees. */
const CITY_SIGHT = CIVILIZATION.city.sight;

/** A tile so many steps off the watcher. */
function off(q: number, r: number): TileCoords {
  return { q: WATCHER.q + q, r: WATCHER.r + r };
}

/** What terrain a stretch of the ground is made of: the tiles, and what they are. */
type Relief = readonly [Terrain, readonly TileCoords[]];

/**
 * A disc of plain out to `RADIUS` with the city on its urban tile at the middle, and the terrain
 * each relief names on the tiles it names.
 */
function ground(...relief: readonly Relief[]): Tile[] {
  const named = new Map<string, Terrain>();
  for (const [terrain, coords] of relief) {
    for (const coord of coords) named.set(tileKey(coord), terrain);
  }

  return field(RADIUS).map((tile) => {
    const terrain = named.get(tileKey(tile));
    return terrain === undefined ? tile : { ...tile, terrain };
  });
}

/**
 * A city on that ground holding these tiles — its ring unless the test names others — with one
 * population on each, carrying the fixture civilization's city section unless the test names
 * another.
 */
function cityOn(
  tiles: Tile[],
  holding: readonly TileCoords[] = RING,
  citySection: CitySection = CIVILIZATION.city,
): Chronicle {
  const held = [...holding];
  return charted(CATALOGUE, {
    content: CATALOGUE.version,
    age: QUIET,
    region: REGION,
    seed: 7,
    rng: seedRng(7),
    timeline: NO_DEALS,
    tiles,
    snapshots: [],
    rivers: [],
    centre: [],
    citySection,
    city: CITY,
    held,
    turn: 1,
    deals: [],
    resources: { food: 0, production: 0, military: 0, money: 0, science: 0, culture: 0 },
    population: held.length,
    assigned: [...held],
    units: [],
    nextUnit: 1,
    nextKey: 1,
    drawPile: [],
    hand: [],
    discardPile: [],
    exhaustPile: [],
    achievements: [],
  });
}

/**
 * The chronicle with a unit of the player's entered on a tile through the rules, carrying the stats
 * the test names on top of its kind's, its move points full from them.
 */
function watching(chronicle: Chronicle, tile: TileCoords, carried: Partial<UnitStats>): Chronicle {
  const dealt = entered(CATALOGUE, chronicle, {
    type: 'PH_Warrior',
    tile,
    faction: 'player',
  }).chronicle;
  const last = dealt.units[dealt.units.length - 1];
  const stats = { ...last.stats, ...carried };
  return charted(CATALOGUE, {
    ...dealt,
    units: [...dealt.units.slice(0, -1), { ...last, stats, movePoints: stats.move }],
  });
}

/** The chronicle with an enemy entered on a tile through the rules, on the one script there is. */
function raiding(chronicle: Chronicle, tile: TileCoords): Chronicle {
  return charted(
    CATALOGUE,
    entered(CATALOGUE, chronicle, {
      type: 'PH_Warrior',
      tile,
      faction: 'enemy',
      script: SCRIPT,
    }).chronicle,
  );
}

/** Whether a tile is in sight. */
function sees(chronicle: Chronicle, coord: TileCoords): boolean {
  return inSight(CATALOGUE, chronicle).has(tileKey(coord));
}

/** What the chronicle's snapshot of a tile holds, and nothing at all while the tile is uncharted. */
function snapshotOf(chronicle: Chronicle, coord: TileCoords): Snapshot | undefined {
  return chronicle.snapshots.find((snapshot) => tileKey(snapshot) === tileKey(coord));
}

test('over flat ground a unit sees every tile within its sight, and none beyond it', () => {
  const chronicle = watching(cityOn(ground()), WATCHER, { sight: SIGHT });

  for (const tile of chronicle.tiles) {
    if (distance(WATCHER, tile) > SIGHT) continue;
    expect(sees(chronicle, tile)).toBe(true);
  }
  expect(sees(chronicle, off(SIGHT + 1, 0))).toBe(false);
});

test('a forest hides the tile behind it from a unit standing on the plain', () => {
  const chronicle = watching(cityOn(ground(['forest', [off(1, 0)]])), WATCHER, { sight: SIGHT });

  expect(sees(chronicle, off(2, 0))).toBe(false);
  expect(sees(chronicle, off(1, 0))).toBe(true);
});

test('a unit on the hills sees over a forest, and no further than the next hills', () => {
  const over = watching(cityOn(ground(['hills', [WATCHER]], ['forest', [off(1, 0)]])), WATCHER, {
    sight: SIGHT,
  });
  const stopped = watching(cityOn(ground(['hills', [WATCHER, off(1, 0)]])), WATCHER, {
    sight: SIGHT,
  });

  expect(sees(over, off(2, 0))).toBe(true);
  expect(sees(stopped, off(2, 0))).toBe(false);
});

test("a mountain within a unit's sight is seen: what a tile is made of never hides the tile", () => {
  const chronicle = watching(cityOn(ground(['mountain', [off(2, 0)]])), WATCHER, { sight: SIGHT });

  expect(sees(chronicle, off(2, 0))).toBe(true);
});

test('a tile the line reaches two ways is seen when either way is clear', () => {
  const one = watching(cityOn(ground(['forest', [off(1, -1)]])), WATCHER, { sight: SIGHT });
  const other = watching(cityOn(ground(['forest', [off(1, 0)]])), WATCHER, { sight: SIGHT });
  const both = watching(cityOn(ground(['forest', [off(1, -1), off(1, 0)]])), WATCHER, {
    sight: SIGHT,
  });

  expect(sees(one, off(2, -1))).toBe(true);
  expect(sees(other, off(2, -1))).toBe(true);
  expect(sees(both, off(2, -1))).toBe(false);
});

test('two units on the same ground see each other alike, whichever way the line runs', () => {
  const there = off(2, -1);
  const half: Relief = ['forest', [off(1, -1)]];
  const whole: Relief = ['forest', [off(1, -1), off(1, 0)]];

  expect(sees(watching(cityOn(ground(half)), WATCHER, { sight: SIGHT }), there)).toBe(true);
  expect(sees(watching(cityOn(ground(half)), there, { sight: SIGHT }), WATCHER)).toBe(true);
  expect(sees(watching(cityOn(ground(whole)), WATCHER, { sight: SIGHT }), there)).toBe(false);
  expect(sees(watching(cityOn(ground(whole)), there, { sight: SIGHT }), WATCHER)).toBe(false);
});

test('a tile the city holds is in sight, however far out it lies and whatever stands before it', () => {
  const claimed = [
    { q: 0, r: -CITY_SIGHT },
    { q: 0, r: -CITY_SIGHT - 1 },
  ];
  const chronicle = cityOn(ground(['mountain', claimed]), [...RING, ...claimed]);

  for (const coord of claimed) expect(sees(chronicle, coord)).toBe(true);
  expect(sees(chronicle, { q: 0, r: -CITY_SIGHT - 2 })).toBe(false);
});

test('the city sees over the ground as a unit does: a forest beside it hides what is behind', () => {
  const behind = { q: CITY_SIGHT, r: 0 };
  const open = cityOn(ground());
  const hidden = cityOn(ground(['forest', [{ q: 1, r: 0 }]]));

  expect(sees(open, behind)).toBe(true);
  expect(sees(hidden, behind)).toBe(false);
});

test('a city of sight one sees the six tiles around it, and none beyond them', () => {
  const tiles = ground();
  const chronicle = cityOn(tiles, [CITY], { ...CIVILIZATION.city, sight: 1 });
  const seen = inSight(CATALOGUE, chronicle);

  for (const tile of tiles) {
    if (distance(CITY, tile) > 2) continue;
    expect(seen.has(tileKey(tile))).toBe(distance(CITY, tile) <= 1);
  }
});

test('the centre part stands in sight through the settle phase, and from turn 1 falls into fog wherever the city does not see it', () => {
  const at = { q: 3, r: 0 };
  const far = { q: -3, r: 0 };
  const beyond = { q: -4, r: 0 };
  const opened = opening(plains(RADIUS), { reach: 3 });
  const settled = settledOn(opened, at);
  const ticked = outcome(apply(CATALOGUE, settled, { type: 'end-turn' }));

  expect(sees(opened, far)).toBe(true);
  expect(sees(opened, beyond)).toBe(false);
  expect(sees(settled, far)).toBe(true);
  expect(ticked.turn).toBe(1);
  expect(sees(ticked, at)).toBe(true);
  expect(sees(ticked, far)).toBe(false);
  expect(snapshotOf(ticked, far)).toBeDefined();
  expect(snapshotOf(ticked, beyond)).toBeUndefined();
});

test('nothing sees on the settle phase: a settle at the centre part’s edge charts nothing beyond it until the tick', () => {
  const at = { q: 3, r: 0 };
  const beyond = { q: 3 + CITY_SIGHT, r: 0 };
  const settled = settledOn(opening(plains(RADIUS), { reach: 3 }), at);
  const ticked = outcome(apply(CATALOGUE, settled, { type: 'end-turn' }));

  expect(settled.city).toEqual(at);
  expect(sees(settled, beyond)).toBe(false);
  expect(snapshotOf(settled, beyond)).toBeUndefined();
  expect(sees(ticked, beyond)).toBe(true);
  expect(snapshotOf(ticked, beyond)).toBeDefined();
});

test('nothing sees on the settle phase: a unit entered at the centre part’s edge charts nothing beyond it until the tick', () => {
  const at = { q: 3, r: 0 };
  const beyond = { q: 3 + CATALOGUE.units.PH_Worker.sight, r: 0 };
  const opened = opening(plains(RADIUS), {
    reach: 3,
    civilization: { ...CIVILIZATION, cards: [], settle: ['PH_Band'] },
  });
  const entered = outcome(apply(CATALOGUE, opened, aimedAt(opened, at, 1)));
  const settled = settledOn(entered, CITY);
  const ticked = outcome(apply(CATALOGUE, settled, { type: 'end-turn' }));

  expect(entered.units).toHaveLength(1);
  expect(sees(entered, beyond)).toBe(false);
  expect(snapshotOf(settled, beyond)).toBeUndefined();
  expect(distance(CITY, beyond)).toBeGreaterThan(CITY_SIGHT);
  expect(sees(ticked, beyond)).toBe(true);
  expect(snapshotOf(ticked, beyond)).toBeDefined();
});

/** The chronicles of the stage before the first stage of that name, and of that stage. */
function aroundStage(stages: readonly Stage[], name: string): readonly [Chronicle, Chronicle] {
  const order = [...walked(stages)];
  const at = order.findIndex((stage) => stage.name === name);
  if (at < 1) throw new Error(`the command staged no ${name} after a first stage`);
  return [order[at - 1].chronicle, order[at].chronicle];
}

test('what a command brings into sight is charted at its stage: a tile claimed out of the city’s sight, a unit entered by a card', () => {
  const claimed = { q: 2, r: 0 };
  const fogged = chartedAt(CATALOGUE, cityOn(ground(['forest', [{ q: 1, r: 0 }]])), claimed);
  const culture = cultureThreshold(fogged, 'player');
  const claiming = apply(
    CATALOGUE,
    { ...fogged, resources: onlyStocks({ culture }) },
    claimOf(claimed),
  );
  const workerSight = CATALOGUE.units.PH_Worker.sight;
  const far = { q: workerSight, r: 0 };
  const recruiter = cityOf(['urban'], {
    tiles: field(RADIUS),
    hand: ['PH_Worker'],
    population: 2,
    resources: onlyStocks({ food: 2 }),
    citySection: { ...CIVILIZATION.city, sight: workerSight - 1 },
  });
  const recruiting = apply(CATALOGUE, recruiter, aimedAtNothing(recruiter));

  const [unheld, held] = aroundStage(claiming, 'held');
  const [unentered, entering] = aroundStage(recruiting, 'enter');

  expect(sees(fogged, claimed)).toBe(false);
  expect(snapshotOf(unheld, claimed)?.holder).toBeUndefined();
  expect(snapshotOf(held, claimed)?.holder).toBe('player');
  expect(snapshotOf(unentered, far)).toBeUndefined();
  expect(snapshotOf(entering, far)).toBeDefined();
});

test('the snapshot keeps a tile as it was last seen once the unit that saw it has left', () => {
  const seen = off(2, 0);
  const away = off(0, -2);
  const watched = watching(cityOn(ground(['hills', [seen]])), WATCHER, { sight: SIGHT });
  expect(sees(watched, seen)).toBe(true);

  const left = outcome(apply(CATALOGUE, watched, { type: 'move', unit: 1, tile: away }));

  expect(sees(left, seen)).toBe(false);
  expect(snapshotOf(left, seen)?.tile.terrain).toBe('hills');
  expect(snapshotOf(left, off(3, 0))).toBeUndefined();
});

/**
 * A watcher that saw an enemy on the hills two tiles off and has since stepped away twice, one tile
 * a command, leaving the enemy's tile in fog; the neutral's city standing as named, where one is.
 */
function leftInFog(neutral?: NeutralCity): {
  readonly seen: Chronicle;
  readonly left: Chronicle[];
} {
  const seen = raiding(
    watching({ ...cityOn(ground(['hills', [off(2, 0)]])), neutral }, WATCHER, { sight: SIGHT }),
    off(2, 0),
  );
  const once = outcome(apply(CATALOGUE, seen, { type: 'move', unit: 1, tile: off(0, -1) }));
  const twice = outcome(apply(CATALOGUE, once, { type: 'move', unit: 1, tile: off(0, -2) }));
  return { seen, left: [once, twice] };
}

const ENEMY = { stats: { type: 'PH_Warrior' }, faction: 'enemy', embarked: false } as const;

test('a unit kept in fog stays in the snapshot through the commands of the turn', () => {
  const { seen, left } = leftInFog();
  expect(snapshotOf(seen, off(2, 0))?.unit).toMatchObject(ENEMY);

  for (const chronicle of left) {
    expect(sees(chronicle, off(2, 0))).toBe(false);
    expect(snapshotOf(chronicle, off(2, 0))?.unit).toMatchObject(ENEMY);
  }
});

test('a tile is in fog once it is charted and out of sight: never while in sight, nor before it was ever seen', () => {
  const { seen, left } = leftInFog();
  const fogged = left[left.length - 1];
  const inFog = (chronicle: Chronicle): string[] => tilesInFog(CATALOGUE, chronicle).map(tileKey);

  expect(inFog(seen)).not.toContain(tileKey(off(2, 0)));
  expect(inFog(fogged)).toContain(tileKey(off(2, 0)));
  expect(inFog(fogged)).not.toContain(tileKey(off(0, -2)));
  expect(inFog(fogged)).not.toContain(tileKey(off(3, 0)));
});

test('a unit wounded in sight is recorded wounded, and kept so once the fog covers it', () => {
  const target = off(2, 0);
  const raided = raiding(
    watching(watching(cityOn(ground()), WATCHER, { sight: SIGHT }), off(1, 0), { sight: 0 }),
    target,
  );
  const struck = outcome(apply(CATALOGUE, raided, { type: 'attack', unit: 2, tile: target }));
  const left = outcome(apply(CATALOGUE, struck, { type: 'move', unit: 1, tile: off(0, -1) }));
  const wounded = unitAt(struck.units, target);

  if (wounded === undefined) throw new Error('the attack killed the enemy');
  expect(wounded.stats.health).toBeLessThan(fullHealth(CATALOGUE, wounded.stats));
  expect(sees(left, target)).toBe(false);
  expect(snapshotOf(left, target)?.unit?.stats.health).toBe(wounded.stats.health);
});

test('when the turn ticks a unit kept in fog leaves the snapshot, and its tile stays as it was last seen', () => {
  const { left } = leftInFog();
  const fogged = left[left.length - 1];
  const before = snapshotOf(fogged, off(2, 0));

  const ticked = outcome(apply(CATALOGUE, fogged, { type: 'end-turn' }));

  expect(ticked.turn).toBe(fogged.turn + 1);
  expect(sees(ticked, off(2, 0))).toBe(false);
  const after = snapshotOf(ticked, off(2, 0));
  expect(after?.unit).toBeUndefined();
  expect(after?.tile).toBe(before?.tile);
  expect(after?.tile.terrain).toBe('hills');
});

test('an enemy seen embarking is kept in the snapshot embarked, in fog as in sight', () => {
  const coast = off(2, -1);
  const rowing = camping(
    { embarkedMove: EMBARKED_MOVE },
    {
      ...CATALOGUE,
      scripts: {
        ...CATALOGUE.scripts,
        [SCRIPT]: {
          moveTo: (_catalogue, chronicle, enemy) => ({
            landing: { tile: enemy.tile, cost: 0 },
            step: coast,
            rng: chronicle.rng,
          }),
          acts: () => ({ act: 'none' }),
        },
      },
    },
  );
  const raided = raiding(
    watching(cityOn(ground(['coast', [coast]])), WATCHER, { sight: SIGHT }),
    off(2, 0),
  );

  const ticked = outcome(apply(rowing, raided, { type: 'end-turn' }));
  const left = outcome(apply(rowing, ticked, { type: 'move', unit: 1, tile: off(0, -2) }));

  expect(snapshotOf(ticked, coast)?.unit).toMatchObject({ ...ENEMY, embarked: true });
  expect(sees(left, coast)).toBe(false);
  expect(snapshotOf(left, coast)?.unit).toMatchObject({ ...ENEMY, embarked: true });
});

test('a snapshot keeps the city whose border its tile stands inside: taken again as a claim moves the border in sight, and kept when the turn ticks a unit out of it in fog', () => {
  const claimed = { q: 2, r: 0 };
  const city = cityOn(ground());
  const bordered = outcome(
    apply(
      CATALOGUE,
      { ...city, resources: onlyStocks({ culture: cultureThreshold(city, 'player') }) },
      claimOf(claimed),
    ),
  );
  const neutralCity = off(3, 0);
  const { left } = leftInFog({
    city: neutralCity,
    held: [neutralCity, off(2, 0)],
    population: 1,
    assigned: [neutralCity],
    resources: onlyStocks({}),
  });
  const fogged = left[left.length - 1];
  const ticked = outcome(apply(CATALOGUE, fogged, { type: 'end-turn' }));

  expect(snapshotOf(city, CITY)?.holder).toBe('player');
  expect(snapshotOf(city, claimed)?.holder).toBeUndefined();
  expect(snapshotOf(bordered, claimed)?.holder).toBe('player');
  expect(snapshotOf(fogged, off(2, 0))).toMatchObject({ holder: 'neutral', unit: ENEMY });
  expect(snapshotOf(ticked, off(2, 0))?.unit).toBeUndefined();
  expect(snapshotOf(ticked, off(2, 0))?.holder).toBe('neutral');
});

test('a unit standing in sight when the turn ticks is still recorded', () => {
  const raided = raiding(watching(cityOn(ground()), WATCHER, { sight: SIGHT }), off(1, 0));

  const ticked = outcome(apply(CATALOGUE, raided, { type: 'end-turn' }));
  const enemy = ticked.units.find((unit) => unit.faction === 'enemy');

  expect(ticked.turn).toBe(raided.turn + 1);
  if (enemy === undefined) throw new Error('no enemy stands on the map');
  expect(sees(ticked, enemy.tile)).toBe(true);
  expect(snapshotOf(ticked, enemy.tile)?.unit).toMatchObject(ENEMY);
});

test('a killed unit charts nothing more: its killer, out of sight, leaves the snapshot when the turn ticks', () => {
  const stood = off(0, 1);
  const raided = raiding(
    watching(cityOn(ground()), WATCHER, { sight: SIGHT, health: 1 }),
    off(0, 3),
  );

  const stages = apply(CATALOGUE, raided, { type: 'end-turn' });
  const blow = [...walked(stages)].find((stage) => stage.name === 'attack');
  const killed = outcome(stages);
  if (blow === undefined) throw new Error('the end of turn staged no attack');
  const seenAtTheBlow = snapshotOf(blow.chronicle, stood);

  expect(killed.units.every((unit) => unit.faction === 'enemy')).toBe(true);
  expect(tileKey(killed.units[0].tile)).toBe(tileKey(stood));
  expect(seenAtTheBlow?.unit).toMatchObject(ENEMY);
  expect(sees(killed, stood)).toBe(false);
  expect(snapshotOf(killed, stood)?.unit).toBeUndefined();
  expect(snapshotOf(killed, stood)?.tile).toBe(seenAtTheBlow?.tile);
  expect(snapshotOf(killed, off(0, 3))).toBeUndefined();
});

test('a unit of the player’s neither lands on an uncharted tile nor crosses one to reach past it', () => {
  const uncharted = off(2, 0);
  const beyond = off(3, 0);
  const chronicle = watching(cityOn(ground(['forest', [off(1, 0)]]), [...RING, beyond]), WATCHER, {
    sight: SIGHT,
    move: 3 * MOVE_POINT,
  });
  expect(snapshotOf(chronicle, uncharted)).toBeUndefined();
  expect(snapshotOf(chronicle, beyond)).toBeDefined();

  const onto = apply(CATALOGUE, chronicle, { type: 'move', unit: 1, tile: uncharted });
  const past = apply(CATALOGUE, chronicle, { type: 'move', unit: 1, tile: beyond });

  expect(namesOf(onto)).toEqual(['refused']);
  expect(namesOf(past)).toEqual(['refused']);
  // The charting is the whole of the refusal: the same distance over charted ground is crossed.
  expect(namesOf(apply(CATALOGUE, chronicle, { type: 'move', unit: 1, tile: off(0, -3) }))).toEqual(
    ['move'],
  );
});
