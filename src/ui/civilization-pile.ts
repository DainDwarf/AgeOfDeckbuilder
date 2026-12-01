import Phaser from 'phaser';
import type { CampaignCivilization } from '../rules/campaign';
import { CARD_HEIGHT, cardGrown, createCardBack } from './card-face';
import { CARD_WIDTH } from './card-frames';
import { inRoundedBox } from './card-shape';
import { countsOf } from './collection-layout';
import { addText, type Box, inked, UI_FONT } from './design-space';
import { PILE_LIFT } from './launch-layout';
import { css, dimmedTo, LOOK, type Tone, untoned } from './look';
import type { Reactions } from './stack';
import { civilizationName, text } from './text';

const PILE_BACKS = 3;
const BACK_STEP = 5;
const COUNTS_GAP = 10;

/** The selection's ring: how far outside what it rings it stands, stroked this wide over an edge stroked this wide. */
const RING_STANDOFF = 3.5;
const RING_WEIGHT = 3;
const RING_EDGE = RING_WEIGHT + 2;

/** How far past what it rings the selection's ring reaches. */
export const RING_REACH = RING_STANDOFF + RING_EDGE / 2;

/**
 * The selection's ring, hidden, named `ring`: the selection's white over a dark edge, `outline`
 * stroking it that far outside what it rings.
 */
export function selectionRing(
  scene: Phaser.Scene,
  outline: (ring: Phaser.GameObjects.Graphics, standoff: number) => void,
): Phaser.GameObjects.Graphics {
  const ring = scene.add.graphics().setName('ring').setVisible(false);
  for (const [weight, colour] of [
    [RING_EDGE, LOOK.selectedEdge],
    [RING_WEIGHT, LOOK.selected],
  ] as const) {
    ring.lineStyle(weight, colour);
    outline(ring, RING_STANDOFF);
  }
  return ring;
}

/** How wide a pile stands, the steps of its backs included. */
export const PILE_SPAN = CARD_WIDTH + PILE_BACKS * BACK_STEP;

/**
 * How a pile stands: selected among others, one of the others while another is selected, or at rest
 * where nothing is selected.
 */
export type PileStanding = 'selected' | 'unselected' | 'at rest';

export type Pile = {
  readonly parts: readonly Phaser.GameObjects.GameObject[];
  /** Over the whole pile, raised or not, and its name and counts as they now read. */
  readonly box: Box;
  /** Whether its backs, its ring, its name or its counts lie under a point of the surface. */
  liesUnder(x: number, y: number): boolean;
  /** What the pile reacts to the rest and the right click with, wherever it lies. */
  readonly reactions: Reactions;
  /** Where its counts end. */
  readonly bottom: number;
  /** Its counts read again off the civilization as it now stands. */
  read(owned: CampaignCivilization): void;
  /** The pile stood again as it now stands. */
  stand(stands: PileStanding): void;
};

/** The tone a pile standing so wears: one of the others is darkened as one. */
function toneOf(stands: PileStanding): Tone {
  switch (stands) {
    case 'selected':
    case 'at rest':
      return untoned;
    case 'unselected':
      return dimmedTo(LOOK.unselected);
  }
}

const NAME_STYLE = { fontFamily: UI_FONT, fontSize: '16px', fontStyle: 'bold' };
const COUNTS_STYLE = { fontFamily: UI_FONT, fontSize: '14px', align: 'center' };

/**
 * A civilization's pile from the left and the top handed: card backs, a back on top, its
 * civilization's name under them and its counts under the name; selected, raised and its top ringed,
 * unselected, darkened as one. A right click on it runs `browse`.
 */
export function createPile(
  scene: Phaser.Scene,
  civilization: string,
  owned: CampaignCivilization,
  { left, top, stands }: { left: number; top: number; stands: PileStanding },
  name: string,
  browse: () => void,
): Pile {
  const x = left + CARD_WIDTH / 2;
  const foot = top + CARD_HEIGHT;
  const backs = Array.from({ length: PILE_BACKS }, (_, under) => {
    const step = (PILE_BACKS - under) * BACK_STEP;
    const back = createCardBack(scene);
    back.root.setPosition(x + step, foot + step);
    return back;
  });
  const onTop = createCardBack(scene);
  onTop.root.setName(`${name}-card`);
  const ring = selectionRing(scene, (drawn, standoff) => {
    const { box, radius } = cardGrown(standoff);
    drawn.strokeRoundedRect(box.x, box.y, box.width, box.height, radius);
  });
  onTop.root.addAt(ring, 0);
  const label = addText(
    scene,
    x,
    foot + PILE_BACKS * BACK_STEP + COUNTS_GAP,
    civilizationName(civilization),
    { ...NAME_STYLE, color: css(LOOK.charcoalInk) },
  )
    .setOrigin(0.5, 0)
    .setName(`${name}-name`);
  const counts = addText(scene, x, label.y + label.height, text('pile.counts', countsOf(owned)), {
    ...COUNTS_STYLE,
    color: css(LOOK.deckCounts),
  })
    .setOrigin(0.5, 0)
    .setName(`${name}-counts`);

  let lift = 0;
  let selected = false;
  const stand = (now: PileStanding): void => {
    selected = now === 'selected';
    lift = selected ? PILE_LIFT : 0;
    const tone = toneOf(now);
    for (const back of [...backs, onTop]) back.wear(tone);
    onTop.root.setPosition(x, foot - lift);
    ring.setVisible(selected);
    inked(label, tone(LOOK.charcoalInk));
    inked(counts, tone(LOOK.deckCounts));
  };
  stand(stands);

  const boxOf = (shown: Phaser.GameObjects.Text): Phaser.Geom.Rectangle =>
    new Phaser.Geom.Rectangle(
      shown.x - shown.displayWidth * shown.originX,
      shown.y - shown.displayHeight * shown.originY,
      shown.displayWidth,
      shown.displayHeight,
    );
  // Read off the texts' own place and size: once the pile joins a panel, `getBounds` would read the
  // panel's scroll into it.
  const bounds = (): Phaser.Geom.Rectangle =>
    Phaser.Geom.Rectangle.Union(
      Phaser.Geom.Rectangle.Union(
        new Phaser.Geom.Rectangle(
          left,
          top - lift,
          PILE_SPAN,
          CARD_HEIGHT + lift + PILE_BACKS * BACK_STEP,
        ),
        boxOf(label),
      ),
      boxOf(counts),
    );
  const ringReach = cardGrown(RING_REACH);
  const ringed = (at: { x: number; y: number }): boolean =>
    selected && inRoundedBox(at, ringReach.box, ringReach.radius);
  const within = (shown: Phaser.GameObjects.Text, atX: number, atY: number): boolean => {
    const at = shown.getLocalPoint(atX, atY);
    return at.x >= 0 && at.y >= 0 && at.x <= shown.width && at.y <= shown.height;
  };
  return {
    parts: [...backs.map(({ root }) => root), onTop.root, label, counts],
    get box() {
      return bounds();
    },
    liesUnder: (atX, atY) =>
      onTop.cardAt(atX, atY) ||
      ringed(onTop.root.getLocalPoint(atX, atY)) ||
      backs.some((back) => back.cardAt(atX, atY)) ||
      within(label, atX, atY) ||
      within(counts, atX, atY),
    reactions: {
      point() {},
      rests: () => false,
      inspect() {
        browse();
      },
    },
    get bottom() {
      return bounds().bottom;
    },
    read(now) {
      counts.setText(text('pile.counts', countsOf(now)));
    },
    stand,
  };
}
