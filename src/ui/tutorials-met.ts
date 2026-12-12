import { TUTORIALS, type Tutorial } from '../rules/campaign';
import type { CardKind } from '../rules/cards';
import { type Catalogue, cardOf } from '../rules/catalogue';
import { claimWaiting } from '../rules/city';
import type { Resource } from '../rules/resources';
import { tilesInFog } from '../rules/sight';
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

/** Whether the tutorial's thing stands on the chronicle screen standing on the chronicle. */
export function thingStands(
  catalogue: Catalogue,
  tutorial: Tutorial,
  chronicle: Chronicle,
  screen: ScreenStanding,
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

/** The tutorials met, whose things `stands` reads as the screen stands and which the campaign `raises`. */
export function createTutorialsMet(
  stands: (tutorial: Tutorial) => boolean,
  raises: (tutorial: Tutorial) => boolean,
): TutorialsMet {
  let stood: ReadonlySet<Tutorial> = new Set();
  let waiting: readonly Tutorial[] = [];
  return {
    read() {
      const standing = new Set(TUTORIALS.filter(stands));
      const met = TUTORIALS.filter(
        (tutorial) =>
          standing.has(tutorial) &&
          !stood.has(tutorial) &&
          raises(tutorial) &&
          !waiting.includes(tutorial),
      );
      waiting = [...waiting, ...met];
      stood = standing;
    },
    next() {
      const at = waiting.findIndex((tutorial) => stands(tutorial) && raises(tutorial));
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
