import Phaser from 'phaser';
import { OUT_OF_NOTHING } from './animation-speed';
import { ended } from './card-motion';
import { addText, type Point, UI_FONT } from './design-space';
import { strokeAlong } from './drawn-lines';
import type { RibbonSize } from './ending-shape';
import { drawnTo, drawParticles, lineReach, paintLine } from './flourish';
import { outlinedAsGlyphs } from './glyphs';
import {
  arrivedAt,
  type LearnedPlay,
  learnedAt,
  linkTurnedAt,
  RIM_LINE,
  ribbonLitAt,
  rimPaths,
  STAMPED_CHECK,
} from './learned-shape';
import { css, LOOK } from './look';
import { sceneCanvas } from './map-fade';
import { FLARE_FILE, ROW_GLINT_STARS } from './row-flourish';
import { pitchDrawn, playSound } from './sounds';
import { LINK_WEIGHT, linkPath, type MedallionState, ROUND } from './tree-layout';
import {
  addedLight,
  drawStampedGlyph,
  drawStampLight,
  placeStampLight,
  stampLightMark,
} from './war-stamps';
import { climbedAfter } from './yield-rise';

/** How many pixels of a learned round's line canvas make a unit of the tree. */
const LINE_PIXELS = 4;

type Fading = Phaser.GameObjects.GameObject & {
  setAlpha(value: number): unknown;
  setVisible(value: boolean): unknown;
};

/** A medallion's name and its line, as one state draws them. */
export type Words = readonly [Phaser.GameObjects.Text, Phaser.GameObjects.Container];

/** A medallion's pin: its edge and its badge, the badge's scale as it stands, and whether it is worn. */
export type PinMarks = {
  readonly edge: Phaser.GameObjects.Graphics;
  readonly badge: Phaser.GameObjects.Image;
  readonly scale: number;
  readonly worn: boolean;
};

/**
 * A medallion the learnings change, drawn as the campaign stands beside what it stood as: `passing`
 * goes once its part has played, and `settle` wears its pin as the campaign has it, where it has one.
 */
export type MedallionChange = {
  readonly holder: Phaser.GameObjects.Container;
  readonly becomes: MedallionState;
  readonly press: Phaser.GameObjects.Zone;
  /** The unknown round with its mark, and its name, where it comes out of the dark. */
  readonly unknown: { readonly round: readonly Fading[]; readonly name: Fading } | undefined;
  /** The round it comes out of the dark as. */
  readonly round: readonly Fading[];
  readonly available: Words;
  /** Its words as a learned one's, where it is learned now. */
  readonly learned: Words | undefined;
  readonly pin: PinMarks;
  readonly passing: readonly Phaser.GameObjects.GameObject[];
  readonly settle: (() => void) | undefined;
};

/** An age's ribbon on the tree: the ribbon, and its size about its middle. */
export type RibbonOnTree = {
  readonly ribbon: Phaser.GameObjects.NineSlice;
  readonly middle: Point;
  readonly size: RibbonSize;
};

/** What the tree hands the learnings to play on, `root` holding its links and its ribbons. */
export type LearningOnTree = {
  readonly play: LearnedPlay;
  readonly changes: ReadonlyMap<string, MedallionChange>;
  readonly root: Phaser.GameObjects.Container;
  readonly links: Phaser.GameObjects.Graphics;
  readonly ribbons: ReadonlyMap<string, RibbonOnTree>;
  /** The check mark the names wear, stamped over a round learned. */
  readonly check: string;
  /** The links drawn again as the campaign stands, once every one has turned. */
  readonly linked: () => void;
};

function shownAt(parts: readonly Fading[], strength: number): void {
  for (const part of parts) {
    part.setAlpha(strength);
    part.setVisible(strength > 0);
  }
}

/** A picture added as light in influence's gold, hidden. */
export function goldLight(scene: Phaser.Scene, key: string): Phaser.GameObjects.Image {
  return addedLight(scene, key).setTint(LOOK.influence).setVisible(false);
}

/** A disc the round's size about a point, hidden; added as light where it says. */
function disc(scene: Phaser.Scene, { x, y }: Point, added: boolean): Phaser.GameObjects.Arc {
  const made = scene.add.circle(x, y, ROUND / 2).setVisible(false);
  return added ? made.setBlendMode(Phaser.BlendModes.ADD) : made;
}

function middleOf({ holder }: MedallionChange): Point {
  return { x: holder.x, y: holder.y + ROUND / 2 };
}

/**
 * The lights a technology learned now plays over its round, in `on`: the way to draw them that long
 * into its flourish, and the key of their line's canvas.
 */
function learnedLights(
  scene: Phaser.Scene,
  on: Phaser.GameObjects.Container,
  id: string,
  middle: Point,
  check: string,
): { draw: (since: number) => void; canvas: string } {
  const laid = disc(scene, middle, false);
  const added = disc(scene, middle, true);
  const glints = ROW_GLINT_STARS.map((star) => goldLight(scene, star));
  const canvas = sceneCanvas(
    scene,
    `${id}-light-line`,
    (ROUND + 2 * lineReach(RIM_LINE)) * LINE_PIXELS,
  );
  const line = addedLight(scene, canvas.key)
    .setPosition(middle.x, middle.y)
    .setScale(1 / LINE_PIXELS)
    .setVisible(false);
  const light = stampLightMark(scene);
  placeStampLight(light, middle.x, middle.y);
  const stamp = outlinedAsGlyphs(
    addText(scene, middle.x, middle.y, check, {
      fontFamily: UI_FONT,
      fontSize: `${STAMPED_CHECK}px`,
      fontStyle: 'bold',
      color: css(LOOK.learnedStampInk),
    }),
  )
    .setOrigin(0.5)
    .setName(`${id}-stamp`)
    .setVisible(false);
  on.add([laid, added, ...glints, line, light.flare, light.ring, stamp]);
  const paths = rimPaths();
  const lining = { pixels: LINE_PIXELS, origin: { x: canvas.width / 2, y: canvas.height / 2 } };
  let painted: number | undefined;
  const draw = (since: number): void => {
    const at = learnedAt(since);
    laid.setFillStyle(LOOK.influence, at.lit.laid).setVisible(at.lit.laid > 0);
    added.setFillStyle(LOOK.influence, at.lit.added).setVisible(at.lit.added > 0);
    drawParticles(glints, middle, at.glints);
    line.setVisible(at.lined).setAlpha(at.line.strength);
    if (at.lined && at.line.drawn !== painted) {
      painted = at.line.drawn;
      paintLine(canvas, lining, RIM_LINE, paths, at.line.drawn, LOOK.influence);
    }
    drawStampLight(light, at.stamp, 1, LOOK.influence);
    drawStampedGlyph(stamp, at.stamp);
  };
  return { draw, canvas: canvas.key };
}

/** The pale light a technology made available is lit in, in `on`; the way to draw it that long after it arrives. */
function arrivalLight(
  scene: Phaser.Scene,
  on: Phaser.GameObjects.Container,
  middle: Point,
): (since: number) => void {
  const light = disc(scene, middle, true);
  on.add(light);
  return (since) => {
    const { light: strength } = arrivedAt(since);
    light.setFillStyle(LOOK.builtLight, strength).setVisible(strength > 0);
  };
}

/** A changing medallion at that moment of the play, learned from `start` and come out of the dark at `arrives`. */
function drawChange(
  change: MedallionChange,
  moment: number,
  start: number | undefined,
  arrives: number | undefined,
): void {
  const arrived = arrives === undefined ? undefined : arrivedAt(moment - arrives);
  const learned = start === undefined ? undefined : learnedAt(moment - start);
  const come = arrived?.come ?? 1;
  const turned = learned?.turned ?? 0;
  const fading = learned?.pin ?? 1;
  if (change.unknown !== undefined) {
    for (const part of change.unknown.round) part.setVisible(come < 1);
    shownAt([change.unknown.name], 1 - come);
  }
  if (arrived !== undefined) shownAt(change.round, come);
  shownAt(change.available, Math.min(come, 1 - turned));
  if (change.learned !== undefined) shownAt(change.learned, turned);
  const { edge, badge, scale, worn } = change.pin;
  const edged = (arrived?.edge ?? 1) * fading;
  edge.setAlpha(edged).setVisible(worn && edged > 0);
  const landing = arrived?.badge ?? { shown: true, scale: 1, glyph: 1 };
  const badged = landing.glyph * fading;
  badge
    .setScale(scale * landing.scale)
    .setAlpha(badged)
    .setVisible(worn && landing.shown && badged > 0);
}

/** A medallion whose part has played, standing as the campaign stands and reacting again. */
function settled(change: MedallionChange): void {
  shownAt([...change.round, ...(change.learned ?? change.available)], 1);
  change.pin.edge.setAlpha(1);
  change.pin.badge.setAlpha(1).setScale(change.pin.scale);
  change.settle?.();
  for (const part of change.passing) part.destroy();
  change.holder.setData('state', change.becomes);
  change.press.setInteractive();
}

/**
 * The learnings played on the tree as their play times them from the screen's first frame, on the
 * scene's own tweens, the lights standing over everything `root` holds so far; settled once the last
 * has played.
 */
export function playLearnings(
  scene: Phaser.Scene,
  { play, changes, root, links, ribbons, check, linked }: LearningOnTree,
): Promise<void> {
  const changeOf = (technology: string): MedallionChange => {
    const change = changes.get(technology);
    if (change === undefined) throw new Error(`the technology ${technology} changes no medallion`);
    return change;
  };
  const gold = scene.add.graphics().setName('tree-learning-links');
  root.addAt(gold, root.getIndex(links) + 1);
  const lights = scene.add.container(0, 0).setName('tree-learning');
  root.add(lights);

  const lightsAt = play.learned.map(({ technology, start }) => {
    const change = changeOf(technology);
    const { draw, canvas } = learnedLights(
      scene,
      lights,
      change.holder.name,
      middleOf(change),
      check,
    );
    return { canvas, draw: (moment: number): void => draw(moment - start) };
  });
  const arrivalsAt = play.arrivals.map(({ technology, arrives }) => {
    const draw = arrivalLight(scene, lights, middleOf(changeOf(technology)));
    return (moment: number): void => draw(moment - arrives);
  });
  const turning = play.links.map(({ link, leaves }) => ({
    path: linkPath(link.points),
    leaves,
    glint: goldLight(scene, ROW_GLINT_STARS[0]),
  }));
  lights.add(turning.map(({ glint }) => glint));
  const ribbonsAt = play.ribbons.map(({ age, lit: from }) => {
    const shown = ribbons.get(age);
    if (shown === undefined) throw new Error(`the age ${age} stands on no ribbon`);
    const { middle, size } = shown;
    const flare = goldLight(scene, FLARE_FILE.key).setPosition(middle.x, middle.y);
    root.addAt(flare, root.getIndex(shown.ribbon));
    const glints = ROW_GLINT_STARS.map((star) => goldLight(scene, star));
    lights.add(glints);
    const draw = (moment: number): void => {
      const at = ribbonLitAt(moment - from, size);
      flare
        .setDisplaySize(at.flare.width, at.flare.width)
        .setAlpha(at.flare.strength)
        .setVisible(at.flare.strength > 0);
      drawParticles(glints, middle, at.glints);
    };
    return { flare, draw };
  });

  const starts = new Map(play.learned.map(({ technology, start }) => [technology, start]));
  const heardAt = play.learned.map(({ start }) => start).sort((one, other) => one - other);
  const climbFrom = pitchDrawn('technology-learned');
  let heard = 0;
  const arrivals = new Map(play.arrivals.map(({ technology, arrives }) => [technology, arrives]));
  const waiting = new Map(play.live);
  /** The shares of the links drawn in gold last, and nothing before the first. */
  let goldDrawn: string | undefined;

  const drawLinks = (moment: number): void => {
    const shares = turning.map(({ leaves }) => linkTurnedAt(moment - leaves));
    const drawn = shares.map((share) => share.drawn).join();
    if (drawn !== goldDrawn) {
      goldDrawn = drawn;
      gold.clear().lineStyle(LINK_WEIGHT, LOOK.learnedLink, 1);
      for (const [at, { path }] of turning.entries()) {
        if (shares[at].drawn > 0) strokeAlong(gold, drawnTo(path, shares[at].drawn));
      }
    }
    for (const [at, { path, glint }] of turning.entries()) {
      const { drawn: share, glint: shine } = shares[at];
      const head = drawnTo(path, share).at(-1) ?? path[0];
      glint
        .setPosition(head.x, head.y)
        .setDisplaySize(shine.width, shine.width)
        .setRotation(shine.turn)
        .setAlpha(shine.strength)
        .setVisible(shine.strength > 0);
    }
  };

  const drawAt = (moment: number): void => {
    for (; heard < heardAt.length && heardAt[heard] <= moment; heard++) {
      playSound(scene.game, 'technology-learned', climbFrom + climbedAfter(heard));
    }
    for (const [technology, live] of waiting) {
      const change = changeOf(technology);
      drawChange(change, moment, starts.get(technology), arrivals.get(technology));
      if (moment < live) continue;
      waiting.delete(technology);
      settled(change);
    }
    for (const { draw } of lightsAt) draw(moment);
    for (const draw of arrivalsAt) draw(moment);
    for (const { draw } of ribbonsAt) draw(moment);
    drawLinks(moment);
  };
  const cleared = (): void => {
    gold.destroy();
    lights.destroy();
    for (const { canvas } of lightsAt) scene.textures.remove(canvas);
    for (const { flare } of ribbonsAt) flare.destroy();
    linked();
  };

  drawAt(-OUT_OF_NOTHING);
  const playing = scene.tweens.addCounter({
    from: -OUT_OF_NOTHING,
    to: play.end,
    duration: play.end + OUT_OF_NOTHING,
    onUpdate: (counter) => {
      drawAt(counter.getValue() ?? play.end);
    },
    onComplete: () => {
      drawAt(play.end);
      cleared();
    },
  });
  return ended(playing);
}
