import type Phaser from 'phaser';
import { pressOf } from './bindings';
import type { CastSymbol } from './cast';
import {
  BUTTONS,
  type ButtonLook,
  type ButtonPiece,
  CHROME_SHEET_KEY,
  COUNTER,
  FIELD,
  type Fitted,
  FRAME_MARGIN,
  FRAME_SCALE,
  GLOW_PIXELS,
  type GlowPiece,
  INACTIVE_TAB,
  MODE_FRAMES,
  type ModeFrame,
  PANEL,
  type Piece,
  RIBBONS,
  RIM,
  type RibbonPiece,
  SHADOW_MARGIN,
  SLIDER_HANDLE,
  SLIDER_TRACK,
  STEEL,
  WINDOW_BAND,
  WINDOW_BAND_FOOT,
  WINDOW_RIM,
} from './chrome-kit';
import {
  addText,
  type Box,
  ownBoxOf,
  pointUnderCamera,
  type SizedStyle,
  UI_FONT,
} from './design-space';
import { asGlyph, glyphMark, SIGN_SHARE } from './glyphs';
import { css, darkeningOf, LOOK } from './look';
import {
  CLICKS,
  hitPointInWorld,
  lostFocusLetsGo,
  NO_REACTION,
  onHover,
  onLetGoOffCanvas,
  pressedWhere,
  reactsTo,
  tookHold,
} from './pointer';
import type { SoundEffectName } from './sounds';
import { text } from './text';

/**
 * How many design units a pixel of the kit's files is drawn across on each kind of panel, which sets
 * how thin its rim stands: a strip along the screen's edge, and a plate.
 */
export const PANEL_RIMS = { strip: 0.16, plate: 0.12 } as const;

/** How far a panel standing against the screen's edges runs on past them, its corners off the screen. */
export const PAST_THE_EDGE = 30;

/** A piece of the kit made, drawn nowhere until it is laid over a box. */
function sliceOf(scene: Phaser.Scene, { frame, cuts }: Piece): Phaser.GameObjects.NineSlice {
  const { left, top, right, bottom } = cuts;
  return scene.add.nineslice(0, 0, CHROME_SHEET_KEY, frame, 1, 1, left, right, top, bottom);
}

/**
 * The piece laid so its own box is the box handed, its shadow round it reaching `margin` of its
 * pixels past the box, each of its pixels drawn `scale` units across.
 */
function lay(
  slice: Phaser.GameObjects.NineSlice,
  { frame, cuts }: Piece,
  box: Box,
  scale: number,
  margin = SHADOW_MARGIN,
): Phaser.GameObjects.NineSlice {
  if (slice.frame.name !== frame) slice.setFrame(frame);
  const { left, top, right, bottom } = cuts;
  const room = 2 * margin;
  slice.setSlices(box.width / scale + room, box.height / scale + room, left, right, top, bottom);
  // `setSlices` leaves the display origin a hit test reads where the old size put it
  // (phaser/src/gameobjects/nineslice/NineSlice.js:431-505, phaser/src/input/InputManager.js:967).
  slice.updateDisplayOrigin();
  return slice.setScale(scale).setPosition(box.x + box.width / 2, box.y + box.height / 2);
}

/** How many units a pixel of the piece's file is drawn across, fitted to the box's narrower measure. */
function fittedScale(piece: Fitted, box: Box): number {
  return Math.min(box.width, box.height) / piece.height;
}

/** A piece fitted to the box's narrower measure. */
function fit(slice: Phaser.GameObjects.NineSlice, piece: Fitted, box: Box): void {
  lay(slice, piece, box, fittedScale(piece, box));
}

/**
 * The piece taking the pointer on its own box, never on the shadow round it, and wherever else on its
 * surface `reaches` says it does.
 */
export function takesThePointer(
  slice: Phaser.GameObjects.NineSlice,
  reaches?: (x: number, y: number) => boolean,
): Phaser.GameObjects.NineSlice {
  return slice.setInteractive({
    hitArea: {},
    hitAreaCallback: (_area: object, x: number, y: number) => {
      if (
        x >= SHADOW_MARGIN &&
        y >= SHADOW_MARGIN &&
        x <= slice.width - SHADOW_MARGIN &&
        y <= slice.height - SHADOW_MARGIN
      ) {
        return true;
      }
      if (reaches === undefined) return false;
      const at = hitPointInWorld(slice, x, y);
      return reaches(at.x, at.y);
    },
  });
}

/** A panel of the kit, its rim drawn at that many units to a pixel of its file; `standChromePanel` lays it. */
export function createChromePanel(scene: Phaser.Scene, rim: number): Phaser.GameObjects.NineSlice {
  return sliceOf(scene, PANEL).setScale(rim);
}

/** The panel standing on the box, at the rim it was made at. */
export function standChromePanel(
  panel: Phaser.GameObjects.NineSlice,
  box: Box,
): Phaser.GameObjects.NineSlice {
  return lay(panel, PANEL, box, panel.scaleX);
}

/** How far a panel hung from the resource bar's foot runs up behind it, its top corners with it. */
const BEHIND_THE_BAR = 10;

/**
 * The panel hung from the resource bar's foot, in the room of a point on the foot: `width` across
 * from `left`, reaching `height` under the foot.
 */
export function hangChromePanel(
  panel: Phaser.GameObjects.NineSlice,
  left: number,
  width: number,
  height: number,
): Phaser.GameObjects.NineSlice {
  return standChromePanel(panel, {
    x: left,
    y: -BEHIND_THE_BAR,
    width,
    height: height + BEHIND_THE_BAR,
  });
}

/** The frame round the screen a standing is drawn as, drawn nowhere until `standChromeFrame` lays it. */
export function createChromeFrame(
  scene: Phaser.Scene,
  stood: ModeFrame,
): Phaser.GameObjects.NineSlice {
  return sliceOf(scene, MODE_FRAMES[stood]);
}

/** The frame laid round a screen that large, its rim's outer edge on the screen's edge. */
export function standChromeFrame(
  frame: Phaser.GameObjects.NineSlice,
  stood: ModeFrame,
  screen: { readonly width: number; readonly height: number },
): void {
  lay(frame, MODE_FRAMES[stood], { x: 0, y: 0, ...screen }, FRAME_SCALE, FRAME_MARGIN);
}

/** A glow made by code, standing nowhere until it is laid and given a strength. */
export type GlowShown = {
  /** Its slices, the second over the first holding what stands past the first at its whole. */
  readonly slices: readonly Phaser.GameObjects.NineSlice[];
  /** Laid against the edges of the box, falling inward or outward as it was made, `reach` times as far. */
  stand(box: Box, reach?: number): void;
  /** At `times` its own strength, and shown nowhere at none. */
  strength(times: number): void;
};

/** A glow made by code, its slices named `name`. */
export function createGlow(scene: Phaser.Scene, piece: GlowPiece, name: string): GlowShown {
  const slices = [sliceOf(scene, piece), sliceOf(scene, piece)].map((slice) =>
    slice.setName(name).setVisible(false),
  );
  return {
    slices,
    stand(box, reach = 1) {
      for (const slice of slices) lay(slice, piece, box, reach / GLOW_PIXELS, piece.margin);
    },
    strength(times) {
      const whole = times * piece.strength;
      for (const [at, slice] of slices.entries()) {
        const alpha = Math.min(1, Math.max(0, whole - at));
        slice.setAlpha(alpha).setVisible(alpha > 0);
      }
    },
  };
}

/** How far inside the edge of a panel standing as a strip its rim reaches. */
export const STRIP_INSET = RIM.breadth * PANEL_RIMS.strip;

/** How far inside a window's edge its rim reaches. */
export const WINDOW_INSET = RIM.breadth * WINDOW_RIM;

/** How far under a window's top the middle of its gold band stands, between the rim's inner edge and the band's foot. */
export const WINDOW_GOLD_MIDDLE = (WINDOW_INSET + WINDOW_BAND_FOOT) / 2;

/** The type and the ink a window's title reads in, on its gold band or on a ribbon. */
export const WINDOW_TITLE: SizedStyle = {
  fontFamily: UI_FONT,
  fontSize: '26px',
  fontStyle: 'bold',
  color: css(LOOK.metalInk),
};

/** How far a ribbon reaches past its words on each side, as a share of its height. */
const RIBBON_PAST = 0.9;

/** How far over a ribbon's middle its words' middle stands, as a share of its height. */
const RIBBON_LIFT = 0.04;

/** Words on the kit's ribbon: the ribbon, the words, and their laying. */
export type Ribbon = {
  readonly ribbon: Phaser.GameObjects.NineSlice;
  readonly title: Phaser.GameObjects.Text;
  /** The box the ribbon is painted on laid with its middle on the point, as long as its words now ask. */
  boxAt(x: number, y: number): Box;
  /** The ribbon laid on `boxAt`'s box, its words on it. */
  place(x: number, y: number): void;
};

/**
 * The words in that style on a ribbon of the piece that tall, as long as the words ask, the words
 * named `<name>-title` and the ribbon `<name>-ribbon`; drawn nowhere until `place` lays them.
 */
export function createRibbon(
  scene: Phaser.Scene,
  reads: string,
  style: SizedStyle,
  height: number,
  name: string,
  piece: RibbonPiece = 'gold',
): Ribbon {
  const drawn = RIBBONS[piece];
  const title = addText(scene, 0, 0, reads, style).setOrigin(0.5).setName(`${name}-title`);
  const ribbon = sliceOf(scene, drawn).setName(`${name}-ribbon`);
  const boxAt = (x: number, y: number): Box => {
    const width = ownBoxOf(title).width + 2 * RIBBON_PAST * height;
    return { x: x - width / 2, y: y - height / 2, width, height };
  };
  return {
    ribbon,
    title,
    boxAt,
    place(x, y) {
      fit(ribbon, drawn, boxAt(x, y));
      title.setPosition(x, y - RIBBON_LIFT * height);
    },
  };
}

/** How tall the larger ribbon stands. */
export const LARGE_RIBBON_HEIGHT = 76;

/**
 * The words on the larger ribbon of the piece the ending screen's outcome and the main menu's name
 * stand on, in a larger type than a window's title, named as `createRibbon` names them.
 */
export function createLargeRibbon(
  scene: Phaser.Scene,
  reads: string,
  name: string,
  piece: RibbonPiece = 'gold',
): Ribbon {
  return createRibbon(
    scene,
    reads,
    { ...WINDOW_TITLE, fontSize: '44px' },
    LARGE_RIBBON_HEIGHT,
    name,
    piece,
  );
}

/** A window of the menu's pieces, and the window stood on another box. */
export type ChromeWindow = {
  readonly parts: readonly Phaser.GameObjects.NineSlice[];
  stand(box: Box): void;
};

/**
 * A window of the menu on the box: a panel at the window's rim, taking the pointer so that a press on
 * it is no press on what stands under it, and the gold band laid inside its top edge, the dark line
 * under it.
 */
export function createChromeWindow(scene: Phaser.Scene, box: Box): ChromeWindow {
  const panel = takesThePointer(createChromePanel(scene, WINDOW_RIM));
  const { frame, cuts } = WINDOW_BAND;
  const { left, top, right, bottom } = cuts;
  const down = (WINDOW_BAND_FOOT - WINDOW_INSET) / WINDOW_RIM + bottom;
  const band = scene.add
    .nineslice(0, 0, CHROME_SHEET_KEY, frame, 1, down, left, right, top, bottom)
    .setOrigin(0, 0)
    .setScale(WINDOW_RIM);
  const stand = (at: Box): void => {
    standChromePanel(panel, at);
    band
      .setSlices((at.width - 2 * WINDOW_INSET) / WINDOW_RIM, down, left, right, top, bottom)
      .setPosition(at.x + WINDOW_INSET, at.y + WINDOW_INSET);
  };
  stand(box);
  return { parts: [panel, band], stand };
}

/** What a well is drawn as: the kit's inactive tab, a button's gold, or the kit's field. */
export type WellPiece = 'inactive-tab' | 'gold' | 'field';

/** A button of the kit in one look, fitted to a box as the button is. */
function buttonIn(piece: ButtonPiece, look: ButtonLook): Fitted {
  const { looks, cuts, height } = BUTTONS[piece];
  return { frame: looks[look], cuts, height };
}

/** A well, named `name`, drawn nowhere until `placeChromeWell` lays it. */
export function createChromeWell(scene: Phaser.Scene, name: string): Phaser.GameObjects.NineSlice {
  return sliceOf(scene, INACTIVE_TAB).setName(name);
}

/** The piece a well is drawn as. */
function wellOf(piece: WellPiece): Fitted {
  switch (piece) {
    case 'inactive-tab':
      return INACTIVE_TAB;
    case 'gold':
      return buttonIn('gold', 'normal');
    case 'field':
      return FIELD;
  }
}

/** The well drawn as the piece over the box, fitted to it. */
export function placeChromeWell(
  well: Phaser.GameObjects.NineSlice,
  piece: WellPiece,
  box: Box,
): void {
  fit(well, wellOf(piece), box);
}

/** The veil a thing a press lands on wears under the pointer, named `name`, hidden; `veilOver` lays it. */
export function createVeil(scene: Phaser.Scene, name: string): Phaser.GameObjects.Rectangle {
  const { colour, strength } = LOOK.underPointer;
  return scene.add
    .rectangle(0, 0, 1, 1, colour, strength)
    .setOrigin(0, 0)
    .setVisible(false)
    .setName(name);
}

/** The veil laid over the box, its corners rounded that far. */
export function veilOver(
  veil: Phaser.GameObjects.Rectangle,
  box: Box,
  corner: number,
): Phaser.GameObjects.Rectangle {
  return veil.setRounded(corner).setSize(box.width, box.height).setPosition(box.x, box.y);
}

/** The veil laid over the box a piece is fitted to, its corners the piece's there. */
export function veilOverFitted(
  veil: Phaser.GameObjects.Rectangle,
  piece: Fitted & { readonly corner: number },
  box: Box,
): Phaser.GameObjects.Rectangle {
  return veilOver(veil, box, piece.corner * fittedScale(piece, box));
}

/**
 * The veil laid over a row of a strip against the screen's left edge, from past the edge to the row's
 * right end, `width` from the edge and `height` tall, its corners the strip's.
 */
export function veilOverStripRow(
  veil: Phaser.GameObjects.Rectangle,
  width: number,
  height: number,
): Phaser.GameObjects.Rectangle {
  return veilOver(
    veil,
    { x: -PAST_THE_EDGE, y: 0, width: width + PAST_THE_EDGE, height },
    PANEL.corner * PANEL_RIMS.strip,
  );
}

/** A well told where the pointer is by what holds it: its face, and the veil it wears under the pointer. */
export type LitWell = {
  readonly face: Phaser.GameObjects.NineSlice;
  readonly veil: Phaser.GameObjects.Rectangle;
  /** The well standing as the kit's field in its place, wearing nothing under the pointer; or as a well again. */
  field(on: boolean): void;
  /** The pointer on the well, or off it. */
  light(on: boolean): void;
};

/** A well whose face takes the pointer itself, lit by it. */
export type PressableWell = Omit<LitWell, 'light'>;

/**
 * A well on the box, its face named `name`, lighter while the pointer is on it through a veil fitted
 * to its rounded box; it wears no pressed look and takes no pointer of its own, what holds it telling
 * it where the pointer is.
 */
export function createLitWell(scene: Phaser.Scene, box: Box, name: string): LitWell {
  const face = createChromeWell(scene, name);
  placeChromeWell(face, 'inactive-tab', box);
  const veil = veilOverFitted(createVeil(scene, `${name}-veil`), INACTIVE_TAB, box);
  let fielded = false;
  let lit = false;
  const dress = (): void => {
    veil.setVisible(lit && !fielded);
  };
  return {
    face,
    veil,
    field(on: boolean): void {
      if (on === fielded) return;
      fielded = on;
      placeChromeWell(face, on ? 'field' : 'inactive-tab', box);
      dress();
    },
    light(on: boolean): void {
      lit = on;
      dress();
    },
  };
}

/** A lit well whose face takes the pointer, reacting to a left click heard as the sound, lighter under the pointer. */
export function createPressableWell(
  scene: Phaser.Scene,
  box: Box,
  name: string,
  sound: SoundEffectName,
): PressableWell {
  const well = createLitWell(scene, box, name);
  reactsTo(takesThePointer(well.face), () => ({ ...CLICKS, sound }));
  onHover(
    well.face,
    () => well.light(true),
    () => well.light(false),
  );
  return well;
}

/**
 * A slider's measures: how long its track stands and how thick, how wide its handle, how far past
 * each end of its track a press lands on it, and how far inside the track its fill stands, as a share
 * of the track's thickness.
 */
const SLIDER = { length: 200, thick: 8, handle: 22, reach: 4, fillInset: 0.2 };

/** A slider of the kit: its parts, and its handle stood again. */
export type ChromeSlider = {
  readonly parts: readonly Phaser.GameObjects.GameObject[];
  /** The handle's middle stood that share of its way from the track's start to its end, the fill up to it. */
  stand(share: number): void;
};

/**
 * A slider of the kit named `name`, its track's right end at `right` and its middle on `y`: a left
 * press on it, `height` tall, takes hold as it lands, `moved` hearing the share the pointer stands the
 * handle at until `letGo` hears the player let go, wherever, and not a lost focus.
 */
export function createChromeSlider(
  scene: Phaser.Scene,
  name: string,
  { right, y, height }: { readonly right: number; readonly y: number; readonly height: number },
  { moved, letGo }: { readonly moved: (share: number) => void; readonly letGo: () => void },
): ChromeSlider {
  const { length, thick, handle: across, reach, fillInset } = SLIDER;
  const left = right - length;
  const middle = left + length / 2;
  /** How far the handle's middle runs, from half a handle inside the track's start to half a handle inside its end. */
  const travel = length - across;
  const inset = fillInset * thick;

  const track = sliceOf(scene, SLIDER_TRACK).setName(`${name}-track`);
  fit(track, SLIDER_TRACK, { x: left, y: y - thick / 2, width: length, height: thick });
  const { colour, strength } = LOOK.sliderFill;
  const fill = scene.add
    .rectangle(left + inset, y, 1, thick - 2 * inset, colour, strength)
    .setOrigin(0, 0.5)
    .setRounded(thick / 2 - inset)
    .setName(`${name}-fill`);
  const handle = sliceOf(scene, SLIDER_HANDLE).setName(`${name}-handle`);
  fit(handle, SLIDER_HANDLE, { x: -across / 2, y: y - across / 2, width: across, height: across });
  const veil = scene.add
    .circle(0, y, across / 2, LOOK.underPointer.colour, LOOK.underPointer.strength)
    .setVisible(false)
    .setName(`${name}-veil`);
  const press = scene.add
    .zone(middle, y, length + 2 * reach, height)
    .setName(name)
    .setInteractive();
  reactsTo(press, () => ({ takesHold: true }));

  /** The share the handle stands at, and how far right of the handle's middle the pointer took it while held. */
  let stood = 0;
  let grip: number | undefined;
  const light = (): void => {
    veil.setVisible(hover.hovered || grip !== undefined);
  };
  const hover = onHover(press, light, light);

  /** How far right of the track's middle the pointer stands, in the slider's own units. */
  const along = (pointer: Phaser.Input.Pointer): number => {
    const world = pointUnderCamera(scene.cameras.main, pointer.x, pointer.y);
    return press.getWorldTransformMatrix().applyInverse(world.x, world.y).x;
  };
  const handleAlong = (): number => (stood - 0.5) * travel;
  const shareAt = (at: number): number => at / travel + 0.5;

  press.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
    if (pressOf(pointer) !== 'left') return;
    const at = along(pointer);
    const off = at - handleAlong();
    grip = Math.abs(off) <= across / 2 ? off : 0;
    tookHold('left');
    light();
    moved(shareAt(at - grip));
  });
  const followed = (pointer: Phaser.Input.Pointer): void => {
    if (grip !== undefined) moved(shareAt(along(pointer) - grip));
  };
  scene.input.on('pointermove', followed);
  press.once('destroy', () => {
    scene.input.off('pointermove', followed);
  });
  onLeftLetGo(scene, press, () => {
    if (grip === undefined) return;
    grip = undefined;
    light();
    if (!lostFocusLetsGo()) letGo();
  });

  return {
    parts: [track, fill, handle, veil, press],
    stand(share) {
      stood = share;
      const at = left + across / 2 + share * travel;
      handle.setX(at);
      veil.setX(at);
      fill.setVisible(share > 0).setSize(at - fill.x, thick - 2 * inset);
    },
  };
}

/** The kit's counter chip, drawn nowhere until `placeChromeCounter` lays it. */
export function createChromeCounter(scene: Phaser.Scene): Phaser.GameObjects.NineSlice {
  return sliceOf(scene, COUNTER);
}

/** The counter chip over the box, fitted to it. */
export function placeChromeCounter(chip: Phaser.GameObjects.NineSlice, box: Box): void {
  fit(chip, COUNTER, box);
}

/**
 * A pile's button and anything drawn as one: the kit's counter chip as a round, the veil it wears under
 * the pointer, and the zone a press lands on, taking the pointer on the round and wherever else
 * `reaches` says, in the world's points.
 */
export type ChromeRound = {
  readonly round: Phaser.GameObjects.NineSlice;
  readonly veil: Phaser.GameObjects.Arc;
  readonly press: Phaser.GameObjects.Zone;
  /** The round laid with its middle on the point, in the space of what holds it. */
  place(x: number, y: number): void;
  /** Whether it lights under the pointer read again, for a round whose answer has moved. */
  light(): void;
};

/**
 * A round `size` across, its parts named as `names` says, drawn nowhere until `place` lays it; lighter
 * under the pointer while `lights` says so, and wearing no pressed look.
 */
export function createChromeRound(
  scene: Phaser.Scene,
  size: number,
  names: { readonly round: string; readonly veil: string; readonly press: string },
  {
    lights,
    reaches,
  }: { readonly lights: () => boolean; readonly reaches?: (x: number, y: number) => boolean },
): ChromeRound {
  const round = createChromeCounter(scene).setName(names.round);
  const veil = scene.add
    .circle(0, 0, size / 2, LOOK.underPointer.colour, LOOK.underPointer.strength)
    .setVisible(false)
    .setName(names.veil);
  const press = pressedWhere(scene.add.zone(0, 0, size, size).setName(names.press), (x, y) => {
    const middle = press.getWorldTransformMatrix();
    return Math.hypot(x - middle.tx, y - middle.ty) <= size / 2 || reaches?.(x, y) === true;
  });
  const light = (): void => {
    veil.setVisible(hover.hovered && lights());
  };
  const hover = onHover(press, light, light);
  return {
    round,
    veil,
    press,
    place(x, y) {
      placeChromeCounter(round, { x: x - size / 2, y: y - size / 2, width: size, height: size });
      veil.setPosition(x, y);
      press.setPosition(x, y);
    },
    light,
  };
}

/** How wide the picture inside a medallion's round stands, and its question mark where it is unknown, as shares of the round. */
const PICTURE_SHARE = 0.9;
const UNKNOWN_MARK_SHARE = 0.4;

/** A picture of a sheet: its key, its frame, and how many pixels across the frame is. */
export type RoundPicture = {
  readonly key: string;
  readonly frame: string;
  readonly pixels: number;
};

/**
 * A medallion's round `size` across, holding a picture inside the chip's rim, its parts named as
 * `names` says; laid by `place` as a round is.
 */
export function createPictureRound(
  scene: Phaser.Scene,
  size: number,
  names: {
    readonly round: string;
    readonly picture: string;
    readonly veil: string;
    readonly press: string;
  },
  shown: RoundPicture,
  lights: () => boolean,
): ChromeRound & { readonly picture: Phaser.GameObjects.Image } {
  const rounded = createChromeRound(scene, size, names, { lights });
  const picture = scene.add.image(0, 0, shown.key, shown.frame).setName(names.picture);
  showInRound(picture, size, shown);
  return {
    ...rounded,
    picture,
    place(x, y) {
      rounded.place(x, y);
      picture.setPosition(x, y);
    },
  };
}

/** The picture a medallion's round holds, its frame of the sheet changed in place. */
export function showInRound(
  picture: Phaser.GameObjects.Image,
  size: number,
  { key, frame, pixels }: RoundPicture,
): void {
  if (picture.texture.key !== key || picture.frame.name !== frame) picture.setTexture(key, frame);
  picture.setScale((PICTURE_SHARE * size) / pixels);
}

/**
 * An unknown medallion's round `size` across: the chip holding a dark and a question mark in the
 * unknown ink, `mark`, its middle laid on the point `place` is handed.
 */
export function createUnknownRound(
  scene: Phaser.Scene,
  size: number,
  names: { readonly round: string; readonly mark: string },
): {
  readonly round: Phaser.GameObjects.NineSlice;
  readonly mark: Phaser.GameObjects.Text;
  place(x: number, y: number): void;
} {
  const round = createChromeCounter(scene).setName(names.round);
  const mark = addText(scene, 0, 0, text('medallion.unknown-round'), {
    fontFamily: UI_FONT,
    fontSize: `${Math.round(UNKNOWN_MARK_SHARE * size)}px`,
    fontStyle: 'bold',
    color: css(LOOK.unknownInk),
  })
    .setOrigin(0.5)
    .setName(names.mark);
  return {
    round,
    mark,
    place(x, y) {
      placeChromeCounter(round, { x: x - size / 2, y: y - size / 2, width: size, height: size });
      mark.setPosition(x, y);
    },
  };
}

/** A button of the kit: its face, which a press lands on, and the look it wears. */
export type ChromeButton = {
  readonly face: Phaser.GameObjects.NineSlice;
  /** The look worn read again, for a button whose liveness has moved. */
  dress(): void;
  /** The button sunk in a well, the kit's inactive tab, wearing no look of its own; or standing again. */
  latch(on: boolean): void;
  /** The button laid on another box. */
  place(box: Box): void;
};

/**
 * Whether a button is live, whether it wears the kit's steel in its piece's place and in no look, where
 * else on its surface its face takes the pointer than on its own box, and the sound its click is heard as.
 */
export type ButtonReach = {
  // Read while the button is built, so whatever it reads is declared before the button is made.
  readonly live?: () => boolean;
  readonly steel?: () => boolean;
  readonly reaches?: (x: number, y: number) => boolean;
  readonly sound?: SoundEffectName;
};

/**
 * The look a button wears: live, the pressed look while a left press that landed on it is held on
 * it, the hover look under the pointer.
 */
function lookOf(live: boolean, hovered: boolean, held: boolean): ButtonLook {
  return !live || !hovered ? 'normal' : held ? 'pressed' : 'hover';
}

/** The left button's release, on the canvas or off it, heard while the face stands. */
function onLeftLetGo(
  scene: Phaser.Scene,
  face: Phaser.GameObjects.GameObject,
  letGo: () => void,
): void {
  const released = (pointer: Phaser.Input.Pointer): void => {
    if (pressOf(pointer) === 'left') letGo();
  };
  scene.input.on('pointerup', released);
  const unheard = onLetGoOffCanvas(scene, (press) => {
    if (press === 'left') letGo();
  });
  // The scene outlives the face: a window of the menu is laid again at every step.
  face.once('destroy', () => {
    scene.input.off('pointerup', released);
    unheard();
  });
}

/**
 * A button of the kit on the box, its face named `name`, fitted to the box. Live, it reacts to a left
 * click, wears the hover look under the pointer, and the pressed look while a left press that landed
 * on it is held on it; dead, it wears neither, and the pointer on it is the arrow whatever a rest raises.
 */
export function createChromeButton(
  scene: Phaser.Scene,
  piece: ButtonPiece,
  laidOn: Box,
  name: string,
  { live = () => true, steel = () => false, reaches, sound = 'press' }: ButtonReach = {},
): ChromeButton {
  let box = laidOn;
  const face = takesThePointer(sliceOf(scene, buttonIn(piece, 'normal')).setName(name), reaches);
  reactsTo(face, () => (live() ? { ...CLICKS, sound } : NO_REACTION));
  let latched = false;
  let held = false;

  /** The piece the button stands as out of its well: the steel, or its piece in the look worn. */
  const wornPiece = (): Fitted =>
    steel() ? STEEL : buttonIn(piece, lookOf(live(), hover.hovered, held));
  // A look swaps the frame and lays nothing: a screen moves a face after it is made (`drawEnding`),
  // and laying it again would put it back on the box it was made on.
  const dress = (): void => {
    if (latched) return;
    const { frame } = wornPiece();
    if (face.frame.name !== frame) face.setFrame(frame);
  };
  const hover = onHover(face, dress, dress);

  face.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
    if (pressOf(pointer) !== 'left') return;
    held = true;
    dress();
  });
  onLeftLetGo(scene, face, () => {
    held = false;
    dress();
  });

  const stand = (): void => {
    fit(face, latched ? INACTIVE_TAB : wornPiece(), box);
  };
  stand();

  return {
    face,
    dress,
    latch(on: boolean): void {
      if (on === latched) return;
      latched = on;
      stand();
    },
    place(next: Box): void {
      box = next;
      stand();
    },
  };
}

/** A button of the kit taking no pointer of its own: its face, and the pointer on it or off it, told by what holds it. */
export type DrawnButton = {
  readonly face: Phaser.GameObjects.NineSlice;
  point(on: boolean): void;
  /** The button live, or dead. */
  live(on: boolean): void;
  /** The button laid on another box. */
  place(box: Box): void;
};

/** A button's face as it stands: live, as the kit draws it; greyed, darkened. */
function greyedFaceUnless(face: Phaser.GameObjects.NineSlice, live: boolean): void {
  if (live) face.clearTint();
  else face.setTint(darkeningOf(LOOK.greyedButton));
}

/** A button's face and word as it stands: live, as the kit draws them; greyed, darkened, its word in the greyed ink. */
export function greyedUnless(
  face: Phaser.GameObjects.NineSlice,
  word: Phaser.GameObjects.Text,
  live: boolean,
): void {
  greyedFaceUnless(face, live);
  word.setColor(css(live ? LOOK.metalInk : LOOK.greyedButtonInk));
}

/**
 * A button of the kit on the box, its face named `name`, fitted to the box and taking no pointer.
 * Live, it wears the hover look while it is told the pointer is on it, and the pressed look while a
 * left press made there is held; dead, it wears the kit's steel darkened, and no look.
 */
export function createDrawnButton(
  scene: Phaser.Scene,
  piece: ButtonPiece,
  laidOn: Box,
  name: string,
  liveFirst: boolean,
): DrawnButton {
  let box = laidOn;
  let live = liveFirst;
  let hovered = false;
  let held = false;
  const worn = (): Fitted => (live ? buttonIn(piece, lookOf(true, hovered, held)) : STEEL);
  const face = sliceOf(scene, worn()).setName(name);
  const stand = (): void => {
    fit(face, worn(), box);
  };
  stand();
  greyedFaceUnless(face, live);
  const dress = (): void => {
    const { frame } = worn();
    if (face.frame.name !== frame) face.setFrame(frame);
  };
  const pressedOn = (pointer: Phaser.Input.Pointer): void => {
    if (!live || !hovered || pressOf(pointer) !== 'left') return;
    held = true;
    dress();
  };
  scene.input.on('pointerdown', pressedOn);
  face.once('destroy', () => {
    scene.input.off('pointerdown', pressedOn);
  });
  onLeftLetGo(scene, face, () => {
    held = false;
    dress();
  });
  return {
    face,
    point(on) {
      hovered = on;
      dress();
    },
    live(on) {
      if (on === live) return;
      live = on;
      held = false;
      stand();
      greyedFaceUnless(face, live);
    },
    place(next) {
      box = next;
      stand();
    },
  };
}

/** A button of the kit wearing a sign and no word, the sign on its middle. */
export type SignButton = ChromeButton & {
  readonly sign: Phaser.GameObjects.Container;
  /** The sign drawn in that colour, its symbol's own where none is handed, `step` down and right of the middle. */
  ink(colour?: number, step?: number): void;
  /** The sign drawn as that symbol's glyph. */
  wear(symbol: CastSymbol): void;
};

/**
 * How far in from each end of a sign button its sign and the count beside it stand, how wide that
 * sign is drawn, and the gap between it and the count.
 */
const BESIDE_PAD = 11;
const BESIDE_SIGN = 18;
const BESIDE_GAP = 5;

/** How wide a sign button asks to stand for its sign and the count beside it, as the count now reads. */
export function besideWidth(count: Phaser.GameObjects.Text): number {
  return BESIDE_PAD + BESIDE_SIGN + BESIDE_GAP + ownBoxOf(count).width + BESIDE_PAD;
}

/**
 * A button of the kit on the box, its face named `name`, wearing the symbol's sign with no outline, in
 * its colour or the steel's greyed ink: on the box's middle, or with a count handed beside it, the two
 * together on the box's middle as `besideWidth` measures them.
 */
export function createSignButton(
  scene: Phaser.Scene,
  piece: ButtonPiece,
  wornFirst: CastSymbol,
  laidOn: Box,
  name: string,
  reach: ButtonReach = {},
  beside?: Phaser.GameObjects.Text,
): SignButton {
  const button = createChromeButton(scene, piece, laidOn, name, reach);
  const { steel = () => false } = reach;
  const sign = glyphMark(scene).setName(`${name}-sign`);
  beside?.setOrigin(0, 0.5);
  let symbol = wornFirst;
  let box = laidOn;
  let colour: number | undefined;
  let step = 0;
  const paint = (): void => {
    const inked = steel() ? LOOK.greyedInk : colour;
    const square = beside === undefined ? SIGN_SHARE * box.height : BESIDE_SIGN;
    asGlyph(sign, symbol, square, {
      outlined: false,
      ...(inked === undefined ? {} : { colour: inked }),
    });
  };
  const draw = (): void => {
    paint();
    const middle = box.y + box.height / 2;
    if (beside === undefined) {
      sign.setPosition(box.x + box.width / 2 + step, middle + step);
      return;
    }
    const left = box.x + (box.width - besideWidth(beside)) / 2 + BESIDE_PAD;
    sign.setPosition(left + BESIDE_SIGN / 2 + step, middle + step);
    beside.setY(middle);
    beside.x += left + BESIDE_SIGN + BESIDE_GAP - ownBoxOf(beside).x;
  };
  draw();
  return {
    ...button,
    sign,
    dress(): void {
      button.dress();
      paint();
    },
    place(next: Box): void {
      box = next;
      button.place(next);
      draw();
    },
    ink(next?: number, by = 0): void {
      colour = next;
      step = by;
      draw();
    },
    wear(next: CastSymbol): void {
      symbol = next;
      paint();
    },
  };
}
