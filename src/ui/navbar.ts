import type Phaser from 'phaser';
import { layOutReadings } from './bar-layout';
import {
  addText,
  BAR_HEIGHT,
  CLICKS,
  DESIGN_HEIGHT,
  DESIGN_WIDTH,
  MARGIN,
  onClick,
  reactsTo,
  type Stratum,
  stratumOf,
  UI_FONT,
} from './design-space';
import { css, LOOK } from './look';
import { createMenuButton } from './menu';
import { type MetaScreen, openMetaScreen } from './overlay-scene';
import { createReading, placeReading, READING_GLYPH, readingWidth, SUNK } from './resource-bar';
import { campaignHeld } from './save-entry';
import { type TextKey, text } from './text';
import { createTooltip, type Tooltip } from './tooltip';

/** The screens the navbar lists, by the key of the scene each stands on, in its order, top down. */
export const NAVBAR_SCREENS = [
  'campaign',
  'launch',
  'collection',
] as const satisfies readonly MetaScreen[];

export type NavbarScreen = (typeof NAVBAR_SCREENS)[number];

/** The word each screen's button reads, on the navbar and on the main menu. */
export const SCREEN_WORDS: Record<NavbarScreen, TextKey> = {
  campaign: 'navbar.campaign',
  launch: 'navbar.chronicle',
  collection: 'navbar.collection',
};

const NAVBAR_WIDTH = 240;
const BUTTON_WIDTH = NAVBAR_WIDTH - 2 * MARGIN;
const BUTTON_HEIGHT = 44;
const BUTTON_GAP = 12;

/** The room the navbar and the bar leave a screen of the meta, right of the one and under the other. */
export const ROOM = {
  x: NAVBAR_WIDTH,
  y: BAR_HEIGHT,
  width: DESIGN_WIDTH - NAVBAR_WIDTH,
  height: DESIGN_HEIGHT - BAR_HEIGHT,
};

const INK = css(LOOK.ink);
const TITLE_STYLE = {
  fontFamily: UI_FONT,
  fontSize: '26px',
  fontStyle: 'bold',
  color: INK,
  align: 'center',
};
const LABEL_STYLE = { fontFamily: UI_FONT, fontSize: '18px', fontStyle: 'bold', color: INK };

/** Where a screen of the meta stands what it draws beside the navbar and the bar. */
export type Worn = {
  /** Over the navbar and the bar, under the bubbles. */
  readonly content: Phaser.GameObjects.Layer;
  /** The stratum the screen's one bubble stands on, over everything else the screen draws. */
  readonly bubbles: Stratum;
  readonly tooltip: Tooltip;
  /** The bar reads the influence the save holds, as it stands now. */
  readInfluence(): void;
};

/**
 * The navbar down the left edge, the button of the screen standing sunk in a well, and the bar along
 * the top reading the influence, the Menu button at its right end.
 */
export function wearNavbar(scene: Phaser.Scene, standing: NavbarScreen): Worn {
  // Interactive so that it is what the pointer is on over anything the screen slides under it.
  scene.add
    .rectangle(0, 0, NAVBAR_WIDTH, DESIGN_HEIGHT, LOOK.panelFill)
    .setOrigin(0, 0)
    .setName('navbar')
    .setInteractive();
  scene.add.rectangle(NAVBAR_WIDTH - 1, 0, 1, DESIGN_HEIGHT, LOOK.panelEdge).setOrigin(0, 0);
  const middle = NAVBAR_WIDTH / 2;
  const title = addText(scene, middle, MARGIN, text('navbar.title'), TITLE_STYLE)
    .setOrigin(0.5, 0)
    .setName('navbar-title');

  const first = MARGIN + title.height + MARGIN;
  NAVBAR_SCREENS.forEach((screen, index) => {
    const word = SCREEN_WORDS[screen];
    const y = first + index * (BUTTON_HEIGHT + BUTTON_GAP);
    const sunk = screen === standing;
    if (sunk) {
      const well = createWell(scene, `navbar-${screen}`);
      placeWell(well, { x: MARGIN, y, width: BUTTON_WIDTH, height: BUTTON_HEIGHT });
    } else {
      const face = scene.add
        .rectangle(middle, y + BUTTON_HEIGHT / 2, BUTTON_WIDTH, BUTTON_HEIGHT, LOOK.button)
        .setName(`navbar-${screen}`)
        .setInteractive();
      reactsTo(face, () => CLICKS);
      onClick(face, () => {
        openMetaScreen(scene.scene, screen);
      });
    }
    const pressed = sunk ? SUNK : 0;
    addText(scene, middle + pressed, y + BUTTON_HEIGHT / 2 + pressed, text(word), LABEL_STYLE)
      .setOrigin(0.5)
      .setName(`navbar-${screen}-label`);
  });

  scene.add.rectangle(ROOM.x, 0, ROOM.width, BAR_HEIGHT, LOOK.panelFill).setOrigin(0, 0);
  scene.add.rectangle(ROOM.x, BAR_HEIGHT - 1, ROOM.width, 1, LOOK.panelEdge).setOrigin(0, 0);
  const button = stratumOf(scene.add.layer(), scene.cameras.main);

  const bubbles = stratumOf(scene.add.layer(), scene.cameras.main);
  const tooltip = createTooltip(scene, bubbles);
  createMenuButton(scene, button, tooltip);
  const influence = createReading(scene, tooltip, {
    name: 'influence',
    symbol: 'influence',
    glyph: READING_GLYPH,
    word: text('label.influence'),
    tip: () => ({ message: text('tooltip.influence') }),
  });

  const readInfluence = (): void => {
    influence.value.setText(String(campaignHeld().influence));
    const [{ at, zone }] = layOutReadings(
      [readingWidth(influence, influence.value.width)],
      MARGIN,
    ).readings;
    placeReading(influence, {
      at: ROOM.x + at,
      zone: { x: ROOM.x + zone.x, width: zone.width },
    });
  };
  readInfluence();

  const content = scene.add.layer();
  scene.children.bringToTop(bubbles.layer);
  return { content, bubbles, tooltip, readInfluence };
}

/**
 * A well, named `<name>-well`: the floor what sits in it rests on, the edge it is cut into above and
 * to the left, and the light that catches below and to the right. Laid out by `placeWell`.
 */
export function createWell(scene: Phaser.Scene, name: string): Phaser.GameObjects.Container {
  const parts = [LOOK.wellFill, LOOK.panelEdge, LOOK.panelEdge, LOOK.wellLight, LOOK.wellLight].map(
    (colour) => scene.add.rectangle(0, 0, 1, 1, colour).setOrigin(0, 0),
  );
  return scene.add.container(0, 0, parts).setName(`${name}-well`);
}

/** The well's five rectangles laid over a rectangle: the floor, then the four edges. */
export function placeWell(
  well: Phaser.GameObjects.Container,
  { x, y, width, height }: { x: number; y: number; width: number; height: number },
): void {
  const [floor, top, left, bottom, right] = well.list as Phaser.GameObjects.Rectangle[];
  floor.setPosition(x, y).setSize(width, height);
  top.setPosition(x, y).setSize(width, 1);
  left.setPosition(x, y).setSize(1, height);
  bottom.setPosition(x, y + height - 1).setSize(width, 1);
  right.setPosition(x + width - 1, y).setSize(1, height);
}
