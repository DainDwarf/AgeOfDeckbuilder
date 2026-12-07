import { expect, test } from 'vitest';
import { apply } from '../rules/chronicle';
import {
  besideTheNeutral,
  CATALOGUE,
  CITY,
  camped,
  cityOf,
  field,
  fullDraw,
  NEUTRAL_TILE,
  NO_GROWTH,
  neutralStanding,
  onTheNeutralCity,
  preparing,
  standing,
  withUnits,
} from '../rules/fixtures';
import { type Group, type Stage, walked } from '../rules/stages';
import type { Chronicle } from '../rules/state';
import {
  CAPTURE_FLAG,
  CAPTURE_GLINT_STARS,
  captureGlintsAt,
  captureLeaving,
  captureStampAt,
  cityCaptured,
  opensCapture,
} from './capture-flourish';
import { FLOURISH, GLINT_FILES, glintTurn } from './flourish';
import { growFlourishAt } from './grow-flourish';
import { MAP_GLYPH, MAP_STAMP, stampedGlyphAt } from './war-declared-shape';

const WIDTH = 40;

const CAMP_TILE = { q: 3, r: 0 };

/** Every stage the end of turn raises on the chronicle, each with the group holding it. */
function endOfTurn(chronicle: Chronicle): { stage: Stage; holder: Group | undefined }[] {
  const holders = new Map<Stage, Group>();
  const stages = [...walked(apply(CATALOGUE, chronicle, { type: 'end-turn' }))];
  for (const stage of stages) {
    if (stage.kind === 'group') for (const held of stage.stages) holders.set(held, stage);
  }
  return stages.map((stage) => ({ stage, holder: holders.get(stage) }));
}

/** A camp beside the city with a unit of that faction standing on it as the turn ends. */
function campHeldBy(faction: 'player' | 'neutral'): Chronicle {
  const unit = faction === 'player' ? standing('player', CAMP_TILE) : neutralStanding(CAMP_TILE);
  return cityOf(['urban'], {
    ...NO_GROWTH,
    tiles: camped(field(4), [CAMP_TILE]),
    drawPile: fullDraw(),
    units: [unit],
  });
}

test('the flag is the capture glyph, narrower than war’s and standing higher over the tile, drawn over what it passes over where war’s is light, and lands, comes in and fades over the flourish as war’s glyph does in a stamp on the map, its ring and its flare a city growing’s', () => {
  expect(CAPTURE_FLAG).toEqual({ symbol: 'capture', width: 0.5, raised: 0.2, added: false });
  expect(MAP_GLYPH).toEqual({ symbol: 'hostile', width: 0.6, raised: 0.04, added: true });
  for (const ms of [0, 28, 105, 220, 400, 595, 699]) {
    const progress = ms / FLOURISH.length;
    const { ring, flare } = growFlourishAt(progress);
    expect(captureStampAt(progress)).toEqual({ ...stampedGlyphAt(ms, 0, MAP_STAMP), ring, flare });
  }
});

test('the glints are nine, a claimed tile’s second star for every third and its first for the others, each scattered within 0.4 of a tile across and 0.3 down from the tile’s middle, a fifth to two fifths of a tile wide, rising 0.55 of a tile in its turn as it lights and goes out, out at the flourish’s start and at its end', () => {
  expect(CAPTURE_GLINT_STARS).toEqual([1, 0, 0, 1, 0, 0, 1, 0, 0].map((at) => GLINT_FILES[at].key));

  const start = captureGlintsAt(0, WIDTH);
  const end = captureGlintsAt(1, WIDTH);
  start.forEach((glint, at) => {
    expect(Math.abs(glint.x)).toBeLessThanOrEqual(0.4 * WIDTH);
    expect(Math.abs(glint.y)).toBeLessThanOrEqual(0.3 * WIDTH);
    expect(glint.width).toBeGreaterThanOrEqual(0.2 * WIDTH);
    expect(glint.width).toBeLessThanOrEqual(0.42 * WIDTH);
    expect(glint.turn).toBe(glintTurn(at));
    expect(glint.strength).toBe(0);
    expect(end[at].strength).toBe(0);
    expect(end[at].x).toBe(glint.x);
    expect(glint.y - end[at].y).toBeCloseTo(0.55 * WIDTH);
  });

  const strongest = Math.max(
    ...Array.from({ length: 101 }, (_, at) =>
      Math.max(...captureGlintsAt(at / 100, WIDTH).map(({ strength }) => strength)),
    ),
  );
  expect(strongest).toBeCloseTo(FLOURISH.strength, 1);
});

test('a camp captured by the player leaves its tile at the capture’s first stage, the player capturing, and its deal is what the capture opens', () => {
  const staged = endOfTurn(campHeldBy('player'));
  const capture = staged.find(({ stage }) => stage.kind === 'group' && stage.name === 'capture');
  if (capture === undefined || capture.stage.kind !== 'group') throw new Error('nothing captured');
  const group = capture.stage;
  const held = staged.filter(({ holder }) => holder === group);

  expect(held.map(({ stage }) => captureLeaving(stage, group))).toEqual([
    { tile: CAMP_TILE, by: 'player' },
    undefined,
  ]);
  expect(held.map(({ stage }) => opensCapture(stage, group))).toEqual([false, true]);
  expect(staged.flatMap(({ stage, holder }) => captureLeaving(stage, holder) ?? [])).toHaveLength(
    1,
  );
});

test('a camp captured by the neutral leaves as the neutral captures it and opens nothing', () => {
  const staged = endOfTurn(campHeldBy('neutral'));

  expect(staged.flatMap(({ stage, holder }) => captureLeaving(stage, holder) ?? [])).toEqual([
    { tile: CAMP_TILE, by: 'neutral' },
  ]);
  expect(staged.some(({ stage, holder }) => opensCapture(stage, holder))).toBe(false);
});

test('the neutral’s city captured by the player opens its deal, and captured by a prepared enemy leaves as the enemies capture it, opening nothing', () => {
  const byPlayer = endOfTurn(onTheNeutralCity());
  const byEnemies = endOfTurn(
    withUnits(besideTheNeutral(), [preparing(standing('enemy', NEUTRAL_TILE, { move: 0 }))]),
  );

  expect(byPlayer.flatMap(({ stage, holder }) => captureLeaving(stage, holder) ?? [])).toEqual([
    { tile: NEUTRAL_TILE, by: 'player' },
  ]);
  expect(
    byPlayer
      .filter(({ stage, holder }) => opensCapture(stage, holder))
      .map(({ stage }) => stage.name),
  ).toEqual(['dealt']);
  expect(byEnemies.flatMap(({ stage, holder }) => captureLeaving(stage, holder) ?? [])).toEqual([
    { tile: NEUTRAL_TILE, by: 'enemy' },
  ]);
  expect(byEnemies.some(({ stage, holder }) => opensCapture(stage, holder))).toBe(false);
});

test('the player’s city captured is the change ending the chronicle on it, the enemies capturing, and no other stage is a capture of it or a leaving', () => {
  const staged = endOfTurn(
    cityOf(['urban'], { tiles: field(2), units: [preparing(standing('enemy', CITY))] }),
  );

  expect(staged.flatMap(({ stage }) => cityCaptured(stage) ?? [])).toEqual([
    { tile: CITY, by: 'enemy' },
  ]);
  expect(staged.find(({ stage }) => cityCaptured(stage) !== undefined)?.stage.name).toBe('ended');
  expect(staged.some(({ stage, holder }) => captureLeaving(stage, holder) !== undefined)).toBe(
    false,
  );
});
