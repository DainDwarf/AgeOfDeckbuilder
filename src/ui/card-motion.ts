import Phaser from 'phaser';

/** How long one card takes to cross the chronicle screen, and how far behind the one before it leaves. */
export const TRAVEL = 250;
export const STAGGER = 50;

/** How long the shuffle takes: one back carried from the discard pile to the draw pile. */
export const SHUFFLE = 300;

/** How long a card takes to turn over. */
export const TURN_OVER = 180;

export const EASE = 'Sine.easeInOut';
export const GATHERS_SPEED = 'Cubic.easeIn';
export const SLOWS_IN = 'Cubic.easeOut';

/** How long a card let go of with nothing done takes to slide back to where it was lifted from. */
export const SLIDE_HOME = 150;

/** How long a block of that many cards is in the air, from the first leaving to the last landing. */
export function blockLength(cards: number): number {
  return cards === 0 ? 0 : TRAVEL + (cards - 1) * STAGGER;
}

/** Every tween made a promise of by `ended`: the motions someone may be waiting on. */
const waitedOn = new WeakSet<Phaser.Tweens.Tween>();

/**
 * `then` handed whether the tween ran its course, at its completion or at the stop that takes it off
 * early, the only two ends a tween announces: one destroyed (`dropWaitedMotion`, Phaser's
 * `killTweensOf`) never calls it. The tween is not made one someone waits on.
 */
export function whenEnded(tween: Phaser.Tweens.Tween, then: (ran: boolean) => void): void {
  tween.once(Phaser.Tweens.Events.TWEEN_COMPLETE, () => then(true));
  tween.once(Phaser.Tweens.Events.TWEEN_STOP, () => then(false));
}

/** A tween as a promise of whether it ran its course, settling where `whenEnded` calls back. */
function completed(tween: Phaser.Tweens.Tween): Promise<boolean> {
  waitedOn.add(tween);
  return new Promise((done) => whenEnded(tween, done));
}

/** A tween as a promise, settling at either end `completed` hears. */
export async function ended(tween: Phaser.Tweens.Tween): Promise<void> {
  await completed(tween);
}

/**
 * The motion on these targets ended where it stands, leaving them exactly where it carried them.
 * A stopped tween announces itself and writes nothing more; the manager takes it off the next frame.
 */
export function stopMotion(scene: Phaser.Scene, targets: object | object[]): void {
  for (const tween of scene.tweens.getTweensOf(targets)) tween.stop();
}

/**
 * Every motion the scene has in the air ended: what a chronicle screen being taken down owes
 * whoever waits on it, since the shutdown that follows destroys them all in silence.
 */
export function stopAllMotion(scene: Phaser.Scene): void {
  for (const tween of scene.tweens.getTweens()) tween.stop();
}

/**
 * Every motion of the scene's made a promise of destroyed where it stands, announcing nothing: whoever
 * waits on one waits for ever, so nothing chained after it runs. A motion nobody waits on runs on.
 */
export function dropWaitedMotion(scene: Phaser.Scene): void {
  for (const tween of scene.tweens.getTweens()) if (waitedOn.has(tween)) tween.destroy();
}

/**
 * A card carried to a place at an angle, and to a size where one is handed, `started` told as it
 * leaves, its delay over, resolving where it settles.
 */
export function travel(
  scene: Phaser.Scene,
  card: Phaser.GameObjects.Container,
  to: { x: number; y: number; rotation: number; scale?: number },
  {
    delay = 0,
    duration = TRAVEL,
    ease = EASE,
    started = () => {},
  }: { delay?: number; duration?: number; ease?: string; started?: () => void } = {},
): Promise<void> {
  return ended(
    scene.tweens.add({
      targets: card,
      x: to.x,
      y: to.y,
      rotation: to.rotation,
      ...(to.scale === undefined ? {} : { scale: to.scale }),
      delay,
      duration,
      ease,
      onStart: started,
    }),
  );
}

/**
 * A card narrowing to an edge, where `atEdge` runs and answers what widens: the card or what shows
 * in its place. A stop on either half leaves it where it stands, part-narrowed with the edge
 * unreached or part-widened, so whatever stopped it owns the card from there.
 */
export async function turnOver(
  scene: Phaser.Scene,
  card: Phaser.GameObjects.Container,
  atEdge: () => Phaser.GameObjects.Container,
): Promise<void> {
  const half = TURN_OVER / 2;
  const narrowing = scene.tweens.add({
    targets: card,
    scaleX: 0,
    duration: half,
    ease: GATHERS_SPEED,
  });
  if (!(await completed(narrowing))) return;
  const widening = scene.tweens.add({
    targets: atEdge(),
    scaleX: 1,
    duration: half,
    ease: SLOWS_IN,
  });
  await ended(widening);
}
