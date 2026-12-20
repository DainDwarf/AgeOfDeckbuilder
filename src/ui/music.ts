import Phaser from 'phaser';
import type { Catalogue } from '../rules/catalogue';
import type { AssetAt } from './boot-fetches';
import {
  META_PLAYLIST,
  nextPieceOf,
  type Piece,
  PLAYLISTS,
  type Playlist,
  playlistOf,
  type Rounds,
  roundsGivenUp,
} from './playlist';
import { loudnessOf, onSoundSetting, switchedOn } from './sound-settings';
import { SOUNDS, takeDue } from './sounds';
import { type LoweredAt, loweredUnder, STINGERS, type StingerMoment, stingerOf } from './stingers';

/**
 * How long a screen's first piece takes to rise, how long the music takes to fall, and the silence
 * between two pieces, in seconds of the wall clock.
 */
const RISE = 2;
const FALL = 1;
const SILENCE = 4;

/** How long a stinger another takes the place of takes to fall, in seconds: cut at once, it clicks. */
const CUT = 0.03;

/** What music a screen plays: the meta's, or the age's of the chronicle it stands on. */
export type ScreenMusic =
  | { readonly of: 'meta' }
  | { readonly of: 'chronicle'; readonly age: string };

function playlistFor(music: ScreenMusic): Playlist {
  switch (music.of) {
    case 'meta':
      return META_PLAYLIST;
    case 'chronicle':
      return playlistOf(music.age);
  }
}

/** A piece fetched: its element, the gain it rises and falls through, and whether it rises or falls. */
type Playing = {
  readonly piece: Piece;
  readonly element: HTMLAudioElement;
  readonly gain: GainNode;
  readonly rises: boolean;
  falling: boolean;
};

/** A stinger started: its source, and the gain it plays and falls through. */
type Ringing = { readonly source: AudioBufferSourceNode; readonly gain: GainNode };

/** What the screens ask of the music: a change of screen pressed, its screen opened, a chronicle's moments. */
type Music = {
  changes(to: ScreenMusic): void;
  stands(): void;
  sting(age: string, moment: StingerMoment): void;
};

/** The music of the game, and nothing where the browser has no Web Audio. */
let music: Music | undefined;

/**
 * The music played from now on through the game's sound manager, each piece streamed from its file at
 * the address `at` gives as its turn comes; a playlist or stingers naming an age the catalogue does not
 * hold are refused.
 */
export function followMusic(game: Phaser.Game, catalogue: Catalogue, at: AssetAt): void {
  for (const [named, table] of Object.entries({ playlist: PLAYLISTS, stingers: STINGERS })) {
    for (const age of Object.keys(table)) {
      if (catalogue.ages[age] === undefined) throw new Error(`${named}: no age is named ${age}`);
    }
  }
  const { sound } = game;
  if (!(sound instanceof Phaser.Sound.WebAudioSoundManager)) return;
  const { context } = sound;
  const bus = context.createGain();
  bus.gain.value = loudnessOf('music') / 100;
  bus.connect(sound.destination);
  /** What every piece plays through under its own gain, and no stinger does: the music lowered under one. */
  const lowered = context.createGain();
  lowered.connect(bus);
  sound.pauseOnBlur = switchedOn('mute-in-background');

  /** The music the screen opened last asks for, and nothing before the first. */
  let asked: ScreenMusic | undefined;
  /** The playlist playing, and nothing while a change of screen waits to raise the next. */
  let playlist: Playlist | undefined;
  let playing: Playing | undefined;
  /** The stinger started last, while it rings. */
  let ringing: Ringing | undefined;
  /** The silence's end. */
  let waiting: number | undefined;
  /** The way to give up the fall under way, while one is. */
  let fallGivenUp: (() => void) | undefined;
  /** The change of screen whose music is yet to rise: whether the music before it has fallen, and whether its screen stands. */
  let change: { fallen: boolean; opened: boolean } | undefined;
  let rounds: Rounds = new Map();
  /** Whether the game's window is not in front, as Phaser hears it. */
  let away = false;
  let pressAwaited = false;

  const held = (): boolean => away && switchedOn('mute-in-background');

  /**
   * The gain taken through the points from now, from where it stands or from `from`, whatever was
   * scheduled on it dropped; held there where there is no point.
   */
  const through = (
    { gain }: GainNode,
    points: readonly LoweredAt[],
    from: number = gain.value,
  ): void => {
    const now = context.currentTime;
    gain.cancelScheduledValues(now);
    gain.setValueAtTime(from, now);
    for (const { at, to } of points) gain.linearRampToValueAtTime(to, now + at);
  };

  const ramp = (node: GainNode, to: number, over: number, from?: number): void => {
    through(node, [{ at: over, to }], from);
  };

  /** `then` once the context's clock, which the ramps run on, has gone that long on; unless given up. */
  const after = (over: number, then: () => void): (() => void) => {
    const clock = context.createConstantSource();
    clock.offset.value = 0;
    // Into the music at nothing: a source nothing reaches the speakers through may go unrendered,
    // and its end never come.
    clock.connect(bus);
    let givenUp = false;
    clock.addEventListener('ended', () => {
      clock.disconnect();
      if (!givenUp) then();
    });
    clock.start();
    clock.stop(context.currentTime + over);
    return () => {
      givenUp = true;
    };
  };

  /** The stinger started last falling to nothing over that long, and gone then. */
  const stingerFalls = (over: number): void => {
    if (ringing === undefined) return;
    ramp(ringing.gain, 0, over);
    ringing.source.stop(context.currentTime + over);
  };

  /**
   * The age's stinger of the moment started, taking the place of one still ringing: how many seconds
   * after its start it ends, and nothing, none started, where it is not to be heard.
   */
  const ring = (age: string, moment: StingerMoment): number | undefined => {
    const name = stingerOf(age, moment);
    if (name === undefined) return undefined;
    const take = takeDue(game, name, 'music');
    if (take === undefined) return undefined;
    stingerFalls(CUT);
    const { loudness, end } = SOUNDS[name];
    const source = context.createBufferSource();
    source.buffer = game.cache.audio.get(take);
    const gain = context.createGain();
    gain.gain.value = loudness;
    source.connect(gain).connect(bus);
    source.addEventListener('ended', () => {
      if (ringing?.source === source) ringing = undefined;
    });
    source.start();
    ringing = { source, gain };
    return end;
  };

  /** Whether anything of the music reaches the speakers: a stinger ringing, or a piece playing unlowered. */
  const heard = (): boolean =>
    context.state === 'running' &&
    (ringing !== undefined ||
      (playing !== undefined && !playing.element.paused && lowered.gain.value > 0));

  const play = (now: Playing): void => {
    now.element.play().catch((error: unknown) => {
      // The browser plays nothing before the page's first press (docs/PHASER.md); a piece that
      // cannot be played says so through its `error` event.
      if (error instanceof DOMException && error.name === 'NotAllowedError') awaitPress();
    });
  };

  const awaitPress = (): void => {
    if (pressAwaited) return;
    pressAwaited = true;
    const pressed = (): void => {
      window.removeEventListener('pointerdown', pressed, true);
      window.removeEventListener('keydown', pressed, true);
      pressAwaited = false;
      const now = playing;
      if (now === undefined || !now.element.paused || held()) return;
      if (now.rises && !now.falling) ramp(now.gain, 1, RISE, 0);
      play(now);
    };
    window.addEventListener('pointerdown', pressed, true);
    window.addEventListener('keydown', pressed, true);
  };

  const drop = (): void => {
    window.clearTimeout(waiting);
    waiting = undefined;
    const now = playing;
    if (now === undefined) return;
    playing = undefined;
    now.element.pause();
    now.element.removeAttribute('src');
    now.element.load();
    now.gain.disconnect();
  };

  const start = (piece: Piece, rises: boolean): void => {
    const element = new Audio(at(piece.file));
    const gain = context.createGain();
    gain.gain.value = rises ? 0 : 1;
    context.createMediaElementSource(element).connect(gain).connect(lowered);
    const now: Playing = { piece, element, gain, rises, falling: false };
    playing = now;
    if (rises) ramp(gain, 1, RISE);
    const ended = (): void => {
      if (playing === now) over();
    };
    element.addEventListener('ended', ended);
    element.addEventListener('error', ended);
    if (!held()) play(now);
  };

  /** The next piece of the playlist playing started, rising where it says; nothing where none plays. */
  const draw = (rises: boolean): void => {
    if (playlist === undefined) return;
    const drawn = nextPieceOf(playlist, rounds, switchedOn('streamer-mode'), Math.random);
    rounds = drawn.rounds;
    if (drawn.piece !== undefined) start(drawn.piece, rises);
  };

  /** The piece standing gone, and the silence before the next. */
  const over = (): void => {
    drop();
    waiting = window.setTimeout(() => {
      waiting = undefined;
      draw(false);
    }, SILENCE * 1000);
  };

  /** The piece standing, where one does, falling to nothing, and `then` once the fall is over. */
  const fallOut = (then: () => void): void => {
    window.clearTimeout(waiting);
    waiting = undefined;
    fallGivenUp?.();
    const now = playing;
    if (now !== undefined) {
      now.falling = true;
      ramp(now.gain, 0, FALL);
    }
    fallGivenUp = after(FALL, () => {
      fallGivenUp = undefined;
      then();
    });
  };

  /** The music the screen opened asks for rising, once the music before it has fallen and its screen stands. */
  const rise = (): void => {
    if (change === undefined || !change.fallen || !change.opened || asked === undefined) return;
    change = undefined;
    drop();
    through(lowered, [], 1);
    playlist = playlistFor(asked);
    draw(true);
  };

  music = {
    changes(to) {
      if (asked?.of === 'meta' && to.of === 'meta') return;
      asked = to;
      const fell = heard();
      playlist = undefined;
      change = { fallen: false, opened: false };
      stingerFalls(fell ? FALL : CUT);
      // Held: a lowering coming back under the fall would swell the piece as it falls.
      through(lowered, []);
      if (!fell) {
        fallGivenUp?.();
        fallGivenUp = undefined;
        drop();
        change.fallen = true;
        return;
      }
      const falling = change;
      fallOut(() => {
        drop();
        falling.fallen = true;
        rise();
      });
    },
    stands() {
      if (change === undefined) return;
      change.opened = true;
      rise();
    },
    sting(age, moment) {
      const points = loweredUnder(moment, ring(age, moment));
      if (points !== undefined) through(lowered, points);
    },
  };

  onSoundSetting((setting) => {
    switch (setting) {
      case 'music':
        bus.gain.setValueAtTime(loudnessOf('music') / 100, context.currentTime);
        return;
      case 'sound-effects':
        return;
      case 'mute-in-background':
        sound.pauseOnBlur = switchedOn('mute-in-background');
        return;
      case 'streamer-mode': {
        rounds = roundsGivenUp(rounds);
        const now = playing;
        if (!switchedOn('streamer-mode') || now === undefined) return;
        if (now.piece.claimed && !now.falling && playlist !== undefined) {
          fallOut(() => {
            if (playing === now) over();
          });
        }
        return;
      }
    }
    const unlisted: never = setting;
    throw new Error(`no sound setting is ${JSON.stringify(unlisted)}`);
  });

  // The context Phaser suspends on the blur holds an element feeding it in Chromium, and no other
  // browser was measured (docs/PHASER.md): the piece is paused by hand.
  game.events.on(Phaser.Core.Events.BLUR, () => {
    away = true;
    if (held()) playing?.element.pause();
  });
  game.events.on(Phaser.Core.Events.FOCUS, () => {
    away = false;
    if (playing?.element.paused === true) play(playing);
  });
}

/**
 * A change of screen pressed, towards a screen playing that music: the music standing runs on where
 * both screens are the meta's; otherwise it falls, a stinger ringing with it, and the music asked
 * rises once the fall is over and its screen stands, at once where nothing was heard.
 */
export function musicChanges(to: ScreenMusic): void {
  music?.changes(to);
}

/** The screen a change of screen opens standing, its music rising where the music before it has fallen. */
export function musicScreenStands(): void {
  music?.stands();
}

/**
 * The age's stinger of the moment started, taking the place of one still ringing, the music lowered
 * under it; where it is not to be heard, the music stands as it was, but for an ending, which silences
 * it all the same.
 */
export function playStinger(age: string, moment: StingerMoment): void {
  music?.sting(age, moment);
}
