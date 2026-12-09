import type Phaser from 'phaser';
import { layOutReadings, READING_TICK } from './bar-layout';
import { EASE, stopMotion } from './card-motion';
import {
  createChromeButton,
  createChromePanel,
  PANEL_RIMS,
  PAST_THE_EDGE,
  standChromePanel,
} from './chrome';
import {
  addText,
  BAR_HEIGHT,
  type Box,
  DESIGN_HEIGHT,
  DESIGN_WIDTH,
  heldByCamera,
  inked,
  ownBoxOf,
  placedWhileUp,
  type Stratum,
  stratumOf,
} from './design-space';
import { statTooltip } from './face';
import { LOOK } from './look';
import { cornerNow, createMenuButton, WINDOW_BUTTON_STYLE } from './menu';
import { type MetaScreen, openMetaScreen } from './overlay-scene';
import { onClick } from './pointer';
import { createReading, placeReading, readingWidth, SUNK } from './resource-bar';
import { campaignHeld } from './save-entry';
import { type TextKey, text } from './text';
import { createTooltip, type Tooltip } from './tooltip';

/**
 * The screens the navbar lists, by the key of the scene each stands on, in its order: left to right
 * on the navbar, top down on the main menu.
 */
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

/** The room the navbar leaves a screen of the meta, under it. */
export const ROOM = {
  x: 0,
  y: BAR_HEIGHT,
  width: DESIGN_WIDTH,
  height: DESIGN_HEIGHT - BAR_HEIGHT,
};

/** The box a screen of the meta's ground covers: under the navbar, to the window's edges. */
export function groundBox(game: Phaser.Game): Box {
  const shown = heldByCamera(game).shown;
  return { x: shown.x, y: ROOM.y, width: shown.width, height: shown.y + shown.height - ROOM.y };
}

/**
 * The layer a screen of the meta's ground stands on, under everything the screen draws: the navbar's
 * panel and the shadow it falls past its foot onto the room among them.
 */
export function groundLayer(scene: Phaser.Scene): Phaser.GameObjects.Layer {
  const layer = scene.add.layer();
  scene.children.sendToBack(layer);
  return layer;
}

const BUTTON_WIDTH = 164;
const BUTTON_HEIGHT = 40;
const BUTTON_GAP = 8;

/** How far left of the Menu button the influence's reading ends. */
const OFF_THE_MENU = 20;

/** Where a screen of the meta stands what it draws beside the navbar. */
export type Worn = {
  /** Over the navbar, under the bubbles. */
  readonly content: Phaser.GameObjects.Layer;
  /** The stratum the screen's one bubble stands on, over everything else the screen draws. */
  readonly bubbles: Stratum;
  readonly tooltip: Tooltip;
  /** The navbar reads the influence the save holds, as it stands now, a tick ended. */
  readInfluence(): void;
  /** The navbar's influence ticks from what it reads to what the save holds, as a reading of the resource bar ticks. */
  tickInfluence(): void;
};

/**
 * The navbar along the top, its panel reaching the window's top and sides: the three screens'
 * buttons in its middle, the one of the screen standing sunk in its well, and at its
 * right end the influence and the Menu button.
 */
export function wearNavbar(scene: Phaser.Scene, standing: NavbarScreen): Worn {
  const panel = createChromePanel(scene, PANEL_RIMS.strip).setName('navbar-panel');
  // Interactive so that it is what the pointer is on over anything the screen slides under it.
  const zone = scene.add.zone(0, 0, 1, 1).setOrigin(0, 0).setName('navbar').setInteractive();
  placedWhileUp(panel, () => {
    const shown = heldByCamera(scene.game).shown;
    standChromePanel(panel, {
      x: shown.x - PAST_THE_EDGE,
      y: shown.y - PAST_THE_EDGE,
      width: shown.width + 2 * PAST_THE_EDGE,
      height: BAR_HEIGHT - shown.y + PAST_THE_EDGE,
    });
    zone.setPosition(shown.x, shown.y).setSize(shown.width, BAR_HEIGHT - shown.y);
  });

  /** The screen whose button stands sunk in the well: the one standing, then the one pressed. */
  let sunk = standing;
  const across = NAVBAR_SCREENS.length * BUTTON_WIDTH + (NAVBAR_SCREENS.length - 1) * BUTTON_GAP;
  const sinks = NAVBAR_SCREENS.map((screen, index) => {
    const box = {
      x: (DESIGN_WIDTH - across) / 2 + index * (BUTTON_WIDTH + BUTTON_GAP),
      y: (BAR_HEIGHT - BUTTON_HEIGHT) / 2,
      width: BUTTON_WIDTH,
      height: BUTTON_HEIGHT,
    };
    const name = `navbar-${screen}`;
    const button = createChromeButton(scene, 'silver', box, name, { live: () => screen !== sunk });
    const label = addText(scene, 0, 0, text(SCREEN_WORDS[screen]), WINDOW_BUTTON_STYLE)
      .setOrigin(0.5)
      .setName(`${name}-label`);
    /** The button sunk in the well, its word in the pale ink a step down and right; or standing. */
    const sink = (on: boolean): void => {
      button.latch(on);
      const by = on ? SUNK : 0;
      label.setPosition(box.x + box.width / 2 + by, box.y + box.height / 2 + by);
      inked(label, on ? LOOK.charcoalInk : LOOK.metalInk);
    };
    sink(screen === sunk);
    onClick(button.face, () => {
      if (screen === sunk) return;
      const stood = sunk;
      sunk = screen;
      sinks[NAVBAR_SCREENS.indexOf(stood)](false);
      sink(true);
      openMetaScreen(scene.game, screen, 'room');
    });
    return sink;
  });

  const button = stratumOf(scene.add.layer(), scene.cameras.main);
  const bubbles = stratumOf(scene.add.layer(), scene.cameras.main);
  const tooltip = createTooltip(scene, bubbles);
  createMenuButton(scene, button, tooltip);
  const influence = createReading(scene, tooltip, {
    name: 'influence',
    symbol: 'influence',
    tip: () => {
      const { name, sentence } = statTooltip('influence');
      return { title: name, message: sentence };
    },
  });
  inked(influence.value, LOOK.charcoalInk);

  /** What the influence's number reads, as the number a tick runs through. */
  const ticking = { count: campaignHeld().influence };
  /** How wide the number stood when the reading was last laid, and nothing where it is to be laid again. */
  let laidWide: number | undefined;
  /** The number reading that count, the reading laid off the Menu button where its width moved. */
  const show = (count: number): void => {
    influence.value.setText(String(count));
    const wide = ownBoxOf(influence.value).width;
    if (wide === laidWide) return;
    laidWide = wide;
    const row = layOutReadings([readingWidth(wide)], OFF_THE_MENU);
    const [{ at, zone }] = row.readings;
    const left = cornerNow().menu.x - row.width;
    placeReading(influence, { at: left + at, zone: { x: left + zone.x, width: zone.width } });
  };
  const readInfluence = (): void => {
    stopMotion(scene, ticking);
    ticking.count = campaignHeld().influence;
    laidWide = undefined;
    show(ticking.count);
  };
  const tickInfluence = (): void => {
    stopMotion(scene, ticking);
    ticking.count = Math.round(ticking.count);
    scene.tweens.add({
      targets: ticking,
      count: campaignHeld().influence,
      duration: READING_TICK,
      ease: EASE,
      onUpdate: () => {
        show(Math.round(ticking.count));
      },
    });
  };
  readInfluence();

  const content = scene.add.layer();
  scene.children.bringToTop(bubbles.layer);
  return { content, bubbles, tooltip, readInfluence, tickInfluence };
}
