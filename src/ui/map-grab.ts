import type Phaser from 'phaser';
import { cityDrag, type ReassignCommand } from '../rules/city';
import type { TileCoords } from '../rules/map';
import { assignedTo, type Chronicle } from '../rules/state';
import { unitAt, unitOf } from '../rules/units';
import { EASE, SLIDE_HOME } from './card-motion';
import type { Stratum } from './design-space';
import type { MapCamera } from './map-camera';
import { heldMarkAt, positionOf } from './map-marks';
import { dragged, thingUnder, tookHold } from './pointer';

/**
 * What one left press has hold of on the map — a unit by the number it is named by, or population
 * by the tile it is assigned to — with where the press landed and whether it has come past the slack
 * that tells a drag from a click. A press holds one of them or nothing at all.
 */
type Grab = { readonly from: { x: number; y: number }; dragging: boolean } & GrabTarget;

/** What a left press on the map takes hold of: a unit by its number, or population by its tile. */
type GrabTarget =
  | { readonly kind: 'unit'; readonly unit: number }
  | { readonly kind: 'assigned'; readonly tile: TileCoords };

/** The mark a press takes hold of: a unit's, or a population's. */
type GrabMark = Phaser.GameObjects.Container;

/** What a press reads and lights of the map, which keeps all of it. */
type MapUnderPress = {
  /** The chronicle the map stands on. */
  shown(): Chronicle | undefined;
  /** Whether the map is showing what city mode marks. */
  marking(): boolean;
  /** The tile of the selected unit, and nothing while a tile or nothing is selected. */
  selectedUnit(): TileCoords | undefined;
  /** The tile the map draws at this point of its surface, and nothing where it draws none. */
  tileUnder(x: number, y: number): TileCoords | undefined;
  lightUnit(tile: TileCoords | undefined): void;
  /** The marker of the unit of that number, and nothing where the map keeps none. */
  markerOf(unit: number): Phaser.GameObjects.Container | undefined;
  /** The unit of that number drawn over every other unit, and every unit among the others on none. */
  carry(unit: number | undefined): void;
  /** The mark drawn on a tile the population stands on, and nothing where none is. */
  assignedMarkOn(tile: TileCoords): Phaser.GameObjects.Container | undefined;
  /** The empty disc on the tile a population carried left, and on no tile on nothing. */
  leftEmpty(tile: TileCoords | undefined): void;
};

/** What the left presses on the map have hold of. */
export type MapGrab = {
  /**
   * Takes the left presses on this catcher. `commandUnitOn` is the step or the attack a release on a
   * tile is for that unit, and says whether it was one; `reassigned` is the population a drag in
   * city mode carries. Called once.
   */
  onPress(
    catcher: Phaser.GameObjects.Zone,
    commandUnitOn: (unit: number, on: TileCoords) => boolean,
    reassigned: (command: ReassignCommand) => void,
  ): void;
  /** Every mark sliding home set there at once. */
  homeAtOnce(): void;
  /**
   * What a press carries set back under the pointer, a population's tile wearing the empty disc
   * again: a render paints every mark where it stands.
   */
  keepCarried(): void;
  /** Whatever population a press holds no longer held; a unit held stands. */
  dropPopulation(): void;
  /** Whether a left press takes hold of the unit or the population it lands on, or of nothing. */
  takesHold(on: boolean): void;
  /** Whether a left press landing on that tile now would take hold of what stands there. */
  holdsOn(tile: TileCoords): boolean;
  /** Whether the left press held carries what it took hold of, past the slack. */
  pressCarries(): boolean;
};

export function createMapGrab(
  scene: Phaser.Scene,
  map: Stratum,
  frame: MapCamera,
  view: MapUnderPress,
): MapGrab {
  /** What the left press on the map has hold of; nothing while it holds nothing. */
  let grabbed: Grab | undefined;
  let holding = true;
  /** The population carried whose tile wears the empty disc until it lands or comes home; nothing while none does. */
  let leaving: Grab | undefined;

  /** Each mark a press let go of sliding home: where home is, and the slide. */
  const homing = new Map<
    GrabMark,
    { readonly x: number; readonly y: number; readonly slide: Phaser.Tweens.Tween }
  >();

  /** The mark a press has hold of, and nothing where the map draws none. */
  const markOf = (grab: Grab): GrabMark | undefined => {
    switch (grab.kind) {
      case 'unit':
        return view.markerOf(grab.unit);
      case 'assigned':
        return view.assignedMarkOn(grab.tile);
    }
  };

  /** The tile the unit of that number stands on, on the chronicle the map stands on. */
  const tileOfUnit = (unit: number): TileCoords | undefined => {
    const shown = view.shown();
    return shown === undefined ? undefined : unitOf(shown.units, unit)?.tile;
  };

  /**
   * Where the map draws what a press has hold of standing: the unit on the tile it stands on, the
   * population under the tile it is assigned to.
   */
  const homeOf = (grab: Grab): { x: number; y: number } | undefined => {
    switch (grab.kind) {
      case 'unit': {
        const tile = tileOfUnit(grab.unit);
        return tile === undefined ? undefined : positionOf(tile);
      }
      case 'assigned':
        return heldMarkAt(grab.tile);
    }
  };

  /** What a press had hold of back among the others, sliding home from where it was let go. */
  const slideHome = (grab: Grab): void => {
    view.carry(undefined);
    const mark = markOf(grab);
    const home = homeOf(grab);
    if (mark === undefined || home === undefined) return;
    const over = (): void => {
      homing.delete(mark);
      if (leaving !== grab) return;
      leaving = undefined;
      view.leftEmpty(undefined);
    };
    const slide = scene.tweens.add({
      targets: mark,
      x: home.x,
      y: home.y,
      duration: SLIDE_HOME,
      ease: EASE,
      onComplete: over,
      onStop: over,
    });
    homing.set(mark, { ...home, slide });
  };

  /** What a press has hold of drawn under the pointer. */
  const carryTo = (grab: Grab, pointer: Phaser.Input.Pointer): void => {
    const at = map.at(pointer.x, pointer.y);
    markOf(grab)?.setPosition(at.x, at.y);
  };

  /** What a left press landing on the tile would take hold of now, and nothing where it takes none. */
  const targetOn = (under: TileCoords): GrabTarget | undefined => {
    const shown = view.shown();
    if (shown === undefined || !holding) return undefined;
    if (view.marking())
      return assignedTo(shown, under) ? { kind: 'assigned', tile: under } : undefined;
    const standing = unitAt(shown.units, under);
    return standing?.faction === 'player' ? { kind: 'unit', unit: standing.id } : undefined;
  };

  /**
   * A press's drag starting: what it holds, if it is sliding home, stops where it stands; a
   * population leaves the empty disc on its tile, and a unit is carried over the others, lighting
   * what it reaches.
   */
  const takeHold = (grab: Grab): void => {
    tookHold('left');
    const mark = markOf(grab);
    if (mark !== undefined) homing.get(mark)?.slide.stop();
    if (grab.kind === 'assigned') {
      leaving = grab;
      view.leftEmpty(grab.tile);
      return;
    }
    view.carry(grab.unit);
    view.lightUnit(tileOfUnit(grab.unit));
  };

  return {
    onPress(
      catcher: Phaser.GameObjects.Zone,
      commandUnitOn: (unit: number, on: TileCoords) => boolean,
      reassigned: (command: ReassignCommand) => void,
    ): void {
      /** Whether a press has come far enough to be a drag; it stays one once it has. */
      const travelled = (grab: Grab, pointer: Phaser.Input.Pointer): boolean => {
        if (grab.dragging) return true;
        if (!dragged(scene, grab.from, pointer)) return false;
        grab.dragging = true;
        frame.setCarried('left');
        takeHold(grab);
        return true;
      };

      const follow = (pointer: Phaser.Input.Pointer): void => {
        if (grabbed === undefined || !travelled(grabbed, pointer)) return;
        carryTo(grabbed, pointer);
      };
      scene.input.on('pointermove', follow);

      const letGo = (grab: Grab): void => {
        if (grab.dragging) slideHome(grab);
        grabbed = undefined;
        view.lightUnit(view.selectedUnit());
      };

      frame.takePress(catcher, {
        down: (pointer) => {
          const at = map.at(pointer.x, pointer.y);
          const under = view.tileUnder(at.x, at.y);
          const target = under === undefined ? undefined : targetOn(under);
          if (target === undefined) return true;
          grabbed = { ...target, from: { x: pointer.x, y: pointer.y }, dragging: false };
          return false;
        },
        release: (pointer) => {
          const holding = grabbed;
          if (holding === undefined) return;
          if (!holding.dragging) {
            letGo(holding);
            return;
          }
          const at = map.at(pointer.x, pointer.y);
          const on = view.tileUnder(at.x, at.y);
          slideHome(holding);
          grabbed = undefined;
          // After Phaser's dispatch of this release: a hit test inside it refills the list being
          // walked (docs/PHASER.md).
          queueMicrotask(() => {
            const shown = view.shown();
            const landed = thingUnder(scene.game) === catcher ? on : undefined;
            if (landed !== undefined && shown !== undefined) {
              switch (holding.kind) {
                case 'unit':
                  commandUnitOn(holding.unit, landed);
                  break;
                case 'assigned': {
                  const command = cityDrag(shown, holding.tile, landed);
                  if (command !== undefined) {
                    reassigned(command);
                    return;
                  }
                  break;
                }
              }
            }
            view.lightUnit(view.selectedUnit());
          });
        },
        abandon: () => {
          if (grabbed !== undefined) letGo(grabbed);
        },
      });
    },

    homeAtOnce(): void {
      for (const [mark, { x, y, slide }] of [...homing]) {
        slide.stop();
        mark.setPosition(x, y);
      }
    },

    keepCarried(): void {
      if (grabbed === undefined || !grabbed.dragging) return;
      carryTo(grabbed, scene.input.activePointer);
      if (grabbed.kind === 'assigned') view.leftEmpty(grabbed.tile);
    },

    dropPopulation(): void {
      // A key leaves the mode under a press still holding population, and the release of that
      // press is a whole scene away: that hold is the mode's and goes with its marks, while a
      // unit's is held outside the mode and stands.
      if (grabbed?.kind === 'assigned') grabbed = undefined;
    },

    takesHold(on: boolean): void {
      holding = on;
    },

    holdsOn(tile: TileCoords): boolean {
      return targetOn(tile) !== undefined;
    },

    pressCarries(): boolean {
      return grabbed?.dragging === true;
    },
  };
}
