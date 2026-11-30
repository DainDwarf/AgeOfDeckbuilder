import Phaser from 'phaser';
import type { CampaignCivilization } from '../rules/campaign';
import { NO_REFUSAL } from '../rules/state';
import { CARD_HEIGHT, cardGrown, createCardBack, createCardFace } from './card-face';
import { CARD_WIDTH } from './card-frames';
import { inRoundedBox } from './card-shape';
import { countsOf } from './collection-layout';
import { addText, type Box, UI_FONT } from './design-space';
import { cardFaceAtStart } from './face';
import { css, dimmedTo, LOOK, type Tone, untoned } from './look';
import { type Laying, type Reactions, reactionsAround } from './stack';
import { text } from './text';

const PILE_BACKS = 3;
const BACK_STEP = 5;
const PILE_LIFT = 10;
const COUNTS_GAP = 10;

/**
 * The ring the selected pile's card wears: this far outside the card's own edge, stroked this wide
 * over an edge stroked this wide.
 */
const RING_STANDOFF = 3.5;
const RING_WEIGHT = 3;
const RING_EDGE = RING_WEIGHT + 2;

/** How wide a pile stands, the steps of its backs included. */
export const PILE_SPAN = CARD_WIDTH + PILE_BACKS * BACK_STEP;

export type Pile = {
  readonly parts: readonly Phaser.GameObjects.GameObject[];
  /** Over the whole pile and its counts as they now read. */
  readonly box: Box;
  /** Whether its card, its ring, its backs or its counts lie under a point of the surface. */
  liesUnder(x: number, y: number): boolean;
  /** What the pile reacts to the rest and the right click with, wherever it lies. */
  readonly reactions: Reactions;
  /** Where its counts end. */
  readonly bottom: number;
  /** Its counts read again off the civilization as it now stands. */
  read(owned: CampaignCivilization): void;
};

/**
 * How a pile stands: selected among others, one of the others while another is selected, or at rest
 * where nothing is selected.
 */
export type PileStanding = 'selected' | 'unselected' | 'at rest';

/** The ring round a card of the hand's size, about the card's bottom centre, hidden. */
function ringOf(scene: Phaser.Scene): Phaser.GameObjects.Graphics {
  const ring = scene.add.graphics().setName('ring').setVisible(false);
  const { box, radius } = cardGrown(RING_STANDOFF);
  for (const [weight, colour] of [
    [RING_EDGE, LOOK.selectedEdge],
    [RING_WEIGHT, LOOK.selected],
  ] as const) {
    ring.lineStyle(weight, colour);
    ring.strokeRoundedRect(box.x, box.y, box.width, box.height, radius);
  }
  return ring;
}

/**
 * A civilization's pile from the left and the top handed: card backs under its city section's card,
 * face up, its counts under them; selected, raised and its card ringed, unselected, dimmed as one. A
 * right click on it runs `browse`, a name on its card excepted.
 */
export function createPile(
  { scene, catalogue, inspecting }: Laying,
  owned: CampaignCivilization,
  { left, top, stands }: { left: number; top: number; stands: PileStanding },
  name: string,
  browse: () => void,
): Pile {
  const selected = stands === 'selected';
  const tone = ((): Tone => {
    switch (stands) {
      case 'selected':
      case 'at rest':
        return untoned;
      case 'unselected':
        return dimmedTo(LOOK.unselected);
    }
  })();
  const x = left + CARD_WIDTH / 2;
  const foot = top + CARD_HEIGHT;
  const backs = Array.from({ length: PILE_BACKS }, (_, under) => {
    const step = (PILE_BACKS - under) * BACK_STEP;
    const back = createCardBack(scene);
    back.wear(tone);
    back.root.setPosition(x + step, foot + step);
    return back;
  });
  const lift = selected ? PILE_LIFT : 0;
  const shown = cardFaceAtStart(catalogue, owned.city.card.id, owned.city.building);
  const card = createCardFace(scene, shown, NO_REFUSAL, { tone });
  const face = card.root.setPosition(x, foot - lift).setName(`${name}-card`);
  face.addAt(ringOf(scene).setVisible(selected), 0);
  const counts = addText(
    scene,
    x,
    foot + PILE_BACKS * BACK_STEP + COUNTS_GAP,
    text('pile.counts', countsOf(owned)),
    { fontFamily: UI_FONT, fontSize: '14px', color: css(tone(LOOK.deckCounts)), align: 'center' },
  )
    .setOrigin(0.5, 0)
    .setName(`${name}-counts`);
  // Read off the counts' own place and size: once the pile joins a panel, `getBounds` would read the
  // panel's scroll into it.
  const bounds = (): Phaser.Geom.Rectangle =>
    Phaser.Geom.Rectangle.Union(
      new Phaser.Geom.Rectangle(
        left,
        top - lift,
        PILE_SPAN,
        CARD_HEIGHT + lift + PILE_BACKS * BACK_STEP,
      ),
      new Phaser.Geom.Rectangle(
        counts.x - counts.displayWidth * counts.originX,
        counts.y - counts.displayHeight * counts.originY,
        counts.displayWidth,
        counts.displayHeight,
      ),
    );
  const ringReach = cardGrown(RING_STANDOFF + RING_EDGE / 2);
  const ringed = (at: { x: number; y: number }): boolean =>
    selected && inRoundedBox(at, ringReach.box, ringReach.radius);
  const counted = (at: { x: number; y: number }): boolean =>
    at.x >= 0 && at.y >= 0 && at.x <= counts.width && at.y <= counts.height;
  return {
    parts: [...backs.map(({ root }) => root), face, counts],
    get box() {
      return bounds();
    },
    liesUnder: (atX, atY) =>
      card.cardAt(atX, atY) ||
      ringed(face.getLocalPoint(atX, atY)) ||
      backs.some((back) => back.cardAt(atX, atY)) ||
      counted(counts.getLocalPoint(atX, atY)),
    reactions: reactionsAround(card, inspecting, browse),
    get bottom() {
      return bounds().bottom;
    },
    read(now) {
      counts.setText(text('pile.counts', countsOf(now)));
    },
  };
}
