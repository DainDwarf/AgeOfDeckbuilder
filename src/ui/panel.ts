import Phaser from 'phaser';
import { pressOf } from './bindings';
import { SLIDE_HOME, stopMotion, travel } from './card-motion';
import { type Box, type Point, type Stratum, whileUp } from './design-space';
import { dashedBox } from './drawn-lines';
import { LOOK } from './look';
import {
  NO_REACTION,
  onClick,
  onHover,
  onLetGoOffCanvas,
  reactsTo,
  thingUnder,
  tookHold,
} from './pointer';
import {
  createScroll,
  heldAt,
  pointInBox,
  reachOf,
  SCROLLBAR_INSET,
  SCROLLBAR_WIDTH,
  type Thumb,
  thumbOf,
} from './scroll';
import { playSound, type SoundName } from './sounds';
import type { Reactions } from './stack';

/**
 * Where a carried copy lands: the box of the design space a release lands it in, where it does what a
 * left click on the thing does, and the box the dashed edge stands inside while the copy is over it.
 */
export type Landing = { readonly lands: Box; readonly edge: Box };

/** What a press held on a thing carries: its copy, drawn where the thing was laid, and where it lands. */
export type Carry = Landing & { readonly copy: () => Phaser.GameObjects.Container };

/**
 * A thing a panel holds that reacts to the pointer, its box as it was laid. One that reacts to no
 * left click, or on a surface with no carrier, carries nothing, whatever carry it declares.
 */
export type Held = {
  readonly box: Box;
  /** Whether it lies under a point of the design space, the panel moved as it stands; its box answers where it says nothing. */
  readonly liesUnder?: (x: number, y: number) => boolean;
  readonly reactions: Reactions;
  readonly press?: () => void;
  /** The sound a left click on it is heard as, where it reacts to one; none where it is heard as nothing. */
  readonly sound?: SoundName;
  /** Whether it shows the refusal a left click on it now meets. */
  readonly refused?: () => boolean;
  readonly carry?: Carry;
};

/** The one card a screen's panels carry, over all of them. */
export type Carrier = {
  /** Whether a card is carried: no panel points while one is. */
  readonly carrying: boolean;
  /**
   * The thing's copy lifted off a panel whose things stand `moved` from where they were laid, under a
   * press that landed at `from` and stands at `at`; a landing runs `press`.
   */
  lift(carry: Carry, press: () => void, moved: Point, from: Point, at: Point): void;
  /** The card carried and every one sliding home taken down at once. */
  down(): void;
};

/**
 * The carrier of a screen's panels, standing what it carries on the stratum handed: the copy follows
 * the pointer until the left button's release, which lands it where its carry lands and sends it
 * home anywhere else, off the canvas and under a scrim rising included.
 */
export function createCarrier(scene: Phaser.Scene, on: Stratum): Carrier {
  let carried:
    | {
        readonly carry: Carry;
        readonly press: () => void;
        readonly copy: Phaser.GameObjects.Container;
        readonly edge: Phaser.GameObjects.Graphics;
        readonly home: Point;
        readonly from: Point;
      }
    | undefined;
  const homing = new Set<Phaser.GameObjects.Container>();

  const follow = (at: Point): void => {
    if (carried === undefined) return;
    const { carry, copy, edge, home, from } = carried;
    copy.setPosition(home.x + at.x - from.x, home.y + at.y - from.y);
    edge.setVisible(pointInBox(carry.lands, at.x, at.y));
  };

  const letGo = (): typeof carried => {
    const was = carried;
    carried = undefined;
    was?.edge.destroy();
    return was;
  };

  const slideHome = (): void => {
    const was = letGo();
    if (was === undefined) return;
    homing.add(was.copy);
    travel(scene, was.copy, { ...was.home, rotation: 0 }, { duration: SLIDE_HOME }).then(() => {
      homing.delete(was.copy);
      was.copy.destroy();
    });
  };

  // Phaser ends a drag at any button's release (docs/PHASER.md), so the carry reads the scene's own
  // moves and releases, and stands through a right click until the left button comes up.
  scene.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
    follow(on.at(pointer.x, pointer.y));
  });
  scene.input.on('pointerup', (pointer: Phaser.Input.Pointer) => {
    if (carried === undefined || pressOf(pointer) !== 'left') return;
    const at = on.at(pointer.x, pointer.y);
    if (!pointInBox(carried.carry.lands, at.x, at.y)) {
      slideHome();
      return;
    }
    const landed = carried;
    letGo();
    landed.copy.destroy();
    landed.press();
  });
  onLetGoOffCanvas(scene, (press) => {
    if (press === 'left') slideHome();
  });

  return {
    get carrying() {
      return carried !== undefined;
    },
    lift(carry, press, moved, from, at) {
      const copy = carry.copy();
      const edge = dashedBox(scene, carry.edge, 2, LOOK.paleInk).setName('landing-edge');
      on.layer.add([edge, copy]);
      carried = {
        carry,
        press,
        copy,
        edge,
        home: { x: copy.x + moved.x, y: copy.y + moved.y },
        from,
      };
      tookHold('left');
      follow(at);
    },
    down() {
      letGo()?.copy.destroy();
      for (const copy of homing) {
        stopMotion(scene, copy);
        copy.destroy();
      }
      homing.clear();
    },
  };
}

/** What a panel draws from its frame's top, the things in it that react, and where its last line ends. */
export type Filled = {
  readonly parts: readonly Phaser.GameObjects.GameObject[];
  readonly held: readonly Held[];
  readonly foot: number;
};

/**
 * What a panel is made of: its name, the frame it is cut at, what it holds, what a press of either
 * button beside what it holds does, where it does anything.
 */
export type PanelOf = {
  readonly name: string;
  readonly frame: Box;
  readonly beside?: () => void;
} & Filled;

/**
 * What a screen's panels stand on: its scene, the stratum they are laid on, what is told each time
 * one moves, and the carrier over all of them, where they carry anything.
 */
export type Surface = {
  readonly scene: Phaser.Scene;
  readonly on: Stratum;
  readonly follow: () => void;
  readonly carrier?: Carrier;
};

/** A panel standing on its screen. */
export type Panel = {
  /** How far it is scrolled. */
  readonly offset: number;
  /** How far across what it holds stands from where it was laid. */
  readonly across: number;
  /**
   * Cut at another frame, what it holds standing `across` from where it was laid, its last line ending
   * at `foot` and the things in it that react being `held` where it is handed them.
   */
  place(frame: Box, across: number, foot?: number, held?: readonly Held[]): void;
  /** Stands at its last line, a fling running on it stopped. */
  toFoot(): void;
  /** Stands at its first line, a fling running on it stopped. */
  toTop(): void;
  /**
   * Whether the pointer is on it. Read from the game loop alone: a hit test inside an input handler
   * refills the list Phaser's dispatch is walking (docs/PHASER.md).
   */
  readonly pointed: boolean;
  /** One frame of a key held, this many milliseconds long, down above zero. */
  pan(way: number, delta: number): void;
  /** The wheel turned by this much, down above zero. */
  wheel(by: number): void;
  /** Stands where it is scrolled, a fling running on it stopped. */
  holdStill(): void;
  /** Whether it is among the objects an input event of its scene hands as under the pointer. */
  under(over: readonly Phaser.GameObjects.GameObject[]): boolean;
  /** Shown, or hidden where it stands, held still where it is scrolled, taking no pointer and drawing nothing. */
  show(on: boolean): void;
  /** Takes the panel down, and everything it reacts with. */
  down(): void;
};

/**
 * The container cut to a stencil drawn on the camera handed, the stencil going with it: the stencil,
 * placed and sized where the cut is to stand, and the mask cutting it.
 */
export function cutToStencil(
  scene: Phaser.Scene,
  cut: Phaser.GameObjects.Container,
  camera: Phaser.Cameras.Scene2D.Camera,
): {
  readonly stencil: Phaser.GameObjects.Rectangle;
  readonly mask: Phaser.Filters.Mask | undefined;
} {
  // Off every display list, or it paints; the mask's destroy leaves it standing (docs/PHASER.md).
  const stencil = new Phaser.GameObjects.Rectangle(scene, 0, 0, 1, 1, 0xffffff);
  cut.once(Phaser.GameObjects.Events.DESTROY, () => {
    stencil.destroy();
  });
  // The mask's source is drawn without its camera's place (docs/PHASER.md): every camera a cut stands
  // on is cut at the canvas's corner, which `heldByCamera` keeps so.
  const mask = cut.enableFilters().filters?.external.addMask(stencil, false, camera);
  return { stencil, mask };
}

/**
 * A panel cut at its frame and scrolled as a browse is, from the offset handed as far as it reaches,
 * the thing under the pointer reacting through its frame to every press on it, and a press held on
 * a thing that carries handed to the carrier.
 */
export function createPanel(
  { scene, on, follow, carrier }: Surface,
  { name, frame: laidIn, parts, held: laidHeld, foot: laidTo, beside }: PanelOf,
  offset = 0,
): Panel {
  let frame = laidIn;
  let foot = laidTo;
  let held = laidHeld;
  const root = scene.add.container(0, 0, [...parts]).setName(name);
  on.layer.add(root);
  const { stencil } = cutToStencil(scene, root, on.camera);

  const zone = scene.add
    .zone(0, 0, 1, 1)
    .setName(`${name}-frame`)
    .setInteractive({ draggable: true });
  on.layer.add(zone);

  /**
   * Whether the thing under the pointer is to be read off the panel again: once it is laid, under a
   * pointer that may hold still, and each time it moves.
   */
  let moved = true;
  /** How far the panel scrolls, as it was last cut. */
  let overflow = 0;
  const bar = createScrollbar(scene, on, name);
  const scroll = createScroll((offset) => {
    root.setY(-offset);
    bar.stand(offset);
    follow();
    moved = true;
  });

  const cut = (at: Box): void => {
    frame = at;
    const middle = { x: frame.x + frame.width / 2, y: frame.y + frame.height / 2 };
    stencil.setPosition(middle.x, middle.y).setSize(frame.width, frame.height);
    zone.setPosition(middle.x, middle.y).setSize(frame.width, frame.height);
    const reach = reachOf(frame.height, foot - frame.y);
    overflow = reach;
    bar.cut(frame, reach);
    root.setData('overflow', reach);
    scroll.reach(reach);
    bar.stand(scroll.offset);
    moved = true;
  };
  cut(frame);
  scroll.stand(offset);

  /** What a press held on a thing lifts off the panel, where the surface carries it: its carry and its press. */
  const liftedOff = (
    under: Held | undefined,
  ):
    | { readonly carrier: Carrier; readonly carry: Carry; readonly press: () => void }
    | undefined => {
    const press = under?.press;
    if (carrier === undefined || under?.carry === undefined || press === undefined)
      return undefined;
    return { carrier, carry: under.carry, press };
  };

  reactsTo(zone, (pointer) => {
    const at = on.at(pointer.x, pointer.y);
    const under = heldAt(frame, root, held, at.x, at.y);
    if (under === undefined) return NO_REACTION;
    return {
      refused: under.refused?.() === true,
      takesHold: liftedOff(under) !== undefined,
      clicks: under.press !== undefined,
      rests: under.reactions.rests(at),
    };
  });

  /**
   * What the thing the pointer was last read on reacts with, and nothing while it is on none: a thing
   * handed again in a new place keeps its reactions, and stays pointed at.
   */
  let pointed: Reactions | undefined;
  /** Whether a card was carried at the last frame. */
  let paused = false;
  /** The thing under the pointer told it is pointed at; none while the panel is dragged or a card carried. */
  const point = (pointer: Phaser.Input.Pointer | undefined): void => {
    const at =
      pointer === undefined || scroll.dragged || carrier?.carrying === true
        ? undefined
        : on.at(pointer.x, pointer.y);
    const under = at === undefined ? undefined : heldAt(frame, root, held, at.x, at.y)?.reactions;
    if (pointed !== under) pointed?.point(undefined);
    pointed = under;
    under?.point(at);
  };

  zone.on('pointerdown', () => {
    scroll.press();
  });
  zone.on('dragstart', (pointer: Phaser.Input.Pointer) => {
    const from = on.at(pointer.downX, pointer.downY);
    const lifted = liftedOff(heldAt(frame, root, held, from.x, from.y));
    if (lifted !== undefined) {
      lifted.carrier.lift(lifted.carry, lifted.press, root, from, on.at(pointer.x, pointer.y));
      return;
    }
    scroll.grab(from.y);
    if (overflow > 0) tookHold('left');
  });
  // Phaser ends a drag at any button's release (docs/PHASER.md): the scroll reads the scene's own
  // moves and releases.
  const dragTo = (pointer: Phaser.Input.Pointer): void => {
    scroll.drag(on.at(pointer.x, pointer.y).y, scene.time.now);
  };
  const released = (pointer: Phaser.Input.Pointer): void => {
    if (pressOf(pointer) === 'left') scroll.release(scene.time.now, true);
  };
  scene.input.on('pointermove', dragTo);
  scene.input.on('pointerup', released);
  const unheard = onLetGoOffCanvas(scene, (press) => {
    if (press === 'left') scroll.release(scene.time.now, false);
  });
  zone.on('pointermove', point);
  onHover(
    zone,
    () => {
      point(scene.input.activePointer);
    },
    () => {
      point(undefined);
    },
  );
  onClick(
    zone,
    (pointer) => {
      const at = on.at(pointer.x, pointer.y);
      const under = heldAt(frame, root, held, at.x, at.y);
      if (under === undefined) beside?.();
      else under.reactions.inspect(at);
    },
    'right',
  );
  onClick(zone, (pointer) => {
    const at = on.at(pointer.x, pointer.y);
    const under = heldAt(frame, root, held, at.x, at.y);
    if (under === undefined) {
      beside?.();
      return;
    }
    const { press, sound } = under;
    if (press === undefined) return;
    press();
    if (sound !== undefined) playSound(scene.game, sound);
  });

  const step = (_time: number, delta: number): void => {
    // Here and not in the move: the wheel scrolls from inside Phaser's dispatch, where a hit test
    // refills the list being walked (docs/PHASER.md).
    const carrying = carrier?.carrying === true;
    if (carrying !== paused) {
      paused = carrying;
      moved = true;
    }
    if (moved) {
      moved = false;
      if (thingUnder(scene.game) === zone) point(scene.input.activePointer);
    }
    scroll.step(delta);
  };
  const stopStepping = whileUp(scene, scene.events, Phaser.Scenes.Events.UPDATE, step);

  return {
    get offset() {
      return scroll.offset;
    },
    get across() {
      return root.x;
    },
    place(at, across, to = foot, holding = held) {
      foot = to;
      held = holding;
      if (root.x !== across) root.setX(across);
      const still =
        at.x === frame.x &&
        at.y === frame.y &&
        at.width === frame.width &&
        at.height === frame.height &&
        reachOf(at.height, foot - at.y) === overflow;
      if (still) moved = true;
      else cut(at);
    },
    toFoot() {
      scroll.stand(Number.POSITIVE_INFINITY);
    },
    toTop() {
      scroll.stand(0);
    },
    get pointed() {
      return thingUnder(scene.game) === zone;
    },
    pan(way, delta) {
      scroll.pan(way, delta);
    },
    wheel(by) {
      scroll.wheel(by);
    },
    holdStill() {
      scroll.stand(scroll.offset);
    },
    under(over) {
      return over.includes(zone);
    },
    show(on) {
      root.setVisible(on);
      zone.setVisible(on);
      bar.show(on);
      if (on) {
        moved = true;
        return;
      }
      scroll.stand(scroll.offset);
      point(undefined);
    },
    down() {
      point(undefined);
      stopStepping();
      scene.input.off('pointermove', dragTo);
      scene.input.off('pointerup', released);
      unheard();
      zone.destroy();
      root.destroy();
      bar.down();
    },
  };
}

/** A panel's scrollbar, its thumb standing where an offset puts it. */
type Scrollbar = {
  /** Down the right edge of the frame over a scroll reaching this far; none where that is nowhere. */
  cut(frame: Box, reach: number): void;
  stand(offset: number): void;
  show(on: boolean): void;
  down(): void;
};

/** The scrollbar of a panel, inside its frame's right edge, drawn over the panel and reacting to no press. */
function createScrollbar(scene: Phaser.Scene, on: Stratum, name: string): Scrollbar {
  const width = SCROLLBAR_WIDTH;
  const track = scene.add.graphics().setName(`${name}-track`);
  const thumb = scene.add.graphics().setName(`${name}-thumb`);
  on.layer.add([track, thumb]);
  let thumbAt: Thumb | undefined;
  let shown = true;
  const showing = (): void => {
    track.setVisible(shown && thumbAt !== undefined);
    thumb.setVisible(shown && thumbAt !== undefined);
  };
  return {
    cut(frame, reach) {
      thumbAt = thumbOf(frame, reach);
      track.clear();
      thumb.clear();
      if (thumbAt !== undefined) {
        const x = frame.x + frame.width - SCROLLBAR_INSET - width;
        track
          .setPosition(x, frame.y)
          .fillStyle(LOOK.scrollbarTrack)
          .fillRoundedRect(0, 0, width, frame.height, width / 2);
        thumb
          .setX(x)
          .fillStyle(LOOK.scrollbarThumb)
          .fillRoundedRect(0, 0, width, thumbAt.length, width / 2);
      }
      showing();
    },
    stand(offset) {
      if (thumbAt !== undefined) thumb.setY(thumbAt.top(offset));
    },
    show(on) {
      shown = on;
      showing();
    },
    down() {
      track.destroy();
      thumb.destroy();
    },
  };
}
