import type Phaser from 'phaser';
import { type TileCoords, tileKey } from '../rules/map';
import { ambientAnimation } from './ambient-animation';
import { countSecondsUnheld } from './breath';
import { DUST_FILES } from './built-flourish';
import type { Point } from './design-space';
import { poolOf } from './pool';
import {
  puffShare,
  type RoofSmoke,
  roofPuffAt,
  roofSmokedOn,
  UNLIT,
  WHOLE_COLUMN,
} from './roof-puff';

/** A roof a paint of the map stood a building's pieces under, and where it stands on the map. */
export type RoofStood = {
  readonly tile: TileCoords;
  readonly at: Point;
  readonly pieces: Phaser.GameObjects.Container;
};

/**
 * A roof the map draws smoke over: its tile, where it stands, the pieces the last paint stood under
 * it, nothing once a paint stands none there or a change moves them; its smoke; and whether the map's
 * first paint stood it, which finds its column standing.
 */
type Roof = {
  readonly tile: TileCoords;
  readonly at: Point;
  pieces: Phaser.GameObjects.Container | undefined;
  smoke: RoofSmoke;
  opening: boolean;
};

/** The smoke the map draws over the roofs of its buildings. */
export type SmokeOverRoofs = {
  /** Every roof a paint of the map has just stood, each other roof's smoke left to rise away. */
  stood(roofs: readonly RoofStood[]): void;
};

/**
 * The smoke over the roofs a map stands, its puffs in `on`, at the wall clock's pace: a roof puffs
 * while Ambient animation is on, `inSight` says its tile is, and nothing moves its building; the puffs
 * already risen rise away whatever stops it.
 */
export function smokeOverRoofs(
  scene: Phaser.Scene,
  on: Phaser.GameObjects.Layer,
  inSight: (tile: TileCoords) => boolean,
): SmokeOverRoofs {
  const roofs = new Map<string, Roof>();
  const puffs = poolOf(on, () => scene.add.image(0, 0, DUST_FILES[0].key));
  /** Whether the map has stood its roofs once. */
  let opened = false;

  /** Whether a change of its tile is moving a building's pieces, which takes the building off the map's roofs. */
  const changing = (pieces: Phaser.GameObjects.Container): boolean =>
    scene.tweens.isTweening(pieces) || pieces.list.some((image) => scene.tweens.isTweening(image));

  const smoked = (now: number): void => {
    const animated = ambientAnimation();
    puffs.hide();
    for (const [key, roof] of roofs) {
      // Until the next paint: pieces a leaving shrank stand shrunk to nothing once its tween ends.
      if (roof.pieces !== undefined && changing(roof.pieces)) roof.pieces = undefined;
      const smoking = animated && roof.pieces !== undefined && inSight(roof.tile);
      const since = roof.opening ? now - WHOLE_COLUMN : now;
      roof.smoke = roofSmokedOn(roof.smoke, now, smoking ? since : undefined, Math.random);
      roof.opening = false;
      if (roof.pieces === undefined && roof.smoke.puffs.length === 0) {
        roofs.delete(key);
        continue;
      }
      const name = `roof-smoke-${tileKey(roof.tile)}`;
      for (const puff of roof.smoke.puffs) {
        const { x, y, width, strength, turn } = roofPuffAt(puff, puffShare(puff, now));
        const image = puffs.take().setTexture(DUST_FILES[puff.before % DUST_FILES.length].key);
        image
          .setName(name)
          .setPosition(roof.at.x + x, roof.at.y + y)
          .setScale(width / image.width)
          .setRotation(turn)
          .setAlpha(strength);
      }
    }
  };

  countSecondsUnheld(scene, smoked);

  return {
    stood(stood): void {
      const standing = new Set<string>();
      for (const { tile, at, pieces } of stood) {
        const key = `${tileKey(tile)}:${at.x}:${at.y}`;
        standing.add(key);
        const roof = roofs.get(key);
        if (roof === undefined) {
          roofs.set(key, { tile, at, pieces, smoke: UNLIT, opening: !opened });
        } else roof.pieces = pieces;
      }
      for (const [key, roof] of roofs) {
        if (!standing.has(key)) roof.pieces = undefined;
      }
      opened = true;
    },
  };
}
