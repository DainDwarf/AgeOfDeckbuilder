import Phaser from 'phaser';
import { type TileCoords, tileKey } from '../rules/map';
import { FLOURISH } from './flourish';
import { type GlyphPaint, glyphOf } from './glyphs';
import { LOOK } from './look';
import { positionOf } from './map-marks';
import { TILE_WIDTH } from './marks';
import { FLARE_FILE } from './row-flourish';
import {
  MAP_GLYPH,
  MAP_STAMP,
  mapStampLate,
  type StampedGlyphAt,
  type WarStampAt,
  warStampAt,
} from './war-declared-shape';

/** One stamp of war declared, made once and played again: the flare under the ring and the glyph. */
export type WarStampMark = {
  readonly root: Phaser.GameObjects.Container;
  readonly flare: Phaser.GameObjects.Image;
  readonly ring: Phaser.GameObjects.Arc;
  readonly glyph: Phaser.GameObjects.Container;
};

/**
 * A stamp of war declared drawing nothing yet, its Hostile glyph that wide once landed and painted so,
 * its flare and its ring in the light's red, added to what they pass over.
 */
export function warStampMark(
  scene: Phaser.Scene,
  glyphWidth: number,
  paint: GlyphPaint,
): WarStampMark {
  const flare = scene.add
    .image(0, 0, FLARE_FILE.key)
    .setTint(LOOK.warLight)
    .setBlendMode(Phaser.BlendModes.ADD);
  const ring = scene.add.circle(0, 0, 1).setBlendMode(Phaser.BlendModes.ADD);
  const glyph = glyphOf(scene, 'hostile', glyphWidth, { outlined: true, ...paint });
  const root = scene.add.container(0, 0, [flare, ring, glyph]).setVisible(false);
  return { root, flare, ring, glyph };
}

/** A glyph drawn as `stampedGlyphAt` reads it. */
export function drawStampedGlyph(glyph: Phaser.GameObjects.Container, at: StampedGlyphAt): void {
  glyph.setScale(at.scale).setAlpha(at.glyph).setVisible(at.shown);
}

/** A stamp drawn as `warStampAt` reads it, its sizes so many of the units it stands in. */
export function drawWarStamp(
  { root, flare, ring, glyph }: WarStampMark,
  at: WarStampAt,
  unit: number,
): void {
  root.setVisible(at.shown);
  drawStampedGlyph(glyph, at);
  drawStampLight(flare, ring, at, unit, LOOK.warLight);
}

/**
 * A stamp's flare and its ring drawn as `stampAt` reads them, the ring in that colour, their sizes so
 * many of the units they stand in.
 */
export function drawStampLight(
  flare: Phaser.GameObjects.Image,
  ring: Phaser.GameObjects.Arc,
  at: Pick<WarStampAt, 'ring' | 'flare'>,
  unit: number,
  colour: number,
): void {
  ring
    .setRadius(at.ring.radius * unit)
    .setStrokeStyle(at.ring.width * unit, colour, at.ring.strength)
    .setVisible(at.ring.strength > 0);
  const wide = at.flare.width * unit;
  flare
    .setDisplaySize(wide, wide)
    .setAlpha(at.flare.strength)
    .setVisible(at.flare.strength > 0);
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
  const marks: WarStampMark[] = [];
  /** The motion carrying the stamps playing, and nothing while none is. */
  let playing: Phaser.Tweens.Tween | undefined;

  const made = (): WarStampMark => {
    const mark = warStampMark(scene, MAP_GLYPH.width * TILE_WIDTH, {
      colour: LOOK.warLight,
      added: true,
    });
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
        const { x, y } = positionOf(tile);
        mark.root
          .setName(`war-stamp-${tileKey(tile)}`)
          .setPosition(x, y - MAP_GLYPH.raised * TILE_WIDTH);
        const far = origin === undefined ? 0 : Math.hypot(x - origin.x, y - origin.y) / TILE_WIDTH;
        return { mark, late: mapStampLate(far) };
      });
      const length = Math.max(...placed.map(({ late }) => late)) + FLOURISH.length;
      const drawAt = (elapsed: number): void => {
        for (const { mark, late } of placed) {
          drawWarStamp(mark, warStampAt(elapsed, late, MAP_STAMP), TILE_WIDTH);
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
