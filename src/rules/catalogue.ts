import { dealtBiomes, discTiles, distance, sharedBiomes, type Tile, type TileCoords } from './map';
import {
  biomeKind,
  buildingKind,
  entryOf,
  featureKind,
  improvementKind,
  type LayerKind,
  type MapContent,
  type MapRegion,
  neutralBuilding,
  refuse,
  terrainKind,
} from './map-kinds';
import { RESOURCES, type Resources } from './resources';
import type { Rng } from './rng';
import { changeOn, type Landed, landedAs, type Stage } from './stages';
import {
  type Block,
  type CardId,
  type Chronicle,
  type ChronicleCard,
  type ChroniclePiles,
  type CityFaction,
  type CitySection,
  type Cost,
  type Counters,
  costsOf,
  type MadeCard,
  type Rewards,
  type Tally,
  type TileBlock,
} from './state';
import { type Landing, LEAST_STATS, standsOn, type Unit, type UnitStats } from './units';
import type { YieldRule } from './yields';

/**
 * What a unit does by its script in the enemy phase, asked of it as the phase stands it: one unit at
 * a time, its move, then its step or an act for each of its action, each asked again on the
 * chronicle the last answer left.
 */
export type UnitScript = {
  /**
   * The landing it moves to, out of the tiles its move points reach and the one it already stands
   * on, which costs it nothing; the tile beside the landing it then embarks or disembarks onto, if
   * any; and the chronicle's generator as its draws leave it.
   */
  moveTo(
    catalogue: Catalogue,
    chronicle: Chronicle,
    unit: Unit,
  ): { readonly landing: Landing; readonly step?: TileCoords; readonly rng: Rng };
  /** What it does with one of its action now. */
  acts(catalogue: Catalogue, chronicle: Chronicle, unit: Unit): ScriptAct;
};

/** What the neutral chooses where the enemy phase says the neutral acts, asked on the chronicle as it stands. */
export type NeutralScript = {
  /** The tile its city claims, out of those offered: the tiles it may claim, never none. */
  claims(catalogue: Catalogue, chronicle: Chronicle, offered: readonly TileCoords[]): TileCoords;
  /** The tiles its population works, out of those its city holds, each once and no more than its population. */
  assigns(
    catalogue: Catalogue,
    chronicle: Chronicle,
    held: readonly TileCoords[],
  ): readonly TileCoords[];
  /** The unit card it enters a unit through, out of those its ratio names, and none for no unit. */
  enters(
    catalogue: Catalogue,
    chronicle: Chronicle,
    ratio: readonly UnitShare[],
  ): CardId | undefined;
};

/** One kind of the neutral's units: the unit card that enters it, the kind, and its share of the ratio. */
export type UnitShare = { readonly card: CardId; readonly kind: string; readonly share: number };

/** The scripts the neutral's content names, the rules reading both: the one its wave counts, and the one it sends. */
export type NeutralUnitScript = 'guard' | 'wave';

/** What the neutral's workers build: the script they carry, and the cards they play. */
export type NeutralWorkers = { readonly script: string; readonly cards: readonly CardId[] };

/**
 * The neutral an age names: the kinds of its opening enter in their order, a neutral naming no wave
 * sends none, and its workers are named where its ratio keeps a worker kind and nowhere else.
 */
export type Neutral = {
  readonly building: string;
  readonly script: NeutralScript;
  readonly scripts: Readonly<Record<NeutralUnitScript, string>>;
  readonly opening: readonly string[];
  readonly ratio: readonly UnitShare[];
  readonly wave?: Wave;
  readonly workers?: NeutralWorkers;
  readonly rewards: Rewards;
};

/** The first worker kind the neutral's ratio names, and nothing where it names none. */
export function neutralWorkerKind(catalogue: Catalogue, neutral: Neutral): string | undefined {
  return neutral.ratio.find(({ kind }) => unitKind(catalogue, kind).worker)?.kind;
}

/**
 * The script a unit of the neutral's of the kind enters with: a worker its workers', any other kind
 * its guard's. A worker kind of a neutral naming no workers is refused.
 */
export function neutralScriptOf(catalogue: Catalogue, neutral: Neutral, kind: string): string {
  if (!unitKind(catalogue, kind).worker) return neutral.scripts.guard;
  if (neutral.workers === undefined)
    refuse(catalogue, `the neutral enters ${kind} and names no workers`);
  return neutral.workers.script;
}

/**
 * What a unit acting by its script spends one of its action on: an attack on a unit, a prepare on its
 * tile, a card played through it on a tile, or nothing.
 */
export type ScriptAct =
  | { readonly act: 'attack'; readonly target: Unit }
  | { readonly act: 'prepare' }
  | { readonly act: 'play'; readonly card: CardId; readonly tile: TileCoords }
  | { readonly act: 'none' };

/**
 * What a card is played at, and what it does with what it was played at. An aim of `none` lands
 * whole, and names what blocks it where the map or the city can hold it up; a `tile` aim names what
 * blocks it before any tile is read, for the city named, answers the first reason it refuses a tile
 * for and nothing at all on one it admits, and hands its effect the tile that was chosen; a `unit`
 * aim is the same over the tiles a unit of the player's stands on, which it is asked of before its
 * own reasons; a `hand` aim hands its effect where in the hand the card chosen lies on the chronicle
 * the card's cost is paid on, which the effect takes.
 */
export type Aim =
  | {
      readonly aim: 'none';
      readonly blocked?: (catalogue: Catalogue, chronicle: Chronicle) => Block[];
      readonly effect: (catalogue: Catalogue, paid: Chronicle) => Landed;
      /** The deal the card stands once its effect has landed, where it deals. */
      readonly deals?: CardDeal;
    }
  | {
      readonly aim: 'tile';
      /**
       * Played through the worker standing on the tile, whose action it spends: set by `throughWorker`
       * alone, which is what checks and spends that worker.
       */
      readonly worker?: true;
      /**
       * What the play places on the tile, and which: it must name what the effect places, so the
       * helper that writes the effect writes it.
       */
      readonly places?: Placing;
      readonly blocked?: (
        catalogue: Catalogue,
        chronicle: Chronicle,
        whose: CityFaction,
      ) => Block[];
      readonly refuses: (
        catalogue: Catalogue,
        chronicle: Chronicle,
        tile: Tile,
        whose: CityFaction,
      ) => TileBlock | undefined;
      readonly effect: (catalogue: Catalogue, paid: Chronicle, at: TileCoords) => Landed;
    }
  | {
      readonly aim: 'unit';
      readonly refuses: (
        catalogue: Catalogue,
        chronicle: Chronicle,
        tile: Tile,
      ) => TileBlock | undefined;
      readonly effect: (catalogue: Catalogue, paid: Chronicle, at: TileCoords) => Landed;
    }
  | {
      readonly aim: 'hand';
      readonly effect: (catalogue: Catalogue, paid: Chronicle, key: number) => Landed;
    };

/**
 * A card's deal: the pile it deals off; the cards of that pile it deals, by key, in the order dealt,
 * read on what its effect left; and what becomes of the card of the key chosen and of the others, on
 * the chronicle the card played left for its pile.
 */
export type CardDeal = {
  readonly pile: (piles: ChroniclePiles) => readonly ChronicleCard[];
  readonly dealt: (catalogue: Catalogue, chronicle: Chronicle) => readonly number[];
  readonly takes: (catalogue: Catalogue, chronicle: Chronicle, key: number) => Landed;
};

/**
 * The noun a card names — the unit it puts on the map, the building it builds — is named by its
 * effect and nowhere else. A settle card aimed at a tile is asked its own reasons only of a tile
 * already charted.
 */
export type Card = {
  readonly cost: Partial<Resources>;
  readonly counters?: Counters;
  readonly becomes?: CardId;
} & (
  | ({ readonly kind: 'settle' | 'building' | 'improvement' } & Aim)
  | ({ readonly kind: 'action' | 'instant' } & Keyword & Aim)
  | UnitCard
  | { readonly kind: 'hazard'; readonly strikes: Strike }
  | ({ readonly kind: 'trophy'; readonly influence: number } & Aim)
  | { readonly kind: 'challenge'; readonly influence: number; readonly strikes?: Strike }
);

/**
 * What a card does to the chronicle at the end of a turn it is still in the hand, reading its own
 * counters and setting them through `set`.
 */
export type Strike = (
  catalogue: Catalogue,
  chronicle: Chronicle,
  counter: Counter,
  set: CountersSet,
) => Landed;

/**
 * The striking card left in the hand carrying the values handed under the counters named, every
 * other as it carries it; a counter its content does not declare is refused.
 */
export type CountersSet = (chronicle: Chronicle, set: Counters) => Landed;

/** A card's strike, and nothing for a card carrying none or of a kind that never strikes. */
export function strikeOf(card: Card): Strike | undefined {
  switch (card.kind) {
    case 'hazard':
    case 'challenge':
      return card.strikes;
    case 'settle':
    case 'unit':
    case 'building':
    case 'improvement':
    case 'action':
    case 'instant':
    case 'trophy':
      return undefined;
  }
}

/**
 * What a unit card is past its cost: how it enters its unit, on its city's tile or, for a kind that
 * stands on the water alone, at the tile it is aimed at.
 */
export type UnitCard = { readonly kind: 'unit' } & (UnitEntry | AimedUnitEntry);

/**
 * How a unit card enters its unit on the tile of the city named: what blocks it there, and its effect
 * on the chronicle that city has paid the card's cost on.
 */
export type UnitEntry = {
  readonly aim?: never;
  readonly blocked: (catalogue: Catalogue, chronicle: Chronicle, whose: CityFaction) => Block[];
  readonly effect: (catalogue: Catalogue, paid: Chronicle, whose: CityFaction) => Landed;
  /**
   * The unit the play places: it must name the kind the effect enters, so the helper that writes the
   * effect writes it.
   */
  readonly places: UnitPlacing;
};

/** How a unit card enters its unit at the tile it is aimed at, the unit it places named. */
export type AimedUnitEntry = Extract<Aim, { readonly aim: 'tile' }> & {
  readonly places: UnitPlacing;
};

/** The keyword a card of the kinds that carry one declares, exhaust or banish, or neither. */
type Keyword =
  | { readonly exhaust?: true; readonly banish?: never }
  | { readonly banish?: true; readonly exhaust?: never };

/** The keyword a card carries, and nothing for one carrying neither or of a kind that carries none. */
export function keywordOf(card: Card): 'exhaust' | 'banish' | undefined {
  switch (card.kind) {
    case 'action':
    case 'instant':
      if (card.exhaust === true) return 'exhaust';
      return card.banish === true ? 'banish' : undefined;
    case 'settle':
    case 'unit':
    case 'building':
    case 'improvement':
    case 'hazard':
    case 'trophy':
    case 'challenge':
      return undefined;
  }
}

/** A card of either influence kind. */
export type InfluenceCard = Extract<Card, { readonly kind: 'trophy' | 'challenge' }>;

/** The card as an influence card, and nothing for a card of any other kind. */
export function influenceCardOf(card: Card): InfluenceCard | undefined {
  switch (card.kind) {
    case 'trophy':
    case 'challenge':
      return card;
    case 'settle':
    case 'unit':
    case 'building':
    case 'improvement':
    case 'action':
    case 'instant':
    case 'hazard':
      return undefined;
  }
}

/** The influence a card of either influence kind gains at the ending, and nothing for any other card. */
export function influenceOf(card: Card): number | undefined {
  return influenceCardOf(card)?.influence;
}

/** What a card's play can place: a unit, a building or an improvement. */
type PlacedThing = 'unit' | 'building' | 'improvement';

/** A unit a card's play places, of that kind. */
export type UnitPlacing = { readonly thing: 'unit'; readonly unit: string };

/**
 * What a card's play places, and which: a unit of that kind; a building of that kind, built over the
 * one `over` names where it names one; the city section's building, which the chronicle names; or an
 * improvement of that kind.
 */
export type Placing =
  | UnitPlacing
  | { readonly thing: 'building'; readonly building: string; readonly over?: string }
  | { readonly thing: 'city' }
  | { readonly thing: 'improvement'; readonly improvement: string };

/** What a card's play places, and which, and nothing for a card whose play places none. */
export function placingOf(card: Card): Placing | undefined {
  switch (card.kind) {
    case 'unit':
      return card.places;
    case 'settle':
    case 'building':
    case 'improvement':
    case 'action':
    case 'instant':
    case 'trophy':
      return card.aim === 'tile' ? card.places : undefined;
    case 'hazard':
    case 'challenge':
      return undefined;
  }
}

/** A placing whose kinds the content holds; one naming a kind it does not hold is refused. */
function placingHeld(content: Catalogue, placing: Placing | undefined): void {
  if (placing === undefined) return;
  switch (placing.thing) {
    case 'unit':
      unitKind(content, placing.unit);
      return;
    case 'building':
      buildingKind(content, placing.building);
      if (placing.over !== undefined) buildingKind(content, placing.over);
      return;
    case 'city':
      return;
    case 'improvement':
      improvementKind(content, placing.improvement);
      return;
  }
}

/** What a placing places: the city section's building being a building. */
function placedThingOf(placing: Placing): PlacedThing {
  switch (placing.thing) {
    case 'unit':
    case 'building':
    case 'improvement':
      return placing.thing;
    case 'city':
      return 'building';
  }
}

/** Whether what a play places lies on the tile's ground: a building or an improvement. */
export function placedOnGround(placing: Placing | undefined): boolean {
  if (placing === undefined) return false;
  switch (placedThingOf(placing)) {
    case 'building':
    case 'improvement':
      return true;
    case 'unit':
      return false;
  }
}

/** A card's counters read by name. */
export type Counter = (name: string) => number;

/** How a card the player picks a tile for is played: what the hand aims and the map lights for. */
export type AimedCard = Extract<Aim, { readonly aim: 'tile' | 'unit' }>;

/** Whose action a card aimed so goes to: the worker standing on the tile it is aimed at, or no unit's. */
export function actionGoesTo(aim: Aim): 'worker' | 'none' {
  switch (aim.aim) {
    case 'tile':
      return aim.worker === true ? 'worker' : 'none';
    case 'none':
    case 'unit':
    case 'hand':
      return 'none';
  }
}

/** The aim of a card played through the worker standing on its tile, and nothing for any other card. */
export function workerAim(card: Card): Extract<Aim, { readonly aim: 'tile' }> | undefined {
  switch (card.kind) {
    case 'settle':
    case 'building':
    case 'improvement':
    case 'action':
    case 'instant':
    case 'trophy':
      return card.aim === 'tile' && actionGoesTo(card) === 'worker' ? card : undefined;
    case 'unit':
    case 'hazard':
    case 'challenge':
      return undefined;
  }
}

/**
 * What keeps a card out of the kind it declares, and nothing where it stands under it: an improvement
 * is a card that places an improvement and a worker's action goes to, an action one a unit's action
 * goes to that places no improvement, and an instant one no unit's action goes to.
 */
function kindMisfit(card: Card): string | undefined {
  switch (card.kind) {
    case 'improvement':
      if (placingOf(card)?.thing !== 'improvement') return 'is an improvement that places none';
      return unitActs(card) ? undefined : "is an improvement no worker's action goes to";
    case 'action':
      if (!unitActs(card)) return "is an action no unit's action goes to";
      return placingOf(card)?.thing === 'improvement'
        ? 'is an action that places an improvement'
        : undefined;
    case 'instant':
      return unitActs(card) ? "is an instant a unit's action goes to" : undefined;
    case 'settle':
    case 'unit':
    case 'building':
    case 'hazard':
    case 'trophy':
    case 'challenge':
      return undefined;
  }
}

/**
 * What keeps a unit card's way of entering out of its unit's kind, and nothing where it fits: a kind
 * that stands on the water alone enters at the tile its card is aimed at, any other on its city's.
 */
function entryMisfit(content: Catalogue, card: UnitCard): string | undefined {
  const { unit } = card.places;
  const alone = standsOnWaterAlone(content, unit);
  switch (card.aim) {
    case 'tile':
      return alone
        ? undefined
        : `is aimed at a tile and enters ${unit}, which does not stand on the water alone`;
    case undefined:
      return alone
        ? `enters ${unit}, which stands on the water alone, on its city's tile`
        : undefined;
  }
}

/** Whether a unit's action goes to a card aimed so, whichever unit's it is. */
function unitActs(aim: Aim): boolean {
  switch (actionGoesTo(aim)) {
    case 'worker':
      return true;
    case 'none':
      return false;
  }
}

/**
 * One answer an event deals: its cost, flat or read off the chronicle, what blocks it there where it
 * names that, what its text reads, its cases where it declares them, and what it does to the
 * chronicle it lands on. A draw of its own steps the generator that chronicle carries.
 */
export type Answer = {
  readonly cost:
    | Partial<Resources>
    | ((catalogue: Catalogue, chronicle: Chronicle) => Partial<Resources>);
  readonly blocked?: (catalogue: Catalogue, chronicle: Chronicle) => Block[];
  readonly reads: (catalogue: Catalogue, chronicle: Chronicle) => Record<string, number>;
  readonly cases?: AnswerCases;
  readonly lands: (catalogue: Catalogue, chronicle: Chronicle) => Landed;
};

/** The cases an answer declares, and the one of them it names on the chronicle as it stands. */
export type AnswerCases = {
  readonly declared: readonly string[];
  readonly names: (catalogue: Catalogue, chronicle: Chronicle) => string;
};

/** An event: its answers, dealt in the order declared. */
export type ScheduledEvent = {
  readonly answers: Readonly<Record<string, Answer>>;
};

/**
 * A capstone: what it does on its turn and on every turn after, the numbers its text reads,
 * the rule it lays over every tile's yield from its landing on, its count read toward the need that
 * passes it, and whether one change, read on the chronicles before and after it, has failed it.
 */
export type Capstone = {
  readonly lands: (catalogue: Catalogue, chronicle: Chronicle) => Landed;
  readonly continues?: (catalogue: Catalogue, chronicle: Chronicle) => Landed;
  readonly reads?: (catalogue: Catalogue, chronicle: Chronicle) => Record<string, number>;
  readonly yieldRule?: YieldRule;
  readonly count: (catalogue: Catalogue, chronicle: Chronicle) => number;
  readonly need: number;
  readonly fails?: (catalogue: Catalogue, before: Chronicle, after: Chronicle) => boolean;
};

/** The scripts every camp names, the rules reading both: the one its wave counts, and the one it sends. */
export type CampScript = 'guard' | 'raider';

/** One row of a unit entry's table: a kind of unit, the script it enters with, and its weight. */
export type UnitEntryRow = {
  readonly kind: string;
  readonly script: string;
  readonly weight: number;
};

/** What a unit entry draws each enemy's row from, by the rows' weights. */
export type UnitEntryTable = readonly UnitEntryRow[];

/** The guards a camp or the neutral sends off together, once enough of its own stand ashore. */
export type Wave = {
  /** How many guards counted send it. */
  readonly gathered: number;
  /** How many of them leave. */
  readonly sent: number;
};

/** The least and the most a span of turns rolls, both ends included. */
export type Span = readonly [number, number];

/**
 * A region's schedule: how far apart its deals are due, the window its capstone's turn is rolled
 * from, its capstones by id, and every entry a deal is drawn from with its weight.
 */
export type Schedule = {
  readonly spacing: Span;
  readonly window: Span;
  readonly capstones: readonly string[];
  readonly entries: Readonly<Record<string, number>>;
};

/** A region of an age: the map it deals, and its schedule. */
export type Region = MapRegion & { readonly schedule: Schedule };

/**
 * A civilization: its city section, and its deck in two sections, its settle cards, in hand on the
 * settle phase behind the city section's card, and its cards, which the draw pile cycles.
 */
export type Civilization = {
  readonly city: CitySection;
  readonly settle: readonly string[];
  readonly cards: readonly string[];
};

/** What a camp is, what it enters, and what its capture gives. */
export type Camp = {
  /** The table the opening draws the enemy on each camp from. */
  readonly opening: UnitEntryTable;
  /** The table its roll draws from. */
  readonly roll: UnitEntryTable;
  readonly scripts: Readonly<Record<CampScript, string>>;
  readonly building: string;
  /**
   * Whether the camps are dealt across the water: on any land the centre is reached from over the
   * ground and the tiles embarked units enter together, and not only on ground the centre walks to.
   */
  readonly acrossWater?: boolean;
  /** The move its enemies have embarked: a camp naming none keeps its enemies ashore. */
  readonly embarkedMove?: number;
  readonly rewards: Rewards;
  /** The chance, at every enemy phase, that a camp standing enters one enemy of its roll. */
  readonly odds: number;
  /** The turns a camp waits before it rolls again. */
  readonly wait: number;
  readonly raidCampOdds: number;
  /** The wave it sends: a camp naming none sends none. */
  readonly wave?: Wave;
};

/** What a site is, and what its capture gives. */
export type Site = {
  readonly building: string;
  readonly rewards: Rewards;
};

/**
 * An achievement: its count on the chronicle and its tally toward its need, its technology, its
 * influence, the tally a command leaves one keeping a tally, read off the chronicle it started on, its
 * stages and the tally as it stood, and its subgoals by id, in the order it declares them.
 */
export type Achievement = {
  readonly count: (catalogue: Catalogue, chronicle: Chronicle, tally: Tally) => number;
  readonly need: number;
  readonly technology: string;
  readonly influence: number;
  readonly tallies?: (
    catalogue: Catalogue,
    started: Chronicle,
    stages: readonly Stage[],
    tally: Tally,
  ) => Tally;
  readonly subgoals?: Readonly<Record<string, Subgoal>>;
};

/** A subgoal: its count, its need and the tally it keeps, read as an achievement's are. */
export type Subgoal = Pick<Achievement, 'count' | 'need' | 'tallies'>;

/**
 * A technology: the technologies it needs, and what it unlocks — cards, each with the copies added
 * to the collection, at most one region, by its name in every age, and at most one city's building,
 * in place of the one it names.
 */
export type Technology = {
  readonly needs: readonly string[];
  readonly unlocks: {
    readonly cards: Readonly<Record<string, number>>;
    readonly region?: string;
    readonly city?: { readonly building: string; readonly replaces: string };
  };
};

/**
 * What an age owns: its camp, its neutral where it names one, its sites by key, its regions by key,
 * its achievements by key in order, the one of them that is its victory, and the base price of its
 * cards.
 */
export type Age = {
  readonly basePrice: number;
  readonly camp: Camp;
  readonly neutral?: Neutral;
  readonly sites: Readonly<Record<string, Site>>;
  readonly regions: Readonly<Record<string, Region>>;
  readonly achievements: Readonly<Record<string, Achievement>>;
  readonly victory: string;
};

/**
 * The content a chronicle is played on, every entry named by its key: the tables every age shares,
 * and the ages in the order of history.
 */
export type Catalogue = MapContent & {
  readonly units: Readonly<Record<string, UnitKind>>;
  readonly scripts: Readonly<Record<string, UnitScript>>;
  readonly cards: Readonly<Record<string, Card>>;
  readonly civilizations: Readonly<Record<string, Civilization>>;
  readonly events: Readonly<Record<string, ScheduledEvent>>;
  readonly capstones: Readonly<Record<string, Capstone>>;
  readonly technologies: Readonly<Record<string, Technology>>;
  readonly ages: Readonly<Record<string, Age>>;
  /** The age of every card of the cards table, by the card's id. */
  readonly cardAges: Readonly<Record<string, string>>;
};

/** The tables every age brings its content to. */
export type Tables = Omit<Catalogue, 'version' | 'ages' | 'cardAges'>;

/**
 * A unit kind: the stats a unit of it enters with, the bonus it carries, a kind naming none carrying
 * none, and whether it stands on the water alone.
 */
export type UnitKind = UnitStats & { readonly bonus?: number; readonly onWaterAlone?: true };

/** The steps past the centre part's reach within which no region keeps its camps. */
export const FIRST_STEPS = 2;

/** One age's content: its id, what it owns, and what it brings to the tables every age shares. */
export type Slice = {
  readonly id: string;
  readonly owns: Age;
  readonly brings: Partial<Tables>;
};

/**
 * The catalogue built from the slices, in the order of history: each table the union of what they
 * bring, each card of its slice's age, and the ages table what each owns under its id. An id two
 * slices bring to one table, and an age two slices name, are refused before it is validated.
 */
export function merged(version: string, slices: readonly Slice[]): Catalogue {
  const ages: Record<string, Age> = {};
  for (const { id, owns } of slices) {
    if (Object.hasOwn(ages, id)) refuse({ version }, `two slices name the age ${id}`);
    ages[id] = owns;
  }
  const union = <Table extends keyof Tables>(table: Table) => {
    const entries: Record<string, unknown> = {};
    const broughtBy: Record<string, string> = {};
    for (const { id: age, brings } of slices) {
      for (const [id, entry] of Object.entries(brings[table] ?? {})) {
        if (Object.hasOwn(broughtBy, id)) {
          refuse(
            { version },
            `the ages ${broughtBy[id]} and ${age} both bring ${id} to the ${table}`,
          );
        }
        broughtBy[id] = age;
        entries[id] = entry;
      }
    }
    return { entries: entries as Tables[Table], broughtBy };
  };
  const cards = union('cards');
  return catalogued({
    version,
    units: union('units').entries,
    scripts: union('scripts').entries,
    cards: cards.entries,
    civilizations: union('civilizations').entries,
    events: union('events').entries,
    capstones: union('capstones').entries,
    technologies: union('technologies').entries,
    terrains: union('terrains').entries,
    biomes: union('biomes').entries,
    buildings: union('buildings').entries,
    features: union('features').entries,
    improvements: union('improvements').entries,
    ages,
    cardAges: cards.broughtBy,
  });
}

export function catalogued(content: Catalogue): Catalogue {
  for (const [id, kind] of Object.entries(content.units)) {
    if (kind.type !== id) refuse(content, `the unit kind ${id} names itself ${kind.type}`);
    for (const [stat, least] of Object.entries(LEAST_STATS) as [
      keyof typeof LEAST_STATS,
      number,
    ][]) {
      const value = kind[stat];
      if (!Number.isInteger(value) || value < least) {
        refuse(content, `the unit kind ${id} has a ${stat} of ${value}`);
      }
    }
    if (kind.bonus !== undefined && (!Number.isInteger(kind.bonus) || kind.bonus < 1)) {
      refuse(content, `the unit kind ${id} carries a bonus of ${kind.bonus}`);
    }
  }
  for (const [id, terrain] of Object.entries(content.terrains)) {
    for (const [noun, cost] of [
      ['a movement cost', terrain.movementCost],
      ['an embarked movement cost', terrain.embarkedMovementCost],
    ] as const) {
      if (cost !== undefined && cost < 1)
        refuse(content, `the terrain ${id} names ${noun} of ${cost}`);
    }
  }
  for (const [id, biome] of Object.entries(content.biomes)) {
    terrainKind(content, biome.origin);
    for (const terrain of Object.keys(biome.interior)) terrainKind(content, terrain);
    for (const terrain of Object.keys(biome.rim)) terrainKind(content, terrain);
    if (biome.rimWidths.length === 0) refuse(content, `the biome ${id} rolls no rim width`);
    switch (biome.growth.kind) {
      case 'weight':
        if (biome.growth.weight <= 0) {
          refuse(content, `the biome ${id} grows at a growth weight of ${biome.growth.weight}`);
        }
        break;
      case 'size':
        if (!Number.isInteger(biome.growth.size) || biome.growth.size < 1) {
          refuse(content, `the biome ${id} is dealt to a size of ${biome.growth.size}`);
        }
        break;
    }
  }
  for (const feature of Object.values(content.features)) terrainKind(content, feature.terrain);
  for (const layer of [
    ...Object.values(content.buildings),
    ...Object.values(content.improvements),
  ]) {
    for (const terrain of layer.terrains) terrainKind(content, terrain);
  }
  for (const [id, { givesBeside, upkeep }] of Object.entries(content.buildings)) {
    if (givesBeside !== undefined) terrainKind(content, givesBeside.terrain);
    for (const resource of RESOURCES) {
      const amount = upkeep?.[resource];
      if (amount !== undefined && amount <= 0) {
        refuse(content, `the building ${id} takes an upkeep of ${amount} ${resource}`);
      }
    }
  }
  for (const [noun, table] of [
    ['building', content.buildings],
    ['improvement', content.improvements],
  ] as const) {
    for (const [id, layer] of Object.entries(table)) {
      if (layer.terrains.length === 0) refuse(content, `the ${noun} ${id} names no terrain`);
      if (layer.features?.length === 0) {
        refuse(content, `the ${noun} ${id} names a feature list holding none`);
      }
      for (const feature of layer.features ?? []) {
        const { terrain } = featureKind(content, feature);
        if (!layer.terrains.includes(terrain)) {
          refuse(
            content,
            `the ${noun} ${id} names the feature ${feature}, which lies on ${terrain}, a terrain it does not name`,
          );
        }
      }
    }
  }
  const ages = Object.entries(content.ages);
  if (ages.length === 0) refuse(content, 'no age is held');
  for (const [id, age] of ages) ageHeld(content, id, age);
  treeHeld(content);
  for (const [id, card] of Object.entries(content.cards)) {
    if (!Object.hasOwn(content.cardAges, id)) refuse(content, `the card ${id} is of no age`);
    ageOf(content, content.cardAges[id]);
    const misfit = kindMisfit(card);
    if (misfit !== undefined) refuse(content, `the card ${id} ${misfit}`);
    placingHeld(content, placingOf(card));
    if (card.kind === 'unit') {
      const entry = entryMisfit(content, card);
      if (entry !== undefined) refuse(content, `the unit card ${id} ${entry}`);
    }
    const influence = influenceOf(card);
    if (influence !== undefined && (!Number.isInteger(influence) || influence < 0)) {
      refuse(content, `the ${card.kind} ${id} gains ${influence} influence`);
    }
    if (keywordOf(card) === 'exhaust') {
      const unheld = heldByNoDeck(content, id);
      if (unheld !== undefined) refuse(content, `${unheld} carries exhaust`);
    }
  }
  for (const id of Object.keys(content.cardAges)) cardOf(content, id);
  for (const { becomes } of Object.values(content.cards)) {
    if (becomes !== undefined) cardOf(content, becomes);
  }
  for (const [id, civilization] of Object.entries(content.civilizations)) {
    const misfit = civilizationMisfit(content, civilization, `the civilization ${id}`);
    if (misfit !== undefined) refuse(content, misfit);
  }

  const dealtBy = new Map<string, string>();
  for (const [id, event] of Object.entries(content.events)) {
    for (const [answer, { cases }] of Object.entries(event.answers)) {
      const other = dealtBy.get(answer);
      if (other !== undefined) {
        refuse(content, `the answer ${answer} is dealt by both ${other} and ${id}`);
      }
      dealtBy.set(answer, id);
      if (cases === undefined) continue;
      if (cases.declared.length === 0) refuse(content, `the answer ${answer} declares no case`);
      for (const [at, declared] of cases.declared.entries()) {
        if (cases.declared.indexOf(declared) !== at) {
          refuse(content, `the answer ${answer} declares the case ${declared} twice`);
        }
      }
    }
    const free = Object.values(event.answers).some(
      ({ cost, blocked }) => blocked === undefined && freeWhateverTheChronicle(cost),
    );
    if (!free) {
      refuse(content, `the event ${id} deals no answer costing no stock and blocked by nothing`);
    }
  }
  for (const [id, { need }] of Object.entries(content.capstones)) {
    needHeld(content, `the capstone ${id}`, need);
  }
  return content;
}

/** A count's need, refused unless it is a whole number of one or more. */
function needHeld(content: Catalogue, owner: string, need: number): void {
  if (!Number.isInteger(need) || need < 1) refuse(content, `${owner} needs a count of ${need}`);
}

/**
 * A unit entry's table, checked against the tables of the catalogue holding it, its owner named in
 * the refusal: a table holding no row, a kind or a script the catalogue does not hold, and a weight
 * not above nought are refused.
 */
export function unitEntryTableHeld(content: Catalogue, table: UnitEntryTable, owner: string): void {
  if (table.length === 0) refuse(content, `${owner} holds no row`);
  for (const { kind, script, weight } of table) {
    unitKind(content, kind);
    unitScript(content, script);
    if (!(weight > 0)) {
      refuse(content, `${owner} enters ${kind} as ${script} at a weight of ${weight}`);
    }
  }
}

/** A region's schedule, checked against the tables of the catalogue holding it. */
function scheduleHeld(content: Catalogue, region: string, schedule: Schedule): void {
  const { spacing, window, capstones, entries } = schedule;
  if (Object.keys(entries).length === 0) {
    refuse(content, `the region ${region}'s schedule deals no event`);
  }
  for (const [entry, weight] of Object.entries(entries)) {
    const answers = Object.keys(eventOf(content, entry).answers).length;
    if (answers < 2) {
      refuse(content, `the region ${region}'s schedule deals ${entry}, which deals ${answers}`);
    }
    if (!(weight > 0)) {
      refuse(content, `the region ${region}'s schedule deals ${entry} at a weight of ${weight}`);
    }
  }
  if (capstones.length === 0) refuse(content, `the region ${region}'s schedule names no capstone`);
  for (const [at, capstone] of capstones.entries()) {
    capstoneOf(content, capstone);
    if (capstones.indexOf(capstone) !== at) {
      refuse(content, `the region ${region}'s schedule names the capstone ${capstone} twice`);
    }
  }
  for (const [least, most] of [spacing, window]) {
    if (least < 1 || most < least) {
      refuse(content, `the region ${region}'s schedule rolls a span from ${least} to ${most}`);
    }
  }
}

/** What one age owns, checked against the tables of the catalogue holding it. */
function ageHeld(content: Catalogue, id: string, age: Age): void {
  const { basePrice, camp, neutral, sites, regions } = age;
  if (!Number.isInteger(basePrice) || basePrice < 1) {
    refuse(content, `the age ${id} sets a base price of ${basePrice}`);
  }

  for (const [table, rows] of [
    ['opening', camp.opening],
    ['roll', camp.roll],
  ] as const) {
    const owner = `the age ${id}'s camp's ${table}`;
    unitEntryTableHeld(content, rows, owner);
    for (const { kind } of rows) {
      if (standsOnWaterAlone(content, kind)) {
        refuse(content, `${owner} enters ${kind}, which stands on the water alone`);
      }
    }
  }
  for (const script of Object.values(camp.scripts)) unitScript(content, script);
  rewardsHeld(content, camp.rewards, `the age ${id}'s camp`);
  const { odds, wait, raidCampOdds, embarkedMove } = camp;
  if (!(odds >= 0 && odds <= 1)) refuse(content, `the age ${id}'s camp rolls at odds of ${odds}`);
  if (!Number.isInteger(wait) || wait < 0)
    refuse(content, `the age ${id}'s camp waits ${wait} turns`);
  if (!(raidCampOdds >= 0 && raidCampOdds <= 1)) {
    refuse(content, `a raid of the age ${id} enters through a camp at odds of ${raidCampOdds}`);
  }
  if (embarkedMove === undefined) {
    if (camp.acrossWater === true) {
      refuse(content, `the age ${id}'s camp is dealt across the water and names no embarked move`);
    }
  } else if (!Number.isInteger(embarkedMove) || embarkedMove < 1) {
    refuse(content, `the age ${id}'s camp names an embarked move of ${embarkedMove}`);
  }
  if (camp.wave !== undefined) waveHeld(content, camp.wave, `the age ${id}'s camp`);
  const campKind = buildingKind(content, camp.building);
  const campNames = groundNamed(campKind);
  if (campNames !== undefined) {
    refuse(content, `the age ${id}'s camp ${camp.building} names ${campNames}`);
  }
  for (const terrain of campKind.terrains) {
    const tile = { q: 0, r: 0, terrain, improvements: [] };
    if (!camp.opening.some(({ kind }) => standsOn(content, unitKind(content, kind), false, tile))) {
      refuse(content, `none of the kinds of the age ${id}'s camp's opening stands on ${terrain}`);
    }
  }

  const sitedBy = new Map<string, string>([[camp.building, 'camp']]);
  if (neutral !== undefined) {
    const { building, scripts, opening, ratio, wave, workers, rewards } = neutral;
    for (const script of Object.values(scripts)) unitScript(content, script);
    if (wave !== undefined) waveHeld(content, wave, `the age ${id}'s neutral`);
    rewardsHeld(content, rewards, `the age ${id}'s neutral`);
    if (ratio.length === 0) refuse(content, `the age ${id}'s neutral's ratio holds no row`);
    for (const { card, kind, share } of ratio) {
      unitCardOf(content, card);
      unitKind(content, kind);
      if (!Number.isInteger(share) || share < 1) {
        refuse(content, `the age ${id}'s neutral keeps ${kind} at a share of ${share}`);
      }
    }
    const workerKind = neutralWorkerKind(content, neutral);
    if (workers === undefined) {
      if (workerKind !== undefined) {
        refuse(
          content,
          `the age ${id}'s neutral keeps the worker kind ${workerKind} and names no workers`,
        );
      }
    } else {
      if (workerKind === undefined) {
        refuse(content, `the age ${id}'s neutral names workers and keeps no worker kind`);
      }
      unitScript(content, workers.script);
      if (workers.cards.length === 0)
        refuse(content, `the age ${id}'s neutral's workers play no card`);
      for (const card of workers.cards) {
        const aim = workerAim(cardOf(content, card));
        if (aim === undefined) {
          refuse(
            content,
            `the age ${id}'s neutral's workers play ${card}, which no worker's action goes to`,
          );
        }
        if (!placedOnGround(aim.places)) {
          refuse(
            content,
            `the age ${id}'s neutral's workers play ${card}, which places neither a building nor an improvement`,
          );
        }
      }
    }
    const neutralKind = buildingKind(content, building);
    const neutralNames = groundNamed(neutralKind);
    if (neutralNames !== undefined) {
      refuse(content, `the age ${id}'s neutral's city ${building} names ${neutralNames}`);
    }
    for (const terrain of neutralKind.terrains) {
      if (campKind.terrains.includes(terrain)) continue;
      refuse(content, `the age ${id}'s camp ${camp.building} does not stand on ${terrain}`);
    }
    for (const kind of opening) {
      if (standsOnWaterAlone(content, kind)) {
        refuse(
          content,
          `the age ${id}'s neutral opens with ${kind}, which stands on the water alone`,
        );
      }
      neutralScriptOf(content, neutral, kind);
    }
    const [first] = opening;
    if (first !== undefined) {
      for (const terrain of neutralKind.terrains) {
        const tile = { q: 0, r: 0, terrain, improvements: [] };
        if (standsOn(content, unitKind(content, first), false, tile)) continue;
        refuse(
          content,
          `the age ${id}'s neutral opens with ${first}, which does not stand on ${terrain}`,
        );
      }
    }
    const other = sitedBy.get(building);
    if (other !== undefined) {
      refuse(
        content,
        `the age ${id}'s ${other} and neutral's city are both the building ${building}`,
      );
    }
    sitedBy.set(building, "neutral's city");
  }
  for (const [site, { building, rewards }] of Object.entries(sites)) {
    const siteNames = groundNamed(buildingKind(content, building));
    if (siteNames !== undefined) {
      refuse(content, `the age ${id}'s site ${site} ${building} names ${siteNames}`);
    }
    const other = sitedBy.get(building);
    if (other !== undefined) {
      refuse(
        content,
        `the age ${id}'s ${other} and site ${site} are both the building ${building}`,
      );
    }
    sitedBy.set(building, `site ${site}`);
    rewardsHeld(content, rewards, `the age ${id}'s site ${site}`);
  }

  const held = Object.entries(regions);
  if (held.length === 0) refuse(content, `the age ${id} holds no region`);
  for (const [name, region] of held) {
    scheduleHeld(content, name, region.schedule);
    biomeKind(content, region.centreBiome);
    biomeKind(content, region.rivers.source);
    for (const { biome, keepsAwayFrom = [] } of region.biomeShares) {
      biomeKind(content, biome);
      for (const kind of keepsAwayFrom) biomeKind(content, kind);
      if (keepsAwayFrom.includes(biome)) {
        refuse(content, `the region ${name} keeps its share of ${biome} away from ${biome}`);
      }
    }
    for (const { feature } of region.featureShares) featureKind(content, feature);
    for (const [at, site] of region.sites.entries()) {
      entryOf(content, sites, site, `site of the age ${id}`);
      if (region.sites.indexOf(site) !== at) {
        refuse(content, `the region ${name} deals the site ${site} twice`);
      }
    }
    const shared = sharedBiomes(region).map(({ biome }) => biome);
    for (const { biome } of region.biomeShares) {
      if (!shared.includes(biome))
        refuse(content, `the region ${name} deals its share of ${biome} no biome`);
    }
    const dealt = dealtBiomes(region);
    const leftover = dealt.length - shared.length;
    if (biomeKind(content, region.centreBiome).growth.kind === 'size' && leftover > 0) {
      refuse(
        content,
        `the region ${name} leaves ${leftover} biomes over its shares, and its centre kind ${region.centreBiome} is dealt to a size`,
      );
    }
    let sized = 0;
    for (const kind of [region.centreBiome, ...dealt]) {
      const { growth } = biomeKind(content, kind);
      if (growth.kind === 'size') sized += growth.size;
    }
    if (sized >= discTiles(region.radius)) {
      refuse(
        content,
        `the region ${name} deals sized biomes of ${sized} tiles on a disc of ${discTiles(region.radius)}`,
      );
    }
    const reach = region.centre + FIRST_STEPS;
    if (region.campFromCentre <= reach) {
      refuse(
        content,
        `the region ${name} keeps its camps ${region.campFromCentre} from the centre, within the first steps' reach of ${reach}`,
      );
    }
    if (region.campFromCentre > region.radius) {
      refuse(
        content,
        `the region ${name} keeps its camps ${region.campFromCentre} from the centre, past the disc's radius of ${region.radius}`,
      );
    }
    if (region.siteFromCentre > region.radius) {
      refuse(
        content,
        `the region ${name} keeps its sites ${region.siteFromCentre} from the centre, past the disc's radius of ${region.radius}`,
      );
    }
    const band = region.neutralFromCentre;
    if (band === undefined) continue;
    neutralBuilding(content, age, `the age ${id}, whose region ${name} deals the neutral's city,`);
    if (band.least < reach) {
      refuse(
        content,
        `the region ${name} keeps the neutral's city ${band.least} from the centre, nearer than the first steps' edge at ${reach}`,
      );
    }
    if (band.least > region.radius || band.most > region.radius) {
      refuse(
        content,
        `the region ${name} keeps the neutral's city from ${band.least} to ${band.most} of the centre, past the disc's radius of ${region.radius}`,
      );
    }
    if (band.most < band.least) {
      refuse(
        content,
        `the region ${name} keeps the neutral's city from ${band.least} to ${band.most} of the centre`,
      );
    }
  }
}

/**
 * A capture's rewards, checked as its owner's: no reward at all, a card the catalogue does not hold,
 * and copies below one are refused.
 */
function rewardsHeld(content: Catalogue, rewards: Rewards, owner: string): void {
  const dealt = Object.entries(rewards);
  if (dealt.length === 0) refuse(content, `${owner} deals no reward`);
  for (const [card, copies] of dealt) {
    cardOf(content, card);
    if (!Number.isInteger(copies) || copies < 1) {
      refuse(content, `${owner} deals ${copies} copies of ${card}`);
    }
  }
}

/** A wave, checked as its owner's: a count gathered or sent below one, or more sent than gathered, is refused. */
function waveHeld(content: Catalogue, { gathered, sent }: Wave, owner: string): void {
  if (!Number.isInteger(gathered) || gathered < 1) {
    refuse(content, `${owner} sends a wave once ${gathered} have gathered`);
  }
  if (!Number.isInteger(sent) || sent < 1 || sent > gathered) {
    refuse(content, `${owner} sends ${sent} of ${gathered} gathered`);
  }
}

/**
 * The features or the river a building names, in a refusal's words, and nothing where it names
 * neither: the settle and the generator's placing never ask the ground a layer goes on, so a
 * building the settle or the generator places naming either is refused.
 */
function groundNamed({ features, river }: LayerKind): string | undefined {
  if (features !== undefined) return `the features ${features.join(', ')}`;
  return river === true ? 'the river' : undefined;
}

/** The technology tree, checked against the achievements every age owns. */
function treeHeld(content: Catalogue): void {
  const ownedBy = new Map<string, string>();
  const earnedBy = new Map<string, string>();
  /** Where the age of the achievement that earns a technology stands in the order of history. */
  const earnedIn = new Map<string, number>();
  /** The technology each age's victory earns, in the order of history. */
  const victories: string[] = [];
  const ages = Object.entries(content.ages);
  for (const [at, [age, { achievements, victory }]] of ages.entries()) {
    if (!Object.hasOwn(achievements, victory)) {
      refuse(content, `the age ${age} names the victory ${victory}, which it does not own`);
    }
    victories.push(achievements[victory].technology);
    for (const [id, { need, influence, technology, subgoals }] of Object.entries(achievements)) {
      const owner = ownedBy.get(id);
      if (owner !== undefined) refuse(content, `the ages ${owner} and ${age} both own ${id}`);
      ownedBy.set(id, age);
      needHeld(content, `the achievement ${id}`, need);
      if (subgoals !== undefined && Object.keys(subgoals).length === 0) {
        refuse(content, `the subgoals of the achievement ${id} hold no subgoal`);
      }
      for (const [subgoal, held] of Object.entries(subgoals ?? {})) {
        needHeld(content, `the subgoal ${subgoal} of the achievement ${id}`, held.need);
      }
      if (!Number.isInteger(influence) || influence < 0) {
        refuse(content, `the achievement ${id} pays ${influence} influence`);
      }
      technologyOf(content, technology);
      const earner = earnedBy.get(technology);
      if (earner !== undefined) {
        refuse(content, `the technology ${technology} is earned by both ${earner} and ${id}`);
      }
      earnedBy.set(technology, id);
      earnedIn.set(technology, at);
    }
  }

  const regionUnlockedBy = new Map<string, string>();
  const cityUnlockedBy = new Map<string, string>();
  const unlockedOnce = (
    unlockers: Map<string, string>,
    noun: 'region' | "city's building",
    unlocked: string,
    technology: string,
  ): void => {
    const other = unlockers.get(unlocked);
    if (other !== undefined) {
      refuse(content, `the ${noun} ${unlocked} is unlocked by both ${other} and ${technology}`);
    }
    unlockers.set(unlocked, technology);
  };
  const regionsHeld = new Set(ages.flatMap(([, { regions }]) => Object.keys(regions)));
  for (const [id, { needs, unlocks }] of Object.entries(content.technologies)) {
    if (!earnedBy.has(id)) refuse(content, `the technology ${id} is earned by no achievement`);
    for (const need of needs) technologyOf(content, need);
    for (const [card, copies] of Object.entries(unlocks.cards)) {
      const unheld = heldByNoDeck(content, card);
      if (unheld !== undefined) refuse(content, `the technology ${id} unlocks ${unheld}`);
      if (!Number.isInteger(copies) || copies < 1) {
        refuse(content, `the technology ${id} unlocks ${copies} copies of ${card}`);
      }
    }
    if (unlocks.region !== undefined) {
      if (!regionsHeld.has(unlocks.region)) {
        refuse(
          content,
          `the technology ${id} unlocks the region ${unlocks.region}, which no age holds`,
        );
      }
      unlockedOnce(regionUnlockedBy, 'region', unlocks.region, id);
    }
    if (unlocks.city !== undefined) {
      const { building, replaces } = unlocks.city;
      buildingKind(content, replaces);
      const cityNames = groundNamed(buildingKind(content, building));
      if (cityNames !== undefined) {
        refuse(
          content,
          `the technology ${id} unlocks the city's building ${building}, which names ${cityNames}`,
        );
      }
      unlockedOnce(cityUnlockedBy, "city's building", building, id);
    }
  }
  for (const [age, { regions }] of ages) {
    if (Object.keys(regions).every((region) => regionUnlockedBy.has(region))) {
      refuse(content, `the age ${age} holds no region reached from the first chronicle`);
    }
  }

  const settled = new Set<string>();
  const needed = (id: string, neededBy: readonly string[]): void => {
    if (settled.has(id)) return;
    if (neededBy.includes(id)) {
      const ring = [...neededBy.slice(neededBy.indexOf(id)), id].join(' needs ');
      refuse(content, `the technology ${id} needs itself: ${ring}`);
    }
    for (const need of technologyOf(content, id).needs) needed(need, [...neededBy, id]);
    settled.add(id);
  };
  for (const id of Object.keys(content.technologies)) needed(id, []);

  const placeOf = (id: string): number => {
    const at = earnedIn.get(id);
    if (at === undefined) refuse(content, `the technology ${id} is earned by no achievement`);
    return at;
  };
  for (const [id, { needs }] of Object.entries(content.technologies)) {
    const own = placeOf(id);
    const [age] = ages[own];
    for (const need of needs) {
      const later = placeOf(need);
      if (later > own) {
        refuse(
          content,
          `the technology ${id} of the age ${age} needs ${need} of the later age ${ages[later][0]}`,
        );
      }
      if (need === victories[own]) {
        refuse(
          content,
          `the technology ${id} of the age ${age} needs ${need}, the technology of its age's victory`,
        );
      }
    }
  }
}

function freeWhateverTheChronicle(cost: Answer['cost']): boolean {
  switch (typeof cost) {
    case 'function':
      return false;
    case 'object':
      return costsOf(cost).length === 0;
  }
}

/**
 * The stats a unit of that kind enters the map with, its bonus and whether it stands on the water
 * alone never among them; a kind the catalogue does not hold is refused.
 */
export function unitKind(catalogue: Catalogue, id: string): UnitStats {
  const {
    bonus: _bonus,
    onWaterAlone: _alone,
    ...stats
  } = entryOf(catalogue, catalogue.units, id, 'unit kind');
  return stats;
}

/** Whether a unit of that kind stands on the water alone; a kind the catalogue does not hold is refused. */
export function standsOnWaterAlone(catalogue: Catalogue, id: string): boolean {
  return entryOf(catalogue, catalogue.units, id, 'unit kind').onWaterAlone === true;
}

/** Whether a unit stands in a canoe: embarked, and of a kind that does not stand on the water alone. */
export function inCanoe(
  catalogue: Catalogue,
  { stats, embarked }: Pick<Unit, 'stats' | 'embarked'>,
): boolean {
  return embarked && !standsOnWaterAlone(catalogue, stats.type);
}

/**
 * Whether a unit of that kind entering stands on the tile: embarked on its kind's move where the kind
 * stands on the water alone, and ashore otherwise.
 */
export function standsOnEntering(
  catalogue: Catalogue,
  id: string,
  tile: Tile | undefined,
): boolean {
  return standsOn(catalogue, unitKind(catalogue, id), standsOnWaterAlone(catalogue, id), tile);
}

/** A unit's full health: its kind's, read off the catalogue by the type the unit carries. */
export function fullHealth(catalogue: Catalogue, stats: UnitStats): number {
  return unitKind(catalogue, stats.type).health;
}

/**
 * The bonus a unit's kind carries, read off the catalogue by the type the unit carries, and none
 * where its kind names none.
 */
export function bonusOf(catalogue: Catalogue, stats: UnitStats): number {
  return entryOf(catalogue, catalogue.units, stats.type, 'unit kind').bonus ?? 0;
}

/** The bonus a unit carries: that of every unit of its faction standing beside it, together. */
export function bonusCarried(
  catalogue: Catalogue,
  units: readonly Unit[],
  unit: Pick<Unit, 'faction' | 'tile'>,
): number {
  let carried = 0;
  for (const other of units) {
    if (other.faction !== unit.faction || distance(other.tile, unit.tile) !== 1) continue;
    carried += bonusOf(catalogue, other.stats);
  }
  return carried;
}

/** The damage a unit's attack removes: its own, and the bonus it carries. */
export function damageOf(
  catalogue: Catalogue,
  units: readonly Unit[],
  unit: Pick<Unit, 'stats' | 'faction' | 'tile'>,
): number {
  return unit.stats.damage + bonusCarried(catalogue, units, unit);
}

/** The script a unit acts by; a script the catalogue does not hold is refused. */
export function unitScript(catalogue: Catalogue, id: string): UnitScript {
  return entryOf(catalogue, catalogue.scripts, id, 'unit script');
}

/** The card an id names; a card the catalogue does not hold is refused. */
export function cardOf(catalogue: Catalogue, id: string): Card {
  return entryOf(catalogue, catalogue.cards, id, 'card');
}

/**
 * The unit card an id names, entering its unit on its city's tile; a card the catalogue does not
 * hold, one of another kind, and one aimed at a tile are refused.
 */
export function unitCardOf(catalogue: Catalogue, id: string): UnitCard & UnitEntry {
  const card = cardOf(catalogue, id);
  if (card.kind !== 'unit') refuse(catalogue, `the card ${id} is no unit card`);
  switch (card.aim) {
    case 'tile':
      return refuse(catalogue, `the unit card ${id} is aimed at a tile`);
    case undefined:
      return card;
  }
}

/** What a card costs, resource by resource, in the order the resource bar reads. */
export function costOf(catalogue: Catalogue, id: CardId): Cost[] {
  return costsOf(cardOf(catalogue, id).cost);
}

/** The age a card is of: the age whose slice brought it. A card the catalogue does not hold is refused. */
export function cardAge(catalogue: Catalogue, id: string): string {
  return entryOf(catalogue, catalogue.cardAges, id, 'card');
}

/**
 * A card made at the counters its content declares, each one set taking the value handed instead; a
 * card the catalogue does not hold, and a counter set that its content does not declare, are refused.
 */
export function cardMade(catalogue: Catalogue, id: CardId, set: Counters = {}): MadeCard {
  const declared = cardOf(catalogue, id).counters ?? {};
  for (const counter of Object.keys(set)) {
    if (!Object.hasOwn(declared, counter)) {
      refuse(catalogue, `the card ${id} declares no counter ${counter}`);
    }
  }
  return { id, counters: { ...declared, ...set } };
}

/** The value a card carries under a counter's name; a name its content does not declare is refused. */
export function counterOf(catalogue: Catalogue, card: ChronicleCard): Counter {
  const declared = cardOf(catalogue, card.id).counters ?? {};
  return (name) => {
    if (!Object.hasOwn(declared, name)) {
      refuse(catalogue, `the card ${card.id} declares no counter ${name}`);
    }
    return card.counters[name];
  };
}

/** The civilization an id names; a civilization the catalogue does not hold is refused. */
export function civilizationOf(catalogue: Catalogue, id: string): Civilization {
  return entryOf(catalogue, catalogue.civilizations, id, 'civilization');
}

/** The civilization the catalogue lists first. A catalogue listing none is refused. */
export function firstCivilization(catalogue: Catalogue): string {
  return firstListed(catalogue, catalogue.civilizations, 'civilization');
}

/** The age the catalogue lists first. A catalogue listing none is refused. */
export function firstAge(catalogue: Catalogue): string {
  return firstListed(catalogue, catalogue.ages, 'age');
}

/** The region the age lists first; an age the catalogue does not hold, or one listing none, is refused. */
export function firstRegion(catalogue: Catalogue, age: string): string {
  return firstListed(catalogue, ageOf(catalogue, age).regions, 'region');
}

/** The schedule a region of the age deals; an age or a region the catalogue does not hold is refused. */
export function scheduleOf(catalogue: Catalogue, age: string, region: string): Schedule {
  return entryOf(catalogue, ageOf(catalogue, age).regions, region, 'region').schedule;
}

function firstListed(
  catalogue: Catalogue,
  table: Readonly<Record<string, unknown>>,
  noun: string,
): string {
  const [first] = Object.keys(table);
  if (first === undefined) refuse(catalogue, `no ${noun} is listed`);
  return first;
}

/** A section of a civilization, by the name the civilization lists it under. */
export type CivilizationSection = keyof Civilization;

/**
 * A card no deck holds, named as what it is — a card of a kind no deck holds, or an age's camp's,
 * site's or neutral's reward — and nothing for a card a deck may hold. A card the catalogue does not
 * hold is refused.
 */
export function heldByNoDeck(catalogue: Catalogue, card: CardId): string | undefined {
  const { kind } = cardOf(catalogue, card);
  if (kindHeldByNoDeck(kind)) return `the ${kind} ${card}`;
  for (const [age, { camp, neutral, sites }] of Object.entries(catalogue.ages)) {
    if (Object.hasOwn(camp.rewards, card)) return `the age ${age}'s camp's reward ${card}`;
    for (const [site, { rewards }] of Object.entries(sites)) {
      if (Object.hasOwn(rewards, card)) return `the age ${age}'s site ${site}'s reward ${card}`;
    }
    if (neutral !== undefined && Object.hasOwn(neutral.rewards, card)) {
      return `the age ${age}'s neutral's reward ${card}`;
    }
  }
  return undefined;
}

/** Whether no deck holds a card of the kind, whatever the card. */
function kindHeldByNoDeck(kind: Card['kind']): boolean {
  switch (kind) {
    case 'hazard':
    case 'trophy':
    case 'challenge':
      return true;
    case 'settle':
    case 'unit':
    case 'building':
    case 'improvement':
    case 'action':
    case 'instant':
      return false;
  }
}

/** What a capture takes: a camp, a site, or the neutral's city. */
export type Captured = 'camp' | 'site' | 'neutral-city';

/**
 * What a capture of the building takes in the age and what the player's capture deals, and nothing
 * for a building no capture takes.
 */
export function captureOf(
  catalogue: Catalogue,
  age: string,
  building: string,
): { readonly takes: Captured; readonly rewards: Rewards } | undefined {
  const { camp, neutral, sites } = ageOf(catalogue, age);
  if (building === camp.building) return { takes: 'camp', rewards: camp.rewards };
  if (building === neutral?.building) return { takes: 'neutral-city', rewards: neutral.rewards };
  const site = Object.values(sites).find((each) => each.building === building);
  return site && { takes: 'site', rewards: site.rewards };
}

/**
 * What keeps a card out of a section of a civilization, and nothing where it fits there: none holds
 * a card no deck holds, the cards no settle card, and the city and the settle section nothing else.
 * A card the catalogue does not hold is refused.
 */
export function misfitIn(
  catalogue: Catalogue,
  section: CivilizationSection,
  card: CardId,
): string | undefined {
  const unheld = heldByNoDeck(catalogue, card);
  if (unheld !== undefined) return `holds ${unheld}`;
  const { kind } = cardOf(catalogue, card);
  switch (section) {
    case 'cards':
      return kind === 'settle' ? `holds the settle card ${card} among its cards` : undefined;
    case 'city':
    case 'settle':
      return kind === 'settle' ? undefined : `holds the ${kind} ${card} in its ${section} section`;
  }
}

/** What keeps a city section's building and card out of the content, and nothing where they fit. */
export function cityMisfit(
  catalogue: Catalogue,
  building: string,
  card: CardId,
): string | undefined {
  if (!Object.hasOwn(catalogue.buildings, building)) return `names no building ${building}`;
  const ground = groundNamed(buildingKind(catalogue, building));
  if (ground !== undefined) return `names the building ${building}, which names ${ground}`;
  return cardMisfitIn(catalogue, 'city', card);
}

function cardMisfitIn(
  catalogue: Catalogue,
  section: CivilizationSection,
  card: CardId,
): string | undefined {
  return Object.hasOwn(catalogue.cards, card)
    ? misfitIn(catalogue, section, card)
    : `names no card ${card}`;
}

/** What keeps a civilization out of the content, said of it under the name given, and nothing where it fits. */
export function civilizationMisfit(
  catalogue: Catalogue,
  { city, settle, cards }: Civilization,
  named: string,
): string | undefined {
  const misfit = cityMisfit(catalogue, city.building, city.card);
  if (misfit !== undefined) return `${named} ${misfit}`;
  if (city.sight < 0) return `${named}'s city sees ${city.sight}`;
  if (city.idle < 0) return `${named}'s city opens with ${city.idle} idle`;
  const sections = [
    ['settle', settle],
    ['cards', cards],
  ] as const;
  for (const [section, held] of sections) {
    for (const card of held) {
      const misfit = cardMisfitIn(catalogue, section, card);
      if (misfit !== undefined) return `${named} ${misfit}`;
    }
  }
  return undefined;
}

/** The event an id names; an event the catalogue does not hold is refused. */
export function eventOf(catalogue: Catalogue, id: string): ScheduledEvent {
  return entryOf(catalogue, catalogue.events, id, 'event');
}

/** The capstone an id names; a capstone the catalogue does not hold is refused. */
export function capstoneOf(catalogue: Catalogue, id: string): Capstone {
  return entryOf(catalogue, catalogue.capstones, id, 'capstone');
}

/** What the age an id names owns; an age the catalogue does not hold is refused. */
export function ageOf(catalogue: Catalogue, id: string): Age {
  return entryOf(catalogue, catalogue.ages, id, 'age');
}

/** The neutral of the age an id names; an age naming none is refused. */
export function neutralOf(catalogue: Catalogue, age: string): Neutral {
  const { neutral } = ageOf(catalogue, age);
  if (neutral === undefined) refuse(catalogue, `the age ${age} names no neutral`);
  return neutral;
}

/** The technology an id names; a technology the catalogue does not hold is refused. */
export function technologyOf(catalogue: Catalogue, id: string): Technology {
  return entryOf(catalogue, catalogue.technologies, id, 'technology');
}

/** The achievement an id names among an age's; one the age does not own is refused. */
export function achievementOf(catalogue: Catalogue, age: string, id: string): Achievement {
  return entryOf(catalogue, ageOf(catalogue, age).achievements, id, 'achievement');
}

/**
 * The achievement that earns the technology, by its id, in whichever age owns it; a technology no
 * achievement earns is refused.
 */
export function earningOf(
  catalogue: Catalogue,
  technology: string,
): { readonly id: string; readonly achievement: Achievement } {
  for (const { achievements } of Object.values(catalogue.ages)) {
    for (const [id, achievement] of Object.entries(achievements)) {
      if (achievement.technology === technology) return { id, achievement };
    }
  }
  refuse(catalogue, `the technology ${technology} is earned by no achievement`);
}

/** The technology an age's victory earns; an age the catalogue does not hold is refused. */
export function victoryTechnologyOf(catalogue: Catalogue, age: string): string {
  return achievementOf(catalogue, age, ageOf(catalogue, age).victory).technology;
}

/**
 * The age a technology unlocks: the one after the age whose victory earns it, and none for any other
 * technology, the last age's victory's among them. A technology the catalogue does not hold is
 * refused.
 */
export function ageUnlockedBy(catalogue: Catalogue, technology: string): string | undefined {
  technologyOf(catalogue, technology);
  const ages = Object.keys(catalogue.ages);
  const at = ages.findIndex((age) => victoryTechnologyOf(catalogue, age) === technology);
  return at === -1 ? undefined : ages[at + 1];
}

/** A chronicle begun on any other version of the content than this catalogue's is refused. */
export function checkContent(catalogue: Catalogue, { content }: Pick<Chronicle, 'content'>): void {
  if (content === catalogue.version) return;
  refuse(catalogue, `a chronicle begun on ${content} is played on no other content`);
}

/**
 * What a unit entering the map is: its kind, the tile it stands on, who it acts for, for one
 * entering embarked, the move it has embarked, its script but for the player's, and, for an enemy a
 * camp enters, the camp's tile.
 */
export type Entering = {
  readonly type: string;
  readonly tile: TileCoords;
  readonly embarkedMove?: number;
} & (
  | { readonly faction: 'player' }
  | { readonly faction: 'enemy'; readonly script: string; readonly camp?: TileCoords }
  | { readonly faction: 'neutral'; readonly script: string }
);

/**
 * The one way a unit enters the map: the next number dealt, its own copy of its kind's stats, ashore
 * or embarked on the move it enters with, a kind on the water alone always embarked on its own move,
 * its move points and its action full.
 */
export function entered(catalogue: Catalogue, chronicle: Chronicle, entering: Entering): Landed {
  const kind = unitKind(catalogue, entering.type);
  const embarkedMove = standsOnWaterAlone(catalogue, entering.type)
    ? kind.move
    : entering.embarkedMove;
  const stats = { ...kind, move: embarkedMove ?? kind.move };
  const carried = {
    id: chronicle.nextUnit,
    stats,
    tile: entering.tile,
    movePoints: stats.move,
    action: stats.action,
    embarked: embarkedMove !== undefined,
  };
  const dealt = (unit: Unit): Landed =>
    landedAs(
      changeOn(
        'enter',
        entering.tile,
        {
          ...chronicle,
          nextUnit: chronicle.nextUnit + 1,
          units: [...chronicle.units, unit],
        },
        chronicle,
      ),
    );

  switch (entering.faction) {
    case 'player':
      return dealt({ ...carried, faction: 'player' });
    case 'enemy':
      return dealt({
        ...carried,
        faction: 'enemy',
        script: entering.script,
        prepared: false,
        camp: entering.camp,
      });
    case 'neutral':
      return dealt({ ...carried, faction: 'neutral', script: entering.script, prepared: false });
  }
}
