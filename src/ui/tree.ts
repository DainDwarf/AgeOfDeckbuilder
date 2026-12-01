import type Phaser from 'phaser';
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
import { addText, MARGIN, onResize, type Stratum, shadowedBy, UI_FONT } from './design-space';
import { crossingLine, faintRule } from './drawn-lines';
import type { Face } from './face';
import { glyphOf } from './glyphs';
import { onHeldKeys } from './keys';
import { paintingLaid } from './launch-layout';
import { css, LOOK } from './look';
import { groundColourOf } from './marks';
import {
  MEDALLION_PIXELS,
  MEDALLION_SHEET_KEY,
  type MedallionPicture,
  medallionFrameOf,
  medallionPictureOf,
} from './medallion-picture';
import { groundBox, ROOM } from './navbar';
import { drawRun, NAME_LINE, NAME_STYLE, PAD_X, PAD_Y, TEXT_LINE, TEXT_STYLE } from './plate';
import {
  CLICKS,
  dragged,
  onClick,
  onHover,
  onLetGoOffCanvas,
  RESTS,
  reactsTo,
  tookHold,
} from './pointer';
import { PAN_SPEED } from './scroll';
import { achievementGoal, ageName, regionName, technologyName, text } from './text';
import {
  coloursAcross,
  type Edges,
  layOutTree,
  type Medallion,
  type Point,
  paintingsAcross,
  ROUND,
  readingAt,
  stopped,
  WASH,
} from './tree-layout';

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

const LINK_WEIGHT = 3;
const LINK_CORNER = 8;
/** How many steps a link's corner is drawn in. */
const CORNER_STEPS = 6;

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
function shadowed(scene: Phaser.Scene, label: Phaser.GameObjects.Text): Phaser.GameObjects.Text {
  return shadowedBy(scene, label, LOOK.technologyNameShadow);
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
  const name = technologyName(technology);
  return {
    name: learned ? text('medallion.learned', { technology: name }) : name,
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

/**
 * A technology's reading, named `<id>-reading`, hidden: a panel as a tooltip's, the name bold, the
 * goal under it, and under a faint rule what the technology unlocks; it takes no pointer. Answers the
 * reading and how tall it stands.
 */
function createReading(
  scene: Phaser.Scene,
  catalogue: Catalogue,
  { technology, state }: Medallion,
  id: string,
): { reading: Phaser.GameObjects.Container; height: number } {
  const { name, goal, unlocks } = readingLinesOf(catalogue, technology, state === 'learned');
  const reading = scene.add.container(0, 0).setName(`${id}-reading`).setVisible(false);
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
      bottom += drawn.lines * TEXT_LINE;
    }
  }
  const height = bottom + PAD_Y;
  standChromePanel(panel, { x: 0, y: 0, width: READING_WIDTH, height });
  return { reading, height };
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

/** A link drawn through its corners, each rounded as far as the corner and half its sides allow. */
function strokeLink(links: Phaser.GameObjects.Graphics, points: readonly Point[]): void {
  const [first, ...rest] = points;
  links.beginPath();
  links.moveTo(first.x, first.y);
  for (const [at, corner] of rest.slice(0, -1).entries()) {
    const before = points[at];
    const after = rest[at + 1];
    const toward = (to: Point): Point => {
      const length = Math.hypot(to.x - corner.x, to.y - corner.y);
      return { x: (to.x - corner.x) / length, y: (to.y - corner.y) / length };
    };
    const radius = Math.min(
      LINK_CORNER,
      Math.hypot(before.x - corner.x, before.y - corner.y) / 2,
      Math.hypot(after.x - corner.x, after.y - corner.y) / 2,
    );
    const into = toward(before);
    const out = toward(after);
    const enter = { x: corner.x + into.x * radius, y: corner.y + into.y * radius };
    const leave = { x: corner.x + out.x * radius, y: corner.y + out.y * radius };
    links.lineTo(enter.x, enter.y);
    for (let step = 1; step <= CORNER_STEPS; step++) {
      const t = step / CORNER_STEPS;
      const a = (1 - t) * (1 - t);
      const b = 2 * (1 - t) * t;
      const c = t * t;
      links.lineTo(
        a * enter.x + b * corner.x + c * leave.x,
        a * enter.y + b * corner.y + c * leave.y,
      );
    }
  }
  const last = points[points.length - 1];
  links.lineTo(last.x, last.y);
  links.strokePath();
}

export type TreeView = {
  /** A scrim risen over the screen, or the last fallen. */
  cover(under: boolean): void;
};

/**
 * The technology tree in the room the navbar leaves, on its ages' paintings, for the campaign;
 * a right click on a round hands `show` the face its picture is of, and a left click on an available
 * round toggles its pin and hands `pinToggled` the technology and whether it is pinned now.
 */
export function createTree(
  scene: Phaser.Scene,
  bubbles: Stratum,
  catalogue: Catalogue,
  { technologies: learned, pins }: Pick<Campaign, 'technologies' | 'pins'>,
  show: (face: Face) => void,
  pinToggled: (technology: string, on: boolean) => void,
): TreeView {
  const tree = layOutTree(catalogue, learned, { ...ROOM, margin: MARGIN });

  // Under the navbar, whose panel's shadow falls past its foot onto the room.
  const layer = scene.add.layer();
  scene.children.sendToBack(layer);
  const paintings = scene.add.container(0, ROOM.y).setName('tree-paintings');
  const wash = scene.add
    .rectangle(0, ROOM.y, 1, 1, LOOK.scrim.colour, LOOK.treeWash)
    .setOrigin(0, 0)
    .setName('tree-wash');
  const root = scene.add.container(0, ROOM.y).setName('tree');
  layer.add([paintings, wash, root]);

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
      // (`renderNodes/submitter/SubmitterQuad.js:162-165`, `texturer/TexturerImage.js:118-131`).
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

  for (const [at, { age, from }] of tree.grounds.entries()) {
    const head = from + (at === 0 ? 0 : WASH / 2);
    const ribbon = createRibbon(scene, ageName(age), RIBBON_STYLE, RIBBON_HEIGHT, `ground-${age}`);
    const { width: long } = ribbon.boxAt(0, 0);
    ribbon.place(head + RIBBON_IN + long / 2, RIBBON_TOP + RIBBON_HEIGHT / 2);
    root.add([ribbon.ribbon, ribbon.title]);
  }

  const links = scene.add.graphics().setName('tree-links');
  for (const { learned: fromLearned, points } of tree.links) {
    if (fromLearned) links.lineStyle(LINK_WEIGHT, LOOK.learnedLink, 1);
    else links.lineStyle(LINK_WEIGHT, LOOK.link.colour, LOOK.link.strength);
    strokeLink(links, points);
  }
  root.add(links);

  const readings = scene.add.container(0, 0).setName('tree-readings');

  let scroll = tree.opening;
  /** The reading standing, the medallion the pointer is on, and whether a press or a key carries the tree. */
  let standing: Phaser.GameObjects.Container | undefined;
  let hovered: (() => void) | undefined;
  let carrying = false;
  let covered = false;
  const lower = (): void => {
    standing?.setVisible(false);
    standing = undefined;
  };
  const carry = (on: boolean): void => {
    if (on === carrying) return;
    carrying = on;
    if (on) lower();
    else hovered?.();
  };

  /** What the round of a learned or an available technology reacts to: its reading, and the right click. */
  const pressOn = (
    medallion: Medallion,
    press: Phaser.GameObjects.Zone,
    pictured: MedallionPicture,
    reading: { reading: Phaser.GameObjects.Container; height: number },
  ): void => {
    const raise = (): void => {
      if (carrying || covered) return;
      lower();
      const at = readingAt(
        { x: medallion.x - scroll, y: medallion.y + ROUND / 2 },
        { width: READING_WIDTH, height: reading.height },
        ROOM,
      );
      reading.reading.setPosition(at.x + scroll, at.y).setVisible(true);
      standing = reading.reading;
    };
    onHover(
      press,
      () => {
        hovered = raise;
        raise();
      },
      () => {
        if (hovered === raise) hovered = undefined;
        if (standing === reading.reading) lower();
      },
    );
    if (pictured.kind === 'face') {
      const { face } = pictured;
      // The tree's drag begins on the scene's own press: one that dragged it ends on a round.
      onClick(press, () => show(face), 'right', 'within slack');
    }
  };

  /** An available technology's pin, a left click on its round toggling it. */
  const pinnable = (
    holder: Phaser.GameObjects.Container,
    press: Phaser.GameObjects.Zone,
    technology: string,
    id: string,
  ): void => {
    const edge = scene.add.graphics().setName(`${id}-pin`);
    edge.lineStyle(PIN_EDGE, LOOK.pinEdge);
    edge.strokeCircle(0, ROUND / 2, ROUND / 2);
    edge.lineStyle(PIN_LINE, LOOK.pin);
    edge.strokeCircle(0, ROUND / 2, ROUND / 2);
    const corner = (ROUND / 2) * Math.SQRT1_2;
    const badge = scene.add
      .image(corner, ROUND / 2 - corner, CHROME_SHEET_KEY, KIT_BADGE.frame)
      .setScale(BADGE / KIT_BADGE.width)
      .setName(`${id}-badge`);
    holder.addAt([edge, badge], holder.list.indexOf(press));
    let on = pins.includes(technology);
    const wear = (): void => {
      edge.setVisible(on);
      badge.setVisible(on);
    };
    wear();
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
  };

  const drawMedallion = (medallion: Medallion): void => {
    const { technology, state } = medallion;
    const id = `medallion-${technology}`;
    const holder = scene.add
      .container(medallion.x, medallion.y)
      .setName(id)
      .setData('state', state);
    root.add(holder);
    const nameAt = ROUND + NAME_DROP;

    if (state === 'unknown') {
      const unknown = createUnknownRound(scene, ROUND, {
        round: `${id}-round`,
        mark: `${id}-unknown`,
      });
      unknown.place(0, ROUND / 2);
      holder.add([
        unknown.round,
        unknown.mark,
        shadowed(
          scene,
          addText(scene, 0, nameAt, text('medallion.unknown'), {
            ...MEDALLION_NAME_STYLE,
            color: css(LOOK.unknownInk),
          })
            .setOrigin(0.5)
            .setName(`${id}-name`),
        ),
      ]);
      return;
    }

    const pictured = medallionPictureOf(catalogue, technology);
    const learnedOne = state === 'learned';
    const { name } = readingLinesOf(catalogue, technology, learnedOne);
    const reading = createReading(scene, catalogue, medallion, id);
    readings.add(reading.reading);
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
    pressOn(medallion, press, pictured, reading);
    holder.add([
      round,
      picture,
      veil,
      shadowed(
        scene,
        addText(scene, 0, nameAt, name, {
          ...MEDALLION_NAME_STYLE,
          color: css(learnedOne ? LOOK.panelPalerInk : LOOK.charcoalInk),
        })
          .setOrigin(0.5)
          .setName(`${id}-name`),
      ),
      createLine(scene, catalogue, medallion, id).setY(nameAt + LINE_DROP),
      press,
    ]);
    if (learnedOne) reactsTo(press, () => RESTS);
    else pinnable(holder, press, technology, id);
  };
  for (const medallion of tree.medallions) drawMedallion(medallion);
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
  scene.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
    const press = pressOf(pointer);
    if (press === undefined || drag !== undefined) return;
    if (bubbles.at(pointer.x, pointer.y).y < ROOM.y) return;
    drag = { press, x: pointer.x, y: pointer.y, from: scroll, panned: false };
  });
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
  };
}
