import {
  type Campaign,
  type CampaignCard,
  type CampaignCivilization,
  dealt,
  FIRST_CARD_NUMBER,
  type Learning,
  newCampaign,
  type Payment,
  paidInto,
  TUTORIALS,
  type Tutorial,
  unavailable,
} from './campaign';
import { cardDealOf } from './cards';
import {
  achievementOf,
  ageOf,
  type Catalogue,
  cardMade,
  cardOf,
  checkContent,
  cityMisfit,
  civilizationOf,
  eventOf,
  firstCivilization,
  heldByNoDeck,
  misfitIn,
  scheduleOf,
  unitKind,
  unitScript,
} from './catalogue';
import { type Corner, type Tile, type TileCoords, tileAt, tileKey } from './map';
import {
  buildingKind,
  featureKind,
  improvementKind,
  refusal,
  refuse,
  terrainKind,
} from './map-kinds';
import { RESOURCES, type Resources } from './resources';
import type { Rng } from './rng';
import {
  type CardId,
  type Chronicle,
  type ChronicleCard,
  type CityFaction,
  type CityRows,
  type CitySection,
  cardKeyed,
  type Deal,
  type DefeatCause,
  type Ending,
  FIRST_KEY,
  type Rewards,
  type Snapshot,
  type SnapshotUnit,
  type Tally,
  type Timeline,
} from './state';
import {
  type Faction,
  FIRST_UNIT_NUMBER,
  LEAST_STATS,
  type Relations,
  type ScriptedFaction,
  type Unit,
  type UnitStats,
} from './units';

/** A chronicle's save: the chronicle, and the campaign's civilization it was launched on, by name. */
export type ChronicleSave = {
  readonly chronicle: Chronicle;
  readonly civilization: string;
};

/** The save whole: the campaign, beside the chronicle in progress where one is. */
export type Save = { readonly campaign: Campaign; readonly chronicle?: ChronicleSave };

/**
 * What a save's text reads as: the campaign, the chronicle in progress, each nothing where it could
 * not be read, and the reason for everything dropped on the way.
 */
export type SaveRead = {
  readonly campaign?: Campaign;
  readonly chronicle?: ChronicleSave;
  readonly dropped: readonly string[];
};

/**
 * A save as text: the campaign, beside the chronicle in progress where one is. One the reading would
 * drop anything of is refused, so a written save always reads back whole.
 */
export function writeSave(
  catalogue: Catalogue,
  campaign: Campaign,
  progress?: ChronicleSave,
): string {
  const text = JSON.stringify(
    progress === undefined
      ? { campaign }
      : { campaign, chronicle: progress.chronicle, civilization: progress.civilization },
  );
  const [reason] = readSave(catalogue, text).dropped;
  if (reason !== undefined) throw new Error(reason);
  return text;
}

/**
 * The save the text holds, read against the catalogue, each part with its own fate: the chronicle
 * whole or dropped, the campaign refused for its shape alone. A field no shape names goes unread.
 */
export function readSave(catalogue: Catalogue, text: string): SaveRead {
  const dropped: string[] = [];
  const field = kept(dropped, () => record(catalogue, { raw: parsed(catalogue, text), at: '' }));
  if (field === undefined) return { dropped };
  const campaign = kept(dropped, () => campaignOf(catalogue, field('campaign')));
  dropped.push(...(campaign?.dropped ?? []));
  const progress = field('chronicle');
  const chronicle =
    progress.raw === undefined
      ? undefined
      : kept(dropped, () =>
          chronicleSaveOf(
            catalogue,
            progress,
            field,
            campaign?.campaign ?? freshCampaign(catalogue),
          ),
        );
  return { campaign: campaign?.campaign, chronicle, dropped };
}

/**
 * The campaign that stands where the save holds none it can read: a new one on the catalogue's first
 * civilization.
 */
export function freshCampaign(catalogue: Catalogue): Campaign {
  return newCampaign(catalogue, firstCivilization(catalogue));
}

/**
 * What a save keeps after a command: the campaign beside the chronicle, or, where the chronicle has
 * ended, the campaign it paid into, the payment, and no chronicle.
 */
export type Kept = {
  readonly campaign: Campaign;
  readonly chronicle?: ChronicleSave;
  readonly payment?: Payment;
};

/** The campaign and the chronicle as a save keeps them after a command. */
export function keptAfter(catalogue: Catalogue, campaign: Campaign, progress: ChronicleSave): Kept {
  if (progress.chronicle.ending === undefined) return { campaign, chronicle: progress };
  const payment = paidInto(catalogue, campaign, progress.chronicle);
  return { campaign: payment.campaign, payment };
}

function parsed(catalogue: Catalogue, text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return refuse(catalogue, 'the save is not JSON');
  }
}

/** What a read answers, and nothing where it is refused, the refusal kept among the reasons. */
function kept<T>(dropped: string[], read: () => T): T | undefined {
  try {
    return read();
  } catch (error) {
    dropped.push(error instanceof Error ? error.message : String(error));
    return undefined;
  }
}

/**
 * The chronicle part of a save, its civilization named among the campaign's that stands. An ended
 * chronicle is refused, and so is one whose city stands with no population or without its building.
 */
function chronicleSaveOf(
  catalogue: Catalogue,
  slot: Slot,
  field: (name: string) => Slot,
  campaign: Campaign,
): ChronicleSave {
  const chronicle = chronicleOf(catalogue, slot);
  if (chronicle.ending !== undefined) refused(catalogue, slot, 'has ended');
  const { city, citySection } = chronicle;
  if (city !== undefined && chronicle.population === 0) {
    refused(catalogue, slot, 'holds no population, its city standing');
  }
  if (city !== undefined && tileAt(chronicle.tiles, city)?.building !== citySection.building) {
    refused(
      catalogue,
      record(catalogue, slot)('city'),
      `names ${tileKey(city)}, a tile without the building ${citySection.building}`,
    );
  }
  const civilizationSlot = field('civilization');
  const civilization = string(catalogue, civilizationSlot);
  if (!Object.hasOwn(campaign.civilizations, civilization)) {
    refused(
      catalogue,
      civilizationSlot,
      `names no civilization of the campaign named ${civilization}`,
    );
  }
  return { chronicle, civilization };
}

/** One value of the parsed text, and where in the save it stands. */
type Slot = { readonly raw: unknown; readonly at: string };

function where({ at }: Slot): string {
  return at === '' ? 'the save' : `the save's ${at}`;
}

function refused(catalogue: Catalogue, slot: Slot, reason: string): never {
  return refuse(catalogue, `${where(slot)} ${reason}`);
}

/**
 * The campaign part of a save, and the reasons for what the catalogue could not resolve of it. A card
 * number below the first, held twice or not below the next number is its shape broken, and so is a
 * next number below the first, a negative influence, sight or idle, and no civilization held.
 */
function campaignOf(
  catalogue: Catalogue,
  slot: Slot,
): { readonly campaign: Campaign; readonly dropped: readonly string[] } {
  const dropped: string[] = [];
  const stands = (item: Slot, misfit: string | undefined): boolean => {
    if (misfit === undefined) return true;
    dropped.push(refusal(catalogue, `${where(item)} ${misfit}`));
    return false;
  };
  const field = record(catalogue, slot);
  let nextCard = count(
    catalogue,
    field('nextCard'),
    slot,
    (next) => `holds the next number ${next}, below the first number ${FIRST_CARD_NUMBER}`,
    FIRST_CARD_NUMBER,
  );
  const cardIn = (item: Slot): { readonly slot: Slot; readonly card: CampaignCard } => {
    const held = record(catalogue, item);
    const number = count(
      catalogue,
      held('number'),
      item,
      (below) => `is numbered ${below}, below the first number ${FIRST_CARD_NUMBER}`,
      FIRST_CARD_NUMBER,
    );
    return { slot: item, card: { number, id: string(catalogue, held('id')) } };
  };
  const collection = list(catalogue, field('collection'), cardIn);
  const civilizationsSlot = field('civilizations');
  const civilizationsHeld = record(catalogue, civilizationsSlot);
  const names = Object.keys(object(catalogue, civilizationsSlot));
  if (names.length === 0) refused(catalogue, civilizationsSlot, 'holds no civilization');
  const civilizations = names.map((name) => {
    const civilization = record(catalogue, civilizationsHeld(name));
    const citySlot = civilization('city');
    const city = record(catalogue, citySlot);
    const numbered = (section: 'settle' | 'cards'): { slot: Slot; number: number }[] =>
      list(catalogue, civilization(section), (item) => ({
        slot: item,
        number: integer(catalogue, item),
      }));
    return {
      name,
      citySlot,
      cityCard: cardIn(city('card')),
      section: {
        building: string(catalogue, city('building')),
        ...cityCounts(catalogue, citySlot, city),
      },
      settle: numbered('settle'),
      cards: numbered('cards'),
    };
  });
  const technologies = list(catalogue, field('technologies'), (item) => ({
    slot: item,
    id: string(catalogue, item),
  }));
  const influence = count(catalogue, field('influence'), slot, (held) => `holds ${held} influence`);
  const pinsRead =
    optional(field('pins'), (pins) =>
      list(catalogue, pins, (item) => ({ slot: item, id: string(catalogue, item) })),
    ) ?? [];
  const unshownRead =
    optional(field('unshown'), (unshown) =>
      list(catalogue, unshown, (item) => {
        const learning = record(catalogue, item);
        return {
          slot: item,
          technology: string(catalogue, learning('technology')),
          pinned: flag(catalogue, learning('pinned')),
        };
      }),
    ) ?? [];
  const tutorialsRead =
    optional(field('tutorialsSeen'), (seen) =>
      list(catalogue, seen, (item) => ({ slot: item, id: string(catalogue, item) })),
    ) ?? [];

  dealtOnce(
    catalogue,
    [...civilizations.map(({ cityCard }) => cityCard), ...collection].map(
      ({ slot: item, card }) => ({ slot: item, number: card.number }),
    ),
    nextCard,
    { next: 'the next number', numbered: 'card' },
  );

  const learned: string[] = [];
  for (const { slot: item, id: technology } of technologies) {
    const misfit = !Object.hasOwn(catalogue.technologies, technology)
      ? `names no technology ${technology}`
      : learned.includes(technology)
        ? `names the technology ${technology} a second time`
        : undefined;
    if (stands(item, misfit)) learned.push(technology);
  }

  const pins: string[] = [];
  for (const { slot: item, id: technology } of pinsRead) {
    const unavailableAs = unavailable(catalogue, technology, learned);
    const misfit =
      unavailableAs !== undefined
        ? `names ${unavailableAs}`
        : pins.includes(technology)
          ? `names the technology ${technology} a second time`
          : undefined;
    if (stands(item, misfit)) pins.push(technology);
  }

  const unshown: Learning[] = [];
  for (const { slot: item, technology, pinned } of unshownRead) {
    const misfit = !Object.hasOwn(catalogue.technologies, technology)
      ? `names no technology ${technology}`
      : !learned.includes(technology)
        ? `names the technology ${technology}, which is not learned`
        : unshown.some((held) => held.technology === technology)
          ? `names the technology ${technology} a second time`
          : undefined;
    if (stands(item, misfit)) unshown.push({ technology, pinned });
  }

  const tutorialsSeen: Tutorial[] = [];
  for (const { slot: item, id } of tutorialsRead) {
    const tutorial = TUTORIALS.find((held) => held === id);
    const misfit =
      tutorial === undefined
        ? `names no tutorial ${id}`
        : tutorialsSeen.includes(tutorial)
          ? `names the tutorial ${id} a second time`
          : undefined;
    if (stands(item, misfit) && tutorial !== undefined) tutorialsSeen.push(tutorial);
  }

  const raisedSlot = field('tutorialsRaised');
  let tutorialsRaised = true;
  if (typeof raisedSlot.raw === 'boolean') tutorialsRaised = raisedSlot.raw;
  else if (raisedSlot.raw !== undefined) stands(raisedSlot, 'is not true or false');

  const owned = new Map<number, CardId>();
  for (const { slot: item, card } of collection) {
    const unheld = Object.hasOwn(catalogue.cards, card.id)
      ? heldByNoDeck(catalogue, card.id)
      : `no card ${card.id}`;
    if (stands(item, unheld === undefined ? undefined : `names ${unheld}`)) {
      owned.set(card.number, card.id);
    }
  }

  const held: [string, CampaignCivilization][] = [];
  for (const { name, citySlot, cityCard, section, settle, cards } of civilizations) {
    const named = new Set<number>();
    const sectionOf = (
      kind: 'settle' | 'cards',
      numbers: readonly { slot: Slot; number: number }[],
    ): number[] =>
      numbers.flatMap(({ slot: item, number }) => {
        const card = owned.get(number);
        const misfit =
          card === undefined
            ? `names no card of the collection numbered ${number}`
            : named.has(number)
              ? `names the card numbered ${number} a second time`
              : misfitIn(catalogue, kind, card);
        if (!stands(item, misfit)) return [];
        named.add(number);
        return [number];
      });
    const settleHeld = sectionOf('settle', settle);
    const cardsHeld = sectionOf('cards', cards);

    let cityHeld: CampaignCivilization['city'];
    if (stands(citySlot, cityMisfit(catalogue, section.building, cityCard.card.id))) {
      cityHeld = { ...section, card: cityCard.card };
    } else {
      const authored = Object.hasOwn(catalogue.civilizations, name)
        ? name
        : firstCivilization(catalogue);
      const { city } = civilizationOf(catalogue, authored);
      const restored = dealt(nextCard, [city.card]);
      cityHeld = { ...city, card: restored.cards[0] };
      nextCard = restored.nextCard;
    }
    held.push([name, { city: cityHeld, settle: settleHeld, cards: cardsHeld }]);
  }

  return {
    campaign: {
      technologies: learned,
      influence,
      nextCard,
      collection: collection.flatMap(({ card }) => (owned.has(card.number) ? [card] : [])),
      civilizations: Object.fromEntries(held),
      pins,
      unshown,
      tutorialsSeen,
      tutorialsRaised,
    },
    dropped,
  };
}

function integer(catalogue: Catalogue, slot: Slot): number {
  if (!Number.isInteger(slot.raw)) refused(catalogue, slot, 'is not an integer');
  return slot.raw as number;
}

/** An integer counting something, refused below its least with the reason said of what holds it. */
function count(
  catalogue: Catalogue,
  slot: Slot,
  subject: Slot,
  reason: (value: number) => string,
  least = 0,
): number {
  const value = integer(catalogue, slot);
  if (value < least) refused(catalogue, subject, reason(value));
  return value;
}

/** Numbers dealt from a next number: each is refused unless it is below that one and held once. */
function dealtOnce(
  catalogue: Catalogue,
  held: readonly { readonly slot: Slot; readonly number: number }[],
  next: number,
  names: { readonly next: string; readonly numbered: string },
): void {
  const seen = new Set<number>();
  for (const { slot, number } of held) {
    if (number >= next) {
      refused(catalogue, slot, `is numbered ${number}, not below ${names.next} ${next}`);
    }
    if (seen.has(number)) {
      refused(catalogue, slot, `is numbered ${number}, a number another ${names.numbered} holds`);
    }
    seen.add(number);
  }
}

/** How far a city section's city sees and the idle population it opens with. */
function cityCounts(
  catalogue: Catalogue,
  slot: Slot,
  field: (name: string) => Slot,
): { readonly sight: number; readonly idle: number } {
  return {
    sight: count(catalogue, field('sight'), slot, (sight) => `sees ${sight}`),
    idle: count(catalogue, field('idle'), slot, (idle) => `opens with ${idle} idle`),
  };
}

function flag(catalogue: Catalogue, slot: Slot): boolean {
  if (typeof slot.raw !== 'boolean') refused(catalogue, slot, 'is not true or false');
  return slot.raw;
}

function string(catalogue: Catalogue, slot: Slot): string {
  if (typeof slot.raw !== 'string') refused(catalogue, slot, 'is not a string');
  return slot.raw;
}

/** An id, resolved through the lookup of what it names: one the catalogue does not hold is refused. */
function id(
  catalogue: Catalogue,
  slot: Slot,
  lookup: (catalogue: Catalogue, id: string) => unknown,
): string {
  const named = string(catalogue, slot);
  lookup(catalogue, named);
  return named;
}

function object(catalogue: Catalogue, slot: Slot): Readonly<Record<string, unknown>> {
  const { raw } = slot;
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) {
    refused(catalogue, slot, 'is not an object');
  }
  return raw as Record<string, unknown>;
}

function integers(catalogue: Catalogue, slot: Slot): Record<string, number> {
  return Object.fromEntries(
    Object.entries(object(catalogue, slot)).map(([name, raw]) => [
      name,
      integer(catalogue, { raw, at: `${slot.at}.${name}` }),
    ]),
  );
}

/** The fields of an object of the save, by name; one it does not carry is absent. */
function record(catalogue: Catalogue, slot: Slot): (name: string) => Slot {
  const fields = object(catalogue, slot);
  return (name) => ({
    raw: Object.hasOwn(fields, name) ? fields[name] : undefined,
    at: slot.at === '' ? name : `${slot.at}.${name}`,
  });
}

function list<T>(catalogue: Catalogue, slot: Slot, each: (item: Slot) => T): T[] {
  if (!Array.isArray(slot.raw)) refused(catalogue, slot, 'is not a list');
  return slot.raw.map((raw, index) => each({ raw, at: `${slot.at}[${index}]` }));
}

function optional<T>(slot: Slot, read: (slot: Slot) => T): T | undefined {
  return slot.raw === undefined ? undefined : read(slot);
}

function chronicleOf(catalogue: Catalogue, slot: Slot): Chronicle {
  const field = record(catalogue, slot);
  const content = string(catalogue, field('content'));
  checkContent(catalogue, { content });
  const coords = (item: Slot): TileCoords => coordsIn(catalogue, record(catalogue, item));
  const age = id(catalogue, field('age'), ageOf);
  const region = id(catalogue, field('region'), (read, named) => scheduleOf(read, age, named));
  const units = list(catalogue, field('units'), (item) => ({
    slot: item,
    unit: unitOf(catalogue, item),
  }));
  const nextUnit = count(
    catalogue,
    field('nextUnit'),
    slot,
    (next) =>
      `holds the next unit number ${next}, below the first unit number ${FIRST_UNIT_NUMBER}`,
    FIRST_UNIT_NUMBER,
  );
  dealtOnce(
    catalogue,
    units.flatMap(({ slot: item, unit }) => [
      { slot: item, number: unit.id },
      ...(unit.carrier === undefined
        ? []
        : [{ slot: record(catalogue, item)('carrier'), number: unit.carrier.id }]),
    ]),
    nextUnit,
    { next: 'the next unit number', numbered: 'unit' },
  );
  const nextKey = count(
    catalogue,
    field('nextKey'),
    slot,
    (next) => `holds the next key ${next}, below the first key ${FIRST_KEY}`,
    FIRST_KEY,
  );
  const pile = (name: string): { slot: Slot; card: ChronicleCard }[] =>
    list(catalogue, field(name), (item) => ({ slot: item, card: cardIn(catalogue, item) }));
  const drawPile = pile('drawPile');
  const hand = pile('hand');
  const discardPile = pile('discardPile');
  const exhaustPile = pile('exhaustPile');
  dealtOnce(
    catalogue,
    [...drawPile, ...hand, ...discardPile, ...exhaustPile].map(({ slot: item, card }) => ({
      slot: item,
      number: card.key,
    })),
    nextKey,
    { next: 'the next key', numbered: 'card' },
  );
  const tiles = list(catalogue, field('tiles'), (item) => tileOf(catalogue, item));
  const piles = {
    drawPile: drawPile.map(({ card }) => card),
    hand: hand.map(({ card }) => card),
    discardPile: discardPile.map(({ card }) => card),
    exhaustPile: exhaustPile.map(({ card }) => card),
  };
  return {
    content,
    age,
    region,
    seed: integer(catalogue, field('seed')),
    rng: rngOf(catalogue, field('rng')),
    tiles,
    snapshots: list(catalogue, field('snapshots'), (item) => snapshotOf(catalogue, item)),
    rivers: list(catalogue, field('rivers'), (river) =>
      list(catalogue, river, (item) => cornerOf(catalogue, item)),
    ),
    centre: list(catalogue, field('centre'), coords),
    citySection: citySectionOf(catalogue, field('citySection')),
    city: optional(field('city'), (item) => onMap(catalogue, item, tiles)),
    ...cityRowsOf(catalogue, slot, tiles),
    turn: count(catalogue, field('turn'), slot, (turn) => `stands on turn ${turn}`),
    timeline: timelineOf(catalogue, field('timeline'), age, region),
    deals: list(catalogue, field('deals'), (item) => dealOf(catalogue, item, piles)),
    neutral: optional(field('neutral'), (item) => ({
      city: onMap(catalogue, record(catalogue, item)('city'), tiles),
      ...cityRowsOf(catalogue, item, tiles),
    })),
    relations: optional(field('relations'), (item) => relationsIn(catalogue, item)),
    units: units.map(({ unit }) => unit),
    nextUnit,
    nextKey,
    ...piles,
    achievements: list(catalogue, field('achievements'), (item) => {
      const held = record(catalogue, item);
      const named = id(catalogue, held('id'), (read, achievement) =>
        achievementOf(read, age, achievement),
      );
      const subgoalTallies = optional(held('subgoalTallies'), (slot) =>
        subgoalTalliesOf(catalogue, slot, age, named),
      );
      return {
        id: named,
        reached: flag(catalogue, held('reached')),
        tally: integers(catalogue, held('tally')),
        ...(subgoalTallies === undefined ? {} : { subgoalTallies }),
      };
    }),
    ending: optional(field('ending'), (item) => endingOf(catalogue, item)),
  };
}

/** The tallies of an achievement's subgoals, by subgoal; one naming a subgoal it does not declare is refused. */
function subgoalTalliesOf(
  catalogue: Catalogue,
  slot: Slot,
  age: string,
  achievement: string,
): Record<string, Tally> {
  const { subgoals = {} } = achievementOf(catalogue, age, achievement);
  const field = record(catalogue, slot);
  return Object.fromEntries(
    Object.keys(object(catalogue, slot)).map((subgoal) => {
      if (!Object.hasOwn(subgoals, subgoal)) {
        refused(catalogue, slot, `names no subgoal ${subgoal} of the achievement ${achievement}`);
      }
      return [subgoal, integers(catalogue, field(subgoal))];
    }),
  );
}

/** A tile the save names; one the map does not hold is refused. */
function onMap(catalogue: Catalogue, slot: Slot, tiles: readonly Tile[]): TileCoords {
  const coord = coordsIn(catalogue, record(catalogue, slot));
  if (tileAt(tiles, coord) === undefined) {
    refused(catalogue, slot, `names ${tileKey(coord)}, a tile the map does not hold`);
  }
  return coord;
}

/**
 * The rows of a city, the player's or the neutral's: a tile held that the map does not hold, a
 * population below nought, and an assigned tile the city does not hold are refused.
 */
function cityRowsOf(catalogue: Catalogue, slot: Slot, tiles: readonly Tile[]): CityRows {
  const field = record(catalogue, slot);
  const held = list(catalogue, field('held'), (item) => onMap(catalogue, item, tiles));
  const heldKeys = new Set(held.map(tileKey));
  return {
    held,
    population: count(
      catalogue,
      field('population'),
      slot,
      (population) => `holds ${population} population`,
    ),
    assigned: list(catalogue, field('assigned'), (item) => {
      const coord = coordsIn(catalogue, record(catalogue, item));
      if (!heldKeys.has(tileKey(coord))) {
        refused(catalogue, item, `names ${tileKey(coord)}, a tile its city does not hold`);
      }
      return coord;
    }),
    resources: resourcesOf(catalogue, field('resources')),
  };
}

function rngOf(catalogue: Catalogue, slot: Slot): Rng {
  const words = list(catalogue, slot, (item) => integer(catalogue, item));
  if (words.length !== 4) refused(catalogue, slot, `holds ${words.length} words, not 4`);
  const [a, b, c, d] = words;
  return [a, b, c, d];
}

function coordsIn(catalogue: Catalogue, field: (name: string) => Slot): TileCoords {
  return { q: integer(catalogue, field('q')), r: integer(catalogue, field('r')) };
}

function citySectionOf(catalogue: Catalogue, slot: Slot): CitySection {
  const field = record(catalogue, slot);
  return {
    building: id(catalogue, field('building'), buildingKind),
    ...cityCounts(catalogue, slot, field),
    card: id(catalogue, field('card'), cardOf),
  };
}

function cornerOf(catalogue: Catalogue, slot: Slot): Corner {
  const field = record(catalogue, slot);
  return { x: integer(catalogue, field('x')), y: integer(catalogue, field('y')) };
}

function tileOf(catalogue: Catalogue, slot: Slot): Tile {
  const field = record(catalogue, slot);
  return {
    ...coordsIn(catalogue, field),
    terrain: id(catalogue, field('terrain'), terrainKind),
    feature: optional(field('feature'), (item) => id(catalogue, item, featureKind)),
    improvements: list(catalogue, field('improvements'), (item) =>
      id(catalogue, item, improvementKind),
    ),
    building: optional(field('building'), (item) => id(catalogue, item, buildingKind)),
    waitsFrom: optional(field('waitsFrom'), (item) =>
      count(catalogue, item, slot, (turn) => `waits from turn ${turn}`),
    ),
  };
}

function snapshotOf(catalogue: Catalogue, slot: Slot): Snapshot {
  const field = record(catalogue, slot);
  return {
    ...coordsIn(catalogue, field),
    tile: tileOf(catalogue, field('tile')),
    holder: optional(field('holder'), (item) => cityFactionOf(catalogue, item)),
    unit: optional(field('unit'), (item): SnapshotUnit => {
      const standing = record(catalogue, item);
      return {
        ...selfOf(catalogue, item),
        faction: scriptedFactionOf(catalogue, standing('faction')),
        prepared: flag(catalogue, standing('prepared')),
      };
    }),
  };
}

/** A timeline of the region's schedule: a capstone the schedule does not name is refused. */
function timelineOf(catalogue: Catalogue, slot: Slot, age: string, region: string): Timeline {
  const { capstones } = scheduleOf(catalogue, age, region);
  const field = record(catalogue, slot);
  const capstoneSlot = field('capstone');
  const capstone = record(catalogue, capstoneSlot);
  return {
    rng: rngOf(catalogue, field('rng')),
    next: count(catalogue, field('next'), slot, (turn) => `deals next on turn ${turn}`),
    capstone: {
      id: id(catalogue, capstone('id'), (read, named) => {
        if (!capstones.includes(named)) {
          refuse(read, `no capstone of the region ${region} is named ${named}`);
        }
      }),
      turn: count(catalogue, capstone('turn'), capstoneSlot, (turn) => `lands on turn ${turn}`),
    },
  };
}

/**
 * A deal of the chronicle's: a card's deal naming a key the hand does not hold, a card that deals
 * nothing, a key the draw pile does not hold, or no card dealt, is refused.
 */
function dealOf(
  catalogue: Catalogue,
  slot: Slot,
  piles: Pick<Chronicle, 'drawPile' | 'hand'>,
): Deal {
  const field = record(catalogue, slot);
  const kind = field('of');
  const of = string(catalogue, kind) as Deal['of'];
  switch (of) {
    case 'event':
      return { of, event: id(catalogue, field('event'), eventOf) };
    case 'capture':
      return {
        of,
        building: id(catalogue, field('building'), buildingKind),
        rewards: rewardsIn(catalogue, field('rewards')),
      };
    case 'card': {
      const cardSlot = field('card');
      const card = integer(catalogue, cardSlot);
      const dealing = cardKeyed(piles.hand, card);
      if (dealing === undefined) {
        refused(catalogue, cardSlot, `names the key ${card}, which the hand does not hold`);
      }
      if (cardDealOf(cardOf(catalogue, dealing.id)) === undefined) {
        refused(catalogue, cardSlot, `names the card ${dealing.id}, which deals nothing`);
      }
      const dealtSlot = field('dealt');
      const dealt = list(catalogue, dealtSlot, (item) => {
        const key = integer(catalogue, item);
        if (cardKeyed(piles.drawPile, key) === undefined) {
          refused(catalogue, item, `names the key ${key}, which the draw pile does not hold`);
        }
        return key;
      });
      if (dealt.length === 0) refused(catalogue, dealtSlot, 'deals no card');
      return { of, card, dealt };
    }
  }
  const unlisted: never = of;
  return refused(catalogue, kind, `names no kind of deal ${unlisted}`);
}

/** A capture's rewards: a card the catalogue does not hold, and copies below one, are refused. */
function rewardsIn(catalogue: Catalogue, slot: Slot): Rewards {
  const field = record(catalogue, slot);
  return Object.fromEntries(
    Object.keys(object(catalogue, slot)).map((card) => [
      id(catalogue, { raw: card, at: `${slot.at}.${card}` }, cardOf),
      count(catalogue, field(card), slot, (copies) => `deals ${copies} copies of ${card}`, 1),
    ]),
  );
}

function resourcesOf(catalogue: Catalogue, slot: Slot): Resources {
  const names: readonly string[] = RESOURCES;
  for (const name of Object.keys(object(catalogue, slot))) {
    if (!names.includes(name)) refused(catalogue, slot, `names no resource ${name}`);
  }
  const field = record(catalogue, slot);
  const stock = {} as Resources;
  for (const resource of RESOURCES) {
    stock[resource] = count(
      catalogue,
      field(resource),
      slot,
      (held) => `holds a stock of ${held} ${resource}`,
    );
  }
  return stock;
}

function factionOf(catalogue: Catalogue, slot: Slot): Faction {
  const faction = string(catalogue, slot) as Faction;
  switch (faction) {
    case 'player':
    case 'enemy':
    case 'neutral':
      return faction;
  }
  const unlisted: never = faction;
  return refused(catalogue, slot, `names no faction ${unlisted}`);
}

function scriptedFactionOf(catalogue: Catalogue, slot: Slot): ScriptedFaction {
  const faction = string(catalogue, slot) as ScriptedFaction;
  switch (faction) {
    case 'enemy':
    case 'neutral':
      return faction;
  }
  const unlisted: never = faction;
  return refused(catalogue, slot, `names no scripted faction ${unlisted}`);
}

function cityFactionOf(catalogue: Catalogue, slot: Slot): CityFaction {
  const whose = string(catalogue, slot) as CityFaction;
  switch (whose) {
    case 'player':
    case 'neutral':
      return whose;
  }
  const unlisted: never = whose;
  return refused(catalogue, slot, `names no city ${unlisted}`);
}

function relationsIn(catalogue: Catalogue, slot: Slot): Relations {
  const relations = string(catalogue, slot) as Relations;
  switch (relations) {
    case 'peace':
    case 'hostile':
      return relations;
  }
  const unlisted: never = relations;
  return refused(catalogue, slot, `names no relations ${unlisted}`);
}

/** What a unit is of itself, on the map or kept in a snapshot. */
function selfOf(
  catalogue: Catalogue,
  slot: Slot,
): Pick<Unit, 'stats' | 'movePoints' | 'action' | 'embarked'> {
  const field = record(catalogue, slot);
  return {
    stats: statsOf(catalogue, field('stats')),
    movePoints: count(
      catalogue,
      field('movePoints'),
      slot,
      (points) => `has ${points} move points left`,
    ),
    action: count(catalogue, field('action'), slot, (action) => `has ${action} action left`),
    embarked: flag(catalogue, field('embarked')),
  };
}

function unitOf(catalogue: Catalogue, slot: Slot): Unit {
  const field = record(catalogue, slot);
  const standing = {
    id: count(
      catalogue,
      field('id'),
      slot,
      (number) => `is numbered ${number}, below the first unit number ${FIRST_UNIT_NUMBER}`,
      FIRST_UNIT_NUMBER,
    ),
    tile: coordsIn(catalogue, record(catalogue, field('tile'))),
    ...selfOf(catalogue, slot),
    carrier: optional(field('carrier'), (item) => unitOf(catalogue, item)),
  };
  const faction = factionOf(catalogue, field('faction'));
  switch (faction) {
    case 'player':
      return { ...standing, faction };
    case 'enemy':
      return {
        ...standing,
        faction,
        script: id(catalogue, field('script'), unitScript),
        prepared: flag(catalogue, field('prepared')),
        camp: optional(field('camp'), (item) => coordsIn(catalogue, record(catalogue, item))),
      };
    case 'neutral':
      return {
        ...standing,
        faction,
        script: id(catalogue, field('script'), unitScript),
        prepared: flag(catalogue, field('prepared')),
      };
  }
}

function statsOf(catalogue: Catalogue, slot: Slot): UnitStats {
  const field = record(catalogue, slot);
  const stat = (name: keyof typeof LEAST_STATS): number =>
    count(catalogue, field(name), slot, (value) => `has a ${name} of ${value}`, LEAST_STATS[name]);
  return {
    type: id(catalogue, field('type'), unitKind),
    worker: flag(catalogue, field('worker')),
    health: stat('health'),
    damage: stat('damage'),
    range: stat('range'),
    move: stat('move'),
    action: stat('action'),
    sight: stat('sight'),
  };
}

/** A card of a pile, under its key, carrying every counter its content declares and no other. */
function cardIn(catalogue: Catalogue, slot: Slot): ChronicleCard {
  const field = record(catalogue, slot);
  const card = string(catalogue, field('id'));
  const declared = cardOf(catalogue, card).counters ?? {};
  const counters = field('counters');
  const carried = integers(catalogue, counters);
  for (const name of Object.keys(declared)) {
    if (!Object.hasOwn(carried, name)) {
      refused(catalogue, counters, `lacks the counter ${name} the card ${card} declares`);
    }
  }
  const key = count(
    catalogue,
    field('key'),
    slot,
    (below) => `is numbered ${below}, below the first key ${FIRST_KEY}`,
    FIRST_KEY,
  );
  return { ...cardMade(catalogue, card, carried), key };
}

function endingOf(catalogue: Catalogue, slot: Slot): Ending {
  const field = record(catalogue, slot);
  const turn = count(catalogue, field('turn'), slot, (ended) => `ended on turn ${ended}`);
  const named = field('outcome');
  const outcome = string(catalogue, named) as Ending['outcome'];
  switch (outcome) {
    case 'victory':
      return { turn, outcome };
    case 'defeat':
      return { turn, outcome, cause: causeOf(catalogue, field('cause')) };
  }
  const unlisted: never = outcome;
  return refused(catalogue, named, `names no outcome ${unlisted}`);
}

function causeOf(catalogue: Catalogue, slot: Slot): DefeatCause {
  const cause = string(catalogue, slot) as DefeatCause;
  switch (cause) {
    case 'capture':
    case 'population':
    case 'removal':
    case 'capstone':
    case 'abandon':
      return cause;
  }
  const unlisted: never = cause;
  return refused(catalogue, slot, `names no cause of defeat ${unlisted}`);
}
