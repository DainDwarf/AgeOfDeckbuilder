import {
  type Aim,
  type AimedCard,
  type AimedUnitEntry,
  ageOf,
  type Card,
  type CardDeal,
  type Catalogue,
  cardMade,
  cardOf,
  counterOf,
  entered,
  fullHealth,
  keywordOf,
  standsOnEntering,
  strikeOf,
  type UnitCard,
  type UnitEntry,
} from './catalogue';
import { claimable, declaredByLanding, populationTaken, retiled } from './city';
import { neutralEnteredAround, neutralRoomAround } from './enemies';
import {
  type FeatureId,
  neighbours,
  runsAlong,
  sameTile,
  type Tile,
  type TileCoords,
  type TilesBeside,
  tileAt,
  tileKey,
} from './map';
import {
  buildingKind,
  featureKind,
  improvementKind,
  type LayerKind,
  neutralBuilding,
  refuse,
  terrainKind,
} from './map-kinds';
import { RESOURCES, type Resources, summed } from './resources';
import { shuffle } from './rng';
import {
  change,
  changeOn,
  followed,
  type Group,
  grouped,
  type Landed,
  landedAs,
  type Sequence,
  unchanged,
} from './stages';
import {
  type Block,
  type Chronicle,
  type ChronicleCard,
  type CityFaction,
  type Counters,
  cardKeyed,
  cityOn,
  cityRows,
  cityTileOf,
  costsOf,
  type Deal,
  dealingCard,
  holderOf,
  holds,
  idle,
  type NeutralFallCause,
  type TileBlock,
} from './state';
import {
  changedWithCarrier,
  killed,
  refreshedMovePoints,
  spentAction,
  standsOn,
  stepTaken,
  type Unit,
  unitAt,
} from './units';
import { worthOf, type YieldPart, yieldParts } from './yields';

/** The declared order of the kinds, which is the order a sorted list of cards reads in. */
export const CARD_KINDS = [
  'settle',
  'unit',
  'building',
  'improvement',
  'action',
  'instant',
  'hazard',
  'trophy',
  'challenge',
] as const;

export type CardKind = (typeof CARD_KINDS)[number];

/**
 * How a card is played, whatever its kind: what it is aimed at, and what it does with what it was
 * aimed at. A hazard is aimed at nothing and does nothing when it is played; a challenge is aimed at
 * nothing and always blocked.
 */
export function aimOf(card: Card): Aim {
  switch (card.kind) {
    case 'settle':
      return charted(card);
    case 'unit':
      return unitAim(card);
    case 'building':
    case 'improvement':
    case 'action':
    case 'instant':
    case 'trophy':
      return card;
    case 'hazard':
      return { aim: 'none', effect: (_catalogue, paid) => unchanged(paid) };
    case 'challenge':
      return PLAYED_BY_NOTHING;
  }
}

/** A unit card's aim, played by the player: at the tile it is aimed at, or at nothing for its city's tile. */
function unitAim(card: UnitCard): Aim {
  switch (card.aim) {
    case 'tile':
      return card;
    case undefined:
      return {
        aim: 'none',
        blocked: (catalogue, chronicle) => card.blocked(catalogue, chronicle, 'player'),
        effect: (catalogue, paid) => card.effect(catalogue, paid, 'player'),
      };
  }
}

/** The aim of a card nothing plays: aimed at nothing, it blocks every play, on any chronicle. */
const PLAYED_BY_NOTHING: Aim = {
  aim: 'none',
  blocked: () => ['played-by-nothing'],
  effect: (_catalogue, paid) => unchanged(paid),
};

/** Whether nothing plays the card: its aim is the one that blocks every play, on any chronicle. */
export function playedByNothing(card: Card): boolean {
  return aimOf(card) === PLAYED_BY_NOTHING;
}

/** A settle card's aim: aimed at a tile, it asks for the tile charted before its own reasons. */
function charted(aim: Aim): Aim {
  switch (aim.aim) {
    case 'tile':
      return {
        ...aim,
        refuses: (catalogue, chronicle, tile, whose) =>
          firstRefusal(
            chartedTile(chronicle, tile),
            aim.refuses(catalogue, chronicle, tile, whose),
          ),
      };
    case 'none':
    case 'unit':
    case 'hand':
      return aim;
  }
}

/**
 * What a card played goes to its pile as: the card it becomes, made as its content makes it under the
 * key it holds, or itself.
 */
export function lyingAs(catalogue: Catalogue, played: ChronicleCard): ChronicleCard {
  const { becomes } = cardOf(catalogue, played.id);
  return becomes === undefined ? played : { ...cardMade(catalogue, becomes), key: played.key };
}

/** Where a card goes as it leaves the hand played, read on the card it goes as. */
export function goesTo(card: Card): 'discard-pile' | 'exhaust-pile' | 'nowhere' {
  switch (card.kind) {
    case 'building':
    case 'improvement':
    case 'unit':
      return 'exhaust-pile';
    case 'settle':
    case 'hazard':
    case 'trophy':
    case 'challenge':
      return 'nowhere';
    case 'action':
    case 'instant':
      switch (keywordOf(card)) {
        case 'exhaust':
          return 'exhaust-pile';
        case 'banish':
          return 'nowhere';
        case undefined:
          return 'discard-pile';
      }
  }
}

/**
 * The cards of the hand that carry a strike striking, in hand order, each on the chronicle the one
 * before it left and setting its own counters where it sets them: one `strike` each, over what its
 * strike raised, and none where the hand holds no such card.
 */
export function struck(catalogue: Catalogue, chronicle: Chronicle): Sequence<Group> {
  let strikes = unchanged<Group>(chronicle);
  for (const held of chronicle.hand) {
    const strike = strikeOf(cardOf(catalogue, held.id));
    if (strike === undefined) continue;
    strikes = followed(strikes, (left) =>
      grouped(
        { name: 'strike', card: held.key },
        strike(catalogue, left, counterOf(catalogue, held), (on, set) =>
          countersSetOn(catalogue, on, held.key, set),
        ),
      ),
    );
  }
  return strikes;
}

/**
 * The hand's card of that key at the values handed under the counters named: one `counters-set`, and
 * nothing where it already carries them. A key the hand does not hold is a `runtime-error` and sets
 * nothing; a counter its content does not declare is refused.
 */
function countersSetOn(
  catalogue: Catalogue,
  chronicle: Chronicle,
  key: number,
  set: Counters,
): Landed {
  const card = cardKeyed(chronicle.hand, key);
  if (card === undefined) return landedAs(change('runtime-error', chronicle, chronicle));
  const reset = { ...cardMade(catalogue, card.id, { ...card.counters, ...set }), key };
  if (Object.entries(set).every(([counter, value]) => card.counters[counter] === value)) {
    return unchanged(chronicle);
  }
  return landedAs(
    change(
      'counters-set',
      { ...chronicle, hand: chronicle.hand.map((held) => (held.key === key ? reset : held)) },
      chronicle,
    ),
  );
}

/**
 * The one reason a card aimed at a tile refuses this one, and nothing at all on a tile it admits:
 * what the aim's kind asks of the tile, then what the card's own aim does. Every path that lights a
 * tile, plays on one or says why it was turned down asks here.
 */
export function refuses(
  catalogue: Catalogue,
  chronicle: Chronicle,
  card: AimedCard,
  tile: Tile,
): TileBlock | undefined {
  switch (card.aim) {
    case 'tile':
      return card.refuses(catalogue, chronicle, tile, 'player');
    case 'unit':
      return firstRefusal(unitThere(chronicle, tile), card.refuses(catalogue, chronicle, tile));
  }
}

/** The first check that refuses, in the order the aim hands them over: the one reason it answers. */
export function firstRefusal(...checks: readonly (TileBlock | undefined)[]): TileBlock | undefined {
  return checks.find((reason) => reason !== undefined);
}

/**
 * A tile that has been in sight, in sight now or in fog: what a settle card aimed at a tile is
 * aimed at.
 */
export function chartedTile(chronicle: Chronicle, tile: TileCoords): TileBlock | undefined {
  const at = tileKey(tile);
  return chronicle.snapshots.some((snapshot) => tileKey(snapshot) === at)
    ? undefined
    : 'tile-uncharted';
}

/** A worker of the city's faction standing on the tile, with action left to spend. */
export function worked(
  chronicle: Chronicle,
  tile: TileCoords,
  whose: CityFaction,
): TileBlock | undefined {
  const standing = unitAt(chronicle.units, tile);
  if (standing?.faction !== whose || !standing.stats.worker) return 'no-worker';
  return standing.action > 0 ? undefined : 'worker-spent';
}

/**
 * How a card played through a worker is aimed, the check and the spend as one pair so neither is
 * written without the other: the worker's reasons, then the other city's tiles, then the card's own.
 */
export function throughWorker(
  refusesTile: (
    catalogue: Catalogue,
    chronicle: Chronicle,
    tile: Tile,
    whose: CityFaction,
  ) => TileBlock | undefined,
  effect: (catalogue: Catalogue, paid: Chronicle, at: TileCoords) => Landed,
): Aim & { readonly aim: 'tile' } {
  return {
    aim: 'tile',
    worker: true,
    refuses: (catalogue, chronicle, tile, whose) => {
      const holder = holderOf(chronicle, tile);
      return firstRefusal(
        worked(chronicle, tile, whose),
        holder !== undefined && holder !== whose ? 'other-faction' : undefined,
        refusesTile(catalogue, chronicle, tile, whose),
      );
    },
    effect: (catalogue, paid, at) =>
      followed(actionSpent(paid, at), (left) => effect(catalogue, left, at)),
  };
}

/**
 * The unit standing on the tile with one of its action spent; a `runtime-error` where none stands
 * there.
 */
export function actionSpent(paid: Chronicle, at: TileCoords): Landed {
  const acting = unitAt(paid.units, at);
  if (acting === undefined) return landedAs(change('runtime-error', paid, paid));
  return landedAs(
    changeOn(
      'action-spent',
      at,
      {
        ...paid,
        units: paid.units.map((unit) => (unit.id === acting.id ? spentAction(unit) : unit)),
      },
      paid,
    ),
  );
}

/**
 * A unit embarking or disembarking onto a tile beside it, whatever took it there: what its landing
 * declares, one of its action spent, then the `move` change, leaving it embarked or ashore on `move`,
 * as `stepTaken` steps it.
 */
export function steppedOnto(
  paid: Chronicle,
  stepping: Unit,
  to: TileCoords,
  embarking: boolean,
  move: number,
): Landed {
  const tile = { q: to.q, r: to.r };
  const declared = declaredByLanding(paid, stepping, tile);
  return followed(
    followed(declared, (left) => actionSpent(left, stepping.tile)),
    (left) =>
      landedAs({
        kind: 'change',
        name: 'move',
        from: stepping.tile,
        to: tile,
        before: left,
        chronicle: {
          ...left,
          units: stepTaken(left.units, stepping, tile, embarking, move),
        },
      }),
  );
}

/** The tile inside the border of the city named. */
export function inside(
  chronicle: Chronicle,
  tile: TileCoords,
  whose: CityFaction,
): TileBlock | undefined {
  return holderOf(chronicle, tile) === whose ? undefined : 'outside-border';
}

/** The tile outside the city's border. */
export function outside(chronicle: Chronicle, tile: TileCoords): TileBlock | undefined {
  return holds(chronicle, tile) ? 'inside-border' : undefined;
}

/** A tile the city may claim: the one list city mode marks. */
export function claimableTile(
  catalogue: Catalogue,
  chronicle: Chronicle,
  tile: TileCoords,
): TileBlock | undefined {
  const at = tileKey(tile);
  return claimable(catalogue, chronicle, 'player').some((coord) => tileKey(coord) === at)
    ? undefined
    : 'no-claim';
}

/** The terrains a building stands on, an improvement lies on, or a terraform starts from. */
export function made(
  catalogue: Catalogue,
  tile: Tile,
  terrains: readonly string[],
): TileBlock | undefined {
  for (const terrain of terrains) terrainKind(catalogue, terrain);
  return terrains.includes(tile.terrain) ? undefined : 'wrong-terrain';
}

/** The features a card asks the tile to carry, any one of them. */
export function featureAmong(
  catalogue: Catalogue,
  tile: Tile,
  features: readonly FeatureId[],
): TileBlock | undefined {
  for (const feature of features) featureKind(catalogue, feature);
  return tile.feature !== undefined && features.includes(tile.feature)
    ? undefined
    : 'wrong-feature';
}

/**
 * The ground a layer of that kind goes on: a river running along the tile, where it names the river,
 * then one of the features it names, carried, then one of its terrains.
 */
function groundFor(
  catalogue: Catalogue,
  chronicle: Chronicle,
  tile: Tile,
  layer: LayerKind,
): TileBlock | undefined {
  return firstRefusal(
    layer.river === true && !runsAlong(chronicle.rivers, tile) ? 'no-river' : undefined,
    layer.features === undefined ? undefined : featureAmong(catalogue, tile, layer.features),
    made(catalogue, tile, layer.terrains),
  );
}

/** A tile's one building slot, free: what a building fills and a settle needs empty. */
export function slotFree(tile: Tile): TileBlock | undefined {
  return tile.building === undefined ? undefined : 'slot-filled';
}

/**
 * A tile's one building slot holding that building: what a building built over it needs. A building
 * the catalogue does not hold is refused.
 */
function slotHolding(catalogue: Catalogue, tile: Tile, building: string): TileBlock | undefined {
  buildingKind(catalogue, building);
  return tile.building === building ? undefined : 'wrong-building';
}

/**
 * Whether a tile holding one of the buildings before holds none of them after. A building the
 * catalogue does not hold is refused.
 */
export function buildingRemoved(
  catalogue: Catalogue,
  before: Pick<Chronicle, 'tiles'>,
  after: Pick<Chronicle, 'tiles'>,
  buildings: readonly string[],
): boolean {
  for (const building of buildings) buildingKind(catalogue, building);
  if (before.tiles === after.tiles) return false;
  const among = (building: string | undefined): boolean =>
    building !== undefined && buildings.includes(building);
  return before.tiles.some(
    (tile) => among(tile.building) && !among(tileAt(after.tiles, tile)?.building),
  );
}

/**
 * What a terraform of the player's into `to` asks of the tile besides the terrains it starts from: no
 * camp's tile until the camp is captured, and the city's tile only into a terrain the city's building
 * stands on.
 */
export function terraformable(
  catalogue: Catalogue,
  chronicle: Chronicle,
  tile: Tile,
  to: string,
): TileBlock | undefined {
  if (tile.building === ageOf(catalogue, chronicle.age).camp.building) return 'other-faction';
  return reaches(catalogue, chronicle, tile, to) ? undefined : 'wrong-terrain';
}

/**
 * Whether a terraform into `to` reaches the tile: every tile but the city's and the neutral's city's,
 * and each of those into a terrain its building stands on alone.
 */
export function reaches(
  catalogue: Catalogue,
  chronicle: Chronicle,
  at: TileCoords,
  to: string,
): boolean {
  const standsOnTo = (building: string): boolean =>
    buildingKind(catalogue, building).terrains.includes(to);
  switch (cityOn(chronicle, at)) {
    case undefined:
      return true;
    case 'player':
      return standsOnTo(chronicle.citySection.building);
    case 'neutral':
      return standsOnTo(
        neutralBuilding(
          catalogue,
          ageOf(catalogue, chronicle.age),
          `the age ${chronicle.age}, whose chronicle holds the neutral's city,`,
        ),
      );
  }
}

/** No copy of this improvement on the tile: distinct ones stack, the same one never twice. */
export function improvementAbsent(
  catalogue: Catalogue,
  tile: Tile,
  improvement: string,
): TileBlock | undefined {
  improvementKind(catalogue, improvement);
  return tile.improvements.includes(improvement) ? 'improvement-placed' : undefined;
}

/** A unit of the player's standing on the tile: the whole of what a card aimed at a unit admits. */
export function unitThere(chronicle: Chronicle, tile: TileCoords): TileBlock | undefined {
  return unitAt(chronicle.units, tile)?.faction === 'player' ? undefined : 'no-unit';
}

/** Move points a refresh has room to bring back up: a unit that has spent none is already full. */
export function movePointsSpent(chronicle: Chronicle, tile: TileCoords): TileBlock | undefined {
  const standing = unitAt(chronicle.units, tile);
  return standing !== undefined && standing.movePoints < standing.stats.move
    ? undefined
    : 'move-full';
}

/** Health a heal has room to bring back up: a unit at its full health or above is already full. */
export function healthLost(
  catalogue: Catalogue,
  chronicle: Chronicle,
  tile: TileCoords,
): TileBlock | undefined {
  const standing = unitAt(chronicle.units, tile);
  return standing !== undefined && standing.stats.health < fullHealth(catalogue, standing.stats)
    ? undefined
    : 'health-full';
}

/** What the city's population holds against a unit card: its last population kept, and one idle needed. */
function populationBlocks(chronicle: Chronicle, whose: CityFaction): Block[] {
  const city = cityRows(chronicle, whose);
  const blocks: Block[] = [];
  if ((city?.population ?? 0) <= 1) blocks.push('population');
  if (city === undefined || idle(city) <= 0) blocks.push('idle');
  return blocks;
}

/**
 * How a unit card enters its unit for a city, the block and the effect as one pair so neither is
 * written without the other: the city keeps its last population, needs one idle to turn into the
 * unit and a tile to land it on; then one idle population becomes the unit.
 */
export function enters(type: string): UnitEntry {
  return {
    blocked: (catalogue, chronicle, whose) => {
      const tile = cityTileOf(chronicle, whose);
      const blocks = populationBlocks(chronicle, whose);
      const landing =
        tile === undefined ? undefined : landingBlock(catalogue, chronicle, whose, type, tile);
      if (landing !== undefined) blocks.push(landing);
      return blocks;
    },
    effect: (catalogue, paid, whose) => {
      const tile = cityTileOf(paid, whose);
      if (tile === undefined) refuse(catalogue, `a ${type} entered while the city stands nowhere`);
      return followed(populationTaken(paid, whose), (left) =>
        cityLanded(catalogue, left, whose, type, tile),
      );
    },
    places: { thing: 'unit', unit: type },
  };
}

/**
 * What stands against a unit of the kind landing for the faction's city on the tile, the counterpart
 * of `cityLanded`: the player's tile held by a unit, and no free tile around the neutral's.
 */
function landingBlock(
  catalogue: Catalogue,
  chronicle: Chronicle,
  whose: CityFaction,
  type: string,
  tile: TileCoords,
): Block | undefined {
  switch (whose) {
    case 'player':
      return unitAt(chronicle.units, tile) === undefined ? undefined : 'city';
    case 'neutral':
      return neutralRoomAround(catalogue, chronicle, tile, type) ? undefined : 'unit-standing';
  }
}

/**
 * A unit of the kind entering for the faction's city: the player's on the tile, the neutral's around
 * it as a door.
 */
function cityLanded(
  catalogue: Catalogue,
  chronicle: Chronicle,
  whose: CityFaction,
  type: string,
  tile: TileCoords,
): Landed {
  switch (whose) {
    case 'player':
      return entered(catalogue, chronicle, { type, faction: 'player', tile });
    case 'neutral':
      return neutralEnteredAround(catalogue, chronicle, tile, [type]);
  }
}

/**
 * How a unit card of a kind that stands on the water alone enters its unit: blocked by the population
 * as `enters` is, aimed at a tile the unit stands on inside the border with no unit on it, where one
 * idle population becomes the unit.
 */
export function entersInside(type: string): AimedUnitEntry {
  return {
    aim: 'tile',
    blocked: (_catalogue, chronicle, whose) => populationBlocks(chronicle, whose),
    refuses: (catalogue, chronicle, tile, whose) =>
      firstRefusal(
        standsOnEntering(catalogue, type, tile) ? undefined : 'wrong-terrain',
        inside(chronicle, tile, whose),
        unitAt(chronicle.units, tile) === undefined ? undefined : 'unit-standing',
      ),
    effect: (catalogue, paid, at) =>
      followed(populationTaken(paid, 'player'), (left) =>
        entered(catalogue, left, { type, faction: 'player', tile: { q: at.q, r: at.r } }),
      ),
    places: { thing: 'unit', unit: type },
  };
}

/**
 * How a settle card enters its unit, the refusal and the effect as one pair so neither is written
 * without the other: aimed at a tile the unit can stand on with no unit standing there, the unit
 * enters on it, the player's, and takes no population.
 */
export function entersOn(type: string): Aim & { readonly aim: 'tile' } {
  return {
    aim: 'tile',
    refuses: (catalogue, chronicle, tile) =>
      firstRefusal(
        standsOnEntering(catalogue, type, tile) ? undefined : 'wrong-terrain',
        unitAt(chronicle.units, tile) === undefined ? undefined : 'unit-standing',
      ),
    effect: (catalogue, paid, at) =>
      entered(catalogue, paid, { type, faction: 'player', tile: { q: at.q, r: at.r } }),
    places: { thing: 'unit', unit: type },
  };
}

/**
 * How a card builds its building, the refusal and the effect as one pair: through a worker, on its
 * ground, inside the border, the slot free or holding the one `over` names; then it fills the slot.
 */
export function builds(building: string, over?: string): Aim & { readonly aim: 'tile' } {
  return {
    ...throughWorker(
      (catalogue, chronicle, tile, whose) =>
        firstRefusal(
          groundFor(catalogue, chronicle, tile, buildingKind(catalogue, building)),
          inside(chronicle, tile, whose),
          over === undefined ? slotFree(tile) : slotHolding(catalogue, tile, over),
        ),
      (catalogue, paid, at) => built(catalogue, paid, at, building),
    ),
    places: { thing: 'building', building, over },
  };
}

/**
 * How an improvement card places its improvement, the refusal and the effect as one pair so neither
 * is written without the other: aimed through a worker at a tile of the ground the improvement goes
 * on, not carrying it yet; then the tile carries it.
 */
export function placesImprovement(improvement: string): Aim & { readonly aim: 'tile' } {
  return {
    ...throughWorker(
      (catalogue, chronicle, tile) =>
        firstRefusal(
          groundFor(catalogue, chronicle, tile, improvementKind(catalogue, improvement)),
          improvementAbsent(catalogue, tile, improvement),
        ),
      (catalogue, paid, at) => improvementPlaced(catalogue, paid, at, improvement),
    ),
    places: { thing: 'improvement', improvement },
  };
}

/** What a play gives one tile, and whether one of the same kind gave it that already. */
export type GivenTo = {
  readonly tile: TileCoords;
  readonly yields: Partial<Resources>;
  readonly already: boolean;
};

/**
 * A card aimed at a tile tried there, paid for or not: the chronicle its effect leaves, and what the
 * play gives, read off the tile it leaves: there, the parts of what is newly on it; beside, the part
 * the new building's kind gives each tile `beside` reads; nothing to a tile given nothing.
 */
export function triedAt(
  catalogue: Catalogue,
  chronicle: Chronicle,
  aim: Aim & { readonly aim: 'tile' },
  at: TileCoords,
  beside: TilesBeside,
): { readonly chronicle: Chronicle; readonly gives: GivenTo[] } {
  const played = aim.effect(catalogue, chronicle, at).chronicle;
  const was = tileAt(chronicle.tiles, at);
  const left = tileAt(played.tiles, at);
  if (was === undefined || left === undefined) return { chronicle: played, gives: [] };
  const building = left.building === was.building ? undefined : left.building;
  const placed = left.improvements.filter((improvement) => !was.improvements.includes(improvement));
  const after: TilesBeside = (coord) => (sameTile(coord, at) ? left : beside(coord));

  const gives: GivenTo[] = [];
  const give = (tile: TileCoords, parts: readonly YieldPart[], already: boolean): void => {
    const yields = summed(parts.map((part) => part.yields));
    if (worthOf(yields) !== 0) gives.push({ tile: { q: tile.q, r: tile.r }, yields, already });
  };
  give(
    at,
    yieldParts(catalogue, played, left, after).filter(
      (part) =>
        (part.kind === 'building' && part.building === building) ||
        (part.kind === 'improvement' && placed.includes(part.improvement)),
    ),
    false,
  );
  const fromBuilding = (part: YieldPart): boolean =>
    part.kind === 'beside' && part.building === building;
  for (const coord of building === undefined ? [] : neighbours(at)) {
    const face = beside(coord);
    if (face === undefined) continue;
    const already = yieldParts(catalogue, chronicle, face, beside).some(fromBuilding);
    give(coord, yieldParts(catalogue, played, face, after).filter(fromBuilding), already);
  }
  return { chronicle: played, gives };
}

/**
 * How a card settles the city section's building, aimed at a tile its own reasons admit: what
 * `readied` lands on the tile first, where it is handed, then the settle there.
 */
export function settlesCity(
  refuses: Extract<Aim, { readonly aim: 'tile' }>['refuses'],
  readied?: (catalogue: Catalogue, paid: Chronicle, at: TileCoords) => Landed,
): Aim & { readonly aim: 'tile' } {
  return {
    aim: 'tile',
    refuses,
    effect: (catalogue, paid, at) =>
      readied === undefined
        ? settled(catalogue, paid, at)
        : followed(readied(catalogue, paid, at), (left) => settled(catalogue, left, at)),
    places: { thing: 'city' },
  };
}

/**
 * The settle of the city section the chronicle carries: its building in the tile's slot, the city
 * holding that tile alone with one population on it and the section's idle besides, and then the
 * city standing on the tile from now on.
 */
function settled(catalogue: Catalogue, paid: Chronicle, at: TileCoords): Landed {
  const city = { q: at.q, r: at.r };
  const key = tileKey(city);
  const alone = (tiles: readonly TileCoords[]): boolean =>
    tiles.length === 1 && tileKey(tiles[0]) === key;
  const population = 1 + paid.citySection.idle;
  let landing = built(catalogue, paid, city, paid.citySection.building);
  landing = followed(landing, (left) =>
    alone(left.held)
      ? unchanged(left)
      : landedAs(changeOn('held', city, { ...left, held: [city] }, left)),
  );
  landing = followed(landing, (left) =>
    left.population === population
      ? unchanged(left)
      : landedAs(change('population', { ...left, population }, left)),
  );
  landing = followed(landing, (left) =>
    alone(left.assigned)
      ? unchanged(left)
      : landedAs(changeOn('assigned', city, { ...left, assigned: [city] }, left)),
  );
  return followed(landing, (left) =>
    left.city !== undefined && tileKey(left.city) === key
      ? unchanged(left)
      : landedAs(changeOn('settled', city, { ...left, city }, left)),
  );
}

/** The building filling the building slot of a tile. */
export function built(
  catalogue: Catalogue,
  paid: Chronicle,
  at: TileCoords,
  building: string,
  cause?: NeutralFallCause,
): Landed {
  buildingKind(catalogue, building);
  return retiled(paid, at, (tile) => withBuilding(catalogue, paid, tile, building), cause);
}

/** The tile with the building in its slot, the age's camp waiting from the chronicle's turn. */
export function withBuilding(
  catalogue: Catalogue,
  chronicle: Pick<Chronicle, 'age' | 'turn'>,
  tile: Tile,
  building: string,
): Tile {
  return building === ageOf(catalogue, chronicle.age).camp.building
    ? { ...tile, building, waitsFrom: chronicle.turn }
    : { ...tile, building, waitsFrom: undefined };
}

/** The improvement an improvement card places: the tile carries it from now on, and the worker stays put. */
export function improvementPlaced(
  catalogue: Catalogue,
  paid: Chronicle,
  at: TileCoords,
  improvement: string,
): Landed {
  improvementKind(catalogue, improvement);
  return retiled(paid, at, (tile) => ({
    ...tile,
    improvements: [...tile.improvements, improvement],
  }));
}

/**
 * A tile whose terrain or feature has just changed, keeping every layer whose kind names its terrain
 * and, where the kind names features, one of them it carries; every other layer is removed.
 */
function relayered(catalogue: Catalogue, tile: Tile): Tile {
  const keeps = ({ terrains, features }: LayerKind): boolean =>
    terrains.includes(tile.terrain) &&
    (features === undefined || featureAmong(catalogue, tile, features) === undefined);
  const improvements = tile.improvements.filter((improvement) =>
    keeps(improvementKind(catalogue, improvement)),
  );
  if (tile.building === undefined || keeps(buildingKind(catalogue, tile.building))) {
    return { ...tile, improvements };
  }
  return { ...tile, improvements, building: undefined, waitsFrom: undefined };
}

/**
 * The feature placed on a tile: the tile carries it from now on, and every layer that goes with the
 * one it replaces is removed with it.
 */
export function featurePlaced(
  catalogue: Catalogue,
  paid: Chronicle,
  at: TileCoords,
  feature: FeatureId,
): Landed {
  featureKind(catalogue, feature);
  return retiled(paid, at, (tile) => relayered(catalogue, { ...tile, feature }));
}

/**
 * The feature removed from a tile with every layer that goes with it: the tile carries none from now
 * on, and nothing where it carried none.
 */
export function featureRemoved(catalogue: Catalogue, paid: Chronicle, at: TileCoords): Landed {
  if (tileAt(paid.tiles, at)?.feature === undefined) return unchanged(paid);
  return retiled(paid, at, (tile) => relayered(catalogue, { ...tile, feature: undefined }));
}

/**
 * The terrain a tile is terraformed into: its feature goes, and so does every layer that goes with
 * the old terrain or the feature, and a unit that cannot stand on it is killed. A city's tile, the
 * neutral's included, into a terrain its building does not stand on, is left as it stands.
 */
export function terraformed(
  catalogue: Catalogue,
  paid: Chronicle,
  at: TileCoords,
  to: string,
): Landed {
  terrainKind(catalogue, to);
  if (!reaches(catalogue, paid, at, to)) return unchanged(paid);
  const relaid = retiled(paid, at, (tile) =>
    relayered(catalogue, { ...tile, terrain: to, feature: undefined }),
  );
  const killedOff = (left: Chronicle): Landed => {
    const standing = unitAt(left.units, at);
    if (
      standing === undefined ||
      standsOn(catalogue, standing.stats, standing.embarked, tileAt(left.tiles, at))
    ) {
      return unchanged(left);
    }
    const units = killed(left.units, standing);
    return followed(landedAs(changeOn('killed', at, { ...left, units }, left)), killedOff);
  };
  return followed(relaid, killedOff);
}

/**
 * The move points an instant refreshes, on the unit standing on the tile it was aimed at and the unit
 * carrying it, and nothing where they were already full.
 */
export function refreshed(paid: Chronicle, at: TileCoords): Landed {
  const marching = unitAt(paid.units, at);
  if (marching === undefined || marching.movePoints === marching.stats.move) {
    return unchanged(paid);
  }
  return landedAs(
    changeOn(
      'refreshed',
      at,
      {
        ...paid,
        units: paid.units.map((unit) =>
          unit.id === marching.id ? changedWithCarrier(unit, refreshedMovePoints) : unit,
        ),
      },
      paid,
    ),
  );
}

/**
 * The unit standing on the tile, whatever its faction, healed to its full health, and nothing where
 * none stands there or its health is not below full.
 */
export function healed(catalogue: Catalogue, paid: Chronicle, at: TileCoords): Landed {
  const hurt = unitAt(paid.units, at);
  if (hurt === undefined) return unchanged(paid);
  const health = fullHealth(catalogue, hurt.stats);
  if (hurt.stats.health >= health) return unchanged(paid);
  return landedAs(
    changeOn(
      'healed',
      at,
      {
        ...paid,
        units: paid.units.map((unit) =>
          unit.id === hurt.id ? { ...unit, stats: { ...unit.stats, health } } : unit,
        ),
      },
      paid,
    ),
  );
}

/**
 * The hand's cards of those keys gone to the discard pile, in hand order, and nothing where no key
 * is named; a key the hand does not hold is a `runtime-error` and discards nothing.
 */
export function discarded(chronicle: Chronicle, keys: readonly number[]): Landed {
  if (keys.length === 0) return unchanged(chronicle);
  if (keys.some((key) => cardKeyed(chronicle.hand, key) === undefined)) {
    return landedAs(change('runtime-error', chronicle, chronicle));
  }
  const leaving = chronicle.hand.filter(({ key }) => keys.includes(key));
  return landedAs(
    change(
      'discarded',
      {
        ...chronicle,
        hand: chronicle.hand.filter(({ key }) => !keys.includes(key)),
        discardPile: [...chronicle.discardPile, ...leaving],
      },
      chronicle,
    ),
  );
}

/** The resources gained into the city's stock, and nothing where it gains none. */
export function gained(paid: Chronicle, gain: Partial<Resources>): Landed {
  if (costsOf(gain).length === 0) return unchanged(paid);
  const resources = { ...paid.resources };
  for (const resource of RESOURCES) resources[resource] += gain[resource] ?? 0;
  return landedAs(change('stock', { ...paid, resources }, paid));
}

/**
 * A draw pile short of `count` cards with the discard pile shuffled in under what it still holds:
 * the one `shuffled`, and nothing where the draw pile holds that many or the discard pile none.
 */
export function refilled(chronicle: Chronicle, count: number): Landed {
  if (chronicle.drawPile.length >= count || chronicle.discardPile.length === 0) {
    return unchanged(chronicle);
  }
  const shuffled = shuffle(chronicle.rng, chronicle.discardPile);
  return landedAs(
    change(
      'shuffled',
      {
        ...chronicle,
        rng: shuffled.rng,
        drawPile: [...chronicle.drawPile, ...shuffled.items],
        discardPile: [],
      },
      chronicle,
    ),
  );
}

/** A card's deal, and nothing for a card that deals none. */
export function cardDealOf(card: Card): CardDeal | undefined {
  const aim = aimOf(card);
  switch (aim.aim) {
    case 'none':
      return aim.deals;
    case 'tile':
    case 'unit':
    case 'hand':
      return undefined;
  }
}

/**
 * The card of the hand a card's deal standing names, and its deal; a card that deals nothing is
 * refused.
 */
export function dealingCardAndDeal(
  catalogue: Catalogue,
  chronicle: Chronicle,
  deal: Extract<Deal, { readonly of: 'card' }>,
): { readonly card: ChronicleCard; readonly dealing: CardDeal } {
  const card = dealingCard(chronicle, deal);
  const dealing = cardDealOf(cardOf(catalogue, card.id));
  if (dealing === undefined)
    refuse(catalogue, `the card ${card.id} stands a deal and deals nothing`);
  return { card, dealing };
}

/**
 * The cards a card's deal standing deals, as the pile it deals off holds them, in the order dealt. A
 * key that pile does not hold throws.
 */
export function dealtCards(
  catalogue: Catalogue,
  chronicle: Chronicle,
  deal: Extract<Deal, { readonly of: 'card' }>,
): ChronicleCard[] {
  const pile = dealingCardAndDeal(catalogue, chronicle, deal).dealing.pile(chronicle);
  return deal.dealt.map((key) => {
    const card = cardKeyed(pile, key);
    if (card === undefined) {
      throw new Error(`a deal named the key ${key}, which the pile it deals off did not hold`);
    }
    return card;
  });
}

/**
 * How a card deals the top `count` cards of the draw pile and the player draws the one chosen, the
 * others shuffled back into it: blocked while the draw pile and the discard pile are both empty, it
 * refills a draw pile short of `count` before it deals.
 */
export function drawsOneOfTheTop(count: number): Aim & { readonly aim: 'none' } {
  if (!Number.isInteger(count) || count < 1) {
    throw new Error(`a card deals a whole number of cards, one at least, not ${count}`);
  }
  return {
    aim: 'none',
    blocked: (_catalogue, chronicle) =>
      chronicle.drawPile.length === 0 && chronicle.discardPile.length === 0 ? ['no-card'] : [],
    effect: (_catalogue, paid) => refilled(paid, count),
    deals: {
      pile: ({ drawPile }) => drawPile,
      dealt: (_catalogue, chronicle) => chronicle.drawPile.slice(0, count).map(({ key }) => key),
      takes: (_catalogue, chronicle, key) => followed(drawnKeyed(chronicle, key), drawPileShuffled),
    },
  };
}

/**
 * How a card deals every card of the exhaust pile, in the pile's order, and the one chosen is put on
 * top of the draw pile, the others staying exhausted: blocked while the exhaust pile is empty.
 */
export function putsOneExhaustedOnTop(): Aim & { readonly aim: 'none' } {
  return {
    aim: 'none',
    blocked: (_catalogue, chronicle) =>
      chronicle.exhaustPile.length === 0 ? ['no-exhausted-card'] : [],
    effect: (_catalogue, paid) => unchanged(paid),
    deals: {
      pile: ({ exhaustPile }) => exhaustPile,
      dealt: (_catalogue, chronicle) => chronicle.exhaustPile.map(({ key }) => key),
      takes: (_catalogue, chronicle, key) => putOnDrawPile(chronicle, key),
    },
  };
}

/**
 * The card of the exhaust pile carrying the key put on top of the draw pile: the one `put`; a key the
 * exhaust pile does not hold is a `runtime-error` and puts nothing.
 */
function putOnDrawPile(chronicle: Chronicle, key: number): Landed {
  const card = cardKeyed(chronicle.exhaustPile, key);
  if (card === undefined) return landedAs(change('runtime-error', chronicle, chronicle));
  return landedAs(
    change(
      'put',
      {
        ...chronicle,
        drawPile: [card, ...chronicle.drawPile],
        exhaustPile: chronicle.exhaustPile.filter((other) => other.key !== key),
      },
      chronicle,
    ),
  );
}

/**
 * The card of the draw pile carrying the key drawn into the hand: the one `drawn`; a key the draw pile
 * does not hold is a `runtime-error` and draws nothing.
 */
function drawnKeyed(chronicle: Chronicle, key: number): Landed {
  const card = cardKeyed(chronicle.drawPile, key);
  if (card === undefined) return landedAs(change('runtime-error', chronicle, chronicle));
  return landedAs(
    change(
      'drawn',
      {
        ...chronicle,
        hand: [...chronicle.hand, card],
        drawPile: chronicle.drawPile.filter((other) => other.key !== key),
      },
      chronicle,
    ),
  );
}

/** The draw pile shuffled whole: the one `shuffled`, and nothing where it holds fewer than two cards. */
function drawPileShuffled(chronicle: Chronicle): Landed {
  if (chronicle.drawPile.length < 2) return unchanged(chronicle);
  const shuffled = shuffle(chronicle.rng, chronicle.drawPile);
  return landedAs(
    change('shuffled', { ...chronicle, rng: shuffled.rng, drawPile: shuffled.items }, chronicle),
  );
}
