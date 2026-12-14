import {
  achievementOf,
  ageOf,
  ageUnlockedBy,
  type Catalogue,
  type Civilization,
  cardAge,
  cardOf,
  checkContent,
  civilizationOf,
  earningOf,
  firstAge,
  type InfluenceCard,
  influenceCardOf,
  type Technology,
  technologyOf,
} from './catalogue';
import { refuse } from './map-kinds';
import { fall, type Landed } from './stages';
import { type CardId, type Chronicle, type CitySection, cardsInPiles, type Ending } from './state';

/**
 * A card the campaign owns: the number it was dealt, which no other card of the campaign ever takes,
 * and the content it is, by its id.
 */
export type CampaignCard = { readonly number: number; readonly id: CardId };

/**
 * A civilization the campaign owns: its city section, holding its card as a card of its own outside
 * the collection, and its settle section and its cards, each naming cards of the collection by number.
 */
export type CampaignCivilization = {
  readonly city: Omit<CitySection, 'card'> & { readonly card: CampaignCard };
  readonly settle: readonly number[];
  readonly cards: readonly number[];
};

/** A technology an ending's pay learned, and whether the campaign pinned it as it was learned. */
export type Learning = { readonly technology: string; readonly pinned: boolean };

/**
 * Every tutorial the game holds, by id, in the order those met at one moment are raised: what each
 * says and what it talks about are the screen's.
 */
export const TUTORIALS = [
  'settle-phase',
  'city-mode',
  'claim',
  'stock',
  'tile',
  'unit',
  'fog',
  'unit-card',
  'worker-action',
  'camp',
  'enemy',
  'site',
  'prepare',
  'trophy',
  'event',
  'challenge',
  'hazard',
  'capstone',
  'ending',
  'launch',
  'campaign',
  'collection',
  'deck',
] as const;

export type Tutorial = (typeof TUTORIALS)[number];

/** The meta's progression: what the chronicles have paid into it, the cards it owns and its civilizations. */
export type Campaign = {
  readonly technologies: readonly string[];
  readonly influence: number;
  /**
   * The number the next card dealt takes. It only counts up from one, so no number is dealt twice,
   * a city section's card's included.
   */
  readonly nextCard: number;
  readonly collection: readonly CampaignCard[];
  /** The civilizations the campaign owns, by name; it never holds none. */
  readonly civilizations: Readonly<Record<string, CampaignCivilization>>;
  /** The technologies the campaign pins, each available. */
  readonly pins: readonly string[];
  /**
   * The technologies the endings' pays learned that the campaign screen has not shown yet, in the
   * order learned, each learned.
   */
  readonly unshown: readonly Learning[];
  /** The tutorials the player has seen, in the order seen. */
  readonly tutorialsSeen: readonly Tutorial[];
};

/** A technology the catalogue does not hold is refused. */
export function available(
  catalogue: Catalogue,
  technology: string,
  learned: readonly string[],
): boolean {
  if (learned.includes(technology)) return false;
  return technologyOf(catalogue, technology).needs.every((need) => learned.includes(need));
}

/** The technologies available beside the technologies learned, in the catalogue's order. */
function availableTechnologies(catalogue: Catalogue, learned: readonly string[]): string[] {
  return Object.keys(catalogue.technologies).filter((technology) =>
    available(catalogue, technology, learned),
  );
}

/**
 * What keeps a technology from being available beside the technologies learned, named as what it is,
 * and nothing for an available technology.
 */
export function unavailable(
  catalogue: Catalogue,
  technology: string,
  learned: readonly string[],
): string | undefined {
  if (!Object.hasOwn(catalogue.technologies, technology)) return `no technology ${technology}`;
  if (learned.includes(technology)) return `the learned technology ${technology}`;
  return available(catalogue, technology, learned)
    ? undefined
    : `the unknown technology ${technology}`;
}

/** The campaign pinning the technology beside those it pins; one not available is refused. */
export function pinned(catalogue: Catalogue, campaign: Campaign, technology: string): Campaign {
  const misfit = unavailable(catalogue, technology, campaign.technologies);
  if (misfit !== undefined) refuse(catalogue, `the pin names ${misfit}`);
  if (campaign.pins.includes(technology)) return campaign;
  return { ...campaign, pins: [...campaign.pins, technology] };
}

/** The campaign with the technology's pin taken off. */
export function unpinned(campaign: Campaign, technology: string): Campaign {
  return { ...campaign, pins: campaign.pins.filter((pin) => pin !== technology) };
}

/** The regions those technologies unlock; a technology the catalogue does not hold is refused. */
function regionsUnlockedBy(catalogue: Catalogue, technologies: readonly string[]): Set<string> {
  return new Set(
    technologies.flatMap((technology) => {
      const { region } = technologyOf(catalogue, technology).unlocks;
      return region === undefined ? [] : [region];
    }),
  );
}

/**
 * The ages the campaign has reached, in the order of history: the first age, and every age a
 * technology it has learned unlocks. A technology the catalogue does not hold is refused.
 */
export function agesReached(catalogue: Catalogue, campaign: Campaign): string[] {
  const unlocked = new Set(
    campaign.technologies.map((technology) => ageUnlockedBy(catalogue, technology)),
  );
  const first = firstAge(catalogue);
  return Object.keys(catalogue.ages).filter((age) => age === first || unlocked.has(age));
}

/**
 * The regions of the age the campaign has reached, in the order the age lists them: every region no
 * technology unlocks, and every region a technology it has learned unlocks by its name. An age the
 * catalogue does not hold is refused.
 */
export function regionsReached(catalogue: Catalogue, campaign: Campaign, age: string): string[] {
  const unlockable = regionsUnlockedBy(catalogue, Object.keys(catalogue.technologies));
  const unlocked = regionsUnlockedBy(catalogue, campaign.technologies);
  return Object.keys(ageOf(catalogue, age).regions).filter(
    (region) => !unlockable.has(region) || unlocked.has(region),
  );
}

/** What a chronicle is launched on: an age, one of its regions and a civilization of the campaign. */
export type Choices = {
  readonly age: string;
  readonly region: string;
  readonly civilization: string;
};

/**
 * The choices the launch screen opens on: the furthest age the campaign has reached, that age's
 * first region the campaign has reached, and the campaign's first civilization.
 */
export function openingChoices(catalogue: Catalogue, campaign: Campaign): Choices {
  const age = agesReached(catalogue, campaign).at(-1);
  const [civilization] = Object.keys(campaign.civilizations);
  if (age === undefined || civilization === undefined) {
    throw new Error('the campaign has reached no age or owns no civilization');
  }
  const [region] = regionsReached(catalogue, campaign, age);
  return { age, region, civilization };
}

/** The number a campaign's first card is dealt. */
export const FIRST_CARD_NUMBER = 1;

/** New cards dealt the next numbers, in order, and the number the card after them takes. */
export function dealt(
  nextCard: number,
  ids: readonly CardId[],
): { readonly cards: CampaignCard[]; readonly nextCard: number } {
  return {
    cards: ids.map((id, at) => ({ number: nextCard + at, id })),
    nextCard: nextCard + ids.length,
  };
}

/**
 * A campaign opened on a civilization of the catalogue: nothing learned, no influence, every available
 * technology pinned in the catalogue's order, and the one civilization, named as the catalogue's, with
 * a card of its own for each card the catalogue's lists, naming each in the section it came from.
 */
export function newCampaign(catalogue: Catalogue, civilization: string): Campaign {
  const { city, settle, cards } = civilizationOf(catalogue, civilization);
  const cityCard = dealt(FIRST_CARD_NUMBER, [city.card]);
  const settled = dealt(cityCard.nextCard, settle);
  const drawn = dealt(settled.nextCard, cards);
  const numbers = (owned: readonly CampaignCard[]): number[] => owned.map(({ number }) => number);
  return {
    technologies: [],
    influence: 0,
    nextCard: drawn.nextCard,
    collection: [...settled.cards, ...drawn.cards],
    civilizations: {
      [civilization]: {
        city: { ...city, card: cityCard.cards[0] },
        settle: numbers(settled.cards),
        cards: numbers(drawn.cards),
      },
    },
    pins: availableTechnologies(catalogue, []),
    unshown: [],
    tutorialsSeen: [],
  };
}

/** The campaign with every technology its endings' pays learned shown. */
export function learningsShown(campaign: Campaign): Campaign {
  return { ...campaign, unshown: [] };
}

/** The campaign with the tutorial seen beside those it has seen. */
export function tutorialSeen(campaign: Campaign, tutorial: Tutorial): Campaign {
  if (campaign.tutorialsSeen.includes(tutorial)) return campaign;
  return { ...campaign, tutorialsSeen: [...campaign.tutorialsSeen, tutorial] };
}

/** The campaign with every tutorial the game holds seen, those it had not seen after those it had. */
export function everyTutorialSeen(campaign: Campaign): Campaign {
  return TUTORIALS.reduce(tutorialSeen, campaign);
}

/** The campaign with every tutorial seen forgotten. */
export function tutorialsForgotten(campaign: Campaign): Campaign {
  return { ...campaign, tutorialsSeen: [] };
}

/**
 * The campaign's civilization of that name as a chronicle is launched on it: its city section, and
 * each card of its sections by id, in the section's order. A name the campaign does not hold, and a
 * number naming no card of the collection, are refused.
 */
export function civilizationIn(
  catalogue: Catalogue,
  campaign: Campaign,
  name: string,
): Civilization {
  const { city, settle, cards } = heldCivilization(catalogue, campaign, name);
  const owned = new Map(campaign.collection.map(({ number, id }) => [number, id]));
  const ids = (numbers: readonly number[]): CardId[] =>
    numbers.map((number) => {
      const id = owned.get(number);
      if (id === undefined) {
        refuse(
          catalogue,
          `the civilization ${name} names no card of the collection numbered ${number}`,
        );
      }
      return id;
    });
  return { city: { ...city, card: city.card.id }, settle: ids(settle), cards: ids(cards) };
}

/** The campaign's civilization of that name; a name the campaign does not hold is refused. */
function heldCivilization(
  catalogue: Catalogue,
  campaign: Campaign,
  name: string,
): CampaignCivilization {
  if (!Object.hasOwn(campaign.civilizations, name)) {
    refuse(catalogue, `the campaign holds no civilization named ${name}`);
  }
  return campaign.civilizations[name];
}

/**
 * The price of a card of the collection: the base price of the card's age, doubled for every copy
 * the collection owns past the first. A card it owns no copy of is refused.
 */
export function priceOf(catalogue: Catalogue, campaign: Campaign, card: CardId): number {
  const copies = campaign.collection.filter(({ id }) => id === card).length;
  if (copies === 0) refuse(catalogue, `the collection owns no copy of ${card}`);
  return ageOf(catalogue, cardAge(catalogue, card)).basePrice * 2 ** (copies - 1);
}

/**
 * Whether a card of the collection is unaffordable: its price is more than the influence. A card the
 * collection owns no copy of is refused.
 */
export function unaffordableIn(catalogue: Catalogue, campaign: Campaign, card: CardId): boolean {
  return priceOf(catalogue, campaign, card) > campaign.influence;
}

/**
 * The campaign with one more copy of the card bought: its price paid out of the influence, and the
 * copy dealt into the collection, in no section of any civilization. An unaffordable card, and a card
 * the collection owns no copy of, are refused.
 */
export function bought(catalogue: Catalogue, campaign: Campaign, card: CardId): Campaign {
  const price = priceOf(catalogue, campaign, card);
  if (unaffordableIn(catalogue, campaign, card)) {
    refuse(
      catalogue,
      `the influence ${campaign.influence} does not cover the price ${price} of ${card}`,
    );
  }
  const copy = dealt(campaign.nextCard, [card]);
  return {
    ...campaign,
    influence: campaign.influence - price,
    nextCard: copy.nextCard,
    collection: [...campaign.collection, ...copy.cards],
  };
}

/** The section of a civilization a card stands in. */
function sectionOf(catalogue: Catalogue, card: CardId): 'settle' | 'cards' {
  const { kind } = cardOf(catalogue, card);
  switch (kind) {
    case 'settle':
      return 'settle';
    case 'unit':
    case 'building':
    case 'improvement':
    case 'action':
    case 'instant':
    case 'hazard':
    case 'trophy':
    case 'challenge':
      return 'cards';
  }
}

/** The campaign with the civilization of that name standing as handed. */
function withCivilization(
  campaign: Campaign,
  name: string,
  civilization: CampaignCivilization,
): Campaign {
  return { ...campaign, civilizations: { ...campaign.civilizations, [name]: civilization } };
}

/**
 * The campaign with a copy of the card its civilization of that name does not hold, whatever another
 * holds, added to its section. A card it holds every copy of is refused.
 */
export function addedTo(
  catalogue: Catalogue,
  campaign: Campaign,
  name: string,
  card: CardId,
): Campaign {
  const civilization = heldCivilization(catalogue, campaign, name);
  const section = sectionOf(catalogue, card);
  const holds = new Set([...civilization.settle, ...civilization.cards]);
  const free = campaign.collection.find(({ number, id }) => id === card && !holds.has(number));
  if (free === undefined) {
    refuse(catalogue, `the civilization ${name} holds every copy of ${card} the collection owns`);
  }
  return withCivilization(campaign, name, {
    ...civilization,
    [section]: [...civilization[section], free.number],
  });
}

/**
 * The campaign with a copy of the card removed from its civilization of that name, out of the
 * section it stands in. A card the civilization does not hold is refused.
 */
export function removedFrom(
  catalogue: Catalogue,
  campaign: Campaign,
  name: string,
  card: CardId,
): Campaign {
  const civilization = heldCivilization(catalogue, campaign, name);
  const section = sectionOf(catalogue, card);
  const owned = new Map(campaign.collection.map(({ number, id }) => [number, id]));
  const at = civilization[section].findIndex((number) => owned.get(number) === card);
  if (at === -1) refuse(catalogue, `the civilization ${name} holds no ${card}`);
  return withCivilization(campaign, name, {
    ...civilization,
    [section]: civilization[section].filter((_, index) => index !== at),
  });
}

/**
 * The campaign with the technology learned: the cards it unlocks dealt in no section, the city's
 * building it unlocks standing in the city section of every civilization whose city held the one it
 * replaces, its achievement's influence added, its pin taken off, and every technology it makes
 * available pinned in the catalogue's order. A technology that is not available is refused.
 */
export function learnedInto(
  catalogue: Catalogue,
  campaign: Campaign,
  technology: string,
): Campaign {
  const misfit = unavailable(catalogue, technology, campaign.technologies);
  if (misfit !== undefined) refuse(catalogue, `the campaign learns ${misfit}`);
  const { unlocks } = technologyOf(catalogue, technology);
  const ids = Object.entries(unlocks.cards).flatMap(([card, copies]) =>
    Array.from({ length: copies }, () => card),
  );
  const cards = dealt(campaign.nextCard, ids);
  const technologies = [...campaign.technologies, technology];
  const before = availableTechnologies(catalogue, campaign.technologies);
  const opened = availableTechnologies(catalogue, technologies).filter(
    (held) => !before.includes(held),
  );
  return {
    ...campaign,
    technologies,
    influence: campaign.influence + earningOf(catalogue, technology).achievement.influence,
    nextCard: cards.nextCard,
    collection: [...campaign.collection, ...cards.cards],
    civilizations:
      unlocks.city === undefined
        ? campaign.civilizations
        : rebuilt(campaign.civilizations, unlocks.city),
    pins: [...unpinned(campaign, technology).pins, ...opened],
  };
}

/** The civilizations, each whose city holds the building replaced holding the one unlocked instead. */
function rebuilt(
  civilizations: Campaign['civilizations'],
  { building, replaces }: NonNullable<Technology['unlocks']['city']>,
): Campaign['civilizations'] {
  return Object.fromEntries(
    Object.entries(civilizations).map(([name, held]) => [
      name,
      held.city.building === replaces ? { ...held, city: { ...held.city, building } } : held,
    ]),
  );
}

/** A card a chronicle holds, and how many copies of it it holds in all its piles together. */
export type HeldCopies = { readonly id: CardId; readonly copies: number };

/**
 * The influence cards the chronicle holds in any pile, the draw pile, the hand, the discard pile and
 * the exhaust pile, each once with its content, its copies and the influence they carry, in the order
 * first met there.
 */
export function influenceCardsIn(
  catalogue: Catalogue,
  chronicle: Chronicle,
): (HeldCopies & { readonly card: InfluenceCard; readonly influence: number })[] {
  const held = new Map<CardId, { card: InfluenceCard; copies: number }>();
  for (const { id } of cardsInPiles(chronicle)) {
    const card = influenceCardOf(cardOf(catalogue, id));
    if (card === undefined) continue;
    held.set(id, { card, copies: (held.get(id)?.copies ?? 0) + 1 });
  }
  return [...held].map(([id, { card, copies }]) => ({
    id,
    card,
    copies,
    influence: copies * card.influence,
  }));
}

/** Whether an influence card kept to the ending pays on that outcome: a challenge on victory alone. */
function paysOn(card: InfluenceCard, outcome: Ending['outcome']): boolean {
  switch (card.kind) {
    case 'trophy':
      return true;
    case 'challenge':
      return outcome === 'victory';
  }
}

/** What an ended chronicle paid into the campaign, and the campaign it left. */
export type Payment = {
  readonly campaign: Campaign;
  readonly influence: number;
  readonly achievements: readonly string[];
  readonly technologies: readonly string[];
  readonly entered: readonly CampaignCard[];
  /**
   * Every influence card it kept, with its copies, the influence they carry, and whether this ending
   * paid it.
   */
  readonly cards: readonly (HeldCopies & { readonly paid: boolean; readonly influence: number })[];
};

/**
 * An ended chronicle paid into the campaign, the technology of each achievement it reached learned and
 * kept unshown in the chronicle's order, then the influence of the influence cards it kept. A chronicle
 * not ended, and an achievement reached whose technology is not available, are refused.
 */
export function paidInto(catalogue: Catalogue, campaign: Campaign, chronicle: Chronicle): Payment {
  checkContent(catalogue, chronicle);
  const { ending } = chronicle;
  if (ending === undefined) refuse(catalogue, 'a chronicle that has not ended pays nothing');
  let paid = campaign;
  const achievements: string[] = [];
  const learned: string[] = [];
  for (const { id, reached } of chronicle.achievements) {
    if (!reached) continue;
    const { technology } = achievementOf(catalogue, chronicle.age, id);
    if (paid.technologies.includes(technology)) {
      refuse(catalogue, `the achievement ${id} earns ${technology}, which is already learned`);
    }
    const learning = { technology, pinned: paid.pins.includes(technology) };
    paid = learnedInto(catalogue, paid, technology);
    paid = { ...paid, unshown: [...paid.unshown, learning] };
    achievements.push(id);
    learned.push(technology);
  }
  const cards = influenceCardsIn(catalogue, chronicle).map(({ id, card, copies, influence }) => ({
    id,
    copies,
    paid: paysOn(card, ending.outcome),
    influence,
  }));
  const fromCards = cards.reduce((sum, { paid, influence }) => sum + (paid ? influence : 0), 0);
  return {
    campaign: { ...paid, influence: paid.influence + fromCards },
    influence: paid.influence + fromCards - campaign.influence,
    achievements,
    technologies: learned,
    entered: paid.collection.slice(campaign.collection.length),
    cards,
  };
}

/**
 * The chronicle in progress abandoned: ended as a defeat on the turn it stood at, outside any command,
 * reaching nothing on the way.
 */
export function abandoned(chronicle: Chronicle): Landed {
  return fall(chronicle, 'abandon');
}

/** The chronicle in progress abandoned and paid into the campaign, as any ending is. */
export function paidAbandoned(
  catalogue: Catalogue,
  campaign: Campaign,
  chronicle: Chronicle,
): Payment {
  return paidInto(catalogue, campaign, abandoned(chronicle).chronicle);
}
