import RECORD from 'virtual:licence-record';
import Phaser from 'phaser';
import { TUTORIALS } from '../rules/campaign';
import { ambientAnimation, onAmbientAnimation, pressAmbientAnimation } from './ambient-animation';
import { animationSpeed, pressAnimationSpeed } from './animation-speed';
import { balancedLines, balancedWrap } from './balanced-wrap';
import {
  type Bind,
  bindings,
  CONTROLS,
  type Control,
  invert,
  inverted,
  keyLabel,
  rebind,
  restoreDefaults,
  WHEELED,
  type Wheeled,
} from './bindings';
import type { ButtonSign } from './cast';
import {
  type ChromeWindow,
  createChromeButton,
  createChromeSlider,
  createChromeWindow,
  createLitWell,
  createPressableWell,
  createSignButton,
  greyedUnless,
  type LitWell,
  type SignButton,
  WINDOW_GOLD_MIDDLE,
  WINDOW_INSET,
  WINDOW_TITLE,
} from './chrome';
import { type ButtonPiece, LINE_UNDER, WINDOW_BAND_FOOT } from './chrome-kit';
import { CORNER_SQUARE, type CornerLayout, layOutCorner } from './corner-layout';
import { type Credit, creditsListed, LINKS, type Link, type MakersLine } from './credits';
import {
  addText,
  BAR_HEIGHT,
  type Box,
  DESIGN_HEIGHT,
  DESIGN_WIDTH,
  MARGIN,
  offMiddle,
  ownBoxOf,
  placedWhileUp,
  type SizedStyle,
  type Stratum,
  screenSize,
  stratumOf,
  UI_FONT,
  whileUp,
} from './design-space';
import { faintRule } from './drawn-lines';
import { asGlyph, glyphMark, SIGN_SHARE } from './glyphs';
import { interfaceSize, pressInterfaceSize, sizeRead } from './interface-size';
import type { Scroller } from './keys';
import { css, LOOK } from './look';
import { createPanel, type Held } from './panel';
import { drawPayout, type Payout, type PayoutLook } from './payout';
import { onClick, onHover } from './pointer';
import { campaignHeld } from './save-entry';
import { pointInBox } from './scroll';
import {
  type Heard,
  LOUDNESSES,
  loudnessAt,
  loudnessOf,
  pressSwitched,
  type Switched,
  setLoudness,
  switchedOn,
} from './sound-settings';
import { playSound, type SoundEffectName } from './sounds';
import { lightingReactions } from './stack';
import { type TextKey, text } from './text';
import { STANDOFF, type Tooltip } from './tooltip';

/** A warning: a window of its own, whose first button is the press it warns of, going through. */
export type Warning =
  | 'import-warning'
  | 'clear-warning'
  | 'abandon-warning'
  | 'launch-warning'
  | 'move-warning'
  | 'attack-warning';

/** Every window the menu opens. */
export type MenuWindow =
  | 'menu'
  | 'settings'
  | 'controls'
  | 'graphics'
  | 'sound'
  | 'gameplay'
  | 'manage-save'
  | 'credits'
  | Warning;

/** A window a press or a step back opens: every one but a warning. */
export type Opens = Exclude<MenuWindow, Warning>;

/**
 * What pressing a window's button does: opens the window it names, opens the main menu, abandons the
 * chronicle, steps back, one of the save's doors, marks every tutorial seen, forgets the tutorials
 * seen, or opens the licences' page.
 */
export type MenuPress =
  | 'manage-save'
  | 'settings'
  | 'controls'
  | 'graphics'
  | 'sound'
  | 'gameplay'
  | 'skip-tutorials'
  | 'reset-tutorials'
  | 'credits'
  | 'main-menu'
  | 'abandon'
  | 'export'
  | 'import'
  | 'clear'
  | 'licences'
  | 'back';

/** What each press's button reads. */
const LABELS: Record<MenuPress, TextKey> = {
  'manage-save': 'menu.manage-save',
  settings: 'menu.settings',
  controls: 'menu.controls',
  graphics: 'menu.graphics',
  sound: 'menu.sound',
  gameplay: 'menu.gameplay',
  'skip-tutorials': 'gameplay.skip-tutorials',
  'reset-tutorials': 'gameplay.reset-tutorials',
  credits: 'menu.credits',
  'main-menu': 'menu.main-menu',
  abandon: 'menu.abandon',
  export: 'manage-save.export',
  import: 'manage-save.import',
  clear: 'manage-save.clear',
  licences: 'credits.licences',
  back: 'control.back',
};

/** What each warning's press, going through, reads. */
const THROUGH: Record<Warning, TextKey> = {
  'import-warning': 'manage-save.import',
  'clear-warning': 'manage-save.clear',
  'abandon-warning': 'menu.abandon',
  'launch-warning': 'launch.button',
  'move-warning': 'declare-war.move',
  'attack-warning': 'declare-war.attack',
};

/**
 * The windows: the title each one reads, the lines under it, its buttons, and the one it closes back
 * to where it was not the first raised, none closing onto the screen standing. Controls and a warning
 * lay a pair of their own, and Credits its list over its pair.
 */
const WINDOWS: Record<
  MenuWindow,
  {
    readonly title: TextKey;
    readonly lines?: readonly TextKey[];
    /** The rows of settings, top down, over the buttons. */
    readonly settingRows?: readonly SettingRowAt[];
    /** The buttons listed one under the other, in order, or the two laid side by side. */
    readonly buttons?: readonly MenuPress[];
    readonly pair?: readonly [MenuPress, MenuPress];
    /** Whether the links stand under the buttons, and the version at the window's foot. */
    readonly linked?: true;
    readonly versioned?: true;
    readonly from?: Opens;
  }
> = {
  menu: {
    title: 'menu.menu',
    buttons: ['manage-save', 'settings', 'credits', 'main-menu'],
    linked: true,
    versioned: true,
  },
  settings: {
    title: 'menu.settings',
    buttons: ['controls', 'graphics', 'sound', 'gameplay'],
    from: 'menu',
  },
  controls: { title: 'menu.controls', from: 'settings' },
  graphics: {
    title: 'menu.graphics',
    settingRows: [fullscreenRow, sizeRow, speedRow, ambientRow],
    buttons: ['back'],
    from: 'settings',
  },
  sound: {
    title: 'menu.sound',
    settingRows: [
      (scene, y) => loudnessRow(scene, y, 'music'),
      (scene, y) => loudnessRow(scene, y, 'sound-effects'),
      (scene, y) => switchedRow(scene, y, 'mute-in-background'),
      (scene, y) => switchedRow(scene, y, 'streamer-mode'),
    ],
    buttons: ['back'],
    from: 'settings',
  },
  gameplay: {
    title: 'menu.gameplay',
    buttons: ['skip-tutorials', 'reset-tutorials', 'back'],
    from: 'settings',
  },
  'manage-save': {
    title: 'menu.manage-save',
    lines: ['manage-save.line'],
    buttons: ['export', 'import', 'clear', 'back'],
    from: 'menu',
  },
  credits: { title: 'menu.credits', pair: ['licences', 'back'], versioned: true, from: 'menu' },
  'import-warning': {
    title: 'menu.manage-save',
    lines: ['manage-save.line', 'manage-save.import-warning'],
    from: 'manage-save',
  },
  'clear-warning': {
    title: 'menu.manage-save',
    lines: ['manage-save.line', 'manage-save.clear-warning'],
    from: 'manage-save',
  },
  'abandon-warning': { title: 'navbar.chronicle', lines: ['abandon.warning'], from: 'menu' },
  'launch-warning': { title: 'navbar.chronicle', lines: ['launch.warning'] },
  'move-warning': { title: 'declare-war.title', lines: ['declare-war.warning'] },
  'attack-warning': { title: 'declare-war.title', lines: ['declare-war.warning'] },
};

/** A payout under the line heading it. */
export type HeadedPayout = { readonly heading: TextKey; readonly payout: Payout };

/**
 * What a window reads besides what it always does: a line after its own, a payout after that, a
 * button listed after its own, and a line under its buttons.
 */
export type Said = {
  readonly over?: TextKey;
  readonly payout?: HeadedPayout;
  readonly listed?: MenuPress;
  readonly under?: TextKey;
};

/** The window this one closes back to; nothing for one that closes onto the screen standing. */
export function behind(which: MenuWindow): Opens | undefined {
  return WINDOWS[which].from;
}

export const WINDOW_WIDTH = 480;
const PADDING = 30;

/** How wide what a window reads stands, its padding on either side. */
const ROOM = WINDOW_WIDTH - 2 * PADDING;

/** How far under a window's top what it reads under its title starts: a little over the band's foot. */
const READ_FROM = WINDOW_BAND_FOOT - 4;

/** How far a window kept as tall as the screen holds stands clear of the screen's top and of its foot. */
const SCREEN_CLEAR = 32;

/** How far under a window's top its rows are cut where they scroll: a little under the dark line at the band's foot. */
const CUT_OVER = WINDOW_BAND_FOOT + LINE_UNDER + 4;

/** How far over a window's buttons its rows are cut where they scroll, the faint rule standing on the cut. */
const CUT_UNDER = 16;

/** A button standing alone across a window, its height, and how far two buttons stand apart. */
export const BUTTON_WIDTH = 320;
export const BUTTON_HEIGHT = 40;
export const BUTTON_GAP = 14;

/** A row of a window: its height, and how far the next row stands below it. */
const ROW_HEIGHT = 32;
const ROW_GAP = 5;

/** A key's slot: how wide it stands, and how far apart a key's two stand. */
const SLOT_WIDTH = 120;
const SLOT_GAP = 10;

/** How far apart the last key's row and the first wheel's stand, the rule in the middle of that. */
const RULE_ROOM = 13;

/** How far apart the menu's last button and its links stand, the rule in the middle of that. */
export const LINKS_RULE_ROOM = 28;

/** How far apart two links stand. */
const LINK_GAP = 14;

/** How far apart two headings' blocks of the Credits list stand. */
const CREDITS_APART = 12;

/** How far under what a window reads its version stands. */
export const VERSION_GAP = 12;

/** Where a row's wells start and end, across the window. */
const ROW_LEFT = DESIGN_WIDTH / 2 - WINDOW_WIDTH / 2 + PADDING;
const ROW_RIGHT = DESIGN_WIDTH / 2 + WINDOW_WIDTH / 2 - PADDING;

/** A row of the Controls window: a control's two slots, or one of the wheel's two rows. */
type Row =
  | { readonly kind: 'control'; readonly control: Control }
  | { readonly kind: 'wheel'; readonly wheeled: Wheeled };

/** The Controls window's rows, top down: the keys', then the wheel's two under the rule. */
const ROWS: readonly Row[] = [
  ...CONTROLS.map((control): Row => ({ kind: 'control', control })),
  ...WHEELED.map((wheeled): Row => ({ kind: 'wheel', wheeled })),
];

/** What a wheel's row reads, and what its button reads with the wheel turning each way. */
const WHEEL_READS: Record<
  Wheeled,
  { readonly row: TextKey; readonly upright: TextKey; readonly inverted: TextKey }
> = {
  zoom: { row: 'wheel.zoom', upright: 'wheel.up-zooms-in', inverted: 'wheel.up-zooms-out' },
  scroll: {
    row: 'wheel.scroll',
    upright: 'wheel.up-scrolls-up',
    inverted: 'wheel.up-scrolls-down',
  },
};

/** How far that many rows reach, stacked top down. */
function rowsHeight(rows: number): number {
  return rows * ROW_HEIGHT + (rows - 1) * ROW_GAP;
}

/**
 * Where the middle of the row at that place stands, in rows stacked top down from `top`, the rule's
 * room standing over the row at `ruled` where one is named.
 */
function rowAt(top: number, index: number, ruled?: number): number {
  const past = ruled !== undefined && index >= ruled ? RULE_ROOM - ROW_GAP : 0;
  return top + index * (ROW_HEIGHT + ROW_GAP) + past + ROW_HEIGHT / 2;
}

/** How far the Controls window's rows reach below the top of its body, the rule's room among them. */
const ROWS_HEIGHT = rowsHeight(ROWS.length) + RULE_ROOM - ROW_GAP;

/** A window's words on its charcoal and in its wells, and on its gold band and its buttons. */
const INK = css(LOOK.charcoalInk);
const METAL_INK = css(LOOK.metalInk);

const LABEL_STYLE = { fontFamily: UI_FONT, fontSize: '18px', fontStyle: 'bold', color: INK };
export const WINDOW_BUTTON_STYLE = { ...LABEL_STYLE, color: METAL_INK };
const WELL_STYLE = { fontFamily: UI_FONT, fontSize: '16px', fontStyle: 'bold', color: INK };
const LINE_STYLE: SizedStyle = {
  fontFamily: UI_FONT,
  fontSize: '18px',
  color: INK,
  align: 'center',
  wordWrap: balancedWrap(ROOM),
};

/** A payout in a window: in the ink of the window's lines, its rows close. */
const PAYOUT_LOOK: PayoutLook = {
  style: { fontFamily: UI_FONT, fontSize: '18px', color: INK },
  pitch: 24,
};

const CREDITS_HEADING_STYLE: SizedStyle = {
  fontFamily: UI_FONT,
  fontSize: '14px',
  color: css(LOOK.creditsHeadingInk),
};
const MAKERS_STYLE: SizedStyle = { fontFamily: UI_FONT, fontSize: '18px', color: INK };
const VERSION_STYLE: SizedStyle = {
  fontFamily: UI_FONT,
  fontSize: '12px',
  color: css(LOOK.versionInk),
};

/** A window standing on the scrim, and the keyboard's one way into it. */
export type Opened = {
  readonly root: Phaser.GameObjects.Container;
  /** A key pressed while a slot listens binds there and is taken; nothing listens, nothing taken. */
  binds(press: Bind): boolean;
  /** What the wheel and the two keys that pan the map up and down scroll, in a window whose rows scroll. */
  readonly scrolls?: Scroller;
};

/**
 * What a window is pressed for: a button of its own, the step back the Back button takes, or a site
 * opened in a new tab; and the tooltip a rest on a link raises.
 */
export type Presses = {
  press(press: MenuPress): void;
  back(): void;
  open(address: string): void;
  readonly tooltip: Tooltip;
};

/**
 * A button of a window: its name, what it reads, the kit's button it is drawn as, what pressing it
 * does, and, where it can stand greyed, whether it stands live.
 */
export type WindowButton = {
  readonly name: string;
  readonly reads: string;
  readonly piece: ButtonPiece;
  readonly pressed: () => void;
  readonly live?: () => boolean;
};

/** The kit's button a window draws for a press: Back's gold, every other's bright silver. */
function pieceOf(press: MenuPress): ButtonPiece {
  return press === 'back' ? 'gold' : 'silver';
}

/**
 * Whether a press's button stands live, where it can stand greyed: Skip tutorials while a tutorial is
 * unseen, Reset tutorials while a tutorial is seen.
 */
function liveOf(press: MenuPress): (() => boolean) | undefined {
  switch (press) {
    case 'skip-tutorials':
      return () => campaignHeld().tutorialsSeen.length < TUTORIALS.length;
    case 'reset-tutorials':
      return () => campaignHeld().tutorialsSeen.length > 0;
    case 'manage-save':
    case 'settings':
    case 'controls':
    case 'graphics':
    case 'sound':
    case 'gameplay':
    case 'credits':
    case 'main-menu':
    case 'abandon':
    case 'export':
    case 'import':
    case 'clear':
    case 'licences':
    case 'back':
      return undefined;
  }
}

/**
 * A button of a window on the box, its label on its middle; one that can stand greyed stands as the
 * kit's steel while it is not live, reacting to no press, and is laid again by its `stand`.
 */
function buttonOn(
  scene: Phaser.Scene,
  { name, reads, piece, pressed, live }: WindowButton,
  box: Box,
): {
  face: Phaser.GameObjects.NineSlice;
  label: Phaser.GameObjects.Text;
  stand: (() => void) | undefined;
} {
  const lives = live ?? (() => true);
  const button = createChromeButton(scene, piece, box, name, {
    live: lives,
    steel: () => !lives(),
  });
  const { face } = button;
  const label = addText(
    scene,
    box.x + box.width / 2,
    box.y + box.height / 2,
    reads,
    WINDOW_BUTTON_STYLE,
  )
    .setOrigin(0.5)
    .setName(`${name}-label`);
  const stand =
    live === undefined
      ? undefined
      : (): void => {
          button.place(box);
          greyedUnless(face, label, live());
        };
  stand?.();
  onClick(face, () => {
    if (lives()) pressed();
  });
  return { face, label, stand };
}

/**
 * Buttons of a window on their boxes, each as `buttonOn` lays it, every one that can stand greyed laid
 * again after a press of any that can.
 */
function buttonsOn(
  scene: Phaser.Scene,
  laid: readonly { readonly button: WindowButton; readonly box: Box }[],
): Phaser.GameObjects.GameObject[] {
  const stands: (() => void)[] = [];
  const standAll = (): void => {
    for (const stand of stands) stand();
  };
  return laid.flatMap(({ button, box }) => {
    const pressed =
      button.live === undefined
        ? button.pressed
        : (): void => {
            button.pressed();
            // A press of a button that can stand greyed must not lay its window again: that destroys its faces.
            standAll();
          };
    const { face, label, stand } = buttonOn(scene, { ...button, pressed }, box);
    if (stand !== undefined) stands.push(stand);
    return [face, label];
  });
}

/**
 * A button standing alone across a window, in the kit's gold or its bright silver, centred on `x` and
 * `y`: its face, its label, and the box it is laid on.
 */
export function createButton(
  scene: Phaser.Scene,
  piece: ButtonPiece,
  x: number,
  y: number,
  name: string,
  reads: string,
  pressed: () => void,
): { face: Phaser.GameObjects.NineSlice; label: Phaser.GameObjects.Text; box: Box } {
  const box = {
    x: x - BUTTON_WIDTH / 2,
    y: y - BUTTON_HEIGHT / 2,
    width: BUTTON_WIDTH,
    height: BUTTON_HEIGHT,
  };
  const { face, label } = buttonOn(scene, { name, reads, piece, pressed }, box);
  return { face, label, box };
}

/** Buttons side by side across a window's room, their middles on `y`. */
export function sideBySide(
  scene: Phaser.Scene,
  y: number,
  buttons: readonly WindowButton[],
): Phaser.GameObjects.GameObject[] {
  const width = (ROOM - (buttons.length - 1) * BUTTON_GAP) / buttons.length;
  return buttonsOn(
    scene,
    buttons.map((button, index) => ({
      button,
      box: {
        x: ROW_LEFT + index * (width + BUTTON_GAP),
        y: y - BUTTON_HEIGHT / 2,
        width,
        height: BUTTON_HEIGHT,
      },
    })),
  );
}

/** How a window's buttons stand: one under the other, or a pair side by side. */
type Laid =
  | { readonly kind: 'column'; readonly buttons: readonly WindowButton[] }
  | { readonly kind: 'pair'; readonly pair: readonly [WindowButton, WindowButton] };

/** A window's buttons laid in its body, from `body` down. */
function buttonsLaid(
  scene: Phaser.Scene,
  which: MenuWindow,
  laid: Laid,
  body: number,
): Phaser.GameObjects.GameObject[] {
  switch (laid.kind) {
    case 'column':
      return buttonsOn(
        scene,
        laid.buttons.map((button, index) => ({
          button,
          box: {
            x: (DESIGN_WIDTH - BUTTON_WIDTH) / 2,
            y: body + rowsAbove(which) + index * (BUTTON_HEIGHT + BUTTON_GAP),
            width: BUTTON_WIDTH,
            height: BUTTON_HEIGHT,
          },
        })),
      );
    case 'pair':
      return sideBySide(scene, body + BUTTON_HEIGHT / 2, laid.pair);
  }
}

/** How far down a window's body its buttons stand, under its rows of settings where it holds any. */
function rowsAbove(which: MenuWindow): number {
  const { settingRows } = WINDOWS[which];
  return settingRows === undefined ? 0 : rowsHeight(settingRows.length) + PADDING;
}

/** How far below the title a window's own content reaches, the padding above it included. */
function bodyHeight(which: MenuWindow, laid: Laid): number {
  if (which === 'controls') return PADDING + ROWS_HEIGHT + PADDING + BUTTON_HEIGHT;
  switch (laid.kind) {
    case 'pair':
      return PADDING + BUTTON_HEIGHT;
    case 'column': {
      const count = laid.buttons.length;
      if (count === 0) return 0;
      return PADDING + rowsAbove(which) + count * BUTTON_HEIGHT + (count - 1) * BUTTON_GAP;
    }
  }
}

/** A row's label, on the left of the window. */
function rowLabel(scene: Phaser.Scene, reads: string, y: number): Phaser.GameObjects.Text {
  return addText(scene, ROW_LEFT, y, reads, LABEL_STYLE).setOrigin(0, 0.5);
}

/** A well's words on its middle, named after the well, and what the well stands as. */
function wellRead(
  scene: Phaser.Scene,
  box: Box,
  name: string,
  well: Pick<LitWell, 'face' | 'veil'>,
): { label: Phaser.GameObjects.Text; parts: Phaser.GameObjects.GameObject[] } {
  const label = addText(scene, box.x + box.width / 2, box.y + box.height / 2, '', WELL_STYLE)
    .setOrigin(0.5)
    .setName(`${name}-label`);
  return { label, parts: [well.face, well.veil, label] };
}

/** A well a press turns on the box, named `name`, its words on its middle, heard as the switch. */
function wellOn(
  scene: Phaser.Scene,
  box: Box,
  name: string,
  pressed: () => void,
): { label: Phaser.GameObjects.Text; parts: Phaser.GameObjects.GameObject[] } {
  const well = createPressableWell(scene, box, name, 'switch');
  onClick(well.face, pressed);
  return wellRead(scene, box, name, well);
}

/**
 * A well on the box, named `name`, its words on its middle, held by the panel it stands in: lighter
 * while the panel points at it, a left click through the panel pressing it, heard as the sound.
 */
function heldWellOn(
  scene: Phaser.Scene,
  box: Box,
  name: string,
  sound: SoundEffectName,
  pressed: () => void,
): {
  well: LitWell;
  label: Phaser.GameObjects.Text;
  parts: Phaser.GameObjects.GameObject[];
  held: Held;
} {
  const well = createLitWell(scene, box, name);
  const held = { box, reactions: lightingReactions((on) => well.light(on)), press: pressed, sound };
  return { well, ...wellRead(scene, box, name, well), held };
}

/** The box of a row's one well, right of its label, as wide as a control's two slots. */
function turningBox(y: number): Box {
  const width = 2 * SLOT_WIDTH + SLOT_GAP;
  return { x: ROW_RIGHT - width, y: y - ROW_HEIGHT / 2, width, height: ROW_HEIGHT };
}

/** A row a press turns: its label, and its one well right of it. */
function turningRow(
  scene: Phaser.Scene,
  y: number,
  name: string,
  reads: string,
  pressed: () => void,
): { parts: Phaser.GameObjects.GameObject[]; label: Phaser.GameObjects.Text } {
  const { parts, label } = wellOn(scene, turningBox(y), name, pressed);
  return { parts: [rowLabel(scene, reads, y), ...parts], label };
}

/**
 * What a window holds that scrolls where the screen holds the window not whole: its parts, the things
 * among them a press reacts to, and how far down the window's buttons stand under them as the window
 * asks.
 */
type WindowRows = {
  readonly parts: readonly Phaser.GameObjects.GameObject[];
  readonly held: readonly Held[];
  readonly buttons: number;
};

/**
 * The Controls window's body: its rows, each its label on the left, the rule over the wheel's two, and
 * the two buttons under them. A slot pressed listens for the key that binds it, standing as the kit's
 * field while it does, and the next press of anything else lets go of it.
 */
function layControls(
  scene: Phaser.Scene,
  top: number,
  back: () => void,
): {
  readonly rows: WindowRows;
  readonly buttons: readonly Phaser.GameObjects.GameObject[];
  binds(press: Bind): boolean;
} {
  /** The slot waiting for a key, and nothing while none waits. */
  let listening: { control: Control; slot: number } | undefined;
  const slots: {
    control: Control;
    slot: number;
    well: LitWell;
    label: Phaser.GameObjects.Text;
  }[] = [];
  const wheels: { wheeled: Wheeled; label: Phaser.GameObjects.Text }[] = [];
  const held: Held[] = [];

  const paint = (): void => {
    const bound = bindings();
    for (const each of slots) {
      const bind = bound[each.control][each.slot];
      const waiting = listening?.control === each.control && listening.slot === each.slot;
      each.well.field(waiting);
      each.label.setText(
        waiting ? text('controls.press') : bind === undefined ? '' : keyLabel(bind),
      );
    }
    for (const { wheeled, label } of wheels) {
      const reads = WHEEL_READS[wheeled];
      label.setText(text(inverted()[wheeled] ? reads.inverted : reads.upright));
    }
  };

  const rowOf = (row: Row, y: number): Phaser.GameObjects.GameObject[] => {
    switch (row.kind) {
      case 'control': {
        const { control } = row;
        return [
          rowLabel(scene, text(`control.${control}`), y),
          ...[0, 1].flatMap((slot) => {
            const box = {
              x: ROW_RIGHT - (2 - slot) * SLOT_WIDTH - (1 - slot) * SLOT_GAP,
              y: y - ROW_HEIGHT / 2,
              width: SLOT_WIDTH,
              height: ROW_HEIGHT,
            };
            const name = `controls-${control}-${slot}`;
            const drawn = heldWellOn(scene, box, name, 'press', () => {
              listening = { control, slot };
              paint();
            });
            slots.push({ control, slot, well: drawn.well, label: drawn.label });
            held.push(drawn.held);
            return drawn.parts;
          }),
        ];
      }
      case 'wheel': {
        const { wheeled } = row;
        const drawn = heldWellOn(
          scene,
          turningBox(y),
          `controls-wheel-${wheeled}`,
          'switch',
          () => {
            listening = undefined;
            invert(wheeled);
            paint();
          },
        );
        wheels.push({ wheeled, label: drawn.label });
        held.push(drawn.held);
        return [rowLabel(scene, text(WHEEL_READS[wheeled].row), y), ...drawn.parts];
      }
    }
  };

  const rows = ROWS.flatMap((row, index) => rowOf(row, rowAt(top, index, CONTROLS.length)));
  const ruleTop = rowAt(top, CONTROLS.length - 1) + ROW_HEIGHT / 2 + (RULE_ROOM - 1) / 2;
  rows.push(faintRule(scene, ROW_LEFT, ruleTop, ROOM).setName('controls-rule'));
  const buttonsTop = top + ROWS_HEIGHT + PADDING;

  const buttons = sideBySide(scene, buttonsTop + BUTTON_HEIGHT / 2, [
    {
      name: 'controls-default',
      reads: text('controls.default'),
      piece: 'silver',
      pressed: () => {
        listening = undefined;
        restoreDefaults();
        paint();
      },
    },
    {
      name: 'controls-back',
      reads: text('control.back'),
      piece: pieceOf('back'),
      pressed: () => {
        listening = undefined;
        back();
      },
    },
  ]);

  paint();
  return {
    rows: { parts: rows, held, buttons: buttonsTop },
    buttons,
    binds(press) {
      if (listening === undefined) return false;
      rebind(listening.control, listening.slot, press);
      listening = undefined;
      paint();
      return true;
    },
  };
}

/**
 * A row of a setting the game keeps, reading it, a press turning it and the row reading it again, and
 * again at every change `follows` hears until the row goes, where one is handed.
 */
function keptRow(
  scene: Phaser.Scene,
  y: number,
  name: string,
  row: string,
  reads: () => string,
  press: () => void,
  follows?: (heard: () => void) => () => void,
): Phaser.GameObjects.GameObject[] {
  const { parts, label } = turningRow(scene, y, name, row, () => {
    press();
    read();
  });
  const read = (): void => {
    label.setText(reads());
  };
  read();
  // The menu's scene never shuts down: the row going is what has to take this off.
  if (follows !== undefined) label.once('destroy', follows(read));
  return parts;
}

/** What a row a press turns on or off reads, On or Off. */
function onOffRead(on: boolean): string {
  return text(on ? 'graphics.on' : 'graphics.off');
}

/** The Ambient animation row, reading whether what loops by itself moves, a press turning it. */
function ambientRow(scene: Phaser.Scene, y: number): Phaser.GameObjects.GameObject[] {
  return keptRow(
    scene,
    y,
    'graphics-ambient-animation',
    text('graphics.ambient-animation'),
    () => onOffRead(ambientAnimation()),
    pressAmbientAnimation,
    onAmbientAnimation,
  );
}

/** The Animation speed row, reading the speed, a press moving it to the next. */
function speedRow(scene: Phaser.Scene, y: number): Phaser.GameObjects.GameObject[] {
  return keptRow(
    scene,
    y,
    'graphics-animation-speed',
    text('graphics.animation-speed'),
    () => text('graphics.speed', { speed: animationSpeed() }),
    () => {
      pressAnimationSpeed(scene.game.scene);
    },
  );
}

/** The Interface size row, reading the size, a press moving it to the next. */
function sizeRow(scene: Phaser.Scene, y: number): Phaser.GameObjects.GameObject[] {
  return keptRow(
    scene,
    y,
    'graphics-interface-size',
    text('graphics.interface-size'),
    () => sizeRead(interfaceSize()),
    () => {
      pressInterfaceSize(scene.scale);
    },
  );
}

/**
 * A loudness's row: its slider setting how loud that kind of what is heard is, its track ending a
 * little left of the room the loudness is read in at the row's right end, heard as the switch as it is
 * let go.
 */
function loudnessRow(
  scene: Phaser.Scene,
  y: number,
  heard: Heard,
): Phaser.GameObjects.GameObject[] {
  const name = `sound-${heard}`;
  const reads = (loudness: number): string => text('sound.loudness', { loudness });
  const reading = addText(scene, ROW_RIGHT, y, reads(LOUDNESSES[LOUDNESSES.length - 1]), WELL_STYLE)
    .setOrigin(1, 0.5)
    .setName(`${name}-label`);
  const read = (): void => {
    reading.setText(reads(loudnessOf(heard)));
    slider.stand(loudnessOf(heard) / 100);
  };
  const slider = createChromeSlider(
    scene,
    name,
    // Measured before `read` sets the loudness: the reading stands at 100%, its widest, until then.
    { right: ROW_RIGHT - ownBoxOf(reading).width - 10, y, height: ROW_HEIGHT },
    {
      moved: (share) => {
        const loudness = loudnessAt(share);
        if (loudness === loudnessOf(heard)) return;
        setLoudness(heard, loudness);
        read();
      },
      letGo: () => {
        playSound(scene.game, 'switch');
      },
    },
  );
  read();
  return [rowLabel(scene, text(`sound.${heard}`), y), ...slider.parts, reading];
}

/** A row of the Sound window reading whether its setting is on, a press turning it. */
function switchedRow(
  scene: Phaser.Scene,
  y: number,
  setting: Switched,
): Phaser.GameObjects.GameObject[] {
  return keptRow(
    scene,
    y,
    `sound-${setting}`,
    text(`sound.${setting}`),
    () => onOffRead(switchedOn(setting)),
    () => {
      pressSwitched(setting);
    },
  );
}

/** The Fullscreen row, a press asking the browser and the row reading what it did. */
function fullscreenRow(scene: Phaser.Scene, y: number): Phaser.GameObjects.GameObject[] {
  const { parts, label } = turningRow(
    scene,
    y,
    'graphics-fullscreen',
    text('graphics.fullscreen'),
    () => {
      scene.scale.toggleFullscreen();
    },
  );
  const read = (): void => {
    label.setText(onOffRead(scene.scale.isFullscreen));
  };
  read();
  const unheard = [Phaser.Scale.Events.ENTER_FULLSCREEN, Phaser.Scale.Events.LEAVE_FULLSCREEN].map(
    (event) => whileUp(scene, scene.scale, event, read),
  );
  // The menu's scene never shuts down: the window going is what has to take these off.
  label.once('destroy', () => {
    for (const off of unheard) off();
  });
  return parts;
}

/** A row of a setting, its middle on `y`: its parts. */
type SettingRowAt = (scene: Phaser.Scene, y: number) => Phaser.GameObjects.GameObject[];

/** The rows of settings in a window, top down from `top`. */
function laySettingRows(
  scene: Phaser.Scene,
  root: Phaser.GameObjects.Container,
  rows: readonly SettingRowAt[],
  top: number,
): void {
  rows.forEach((row, index) => {
    root.add(row(scene, rowAt(top, index)));
  });
}

/** A line a window reads, its lines balanced across the window, named `name`. */
function lineOf(scene: Phaser.Scene, reads: string, name: string): Phaser.GameObjects.Text {
  return addText(scene, 0, 0, reads, LINE_STYLE).setOrigin(0.5, 0).setName(name);
}

/** A line a window reads of an entry, named after the entry. */
function entryLine(scene: Phaser.Scene, key: TextKey): Phaser.GameObjects.Text {
  return lineOf(scene, text(key), key);
}

/** How far a run of lines reaches, the padding above each included. */
function linesHeight(lines: readonly Phaser.GameObjects.Text[]): number {
  return lines.reduce((sum, line) => sum + PADDING + line.height, 0);
}

/** The button for a press, named `${owner}-${press}`, reacting with `pressed`. */
export function pressButton(
  owner: string,
  press: MenuPress,
  pressed: (press: MenuPress) => void,
): WindowButton {
  return {
    name: `${owner}-${press}`,
    reads: text(LABELS[press]),
    piece: pieceOf(press),
    pressed: () => pressed(press),
    live: liveOf(press),
  };
}

/** The buttons a window lists, the one said after them last. */
function buttonsOf(which: MenuWindow, on: Presses, { listed }: Said): WindowButton[] {
  const presses = [...(WINDOWS[which].buttons ?? []), ...(listed === undefined ? [] : [listed])];
  return presses.map((press) => pressButton(which, press, on.press));
}

/** A window of the menu other than a warning, centred on the design space. */
export function createWindow(
  scene: Phaser.Scene,
  which: Opens,
  on: Presses,
  said: Said = {},
): Opened {
  const { pair } = WINDOWS[which];
  const laid: Laid =
    pair === undefined
      ? { kind: 'column', buttons: buttonsOf(which, on, said) }
      : {
          kind: 'pair',
          pair: [pressButton(which, pair[0], on.press), pressButton(which, pair[1], on.press)],
        };
  return layWindow(scene, which, laid, on, said);
}

/** A warning, centred on the design space, the press it warns of, `through`, beside its Back. */
export function createWarning(
  scene: Phaser.Scene,
  which: Warning,
  on: Presses,
  through: () => void,
  said: Said = {},
): Opened {
  const going: WindowButton = {
    name: `${which}-through`,
    reads: text(THROUGH[which]),
    piece: 'silver',
    pressed: through,
  };
  const pair = [going, pressButton(which, 'back', on.press)] as const;
  return layWindow(scene, which, { kind: 'pair', pair }, on, said);
}

/** Something a window reads, centred across it: its objects, how tall it stands, and its top laid at `top`. */
type CentredRead = {
  readonly parts: readonly Phaser.GameObjects.GameObject[];
  readonly height: number;
  place(top: number): void;
};

/** A run of the Credits list, and the addresses on it a press reacts to, where it now stands. */
type CreditsRead = CentredRead & { held(): readonly Held[] };

/** What keeps an address on one row of its line: its spaces, drawn as spaces that break nothing. */
const UNBROKEN = ' ';

/**
 * A makers' line in the fewest rows the window's room allows, each row named `${name}-${row}`, and
 * each address on it underlined by a thin line of its ink, thicker under the pointer, a left click on
 * it opening its site.
 */
function makersLaid(scene: Phaser.Scene, line: MakersLine, name: string, on: Presses): CreditsRead {
  const drawn = line
    .map(({ reads, opens }) => (opens === undefined ? reads : reads.replaceAll(' ', UNBROKEN)))
    .join('');
  const first = addText(scene, 0, 0, drawn, MAKERS_STYLE).setOrigin(0.5, 0);
  const measure = (shown: string): number => first.context.measureText(shown).width;
  const shown = balancedLines(drawn, measure, ROOM).map((row) => row.replaceAll(UNBROKEN, ' '));
  const rows = shown.map((reads, index) =>
    (index === 0 ? first.setText(reads) : addText(scene, 0, 0, reads, MAKERS_STYLE))
      .setOrigin(0.5, 0)
      .setName(`${name}-${index}`),
  );
  /** Where each row starts in what the line draws, a space taken at each break. */
  const starts = shown.map((_, index) =>
    shown.slice(0, index).reduce((at, row) => at + row.length + 1, 0),
  );

  let from = 0;
  const addresses = line.flatMap(({ reads, opens }, index) => {
    const at = from;
    from += reads.length;
    if (opens === undefined) return [];
    const row = starts.filter((start) => start <= at).length - 1;
    const before = shown[row].slice(0, at - starts[row]);
    const x = DESIGN_WIDTH / 2 - Math.ceil(measure(shown[row])) / 2 + measure(before);
    const width = measure(reads);
    const rule = scene.add
      .rectangle(x, 0, width, 1, LOOK.charcoalInk)
      .setOrigin(0, 0)
      .setName(`${name}-address-${index}-rule`);
    return [{ row, x, width, rule, opens }];
  });

  return {
    parts: [...rows, ...addresses.map(({ rule }) => rule)],
    height: rows.reduce((sum, row) => sum + row.height, 0),
    place(top) {
      let y = top;
      for (const row of rows) {
        row.setPosition(DESIGN_WIDTH / 2, y);
        y += row.height;
      }
      for (const { row, rule } of addresses) {
        const label = rows[row];
        rule.setY(ownBoxOf(label).y + label.getTextMetrics().ascent + 2);
      }
    },
    held: () =>
      addresses.map(({ row, x, width, rule, opens }) => ({
        box: { x, y: rows[row].y, width, height: rows[row].height },
        reactions: lightingReactions((lit) => rule.setSize(width, lit ? 2 : 1)),
        press: () => on.open(opens),
        sound: 'press',
      })),
  };
}

/** A thing given: its heading, named `name`, over its makers' lines, named after it. */
function creditLaid(
  scene: Phaser.Scene,
  { heading, lines }: Credit,
  name: string,
  on: Presses,
): CreditsRead {
  const label = addText(scene, 0, 0, heading, CREDITS_HEADING_STYLE)
    .setOrigin(0.5, 0)
    .setName(name);
  const makers = lines.map((line, index) => makersLaid(scene, line, `${name}-${index}`, on));
  return {
    parts: [label, ...makers.flatMap(({ parts }) => parts)],
    height: makers.reduce((sum, { height }) => sum + height, label.height),
    place(top) {
      label.setPosition(DESIGN_WIDTH / 2, top);
      let y = top + label.height;
      for (const each of makers) {
        each.place(y);
        y += each.height;
      }
    },
    held: () => makers.flatMap((each) => each.held()),
  };
}

/** The Credits window's list, read off the packs' licence record, each heading's block a little apart. */
function creditsLaid(scene: Phaser.Scene, on: Presses): CreditsRead {
  const credits = creditsListed(RECORD).map((credit, index) =>
    creditLaid(scene, credit, `credits-${index}`, on),
  );
  return {
    parts: credits.flatMap(({ parts }) => parts),
    height:
      credits.reduce((sum, { height }) => sum + height, 0) + (credits.length - 1) * CREDITS_APART,
    place(top) {
      let y = top;
      for (const each of credits) {
        each.place(y);
        y += each.height + CREDITS_APART;
      }
    },
    held: () => credits.flatMap((each) => each.held()),
  };
}

/** A payout under its heading, half a row of room under its total. */
function headedPayoutLaid(
  scene: Phaser.Scene,
  which: MenuWindow,
  { heading, payout }: HeadedPayout,
): CentredRead {
  const line = entryLine(scene, heading);
  const drawn = drawPayout(scene, payout, PAYOUT_LOOK, which, line.height + 4);
  let placed = 0;
  return {
    parts: [line, ...drawn.parts],
    height: drawn.totalMiddle + PAYOUT_LOOK.pitch / 2,
    place(top) {
      line.setPosition(DESIGN_WIDTH / 2, top);
      for (const part of drawn.parts) part.y += top - placed;
      placed = top;
    },
  };
}

/** The version the build was made at, named after the panel it stands at the foot of. */
export function versionLine(scene: Phaser.Scene, owner: string): Phaser.GameObjects.Text {
  return addText(scene, 0, 0, import.meta.env.BUILD_VERSION, VERSION_STYLE)
    .setOrigin(0.5, 0)
    .setName(`${owner}-version`);
}

/** How far the links reach, the rule's room over them included. */
const LINKS_HEIGHT = LINKS_RULE_ROOM + CORNER_SQUARE;

/** What a link is pressed for: its site opened in a new tab, and its name raised on the tooltip. */
export type Linking = Pick<Presses, 'open' | 'tooltip'>;

/**
 * A link on the box, a well wearing its mark: the rest on it raises its name under it on the
 * tooltip, and a left click on it opens its site.
 */
function linkOn(
  scene: Phaser.Scene,
  { sign, reads, opens }: Link,
  box: Box,
  on: Linking,
): Phaser.GameObjects.GameObject[] {
  const { face, veil } = createPressableWell(scene, box, sign, 'press');
  const mark = asGlyph(glyphMark(scene), sign, SIGN_SHARE * box.height)
    .setPosition(box.x + box.width / 2, box.y + box.height / 2)
    .setName(`${sign}-sign`);
  onClick(face, () => on.open(opens));
  onHover(
    face,
    () => {
      const { x, y } = offMiddle();
      on.tooltip.under(face, text(reads), box.x + x, box.y + box.height + STANDOFF + y);
    },
    () => {
      on.tooltip.hide();
    },
  );
  return [face, veil, mark];
}

/** The faint rule across a window's room, named `name`, in the middle of the links' rule's room from `top` down. */
export function ruleOver(
  scene: Phaser.Scene,
  top: number,
  name: string,
): Phaser.GameObjects.Rectangle {
  return faintRule(scene, ROW_LEFT, top + (LINKS_RULE_ROOM - 1) / 2, ROOM).setName(name);
}

/** The menu's links in a row centred across the window from `top` down. */
export function linksRow(
  scene: Phaser.Scene,
  top: number,
  on: Linking,
): Phaser.GameObjects.GameObject[] {
  const across = LINKS.length * CORNER_SQUARE + (LINKS.length - 1) * LINK_GAP;
  return LINKS.flatMap((link, index) => {
    const box = {
      x: (DESIGN_WIDTH - across) / 2 + index * (CORNER_SQUARE + LINK_GAP),
      y: top,
      width: CORNER_SQUARE,
      height: CORNER_SQUARE,
    };
    return linkOn(scene, link, box, on);
  });
}

/**
 * One window: its panel with the gold band, its title on the gold, its lines, the payout said or the
 * Credits list, its buttons, the links, the line said under them, and the version at its foot. The
 * caller takes the window down.
 */
function layWindow(
  scene: Phaser.Scene,
  which: MenuWindow,
  laid: Laid,
  on: Presses,
  said: Said,
): Opened {
  const shape = WINDOWS[which];
  const title = addText(scene, 0, 0, text(shape.title), WINDOW_TITLE)
    .setOrigin(0.5)
    .setName(`${which}-title`);
  const over = [...(shape.lines ?? []), ...(said.over === undefined ? [] : [said.over])].map(
    (key) => entryLine(scene, key),
  );
  const payout =
    said.payout === undefined ? undefined : headedPayoutLaid(scene, which, said.payout);
  const payoutHeight = payout === undefined ? 0 : PADDING + payout.height;
  const credits = which === 'credits' ? creditsLaid(scene, on) : undefined;
  const creditsHeight = credits === undefined ? 0 : PADDING + credits.height;
  const linksHeight = shape.linked === undefined ? 0 : LINKS_HEIGHT;
  const under = said.under === undefined ? [] : [entryLine(scene, said.under)];
  const version = shape.versioned === undefined ? undefined : versionLine(scene, which);
  const versionHeight = version === undefined ? 0 : VERSION_GAP + version.height;

  const height =
    READ_FROM +
    linesHeight(over) +
    payoutHeight +
    creditsHeight +
    bodyHeight(which, laid) +
    linksHeight +
    linesHeight(under) +
    versionHeight +
    PADDING;
  const top = Math.round((DESIGN_HEIGHT - height) / 2);
  const middle = DESIGN_WIDTH / 2;

  const chrome = titledWindow(scene, title, top, height);
  let y = top + READ_FROM;
  for (const line of over) {
    line.setPosition(middle, y + PADDING);
    y += PADDING + line.height;
  }
  payout?.place(y + PADDING);
  y += payoutHeight;
  credits?.place(y + PADDING);
  y += creditsHeight;
  const body = y + PADDING;
  y += bodyHeight(which, laid);
  const links = y;
  y += linksHeight;
  for (const line of under) {
    line.setPosition(middle, y + PADDING);
    y += PADDING + line.height;
  }
  version?.setPosition(middle, y + VERSION_GAP);

  const root = scene.add
    .container(0, 0, [...chrome.parts, title, ...over, ...(payout?.parts ?? []), ...under])
    .setName(which);
  const foot = [
    ...buttonsLaid(scene, which, laid, body),
    ...(version === undefined ? [] : [version]),
  ];
  if (shape.linked !== undefined) {
    root.add(ruleOver(scene, links, 'menu-links-rule'));
    root.add(linksRow(scene, links + LINKS_RULE_ROOM, on));
  }
  if (shape.settingRows !== undefined) laySettingRows(scene, root, shape.settingRows, body);

  const asked = { root, chrome, top, height };
  if (credits !== undefined) {
    const rows = { parts: credits.parts, held: credits.held(), buttons: body };
    return { root, binds: () => false, scrolls: heldOnScreen(scene, which, asked, rows, foot) };
  }
  if (which === 'controls') {
    const controls = layControls(scene, body, on.back);
    const buttons = [...foot, ...controls.buttons];
    const scrolls = heldOnScreen(scene, which, asked, controls.rows, buttons);
    return { root, binds: controls.binds, scrolls };
  }
  root.add(foot);
  return { root: aboutTheMiddle(root), binds: () => false };
}

/**
 * The window laid from `top` as tall as it asks, stood about the middle of the screen no taller than it
 * holds, now and at every change of window, its rows scrolling in a panel; the root going takes it down.
 */
function heldOnScreen(
  scene: Phaser.Scene,
  which: MenuWindow,
  {
    root,
    chrome,
    top,
    height,
  }: {
    readonly root: Phaser.GameObjects.Container;
    readonly chrome: ChromeWindow;
    readonly top: number;
    readonly height: number;
  },
  rows: WindowRows,
  foot: readonly Phaser.GameObjects.GameObject[],
): Scroller {
  /** Where the rows end as the window asks, a little over their buttons. */
  const rowsFoot = rows.buttons - CUT_UNDER;
  const rule = faintRule(scene, ROW_LEFT, rowsFoot, ROOM).setName(`${which}-rows-rule`);
  const under = scene.add.container(0, 0, [...foot, rule]);
  root.add(under);
  // After the root: a layer added later stands over it.
  const layer = scene.add.layer();
  const holder = scene.add.container(0, 0, [...rows.parts]);
  const held = rows.held.map((thing) => ({
    ...thing,
    liesUnder: (x: number, y: number) => {
      const at = holder.getLocalPoint(x, y);
      return pointInBox(thing.box, at.x, at.y);
    },
  }));

  /**
   * How the window stands on the screen as it now is: how far across and down from where it was laid,
   * how far its foot is raised, and the frame its rows are cut at.
   */
  const standing = () => {
    const off = offMiddle();
    const tall = Math.min(height, Math.floor(screenSize().height - 2 * SCREEN_CLEAR));
    const raised = height - tall;
    const down = Math.round(off.y + (DESIGN_HEIGHT - tall) / 2) - top;
    // A whole cut: the panel reads its reach as the rows' foot less the cut, and a fraction carried by
    // both leaves a sliver of reach, and a scrollbar, on rows standing whole.
    const cut = Math.round(top + CUT_OVER + down);
    const frame = {
      x: windowBox(top, tall).x + WINDOW_INSET + off.x,
      y: cut,
      width: WINDOW_WIDTH - 2 * WINDOW_INSET,
      height: rowsFoot - raised - top - CUT_OVER,
    };
    return { across: off.x, down, tall, raised, frame, foot: cut + rowsFoot - top - CUT_OVER };
  };

  const at = standing();
  const panel = createPanel(
    { scene, on: stratumOf(layer, scene.cameras.main), follow: () => {} },
    { name: `${which}-rows`, frame: at.frame, parts: [holder], held, foot: at.foot },
  );
  placedWhileUp(root, () => {
    const { across, down, tall, raised, frame, foot: to } = standing();
    root.setPosition(across, down);
    chrome.stand(windowBox(top, tall));
    under.setY(-raised);
    rule.setVisible(raised > 0);
    holder.setY(down);
    panel.place(frame, across, to);
  });
  root.once(Phaser.GameObjects.Events.DESTROY, () => {
    panel.down();
    layer.destroy();
  });
  return panel;
}

/** A window laid out about the middle of 1280 by 720, standing about the middle of the screen. */
function aboutTheMiddle(root: Phaser.GameObjects.Container): Phaser.GameObjects.Container {
  return placedWhileUp(root, () => {
    const { x, y } = offMiddle();
    root.setPosition(x, y);
  });
}

/**
 * The window a refused save raises, centred on the design space: its title, the line under it, and
 * Back, which reacts with `back`, drawn as a window of the menu is.
 */
export function createRefusedSaveWindow(
  scene: Phaser.Scene,
  back: () => void,
): Phaser.GameObjects.Container {
  const title = addText(scene, 0, 0, text('refused-save.title'), WINDOW_TITLE)
    .setOrigin(0.5)
    .setName('refused-save-title');
  const line = lineOf(scene, text('refused-save.line'), 'refused-save-line');

  const height = READ_FROM + PADDING + line.height + PADDING + BUTTON_HEIGHT + PADDING;
  const top = Math.round((DESIGN_HEIGHT - height) / 2);
  const middle = DESIGN_WIDTH / 2;
  const chrome = titledWindow(scene, title, top, height);
  line.setPosition(middle, top + READ_FROM + PADDING);

  const { face, label } = createButton(
    scene,
    pieceOf('back'),
    middle,
    top + height - PADDING - BUTTON_HEIGHT / 2,
    'refused-save-back',
    text('control.back'),
    back,
  );
  return aboutTheMiddle(
    scene.add.container(0, 0, [...chrome.parts, title, line, face, label]).setName('refused-save'),
  );
}

/** The box of a window as wide as every window, centred across the design space, that tall from `top` down. */
function windowBox(top: number, height: number): Box {
  return { x: (DESIGN_WIDTH - WINDOW_WIDTH) / 2, y: top, width: WINDOW_WIDTH, height };
}

/** A window on `windowBox`'s box, its title's middle on the middle of its gold band. */
function titledWindow(
  scene: Phaser.Scene,
  title: Phaser.GameObjects.Text,
  top: number,
  height: number,
): ChromeWindow {
  title.setPosition(DESIGN_WIDTH / 2, top + WINDOW_GOLD_MIDDLE);
  return createChromeWindow(scene, windowBox(top, height));
}

/** The buttons at the screen's top right corner, as the screen now stands. */
export function cornerNow(): CornerLayout {
  return layOutCorner(screenSize().width, MARGIN, BAR_HEIGHT);
}

/** A square of `createSquareButton`'s. */
export type SquareButton = SignButton & {
  /** The button laid again on the box its `laid` answers now. */
  lay(): void;
  /** The box the button stands on as the screen now stands. */
  readonly laid: () => Box;
};

/**
 * A square of the kit's bright silver on the stratum wearing the symbol's sign, its face named `name`,
 * on the box `laid` answers after every change of window; the rest on it raises `reads` under it on
 * the tooltip, and a left click on it does what `pressed` does while `live` holds, heard as `sound`.
 */
export function createSquareButton(
  scene: Phaser.Scene,
  on: Stratum,
  {
    symbol,
    name,
    laid,
    live = () => true,
    sound,
  }: {
    readonly symbol: ButtonSign;
    readonly name: string;
    readonly laid: () => Box;
    readonly live?: () => boolean;
    readonly sound: SoundEffectName;
  },
  { tooltip, reads }: { readonly tooltip: Tooltip; readonly reads: string },
  pressed: () => void,
): SquareButton {
  const button = createSignButton(scene, 'silver', symbol, laid(), name, { live, sound });
  on.layer.add([button.face, button.sign]);
  onClick(button.face, () => {
    if (live()) pressed();
  });
  const lay = (): void => {
    button.place(laid());
  };
  placedWhileUp(button.face, lay);
  onHover(
    button.face,
    () => {
      const { x, y, height } = laid();
      tooltip.under(button.face, reads, x, y + height + STANDOFF);
    },
    () => {
      tooltip.hide();
    },
  );
  return { ...button, lay, laid };
}

/** What a screen asks of the menu scene, and all it ever holds of it: the menu raised over it. */
export type RaisesMenu = Phaser.Scene & { raise(): void };

/** The menu raised over the screen standing, for whichever screen asked for it. */
export function raiseMenu(scene: Phaser.Scene): void {
  scene.game.scene.getScene<RaisesMenu>('menu').raise();
}

/**
 * The screen's Menu button at its top right corner, on the stratum, naming itself on the screen's
 * tooltip; a left click on it raises the menu over the screen.
 */
export function createMenuButton(scene: Phaser.Scene, on: Stratum, tooltip: Tooltip): void {
  createSquareButton(
    scene,
    on,
    { symbol: 'menu-button', name: 'menu-button', laid: () => cornerNow().menu, sound: 'press' },
    { tooltip, reads: text('menu.menu') },
    () => {
      raiseMenu(scene);
    },
  );
}
