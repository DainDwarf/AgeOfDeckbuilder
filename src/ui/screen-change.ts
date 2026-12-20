import Phaser from 'phaser';
import { atWallClock, INTO_NOTHING, OUT_OF_NOTHING } from './animation-speed';
import { EASE } from './card-motion';
import { BAR_HEIGHT, heldByCamera, holdDesignSpace, onResize, whileUp } from './design-space';
import { readsKeys, takesMouseKeys } from './keys';
import { LOOK } from './look';
import { musicChanges, musicScreenStands, type ScreenMusic } from './music';
import { stopsThePointer } from './pointer';

/** What a change of screen darkens: the whole screen, or the room under the navbar alone. */
export type Darkened = 'screen' | 'room';

/** What a change asks of the menu: every window of it taken down, and the screen standing covered. */
type CoversForChange = Phaser.Scene & { coverForChange(): void };

/** What stood on the page while the game booted: its strength, as a fade carries it, and its leaving. */
export type StoodWhileBooting = { alpha: number; gone(): void };

/**
 * The page's own dark every change of screen fades through, on a scene of its own over the menu and
 * under the console, started ahead of every screen and never stopped: the screens a change stops and
 * starts hear a key after it, and stand under it.
 */
export class ScreenChange extends Phaser.Scene {
  /**
   * The screen standing faded out to the dark and reacting to nothing from now on, the menu taken
   * down and the screen covered as under a scrim; `open` opens the next screen once every part of the
   * dark stands whole, and it fades in from the first frame drawn after.
   */
  change!: (darkened: Darkened, open: () => void) => void;

  /**
   * The boot's first screen opened under the dark, fading in from the first frame drawn after, as what
   * stood while the game booted fades out and leaves.
   */
  first!: (open: () => void, booting: StoodWhileBooting) => void;

  constructor() {
    super('screen-change');
  }

  create(): void {
    holdDesignSpace(this, this.cameras.main);
    const dark = (name: string): Phaser.GameObjects.Rectangle =>
      this.add.rectangle(0, 0, 1, 1, LOOK.page).setOrigin(0, 0).setName(name);
    /** Along the top, where the navbar stands on a screen wearing it; and the room under it. */
    const strip = dark('screen-change-strip');
    const room = dark('screen-change-room');
    const cover = this.add.zone(0, 0, 1, 1).setOrigin(0, 0).setName('screen-change');
    onResize(this, () => {
      const { x, y, width, height } = heldByCamera(this.game).shown;
      strip.setPosition(x, y).setSize(width, BAR_HEIGHT - y);
      room.setPosition(x, BAR_HEIGHT).setSize(width, y + height - BAR_HEIGHT);
      cover.setPosition(x, y).setSize(width, height);
    });

    /** Whether the screen standing reacts to nothing, the navbar among it, whatever the dark covers. */
    let stopping = true;
    cover.setInteractive();
    const stop = (on: boolean): void => {
      stopping = on;
      if (on) cover.setInteractive();
      else cover.disableInteractive();
    };
    stopsThePointer(
      this,
      () => 'every',
      () => true,
    );
    readsKeys(this, () => stopping);
    takesMouseKeys(this, () => stopping);

    /** The screen a press opens, waiting for the dark to stand whole. */
    let waiting: (() => void) | undefined;
    /** The screen opened ahead of the next step, the dark standing whole. */
    let due: (() => void) | undefined;
    /** Whether a screen has opened under the dark, to fade in from this scene's next update. */
    let opened = false;
    /** What stood while the game booted, to fade out as the first screen fades in. */
    let stood: StoodWhileBooting | undefined;

    /**
     * A part of the dark, or what stood while the game booted, faded to `to` over that long, and
     * `then` once it stands there.
     */
    const fade = (
      part: { alpha: number },
      to: number,
      duration: number,
      then?: () => void,
    ): void => {
      this.tweens.killTweensOf(part);
      if (duration === 0) {
        part.alpha = to;
        then?.();
        return;
      }
      atWallClock(
        this,
        this.tweens.add({ targets: part, alpha: to, duration, ease: EASE, onComplete: then }),
      );
    };

    this.change = (darkened, open) => {
      waiting = open;
      due = undefined;
      stop(true);
      this.game.scene.getScene<CoversForChange>('menu').coverForChange();
      const parts = darkened === 'screen' ? [strip, room] : [room];
      let rising = parts.length;
      for (const part of parts) {
        fade(part, 1, INTO_NOTHING * (1 - part.alpha), () => {
          rising -= 1;
          if (rising > 0) return;
          due = waiting;
          waiting = undefined;
        });
      }
    };
    this.first = (open, booting) => {
      open();
      opened = true;
      stood = booting;
    };

    // Ahead of the step: this scene's tweens, which run on the page's clock, then take the build's
    // length in their next step, ahead of the fade below, which counts none of it (docs/PHASER.md).
    whileUp(this, this.game.events, Phaser.Core.Events.PRE_STEP, () => {
      if (due === undefined) return;
      const open = due;
      due = undefined;
      open();
      opened = true;
    });
    // Subscribed after this scene's tweens, and so heard after they step.
    whileUp(this, this.events, Phaser.Scenes.Events.UPDATE, () => {
      if (!opened) return;
      opened = false;
      stop(false);
      for (const part of [strip, room]) fade(part, 0, OUT_OF_NOTHING * part.alpha);
      if (stood === undefined) return;
      const leaving = stood;
      stood = undefined;
      fade(leaving, 0, OUT_OF_NOTHING * leaving.alpha, () => leaving.gone());
    });
  }
}

/**
 * The screen standing faded out to the dark over what `darkened` names, the music turning towards
 * the music the next screen plays, and `open` opening that screen once the dark stands whole, to fade
 * in from the first frame drawn after.
 */
export function changeScreen(
  game: Phaser.Game,
  darkened: Darkened,
  heard: ScreenMusic,
  open: () => void,
): void {
  musicChanges(heard);
  game.scene.getScene<ScreenChange>('screen-change').change(darkened, () => {
    open();
    musicScreenStands();
  });
}

/**
 * The boot's first screen opened now under the dark, its music rising, to fade in from the first frame
 * drawn after as what stood while the game booted fades out and leaves.
 */
export function openFirst(
  game: Phaser.Game,
  heard: ScreenMusic,
  open: () => void,
  booting: StoodWhileBooting,
): void {
  musicChanges(heard);
  game.scene.getScene<ScreenChange>('screen-change').first(() => {
    open();
    musicScreenStands();
  }, booting);
}
