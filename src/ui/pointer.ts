import Phaser from 'phaser';
import { PRESSES, type Press, pressOf } from './bindings';
import type { AssetAt } from './boot-fetches';
import { type Cursor, cursorStyle, dense } from './cursor';
import { type Box, heldByCamera, type Point, placedWhileUp } from './design-space';
import { fillAlong } from './drawn-lines';
import { LOOK } from './look';
import { pressHeardAs, type SoundEffectName } from './sounds';

/**
 * Whatever the pointer is holding, let go of where it stands: Phaser reads a `mouseup` on the
 * window whose target is not the canvas as a release off the canvas, and that point leaves its hit
 * test empty, so no press held becomes a click and the browser's own release lands as nothing.
 */
export function letGoOfPress(game: Phaser.Game): void {
  if (game.input.mousePointer?.isDown !== true) return;
  // No button left holding is what lets go of every press, whichever button held it.
  window.dispatchEvent(
    new MouseEvent('mouseup', { bubbles: true, button: 0, buttons: 0, clientX: -1, clientY: -1 }),
  );
}

let lettingGoOnBlur = false;

/**
 * The release the browser withholds: a window that loses focus mid-press delivers no `mouseup`, so
 * Phaser's drag stays in flight and the next press starts nothing.
 */
export function releaseOnBlur(game: Phaser.Game): void {
  game.events.on(Phaser.Core.Events.BLUR, () => {
    // Phaser hands the window's `mouseup` to every scene before `dispatchEvent` returns
    // (phaser/src/input/mouse/MouseManager.js:426-437, phaser/src/input/InputManager.js:772-782,
    // :525-546), so the flag stands through every let-go this one causes.
    lettingGoOnBlur = true;
    try {
      letGoOfPress(game);
    } finally {
      lettingGoOnBlur = false;
    }
  });
}

/** Whether a press let go now is let go because the game's window lost focus, and not by the player. */
export function lostFocusLetsGo(): boolean {
  return lettingGoOnBlur;
}

/** Which moves landing on an interactive object of a scene it keeps from the scenes beneath. */
type PointerMoves = 'every' | 'no button held';

/**
 * Every press on an interactive object here kept from the scenes beneath, a wheel and a move as
 * `wheels` and `moves` answer, never a release: that would strand a drag beneath. One listener per
 * event, not per object: `topOnly` skips a stop on an object lying under another.
 */
export function stopsThePointer(
  scene: Phaser.Scene,
  moves: () => PointerMoves,
  wheels: () => boolean,
): void {
  const stop = (): void => {
    scene.input.stopPropagation();
  };
  scene.input.on('gameobjectdown', stop);
  scene.input.on('gameobjectwheel', () => {
    if (wheels()) stop();
  });
  scene.input.on('gameobjectmove', (pointer: Phaser.Input.Pointer) => {
    switch (moves()) {
      case 'every':
        stop();
        return;
      case 'no button held':
        if (pointer.buttons === 0) stop();
        return;
    }
  });
}

// A pointer records `downX` / `downY` for its primary button alone, so where a press landed is the
// taker's to remember: a right press would measure from wherever the last left press landed.
/** Whether the press a pointer is holding has travelled far enough to be a drag and not a click. */
export function dragged(scene: Phaser.Scene, from: Point, pointer: Phaser.Input.Pointer): boolean {
  const travel = Phaser.Math.Distance.Between(from.x, from.y, pointer.x, pointer.y);
  return travel >= scene.input.dragDistanceThreshold;
}

/**
 * How far a click's press may travel: anywhere, or less than the drag slack from where it landed. A
 * press landed while the other button holds is that button's second click, and goes anywhere.
 */
export type Travel = 'anywhere' | 'within slack';

/** The bit each press's button sets in a pointer's `buttons`. */
const HOLDS: Readonly<Record<Press, number>> = { left: 1, right: 2 };

/**
 * Every press a release off the canvas lets go, handed once each: the press of every button the
 * pointer no longer holds, a scrim's and a lost focus's let-go included, until what it hands back is
 * called.
 */
export function onLetGoOffCanvas(scene: Phaser.Scene, letGo: (press: Press) => void): () => void {
  const heard = (pointer: Phaser.Input.Pointer): void => {
    for (const press of PRESSES.values()) if ((pointer.buttons & HOLDS[press]) === 0) letGo(press);
  };
  scene.input.on('pointerupoutside', heard);
  return () => {
    scene.input.off('pointerupoutside', heard);
  };
}

/** The sound a click on the object is heard as now: none where it reacts to no click, or is heard as none. */
function soundOf(
  target: Phaser.GameObjects.GameObject,
  pointer: Phaser.Input.Pointer,
): SoundEffectName | undefined {
  const pointing = reacting.get(target)?.(pointer);
  return pointing?.clicks === true ? pointing.sound : undefined;
}

/**
 * A click: one press landed and released on the same object, not a drag of the object it began, heard
 * as `pressHeardAs` has the object's sound. A bare `pointerup` is no click: Phaser hands it
 * to whatever the pointer is on (docs/PHASER.md).
 */
export function onClick(
  target: Phaser.GameObjects.GameObject,
  handler: (pointer: Phaser.Input.Pointer) => void,
  press: Press = 'left',
  travel: Travel = 'anywhere',
): void {
  const scene = target.scene;
  const input = scene.input;
  let pressed = false;
  /** Where the press landed while its travel counts, and whether it has gone past the slack. */
  let from: Point | undefined;
  let strayed = false;
  const drop = (): void => {
    pressed = false;
  };

  target.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
    if (pressOf(pointer) !== press) return;
    pressed = true;
    strayed = false;
    const alone = (pointer.buttons & (HOLDS.left | HOLDS.right)) === HOLDS[press];
    from = travel === 'within slack' && alone ? { x: pointer.x, y: pointer.y } : undefined;
  });
  target.on('pointerup', (pointer: Phaser.Input.Pointer) => {
    if (!pressed || pressOf(pointer) !== press) return;
    if (from !== undefined && (strayed || dragged(scene, from, pointer))) return;
    pressHeardAs(scene.game, soundOf(target, pointer), () => handler(pointer));
  });
  const moved = (pointer: Phaser.Input.Pointer): void => {
    if (pressed && from !== undefined && dragged(scene, from, pointer)) strayed = true;
  };
  if (travel === 'within slack') input.on('pointermove', moved);
  target.on('dragstart', drop);
  // The scene sees a release the target never does — it was hidden, disabled or removed meanwhile —
  // and after the target when it sees both.
  const released = (pointer: Phaser.Input.Pointer): void => {
    if (pressOf(pointer) === press) drop();
  };
  input.on('pointerup', released);
  const unheard = onLetGoOffCanvas(scene, (gone) => {
    if (gone === press) drop();
  });
  // The scene outlives the target, so these go when the target does.
  target.once('destroy', () => {
    input.off('pointermove', moved);
    input.off('pointerup', released);
    unheard();
  });
}

/**
 * A scrim over all its camera shows, down until it is shown; a click of either button on it takes
 * the step back its owner hands. It goes up and down by its visibility alone: a hidden object is no
 * hit (docs/PHASER.md).
 */
export function createScrim(scene: Phaser.Scene, back: () => void): Phaser.GameObjects.Rectangle {
  const scrim = scene.add
    .rectangle(0, 0, 1, 1, LOOK.scrim.colour, LOOK.scrim.strength)
    .setOrigin(0, 0)
    .setVisible(false)
    .setInteractive();
  placedWhileUp(scrim, () => {
    const { x, y, width, height } = heldByCamera(scene.game).shown;
    scrim.setPosition(x, y).setSize(width, height);
  });
  onClick(scrim, back);
  onClick(scrim, back, 'right');
  return scrim;
}

/** A hole cut in a scrim: its box, and the radius its corners are rounded at. */
export type Hole = { readonly box: Box; readonly radius: number };

/** A scrim's dark cut about a hole. */
export type ScrimHole = {
  /** What draws the dark about the hole: its owner stands it just over the scrim. */
  readonly dark: Phaser.GameObjects.Graphics;
  /** The scrim's dark cut about the hole, or whole again where none is handed. */
  cut(hole: Hole | undefined): void;
};

/** How many straight pieces a hole's rounded corner is drawn as. */
const CORNER_PIECES = 12;

/**
 * The scrim's dark cut about a hole while one is cut: the scrim stands clear under the dark and stays
 * the one object a press lands on, through the hole as anywhere else.
 */
export function createScrimHole(scrim: Phaser.GameObjects.Rectangle): ScrimHole {
  const { scene } = scrim;
  const dark = scene.add.graphics().setVisible(false);
  let cutAbout: Hole | undefined;
  const draw = (): void => {
    dark.clear();
    if (cutAbout === undefined) return;
    const shown = heldByCamera(scene.game).shown;
    dark.fillStyle(LOOK.scrim.colour, LOOK.scrim.strength);
    const { box, radius } = cutAbout;
    const right = box.x + box.width;
    const bottom = box.y + box.height;
    const bands: Box[] = [
      { x: shown.x, y: shown.y, width: shown.width, height: box.y - shown.y },
      { x: shown.x, y: bottom, width: shown.width, height: shown.y + shown.height - bottom },
      { x: shown.x, y: box.y, width: box.x - shown.x, height: box.height },
      { x: right, y: box.y, width: shown.x + shown.width - right, height: box.height },
    ];
    for (const band of bands) {
      if (band.width > 0 && band.height > 0) {
        dark.fillRect(band.x, band.y, band.width, band.height);
      }
    }
    // Each corner of the box, the middle of its rounding, and the angle its quarter starts at in half turns.
    const corners = [
      { corner: { x: box.x, y: box.y }, middle: { x: box.x + radius, y: box.y + radius }, from: 1 },
      {
        corner: { x: right, y: box.y },
        middle: { x: right - radius, y: box.y + radius },
        from: 1.5,
      },
      {
        corner: { x: right, y: bottom },
        middle: { x: right - radius, y: bottom - radius },
        from: 0,
      },
      {
        corner: { x: box.x, y: bottom },
        middle: { x: box.x + radius, y: bottom - radius },
        from: 0.5,
      },
    ];
    for (const { corner, middle, from } of corners) {
      const arc = Array.from({ length: CORNER_PIECES + 1 }, (_, at) => {
        const angle = (from + at / (2 * CORNER_PIECES)) * Math.PI;
        return { x: middle.x + radius * Math.cos(angle), y: middle.y + radius * Math.sin(angle) };
      });
      fillAlong(dark, [corner, ...arc]);
    }
  };
  placedWhileUp(dark, draw);
  return {
    dark,
    cut(hole) {
      cutAbout = hole;
      if (hole === undefined) scrim.setFillStyle(LOOK.scrim.colour, LOOK.scrim.strength);
      else scrim.setFillStyle();
      dark.setVisible(hole !== undefined);
      draw();
    },
  };
}

/** A scrim risen over a scene, said of its input plugin; nothing inside Phaser listens to it. */
export const COVERED = 'covered';

/** The two scenes whose scrims rise over a screen: the overlay's, and the menu's. */
export type Scrim = 'overlay' | 'menu';

/**
 * What a screen is told as either scrim rises over it or falls, answering whether either still
 * stands: the first to rise says `COVERED` of its input plugin and lets go of the press it holds.
 */
export function awayUnder(scene: Phaser.Scene): (scrim: Scrim, up: boolean) => boolean {
  const standing = new Set<Scrim>();
  return (scrim, up) => {
    const away = standing.size > 0;
    if (up) standing.add(scrim);
    else standing.delete(scrim);
    if (away || standing.size === 0) return standing.size > 0;
    scene.input.emit(COVERED);
    // After the pointer event that raised the scrim: Phaser's dispatch is synchronous, and a release
    // inside it walks the plugin's lists mid-walk.
    queueMicrotask(() => letGoOfPress(scene.game));
    return true;
  };
}

type Hovering = { hovered: boolean; readonly enter: () => void; readonly leave: () => void };

const hovers = new Map<Phaser.GameObjects.GameObject, Hovering[]>();

/** The command a left click on a thing is, which the pointer wears the sign of. */
export type Commanded = 'step' | 'attack' | 'aim';

/**
 * What a press or a rest on a thing would do now: whether the screen shows a refusal on it, the
 * command a left click on it is, whether a held press takes hold of it, whether it reacts to a left
 * click and the sound a click it reacts to is heard as, and whether a rest on it raises anything.
 */
export type Pointing = {
  readonly refused?: boolean;
  readonly commands?: Commanded;
  readonly takesHold?: boolean;
  readonly clicks?: boolean;
  /** Heard on a click of either button an `onClick` on the object takes, the right as the left. */
  readonly sound?: SoundEffectName;
  readonly rests?: boolean;
};

/** A thing that reacts to a left click, one a rest on raises something, one that reacts to nothing. */
export const CLICKS: Pointing = { clicks: true };
export const RESTS: Pointing = { rests: true };
export const NO_REACTION: Pointing = {};

const reacting = new WeakMap<
  Phaser.GameObjects.GameObject,
  (pointer: Phaser.Input.Pointer) => Pointing
>();

/** The object marked as reacting as `read` answers at the pointer, read each frame. */
export function reactsTo<T extends Phaser.GameObjects.GameObject>(
  object: T,
  read: (pointer: Phaser.Input.Pointer) => Pointing,
): T {
  reacting.set(object, read);
  return object;
}

/** The press whose drag has taken hold of what it drags, until its button is held no more. */
let gripping: Press | undefined;

/** A press of that button has become a drag that took hold of something. */
export function tookHold(press: Press): void {
  gripping = press;
}

const SIGNS: Readonly<Record<Commanded, Cursor>> = {
  step: 'step sign',
  attack: 'attack sign',
  aim: 'aim sign',
};

/** The picture the pointer wears over a thing: the first that holds, in the order of `docs/PRESSES.md`. */
function cursorOver({ refused, commands, takesHold, clicks, rests }: Pointing): Cursor {
  if (refused === true) return 'not-allowed sign';
  if (commands !== undefined) return SIGNS[commands];
  if (takesHold === true) return 'open hand';
  if (clicks === true) return 'pointing hand';
  if (rests === true) return 'help sign';
  return 'arrow';
}

/**
 * The picture at the addresses `at` gives written on the canvas's style, and the style as the canvas
 * reads it back; a browser that does not take `image-set()` in a cursor leaves the style empty, and
 * takes the 32 px picture.
 */
function wearCursor(
  canvas: HTMLCanvasElement,
  cursor: Cursor,
  onDense: boolean,
  at: AssetAt,
): string {
  canvas.style.cursor = cursorStyle(cursor, at, onDense);
  if (canvas.style.cursor === '') canvas.style.cursor = cursorStyle(cursor, at, false);
  return canvas.style.cursor;
}

/** An object a hit test reads in its own space: placed in the world, about its display origin. */
type HitTested = Phaser.GameObjects.Components.Transform & {
  readonly displayOriginX: number;
  readonly displayOriginY: number;
};

/** The point a hit test hands the object's hit area callback, at its place in the world. */
export function hitPointInWorld(object: HitTested, x: number, y: number): Point {
  return object
    .getWorldTransformMatrix()
    .transformPoint(x - object.displayOriginX, y - object.displayOriginY);
}

/**
 * The zone made interactive where `liesUnder` says what it stands over lies under the pointer, asked
 * at the pointer's point of the world.
 */
export function pressedWhere(
  zone: Phaser.GameObjects.Zone,
  liesUnder: (x: number, y: number) => boolean,
): Phaser.GameObjects.Zone {
  return zone.setInteractive({
    hitArea: {},
    hitAreaCallback: (_area: object, x: number, y: number) => {
      const at = hitPointInWorld(zone, x, y);
      return liesUnder(at.x, at.y);
    },
  });
}

export type Hover = {
  /** Whether the pointer is on the object. */
  readonly hovered: boolean;
};

/**
 * A hover: entered when the pointer comes to be on the object, left when it stops being, read each
 * frame by `followPointer`, which the boot hooks once.
 */
export function onHover(
  target: Phaser.GameObjects.GameObject,
  enter: () => void,
  leave: () => void,
): Hover {
  const hovering: Hovering = { hovered: false, enter, leave };
  hovers.set(target, [...(hovers.get(target) ?? []), hovering]);
  target.once('destroy', () => {
    hovers.delete(target);
  });
  return {
    get hovered() {
      return hovering.hovered;
    },
  };
}

// Never read inside Phaser's input dispatch: a hit test refills the array it is walking
// (docs/PHASER.md).
/** The topmost interactive object under the pointer across the running scenes, if any. */
export function thingUnder(game: Phaser.Game): Phaser.GameObjects.GameObject | undefined {
  const pointer = game.input.activePointer;
  // Until its first move the pointer stands at 0,0 with `isOver` already true (docs/PHASER.md).
  if (!game.input.isOver || pointer.moveTime === 0) return undefined;
  for (const scene of game.scene.getScenes(true, true)) {
    const hits = scene.input.hitTestPointer(pointer);
    if (hits.length > 0) return scene.input.sortGameObjects(hits, pointer)[0];
  }
  return undefined;
}

/**
 * Every frame, every hover entered or left and the canvas's cursor set by what the pointer is on, its
 * pictures at the addresses `at` gives.
 */
export function followPointer(game: Phaser.Game, at: AssetAt): void {
  let on: Phaser.GameObjects.GameObject | undefined;
  let worn:
    | { readonly cursor: Cursor; readonly dense: boolean; readonly style: string }
    | undefined;
  game.events.on(Phaser.Core.Events.POST_STEP, () => {
    const pointer = game.input.activePointer;
    if (gripping !== undefined && (pointer.buttons & HOLDS[gripping]) === 0) gripping = undefined;
    const under = thingUnder(game);
    if (under !== on) {
      const left = on === undefined ? [] : (hovers.get(on) ?? []);
      on = under;
      for (const hovering of left) {
        if (!hovering.hovered) continue;
        hovering.hovered = false;
        hovering.leave();
      }
      for (const hovering of under === undefined ? [] : (hovers.get(under) ?? [])) {
        hovering.hovered = true;
        hovering.enter();
      }
    }
    const read = under === undefined ? undefined : reacting.get(under);
    const cursor =
      gripping === undefined ? cursorOver(read?.(pointer) ?? NO_REACTION) : 'closed hand';
    const onDense = dense();
    // A scene's input shutdown writes Phaser's default cursor over the style (docs/PHASER.md).
    const kept = game.canvas.style.cursor === worn?.style;
    if (kept && worn?.cursor === cursor && worn.dense === onDense) return;
    worn = { cursor, dense: onDense, style: wearCursor(game.canvas, cursor, onDense, at) };
  });
}
