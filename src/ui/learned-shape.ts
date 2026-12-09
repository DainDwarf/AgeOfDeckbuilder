import { ageUnlockedBy, type Catalogue, technologyOf } from '../rules/catalogue';
import { builtLightAt } from './built-flourish';
import type { Point } from './design-space';
import {
  glintsOnRibbon,
  payoutCheckMarkAt,
  payoutRowStart,
  type RibbonGlints,
  type RibbonSize,
} from './ending-shape';
import {
  bell,
  clampedShare,
  easedInOut,
  FLOURISH,
  type FlourishLine,
  lineAt,
  litAt,
  type ParticleAt,
} from './flourish';
import { CHECK_MARK_LANDING, glintsAlong, nameTurnedAt, ROW_AT_REST } from './row-flourish';
import { type Link, type MedallionState, ROUND, type Tree } from './tree-layout';
import {
  MAP_STAMP,
  type RingedStamp,
  type RingedStampAt,
  ringedStampAt,
  type StampedGlyphAt,
} from './war-declared-shape';

/** How long a technology made available takes to come out of the dark, at the wall clock's pace. */
const COMING_OUT = 300;

/** How long a learned technology's pin takes to fade, and a coming pin's edge to come in. */
const PIN_GOES = 200;
const PIN_EDGE_COMES = 150;

/** How far into its technology's flourish a link turning gold leaves, and how long it takes. */
const LINK_LEAVES = 250;
const LINK_TAKES = 400;

/** How much later each technology made available arrives than the one before it in the tree. */
export const ARRIVAL_STEP = 80;

/** The line of light round a learned technology's round, in the tree's units, and how far inside the rim. */
export const RIM_LINE: FlourishLine = { core: 2.4, glow: 5, blur: 10 };
const RIM_LINE_INSIDE = 1.5;

/** How many steps each half of the rim is drawn in. */
const RIM_STEPS = 24;

/** The stamp over a learned technology's round, in the tree's units: war's on the map, of sizes of its own. */
const ROUND_STAMP: RingedStamp = {
  ...MAP_STAMP,
  sizes: { ring: { from: 10, to: 58 }, flare: 92 },
};

/** How tall the check mark stamped over a learned technology's round stands, in the tree's units. */
export const STAMPED_CHECK = 36;

/** The glint at the head of a link turning gold: how wide at its most, and its turn. */
const LINK_GLINT = { width: 30, turn: 0.3 } as const;

/** The light lit behind an age's ribbon reached: how many times as wide as the ribbon, and how strong. */
const RIBBON_FLARE = { wide: 1.9, strength: 0.7 } as const;

/** The glints along an age's ribbon reached. */
const RIBBON_GLINTS: RibbonGlints = { size: 0.85, inset: { end: 10, edge: 2 } };

/**
 * What the campaign screen plays of the technologies learned since it last stood, in ms after it
 * stands whole: each learned and its start, each made available and its arrival, each link turning
 * gold and its way, each age reached and its ribbon lit, when each changing medallion reacts again.
 */
export type LearnedPlay = {
  readonly learned: readonly { readonly technology: string; readonly start: number }[];
  readonly arrivals: readonly { readonly technology: string; readonly arrives: number }[];
  readonly links: readonly {
    readonly link: Link;
    readonly leaves: number;
    readonly arrives: number;
  }[];
  readonly ribbons: readonly { readonly age: string; readonly lit: number }[];
  readonly live: ReadonlyMap<string, number>;
  readonly end: number;
};

function stateIn(tree: Tree, technology: string): MedallionState {
  const medallion = tree.medallions.find((each) => each.technology === technology);
  if (medallion === undefined)
    throw new Error(`the technology ${technology} stands on no medallion`);
  return medallion.state;
}

/** The play of the technologies learned in that order, between the tree as it stood before them and as it stands. */
export function learnedPlayOf(
  catalogue: Catalogue,
  stood: Tree,
  stands: Tree,
  order: readonly string[],
): LearnedPlay {
  const opened = stands.medallions
    .filter(
      ({ technology, state }) => state !== 'unknown' && stateIn(stood, technology) === 'unknown',
    )
    .sort((one, other) => one.column - other.column || one.y - other.y);
  const places = new Map(opened.map(({ technology }, at) => [technology, at]));
  const starts = new Map<string, number>();
  const startOf = (technology: string): number => {
    const start = starts.get(technology);
    if (start === undefined) throw new Error(`the technology ${technology} starts nowhere`);
    return start;
  };
  const arrivalOf = (technology: string, place: number): number =>
    Math.max(
      ...technologyOf(catalogue, technology)
        .needs.filter((need) => order.includes(need))
        .map((need) => startOf(need) + LINK_LEAVES + LINK_TAKES),
    ) +
    ARRIVAL_STEP * place;

  const beat = payoutRowStart(1, order.length);
  for (const [at, technology] of order.entries()) {
    const place = places.get(technology);
    const after = at === 0 ? 0 : startOf(order[at - 1]) + beat;
    const whole = place === undefined ? 0 : arrivalOf(technology, place) + COMING_OUT;
    starts.set(technology, Math.max(after, whole));
  }
  const arrivals = opened.map(({ technology }, place) => ({
    technology,
    arrives: arrivalOf(technology, place),
  }));
  const learned = order.map((technology) => ({ technology, start: startOf(technology) }));
  const links = stands.links
    .filter(({ from }) => order.includes(from))
    .map((link) => {
      const leaves = startOf(link.from) + LINK_LEAVES;
      return { link, leaves, arrives: leaves + LINK_TAKES };
    });
  const grounds = new Set(stands.grounds.map(({ age }) => age));
  const ribbons = learned.flatMap(({ technology, start }) => {
    const age = ageUnlockedBy(catalogue, technology);
    return age !== undefined && grounds.has(age) ? [{ age, lit: start + LINK_LEAVES }] : [];
  });
  const live = new Map<string, number>([
    ...arrivals.map(({ technology, arrives }): [string, number] => [
      technology,
      arrives + COMING_OUT + CHECK_MARK_LANDING.length,
    ]),
    ...learned.map(({ technology, start }): [string, number] => [technology, start + ROW_AT_REST]),
  ]);
  const end = Math.max(
    ...live.values(),
    ...arrivals.map(({ arrives }) => arrives + FLOURISH.length),
    ...links.map(({ arrives }) => arrives),
    ...ribbons.map(({ lit }) => lit + FLOURISH.length),
  );
  return { learned, arrivals, links, ribbons, live, end };
}

/**
 * A technology learned now, that long into its flourish at the wall clock's pace: whether its line of
 * light is drawn, and how far and how strong; its round's glow; its glints; its stamp; how strong its
 * pin still stands; and how far its name and its line have turned to a learned one's.
 */
export type LearnedAt = {
  readonly lined: boolean;
  readonly line: { readonly drawn: number; readonly strength: number };
  readonly lit: { readonly laid: number; readonly added: number };
  readonly glints: readonly ParticleAt[];
  readonly stamp: RingedStampAt;
  readonly pin: number;
  readonly turned: number;
};

export function learnedAt(since: number): LearnedAt {
  const progress = clampedShare(since / FLOURISH.length);
  return {
    lined: since > 0 && since < FLOURISH.length,
    line: lineAt(progress),
    lit: litAt(progress),
    glints: rimGlintsAt(progress),
    stamp: ringedStampAt(since, 0, ROUND_STAMP),
    pin: 1 - clampedShare(since / PIN_GOES),
    turned: nameTurnedAt(since),
  };
}

/** A point of a round's rim, `radius` from its middle, that far round from its left point. */
function onRim(radius: number, turn: number): Point {
  return { x: radius * Math.cos(Math.PI + turn), y: radius * Math.sin(Math.PI + turn) };
}

/**
 * The two paths a learned technology's line of light runs along, about its round's middle: from the
 * round's left point over its top and under its foot, meeting at its right.
 */
export function rimPaths(): readonly [Point[], Point[]] {
  const radius = ROUND / 2 - RIM_LINE_INSIDE;
  const half = (way: number): Point[] =>
    Array.from({ length: RIM_STEPS + 1 }, (_, step) =>
      onRim(radius, (way * Math.PI * step) / RIM_STEPS),
    );
  return [half(1), half(-1)];
}

/** The glints round a learned technology's rim at a share of its flourish, about its round's middle. */
function rimGlintsAt(progress: number): ParticleAt[] {
  return glintsAlong(
    (far, edge) => onRim(ROUND / 2, (edge === 0 ? 1 : -1) * Math.PI * far),
    progress,
  );
}

/**
 * A technology made available, that long after it arrives at the wall clock's pace: how far it has
 * come out of the dark, how strong the light on it stands, how far its pin's edge has come in, and
 * its pin's badge landing.
 */
export type ArrivedAt = {
  readonly come: number;
  readonly light: number;
  readonly edge: number;
  readonly badge: StampedGlyphAt;
};

export function arrivedAt(since: number): ArrivedAt {
  const stood = since - COMING_OUT;
  return {
    come: easedInOut(since / COMING_OUT),
    light: builtLightAt(since / FLOURISH.length),
    edge: clampedShare(stood / PIN_EDGE_COMES),
    badge: payoutCheckMarkAt(stood),
  };
}

/**
 * A link turning gold, that long after it leaves at the wall clock's pace: how much of its way is
 * drawn, and the glint at its head.
 */
export function linkTurnedAt(since: number): {
  readonly drawn: number;
  readonly glint: { readonly width: number; readonly strength: number; readonly turn: number };
} {
  const share = since / LINK_TAKES;
  const glint = bell(share, 0.2);
  return {
    drawn: easedInOut(share),
    glint: {
      width: LINK_GLINT.width * glint,
      strength: FLOURISH.strength * glint,
      turn: LINK_GLINT.turn,
    },
  };
}

/**
 * An age's ribbon of that size lit, that long after it is lit at the wall clock's pace: the light
 * behind it, and its glints, about its middle.
 */
export function ribbonLitAt(
  since: number,
  ribbon: RibbonSize,
): {
  readonly flare: { readonly width: number; readonly strength: number };
  readonly glints: readonly ParticleAt[];
} {
  const progress = since / FLOURISH.length;
  return {
    flare: {
      width: RIBBON_FLARE.wide * ribbon.width,
      strength: RIBBON_FLARE.strength * FLOURISH.strength * bell(progress, 0.25),
    },
    glints: glintsOnRibbon(ribbon, progress, RIBBON_GLINTS),
  };
}
