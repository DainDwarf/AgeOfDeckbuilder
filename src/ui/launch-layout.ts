/** What the launch screen computes before it draws: the choices it keeps, and where it lays its parts. */

import { type Campaign, type Choices, regionsReached } from '../rules/campaign';
import { ageOf, type Catalogue } from '../rules/catalogue';
import type { Box } from './design-space';
import type { Point } from './stack';

/**
 * The choices with another age selected: the region kept where that age holds one of its name, and
 * the first region of that age the campaign has reached where it does not.
 */
export function withAge(
  catalogue: Catalogue,
  campaign: Campaign,
  choices: Choices,
  age: string,
): Choices {
  const region = Object.hasOwn(ageOf(catalogue, age).regions, choices.region)
    ? choices.region
    : regionsReached(catalogue, campaign, age)[0];
  return { ...choices, age, region };
}

/**
 * A painting: how many pixels wide and tall it is, and the share of the width that does not fit cut
 * off its left and of the height its top.
 */
export type Painted = {
  readonly width: number;
  readonly height: number;
  readonly cutOffLeft: number;
  readonly cutOffTop: number;
};

/**
 * Where a painting stands to cover the room: as small as covers it, of the width that does not fit
 * its share cut off the left and the rest off the right, and of the height its share cut off the top
 * and the rest off the foot.
 */
export function paintingLaid({ width, height, cutOffLeft, cutOffTop }: Painted, room: Box): Box {
  const scale = Math.max(room.width / width, room.height / height);
  const across = width * scale;
  const tall = height * scale;
  return {
    x: room.x - cutOffLeft * (across - room.width),
    y: room.y - cutOffTop * (tall - room.height),
    width: across,
    height: tall,
  };
}

/** Where the three choices stand across the room, and the panel at its right. */
export const CHOICES = { left: 24, right: 852 } as const;
export const PANEL_BOX: Box = { x: 876, y: 60, width: 392, height: 648 };

/** The region's picture at the panel's head: where it stands, and how far its corners are rounded. */
export const PANEL_PICTURE = { x: 892, y: 76, width: 360, height: 168, radius: 4 } as const;

/** How tall the time arrow stands, how far its point reaches past a segment, and how far the selected one grows above and below. */
export const ARROW = { height: 64, notch: 0.4 * 64, growth: 0.14 * 64 } as const;

/** How wide a region's round stands, and how much larger the selected one. */
export const ROUND_SIZE = 128;
export const ROUND_GROWTH = 1.15;

/**
 * Where the first band starts, how tall a band's head stands over its body, how far under the band's
 * top its word's middle stands, and how far apart two bands stand.
 */
const BANDS_TOP = 62;
const HEAD = 26;
const WORD_DOWN = 11;
const BAND_GAP = 14;

/** How far under its band's head a round's box starts, as a share of the round. */
const ROUND_DROP = 0.075;

/** How far under the grown round's foot a region's name stands, and the room the band keeps for it. */
const NAME_UNDER = 16;
const NAME_ROOM = 30;

/** How far right the first grown round's box starts, and how far apart two rounds' middles stand. */
const FIRST_ROUND = 30;
const ROUNDS_APART = 181;

/** How far right the first pile starts, how far apart two piles start, and how far the raised one stands under the band's head. */
const FIRST_PILE = 30;
const PILES_APART = 190;
const OVER_PILE = 6;

/** How far a selected pile stands raised over the others. */
export const PILE_LIFT = 10;

const ARROW_BODY = ARROW.height + 2 * ARROW.growth;
const REGION_BODY = ROUND_SIZE * ROUND_GROWTH + NAME_ROOM;
const REGION_BAND = BANDS_TOP + HEAD + ARROW_BODY + BAND_GAP;
const CIVILIZATION_BAND = REGION_BAND + HEAD + REGION_BODY + BAND_GAP;

/** Where each band's word stands, its middle, and where the parts of its body stand. */
export const BANDS = {
  ageWord: BANDS_TOP + WORD_DOWN,
  arrowTop: BANDS_TOP + HEAD + ARROW.growth,
  regionWord: REGION_BAND + WORD_DOWN,
  roundMiddle: REGION_BAND + HEAD + ROUND_SIZE * ROUND_DROP + ROUND_SIZE / 2,
  regionName: REGION_BAND + HEAD + ROUND_SIZE * ROUND_GROWTH + NAME_UNDER,
  civilizationWord: CIVILIZATION_BAND + WORD_DOWN,
  pileTop: CIVILIZATION_BAND + HEAD + OVER_PILE + PILE_LIFT,
} as const;

/** Where the round of the region at that place in the row stands, its middle. */
export function roundAt(at: number): number {
  return FIRST_ROUND + (ROUND_SIZE * ROUND_GROWTH) / 2 + at * ROUNDS_APART;
}

/** Where the pile at that place in the row starts. */
export function pileAt(at: number): number {
  return FIRST_PILE + at * PILES_APART;
}

/**
 * The corners of the time arrow's segment at that place among `count`, clockwise from its top left,
 * grown or not: its point reaching right, and a notch cut in its left side where a segment stands
 * before it.
 */
export function segmentOf(at: number, count: number, grown: boolean): Point[] {
  const { height, notch, growth } = ARROW;
  const each = (CHOICES.right - CHOICES.left - notch) / count;
  const from = CHOICES.left + at * each;
  const to = from + each;
  const grow = grown ? growth : 0;
  const top = BANDS.arrowTop - grow;
  const bottom = BANDS.arrowTop + height + grow;
  const middle = BANDS.arrowTop + height / 2;
  return [
    { x: from, y: top },
    { x: to, y: top },
    { x: to + notch, y: middle },
    { x: to, y: bottom },
    { x: from, y: bottom },
    ...(at > 0 ? [{ x: from + notch, y: middle }] : []),
  ];
}

/** The box round a segment's corners. */
export function boxRound(corners: readonly Point[]): Box {
  const xs = corners.map(({ x }) => x);
  const ys = corners.map(({ y }) => y);
  const x = Math.min(...xs);
  const y = Math.min(...ys);
  return { x, y, width: Math.max(...xs) - x, height: Math.max(...ys) - y };
}
