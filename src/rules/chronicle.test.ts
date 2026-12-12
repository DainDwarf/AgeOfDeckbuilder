import { expect, test } from 'vitest';
import { type Achievement, achievementOf, ageOf, type Catalogue, capstoneOf } from './catalogue';
import {
  apply,
  type Command,
  drawPileEmptied,
  gainedFrom,
  launched,
  outcome,
  playsOn,
  sitesCaptured,
  subgoalsOn,
  terrainsPlayedOn,
  tilesClaimed,
  turnsPlaying,
  unitsKilledBy,
} from './chronicle';
import { growthThreshold } from './city';
import {
  AGE,
  achieved,
  achievementIn,
  aimedAt,
  aimedAtNothing,
  aimedAtUnit,
  attackOn,
  begunOn,
  besideTheNeutral,
  builtOn,
  CAMP,
  CAMPS,
  CATALOGUE,
  type Carrying,
  CITY,
  CIVILIZATION,
  CROWD,
  CROWD_NEED,
  camped,
  cityOf,
  claimOf,
  endedTurn,
  everyCard,
  FEAST,
  FEAST_NEED,
  field,
  fullDraw,
  GRANARY,
  HOARD,
  HOARD_NEED,
  heldBy,
  idsOf,
  madeOf,
  NO_DEALS,
  NO_GROWTH,
  namesOf,
  neutralStanding,
  onlyStocks,
  opening,
  plains,
  QUIET,
  REGION,
  RIVERSIDE,
  reaching,
  riverBetween,
  SITE,
  type Standing,
  SURVEY,
  SURVEYED,
  settledLaunch,
  settledOn,
  stagedBy,
  standing,
  subgoaled,
  surveying,
  TILLAGE,
  victoryOf,
  worker,
} from './fixtures';
import { MOVE_POINT, type Tile, type TileCoords, tileAt, tileKey } from './map';
import { terrainKind } from './map-kinds';
import { RESOURCES } from './resources';
import { seedRng } from './rng';
import { inSight } from './sight';
import { type Change, leaf, type Stage, walked } from './stages';
import {
  type CardId,
  type Chronicle,
  type ChronicleAchievement,
  cardKeyed,
  cardsInPiles,
  cardsOutOfHand,
  FIRST_KEY,
  idle,
  withCityRows,
} from './state';

/** A disc of plain out to eight, with nothing on it but a fertile plain on its centre tile. */
function plainDisc(): Tile[] {
  return field(8).map(
    ({ q, r }): Tile =>
      tileKey({ q, r }) === tileKey(CITY)
        ? { q, r, terrain: 'plain', feature: 'PH_Fertile', improvements: [] }
        : { q, r, terrain: 'plain', improvements: [] },
  );
}

test('the same seed begins the same chronicle', () => {
  const begun = (seed: number): Chronicle =>
    launched(CATALOGUE, AGE, REGION, seed, CIVILIZATION, []).chronicle;

  expect(begun(1234)).toEqual(begun(1234));
  expect(begun(1235)).not.toEqual(begun(1234));
});

test('a chronicle survives JSON and carries its generator on', () => {
  const chronicle = launched(CATALOGUE, AGE, REGION, 1234, CIVILIZATION, []).chronicle;

  expect(JSON.parse(JSON.stringify(chronicle))).toEqual(chronicle);
  expect(chronicle.rng).not.toEqual(seedRng(chronicle.seed));
});

test('a chronicle opens on the settle phase with empty stores, the city standing nowhere, the civilization’s city section carried, its card in hand before the settle cards, and the centre part alone in sight', () => {
  const chronicle = launched(CATALOGUE, AGE, REGION, 1234, CIVILIZATION, []).chronicle;
  const centre = chronicle.centre.map(tileKey).sort();

  expect(chronicle.turn).toBe(0);
  for (const resource of RESOURCES) expect(chronicle.resources[resource]).toBe(0);
  expect(chronicle.city).toBeUndefined();
  expect(chronicle.population).toBe(0);
  expect(chronicle.held).toEqual([]);
  expect(chronicle.citySection).toEqual(CIVILIZATION.city);
  expect(idsOf(chronicle.hand)).toEqual([CIVILIZATION.city.card, ...CIVILIZATION.settle]);
  expect(idsOf(chronicle.drawPile).sort()).toEqual([...CIVILIZATION.cards].sort());
  expect(centre.length).toBeGreaterThan(1);
  expect([...inSight(CATALOGUE, chronicle)].sort()).toEqual(centre);
  expect(chronicle.snapshots.map(tileKey).sort()).toEqual(centre);
});

test('ending the turn moves the chronicle on to the next one', () => {
  const city = cityOf(['urban']);
  const second = outcome(apply(CATALOGUE, city, { type: 'end-turn' }));

  expect(second.turn).toBe(2);
  expect(outcome(apply(CATALOGUE, second, { type: 'end-turn' })).turn).toBe(3);
});

test('growth is staged on the food stock the income leaves, after the income and before the enemy phase', () => {
  const city = cityOf(['urban', 'plain'], {
    tiles: field(3),
    population: 2,
    resources: { food: 6, production: 0, military: 0, money: 0, science: 0, culture: 0 },
    units: [worker({ q: 1, r: 1 }), standing('enemy', { q: 3, r: 0 }, { move: MOVE_POINT })],
  });

  expect(stagedBy(city, { type: 'end-turn' })).toEqual([
    'income',
    'stock',
    'stock',
    'grow',
    'stock',
    'population',
    'enemy-phase',
    'move',
    'attack',
    'action-spent',
    'damaged',
    'turn',
    'turn',
    'refreshed',
  ]);
});

test('every stage of an end of turn is raised on the chronicle the leaf before it left, the first on the one the turn was ended on and a group on its first stage’s, and a refused command is one group raised on the chronicle it leaves', () => {
  const city = cityOf(['urban', 'plain'], {
    tiles: camped(field(3), [{ q: -3, r: 3 }]),
    population: 2,
    resources: { food: 6, production: 0, military: 0, money: 0, science: 0, culture: 0 },
    drawPile: fullDraw(),
    units: [worker({ q: 1, r: 1 }), standing('enemy', { q: 3, r: 0 }, { move: MOVE_POINT })],
  });
  const stages = apply(CATALOGUE, city, { type: 'end-turn' });

  let left = city;
  for (const stage of walked(stages)) {
    expect(stage.before).toBe(left);
    if (stage.kind === 'group' && stage.stages.length > 0) {
      expect(stage.before).toBe(stage.stages[0].before);
    }
    if (leaf(stage)) left = stage.chronicle;
  }
  expect(namesOf(stages)).toEqual(expect.arrayContaining(['grow', 'attack', 'turn', 'drawn']));

  const ended = outcome(stages);
  const [refusal, ...more] = apply(CATALOGUE, ended, { type: 'take', at: 0 });
  expect(more).toEqual([]);
  expect(refusal).toMatchObject({ kind: 'group', name: 'refused', stages: [] });
  expect(refusal.before).toBe(ended);
  expect(refusal.chronicle).toBe(ended);
});

test('the hand holds five cards on turn 1, and five again after every turn', () => {
  let chronicle = settledLaunch(CATALOGUE, AGE, REGION, 4242, CIVILIZATION, []);
  expect(chronicle.hand).toHaveLength(5);

  for (let turn = 0; turn < 6; turn++) {
    chronicle = endedTurn(chronicle);
    expect(chronicle.hand).toHaveLength(5);
  }
});

test('a play the rules refuse is one refused stage, on the chronicle as it stood', () => {
  const penniless = cityOf(['urban'], { hand: ['PH_Warrior'] });
  const command = aimedAtNothing(penniless);

  expect(stagedBy(penniless, command)).toEqual(['refused']);
  expect(outcome(apply(CATALOGUE, penniless, command))).toBe(penniless);
  expect(stagedBy(penniless, { type: 'play', key: penniless.nextKey, aim: 'none' })).toEqual([
    'refused',
  ]);
});

test('a play names its card by its key from any place of the hand, and a key the hand does not hold is refused', () => {
  const city = cityOf(['urban'], {
    hand: ['PH_Harvest', 'PH_March', 'PH_Harvest'],
    discardPile: ['PH_Stake'],
    resources: { food: 0, production: 0, military: 0, money: 0, science: 1, culture: 0 },
  });
  const [first, march, last] = city.hand;
  const lying = city.discardPile[0];

  const after = outcome(apply(CATALOGUE, city, { type: 'play', key: last.key, aim: 'none' }));

  expect(after.hand).toEqual([first, march]);
  expect(after.discardPile).toEqual([lying, last]);
  expect(stagedBy(city, { type: 'play', key: lying.key, aim: 'none' })).toEqual(['refused']);
});

test('a card that lands whole is played as one played group, closing on the chronicle its effect left', () => {
  const city = cityOf(['urban'], {
    hand: ['PH_Harvest'],
    resources: { food: 1, production: 0, military: 0, money: 0, science: 1, culture: 0 },
  });

  const stages = apply(CATALOGUE, city, aimedAtNothing(city));

  expect(namesOf(stages)).toEqual(['played', 'discarded', 'stock', 'stock']);
  expect(stages[0].chronicle.resources).toEqual({ ...city.resources, food: 3, science: 0 });
  expect(idsOf(stages[0].chronicle.discardPile)).toEqual(['PH_Harvest']);
});

/** What the one `played` group a play resolves as holds. A play resolving as anything else throws. */
function playedOver(chronicle: Chronicle, command: Command): readonly Stage[] {
  const stages = apply(CATALOGUE, chronicle, command);
  const [played] = stages;
  if (stages.length !== 1 || played.kind !== 'group' || played.name !== 'played') {
    throw new Error('the play resolves as no one played group');
  }
  expect(played.chronicle).toBe(played.stages[played.stages.length - 1].chronicle);
  return played.stages;
}

test('a card played goes to the discard pile, then pays its cost as one stock, then lands its effect', () => {
  const city = cityOf(['urban'], {
    hand: ['PH_Harvest', 'PH_March'],
    resources: { food: 1, production: 0, military: 0, money: 0, science: 1, culture: 0 },
  });

  const [discarded, paid, gained, ...rest] = playedOver(city, aimedAtNothing(city));

  expect([discarded, paid, gained].map(({ name }) => name)).toEqual([
    'discarded',
    'stock',
    'stock',
  ]);
  expect(rest).toEqual([]);
  expect(idsOf(discarded.chronicle.hand)).toEqual(['PH_March']);
  expect(idsOf(discarded.chronicle.discardPile)).toEqual(['PH_Harvest']);
  expect(discarded.chronicle.resources).toEqual(city.resources);
  expect(paid.chronicle.resources).toEqual({ ...city.resources, science: 0 });
  expect(gained.chronicle.resources).toEqual({ ...city.resources, food: 3, science: 0 });
});

test('a free card played raises no stock for its cost, and a card carrying banish is in no pile once played', () => {
  const city = cityOf(['urban'], { hand: ['PH_Idol'] });

  const [banished, gained, ...rest] = playedOver(city, aimedAtNothing(city));

  expect([banished, gained].map(({ name }) => name)).toEqual(['banished', 'stock']);
  expect(rest).toEqual([]);
  expect(everyCard(banished.chronicle)).toEqual([]);
  expect(gained.chronicle.resources.culture).toBe(city.resources.culture + 3);
});

test('a card carrying exhaust, played, lies on the exhaust pile from its place in the hand and never comes around; discarded unplayed, it comes around', () => {
  const city = cityOf(['urban'], { ...NO_GROWTH, hand: ['PH_Harvest', 'PH_Sprout'] });
  const played = aimedAtNothing(city, 1);

  const [exhausted] = playedOver(city, played);
  const after = outcome(apply(CATALOGUE, city, played));
  const cycled = endedTurn(endedTurn(after));

  expect(cardsOutOfHand(exhausted.before, exhausted.chronicle)).toEqual([city.hand[1]]);
  expect(idsOf(after.exhaustPile)).toEqual(['PH_Sprout']);
  expect(after.discardPile).toEqual([]);
  expect(idsOf(cycled.hand)).toEqual(['PH_Harvest']);
  expect(cycled.exhaustPile).toEqual(after.exhaustPile);
  expect(idsOf(endedTurn(city).hand).sort()).toEqual(['PH_Harvest', 'PH_Sprout']);
});

test('a card that becomes one carrying exhaust, played, lies on the exhaust pile as that card at its own counters', () => {
  const city = cityOf(['urban'], { hand: ['PH_Sow'] });

  const [moved] = playedOver(city, aimedAtNothing(city));
  const sown = outcome(apply(CATALOGUE, city, aimedAtNothing(city)));

  expect(moved.name).toBe('exhausted');
  expect(sown.exhaustPile).toEqual([
    { id: 'PH_Sprout', counters: { growth: 3 }, key: city.hand[0].key },
  ]);
  expect(sown.discardPile).toEqual([]);
});

test('a card that becomes another, played, lies on the discard pile as that card at its own counters and comes around as it', () => {
  const city = cityOf(['urban'], { hand: ['PH_Flood'] });

  const [moved] = playedOver(city, aimedAtNothing(city));
  const flooded = outcome(apply(CATALOGUE, city, aimedAtNothing(city)));
  const drawn = endedTurn(flooded);
  const ebbed = outcome(apply(CATALOGUE, drawn, aimedAtNothing(drawn)));

  const { key } = city.hand[0];
  expect(moved.name).toBe('discarded');
  expect(flooded.discardPile).toEqual([{ id: 'PH_Ebb', counters: { tide: 2 }, key }]);
  expect(drawn.hand).toEqual([{ id: 'PH_Ebb', counters: { tide: 2 }, key }]);
  expect(ebbed.discardPile).toEqual([{ id: 'PH_Flood', counters: { tide: 1 }, key }]);
});

test('a card that becomes another, discarded unplayed, comes around as it is', () => {
  const city = cityOf(['urban'], { hand: ['PH_Flood', 'PH_Ebb'] });

  expect(idsOf(endedTurn(city).hand).sort()).toEqual(['PH_Ebb', 'PH_Flood']);
});

test('a card whose effect moves nothing is played over its leaving and its cost alone', () => {
  const city = cityOf(['urban'], {
    hand: ['PH_Hunger'],
    resources: { food: 0, production: 3, military: 0, money: 0, science: 0, culture: 0 },
  });

  expect(playedOver(city, aimedAtNothing(city)).map(({ name }) => name)).toEqual([
    'banished',
    'stock',
  ]);
});

/** The first change of that name the walk meets. A tree holding none throws. */
function changeNamed(stages: readonly Stage[], name: Change['name']): Change {
  for (const stage of walked(stages)) {
    if (stage.kind === 'change' && stage.name === name) return stage;
  }
  throw new Error(`no ${name} change is staged`);
}

test('every card of a launched chronicle carries a key of its own, the copies in its hand included, each below the next key', () => {
  const launch = opening(plainDisc(), {
    civilization: { ...CIVILIZATION, settle: ['PH_Settle', 'PH_Settle'] },
  });
  const [, one, other] = launch.hand;
  const keys = cardsInPiles(launch).map(({ key }) => key);

  expect(one.id).toBe(other.id);
  expect(one.key).not.toBe(other.key);
  expect(new Set(keys).size).toBe(keys.length);
  expect(Math.min(...keys)).toBe(FIRST_KEY);
  expect(Math.max(...keys)).toBe(launch.nextKey - 1);
});

test('a card keeps its key from the draw pile through the hand, the discard pile, the shuffle and the next draw', () => {
  const city = cityOf(['urban'], { ...NO_GROWTH, drawPile: ['PH_Harvest', 'PH_Harvest'] });
  const [card] = city.drawPile;

  const drawn = endedTurn(city);
  const stages = apply(CATALOGUE, drawn, { type: 'end-turn' });

  expect(cardKeyed(drawn.hand, card.key)).toEqual(card);
  expect(cardKeyed(changeNamed(stages, 'discarded').chronicle.discardPile, card.key)).toEqual(card);
  expect(cardKeyed(changeNamed(stages, 'shuffled').chronicle.drawPile, card.key)).toEqual(card);
  expect(cardKeyed(outcome(stages).hand, card.key)).toEqual(card);
});

test('the cards out of the hand are found by key in the pile they went to, and a reward’s cards carry keys none held', () => {
  const copies = cityOf(['urban'], {
    hand: ['PH_Harvest', 'PH_Harvest'],
    resources: { food: 0, production: 0, military: 0, money: 0, science: 1, culture: 0 },
  });
  const second = apply(CATALOGUE, copies, aimedAtNothing(copies, 1));
  const played = changeNamed(second, 'discarded');

  expect(cardsOutOfHand(played.before, played.chronicle)).toEqual([copies.hand[1]]);
  expect(cardKeyed(played.chronicle.discardPile, copies.hand[1].key)).toEqual(copies.hand[1]);
  expect(outcome(second).hand).toEqual([copies.hand[0]]);

  const held = cityOf(['urban'], { hand: ['PH_Harvest', 'PH_March', 'PH_Harvest'] });
  const ended = changeNamed(apply(CATALOGUE, held, { type: 'end-turn' }), 'discarded');

  expect(cardsOutOfHand(ended.before, ended.chronicle)).toEqual(held.hand);
  expect(ended.chronicle.discardPile).toEqual(held.hand);

  const settling = settledOn(
    opening(plainDisc(), {
      civilization: { ...CIVILIZATION, settle: ['PH_Settle', 'PH_Settle'] },
    }),
    CITY,
  );
  const banished = changeNamed(apply(CATALOGUE, settling, { type: 'end-turn' }), 'banished');

  expect(cardsOutOfHand(banished.before, banished.chronicle)).toEqual(settling.hand);
  expect(banished.chronicle.hand).toEqual([]);

  const camp = { q: 4, r: 0 };
  const dealt = outcome(
    apply(
      CATALOGUE,
      cityOf(['urban'], {
        ...NO_GROWTH,
        tiles: camped(field(4), [camp]),
        drawPile: fullDraw(),
        units: [standing('player', camp)],
      }),
      { type: 'end-turn' },
    ),
  );

  const added = changeNamed(
    heldBy(apply(CATALOGUE, dealt, { type: 'take', at: 0 }), 'reward'),
    'added',
  );
  const rewards = added.chronicle.discardPile.filter(
    ({ key }) => cardKeyed(cardsInPiles(added.before), key) === undefined,
  );

  expect(rewards.length).toBeGreaterThan(0);
  expect(new Set(rewards.map(({ key }) => key)).size).toBe(rewards.length);
  expect(cardsInPiles(added.chronicle).length).toBe(
    cardsInPiles(added.before).length + rewards.length,
  );
  expect(added.chronicle.nextKey).toBe(added.before.nextKey + rewards.length);
});

test('a unit card is played over its cost, one population fewer, and the unit entering on the city’s tile', () => {
  const city = cityOf(['urban'], {
    hand: ['PH_Worker'],
    population: 3,
    resources: { food: 2, production: 0, military: 0, money: 0, science: 0, culture: 0 },
  });

  const held = playedOver(city, aimedAtNothing(city));
  const [, , fewer, entering] = held;

  expect(held.map(({ name }) => name)).toEqual(['discarded', 'stock', 'population', 'enter']);
  expect(fewer.chronicle.population).toBe(2);
  expect(fewer.chronicle.units).toEqual([]);
  expect(entering).toMatchObject({ tile: CITY });
  expect(entering.chronicle.units.map(({ tile }) => tile)).toEqual([CITY]);
});

test('a second settle raises no change for a row it leaves where it stood: the population already at what the settle gives', () => {
  const opened = opening(plainDisc(), { civilization: { ...CIVILIZATION, settle: ['PH_Settle'] } });
  const first = settledOn(opened, CITY);
  const moved = { q: 1, r: 0 };

  const held = playedOver(first, aimedAt(first, moved));

  expect(first.population).toBe(1 + CIVILIZATION.city.idle);
  expect(held.map(({ name }) => name)).toEqual([
    'banished',
    'retiled',
    'retiled',
    'held',
    'assigned',
    'settled',
  ]);
  expect(outcome(apply(CATALOGUE, first, aimedAt(first, moved))).city).toEqual(moved);
});

test('the settle is played over the card leaving and the settle’s own changes, all on the city’s tile', () => {
  const opened = opening(plainDisc(), { civilization: { ...CIVILIZATION, settle: [] } });

  const held = playedOver(opened, aimedAt(opened, CITY));
  const [banished, ...changes] = held;
  const [, built, holding, population, assigned, stood] = changes;

  expect(held.map(({ name }) => name)).toEqual([
    'banished',
    'retiled',
    'retiled',
    'held',
    'population',
    'assigned',
    'settled',
  ]);
  expect(banished.chronicle.hand).toEqual([]);
  for (const change of [...changes.slice(0, 3), assigned, stood]) {
    expect(change).toMatchObject({ tile: CITY });
  }
  expect(tileAt(built.chronicle.tiles, CITY)?.building).toBe(CIVILIZATION.city.building);
  expect(holding.chronicle.held).toEqual([CITY]);
  expect(population.chronicle.population).toBe(1 + CIVILIZATION.city.idle);
  expect(assigned.chronicle.assigned).toEqual([CITY]);
  for (const change of changes.slice(0, 4)) expect(change.chronicle.city).toBeUndefined();
  expect(stood.chronicle.city).toEqual(CITY);
  expect(outcome(apply(CATALOGUE, opened, aimedAt(opened, CITY))).ending).toBeUndefined();
});

test('the settle raises no ending: the city stands only once everything it runs on is in place', () => {
  const opened = opening(plainDisc(), { civilization: { ...CIVILIZATION, settle: [] } });

  const names = stagedBy(opened, aimedAt(opened, CITY));

  expect(names).not.toContain('ended');
  expect(names[names.length - 1]).toBe('settled');
});

test('ending the turn discards what is left of the hand', () => {
  const city = cityOf(['urban'], {
    hand: ['PH_March', 'PH_Farm'],
    drawPile: ['PH_Worker', 'PH_Worker', 'PH_Warrior', 'PH_Warrior', 'PH_Harvest'],
  });

  const after = outcome(apply(CATALOGUE, city, { type: 'end-turn' }));

  expect(idsOf(after.discardPile)).toEqual(['PH_March', 'PH_Farm']);
  expect(after.hand).toEqual(city.drawPile);
});

test('an emptied draw pile is refilled by shuffling the discard pile into it', () => {
  const spent = cityOf(['urban'], {
    discardPile: [
      'PH_Worker',
      'PH_Warrior',
      'PH_Farm',
      'PH_March',
      'PH_Harvest',
      'PH_Worker',
      'PH_Warrior',
    ],
  });

  const after = outcome(apply(CATALOGUE, spent, { type: 'end-turn' }));

  expect(after.hand).toHaveLength(5);
  expect(after.drawPile).toHaveLength(2);
  expect(after.discardPile).toEqual([]);
  expect(everyCard(after)).toEqual(everyCard(spent));
  expect(outcome(apply(CATALOGUE, spent, { type: 'end-turn' })).hand).toEqual(after.hand);
  expect(
    outcome(apply(CATALOGUE, { ...spent, rng: seedRng(99) }, { type: 'end-turn' })).hand,
  ).not.toEqual(after.hand);
});

test('a draw with nothing left anywhere draws what there is', () => {
  const city = cityOf(['urban'], { drawPile: ['PH_March', 'PH_Harvest'] });

  expect(idsOf(outcome(apply(CATALOGUE, city, { type: 'end-turn' })).hand)).toEqual([
    'PH_March',
    'PH_Harvest',
  ]);
});

test('the end of turn resolves in order, and its last stage is where the turn ends', () => {
  const city = cityOf(['urban', 'plain', 'forest'], {
    tiles: field(2),
    hand: ['PH_March', 'PH_Farm'],
    drawPile: ['PH_Worker', 'PH_Warrior', 'PH_Harvest'],
    discardPile: ['PH_Harvest', 'PH_Worker'],
    units: [worker({ q: 1, r: 0 }), standing('enemy', { q: 2, r: 0 })],
  });

  const stages = apply(CATALOGUE, city, { type: 'end-turn' });
  const ended = stages[stages.length - 1].chronicle;

  expect(namesOf(stages)).toEqual([
    'income',
    'stock',
    'stock',
    'discarded',
    'grow',
    'enemy-phase',
    'move',
    'attack',
    'action-spent',
    'damaged',
    'turn',
    'turn',
    'refreshed',
    'drawn',
    'shuffled',
    'drawn',
  ]);
  expect(ended).toEqual(outcome(stages));
  expect(ended.turn).toBe(city.turn + 1);
  expect(ended.hand).toHaveLength(5);
});

test('a phase the turn always has is staged every turn, empty or not, and an empty hand discards nothing', () => {
  const quiet = cityOf(['urban', 'plain'], {
    ...NO_GROWTH,
    tiles: field(1),
    drawPile: fullDraw(),
  });
  const stages = apply(CATALOGUE, quiet, { type: 'end-turn' });

  expect(namesOf(stages)).toEqual([
    'income',
    'stock',
    'stock',
    'grow',
    'enemy-phase',
    'turn',
    'turn',
    'drawn',
  ]);
  expect(heldBy(stages, 'grow')).toEqual([]);
  expect(heldBy(stages, 'enemy-phase')).toEqual([]);
});

test('the turn ticks first, then refreshes every unit short of full move points or action, in unit order, each on its tile', () => {
  const spent = { q: 2, r: 0 };
  const idleOne = { q: 0, r: 2 };
  const tired = { q: -2, r: 0 };
  const city = cityOf(['urban'], {
    ...NO_GROWTH,
    tiles: field(3),
    units: [
      standing('player', spent, {}, 0),
      standing('player', idleOne),
      standing('player', tired, {}, undefined, 0),
    ],
  });

  const [tick, ...refreshes] = heldBy(apply(CATALOGUE, city, { type: 'end-turn' }), 'turn');

  expect(tick.name).toBe('turn');
  expect(tick.chronicle.turn).toBe(city.turn + 1);
  expect(tick.chronicle.units).toEqual(city.units);
  expect(refreshes.map(({ name }) => name)).toEqual(['refreshed', 'refreshed']);
  expect(refreshes).toMatchObject([{ tile: spent }, { tile: tired }]);
  const after = refreshes[1].chronicle;
  for (const unit of after.units) {
    expect(unit.movePoints).toBe(unit.stats.move);
    expect(unit.action).toBe(unit.stats.action);
  }
});

test('a city whose last population a strike takes falls on the take, and grows nobody on the food stock of nought its growth threshold at no population would meet', () => {
  const last = cityOf(['urban'], { tiles: field(2), hand: ['PH_Hunger'] });

  const stages = apply(CATALOGUE, last, { type: 'end-turn' });
  const ended = outcome(stages);

  expect(namesOf(stages)).not.toContain('grow');
  expect(ended.population).toBe(0);
  expect(ended.resources.food).toBe(growthThreshold(ended, 'player'));
  expect(ended.ending).toEqual({ outcome: 'defeat', cause: 'population', turn: last.turn });
});

test('every card of the deck is in exactly one pile through a full cycle', () => {
  let chronicle = endedTurn(settledOn(opening(plains(3)), CITY));
  const deck = everyCard(chronicle);
  expect(deck).toHaveLength(CIVILIZATION.cards.length);

  for (let turn = 0; turn < 8; turn++) {
    chronicle = outcome(apply(CATALOGUE, chronicle, aimedAtNothing(chronicle)));
    chronicle = endedTurn(chronicle);
    expect(everyCard(chronicle)).toEqual(deck);
  }
});

test('the same command on the same chronicle gives the same chronicle back', () => {
  const city = cityOf(['urban', 'plain', 'forest', 'hills', 'coast']);
  const untouched = structuredClone(city);

  expect(outcome(apply(CATALOGUE, city, { type: 'end-turn' }))).toEqual(
    outcome(apply(CATALOGUE, city, { type: 'end-turn' })),
  );
  expect(city).toEqual(untouched);
});

test('the settle puts the city on its tile: its terrain and building, no feature, that tile alone held and staffed, and the card in no pile', () => {
  const opened = opening(plainDisc(), { civilization: { ...CIVILIZATION, settle: [] } });
  const settled = settledOn(opened, CITY);
  const centre = tileAt(settled.tiles, CITY);

  expect(settled.city).toEqual(CITY);
  expect(centre?.terrain).toBe('urban');
  expect(centre?.building).toBe(CIVILIZATION.city.building);
  expect(centre?.feature).toBeUndefined();
  for (const tile of settled.tiles) {
    if (tileKey(tile) === tileKey(CITY)) continue;
    expect(tile.terrain).toBe('plain');
    expect(tile.building).toBeUndefined();
  }
  expect(settled.held).toEqual([CITY]);
  expect(settled.assigned).toEqual([CITY]);
  expect(idle(settled)).toBe(CIVILIZATION.city.idle);
  expect(settled.hand).toEqual([]);
  expect(settled.discardPile).toEqual([]);
  expect(everyCard(settled)).toEqual([...CIVILIZATION.cards].sort());
});

test('ending the settle phase is refused while the city stands nowhere, and a chronicle standing nowhere never falls for its population', () => {
  const opened = opening(plains(3));

  expect(opened.population).toBe(0);
  expect(stagedBy(opened, { type: 'end-turn' })).toEqual(['refused']);
  expect(outcome(apply(CATALOGUE, opened, { type: 'end-turn' }))).toBe(opened);
  expect(outcome(apply(CATALOGUE, opened, aimedAtNothing(opened))).ending).toBe(undefined);
});

test('the end of the settle phase runs none of the cycle: turn 1 and its hand drawn, no income, no growth, and the settle cards left in hand banished', () => {
  const opened = opening(plains(3), { civilization: { ...CIVILIZATION, settle: ['PH_Settle'] } });
  const settled = settledOn(opened, CITY);
  const stocked: Chronicle = { ...settled, resources: { ...settled.resources, food: 99 } };

  const stages = apply(CATALOGUE, stocked, { type: 'end-turn' });
  const after = outcome(stages);

  expect(idsOf(stocked.hand)).toEqual(['PH_Settle']);
  expect(namesOf(stages)).toEqual(['turn', 'turn', 'banished', 'drawn']);
  const [, tick, banished] = [...walked(stages)];
  expect(tick.chronicle.turn).toBe(1);
  expect(tick.chronicle.hand).toEqual(stocked.hand);
  expect(banished.chronicle.hand).toEqual([]);
  expect(after.turn).toBe(1);
  expect(after.hand).toHaveLength(5);
  expect(after.resources).toEqual(stocked.resources);
  expect(after.population).toBe(stocked.population);
  expect(everyCard(after)).toEqual([...CIVILIZATION.cards].sort());
});

test('a settle card played is banished, and the hand holds the city section’s card, then the settle section in the deck’s order', () => {
  const opened = opening(plains(3), {
    civilization: { ...CIVILIZATION, cards: [], settle: ['PH_Stores', 'PH_Band'] },
  });

  const stocked = outcome(apply(CATALOGUE, opened, aimedAtNothing(opened, 1)));

  expect(idsOf(opened.hand)).toEqual([CIVILIZATION.city.card, 'PH_Stores', 'PH_Band']);
  expect(stocked.resources.food).toBe(2);
  expect(idsOf(stocked.hand)).toEqual([CIVILIZATION.city.card, 'PH_Band']);
  expect(stocked.discardPile).toEqual([]);
  expect(everyCard(stocked)).toEqual([CIVILIZATION.city.card, 'PH_Band'].sort());
});

test('a chronicle is launched with the achievements of its age whose technology is not learned and needs none that is not, none reached, in the order the age declares them', () => {
  const launchedWith = (learned: readonly string[]): readonly ChronicleAchievement[] =>
    launched(CATALOGUE, AGE, REGION, 1234, CIVILIZATION, learned).chronicle.achievements;

  expect(launchedWith([])).toEqual([
    { id: HOARD, reached: false, tally: {} },
    { id: FEAST, reached: false, tally: {} },
    { id: SURVEY, reached: false, tally: {} },
    { id: RIVERSIDE, reached: false, tally: {} },
    { id: victoryOf(AGE), reached: false, tally: {} },
  ]);
  expect(launchedWith([GRANARY])).toEqual([
    { id: FEAST, reached: false, tally: {} },
    { id: CROWD, reached: false, tally: {} },
    { id: SURVEY, reached: false, tally: {} },
    { id: RIVERSIDE, reached: false, tally: {} },
    { id: victoryOf(AGE), reached: false, tally: {} },
  ]);
  expect(() => launchedWith(['PH_Unheld'])).toThrow('fixture: no technology is named PH_Unheld');
});

test('an achievement its count meets on the chronicle as it is launched is recorded at the launch, one keeping a tally as any other', () => {
  const seen: Pick<Achievement, 'count' | 'need'> = {
    count: (_catalogue, chronicle) => chronicle.snapshots.length,
    need: 1,
  };
  const metAtOnce = achieved({
    [HOARD]: { ...achievementOf(CATALOGUE, AGE, HOARD), ...seen },
    [SURVEY]: { ...achievementOf(CATALOGUE, AGE, SURVEY), ...seen },
  });

  const launch = launched(metAtOnce, AGE, REGION, 1234, CIVILIZATION, []).chronicle;

  expect(launch.snapshots.length).toBeGreaterThan(0);
  expect(launch.achievements).toEqual([
    { id: HOARD, reached: true, tally: {} },
    { id: FEAST, reached: false, tally: {} },
    { id: SURVEY, reached: true, tally: {} },
    { id: RIVERSIDE, reached: false, tally: {} },
    { id: victoryOf(AGE), reached: false, tally: {} },
  ]);
  expect({ ...launch, achievements: [] }).toEqual({
    ...launched(CATALOGUE, AGE, REGION, 1234, CIVILIZATION, []).chronicle,
    achievements: [],
  });
});

test('an opening answers an `enter` for each camp in tile order, each holding the guards entered so far, then a `reached` for each achievement met, every stage charted and the last leaving the chronicle; on a map with no camp and nothing met it answers no stage', () => {
  const metAtOnce = achieved({
    [HOARD]: {
      ...achievementOf(CATALOGUE, AGE, HOARD),
      count: (_catalogue, chronicle) => chronicle.snapshots.length,
      need: 1,
    },
  });
  const tiles = camped(plains(5), CAMPS);
  const camps = tiles.filter((tile) => tile.building === CAMP.building).map(tileKey);
  const begun = begunOn(tiles, { catalogue: metAtOnce, age: AGE });
  const centre = begun.chronicle.centre.map(tileKey).sort();
  const changes = begun.stages.filter((stage): stage is Change => stage.kind === 'change');

  expect(changes).toHaveLength(begun.stages.length);
  expect(changes.map(({ name }) => name)).toEqual([...camps.map(() => 'enter'), 'reached']);
  expect(changes.flatMap((stage) => (stage.name === 'enter' ? [tileKey(stage.tile)] : []))).toEqual(
    camps,
  );
  expect(changes.map(({ chronicle }) => chronicle.units.length)).toEqual([
    ...camps.map((_, at) => at + 1),
    camps.length,
  ]);
  for (const { chronicle } of changes) {
    expect(chronicle.snapshots.map(tileKey).sort()).toEqual(centre);
  }
  expect(achievementIn(outcome(changes), HOARD).reached).toBe(true);
  expect(begun.chronicle).toBe(outcome(begun.stages));

  const bare = begunOn(plains(3));

  expect(bare.stages).toEqual([]);
  expect(bare.chronicle.snapshots.map(tileKey).sort()).toEqual(
    bare.chronicle.centre.map(tileKey).sort(),
  );
});

test('an achievement is recorded reached right after the change its count meets its need on, every stage after carries the record, and it is never read again', () => {
  const city = reaching([], {
    ...NO_GROWTH,
    tiles: field(1),
    drawPile: fullDraw(),
    resources: {
      food: HOARD_NEED - 1,
      production: 0,
      military: 0,
      money: 0,
      science: 0,
      culture: 0,
    },
  });
  const recorded = [
    { id: HOARD, reached: true, tally: {} },
    { id: FEAST, reached: false, tally: {} },
    { id: SURVEY, reached: false, tally: {} },
    { id: RIVERSIDE, reached: false, tally: {} },
    { id: victoryOf(AGE), reached: false, tally: {} },
  ];

  const stages = apply(CATALOGUE, city, { type: 'end-turn' });
  const played = [...walked(stages)];
  const at = played.findIndex(({ name }) => name === 'reached');
  const met = played[at - 1];

  expect(played.filter(({ name }) => name === 'reached')).toHaveLength(1);
  expect(met.name).toBe('stock');
  expect(met.chronicle.resources.food).toBeGreaterThanOrEqual(HOARD_NEED);
  expect(met.chronicle.achievements).toEqual(city.achievements);
  for (const stage of played.slice(0, at - 1)) {
    if (stage.kind === 'change') expect(stage.chronicle.resources.food).toBeLessThan(HOARD_NEED);
  }
  for (const stage of played.slice(at)) expect(stage.chronicle.achievements).toEqual(recorded);
  expect(outcome(stages).achievements).toEqual(recorded);
  expect(stagedBy(outcome(stages), { type: 'end-turn' })).not.toContain('reached');
});

test('two achievements one change meets are each recorded as a reached of its own, in the order the age declares them', () => {
  const city = reaching([], {
    hand: ['PH_Spoils'],
    resources: {
      food: HOARD_NEED - 1,
      production: 0,
      military: 0,
      money: 0,
      science: 0,
      culture: 0,
    },
  });

  const stages = apply(CATALOGUE, city, aimedAtNothing(city));
  const [, , gained, first, second] = [...walked(stages)];

  expect(FEAST_NEED).toBeGreaterThan(HOARD_NEED);
  expect(city.resources.food).toBeLessThan(HOARD_NEED);
  expect(gained.chronicle.resources.food).toBeGreaterThanOrEqual(FEAST_NEED);
  expect(namesOf(stages)).toEqual(['played', 'banished', 'stock', 'reached', 'reached']);
  expect(first.chronicle.achievements).toEqual([
    { id: HOARD, reached: true, tally: {} },
    { id: FEAST, reached: false, tally: {} },
    { id: SURVEY, reached: false, tally: {} },
    { id: RIVERSIDE, reached: false, tally: {} },
    { id: victoryOf(AGE), reached: false, tally: {} },
  ]);
  expect(second.chronicle.achievements).toEqual([
    { id: HOARD, reached: true, tally: {} },
    { id: FEAST, reached: true, tally: {} },
    { id: SURVEY, reached: false, tally: {} },
    { id: RIVERSIDE, reached: false, tally: {} },
    { id: victoryOf(AGE), reached: false, tally: {} },
  ]);
});

test('an achievement the launch did not name is never read, whatever its count', () => {
  const growing = (learned: readonly string[]): Chronicle =>
    reaching(learned, {
      tiles: field(1),
      held: [CITY],
      population: CROWD_NEED - 1,
      assigned: [CITY],
      drawPile: fullDraw(),
      resources: {
        food: 2 * (CROWD_NEED - 1),
        production: 0,
        military: 0,
        money: 0,
        science: 0,
        culture: 0,
      },
    });
  const named = apply(CATALOGUE, growing([GRANARY]), { type: 'end-turn' });
  const unnamed = apply(CATALOGUE, growing([]), { type: 'end-turn' });

  expect(heldBy(named, 'grow').map(({ name }) => name)).toEqual(['stock', 'population', 'reached']);
  expect(outcome(named).population).toBe(CROWD_NEED);
  expect(heldBy(unnamed, 'grow').map(({ name }) => name)).toEqual(['stock', 'population']);
  expect(outcome(unnamed).population).toBe(CROWD_NEED);
  expect(namesOf(unnamed)).not.toContain('reached');
});

test('a victory is followed by its achievement, recorded after the ending, and an achievement the same change meets is recorded before the ending', () => {
  const city = reaching([], {
    tiles: builtOn(field(2), TILLAGE, [{ q: 1, r: 0 }]),
    timeline: { ...NO_DEALS, capstone: { id: 'PH_Tillage', turn: 1 } },
    hand: ['PH_Cache'],
    resources: { food: HOARD_NEED, production: 0, military: 0, money: 0, science: 0, culture: 0 },
  });

  const stages = apply(CATALOGUE, city, aimedAtNothing(city));
  const [, banished, hoarded, ended, won] = [...walked(stages)];

  expect(namesOf(stages)).toEqual(['played', 'banished', 'reached', 'ended', 'reached']);
  expect(banished.chronicle.achievements).toEqual(city.achievements);
  expect(hoarded.chronicle.achievements).toEqual([
    { id: HOARD, reached: true, tally: {} },
    { id: FEAST, reached: false, tally: {} },
    { id: SURVEY, reached: false, tally: {} },
    { id: RIVERSIDE, reached: false, tally: {} },
    { id: victoryOf(AGE), reached: false, tally: {} },
  ]);
  expect(hoarded.chronicle.ending).toBeUndefined();
  expect(ended.chronicle.ending).toEqual({ outcome: 'victory', turn: city.turn });
  expect(ended.chronicle.achievements).toEqual(hoarded.chronicle.achievements);
  expect(won.chronicle.achievements).toEqual([
    { id: HOARD, reached: true, tally: {} },
    { id: FEAST, reached: false, tally: {} },
    { id: SURVEY, reached: false, tally: {} },
    { id: RIVERSIDE, reached: false, tally: {} },
    { id: victoryOf(AGE), reached: true, tally: {} },
  ]);
  expect(outcome(stages)).toBe(won.chronicle);
});

test('the fall’s ending is read as any change: a victory’s achievement is not reached on it, and one the fall meets is recorded right after it', () => {
  const quiet = ageOf(CATALOGUE, QUIET);
  const victory = achievementOf(CATALOGUE, QUIET, victoryOf(QUIET));
  const anyEnding: Catalogue = {
    ...CATALOGUE,
    ages: {
      ...CATALOGUE.ages,
      [QUIET]: {
        ...quiet,
        achievements: {
          [victoryOf(QUIET)]: {
            ...victory,
            count: (_catalogue, chronicle) => (chronicle.ending === undefined ? 0 : 1),
          },
        },
      },
    },
  };
  const last = cityOf(['urban'], {
    tiles: field(2),
    hand: ['PH_Hunger'],
    achievements: [{ id: victoryOf(QUIET), reached: false, tally: {} }],
  });
  const struck = ['income', 'stock', 'strike', 'assigned', 'population', 'ended'];

  expect(namesOf(apply(CATALOGUE, last, { type: 'end-turn' }))).toEqual(struck);
  const fallen = apply(anyEnding, last, { type: 'end-turn' });
  expect(namesOf(fallen)).toEqual([...struck, 'reached']);
  expect(outcome(fallen).ending).toEqual({ outcome: 'defeat', cause: 'population', turn: 1 });
  expect(outcome(fallen).achievements).toEqual([
    { id: victoryOf(QUIET), reached: true, tally: {} },
  ]);
});

test('an achievement that counts the charted tiles is recorded right after the move that charts the tile it needs, in the same command', () => {
  const city = reaching([], { tiles: field(6), units: [standing('player', { q: 0, r: 3 })] });
  const exploring = achieved({
    [HOARD]: {
      ...achievementOf(CATALOGUE, AGE, HOARD),
      count: (_catalogue, chronicle) => chronicle.snapshots.length,
      need: city.snapshots.length + 1,
    },
  });

  const stages = apply(exploring, city, {
    type: 'move',
    unit: city.units[0].id,
    tile: { q: 0, r: 4 },
  });
  const [moved, reached] = [...walked(stages)];

  expect(namesOf(stages)).toEqual(['move', 'reached']);
  expect(moved.chronicle.snapshots.length).toBeGreaterThan(city.snapshots.length);
  expect(moved.chronicle.achievements).toEqual(city.achievements);
  expect(reached.chronicle.snapshots).toBe(moved.chronicle.snapshots);
  expect(reached.chronicle.achievements).toEqual([
    { id: HOARD, reached: true, tally: {} },
    { id: FEAST, reached: false, tally: {} },
    { id: SURVEY, reached: false, tally: {} },
    { id: RIVERSIDE, reached: false, tally: {} },
    { id: victoryOf(AGE), reached: false, tally: {} },
  ]);
});

test('an achievement keeping a tally is reached at the end of the command whose deed brings its count to the need, whatever was played between', () => {
  const [plain, other, forest] = SURVEYED;
  const staking = surveying();
  const first = apply(CATALOGUE, staking, aimedAt(staking, plain));
  const staked = outcome(first);
  const between = apply(CATALOGUE, staked, aimedAtNothing(staked, 2));
  const harvested = outcome(between);
  const second = apply(CATALOGUE, harvested, aimedAt(harvested, other));
  const twice = outcome(second);
  const third = apply(CATALOGUE, twice, aimedAt(twice, forest));

  expect(namesOf(first).at(-1)).toBe('tallied');
  expect(achievementIn(outcome(first), SURVEY)).toEqual({
    id: SURVEY,
    reached: false,
    tally: { plain: 1 },
  });
  expect(namesOf(between)).toEqual(['played', 'discarded', 'stock', 'stock']);
  expect(achievementIn(outcome(second), SURVEY)).toEqual({
    id: SURVEY,
    reached: false,
    tally: { plain: 2 },
  });
  expect(third.slice(-2).map(({ name }) => name)).toEqual(['tallied', 'reached']);
  expect(achievementIn(outcome(third), SURVEY)).toEqual({
    id: SURVEY,
    reached: true,
    tally: { plain: 2, forest: 1 },
  });
  for (const stage of walked(third.slice(0, -1))) {
    expect(achievementIn(stage.chronicle, SURVEY).reached).toBe(false);
  }
});

test('a command the chronicle ends on moves no tally, so a deed whose count it would bring to the need is not recorded', () => {
  const [plain, , forest] = SURVEYED;
  const tillage = capstoneOf(CATALOGUE, 'PH_Tillage');
  const staking: Catalogue = {
    ...CATALOGUE,
    capstones: {
      ...CATALOGUE.capstones,
      PH_Tillage: {
        ...tillage,
        count: (_catalogue, chronicle) =>
          tileAt(chronicle.tiles, forest)?.improvements.includes('PH_Stake') === true ? 1 : 0,
        need: 1,
      },
    },
  };
  const opened = surveying({
    timeline: { ...NO_DEALS, capstone: { id: 'PH_Tillage', turn: 1 } },
  });
  const surveyed = outcome(apply(staking, opened, aimedAt(opened, plain)));

  const stages = apply(staking, surveyed, aimedAt(surveyed, forest));

  expect(achievementIn(surveyed, SURVEY).tally).toEqual({ plain: 1 });
  expect(namesOf(apply(CATALOGUE, surveyed, aimedAt(surveyed, forest))).slice(-2)).toEqual([
    'tallied',
    'reached',
  ]);
  expect(outcome(stages).ending).toEqual({ outcome: 'victory', turn: surveyed.turn });
  expect(namesOf(stages)).not.toContain('tallied');
  expect(achievementIn(outcome(stages), SURVEY)).toEqual({
    id: SURVEY,
    reached: false,
    tally: { plain: 1 },
  });
});

test('a command moving the tallies of two achievements raises a tallied for each, in the order of the row, then a reached for each whose count it meets', () => {
  const [plain] = SURVEYED;
  const { tallies, count } = achievementOf(CATALOGUE, AGE, SURVEY);
  const twoTallies = achieved({
    [HOARD]: { ...achievementOf(CATALOGUE, AGE, HOARD), tallies, count, need: 1 },
  });

  const opened = surveying();
  const stages = apply(twoTallies, opened, aimedAt(opened, plain));
  const [hoarded, surveyed, met] = [...walked(stages)].slice(-3);

  expect(namesOf(stages).slice(-3)).toEqual(['tallied', 'tallied', 'reached']);
  expect(hoarded.chronicle.achievements).toEqual([
    { id: HOARD, reached: false, tally: { plain: 1 } },
    { id: FEAST, reached: false, tally: {} },
    { id: SURVEY, reached: false, tally: {} },
    { id: RIVERSIDE, reached: false, tally: {} },
    { id: victoryOf(AGE), reached: false, tally: {} },
  ]);
  expect(surveyed.chronicle.achievements).toEqual([
    { id: HOARD, reached: false, tally: { plain: 1 } },
    { id: FEAST, reached: false, tally: {} },
    { id: SURVEY, reached: false, tally: { plain: 1 } },
    { id: RIVERSIDE, reached: false, tally: {} },
    { id: victoryOf(AGE), reached: false, tally: {} },
  ]);
  expect(met.chronicle.achievements).toEqual([
    { id: HOARD, reached: true, tally: { plain: 1 } },
    { id: FEAST, reached: false, tally: {} },
    { id: SURVEY, reached: false, tally: { plain: 1 } },
    { id: RIVERSIDE, reached: false, tally: {} },
    { id: victoryOf(AGE), reached: false, tally: {} },
  ]);
});

test('a subgoal is met while its count meets its need and no longer once it falls under, read on the chronicle every change leaves, and nothing records it', () => {
  const stocked = subgoaled(FEAST, {
    PH_Stocked: { count: (_catalogue, chronicle) => chronicle.resources.production, need: 1 },
  });
  const city = reaching([], {
    hand: ['PH_Hunger', 'PH_Ebb'],
    resources: onlyStocks({ production: 3 }),
  });
  const metOn = ({ chronicle }: { chronicle: Chronicle }): boolean[] =>
    subgoalsOn(stocked, chronicle, achievementIn(chronicle, FEAST)).map(({ met }) => met);

  const paying = apply(stocked, city, aimedAtNothing(city));
  const paid = outcome(paying);
  const gaining = apply(stocked, paid, aimedAtNothing(paid));

  expect(metOn({ chronicle: city })).toEqual([true]);
  expect(namesOf(paying)).toEqual(['played', 'banished', 'stock']);
  expect([...walked(paying)].filter(leaf).map(metOn)).toEqual([[true], [false]]);
  expect([...walked(gaining)].filter(leaf).map(metOn).at(-1)).toEqual([true]);
  for (const stages of [paying, gaining]) expect(namesOf(stages)).not.toContain('tallied');
  expect(achievementIn(outcome(gaining), FEAST)).toEqual(achievementIn(city, FEAST));
});

test('a subgoal keeping a tally moves it at the end of the command, beside its achievement’s own, in the one tallied of its achievement, and stays met once its count meets its need', () => {
  const claiming = subgoaled(FEAST, {
    PH_Claimed: { ...tilesClaimed(), need: 1 },
    PH_Twice: { ...tilesClaimed(), need: 2 },
  });
  const city = reaching([], { tiles: field(2), resources: onlyStocks({ culture: 9 }) });

  const stages = apply(claiming, city, claimOf({ q: 0, r: 1 }));
  const claimed = outcome(stages);

  expect(namesOf(stages)).toEqual(['claim', 'stock', 'held', 'tallied']);
  expect(achievementIn(claimed, FEAST)).toEqual({
    id: FEAST,
    reached: false,
    tally: {},
    subgoalTallies: { PH_Claimed: { claimed: 1 }, PH_Twice: { claimed: 1 } },
  });
  expect(subgoalsOn(claiming, claimed, achievementIn(claimed, FEAST))).toEqual([
    { id: 'PH_Claimed', need: 1, met: true },
    { id: 'PH_Twice', need: 2, met: false },
  ]);
  expect(subgoalsOn(claiming, city, achievementIn(city, FEAST))).toEqual([
    { id: 'PH_Claimed', need: 1, met: false },
    { id: 'PH_Twice', need: 2, met: false },
  ]);
});

test('subgoals change nothing of when their achievement is recorded: one read after every change on the change that meets it, its subgoals’ tallies moving no more once it is, and a victory after the ending, which moves no subgoal’s tally', () => {
  const cached = { PH_Cached: { ...playsOn('PH_Cache', { on: 'anywhere' }), need: 1 } };
  const hoard = reaching([], {
    hand: ['PH_Cache'],
    resources: onlyStocks({ food: HOARD_NEED - 1 }),
  });
  const won = reaching([], {
    tiles: builtOn(field(2), TILLAGE, [{ q: 1, r: 0 }]),
    timeline: { ...NO_DEALS, capstone: { id: 'PH_Tillage', turn: 1 } },
    hand: ['PH_Cache'],
  });

  for (const [id, city] of [
    [HOARD, hoard],
    [victoryOf(AGE), won],
  ] as const) {
    const plain = apply(CATALOGUE, city, aimedAtNothing(city));
    const stages = apply(subgoaled(id, cached), city, aimedAtNothing(city));

    expect(namesOf(stages)).toEqual(namesOf(plain));
    expect(namesOf(stages)).not.toContain('tallied');
    expect(achievementIn(outcome(stages), id)).toEqual({ id, reached: true, tally: {} });
  }
  expect(namesOf(apply(CATALOGUE, hoard, aimedAtNothing(hoard)))).toEqual([
    'played',
    'banished',
    'stock',
    'reached',
  ]);
  expect(outcome(apply(CATALOGUE, won, aimedAtNothing(won))).ending?.outcome).toBe('victory');
});

test('a tally counting the sites the player captures counts a site a unit of the player’s captures, and neither a camp it captures nor a site a unit of the neutral’s captures', () => {
  const capturing = subgoaled(FEAST, { PH_Captured: { ...sitesCaptured(), need: 1 } });
  const [site, camp] = [
    { q: 2, r: 0 },
    { q: 4, r: 0 },
  ];
  const standingOn = (tiles: Tile[], unit: Standing): Chronicle =>
    reaching([], { ...NO_GROWTH, tiles, drawPile: fullDraw(), units: [unit] });
  const sited = builtOn(madeOf(field(4), 'hills', [site]), SITE, [site]);
  const captured = (chronicle: Chronicle): Chronicle['achievements'][number] => {
    const stages = apply(capturing, chronicle, { type: 'end-turn' });
    expect(namesOf(stages)).toContain('capture');
    return achievementIn(outcome(stages), FEAST);
  };

  expect(captured(standingOn(sited, standing('player', site))).subgoalTallies).toEqual({
    PH_Captured: { captured: 1 },
  });
  expect(captured(standingOn(sited, neutralStanding(site))).subgoalTallies).toBeUndefined();
  expect(
    captured(standingOn(camped(field(4), [camp]), standing('player', camp))).subgoalTallies,
  ).toBeUndefined();
});

test('a tally counting the tiles the player’s city claims counts none the neutral’s city claims', () => {
  const claiming = subgoaled(FEAST, { PH_Claimed: { ...tilesClaimed(), need: 1 } });
  const neutral = withCityRows(besideTheNeutral({ catalogue: claiming, age: AGE }), 'neutral', {
    resources: onlyStocks({ culture: 20 }),
  });

  const stages = apply(claiming, neutral, { type: 'end-turn' });

  expect(namesOf(stages)).toContain('claim');
  expect(achievementIn(outcome(stages), FEAST).subgoalTallies).toBeUndefined();
});

test('an achievement counting the kinds of terrain a card is played on counts a card aimed at a unit by the terrain of the tile its unit stands on', () => {
  const [, , forest] = SURVEYED;
  const marching = achieved({
    [HOARD]: { ...achievementOf(CATALOGUE, AGE, HOARD), ...terrainsPlayedOn('PH_March'), need: 1 },
  });
  const city = surveying({
    units: [standing('player', forest, {}, MOVE_POINT)],
    hand: ['PH_March'],
  });

  const stages = apply(marching, city, aimedAtUnit(city, forest));

  expect(achievementIn(outcome(stages), HOARD)).toEqual({
    id: HOARD,
    reached: true,
    tally: { forest: 1 },
  });
});

test('an achievement counting a card’s plays anywhere counts each one whatever tile it is aimed at, and none of another card', () => {
  const [fertile, game] = [
    { q: 1, r: 0 },
    { q: 0, r: 1 },
  ];
  const hunting = achieved({
    [HOARD]: {
      ...achievementOf(CATALOGUE, AGE, HOARD),
      ...playsOn('PH_Hunt', { on: 'anywhere' }),
      need: 2,
    },
  });
  const city = reaching([], {
    tiles: field(2).map((tile): Tile => {
      if (tileKey(tile) === tileKey(fertile)) return { ...tile, feature: 'PH_Fertile' };
      if (tileKey(tile) === tileKey(game))
        return { ...tile, terrain: 'forest', feature: 'PH_Game' };
      return tile;
    }),
    units: [fertile, game].map(worker),
    hand: ['PH_Hunt', 'PH_Cache', 'PH_Hunt'],
  });

  const first = apply(hunting, city, aimedAt(city, fertile));
  const hunted = outcome(first);
  const other = apply(hunting, hunted, aimedAtNothing(hunted));
  const cached = outcome(other);
  const second = apply(hunting, cached, aimedAt(cached, game));

  expect(achievementIn(outcome(first), HOARD).tally).toEqual({ plays: 1 });
  expect(namesOf(other)).not.toContain('tallied');
  expect(achievementIn(outcome(second), HOARD)).toEqual({
    id: HOARD,
    reached: true,
    tally: { plays: 2 },
  });
});

test('an achievement counting a card’s plays along a river counts each one aimed at a tile a river runs along, and none aimed elsewhere', () => {
  const [banked, bent] = [
    { q: 1, r: 0 },
    { q: 0, r: 1 },
  ];
  const dry = { q: -1, r: 0 };
  const city = reaching([], {
    tiles: field(2),
    held: [CITY, banked, bent, dry],
    rivers: [riverBetween(banked, { q: 2, r: -1 }), riverBetween(bent, { q: 1, r: 1 })],
    units: [banked, dry, bent].map(worker),
    hand: ['PH_Farm', 'PH_Farm', 'PH_Farm'],
    resources: { food: 0, production: 9, military: 0, money: 0, science: 0, culture: 0 },
  });

  const first = apply(CATALOGUE, city, aimedAt(city, banked));
  const built = outcome(first);
  const elsewhere = apply(CATALOGUE, built, aimedAt(built, dry));
  const twice = outcome(elsewhere);
  const second = apply(CATALOGUE, twice, aimedAt(twice, bent));

  expect(achievementIn(outcome(first), RIVERSIDE)).toEqual({
    id: RIVERSIDE,
    reached: false,
    tally: { plays: 1 },
  });
  expect(tileAt(outcome(elsewhere).tiles, dry)?.building).toBe('PH_Farm');
  expect(namesOf(elsewhere)).not.toContain('tallied');
  expect(second.slice(-2).map(({ name }) => name)).toEqual(['tallied', 'reached']);
  expect(achievementIn(outcome(second), RIVERSIDE)).toEqual({
    id: RIVERSIDE,
    reached: true,
    tally: { plays: 2 },
  });
});

test('an achievement counting a card’s plays on a feature counts one on a tile carrying it as the tile stood when the card was played, and none on a tile carrying another', () => {
  const [carrying, other] = [
    { q: 1, r: 0 },
    { q: 0, r: 1 },
  ];
  const hunting = achieved({
    [HOARD]: {
      ...achievementOf(CATALOGUE, AGE, HOARD),
      ...playsOn('PH_Hunt', { on: 'feature', feature: 'PH_Fertile' }),
      need: 2,
    },
  });
  const city = reaching([], {
    tiles: field(2).map((tile): Tile => {
      if (tileKey(tile) === tileKey(carrying)) return { ...tile, feature: 'PH_Fertile' };
      if (tileKey(tile) === tileKey(other))
        return { ...tile, terrain: 'forest', feature: 'PH_Game' };
      return tile;
    }),
    units: [other, carrying].map(worker),
    hand: ['PH_Hunt', 'PH_Hunt'],
  });

  const elsewhere = apply(hunting, city, aimedAt(city, other));
  const once = outcome(elsewhere);
  const hunted = apply(hunting, once, aimedAt(once, carrying));

  expect(tileAt(outcome(elsewhere).tiles, other)?.feature).toBeUndefined();
  expect(namesOf(elsewhere)).not.toContain('tallied');
  expect(tileAt(outcome(hunted).tiles, carrying)?.feature).toBeUndefined();
  expect(achievementIn(outcome(hunted), HOARD)).toEqual({
    id: HOARD,
    reached: false,
    tally: { plays: 1 },
  });
});

test('an achievement counting the units a kind of unit kills counts each unit the attack of a unit of the player’s of that kind kills, an enemy or one of the neutral’s, and nothing for a kill by another kind, damaged by that kind first or not, nor for a unit of the player’s killed', () => {
  const killing = achieved({
    [HOARD]: {
      ...achievementOf(CATALOGUE, AGE, HOARD),
      ...unitsKilledBy('PH_Slinger'),
      need: 3,
    },
  });
  const slinger = { type: 'PH_Slinger', damage: 2 };
  const city = reaching([], {
    tiles: field(3),
    units: [
      standing('player', { q: 1, r: 0 }, slinger),
      standing('player', { q: -1, r: 0 }, { damage: 2 }),
      standing('player', { q: 0, r: 1 }, { ...slinger, damage: 1 }),
      standing('player', { q: 1, r: 1 }, { damage: 2 }),
      standing('player', { q: 0, r: -1 }, slinger),
      standing('enemy', { q: 2, r: 0 }, { health: 2 }),
      standing('enemy', { q: -2, r: 0 }, { health: 2 }),
      standing('enemy', { q: 0, r: 2 }, { health: 2 }),
      standing('neutral', { q: 0, r: -2 }, { health: 2 }),
    ],
  });
  const attacked = (chronicle: Chronicle, unit: number, at: TileCoords): Chronicle =>
    outcome(apply(killing, chronicle, attackOn(unit, at)));

  const killed = attacked(city, 1, { q: 2, r: 0 });
  const byAnother = attacked(killed, 2, { q: -2, r: 0 });
  const damaged = attacked(byAnother, 3, { q: 0, r: 2 });
  const finished = attacked(damaged, 4, { q: 0, r: 2 });
  const neutralKilled = attacked(finished, 5, { q: 0, r: -2 });

  expect(achievementIn(killed, HOARD).tally).toEqual({ killed: 1 });
  expect(
    [byAnother, damaged, finished, neutralKilled].map((chronicle) => chronicle.units.length),
  ).toEqual([7, 7, 6, 5]);
  expect(achievementIn(finished, HOARD).tally).toEqual({ killed: 1 });
  expect(achievementIn(neutralKilled, HOARD).tally).toEqual({ killed: 2 });

  const raided = reaching([], {
    tiles: field(2),
    units: [
      standing('player', CITY, { ...slinger, health: 1 }),
      standing('enemy', { q: 1, r: 0 }, slinger),
    ],
  });
  const ended = endedTurn(raided, undefined, killing);

  expect(ended.units.map(({ faction }) => faction)).toEqual(['enemy']);
  expect(achievementIn(ended, HOARD).tally).toEqual({});
});

test('an achievement counting the turns on which that many cards were played counts a turn once, at the play that brings it to the number, a hazard paid for among them, and nothing played on the settle phase', () => {
  const cards = 2;
  const need = 2;
  const counting = achieved({
    [HOARD]: { ...achievementOf(CATALOGUE, AGE, HOARD), ...turnsPlaying(cards), need },
  });
  const { count } = achievementOf(counting, AGE, HOARD);
  const countOn = (chronicle: Chronicle): number =>
    count(counting, chronicle, achievementIn(chronicle, HOARD).tally);
  const played = (chronicle: Chronicle, at = 0): Chronicle =>
    outcome(apply(counting, chronicle, aimedAtNothing(chronicle, at)));

  const settling = opening(plains(3), {
    age: AGE,
    civilization: { ...CIVILIZATION, cards: [], settle: ['PH_Stores', 'PH_Stores'] },
  });
  const settled = played(played(settling, 1), 1);
  const city = reaching([], {
    hand: ['PH_Harvest', 'PH_Hunger', 'PH_Harvest'],
    drawPile: ['PH_Harvest', 'PH_Harvest', 'PH_Harvest', 'PH_Harvest', 'PH_Harvest'],
    resources: { food: 0, production: 3, military: 0, money: 0, science: 10, culture: 0 },
  });
  const first = played(city);
  const paid = played(first);
  const third = played(paid);
  const next = endedTurn(third, undefined, counting);
  const once = played(next);
  const twice = played(once);

  expect(idsOf(settled.hand)).toEqual([CIVILIZATION.city.card]);
  expect(settled.turn).toBe(0);
  expect(countOn(settled)).toBe(0);
  expect([first, paid, third].map(countOn)).toEqual([0, 1, 1]);
  expect(idsOf(third.hand)).toEqual([]);
  expect(next.turn).toBe(city.turn + 1);
  expect([once, twice].map(countOn)).toEqual([1, need]);
  expect(achievementIn(once, HOARD).reached).toBe(false);
  expect(achievementIn(twice, HOARD).reached).toBe(true);
});

test('an achievement counting a resource gained from the tiles of a terrain counts what they yield at income and through a card gaining a tile’s yield, and nothing gained from a tile of another terrain or from no tile', () => {
  const [plain, forest, out] = [
    { q: 1, r: 0 },
    { q: -1, r: 0 },
    { q: 3, r: 0 },
  ];
  const gathering = achieved({
    [HOARD]: { ...achievementOf(CATALOGUE, AGE, HOARD), ...gainedFrom('food', 'plain') },
  });
  const city = reaching([], {
    ...NO_GROWTH,
    tiles: madeOf(field(3), 'forest', [forest]),
    held: [CITY, plain, forest],
    assigned: [CITY, plain, forest],
    units: [worker(out)],
    hand: ['PH_Forage', 'PH_Harvest'],
    resources: { food: 0, production: 0, military: 0, money: 0, science: 1, culture: 0 },
  });
  const food = (terrain: string): number => terrainKind(CATALOGUE, terrain).yields.food ?? 0;

  const foraged = apply(gathering, city, aimedAt(city, out));
  const gathered = outcome(foraged);
  const harvested = apply(gathering, gathered, aimedAtNothing(gathered));
  const ended = endedTurn(outcome(harvested), undefined, gathering);

  expect(food('forest')).toBeGreaterThan(0);
  expect(achievementIn(outcome(foraged), HOARD).tally).toEqual({ gained: food('plain') });
  expect(outcome(harvested).resources.food).toBeGreaterThan(outcome(foraged).resources.food);
  expect(namesOf(harvested)).not.toContain('tallied');
  expect(achievementIn(ended, HOARD).tally).toEqual({ gained: 2 * food('plain') });
});

test('an achievement counting the times the draw pile is emptied counts each draw that takes its last card, a shuffle after it or not, and none for a draw that leaves a card or a dry pile with nothing to draw', () => {
  const counting = achieved({
    [HOARD]: { ...achievementOf(CATALOGUE, AGE, HOARD), ...drawPileEmptied() },
  });
  const { count } = achievementOf(counting, AGE, HOARD);
  const countAfter = (piles: Carrying): number => {
    const ended = endedTurn(reaching([], { ...NO_GROWTH, ...piles }), undefined, counting);
    return count(counting, ended, achievementIn(ended, HOARD).tally);
  };
  const harvests = (cards: number): CardId[] => Array.from({ length: cards }, () => 'PH_Harvest');

  expect(countAfter({ drawPile: harvests(6) })).toBe(0);
  expect(countAfter({ drawPile: harvests(5) })).toBe(1);
  expect(countAfter({ drawPile: harvests(1), discardPile: harvests(2) })).toBe(2);
  expect(countAfter({})).toBe(0);
});

test('a chronicle that has ended takes no command at all', () => {
  const city = cityOf(['urban'], {
    tiles: field(2),
    hand: ['PH_Harvest'],
    resources: { food: 0, production: 0, military: 0, money: 0, science: 1, culture: 0 },
  });
  const fallen: Chronicle = {
    ...city,
    ending: { outcome: 'defeat', cause: 'capture', turn: city.turn },
  };

  expect(outcome(apply(CATALOGUE, city, aimedAtNothing(city))).resources.food).toBeGreaterThan(0);
  expect(outcome(apply(CATALOGUE, fallen, { type: 'end-turn' }))).toBe(fallen);
  expect(outcome(apply(CATALOGUE, fallen, aimedAtNothing(fallen)))).toBe(fallen);
  expect(stagedBy(fallen, { type: 'end-turn' })).toEqual(['refused']);
  expect(stagedBy(fallen, aimedAtNothing(fallen))).toEqual(['refused']);
});
