import { TUTORIALS, type Tutorial } from '../rules/campaign';
import type { Catalogue } from '../rules/catalogue';
import { claimWaiting } from '../rules/city';
import type { Resource } from '../rules/resources';
import { type Chronicle, onSettlePhase } from '../rules/state';

/** What the chronicle screen shows that the rules do not hold: city mode, and the stock the bar reads on its pill. */
export type ScreenStanding = {
  readonly cityMode: boolean;
  readonly stockOnPill: Resource | undefined;
};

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
