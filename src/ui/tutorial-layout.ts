import type { Box, Point } from './design-space';
import type { Hole } from './pointer';

/** How far a hole reaches past its thing's box on every side, and the radius its corners take at most. */
const HOLE_PAST = 3;
const HOLE_RADIUS = 8;

/** How far a tutorial's panel stands off its thing, and in from the screen's edges at the least. */
export const OFF_THE_THING = 36;
export const IN_FROM_THE_EDGE = 12;

/**
 * The share of the screen's height a thing's middle stands below to stand in the screen's lower part,
 * and above to stand in its upper part.
 */
export const LOWER_PART = 0.62;
export const UPPER_PART = 0.38;

/** How far outside its hole an arrow ends. */
export const ARROW_PAST_THE_HOLE = 3;

type Size = { readonly width: number; readonly height: number };

function middleOf({ x, y, width, height }: Box): Point {
  return { x: x + width / 2, y: y + height / 2 };
}

function grown({ x, y, width, height }: Box, by: number): Box {
  return { x: x - by, y: y - by, width: width + 2 * by, height: height + 2 * by };
}

/**
 * A thing made of several boxes, as far as the screen shows it: the box about the parts of them the
 * screen shows; nothing where it shows none of them.
 */
export function shownAbout(boxes: readonly Box[], screen: Size): Box | undefined {
  const shown = boxes.flatMap(({ x, y, width, height }) => {
    const cut = {
      left: Math.max(x, 0),
      top: Math.max(y, 0),
      right: Math.min(x + width, screen.width),
      bottom: Math.min(y + height, screen.height),
    };
    return cut.right > cut.left && cut.bottom > cut.top ? [cut] : [];
  });
  if (shown.length === 0) return undefined;
  const left = Math.min(...shown.map((cut) => cut.left));
  const top = Math.min(...shown.map((cut) => cut.top));
  const right = Math.max(...shown.map((cut) => cut.right));
  const bottom = Math.max(...shown.map((cut) => cut.bottom));
  return { x: left, y: top, width: right - left, height: bottom - top };
}

/** The hole a scrim is cut with about a thing: a little larger than its box, its corners rounded. */
export function holeAbout(thing: Box): Hole {
  const box = grown(thing, HOLE_PAST);
  return { box, radius: Math.min(HOLE_RADIUS, box.width / 2, box.height / 2) };
}

/**
 * Where a panel that large stands off the thing, its top left corner: over a thing in the screen's
 * lower part, under one in its upper part, and on the side of the screen's middle otherwise, centred
 * on the thing along the other way, and kept inside the screen. With no thing, on the screen's middle.
 */
export function panelBeside(thing: Box | undefined, panel: Size, screen: Size): Point {
  if (thing === undefined) {
    return { x: (screen.width - panel.width) / 2, y: (screen.height - panel.height) / 2 };
  }
  const middle = middleOf(thing);
  let x = middle.x - panel.width / 2;
  let y = middle.y - panel.height / 2;
  if (middle.y > LOWER_PART * screen.height) y = thing.y - OFF_THE_THING - panel.height;
  else if (middle.y < UPPER_PART * screen.height) y = thing.y + thing.height + OFF_THE_THING;
  else if (middle.x > screen.width / 2) x = thing.x - OFF_THE_THING - panel.width;
  else x = thing.x + thing.width + OFF_THE_THING;
  const kept = (at: number, size: number, room: number): number =>
    Math.min(Math.max(at, IN_FROM_THE_EDGE), room - IN_FROM_THE_EDGE - size);
  return { x: kept(x, panel.width, screen.width), y: kept(y, panel.height, screen.height) };
}

/** The point of the box's edge on the way from its middle toward the point. */
function edgeToward(box: Box, to: Point): Point {
  const middle = middleOf(box);
  const dx = to.x - middle.x;
  const dy = to.y - middle.y;
  const share = Math.min(
    dx === 0 ? Number.POSITIVE_INFINITY : box.width / 2 / Math.abs(dx),
    dy === 0 ? Number.POSITIVE_INFINITY : box.height / 2 / Math.abs(dy),
  );
  return { x: middle.x + dx * share, y: middle.y + dy * share };
}

/** Whether two boxes touch or overlap. */
function meet(one: Box, other: Box): boolean {
  return (
    one.x <= other.x + other.width &&
    other.x <= one.x + one.width &&
    one.y <= other.y + other.height &&
    other.y <= one.y + one.height
  );
}

/** An arrow's two ends: where it leaves the panel, and where its head's tip stands. */
export type Arrow = { readonly from: Point; readonly to: Point };

/**
 * The arrow from a panel to its hole: from the panel's edge to a little outside the hole's edge, both
 * on the line between their middles; none where the panel and the hole, or that little outside it,
 * touch or overlap.
 */
export function arrowBetween(panel: Box, hole: Box): Arrow | undefined {
  const target = grown(hole, ARROW_PAST_THE_HOLE);
  if (meet(panel, target)) return undefined;
  return {
    from: edgeToward(panel, middleOf(target)),
    to: edgeToward(target, middleOf(panel)),
  };
}
