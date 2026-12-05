import Phaser from 'phaser';
import { preparedAs } from '../rules/enemies';
import { type TileCoords, tileKey } from '../rules/map';
import type { MapContent } from '../rules/map-kinds';
import { type Change, type Group, type Stage, walked } from '../rules/stages';
import { type Chronicle, cityRows, holderOf } from '../rules/state';
import { pathTo, type Unit, unitAt, unitOf } from '../rules/units';
import { flourishStart } from './border-flourish';
import { EASE, ended } from './card-motion';
import { FLOURISH } from './flourish';
import { type FlourishMark, showFlourish } from './map-flourish';
import { FACTION_COLOURS, positionOf, unitBadgeOf, unitHealthBarOf } from './map-marks';
import { fadeYieldRise, type Mark, showYieldRise, type YieldRiseMark } from './map-own-marks';
import { PAINTING_CHANGE, strengthsOn, walkLength } from './map-walk';
import { riseStrengthAt, YIELD_RISE, type YieldRise, yieldGapsIn, yieldRiseOf } from './yield-rise';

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
      /** The marks the new face brings, painted where they stand. */
      coming(): readonly Mark[];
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
  render(chronicle: Chronicle): void;
  /** The border the next render paints giving way as it takes this tile, where it changes. */
  borderTakes(tile: TileCoords): void;
  hold(tiles: readonly TileCoords[]): Promise<void> | undefined;
  /** A rise's mark newly made, standing where the rises stand in the map's order. */
  riseMark(): YieldRiseMark;
  /** A flourish's marks newly made, standing where the flourishes stand in the map's order. */
  flourishMark(): FlourishMark;
};

/** Whether the map plays a stage on a tile: what it shows the player of that tile. */
export type SightOn = (tile: TileCoords) => boolean;

type Move = Extract<Change, { readonly name: 'move' }>;
/** The stages the map plays. */
export type MapMotion = {
  /** Nothing answered is the scene's word to render the stage itself. */
  play(stage: Stage): Promise<void> | undefined;
  /**
   * Which tiles a stage leaving this chronicle plays on: the tiles drawn live on the map as it stands,
   * asked as the stage plays, or as it would stand on `standing` for a stage that never played, or on
   * the chronicle the stage leaves.
   */
  sightOn(chronicle: Chronicle, standing?: Chronicle): SightOn;
  /** What the map has in the air taken down: its settle paints nothing. */
  takeDown(): void;
  /** Every yield rising over its tile and every flourish of a tile entering a border taken off the map. */
  takeDownRisesAndFlourishes(): void;
  /** The end of the flourish playing on a tile entering a border, and nothing where none plays. */
  flourishEnding(tile: TileCoords): Promise<FlourishEnd> | undefined;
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

  const sightOn = (chronicle: Chronicle, standing?: Chronicle): SightOn => {
    const live = view.liveOn(standing);
    const watched = view.liveOn(chronicle);
    return (tile) => live.has(tileKey(tile)) || watched.has(tileKey(tile));
  };

  /** Takes the map for one stage's motion, and hands back the token that settles it. */
  const takeOff = (): symbol => {
    const token = Symbol('motion');
    flight = token;
    return token;
  };

  const settle = (token: symbol, chronicle: Chronicle): void => {
    // A render while this was in the air took it down and painted the map it stands on.
    if (flight === token) view.render(chronicle);
  };

  /** The unit the map shows on a tile, by its number, with its marker; nothing where it shows none. */
  const shownOn = (
    coord: TileCoords,
  ): { readonly unit: number; readonly marker: Phaser.GameObjects.Container } | undefined => {
    const shown = view.shown();
    const standing = shown === undefined ? undefined : unitAt(shown.units, coord);
    const marker = standing === undefined ? undefined : view.markerOf(standing.id);
    return standing !== undefined && marker?.visible === true
      ? { unit: standing.id, marker }
      : undefined;
  };

  /** The marker standing on a tile, and nothing where the map shows none. */
  const markerOn = (coord: TileCoords): Phaser.GameObjects.Container | undefined =>
    shownOn(coord)?.marker;

  /**
   * A unit's marker bumped where it stands, as an attack's target is, its health bar taking what the
   * chronicle leaves the unit as the bump starts.
   */
  const bump = (
    { unit, marker }: { readonly unit: number; readonly marker: Phaser.GameObjects.Container },
    chronicle: Chronicle,
    delay: number,
  ): Promise<void> => {
    let taken = Promise.resolve();
    const bumping = ended(
      scene.tweens.add({
        targets: marker,
        scale: 1.35,
        delay,
        duration: 90,
        ease: EASE,
        yoyo: true,
        onStart: () => {
          taken = healthTaken(marker, unit, chronicle);
        },
      }),
    );
    return bumping.then(() => taken);
  };

  /**
   * The health bar of a marker taking the health a chronicle leaves its unit: its fill at once, the
   * bar fading in as a badge does where it was not worn and out where the unit is healed to full; a
   * unit killed keeps the bar it wore, to shrink with.
   */
  const healthTaken = (
    marker: Phaser.GameObjects.Container,
    unit: number,
    chronicle: Chronicle,
  ): Promise<void> => {
    const standing = unitOf(chronicle.units, unit);
    if (standing === undefined) return Promise.resolve();
    const bar = unitHealthBarOf(marker);
    const worn = bar.visible;
    view.paintHealthBar(marker, chronicle, standing);
    if (!worn && bar.visible) return fadeIn([bar]);
    if (worn && !bar.visible) return fadeOut([bar.setVisible(true)]);
    return Promise.resolve();
  };

  /** Whatever the map drew shrinking to nothing where it stands. */
  const shrink = (
    target: Phaser.GameObjects.GameObject | Phaser.GameObjects.GameObject[],
    duration: number,
  ): Promise<void> => ended(scene.tweens.add({ targets: target, scale: 0, duration, ease: EASE }));

  /** What a target does: a bump where it was attacked, and a shrink off the map if it was killed. */
  const bumped = async (
    hit: { readonly unit: number; readonly marker: Phaser.GameObjects.Container },
    chronicle: Chronicle,
    token: symbol,
  ): Promise<void> => {
    await bump(hit, chronicle, 150);
    if (unitOf(chronicle.units, hit.unit) !== undefined || flight !== token) return;
    await shrink(hit.marker, 200);
  };

  /** One attack: the attacker lunges halfway at the tile it aimed at, and what stands there takes it. */
  const attack = (
    attacker: TileCoords,
    target: TileCoords,
    chronicle: Chronicle,
  ): Promise<void> | undefined => {
    const lunging = markerOn(attacker);
    if (lunging === undefined) return undefined;
    const hit = shownOn(target);
    const token = takeOff();

    const from = positionOf(attacker);
    const to = positionOf(target);
    const lunge = ended(
      scene.tweens.add({
        targets: lunging,
        x: (from.x + to.x) / 2,
        y: (from.y + to.y) / 2,
        duration: 150,
        ease: EASE,
        yoyo: true,
      }),
    );
    const taken = hit === undefined ? Promise.resolve() : bumped(hit, chronicle, token);

    return Promise.all([lunge, taken]).then(() => settle(token, chronicle));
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
    ).then(() => settle(token, stage.chronicle));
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

  /** The arrival: every unit the map was not already showing grows onto its tile. */
  const arriving = (chronicle: Chronicle): Promise<void> | undefined => {
    const arrived = arrivals(chronicle);
    if (arrived.length === 0) return undefined;

    const token = takeOff();
    const entering = view.paintMarkers(chronicle, arrived).map((marker) => marker.setScale(0));

    return ended(scene.tweens.add({ targets: entering, scale: 1, duration: 250, ease: EASE })).then(
      () => settle(token, chronicle),
    );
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
    return bump(hit, chronicle, 0).then(() => settle(token, chronicle));
  };

  /** The unit on a tile killed by no attacker: its marker shrinks off the map as one an attack killed does. */
  const killedOn = (coord: TileCoords, chronicle: Chronicle): Promise<void> | undefined => {
    const marker = markerOn(coord);
    if (marker === undefined) return undefined;
    const token = takeOff();
    return shrink(marker, 200).then(() => settle(token, chronicle));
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
      return fadeIn(unitBadgeOf(painted)).then(() => settle(token, chronicle));
    }
    if (!badged) return undefined;
    const token = takeOff();
    return fadeOut(unitBadgeOf(marker)).then(() => settle(token, chronicle));
  };

  /** A mark painted where it stands on the face a change leaves, raised from nothing to its scale. */
  const scaleUp = (mark: Mark): Promise<void> => {
    const { scale } = mark;
    mark.setScale(0);
    return ended(scene.tweens.add({ targets: mark, scale, duration: 250, ease: EASE }));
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
   * The motion between two faces of one tile. The painting crossfades from the start, with the beach
   * the new face wears; the marks gone shrink, then those staying slide to their slots on the new
   * face, then those come scale up.
   */
  const between = async (
    change: Extract<FaceChange, { readonly kind: 'between' }>,
    token: symbol,
  ): Promise<void> => {
    const crossing =
      change.crossfade === undefined ? Promise.resolve() : fadeIn(change.crossfade());
    const { going, sliding } = change.standing();
    await Promise.all(going.map((mark) => shrink(mark, 250)));
    if (flight === token) {
      await Promise.all(
        sliding.map(({ mark, x }) =>
          ended(scene.tweens.add({ targets: mark, x, duration: 150, ease: EASE })),
        ),
      );
    }
    if (flight === token) await Promise.all(change.coming().map(scaleUp));
    await crossing;
  };

  /** What a tile's change plays on the tile itself: a tile newly drawn fades in whole. */
  const faceChanged = (change: FaceChange, token: symbol): Promise<void> => {
    switch (change.kind) {
      case 'drawn':
        return fadeIn(change.paint());
      case 'between':
        return between(change, token);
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
   * stands on to the change's, played after the pan that holds the tile.
   */
  const tileChanged = (coord: TileCoords, chronicle: Chronicle): Promise<void> | undefined => {
    const change = view.tileChange(chronicle, coord);
    if (change === undefined) return undefined;
    const { face, beside } = change;
    return heldThen([coord], chronicle, () => {
      const token = takeOff();
      return Promise.all([
        face === undefined ? undefined : faceChanged(face, token),
        beside === undefined ? undefined : swapped(beside),
      ]).then(() => settle(token, chronicle));
    });
  };

  /** The marks of the yields rising, each with the motion carrying it, and the marks of rises ended. */
  const yieldsRising = new Map<YieldRiseMark, Phaser.Tweens.Tween>();
  const spare: YieldRiseMark[] = [];
  const eased = Phaser.Tweens.Builders.GetEaseFunction(EASE) as (progress: number) => number;

  /** A yield rising over its tile and fading, waited on by nothing, its mark spare once it ends. */
  const riseOver = ({ tile, owed }: YieldRise): void => {
    const mark = spare.pop() ?? view.riseMark();
    const glyphs = showYieldRise(mark, tile, owed);
    const resting = glyphs.map(({ y }) => y);
    const end = (): void => {
      yieldsRising.delete(mark);
      mark.layer.setVisible(false);
      spare.push(mark);
    };
    const carrying = scene.tweens.addCounter({
      from: 0,
      to: 1,
      duration: YIELD_RISE.length,
      onUpdate: (counter) => {
        const progress = counter.getValue() ?? 0;
        const lift = YIELD_RISE.lift * eased(progress);
        glyphs.forEach((glyph, at) => {
          glyph.setY(resting[at] - lift);
        });
        fadeYieldRise(mark, riseStrengthAt(progress));
      },
      onComplete: end,
      onStop: end,
    });
    yieldsRising.set(mark, carrying);
  };

  /**
   * The flourishes playing, by their tile's key, each with its marks, the motion carrying it and its
   * end; and the marks of flourishes ended.
   */
  const flourishing = new Map<
    string,
    {
      readonly mark: FlourishMark;
      readonly carrying: Phaser.Tweens.Tween;
      readonly ending: Promise<FlourishEnd>;
    }
  >();
  const spareFlourishes: FlourishMark[] = [];

  /**
   * The flourish of a tile entering a border, in a colour from the corner at `start`, waited on by
   * nothing, its marks spare once it ends.
   */
  const flourishOver = (tile: TileCoords, colour: number, start: number): void => {
    const mark = spareFlourishes.pop() ?? view.flourishMark();
    const drawAt = showFlourish(mark, tile, colour, start);
    drawAt(0);
    const key = tileKey(tile);
    let done: (how: FlourishEnd) => void = () => {};
    // Not `ended`: a waited tween is destroyed unannounced by jump to end, its marks left standing.
    const ending = new Promise<FlourishEnd>((resolve) => {
      done = resolve;
    });
    const end = (how: FlourishEnd): void => {
      flourishing.delete(key);
      mark.layer.setVisible(false);
      spareFlourishes.push(mark);
      done(how);
    };
    const carrying = scene.tweens.addCounter({
      from: 0,
      to: 1,
      duration: FLOURISH.length,
      onUpdate: (counter) => {
        drawAt(counter.getValue() ?? 0);
      },
      onComplete: () => end('ended'),
      onStop: () => end('left'),
    });
    flourishing.set(key, { mark, carrying, ending });
  };

  /** The stages of the incomes handed that hold a gap after them. */
  const gapped = new WeakSet<Stage>();

  /**
   * A stock changed: its yield rising over its tile where it raises one, and the gap after it where
   * its income holds one, the map drawn on what it leaves before the gap.
   */
  const stocked = (stage: Change): Promise<void> | undefined => {
    const raised = yieldRiseOf(stage);
    if (raised !== undefined) riseOver(raised);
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
   * and the tile's flourish plays in the border's colour from the side the border held.
   */
  const taken = (stage: Change & { readonly tile: TileCoords }): undefined => {
    const whose = holderOf(stage.chronicle, stage.tile);
    const held = whose === undefined ? [] : (cityRows(stage.before, whose)?.held ?? []);
    if (whose === undefined || held.length === 0 || !sightOn(stage.chronicle)(stage.tile)) {
      return undefined;
    }
    view.borderTakes(stage.tile);
    const keys = new Set(held.map(tileKey));
    const start = flourishStart(stage.tile, (tile) => keys.has(tileKey(tile)));
    flourishOver(stage.tile, FACTION_COLOURS[whose], start);
    return undefined;
  };

  const changed = (stage: Change, ahead: Stage | undefined): Promise<void> | undefined => {
    switch (stage.name) {
      case 'move':
        return moved(stage, ahead);
      case 'enter':
        return staged(
          arrivals(stage.chronicle).map((unit) => unit.tile),
          stage.chronicle,
          () => arriving(stage.chronicle),
        );
      case 'damaged':
      case 'healed':
        return staged([stage.tile], stage.chronicle, () => bumpedOn(stage.tile, stage.chronicle));
      case 'killed':
        return staged([stage.tile], stage.chronicle, () => killedOn(stage.tile, stage.chronicle));
      case 'retiled':
      case 'charted':
        return tileChanged(stage.tile, stage.chronicle);
      case 'prepare':
        return staged([stage.tile], stage.chronicle, () => preparedOn(stage.tile, stage.chronicle));
      case 'stock':
        return stocked(stage);
      case 'held':
        return taken(stage);
      case 'refreshed':
      case 'action-spent':
      case 'wave-sent':
      case 'camp-joined':
      case 'settled':
      case 'population':
      case 'assigned':
      case 'added':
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
      // Nothing is the scene's word to render a leaf, on a chronicle the group's settle drew past.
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

    sightOn,

    takeDown(): void {
      flight = undefined;
    },

    takeDownRisesAndFlourishes(): void {
      for (const carrying of [...yieldsRising.values()]) carrying.stop();
      // Completed, not stopped: a stop is the screen being left, and the rim it holds never comes.
      for (const { carrying } of [...flourishing.values()]) carrying.complete();
    },

    flourishEnding(tile: TileCoords): Promise<FlourishEnd> | undefined {
      return flourishing.get(tileKey(tile))?.ending;
    },
  };
}
