import Phaser from 'phaser';
import type { Campaign } from '../rules/campaign';
import { ageUnlockedBy, type Catalogue, earningOf, technologyOf } from '../rules/catalogue';
import { paintingOf, paintingToComeOf } from './age-paintings';
import { type Control, type Press, pressOf } from './bindings';
import {
  createChromePanel,
  createPictureRound,
  createRibbon,
  createUnknownRound,
  PANEL_RIMS,
  standChromePanel,
  WINDOW_TITLE,
} from './chrome';
import { CHROME_SHEET_KEY, KIT_BADGE } from './chrome-kit';
import {
  addText,
  type Box,
  groundWash,
  MARGIN,
  onResize,
  type Stratum,
  screenSize,
  shadowedBy,
  UI_FONT,
  whileUp,
} from './design-space';
import { crossingLine, faintRule, strokeAlong } from './drawn-lines';
import { glyphOf } from './glyphs';
import { onHeldKeys } from './keys';
import { paintingLaid } from './launch-layout';
import {
  type MedallionChange,
  type PinMarks,
  playLearnings,
  type RibbonOnTree,
  type Words,
} from './learned-flourish';
import { learnedPlayOf } from './learned-shape';
import { css, LOOK } from './look';
import { groundColourOf } from './marks';
import {
  MEDALLION_PIXELS,
  MEDALLION_SHEET_KEY,
  type MedallionPicture,
  medallionFrameOf,
  medallionPictureOf,
} from './medallion-picture';
import { groundBox, groundLayer, ROOM } from './navbar';
import { drawRun, NAME_LINE, NAME_STYLE, PAD_X, PAD_Y, TEXT_LINE, TEXT_STYLE } from './plate';
import {
  CLICKS,
  dragged,
  type Hover,
  onClick,
  onHover,
  onLetGoOffCanvas,
  RESTS,
  reactsTo,
  tookHold,
} from './pointer';
import { type Name, namedAt, spotOn } from './run-label';
import { PAN_SPEED, pointInBox } from './scroll';
import { type Inspecting, inspectedThrough, reactionsOfNames } from './stack';
import {
  achievementGoal,
  ageName,
  medallionLearned,
  regionName,
  technologyName,
  text,
} from './text';
import {
  coloursAcross,
  type Edges,
  LINK_WEIGHT,
  type Link,
  layOutTree,
  linkPath,
  type Medallion,
  paintingsAcross,
  ROUND,
  readingAt,
  stopped,
  WASH,
} from './tree-layout';
import type { CampaignThings } from './tutorial';
import { shownAbout } from './tutorial-layout';

/** How far under the round the name's middle stands, and under the name's the line's. */
const NAME_DROP = 13;
const LINE_DROP = 18;

const MEDALLION_NAME_STYLE = {
  fontFamily: UI_FONT,
  fontSize: '14px',
  fontStyle: 'bold',
  color: css(LOOK.charcoalInk),
};

/**
 * The influence's glyph, a side of its square, how far the number's left edge stands off its middle,
 * the gap between the number and the cards' signs, a side of a sign's square, and the gap between two.
 */
const INFLUENCE_GLYPH = 8 * Math.SQRT2;
const GLYPH_TO_NUMBER = 9;
const NUMBER_TO_CARDS = 9;
const CARD_SIGN = 16;
const CARD_SIGN_GAP = 3;

const RIBBON_HEIGHT = 30;
const RIBBON_STYLE = { ...WINDOW_TITLE, fontSize: '16px' };
/** How far the ribbon's left end stands from its ground's head, and its top under the room's. */
const RIBBON_IN = 24;
const RIBBON_TOP = 20;

/** The pin's edge, the dark line under the pale, and how wide its badge stands. */
const PIN_EDGE = 4;
const PIN_LINE = 2;
const BADGE = 18;

const READING_WIDTH = 236;

/** The two controls that move the tree, and the way each one carries it. */
const PANS: readonly { control: Control; way: number }[] = [
  { control: 'pan-left', way: -1 },
  { control: 'pan-right', way: 1 },
];

/** A name of a medallion laid over a soft dark shadow. */
function shadowed(label: Phaser.GameObjects.Text): Phaser.GameObjects.Text {
  return shadowedBy(label, LOOK.technologyNameShadow);
}

/** What a technology's reading reads: its name, its goal, and what it unlocks, one to a line. */
function readingLinesOf(
  catalogue: Catalogue,
  technology: string,
  learned: boolean,
): { name: string; goal: string; unlocks: string[] } {
  const earned = earningOf(catalogue, technology);
  const { unlocks } = technologyOf(catalogue, technology);
  const age = ageUnlockedBy(catalogue, technology);
  return {
    name: learned ? medallionLearned(technology).line : technologyName(technology),
    goal: achievementGoal(earned.id, earned.achievement.need),
    unlocks: [
      ...Object.entries(unlocks.cards).map(([card, copies]) =>
        text('medallion.cards', { copies, card }),
      ),
      ...(unlocks.region === undefined
        ? []
        : [text('medallion.region', { region: regionName(unlocks.region) })]),
      ...(age === undefined ? [] : [text('medallion.age', { age: ageName(age) })]),
      ...(unlocks.city === undefined
        ? []
        : [text('medallion.building', { building: unlocks.city.building })]),
    ],
  };
}

/** A technology's reading, hidden until it stands: how tall it stands, and whether the pointer is on it. */
type TechnologyReading = {
  readonly reading: Phaser.GameObjects.Container;
  readonly height: number;
  readonly body: Hover;
};

/** A technology's reading beside its round, and whether the pointer is on the round. */
type RoundReading = TechnologyReading & { readonly round: Hover };

/**
 * A technology's reading, named `<id>-reading`, hidden: a panel as a tooltip's, the name bold, the
 * goal under it, and under a faint rule what the technology unlocks; it takes the pointer, its names
 * reacting to the rest and the right click as `inspecting` has them.
 */
function createReading(
  scene: Phaser.Scene,
  catalogue: Catalogue,
  inspecting: Inspecting,
  { technology, state }: Medallion,
  id: string,
): TechnologyReading {
  const { name, goal, unlocks } = readingLinesOf(catalogue, technology, state === 'learned');
  const reading = scene.add.container(0, 0).setName(`${id}-reading`).setVisible(false);
  const names: Name[] = [];
  const panel = createChromePanel(scene, PANEL_RIMS.plate);
  reading.add(panel);
  reading.add(
    addText(scene, PAD_X, PAD_Y + NAME_LINE / 2, name, {
      ...NAME_STYLE,
      color: css(LOOK.charcoalInk),
    })
      .setOrigin(0, 0.5)
      .setName(`${id}-reading-name`),
  );
  const inner = READING_WIDTH - 2 * PAD_X;
  const goalTop = PAD_Y + NAME_LINE;
  const goalRun = drawRun(
    scene,
    reading,
    goal,
    { x: PAD_X, y: goalTop + TEXT_LINE / 2 },
    inner,
    LOOK.panelPalerInk,
  );
  goalRun.label.setName(`${id}-reading-goal`);
  names.push(...goalRun.names);
  let bottom = goalTop + goalRun.lines * TEXT_LINE;
  if (unlocks.length > 0) {
    reading.add(faintRule(scene, PAD_X, bottom + PAD_Y / 2, inner).setName(`${id}-reading-rule`));
    bottom += PAD_Y;
    for (const [at, entry] of unlocks.entries()) {
      const drawn = drawRun(
        scene,
        reading,
        entry,
        { x: PAD_X, y: bottom + TEXT_LINE / 2 },
        Number.POSITIVE_INFINITY,
        LOOK.panelPalerInk,
      );
      drawn.label.setName(`${id}-reading-reward-${at}`);
      names.push(...drawn.names);
      bottom += drawn.lines * TEXT_LINE;
    }
  }
  const height = bottom + PAD_Y;
  const box = { x: 0, y: 0, width: READING_WIDTH, height };
  standChromePanel(panel, box);
  reading.setData('names', names);
  const reactions = reactionsOfNames(
    {
      nameAt: (x, y) => namedAt(reading, names, x, y),
      spotOf: (named) => spotOn(reading, named),
    },
    inspecting,
  );
  const press = inspectedThrough(
    scene,
    {
      box,
      liesUnder: (x, y) => {
        const at = reading.getLocalPoint(x, y);
        return pointInBox(box, at.x, at.y);
      },
      reactions,
    },
    inspecting.on,
  ).setName(`${id}-reading-press`);
  reading.add(press);
  return {
    reading,
    height,
    body: onHover(
      press,
      () => {},
      () => {},
    ),
  };
}

/**
 * A medallion's line, centred under its round at its middle: the influence the achievement pays, its
 * glyph and the number, then a card's sign for each card the technology unlocks; a learned one's in
 * fainter inks, crossed out from its first mark to its last.
 */
function createLine(
  scene: Phaser.Scene,
  catalogue: Catalogue,
  { technology, state }: Medallion,
  id: string,
): Phaser.GameObjects.Container {
  const learned = state === 'learned';
  const line = scene.add.container(0, 0).setName(`${id}-line`);
  const { influence } = earningOf(catalogue, technology).achievement;
  const cards = Object.keys(technologyOf(catalogue, technology).unlocks.cards).length;
  const ink = learned ? LOOK.learnedLineInk : LOOK.charcoalInk;
  const marks: { part: Phaser.GameObjects.GameObject & { x: number }; at: number }[] = [];
  let across = 0;
  if (influence > 0) {
    marks.push({
      part: glyphOf(scene, 'influence', INFLUENCE_GLYPH, { grey: learned }),
      at: INFLUENCE_GLYPH / 2,
    });
    const number = addText(scene, 0, 0, String(influence), { ...TEXT_STYLE, color: css(ink) })
      .setOrigin(0, 0.5)
      .setName(`${id}-influence`);
    marks.push({ part: number, at: INFLUENCE_GLYPH / 2 + GLYPH_TO_NUMBER });
    across = INFLUENCE_GLYPH / 2 + GLYPH_TO_NUMBER + number.width;
  }
  for (let card = 0; card < cards; card++) {
    if (across > 0) across += card === 0 ? NUMBER_TO_CARDS : CARD_SIGN_GAP;
    marks.push({
      part: glyphOf(scene, 'unlocked-card', CARD_SIGN, { colour: ink }).setName(
        `${id}-card-${card}`,
      ),
      at: across + CARD_SIGN / 2,
    });
    across += CARD_SIGN;
  }
  for (const { part, at } of marks) {
    part.x = at - across / 2;
    line.add(part);
  }
  if (learned && across > 0) {
    line.add(crossingLine(scene, -across / 2, 0, across).setName(`${id}-crossed`));
  }
  return line;
}

export type TreeView = {
  /** A scrim risen over the screen, or the last fallen. */
  cover(under: boolean): void;
  /** `then` told once every learning the tree plays has played: at once where it plays none. */
  played(then: () => void): void;
  /** What the campaign screen's tutorial talks about, its first available technology taken as the room shows it now. */
  tutorialThings(): CampaignThings;
};

/**
 * The technology tree in the room the navbar leaves, on its ages' paintings, for the campaign, playing
 * its learnings not shown yet, a round's picture and its reading's names inspected through
 * `inspecting`; a left click on an available round toggles its pin and hands `pinToggled` its pin now.
 */
export function createTree(
  scene: Phaser.Scene,
  bubbles: Stratum,
  catalogue: Catalogue,
  { technologies: learned, pins, unshown }: Pick<Campaign, 'technologies' | 'pins' | 'unshown'>,
  inspecting: Inspecting,
  pinToggled: (technology: string, on: boolean) => void,
): TreeView {
  const room = { ...ROOM, margin: MARGIN };
  const tree = layOutTree(catalogue, learned, room);
  const order = unshown.map(({ technology }) => technology);
  const stood = layOutTree(
    catalogue,
    learned.filter((technology) => !order.includes(technology)),
    room,
  );
  const stoodAs = new Map(stood.medallions.map(({ technology, state }) => [technology, state]));
  const pinnedAs = new Map(unshown.map(({ technology, pinned }) => [technology, pinned]));

  const paintings = scene.add.container(0, ROOM.y).setName('tree-paintings');
  const wash = groundWash(scene, LOOK.treeWash, 'tree');
  const root = scene.add.container(0, ROOM.y).setName('tree');
  groundLayer(scene).add([paintings, wash, root]);

  const painted = [
    ...tree.grounds.map(({ age }) => ({ name: `ground-${age}`, painting: paintingOf(age) })),
    { name: 'ground-to-come', painting: paintingToComeOf(catalogue) },
  ].map(({ name, painting }) => {
    const ground = scene.add.container(0, 0).setName(name);
    paintings.add(ground);
    const pieces: Phaser.GameObjects.Image[] = [];
    /** The image the painting's strip at that place is drawn in, made the first time it is asked for. */
    const pieceAt = (part: number, fades: boolean): Phaser.GameObjects.Image => {
      const made = pieces[part];
      if (made !== undefined) return made;
      const piece = scene.add
        .image(0, 0, painting.key)
        .setOrigin(0, 0)
        .setName(`${name}-${fades ? 'fade' : 'painting'}`);
      // The corners' alphas ramp across the quad the crop keeps, not the whole painting
      // (`renderNodes/submitter/SubmitterQuad.js:180-183`, `texturer/TexturerImage.js:119-132`).
      if (fades) piece.setAlpha(0, 1, 0, 1);
      ground.add(piece);
      pieces[part] = piece;
      return piece;
    };
    return { painting, pieceAt };
  });
  const colours = scene.add.graphics().setName('ground-colours');
  root.add(colours);
  const layGrounds = (): void => {
    const box = groundBox(scene.game);
    const edges: Edges = { left: box.x - ROOM.x, right: box.x + box.width - ROOM.x };
    const foot = box.height;
    wash.setPosition(box.x, box.y).setSize(box.width, box.height);
    for (const [at, { from, to, strips }] of paintingsAcross(tree, edges).entries()) {
      const { painting, pieceAt } = painted[at];
      const laid = paintingLaid(painting, { x: from, y: 0, width: to - from, height: foot });
      const pixels = painting.width / laid.width;
      for (const [part, strip] of strips.entries()) {
        pieceAt(part, strip.fades)
          .setPosition(laid.x, laid.y)
          .setDisplaySize(laid.width, laid.height)
          .setCrop(
            (strip.from - laid.x) * pixels,
            -laid.y * pixels,
            (strip.to - strip.from) * pixels,
            foot * pixels,
          );
      }
    }
    const stops = coloursAcross(tree, edges, {
      of: groundColourOf,
      toCome: LOOK.groundToCome,
      body: LOOK.groundOverWash,
      border: LOOK.borderOverWash,
    });
    colours.clear();
    for (const [at, stop] of stops.slice(1).entries()) {
      const { at: from, colour, strength } = stops[at];
      colours.fillGradientStyle(
        colour,
        stop.colour,
        colour,
        stop.colour,
        strength,
        stop.strength,
        strength,
        stop.strength,
      );
      colours.fillRect(from, 0, stop.at - from, foot);
    }
  };
  onResize(scene, layGrounds);

  const ribbons = new Map<string, RibbonOnTree>();
  for (const [at, { age, from }] of tree.grounds.entries()) {
    const head = from + (at === 0 ? 0 : WASH / 2);
    const ribbon = createRibbon(scene, ageName(age), RIBBON_STYLE, RIBBON_HEIGHT, `ground-${age}`);
    const { width: long } = ribbon.boxAt(0, 0);
    const middle = { x: head + RIBBON_IN + long / 2, y: RIBBON_TOP + RIBBON_HEIGHT / 2 };
    ribbon.place(middle.x, middle.y);
    root.add([ribbon.ribbon, ribbon.title]);
    ribbons.set(age, {
      ribbon: ribbon.ribbon,
      middle,
      size: { width: long, height: RIBBON_HEIGHT },
    });
  }

  const links = scene.add.graphics().setName('tree-links');
  const drawLinks = (drawn: readonly Link[]): void => {
    links.clear();
    for (const { learned: fromLearned, points } of drawn) {
      if (fromLearned) links.lineStyle(LINK_WEIGHT, LOOK.learnedLink, 1);
      else links.lineStyle(LINK_WEIGHT, LOOK.link.colour, LOOK.link.strength);
      strokeAlong(links, linkPath(points));
    }
  };
  drawLinks(stood.links);
  root.add(links);

  const readings = scene.add.container(0, 0).setName('tree-readings');
  // Under every press, added before them: inside a round's circle the pointer is on the round.
  const bridge = scene.add
    .zone(0, 0, ROUND, ROUND)
    .setOrigin(0, 0)
    .setName('tree-reading-bridge')
    .setVisible(false)
    .setInteractive();
  root.add(bridge);
  const onBridge = onHover(
    bridge,
    () => {},
    () => {},
  );

  let scroll = tree.opening;
  /** The reading standing, the medallion the pointer is on, and whether a press or a key carries the tree. */
  let standing: RoundReading | undefined;
  let hovered: (() => void) | undefined;
  let carrying = false;
  let covered = false;
  const lower = (): void => {
    standing?.reading.setVisible(false);
    standing = undefined;
    bridge.setVisible(false);
    inspecting.small.down();
  };
  // Not in a leave, which comes before the next thing's enter, but after `followPointer`'s pass: the
  // boot hooks that one before any scene starts, so this frame's hovers are read here.
  whileUp(scene, scene.game.events, Phaser.Core.Events.POST_STEP, () => {
    if (standing === undefined || covered) return;
    const { round, body } = standing;
    if (round.hovered || onBridge.hovered || body.hovered || inspecting.small.pointed) return;
    lower();
  });
  const carry = (on: boolean): void => {
    if (on === carrying) return;
    carrying = on;
    if (on) lower();
    else hovered?.();
  };

  /** Where a technology's reading that tall stands beside its round, the tree as it stands: its box on the screen. */
  const readingBox = (medallion: Medallion, height: number): Box => {
    const at = readingAt(
      { x: medallion.x - scroll, y: medallion.y + ROUND / 2 },
      { width: READING_WIDTH, height },
      ROOM,
    );
    return { x: ROOM.x + at.x, y: ROOM.y + at.y, width: READING_WIDTH, height };
  };

  /**
   * A technology's reading standing beside its round, the bridge reaching it from the round's middle,
   * the one standing before it down.
   */
  const standReading = (medallion: Medallion, raised: RoundReading): void => {
    lower();
    const box = readingBox(medallion, raised.height);
    const left = box.x - ROOM.x + scroll;
    raised.reading.setPosition(left, box.y - ROOM.y).setVisible(true);
    const near = left > medallion.x ? left : left + READING_WIDTH;
    bridge
      .setPosition(Math.min(medallion.x, near), medallion.y)
      .setSize(Math.abs(near - medallion.x), ROUND)
      .setVisible(true);
    standing = raised;
  };

  /**
   * What the round of a learned or an available technology reacts to: its reading, and the right click.
   * Answers its reading, and whether the pointer is on the round.
   */
  const pressOn = (
    medallion: Medallion,
    press: Phaser.GameObjects.Zone,
    pictured: MedallionPicture,
    reading: TechnologyReading,
  ): RoundReading => {
    const raise = (): void => {
      if (carrying || covered || standing === raised) return;
      standReading(medallion, raised);
    };
    const round = onHover(
      press,
      () => {
        hovered = raise;
        raise();
      },
      () => {
        if (hovered === raise) hovered = undefined;
      },
    );
    const raised = { ...reading, round };
    if (pictured.kind === 'face') {
      const { face } = pictured;
      // The tree's drag begins on the scene's own press: one that dragged it ends on a round.
      onClick(press, () => inspecting.large.show(face), 'right', 'within slack');
    }
    return raised;
  };

  /** A medallion's name under its round, in an ink. */
  const nameOf = (id: string, name: string, ink: number): Phaser.GameObjects.Text =>
    shadowed(
      addText(scene, 0, ROUND + NAME_DROP, name, { ...MEDALLION_NAME_STYLE, color: css(ink) })
        .setOrigin(0.5)
        .setName(`${id}-name`),
    );

  /** A known medallion's name and its line, as its state draws them. */
  const wordsOf = (medallion: Medallion, id: string): Words => {
    const learnedOne = medallion.state === 'learned';
    const { name } = readingLinesOf(catalogue, medallion.technology, learnedOne);
    return [
      nameOf(id, name, learnedOne ? LOOK.panelPalerInk : LOOK.charcoalInk),
      createLine(scene, catalogue, medallion, id).setY(ROUND + NAME_DROP + LINE_DROP),
    ];
  };

  /** A medallion's pin standing in its holder under its press, worn or not. */
  const pinOn = (
    holder: Phaser.GameObjects.Container,
    press: Phaser.GameObjects.Zone,
    id: string,
    worn: boolean,
  ): PinMarks => {
    const edge = scene.add.graphics().setName(`${id}-pin`);
    edge.lineStyle(PIN_EDGE, LOOK.pinEdge);
    edge.strokeCircle(0, ROUND / 2, ROUND / 2);
    edge.lineStyle(PIN_LINE, LOOK.pin);
    edge.strokeCircle(0, ROUND / 2, ROUND / 2);
    const corner = (ROUND / 2) * Math.SQRT1_2;
    const scale = BADGE / KIT_BADGE.width;
    const badge = scene.add
      .image(corner, ROUND / 2 - corner, CHROME_SHEET_KEY, KIT_BADGE.frame)
      .setScale(scale)
      .setName(`${id}-badge`);
    holder.addAt([edge, badge], holder.list.indexOf(press));
    edge.setVisible(worn);
    badge.setVisible(worn);
    return { edge, badge, scale, worn };
  };

  /** An available technology's pin, a left click on its round toggling it; and the way to wear it as it stands. */
  const pinnable = (
    holder: Phaser.GameObjects.Container,
    press: Phaser.GameObjects.Zone,
    technology: string,
    id: string,
  ): { marks: PinMarks; wear: () => void } => {
    let on = pins.includes(technology);
    const marks = pinOn(holder, press, id, on);
    const wear = (): void => {
      marks.edge.setVisible(on);
      marks.badge.setVisible(on);
    };
    reactsTo(press, () => CLICKS);
    onClick(
      press,
      () => {
        on = !on;
        wear();
        pinToggled(technology, on);
      },
      'left',
      'within slack',
    );
    return { marks, wear };
  };

  /** Each available technology's medallion as it is drawn: its holder, its pin's badge and its reading. */
  const availables = new Map<
    string,
    {
      readonly medallion: Medallion;
      readonly holder: Phaser.GameObjects.Container;
      readonly badge: Phaser.GameObjects.Image;
      readonly reading: RoundReading;
    }
  >();
  const holders: Phaser.GameObjects.Container[] = [];

  /** A medallion as the campaign stands, beside what it stood as before the learnings; how it changes, where it does. */
  const drawMedallion = (medallion: Medallion): MedallionChange | undefined => {
    const { technology, state } = medallion;
    const id = `medallion-${technology}`;
    const was = stoodAs.get(technology);
    if (was === undefined) throw new Error(`the technology ${technology} stood on no medallion`);
    const holder = scene.add.container(medallion.x, medallion.y).setName(id).setData('state', was);
    root.add(holder);
    holders.push(holder);

    const unknown =
      was === 'unknown'
        ? (() => {
            const round = createUnknownRound(scene, ROUND, {
              round: `${id}-round`,
              mark: `${id}-unknown`,
            });
            round.place(0, ROUND / 2);
            const name = nameOf(id, text('medallion.unknown'), LOOK.unknownInk);
            holder.add([round.round, round.mark, name]);
            return { round: [round.round, round.mark], name };
          })()
        : undefined;
    if (state === 'unknown') return undefined;

    const pictured = medallionPictureOf(catalogue, technology);
    const learnedOne = state === 'learned';
    const made = createReading(scene, catalogue, inspecting, medallion, id);
    readings.add(made.reading);
    const rounded = createPictureRound(
      scene,
      ROUND,
      {
        round: `${id}-round`,
        picture: `${id}-picture`,
        veil: `${id}-veil`,
        press: `${id}-press`,
      },
      { key: MEDALLION_SHEET_KEY, frame: medallionFrameOf(pictured), pixels: MEDALLION_PIXELS },
      () => !learnedOne,
    );
    rounded.place(0, ROUND / 2);
    const { round, picture, veil, press } = rounded;
    const reading = pressOn(medallion, press, pictured, made);
    const words = wordsOf(medallion, id);
    const learnedNow = learnedOne && was !== 'learned';
    const passing = learnedNow ? wordsOf({ ...medallion, state: 'available' }, id) : undefined;
    holder.add([round, picture, veil, ...(passing ?? []), ...words, press]);
    if (learnedOne) reactsTo(press, () => RESTS);
    const pin = learnedOne ? undefined : pinnable(holder, press, technology, id);
    if (pin !== undefined) {
      availables.set(technology, { medallion, holder, badge: pin.marks.badge, reading });
    }
    if (was === state) return undefined;

    press.disableInteractive();
    const marks = pin?.marks ?? pinOn(holder, press, id, pinnedAs.get(technology) === true);
    return {
      holder,
      becomes: state,
      press,
      unknown,
      round: [round, picture],
      available: passing ?? words,
      learned: passing === undefined ? undefined : words,
      pin: marks,
      passing: [
        ...(unknown === undefined ? [] : [...unknown.round, unknown.name]),
        ...(passing ?? []),
        ...(pin === undefined ? [marks.edge, marks.badge] : []),
      ],
      settle: pin?.wear,
    };
  };
  const changes = new Map<string, MedallionChange>();
  for (const medallion of tree.medallions) {
    const change = drawMedallion(medallion);
    if (change !== undefined) changes.set(medallion.technology, change);
  }
  const playing =
    order.length === 0
      ? undefined
      : playLearnings(scene, {
          play: learnedPlayOf(catalogue, stood, tree, order),
          changes,
          root,
          links,
          ribbons,
          check: medallionLearned(order[0]).check,
          linked: () => drawLinks(tree.links),
        });
  root.add(readings);

  const place = (): void => {
    root.setX(ROOM.x - scroll);
    paintings.setX(ROOM.x - scroll);
  };
  place();
  /** The tree moved to that point, stopped at its ends; whether it moved at all. */
  const moveTo = (at: number): boolean => {
    const next = stopped(tree, at);
    if (next === scroll) return false;
    scroll = next;
    place();
    return true;
  };

  /** The press holding the tree: its button, where it landed on the canvas, and where the tree stood. */
  let drag: { press: Press; x: number; y: number; from: number; panned: boolean } | undefined;
  /** Whether an object stands in the tree, however deep. */
  const inTree = (object: Phaser.GameObjects.GameObject): boolean => {
    for (let holder = object.parentContainer; holder; holder = holder.parentContainer) {
      if (holder === root) return true;
    }
    return false;
  };
  // The scene hears every press, a small card's too, with what it landed on
  // (phaser/src/input/InputPlugin.js:1208-1213).
  scene.input.on(
    'pointerdown',
    (pointer: Phaser.Input.Pointer, over: readonly Phaser.GameObjects.GameObject[]) => {
      const press = pressOf(pointer);
      if (press === undefined || drag !== undefined) return;
      if (bubbles.at(pointer.x, pointer.y).y < ROOM.y || !over.every(inTree)) return;
      drag = { press, x: pointer.x, y: pointer.y, from: scroll, panned: false };
    },
  );
  scene.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
    if (drag === undefined) return;
    if (!drag.panned && !dragged(scene, drag, pointer)) return;
    if (!drag.panned) tookHold(drag.press);
    drag.panned = true;
    const was = bubbles.at(drag.x, drag.y);
    const now = bubbles.at(pointer.x, pointer.y);
    if (moveTo(drag.from - (now.x - was.x))) carry(true);
  });
  const letGo = (): void => {
    if (drag === undefined) return;
    drag = undefined;
    carry(false);
  };
  scene.input.on('pointerup', (pointer: Phaser.Input.Pointer) => {
    if (drag !== undefined && pressOf(pointer) === drag.press) letGo();
  });
  onLetGoOffCanvas(scene, (press) => {
    if (drag?.press === press) letGo();
  });

  onHeldKeys(scene, (pressing, delta) => {
    let way = 0;
    if (!covered) for (const pan of PANS) if (pressing(pan.control)) way += pan.way;
    const moved = way !== 0 && moveTo(scroll + (way * PAN_SPEED * delta) / 1000);
    if (drag?.panned !== true) carry(moved);
  });

  return {
    cover(under: boolean): void {
      covered = under;
      if (under) lower();
      else hovered?.();
    },
    played(then) {
      if (playing === undefined) then();
      else void playing.then(then);
    },
    tutorialThings() {
      const first = [...availables.values()]
        .filter(
          ({ medallion: { x } }) => x - ROUND / 2 >= scroll && x + ROUND / 2 <= scroll + ROOM.width,
        )
        .sort((one, other) => one.medallion.column - other.medallion.column)[0];
      const screen = screenSize();
      return {
        tree: () =>
          shownAbout(
            holders.map((holder) => holder.getBounds()),
            screen,
          ),
        available: () =>
          first === undefined
            ? undefined
            : shownAbout(
                [
                  first.holder.getBounds(),
                  ...(standing === first.reading
                    ? [readingBox(first.medallion, first.reading.height)]
                    : []),
                ],
                screen,
              ),
        round: () => {
          if (first === undefined) return undefined;
          const { holder, badge } = first;
          const reach = ROUND / 2 + PIN_EDGE / 2;
          const middle = { x: ROOM.x - scroll + holder.x, y: ROOM.y + holder.y + ROUND / 2 };
          return shownAbout(
            [
              { x: middle.x - reach, y: middle.y - reach, width: 2 * reach, height: 2 * reach },
              badge.getBounds(),
            ],
            screen,
          );
        },
        reading(raised) {
          if (raised) {
            if (first !== undefined) standReading(first.medallion, first.reading);
          } else lower();
        },
      };
    },
  };
}
