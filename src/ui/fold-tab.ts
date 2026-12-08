import type Phaser from 'phaser';
import type { Point } from './border-loops';
import { type Breath, breathe, CAPSTONE_BREATH } from './breath';
import type { GlowComingIn } from './capstone-landing-shape';
import { createChromeButton, createDrawnButton, createGlow } from './chrome';
import { CAPSTONE_GLOWS } from './chrome-kit';
import { addText, type Box, ownBoxOf, type Stratum, UI_FONT } from './design-space';
import { glyphOf } from './glyphs';
import { css, LOOK } from './look';
import { LEDGER } from './pinned-layout';
import { onClick, onHover } from './pointer';
import { STANDOFF, type Tooltip } from './tooltip';

/**
 * A tab: its drop under its panel's top, its body hidden past what shows, its sign's side and step
 * toward the edge, what shows of it, and folded, its height, its room round the tally, its least
 * width and how far the tally and the sign stand off its middle.
 */
const TAB = {
  drop: 8,
  hidden: 10,
  sign: 30,
  toward: 1,
  shows: { width: 24, height: 48 },
  // The folded height sets the corner `TAB_GLOW` is baked round, in `chrome-kit.ts`.
  folded: { height: 54, past: 12, least: 34, apart: 9.5 },
};

/** How much of its strength the glow round a folded tab gives up at the deepest of its breath. */
const GLOW_EBB = 0.4;

/** How tall a panel a tab stands on stands at the least: the tab, and its drop over and under it. */
export const TAB_ROOM = TAB.drop + TAB.shows.height + TAB.drop;

/** How far past its panel's outer edge a tab shows, unfolded. */
export const TAB_OUTSIDE = TAB.shows.width;

/** The box a tab's face is laid on to show that box, its body hidden under its panel. */
function faceOver(showing: Box): Box {
  return {
    x: showing.x - TAB.hidden,
    y: showing.y,
    width: showing.width + TAB.hidden,
    height: showing.height,
  };
}

/** What shows of the tab unfolded on a panel whose top stands that far down, and where its sign stands. */
function unfoldedAt(top: number): { readonly showing: Box; readonly sign: Point } {
  const showing = { x: LEDGER.width, y: top + TAB.drop, ...TAB.shows };
  return {
    showing,
    sign: { x: showing.x + showing.width / 2 - TAB.toward, y: showing.y + showing.height / 2 },
  };
}

const TALLY_STYLE = {
  fontFamily: UI_FONT,
  fontSize: '14px',
  fontStyle: 'bold',
  color: css(LOOK.metalInk),
};

export type FoldTab = {
  /** Whether what it folds stands folded into the screen's edge. */
  readonly folded: boolean;
  /**
   * The tab laid on its panel's outer edge, the panel's top standing that far down the screen, or
   * folded on the screen's edge at that height reading the tally where one is handed.
   */
  lay(top: number, tally: string | undefined): void;
  /** The tab standing, or gone with what it folds. */
  show(on: boolean): void;
  /**
   * The tab giving way by that share, faded from whole at 0 to gone at 1 and taking no pointer; whole
   * and taking the pointer again where none is handed.
   */
  giveWay(share: number | undefined): void;
  /**
   * The tab glowing round it while it stands folded, or glowing nowhere: coming in where `coming` says
   * how many times its own strength and reach it stands at, breathing from rest once it stands at its own.
   */
  glows(on: boolean, coming?: GlowComingIn): void;
  /** The box its face is laid on, as it is laid now. */
  face(): Box;
};

/**
 * The tab, `<name>-tab`, of a panel as wide as the ledger against the screen's left edge: a left click
 * lets go of what is being aimed and folds the panel or brings it back, telling `fold`. Made before the
 * panel, which is drawn over its inner end; its glow, `<name>-tab-glow`, under it.
 */
export function createFoldTab(
  scene: Phaser.Scene,
  on: Stratum,
  {
    name,
    reads,
    tooltip,
    unaim,
    fold,
  }: {
    name: string;
    reads: string;
    tooltip: Tooltip;
    unaim: () => void;
    fold: () => void;
  },
): FoldTab {
  const tab = createChromeButton(
    scene,
    'silver',
    { x: 0, y: 0, width: 1, height: 1 },
    `${name}-tab`,
  );
  const sign = glyphOf(scene, 'fold-tab', TAB.sign).setName(`${name}-tab-sign`);
  const tally = addText(scene, 0, 0, '', TALLY_STYLE).setOrigin(0.5).setName(`${name}-tally`);
  const glow = createGlow(scene, CAPSTONE_GLOWS.tab, `${name}-tab-glow`);
  on.layer.add([...glow.slices, tab.face, sign, tally]);

  let folded = false;
  /** What shows of the tab as it is laid now. */
  let showing: Box = { x: 0, y: 0, width: 0, height: 0 };
  let shown = true;
  /** How far the tab has given way. */
  let given = 0;
  /**
   * Whether it is told to glow, how far its glow has come in, how deep its glow's breath stands, and
   * the breath while it glows at its own.
   */
  let glowing = false;
  let coming: GlowComingIn | undefined;
  let deep = 0;
  let breath: Breath | undefined;

  const stands = (): boolean => glowing && folded && shown;
  /** The glow as far as it has come in, as strong as its breath and the tab's giving way leave it. */
  const strengthen = (): void => {
    const { strength, reach } = coming ?? { strength: 1, reach: 1 };
    glow.stand(faceOver(showing), reach);
    glow.strength(stands() ? strength * (1 - given) * (1 - GLOW_EBB * deep) : 0);
  };
  /** The glow standing, breathing from rest once it has come in, while the tab is told to glow and stands folded. */
  const dressGlow = (): void => {
    const breathes = stands() && coming === undefined;
    if (breathes && breath === undefined) {
      breath = breathe(scene, CAPSTONE_BREATH, (at) => {
        deep = at;
        strengthen();
      });
    } else if (!breathes && breath !== undefined) {
      breath.stop();
      breath = undefined;
      deep = 0;
    }
    strengthen();
  };

  onHover(
    tab.face,
    () => {
      tooltip.under(tab.face, reads, showing.x, showing.y + showing.height + STANDOFF);
    },
    () => {
      tooltip.hide();
    },
  );
  onClick(tab.face, () => {
    unaim();
    folded = !folded;
    fold();
  });

  return {
    get folded() {
      return folded;
    },
    lay(top, tallied) {
      const { folded: closed } = TAB;
      tally.setText(tallied ?? '').setVisible(folded && tallied !== undefined);
      if (!folded) {
        const unfolded = unfoldedAt(top);
        showing = unfolded.showing;
        tab.place(faceOver(showing));
        sign.setPosition(unfolded.sign.x, unfolded.sign.y).setAngle(0);
        dressGlow();
        return;
      }
      showing = {
        x: 0,
        y: top + TAB.drop,
        width:
          tallied === undefined
            ? closed.least
            : Math.max(closed.least, ownBoxOf(tally).width + closed.past),
        height: closed.height,
      };
      tab.place(faceOver(showing));
      const across = showing.x + showing.width / 2;
      const middle = showing.y + showing.height / 2;
      tally.setPosition(across, middle - closed.apart);
      sign
        .setPosition(across, tallied === undefined ? middle : middle + closed.apart)
        .setAngle(180);
      dressGlow();
    },
    show(on) {
      shown = on;
      tab.face.setVisible(on);
      sign.setVisible(on);
      tally.setVisible(on && folded && tally.text !== '');
      dressGlow();
    },
    giveWay(share) {
      given = share ?? 0;
      for (const part of [tab.face, sign, tally]) part.setAlpha(1 - given);
      strengthen();
      const live = share === undefined;
      if (tab.face.input?.enabled === live) return;
      if (live) tab.face.setInteractive();
      else tab.face.disableInteractive();
    },
    glows(on, comingIn) {
      glowing = on;
      coming = comingIn;
      dressGlow();
    },
    face() {
      return faceOver(showing);
    },
  };
}

/** A tab's look as it stands unfolded, named `<name>-tab`, drawn and taking no pointer. */
export type TabLook = {
  /** Laid on its panel's outer edge, the panel's top standing that far down the screen, moved `across`. */
  lay(top: number, across: number): void;
  show(on: boolean): void;
};

/** A tab's look as it stands unfolded on a panel against the screen's left edge, the panel drawn over its inner end. */
export function createTabLook(scene: Phaser.Scene, on: Stratum, name: string): TabLook {
  const live = true;
  const tab = createDrawnButton(
    scene,
    'silver',
    { x: 0, y: 0, width: 1, height: 1 },
    `${name}-tab`,
    live,
  );
  const sign = glyphOf(scene, 'fold-tab', TAB.sign).setName(`${name}-tab-sign`);
  on.layer.add([tab.face, sign]);
  return {
    lay(top, across) {
      const unfolded = unfoldedAt(top);
      const face = faceOver(unfolded.showing);
      tab.place({ ...face, x: face.x + across });
      sign.setPosition(unfolded.sign.x + across, unfolded.sign.y);
    },
    show(shown) {
      tab.face.setVisible(shown);
      sign.setVisible(shown);
    },
  };
}
