import type Phaser from 'phaser';
import type { Catalogue } from '../rules/catalogue';
import { NO_REFUSAL } from '../rules/state';
import { type Bind, boundTo } from './bindings';
import {
  type CardFace,
  createCardFace,
  createFootBubble,
  type FootBubble,
  pressedOnFace,
} from './card-face';
import { LARGE_WIDTH } from './card-frames';
import { heightOf } from './card-shape';
import { type Box, onResize, type Point, type Stratum, screenSize } from './design-space';
import { type Face, namedFace, type SignsRead, UNSIGNED } from './face';
import type { OverlayScene } from './overlay-scene';
import {
  createScrim,
  NO_REACTION,
  onClick,
  onHover,
  pressedWhere,
  RESTS,
  reactsTo,
} from './pointer';
import type { Name } from './run-label';
import { createSmallCards, raiserOf, type SmallCards } from './small-card';
import { playInPlaceOfPress } from './sounds';
import { createTooltip, type Tooltip } from './tooltip';

/** How far each card shown large peeks out, up and to the left, from under the card over it. */
const BAND = 14;

/** The most cards shown large that stand at once. */
const HOLDS = 12;

type Stack = {
  /** Whether a card stands large. */
  readonly standing: boolean;
  /** The face shown large alone, whatever stood, heard. */
  show(face: Face): void;
  /**
   * What the name names on top of the stack, alone where none stands, heard; nothing more, and nothing
   * heard, once it is full.
   */
  named(name: Name): void;
  /** The newest card taken down, heard; whether a card still stands. */
  takeDownNewest(): boolean;
  /** Every card taken down at once, unheard. */
  down(): void;
};

/**
 * The stack of cards shown large, on the overlay, a unit named wearing its sign as `signs` answers;
 * the scrim it stands on is the caller's.
 */
function createStack(
  scene: OverlayScene,
  catalogue: Catalogue,
  signs: SignsRead,
  footBubble: FootBubble,
): Stack {
  const small = createSmallCards(
    scene,
    scene.strata.smallCard,
    catalogue,
    signs,
    footBubble,
    (name) => {
      named(name);
    },
  );
  let cards: readonly Face[] = [];
  let drawn: Phaser.GameObjects.Container[] = [];
  const height = heightOf(LARGE_WIDTH);

  /** The stack centred on its whole extent, each card a band up and to the left of the one over it. */
  const place = (): void => {
    const newest = cards.length - 1;
    const screen = screenSize();
    const left = (screen.width - LARGE_WIDTH - newest * BAND) / 2;
    const top = (screen.height - height - newest * BAND) / 2;
    drawn.forEach((root, index) => {
      root.setPosition(left + index * BAND + LARGE_WIDTH / 2, top + index * BAND + height);
    });
  };
  onResize(scene, place);

  const lay = (next: readonly Face[]): void => {
    small.down();
    for (const object of drawn) object.destroy();
    cards = next;
    const newest = cards.length - 1;
    drawn = cards.map((shown, index) => {
      const face: CardFace = createCardFace(scene, shown, NO_REFUSAL, {
        width: LARGE_WIDTH,
        names:
          index === newest
            ? {
                over: (name) => {
                  small.over(name === undefined ? undefined : raiserOf(face, name));
                },
                inspect: (name) => {
                  named(name);
                },
                footOver: (label) => {
                  footBubble.over(face, label);
                },
              }
            : undefined,
      });
      // The card is interactive so that both presses on it reach nothing beneath, the scrim
      // included; only its names react to one.
      const root = pressedOnFace(face).setName(
        index === newest ? 'inspection' : `inspection-${index}`,
      );
      scene.strata.large.layer.add(root);
      return root;
    });
    place();
  };

  const heard = (): void => {
    playInPlaceOfPress(scene.game, 'card-shown-large');
  };

  const named = ({ reference, reading }: Name): void => {
    if (cards.length >= HOLDS) return;
    lay([...cards, namedFace(catalogue, reference, reading, signs())]);
    heard();
  };

  return {
    get standing() {
      return cards.length > 0;
    },
    show(face: Face): void {
      lay([face]);
      heard();
    },
    named,
    takeDownNewest(): boolean {
      lay(cards.slice(0, -1));
      heard();
      return cards.length > 0;
    },
    down(): void {
      lay([]);
    },
  };
}

/** Cards shown large on the overlay. */
export type ShownLarge = {
  /** The face shown large alone. */
  show(face: Face): void;
  /** What the name names, on top of the stack. */
  named(name: Name): void;
};

/** The cards shown large of `standLarge`, which its caller may take down. */
export type StandingLarge = ShownLarge & {
  /** Whether a card stands large. */
  readonly standing: boolean;
  /** Every card taken down at once, and the scrim they stand on. */
  down(): void;
};

/**
 * What a screen stands on the overlay under its cards shown large, its windows on the scrim stratum,
 * the overlay's one foot bubble shared with them.
 */
export type Beneath = {
  readonly footBubble: FootBubble;
  readonly standing: boolean;
  /** Whether it takes a key or a mouse key pressed while it stands and no card stands large. */
  takes(press: Bind): boolean;
};

/**
 * The stack of cards shown large on a scrim of the overlay's over the whole screen and the window
 * beneath, walked down by a press on the scrim and the back key; the screen hears no key while a
 * card stands, and `covering` says it is covered while either stands.
 */
export function standLarge(
  overlay: OverlayScene,
  catalogue: Catalogue,
  signs: SignsRead,
  covering: (covered: boolean) => void,
  beneath: Beneath = {
    footBubble: createFootBubble(createTooltip(overlay, overlay.strata.tooltip)),
    standing: false,
    takes: () => false,
  },
): StandingLarge {
  const scrim = createScrim(overlay, () => takeDownNewest())
    // Over the window beneath, whose pieces join this stratum later (docs/PHASER.md).
    .setDepth(1);
  overlay.strata.scrim.layer.add(scrim);
  const stack = createStack(overlay, catalogue, signs, beneath.footBubble);

  const lower = (): void => {
    scrim.setVisible(false);
    if (!beneath.standing) covering(false);
  };

  const takeDownNewest = (): void => {
    if (!stack.takeDownNewest()) lower();
  };

  overlay.takes((press) => {
    if (!stack.standing) return beneath.standing && beneath.takes(press);
    if (boundTo(press, 'back')) takeDownNewest();
    return true;
  });

  const stand = (): void => {
    if (stack.standing) return;
    scrim.setVisible(true);
    covering(true);
  };

  return {
    get standing() {
      return stack.standing;
    },
    show(face) {
      stand();
      stack.show(face);
    },
    named(name) {
      stand();
      stack.named(name);
    },
    down() {
      if (!stack.standing) return;
      stack.down();
      lower();
    },
  };
}

/** What a face on a screen of the meta or in a browse reacts to the rest and the right click with. */
export type Inspecting = {
  /** The stratum the pointer is read on over the screen's faces. */
  readonly on: Stratum;
  readonly small: SmallCards;
  readonly footBubble: FootBubble;
  readonly large: ShownLarge;
};

/** What a screen lays its pieces with: its scene, the catalogue, and what their faces react with. */
export type Laying = {
  readonly scene: Phaser.Scene;
  readonly catalogue: Catalogue;
  readonly inspecting: Inspecting;
};

/**
 * What a screen lays its pieces with, their faces read on `on` and the small cards their names raise
 * standing on `smallOn`: a card shown large over them takes down those small cards, `rising` told
 * first.
 */
export function layingOf(
  scene: Phaser.Scene,
  catalogue: Catalogue,
  signs: SignsRead,
  {
    on,
    smallOn,
    footBubble,
    large,
    rising,
  }: {
    readonly on: Stratum;
    readonly smallOn: Stratum;
    readonly footBubble: FootBubble;
    readonly large: ShownLarge;
    readonly rising?: () => void;
  },
): Laying {
  const small = createSmallCards(scene, smallOn, catalogue, signs, footBubble, (name) => {
    inspecting.large.named(name);
  });
  const inspecting: Inspecting = {
    on,
    small,
    footBubble,
    large: {
      show(face) {
        rising?.();
        small.down();
        large.show(face);
      },
      named(name) {
        rising?.();
        small.down();
        large.named(name);
      },
    },
  };
  return { scene, catalogue, inspecting };
}

/**
 * What a screen under the navbar lays its pieces with: `layingOf` reading their faces and standing
 * their small cards on its bubbles, their foot labels raising its tooltip, no unit wearing a sign.
 */
export function layingUnderNavbar(
  scene: Phaser.Scene,
  catalogue: Catalogue,
  { bubbles, tooltip }: { readonly bubbles: Stratum; readonly tooltip: Tooltip },
  large: ShownLarge,
  rising?: () => void,
): Laying {
  return layingOf(scene, catalogue, UNSIGNED, {
    on: bubbles,
    smallOn: bubbles,
    footBubble: createFootBubble(tooltip),
    large,
    rising,
  });
}

/**
 * What a face on a screen of the meta or in a browse reacts to the pointer with, read at a point of
 * the design space.
 */
export type Reactions = {
  /** The pointer on the face's ground at this point, or off it. */
  point(at: Point | undefined): void;
  /** Whether the pointer resting at this point raises anything. */
  rests(at: Point): boolean;
  /** The right click at this point. */
  inspect(at: Point): void;
};

/** What a thing lit under the pointer reacts with: the pointer on it or off it, and no rest and no right click. */
export function lightingReactions(light: (on: boolean) => void): Reactions {
  return {
    point(at) {
      light(at !== undefined);
    },
    rests: () => false,
    inspect: () => {},
  };
}

/**
 * The rest on a name raises its small card, and the right click on a name shows the named thing
 * large; nothing reacts off the names.
 */
export function reactionsOfNames(
  drawn: Pick<CardFace, 'nameAt' | 'spotOf'>,
  { small, large }: Inspecting,
): Reactions {
  return {
    point(at) {
      const named = at === undefined ? undefined : drawn.nameAt(at.x, at.y);
      small.over(named === undefined ? undefined : raiserOf(drawn, named));
    },
    rests(at) {
      return drawn.nameAt(at.x, at.y) !== undefined;
    },
    inspect(at) {
      const named = drawn.nameAt(at.x, at.y);
      if (named !== undefined) large.named(named);
    },
  };
}

/**
 * The face's reactions, the names reacting as `reactionsOfNames` has them and the rest on a label of
 * the foot raising that label's bubble, a right click off its names doing what `elsewhere` does.
 */
export function reactionsAround(
  card: CardFace,
  inspecting: Inspecting,
  elsewhere: () => void,
): Reactions {
  const names = reactionsOfNames(card, inspecting);
  const { footBubble } = inspecting;
  return {
    point(at) {
      names.point(at);
      footBubble.over(card, at === undefined ? undefined : card.footAt(at.x, at.y));
    },
    rests(at) {
      return names.rests(at) || card.footAt(at.x, at.y) !== undefined;
    },
    inspect(at) {
      if (names.rests(at)) names.inspect(at);
      else elsewhere();
    },
  };
}

/** The face's reactions, a right click off its names showing the face itself large. */
export function reactionsOf(card: CardFace, shown: Face, inspecting: Inspecting): Reactions {
  return reactionsAround(card, inspecting, () => {
    inspecting.large.show(shown);
  });
}

/**
 * A zone laid over the box, taking the pointer where what it lies over says it lies, reacting to the
 * rest and the right click through it, and wearing the help sign where a rest raises something.
 */
export function inspectedThrough(
  scene: Phaser.Scene,
  {
    box,
    liesUnder,
    reactions,
  }: {
    readonly box: Box;
    readonly liesUnder: (x: number, y: number) => boolean;
    readonly reactions: Reactions;
  },
  on: Stratum,
): Phaser.GameObjects.Zone {
  const zone = pressedWhere(
    scene.add.zone(box.x + box.width / 2, box.y + box.height / 2, box.width, box.height),
    liesUnder,
  );
  reactsTo(zone, (pointer) => (reactions.rests(on.at(pointer.x, pointer.y)) ? RESTS : NO_REACTION));
  zone.on('pointermove', (pointer: Phaser.Input.Pointer) => {
    reactions.point(on.at(pointer.x, pointer.y));
  });
  onHover(
    zone,
    () => {},
    () => {
      reactions.point(undefined);
    },
  );
  onClick(
    zone,
    (pointer) => {
      reactions.inspect(on.at(pointer.x, pointer.y));
    },
    'right',
  );
  return zone;
}
