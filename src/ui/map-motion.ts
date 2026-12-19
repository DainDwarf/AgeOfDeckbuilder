import Phaser from 'phaser';
import { preparedAs } from '../rules/enemies';
import { sameTile, type TileCoords, tileKey } from '../rules/map';
import type { MapContent } from '../rules/map-kinds';
import { type Change, type Group, type Stage, walked } from '../rules/stages';
import {
  type Chronicle,
  type CityFaction,
  cityOn,
  cityRows,
  cityTileOf,
  holderOf,
} from '../rules/state';
import { pathTo, type Unit, unitAt, unitOf } from '../rules/units';
import { BLOW, BLOW_SOUNDS, type BlowMark, blowMarkOf } from './blow-flourish';
import { flourishStart } from './border-flourish';
import {
  type Brought,
  BUILT_FLOURISH_LATE,
  BUILT_SOUNDS,
  BUILT_STAMP,
  builtFoot,
  builtStampAt,
} from './built-flourish';
import { type Capture, captureLeaving, cityCaptured, opensCapture } from './capture-flourish';
import { EASE, ended } from './card-motion';
import type { CastSymbol } from './cast';
import type { Point } from './design-space';
import { FLOURISH } from './flourish';
import {
  arrivalHold,
  arrivedIn,
  DRAIN,
  dipAt,
  drainedAt,
  drainsFood,
  glyphToUnitAt,
  SWELL_LENGTH,
  swellAt,
  takenFrom,
  takenHold,
  UNIT_MADE,
  type UnitMade,
  unitMadeOf,
} from './grow-flourish';
import { EMPTIED_BAR, type HealthBar } from './health-bar';
import { KILLED_FADE } from './killed-flourish';
import {
  type BlowFlourishMark,
  type BorderFlourishMark,
  type BuildingLitMark,
  type BuiltFlourishMark,
  type CaptureFlourishMark,
  type GrowFlourishMark,
  type KilledFlourishMark,
  type StandingBadge,
  showBlowFlourish,
  showBorderFlourish,
  showBuildingLit,
  showBuiltFlourish,
  showCaptureFlourish,
  showGrowFlourish,
  showKilledFlourish,
  showTakenFlourish,
  showUnitMadeFlourish,
  type TakenFlourishMark,
  type UnitMadeFlourishMark,
} from './map-flourish';
import {
  FACTION_COLOURS,
  paintedBoxOf,
  positionOf,
  unitBadgeOf,
  unitHealthBarOf,
  unitStandsAt,
} from './map-marks';
import {
  fadeGlyphs,
  type GlyphToUnitMark,
  type Mark,
  type Risen,
  showGlyphToUnit,
  showPopulationLeaving,
  showYieldRise,
  type YieldRiseMark,
} from './map-own-marks';
import { PAINTING_CHANGE, strengthsOn, walkLength } from './map-walk';
import { TILE_WIDTH } from './marks';
import { pitchDrawn, playSound } from './sounds';
import { climbedAfter, riseStrengthAt, YIELD_RISE, yieldGapsIn, yieldRiseOf } from './yield-rise';

/** How long a mark the map paints takes to scale up from nothing, and to shrink to it, at the designed speed. */
const SCALE_UP = 250;
const SHRINK = 250;

/**
 * What a tile's change plays on the tile itself: the tile newly drawn, painted whole, or the move
 * between the face the map draws and the change's, in the dark the map stands on.
 */
export type FaceChange =
  | { readonly kind: 'drawn'; paint(): readonly Mark[] }
  | {
      readonly kind: 'between';
      /** The new face's painting with the beach it wears, painted, and nothing where it is alike. */
      readonly crossfade: (() => readonly Mark[]) | undefined;
      /** The marks the map draws that go, and those that stay and slide along the row to where. */
      standing(): {
        readonly going: readonly Mark[];
        readonly sliding: readonly { readonly mark: Mark; readonly x: number }[];
      };
      /** The marks the new face brings, painted where they stand, what a build brings apart where `stamping` asks. */
      coming(stamping: boolean): Coming;
    };

/** The marks a face's change brings: those that grow, and what a build brings, where it is one. */
export type Coming = { readonly growing: readonly Mark[]; readonly built: Built | undefined };

/**
 * What a build brings: which thing it is, the marks stamped, the patch fading in under them, the
 * paintings its flourish lights, each at rest, and the foot its dust is thrown from.
 */
export type Built = {
  readonly brought: Brought;
  readonly stamped: readonly Mark[];
  readonly patch: readonly Mark[];
  readonly lit: readonly Phaser.GameObjects.Image[];
  readonly foot: Point;
};

/**
 * A tile's change as the map works it out, from the chronicle it stands on to a stage's: what the
 * tile itself plays, nothing where its face is alike, and the paintings beside it that swap, the
 * beaches of the tiles beside and the river pieces at its corners, nothing where none does.
 */
export type TileChange = {
  readonly face: FaceChange | undefined;
  readonly beside: (() => Swap) | undefined;
};

/** The paintings a change brings beside its tile, painted, and the ones it takes away. */
export type Swap = { readonly coming: readonly Mark[]; readonly going: readonly Mark[] };

/** What a stage's motion reads and repaints of the map, which keeps all of it. */
type MapInMotion = {
  /** The chronicle the map stands on. */
  shown(): Chronicle | undefined;
  /** What the map draws live of this chronicle, by tile key, and of the one it stands on where none is handed. */
  liveOn(chronicle?: Chronicle): ReadonlySet<string>;
  /** The change of a tile from the chronicle the map stands on to this one, and nothing where it changes nothing the map draws. */
  tileChange(chronicle: Chronicle, tile: TileCoords): TileChange | undefined;
  markerOf(unit: number): Phaser.GameObjects.Container | undefined;
  /** The markers of these units painted as the map draws them on this chronicle. */
  paintMarkers(chronicle: Chronicle, units: readonly Unit[]): Phaser.GameObjects.Container[];
  /** The health bar of a marker painted as the map draws this unit's on this chronicle, the rest of the marker left as it stands. */
  paintHealthBar(marker: Phaser.GameObjects.Container, chronicle: Chronicle, unit: Unit): void;
  /** The health bar of a marker painted as this one handed, darkened as the map draws this unit on this chronicle. */
  paintHealthBarAs(
    marker: Phaser.GameObjects.Container,
    chronicle: Chronicle,
    unit: Unit,
    bar: HealthBar,
  ): void;
  render(chronicle: Chronicle): void;
  /** The border the next render paints giving way as it takes this tile, where it changes. */
  borderTakes(tile: TileCoords): void;
  /**
   * The border painted now as it stands on `on`, giving way as it takes this tile from `delay` on at
   * the designed speed, and painted from `on` until the map stands on it.
   */
  borderComesIn(tile: TileCoords, on: Chronicle, delay: number): void;
  /**
   * The border painted now without the tiles it wears on the chronicle the map stands on and on none
   * of `on`, giving way round them, until the map draws them on none.
   */
  borderGoes(on: Chronicle): void;
  /** The border standing whole where it gives way, and painted from the chronicle the map stands on. */
  borderWhole(): void;
  /**
   * The player's city's badge and bars scaled that share up from nothing, about the middle of the box
   * they fill together as the scale-up starts; whole where nothing is handed.
   */
  cityScaled(share: number | undefined): void;
  /**
   * The city's badge standing on its tile as the map draws it there, and nothing where it draws none
   * or flies it off the tile.
   */
  badgeStanding(whose: CityFaction): StandingBadge | undefined;
  /** The marks of the city's badge where `badgeStanding` answers it, and none elsewhere. */
  badgeMarks(whose: CityFaction): readonly Phaser.GameObjects.GameObject[];
  /** The city's badge drawn that many times its size about its own middle; at rest where nothing is handed. */
  badgeSwelled(whose: CityFaction, scale: number | undefined): void;
  /**
   * The way to draw the player's city's food bar a share of the way from what the map draws it as on
   * one chronicle to what it draws it as on another.
   */
  foodBarBetween(from: Chronicle, to: Chronicle): (share: number) => void;
  /** The paintings of the building the map draws standing on a tile, none where it draws none. */
  buildingPaintingsOn(tile: TileCoords): readonly Phaser.GameObjects.Image[];
  hold(tiles: readonly TileCoords[]): Promise<void> | undefined;
  /** A rise's mark newly made, standing where the rises stand in the map's order. */
  riseMark(): YieldRiseMark;
  /** A glyph to a unit's mark newly made, standing over the rises in the map's order. */
  glyphToUnitMark(): GlyphToUnitMark;
  /** A unit made's flourish's marks newly made, standing where the flourishes stand in the map's order. */
  unitMadeFlourishMark(): UnitMadeFlourishMark;
  /** A population taken's flourish's marks newly made, standing where the flourishes stand in the map's order. */
  takenFlourishMark(): TakenFlourishMark;
  /** A population taken's red on a building newly made, standing under the city's bars and badge in the map's order. */
  takenRedMark(): BuildingLitMark;
  /** A border flourish's marks newly made, standing where the flourishes stand in the map's order. */
  borderFlourishMark(): BorderFlourishMark;
  /** A built flourish's marks newly made, standing where the flourishes stand in the map's order. */
  builtFlourishMark(): BuiltFlourishMark;
  /** A blow flourish's marks newly made, standing where the flourishes stand in the map's order. */
  blowFlourishMark(): BlowFlourishMark;
  /** A killed flourish's marks newly made, standing where the flourishes stand in the map's order. */
  killedFlourishMark(): KilledFlourishMark;
  /** A capture flourish's marks newly made, standing where the flourishes stand in the map's order. */
  captureFlourishMark(): CaptureFlourishMark;
  /** A growth flourish's marks newly made, standing where the flourishes stand in the map's order. */
  growFlourishMark(): GrowFlourishMark;
  /** A growth's light newly made, standing under the city's bars and badge in the map's order. */
  growLightMark(): BuildingLitMark;
};

/** A unit the map shows on a tile, with its marker and the chronicle the map stands on. */
type MarkedUnit = {
  readonly unit: Unit;
  readonly marker: Phaser.GameObjects.Container;
  readonly on: Chronicle;
};

/**
 * How a population change plays on its city's badge: the city, its flourish, how long the play-out
 * holds, and how large the badge stands each moment of its swell or its dip.
 */
type BadgeMove = {
  readonly whose: CityFaction;
  readonly flourish: (whose: CityFaction, tile: TileCoords, badge: StandingBadge) => void;
  readonly hold: number;
  readonly at: (elapsed: number) => number;
};

/**
 * A unit made of a population whose dip is in the air: the change landing it, the dip's token, which
 * its growth flies under, and the dip's end.
 */
type UnitComing = {
  readonly entering: UnitMade['entering'];
  readonly token: symbol;
  readonly dip: Promise<void>;
};

/** Whether the map plays a stage on a tile: what it shows the player of that tile. */
export type SightOn = (tile: TileCoords) => boolean;

type Move = Extract<Change, { readonly name: 'move' }>;
type Tiled = Change & { readonly tile: TileCoords };
/** The stages the map plays. */
export type MapMotion = {
  /** Nothing answered is the scene's word to render the stage itself. */
  play(stage: Stage): Promise<void> | undefined;
  /**
   * The end of the capture's flourish ahead of what a capture opens, the player's city captured
   * playing its own there, and nothing ahead of any other stage or where none plays.
   */
  holdsAhead(stage: Stage): Promise<void> | undefined;
  /**
   * Which tiles a stage leaving this chronicle plays on: the tiles drawn live on the map as it stands,
   * asked as the stage plays, or as it would stand on `standing` for a stage that never played, or on
   * the chronicle the stage leaves.
   */
  sightOn(chronicle: Chronicle, standing?: Chronicle): SightOn;
  /** What the map has in the air taken down: its touch-down paints nothing. */
  takeDown(): void;
  /**
   * Every glyph rising over its tile or on its way to a unit and every flourish playing taken off the
   * map, every city's badge at rest, and a settle's border and its city's badge and bars standing whole.
   */
  takeDownRisesAndFlourishes(): void;
  /** The end of the flourish playing on a tile entering a border, and nothing where none plays. */
  borderFlourishEnding(tile: TileCoords): Promise<FlourishEnd> | undefined;
};

/** How a flourish ended: played out or taken down with the play-out, or stopped as the screen is left. */
export type FlourishEnd = 'ended' | 'left';

export function createMapMotion(
  scene: Phaser.Scene,
  catalogue: MapContent,
  view: MapInMotion,
): MapMotion {
  /** What the map has in the air; a render takes it down. */
  let flight: symbol | undefined;

  /** The unit made of a population whose dip is in the air, its entering still to play; a render takes it down. */
  let unitComing: UnitComing | undefined;

  const sightOn = (chronicle: Chronicle, standing?: Chronicle): SightOn => {
    const live = view.liveOn(standing);
    const watched = view.liveOn(chronicle);
    return (tile) => live.has(tileKey(tile)) || watched.has(tileKey(tile));
  };

  /** Takes the map for one stage's motion, and hands back the token its touch-down names. */
  const takeOff = (): symbol => {
    const token = Symbol('motion');
    flight = token;
    return token;
  };

  const touchDown = (token: symbol, chronicle: Chronicle): void => {
    // A render while this was in the air took it down and painted the map it stands on.
    if (flight === token) view.render(chronicle);
  };

  /** The unit the map shows on a tile, with its marker; nothing where it shows none. */
  const shownOn = (coord: TileCoords): MarkedUnit | undefined => {
    const on = view.shown();
    const unit = on === undefined ? undefined : unitAt(on.units, coord);
    const marker = unit === undefined ? undefined : view.markerOf(unit.id);
    return on !== undefined && unit !== undefined && marker?.visible === true
      ? { unit, marker, on }
      : undefined;
  };

  /** The marker standing on a tile, and nothing where the map shows none. */
  const markerOn = (coord: TileCoords): Phaser.GameObjects.Container | undefined =>
    shownOn(coord)?.marker;

  /**
   * A unit's marker bumped where it stands, as an attack's target is, its health bar taking what the
   * chronicle leaves the unit as the bump starts, and `landed` told then.
   */
  const bump = (
    hit: MarkedUnit,
    chronicle: Chronicle,
    delay: number,
    landed: () => void = () => {},
  ): Promise<void> => {
    let taken = Promise.resolve();
    const bumping = ended(
      scene.tweens.add({
        targets: hit.marker,
        scale: 1.35,
        delay,
        duration: 90,
        ease: EASE,
        yoyo: true,
        onStart: () => {
          taken = healthTaken(hit, chronicle);
          landed();
        },
      }),
    );
    return bumping.then(() => taken);
  };

  /**
   * The health bar of a unit's marker taking the health a chronicle leaves the unit: its fill at
   * once, the bar fading in as a badge does where it was not worn and out where the unit is healed to
   * full; a unit killed wearing it empty at once.
   */
  const healthTaken = (hit: MarkedUnit, chronicle: Chronicle): Promise<void> => {
    const standing = unitOf(chronicle.units, hit.unit.id);
    if (standing === undefined) {
      barEmptied(hit);
      return Promise.resolve();
    }
    const bar = unitHealthBarOf(hit.marker);
    const worn = bar.visible;
    view.paintHealthBar(hit.marker, chronicle, standing);
    if (!worn && bar.visible) return fadeIn([bar]);
    if (worn && !bar.visible) return fadeOut([bar.setVisible(true)]);
    return Promise.resolve();
  };

  /** A unit killed wearing its health bar emptied at once. */
  const barEmptied = ({ unit, marker, on }: MarkedUnit): void => {
    view.paintHealthBarAs(marker, on, unit, EMPTIED_BAR);
  };

  /** Whatever the map drew shrinking to nothing where it stands. */
  const shrink = (
    target: Phaser.GameObjects.GameObject | Phaser.GameObjects.GameObject[],
    duration: number,
  ): Promise<void> => ended(scene.tweens.add({ targets: target, scale: 0, duration, ease: EASE }));

  /** A unit killed fading off the map where it stands, at its size, as its flourish starts where it stood. */
  const fadedOff = ({ unit, marker }: MarkedUnit): Promise<void> => {
    killedFlourishOver(unit.tile);
    return ended(
      scene.tweens.add({ targets: marker, alpha: 0, duration: KILLED_FADE, ease: EASE }),
    );
  };

  /**
   * What a target does: a bump where it was attacked as the blow lands, `landed` told then, and a fade
   * off the map if it was killed.
   */
  const bumped = async (
    hit: MarkedUnit,
    chronicle: Chronicle,
    token: symbol,
    landed: () => void,
  ): Promise<void> => {
    await bump(hit, chronicle, 150, landed);
    if (unitOf(chronicle.units, hit.unit.id) !== undefined || flight !== token) return;
    await fadedOff(hit);
  };

  /**
   * One attack: the attacker lunges halfway at the tile it aimed at, and what stands there takes it,
   * marked by the blow of the attacker's range.
   */
  const attack = (
    attacker: TileCoords,
    target: TileCoords,
    chronicle: Chronicle,
  ): Promise<void> | undefined => {
    const lunging = shownOn(attacker);
    if (lunging === undefined) return undefined;
    const hit = shownOn(target);
    const token = takeOff();
    const blow = blowMarkOf(lunging.unit.stats.range);

    const from = positionOf(attacker);
    const to = positionOf(target);
    const lunge = ended(
      scene.tweens.add({
        targets: lunging.marker,
        x: (from.x + to.x) / 2,
        y: (from.y + to.y) / 2,
        duration: 150,
        ease: EASE,
        yoyo: true,
      }),
    );
    const taken =
      hit === undefined
        ? Promise.resolve()
        : bumped(hit, chronicle, token, () => blowFlourishOver(attacker, target, blow));

    return Promise.all([lunge, taken]).then(() => touchDown(token, chronicle));
  };

  /**
   * The tiles a unit's move walks: the path the rules answer for its landing, on the chronicle `readOn`
   * names; the tile left and the landing alone for an embark's or a disembark's own step and for a
   * move the rules answer no path for.
   */
  const pathWalked = (stage: Move, walker: Unit, on: Chronicle): readonly TileCoords[] => {
    const straight = [stage.from, stage.to];
    if (unitOf(stage.chronicle.units, walker.id)?.embarked !== walker.embarked) return straight;
    return pathTo(catalogue, on, walker, stage.to) ?? straight;
  };

  /**
   * One unit's move: its marker glides through the middle of each tile of its path in one motion, a
   * unit of another faction at the strength the sight of the tiles it crosses gives it, and given its
   * marker where the tile it leaves shows none.
   */
  const walk = (stage: Move, walker: Unit, path: readonly TileCoords[]): Promise<void> => {
    const kept = view.markerOf(walker.id);
    const marker =
      kept?.visible === true ? kept : view.paintMarkers(stage.before, [walker])[0].setVisible(true);
    const token = takeOff();
    const points = path.map(positionOf);
    const strengths =
      walker.faction === 'player' ? undefined : strengthsOn(path, sightOn(stage.chronicle));
    marker.setAlpha(strengths?.[0] ?? 1);

    return ended(
      scene.tweens.add({
        targets: marker,
        x: points.map(({ x }) => x),
        y: points.map(({ y }) => y),
        ...(strengths === undefined ? {} : { alpha: strengths }),
        duration: walkLength(path.length - 1),
        ease: EASE,
        interpolation: 'linear',
      }),
    ).then(() => touchDown(token, stage.chronicle));
  };

  /** The group that holds each stage handed, where one does. */
  const heldBy = new WeakMap<Stage, Group>();

  /**
   * The chronicle a move's path is read on: the one before the declaration of war handed just before
   * it, in the same group, leaving the chronicle the move is raised on; the move's own otherwise.
   */
  const readOn = (stage: Move, ahead: Stage | undefined): Chronicle =>
    ahead?.kind === 'change' &&
    ahead.name === 'relations' &&
    ahead.chronicle === stage.before &&
    // An event's war answer can end a play-out on a `relations` change the next move starts from.
    heldBy.get(ahead) === heldBy.get(stage)
      ? ahead.before
      : stage.before;

  /** A unit's move, played where it starts or lands in sight, the frame holding its whole path first. */
  const moved = (stage: Move, ahead: Stage | undefined): Promise<void> | undefined => {
    const walker = unitAt(stage.before.units, stage.from);
    if (walker === undefined) return undefined;
    const path = pathWalked(stage, walker, readOn(stage, ahead));
    return staged([stage.from, stage.to], stage.chronicle, () => walk(stage, walker, path), path);
  };

  /** The units the chronicle draws live standing on tiles the map shows none on. */
  const arrivals = (chronicle: Chronicle): Unit[] => {
    const standing = new Set((view.shown()?.units ?? []).map((unit) => tileKey(unit.tile)));
    const watched = view.liveOn(chronicle);
    return chronicle.units.filter(
      (unit) => watched.has(tileKey(unit.tile)) && !standing.has(tileKey(unit.tile)),
    );
  };

  /**
   * The arrival: every unit the map was not already showing grows onto its tile, heard once where one
   * of the player's is among them; where a unit made of a population is among them, under its dip's
   * token, the glint playing over it as it grows, and the touch-down waiting for the dip too.
   */
  const arriving = (chronicle: Chronicle, made?: UnitComing): Promise<void> | undefined => {
    const arrived = arrivals(chronicle);
    if (arrived.length === 0) return undefined;

    const token = made?.token ?? takeOff();
    const entering = view.paintMarkers(chronicle, arrived).map((marker) => marker.setScale(0));
    const madeOn = made?.entering.tile;
    if (madeOn !== undefined && arrived.some((unit) => sameTile(unit.tile, madeOn))) {
      unitMadeFlourishOver(madeOn);
    }
    if (arrived.some(({ faction }) => faction === 'player')) playSound(scene.game, 'unit-entered');

    return Promise.all([
      ended(scene.tweens.add({ targets: entering, scale: 1, duration: SCALE_UP, ease: EASE })),
      made?.dip,
    ]).then(() => touchDown(token, chronicle));
  };

  /**
   * The frame brought to hold the tiles, and the motion once it does. A pan paints nothing, so a
   * motion that had nothing to animate after one is rendered here — the scene renders only the
   * stages the map answers nothing for.
   */
  const heldThen = (
    tiles: readonly TileCoords[],
    chronicle: Chronicle,
    motion: () => Promise<void> | undefined,
  ): Promise<void> | undefined => {
    const panning = view.hold(tiles);
    if (panning === undefined) return motion();
    return panning.then(() => {
      const played = motion();
      if (played === undefined) view.render(chronicle);
      return played;
    });
  };

  /** The unit on a tile damaged or healed by no attacker: its marker bumps as an attack's target does. */
  const bumpedOn = (coord: TileCoords, chronicle: Chronicle): Promise<void> | undefined => {
    const hit = shownOn(coord);
    if (hit === undefined) return undefined;
    const token = takeOff();
    return bump(hit, chronicle, 0).then(() => touchDown(token, chronicle));
  };

  /**
   * The unit on a tile killed by no attacker: its health bar emptied as it fades off the map as one
   * an attack killed does.
   */
  const killedOn = (coord: TileCoords, chronicle: Chronicle): Promise<void> | undefined => {
    const hit = shownOn(coord);
    if (hit === undefined) return undefined;
    const token = takeOff();
    barEmptied(hit);
    return fadedOff(hit).then(() => touchDown(token, chronicle));
  };

  /** The badge of the unit on a tile coming as it prepares, and going as what it prepared lands. */
  const preparedOn = (coord: TileCoords, chronicle: Chronicle): Promise<void> | undefined => {
    const standing = unitAt(chronicle.units, coord);
    const marker = markerOn(coord);
    const badged = marker !== undefined && unitBadgeOf(marker).every((part) => part.visible);
    if (standing !== undefined && preparedAs(chronicle, standing) !== undefined) {
      if (badged) return undefined;
      const token = takeOff();
      const [painted] = view.paintMarkers(chronicle, [standing]);
      return fadeIn(unitBadgeOf(painted)).then(() => touchDown(token, chronicle));
    }
    if (!badged) return undefined;
    const token = takeOff();
    return fadeOut(unitBadgeOf(marker)).then(() => touchDown(token, chronicle));
  };

  /** A mark painted where it stands on the face a change leaves, raised from nothing to its scale. */
  const scaleUp = (mark: Mark): Promise<void> => {
    const { scale } = mark;
    mark.setScale(0);
    return ended(scene.tweens.add({ targets: mark, scale, duration: SCALE_UP, ease: EASE }));
  };

  /**
   * Whatever is painted rising out of nothing, or sinking into it: what a tile newly drawn fades in
   * with, and a beach beside it changes by.
   */
  const fade = (painted: readonly Mark[], to: 0 | 1): Promise<void> => {
    if (painted.length === 0) return Promise.resolve();
    for (const object of painted) object.setAlpha(1 - to);
    return ended(
      scene.tweens.add({ targets: painted, alpha: to, duration: PAINTING_CHANGE, ease: EASE }),
    );
  };

  const fadeIn = (painted: readonly Mark[]): Promise<void> => fade(painted, 1);

  /** A unit's badge or health bar fading to nothing from where it stands. */
  const fadeOut = (worn: readonly Mark[]): Promise<void> =>
    ended(scene.tweens.add({ targets: worn, alpha: 0, duration: 250, ease: EASE }));

  /**
   * What a build brings stamped onto the tile of the change bringing it, the patch fading in under
   * it, as its flourish starts from where it stands at rest, and the settle's with it where it is one.
   */
  const stamp = (built: Built, token: symbol, by: Tiled): Promise<void> => {
    builtFlourishOver(by.tile, built);
    if (built.brought === 'settle') settledOver(by);
    const { stamped, patch } = built;
    const rests = stamped.map(({ scale }) => scale);
    const drawAt = (elapsed: number): void => {
      const { scale, strength, patch: under } = builtStampAt(elapsed);
      stamped.forEach((mark, at) => {
        mark.setScale(rests[at] * scale).setAlpha(strength);
      });
      for (const mark of patch) mark.setAlpha(under);
    };
    drawAt(0);
    return ended(
      scene.tweens.addCounter({
        from: 0,
        to: BUILT_STAMP,
        duration: BUILT_STAMP,
        onUpdate: (counter) => {
          // A render meanwhile took these marks back into their pools for what it painted.
          if (flight === token) drawAt(counter.getValue() ?? 0);
          else counter.stop();
        },
      }),
    );
  };

  /**
   * The motion between two faces of one tile. The painting crossfades from the start, with the beach
   * the new face wears; the marks gone shrink, then those staying slide to their slots on the new
   * face, then those come scale up, what a build brings stamped by the change `stamping` names.
   */
  const between = async (
    change: Extract<FaceChange, { readonly kind: 'between' }>,
    token: symbol,
    stamping: Tiled | undefined,
  ): Promise<void> => {
    const crossing =
      change.crossfade === undefined ? Promise.resolve() : fadeIn(change.crossfade());
    const { going, sliding } = change.standing();
    await Promise.all(going.map((mark) => shrink(mark, SHRINK)));
    if (flight === token) {
      await Promise.all(
        sliding.map(({ mark, x }) =>
          ended(scene.tweens.add({ targets: mark, x, duration: 150, ease: EASE })),
        ),
      );
    }
    if (flight === token) {
      const { growing, built } = change.coming(stamping !== undefined);
      await Promise.all([
        ...growing.map(scaleUp),
        built === undefined || stamping === undefined ? undefined : stamp(built, token, stamping),
      ]);
    }
    await crossing;
  };

  /** What a tile's change plays on the tile itself: a tile newly drawn fades in whole. */
  const faceChanged = (
    change: FaceChange,
    token: symbol,
    stamping: Tiled | undefined,
  ): Promise<void> => {
    switch (change.kind) {
      case 'drawn':
        return fadeIn(change.paint());
      case 'between':
        return between(change, token, stamping);
    }
  };

  /**
   * The paintings a change brings beside its tile swapped for the ones it takes away: each new one
   * fading in and each kept one fading out, as long as the changed tile's own fade-in takes.
   */
  const swapped = async (paint: () => Swap): Promise<void> => {
    const { coming, going } = paint();
    await Promise.all([fade(coming, 1), fade(going, 0)]);
  };

  /**
   * A change on a tile: what the map draws of it, beside it and at its corners, from the chronicle it
   * stands on to the change's, played after the pan that holds the tile, `starting` played with it;
   * what a build brings stamped where `stamping` names the change bringing it.
   */
  const tileChanged = (
    coord: TileCoords,
    chronicle: Chronicle,
    stamping: Tiled | undefined,
    starting?: () => Promise<void> | undefined,
  ): Promise<void> | undefined => {
    const change = view.tileChange(chronicle, coord);
    if (change === undefined) return undefined;
    const { face, beside } = change;
    return heldThen([coord], chronicle, () => {
      const started = starting?.();
      const token = takeOff();
      return Promise.all([
        started,
        face === undefined ? undefined : faceChanged(face, token, stamping),
        beside === undefined ? undefined : swapped(beside),
      ]).then(() => touchDown(token, chronicle));
    });
  };

  /** The motions carrying the glyphs rising over their tiles and those on their way to units. */
  const glyphsCarried = new Set<Phaser.Tweens.Tween>();
  /** The marks of the rises ended, and of the glyphs to units ended. */
  const spare: YieldRiseMark[] = [];
  const spareGlyphsToUnits: GlyphToUnitMark[] = [];
  const eased = Phaser.Tweens.Builders.GetEaseFunction(EASE) as (progress: number) => number;

  /**
   * A glyph's mark taken from the spares handed, made where none is spare, drawn over that length at
   * the designed speed by what `shown` hands back for each share of it, waited on by nothing, the mark
   * spare once it ends.
   */
  const carried = <M extends { readonly layer: Phaser.GameObjects.Layer }>(
    spares: M[],
    made: () => M,
    shown: (mark: M) => (progress: number) => void,
    length: number,
  ): void => {
    const mark = spares.pop() ?? made();
    const drawAt = shown(mark);
    drawAt(0);
    const end = (): void => {
      glyphsCarried.delete(carrying);
      mark.layer.setVisible(false);
      spares.push(mark);
    };
    const carrying = scene.tweens.addCounter({
      from: 0,
      to: 1,
      duration: length,
      onUpdate: (counter) => {
        drawAt(counter.getValue() ?? 0);
      },
      onComplete: end,
      onStop: end,
    });
    glyphsCarried.add(carrying);
  };

  /** What `shown` stands on a rise's mark rising as a yield rises and fading. */
  const rising = (shown: (mark: YieldRiseMark) => readonly Risen[]): void => {
    carried(
      spare,
      view.riseMark,
      (mark) => {
        const risen = shown(mark);
        const resting = risen.map(({ y }) => y);
        return (progress) => {
          const lift = YIELD_RISE.lift * eased(progress);
          risen.forEach((part, at) => {
            part.setY(resting[at] - lift);
          });
          fadeGlyphs(mark, riseStrengthAt(progress));
        };
      },
      YIELD_RISE.length,
    );
  };

  /**
   * Population's glyph leaving a badge standing as it stands on its tile for the middle of the unit
   * entering on a tile, in a hop, and going into the unit as it lands.
   */
  const glyphToUnit = ({ box }: StandingBadge, tile: TileCoords): void => {
    const from = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
    const to = unitStandsAt(tile);
    const length = UNIT_MADE.flight + UNIT_MADE.landing;
    carried(
      spareGlyphsToUnits,
      view.glyphToUnitMark,
      (mark) => {
        const drawAt = showGlyphToUnit(mark, tile);
        return (progress) => {
          drawAt(glyphToUnitAt(progress * length, from, to));
        };
      },
      length,
    );
  };

  /** A glyph to each symbol rising over a tile as a yield rises. */
  const riseOver = (tile: TileCoords, symbols: readonly CastSymbol[]): void => {
    rising((mark) => showYieldRise(mark, tile, symbols));
  };

  /**
   * A flourish drawn in its group over its length, from `delay` on at the designed speed, the group
   * hidden until then and `started` told then, waited on by nothing, and `end` told how it ended.
   */
  const flourished = (
    layer: Phaser.GameObjects.Layer,
    drawAt: (progress: number) => void,
    end: (how: FlourishEnd) => void,
    delay = 0,
    length: number = FLOURISH.length,
    started: () => void = () => {},
  ): Phaser.Tweens.Tween => {
    drawAt(0);
    // A border flourish's first frame draws its line's first point.
    layer.setVisible(delay === 0);
    // Not `ended`: a waited tween is destroyed unannounced by jump to end, its marks left standing.
    return scene.tweens.addCounter({
      from: 0,
      to: 1,
      duration: length,
      delay,
      onStart: started,
      onUpdate: (counter) => {
        layer.setVisible(true);
        drawAt(counter.getValue() ?? 0);
      },
      onComplete: () => end('ended'),
      onStop: () => end('left'),
    });
  };

  /**
   * The border flourishes playing, by their tile's key, each with the motion carrying it and its end;
   * and the marks of those ended.
   */
  const borderFlourishes = new Map<
    string,
    { readonly carrying: Phaser.Tweens.Tween; readonly ending: Promise<FlourishEnd> }
  >();
  const spareBorderFlourishes: BorderFlourishMark[] = [];

  /**
   * The flourish of a tile entering the border of `whose`, in its colour, from the side of the tiles
   * it held before, from `delay` on at the designed speed, waited on by nothing, its marks spare
   * once it ends; and its end.
   */
  const enteringLit = (
    tile: TileCoords,
    whose: CityFaction,
    heldBefore: readonly TileCoords[],
    delay = 0,
  ): Promise<FlourishEnd> => {
    const mark = spareBorderFlourishes.pop() ?? view.borderFlourishMark();
    const key = tileKey(tile);
    const keys = new Set(heldBefore.map(tileKey));
    const start = flourishStart(tile, (beside) => keys.has(tileKey(beside)));
    let done: (how: FlourishEnd) => void = () => {};
    const ending = new Promise<FlourishEnd>((resolve) => {
      done = resolve;
    });
    const carrying = flourished(
      mark.layer,
      showBorderFlourish(mark, tile, FACTION_COLOURS[whose], start),
      (how) => {
        borderFlourishes.delete(key);
        mark.layer.setVisible(false);
        spareBorderFlourishes.push(mark);
        done(how);
      },
      delay,
    );
    borderFlourishes.set(key, { carrying, ending });
    return ending;
  };

  /** The motions carrying the flourishes playing, those of tiles entering a border left out. */
  const flourishesPlaying = new Set<Phaser.Tweens.Tween>();

  /**
   * A flourish drawn on marks taken from the spares handed, made where none is spare, from `delay` on
   * at the designed speed over its length, `started` told then, waited on by nothing, its marks spare
   * once it ends; and its end.
   */
  const playFlourish = <M extends { readonly layer: Phaser.GameObjects.Layer }>(
    spares: M[],
    made: () => M,
    shown: (mark: M) => (progress: number) => void,
    delay: number,
    length?: number,
    started?: () => void,
  ): Promise<FlourishEnd> => {
    const mark = spares.pop() ?? made();
    return new Promise((done) => {
      const carrying = flourished(
        mark.layer,
        shown(mark),
        (how) => {
          flourishesPlaying.delete(carrying);
          mark.layer.setVisible(false);
          spares.push(mark);
          done(how);
        },
        delay,
        length,
        started,
      );
      flourishesPlaying.add(carrying);
    });
  };

  /** The marks of the flourishes ended, each kind apart, those of tiles entering a border left out. */
  const spareBuiltFlourishes: BuiltFlourishMark[] = [];
  const spareGrowFlourishes: GrowFlourishMark[] = [];
  const spareGrowLights: BuildingLitMark[] = [];
  const spareTakenFlourishes: TakenFlourishMark[] = [];
  const spareTakenReds: BuildingLitMark[] = [];
  const spareBlowFlourishes: BlowFlourishMark[] = [];
  const spareKilledFlourishes: KilledFlourishMark[] = [];
  const spareCaptureFlourishes: CaptureFlourishMark[] = [];
  const spareUnitMadeFlourishes: UnitMadeFlourishMark[] = [];

  /** The flourish of what a build brings to a tile, starting as it lands, heard then as what it brings. */
  const builtFlourishOver = (tile: TileCoords, { brought, lit, foot }: Built): void => {
    playFlourish(
      spareBuiltFlourishes,
      view.builtFlourishMark,
      (mark) => showBuiltFlourish(mark, tile, lit, foot),
      BUILT_FLOURISH_LATE,
      FLOURISH.length,
      () => playSound(scene.game, BUILT_SOUNDS[brought]),
    );
  };

  /**
   * The flourish of a blow landing on the unit attacked on `target` from a unit on `from`, as that
   * mark, starting at once, heard as that mark's sound, and lasting as long as its bits.
   */
  const blowFlourishOver = (from: TileCoords, target: TileCoords, blow: BlowMark): void => {
    playSound(scene.game, BLOW_SOUNDS[blow]);
    playFlourish(
      spareBlowFlourishes,
      view.blowFlourishMark,
      (mark) => showBlowFlourish(mark, from, target, blow),
      0,
      BLOW.bits,
    );
  };

  /** The flourish of a unit killed on a tile, where it stood, starting at once, heard. */
  const killedFlourishOver = (tile: TileCoords): void => {
    playSound(scene.game, 'unit-killed');
    playFlourish(
      spareKilledFlourishes,
      view.killedFlourishMark,
      (mark) => showKilledFlourish(mark, tile),
      0,
    );
  };

  /**
   * The flourish of a capture on its tile, starting at once, heard, its dust thrown from the foot of
   * the building the map draws standing there; and its end.
   */
  const captureFlourishOver = ({ tile, by }: Capture): Promise<FlourishEnd> => {
    const building = paintedBoxOf(view.buildingPaintingsOn(tile));
    const foot = builtFoot(positionOf(tile), TILE_WIDTH, building, undefined);
    playSound(scene.game, 'capture');
    return playFlourish(
      spareCaptureFlourishes,
      view.captureFlourishMark,
      (mark) => showCaptureFlourish(mark, tile, by, foot),
      0,
    );
  };

  /** The glint over a unit made of a population entering on a tile, starting at once. */
  const unitMadeFlourishOver = (tile: TileCoords): void => {
    playFlourish(
      spareUnitMadeFlourishes,
      view.unitMadeFlourishMark,
      (mark) => showUnitMadeFlourish(mark, tile),
      0,
      UNIT_MADE.glint,
    );
  };

  /**
   * The flourish of a city growing, starting at once, heard: round the badge standing on its tile, on
   * the city's building, and population's glyph rising over the player's.
   */
  const grownFlourishOver = (whose: CityFaction, tile: TileCoords, badge: StandingBadge): void => {
    playSound(scene.game, 'population-arrived');
    playFlourish(
      spareGrowFlourishes,
      view.growFlourishMark,
      (mark) => showGrowFlourish(mark, tile, whose, badge, () => view.badgeStanding(whose)),
      0,
    );
    const building = view.buildingPaintingsOn(tile);
    playFlourish(
      spareGrowLights,
      view.growLightMark,
      (mark) => showBuildingLit(mark, `grow-light-${tileKey(tile)}`, building),
      0,
    );
    if (whose === 'player') riseOver(tile, ['population']);
  };

  /**
   * The flourish of a population taken from a city, starting at once, heard: its badge standing on its
   * tile and its building turned red, and population's glyph leaving the player's behind a minus sign.
   */
  const takenFlourishOver = (whose: CityFaction, tile: TileCoords, badge: StandingBadge): void => {
    playSound(scene.game, 'population-killed');
    playFlourish(
      spareTakenFlourishes,
      view.takenFlourishMark,
      (mark) => showTakenFlourish(mark, tile, badge, () => view.badgeStanding(whose)),
      0,
    );
    const building = view.buildingPaintingsOn(tile);
    playFlourish(
      spareTakenReds,
      view.takenRedMark,
      (mark) => showBuildingLit(mark, `taken-red-${tileKey(tile)}`, building),
      0,
    );
    if (whose === 'player') {
      rising((mark) => showPopulationLeaving(mark, tile, badge.number.style.resolution));
    }
  };

  /** The cities whose badges are swelling or dipping. */
  const swelling = new Set<CityFaction>();

  /**
   * A city's badge swelling and settling, as large as `at` answers each moment of it, back at rest as
   * it ends or the map is drawn again meanwhile.
   */
  const swelled = (
    whose: CityFaction,
    token: symbol,
    at: (elapsed: number) => number,
  ): Promise<void> => {
    const rest = (): void => {
      swelling.delete(whose);
      view.badgeSwelled(whose, undefined);
    };
    swelling.add(whose);
    return ended(
      scene.tweens.addCounter({
        from: 0,
        to: SWELL_LENGTH,
        duration: SWELL_LENGTH,
        onUpdate: (counter) => {
          if (flight === token) view.badgeSwelled(whose, at(counter.getValue() ?? 0));
          else counter.stop();
        },
        onComplete: rest,
        onStop: rest,
      }),
    );
  };

  /** A population arriving swells the badge, one taken dips it, and any other change plays none. */
  const badgeMoveOf = (stage: Change): BadgeMove | undefined => {
    const holder = heldBy.get(stage);
    const arrived = arrivedIn(stage);
    if (arrived !== undefined) {
      const hold = arrivalHold(stage, holder);
      return { whose: arrived, flourish: grownFlourishOver, hold, at: swellAt };
    }
    const taken = takenFrom(stage, holder);
    if (taken === undefined) return undefined;
    const hold = takenHold(taken, stage, holder);
    return { whose: taken, flourish: takenFlourishOver, hold, at: dipAt };
  };

  /**
   * A population arriving in a city or taken from it: the map drawn on the chronicle it leaves, and
   * where the badge stands on the city's tile there, the badge swelling or dipping under its flourish
   * and the play-out held as long as its move answers.
   */
  const populationMoved = (stage: Change): Promise<void> | undefined => {
    const made = unitMadeOf(stage, heldBy.get(stage));
    if (made !== undefined) return unitMadePlayed(stage, made);
    const move = badgeMoveOf(stage);
    if (move === undefined) return undefined;
    const { whose } = move;
    view.render(stage.chronicle);
    const tile = cityTileOf(stage.chronicle, whose);
    const badge = view.badgeStanding(whose);
    if (tile === undefined || badge === undefined) return Promise.resolve();
    const token = takeOff();
    move.flourish(whose, tile, badge);
    const holding = ended(scene.tweens.addCounter({ duration: move.hold }));
    return Promise.all([swelled(whose, token, move.at), holding]).then(() => undefined);
  };

  /**
   * A population a unit is made of, where its city's badge stands: the frame brought to hold the
   * unit's tile in sight, the badge dipping and the player's glyph leaving it for the unit's place;
   * the entering that follows grows the unit under the dip's token.
   */
  const unitMadePlayed = (
    stage: Change,
    { whose, entering }: UnitMade,
  ): Promise<void> | undefined => {
    if (view.badgeStanding(whose) === undefined) return undefined;
    const seen = sightOn(entering.chronicle)(entering.tile);
    const dipped = (): Promise<void> => {
      view.render(stage.chronicle);
      const badge = view.badgeStanding(whose);
      if (badge === undefined) return Promise.resolve();
      const token = takeOff();
      const dip = swelled(whose, token, dipAt);
      if (!seen) return dip;
      unitComing = { entering, token, dip };
      switch (whose) {
        case 'player':
          glyphToUnit(badge, entering.tile);
          return ended(scene.tweens.addCounter({ duration: UNIT_MADE.flight }));
        case 'neutral':
          return Promise.resolve();
      }
    };
    return seen ? heldThen([entering.tile], stage.chronicle, dipped) : dipped();
  };

  /**
   * What a growth spends of the player's food drained off its bar where the map draws the bar, the map
   * drawn on what the spending leaves once it has; nothing elsewhere.
   */
  const foodDrained = (stage: Change): Promise<void> | undefined => {
    if (view.badgeStanding('player') === undefined) return undefined;
    const token = takeOff();
    const drawAt = view.foodBarBetween(stage.before, stage.chronicle);
    return ended(
      scene.tweens.addCounter({
        from: 0,
        to: DRAIN,
        duration: DRAIN,
        onUpdate: (counter) => {
          // A render meanwhile painted the bar on the chronicle it stands on.
          if (flight === token) drawAt(drainedAt(counter.getValue() ?? 0));
          else counter.stop();
        },
      }),
    ).then(() => touchDown(token, stage.chronicle));
  };

  /** The stages of the incomes handed that hold a gap after them. */
  const gapped = new WeakSet<Stage>();

  /** The climb heard last: the group whose tiles climb it, the pitch of its first, and how many it has heard. */
  let climb: { readonly of: Group | undefined; readonly from: number; heard: number } | undefined;

  /** A tile's yield heard, a step up the climb of the group that holds the stage raising it. */
  const yieldHeard = (stage: Change): void => {
    const of = heldBy.get(stage);
    if (climb === undefined || climb.of !== of) {
      climb = { of, from: pitchDrawn('tile-yielded'), heard: 0 };
    }
    playSound(scene.game, 'tile-yielded', climb.from + climbedAfter(climb.heard));
    climb.heard += 1;
  };

  /**
   * A stock changed: its yield rising over its tile, heard, where it raises one, the food a growth spends
   * drained, and the gap after it where its income holds one, the map drawn on what it leaves before
   * the gap.
   */
  const stocked = (stage: Change): Promise<void> | undefined => {
    const raised = yieldRiseOf(stage);
    if (raised !== undefined) {
      riseOver(raised.tile, raised.owed);
      yieldHeard(stage);
    }
    if (drainsFood(stage, heldBy.get(stage))) return foodDrained(stage);
    if (!gapped.has(stage)) return undefined;
    view.render(stage.chronicle);
    return ended(scene.tweens.addCounter({ duration: YIELD_RISE.gap }));
  };

  /**
   * One stage on units, the motion starting once the frame holds `held`, the tiles it plays on where
   * none are handed. A stage with none of `tiles` drawn live on the map as it stands or on the
   * chronicle it leaves is answered with nothing, so the scene renders the state it ends on.
   */
  const staged = (
    tiles: readonly TileCoords[],
    chronicle: Chronicle,
    motion: () => Promise<void> | undefined,
    held: readonly TileCoords[] = tiles,
  ): Promise<void> | undefined => {
    if (!tiles.some(sightOn(chronicle))) return undefined;
    return heldThen(held, chronicle, motion);
  };

  /**
   * A tile taken into a border, where the border stood before and the tile is in sight: the border
   * gives way to it, the render the scene makes of the change, which waits on nothing, painting it,
   * and the tile's flourish plays, heard, in the border's colour from the side the border held.
   */
  const takenIntoBorder = (stage: Tiled): undefined => {
    const whose = holderOf(stage.chronicle, stage.tile);
    const held = whose === undefined ? [] : (cityRows(stage.before, whose)?.held ?? []);
    if (whose === undefined || held.length === 0 || !sightOn(stage.chronicle)(stage.tile)) {
      return undefined;
    }
    view.borderTakes(stage.tile);
    playSound(scene.game, 'tile-taken');
    void enteringLit(stage.tile, whose, held);
    return undefined;
  };

  /** The settle playing, its tile and the end of its tile's flourish; nothing while none plays. */
  let settling: { readonly tile: TileCoords; readonly ending: Promise<FlourishEnd> } | undefined;

  /** The change after a stage in the group holding it, where it takes that stage's tile into a border. */
  const heldAfter = (stage: Tiled): Tiled | undefined => {
    // Found only because `settled` in src/rules/cards.ts raises the holding change straight after the build's.
    const stages = heldBy.get(stage)?.stages ?? [];
    const next = stages[stages.indexOf(stage) + 1];
    return next?.kind === 'change' && next.name === 'held' && sameTile(next.tile, stage.tile)
      ? next
      : undefined;
  };

  /**
   * The settle on the tile a change stamps, as what it builds lands: the tile lit as a tile entering
   * the border is, and the border coming in round it as the change holding the tile next draws it;
   * nothing more where no such change follows.
   */
  const settledOver = (stage: Tiled): void => {
    const held = heldAfter(stage);
    const whose = held === undefined ? undefined : holderOf(held.chronicle, stage.tile);
    if (held === undefined || whose === undefined) return;
    view.borderComesIn(stage.tile, held.chronicle, BUILT_FLOURISH_LATE);
    const before = cityRows(stage.chronicle, whose)?.held ?? [];
    const ending = enteringLit(stage.tile, whose, before, BUILT_FLOURISH_LATE);
    const record = { tile: stage.tile, ending };
    settling = record;
    void ending.then(() => {
      if (settling === record) settling = undefined;
    });
  };

  /** The motion scaling the player's city's badge and bars up, while it plays. */
  let cityScalingUp: Phaser.Tweens.Tween | undefined;

  /** The player's city's badge and bars scaling up from nothing as a tile's marks do, waited on by nothing. */
  const scaleUpCity = (): void => {
    const whole = (): void => {
      cityScalingUp = undefined;
      view.cityScaled(undefined);
    };
    view.cityScaled(0);
    cityScalingUp = scene.tweens.addCounter({
      from: 0,
      to: 1,
      duration: SCALE_UP,
      ease: EASE,
      onUpdate: (counter) => {
        view.cityScaled(counter.getValue() ?? 0);
      },
      onComplete: whole,
      onStop: whole,
    });
  };

  /**
   * The city standing on its tile where a settle plays there: the change drawn, the city's badge and
   * bars scaling up, and the play-out held until the tile's flourish has ended; nothing elsewhere.
   */
  const settledHeld = (stage: Tiled): Promise<void> | undefined => {
    const playing = settling;
    if (playing === undefined || !sameTile(playing.tile, stage.tile)) return undefined;
    view.render(stage.chronicle);
    scaleUpCity();
    return playing.ending.then(() => undefined);
  };

  /** The end of each capture's flourish, by the capture it plays for. */
  const captureEndings = new WeakMap<Group, Promise<FlourishEnd>>();

  /**
   * What a capture plays as what it captures starts to leave its tile, where the stage takes it off:
   * its flourish, the border going with it fading out, and a city's badge shrinking with its
   * building; nothing for any other stage.
   */
  const captureStarting = (stage: Tiled): (() => Promise<void> | undefined) | undefined => {
    const holder = heldBy.get(stage);
    const capture = captureLeaving(stage, holder);
    if (holder === undefined || capture === undefined) return undefined;
    return () => {
      const city = cityOn(stage.before, capture.tile);
      const badge = city === undefined ? [] : view.badgeMarks(city);
      captureEndings.set(holder, captureFlourishOver(capture));
      view.borderGoes(holder.chronicle);
      return badge.length === 0 ? undefined : shrink([...badge], SHRINK);
    };
  };

  /**
   * The end of the capture's flourish ahead of what the capture opens, and the player's city captured
   * playing its own on the city standing, after the pan that holds its tile.
   */
  const captureHeld = (stage: Stage): Promise<void> | undefined => {
    const holder = heldBy.get(stage);
    if (holder !== undefined && opensCapture(stage, holder)) {
      return captureEndings.get(holder)?.then(() => undefined);
    }
    const captured = cityCaptured(stage);
    if (captured === undefined || !sightOn(stage.before)(captured.tile)) return undefined;
    return heldThen([captured.tile], stage.before, () =>
      captureFlourishOver(captured).then(() => undefined),
    );
  };

  const changed = (stage: Change, ahead: Stage | undefined): Promise<void> | undefined => {
    switch (stage.name) {
      case 'move':
        return moved(stage, ahead);
      case 'enter': {
        const made = unitComing?.entering === stage ? unitComing : undefined;
        unitComing = undefined;
        return staged(
          arrivals(stage.chronicle).map((unit) => unit.tile),
          stage.chronicle,
          () => arriving(stage.chronicle, made),
          made === undefined ? undefined : [made.entering.tile],
        );
      }
      case 'damaged':
      case 'healed':
        return staged([stage.tile], stage.chronicle, () => bumpedOn(stage.tile, stage.chronicle));
      case 'killed':
        return staged([stage.tile], stage.chronicle, () => killedOn(stage.tile, stage.chronicle));
      case 'retiled':
        return tileChanged(stage.tile, stage.chronicle, stage, captureStarting(stage));
      case 'charted':
        return tileChanged(stage.tile, stage.chronicle, undefined);
      case 'prepare':
        return staged([stage.tile], stage.chronicle, () => preparedOn(stage.tile, stage.chronicle));
      case 'stock':
        return stocked(stage);
      case 'held':
        return takenIntoBorder(stage);
      case 'settled':
        return settledHeld(stage);
      case 'population':
        return populationMoved(stage);
      case 'refreshed':
      case 'action-spent':
      case 'wave-sent':
      case 'camp-joined':
      case 'assigned':
      case 'added':
      case 'put':
      case 'drawn':
      case 'discarded':
      case 'exhausted':
      case 'shuffled':
      case 'counters-set':
      case 'banished':
      case 'turn':
      case 'rolled':
      case 'dealt':
      case 'taken':
      case 'ended':
      case 'tallied':
      case 'reached':
      case 'relations':
      case 'neutral-fallen':
      case 'runtime-error':
        return undefined;
    }
  };

  /** The stages held by a group the map played: it plays a group or the stages it holds, never both. */
  const covered = new WeakSet<Stage>();

  /** The stage handed last. */
  let handed: Stage | undefined;

  const grouped = (stage: Group): Promise<void> | undefined => {
    switch (stage.name) {
      case 'attack':
        return staged([stage.attacker, stage.target], stage.chronicle, () =>
          attack(stage.attacker, stage.target, stage.chronicle),
        );
      case 'income':
        for (const held of yieldGapsIn(stage)) gapped.add(held);
        return undefined;
      case 'capstone-landing':
      case 'capstone-continued':
      case 'answer':
      case 'played':
      case 'refused':
      case 'assign':
      case 'claim':
      case 'neutral-played':
      case 'strike':
      case 'grow':
      case 'turn':
      case 'enemy-phase':
      case 'deal':
      case 'reward':
      case 'choice':
      case 'capture':
        return undefined;
    }
  };

  return {
    play(stage: Stage): Promise<void> | undefined {
      const ahead = handed;
      handed = stage;
      if (stage.kind === 'group') for (const held of stage.stages) heldBy.set(held, stage);
      // Nothing is the scene's word to render a leaf, on a chronicle the group's touch-down drew past.
      if (covered.has(stage)) return Promise.resolve();
      switch (stage.kind) {
        case 'change':
          return changed(stage, ahead);
        case 'group': {
          const motion = grouped(stage);
          if (motion !== undefined) for (const held of walked(stage.stages)) covered.add(held);
          return motion;
        }
      }
    },

    holdsAhead: captureHeld,

    sightOn,

    takeDown(): void {
      flight = undefined;
      unitComing = undefined;
    },

    takeDownRisesAndFlourishes(): void {
      if (settling !== undefined) {
        settling = undefined;
        view.borderWhole();
      }
      cityScalingUp?.complete();
      for (const whose of swelling) view.badgeSwelled(whose, undefined);
      swelling.clear();
      for (const carrying of [...glyphsCarried]) carrying.stop();
      // Completed, not stopped: a stop is the screen being left, and the rim it holds never comes.
      for (const { carrying } of [...borderFlourishes.values()]) carrying.complete();
      for (const carrying of [...flourishesPlaying]) carrying.complete();
    },

    borderFlourishEnding(tile: TileCoords): Promise<FlourishEnd> | undefined {
      return borderFlourishes.get(tileKey(tile))?.ending;
    },
  };
}
