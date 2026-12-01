import Phaser from 'phaser';
import { boundTo, keyPressed } from './bindings';
import {
  createChromeButton,
  createChromePanel,
  createLargeRibbon,
  LARGE_RIBBON_HEIGHT,
  standChromePanel,
} from './chrome';
import { WINDOW_RIM } from './chrome-kit';
import { openChronicle } from './chronicle-scene';
import { CORNER_SQUARE } from './corner-layout';
import { offerEntries } from './debug-console';
import {
  addText,
  awayUnder,
  type Box,
  DESIGN_HEIGHT,
  DESIGN_WIDTH,
  holdDesignSpace,
  onClick,
  type SizedStyle,
  stratumOf,
  UI_FONT,
} from './design-space';
import { readsKeys, takesMouseKeys } from './keys';
import { css, darkeningOf, LOOK } from './look';
import { MAIN_MENU_PICTURE } from './main-menu-picture';
import {
  BUTTON_GAP,
  BUTTON_HEIGHT,
  BUTTON_WIDTH,
  createButton,
  LINKS_RULE_ROOM,
  linksRow,
  pressButton,
  ruleOver,
  sideBySide,
  VERSION_GAP,
  versionLine,
  WINDOW_BUTTON_STYLE,
  WINDOW_WIDTH,
} from './menu';
import { type MainMenuWindow, openTab, raiseWindow, resetMenu } from './menu-scene';
import { NAVBAR_SCREENS, SCREEN_WORDS } from './navbar';
import { openMetaScreen } from './overlay-scene';
import { savedOpening } from './save-entry';
import { text, whereChronicleStands } from './text';
import { createTooltip } from './tooltip';

/** How far under the ribbon's foot Continue stands, over the links the row of three, and under the version the panel's foot. */
const UNDER_RIBBON = 32;
const OVER_LINKS = 18;
const UNDER_VERSION = 22;

/** What Continue's chronicle reads in under its word, and what its word reads in while it is greyed. */
const LINE_STYLE: SizedStyle = {
  fontFamily: UI_FONT,
  fontSize: '16px',
  fontStyle: 'bold',
  color: css(LOOK.metalInk),
};
const GREYED_STYLE = { ...WINDOW_BUTTON_STYLE, color: css(LOOK.greyedButtonInk) };

/** The windows of the menu the row lists, left to right. */
const ROW: readonly MainMenuWindow[] = ['manage-save', 'settings', 'credits'];

/** Continue laid: its parts, how tall it stands, and its top laid at `top`. */
type Continue = {
  readonly parts: readonly Phaser.GameObjects.GameObject[];
  readonly height: number;
  place(top: number): void;
};

/**
 * Continue across the panel, as tall whether the save holds a chronicle or not: in the kit's gold,
 * reading where the chronicle stands under its word and opening it; or greyed on the kit's steel,
 * darkened, its word alone in its middle, reacting to no press.
 */
function continueOf(scene: Phaser.Scene, saved: ReturnType<typeof savedOpening>): Continue {
  const middle = DESIGN_WIDTH / 2;
  const reads = saved === undefined ? '' : whereChronicleStands(saved.resumed);
  // Empty, still one full line tall (phaser/src/gameobjects/text/GetTextSize.js:74-75): greyed keeps the height.
  const line = addText(scene, middle, 0, reads, LINE_STYLE)
    .setOrigin(0.5, 0)
    .setName('main-menu-continue-line')
    .setVisible(saved !== undefined);
  const height = BUTTON_HEIGHT + line.height;
  const boxAt = (top: number) => ({
    x: middle - BUTTON_WIDTH / 2,
    y: top,
    width: BUTTON_WIDTH,
    height,
  });
  const button = createChromeButton(scene, 'gold', boxAt(0), 'main-menu-continue', {
    live: () => saved !== undefined,
    steel: () => saved === undefined,
  });
  const word = addText(
    scene,
    middle,
    0,
    text('launch.continue'),
    saved === undefined ? GREYED_STYLE : WINDOW_BUTTON_STYLE,
  )
    .setOrigin(0.5, 0)
    .setName('main-menu-continue-label');
  if (saved === undefined) button.face.setTint(darkeningOf(LOOK.greyedButton));
  else onClick(button.face, () => openChronicle(scene.scene, saved));
  return {
    parts: [button.face, word, line],
    height,
    place(top) {
      button.place(boxAt(top));
      if (saved === undefined) {
        word.setY(top + (height - word.height) / 2);
        return;
      }
      word.setY(top + (BUTTON_HEIGHT - word.height) / 2);
      line.setY(word.y + word.height);
    },
  };
}

/**
 * The main menu's one block, centred on the screen: the game's name on the larger ribbon across its
 * panel's top edge, and on the panel Continue, the three screens, the rule, the row, the links and the version.
 */
function layMainMenu(scene: Phaser.Scene): void {
  const middle = DESIGN_WIDTH / 2;
  const bubbles = stratumOf(scene.add.layer(), scene.cameras.main);
  const tooltip = createTooltip(scene, bubbles);
  const panel = createChromePanel(scene, WINDOW_RIM).setName('main-menu-panel');
  const name = createLargeRibbon(scene, text('main-menu.title'), 'main-menu');
  const continued = continueOf(scene, savedOpening());
  const version = versionLine(scene, 'main-menu');

  const height =
    LARGE_RIBBON_HEIGHT / 2 +
    UNDER_RIBBON +
    continued.height +
    NAVBAR_SCREENS.length * (BUTTON_GAP + BUTTON_HEIGHT) +
    LINKS_RULE_ROOM +
    BUTTON_HEIGHT +
    OVER_LINKS +
    CORNER_SQUARE +
    VERSION_GAP +
    version.height +
    UNDER_VERSION;
  const top =
    Math.round((DESIGN_HEIGHT - LARGE_RIBBON_HEIGHT / 2 - height) / 2) + LARGE_RIBBON_HEIGHT / 2;
  standChromePanel(panel, { x: middle - WINDOW_WIDTH / 2, y: top, width: WINDOW_WIDTH, height });
  name.place(middle, top);

  let y = top + LARGE_RIBBON_HEIGHT / 2 + UNDER_RIBBON;
  continued.place(y);
  y += continued.height;
  const screens = NAVBAR_SCREENS.flatMap((screen) => {
    y += BUTTON_GAP;
    const { face, label } = createButton(
      scene,
      'silver',
      middle,
      y + BUTTON_HEIGHT / 2,
      `main-menu-${screen}`,
      text(SCREEN_WORDS[screen]),
      () => {
        openMetaScreen(scene.scene, screen);
      },
    );
    y += BUTTON_HEIGHT;
    return [face, label];
  });
  const rule = ruleOver(scene, y, 'main-menu-rule');
  y += LINKS_RULE_ROOM;
  const row = sideBySide(
    scene,
    y + BUTTON_HEIGHT / 2,
    ROW.map((which) =>
      pressButton('main-menu', which, () => {
        raiseWindow(scene, which);
      }),
    ),
  );
  y += BUTTON_HEIGHT + OVER_LINKS;
  const links = linksRow(scene, y, { open: openTab, tooltip });
  y += CORNER_SQUARE + VERSION_GAP;
  version.setPosition(middle, y);

  scene.add
    .container(0, 0, [
      panel,
      name.ribbon,
      name.title,
      ...continued.parts,
      ...screens,
      rule,
      ...row,
      ...links,
      version,
    ])
    .setName('main-menu');
  scene.children.bringToTop(bubbles.layer);
}

/** The box the main menu's picture stands on: its middle on the design's. */
function mainMenuPictureBox(): Box {
  const { width, height, unitsPerPixel } = MAIN_MENU_PICTURE;
  const across = width * unitsPerPixel;
  const tall = height * unitsPerPixel;
  return {
    x: (DESIGN_WIDTH - across) / 2,
    y: (DESIGN_HEIGHT - tall) / 2,
    width: across,
    height: tall,
  };
}

/** The main menu's picture on its box, its top left corner its place, named `name`. */
export function layMainMenuPicture(scene: Phaser.Scene, name: string): Phaser.GameObjects.Image {
  const { x, y, width, height } = mainMenuPictureBox();
  return scene.add
    .image(x, y, MAIN_MENU_PICTURE.key)
    .setOrigin(0, 0)
    .setDisplaySize(width, height)
    .setName(name);
}

/** A picture a screen stands on, under its wash, laid on a box by `lay`. */
export type GroundPicture = {
  readonly picture: Phaser.GameObjects.Image;
  readonly wash: Phaser.GameObjects.Rectangle;
  /** The picture of that texture stood on the box, its wash over it. */
  lay(key: string, box: Box): void;
};

/**
 * A picture a screen stands on, as the main menu's stands, under a wash of the scrim's colour at that
 * strength, named `${name}-picture` and `${name}-wash`; nothing is drawn until `lay` lays it.
 */
export function createGroundPicture(
  scene: Phaser.Scene,
  key: string,
  strength: number,
  name: string,
): GroundPicture {
  const picture = scene.add.image(0, 0, key).setOrigin(0, 0).setName(`${name}-picture`);
  const wash = scene.add
    .rectangle(0, 0, 1, 1, LOOK.scrim.colour, strength)
    .setOrigin(0, 0)
    .setName(`${name}-wash`);
  return {
    picture,
    wash,
    lay(shown, { x, y, width, height }) {
      if (picture.texture.key !== shown) picture.setTexture(shown);
      picture.setPosition(x, y).setDisplaySize(width, height);
      wash.setPosition(x, y).setSize(width, height);
    },
  };
}

/** The picture behind the main menu, under its wash, its middle on the design's. */
function layPicture(scene: Phaser.Scene): void {
  const { key } = MAIN_MENU_PICTURE;
  createGroundPicture(scene, key, LOOK.mainMenuWash, 'main-menu').lay(key, mainMenuPictureBox());
}

/** The main menu: the screen the game boots on, which hears no key. */
export class MainMenu extends Phaser.Scene {
  constructor() {
    super('main-menu');
  }

  create(): void {
    holdDesignSpace(this, this.cameras.main);
    const away = awayUnder(this);
    resetMenu(this, (under) => {
      away('menu', under);
    });
    offerEntries(this, { seed: undefined, veiled: undefined, unit: undefined });
    layPicture(this);
    layMainMenu(this);
  }
}

/**
 * The back key, from the keyboard and the mouse alike, leaving a screen of the meta for the main menu
 * once nothing is left on it to back out of. A key it takes still reaches every other reader on the
 * scene's own keyboard.
 */
export function backLeavesForMainMenu(scene: Phaser.Scene): void {
  const leave = (): void => {
    openMetaScreen(scene.scene, 'main-menu');
  };
  readsKeys(scene, (event) => {
    if (!boundTo(keyPressed(event), 'back')) return false;
    leave();
    return true;
  });
  takesMouseKeys(scene, (press) => {
    if (!boundTo(press, 'back')) return false;
    leave();
    return true;
  });
}
