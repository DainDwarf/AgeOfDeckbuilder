import { TUTORIALS, type Tutorial } from '../rules/campaign';
import type { CardKind } from '../rules/cards';
import { type Captured, type Catalogue, captureOf, cardOf } from '../rules/catalogue';
import { claimWaiting } from '../rules/city';
import { type PreparedAs, preparedAs } from '../rules/enemies';
import { CENTRE, distance, type TileCoords, tileKey } from '../rules/map';
import type { Resource } from '../rules/resources';
import { inSight, tilesInFog } from '../rules/sight';
import { type Chronicle, type ChronicleCard, onSettlePhase } from '../rules/state';
import { unitAt } from '../rules/units';
import type { MapSelection } from './map';

/**
 * What the chronicle screen shows that the rules do not hold: city mode, the stock the bar reads on
 * its pill, and the map's selection, nothing while the claim or nothing is selected.
 */
export type ScreenStanding = {
  readonly cityMode: boolean;
  readonly stockOnPill: Resource | undefined;
  readonly selection: MapSelection | undefined;
};

/** A kind of card of the hand a tutorial talks about: a unit card, or an action card, played through a worker. */
export type TutoredKind = Extract<CardKind, 'unit' | 'action'>;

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

/** Every tutorial whose thing stands on the chronicle screen standing on the chronicle. */
export function thingsStanding(
  catalogue: Catalogue,
  chronicle: Chronicle,
  screen: ScreenStanding,
): ReadonlySet<Tutorial> {
  const enemies = enemiesInSight(catalogue, chronicle);
  return new Set(
    TUTORIALS.filter((tutorial) => thingStands(catalogue, tutorial, chronicle, screen, enemies)),
  );
}

/**
 * Whether the tutorial's thing stands on the chronicle screen standing on the chronicle, the enemies
 * in sight read.
 */
function thingStands(
  catalogue: Catalogue,
  tutorial: Tutorial,
  chronicle: Chronicle,
  screen: ScreenStanding,
  enemies: readonly EnemySeen[],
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
      return enemies.length > 0;
    case 'site':
      return chartedAs(catalogue, chronicle, 'site').length > 0;
    case 'prepare':
      return enemies.some(({ prepares }) => prepares !== undefined);
  }
}

/** The tutorials met on the chronicle screen, waiting their turn in the order met. */
export type TutorialsMet = {
  /**
   * Each tutorial whose thing stands now and stood not at the last reading met, and waiting behind
   * those met before it where the campaign raises it; the first reading meets every thing standing.
   */
  read(): void;
  /**
   * The first tutorial waiting whose thing still stands and the campaign still raises, taken with
   * those waiting before it; nothing where none is.
   */
  next(): Tutorial | undefined;
};

/**
 * The tutorials met, those whose things stand read by `standing` as the screen stands, and which the
 * campaign `raises`.
 */
export function createTutorialsMet(
  standing: () => ReadonlySet<Tutorial>,
  raises: (tutorial: Tutorial) => boolean,
): TutorialsMet {
  let stood: ReadonlySet<Tutorial> = new Set();
  let waiting: readonly Tutorial[] = [];
  return {
    read() {
      const now = standing();
      const met = TUTORIALS.filter(
        (tutorial) =>
          now.has(tutorial) &&
          !stood.has(tutorial) &&
          raises(tutorial) &&
          !waiting.includes(tutorial),
      );
      waiting = [...waiting, ...met];
      stood = now;
    },
    next() {
      if (waiting.length === 0) return undefined;
      const now = standing();
      const at = waiting.findIndex((tutorial) => now.has(tutorial) && raises(tutorial));
      if (at === -1) {
        waiting = [];
        return undefined;
      }
      const due = waiting[at];
      waiting = waiting.slice(at + 1);
      return due;
    },
  };
}
