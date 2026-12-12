import { expect, test } from 'vitest';
import {
  type Campaign,
  type CampaignCivilization,
  FIRST_CARD_NUMBER,
  newCampaign,
  paidInto,
  pinned,
  TUTORIALS,
  tutorialSeen,
  tutorialsTurned,
  unpinned,
} from './campaign';
import { bonusOf, catalogued, entered } from './catalogue';
import { apply, type Command, outcome, tilesClaimed } from './chronicle';
import { enemyEntering } from './enemies';
import {
  AGE,
  achievementIn,
  aimedAt,
  aimedAtNothing,
  besideTheNeutral,
  builtOn,
  CATALOGUE,
  CENSUS,
  CITY,
  CIVILIZATION,
  CIVILIZATION_ID,
  camping,
  chronicleSaved,
  cityOf,
  endedTurn,
  FALLOW,
  FEAST,
  FROST,
  field,
  GRANARY,
  HOARD,
  hoardedVictory,
  namesOf,
  onlyStocks,
  onTheNeutralCity,
  openedWithACamp,
  opening,
  plains,
  preparedOnTheCity,
  QUIET,
  REGION,
  reaching,
  SCRIPT,
  SITE,
  SURVEY,
  SURVEYED,
  skiff,
  standing,
  subgoaled,
  surveying,
  TITHE,
  TITHE_RISE,
  victoryOf,
  WORKER_SCRIPT,
  WORKING,
} from './fixtures';
import { tileKey } from './map';
import { RESOURCES } from './resources';
import { type ChronicleSave, keptAfter, readSave, writeSave } from './save';
import { addedToDrawPileTop } from './schedule';
import {
  type Chronicle,
  type CitySection,
  type Counters,
  FIRST_KEY,
  type NeutralCity,
} from './state';
import { FIRST_UNIT_NUMBER, LEAST_STATS, type Unit } from './units';

/** A campaign a won chronicle has paid into: technologies, influence, and cards in no section. */
function campaign(): Campaign {
  return paidInto(CATALOGUE, newCampaign(CATALOGUE, CIVILIZATION_ID), hoardedVictory()).campaign;
}

/** The fixture's civilization as the campaign holds it. */
function heldCivilization(held: Campaign): CampaignCivilization {
  return held.civilizations[CIVILIZATION_ID];
}

/** The campaign with the fixture's civilization changed. */
function withCivilization(
  held: Campaign,
  change: (civilization: CampaignCivilization) => object,
): object {
  return { ...held, civilizations: { [CIVILIZATION_ID]: change(heldCivilization(held)) } };
}

/** Where in the save the fixture's civilization stands. */
const CIVILIZATION_AT = `campaign.civilizations.${CIVILIZATION_ID}`;

/** The save's text with the chronicle it holds changed after it was written, on the content handed. */
function tampered(
  save: ChronicleSave,
  change: (chronicle: Chronicle) => object,
  catalogue = CATALOGUE,
): string {
  const written = JSON.parse(writeSave(catalogue, campaign(), save)) as ChronicleSave;
  return JSON.stringify({ ...written, chronicle: change(written.chronicle) });
}

/** What reading the text drops, the campaign beside the chronicle standing whole. */
function chronicleDropped(text: string, catalogue = CATALOGUE): readonly string[] {
  const read = readSave(catalogue, text);
  expect(read.campaign).toEqual(campaign());
  expect(read.chronicle).toBeUndefined();
  return read.dropped;
}

/**
 * The save's text with the campaign it holds, the won one unless another is handed, changed after it
 * was written beside a chronicle.
 */
function campaignTampered(change: (campaign: Campaign) => object, held = campaign()): string {
  const written = JSON.parse(writeSave(CATALOGUE, held, chronicleSaved())) as {
    campaign: Campaign;
  };
  return JSON.stringify({ ...written, campaign: change(written.campaign) });
}

/** What reading the text refuses of the campaign, the chronicle beside it standing whole. */
function campaignRefused(text: string): readonly string[] {
  const read = readSave(CATALOGUE, text);
  expect(read.campaign).toBeUndefined();
  expect(read.chronicle).toEqual(chronicleSaved());
  return read.dropped;
}

test('a chronicle saved and read back is the chronicle, and plays the next command to the same outcome', () => {
  const save = chronicleSaved();
  const read = readSave(CATALOGUE, writeSave(CATALOGUE, campaign(), save));
  const command: Command = { type: 'end-turn' };

  expect(read).toEqual({ campaign: campaign(), chronicle: save, dropped: [] });
  if (read.chronicle === undefined) throw new Error('the chronicle was dropped');
  const played = outcome(apply(CATALOGUE, read.chronicle.chronicle, command));
  expect(played.turn).toBe(save.chronicle.turn + 1);
  expect(played).toEqual(outcome(apply(CATALOGUE, save.chronicle, command)));
});

test('a chronicle saved and read back keeps every achievement’s tally, and counts on from it', () => {
  const [plain, , forest] = SURVEYED;
  const opened = surveying();
  const surveyed = outcome(apply(CATALOGUE, opened, aimedAt(opened, plain)));
  const save = { chronicle: surveyed, civilization: CIVILIZATION_ID };

  const read = readSave(CATALOGUE, writeSave(CATALOGUE, campaign(), save));

  expect(achievementIn(surveyed, SURVEY).tally).toEqual({ plain: 1 });
  expect(read.chronicle).toEqual(save);
  if (read.chronicle === undefined) throw new Error('the chronicle was dropped');
  const loaded = read.chronicle.chronicle;
  const counted = outcome(apply(CATALOGUE, loaded, aimedAt(loaded, forest)));
  expect(achievementIn(counted, SURVEY).reached).toBe(true);
});

test('a chronicle saved and read back keeps every subgoal’s tally, and one naming a subgoal its achievement does not declare, or a tally of no integer, is dropped', () => {
  const claiming = subgoaled(FEAST, { PH_Claimed: { ...tilesClaimed(), need: 1 } });
  const city = reaching([], { tiles: field(2), resources: onlyStocks({ culture: 9 }) });
  const claimed = outcome(apply(claiming, city, { type: 'claim', tile: { q: 0, r: 1 } }));
  const save = { chronicle: claimed, civilization: CIVILIZATION_ID };
  const at = claimed.achievements.findIndex(({ id }) => id === FEAST);
  const reading = (subgoalTallies: object): readonly string[] =>
    chronicleDropped(
      tampered(
        save,
        (chronicle) => ({
          ...chronicle,
          achievements: chronicle.achievements.map((held, place) =>
            place === at ? { ...held, subgoalTallies } : held,
          ),
        }),
        claiming,
      ),
      claiming,
    );
  const where = `the save's chronicle.achievements[${at}].subgoalTallies`;

  expect(achievementIn(claimed, FEAST).subgoalTallies).toEqual({ PH_Claimed: { claimed: 1 } });
  expect(readSave(claiming, writeSave(claiming, campaign(), save)).chronicle).toEqual(save);
  expect(reading({ PH_Unheld: {} })).toEqual([
    `fixture: ${where} names no subgoal PH_Unheld of the achievement ${FEAST}`,
  ]);
  expect(reading({ PH_Claimed: { claimed: 0.5 } })).toEqual([
    `fixture: ${where}.PH_Claimed.claimed is not an integer`,
  ]);
});

test('a chronicle saved with a unit embarked on a raft reads back with both as they stand, and the unit disembarks from it as it would have', () => {
  const raft = { q: 1, r: 0 };
  const city = cityOf(['urban'], {
    tiles: field(2, [raft]),
    units: [standing('player', CITY), skiff(raft)],
  });
  const embarked = endedTurn(
    outcome(apply(CATALOGUE, city, { type: 'move', unit: 1, tile: raft })),
  );
  const save = { chronicle: embarked, civilization: CIVILIZATION_ID };
  const ashore: Command = { type: 'move', unit: 1, tile: { q: 1, r: -1 } };

  const read = readSave(CATALOGUE, writeSave(CATALOGUE, campaign(), save));

  expect(embarked.units.map((unit) => [unit.id, unit.embarked])).toEqual([[1, true]]);
  expect(read.chronicle).toEqual(save);
  if (read.chronicle === undefined) throw new Error('the chronicle was dropped');
  const disembarked = outcome(apply(CATALOGUE, read.chronicle.chronicle, ashore));
  expect(disembarked).toEqual(outcome(apply(CATALOGUE, embarked, ashore)));
  expect(disembarked.units.map(({ id, tile }) => [id, tile])).toEqual([
    [1, { q: 1, r: -1 }],
    [2, raft],
  ]);
});

test('a chronicle saved with a unit of a kind carrying a bonus reads back whole: the bonus is the kind’s, never the unit’s', () => {
  const city = cityOf(['urban'], { tiles: field(2) });
  const led = entered(CATALOGUE, city, enemyEntering('PH_Chief', SCRIPT, { q: 1, r: 0 })).chronicle;
  const save = { chronicle: led, civilization: CIVILIZATION_ID };

  expect(bonusOf(CATALOGUE, led.units[0].stats)).toBeGreaterThan(0);
  expect(readSave(CATALOGUE, writeSave(CATALOGUE, campaign(), save)).chronicle).toEqual(save);
});

test('a chronicle saved with a camp mid-wait reads back with it waiting, and waits it out as it would have', () => {
  const waiting = camping({ odds: 1, wait: 2 });
  const entered = endedTurn(
    endedTurn(openedWithACamp(waiting), undefined, waiting),
    undefined,
    waiting,
  );
  const save = { chronicle: entered, civilization: CIVILIZATION_ID };
  const command: Command = { type: 'end-turn' };

  const read = readSave(waiting, writeSave(waiting, campaign(), save));

  expect(read.chronicle).toEqual(save);
  if (read.chronicle === undefined) throw new Error('the chronicle was dropped');
  const played = apply(waiting, read.chronicle.chronicle, command);
  expect(namesOf(played)).not.toContain('enter');
  expect(outcome(played)).toEqual(outcome(apply(waiting, entered, command)));
});

test('a chronicle saved with an enemy prepared reads back with it prepared, on the map and in the snapshot of its tile, and one whose snapshot keeps a unit of the player’s is dropped', () => {
  const city = cityOf(['urban'], { tiles: field(2), units: [standing('enemy', CITY)] });
  const prepared = outcome(apply(CATALOGUE, city, { type: 'end-turn' }));
  const save = { chronicle: prepared, civilization: CIVILIZATION_ID };
  const at = prepared.snapshots.findIndex(({ unit }) => unit !== undefined);
  const theirs = tampered(save, (chronicle) => ({
    ...chronicle,
    snapshots: chronicle.snapshots.map((snapshot, index) =>
      index === at ? { ...snapshot, unit: { ...snapshot.unit, faction: 'player' } } : snapshot,
    ),
  }));

  const read = readSave(CATALOGUE, writeSave(CATALOGUE, campaign(), save));

  expect(prepared.units[0]).toMatchObject({ faction: 'enemy', prepared: true });
  expect(prepared.snapshots[at]?.unit).toMatchObject({ faction: 'enemy', prepared: true });
  expect(read.chronicle).toEqual(save);
  expect(chronicleDropped(theirs)).toEqual([
    `fixture: the save's chronicle.snapshots[${at}].unit.faction names no scripted faction player`,
  ]);
});

test('a chronicle saved with the neutral hostile and a unit of its prepared reads back with both, and one naming no relations it knows is dropped', () => {
  const prepared = preparedOnTheCity();
  const save = { chronicle: prepared, civilization: CIVILIZATION_ID };

  const read = readSave(CATALOGUE, writeSave(CATALOGUE, campaign(), save));

  expect(prepared.relations).toBe('hostile');
  expect(prepared.units[0]).toMatchObject({ faction: 'neutral', prepared: true });
  expect(read.chronicle).toEqual(save);
  expect(
    chronicleDropped(tampered(save, (chronicle) => ({ ...chronicle, relations: 'war' }))),
  ).toEqual(["fixture: the save's chronicle.relations names no relations war"]);
});

test('a chronicle saved with a card on its exhaust pile reads back with it there', () => {
  const city = cityOf(['urban'], { hand: ['PH_Sow'] });
  const sown = outcome(apply(CATALOGUE, city, aimedAtNothing(city)));
  const save = { chronicle: sown, civilization: CIVILIZATION_ID };

  const read = readSave(CATALOGUE, writeSave(CATALOGUE, campaign(), save));

  expect(sown.exhaustPile).toHaveLength(1);
  expect(read.chronicle).toEqual(save);
});

test('a chronicle saved after a strike set its card’s counters reads back with the card at the values set', () => {
  const city = cityOf(['urban'], {
    hand: ['PH_Tithe'],
    resources: { food: TITHE, production: 0, military: 0, money: 0, science: 0, culture: 0 },
  });
  const struck = outcome(apply(CATALOGUE, city, { type: 'end-turn' }));
  const save = { chronicle: struck, civilization: CIVILIZATION_ID };

  const read = readSave(CATALOGUE, writeSave(CATALOGUE, campaign(), save));

  expect(struck.hand).toEqual([{ ...city.hand[0], counters: { food: TITHE + TITHE_RISE } }]);
  expect(read.chronicle).toEqual(save);
});

test('a chronicle saved waiting on a capture’s rewards reads back with the deal standing, and takes as it would have', () => {
  const site = { q: 2, r: 0 };
  const city = cityOf(['urban'], {
    tiles: builtOn(field(2), SITE, [site]),
    units: [standing('player', site)],
  });
  const dealt = outcome(apply(CATALOGUE, city, { type: 'end-turn' }));
  const save = { chronicle: dealt, civilization: CIVILIZATION_ID };
  const take: Command = { type: 'take', at: 0 };

  const read = readSave(CATALOGUE, writeSave(CATALOGUE, campaign(), save));

  expect(dealt.deals).toMatchObject([{ of: 'capture', building: SITE }]);
  expect(read.chronicle).toEqual(save);
  if (read.chronicle === undefined) throw new Error('the chronicle was dropped');
  expect(outcome(apply(CATALOGUE, read.chronicle.chronicle, take))).toEqual(
    outcome(apply(CATALOGUE, dealt, take)),
  );
  expect(
    chronicleDropped(
      tampered(save, (chronicle) => ({
        ...chronicle,
        deals: [{ of: 'capture', building: SITE, rewards: { PH_Idol: 0 } }],
      })),
    ),
  ).toEqual(["fixture: the save's chronicle.deals[0].rewards deals 0 copies of PH_Idol"]);
});

test('a chronicle saved waiting on a card’s deal reads back with the deal standing and the card in the hand, and takes as it would have', () => {
  const city = cityOf(['urban'], {
    hand: ['PH_Augury', 'PH_Harvest'],
    drawPile: ['PH_Farm', 'PH_Mine', 'PH_Stake'],
    resources: { food: 0, production: 0, military: 0, money: 0, science: 1, culture: 0 },
  });
  const dealt = outcome(apply(CATALOGUE, city, aimedAtNothing(city)));
  const save = { chronicle: dealt, civilization: CIVILIZATION_ID };
  const take: Command = { type: 'take', at: 1 };
  const [deal] = dealt.deals;
  const dealing = (changed: object): readonly string[] =>
    chronicleDropped(
      tampered(save, (chronicle) => ({ ...chronicle, deals: [{ ...deal, ...changed }] })),
    );

  const read = readSave(CATALOGUE, writeSave(CATALOGUE, campaign(), save));

  expect(deal).toMatchObject({ of: 'card', card: city.hand[0].key });
  expect(read.chronicle).toEqual(save);
  if (read.chronicle === undefined) throw new Error('the chronicle was dropped');
  expect(outcome(apply(CATALOGUE, read.chronicle.chronicle, take))).toEqual(
    outcome(apply(CATALOGUE, dealt, take)),
  );
  expect(dealing({ card: city.drawPile[0].key })).toEqual([
    `fixture: the save's chronicle.deals[0].card names the key ${city.drawPile[0].key}, which the hand does not hold`,
  ]);
  expect(dealing({ card: city.hand[1].key })).toEqual([
    "fixture: the save's chronicle.deals[0].card names the card PH_Harvest, which deals nothing",
  ]);
  expect(dealing({ dealt: [city.hand[1].key] })).toEqual([
    `fixture: the save's chronicle.deals[0].dealt[0] names the key ${city.hand[1].key}, which the draw pile does not hold`,
  ]);
  expect(dealing({ dealt: [] })).toEqual([
    "fixture: the save's chronicle.deals[0].dealt deals no card",
  ]);
});

test('a chronicle saved once the neutral’s city has fallen reads back without it, its relations hostile', () => {
  const fallen = endedTurn(onTheNeutralCity());
  const save = { chronicle: fallen, civilization: CIVILIZATION_ID };

  const read = readSave(CATALOGUE, writeSave(CATALOGUE, campaign(), save));

  expect(fallen.neutral).toBeUndefined();
  expect(fallen.relations).toBe('hostile');
  expect(read.chronicle).toEqual(save);
});

test('a chronicle saved on its settle phase, its city standing nowhere and no population, reads back', () => {
  const save = { chronicle: opening(plains(3)), civilization: CIVILIZATION_ID };

  expect(readSave(CATALOGUE, writeSave(CATALOGUE, campaign(), save)).chronicle).toEqual(save);
});

test('a campaign saved with no chronicle in progress reads back alone', () => {
  expect(readSave(CATALOGUE, writeSave(CATALOGUE, campaign()))).toEqual({
    campaign: campaign(),
    chronicle: undefined,
    dropped: [],
  });
});

test('a save carrying a card no catalogue holds drops its chronicle, and the campaign stands', () => {
  const text = tampered(chronicleSaved(), (chronicle) => ({
    ...chronicle,
    drawPile: [{ ...chronicle.drawPile[0], id: 'PH_Unheld' }, ...chronicle.drawPile.slice(1)],
  }));

  expect(chronicleDropped(text)).toEqual(['fixture: no card is named PH_Unheld']);
});

test('a chronicle carrying a card no catalogue holds is refused its save', () => {
  const save = chronicleSaved();
  const [card, ...rest] = save.chronicle.drawPile;
  const chronicle = { ...save.chronicle, drawPile: [{ ...card, id: 'PH_Unheld' }, ...rest] };

  expect(() => writeSave(CATALOGUE, campaign(), { ...save, chronicle })).toThrow(
    'fixture: no card is named PH_Unheld',
  );
});

test('a card in a save carries the counters its content declares, no fewer and no more', () => {
  const save = chronicleSaved();
  const chronicle = addedToDrawPileTop(CATALOGUE, save.chronicle, 'PH_Frost').chronicle;
  const [frost, ...rest] = chronicle.drawPile;
  const carrying = (counters: Counters): string =>
    tampered({ ...save, chronicle }, (written) => ({
      ...written,
      drawPile: [{ ...frost, counters }, ...rest],
    }));

  expect(readSave(CATALOGUE, carrying({ amount: FROST })).chronicle?.chronicle).toEqual(chronicle);
  expect(chronicleDropped(carrying({}))).toEqual([
    "fixture: the save's chronicle.drawPile[0].counters lacks the counter amount the card PH_Frost declares",
  ]);
  expect(chronicleDropped(carrying({ amount: FROST, thaw: 1 }))).toEqual([
    'fixture: the card PH_Frost declares no counter thaw',
  ]);
});

test('a save that is not JSON, or not an object, drops both its parts', () => {
  expect(readSave(CATALOGUE, '{"chronicle":')).toEqual({
    dropped: ['fixture: the save is not JSON'],
  });
  expect(readSave(CATALOGUE, '[]')).toEqual({ dropped: ['fixture: the save is not an object'] });
});

test('a chronicle that is not a chronicle’s shape is dropped', () => {
  const save = chronicleSaved();
  const [unit, ...others] = save.chronicle.units;
  const dropped = (change: (chronicle: Chronicle) => object): readonly string[] =>
    chronicleDropped(tampered(save, change));

  expect(dropped((chronicle) => ({ ...chronicle, rng: undefined }))).toEqual([
    "fixture: the save's chronicle.rng is not a list",
  ]);
  expect(dropped((chronicle) => ({ ...chronicle, turn: String(chronicle.turn) }))).toEqual([
    "fixture: the save's chronicle.turn is not an integer",
  ]);
  expect(dropped((chronicle) => ({ ...chronicle, seed: chronicle.seed + 0.5 }))).toEqual([
    "fixture: the save's chronicle.seed is not an integer",
  ]);
  expect(
    dropped((chronicle) => ({ ...chronicle, resources: { ...chronicle.resources, wood: 1 } })),
  ).toEqual(["fixture: the save's chronicle.resources names no resource wood"]);
  expect(
    dropped((chronicle) => ({
      ...chronicle,
      units: [{ ...unit, stats: { ...unit.stats, health: 1.5 } }, ...others],
    })),
  ).toEqual(["fixture: the save's chronicle.units[0].stats.health is not an integer"]);
  expect(
    dropped((chronicle) => ({ ...chronicle, units: [{ ...unit, faction: 'rival' }, ...others] })),
  ).toEqual(["fixture: the save's chronicle.units[0].faction names no faction rival"]);
});

test('a chronicle saved with a unit of the neutral’s reads back with its script, and one whose unit of the neutral’s names a script the catalogue does not hold is dropped', () => {
  const city = cityOf(['urban'], { tiles: field(2), units: [standing('neutral', { q: 1, r: 0 })] });
  const save = { chronicle: city, civilization: CIVILIZATION_ID };

  const read = readSave(CATALOGUE, writeSave(CATALOGUE, campaign(), save));

  expect(city.units[0]).toMatchObject({ faction: 'neutral' });
  expect(read.chronicle).toEqual(save);
  expect(
    chronicleDropped(
      tampered(save, (chronicle) =>
        firstUnit(chronicle, (unit) => ({ ...unit, script: 'PH_Unheld' })),
      ),
    ),
  ).toEqual(['fixture: no unit script is named PH_Unheld']);
});

test('a chronicle saved with the worker of the neutral’s it opened with reads back with it', () => {
  const opened = besideTheNeutral({ catalogue: WORKING, age: AGE });
  const save = { chronicle: opened, civilization: CIVILIZATION_ID };

  const read = readSave(WORKING, writeSave(WORKING, campaign(), save));

  expect(opened.units).toMatchObject([{ faction: 'neutral', script: WORKER_SCRIPT }]);
  expect(read.chronicle).toEqual(save);
});

/** The chronicle with its first unit changed. */
function firstUnit(chronicle: Chronicle, change: (unit: Unit) => object): Chronicle {
  const [unit, ...others] = chronicle.units;
  return { ...chronicle, units: [change(unit) as Unit, ...others] };
}

/** The chronicle with the first card of its hand keyed as handed. */
function firstCardKeyed(chronicle: Chronicle, key: number): Chronicle {
  const [card, ...others] = chronicle.hand;
  return { ...chronicle, hand: [{ ...card, key }, ...others] };
}

test.each<[string, (chronicle: Chronicle) => object, string]>([
  [
    'a city that sees a negative sight',
    (chronicle) => ({ ...chronicle, citySection: { ...chronicle.citySection, sight: -1 } }),
    'chronicle.citySection sees -1',
  ],
  [
    'a city that opens with a negative idle',
    (chronicle) => ({ ...chronicle, citySection: { ...chronicle.citySection, idle: -1 } }),
    'chronicle.citySection opens with -1 idle',
  ],
  ['a negative turn', (chronicle) => ({ ...chronicle, turn: -1 }), 'chronicle stands on turn -1'],
  [
    'a timeline dealing next on a negative turn',
    (chronicle) => ({ ...chronicle, timeline: { ...chronicle.timeline, next: -1 } }),
    'chronicle.timeline deals next on turn -1',
  ],
  [
    'a capstone landing on a negative turn',
    (chronicle) => ({
      ...chronicle,
      timeline: {
        ...chronicle.timeline,
        capstone: { ...chronicle.timeline.capstone, turn: -1 },
      },
    }),
    'chronicle.timeline.capstone lands on turn -1',
  ],
  ...RESOURCES.map((resource): [string, (chronicle: Chronicle) => object, string] => [
    `a negative stock of ${resource}`,
    (chronicle) => ({ ...chronicle, resources: { ...chronicle.resources, [resource]: -1 } }),
    `chronicle.resources holds a stock of -1 ${resource}`,
  ]),
  [
    'a negative population',
    (chronicle) => ({ ...chronicle, population: -1 }),
    'chronicle holds -1 population',
  ],
  [
    'a city standing with no population',
    (chronicle) => ({ ...chronicle, population: 0 }),
    'chronicle holds no population, its city standing',
  ],
  [
    'a city standing on a tile without its building',
    (chronicle) => ({
      ...chronicle,
      tiles: chronicle.tiles.map((tile) =>
        tileKey(tile) === tileKey(CITY) ? { ...tile, building: undefined } : tile,
      ),
    }),
    `chronicle.city names ${tileKey(CITY)}, a tile without the building ${CIVILIZATION.city.building}`,
  ],
  [
    'a next unit number below the first unit number',
    (chronicle) => ({ ...chronicle, nextUnit: FIRST_UNIT_NUMBER - 1 }),
    `chronicle holds the next unit number ${FIRST_UNIT_NUMBER - 1}, below the first unit number ${FIRST_UNIT_NUMBER}`,
  ],
  [
    'a unit numbered below the first unit number',
    (chronicle) => firstUnit(chronicle, (unit) => ({ ...unit, id: FIRST_UNIT_NUMBER - 1 })),
    `chronicle.units[0] is numbered ${FIRST_UNIT_NUMBER - 1}, below the first unit number ${FIRST_UNIT_NUMBER}`,
  ],
  [
    'a next key below the first key',
    (chronicle) => ({ ...chronicle, nextKey: FIRST_KEY - 1 }),
    `chronicle holds the next key ${FIRST_KEY - 1}, below the first key ${FIRST_KEY}`,
  ],
  [
    'a card keyed below the first key',
    (chronicle) => firstCardKeyed(chronicle, FIRST_KEY - 1),
    `chronicle.hand[0] is numbered ${FIRST_KEY - 1}, below the first key ${FIRST_KEY}`,
  ],
  ['no next key', ({ nextKey: _, ...written }) => written, 'chronicle.nextKey is not an integer'],
  [
    'a unit with negative move points left',
    (chronicle) => firstUnit(chronicle, (unit) => ({ ...unit, movePoints: -1 })),
    'chronicle.units[0] has -1 move points left',
  ],
  [
    'a unit with negative action left',
    (chronicle) => firstUnit(chronicle, (unit) => ({ ...unit, action: -1 })),
    'chronicle.units[0] has -1 action left',
  ],
  ...Object.entries(LEAST_STATS).map(
    ([stat, least]): [string, (chronicle: Chronicle) => object, string] => [
      `a unit with a ${stat} below ${least}`,
      (chronicle) =>
        firstUnit(chronicle, (unit) => ({ ...unit, stats: { ...unit.stats, [stat]: least - 1 } })),
      `chronicle.units[0].stats has a ${stat} of ${least - 1}`,
    ],
  ),
  [
    'an ending on a negative turn',
    (chronicle) => ({ ...chronicle, ending: { outcome: 'victory', turn: -1 } }),
    'chronicle.ending ended on turn -1',
  ],
])('a save whose chronicle holds %s drops it', (_, change, reason) => {
  expect(chronicleDropped(tampered(chronicleSaved(), change))).toEqual([
    `fixture: the save's ${reason}`,
  ]);
});

test('a save whose chronicle holds a unit number the next unit number does not exceed drops it', () => {
  const { nextUnit } = chronicleSaved().chronicle;

  expect(
    chronicleDropped(
      tampered(chronicleSaved(), (chronicle) =>
        firstUnit(chronicle, (unit) => ({ ...unit, id: nextUnit })),
      ),
    ),
  ).toEqual([
    `fixture: the save's chronicle.units[0] is numbered ${nextUnit}, not below the next unit number ${nextUnit}`,
  ]);
});

test('a save whose chronicle holds a card key the next key does not exceed drops it', () => {
  const { nextKey } = chronicleSaved().chronicle;

  expect(
    chronicleDropped(tampered(chronicleSaved(), (chronicle) => firstCardKeyed(chronicle, nextKey))),
  ).toEqual([
    `fixture: the save's chronicle.hand[0] is numbered ${nextKey}, not below the next key ${nextKey}`,
  ]);
});

test('a save whose chronicle holds one key on two cards of two piles drops it', () => {
  const { drawPile } = chronicleSaved().chronicle;

  expect(
    chronicleDropped(
      tampered(chronicleSaved(), (chronicle) => firstCardKeyed(chronicle, drawPile[0].key)),
    ),
  ).toEqual([
    `fixture: the save's chronicle.hand[0] is numbered ${drawPile[0].key}, a number another card holds`,
  ]);
});

test('a save whose chronicle holds two units of one number drops it', () => {
  const [unit] = chronicleSaved().chronicle.units;

  expect(
    chronicleDropped(
      tampered(chronicleSaved(), (chronicle) => ({
        ...chronicle,
        units: [unit, ...chronicle.units],
      })),
    ),
  ).toEqual([
    `fixture: the save's chronicle.units[1] is numbered ${unit.id}, a number another unit holds`,
  ]);
});

test('a save whose chronicle names no age, or an age the catalogue does not hold, drops it', () => {
  const save = chronicleSaved();

  expect(
    chronicleDropped(tampered(save, (chronicle) => ({ ...chronicle, age: undefined }))),
  ).toEqual(["fixture: the save's chronicle.age is not a string"]);
  expect(
    chronicleDropped(tampered(save, (chronicle) => ({ ...chronicle, age: 'PH_Unheld' }))),
  ).toEqual(['fixture: no age is named PH_Unheld']);
});

test('a save whose chronicle names no region, a region its age does not hold, or a capstone its region’s schedule does not name, drops it', () => {
  const save = chronicleSaved();
  const capstoned = (id: string) => (chronicle: Chronicle) => ({
    ...chronicle,
    timeline: { ...chronicle.timeline, capstone: { ...chronicle.timeline.capstone, id } },
  });

  expect(
    chronicleDropped(tampered(save, (chronicle) => ({ ...chronicle, region: undefined }))),
  ).toEqual(["fixture: the save's chronicle.region is not a string"]);
  expect(
    chronicleDropped(tampered(save, (chronicle) => ({ ...chronicle, region: 'PH_Unheld' }))),
  ).toEqual(['fixture: no region is named PH_Unheld']);
  expect(chronicleDropped(tampered(save, capstoned(FALLOW)))).toEqual([
    `fixture: no capstone of the region ${REGION} is named ${FALLOW}`,
  ]);
});

test('a save whose chronicle carries no city section, or one naming a building or a card the catalogue does not hold, drops it', () => {
  const save = chronicleSaved();
  const reading = (citySection: object | undefined): readonly string[] =>
    chronicleDropped(tampered(save, (chronicle) => ({ ...chronicle, citySection })));
  const section = save.chronicle.citySection;

  expect(reading(undefined)).toEqual([
    "fixture: the save's chronicle.citySection is not an object",
  ]);
  expect(reading({ ...section, building: 'PH_Fort' })).toEqual([
    'fixture: no building is named PH_Fort',
  ]);
  expect(reading({ ...section, card: 'PH_Unheld' })).toEqual([
    'fixture: no card is named PH_Unheld',
  ]);
  expect(reading({ ...section, sight: 1.5 })).toEqual([
    "fixture: the save's chronicle.citySection.sight is not an integer",
  ]);
});

test('a save whose chronicle carries no achievements, one its age does not own, one reached neither true nor false, or one carrying no tally, drops it', () => {
  const save = chronicleSaved();
  const reading = (achievements: object | undefined): readonly string[] =>
    chronicleDropped(tampered(save, (chronicle) => ({ ...chronicle, achievements })));
  const [first, ...rest] = save.chronicle.achievements;

  expect(save.chronicle.age).toBe(AGE);
  expect(first.id).toBe(HOARD);
  expect(reading(undefined)).toEqual(["fixture: the save's chronicle.achievements is not a list"]);
  expect(reading([{ ...first, id: 'PH_Unheld' }, ...rest])).toEqual([
    'fixture: no achievement is named PH_Unheld',
  ]);
  expect(reading([{ ...first, id: victoryOf(QUIET) }, ...rest])).toEqual([
    `fixture: no achievement is named ${victoryOf(QUIET)}`,
  ]);
  expect(reading([{ ...first, reached: 1 }, ...rest])).toEqual([
    "fixture: the save's chronicle.achievements[0].reached is not true or false",
  ]);
  expect(reading([{ ...first, tally: undefined }, ...rest])).toEqual([
    "fixture: the save's chronicle.achievements[0].tally is not an object",
  ]);
});

test('a chronicle saved with the neutral’s city reads back with it, and one whose neutral names a tile the map does not hold, a population below nought or an assigned tile it does not hold is dropped', () => {
  const save = {
    chronicle: endedTurn(besideTheNeutral()),
    civilization: CIVILIZATION_ID,
  };
  const { neutral } = save.chronicle;
  if (neutral === undefined) throw new Error('the chronicle holds no neutral');
  const reading = (change: (city: NeutralCity) => object): readonly string[] =>
    chronicleDropped(tampered(save, (chronicle) => ({ ...chronicle, neutral: change(neutral) })));
  const off = { q: 9, r: 9 };
  const unheld = { q: 2, r: 0 };

  expect(readSave(CATALOGUE, writeSave(CATALOGUE, campaign(), save)).chronicle).toEqual(save);
  expect(reading((city) => ({ ...city, city: off }))).toEqual([
    "fixture: the save's chronicle.neutral.city names 9,9, a tile the map does not hold",
  ]);
  expect(reading((city) => ({ ...city, held: [...city.held, off] }))).toEqual([
    "fixture: the save's chronicle.neutral.held[1] names 9,9, a tile the map does not hold",
  ]);
  expect(reading((city) => ({ ...city, population: -1 }))).toEqual([
    "fixture: the save's chronicle.neutral holds -1 population",
  ]);
  expect(reading((city) => ({ ...city, assigned: [...city.assigned, unheld] }))).toEqual([
    "fixture: the save's chronicle.neutral.assigned[1] names 2,0, a tile its city does not hold",
  ]);
});

test('a chronicle saved with snapshots inside either city’s border reads back with each inside it, and one whose snapshot names no city is dropped', () => {
  const save = {
    chronicle: endedTurn(besideTheNeutral()),
    civilization: CIVILIZATION_ID,
  };
  const holders = save.chronicle.snapshots.map(({ holder }) => holder);
  const misnamed = tampered(save, (chronicle) => ({
    ...chronicle,
    snapshots: chronicle.snapshots.map((snapshot, at) =>
      at === 0 ? { ...snapshot, holder: 'enemy' } : snapshot,
    ),
  }));

  expect(holders).toContain('player');
  expect(holders).toContain('neutral');
  expect(
    readSave(CATALOGUE, writeSave(CATALOGUE, campaign(), save)).chronicle?.chronicle.snapshots.map(
      ({ holder }) => holder,
    ),
  ).toEqual(holders);
  expect(chronicleDropped(misnamed)).toEqual([
    "fixture: the save's chronicle.snapshots[0].holder names no city enemy",
  ]);
});

test('a save whose chronicle’s city stands on, or holds, a tile the map does not hold, or has a tile assigned it does not hold, drops it, as the neutral’s does', () => {
  const save = chronicleSaved();
  const reading = (change: (chronicle: Chronicle) => object): readonly string[] =>
    chronicleDropped(tampered(save, change));
  const off = { q: 99, r: 99 };
  const unheld = save.chronicle.tiles.find(
    (tile) => !save.chronicle.held.some((coord) => tileKey(coord) === tileKey(tile)),
  );
  if (unheld === undefined) throw new Error('the city holds every tile of the map');
  const at = save.chronicle.assigned.length;

  expect(reading((chronicle) => ({ ...chronicle, city: off }))).toEqual([
    "fixture: the save's chronicle.city names 99,99, a tile the map does not hold",
  ]);
  expect(reading((chronicle) => ({ ...chronicle, held: [...chronicle.held, off] }))).toEqual([
    `fixture: the save's chronicle.held[${save.chronicle.held.length}] names 99,99, a tile the map does not hold`,
  ]);
  expect(
    reading((chronicle) => ({
      ...chronicle,
      assigned: [...chronicle.assigned, { q: unheld.q, r: unheld.r }],
    })),
  ).toEqual([
    `fixture: the save's chronicle.assigned[${at}] names ${tileKey(unheld)}, a tile its city does not hold`,
  ]);
});

test('a save written on one content version drops its chronicle on a catalogue of another, and its campaign stands', () => {
  const text = writeSave(CATALOGUE, campaign(), chronicleSaved());
  const next = catalogued({ ...CATALOGUE, version: 'fixture-next' });

  expect(readSave(next, text)).toEqual({
    campaign: campaign(),
    chronicle: undefined,
    dropped: ['fixture-next: a chronicle begun on fixture is played on no other content'],
  });
});

test('a campaign that is not a campaign’s shape is refused whole, and the chronicle beside it stands', () => {
  const refused = (change: (campaign: Campaign) => object): readonly string[] =>
    campaignRefused(campaignTampered(change));

  expect(refused(() => ({}))).toEqual(["fixture: the save's campaign.nextCard is not an integer"]);
  expect(
    campaignRefused(
      JSON.stringify({
        ...JSON.parse(writeSave(CATALOGUE, campaign(), chronicleSaved())),
        campaign: 1,
      }),
    ),
  ).toEqual(["fixture: the save's campaign is not an object"]);
  expect(refused((held) => ({ ...held, influence: String(held.influence) }))).toEqual([
    "fixture: the save's campaign.influence is not an integer",
  ]);
  expect(refused((held) => ({ ...held, technologies: {} }))).toEqual([
    "fixture: the save's campaign.technologies is not a list",
  ]);
  expect(refused((held) => ({ ...held, collection: [...held.collection, 'PH_Worker'] }))).toEqual([
    `fixture: the save's campaign.collection[${campaign().collection.length}] is not an object`,
  ]);
  expect(
    refused(({ civilizations, ...held }) => ({
      ...held,
      civilization: civilizations[CIVILIZATION_ID],
    })),
  ).toEqual(["fixture: the save's campaign.civilizations is not an object"]);
  expect(refused((held) => ({ ...held, civilizations: {} }))).toEqual([
    "fixture: the save's campaign.civilizations holds no civilization",
  ]);
  expect(
    refused((held) => withCivilization(held, (civilization) => ({ ...civilization, settle: 1 }))),
  ).toEqual([`fixture: the save's ${CIVILIZATION_AT}.settle is not a list`]);
  expect(
    refused((held) =>
      withCivilization(held, (civilization) => ({
        ...civilization,
        city: { ...civilization.city, sight: 1.5 },
      })),
    ),
  ).toEqual([`fixture: the save's ${CIVILIZATION_AT}.city.sight is not an integer`]);
  expect(
    refused((held) =>
      withCivilization(held, (civilization) => ({
        ...civilization,
        city: { ...civilization.city, idle: 'two' },
      })),
    ),
  ).toEqual([`fixture: the save's ${CIVILIZATION_AT}.city.idle is not an integer`]);
});

test('a campaign holding a card number the next number does not exceed, or a number two cards hold, is refused whole', () => {
  const held = campaign();
  const last = held.collection.length - 1;
  const [first, second, ...rest] = held.collection;

  expect(
    campaignRefused(
      campaignTampered((written) => ({ ...written, nextCard: written.nextCard - 1 })),
    ),
  ).toEqual([
    `fixture: the save's campaign.collection[${last}] is numbered ${held.nextCard - 1}, not below the next number ${held.nextCard - 1}`,
  ]);
  expect(
    campaignRefused(
      campaignTampered((written) => ({
        ...written,
        collection: [first, { ...second, number: first.number }, ...rest],
      })),
    ),
  ).toEqual([
    `fixture: the save's campaign.collection[1] is numbered ${first.number}, a number another card holds`,
  ]);
  expect(
    campaignRefused(
      campaignTampered((written) => ({
        ...written,
        collection: [
          { ...first, number: heldCivilization(held).city.card.number },
          second,
          ...rest,
        ],
      })),
    ),
  ).toEqual([
    `fixture: the save's campaign.collection[0] is numbered ${heldCivilization(held).city.card.number}, a number another card holds`,
  ]);
});

test('a campaign holding a card numbered below the first number is refused whole', () => {
  expect(
    campaignRefused(
      campaignTampered((written) => {
        const [first, ...rest] = written.collection;
        return { ...written, collection: [{ ...first, number: FIRST_CARD_NUMBER - 1 }, ...rest] };
      }),
    ),
  ).toEqual([
    `fixture: the save's campaign.collection[0] is numbered ${FIRST_CARD_NUMBER - 1}, below the first number ${FIRST_CARD_NUMBER}`,
  ]);
});

test('a campaign holding a next number below the first number is refused whole', () => {
  const below = FIRST_CARD_NUMBER - 1;

  expect(campaignRefused(campaignTampered((written) => ({ ...written, nextCard: below })))).toEqual(
    [
      `fixture: the save's campaign holds the next number ${below}, below the first number ${FIRST_CARD_NUMBER}`,
    ],
  );
});

test('a campaign holding negative influence is refused whole', () => {
  expect(campaignRefused(campaignTampered((written) => ({ ...written, influence: -1 })))).toEqual([
    "fixture: the save's campaign holds -1 influence",
  ]);
});

test('a campaign whose city sees a negative sight is refused whole', () => {
  expect(
    campaignRefused(
      campaignTampered((written) =>
        withCivilization(written, (civilization) => ({
          ...civilization,
          city: { ...civilization.city, sight: -1 },
        })),
      ),
    ),
  ).toEqual([`fixture: the save's ${CIVILIZATION_AT}.city sees -1`]);
});

test('a campaign whose city opens with a negative idle is refused whole', () => {
  expect(
    campaignRefused(
      campaignTampered((written) =>
        withCivilization(written, (civilization) => ({
          ...civilization,
          city: { ...civilization.city, idle: -1 },
        })),
      ),
    ),
  ).toEqual([`fixture: the save's ${CIVILIZATION_AT}.city opens with -1 idle`]);
});

/** What reading the text leaves of the campaign, and the reasons it dropped, the chronicle standing. */
function campaignRead(text: string): { campaign?: Campaign; dropped: readonly string[] } {
  const { chronicle, ...read } = readSave(CATALOGUE, text);
  expect(chronicle).toEqual(chronicleSaved());
  return read;
}

test('a technology the catalogue does not bring, or one named a second time, is dropped with its reason, and the rest stands', () => {
  const held = campaign();
  const [technology] = held.technologies;
  const at = held.technologies.length;

  expect(
    campaignRead(
      campaignTampered((written) => ({
        ...written,
        technologies: [...written.technologies, 'PH_Unheld', technology],
      })),
    ),
  ).toEqual({
    campaign: held,
    dropped: [
      `fixture: the save's campaign.technologies[${at}] names no technology PH_Unheld`,
      `fixture: the save's campaign.technologies[${at + 1}] names the technology ${technology} a second time`,
    ],
  });
});

test('a campaign’s pins write as a save and read back', () => {
  const held = campaign();
  const [technology] = held.pins;
  const moved = pinned(CATALOGUE, unpinned(held, technology), technology);

  expect(held.pins.length).toBeGreaterThan(1);
  expect(moved.pins).not.toEqual(held.pins);
  expect(readSave(CATALOGUE, writeSave(CATALOGUE, moved))).toEqual({
    campaign: moved,
    chronicle: undefined,
    dropped: [],
  });
});

test('a pin naming a technology the catalogue does not hold, one learned, one unknown or one named a second time is dropped with its reason, and the rest stand', () => {
  const held = campaign();
  const [technology] = held.pins;
  const at = held.pins.length;
  const read = (change: (written: Campaign) => object): ReturnType<typeof campaignRead> =>
    campaignRead(campaignTampered(change));

  expect(held.technologies).toContain(GRANARY);
  expect(held.pins).toContain(CENSUS);
  expect(
    read((written) => ({
      ...written,
      pins: [...written.pins, 'PH_Unheld', GRANARY, technology],
    })),
  ).toEqual({
    campaign: held,
    dropped: [
      `fixture: the save's campaign.pins[${at}] names no technology PH_Unheld`,
      `fixture: the save's campaign.pins[${at + 1}] names the learned technology ${GRANARY}`,
      `fixture: the save's campaign.pins[${at + 2}] names the technology ${technology} a second time`,
    ],
  });
  expect(read((written) => ({ ...written, technologies: [], unshown: [] }))).toEqual({
    campaign: {
      ...held,
      technologies: [],
      pins: held.pins.filter((pin) => pin !== CENSUS),
      unshown: [],
    },
    dropped: [
      `fixture: the save's campaign.pins[${held.pins.indexOf(CENSUS)}] names the unknown technology ${CENSUS}`,
    ],
  });
});

test('a campaign carrying no list of pins reads with nothing pinned, and a single pin beside it goes unread', () => {
  const held = campaign();
  const [technology] = held.pins;

  expect(
    campaignRead(campaignTampered(({ pins: _, ...written }) => ({ ...written, pin: technology }))),
  ).toEqual({ campaign: { ...held, pins: [] }, dropped: [] });
});

test('a technology a pay learned and the campaign screen has not shown, named by no technology of the catalogue, not learned, or named a second time, is dropped with its reason, and the rest stand', () => {
  const held = campaign();
  const [learning] = held.unshown;
  const at = held.unshown.length;

  expect(learning).toBeDefined();
  expect(held.technologies).not.toContain(CENSUS);
  expect(
    campaignRead(
      campaignTampered((written) => ({
        ...written,
        unshown: [
          ...written.unshown,
          { technology: 'PH_Unheld', pinned: false },
          { technology: CENSUS, pinned: true },
          learning,
        ],
      })),
    ),
  ).toEqual({
    campaign: held,
    dropped: [
      `fixture: the save's campaign.unshown[${at}] names no technology PH_Unheld`,
      `fixture: the save's campaign.unshown[${at + 1}] names the technology ${CENSUS}, which is not learned`,
      `fixture: the save's campaign.unshown[${at + 2}] names the technology ${learning.technology} a second time`,
    ],
  });
});

test('a campaign written with no technology kept unshown reads as holding none', () => {
  const held = campaign();

  expect(held.unshown.length).toBeGreaterThan(0);
  expect(campaignRead(campaignTampered(({ unshown: _, ...written }) => written))).toEqual({
    campaign: { ...held, unshown: [] },
    dropped: [],
  });
});

test('a new campaign has seen no tutorial, and every tutorial marked seen, one of them twice, writes as a save and reads back seen once each, in the order seen', () => {
  const order = [...TUTORIALS].reverse();
  const opened = newCampaign(CATALOGUE, CIVILIZATION_ID);
  const seen = tutorialSeen(order.reduce(tutorialSeen, opened), order[0]);

  expect(opened.tutorialsSeen).toEqual([]);
  expect(readSave(CATALOGUE, writeSave(CATALOGUE, seen))).toEqual({
    campaign: { ...opened, tutorialsSeen: order },
    chronicle: undefined,
    dropped: [],
  });
});

test('a tutorial seen that the game holds no tutorial of, or one named a second time, is dropped with its reason, and the rest stand', () => {
  const [tutorial] = TUTORIALS;
  const held = tutorialSeen(campaign(), tutorial);

  expect(
    campaignRead(
      campaignTampered(
        (written) => ({ ...written, tutorialsSeen: [tutorial, 'PH_Unheld', tutorial] }),
        held,
      ),
    ),
  ).toEqual({
    campaign: held,
    dropped: [
      `fixture: the save's campaign.tutorialsSeen[1] names no tutorial PH_Unheld`,
      `fixture: the save's campaign.tutorialsSeen[2] names the tutorial ${tutorial} a second time`,
    ],
  });
});

test('a campaign written with no list of tutorials seen reads as having seen none', () => {
  const [tutorial] = TUTORIALS;

  expect(
    campaignRead(
      campaignTampered(
        ({ tutorialsSeen: _, ...written }) => written,
        tutorialSeen(campaign(), tutorial),
      ),
    ),
  ).toEqual({ campaign: campaign(), dropped: [] });
});

test('a campaign raising no tutorial writes as a save and reads back raising none', () => {
  const off = tutorialsTurned(campaign());

  expect(off.tutorialsRaised).toBe(false);
  expect(readSave(CATALOGUE, writeSave(CATALOGUE, off))).toEqual({
    campaign: off,
    chronicle: undefined,
    dropped: [],
  });
});

test('a campaign written without whether tutorials are raised reads as raising them', () => {
  expect(
    campaignRead(
      campaignTampered(
        ({ tutorialsRaised: _, ...written }) => written,
        tutorialsTurned(campaign()),
      ),
    ),
  ).toEqual({ campaign: campaign(), dropped: [] });
});

test('whether tutorials are raised, written as neither true nor false, is dropped with its reason, and the campaign reads as raising them', () => {
  expect(
    campaignRead(
      campaignTampered(
        (written) => ({ ...written, tutorialsRaised: 'PH_Off' }),
        tutorialsTurned(campaign()),
      ),
    ),
  ).toEqual({
    campaign: campaign(),
    dropped: [`fixture: the save's campaign.tutorialsRaised is not true or false`],
  });
});

test('a card of the collection the catalogue does not hold is dropped, and every number the deck names it by with it', () => {
  const held = campaign();
  const [number] = heldCivilization(held).cards;
  const at = held.collection.findIndex((card) => card.number === number);

  expect(
    campaignRead(
      campaignTampered((written) => ({
        ...written,
        collection: written.collection.map((card, other) =>
          other === at ? { ...card, id: 'PH_Unheld' } : card,
        ),
      })),
    ),
  ).toEqual({
    campaign: {
      ...withCivilization(held, (civilization) => ({
        ...civilization,
        cards: civilization.cards.slice(1),
      })),
      collection: held.collection.filter((_, other) => other !== at),
    },
    dropped: [
      `fixture: the save's campaign.collection[${at}] names no card PH_Unheld`,
      `fixture: the save's ${CIVILIZATION_AT}.cards[0] names no card of the collection numbered ${number}`,
    ],
  });
});

test('a deck number naming no card of the collection, or naming one a second time, is dropped with its reason', () => {
  const held = campaign();
  const { cards, city } = heldCivilization(held);
  const [number] = cards;
  const at = cards.length;

  expect(
    campaignRead(
      campaignTampered((written) =>
        withCivilization(written, (civilization) => ({
          ...civilization,
          cards: [...civilization.cards, city.card.number, number],
        })),
      ),
    ),
  ).toEqual({
    campaign: held,
    dropped: [
      `fixture: the save's ${CIVILIZATION_AT}.cards[${at}] names no card of the collection numbered ${city.card.number}`,
      `fixture: the save's ${CIVILIZATION_AT}.cards[${at + 1}] names the card numbered ${number} a second time`,
    ],
  });
});

test('a card in a section its kind does not fit is dropped from the deck and kept in the collection', () => {
  const held = campaign();
  const [settle] = heldCivilization(held).settle;
  const [card, ...cards] = heldCivilization(held).cards;
  const idOf = (number: number): string | undefined =>
    held.collection.find((owned) => owned.number === number)?.id;

  expect(
    campaignRead(
      campaignTampered((written) =>
        withCivilization(written, (civilization) => ({
          ...civilization,
          settle: [card],
          cards: [settle, ...cards],
        })),
      ),
    ),
  ).toEqual({
    campaign: withCivilization(held, (civilization) => ({ ...civilization, settle: [], cards })),
    dropped: [
      `fixture: the save's ${CIVILIZATION_AT}.settle[0] holds the unit ${idOf(card)} in its settle section`,
      `fixture: the save's ${CIVILIZATION_AT}.cards[0] holds the settle card ${idOf(settle)} among its cards`,
    ],
  });
});

test('a copy of a hazard or of a camp’s reward is dropped from the collection, and every number the deck names it by with it', () => {
  const held = campaign();
  const owned = [
    { number: held.nextCard, id: 'PH_Hunger' },
    { number: held.nextCard + 1, id: 'PH_Spoils' },
  ];
  const at = held.collection.length;
  const cardsAt = heldCivilization(held).cards.length;
  const nextCard = held.nextCard + 2;

  expect(
    campaignRead(
      campaignTampered(() =>
        withCivilization(
          { ...held, nextCard, collection: [...held.collection, ...owned] },
          (civilization) => ({
            ...civilization,
            cards: [...civilization.cards, ...owned.map(({ number }) => number)],
          }),
        ),
      ),
    ),
  ).toEqual({
    campaign: { ...held, nextCard },
    dropped: [
      `fixture: the save's campaign.collection[${at}] names the hazard PH_Hunger`,
      `fixture: the save's campaign.collection[${at + 1}] names the trophy PH_Spoils`,
      `fixture: the save's ${CIVILIZATION_AT}.cards[${cardsAt}] names no card of the collection numbered ${held.nextCard}`,
      `fixture: the save's ${CIVILIZATION_AT}.cards[${cardsAt + 1}] names no card of the collection numbered ${held.nextCard + 1}`,
    ],
  });
});

test('a city section whose building the catalogue does not hold or names ground, whose card the catalogue does not hold, or whose card is not a settle card, is the one its civilization was authored with again, its card a new card', () => {
  const held = campaign();
  const restored = withCivilization({ ...held, nextCard: held.nextCard + 1 }, (civilization) => ({
    ...civilization,
    city: { ...CIVILIZATION.city, card: { number: held.nextCard, id: CIVILIZATION.city.card } },
  }));
  const cityRead = (city: object): ReturnType<typeof campaignRead> =>
    campaignRead(
      campaignTampered((written) =>
        withCivilization(written, (civilization) => ({
          ...civilization,
          city: { ...civilization.city, sight: CIVILIZATION.city.sight + 1, ...city },
        })),
      ),
    );
  const { card } = heldCivilization(held).city;

  expect(cityRead({ building: 'PH_Fort' })).toEqual({
    campaign: restored,
    dropped: [`fixture: the save's ${CIVILIZATION_AT}.city names no building PH_Fort`],
  });
  expect(cityRead({ building: 'PH_Mill' })).toEqual({
    campaign: restored,
    dropped: [
      `fixture: the save's ${CIVILIZATION_AT}.city names the building PH_Mill, which names the river`,
    ],
  });
  expect(cityRead({ card: { ...card, id: 'PH_Unheld' } })).toEqual({
    campaign: restored,
    dropped: [`fixture: the save's ${CIVILIZATION_AT}.city names no card PH_Unheld`],
  });
  expect(cityRead({ card: { ...card, id: 'PH_Harvest' } })).toEqual({
    campaign: restored,
    dropped: [
      `fixture: the save's ${CIVILIZATION_AT}.city holds the instant PH_Harvest in its city section`,
    ],
  });
});

test('a city section the save cannot resolve is the catalogue’s civilization’s of that name, and the catalogue’s first where it holds none of that name', () => {
  const first = { ...CIVILIZATION.city, sight: CIVILIZATION.city.sight + 3 };
  const catalogue = catalogued({
    ...CATALOGUE,
    civilizations: { first: { ...CIVILIZATION, city: first }, ...CATALOGUE.civilizations },
  });
  const held = campaign();
  const civilization = heldCivilization(held);
  const named = (name: string, city: CampaignCivilization['city'], nextCard: number): Campaign => ({
    ...held,
    nextCard,
    civilizations: { [name]: { ...civilization, city } },
  });
  const read = (name: string): Campaign | undefined =>
    readSave(
      catalogue,
      JSON.stringify({
        campaign: named(name, { ...civilization.city, building: 'PH_Fort' }, held.nextCard),
      }),
    ).campaign;
  const restored = (name: string, city: CitySection): Campaign =>
    named(name, { ...city, card: { number: held.nextCard, id: city.card } }, held.nextCard + 1);

  expect(read(CIVILIZATION_ID)).toEqual(restored(CIVILIZATION_ID, CIVILIZATION.city));
  expect(read('PH_Unheld')).toEqual(restored('PH_Unheld', first));
});

test('a chronicle naming a civilization the campaign does not hold is dropped, and the campaign stands', () => {
  const text = JSON.stringify({
    ...JSON.parse(writeSave(CATALOGUE, campaign(), chronicleSaved())),
    civilization: 'PH_Unheld',
  });

  expect(chronicleDropped(text)).toEqual([
    "fixture: the save's civilization names no civilization of the campaign named PH_Unheld",
  ]);
});

test('an ended chronicle is kept as the campaign it paid into and no chronicle; one in progress is kept beside the campaign, which it has not paid', () => {
  const opened = newCampaign(CATALOGUE, CIVILIZATION_ID);
  const won = hoardedVictory();
  const progress = chronicleSaved();

  expect(keptAfter(CATALOGUE, opened, { ...progress, chronicle: won })).toEqual({
    campaign: paidInto(CATALOGUE, opened, won).campaign,
    payment: paidInto(CATALOGUE, opened, won),
  });
  expect(keptAfter(CATALOGUE, opened, progress)).toEqual({
    campaign: opened,
    chronicle: progress,
  });
});

test('a campaign the reading would drop anything of, or refuse whole, is refused its save', () => {
  const held = campaign();

  expect(() =>
    writeSave(CATALOGUE, { ...held, technologies: [...held.technologies, 'PH_Unheld'] }),
  ).toThrow(
    `fixture: the save's campaign.technologies[${held.technologies.length}] names no technology PH_Unheld`,
  );
  expect(() => writeSave(CATALOGUE, { ...held, influence: -1 })).toThrow(
    "fixture: the save's campaign holds -1 influence",
  );
});
