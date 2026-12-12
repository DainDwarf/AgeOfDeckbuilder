import Phaser from 'phaser';
import { CENTRE, discAround, type Tile, type TileCoords } from '../rules/map';
import { atWallClock } from './animation-speed';
import { trayNow } from './band';
import { boundTo, type Control, type Press, pressOf } from './bindings';
import { EASE, ended, whenEnded } from './card-motion';
import {
  type Box,
  heldByCamera,
  onResize,
  type Point,
  renderFactor,
  resolutionAt,
  type Stratum,
  screenSize,
} from './design-space';
import { onHeldKeys, onKeyDown } from './keys';
import { positionOf } from './map-marks';
import { allowedZoom, fitting, type MapBox, OPENED_RADIUS, ZOOM_PER_NOTCH } from './map-zoom';
import { TILE_SIZE } from './marks';
import { dragged, onLetGoOffCanvas, tookHold } from './pointer';
import { PAN_SPEED } from './scroll';

/** How much of the map stays inside the frame however far it is panned, in design pixels. */
const KEPT = 360;

/** How far clear of every border a tile a stage plays on is brought, in design pixels. */
const CLEARANCE = 24;

/** How long a pan of the frame's own lasts, however far it has to go. */
const HOLD_LEAST = 200;
const HOLD_MOST = 600;

/** The four controls that pan, and the way each one carries the frame. */
const PANS: readonly { control: Control; x: number; y: number }[] = [
  { control: 'pan-up', x: 0, y: -1 },
  { control: 'pan-left', x: -1, y: 0 },
  { control: 'pan-down', x: 0, y: 1 },
  { control: 'pan-right', x: 1, y: 0 },
];

/** Everything the tiles cover in the map's own space: their faces, and nothing else. */
function boxOf(tiles: readonly TileCoords[]): MapBox {
  const centres = tiles.map((tile) => positionOf(tile));
  const xs = centres.map(({ x }) => x);
  const ys = centres.map(({ y }) => y);
  return {
    left: Math.min(...xs) - TILE_SIZE,
    right: Math.max(...xs) + TILE_SIZE,
    top: Math.min(...ys) - TILE_SIZE,
    bottom: Math.max(...ys) + TILE_SIZE,
  };
}

/** What a catcher reacts to a press with. */
export type PressTaker = {
  /**
   * Whether this press may carry the map: one that takes hold of something answers false. Asked
   * of a left press alone — a right press takes hold of nothing, so it always may pan.
   */
  down?: (pointer: Phaser.Input.Pointer) => boolean;
  /**
   * The left press let go; a second button's release lets nothing go, and whatever the press has
   * hold of stands through it.
   */
  release?: (pointer: Phaser.Input.Pointer) => void;
  abandon?: () => void;
};

/** The frame the map is seen through, and the presses that carry it. */
export type MapCamera = {
  /**
   * Brings the frame to hold every tile a stage plays on, and answers nothing when it holds them
   * all already. The map is not taken for this: a drag or a held key writes the same middle while
   * it runs, and the two fight until the pan ends.
   */
  hold(tiles: readonly TileCoords[]): Promise<void> | undefined;
  /**
   * The pan `hold` would run, at its pace whatever speed the motions play at, handed back to be
   * waited on or stopped where it stands; nothing where the frame holds the tiles already. A drag or
   * a held key fights it as it fights `hold`.
   */
  holdAtWallClock(tiles: readonly TileCoords[]): Phaser.Tweens.Tween | undefined;
  /**
   * Pans the frame, its zoom standing, to hold the tiles' middle in its own or as near as the bounds
   * let it, at `hold`'s pace whatever speed the motions play at, over the last such pan; nothing
   * while the hand moves no map. A drag or a held key fights it as it fights `hold`.
   */
  centreOn(tiles: readonly TileCoords[]): void;
  /** Whether a pan `centreOn` started is running. */
  centring(): boolean;
  /** `then` called each time a pan `centreOn` started ends with no other taking over. Called once. */
  onCentred(then: () => void): void;
  /**
   * A zone over the whole screen the camera draws, under everything the UI draws: it takes every
   * press the UI does not. It is framed in map space, so it is re-cut on every pan and every zoom.
   */
  catcherZone(name: string): Phaser.GameObjects.Zone;
  /**
   * `lay` handed the box the whole screen the camera draws covers in map space, now and again on
   * every pan and every zoom.
   */
  cover(lay: (box: Box) => void): void;
  /** Whether this zone is a catcher standing on the screen. */
  catches(zone: Phaser.GameObjects.Zone): boolean;
  /**
   * The press is the catcher's and the release the scene's, so a press that travelled off the
   * catcher still ends — on the canvas as a release, off it as an abandon — while the hand and the
   * piles keep their own presses. One that panned past the drag slack reaches neither.
   */
  takePress(catcher: Phaser.GameObjects.Zone, on: PressTaker): () => void;
  /** Whether the last press of that button on a catcher carried the map or what it took hold of. */
  carried(press: Press): boolean;
  /** That press as having carried what it took hold of. */
  setCarried(press: Press): void;
  /**
   * The resolution a text on the map is raised at: it is rasterised once and scaled after, so the
   * map's own zoom goes into it, and every such text is raised again whenever that zoom changes.
   */
  atZoom(): number;
  /**
   * Notches of zoom, in above zero, about the pointer: what the map showed under it before shows
   * under it now.
   */
  zoomBy(notches: number): void;
  /** Whether the pan and zoom keys and the wheel move the map. */
  live(on: boolean): void;
};

/** The camera cut over the whole screen, holding the map in the frame; `zoomed` follows a zoom. */
export function createMapCamera(
  scene: Phaser.Scene,
  map: Stratum,
  tiles: readonly Tile[],
  zoomed: () => void,
): MapCamera {
  const camera = map.camera;

  /** Whether each button's last press on a catcher carried the map or what it took hold of. */
  const carrying: Record<Press, boolean> = { left: false, right: false };
  let taking = true;

  const box = boxOf(tiles);
  /** That zoom brought inside what the frame allows, which moves with every change of window. */
  const allowed = (at: number): number => allowedZoom(at, box, trayNow().mapFrame);
  const centre: { x: number; y: number } = positionOf(CENTRE);
  let zoom = allowed(fitting(boxOf(discAround(CENTRE, OPENED_RADIUS)), trayNow().mapFrame));
  const catchers = new Set<Phaser.GameObjects.Zone>();
  /** What is laid over the whole screen the camera draws, by the way each is laid. */
  const covers = new Set<(box: Box) => void>();

  /** Where the middle of the frame may sit on one axis: KEPT design pixels of the map stay in it. */
  const bounded = (at: number, near: number, far: number, span: number): number => {
    const keep = Math.min(KEPT / zoom, far - near, span);
    return Math.min(Math.max(at, near + keep - span / 2), far - keep + span / 2);
  };

  /** The middle the frame may hold nearest that one, at the zoom it stands at. */
  const keptNear = (at: Point): Point => {
    const { mapFrame: frame } = trayNow();
    return {
      x: bounded(at.x, box.left, box.right, frame.width / zoom),
      y: bounded(at.y, box.top, box.bottom, frame.height / zoom),
    };
  };

  // `centre` is what stands at the middle of the frame, and the camera centres on the middle of its
  // viewport, the whole screen: the two middles are told apart here alone.
  const place = (): void => {
    const factor = renderFactor();
    const { cut } = heldByCamera(scene.game);
    const size = screenSize();
    const { mapFrame: frame } = trayNow();
    // Not left to Phaser's camera manager, which resizes a camera only where it filled the canvas the
    // RESIZE names as the old one (`CameraManager.js:694-697`).
    camera.setViewport(cut.x, cut.y, cut.width, cut.height);
    camera.setZoom(factor * zoom);
    const kept = keptNear(centre);
    centre.x = kept.x;
    centre.y = kept.y;
    const topLeft = {
      x: centre.x - (frame.x + frame.width / 2) / zoom,
      y: centre.y - (frame.y + frame.height / 2) / zoom,
    };
    const seen = { x: size.width / zoom, y: size.height / zoom };
    camera.centerOn(topLeft.x + seen.x / 2, topLeft.y + seen.y / 2);
    for (const lay of covers) lay({ x: topLeft.x, y: topLeft.y, width: seen.x, height: seen.y });
  };
  /**
   * The frame carried to that middle at that zoom, brought inside what the frame allows. A pan carries
   * what stands on the map by the camera; only a zoom changes what it measures in.
   */
  const moveTo = (x: number, y: number, next: number): void => {
    const was = zoom;
    centre.x = x;
    centre.y = y;
    zoom = allowed(next);
    place();
    if (zoom !== was) zoomed();
  };
  onResize(scene, () => moveTo(centre.x, centre.y, zoom));

  /**
   * Where the middle of the frame goes on one axis for the tiles between `lo` and `hi` to stand
   * clear of both borders: the shortest move that does it, or the middle of them when the frame is
   * too small for all of them.
   */
  const holding = (at: number, lo: number, hi: number, span: number): number => {
    const room = span / 2 - TILE_SIZE - CLEARANCE / zoom;
    if (hi - lo > 2 * room) return (lo + hi) / 2;
    return Math.min(Math.max(at, hi - room), lo + room);
  };

  /** The frame's middle carried to that one, its zoom standing; no pan where it stands there. */
  const panTo = (to: Point): Phaser.Tweens.Tween | undefined => {
    const away = Math.hypot(to.x - centre.x, to.y - centre.y) * zoom;
    if (away === 0) return undefined;
    const moving = { x: centre.x, y: centre.y };
    return scene.tweens.add({
      targets: moving,
      x: to.x,
      y: to.y,
      duration: Math.min(Math.max((away / PAN_SPEED) * 1000, HOLD_LEAST), HOLD_MOST),
      ease: EASE,
      onUpdate: () => moveTo(moving.x, moving.y, zoom),
    });
  };

  /** The pan bringing the frame to hold every tile handed; nothing where it holds them all already. */
  const panToHold = (tiles: readonly TileCoords[]): Phaser.Tweens.Tween | undefined => {
    if (tiles.length === 0) return undefined;
    const at = tiles.map(positionOf);
    const xs = at.map((point) => point.x);
    const ys = at.map((point) => point.y);
    const { mapFrame: frame } = trayNow();
    return panTo({
      x: holding(centre.x, Math.min(...xs), Math.max(...xs), frame.width / zoom),
      y: holding(centre.y, Math.min(...ys), Math.max(...ys), frame.height / zoom),
    });
  };

  /** The pan `centreOn` runs, while it runs. */
  let centring: Phaser.Tweens.Tween | undefined;
  /** What hears a centring pan end with none after it. */
  let centred = (): void => {};

  const zoomBy = (notches: number): void => {
    if (!taking) return;
    const next = allowed(zoom * ZOOM_PER_NOTCH ** notches);
    const pointer = scene.input.activePointer;
    const at = map.at(pointer.x, pointer.y);
    const away = zoom / next;
    moveTo(at.x - (at.x - centre.x) * away, at.y - (at.y - centre.y) * away, next);
  };

  onKeyDown(scene, (press) => {
    if (boundTo(press, 'zoom-in')) zoomBy(1);
    else if (boundTo(press, 'zoom-out')) zoomBy(-1);
  });

  onHeldKeys(scene, (pressing, delta) => {
    let x = 0;
    let y = 0;
    if (taking) {
      for (const pan of PANS) {
        if (!pressing(pan.control)) continue;
        x += pan.x;
        y += pan.y;
      }
    }
    if (x === 0 && y === 0) return;
    const step = (PAN_SPEED * delta) / 1000 / zoom / Math.hypot(x, y);
    moveTo(centre.x + x * step, centre.y + y * step, zoom);
  });

  return {
    hold(tiles: readonly TileCoords[]): Promise<void> | undefined {
      const pan = panToHold(tiles);
      return pan === undefined ? undefined : ended(pan);
    },

    holdAtWallClock(tiles: readonly TileCoords[]): Phaser.Tweens.Tween | undefined {
      const pan = panToHold(tiles);
      return pan === undefined ? undefined : atWallClock(scene, pan);
    },

    centreOn(tiles: readonly TileCoords[]): void {
      if (!taking) return;
      const at = tiles.map(positionOf);
      const xs = at.map((point) => point.x);
      const ys = at.map((point) => point.y);
      const was = centring;
      const pan = panTo(
        keptNear({
          x: (Math.min(...xs) + Math.max(...xs)) / 2,
          y: (Math.min(...ys) + Math.max(...ys)) / 2,
        }),
      );
      const running = pan === undefined ? undefined : atWallClock(scene, pan);
      centring = running;
      // Stopped once its successor stands, so its end reads as the frame still centring.
      was?.stop();
      if (running !== undefined) {
        whenEnded(running, () => {
          if (centring !== running) return;
          centring = undefined;
          centred();
        });
      }
    },

    centring: () => centring !== undefined,

    onCentred(then: () => void): void {
      centred = then;
    },

    catcherZone(name: string): Phaser.GameObjects.Zone {
      const catcher = scene.add.zone(0, 0, 1, 1).setOrigin(0, 0).setName(name).setInteractive();
      const lay = ({ x, y, width, height }: Box): void => {
        catcher.setPosition(x, y).setSize(width, height);
      };
      catcher.once(Phaser.GameObjects.Events.DESTROY, () => {
        catchers.delete(catcher);
        covers.delete(lay);
      });
      catchers.add(catcher);
      map.layer.add(catcher);
      covers.add(lay);
      place();
      return catcher;
    },

    cover(lay: (box: Box) => void): void {
      covers.add(lay);
      place();
    },

    catches(zone: Phaser.GameObjects.Zone): boolean {
      return catchers.has(zone);
    },

    takePress(catcher: Phaser.GameObjects.Zone, on: PressTaker): () => void {
      /** Which button is holding the press, and nothing while none is. */
      let taken: Press | undefined;
      /** Where the press landed on the canvas, and the middle the map held then, while it may pan. */
      let from: { x: number; y: number; centre: Point } | undefined;
      let panned = false;

      catcher.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
        const press = pressOf(pointer);
        if (press === undefined) return;
        carrying[press] = false;
        if (taken !== undefined) return;
        taken = press;
        panned = false;
        const mayPan = press === 'right' || (on.down?.(pointer) ?? true);
        from = mayPan
          ? { x: pointer.x, y: pointer.y, centre: { x: centre.x, y: centre.y } }
          : undefined;
      });

      const pan = (pointer: Phaser.Input.Pointer): void => {
        if (from === undefined || taken === undefined) return;
        if (!panned && !dragged(scene, from, pointer)) return;
        if (!panned) tookHold(taken);
        panned = true;
        carrying[taken] = true;
        const was = map.at(from.x, from.y);
        const to = map.at(pointer.x, pointer.y);
        moveTo(from.centre.x - (to.x - was.x), from.centre.y - (to.y - was.y), zoom);
      };

      /** Lets the press go, and says whether anything is left to choose by. */
      const ended = (): boolean => {
        if (taken === undefined) return false;
        taken = undefined;
        from = undefined;
        return !panned;
      };
      const release = (pointer: Phaser.Input.Pointer): void => {
        const press = pressOf(pointer);
        if (press !== taken) return;
        if (ended() && press === 'left') on.release?.(pointer);
      };
      scene.input.on('pointermove', pan);
      scene.input.on('pointerup', release);
      const unheard = onLetGoOffCanvas(scene, (press) => {
        if (press === taken && ended()) on.abandon?.();
      });
      return () => {
        scene.input.off('pointermove', pan);
        scene.input.off('pointerup', release);
        unheard();
      };
    },

    carried(press: Press): boolean {
      return carrying[press];
    },

    setCarried(press: Press): void {
      carrying[press] = true;
    },

    atZoom(): number {
      return resolutionAt(zoom);
    },

    zoomBy,

    live(on: boolean): void {
      taking = on;
    },
  };
}
