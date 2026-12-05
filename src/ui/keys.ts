import Phaser from 'phaser';
import {
  type Bind,
  bindings,
  boundTo,
  CONTROLS,
  type Control,
  inverted,
  keyPressed,
  mouseCode,
  PRESSES,
} from './bindings';
import { whileUp } from './design-space';

/** The two the game reads its controls from, wherever the press came from. */
const DOWN = 'key-down';
const UP = 'key-up';

/** What the browser measures one notch of the wheel as. */
const NOTCH = 100;

/**
 * How long a part of a notch stands, in milliseconds. A trackpad sends a stream of small deltas
 * that add up to a notch; a remainder left from a stream that ended long ago is not part of the
 * next one.
 */
const NOTCH_WINDOW = 200;

/**
 * A press on the game's emitter, which has no stopping of its own: a scene that takes one marks it,
 * and every listener after it — every scene started later, the emitter running them in the order
 * they subscribed — leaves it alone. A release carries no mark, none ever being taken.
 */
type Taken = Bind & { taken: boolean };

/**
 * Whether the press is a chord, and so the browser's: Ctrl+S saves the page, Ctrl+wheel zooms it.
 * A modifier held reads on every event under it, the modifier key's own press included, so bare
 * Ctrl, Meta and Alt are chords too.
 */
function chorded(event: { ctrlKey: boolean; metaKey: boolean; altKey: boolean }): boolean {
  return event.ctrlKey || event.metaKey || event.altKey;
}

/**
 * Every mouse button but the two that press the chronicle screen, as a key. Preventing the press is
 * what keeps it off Phaser (docs/PHASER.md), so it is prevented ahead of a chord's drop; a release
 * is heard wherever it lands, so a button let go of off the canvas still comes up.
 */
export function readMouseKeys(game: Phaser.Game): void {
  const held = new Set<number>();
  window.addEventListener(
    'mousedown',
    (event) => {
      if (PRESSES.has(event.button) || event.target !== game.canvas) return;
      event.preventDefault();
      if (chorded(event)) return;
      held.add(event.button);
      const press: Taken = { code: mouseCode(event.button), taken: false };
      game.events.emit(DOWN, press);
    },
    true,
  );
  window.addEventListener(
    'mouseup',
    (event) => {
      if (!held.delete(event.button)) return;
      event.preventDefault();
      const press: Bind = { code: mouseCode(event.button) };
      game.events.emit(UP, press);
    },
    true,
  );
}

/**
 * Every turn of the wheel Phaser hands the scene, by as much as the browser measured, down above
 * zero, with the interactive object under the pointer in this scene, where one is, and when it
 * turned.
 */
function onBareWheel(
  scene: Phaser.Scene,
  wheeled: (by: number, over: readonly Phaser.GameObjects.GameObject[], time: number) => void,
): void {
  scene.input.on(
    Phaser.Input.Events.POINTER_WHEEL,
    (
      pointer: Phaser.Input.Pointer,
      over: readonly Phaser.GameObjects.GameObject[],
      _dx: number,
      dy: number,
    ) => {
      const event = pointer.event as WheelEvent;
      if (!chorded(event)) wheeled(dy, over, event.timeStamp);
    },
  );
}

/**
 * Every turn of the wheel Phaser hands the scene, as far as what scrolls is to move, down above zero,
 * with the interactive object under the pointer in this scene, where one is.
 */
export function onWheel(
  scene: Phaser.Scene,
  wheeled: (by: number, over: readonly Phaser.GameObjects.GameObject[]) => void,
): void {
  onBareWheel(scene, (by, over) => wheeled(inverted().scroll ? -by : by, over));
}

/**
 * Every whole notch of the wheel Phaser hands the scene where `zooms` lets it through, told by the
 * interactive object under the pointer, as how many the map zooms, out above zero.
 */
export function onWheelNotches(
  scene: Phaser.Scene,
  zooms: (over: readonly Phaser.GameObjects.GameObject[]) => boolean,
  notched: (notches: number) => void,
): void {
  /** How far the wheel has turned towards its next notch, and when it last turned. */
  let rolled = 0;
  let turned = 0;
  onBareWheel(scene, (by, over, time) => {
    if (by === 0 || !zooms(over)) return;
    const lapsed = time - turned > NOTCH_WINDOW;
    turned = time;
    if (lapsed || Math.sign(by) !== Math.sign(rolled)) rolled = 0;
    rolled += by;

    const notches = Math.trunc(rolled / NOTCH);
    rolled -= notches * NOTCH;
    if (notches !== 0) notched(inverted().zoom ? -notches : notches);
  });
}

/** Whether one of the controls stands on this key, and the browser is to be kept out of it. */
function carries(press: Bind): boolean {
  return CONTROLS.some((control) => boundTo(press, control));
}

/**
 * Every key pressed while the scene is up, from the keyboard and from the mouse alike. A key the
 * game binds keeps the browser out of it — Tab would move the focus off the canvas, the arrows and
 * the space bar would scroll the page. Read after the screen has reacted to the press: a slot of
 * the Controls window binds the very key that opened it, and that key is the game's from then on.
 */
export function onKeyDown(scene: Phaser.Scene, pressed: (press: Bind) => void): void {
  scene.input.keyboard?.on('keydown', (event: KeyboardEvent) => {
    if (chorded(event)) return;
    const press = keyPressed(event);
    pressed(press);
    if (carries(press)) event.preventDefault();
  });
  whileUp(scene, scene.game.events, DOWN, (press: Taken) => {
    if (!press.taken) pressed(press);
  });
}

/**
 * Every mouse key pressed while the scene is up, offered to be taken: one taken reaches no scene
 * that started later. A release is never offered. The keyboard's own keys come through the scene's
 * keyboard plugin, which stops them itself.
 */
export function takesMouseKeys(scene: Phaser.Scene, takes: (press: Bind) => boolean): void {
  whileUp(scene, scene.game.events, DOWN, (press: Taken) => {
    if (!press.taken && takes(press)) press.taken = true;
  });
}

/**
 * Every key pressed in the raw, on the scene's own keyboard plugin: one the reader takes reaches
 * neither the browser nor a scene that started later, and a chord is the browser's and is never
 * offered. No release is read here, so a key held as this scene rose is let go of beneath it.
 */
export function readsKeys(scene: Phaser.Scene, reads: (event: KeyboardEvent) => boolean): void {
  scene.input.keyboard?.on('keydown', (event: KeyboardEvent) => {
    if (chorded(event) || !reads(event)) return;
    event.stopPropagation();
    event.preventDefault();
  });
}

/**
 * Every key released while the scene is up; one held as the scene goes down is never released. A
 * release is never dropped for a chord: a key pressed bare and let go of under a modifier would
 * otherwise stay held, and the frame would pan on for ever.
 */
export function onKeyUp(scene: Phaser.Scene, released: (press: Bind) => void): void {
  scene.input.keyboard?.on('keyup', (event: KeyboardEvent) => released(keyPressed(event)));
  whileUp(scene, scene.game.events, UP, released);
}

/**
 * Every frame while the scene is up, whether a key carries a control — one held down, or one tapped
 * since the last frame, so a tap moves one frame — and how long the frame lasted. What it hands back
 * lets a key just pressed carry nothing until it is released.
 */
export function onHeldKeys(
  scene: Phaser.Scene,
  frame: (pressing: (control: Control) => boolean, delta: number) => void,
): (press: Bind) => void {
  const held = new Set<string>();
  const tapped = new Set<string>();
  const deadUntilUp = new Set<string>();
  onKeyDown(scene, (press) => {
    if (deadUntilUp.has(press.code)) return;
    held.add(press.code);
    tapped.add(press.code);
  });
  onKeyUp(scene, (press) => {
    held.delete(press.code);
    deadUntilUp.delete(press.code);
  });
  // A window that loses focus under a held key is never sent that key's release, and what it moves
  // would move on for ever.
  whileUp(scene, scene.game.events, Phaser.Core.Events.BLUR, () => {
    held.clear();
    tapped.clear();
    deadUntilUp.clear();
  });
  const carries = (slot: Bind | undefined): boolean =>
    slot !== undefined && (held.has(slot.code) || tapped.has(slot.code));
  whileUp(scene, scene.events, Phaser.Scenes.Events.UPDATE, (_time: number, delta: number) => {
    frame((control) => bindings()[control].some(carries), delta);
    tapped.clear();
  });
  return (press) => {
    held.delete(press.code);
    tapped.delete(press.code);
    deadUntilUp.add(press.code);
  };
}

/** What scrolls, handed a frame of a key held and a turn of the wheel, down above zero. */
export type Scroller = {
  pan(way: number, delta: number): void;
  wheel(by: number): void;
};

/**
 * Every frame while the scene is up in which the two keys that pan the map up and down carry what
 * scrolls, the way they carry it, down above zero, and how long the frame lasted. What it hands back
 * lets a key just pressed carry nothing until it is released.
 */
export function onScrollKeys(
  scene: Phaser.Scene,
  frame: (way: number, delta: number) => void,
): (press: Bind) => void {
  return onHeldKeys(scene, (pressing, delta) => {
    const way = (pressing('pan-down') ? 1 : 0) - (pressing('pan-up') ? 1 : 0);
    if (way !== 0) frame(way, delta);
  });
}
