import { expect, test } from 'vitest';
import {
  abandoned,
  addedTo,
  agesReached,
  available,
  bought,
  type Campaign,
  type CampaignCard,
  civilizationIn,
  dealt,
  everyTutorialSeen,
  learnedInto,
  learningsShown,
  newCampaign,
  openingChoices,
  paidAbandoned,
  paidInto,
  pinned,
  priceOf,
  regionsReached,
  removedFrom,
  TUTORIALS,
  tutorialSeen,
  tutorialsForgotten,
  unpinned,
} from './campaign';
import { gained } from './cards';
import {
  achievementOf,
  ageOf,
  type Civilization,
  cardAge,
  cardOf,
  catalogued,
  firstRegion,
  influenceOf,
  technologyOf,
} from './catalogue';
import { chartedAndRead, outcome } from './chronicle';
import {
  AGE,
  CATALOGUE,
  type Carrying,
  CENSUS,
  type ChroniclePile,
  CITY,
  CIVILIZATION,
  CIVILIZATION_ID,
  CLEARING,
  changed,
  cityOf,
  everyCard,
  field,
  GRANARY,
  HOARD,
  HOARD_NEED,
  hoardedVictory,
  QUIET,
  REGION,
  reaching,
  regionsUnlocked,
  twoAges,
  victoryOf,
} from './fixtures';
import { readSave, writeSave } from './save';
import { removedNear } from './schedule';
import type { CardId, Chronicle } from './state';

function numbersOf(cards: readonly CampaignCard[]): number[] {
  return cards.map(({ number }) => number);
}

/** How many of the ids are this one. */
function copiesIn(ids: readonly CardId[], card: CardId): number {
  return ids.filter((id) => id === card).length;
}

/** The cards the technology unlocks, a copy of each for every copy it names, in the order named. */
function cardsUnlockedBy(technology: string): CardId[] {
  return Object.entries(technologyOf(CATALOGUE, technology).unlocks.cards).flatMap(
    ([card, copies]) => Array.from({ length: copies }, () => card),
  );
}

/** The name the campaign's second civilization goes by in these tests. */
const SECOND = 'second';

/** A new campaign owning a second civilization, on a city section of its own and holding no card. */
function withSecond(): Campaign {
  const opened = newCampaign(CATALOGUE, CIVILIZATION_ID);
  const { city } = opened.civilizations[CIVILIZATION_ID];
  const cityCard = dealt(opened.nextCard, [city.card.id]);
  return {
    ...opened,
    nextCard: cityCard.nextCard,
    civilizations: {
      ...opened.civilizations,
      [SECOND]: { city: { ...city, card: cityCard.cards[0] }, settle: [], cards: [] },
    },
  };
}

test('a new campaign unlocks nothing and holds no influence, and owns one civilization, named as the catalogue’s, and a card of its own for each card that civilization lists, each numbered once from one', () => {
  const campaign = newCampaign(CATALOGUE, CIVILIZATION_ID);
  const civilization = campaign.civilizations[CIVILIZATION_ID];
  const { card } = civilization.city;
  const numbers = [card.number, ...numbersOf(campaign.collection)];

  expect(Object.keys(campaign.civilizations)).toEqual([CIVILIZATION_ID]);
  expect(campaign.technologies).toEqual([]);
  expect(campaign.influence).toBe(0);
  expect([...numbers].sort((a, b) => a - b)).toEqual(numbers.map((_, at) => at + 1));
  expect(campaign.nextCard).toBe(numbers.length + 1);
  expect(numbersOf(campaign.collection)).not.toContain(card.number);
  expect([...civilization.settle, ...civilization.cards].sort((a, b) => a - b)).toEqual(
    numbersOf(campaign.collection).sort((a, b) => a - b),
  );
});

test('a new campaign’s civilization is launched on as the catalogue’s it was opened on: its city section, and its cards by id in the order listed', () => {
  const campaign = newCampaign(CATALOGUE, CIVILIZATION_ID);

  expect(civilizationIn(CATALOGUE, campaign, CIVILIZATION_ID)).toEqual(CIVILIZATION);
});

test('a civilization the campaign does not hold is launched on by no chronicle', () => {
  expect(() =>
    civilizationIn(CATALOGUE, newCampaign(CATALOGUE, CIVILIZATION_ID), 'PH_Unheld'),
  ).toThrow('fixture: the campaign holds no civilization named PH_Unheld');
});

test('an ended chronicle pays into the campaign each achievement it reached, in its order: the technology learned, the influence added, and the cards the technology unlocks added to the collection as new cards in no section of the deck', () => {
  const won = hoardedVictory();
  const opened = newCampaign(CATALOGUE, CIVILIZATION_ID);
  const hoard = achievementOf(CATALOGUE, AGE, HOARD);
  const victory = achievementOf(CATALOGUE, AGE, victoryOf(AGE));
  const unlocks = cardsUnlockedBy(hoard.technology);

  const { campaign, ...paid } = paidInto(CATALOGUE, opened, won);

  expect(won.ending?.outcome).toBe('victory');
  expect(unlocks.length).toBeGreaterThan(1);
  expect(paid.achievements).toEqual([HOARD, victoryOf(AGE)]);
  expect(paid.technologies).toEqual([hoard.technology, victory.technology]);
  expect(paid.influence).toBe(hoard.influence + victory.influence);
  expect(paid.entered).toEqual(unlocks.map((id, at) => ({ number: opened.nextCard + at, id })));
  expect(campaign).toEqual({
    technologies: [hoard.technology, victory.technology],
    influence: opened.influence + paid.influence,
    nextCard: opened.nextCard + unlocks.length,
    collection: [...opened.collection, ...paid.entered],
    civilizations: opened.civilizations,
    pins: [
      ...opened.pins.filter((pin) => pin !== hoard.technology && pin !== victory.technology),
      CENSUS,
    ],
    unshown: [
      { technology: hoard.technology, pinned: true },
      { technology: victory.technology, pinned: true },
    ],
    tutorialsSeen: opened.tutorialsSeen,
  });
});

test('an ending’s pay keeps each technology it learned unshown, in the order learned and after those a pay before kept, each with whether it was pinned as it was learned; the campaign screen shows them all at once', () => {
  const opened = unpinned(newCampaign(CATALOGUE, CIVILIZATION_ID), GRANARY);
  const victory = achievementOf(CATALOGUE, AGE, victoryOf(AGE)).technology;

  const first = paidInto(CATALOGUE, opened, hoardedDefeat()).campaign;
  const second = paidInto(CATALOGUE, first, hoardedVictory({}, first.technologies)).campaign;

  expect(opened.pins).toContain(victory);
  expect(second.technologies).toEqual([GRANARY, victory]);
  expect(second.unshown).toEqual([
    { technology: GRANARY, pinned: false },
    { technology: victory, pinned: true },
  ]);
  expect(learningsShown(second)).toEqual({ ...second, unshown: [] });
});

test('a card a technology unlocks that the collection already owns enters as new cards beside the ones owned: nothing merges', () => {
  const opened = newCampaign(CATALOGUE, CIVILIZATION_ID);
  const { campaign, entered } = paidInto(CATALOGUE, opened, hoardedVictory());
  const [{ id }] = entered;
  const copies = (cards: readonly CampaignCard[]): number =>
    cards.filter((card) => card.id === id).length;

  expect(copies(opened.collection)).toBeGreaterThan(0);
  expect(copies(campaign.collection)).toBe(copies(opened.collection) + copies(entered));
  expect(new Set(numbersOf(campaign.collection)).size).toBe(campaign.collection.length);
});

/**
 * The chronicle a city holding its tile alone leaves once its building is removed, read as a
 * command's stages are.
 */
function removedAlone(alone: Chronicle): Chronicle {
  return outcome(chartedAndRead(CATALOGUE, alone, removedNear(alone, 1).stages));
}

/**
 * A first-age chronicle of one population holding its city's tile alone, its food stock at `HOARD`'s
 * need and `HOARD` not yet reached, keeping the cards `kept` lays in its piles besides.
 */
function hoarding(kept: Pick<Carrying, ChroniclePile> = {}): Chronicle {
  return reaching([], {
    ...kept,
    tiles: field(2),
    held: [CITY],
    population: 1,
    assigned: [CITY],
    resources: { food: HOARD_NEED, production: 0, military: 0, money: 0, science: 0, culture: 0 },
  });
}

/** `hoarding`'s chronicle fallen on its building removed, reaching `HOARD` on the removal. */
function hoardedDefeat(kept: Pick<Carrying, ChroniclePile> = {}): Chronicle {
  return removedAlone(hoarding(kept));
}

test('a defeat pays as a victory does: the achievements it reached', () => {
  const fallen = hoardedDefeat();
  const hoard = achievementOf(CATALOGUE, AGE, HOARD);

  const paid = paidInto(CATALOGUE, newCampaign(CATALOGUE, CIVILIZATION_ID), fallen);

  expect(fallen.ending?.outcome).toBe('defeat');
  expect(paid.achievements).toEqual([HOARD]);
  expect(paid.technologies).toEqual([hoard.technology]);
  expect(paid.influence).toBe(hoard.influence);
});

/** The trophies and the challenge laid in every pile of a chronicle, the trophies in several copies. */
const KEPT = {
  drawPile: ['PH_Spoils', 'PH_Ordeal'],
  hand: ['PH_Spoils'],
  discardPile: ['PH_Ordeal', 'PH_Spoils'],
  exhaustPile: ['PH_Cache'],
};

/** What a card of either influence kind gains a copy. */
function gainOf(id: CardId): number {
  const gain = influenceOf(cardOf(CATALOGUE, id));
  if (gain === undefined) throw new Error(`${id} is of no influence kind`);
  return gain;
}

test('an ended chronicle pays the influence of every trophy it kept in any pile, every copy, on a victory and on a defeat alike, and of every challenge it kept on a victory alone, after its achievements; a trophy played pays none', () => {
  const opened = newCampaign(CATALOGUE, CIVILIZATION_ID);
  const won = hoardedVictory(KEPT);
  const fallen = hoardedDefeat(KEPT);
  const bare = {
    victory: paidInto(CATALOGUE, opened, hoardedVictory()),
    defeat: paidInto(CATALOGUE, opened, hoardedDefeat()),
  };

  const paidWon = paidInto(CATALOGUE, opened, won);
  const paidFallen = paidInto(CATALOGUE, opened, fallen);

  expect(cardOf(CATALOGUE, 'PH_Spoils').kind).toBe('trophy');
  expect(cardOf(CATALOGUE, 'PH_Cache').kind).toBe('trophy');
  expect(cardOf(CATALOGUE, 'PH_Ordeal').kind).toBe('challenge');
  expect(everyCard(won)).toEqual(Object.values(KEPT).flat().sort());
  expect(won.ending?.outcome).toBe('victory');
  expect(fallen.ending?.outcome).toBe('defeat');
  expect(paidWon.cards).toEqual([
    { id: 'PH_Spoils', copies: 3, paid: true, influence: 3 * gainOf('PH_Spoils') },
    { id: 'PH_Ordeal', copies: 2, paid: true, influence: 2 * gainOf('PH_Ordeal') },
    { id: 'PH_Cache', copies: 1, paid: true, influence: gainOf('PH_Cache') },
  ]);
  expect(paidFallen.cards).toEqual([
    { id: 'PH_Spoils', copies: 3, paid: true, influence: 3 * gainOf('PH_Spoils') },
    { id: 'PH_Ordeal', copies: 2, paid: false, influence: 2 * gainOf('PH_Ordeal') },
    { id: 'PH_Cache', copies: 1, paid: true, influence: gainOf('PH_Cache') },
  ]);
  for (const [paid, without] of [
    [paidWon, bare.victory],
    [paidFallen, bare.defeat],
  ] as const) {
    const fromCards = paid.cards
      .filter((card) => card.paid)
      .reduce((sum, { influence }) => sum + influence, 0);
    expect(paid.achievements).toEqual(without.achievements);
    expect(paid.influence).toBe(without.influence + fromCards);
    expect(paid.campaign).toEqual({
      ...without.campaign,
      influence: without.campaign.influence + fromCards,
    });
  }
  expect(bare.victory.cards).toEqual([]);
});

test('a chronicle that ends having reached no achievement pays nothing', () => {
  const fallen = removedAlone(cityOf(['urban'], { tiles: field(2) }));
  const opened = newCampaign(CATALOGUE, CIVILIZATION_ID);

  const paid = paidInto(CATALOGUE, opened, fallen);

  expect(fallen.ending).toBeDefined();
  expect(paid).toEqual({
    campaign: opened,
    influence: 0,
    achievements: [],
    technologies: [],
    entered: [],
    cards: [],
  });
});

test('a chronicle that has not ended is refused its payment', () => {
  const running = reaching([], { tiles: field(2) });

  expect(running.ending).toBeUndefined();
  expect(() => paidInto(CATALOGUE, newCampaign(CATALOGUE, CIVILIZATION_ID), running)).toThrow(
    'fixture: a chronicle that has not ended pays nothing',
  );
});

test('a chronicle in progress abandoned ends as a defeat on the turn it stood at, in the one change of its ending', () => {
  const standing = hoarding(KEPT);

  const { stages, chronicle } = abandoned(standing);

  expect(standing.ending).toBeUndefined();
  expect(chronicle.ending).toEqual({ outcome: 'defeat', cause: 'abandon', turn: standing.turn });
  expect(stages.map(({ name }) => name)).toEqual(['ended']);
  expect({ ...chronicle, ending: undefined }).toEqual(standing);
});

test('a chronicle in progress abandoned pays what a defeat pays: the achievements it reached, every trophy it kept and no challenge', () => {
  const opened = newCampaign(CATALOGUE, CIVILIZATION_ID);
  const kept = hoarding(KEPT);
  const standing = outcome(chartedAndRead(CATALOGUE, kept, gained(kept, { production: 1 }).stages));
  const fallen = hoardedDefeat(KEPT);

  const paid = paidAbandoned(CATALOGUE, opened, standing);

  expect(standing.ending).toBeUndefined();
  expect(standing.achievements).toEqual(fallen.achievements);
  expect(everyCard(standing)).toEqual(everyCard(fallen));
  expect(fallen.ending?.outcome).toBe('defeat');
  expect(paid).toEqual(paidInto(CATALOGUE, opened, fallen));
});

test('a chronicle in progress abandoned reaches nothing on the way: having reached nothing, its food stock at an achievement’s need, it leaves the campaign as it was', () => {
  const opened = newCampaign(CATALOGUE, CIVILIZATION_ID);
  const standing = hoarding();

  expect(standing.achievements.some(({ reached }) => reached)).toBe(false);
  expect(paidAbandoned(CATALOGUE, opened, standing)).toEqual({
    campaign: opened,
    influence: 0,
    achievements: [],
    technologies: [],
    entered: [],
    cards: [],
  });
});

/** An available technology of the campaign other than `GRANARY`, which `HOARD` earns. */
function besideGranary(campaign: Campaign): string {
  const technology = Object.keys(CATALOGUE.technologies).find(
    (held) => held !== GRANARY && available(CATALOGUE, held, campaign.technologies),
  );
  if (technology === undefined)
    throw new Error('the campaign has no available technology beside GRANARY');
  return technology;
}

test('a new campaign has seen no tutorial; every tutorial marked seen adds those unseen after those seen, in the game’s order, each once, and leaves a campaign that has seen every one as it stood; forgetting the tutorials seen leaves none seen', () => {
  const last = TUTORIALS[TUTORIALS.length - 1];
  const opened = newCampaign(CATALOGUE, CIVILIZATION_ID);
  const seen = tutorialSeen(opened, last);
  const every = everyTutorialSeen(seen);

  expect(opened.tutorialsSeen).toEqual([]);
  expect(TUTORIALS.length).toBeGreaterThan(1);
  expect(every).toEqual({
    ...seen,
    tutorialsSeen: [last, ...TUTORIALS.filter((tutorial) => tutorial !== last)],
  });
  expect(everyTutorialSeen(every)).toEqual(every);
  expect(tutorialsForgotten(every)).toEqual(opened);
});

test('a new campaign pins every technology available at its opening, and nothing else', () => {
  const opened = newCampaign(CATALOGUE, CIVILIZATION_ID);

  expect(technologyOf(CATALOGUE, CENSUS).needs).toEqual([GRANARY]);
  expect(opened.pins).toEqual(
    Object.keys(CATALOGUE.technologies).filter((technology) => technology !== CENSUS),
  );
});

test('a pin is taken off and put back, each pin standing beside the others; a technology learned, one unknown and one the catalogue does not hold are pinned by nothing', () => {
  const opened = newCampaign(CATALOGUE, CIVILIZATION_ID);
  const other = besideGranary(opened);
  const { campaign: paid } = paidInto(CATALOGUE, opened, hoardedVictory());

  const off = unpinned(unpinned(opened, GRANARY), other);
  const back = pinned(CATALOGUE, off, GRANARY);

  expect(opened.pins).toEqual(expect.arrayContaining([GRANARY, other]));
  expect(off.pins).toEqual(opened.pins.filter((pin) => pin !== GRANARY && pin !== other));
  expect(back.pins).toEqual([...off.pins, GRANARY]);
  expect(pinned(CATALOGUE, back, GRANARY)).toStrictEqual(back);
  expect(paid.technologies).toContain(GRANARY);
  expect(() => pinned(CATALOGUE, paid, GRANARY)).toThrow(
    `fixture: the pin names the learned technology ${GRANARY}`,
  );
  expect(() => pinned(CATALOGUE, opened, CENSUS)).toThrow(
    `fixture: the pin names the unknown technology ${CENSUS}`,
  );
  expect(() => pinned(CATALOGUE, opened, 'PH_Unheld')).toThrow(
    'fixture: the pin names no technology PH_Unheld',
  );
});

test('an ended chronicle takes the pin off each technology it learns and pins each technology a learning makes available, and a pin taken off stays off', () => {
  const opened = newCampaign(CATALOGUE, CIVILIZATION_ID);
  const other = besideGranary(opened);
  const off = unpinned(opened, other);
  const { campaign } = paidInto(CATALOGUE, off, hoardedVictory());
  const learned = campaign.technologies;

  expect(learned).toContain(GRANARY);
  expect(learned).not.toContain(other);
  expect(technologyOf(CATALOGUE, CENSUS).needs).toEqual([GRANARY]);
  expect(off.pins).not.toContain(CENSUS);
  expect(campaign.pins).toEqual([...off.pins.filter((pin) => !learned.includes(pin)), CENSUS]);
});

test('a new campaign has reached the first age alone', () => {
  expect(agesReached(CATALOGUE, newCampaign(CATALOGUE, CIVILIZATION_ID))).toEqual([AGE]);
});

test('a campaign paid the first age’s victory has reached the age after it, beside the first, in the order of history', () => {
  const { campaign } = paidInto(
    CATALOGUE,
    newCampaign(CATALOGUE, CIVILIZATION_ID),
    hoardedVictory(),
  );

  expect(campaign.technologies).toContain(achievementOf(CATALOGUE, AGE, victoryOf(AGE)).technology);
  expect(agesReached(CATALOGUE, campaign)).toEqual([AGE, QUIET]);
});

test('a region a technology unlocks is reached once that technology is learned, in every age holding its name, and a region no technology unlocks is reached from the first chronicle', () => {
  const catalogue = regionsUnlocked({ [GRANARY]: REGION });
  const opened = newCampaign(catalogue, CIVILIZATION_ID);
  const { campaign } = paidInto(catalogue, opened, hoardedVictory());

  expect(campaign.technologies).toContain(GRANARY);
  for (const age of [AGE, QUIET]) {
    expect(regionsReached(catalogue, opened, age)).toEqual([CLEARING]);
    expect(regionsReached(catalogue, campaign, age)).toEqual([REGION, CLEARING]);
  }
});

test('the launch screen opens on a new campaign on the first age, its first region and the campaign’s civilization', () => {
  expect(openingChoices(CATALOGUE, newCampaign(CATALOGUE, CIVILIZATION_ID))).toEqual({
    age: AGE,
    region: firstRegion(CATALOGUE, AGE),
    civilization: CIVILIZATION_ID,
  });
});

test('the launch screen opens on the furthest age the campaign has reached, and that age’s first region', () => {
  const { campaign } = paidInto(
    CATALOGUE,
    newCampaign(CATALOGUE, CIVILIZATION_ID),
    hoardedVictory(),
  );
  expect(openingChoices(CATALOGUE, campaign)).toEqual({
    age: QUIET,
    region: firstRegion(CATALOGUE, QUIET),
    civilization: CIVILIZATION_ID,
  });
});

test('the launch screen opens on the first region of the age the campaign has reached, the first listed not reached passed over', () => {
  const catalogue = regionsUnlocked({ [GRANARY]: REGION });
  const opened = newCampaign(catalogue, CIVILIZATION_ID);
  const { campaign } = paidInto(catalogue, opened, hoardedVictory());

  expect(firstRegion(catalogue, AGE)).toBe(REGION);
  expect(openingChoices(catalogue, opened)).toEqual({
    age: AGE,
    region: CLEARING,
    civilization: CIVILIZATION_ID,
  });
  expect(openingChoices(catalogue, campaign).region).toBe(REGION);
});

test('a chronicle paid in a second time is refused: the technology its achievement earns is already learned', () => {
  const won = hoardedVictory();
  const { campaign } = paidInto(CATALOGUE, newCampaign(CATALOGUE, CIVILIZATION_ID), won);
  const { technology } = achievementOf(CATALOGUE, AGE, HOARD);

  expect(() => paidInto(CATALOGUE, campaign, won)).toThrow(
    `fixture: the achievement ${HOARD} earns ${technology}, which is already learned`,
  );
});

test('a technology learned into a campaign pays the influence of the achievement that earns it and deals the cards it unlocks as new cards in no section of the deck; one already learned and one that needs a technology not learned are refused', () => {
  const opened = newCampaign(CATALOGUE, CIVILIZATION_ID);
  const hoard = achievementOf(CATALOGUE, AGE, HOARD);
  const unlocks = cardsUnlockedBy(GRANARY);

  const campaign = learnedInto(CATALOGUE, opened, GRANARY);

  expect(hoard.technology).toBe(GRANARY);
  expect(hoard.influence).toBeGreaterThan(0);
  expect(unlocks.length).toBeGreaterThan(0);
  expect(campaign).toEqual({
    ...opened,
    pins: [...opened.pins.filter((pin) => pin !== GRANARY), CENSUS],
    technologies: [GRANARY],
    influence: opened.influence + hoard.influence,
    nextCard: opened.nextCard + unlocks.length,
    collection: [
      ...opened.collection,
      ...unlocks.map((id, at) => ({ number: opened.nextCard + at, id })),
    ],
  });
  expect(() => learnedInto(CATALOGUE, campaign, GRANARY)).toThrow(
    `fixture: the campaign learns the learned technology ${GRANARY}`,
  );
  expect(technologyOf(CATALOGUE, CENSUS).needs).toContain(GRANARY);
  expect(() => learnedInto(CATALOGUE, opened, CENSUS)).toThrow(
    `fixture: the campaign learns the unknown technology ${CENSUS}`,
  );
});

test('a technology learned that unlocks a city’s building puts it in place of the one it replaces in the city section of every civilization holding that one, and leaves a civilization holding another as it stands', () => {
  const town = 'PH_Town';
  const granary = technologyOf(CATALOGUE, GRANARY);
  const catalogue = catalogued(
    changed({
      buildings: { ...CATALOGUE.buildings, [town]: { terrains: ['urban'], yields: {} } },
      technologies: {
        ...CATALOGUE.technologies,
        [GRANARY]: {
          ...granary,
          unlocks: {
            ...granary.unlocks,
            city: { building: town, replaces: CIVILIZATION.city.building },
          },
        },
      },
    }),
  );
  const paired = withSecond();
  const { city } = paired.civilizations[SECOND];
  const other = { ...paired.civilizations[SECOND], city: { ...city, building: 'PH_Camp' } };
  const opened: Campaign = {
    ...paired,
    civilizations: { ...paired.civilizations, [SECOND]: other },
  };
  const first = opened.civilizations[CIVILIZATION_ID];

  const campaign = learnedInto(catalogue, opened, GRANARY);

  expect(campaign.civilizations).toEqual({
    [CIVILIZATION_ID]: { ...first, city: { ...first.city, building: town } },
    [SECOND]: other,
  });
});

test('a card’s price is the base price of its age owning one copy, doubled for every copy owned past the first, a copy a chronicle paid in counted as any other; a card the collection owns no copy of has none', () => {
  const catalogue = twoAges();
  const opened = newCampaign(catalogue, CIVILIZATION_ID);
  const { campaign } = paidInto(catalogue, opened, hoardedVictory());
  const owned = (held: Campaign, card: CardId): number =>
    copiesIn(
      held.collection.map(({ id }) => id),
      card,
    );
  const first = ageOf(catalogue, AGE).basePrice;
  const second = ageOf(catalogue, QUIET).basePrice;

  expect(second).not.toBe(first);
  expect([cardAge(catalogue, 'PH_Claim'), cardAge(catalogue, 'PH_Warrior')]).toEqual([AGE, AGE]);
  expect(cardAge(catalogue, 'PH_Worker')).toBe(QUIET);
  expect([owned(opened, 'PH_Claim'), owned(opened, 'PH_Warrior')]).toEqual([1, 2]);
  expect(owned(opened, 'PH_Worker')).toBe(2);
  expect([owned(opened, 'PH_Harvest'), owned(campaign, 'PH_Harvest')]).toEqual([2, 4]);

  expect(priceOf(catalogue, opened, 'PH_Claim')).toBe(first);
  expect(priceOf(catalogue, opened, 'PH_Warrior')).toBe(2 * first);
  expect(priceOf(catalogue, opened, 'PH_Worker')).toBe(2 * second);
  expect(priceOf(catalogue, opened, 'PH_Harvest')).toBe(2 * first);
  expect(priceOf(catalogue, campaign, 'PH_Harvest')).toBe(8 * first);
  expect(owned(campaign, 'PH_Stores')).toBe(0);
  expect(() => priceOf(catalogue, campaign, 'PH_Stores')).toThrow(
    'fixture: the collection owns no copy of PH_Stores',
  );
});

test('a copy is bought for its price in influence and dealt into the collection as a new card in no section, and its price doubles; an unaffordable card and a card the collection owns no copy of are not bought', () => {
  const { campaign } = paidInto(
    CATALOGUE,
    newCampaign(CATALOGUE, CIVILIZATION_ID),
    hoardedVictory(),
  );
  const owned = [...new Set(campaign.collection.map(({ id }) => id))];
  const price = (card: CardId): number => priceOf(CATALOGUE, campaign, card);
  const card = owned.find((id) => price(id) <= campaign.influence);
  const unaffordable = owned.find((id) => price(id) > campaign.influence);
  if (card === undefined || unaffordable === undefined) {
    throw new Error('the fixture’s paid campaign holds no affordable and unaffordable card');
  }

  const after = bought(CATALOGUE, campaign, card);

  expect(after).toEqual({
    ...campaign,
    influence: campaign.influence - price(card),
    nextCard: campaign.nextCard + 1,
    collection: [...campaign.collection, { number: campaign.nextCard, id: card }],
  });
  expect(priceOf(CATALOGUE, after, card)).toBe(2 * price(card));
  expect(() => bought(CATALOGUE, campaign, unaffordable)).toThrow(
    `fixture: the influence ${campaign.influence} does not cover the price ${price(unaffordable)} of ${unaffordable}`,
  );
  expect(owned).not.toContain('PH_Stores');
  expect(() => bought(CATALOGUE, campaign, 'PH_Stores')).toThrow(
    'fixture: the collection owns no copy of PH_Stores',
  );
});

test('a copy removed from a civilization leaves its section one copy short and the collection whole, and added back a settle card stands in the settle section and any other card in the deck', () => {
  const opened = newCampaign(CATALOGUE, CIVILIZATION_ID);
  const [card] = CIVILIZATION.cards;
  const [settle] = CIVILIZATION.settle;
  const sections = (campaign: Campaign): Civilization =>
    civilizationIn(CATALOGUE, campaign, CIVILIZATION_ID);

  const lessCard = removedFrom(CATALOGUE, opened, CIVILIZATION_ID, card);
  const lessSettle = removedFrom(CATALOGUE, lessCard, CIVILIZATION_ID, settle);

  expect(copiesIn(sections(lessCard).cards, card)).toBe(copiesIn(CIVILIZATION.cards, card) - 1);
  expect(sections(lessCard).settle).toEqual(CIVILIZATION.settle);
  expect(copiesIn(sections(lessSettle).settle, settle)).toBe(
    copiesIn(CIVILIZATION.settle, settle) - 1,
  );
  expect(lessSettle.collection).toEqual(opened.collection);

  const back = addedTo(
    CATALOGUE,
    addedTo(CATALOGUE, lessSettle, CIVILIZATION_ID, settle),
    CIVILIZATION_ID,
    card,
  );

  expect([...sections(back).settle].sort()).toEqual([...CIVILIZATION.settle].sort());
  expect([...sections(back).cards].sort()).toEqual([...CIVILIZATION.cards].sort());
  expect(back.collection).toEqual(opened.collection);
});

test('a copy one civilization holds is added to a second, and stands in both', () => {
  const campaign = withSecond();
  const [card] = CIVILIZATION.cards;

  const shared = addedTo(CATALOGUE, campaign, SECOND, card);
  const [number] = shared.civilizations[SECOND].cards;

  expect(civilizationIn(CATALOGUE, shared, SECOND).cards).toEqual([card]);
  expect(shared.civilizations[CIVILIZATION_ID]).toEqual(campaign.civilizations[CIVILIZATION_ID]);
  expect(shared.civilizations[CIVILIZATION_ID].cards).toContain(number);
});

test('a campaign edited by adds and removes across two civilizations writes as a save and reads back whole', () => {
  const [card] = CIVILIZATION.cards;
  const [settle] = CIVILIZATION.settle;
  let campaign = withSecond();
  campaign = addedTo(CATALOGUE, campaign, SECOND, card);
  campaign = addedTo(CATALOGUE, campaign, SECOND, settle);
  campaign = removedFrom(CATALOGUE, campaign, CIVILIZATION_ID, card);
  campaign = removedFrom(CATALOGUE, campaign, CIVILIZATION_ID, settle);

  expect(readSave(CATALOGUE, writeSave(CATALOGUE, campaign))).toEqual({ campaign, dropped: [] });
});

test('a card of which a civilization holds every copy owned is added to it no further, and a card it does not hold is removed from it no further', () => {
  const opened = newCampaign(CATALOGUE, CIVILIZATION_ID);
  const [card] = CIVILIZATION.cards;
  let emptied = opened;
  for (let copy = 0; copy < copiesIn(CIVILIZATION.cards, card); copy++) {
    emptied = removedFrom(CATALOGUE, emptied, CIVILIZATION_ID, card);
  }

  expect(() => addedTo(CATALOGUE, opened, CIVILIZATION_ID, card)).toThrow(
    `fixture: the civilization ${CIVILIZATION_ID} holds every copy of ${card} the collection owns`,
  );
  expect(() => removedFrom(CATALOGUE, emptied, CIVILIZATION_ID, card)).toThrow(
    `fixture: the civilization ${CIVILIZATION_ID} holds no ${card}`,
  );
});
