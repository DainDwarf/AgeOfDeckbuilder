import { describe, expect, it } from 'vitest';
import type { Box } from './design-space';
import {
  ARROW_PAST_THE_HOLE,
  arrowBetween,
  holeAbout,
  IN_FROM_THE_EDGE,
  LOWER_PART,
  OFF_THE_THING,
  panelBeside,
  shownAbout,
  UPPER_PART,
} from './tutorial-layout';

const SCREEN = { width: 1280, height: 720 };
const PANEL = { width: 300, height: 140 };

/** A thing of the test's own that wide and tall, its middle at that point. */
function thingAt(x: number, y: number, width = 100, height = 60): Box {
  return { x: x - width / 2, y: y - height / 2, width, height };
}

describe('a tutorial’s panel', () => {
  it('stands over a thing in the screen’s lower part and under one in its upper part, that far off it and centred on it', () => {
    const low = thingAt(640, LOWER_PART * SCREEN.height + 40);
    const over = panelBeside(low, PANEL, SCREEN);
    expect(over.y + PANEL.height).toBe(low.y - OFF_THE_THING);
    expect(over.x + PANEL.width / 2).toBe(640);

    const high = thingAt(640, UPPER_PART * SCREEN.height - 40);
    const under = panelBeside(high, PANEL, SCREEN);
    expect(under.y).toBe(high.y + high.height + OFF_THE_THING);
    expect(under.x + PANEL.width / 2).toBe(640);
  });

  it('stands on the side of the screen’s middle beside a thing between the two parts, centred on it', () => {
    const left = thingAt(200, SCREEN.height / 2);
    const right = thingAt(1080, SCREEN.height / 2);
    const beside = panelBeside(left, PANEL, SCREEN);
    const before = panelBeside(right, PANEL, SCREEN);

    expect(beside.x).toBe(left.x + left.width + OFF_THE_THING);
    expect(before.x + PANEL.width).toBe(right.x - OFF_THE_THING);
    expect(beside.y + PANEL.height / 2).toBe(SCREEN.height / 2);
  });

  it('is kept inside the screen, standing in from its edges', () => {
    const corner = panelBeside(thingAt(1240, 680, 60, 60), PANEL, SCREEN);
    expect(corner.x + PANEL.width).toBe(SCREEN.width - IN_FROM_THE_EDGE);

    const top = panelBeside(thingAt(20, 20, 40, 40), PANEL, SCREEN);
    expect(top.x).toBe(IN_FROM_THE_EDGE);
  });

  it('stands on the screen’s middle beside nothing', () => {
    expect(panelBeside(undefined, PANEL, SCREEN)).toEqual({
      x: (SCREEN.width - PANEL.width) / 2,
      y: (SCREEN.height - PANEL.height) / 2,
    });
  });
});

describe('a tutorial’s thing of several boxes', () => {
  it('stands about the parts of them the screen shows, one the screen shows nothing of left out', () => {
    const inside = thingAt(400, 300);
    const across = thingAt(1270, 360);
    const off = thingAt(-200, 360);
    expect(shownAbout([inside, across, off], SCREEN)).toEqual({
      x: inside.x,
      y: inside.y,
      width: SCREEN.width - inside.x,
      height: across.y + across.height - inside.y,
    });
  });

  it('stands nowhere where the screen shows none of them', () => {
    expect(shownAbout([thingAt(-200, 360), thingAt(640, 900)], SCREEN)).toBeUndefined();
  });
});

describe('a tutorial’s hole', () => {
  it('reaches a little past its thing on every side, its corners rounded no more than half its shorter side', () => {
    const thing = thingAt(640, 360);
    const { box, radius } = holeAbout(thing);
    const past = thing.x - box.x;

    expect(past).toBeGreaterThan(0);
    expect(box).toEqual({
      x: thing.x - past,
      y: thing.y - past,
      width: thing.width + 2 * past,
      height: thing.height + 2 * past,
    });
    expect(radius).toBeGreaterThan(0);
    expect(holeAbout(thingAt(640, 360, 100, 2)).radius).toBe((2 + 2 * past) / 2);
  });
});

describe('a tutorial’s arrow', () => {
  it('runs from the panel’s edge to a little outside the hole’s edge, both on the line between their middles', () => {
    const hole = holeAbout(thingAt(640, 600)).box;
    const panel = { ...PANEL, ...panelBeside(hole, PANEL, SCREEN) };
    const arrow = arrowBetween(panel, hole);
    if (arrow === undefined) throw new Error('no arrow runs from a panel standing off its hole');

    expect(arrow.from.x).toBeCloseTo(640);
    expect(arrow.from.y).toBeCloseTo(panel.y + panel.height);
    expect(arrow.to.x).toBeCloseTo(640);
    expect(arrow.to.y).toBeCloseTo(hole.y - ARROW_PAST_THE_HOLE);
  });

  it('is drawn nowhere where the panel touches or overlaps its hole', () => {
    const hole = { x: 600, y: 600, width: 80, height: 60 };
    expect(arrowBetween({ x: 500, y: 460, ...PANEL }, hole)).toBeUndefined();
    expect(arrowBetween({ x: 500, y: 480, ...PANEL }, hole)).toBeUndefined();
  });
});
