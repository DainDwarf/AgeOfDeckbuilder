import Phaser from 'phaser';
import type { Box } from './design-space';
import { beyondBoxes } from './disc-inside';
import { cssWash, LOOK } from './look';
import { MARBLE_FILE } from './marble-picture';
import { drawnUpright, sourceOf, wholeOf } from './sheet';

/** The marble a screen stands on, in pieces, laid on a box by `lay`. */
export type Marble = {
  readonly pieces: readonly Phaser.GameObjects.TileSprite[];
  /** The marble stood on the box beyond its boxes, its repeats standing where they stand on the units it is laid in. */
  lay(box: Box): void;
};

/**
 * The marble repeated without a seam, one repeat spanning `span` of the units it is laid in and the
 * first standing from their origin, drawn beyond the boxes `inside` only: one piece named
 * `${name}-marble`, or several named on from `${name}-marble-0`. Nothing is drawn until `lay` lays it.
 */
export function createMarble(
  scene: Phaser.Scene,
  span: number,
  name: string,
  inside: readonly Box[] = [],
): Marble {
  const count = beyondBoxes({ x: 0, y: 0, width: 0, height: 0 }, inside).length;
  const pieces = Array.from({ length: count }, (_, index) =>
    scene.add
      .tileSprite(0, 0, 1, 1, MARBLE_FILE.key)
      .setOrigin(0, 0)
      .setName(count === 1 ? `${name}-marble` : `${name}-marble-${index}`),
  );
  const scale = span / pieces[0].frame.width;
  for (const piece of pieces) piece.setTileScale(scale);
  return {
    pieces,
    lay(box) {
      beyondBoxes(box, inside).forEach(({ x, y, width, height }, index) => {
        const piece = pieces[index];
        const shown = width > 0 && height > 0;
        piece.setVisible(shown);
        if (!shown) return;
        piece
          .setPosition(x, y)
          .setSize(width, height)
          .setTilePosition(x / scale, y / scale);
      });
    },
  };
}

/**
 * The marble's texture read without its mipmaps, which draw a line along a TileSprite's every seam
 * (docs/PHASER.md); a canvas's is set after its last refresh.
 */
export function marbleUnmipmapped(textures: Phaser.Textures.TextureManager): void {
  textures.get(MARBLE_FILE.key).setFilter(Phaser.Textures.FilterMode.LINEAR);
}

/**
 * The marble's texture made anew under its key as a canvas, its file painted under the marble's wash,
 * and read without its mipmaps.
 */
export function washMarble(textures: Phaser.Textures.TextureManager): void {
  const file = sourceOf(textures, MARBLE_FILE.key);
  textures.remove(MARBLE_FILE.key);
  const washed = textures.createCanvas(MARBLE_FILE.key, file.width, file.height);
  if (washed === null) throw new Error(`a texture stands under ${MARBLE_FILE.key} already`);
  const context = washed.getContext();
  drawnUpright(context, file, wholeOf(file), wholeOf(file));
  context.fillStyle = cssWash({ colour: LOOK.scrim.colour, strength: LOOK.marbleWash });
  context.fillRect(0, 0, file.width, file.height);
  washed.refresh();
  marbleUnmipmapped(textures);
}
