import { available, type Campaign, type Choices, civilizationIn } from './campaign';
import {
  actionSpent,
  aimOf,
  built,
  cardDealOf,
  discarded,
  goesTo,
  lyingAs,
  refilled,
  refuses,
  steppedOnto,
  struck,
  withBuilding,
} from './cards';
import {
  type Achievement,
  type AimedCard,
  achievementOf,
  ageOf,
  type Captured,
  type Catalogue,
  type Civilization,
  capstoneOf,
  captureOf,
  cardMade,
  cardOf,
  checkContent,
  costOf,
  damageOf,
  standsOnWaterAlone,
  technologyOf,
  unitKind,
  unitScript,
} from './catalogue';
import {
  assign,
  buildingTakenOff,
  type CityCommand,
  cityCommand,
  claim,
  costPaid,
  declaredByLanding,
  grow,
  income,
  neutralAssigns,
  neutralClaims,
  neutralEntered,
  neutralPlayed,
  reassign,
  retiled,
  warDeclared,
} from './city';
import {
  campEnteredAround,
  enteredOnCamp,
  neutralEnteredAround,
  otherCityOn,
  pillaged,
  preparedAs,
  rowsDrawn,
  stepMove,
  wavesSent,
} from './enemies';
import {
  distance,
  type FeatureId,
  generateMap,
  type HexMap,
  landable,
  offLine,
  runsAlong,
  type Terrain,
  type Tile,
  type TileCoords,
  tileAt,
  tileKey,
} from './map';
import { featureKind, refuse, terrainKind } from './map-kinds';
import { RESOURCES, type Resource, type Resources } from './resources';
import { nextRng, seedRng, shuffle as shuffleItems } from './rng';
import {
  answered,
  answerOf,
  answerRefusal,
  continued,
  events,
  offered,
  rewarded,
  timelineOf,
  unitDamaged,
} from './schedule';
import {
  charted,
  chartedAt,
  chartedEach,
  inOwnSight,
  inSight,
  type SightReading,
  sightReading,
  unitsGone,
} from './sight';
import {
  type Aimed,
  type Change,
  change,
  changeOn,
  fall,
  followed,
  type Group,
  grouped,
  idInHand,
  type Landed,
  landedAs,
  plays,
  raisedOn,
  type Sequence,
  type Stage,
  unchanged,
  walked,
} from './stages';
import {
  type Block,
  type CardId,
  type Chronicle,
  type ChronicleAchievement,
  type ChronicleCard,
  type CityFaction,
  capstoneLanded,
  cardKeyed,
  cityRows,
  dealingCard,
  dealWaiting,
  FIRST_KEY,
  keysDealt,
  type MadeCard,
  type NeutralFallCause,
  onSettlePhase,
  playable,
  type Refusal,
  type Rewards,
  type Tally,
  type Timeline,
  unaffordable,
} from './state';
import {
  actsAsEnemy,
  attackable,
  canAttack,
  changedWithCarrier,
  crossedTo,
  everyUnit,
  type Faction,
  FIRST_UNIT_NUMBER,
  type Landing,
  passageFor,
  pathTo,
  reachable,
  refreshedAction,
  refreshedMovePoints,
  relationsOf,
  type ScriptedFaction,
  standsOn,
  type Unit,
  unitAt,
  unitOf,
} from './units';

export type Command =
  | { readonly type: 'end-turn' }
  /** One entry of the deal standing taken, named by its place in the order dealt. */
  | { readonly type: 'take'; readonly at: number }
  | ({ readonly type: 'play'; readonly key: number } & Aimed)
  | { readonly type: 'move'; readonly unit: number; readonly tile: TileCoords }
  | { readonly type: 'attack'; readonly unit: number; readonly tile: TileCoords }
  | CityCommand;

/**
 * What one unit of the player's, named by its number, is commanded by hand: crossing to a tile, or
 * attacking on one.
 */
export type UnitCommand = Extract<Command, { readonly unit: number }>;

/** One card of the hand played, aimed the way the card is: at nothing, a tile, a unit or the hand. */
export type PlayCommand = Extract<Command, { readonly type: 'play' }>;

/** A full hand. */
const HAND_SIZE = 5;

/** Nothing of every resource. */
const NOUGHT: Readonly<Resources> = {
  food: 0,
  production: 0,
  military: 0,
  money: 0,
  science: 0,
  culture: 0,
};

export function beginChronicle(
  catalogue: Catalogue,
  age: string,
  region: string,
  seed: number,
  civilization: Civilization,
  map: HexMap,
  timeline: Timeline,
  learned: readonly string[],
): Sequence {
  const { camp, neutral } = ageOf(catalogue, age);
  for (const coord of map.centre) {
    if (tileAt(map.tiles, coord) !== undefined) continue;
    refuse(
      catalogue,
      `the map's centre part names ${tileKey(coord)}, a tile the map does not hold`,
    );
  }
  const made = (id: CardId): MadeCard => cardMade(catalogue, id);
  const inHand = keysDealt(FIRST_KEY, [civilization.city.card, ...civilization.settle].map(made));
  const deck = keysDealt(inHand.nextKey, civilization.cards.map(made));
  const shuffled = shuffleItems(seedRng(seed), deck.cards);
  const neutralTile =
    neutral === undefined
      ? undefined
      : map.tiles.find((tile) => tile.building === neutral.building);
  const neutralAt = neutralTile && { q: neutralTile.q, r: neutralTile.r };
  const dealt: Chronicle = {
    content: catalogue.version,
    age,
    region,
    seed,
    rng: shuffled.rng,
    timeline,
    tiles: map.tiles,
    snapshots: [],
    rivers: map.rivers,
    centre: map.centre,
    citySection: { ...civilization.city },
    held: [],
    turn: 0,
    deals: [],
    resources: NOUGHT,
    population: 0,
    assigned: [],
    neutral: neutralAt && {
      city: neutralAt,
      held: [neutralAt],
      population: 1,
      assigned: [neutralAt],
      resources: NOUGHT,
    },
    relations: neutralAt && 'peace',
    units: [],
    nextUnit: FIRST_UNIT_NUMBER,
    nextKey: deck.nextKey,
    drawPile: shuffled.items,
    hand: inHand.cards,
    discardPile: [],
    exhaustPile: [],
    achievements: achievementsOfAvailableTechnologies(catalogue, age, learned),
  };
  const begun: Chronicle = {
    ...dealt,
    tiles: dealt.tiles.map((tile) =>
      tile.building === undefined ? tile : withBuilding(catalogue, dealt, tile, tile.building),
    ),
  };
  let guarded: Sequence =
    neutral === undefined || neutralAt === undefined
      ? unchanged(begun)
      : neutralEnteredAround(catalogue, begun, neutralAt, neutral.opening);
  for (const { q, r, building } of map.tiles) {
    if (building !== camp.building) continue;
    guarded = followed(guarded, (left) => enteredOnCamp(catalogue, left, { q, r }, camp.opening));
  }
  const stood = raisedOn(begun, charting(catalogue, begun, guarded.stages));
  const seen = stood.length === 0 ? charted(catalogue, guarded.chronicle) : outcome(stood);
  const raised = reachedOn(catalogue, seen, () => true);
  return {
    stages: [...stood, ...raised],
    chronicle: raised.length === 0 ? seen : outcome(raised),
  };
}

/** A technology the catalogue does not hold is refused, a learned one included. */
function achievementsOfAvailableTechnologies(
  catalogue: Catalogue,
  age: string,
  learned: readonly string[],
): ChronicleAchievement[] {
  for (const id of learned) technologyOf(catalogue, id);
  return Object.entries(ageOf(catalogue, age).achievements)
    .filter(([, { technology }]) => available(catalogue, technology, learned))
    .map(([id]) => ({ id, reached: false, tally: {} }));
}

/**
 * A chronicle launched in an age, on one of its regions: the seed deals the region's map, the
 * timeline rolled from the region's schedule takes the generator the map left as its own, and the
 * opening takes both from the same seed. The one place a map, a timeline and a chronicle share one.
 */
export function launched(
  catalogue: Catalogue,
  age: string,
  region: string,
  seed: number,
  civilization: Civilization,
  learned: readonly string[],
): Sequence {
  const map = generateMap(catalogue, ageOf(catalogue, age), region, seedRng(seed));
  const timeline = timelineOf(catalogue, age, region, map.rng);
  const { tiles, rivers, centre } = map;
  return beginChronicle(
    catalogue,
    age,
    region,
    seed,
    civilization,
    { tiles, rivers, centre },
    timeline,
    learned,
  );
}

/**
 * A chronicle launched from the campaign on the choices, as the launch screen launches one: on the
 * campaign's civilization of that name, with the technologies the campaign has learned.
 */
export function launchedFromCampaign(
  catalogue: Catalogue,
  campaign: Campaign,
  { age, region, civilization }: Choices,
  seed: number,
): Sequence {
  return launched(
    catalogue,
    age,
    region,
    seed,
    civilizationIn(catalogue, campaign, civilization),
    campaign.technologies,
  );
}

/**
 * The one way a chronicle changes: every command the player has goes through here, and answers the
 * stages it resolves as — never none, each of them charted of what stood in sight when it ended. A
 * chronicle begun on another version of the content than the catalogue's is refused first.
 */
export function apply(catalogue: Catalogue, chronicle: Chronicle, command: Command): Stage[] {
  checkContent(catalogue, chronicle);
  return chartedAndRead(catalogue, chronicle, resolved(catalogue, chronicle, command));
}

/**
 * Stages built off the chronicle they started on, charted of what they see and read for what they
 * meet, as every command's are.
 */
export function chartedAndRead(
  catalogue: Catalogue,
  started: Chronicle,
  stages: readonly Stage[],
): Stage[] {
  return conditionsRead(catalogue, started, charting(catalogue, started, stages));
}

function conditionsRead(
  catalogue: Catalogue,
  started: Chronicle,
  stages: readonly Stage[],
): Stage[] {
  if (started.ending !== undefined) return raisedOn(started, stages);
  const { need, fails } = capstoneOf(catalogue, started.timeline.capstone.id);
  // The events phase lands the capstone in the command whose tick reaches its turn, so a command
  // started on that turn or after starts past the landing.
  let landed = capstoneLanded(started);
  const passesNow = (chronicle: Chronicle): boolean =>
    landed && chronicle.ending === undefined && capstoneCountOn(catalogue, chronicle) >= need;
  const failsNow = (before: Chronicle, after: Chronicle): boolean =>
    landed && after.ending === undefined && fails?.(catalogue, before, after) === true;

  // Every stage was built off the chronicle the command started on, so the record a `reached` makes
  // is carried onto every stage after it here.
  let record = started.achievements;
  const carried = (chronicle: Chronicle): Chronicle =>
    chronicle.achievements === record ? chronicle : { ...chronicle, achievements: record };
  const keepsNoTally = ({ tallies }: Achievement): boolean => tallies === undefined;
  const recording = (chronicle: Chronicle): Change[] => {
    const raised = reachedOn(catalogue, chronicle, keepsNoTally);
    if (raised.length > 0) record = outcome(raised).achievements;
    return raised;
  };
  const ended = (chronicle: Chronicle): Stage[] => {
    const victorious = victory(chronicle);
    return [victorious, ...recording(victorious.chronicle)];
  };
  const failed = (chronicle: Chronicle): Stage[] => {
    const fallen = fall(chronicle, 'capstone');
    return [...fallen.stages, ...recording(fallen.chronicle)];
  };

  let over = false;
  let before = started;
  const walk = (held: readonly Stage[]): Stage[] => {
    const walked: Stage[] = [];
    for (const stage of held) {
      switch (stage.kind) {
        case 'change': {
          const own = carried(stage.chronicle);
          walked.push(own === stage.chronicle ? stage : { ...stage, chronicle: own });
          walked.push(...recording(own));
          const last = walked[walked.length - 1].chronicle;
          if (passesNow(last)) {
            over = true;
            return [...walked, ...ended(last)];
          }
          if (failsNow(before, last)) {
            over = true;
            return [...walked, ...failed(last)];
          }
          before = last;
          break;
        }
        case 'group': {
          const inner = walk(stage.stages);
          const trailing = stage.stages[stage.stages.length - 1];
          const chronicle =
            over || (trailing !== undefined && trailing.chronicle === stage.chronicle)
              ? inner[inner.length - 1].chronicle
              : carried(stage.chronicle);
          const same =
            chronicle === stage.chronicle &&
            inner.length === stage.stages.length &&
            inner.every((child, at) => child === stage.stages[at]);
          walked.push(same ? stage : { ...stage, stages: inner, chronicle });
          if (over) return walked;
          switch (stage.name) {
            case 'capstone-landing':
              landed = true;
              if (passesNow(chronicle)) {
                over = true;
                return [...walked, ...ended(chronicle)];
              }
              break;
            case 'capstone-continued':
            case 'played':
            case 'refused':
            case 'assign':
            case 'claim':
            case 'neutral-played':
            case 'strike':
            case 'income':
            case 'grow':
            case 'turn':
            case 'enemy-phase':
            case 'deal':
            case 'answer':
            case 'reward':
            case 'choice':
            case 'attack':
            case 'capture':
              break;
          }
          break;
        }
      }
    }
    return walked;
  };
  const read = raisedOn(started, walk(stages));
  const left = outcome(read);
  if (left.ending !== undefined) return read;

  const tallied: Change[] = [];
  let standing = left;
  for (const [at, held] of left.achievements.entries()) {
    if (held.reached) continue;
    const moved = talliesMoved(catalogue, started, read, held);
    if (moved === held) continue;
    const counted = {
      ...standing,
      achievements: standing.achievements.map((other, place) => (place === at ? moved : other)),
    };
    tallied.push(change('tallied', counted, standing));
    standing = counted;
  }
  const keepsTally = ({ tallies }: Achievement): boolean => tallies !== undefined;
  return [...read, ...tallied, ...reachedOn(catalogue, standing, keepsTally)];
}

/**
 * The achievement of the row with its tally and its subgoals' moved by what a command did, read off
 * the chronicle it started on and the stages it resolved as; the very one where none moved.
 */
function talliesMoved(
  catalogue: Catalogue,
  started: Chronicle,
  stages: readonly Stage[],
  held: ChronicleAchievement,
): ChronicleAchievement {
  const { tallies, subgoals = {} } = achievementOf(catalogue, started.age, held.id);
  const counted = tallies?.(catalogue, started, stages, held.tally);
  const tally = counted === undefined || sameTally(counted, held.tally) ? held.tally : counted;
  let { subgoalTallies } = held;
  for (const [id, subgoal] of Object.entries(subgoals)) {
    const was = subgoalTallies?.[id] ?? {};
    const now = subgoal.tallies?.(catalogue, started, stages, was);
    if (now !== undefined && !sameTally(now, was))
      subgoalTallies = { ...subgoalTallies, [id]: now };
  }
  if (subgoalTallies !== held.subgoalTallies) return { ...held, tally, subgoalTallies };
  return tally === held.tally ? held : { ...held, tally };
}

/** A subgoal of an achievement of the chronicle's row as the chronicle reads it: whether its count meets its need. */
export type SubgoalRead = { readonly id: string; readonly need: number; readonly met: boolean };

/**
 * The subgoals of an achievement of the chronicle's row, in the order it declares them, each read on
 * the chronicle beside its tally.
 */
export function subgoalsOn(
  catalogue: Catalogue,
  chronicle: Chronicle,
  { id, subgoalTallies = {} }: ChronicleAchievement,
): SubgoalRead[] {
  const { subgoals = {} } = achievementOf(catalogue, chronicle.age, id);
  return Object.entries(subgoals).map(([subgoal, { count, need }]) => ({
    id: subgoal,
    need,
    met: count(catalogue, chronicle, subgoalTallies[subgoal] ?? {}) >= need,
  }));
}

/** The count of the chronicle's capstone, read on the chronicle toward the need that passes it. */
export function capstoneCountOn(catalogue: Catalogue, chronicle: Chronicle): number {
  return capstoneOf(catalogue, chronicle.timeline.capstone.id).count(catalogue, chronicle);
}

/** The count of an achievement of the chronicle's row, read on the chronicle beside its tally. */
export function countOn(
  catalogue: Catalogue,
  chronicle: Chronicle,
  { id, tally }: ChronicleAchievement,
): number {
  return achievementOf(catalogue, chronicle.age, id).count(catalogue, chronicle, tally);
}

/**
 * A `reached` for each achievement of the row not yet reached, among those `reads` admits, that its
 * count meets on the chronicle, in the order of the row, each carrying the record of the ones before
 * it.
 */
function reachedOn(
  catalogue: Catalogue,
  chronicle: Chronicle,
  reads: (achievement: Achievement) => boolean,
): Change[] {
  const raised: Change[] = [];
  let standing = chronicle;
  for (const [at, held] of chronicle.achievements.entries()) {
    if (held.reached) continue;
    const achievement = achievementOf(catalogue, standing.age, held.id);
    if (!reads(achievement)) continue;
    if (countOn(catalogue, standing, held) < achievement.need) continue;
    const reached = {
      ...standing,
      achievements: standing.achievements.map((held, other) =>
        other === at ? { ...held, reached: true } : held,
      ),
    };
    raised.push(change('reached', reached, standing));
    standing = reached;
  }
  return raised;
}

/** An achievement's count for the chronicle's ending in victory: one once it has ended so, none before. */
export function endedInVictory(): Pick<Achievement, 'count'> {
  return { count: (_catalogue, chronicle) => (chronicle.ending?.outcome === 'victory' ? 1 : 0) };
}

/**
 * An achievement's tally and count for the turns on which that many cards were played: a turn is
 * counted once, by the play that brings it to the number, and the settle phase never.
 */
export function turnsPlaying(cards: number): Required<Pick<Achievement, 'tallies' | 'count'>> {
  if (!Number.isInteger(cards) || cards < 1) {
    throw new Error(`a turn is counted at a whole number of cards, one at least, not ${cards}`);
  }
  return {
    tallies: (_catalogue, started, stages, tally) => {
      const played = plays(stages).length;
      if (played === 0 || onSettlePhase(started)) return tally;
      const before = tally.turn === started.turn ? (tally.played ?? 0) : 0;
      const after = before + played;
      const counted = before < cards && after >= cards ? 1 : 0;
      return { turn: started.turn, played: after, turns: (tally.turns ?? 0) + counted };
    },
    count: (_catalogue, _chronicle, tally) => tally.turns ?? 0,
  };
}

/**
 * An achievement's tally and count for the kinds of terrain a card was played on, each read as the
 * tile stood when the card was played; a play aimed at no tile counts none. A card the catalogue does
 * not hold is refused.
 */
export function terrainsPlayedOn(card: CardId): Required<Pick<Achievement, 'tallies' | 'count'>> {
  return {
    tallies: (catalogue, started, stages, tally) => {
      cardOf(catalogue, card);
      let kept = tally;
      for (const play of plays(stages)) {
        if (idInHand(play, play.card) !== card) continue;
        const aimedAt = tileAimed(play.aimed);
        if (aimedAt === undefined) continue;
        const terrain = tileAt(started.tiles, aimedAt)?.terrain;
        if (terrain === undefined) continue;
        kept = { ...kept, [terrain]: (kept[terrain] ?? 0) + 1 };
      }
      return kept;
    },
    count: (_catalogue, _chronicle, tally) => Object.keys(tally).length,
  };
}

/** The ground a card's plays are counted on. */
export type PlayedGround =
  | { readonly on: 'anywhere' }
  | { readonly on: 'river' }
  | { readonly on: 'feature'; readonly feature: FeatureId };

/**
 * An achievement's tally and count for the plays of a card on a ground, read on the tile as it stood
 * when the card was played, a play aimed at a unit on its unit's tile; a play aimed at no tile counts
 * on no ground naming a tile. A card or a feature the catalogue does not hold is refused.
 */
export function playsOn(
  card: CardId,
  ground: PlayedGround,
): Required<Pick<Achievement, 'tallies' | 'count'>> {
  return {
    tallies: (catalogue, started, stages, tally) => {
      cardOf(catalogue, card);
      if (ground.on === 'feature') featureKind(catalogue, ground.feature);
      const counted = plays(stages).filter(
        (play) =>
          idInHand(play, play.card) === card && onGround(started, tileAimed(play.aimed), ground),
      ).length;
      return counted === 0 ? tally : { ...tally, plays: (tally.plays ?? 0) + counted };
    },
    count: (_catalogue, _chronicle, tally) => tally.plays ?? 0,
  };
}

/** Whether a play aimed at that tile, or at none, stands on the ground on the chronicle. */
function onGround(chronicle: Chronicle, at: TileCoords | undefined, ground: PlayedGround): boolean {
  switch (ground.on) {
    case 'anywhere':
      return true;
    case 'river':
      return at !== undefined && runsAlong(chronicle.rivers, at);
    case 'feature':
      return at !== undefined && tileAt(chronicle.tiles, at)?.feature === ground.feature;
  }
}

/**
 * An achievement's tally and count for the units the attacks of the player's units of a kind kill,
 * the attacker read as it stood when the attack began. A kind the catalogue does not hold is refused.
 */
export function unitsKilledBy(kind: string): Required<Pick<Achievement, 'tallies' | 'count'>> {
  return {
    tallies: (catalogue, _started, stages, tally) => {
      unitKind(catalogue, kind);
      let counted = 0;
      for (const stage of walked(stages)) {
        if (stage.kind === 'group' && stage.name === 'attack') {
          const attacker = unitAt(stage.before.units, stage.attacker);
          const killed = stage.stages.some(
            (held) => held.kind === 'change' && held.name === 'killed',
          );
          if (killed && attacker?.faction === 'player' && attacker.stats.type === kind) {
            counted += 1;
          }
        }
      }
      return counted === 0 ? tally : { ...tally, killed: (tally.killed ?? 0) + counted };
    },
    count: (_catalogue, _chronicle, tally) => tally.killed ?? 0,
  };
}

/**
 * An achievement's tally and count for the amount of a resource gained from the tiles of a terrain:
 * what each `stock` carrying a tile of it raised, the tile read as it stood when it gave. A terrain
 * the catalogue does not hold is refused.
 */
export function gainedFrom(
  resource: Resource,
  terrain: Terrain,
): Required<Pick<Achievement, 'tallies' | 'count'>> {
  return {
    tallies: (catalogue, _started, stages, tally) => {
      terrainKind(catalogue, terrain);
      let gained = 0;
      for (const stage of walked(stages)) {
        if (
          stage.kind === 'change' &&
          stage.name === 'stock' &&
          stage.tile !== undefined &&
          tileAt(stage.before.tiles, stage.tile)?.terrain === terrain
        ) {
          gained += stage.chronicle.resources[resource] - stage.before.resources[resource];
        }
      }
      return gained === 0 ? tally : { ...tally, gained: (tally.gained ?? 0) + gained };
    },
    count: (_catalogue, _chronicle, tally) => tally.gained ?? 0,
  };
}

/**
 * An achievement's tally and count for the times the draw pile is emptied: each draw that takes its
 * last card, whether a shuffle follows it or not. A dry pile with nothing to draw counts nothing.
 */
export function drawPileEmptied(): Required<Pick<Achievement, 'tallies' | 'count'>> {
  return {
    tallies: (_catalogue, _started, stages, tally) => {
      let counted = 0;
      for (const stage of walked(stages)) {
        if (
          stage.kind === 'change' &&
          stage.name === 'drawn' &&
          stage.before.drawPile.length > 0 &&
          stage.chronicle.drawPile.length === 0
        ) {
          counted += 1;
        }
      }
      return counted === 0 ? tally : { ...tally, emptied: (tally.emptied ?? 0) + counted };
    },
    count: (_catalogue, _chronicle, tally) => tally.emptied ?? 0,
  };
}

/**
 * A tally and count for the sites the player captures: each capture by a unit of the player's of a
 * building the age's sites name, both read as they stood when the capture began.
 */
export function sitesCaptured(): Required<Pick<Achievement, 'tallies' | 'count'>> {
  return {
    tallies: (catalogue, started, stages, tally) => {
      let counted = 0;
      for (const stage of walked(stages)) {
        if (stage.kind !== 'group' || stage.name !== 'capture') continue;
        const capturer = unitAt(stage.before.units, stage.tile);
        const building = tileAt(stage.before.tiles, stage.tile)?.building;
        if (
          capturer?.faction === 'player' &&
          building !== undefined &&
          captureOf(catalogue, started.age, building)?.takes === 'site'
        ) {
          counted += 1;
        }
      }
      return counted === 0 ? tally : { ...tally, captured: (tally.captured ?? 0) + counted };
    },
    count: (_catalogue, _chronicle, tally) => tally.captured ?? 0,
  };
}

/** A tally and count for the tiles the player's city claims: each claim its border grows by. */
export function tilesClaimed(): Required<Pick<Achievement, 'tallies' | 'count'>> {
  return {
    tallies: (_catalogue, _started, stages, tally) => {
      let counted = 0;
      for (const stage of walked(stages)) {
        if (
          stage.kind === 'group' &&
          stage.name === 'claim' &&
          stage.chronicle.held.length > stage.before.held.length
        ) {
          counted += 1;
        }
      }
      return counted === 0 ? tally : { ...tally, claimed: (tally.claimed ?? 0) + counted };
    },
    count: (_catalogue, _chronicle, tally) => tally.claimed ?? 0,
  };
}

/** The tile a play was aimed at, the one its unit stands on for a play aimed at a unit. */
export function tileAimed(aimed: Aimed): TileCoords | undefined {
  switch (aimed.aim) {
    case 'tile':
    case 'unit':
      return aimed.tile;
    case 'none':
    case 'hand':
      return undefined;
  }
}

/** Whether two tallies hold the same numbers under the same names. */
function sameTally(one: Tally, other: Tally): boolean {
  const names = Object.keys(one);
  return (
    names.length === Object.keys(other).length &&
    names.every((name) => Object.hasOwn(other, name) && one[name] === other[name])
  );
}

/** The stages a command resolves as before the map is charted. */
function resolved(catalogue: Catalogue, chronicle: Chronicle, command: Command): readonly Stage[] {
  if (refusedAhead(chronicle, command)) return refused(chronicle).stages;
  return stagesOf(catalogue, chronicle, command).stages;
}

/**
 * Whether the chronicle refuses the command before anything of it resolves: an ended one every
 * command, and one waiting on a deal every command but the take.
 */
function refusedAhead(chronicle: Chronicle, command: Command): boolean {
  return chronicle.ending !== undefined || (dealWaiting(chronicle) && command.type !== 'take');
}

/** A command the rules turned down: one `refused` group holding nothing, on the chronicle as it stood. */
function refused(chronicle: Chronicle): Sequence<Group> {
  return grouped({ name: 'refused' }, unchanged(chronicle));
}

/**
 * Every leaf charted in walk order. Each stage is built off the command's first chronicle, its
 * snapshots that one's, so the walk carries the snapshots, the turn and the reading of what is in
 * sight from leaf to leaf. A command that charted nothing hands back the very stages it was given.
 */
function charting(catalogue: Catalogue, started: Chronicle, stages: readonly Stage[]): Stage[] {
  let standing = started.snapshots;
  let turn = started.turn;
  let reading: SightReading | undefined;
  const seen = <Settled extends Stage>(stage: Settled, at: TileCoords | undefined): Settled => {
    if (stage.chronicle.turn !== turn) standing = unitsGone(standing);
    turn = stage.chronicle.turn;
    const carried =
      stage.chronicle.snapshots === standing
        ? stage.chronicle
        : { ...stage.chronicle, snapshots: standing };
    const marked = at === undefined ? carried : chartedAt(catalogue, carried, at);
    reading = sightReading(catalogue, marked, reading);
    const left = chartedEach(marked, reading.inSight);
    standing = left.snapshots;
    return left === stage.chronicle ? stage : { ...stage, chronicle: left };
  };
  const chart = (stage: Stage): Stage => {
    switch (stage.kind) {
      case 'change':
        return seen(stage, chartedOn(stage));
      case 'group': {
        if (stage.stages.length === 0) return seen(stage, undefined);
        const held = stage.stages.map(chart);
        if (held.every((child, at) => child === stage.stages[at])) return stage;
        const last = stage.stages[stage.stages.length - 1];
        // A draw of the generator rode on the group past its last stage.
        if (stage.chronicle !== last.chronicle) return { ...seen(stage, undefined), stages: held };
        return { ...stage, stages: held, chronicle: held[held.length - 1].chronicle };
      }
    }
  };
  return stages.map(chart);
}

/** The tile a change charts whatever sees it, and nothing for every change but `charted`. */
function chartedOn(stage: Change): TileCoords | undefined {
  switch (stage.name) {
    case 'charted':
      return stage.tile;
    case 'enter':
    case 'move':
    case 'damaged':
    case 'healed':
    case 'killed':
    case 'refreshed':
    case 'action-spent':
    case 'prepare':
    case 'wave-sent':
    case 'camp-joined':
    case 'retiled':
    case 'held':
    case 'settled':
    case 'stock':
    case 'population':
    case 'assigned':
    case 'added':
    case 'drawn':
    case 'discarded':
    case 'exhausted':
    case 'shuffled':
    case 'counters-set':
    case 'banished':
    case 'turn':
    case 'rolled':
    case 'dealt':
    case 'taken':
    case 'ended':
    case 'tallied':
    case 'reached':
    case 'relations':
    case 'neutral-fallen':
    case 'runtime-error':
      return undefined;
  }
}

/** What each command resolves as. */
function stagesOf(catalogue: Catalogue, chronicle: Chronicle, command: Command): Sequence {
  switch (command.type) {
    case 'end-turn':
      return endOfTurn(catalogue, chronicle);
    case 'take':
      return take(catalogue, chronicle, command.at);
    case 'play':
      return play(catalogue, chronicle, command);
    case 'move':
      return move(catalogue, chronicle, command);
    case 'attack':
      return attack(catalogue, chronicle, command);
    case 'assign':
      return acted(chronicle, 'assign', assign(catalogue, chronicle, command.tile));
    case 'reassign':
      return acted(chronicle, 'assign', reassign(chronicle, command.from, command.to));
    case 'claim':
      return acted(
        chronicle,
        'claim',
        cityCommand(catalogue, chronicle, command.tile)?.type === 'claim'
          ? claim(catalogue, chronicle, 'player', command.tile)
          : undefined,
      );
  }
}

/**
 * One act of the city's: the changes the rules answered with, grouped under the name the act is
 * staged as, and `refused` where they answered nothing.
 */
function acted(
  chronicle: Chronicle,
  name: 'assign' | 'claim',
  landing: Landed | undefined,
): Sequence<Group> {
  return landing === undefined ? refused(chronicle) : grouped({ name }, landing);
}

/** The chronicle a command left: the last stage's, for whoever wants the state and not the play. */
export function outcome(stages: readonly Stage[]): Chronicle {
  return stages[stages.length - 1].chronicle;
}

/** Steps resolved one after another, each on the chronicle the one before left. */
function course(chronicle: Chronicle, steps: readonly ((left: Chronicle) => Sequence)[]): Sequence {
  let resolving: Sequence = unchanged(chronicle);
  for (const step of steps) resolving = followed(resolving, step);
  return resolving;
}

/** Cards off the draw pile into the hand as `draw` takes them: one `drawn`, and nothing where it took none. */
function drawnOff(chronicle: Chronicle): Landed {
  const after = draw(chronicle);
  return after === chronicle ? unchanged(chronicle) : landedAs(change('drawn', after, chronicle));
}

function endOfTurn(catalogue: Catalogue, chronicle: Chronicle): Sequence {
  switch (endOfTurnAs(chronicle)) {
    case 'refused':
      return refused(chronicle);
    case 'opening':
      return opened(catalogue, chronicle);
    case 'cities':
      return course(chronicle, [
        (left) => citiesHalf(catalogue, left).growth,
        (left) => enemyPhase(catalogue, left),
        (left) => captures(catalogue, left),
        (left) => openedUnlessDealt(catalogue, left),
      ]);
  }
}

/**
 * How ending the turn resolves on the chronicle: refused where the chronicle refuses it ahead or no
 * city is settled, the opening alone on the settle phase, and from the cities' half on every turn
 * after it.
 */
function endOfTurnAs(chronicle: Chronicle): 'refused' | 'opening' | 'cities' {
  if (refusedAhead(chronicle, { type: 'end-turn' }) || chronicle.city === undefined) {
    return 'refused';
  }
  return onSettlePhase(chronicle) ? 'opening' : 'cities';
}

/**
 * The cities' half of the end of turn, income, the strikes, the discard and growth: what the strikes
 * leave, and what growth leaves after them.
 */
function citiesHalf(
  catalogue: Catalogue,
  chronicle: Chronicle,
): { readonly strikes: Sequence; readonly growth: Sequence } {
  const earned = grouped(
    { name: 'income' },
    everyCity(chronicle, (city, whose) => income(catalogue, city, whose)),
  );
  const strikes = followed(earned, (left) => struck(catalogue, left));
  const discarding = followed<Stage>(strikes, (left) =>
    discarded(
      left,
      left.hand.map(({ key }) => key),
    ),
  );
  const growth = followed<Stage>(discarding, (left) =>
    grouped({ name: 'grow' }, everyCity(left, grow)),
  );
  return { strikes, growth };
}

/** What ending the turn now would do to the player's city, read off the end of turn's own steps. */
export type Reckoning = {
  /**
   * Each stock's income less the whole of what the upkeep and the strikes asked of it, past nothing
   * included.
   */
  readonly stocks: Resources;
  /** The stocks the upkeep or the strikes take past nothing. */
  readonly pastNothing: ReadonlySet<Resource>;
  /** The population growth brings, or the upkeep and the strikes take. */
  readonly population: number;
};

/** Whether ending the turn would run the cities' half on the chronicle. */
export function reckonable(chronicle: Chronicle): boolean {
  return endOfTurnAs(chronicle) === 'cities';
}

/**
 * The cities' half as ending the turn would run it on the chronicle: the stocks read as the strikes
 * leave them, before growth spends food, and the population after it; nothing where it runs none.
 */
export function reckoned(catalogue: Catalogue, chronicle: Chronicle): Reckoning | undefined {
  if (!reckonable(chronicle)) return undefined;
  const { strikes, growth } = citiesHalf(catalogue, chronicle);
  return {
    ...stocksMoved(strikes, 'player'),
    population: growth.chronicle.population - chronicle.population,
  };
}

/**
 * The faction's city's income: what its worked tiles yield less its upkeep, resource by resource, a
 * stock the upkeep takes past nothing read past it.
 */
export function incomeOf(
  catalogue: Catalogue,
  chronicle: Chronicle,
  whose: CityFaction,
): Resources {
  return stocksMoved(income(catalogue, chronicle, whose), whose).stocks;
}

/**
 * What the stages moved of the faction's city's stocks, resource by resource, what they took past
 * nothing included, and the stocks they took past nothing.
 */
function stocksMoved(run: Sequence, whose: CityFaction): Pick<Reckoning, 'stocks' | 'pastNothing'> {
  const stocks = { ...NOUGHT };
  const pastNothing = new Set<Resource>();
  for (const stage of walked(run.stages)) {
    if (stage.kind !== 'change') continue;
    const before = cityRows(stage.before, whose);
    const after = cityRows(stage.chronicle, whose);
    if (before === undefined || after === undefined) continue;
    for (const resource of RESOURCES) {
      stocks[resource] += after.resources[resource] - before.resources[resource];
    }
    if (stage.name !== 'population' || stage.uncovered === undefined) continue;
    // A `population` names no city: the one that paid is the one whose population moved.
    if (after.population === before.population) continue;
    for (const { resource, amount } of stage.uncovered) {
      stocks[resource] -= amount;
      pastNothing.add(resource);
    }
  }
  return { stocks, pastNothing };
}

/** A step of the end of turn taken by every city in turn: the player's, then the neutral's. */
function everyCity(
  chronicle: Chronicle,
  step: (left: Chronicle, whose: CityFaction) => Landed,
): Landed {
  return followed(step(chronicle, 'player'), (left) => step(left, 'neutral'));
}

function opened(catalogue: Catalogue, chronicle: Chronicle): Sequence {
  return course(chronicle, [
    ticked,
    drawn,
    (left) => continued(catalogue, left),
    (left) => events(catalogue, left),
  ]);
}

function openedUnlessDealt(catalogue: Catalogue, chronicle: Chronicle): Sequence {
  return dealWaiting(chronicle) ? unchanged(chronicle) : opened(catalogue, chronicle);
}

function ticked(chronicle: Chronicle): Sequence<Group> {
  let tick = landedAs(change('turn', { ...chronicle, turn: chronicle.turn + 1 }, chronicle));
  if (onSettlePhase(chronicle) && chronicle.hand.length > 0) {
    tick = followed(tick, (left) => landedAs(change('banished', { ...left, hand: [] }, left)));
  }
  for (const unit of chronicle.units) {
    tick = followed(tick, (left) => refreshedUnit(left, unit));
  }
  return grouped({ name: 'turn' }, tick);
}

/**
 * One unit's move points and action brought back up to full, and those of the unit carrying it, and
 * nothing where all are.
 */
function refreshedUnit(chronicle: Chronicle, unit: Unit): Landed {
  if (
    unit.movePoints === unit.stats.move &&
    everyUnit([unit]).every((one) => one.action === one.stats.action)
  ) {
    return unchanged(chronicle);
  }
  return landedAs(
    changeOn(
      'refreshed',
      unit.tile,
      {
        ...chronicle,
        units: chronicle.units.map((other) =>
          other.id === unit.id
            ? changedWithCarrier(other, (one) => refreshedAction(refreshedMovePoints(one)))
            : other,
        ),
      },
      chronicle,
    ),
  );
}

/**
 * One entry of the deal standing taken, by its place in the order dealt. The turn's event is dealt
 * behind every capture's rewards, so an answer resolves nothing after its landing, and the last
 * reward taken resumes the end of turn at its opening; a card's deal resumes nothing.
 */
function take(catalogue: Catalogue, chronicle: Chronicle, at: number): Sequence {
  const [deal, ...waiting] = chronicle.deals;
  if (deal === undefined) return refused(chronicle);
  const id = offered(catalogue, chronicle, deal)[at];
  if (id === undefined) return refused(chronicle);

  const taken = landedAs(change('taken', { ...chronicle, deals: waiting }, chronicle));
  switch (deal.of) {
    case 'event': {
      if (!playable(answerRefusal(catalogue, chronicle, deal.event, id))) {
        return refused(chronicle);
      }
      const answer = answerOf(catalogue, deal.event, id);
      return grouped(
        { name: 'answer' },
        followed(taken, (left) => answered(catalogue, left, answer)),
      );
    }
    case 'capture': {
      const rewarding = grouped(
        { name: 'reward' },
        followed(taken, (left) => rewarded(catalogue, left, id, deal.rewards[id])),
      );
      return followed<Stage>(rewarding, (left) => openedUnlessDealt(catalogue, left));
    }
    case 'card': {
      const card = dealingCard(chronicle, deal);
      const dealing = cardDealOf(cardOf(catalogue, card.id));
      if (dealing === undefined) {
        refuse(catalogue, `the card ${card.id} stands a deal and deals nothing`);
      }
      return grouped(
        { name: 'choice' },
        course(chronicle, [
          () => taken,
          (left) => landedAs(playedAway(catalogue, left, card)),
          (left) => dealing.takes(catalogue, left, deal.dealt[at]),
        ]),
      );
    }
  }
}

/**
 * What fills the hand: the draw, the refill of a draw pile left short of the hand, and the draw that
 * follows it, each where it moved cards.
 */
function drawn(chronicle: Chronicle): Landed {
  return followed(
    followed(drawnOff(chronicle), (left) => refilled(left, HAND_SIZE - left.hand.length)),
    drawnOff,
  );
}

/** The capstone passed: the chronicle records the turn it ended on, and ends there. */
function victory(chronicle: Chronicle): Change {
  return change(
    'ended',
    { ...chronicle, ending: { outcome: 'victory', turn: chronicle.turn } },
    chronicle,
  );
}

export function refusalOf(catalogue: Catalogue, chronicle: Chronicle, id: CardId): Refusal {
  return {
    unaffordable: unaffordable(chronicle, costOf(catalogue, id)),
    blocked: blocked(catalogue, chronicle, id),
  };
}

/**
 * Every tile a card's aim admits, what the aim refuses the whole of the filter. The one list the
 * play and the map a card is aimed over both read.
 */
export function admitted(
  catalogue: Catalogue,
  chronicle: Chronicle,
  card: AimedCard,
): TileCoords[] {
  return chronicle.tiles
    .filter((tile) => refuses(catalogue, chronicle, card, tile) === undefined)
    .map(({ q, r }) => ({ q, r }));
}

/**
 * Every block a card the city can pay for still stands against: there is nothing for it to resolve
 * on. A card aimed at the hand is judged as one the hand holds, so a hand of one card blocks it.
 */
function blocked(catalogue: Catalogue, chronicle: Chronicle, id: CardId): Block[] {
  const card = aimOf(cardOf(catalogue, id));
  switch (card.aim) {
    case 'none':
      return card.blocked?.(catalogue, chronicle) ?? [];
    case 'hand':
      return chronicle.hand.length <= 1 ? ['hand'] : [];
    case 'tile':
      return card.blocked?.(catalogue, chronicle, 'player') ?? [];
    case 'unit':
      return [];
  }
}

/**
 * One card played, its aim judged on the chronicle the map lit its tiles from: in one `played` group,
 * the card leaves the hand, one that deals staying there until the take, its cost is paid, and its
 * effect lands, then its deal stands; a play refused is `refused`, nothing paid or discarded.
 */
function play(catalogue: Catalogue, chronicle: Chronicle, command: PlayCommand): Sequence {
  const held = cardKeyed(chronicle.hand, command.key);
  if (held === undefined || !playable(refusalOf(catalogue, chronicle, held.id))) {
    return refused(chronicle);
  }
  const effect = aimedEffect(catalogue, chronicle, held.id, command);
  if (effect === undefined) return refused(chronicle);

  const costs = costOf(catalogue, held.id);
  const cost = (left: Chronicle): Landed => costPaid(left, 'player', costs);
  const deal = cardDealOf(cardOf(catalogue, held.id));
  const leaving =
    deal === undefined ? landedAs(playedAway(catalogue, chronicle, held)) : unchanged(chronicle);
  const landing = followed(followed(leaving, cost), effect);
  return grouped(
    { name: 'played', card: held.key, aimed: aimedBy(command) },
    deal === undefined
      ? landing
      : followed(landing, (left) => cardDealt(left, held.key, deal.dealt(catalogue, left))),
  );
}

/** The cards a card of the hand deals standing as its deal: the one `dealt`. */
function cardDealt(chronicle: Chronicle, card: number, dealt: readonly number[]): Landed {
  return landedAs(
    change(
      'dealt',
      { ...chronicle, deals: [...chronicle.deals, { of: 'card', card, dealt }] },
      chronicle,
    ),
  );
}

/** The card of the hand leaving it played, for where it goes and as the card it goes as. */
function playedAway(catalogue: Catalogue, chronicle: Chronicle, played: ChronicleCard): Change {
  const hand = chronicle.hand.filter(({ key }) => key !== played.key);
  const lying = lyingAs(catalogue, played);
  switch (goesTo(cardOf(catalogue, lying.id))) {
    case 'discard-pile':
      return change(
        'discarded',
        { ...chronicle, hand, discardPile: [...chronicle.discardPile, lying] },
        chronicle,
      );
    case 'exhaust-pile':
      return change(
        'exhausted',
        { ...chronicle, hand, exhaustPile: [...chronicle.exhaustPile, lying] },
        chronicle,
      );
    case 'nowhere':
      return change('banished', { ...chronicle, hand }, chronicle);
  }
}

/** What a play aimed its card at, the key of the card played aside. */
function aimedBy(command: PlayCommand): Aimed {
  switch (command.aim) {
    case 'none':
      return { aim: 'none' };
    case 'tile':
      return { aim: 'tile', tile: command.tile };
    case 'unit':
      return { aim: 'unit', tile: command.tile };
    case 'hand':
      return { aim: 'hand', card: command.card };
  }
}

/**
 * The card's effect with what the play aimed it at, judged before anything is paid; `undefined`
 * refuses the play.
 */
function aimedEffect(
  catalogue: Catalogue,
  chronicle: Chronicle,
  id: CardId,
  command: PlayCommand,
): ((paid: Chronicle) => Landed) | undefined {
  const card = aimOf(cardOf(catalogue, id));
  switch (card.aim) {
    case 'none':
      return command.aim === 'none' ? (paid) => card.effect(catalogue, paid) : undefined;
    case 'tile': {
      if (command.aim !== 'tile') return undefined;
      const { tile } = command;
      if (admittedAt(catalogue, chronicle, card, tile) === undefined) return undefined;
      return (paid) => card.effect(catalogue, paid, tile);
    }
    case 'unit': {
      if (command.aim !== 'unit') return undefined;
      const { tile } = command;
      if (admittedAt(catalogue, chronicle, card, tile) === undefined) return undefined;
      return (paid) => card.effect(catalogue, paid, tile);
    }
    case 'hand': {
      if (command.aim !== 'hand') return undefined;
      const { key, card: aimedAt } = command;
      if (aimedAt === key || cardKeyed(chronicle.hand, aimedAt) === undefined) return undefined;
      return (paid) => card.effect(catalogue, paid, aimedAt);
    }
  }
}

/** The tile of the map a card is played at, and nothing where its aim does not admit it. */
function admittedAt(
  catalogue: Catalogue,
  chronicle: Chronicle,
  card: AimedCard,
  tile: TileCoords,
): Tile | undefined {
  const at = tileKey(tile);
  if (!admitted(catalogue, chronicle, card).some((coord) => tileKey(coord) === at)) {
    return undefined;
  }
  return tileAt(chronicle.tiles, tile);
}

/**
 * An embark or a disembark a unit takes by hand: the tile it steps onto, the landing it walks to
 * first, none where it steps from where it stands, and the move it has once stepped.
 */
export type Step = { readonly tile: TileCoords; readonly landing?: Landing; readonly move: number };

/**
 * What a unit does by hand: the landings it crosses to, the embarks and the disembarks it takes, and
 * the units in sight its attack reaches.
 */
export function byHand(
  catalogue: Catalogue,
  chronicle: Chronicle,
  unit: Unit,
): { readonly landings: Landing[]; readonly steps: Step[]; readonly targets: Unit[] } {
  if (onSettlePhase(chronicle)) return { landings: [], steps: [], targets: [] };
  const seen = inSight(catalogue, chronicle);
  const targets = attackable(chronicle.units, unit, relationsOf(chronicle));
  const landings = reachable(catalogue, chronicle, unit);
  return {
    landings,
    steps: stepsOf(catalogue, chronicle, unit, landings),
    targets: targets.filter((target) => seen.has(tileKey(target.tile))),
  };
}

/**
 * Every embark and disembark of a unit of the player's holding an action, of a kind that does not
 * stand on the water alone: onto each tile `steppedOn` names, from where it stands where the tile is
 * beside it, and otherwise from the landing beside it `walkedToward` takes.
 */
function stepsOf(
  catalogue: Catalogue,
  chronicle: Chronicle,
  unit: Unit,
  landings: readonly Landing[],
): Step[] {
  if (
    unit.faction !== 'player' ||
    unit.action <= 0 ||
    standsOnWaterAlone(catalogue, unit.stats.type)
  ) {
    return [];
  }
  return steppedOn(catalogue, chronicle, unit).flatMap(({ tile, move }): Step[] => {
    if (distance(unit.tile, tile) === 1) return [{ tile, move }];
    const beside = landings.filter((landing) => distance(landing.tile, tile) === 1);
    const landing = walkedToward(catalogue, chronicle, unit, beside, tile);
    return landing === undefined ? [] : [{ tile, landing, move }];
  });
}

/**
 * The tiles a unit of the player's steps onto, each with the move it has there: ashore, the tile of
 * each unit of the player's whose kind stands on the water alone, at that unit's move; embarked, each
 * free tile its walk may end on that its kind's move covers ashore, at that move.
 */
function steppedOn(
  catalogue: Catalogue,
  chronicle: Chronicle,
  unit: Unit,
): { readonly tile: TileCoords; readonly move: number }[] {
  if (!unit.embarked) {
    return chronicle.units
      .filter(
        (other) => other.faction === 'player' && standsOnWaterAlone(catalogue, other.stats.type),
      )
      .map((other) => ({ tile: other.tile, move: other.stats.move }));
  }
  const { move } = unitKind(catalogue, unit.stats.type);
  const passage = passageFor(chronicle, 'player');
  const standing = new Set(chronicle.units.map((other) => tileKey(other.tile)));
  return chronicle.tiles
    .filter(
      (tile) =>
        !standing.has(tileKey(tile)) &&
        landable(passage(tile)) &&
        standsOn(catalogue, { ...unit.stats, move }, false, tile),
    )
    .map(({ q, r }) => ({ tile: { q, r }, move }));
}

/**
 * Whether a unit has anything to do by hand: a landing, an embark or a disembark, or a unit its
 * attack reaches, an attack that would declare war counting only where `warCounted` asks for it.
 */
export function anythingByHand(
  catalogue: Catalogue,
  chronicle: Chronicle,
  unit: Unit,
  warCounted: boolean,
): boolean {
  const { landings, steps, targets } = byHand(catalogue, chronicle, unit);
  if (landings.length > 0 || steps.length > 0) return true;
  return targets.some(
    ({ tile }) =>
      warCounted || !declaresWar(catalogue, chronicle, { type: 'attack', unit: unit.id, tile }),
  );
}

// A chronicle is never changed in place, so what it is read as is kept for as long as it lives.
const toActRead = new WeakMap<Catalogue, WeakMap<Chronicle, ReadonlySet<number>>>();

/**
 * The player's units that can still act, by number: every one on the settle phase; on a turn, a
 * worker holding an action, and any other with anything to do by hand, war not counted.
 */
export function unitsToAct(catalogue: Catalogue, chronicle: Chronicle): ReadonlySet<number> {
  let read = toActRead.get(catalogue);
  if (read === undefined) {
    read = new WeakMap();
    toActRead.set(catalogue, read);
  }
  const kept = read.get(chronicle);
  if (kept !== undefined) return kept;
  const settling = onSettlePhase(chronicle);
  const acting = new Set(
    chronicle.units
      .filter(
        (unit) =>
          unit.faction === 'player' &&
          (settling ||
            (unit.stats.worker && unit.action > 0) ||
            anythingByHand(catalogue, chronicle, unit, false)),
      )
      .map(({ id }) => id),
  );
  read.set(chronicle, acting);
  return acting;
}

/** A unit a step brings within an attacker's range, and the landing the attack comes from. */
export type BroughtInRange = { readonly target: Unit; readonly landing: Landing };

/**
 * Every unit in sight out of a unit's range that a step to one of the landings `byHand` offers it
 * brings in range, while it has the action an attack spends.
 */
export function broughtInRange(
  catalogue: Catalogue,
  chronicle: Chronicle,
  unit: Unit,
): BroughtInRange[] {
  if (onSettlePhase(chronicle) || unit.action <= 0) return [];
  const relations = relationsOf(chronicle);
  const landings = reachable(catalogue, chronicle, unit);
  const seen = inSight(catalogue, chronicle);
  return chronicle.units.flatMap((target) => {
    if (!seen.has(tileKey(target.tile))) return [];
    if (canAttack(unit, target, distance(unit.tile, target.tile), relations)) return [];
    const inRange = landings.filter(({ tile }) =>
      canAttack(unit, target, distance(tile, target.tile), relations),
    );
    const landing = walkedToward(catalogue, chronicle, unit, inRange, target.tile);
    return landing === undefined ? [] : [{ target, landing }];
  });
}

/**
 * Of the landings, the one a unit walks to before it acts on a tile: one that declares no war first,
 * then the cheapest, then the one its path reaches over the fewest tiles, then the one nearest the
 * straight line to the tile; nothing among none.
 */
function walkedToward(
  catalogue: Catalogue,
  chronicle: Chronicle,
  unit: Unit,
  landings: readonly Landing[],
  toward: TileCoords,
): Landing | undefined {
  const off = offLine(unit.tile, toward);
  let kept = [...landings];
  // Past the four ties the page names, the first landing in the map's order is taken, as
  // `pathBetween` takes the first way.
  for (const measure of [
    (landing: Landing) =>
      declaredByLanding(chronicle, unit, landing.tile).stages.length > 0 ? 1 : 0,
    (landing: Landing) => landing.cost,
    (landing: Landing) =>
      pathTo(catalogue, chronicle, unit, landing.tile)?.length ?? Number.POSITIVE_INFINITY,
    (landing: Landing) => off(landing.tile),
  ]) {
    const measured = kept.map(measure);
    const least = Math.min(...measured);
    kept = kept.filter((_, at) => measured[at] === least);
  }
  return kept[0];
}

/** Whether a command declares war: whether what it resolves as raises the neutral's `relations`. */
export function declaresWar(catalogue: Catalogue, chronicle: Chronicle, command: Command): boolean {
  return [...walked(resolved(catalogue, chronicle, command))].some(
    (stage) => stage.name === 'relations',
  );
}

/**
 * One unit crossing to a landing, spending what the crossing costs: what its landing declares, then
 * the one `move` change.
 */
function crossed(chronicle: Chronicle, unit: Unit, landing: Landing): Landed {
  return followed(declaredByLanding(chronicle, unit, landing.tile), (left) =>
    landedAs({
      kind: 'change',
      name: 'move',
      from: unit.tile,
      to: landing.tile,
      before: left,
      chronicle: {
        ...left,
        units: left.units.map((other) =>
          other.id === unit.id ? crossedTo(other, landing) : other,
        ),
      },
    }),
  );
}

/**
 * One unit of the player's crossing to a tile its move points reach at the cheapest route there, or
 * embarking or disembarking onto one after the walk `byHand` names for it; any other unit's, or a
 * move `byHand` does not offer, is `refused`.
 */
function move(catalogue: Catalogue, chronicle: Chronicle, command: UnitCommand): Sequence {
  const unit = unitOf(chronicle.units, command.unit);
  if (unit === undefined || unit.faction !== 'player') return refused(chronicle);

  const on = ({ tile }: { readonly tile: TileCoords }): boolean =>
    tileKey(tile) === tileKey(command.tile);
  const { landings, steps } = byHand(catalogue, chronicle, unit);
  const landing = landings.find(on);
  if (landing !== undefined) return crossed(chronicle, unit, landing);
  const step = steps.find(on);
  if (step === undefined) return refused(chronicle);
  const { landing: walk } = step;
  const walking = walk === undefined ? unchanged(chronicle) : crossed(chronicle, unit, walk);
  const there = walk === undefined ? unit : crossedTo(unit, walk);
  return followed(walking, (left) =>
    steppedOnto(left, there, step.tile, !unit.embarked, step.move),
  );
}

/**
 * One unit of the player's attacking what stands on a tile, from where it stands or from the landing
 * `broughtInRange` names, war declared first in its `attack` group on a unit of the neutral's; any
 * other unit's, or any other attack, is `refused`.
 */
function attack(catalogue: Catalogue, chronicle: Chronicle, command: UnitCommand): Sequence {
  const unit = unitOf(chronicle.units, command.unit);
  if (unit === undefined || unit.faction !== 'player') return refused(chronicle);
  const on = (other: Unit): boolean => tileKey(other.tile) === tileKey(command.tile);
  const opened = (left: Chronicle, target: Unit): Landed =>
    target.faction === 'neutral' ? warDeclared(left) : unchanged(left);

  const target = byHand(catalogue, chronicle, unit).targets.find(on);
  if (target !== undefined) return blow(catalogue, opened(chronicle, target), unit, target);
  const stepped = broughtInRange(catalogue, chronicle, unit).find(({ target }) => on(target));
  if (stepped === undefined) return refused(chronicle);
  const { landing } = stepped;
  return followed<Stage>(crossed(chronicle, unit, landing), (left) =>
    blow(catalogue, opened(left, stepped.target), { ...unit, tile: landing.tile }, stepped.target),
  );
}

/**
 * One attack, whoever makes it, on what `opening` raised: the `attack` group carrying both tiles,
 * over those, the attacker's action spent and then the target losing the attacker's damage or killed
 * by it. Nobody moves.
 */
function blow(
  catalogue: Catalogue,
  opening: Landed,
  attacker: Unit,
  target: Unit,
): Sequence<Group> {
  return grouped(
    { name: 'attack', attacker: attacker.tile, target: target.tile },
    followed(
      followed(opening, (left) => actionSpent(left, attacker.tile)),
      (left) => unitDamaged(left, target.tile, damageOf(catalogue, left.units, attacker)),
    ),
  );
}

/** Cards off the draw pile into the hand, up to a full hand or as far as the pile goes. */
function draw(chronicle: Chronicle): Chronicle {
  const taken = Math.min(HAND_SIZE - chronicle.hand.length, chronicle.drawPile.length);
  if (taken <= 0) return chronicle;
  return {
    ...chronicle,
    hand: [...chronicle.hand, ...chronicle.drawPile.slice(0, taken)],
    drawPile: chronicle.drawPile.slice(taken),
  };
}

/**
 * The enemies' half of the turn, the one `enemy-phase` group, in the order `docs/CHRONICLE.md`'s
 * _The turn_ gives, the player's city's capture's `ended` alone in it; only the units standing as it
 * began act.
 */
function enemyPhase(catalogue: Catalogue, chronicle: Chronicle): Sequence<Group> {
  let phase: Sequence = followed(preparesLanded(catalogue, chronicle), (left) =>
    wavesSent(catalogue, left),
  );
  const actingAs = (faction: ScriptedFaction): void => {
    for (const { id } of chronicle.units) {
      phase = followed(phase, (left) => scriptedActs(catalogue, left, id, faction));
    }
  };
  actingAs('neutral');
  phase = followed<Stage>(phase, (left) => neutralClaims(catalogue, left));
  phase = followed<Stage>(phase, (left) => neutralAssigns(catalogue, left));
  phase = followed(phase, (left) => neutralEntered(catalogue, left));
  actingAs('enemy');
  return grouped(
    { name: 'enemy-phase' },
    followed(phase, (left) => campsRolled(catalogue, left)),
  );
}

/**
 * Every unit still carrying a prepare landing it, the captures ahead of every pillage: one prepared
 * on the player's city's tile captures it, ending the chronicle there; one on the neutral's captures
 * that; and each of the rest pillages its tile in unit order, its prepare gone.
 */
function preparesLanded(catalogue: Catalogue, chronicle: Chronicle): Sequence {
  const landingOn = (on: Chronicle, unit: Unit): CityFaction | undefined =>
    otherCityOn(on, unit.tile, unit.faction);
  const preparing = chronicle.units
    .filter((unit) => preparedAs(chronicle, unit) !== undefined)
    .sort(
      (one, other) =>
        landingOrder(landingOn(chronicle, one)) - landingOrder(landingOn(chronicle, other)),
    );
  let landing: Sequence = unchanged(chronicle);
  for (const unit of preparing) {
    landing = followed<Stage>(landing, (left) => {
      switch (landingOn(left, unit)) {
        case 'player':
          return fall(left, 'capture');
        case 'neutral':
          return capturedByTheEnemies(catalogue, left, unit);
        case undefined: {
          const tile = tileAt(left.tiles, unit.tile);
          const bare = tile === undefined ? undefined : pillaged(catalogue, left, tile);
          const taken = bare === undefined ? unchanged(left) : retiled(left, unit.tile, () => bare);
          return followed(taken, (after) => carriedPrepare(after, unit, false));
        }
      }
    });
  }
  return landing;
}

/** Where a prepare landing on a city's tile, or on none, lands among the phase's: the player's first. */
function landingOrder(city: CityFaction | undefined): number {
  switch (city) {
    case 'player':
      return 0;
    case 'neutral':
      return 1;
    case undefined:
      return 2;
  }
}

/** Whether the unit carries a prepare, set as named: the one `prepare` change. */
function carriedPrepare(chronicle: Chronicle, preparing: Unit, prepared: boolean): Landed {
  return landedAs(
    changeOn(
      'prepare',
      preparing.tile,
      {
        ...chronicle,
        units: chronicle.units.map((unit) =>
          unit.id === preparing.id ? withPrepare(unit, prepared) : unit,
        ),
      },
      chronicle,
    ),
  );
}

/** The unit carrying a prepare as named, and a unit of the player's, which prepares nothing, as it stands. */
function withPrepare(unit: Unit, prepared: boolean): Unit {
  switch (unit.faction) {
    case 'player':
      return unit;
    case 'enemy':
    case 'neutral':
      return { ...unit, prepared };
  }
}

/** The script a unit acts by, and nothing for a unit of the player's. */
function scriptOf(unit: Unit): string | undefined {
  switch (unit.faction) {
    case 'player':
      return undefined;
    case 'enemy':
    case 'neutral':
      return unit.script;
  }
}

/**
 * One unit of the faction acting by its script on the chronicle the one before it left: a unit that
 * steps acts no more after it, nor one that prepares, nor one whose play moved nothing. The draws its
 * script made ride on the chronicle even where it raised no stage.
 */
function scriptedActs(
  catalogue: Catalogue,
  chronicle: Chronicle,
  id: number,
  faction: ScriptedFaction,
): Sequence {
  const found = unitOf(chronicle.units, id);
  const named = found?.faction === faction ? scriptOf(found) : undefined;
  if (found === undefined || named === undefined) return unchanged(chronicle);
  const script = unitScript(catalogue, named);
  const { landing, step, rng } = script.moveTo(catalogue, chronicle, found);
  const drawn = rng === chronicle.rng ? chronicle : { ...chronicle, rng };
  const moving =
    tileKey(landing.tile) === tileKey(found.tile)
      ? unchanged(drawn)
      : crossed(drawn, found, landing);
  if (step !== undefined) {
    return followed<Stage>(moving, (left) => scriptedStepped(catalogue, left, id, step));
  }

  const acts = (standing: Chronicle): Sequence => {
    const acting = unitOf(standing.units, id);
    if (acting === undefined || acting.action <= 0) return unchanged(standing);
    const act = script.acts(catalogue, standing, acting);
    switch (act.act) {
      case 'none':
        return unchanged(standing);
      case 'prepare':
        return prepared(catalogue, standing, acting);
      case 'play': {
        const playing = neutralPlayed(catalogue, standing, acting, act.card, act.tile);
        return playing.chronicle === standing ? playing : followed<Stage>(playing, acts);
      }
      case 'attack': {
        const { target } = act;
        const away = distance(acting.tile, target.tile);
        if (
          !canAttack(acting, target, away, relationsOf(standing)) ||
          !inOwnSight(catalogue, standing.tiles, acting).has(tileKey(target.tile))
        ) {
          return landedAs(change('runtime-error', standing, standing));
        }
        return followed<Stage>(blow(catalogue, unchanged(standing), acting, target), acts);
      }
    }
  };
  return followed<Stage>(moving, acts);
}

/**
 * A unit preparing on the tile it stands on, its action spent as an attack spends it and then its
 * prepare carried; a unit acting as no enemy, one embarked, or one on a tile with neither a city not
 * its own nor anything built on it, is a `runtime-error` and no prepare.
 */
function prepared(catalogue: Catalogue, chronicle: Chronicle, unit: Unit): Landed {
  const tile = tileAt(chronicle.tiles, unit.tile);
  if (
    !actsAsEnemy(unit, relationsOf(chronicle)) ||
    unit.embarked ||
    tile === undefined ||
    !(
      otherCityOn(chronicle, tile, unit.faction) !== undefined ||
      pillaged(catalogue, chronicle, tile) !== undefined
    )
  ) {
    return landedAs(change('runtime-error', chronicle, chronicle));
  }
  return followed(actionSpent(chronicle, unit.tile), (left) => carriedPrepare(left, unit, true));
}

/**
 * A unit acting by its script embarking or disembarking onto the tile its script names, through the
 * step the cards take; a step the rules cannot take is a `runtime-error` and no step.
 */
function scriptedStepped(
  catalogue: Catalogue,
  chronicle: Chronicle,
  id: number,
  to: TileCoords,
): Landed {
  const stepping = unitOf(chronicle.units, id);
  const move = stepping === undefined ? undefined : stepMove(catalogue, chronicle, stepping, to);
  if (stepping === undefined || move === undefined) {
    return landedAs(change('runtime-error', chronicle, chronicle));
  }
  return steppedOnto(chronicle, stepping, to, !stepping.embarked, move);
}

/**
 * The camps rolling their own enemies, in tile order: each camp draws once from the seeded generator
 * whatever its odds and its wait, and a draw that entered nothing rides on the chronicle handed back.
 */
function campsRolled(catalogue: Catalogue, chronicle: Chronicle): Sequence {
  const { camp } = ageOf(catalogue, chronicle.age);
  let rolling: Sequence = unchanged(chronicle);
  for (const { q, r, building, waitsFrom } of chronicle.tiles) {
    if (building !== camp.building) continue;
    const at = { q, r };
    rolling = followed(rolling, (left) => {
      const step = nextRng(left.rng);
      const drawn = { ...left, rng: step.rng };
      const waiting = waitsFrom !== undefined && left.turn < waitsFrom + camp.wait;
      if (waiting || step.value >= camp.odds) return unchanged(drawn);
      const rolled = rowsDrawn(catalogue, drawn, camp.roll, 1);
      const entering = campEnteredAround(catalogue, rolled.chronicle, at, rolled.rows);
      if (entering.stages.length === 0) return entering;
      return followed(entering, (entered) =>
        retiled(entered, at, (tile) => ({ ...tile, waitsFrom: entered.turn })),
      );
    });
  }
  return rolling;
}

/**
 * The camps, the sites and the neutral's city a unit still stands on once the enemy phase is over,
 * each one the capture of the faction standing on it, in tile order.
 */
function captures(catalogue: Catalogue, chronicle: Chronicle): Sequence {
  let capturing: Sequence = unchanged(chronicle);
  for (const { q, r, building } of chronicle.tiles) {
    if (building === undefined) continue;
    const capture = captureOf(catalogue, chronicle.age, building);
    if (capture === undefined) continue;
    const unit = unitAt(chronicle.units, { q, r });
    if (unit === undefined) continue;
    capturing = followed(capturing, (left) =>
      captured(left, { q, r }, unit.faction, building, capture),
    );
  }
  return capturing;
}

/**
 * The building on the tile captured by a unit of the faction standing on it: the player's captures
 * anything, and its capture deals the rewards under the building; the neutral's captures a camp or a
 * site, dealing nothing; an enemy captures nothing by standing.
 */
function captured(
  chronicle: Chronicle,
  tile: TileCoords,
  by: Faction,
  building: string,
  { takes, rewards }: { readonly takes: Captured; readonly rewards: Rewards },
): Sequence<Group> {
  switch (by) {
    case 'player':
      return grouped(
        { name: 'capture', tile },
        course(chronicle, [
          (left) => leftTheMap(left, tile, 'player'),
          (left) =>
            landedAs(
              change(
                'dealt',
                {
                  ...left,
                  deals: [...left.deals, { of: 'capture', building, rewards }],
                },
                left,
              ),
            ),
        ]),
      );
    case 'neutral':
      return capturedByTheNeutral(chronicle, tile, takes);
    case 'enemy':
      return unchanged(chronicle);
  }
}

/** What a unit of the neutral's standing on the building captures: a camp or a site, never its own city. */
function capturedByTheNeutral(
  chronicle: Chronicle,
  tile: TileCoords,
  takes: Captured,
): Sequence<Group> {
  switch (takes) {
    case 'camp':
    case 'site':
      return grouped({ name: 'capture', tile }, leftTheMap(chronicle, tile));
    case 'neutral-city':
      return unchanged(chronicle);
  }
}

/**
 * The neutral's city captured by the enemy prepared on its tile: the age's camp built in its slot,
 * the neutral fallen, and the enemy that took it that camp's guard, its prepare gone; nothing dealt.
 */
function capturedByTheEnemies(
  catalogue: Catalogue,
  chronicle: Chronicle,
  capturer: Unit,
): Sequence<Group> {
  const { building, scripts } = ageOf(catalogue, chronicle.age).camp;
  const { tile } = capturer;
  return grouped(
    { name: 'capture', tile },
    course(chronicle, [
      (left) => built(catalogue, left, tile, building, 'enemies'),
      (left) => campJoined(left, capturer, scripts.guard),
      (left) => carriedPrepare(left, capturer, false),
    ]),
  );
}

/** The enemy made the camp's on the tile it stands on, under the script named: the one `camp-joined`. */
function campJoined(chronicle: Chronicle, joining: Unit, script: string): Landed {
  return landedAs(
    changeOn(
      'camp-joined',
      joining.tile,
      {
        ...chronicle,
        units: chronicle.units.map((unit) =>
          unit.id === joining.id && unit.faction === 'enemy'
            ? { ...unit, script, camp: joining.tile }
            : unit,
        ),
      },
      chronicle,
    ),
  );
}

/** A captured building leaving the map, its slot empty and a camp's enemies no camp's with it. */
function leftTheMap(chronicle: Chronicle, tile: TileCoords, cause?: NeutralFallCause): Landed {
  const units = chronicle.units.map((unit) =>
    unit.faction === 'enemy' && unit.camp !== undefined && tileKey(unit.camp) === tileKey(tile)
      ? { ...unit, camp: undefined }
      : unit,
  );
  return buildingTakenOff({ ...chronicle, units }, tile, cause);
}
