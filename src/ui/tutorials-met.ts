import { TUTORIALS, type Tutorial } from '../rules/campaign';
import type { CardKind } from '../rules/cards';
import { type Captured, type Catalogue, captureOf, cardOf } from '../rules/catalogue';
import { claimWaiting } from '../rules/city';
import { type PreparedAs, preparedAs } from '../rules/enemies';
import { CENTRE, distance, type TileCoords, tileKey } from '../rules/map';
import type { Resource } from '../rules/resources';
import { offered } from '../rules/schedule';
import { inSight, tilesInFog } from '../rules/sight';
import { type Chronicle, type ChronicleCard, onSettlePhase } from '../rules/state';
import { unitAt } from '../rules/units';
import type { MapSelection } from './map';
import { referencesIn } from './text-run';

/** The tutorials a screen of the meta raises. */
const META_TUTORIALS = [
  'launch',
  'campaign',
  'collection',
  'deck',
] as const satisfies readonly Tutorial[];

/** A tutorial the chronicle screen raises: every one a screen of the meta does not. */
export type ChronicleTutorial = Exclude<Tutorial, (typeof META_TUTORIALS)[number]>;

/** The chronicle screen's tutorials, in the game's order. */
const CHRONICLE_TUTORIALS = TUTORIALS.filter(
  (tutorial): tutorial is ChronicleTutorial =>
    !(META_TUTORIALS as readonly Tutorial[]).includes(tutorial),
);

/**
 * A window on the scrim a tutorial is raised over: the deal window, the one the capstone's landing
 * raises, or the ending screen.
 */
export type TutoredWindow = 'deal' | 'landing' | 'ending';

/**
 * What the chronicle screen shows that the rules do not hold: city mode, the stock the bar reads on
 * its pill, the map's selection, nothing while the claim or nothing is selected, and the window
 * standing whole on the scrim, a tutorial over it or not.
 */
export type ScreenStanding = {
  readonly cityMode: boolean;
  readonly stockOnPill: Resource | undefined;
  readonly selection: MapSelection | undefined;
  readonly windowWhole: TutoredWindow | undefined;
  /** The texts the answers of the chronicle's first deal read, in the order dealt; none where it deals no event. */
  readonly answerTexts: () => readonly string[];
};

/** Where a tutorial's thing stands: on the chronicle screen, or in a window on the scrim. */
export type StandsIn = 'screen' | 'window';

/** Where the tutorial's thing stands. */
export function standsIn(tutorial: ChronicleTutorial): StandsIn {
  switch (tutorial) {
    case 'settle-phase':
    case 'city-mode':
    case 'claim':
    case 'stock':
    case 'tile':
    case 'unit':
    case 'fog':
    case 'unit-card':
    case 'worker-action':
    case 'camp':
    case 'enemy':
    case 'site':
    case 'prepare':
    case 'hazard':
      return 'screen';
    case 'trophy':
    case 'event':
    case 'challenge':
    case 'capstone':
    case 'ending':
      return 'window';
  }
}

/**
 * The place of the first trophy the chronicle's first deal deals, a capture's, in the order dealt;
 * nothing where it deals none.
 */
export function firstTrophyDealt(catalogue: Catalogue, chronicle: Chronicle): number | undefined {
  const [deal] = chronicle.deals;
  if (deal?.of !== 'capture') return undefined;
  const at = offered(catalogue, chronicle, deal).findIndex(
    (id) => cardOf(catalogue, id).kind === 'trophy',
  );
  return at === -1 ? undefined : at;
}

/** The place of the first of the answers' texts that names a challenge, in their order; nothing where none does. */
export function firstNamingChallenge(
  catalogue: Catalogue,
  answerTexts: readonly string[],
): number | undefined {
  const at = answerTexts.findIndex((answer) =>
    referencesIn(answer).some(
      ({ kind, id }) => kind === 'card' && cardOf(catalogue, id).kind === 'challenge',
    ),
  );
  return at === -1 ? undefined : at;
}

/**
 * A kind of card of the hand a tutorial talks about: a unit card, an action card, played through a
 * worker, or a hazard.
 */
export type TutoredKind = Extract<CardKind, 'unit' | 'action' | 'hazard'>;

/** The first card of that kind in the hand's order, and nothing where the hand holds none. */
export function firstInHand(
  catalogue: Catalogue,
  chronicle: Chronicle,
  kind: TutoredKind,
): ChronicleCard | undefined {
  return chronicle.hand.find(({ id }) => cardOf(catalogue, id).kind === kind);
}

/** The tiles of the camps, or of the sites, charted, as their snapshots last saw them. */
export function chartedAs(
  catalogue: Catalogue,
  chronicle: Chronicle,
  takes: Extract<Captured, 'camp' | 'site'>,
): TileCoords[] {
  return chronicle.snapshots.flatMap(({ q, r, tile: { building } }) =>
    building !== undefined && captureOf(catalogue, chronicle.age, building)?.takes === takes
      ? [{ q, r }]
      : [],
  );
}

/** An enemy in sight: its tile, and what its prepare lands as, nothing where it prepared nothing. */
type EnemySeen = TileCoords & { readonly prepares: PreparedAs | undefined };

/** The enemies in sight on the chronicle. */
export function enemiesInSight(catalogue: Catalogue, chronicle: Chronicle): EnemySeen[] {
  const seen = inSight(catalogue, chronicle);
  return chronicle.units.flatMap((unit) =>
    unit.faction === 'enemy' && seen.has(tileKey(unit.tile))
      ? [{ q: unit.tile.q, r: unit.tile.r, prepares: preparedAs(chronicle, unit) }]
      : [],
  );
}

/**
 * The tiles nearest the player's city's own first, nearest the disc's centre before the city stands,
 * those as near kept in their order.
 */
export function nearestFirst<T extends TileCoords>(chronicle: Chronicle, tiles: readonly T[]): T[] {
  const from = chronicle.city ?? CENTRE;
  return [...tiles].sort((one, other) => distance(from, one) - distance(from, other));
}

/** The prepared enemy among those in sight nearest the player's city, and nothing where none stands. */
export function nearestPrepared(
  chronicle: Chronicle,
  enemies: readonly EnemySeen[],
): (TileCoords & { readonly prepares: PreparedAs }) | undefined {
  const prepared = enemies.flatMap(({ prepares, ...tile }) =>
    prepares === undefined ? [] : [{ ...tile, prepares }],
  );
  return nearestFirst(chronicle, prepared)[0];
}

/** Each of these tutorials whose thing stands on the chronicle screen standing on the chronicle. */
export function thingsStanding(
  catalogue: Catalogue,
  chronicle: Chronicle,
  screen: ScreenStanding,
  among: readonly ChronicleTutorial[],
): ReadonlySet<ChronicleTutorial> {
  let enemies: EnemySeen[] | undefined;
  const enemiesSeen = (): readonly EnemySeen[] => {
    enemies ??= enemiesInSight(catalogue, chronicle);
    return enemies;
  };
  return new Set(
    among.filter((tutorial) => thingStands(catalogue, tutorial, chronicle, screen, enemiesSeen)),
  );
}

/**
 * Whether the tutorial's thing stands on the chronicle screen standing on the chronicle, the enemies
 * in sight read off `enemiesSeen`.
 */
function thingStands(
  catalogue: Catalogue,
  tutorial: ChronicleTutorial,
  chronicle: Chronicle,
  screen: ScreenStanding,
  enemiesSeen: () => readonly EnemySeen[],
): boolean {
  switch (tutorial) {
    case 'settle-phase':
      return onSettlePhase(chronicle);
    case 'city-mode':
      return screen.cityMode;
    case 'claim':
      return claimWaiting(catalogue, chronicle);
    case 'stock':
      return screen.stockOnPill !== undefined;
    case 'tile':
      return screen.selection?.unit === false;
    case 'unit': {
      const { selection } = screen;
      return (
        !onSettlePhase(chronicle) &&
        selection?.unit === true &&
        unitAt(chronicle.units, selection.tile)?.faction === 'player'
      );
    }
    case 'fog':
      return tilesInFog(catalogue, chronicle).length > 0;
    case 'unit-card':
      return firstInHand(catalogue, chronicle, 'unit') !== undefined;
    case 'worker-action':
      return firstInHand(catalogue, chronicle, 'action') !== undefined;
    case 'camp':
      return chartedAs(catalogue, chronicle, 'camp').length > 0;
    case 'enemy':
      return enemiesSeen().length > 0;
    case 'site':
      return chartedAs(catalogue, chronicle, 'site').length > 0;
    case 'prepare':
      return enemiesSeen().some(({ prepares }) => prepares !== undefined);
    case 'trophy':
      return screen.windowWhole === 'deal' && firstTrophyDealt(catalogue, chronicle) !== undefined;
    case 'event':
      return screen.windowWhole === 'deal' && chronicle.deals[0]?.of === 'event';
    case 'challenge':
      return (
        screen.windowWhole === 'deal' &&
        firstNamingChallenge(catalogue, screen.answerTexts()) !== undefined
      );
    case 'hazard':
      return firstInHand(catalogue, chronicle, 'hazard') !== undefined;
    case 'capstone':
      return screen.windowWhole === 'landing';
    case 'ending':
      return screen.windowWhole === 'ending';
  }
}

/** The tutorials met on the chronicle screen, waiting their turn in the order met. */
export type TutorialsMet = {
  /**
   * Each tutorial the campaign raises whose thing stands now and stood not at the last reading met,
   * and waiting behind those met before it; the first reading meets every thing standing, and one the
   * campaign raised not at the last reading meets nothing.
   */
  read(): void;
  /**
   * The first tutorial waiting whose thing still stands, there, and the campaign still raises; nothing
   * where none is. On the screen it is taken with those waiting before it, in the window alone, those
   * before it waiting on behind the window.
   */
  next(on: StandsIn): ChronicleTutorial | undefined;
};

/**
 * The tutorials met, those of the tutorials asked whose things stand read by `standing` as the screen
 * stands, and which the campaign `raises`.
 */
export function createTutorialsMet(
  standing: (among: readonly ChronicleTutorial[]) => ReadonlySet<ChronicleTutorial>,
  raises: (tutorial: ChronicleTutorial) => boolean,
): TutorialsMet {
  const standingOf = (among: readonly ChronicleTutorial[]): ReadonlySet<ChronicleTutorial> =>
    among.length === 0 ? new Set() : standing(among);
  let asked: ReadonlySet<ChronicleTutorial> = new Set(CHRONICLE_TUTORIALS);
  let stood: ReadonlySet<ChronicleTutorial> = new Set();
  let waiting: readonly ChronicleTutorial[] = [];
  return {
    read() {
      const raised = CHRONICLE_TUTORIALS.filter(raises);
      const now = standingOf(raised);
      const met = raised.filter(
        (tutorial) =>
          now.has(tutorial) &&
          asked.has(tutorial) &&
          !stood.has(tutorial) &&
          !waiting.includes(tutorial),
      );
      waiting = [...waiting, ...met];
      asked = new Set(raised);
      stood = now;
    },
    next(on) {
      if (waiting.length === 0) return undefined;
      const now = standingOf(waiting.filter(raises));
      const stands = (tutorial: ChronicleTutorial): boolean => now.has(tutorial);
      switch (on) {
        case 'screen': {
          const at = waiting.findIndex(stands);
          if (at === -1) {
            waiting = [];
            return undefined;
          }
          const due = waiting[at];
          waiting = waiting.slice(at + 1);
          return due;
        }
        case 'window': {
          const due = waiting.find(
            (tutorial) => standsIn(tutorial) === 'window' && stands(tutorial),
          );
          waiting = waiting.filter((tutorial) => tutorial !== due);
          return due;
        }
      }
    },
  };
}
