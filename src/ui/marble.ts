import Phaser from 'phaser';
import { type Box, groundWash } from './design-space';
import { LOOK } from './look';
import { MARBLE_FILE } from './marble-picture';

/** The marble a screen stands on, under its wash, laid on a box by `lay`. */
export type Marble = {
  readonly marble: Phaser.GameObjects.TileSprite;
  readonly wash: Phaser.GameObjects.Rectangle;
  /** The marble and its wash stood on the box, its repeats standing where they stand on the units it is laid in. */
  lay(box: Box): void;
};

/**
 * The marble repeated without a seam, one repeat spanning `span` of the units it is laid in and the
 * first standing from their origin, under a wash of the scrim's colour, named `${name}-marble` and
 * `${name}-wash`; nothing is drawn until `lay` lays it.
 */
export function createMarble(scene: Phaser.Scene, span: number, name: string): Marble {
  const marble = scene.add
    .tileSprite(0, 0, 1, 1, MARBLE_FILE.key)
    .setOrigin(0, 0)
    .setName(`${name}-marble`);
  const scale = span / marble.frame.width;
  marble.setTileScale(scale);
  const wash = groundWash(scene, LOOK.marbleWash, name);
  return {
    marble,
    wash,
    lay({ x, y, width, height }) {
      marble
        .setPosition(x, y)
        .setSize(width, height)
        .setTilePosition(x / scale, y / scale);
      wash.setPosition(x, y).setSize(width, height);
    },
  };
}

/**
 * The marble's texture read without its mipmaps, which draw a line along a TileSprite's every seam;
 * a restored context makes it anew with them (docs/PHASER.md).
 */
export function filterMarble(textures: Phaser.Textures.TextureManager): void {
  textures.get(MARBLE_FILE.key).setFilter(Phaser.Textures.FilterMode.LINEAR);
}
