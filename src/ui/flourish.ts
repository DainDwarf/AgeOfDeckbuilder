import type Phaser from 'phaser';
import type { Point } from './design-space';
import { css } from './look';
import type { WholeFile } from './sheet';

/**
 * A flourish, a tile entering a border's and an achievement reached's alike: how long it lasts at the
 * designed speed, and how strong it plays.
 */
export const FLOURISH = { length: 700, strength: 0.8 } as const;

/** A line of light's shape, in the units of what it is drawn over: its core's width, its glow's, and how far the glow is blurred. */
export type FlourishLine = { readonly core: number; readonly glow: number; readonly blur: number };

/** How strong a line of light's core and its glow stand. */
const LINE_STRENGTH = { core: FLOURISH.strength, glow: 0.45 * FLOURISH.strength } as const;

/** How far a line of light's glow and its blur reach past the path it runs along. */
export function lineReach({ glow, blur }: FlourishLine): number {
  return glow / 2 + 1.5 * blur;
}

/** How far into a flourish its line is drawn whole and stands at its full strength, as a share of its length. */
const LINE_DRAWN = 0.6;

/** How far into a flourish what it lights stands at its full strength, as a share of its length. */
const LIT_RISE = 0.2;

/** How far into its own play a glint stands at its full size and strength, as a share of it. */
export const GLINT_RISE = 0.4;

/** How long a glint plays, as a share of the flourish. */
const GLINT_LENGTH = 0.5;

/** Kenney's two stars, each a texture of its own whole. */
export const GLINT_FILES: readonly WholeFile[] = [
  { key: 'glint-star-06', file: 'store/kenney-particle-pack/star_06.png' },
  { key: 'glint-star-01', file: 'store/kenney-particle-pack/star_01.png' },
];

/** A share held to between 0 and 1. */
export function clampedShare(share: number): number {
  return Math.min(1, Math.max(0, share));
}

/** A share eased out of its start: `1 − (1 − v)²`, held to between 0 and 1. */
export function easedOut(share: number): number {
  return 1 - (1 - clampedShare(share)) ** 2;
}

/** A share eased into and out of its span as `EASE` eases one, held to between 0 and 1. */
export function easedInOut(share: number): number {
  return 0.5 * (1 - Math.cos(Math.PI * clampedShare(share)));
}

/** How a stamp lands: how many times larger than it stands it starts, and how long it takes to land at the designed speed. */
export type StampLanding = { readonly from: number; readonly length: number };

/** How large what is stamped stands against its own size that long into its stamp at the designed speed. */
export function landedScale(elapsed: number, { from, length }: StampLanding): number {
  return 1 + (from - 1) * (1 - easedOut(elapsed / length));
}

/** A rise from nothing to 1 over the first `rise` of a span and an even fall to nothing after, nothing outside it. */
export function bell(share: number, rise: number): number {
  if (share <= 0 || share >= 1) return 0;
  return share < rise ? share / rise : 1 - (share - rise) / (1 - rise);
}

/** A path drawn out to that share of its length: its corners up to there, then the point it reaches. */
export function drawnTo(path: readonly Point[], share: number): Point[] {
  const lengths = path
    .slice(1)
    .map((corner, at) => Math.hypot(corner.x - path[at].x, corner.y - path[at].y));
  let left = share * lengths.reduce((sum, length) => sum + length, 0);
  const drawn = [path[0]];
  for (const [at, length] of lengths.entries()) {
    const [from, to] = [path[at], path[at + 1]];
    if (left <= length) {
      const part = left / length;
      drawn.push({ x: from.x + (to.x - from.x) * part, y: from.y + (to.y - from.y) * part });
      break;
    }
    drawn.push(to);
    left -= length;
  }
  return drawn;
}

/** The line at a share of the flourish: how much of each path is drawn, and how strong it stands against its own. */
export function lineAt(progress: number): { readonly drawn: number; readonly strength: number } {
  return {
    drawn: easedOut(progress / LINE_DRAWN),
    strength: progress < LINE_DRAWN ? 1 : 1 - (progress - LINE_DRAWN) / (1 - LINE_DRAWN),
  };
}

/** What a flourish lights at a share of it: the strength it is laid at, and the strength it is added at as light. */
export function litAt(progress: number): { readonly laid: number; readonly added: number } {
  const strength = FLOURISH.strength * bell(progress, LIT_RISE);
  return { laid: strength * 0.5, added: strength * 0.25 };
}

/** One fixed scatter, between 0 and 1, so every flourish plays alike. */
export function scatter(n: number): number {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

/** A glint or a puff at a moment: where it stands about what it plays on, how wide, how strong, and its turn. */
export type ParticleAt = {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly strength: number;
  readonly turn: number;
};

/** Images drawn as the particles at the same places among them stand about a point. */
export function drawParticles(
  images: readonly Phaser.GameObjects.Image[],
  about: Point,
  particles: readonly ParticleAt[],
): void {
  particles.forEach((particle, at) => {
    images[at]
      .setPosition(about.x + particle.x, about.y + particle.y)
      .setDisplaySize(particle.width, particle.width)
      .setRotation(particle.turn)
      .setAlpha(particle.strength)
      .setVisible(particle.strength > 0);
  });
}

/**
 * The glint standing `far` along its way, between 0 at its start and 1 at its end, at a share of the
 * flourish: how far into its play, between nothing and its full size and strength. It plays over half
 * the flourish, from later the farther it stands.
 */
export function glintShare(progress: number, far: number): number {
  return bell((progress - (1 - GLINT_LENGTH) * far) / GLINT_LENGTH, GLINT_RISE);
}

/** How far the glint at that place among a flourish's is turned. */
export function glintTurn(at: number): number {
  return 0.4 * scatter(at + 3);
}

/**
 * A line of light's paths painted on a canvas in a colour, each drawn out to that share of it: the
 * canvas's `pixels` to the unit, the paths' origin standing at `origin` of its pixels.
 */
export function paintLine(
  canvas: Phaser.Textures.CanvasTexture,
  { pixels, origin }: { readonly pixels: number; readonly origin: Point },
  line: FlourishLine,
  paths: readonly (readonly Point[])[],
  drawn: number,
  colour: number,
): void {
  const context = canvas.getContext();
  context.setTransform(1, 0, 0, 1, 0, 0);
  context.clearRect(0, 0, canvas.width, canvas.height);
  context.setTransform(pixels, 0, 0, pixels, origin.x, origin.y);
  context.globalCompositeOperation = 'lighter';
  context.lineCap = 'round';
  context.lineJoin = 'round';
  context.strokeStyle = css(colour);
  context.shadowColor = css(colour);
  const strokes = [
    { width: line.glow, blur: line.blur, strength: LINE_STRENGTH.glow },
    { width: line.core, blur: 0, strength: LINE_STRENGTH.core },
  ];
  for (const { width, blur, strength } of strokes) {
    context.lineWidth = width;
    // A shadow's blur is in the canvas's own pixels, whatever the transform.
    context.shadowBlur = blur * pixels;
    context.globalAlpha = strength;
    for (const path of paths) {
      const [from, ...to] = drawnTo(path, drawn);
      context.beginPath();
      context.moveTo(from.x, from.y);
      for (const { x, y } of to) context.lineTo(x, y);
      context.stroke();
    }
  }
  canvas.refresh();
}
