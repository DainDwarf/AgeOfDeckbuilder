import Phaser from 'phaser';
import { type TileCoords, tileKey } from '../rules/map';
import { FLOURISH } from './flourish';
import { asGlyph, glyphMark } from './glyphs';
import { LOOK } from './look';
import { positionOf } from './map-marks';
import { TILE_WIDTH } from './marks';
import { FLARE_FILE, stampAt } from './row-flourish';
import {
  BANNER_STAMP,
  MAP_GLYPH,
  MAP_STAMP,
  type MapGlyph,
  mapStampLate,
  type RingedStampAt,
  ringedStampAt,
  type StampedGlyphAt,
} from './war-declared-shape';

/**
 * One ringed stamp, made once and played again: the flare under the ring, whatever it is handed
 * over them, and the glyph over all.
 */
export type RingedStampMark = {
  readonly root: Phaser.GameObjects.Container;
  readonly flare: Phaser.GameObjects.Image;
  readonly ring: Phaser.GameObjects.Arc;
  readonly glyph: Phaser.GameObjects.Container;
};

/**
 * A ringed stamp drawing nothing yet, its glyph painted nothing until `asGlyph` paints it, its flare
 * and its ring added to what they pass over, and `between` standing over them and under the glyph.
 */
export function ringedStampMark(
  scene: Phaser.Scene,
  between: readonly Phaser.GameObjects.GameObject[] = [],
): RingedStampMark {
  const flare = scene.add.image(0, 0, FLARE_FILE.key).setBlendMode(Phaser.BlendModes.ADD);
  const ring = scene.add.circle(0, 0, 1).setBlendMode(Phaser.BlendModes.ADD);
  const glyph = glyphMark(scene);
  const root = scene.add.container(0, 0, [flare, ring, ...between, glyph]).setVisible(false);
  return { root, flare, ring, glyph };
}

/**
 * A ringed stamp made to stamp a glyph on the map over a tile, named under `name`, in a colour: the
 * glyph painted in it over the glyphs' dark outline, light or drawn over as it says.
 */
export function ringedStampOn(
  { root, glyph }: RingedStampMark,
  name: string,
  tile: TileCoords,
  stamped: MapGlyph,
  colour: number,
): void {
  asGlyph(glyph, stamped.symbol, stamped.width * TILE_WIDTH, {
    colour,
    outlined: true,
    added: stamped.added,
  });
  const { x, y } = positionOf(tile);
  root.setName(name).setPosition(x, y - stamped.raised * TILE_WIDTH);
}

/** A glyph, or a text stamped as one, drawn as `stampedGlyphAt` reads it. */
export function drawStampedGlyph(
  glyph: Phaser.GameObjects.Container | Phaser.GameObjects.Text,
  at: StampedGlyphAt,
): void {
  glyph.setScale(at.scale).setAlpha(at.glyph).setVisible(at.shown);
}

/** A ringed stamp drawn as `ringedStampAt` reads it, its light in that colour, its sizes so many of the units it stands in. */
export function drawRingedStamp(
  { root, flare, ring, glyph }: RingedStampMark,
  at: RingedStampAt,
  unit: number,
  light: number,
): void {
  root.setVisible(at.shown);
  drawStampedGlyph(glyph, at);
  drawStampLight(flare, ring, at, unit, light);
}

/**
 * A stamp's flare and its ring drawn as `stampAt` reads them, both in that colour, their sizes so
 * many of the units they stand in.
 */
export function drawStampLight(
  flare: Phaser.GameObjects.Image,
  ring: Phaser.GameObjects.Arc,
  at: Pick<RingedStampAt, 'ring' | 'flare'>,
  unit: number,
  colour: number,
): void {
  ring
    .setRadius(at.ring.radius * unit)
    .setStrokeStyle(at.ring.width * unit, colour, at.ring.strength)
    .setVisible(at.ring.strength > 0);
  const wide = at.flare.width * unit;
  flare
    .setTint(colour)
    .setDisplaySize(wide, wide)
    .setAlpha(at.flare.strength)
    .setVisible(at.flare.strength > 0);
}

/**
 * A ringed stamp's ring of light and its flare playing once as war's banner's do, in that colour,
 * `delay` after now, both at the scene's speed: shown from its start, hidden once it has played or is
 * stopped.
 */
export function playRingedLight(
  scene: Phaser.Scene,
  { root, flare, ring }: RingedStampMark,
  colour: number,
  delay = 0,
): Phaser.Tweens.Tween {
  const drawAt = (progress: number): void => {
    drawStampLight(flare, ring, stampAt(progress, BANNER_STAMP.sizes), 1, colour);
  };
  const hide = (): void => {
    root.setVisible(false);
  };
  const playing = scene.tweens.addCounter({
    from: 0,
    to: 1,
    duration: FLOURISH.length,
    delay,
    onStart: () => {
      root.setVisible(true);
      drawAt(0);
    },
    onUpdate: (counter) => {
      drawAt(counter.getValue() ?? 0);
    },
    onComplete: hide,
    onStop: hide,
  });
  root.once(Phaser.GameObjects.Events.DESTROY, () => {
    playing.stop();
  });
  return playing;
}

/** The stamps war declared plays on the map. */
export type WarStamps = {
  /**
   * A stamp over each tile handed, each starting later the farther its tile stands from `from`, all
   * at once where none is handed, waited on by nothing; the stamps playing taken down first.
   */
  stamp(tiles: readonly TileCoords[], from: TileCoords | undefined): void;
  /** The stamps playing taken off the map. */
  takeDown(): void;
};

/** The stamps of war declared, standing in the group handed, in the light's red. */
export function createWarStamps(scene: Phaser.Scene, on: Phaser.GameObjects.Layer): WarStamps {
  const marks: RingedStampMark[] = [];
  /** The motion carrying the stamps playing, and nothing while none is. */
  let playing: Phaser.Tweens.Tween | undefined;

  const made = (): RingedStampMark => {
    const mark = ringedStampMark(scene);
    on.add(mark.root);
    return mark;
  };

  const takeDown = (): void => {
    playing?.stop();
  };

  return {
    stamp(tiles, from) {
      takeDown();
      if (tiles.length === 0) return;
      const origin = from === undefined ? undefined : positionOf(from);
      while (marks.length < tiles.length) marks.push(made());
      const placed = tiles.map((tile, at) => {
        const mark = marks[at];
        ringedStampOn(mark, `war-stamp-${tileKey(tile)}`, tile, MAP_GLYPH, LOOK.warLight);
        const { x, y } = positionOf(tile);
        const far = origin === undefined ? 0 : Math.hypot(x - origin.x, y - origin.y) / TILE_WIDTH;
        return { mark, late: mapStampLate(far) };
      });
      const length = Math.max(...placed.map(({ late }) => late)) + FLOURISH.length;
      const drawAt = (elapsed: number): void => {
        for (const { mark, late } of placed) {
          drawRingedStamp(mark, ringedStampAt(elapsed, late, MAP_STAMP), TILE_WIDTH, LOOK.warLight);
        }
      };
      const end = (): void => {
        if (playing !== motion) return;
        playing = undefined;
        for (const { mark } of placed) mark.root.setVisible(false);
      };
      const motion = scene.tweens.addCounter({
        from: 0,
        to: length,
        duration: length,
        onUpdate: (counter) => {
          drawAt(counter.getValue() ?? 0);
        },
        onComplete: end,
        onStop: end,
      });
      playing = motion;
      drawAt(0);
    },
    takeDown,
  };
}
