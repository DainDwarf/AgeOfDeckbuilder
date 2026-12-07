import type { TileCoords } from '../rules/map';
import type { Group, Stage } from '../rules/stages';
import { cityTileOf } from '../rules/state';
import { type Faction, unitAt } from '../rules/units';
import {
  bell,
  easedOut,
  FLOURISH,
  GLINT_FILES,
  glintTurn,
  type ParticleAt,
  scatter,
} from './flourish';
import { MAP_STAMP, type MapGlyph, type RingedStampAt, ringedStampAt } from './war-declared-shape';

/** The flag a unit prepared to capture wears on its badge, stamped over a tile captured, drawn over what it passes over. */
export const CAPTURE_FLAG: MapGlyph = { symbol: 'capture', width: 0.5, raised: 0.2, added: false };

/** The flag at a share of the flourish, with its ring and its flare, as war's glyph is stamped on the map. */
export function captureStampAt(progress: number): RingedStampAt {
  return ringedStampAt(progress * FLOURISH.length, 0, MAP_STAMP);
}

/** The star each glint rising off a tile captured is, in the order `captureGlintsAt` answers them: the second for every third. */
export const CAPTURE_GLINT_STARS: readonly string[] = Array.from(
  { length: 9 },
  (_, at) => GLINT_FILES[at % 3 === 0 ? 1 : 0].key,
);

/**
 * The glints rising off a tile that wide at a share of the flourish, in `CAPTURE_GLINT_STARS`' order,
 * about its middle: scattered over it, each rising in its turn and going out.
 */
export function captureGlintsAt(progress: number, width: number): ParticleAt[] {
  return CAPTURE_GLINT_STARS.map((_, at) => {
    const own = (progress - 0.3 * scatter(at + 50)) / 0.7;
    return {
      x: (scatter(at + 11) - 0.5) * 0.8 * width,
      y: ((scatter(at + 23) - 0.5) * 0.6 - 0.55 * easedOut(own)) * width,
      width: (0.2 + 0.22 * scatter(at + 5)) * width,
      strength: FLOURISH.strength * bell(own, 0.2),
      turn: glintTurn(at),
    };
  });
}

/** A capture as the map marks it: the tile captured, and the faction of the unit standing there that captures it. */
export type Capture = { readonly tile: TileCoords; readonly by: Faction };

/** The capture on a tile, by the unit standing on it on the chronicle the stage is raised on. */
function capturedOn(stage: Stage, tile: TileCoords): Capture | undefined {
  const capturer = unitAt(stage.before.units, tile);
  return capturer === undefined ? undefined : { tile, by: capturer.faction };
}

/**
 * The capture whose taking what is captured off its tile a stage held by that group is: a `retiled`
 * change held by a capture group; nothing for any other stage.
 */
export function captureLeaving(stage: Stage, holder: Group | undefined): Capture | undefined {
  if (holder?.name !== 'capture' || stage.kind !== 'change' || stage.name !== 'retiled') {
    return undefined;
  }
  return capturedOn(stage, holder.tile);
}

/** The capture of the player's city a stage is: the change ending the chronicle on it; nothing for any other stage. */
export function cityCaptured(stage: Stage): Capture | undefined {
  if (stage.kind !== 'change' || stage.name !== 'ended') return undefined;
  const { ending } = stage.chronicle;
  const tile = cityTileOf(stage.before, 'player');
  if (ending?.outcome !== 'defeat' || ending.cause !== 'capture' || tile === undefined) {
    return undefined;
  }
  return capturedOn(stage, tile);
}

/** Whether a stage held by that group is what a capture opens: the deal it deals, or the ending it brings. */
export function opensCapture(stage: Stage, holder: Group | undefined): boolean {
  return (
    holder?.name === 'capture' &&
    stage.kind === 'change' &&
    (stage.name === 'dealt' || stage.name === 'ended')
  );
}
