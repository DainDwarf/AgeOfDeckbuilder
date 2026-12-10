import Phaser from 'phaser';
import { CENTRE, cornersOf, neighbours, type TileCoords, tileKey } from '../rules/map';
import type { Faction } from '../rules/units';
import {
  borderLoops,
  type Curved,
  type EdgePiece,
  edgeLoops,
  edgePieces,
  lineAlong,
  type Stretch,
} from './border-loops';
import { EASE } from './card-motion';
import type { Box, Point } from './design-space';
import { beyondBoxes, boxNear, insideBoxes } from './disc-inside';
import { cssWash, LOOK } from './look';
import { fadedReach, paintFaded, sceneCanvas, tracedPolygon } from './map-fade';
import { cornerAt, darkened, FACTION_COLOURS, fogDark, hexagonOn, positionOf } from './map-marks';
import { PAINTING_CHANGE } from './map-walk';
import { TILE_SIZE } from './marks';
import { blankCanvas, mipmappedSide } from './sheet';

/** How wide a border's line is, and how deep its band fades inside it. */
const LINE = 1.5;
const BAND_DEPTH = 7;

/** How wide the reach's line is, and how deep its band fades inside it. */
const REACH_LINE = 1;
const REACH_DEPTH = 5;

/** How wide the hex grid's line is, and the dark edge under it. */
const HEX_GRID_LINE = 1.5;
const HEX_GRID_EDGE = 3;

/** How many segments each curved stretch of a line is drawn as. */
const STRETCH_SEGMENTS = 8;

/** How far past its hexagon a tile's share of the band is kept, so no seam shows where the fog meets the sight. */
const SEAM = 0.5;

const BAND_KEY = 'border-band';
const GIVING_WAY_KEY = 'border-giving-way';
const REACH_KEY = 'reach-band';
const CLAIM_KEY = 'claim-band';
const DISC_SHADOW_KEY = 'disc-shadow';

/** A tile the map draws wearing a border, and whether it draws it in fog. */
export type WornAsDrawn = { readonly tile: TileCoords; readonly inFog: boolean };

/** Each faction's tiles as the map draws them wearing its border. */
type Worn = Readonly<Record<Faction, readonly WornAsDrawn[]>>;

/**
 * The tiles a border gives way round, entering it or leaving it, and how long it waits at the
 * designed speed before it gives way.
 */
export type GivingWay = { readonly tiles: readonly TileCoords[]; readonly delay: number };

export type BorderView = {
  /**
   * Each faction's border around the tiles the map draws wearing it: each city's round the tiles it
   * holds, the enemies' round their camps; drawn again only where those changed, giving way from
   * the one last drawn round the tiles `givingWay` names, and standing at once without it.
   */
  paint(worn: Worn, givingWay?: GivingWay): void;
  /** The border standing whole on what it gives way to, where it does. */
  whole(): void;
};

/** The tiles a unit's reach lights, its landings and its steps, and the tile it stands on. */
export type Reach = { readonly own: TileCoords; readonly lit: readonly TileCoords[] };

export type ReachView = {
  /** The region of the tiles a unit's reach lights and its own tile, carrying the lit tiles' keys; hidden where it lights none. */
  paint(reach: Reach | undefined): void;
};

/** The tiles a city holds and the tiles it may claim. */
export type Claiming = {
  readonly held: readonly TileCoords[];
  readonly claimable: readonly TileCoords[];
};

export type ClaimMarksView = {
  /** The claim marks, carrying the claimable tiles' keys; hidden where none may be claimed. */
  paint(claiming: Claiming | undefined): void;
};

export type HexGridView = {
  /**
   * The hex grid's line on every edge, darkened by the fog where no tile along the edge is among
   * these, by key; drawn again only where that changed.
   */
  paint(inSight: ReadonlySet<string>): void;
};

function traced(context: CanvasRenderingContext2D, stretch: Stretch): void {
  switch (stretch.kind) {
    case 'straight':
      context.lineTo(stretch.to.x, stretch.to.y);
      return;
    case 'curved':
      context.quadraticCurveTo(stretch.control.x, stretch.control.y, stretch.to.x, stretch.to.y);
      return;
  }
  const unlisted: never = stretch;
  throw new Error(`no stretch runs ${JSON.stringify(unlisted)}`);
}

function tracedLoops(context: CanvasRenderingContext2D, loops: readonly Stretch[][]): void {
  for (const loop of loops) {
    context.moveTo(loop[0].from.x, loop[0].from.y);
    for (const stretch of loop) traced(context, stretch);
    context.closePath();
  }
}

/** Tiles a band is painted over, and the colour it is painted in there. */
type BandShare = { readonly tiles: readonly TileCoords[]; readonly colour: number };

/** A band: these loops faded inward, over each share's tiles in that share's colour. */
function paintBand(
  context: CanvasRenderingContext2D,
  loops: readonly Stretch[][],
  shares: readonly BandShare[],
): void {
  for (const { tiles, colour } of shares) {
    if (tiles.length === 0) continue;
    context.save();
    context.beginPath();
    for (const tile of tiles) tracedPolygon(context, hexagonOn(tile, TILE_SIZE + SEAM));
    context.clip();
    paintFaded(context, (on) => tracedLoops(on, loops), colour, LOOK.borderBand, BAND_DEPTH);
    context.restore();
  }
}

const vector = ({ x, y }: Point): Phaser.Math.Vector2 => new Phaser.Math.Vector2(x, y);

/** The points a curved stretch is drawn through: each of the curve's moved `by` along its normal, onto its tile's side. */
function movedOntoTile({ tile, from, control, to }: Curved, by: number): Phaser.Math.Vector2[] {
  const curve = new Phaser.Curves.QuadraticBezier(vector(from), vector(control), vector(to));
  const normalAt = (t: number): Phaser.Math.Vector2 => curve.getTangent(t).normalizeRightHand();
  // The tile's middle picks the side alone: the lattice is squashed, so the way to it is no normal.
  const towardTile = vector(positionOf(tile)).subtract(curve.getPoint(0.5));
  const side = Math.sign(normalAt(0.5).dot(towardTile));
  return curve.getPoints(STRETCH_SEGMENTS).map((point, at) =>
    normalAt(at / STRETCH_SEGMENTS)
      .scale(side * by)
      .add(point),
  );
}

/** A stretch stroked: a straight one on its edge, a curved one half the line's width onto its tile's side. */
function stroked(line: Phaser.GameObjects.Graphics, stretch: Stretch, width: number): void {
  switch (stretch.kind) {
    case 'straight':
      line.lineBetween(stretch.from.x, stretch.from.y, stretch.to.x, stretch.to.y);
      return;
    case 'curved':
      line.strokePoints(movedOntoTile(stretch, width / 2));
      return;
  }
  const unlisted: never = stretch;
  throw new Error(`no stretch runs ${JSON.stringify(unlisted)}`);
}

/** A stretch of a line, and the colour it is stroked in. */
type Stroked = { readonly stretch: Stretch; readonly colour: number };

/** A line along these stretches, that wide, each stretch stroked in its own colour at that strength. */
function paintLine(
  line: Phaser.GameObjects.Graphics,
  stretches: readonly Stroked[],
  width: number,
  strength: number,
): void {
  line.clear();
  for (const { stretch, colour } of stretches) {
    // One `lineStyle` per stretch: `borderColours` in `e2e/chronicle-screen.ts` counts them.
    line.lineStyle(width, colour, strength);
    stroked(line, stretch, width);
  }
  line.setVisible(stretches.length > 0);
}

// A Graphics strokes 2 units wide or less with neither joins nor caps (docs/PHASER.md), and below
// full strength two strokes over one point stand stronger than one: each edge's piece is filled.
/** An edge's piece filled, in triangles fanned from its first point. */
function filledPiece(graphics: Phaser.GameObjects.Graphics, { points }: EdgePiece): void {
  const [from, ...rest] = points;
  for (let at = 1; at < rest.length; at++) {
    const [one, other] = [rest[at - 1], rest[at]];
    graphics.fillTriangle(from.x, from.y, one.x, one.y, other.x, other.y);
  }
}

/**
 * The hex grid on the map's own surface, on this layer, along every edge of these tiles: the dark
 * edge, the same on every edge, and over it the line.
 */
export function createHexGrid(
  scene: Phaser.Scene,
  on: Phaser.GameObjects.Layer,
  tiles: readonly TileCoords[],
): HexGridView {
  const edge = scene.add.graphics().fillStyle(LOOK.mapOutline, LOOK.hexGridEdge);
  for (const piece of edgePieces(tiles, cornerAt, HEX_GRID_EDGE)) filledPiece(edge, piece);
  const line = scene.add.graphics();
  on.add([edge, line]);
  const pieces = edgePieces(tiles, cornerAt, HEX_GRID_LINE).map((piece) => ({
    piece,
    keys: piece.tiles.map(tileKey),
  }));

  /** What the line was last drawn from: whether each piece's edge has a tile in sight along it. */
  let drawnFrom: string | undefined;

  return {
    paint(inSight): void {
      const lit = pieces.map(({ keys }) => keys.some((key) => inSight.has(key)));
      const from = lit.map((one) => (one ? '1' : '0')).join('');
      if (from === drawnFrom) return;
      drawnFrom = from;
      line.clear();
      pieces.forEach(({ piece }, at) => {
        line.fillStyle(darkened(LOOK.selected, fogDark(!lit[at])), LOOK.hexGridLine);
        filledPiece(line, piece);
      });
    },
  };
}

/**
 * The shadow the disc these tiles make falls round its rim, every tile's hexagon casting it, painted
 * once on a canvas of its own at a pixel to the unit and standing on the map's own surface; the disc
 * itself is not painted, and the shadow is drawn beyond the boxes `inside` only.
 */
export function createDiscShadow(
  scene: Phaser.Scene,
  tiles: readonly TileCoords[],
  inside: readonly Box[],
): Phaser.GameObjects.Image[] {
  const { blur, fall, laid } = LOOK.discShadow;
  const hexagons = tiles.map((tile) => hexagonOn(tile, TILE_SIZE));
  const corners = hexagons.flat();
  const xs = corners.map(({ x }) => x);
  const ys = corners.map(({ y }) => y);
  const room = 2 * blur;
  const origin = { x: Math.floor(Math.min(...xs)) - room, y: Math.floor(Math.min(...ys)) - room };
  const width = Math.ceil(Math.max(...xs)) + room - origin.x;
  const height = Math.ceil(Math.max(...ys)) + fall + room - origin.y;
  const texture = sceneCanvas(scene, DISC_SHADOW_KEY, width, height);
  const context = texture.getContext();
  // A shadow's offset is not transformed: the disc is traced a canvas's width off it, its shadow cast back on.
  const away = texture.width;
  context.setTransform(1, 0, 0, 1, -origin.x - away, -origin.y);
  context.shadowColor = cssWash(LOOK.discShadow);
  context.shadowBlur = blur;
  context.shadowOffsetX = away;
  context.shadowOffsetY = fall;
  context.beginPath();
  for (const hexagon of hexagons) tracedPolygon(context, hexagon);
  for (let lay = 0; lay < laid; lay++) context.fill();
  texture.refresh();
  const unmipped = (): void => {
    texture.setFilter(Phaser.Textures.FilterMode.LINEAR);
  };
  unmipped();
  // A restored context makes the texture anew with its mipmaps (docs/PHASER.md).
  scene.renderer.on(Phaser.Renderer.Events.RESTORE_WEBGL, unmipped);
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
    scene.renderer.off(Phaser.Renderer.Events.RESTORE_WEBGL, unmipped);
  });
  const painted = { x: origin.x, y: origin.y, width, height };
  return beyondBoxes(painted, inside)
    .flatMap((piece) => boxNear(piece, hexagons, room) ?? [])
    .filter((piece) => piece.height > 0)
    .map(({ x, y, width: across, height: down }, index) =>
      scene.add
        .image(origin.x, origin.y, DISC_SHADOW_KEY)
        .setOrigin(0, 0)
        .setCrop(x - origin.x, y - origin.y, across, down)
        .setName(`disc-shadow-${index}`),
    );
}

/** Boxes over the inside of the disc these tiles make: over the hexagons of its tiles whose six neighbours are all of it. */
export function discInside(tiles: readonly TileCoords[]): Box[] {
  const keys = new Set(tiles.map(tileKey));
  return insideBoxes(
    tiles
      .filter((tile) => neighbours(tile).every((next) => keys.has(tileKey(next))))
      .map((tile) => hexagonOn(tile, TILE_SIZE)),
  );
}

/** Every point a stretch is traced through, a curved one's control among them. */
function pointsOn(stretch: Stretch): Point[] {
  switch (stretch.kind) {
    case 'straight':
      return [stretch.from, stretch.to];
    case 'curved':
      return [stretch.from, stretch.control, stretch.to];
  }
  const unlisted: never = stretch;
  throw new Error(`no stretch runs ${JSON.stringify(unlisted)}`);
}

/** A box of a canvas's pixels, from its left and top edges to its right and bottom ones. */
type Cut = {
  readonly left: number;
  readonly top: number;
  readonly right: number;
  readonly bottom: number;
};

// Drawn small, a canvas is read through its mipmaps, whose level-n texel spans 2^n pixels from a
// multiple of 2^n: on a cut snapped out to 16 no texel up to level 4 straddles an edge, which the
// map's least zoom reaches on a window down to about 110 by 60.
const TEXEL = 16;

/** The box round these points of a canvas that side, snapped out to `TEXEL` and `beyond` more, kept inside it. */
function snappedCut(points: readonly Point[], side: number, beyond: number): Cut {
  const xs = points.map(({ x }) => x);
  const ys = points.map(({ y }) => y);
  return {
    left: Math.max(0, TEXEL * Math.floor(Math.min(...xs) / TEXEL) - beyond),
    top: Math.max(0, TEXEL * Math.floor(Math.min(...ys) / TEXEL) - beyond),
    right: Math.min(side, TEXEL * Math.ceil(Math.max(...xs) / TEXEL) + beyond),
    bottom: Math.min(side, TEXEL * Math.ceil(Math.max(...ys) / TEXEL) + beyond),
  };
}

/** An image cut to that box of its frame; whether the box holds anything. */
function cutTo(image: Phaser.GameObjects.Image, { left, top, right, bottom }: Cut): boolean {
  const [width, height] = [Math.max(0, right - left), Math.max(0, bottom - top)];
  image.setCrop(left, top, width, height);
  return width > 0 && height > 0;
}

/** A canvas over the disc: its image, where its top left pixel stands on the map's own surface, and its side. */
type DiscCanvas = {
  readonly image: Phaser.GameObjects.Image;
  readonly origin: Point;
  readonly side: number;
  /** Clears it, hands `draw` its context set to paint on the map's own surface, and answers the box round the loops handed. */
  paint(loops: readonly Stretch[][], draw: (context: CanvasRenderingContext2D) => void): Cut;
};

/**
 * A canvas over the disc these tiles make, painted at a pixel to the unit, its image standing over
 * the disc and cut by `paint` to the box round the loops handed, inside which `draw` paints all it
 * paints.
 */
function discCanvas(scene: Phaser.Scene, key: string, tiles: readonly TileCoords[]): DiscCanvas {
  const corners = tiles.flatMap(cornersOf).map(cornerAt);
  const xs = corners.map(({ x }) => x);
  const ys = corners.map(({ y }) => y);
  const middle = {
    x: (Math.min(...xs) + Math.max(...xs)) / 2,
    y: (Math.min(...ys) + Math.max(...ys)) / 2,
  };
  const span = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys));
  const texture = sceneCanvas(scene, key, span);
  const side = texture.width;
  const origin = { x: middle.x - side / 2, y: middle.y - side / 2 };
  const context = texture.getContext();
  const image = scene.add.image(middle.x, middle.y, key);
  return {
    image,
    origin,
    side,
    paint(loops, draw) {
      context.setTransform(1, 0, 0, 1, 0, 0);
      context.clearRect(0, 0, side, side);
      context.setTransform(1, 0, 0, 1, -origin.x, -origin.y);
      draw(context);
      texture.refresh();
      const points = loops.flat().flatMap(pointsOn);
      const cut = snappedCut(
        points.map(({ x, y }) => ({ x: x - origin.x, y: y - origin.y })),
        side,
        TEXEL,
      );
      cutTo(image, cut);
      return cut;
    },
  };
}

/** How high each faction's border is painted: the enemies' over both cities'. */
const RISE: Record<Faction, number> = { player: 0, neutral: 0, enemy: 1 };

/** Every faction, in the order its border is painted. */
const WEARERS = (Object.keys(RISE) as Faction[]).sort((one, other) => RISE[one] - RISE[other]);

/** The loops a faction's border runs round its tiles: a city's rounding every corner, the enemies' straight. */
function loopsOf(whose: Faction, tiles: readonly TileCoords[]): Stretch[][] {
  switch (whose) {
    case 'player':
    case 'neutral':
      return borderLoops(tiles, cornerAt).map((loop) => loop.flat());
    case 'enemy':
      return edgeLoops(tiles, cornerAt);
  }
}

/** The stretches of a faction's line as drawn, each keyed by where it runs and its colour. */
type LineDrawn = readonly (Stroked & { readonly key: string })[];

/** A border as drawn: what it was drawn from, each faction's tiles worn, and its loops and line. */
type Drawing = {
  readonly from: string;
  readonly worn: Worn;
  readonly loops: Readonly<Record<Faction, Stretch[][]>>;
  readonly lines: Readonly<Record<Faction, LineDrawn>>;
};

/** What a border is drawn from: each faction's tiles as the map draws them. */
function drawnFrom(worn: Worn): string {
  return WEARERS.map((whose) =>
    worn[whose].map(({ tile, inFog }) => `${tileKey(tile)}${inFog ? '~' : ''}`).join(' '),
  ).join('|');
}

/** Each faction's border round its tiles, a stretch of its line darkened where its tile is in fog. */
function drawingOf(from: string, worn: Worn): Drawing {
  const loops = Object.fromEntries(
    WEARERS.map((whose) => [
      whose,
      loopsOf(
        whose,
        worn[whose].map(({ tile }) => tile),
      ),
    ]),
  ) as Record<Faction, Stretch[][]>;
  const lines = Object.fromEntries(
    WEARERS.map((whose): [Faction, LineDrawn] => {
      const fogged = new Set(
        worn[whose].filter(({ inFog }) => inFog).map(({ tile }) => tileKey(tile)),
      );
      const line = loops[whose].flat().map((stretch) => {
        const inFog = fogged.has(tileKey(stretch.tile));
        const colour = darkened(FACTION_COLOURS[whose], fogDark(inFog));
        const runs = pointsOn(stretch).map(({ x, y }) => `${x},${y}`);
        return { stretch, colour, key: [...runs, colour].join(' ') };
      });
      return [whose, line];
    }),
  ) as Record<Faction, LineDrawn>;
  return { from, worn, loops, lines };
}

/** Every faction's band of a border, darkened over its tiles in fog. */
function paintBands(context: CanvasRenderingContext2D, { worn, loops }: Drawing): void {
  for (const whose of WEARERS) {
    paintBand(
      context,
      loops[whose],
      [false, true].map((inFog) => ({
        tiles: worn[whose].filter((drawn) => drawn.inFog === inFog).map(({ tile }) => tile),
        colour: darkened(FACTION_COLOURS[whose], fogDark(inFog)),
      })),
    );
  }
}

/** The stretches of a line that another line runs too, and those it alone runs. */
function sharedWith(line: LineDrawn, other: LineDrawn): { both: LineDrawn; alone: LineDrawn } {
  const runs = new Set(other.map(({ key }) => key));
  return {
    both: line.filter(({ key }) => runs.has(key)),
    alone: line.filter(({ key }) => !runs.has(key)),
  };
}

/** The four parts of a cut outside another: above it, below it, left of it and right of it. */
function cutAround(whole: Cut, hole: Cut): Cut[] {
  const kept = (at: number, from: number, to: number): number => Math.min(Math.max(at, from), to);
  const top = kept(hole.top, whole.top, whole.bottom);
  const bottom = kept(hole.bottom, whole.top, whole.bottom);
  const left = kept(hole.left, whole.left, whole.right);
  const right = kept(hole.right, whole.left, whole.right);
  return [
    { ...whole, bottom: top },
    { ...whole, top: bottom },
    { left: whole.left, top, right: left, bottom },
    { left: right, top, right: whole.right, bottom },
  ];
}

/** How far past the box it shows the band giving way is painted, so its texels along the box's edges read what lies past them. */
const GIVING_WAY_BEYOND = TEXEL;

/**
 * The corners of the box on the map's own surface that tiles entering or leaving a border may change
 * the band in: round them and the tiles beside them, out to the band's reach. A held tile gives sight
 * to itself alone (`src/rules/sight.ts`), so the claim changes the fog on no tile beyond them.
 */
function changedRound(tiles: readonly TileCoords[]): [Point, Point] {
  const points = tiles
    .flatMap((tile) => [tile, ...neighbours(tile)])
    .flatMap((one) => hexagonOn(one, TILE_SIZE + SEAM));
  const xs = points.map(({ x }) => x);
  const ys = points.map(({ y }) => y);
  const reach = fadedReach(BAND_DEPTH);
  return [
    { x: Math.min(...xs) - reach, y: Math.min(...ys) - reach },
    { x: Math.max(...xs) + reach, y: Math.max(...ys) + reach },
  ];
}

/** The side of the canvas a band giving way inside a box that wide and tall is painted on. */
function givingWaySide(width: number, height: number): number {
  return mipmappedSide(Math.max(width, height) + 2 * (TEXEL + GIVING_WAY_BEYOND));
}

/** A canvas a band giving way is mixed on, and the two it mixes, all that side. */
type GivingWayCanvas = {
  readonly key: string;
  readonly side: number;
  readonly texture: Phaser.Textures.CanvasTexture;
  readonly wore: CanvasRenderingContext2D;
  readonly takes: CanvasRenderingContext2D;
};

/**
 * The band giving way inside a box of its canvas, on a canvas of its own at a pixel to the unit: the
 * band it wore and the one it takes each painted once, and the two mixed at each step of the change.
 * The canvas holds a tile's change; a box past it is painted on a larger one, made at its first.
 */
function bandGivingWay(
  scene: Phaser.Scene,
  band: DiscCanvas,
): {
  readonly image: Phaser.GameObjects.Image;
  /** The box of the band's canvas giving way as these tiles enter or leave a border. */
  boxFor(tiles: readonly TileCoords[]): Cut;
  /** The band each drawing paints, over that box and past it, its image standing over the box. */
  paint(was: Drawing, is: Drawing, box: Cut): void;
  /** The two mixed, the one it takes making up that share of it. */
  mixed(share: number): void;
} {
  const canvases = new Map<number, GivingWayCanvas>();
  const canvasOf = (side: number): GivingWayCanvas => {
    const made = canvases.get(side);
    if (made !== undefined) return made;
    const key = `${GIVING_WAY_KEY}-${side}`;
    const texture = sceneCanvas(scene, key, side);
    const [wore, takes] = [blankCanvas(side, side), blankCanvas(side, side)];
    const canvas = { key, side, texture, wore, takes };
    canvases.set(side, canvas);
    return canvas;
  };
  const [low, high] = changedRound([CENTRE]);
  const least = givingWaySide(high.x - low.x, high.y - low.y);
  let mixing = canvasOf(least);
  const image = scene.add.image(0, 0, mixing.key).setVisible(false);
  const { origin } = band;
  return {
    image,
    boxFor(tiles) {
      const corners = changedRound(tiles).map(({ x, y }) => ({ x: x - origin.x, y: y - origin.y }));
      return snappedCut(corners, band.side, 0);
    },
    paint(was, is, box) {
      const fits = canvasOf(
        Math.max(least, givingWaySide(box.right - box.left, box.bottom - box.top)),
      );
      if (fits !== mixing) {
        mixing = fits;
        image.setTexture(mixing.key);
      }
      const { side, wore, takes } = mixing;
      const at = {
        x: origin.x + box.left - GIVING_WAY_BEYOND,
        y: origin.y + box.top - GIVING_WAY_BEYOND,
      };
      for (const [on, drawing] of [
        [wore, was],
        [takes, is],
      ] as const) {
        on.setTransform(1, 0, 0, 1, 0, 0);
        on.clearRect(0, 0, side, side);
        on.setTransform(1, 0, 0, 1, -at.x, -at.y);
        paintBands(on, drawing);
      }
      image.setPosition(at.x + side / 2, at.y + side / 2);
      const shown = cutTo(image, {
        left: GIVING_WAY_BEYOND,
        top: GIVING_WAY_BEYOND,
        right: GIVING_WAY_BEYOND + box.right - box.left,
        bottom: GIVING_WAY_BEYOND + box.bottom - box.top,
      });
      image.setVisible(shown);
    },
    mixed(share) {
      const { side, texture, wore, takes } = mixing;
      const context = texture.getContext();
      context.save();
      context.setTransform(1, 0, 0, 1, 0, 0);
      context.clearRect(0, 0, side, side);
      context.globalAlpha = 1 - share;
      context.drawImage(wore.canvas, 0, 0);
      // Added, not laid over: two bands laid one over the other let the ground through where they agree.
      context.globalCompositeOperation = 'lighter';
      context.globalAlpha = share;
      context.drawImage(takes.canvas, 0, 0);
      context.restore();
      texture.refresh();
    },
  };
}

/** A faction's line: the stretches it stands on, and those it gives up and takes while it gives way. */
type FactionLine = {
  readonly standing: Phaser.GameObjects.Graphics;
  readonly going: Phaser.GameObjects.Graphics;
  readonly coming: Phaser.GameObjects.Graphics;
};

/**
 * Every faction's border on the map's own surface, on this layer: the bands painted on one canvas
 * over the disc, at a pixel to the unit, and each faction's line over them.
 */
export function createBorder(
  scene: Phaser.Scene,
  on: Phaser.GameObjects.Layer,
  tiles: readonly TileCoords[],
): BorderView {
  const canvas = discCanvas(scene, BAND_KEY, tiles);
  const band = canvas.image.setVisible(false);
  /** The band's image and three more of its canvas, standing round the box giving way while it does. */
  const around = [
    band,
    ...[1, 2, 3].map(() => scene.add.image(band.x, band.y, BAND_KEY).setVisible(false)),
  ];
  const givingWay = bandGivingWay(scene, canvas);
  const lines = Object.fromEntries(
    WEARERS.map((whose) => {
      const [standing, going, coming] = [1, 2, 3].map(() => scene.add.graphics().setVisible(false));
      return [whose, { standing, going, coming }];
    }),
  ) as Record<Faction, FactionLine>;
  on.add([
    ...around,
    givingWay.image,
    ...WEARERS.flatMap((whose) => {
      const { standing, going, coming } = lines[whose];
      return [standing, going, coming];
    }),
  ]);

  /** The border last drawn, and the box its band was cut to. */
  let drawn: { drawing: Drawing; cut: Cut } | undefined;

  /** The change of the border giving way, while it does. */
  let giving: Phaser.Tweens.Tween | undefined;

  /** The border standing whole on the drawing its canvas holds. */
  const stand = (drawing: Drawing, cut: Cut): void => {
    cutTo(band, cut);
    band.setVisible(WEARERS.some((whose) => drawing.loops[whose].length > 0));
    for (const part of [...around.slice(1), givingWay.image]) part.setVisible(false);
    for (const whose of WEARERS) {
      const { standing, going, coming } = lines[whose];
      paintLine(standing, drawing.lines[whose], LINE, 1);
      for (const line of [going, coming]) line.clear().setVisible(false);
    }
  };

  /** The border giving way from what it wore round a tile entering it to the drawing its canvas holds. */
  const giveWay = (was: Drawing, drawing: Drawing, cut: Cut, { tiles, delay }: GivingWay): void => {
    const box = givingWay.boxFor(tiles);
    givingWay.paint(was, drawing, box);
    givingWay.mixed(0);
    cutAround(cut, box).forEach((part, at) => {
      around[at].setVisible(cutTo(around[at], part));
    });
    for (const whose of WEARERS) {
      const { standing, going, coming } = lines[whose];
      const kept = sharedWith(drawing.lines[whose], was.lines[whose]);
      paintLine(standing, kept.both, LINE, 1);
      paintLine(going, sharedWith(was.lines[whose], drawing.lines[whose]).alone, LINE, 1);
      paintLine(coming, kept.alone, LINE, 1);
      going.setAlpha(1);
      coming.setAlpha(0);
    }
    giving = scene.tweens.addCounter({
      from: 0,
      to: 1,
      duration: PAINTING_CHANGE,
      delay,
      ease: EASE,
      onUpdate: (counter) => {
        const share = counter.getValue() ?? 0;
        givingWay.mixed(share);
        for (const whose of WEARERS) {
          lines[whose].going.setAlpha(1 - share);
          lines[whose].coming.setAlpha(share);
        }
      },
      onComplete: () => {
        giving = undefined;
        stand(drawing, cut);
      },
    });
  };

  return {
    paint(worn, givingWay): void {
      const from = drawnFrom(worn);
      if (from === drawn?.drawing.from) return;
      const was = drawn?.drawing;
      const drawing = drawingOf(from, worn);
      const cut = canvas.paint(
        WEARERS.flatMap((whose) => drawing.loops[whose]),
        (context) => {
          paintBands(context, drawing);
        },
      );
      drawn = { drawing, cut };
      giving?.stop();
      giving = undefined;
      if (was === undefined || givingWay === undefined) stand(drawing, cut);
      else giveWay(was, drawing, cut, givingWay);
    },

    whole(): void {
      giving?.complete();
    },
  };
}

/**
 * The reach on the map's own surface, in a layer of its own on this one: the band painted on one
 * canvas over the disc, at a pixel to the unit, and the line over it, straight along the region's
 * edges.
 */
export function createReach(
  scene: Phaser.Scene,
  on: Phaser.GameObjects.Layer,
  tiles: readonly TileCoords[],
): ReachView {
  const canvas = discCanvas(scene, REACH_KEY, tiles);
  const line = scene.add.graphics();
  const layer = scene.add.layer([canvas.image, line]).setVisible(false);
  on.add(layer);

  /** What the region was last drawn from: its tiles' keys. */
  let drawnFrom: string | undefined;

  return {
    paint(reach): void {
      const lit = reach?.lit ?? [];
      layer.setData('lit', lit.map(tileKey));
      layer.setVisible(lit.length > 0);
      if (reach === undefined || lit.length === 0) return;
      const region = [reach.own, ...lit];
      const from = region.map(tileKey).join(' ');
      if (from === drawnFrom) return;
      drawnFrom = from;

      const loops = edgeLoops(region, cornerAt);
      canvas.paint(loops, (context) => {
        paintFaded(
          context,
          (on) => tracedLoops(on, loops),
          LOOK.selected,
          LOOK.reachBand,
          REACH_DEPTH,
        );
      });
      const stretches = loops.flat().map((stretch) => ({ stretch, colour: LOOK.selected }));
      paintLine(line, stretches, REACH_LINE, LOOK.reachLine);
    },
  };
}

/**
 * The claim marks on the map's own surface, in a layer of its own on this one: the border's band
 * painted on one canvas over the disc, at a pixel to the unit, and the border's line over it, both
 * run round the tiles held and the tiles claimable together and kept to the claimable ones.
 */
export function createClaimMarks(
  scene: Phaser.Scene,
  on: Phaser.GameObjects.Layer,
  tiles: readonly TileCoords[],
): ClaimMarksView {
  const canvas = discCanvas(scene, CLAIM_KEY, tiles);
  const line = scene.add.graphics();
  const layer = scene.add.layer([canvas.image, line]).setVisible(false);
  on.add(layer);

  /** What the marks were last drawn from: the held tiles' keys and the claimable tiles'. */
  let drawnFrom: string | undefined;

  return {
    paint(claiming): void {
      const claimable = claiming?.claimable ?? [];
      layer.setData('claimable', claimable.map(tileKey));
      layer.setVisible(claimable.length > 0);
      if (claiming === undefined || claimable.length === 0) return;
      const from = [claiming.held, claimable]
        .map((group) => group.map(tileKey).join(' '))
        .join('|');
      if (from === drawnFrom) return;
      drawnFrom = from;

      const keys = new Set(claimable.map(tileKey));
      const roundings = borderLoops([...claiming.held, ...claimable], cornerAt);
      const colour = LOOK.reading.culture;
      const loops = roundings.map((loop) => loop.flat());
      canvas.paint(loops, (context) => {
        paintBand(context, loops, [{ tiles: claimable, colour }]);
      });
      const along = lineAlong(roundings, (tile) => keys.has(tileKey(tile)));
      paintLine(
        line,
        along.map((stretch) => ({ stretch, colour })),
        LINE,
        1,
      );
    },
  };
}
