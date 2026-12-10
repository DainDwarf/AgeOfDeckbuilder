import { expect, type Page, test } from '@playwright/test';
import { CENTRE, neighbours, tileKey } from '../src/rules/map';
import type { Chronicle } from '../src/rules/state';
import type { Point } from '../src/ui/design-space';
import { colourOver, LOOK } from '../src/ui/look';
import { MARBLE_FILE, MARBLE_REPEAT } from '../src/ui/marble-picture';
import {
  DESIGN_WINDOW,
  dragBetween,
  drawnIn,
  drawnUnder,
  type Frame,
  mapOrder,
  onScreen,
  openCollection,
  openSaved,
  readings,
  resizedTo,
  rested,
  settledOn,
  watch,
} from './chronicle-screen';

const MIDDLE = `tile-${tileKey(CENTRE)}`;

/** How far a place on the map read off the page strays from where it stands, at the most, in pixels of the page. */
const STRAY = 1e-3;

/** A piece of the marble: where its first repeat stands from the middle tile and how wide one repeat stands, both in map units, the texture it draws, and where it stands on the page. */
type Piece = { from: { x: number; y: number }; span: number; texture: string; bounds: Frame };

/**
 * The marble's pieces drawn beyond the disc, the disc's shadow's pieces after them; where each tile
 * of the chronicle's disc stands on the page, and how far apart two neighbours stand there.
 */
async function beyondTheDisc(
  page: Page,
  chronicle: Chronicle,
): Promise<{ pieces: Piece[]; shadows: string[]; tiles: Map<string, Point>; apart: number }> {
  const drawn = await drawnIn(page, 'beyond-the-disc');
  const marbles = drawn.filter((name) => name.startsWith('map-marble-'));
  const shadows = drawn.filter((name) => name.startsWith('disc-shadow-'));
  expect(drawn).toEqual([...marbles, ...shadows]);
  const names = chronicle.tiles.map((tile) => `tile-${tileKey(tile)}`);
  const seen = await readings(page, [...marbles, ...names]);
  const middle = seen(MIDDLE).onScreen;
  const next = seen(`tile-${tileKey(neighbours(CENTRE)[0])}`).onScreen;
  const pieces = marbles.map((name) => {
    const { x, y, across } = seen(name).repeat;
    return {
      from: { x: (x - middle.x) / middle.unit, y: (y - middle.y) / middle.unit },
      span: across / middle.unit,
      texture: seen(name).texture,
      bounds: seen(name).boundsOnScreen,
    };
  });
  return {
    pieces,
    shadows,
    tiles: new Map(names.map((name) => [name, seen(name).onScreen])),
    apart: Math.hypot(next.x - middle.x, next.y - middle.y),
  };
}

/**
 * That the marble's pieces, one marble repeating from one place, stand under every point of the
 * window farther than a tile from every tile of the disc and under the middle of every tile of its
 * outer ring on the window.
 */
function expectMarbleBeyond(
  { pieces, tiles, apart }: Awaited<ReturnType<typeof beyondTheDisc>>,
  chronicle: Chronicle,
  window: { width: number; height: number },
): { x: number; y: number } {
  expect(pieces.length).toBeGreaterThan(0);
  const [first] = pieces;
  for (const piece of pieces) {
    expect(piece.texture).toBe(MARBLE_FILE.key);
    expect(piece.span).toBeCloseTo(MARBLE_REPEAT.chronicle, 1);
    expect(piece.from.x).toBeCloseTo(first.from.x, 1);
    expect(piece.from.y).toBeCloseTo(first.from.y, 1);
  }
  const under = ({ x, y }: Point): boolean =>
    pieces.some(
      ({ bounds }) =>
        x >= bounds.x - STRAY &&
        x <= bounds.x + bounds.width + STRAY &&
        y >= bounds.y - STRAY &&
        y <= bounds.y + bounds.height + STRAY,
    );
  const middles = [...tiles.values()];
  for (let x = 0; x <= window.width; x += 40) {
    for (let y = 0; y <= window.height; y += 40) {
      const beyond = middles.every((middle) => Math.hypot(x - middle.x, y - middle.y) > apart);
      if (beyond) expect(under({ x, y }), `the marble under ${x}, ${y}`).toBe(true);
    }
  }
  const keys = new Set(chronicle.tiles.map(tileKey));
  for (const tile of chronicle.tiles) {
    if (neighbours(tile).every((next) => keys.has(tileKey(next)))) continue;
    const middle = tiles.get(`tile-${tileKey(tile)}`);
    if (middle === undefined || middle.x < 0 || middle.y < 0) continue;
    if (middle.x > window.width || middle.y > window.height) continue;
    expect(under(middle), `the marble under ${tileKey(tile)}`).toBe(true);
  }
  return first.from;
}

/** Texels across the marble's texture as the game draws it, each beside the same texel of its file. */
function texelsWithFile(page: Page): Promise<{ drawn: number; file: number }[]> {
  return page.evaluate(async ({ key, file }) => {
    const drawn = window.game?.textures.get(key).getSourceImage() as HTMLCanvasElement | undefined;
    if (drawn === undefined) throw new Error(`no texture stands under ${key}`);
    const picture = new Image();
    picture.src = new URL(`assets/${file}`, document.baseURI).href;
    await picture.decode();
    const read = new OffscreenCanvas(picture.width, picture.height).getContext('2d', {
      willReadFrequently: true,
    });
    if (read === null) throw new Error('no canvas to read the file on');
    read.drawImage(picture, 0, 0);
    const texelOf = (context: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D) => {
      return (x: number, y: number): number => {
        const [r, g, b] = context.getImageData(x, y, 1, 1).data;
        return (r << 16) | (g << 8) | b;
      };
    };
    const drawnAt = texelOf(drawn.getContext('2d') as CanvasRenderingContext2D);
    const fileAt = texelOf(read);
    const steps = [0.1, 0.3, 0.5, 0.7, 0.9];
    return steps.flatMap((across) =>
      steps.map((down) => {
        const [x, y] = [Math.floor(across * drawn.width), Math.floor(down * drawn.height)];
        return { drawn: drawnAt(x, y), file: fileAt(x, y) };
      }),
    );
  }, MARBLE_FILE);
}

/** That each channel of a colour stands within `within` of the same channel of another. */
function expectChannelsWithin(colour: number, expected: number, within: number): void {
  for (const shift of [16, 8, 0]) {
    const [channel, wanted] = [(colour >> shift) & 0xff, (expected >> shift) & 0xff];
    expect(Math.abs(channel - wanted)).toBeLessThanOrEqual(within);
  }
}

test('the chronicle screen’s map stands on the marble beyond its disc, under its wash and the disc’s shadow, the marble fixed to the land through a wheel notch and a pan', async ({
  page,
}) => {
  const problems = watch(page);
  const chronicle = settledOn(1);
  await openSaved(page, chronicle);
  const window = page.viewportSize();
  if (window === null) throw new Error('the page has no viewport');

  const { groups } = await mapOrder(page, []);
  expect(groups.slice(0, 2).map(({ name }) => name)).toEqual(['beyond-the-disc', 'terrain']);
  const opened = await beyondTheDisc(page, chronicle);
  expect(opened.shadows.length).toBeGreaterThan(0);
  const from = expectMarbleBeyond(opened, chronicle, window);

  const middle = await onScreen(page, MIDDLE);
  await page.mouse.move(middle.x, middle.y);
  await page.mouse.wheel(0, -100);
  await rested(page);
  await dragBetween(page, middle, { x: middle.x - 150, y: middle.y + 70 });
  await rested(page);

  const moved = expectMarbleBeyond(await beyondTheDisc(page, chronicle), chronicle, window);
  expect(moved.x).toBeCloseTo(from.x, 1);
  expect(moved.y).toBeCloseTo(from.y, 1);

  expect(problems).toEqual([]);
});

test('the collection screen stands on the marble under its wash, both under the navbar and the panels, and on a window wider or taller than the design they reach the window’s edges, one repeat as wide as the marble’s grain there', async ({
  page,
}) => {
  const problems = watch(page);
  await page.setViewportSize(DESIGN_WINDOW);
  await openCollection(page);
  expect(
    await drawnUnder(page, [
      ['collection-marble', 'navbar-panel'],
      ['collection-marble', 'collection'],
    ]),
  ).toEqual([true, true]);
  for (const { drawn, file } of await texelsWithFile(page)) {
    expectChannelsWithin(drawn, colourOver(LOOK.scrim.colour, file, LOOK.marbleWash), 1);
  }

  for (const window of [
    { width: 1720, height: DESIGN_WINDOW.height },
    { width: DESIGN_WINDOW.width, height: 800 },
  ]) {
    await resizedTo(page, window);
    const seen = await readings(page, ['collection-marble', 'navbar']);
    const navbar = seen('navbar').boundsOnScreen;
    const marble = seen('collection-marble');
    const { x, y, width, height } = marble.boundsOnScreen;
    expect(x).toBeLessThanOrEqual(0);
    expect(y).toBeLessThanOrEqual(navbar.y + navbar.height);
    expect(x + width).toBeGreaterThanOrEqual(window.width);
    expect(y + height).toBeGreaterThanOrEqual(window.height);
    expect(marble.texture).toBe(MARBLE_FILE.key);
    expect(marble.repeat.across / marble.placeOnScreen.unit).toBeCloseTo(
      MARBLE_REPEAT.collection,
      1,
    );
  }

  expect(problems).toEqual([]);
});
