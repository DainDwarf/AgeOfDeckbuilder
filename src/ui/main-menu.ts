import Phaser from 'phaser';
import { CATALOGUE } from '../content/catalogue';
import { openingChoices } from '../rules/campaign';
import { boundTo, keyPressed } from './bindings';
import { countSeconds } from './breath';
import {
  createChromeButton,
  createChromePanel,
  createLargeRibbon,
  greyedUnless,
  LARGE_RIBBON_HEIGHT,
  standChromePanel,
} from './chrome';
import { WINDOW_RIM } from './chrome-kit';
import { openChronicle } from './chronicle-scene';
import { CORNER_SQUARE } from './corner-layout';
import { offerEntries } from './debug-console';
import {
  addText,
  type Box,
  DESIGN_HEIGHT,
  DESIGN_WIDTH,
  groundWash,
  heldByCamera,
  holdDesignSpace,
  onResize,
  type SizedStyle,
  stratumOf,
  UI_FONT,
} from './design-space';
import { readsKeys, takesMouseKeys } from './keys';
import { css, LOOK } from './look';
import { MAIN_MENU_PICTURE, MAIN_MENU_SLIDE, slidAt, slideTimeAt } from './main-menu-picture';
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
import { awayUnder, onClick } from './pointer';
import { campaignHeld, type Opening, savedOpening } from './save-entry';
import { text, whereChronicleStands } from './text';
import { createTooltip } from './tooltip';

/** How far under the ribbon's foot Continue stands, over the links the row of three, and under the version the panel's foot. */
const UNDER_RIBBON = 32;
const OVER_LINKS = 18;
const UNDER_VERSION = 22;

/** What Continue's chronicle reads in under its word. */
const LINE_STYLE: SizedStyle = {
  fontFamily: UI_FONT,
  fontSize: '16px',
  fontStyle: 'bold',
  color: css(LOOK.metalInk),
};

/** The windows of the menu the row lists, left to right. */
const ROW: readonly MainMenuWindow[] = ['manage-save', 'settings', 'credits'];

/** Continue laid: its parts, how tall it stands, and its top laid at `top`. */
type Continue = {
  readonly parts: readonly Phaser.GameObjects.GameObject[];
  readonly height: number;
  place(top: number): void;
};

/**
 * Continue's place across the panel, as tall in every state: in the gold, Continue reading where the
 * chronicle resumed stands under its word, or Start game alone, either opening the chronicle screen;
 * with nothing to open, Continue greyed on the steel, darkened, its word alone, reacting to no press.
 */
function continueOf(scene: Phaser.Scene, opens: Opening | undefined): Continue {
  const middle = DESIGN_WIDTH / 2;
  const resumed = opens?.resumed;
  const reads = resumed === undefined ? '' : whereChronicleStands(resumed);
  // Empty, still one full line tall (phaser/src/gameobjects/text/GetTextSize.js:75-76): a word alone keeps the height.
  const line = addText(scene, middle, 0, reads, LINE_STYLE)
    .setOrigin(0.5, 0)
    .setName('main-menu-continue-line')
    .setVisible(resumed !== undefined);
  const height = BUTTON_HEIGHT + line.height;
  const boxAt = (top: number) => ({
    x: middle - BUTTON_WIDTH / 2,
    y: top,
    width: BUTTON_WIDTH,
    height,
  });
  const button = createChromeButton(scene, 'gold', boxAt(0), 'main-menu-continue', {
    live: () => opens !== undefined,
    steel: () => opens === undefined,
  });
  const starts = opens !== undefined && resumed === undefined;
  const word = addText(
    scene,
    middle,
    0,
    text(starts ? 'launch.start-game' : 'launch.continue'),
    WINDOW_BUTTON_STYLE,
  )
    .setOrigin(0.5, 0)
    .setName('main-menu-continue-label');
  greyedUnless(button.face, word, opens !== undefined);
  if (opens !== undefined) onClick(button.face, () => openChronicle(scene.game, opens));
  return {
    parts: [button.face, word, line],
    height,
    place(top) {
      button.place(boxAt(top));
      if (resumed === undefined) {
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
 * panel's top edge, and on the panel Continue or Start game, the three screens, the rule, the row,
 * the links and the version.
 */
function layMainMenu(scene: Phaser.Scene, opens: Opening | undefined): void {
  const middle = DESIGN_WIDTH / 2;
  const bubbles = stratumOf(scene.add.layer(), scene.cameras.main);
  const tooltip = createTooltip(scene, bubbles);
  const panel = createChromePanel(scene, WINDOW_RIM).setName('main-menu-panel');
  const name = createLargeRibbon(scene, text('main-menu.title'), 'main-menu');
  const continued = continueOf(scene, opens);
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
        openMetaScreen(scene.game, screen);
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
  const wash = groundWash(scene, strength, name);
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

/**
 * The picture behind the main menu, under its wash, sliding back and forth between the window's sides
 * at the wall clock's pace while Ambient animation is on, from where it starts, east first.
 */
function slidePicture(scene: Phaser.Scene): void {
  const { key, width, height, unitsPerPixel, startsRight } = MAIN_MENU_PICTURE;
  const across = width * unitsPerPixel;
  const tall = height * unitsPerPixel;
  const ground = createGroundPicture(scene, key, LOOK.mainMenuWash, 'main-menu');
  /** Where the picture's left edge stands, and where it goes. */
  let left = DESIGN_WIDTH / 2 + startsRight - across / 2;
  let east = true;
  /** The window's left side and how far the picture slides between the window's sides. */
  let west = 0;
  let length = 0;
  /** The seconds the picture has slid for, and what its way's time is ahead of them. */
  let clock = 0;
  let ahead = 0;

  const laid = (along: number): void => {
    left = west - along;
    ground.lay(key, { x: left, y: (DESIGN_HEIGHT - tall) / 2, width: across, height: tall });
  };
  onResize(scene, () => {
    const { shown } = heldByCamera(scene.game);
    west = shown.x;
    length = across - shown.width;
    if (length <= 0) {
      laid(length / 2);
      return;
    }
    const along = Math.min(Math.max(west - left, 0), length);
    ahead = slideTimeAt(MAIN_MENU_SLIDE, length, { along, east }) - clock;
    laid(along);
  });

  // `countSeconds` counts from 0 again each time Ambient animation is turned on, so the seconds
  // counted before it went off are kept here, and the picture slides on from where it stood.
  let stood = 0;
  let counted = 0;
  countSeconds(
    scene,
    (seconds) => {
      counted = seconds;
      clock = stood + seconds;
      if (length <= 0) return;
      const at = slidAt(MAIN_MENU_SLIDE, length, clock + ahead);
      east = at.east;
      laid(at.along);
    },
    () => {
      stood += counted;
      counted = 0;
    },
  );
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
    slidePicture(this);
    const campaign = campaignHeld();
    const fresh = campaign.technologies.length === 0;
    layMainMenu(this, savedOpening() ?? (fresh ? openingChoices(CATALOGUE, campaign) : undefined));
  }
}

/**
 * The back key, from the keyboard and the mouse alike, leaving a screen of the meta for the main menu
 * once nothing is left on it to back out of. A key it takes still reaches every other reader on the
 * scene's own keyboard.
 */
export function backLeavesForMainMenu(scene: Phaser.Scene): void {
  const leave = (): void => {
    openMetaScreen(scene.game, 'main-menu');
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
