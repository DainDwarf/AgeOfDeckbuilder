import Phaser from 'phaser';
import { distance } from '../rules/map';
import type { Chronicle } from '../rules/state';
import { atWallClock, INTO_NOTHING, OUT_OF_NOTHING } from './animation-speed';
import { EASE } from './card-motion';
import type { CityBarStock } from './city-bar';
import { type Box, boxAcross, type Point, whileUp } from './design-space';
import { playInPlaceOfPress } from './sounds';

/**
 * What of the player's city flies between its tile and city mode's panel: its badge, to the
 * population's counts, and each of its bars, to its stock's reading.
 */
export type CityPiece = 'population' | CityBarStock;

export const CITY_PIECES: readonly CityPiece[] = ['population', 'food', 'culture'];

/** How far city mode stands on each part of the chronicle screen, from 0 out of it to 1 in it. */
export type CityModeLook = {
  /** City mode's frame round the screen. */
  readonly frame: number;
  /** How far the settle phase's frame and panel have gone, on the settle phase. */
  readonly settle: number;
  /** How far the city's badge and bars have flown from its tile into the panel. */
  readonly flight: number;
  /**
   * Each ring of the tiles the city holds, its own tile's first, and the tiles outside its border
   * with the last.
   */
  readonly rings: readonly number[];
};

/** How long the badge and the bars take to fly into the panel, and back onto the city's tile. */
const FLIGHT = { in: 600, out: 400 };

/** How long a ring of the map takes to change, and how long after the ring before it it starts. */
const RING = { length: 200, after: 100 };

/** How far into the flight the rest of the panel starts to come in. */
const REST_FROM = 0.35;

/** How many rings the tiles the player's city holds stand in about its own tile, that tile's one of them. */
export function ringsHeld(chronicle: Chronicle): number {
  const home = chronicle.city;
  if (home === undefined) return 1;
  return 1 + Math.max(0, ...chronicle.held.map((tile) => distance(home, tile)));
}

/** Where a box stands `share` of the way from one to the other, its size moving with it. */
export function between(from: Box, to: Box, share: number): Box {
  const at = (one: number, other: number): number => one + (other - one) * share;
  return {
    x: at(from.x, to.x),
    y: at(from.y, to.y),
    width: at(from.width, to.width),
    height: at(from.height, to.height),
  };
}

/** A box for each piece, as `boxOf` answers it. */
function eachPiece(boxOf: (piece: CityPiece) => Box): Record<CityPiece, Box> {
  return Object.fromEntries(CITY_PIECES.map((piece) => [piece, boxOf(piece)])) as Record<
    CityPiece,
    Box
  >;
}

/** The box of each piece carried onto another surface by the conversion of a point onto it. */
export function piecesAcross(
  boxes: Readonly<Record<CityPiece, Box>>,
  across: (x: number, y: number) => Point,
): Record<CityPiece, Box> {
  return eachPiece((piece) => boxAcross(boxes[piece], across));
}

/**
 * Each piece `share` of the way from where the map stands it to where the panel does, both on the
 * canvas; one the map stands nowhere stands where the panel does.
 */
export function piecesFlown(
  onMap: Readonly<Partial<Record<CityPiece, Box>>>,
  onPanel: Readonly<Record<CityPiece, Box>>,
  share: number,
): Record<CityPiece, Box> {
  return eachPiece((piece) => between(onMap[piece] ?? onPanel[piece], onPanel[piece], share));
}

/** How far the rest of the panel stands in round the readings flown that far: over the flight's last part. */
export function panelRestAt(flight: number): number {
  return Math.min(Math.max((flight - REST_FROM) / (1 - REST_FROM), 0), 1);
}

/** One part of the change: how far it stands, and the motion carrying it while one does. */
type Share = { value: number; motion: Phaser.Tweens.Tween | undefined };

export type CityModeChange = {
  /**
   * The mode coming in, the city's border brought into view first, every part of the change turned
   * from wherever it stands, heard as the parts start.
   */
  turnIn(): void;
  /**
   * The mode going, every part of the change turned from wherever it stands, heard where `heard` says
   * so and its coming in had started.
   */
  turnOut(heard: boolean): void;
  /** The look as it stands. */
  look(): CityModeLook;
  /** Whether the change is playing: the pan or any part still moving. */
  playing(): boolean;
};

/**
 * City mode's coming in and going on the scene, at the wall clock's pace: `pan` brings the city's
 * border into view, `rings` counts the rings of the tiles it holds, `show` lays the look out each
 * frame it moves, and `played` is told once the look is laid out with nothing moving any more.
 */
export function createCityModeChange(
  scene: Phaser.Scene,
  city: {
    readonly pan: () => Phaser.Tweens.Tween | undefined;
    readonly rings: () => number;
    readonly show: (look: CityModeLook) => void;
    readonly played: () => void;
  },
): CityModeChange {
  const share = (value = 0): Share => ({ value, motion: undefined });
  const frame = share();
  const settle = share();
  const flight = share();
  let rings: Share[] = [share()];
  /** Whether a part has moved since the look was last laid out. */
  let moved = false;
  /** The pan the coming in waits on, while it runs. */
  let panning: Phaser.Tweens.Tween | undefined;

  /** A part carried from where it stands to `to`, after `delay`, over the share of `length` left. */
  const aim = (part: Share, to: number, delay: number, length: number): void => {
    part.motion?.stop();
    part.motion = undefined;
    const left = Math.abs(to - part.value);
    if (left === 0) return;
    const motion = scene.tweens.add({
      targets: part,
      value: to,
      delay,
      duration: length * left,
      ease: EASE,
      onUpdate: () => {
        moved = true;
      },
      onComplete: () => {
        moved = true;
        if (part.motion === motion) part.motion = undefined;
      },
    });
    part.motion = atWallClock(scene, motion);
  };

  /** Every part carried in or out, the rings counted again on the chronicle as it stands. */
  const carry = (on: boolean): void => {
    const count = city.rings();
    const last = rings[rings.length - 1];
    for (const dropped of rings.slice(count)) dropped.motion?.stop();
    rings = Array.from({ length: count }, (_, ring) => rings[ring] ?? share(last.value));
    const to = on ? 1 : 0;
    aim(frame, to, 0, on ? OUT_OF_NOTHING : INTO_NOTHING);
    aim(settle, to, 0, on ? INTO_NOTHING : OUT_OF_NOTHING);
    aim(flight, to, 0, on ? FLIGHT.in : FLIGHT.out);
    const outermost = rings.length - 1;
    rings.forEach((ring, at) => {
      aim(ring, to, (on ? at : outermost - at) * RING.after, RING.length);
    });
    moved = true;
  };

  const comeIn = (): void => {
    carry(true);
    playInPlaceOfPress(scene.game, 'city-mode-coming');
  };

  const look = (): CityModeLook => ({
    frame: frame.value,
    settle: settle.value,
    flight: flight.value,
    rings: rings.map(({ value }) => value),
  });

  const playing = (): boolean =>
    panning !== undefined ||
    [frame, settle, flight, ...rings].some((part) => part.motion !== undefined);

  // Subscribed after the scene's tweens, and so heard after they step.
  whileUp(scene, scene.events, Phaser.Scenes.Events.UPDATE, () => {
    if (!moved) return;
    moved = false;
    city.show(look());
    if (!playing()) city.played();
  });

  return {
    turnIn(): void {
      moved = true;
      const pan = city.pan();
      if (pan === undefined) {
        comeIn();
        return;
      }
      panning = pan;
      pan.once(Phaser.Tweens.Events.TWEEN_COMPLETE, () => {
        if (panning !== pan) return;
        panning = undefined;
        comeIn();
      });
    },

    turnOut(heard: boolean): void {
      const started = panning === undefined;
      panning?.stop();
      panning = undefined;
      carry(false);
      if (heard) playInPlaceOfPress(scene.game, started ? 'city-mode-going' : undefined);
    },

    look,
    playing,
  };
}
