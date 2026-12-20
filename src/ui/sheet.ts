import type Phaser from 'phaser';
import type { BootFetches } from './boot-fetches';
import type { Box } from './design-space';
import { css, type Wash } from './look';

/** A painting of a sheet drawn before this one, re-painted under a colour as a frame of this one. */
export type Tinted = {
  readonly sheet: string;
  readonly painting: string;
  /** The name it stands under in this sheet. */
  readonly frame: string;
  readonly wash: Wash;
  readonly composite: GlobalCompositeOperation;
};

/** Where a painting of a sheet lies: the canvas the sheet is, and the painting's box on it. */
export type InSheet = {
  readonly canvas: HTMLCanvasElement;
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
};

/** Where a painting of a sheet drawn already lies; a painting no sheet holds is refused. */
export type PaintingIn = (sheet: string, painting: string) => InSheet;

/**
 * A frame of a sheet drawn by code: its name, its size, and the way to paint it from its top-left
 * corner, a painting of its own sheet or of one drawn before it found by `paintingIn`.
 */
export type Made = {
  readonly frame: string;
  readonly width: number;
  readonly height: number;
  paint(context: CanvasRenderingContext2D, paintingIn: PaintingIn): void;
};

/** A file of a sheet whose pixels are read and written where the sheet holds it, never scaled. */
export type Retouched = { readonly file: string; retouch(pixels: ImageData): void };

/** Files drawn in lines, each made a square of `side` pixels as it loads. */
export type Rasterised = { readonly files: readonly string[]; readonly side: number };

/** One sheet of paintings: the key its texture stands under, the files drawn into it, and its side. */
export type Sheet = {
  readonly key: string;
  readonly files: readonly string[];
  readonly rasterised?: Rasterised;
  readonly retouched?: readonly Retouched[];
  readonly tinted?: readonly Tinted[];
  readonly made?: readonly Made[];
  /** How wide and how tall it is: a power of two, or Phaser makes no mipmaps of it (docs/PHASER.md). */
  readonly side: number;
  /**
   * How many rows of nothing stand between two rows of its frames, so a frame read through a mipmap
   * level that coarse draws nothing of the frame above it.
   */
  readonly rowGap?: number;
  /**
   * How many columns of nothing stand between two frames side by side, for a sheet where a frame
   * paints to its edge: one beside it read through a mipmap level that coarse draws none of it.
   */
  readonly columnGap?: number;
  /** Whether the card reads it through its anisotropic filter, where the browser has one. */
  readonly anisotropic?: boolean;
  /** Whether frames are painted into it after the boot, so it stands on a canvas wherever the game boots. */
  readonly paintedLater?: boolean;
};

/**
 * The side of a texture holding that span: the power of two at or past it, or Phaser makes no mipmaps
 * of it (docs/PHASER.md).
 */
export function mipmappedSide(span: number): number {
  return 2 ** Math.ceil(Math.log2(span));
}

/** A canvas of the page that wide and tall, holding nothing, and the context it draws in. */
export function blankCanvas(
  width: number,
  height: number,
  settings?: CanvasRenderingContext2DSettings,
): CanvasRenderingContext2D {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d', settings);
  if (context === null) throw new Error('no canvas of the page draws in two dimensions');
  return context;
}

/** Every pixel of a canvas painted in a colour, as strong as `strengths` says, out of one. */
export function washed(
  on: CanvasRenderingContext2D,
  colour: number,
  strengths: Float64Array,
): void {
  const { width, height } = on.canvas;
  const image = on.createImageData(width, height);
  strengths.forEach((strength, at) => {
    image.data[4 * at] = (colour >> 16) & 0xff;
    image.data[4 * at + 1] = (colour >> 8) & 0xff;
    image.data[4 * at + 2] = colour & 0xff;
    image.data[4 * at + 3] = Math.round(0xff * strength);
  });
  on.putImageData(image, 0, 0);
}

/**
 * A painting of a sheet re-painted under a wash on a canvas made its size, the wash kept to the
 * painting's own pixels.
 */
export function paintUnder(
  on: CanvasRenderingContext2D,
  { canvas, x, y, width, height }: InSheet,
  wash: Wash,
  composite: GlobalCompositeOperation,
): void {
  const paint = (): void => on.drawImage(canvas, x, y, width, height, 0, 0, width, height);
  on.canvas.width = width;
  on.canvas.height = height;
  paint();
  on.globalCompositeOperation = composite;
  on.globalAlpha = wash.strength;
  on.fillStyle = css(wash.colour);
  on.fillRect(0, 0, width, height);
  on.globalCompositeOperation = 'destination-in';
  on.globalAlpha = 1;
  paint();
}

/**
 * A picture of a sheet: the sheet's key, its file, how many pixels wide and tall it is, and how many
 * of them make one unit where it is drawn.
 */
export type Picture = {
  readonly sheet: string;
  readonly file: string;
  readonly width: number;
  readonly height: number;
  readonly pixels: number;
};

/**
 * The room a frame painted off a picture keeps round it on every side to reach that many units past
 * it, in the picture's pixels, that many of them to the unit.
 */
export function roomFor(reach: number, pixels: number): number {
  return Math.ceil(reach * pixels) + 1;
}

/**
 * A frame a picture is painted off, the picture in its middle with room round it to reach that many
 * units past it: `paint` is handed a canvas of the frame's size, the picture's alpha on it, how many
 * pixels a unit is, and the way to draw the picture onto it.
 */
export function aroundPicture(
  { sheet, file, width: pictured, height: tall, pixels }: Picture,
  frame: string,
  reach: number,
  paint: (
    on: CanvasRenderingContext2D,
    alpha: Uint8ClampedArray,
    pixels: number,
    picture: () => void,
  ) => void,
): Made {
  const room = roomFor(reach, pixels);
  const width = pictured + 2 * room;
  const height = tall + 2 * room;
  return {
    frame,
    width,
    height,
    paint: (context, paintingIn) => {
      const from = paintingIn(sheet, file);
      const on = blankCanvas(width, height);
      const picture = (): void =>
        on.drawImage(
          from.canvas,
          from.x,
          from.y,
          from.width,
          from.height,
          room,
          room,
          from.width,
          from.height,
        );
      picture();
      const { data } = on.getImageData(0, 0, width, height);
      const alpha = Uint8ClampedArray.from({ length: width * height }, (_, at) => data[4 * at + 3]);
      paint(on, alpha, pixels, picture);
      context.drawImage(on.canvas, 0, 0);
    },
  };
}

/**
 * The files decoded before the game is made, by file: those drawn into a sheet as images of the page,
 * those made a texture as they stand as bitmaps; one that did not load is missing.
 */
export type Decoded = {
  readonly images: Map<string, HTMLImageElement>;
  readonly bitmaps: Map<string, ImageBitmap>;
};

/** Nothing decoded yet. */
function noneDecoded(): Decoded {
  return { images: new Map(), bitmaps: new Map() };
}

/**
 * The file fetched by the boot and decoded off the game's thread as a bitmap made flipped and
 * premultiplied, its colours unconverted, as an upload of a texture would make it (docs/PHASER.md);
 * or nothing where it cannot be fetched or decoded.
 */
async function bitmapOf(file: string, fetches: BootFetches): Promise<ImageBitmap | undefined> {
  // Outside the catch: a file the game does not name, or the build did not size, is refused, not missed.
  const body = fetches.body(file);
  try {
    const fetched = await body;
    if (fetched === undefined) return undefined;
    return await createImageBitmap(fetched, {
      premultiplyAlpha: 'premultiply',
      colorSpaceConversion: 'none',
      imageOrientation: 'flipY',
    });
  } catch {
    return undefined;
  }
}

/**
 * A box of a texture's source drawn onto a canvas into a box of it, the right way up: a bitmap is held
 * flipped, a canvas stands as it was painted.
 */
export function drawnUpright(
  on: CanvasRenderingContext2D,
  source: HTMLCanvasElement | ImageBitmap,
  from: Box,
  to: Box,
): void {
  if (source instanceof HTMLCanvasElement) {
    on.drawImage(source, from.x, from.y, from.width, from.height, to.x, to.y, to.width, to.height);
    return;
  }
  on.save();
  on.translate(0, to.y + to.height);
  on.scale(1, -1);
  const fromBottom = source.height - from.y - from.height;
  on.drawImage(source, from.x, fromBottom, from.width, from.height, to.x, 0, to.width, to.height);
  on.restore();
}

/** The whole box of a texture's source. */
export function wholeOf({ width, height }: HTMLCanvasElement | ImageBitmap): Box {
  return { x: 0, y: 0, width, height };
}

/** What a texture was made from: the canvas it was painted on, or the bitmap it was decoded as. */
export function sourceOf(
  textures: Phaser.Textures.TextureManager,
  key: string,
): HTMLCanvasElement | ImageBitmap {
  const source: unknown = textures.get(key).getSourceImage();
  if (source instanceof HTMLCanvasElement || source instanceof ImageBitmap) return source;
  throw new Error(`the texture ${key} was made from no canvas and no bitmap`);
}

/** The file at an address decoded as an image of the page, or nothing where it cannot be fetched or decoded. */
async function imageAt(address: string): Promise<HTMLImageElement | undefined> {
  const image = new Image();
  image.src = address;
  try {
    await image.decode();
    return image;
  } catch {
    return undefined;
  }
}

/**
 * The SVG file fetched by the boot and decoded as a square image of that side, or nothing where it
 * cannot be fetched or decoded: its root is sized to the side, so the browser rasterises it once, at
 * that side.
 */
async function svgImageOf(
  file: string,
  side: number,
  fetches: BootFetches,
): Promise<HTMLImageElement | undefined> {
  // Outside the catch, as in `bitmapOf`.
  const body = fetches.body(file);
  try {
    const fetched = await body;
    if (fetched === undefined) return undefined;
    const svg = new DOMParser()
      .parseFromString(await fetched.text(), 'text/xml')
      .getElementsByTagName('svg')[0];
    svg.setAttribute('width', `${side}px`);
    svg.setAttribute('height', `${side}px`);
    const blob = new Blob([new XMLSerializer().serializeToString(svg)], {
      type: 'image/svg+xml;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const image = await imageAt(url);
    URL.revokeObjectURL(url);
    return image;
  } catch {
    return undefined;
  }
}

/** A file made a texture of its own whole under its key, never drawn into a sheet. */
export type WholeFile = { readonly key: string; readonly file: string };

/** Each promise awaited into the map under its file, none for one that came to nothing. */
async function awaitedInto<Made>(
  into: Map<string, Made>,
  decoding: ReadonlyMap<string, Promise<Made | undefined>>,
): Promise<void> {
  for (const [file, made] of decoding) {
    const done = await made;
    if (done !== undefined) into.set(file, done);
  }
}

/**
 * Every file of the sheets decoded as an image of the page and every whole file as a bitmap, fetched
 * by the boot, never made a texture, for `drawSheets` to draw: a file a list names twice is decoded
 * once for it, and a rasterised file made a square of its side.
 */
export async function decodedFiles(
  sheets: readonly Sheet[],
  wholes: readonly WholeFile[],
  fetches: BootFetches,
): Promise<Decoded> {
  const bitmaps = new Map<string, Promise<ImageBitmap | undefined>>();
  for (const { file } of wholes) bitmaps.set(file, bitmapOf(file, fetches));
  const images = new Map<string, Promise<HTMLImageElement | undefined>>();
  for (const { files, rasterised } of sheets) {
    for (const file of files) {
      if (!images.has(file)) images.set(file, fetches.ending(file, imageAt));
    }
    if (rasterised === undefined) continue;
    for (const file of rasterised.files) {
      if (!images.has(file)) images.set(file, svgImageOf(file, rasterised.side, fetches));
    }
  }
  const decoded = noneDecoded();
  await Promise.all([awaitedInto(decoded.images, images), awaitedInto(decoded.bitmaps, bitmaps)]);
  return decoded;
}

/** A frame of a sheet: its name and its box on the sheet. */
export type FrameCut = {
  readonly name: string;
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
};

/** A sheet as it is painted: the context of its canvas, and its frames in the order they were cut. */
type SheetCanvas = {
  readonly sheet: Sheet;
  readonly context: CanvasRenderingContext2D;
  readonly cuts: FrameCut[];
};

/**
 * A frame that wide and tall cut from a sheet where its frames leave room, row by row after the last
 * of them and the sheet's column gap, its row gap under a full row; a sheet with no room left is
 * refused.
 */
function roomIn(
  { sheet, cuts }: SheetCanvas,
  name: string,
  width: number,
  height: number,
): FrameCut {
  const { key, side, rowGap = 0, columnGap = 0 } = sheet;
  let x = 0;
  let y = 0;
  if (cuts.length > 0) {
    const last = cuts[cuts.length - 1];
    let row = 0;
    for (let at = cuts.length - 1; at >= 0; at--) {
      if (cuts[at].y !== last.y) break;
      row = Math.max(row, cuts[at].height);
    }
    x = last.x + last.width + columnGap;
    y = last.y;
    if (x + width > side) {
      x = 0;
      y += row + rowGap;
    }
  }
  if (y + height > side) throw new Error(`the sheet ${key} has no room left for ${name}`);
  const cut = { name, x, y, width, height };
  cuts.push(cut);
  return cut;
}

/**
 * Where a painting of a sheet drawn already lies, read off the textures: on the sheet's canvas, or
 * alone on a canvas of its own where the sheet was decoded as a bitmap. One no sheet holds is refused.
 */
export function paintingsIn(textures: Phaser.Textures.TextureManager): PaintingIn {
  return (from, painting) => {
    if (!textures.exists(from) || !textures.get(from).has(painting)) {
      throw new Error(`the sheet ${from} holds no painting ${painting}`);
    }
    const source = sourceOf(textures, from);
    const { cutX, cutY, cutWidth, cutHeight } = textures.getFrame(from, painting);
    const box = { x: cutX, y: cutY, width: cutWidth, height: cutHeight };
    if (source instanceof HTMLCanvasElement) return { canvas: source, ...box };
    const alone = { x: 0, y: 0, width: cutWidth, height: cutHeight };
    const on = blankCanvas(cutWidth, cutHeight);
    drawnUpright(on, source, box, alone);
    return { canvas: on.canvas, ...alone };
  };
}

/**
 * Where a painting lies, read off the sheet being painted for its own and off the textures for a
 * sheet drawn before it; one no sheet holds is refused.
 */
function paintingsWith(
  textures: Phaser.Textures.TextureManager,
  { sheet, context, cuts }: SheetCanvas,
): PaintingIn {
  const drawn = paintingsIn(textures);
  return (from, painting) => {
    if (from !== sheet.key) return drawn(from, painting);
    const cut = cuts.find(({ name }) => name === painting);
    if (cut === undefined) throw new Error(`the sheet ${from} holds no painting ${painting}`);
    const { x, y, width, height } = cut;
    return { canvas: context.canvas, x, y, width, height };
  };
}

/** A frame made by code painted onto a sheet's canvas after the frames cut from it, the sheet's gaps. */
function paintOn(
  canvas: SheetCanvas,
  { frame, width, height, paint }: Made,
  paintingIn: PaintingIn,
): FrameCut {
  const cut = roomIn(canvas, frame, width, height);
  const { context } = canvas;
  context.save();
  context.translate(cut.x, cut.y);
  paint(context, paintingIn);
  context.restore();
  return cut;
}

/**
 * A frame made by code painted into a sheet's canvas texture after the frames it holds, the sheet's
 * gaps, uploaded only by the canvas's `refresh`; a sheet not declared painted into later is refused,
 * on the dev server as in a built game, where it stands on no canvas.
 */
export function paintMade(
  textures: Phaser.Textures.TextureManager,
  sheet: Sheet,
  texture: Phaser.Textures.CanvasTexture,
  made: Made,
): void {
  if (sheet.paintedLater !== true) {
    throw new Error(`the sheet ${sheet.key} is painted into after the boot and not declared so`);
  }
  const cuts = texture.getFrameNames().map((name): FrameCut => {
    const { cutX, cutY, cutWidth, cutHeight } = texture.get(name);
    return { name, x: cutX, y: cutY, width: cutWidth, height: cutHeight };
  });
  const { name, x, y, width, height } = paintOn(
    { sheet, context: texture.context, cuts },
    made,
    paintingsIn(textures),
  );
  texture.add(name, 0, x, y, width, height);
}

/**
 * The images of a sheet's files drawn into one canvas, row by row, each retouched file retouched,
 * then each tinted painting, then each frame made by code, and the canvas then made a texture under
 * the sheet's key; a file that did not load, and a painting its sheet does not hold, are refused.
 */
function drawSheet(textures: Phaser.Textures.TextureManager, decoded: Decoded, drawn: Sheet): void {
  const { key, files, rasterised, retouched = [], tinted = [], made = [], side } = drawn;
  // A canvas keeps the settings of its first context. Without `willReadFrequently`, which the canvas
  // texture's own context asks for (`src/textures/CanvasTexture.js:87`), the sheet paints and reads
  // back different pixels.
  const context = blankCanvas(side, side, { willReadFrequently: true });
  const sheetCanvas: SheetCanvas = { sheet: drawn, context, cuts: [] };

  for (const file of [...files, ...(rasterised?.files ?? [])]) {
    const image = loaded(decoded.images, file);
    const { naturalWidth: width, naturalHeight: height } = image;
    const cut = roomIn(sheetCanvas, file, width, height);
    context.drawImage(image, 0, 0, width, height, cut.x, cut.y, width, height);
  }

  for (const { file, retouch } of retouched) {
    if (!files.includes(file)) throw new Error(`the sheet ${key} draws no file ${file} to retouch`);
    const { x, y, width, height } = sheetCanvas.cuts.find(({ name }) => name === file) as FrameCut;
    const pixels = context.getImageData(x, y, width, height);
    retouch(pixels);
    context.putImageData(pixels, x, y);
  }

  const paintingIn = paintingsWith(textures, sheetCanvas);
  const tinting = blankCanvas(0, 0);
  for (const { sheet: from, painting, frame, wash, composite } of tinted) {
    const under = paintingIn(from, painting);
    paintUnder(tinting, under, wash, composite);
    const cut = roomIn(sheetCanvas, frame, under.width, under.height);
    context.drawImage(tinting.canvas, cut.x, cut.y);
  }

  for (const one of made) paintOn(sheetCanvas, one, paintingIn);

  // Only once painted: making a texture uploads its canvas, mipmaps and all (docs/PHASER.md).
  const texture = textures.addCanvas(key, context.canvas);
  if (texture === null) throw new Error(`a texture stands under ${key} already`);
  for (const { name, x, y, width, height } of sheetCanvas.cuts)
    texture.add(name, 0, x, y, width, height);
}

/** What a file was decoded as; a file that did not load is refused. */
function loaded<Made>(decoded: ReadonlyMap<string, Made>, file: string): Made {
  const made = decoded.get(file);
  if (made === undefined) throw new Error(`the file ${file} could not be loaded`);
  return made;
}

/** A texture made under the key from a bitmap as it stands; a key in use is refused. */
function bitmapTexture(
  textures: Phaser.Textures.TextureManager,
  key: string,
  bitmap: ImageBitmap,
): Phaser.Textures.Texture {
  // Typed for an image alone, and takes a bitmap as it takes one (docs/PHASER.md).
  const texture = textures.addImage(key, bitmap as unknown as HTMLImageElement);
  if (texture === null) throw new Error(`a texture stands under ${key} already`);
  return texture;
}

/**
 * Each sheet drawn in turn off the decoded files, none for sheets that draw no file, as `drawSheet`
 * draws one, then each whole file made a texture under its key, then the decoded files let go: a
 * file two sheets name is drawn into both. A whole file that did not load is refused as a sheet's is.
 */
export function drawSheets(
  textures: Phaser.Textures.TextureManager,
  sheets: readonly Sheet[],
  decoded: Decoded = noneDecoded(),
  wholes: readonly WholeFile[] = [],
): void {
  for (const sheet of sheets) drawSheet(textures, decoded, sheet);
  for (const { key, file } of wholes) bitmapTexture(textures, key, loaded(decoded.bitmaps, file));
  decoded.images.clear();
  decoded.bitmaps.clear();
}

/** A picture a build painted ahead, by its path from the assets folder, and the frames it holds. */
export type PaintedPicture = { readonly picture: string; readonly frames: readonly FrameCut[] };

/** What a build painted ahead: one picture under the key of each texture it was painted for. */
export type PaintedAhead = Readonly<Record<string, PaintedPicture>>;

/**
 * Every picture the build painted ahead and every whole file it did not, fetched by the boot and
 * decoded as bitmaps, never made a texture, for `finishedSheets` to make textures of.
 */
export async function finishedFiles(
  painted: PaintedAhead,
  wholes: readonly WholeFile[],
  fetches: BootFetches,
): Promise<Decoded> {
  const bitmaps = new Map<string, Promise<ImageBitmap | undefined>>();
  for (const { picture } of Object.values(painted)) {
    bitmaps.set(picture, bitmapOf(picture, fetches));
  }
  for (const { key, file } of wholes) {
    if (!Object.hasOwn(painted, key)) bitmaps.set(file, bitmapOf(file, fetches));
  }
  const decoded = noneDecoded();
  await awaitedInto(decoded.bitmaps, bitmaps);
  return decoded;
}

/**
 * Each texture the build painted ahead made under its key from its picture, with its frames, a sheet
 * painted into later on a canvas, then each whole file it did not paint, then the decoded files let
 * go. A picture or a whole file that did not load is refused.
 */
export function finishedSheets(
  textures: Phaser.Textures.TextureManager,
  sheets: readonly Sheet[],
  painted: PaintedAhead,
  decoded: Decoded,
  wholes: readonly WholeFile[],
): void {
  for (const [key, { picture, frames }] of Object.entries(painted)) {
    const bitmap = loaded(decoded.bitmaps, picture);
    const texture = sheets.some((sheet) => sheet.key === key && sheet.paintedLater === true)
      ? canvasTexture(textures, key, bitmap)
      : bitmapTexture(textures, key, bitmap);
    for (const { name, x, y, width, height } of frames) texture.add(name, 0, x, y, width, height);
  }
  for (const { key, file } of wholes) {
    if (!Object.hasOwn(painted, key)) bitmapTexture(textures, key, loaded(decoded.bitmaps, file));
  }
  decoded.bitmaps.clear();
}

/** A canvas texture made under the key, a bitmap drawn on it the right way up; a key in use is refused. */
function canvasTexture(
  textures: Phaser.Textures.TextureManager,
  key: string,
  bitmap: ImageBitmap,
): Phaser.Textures.CanvasTexture {
  // As `drawSheet` makes its own: the canvas texture's context reads it back (`src/textures/CanvasTexture.js:87`).
  const context = blankCanvas(bitmap.width, bitmap.height, { willReadFrequently: true });
  drawnUpright(context, bitmap, wholeOf(bitmap), wholeOf(bitmap));
  const texture = textures.addCanvas(key, context.canvas);
  if (texture === null) throw new Error(`a texture stands under ${key} already`);
  return texture;
}
