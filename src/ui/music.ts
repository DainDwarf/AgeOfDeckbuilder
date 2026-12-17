import Phaser from 'phaser';
import type { Catalogue } from '../rules/catalogue';
import {
  NO_ROUND,
  nextPiece,
  type Piece,
  PLAYLISTS,
  type Playlist,
  playlistOf,
  type Round,
  roundGivenUp,
} from './playlist';
import { assetAt } from './sheet';
import { loudnessOf, onSoundSetting, switchedOn } from './sound-settings';
import { SOUNDS, takeDue } from './sounds';
import { type LoweredAt, loweredUnder, STINGERS, type StingerMoment, stingerOf } from './stingers';

/**
 * How long a chronicle's first piece takes to rise, how long the music takes to fall, and the silence
 * between two pieces, in seconds of the wall clock.
 */
const RISE = 2;
const FALL = 1;
const SILENCE = 4;

/** How long a stinger another takes the place of takes to fall, in seconds: cut at once, it clicks. */
const CUT = 0.03;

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

/** What the screens ask of the music: a chronicle's opening, its moments and its leaving. */
type Music = {
  rise(age: string): void;
  sting(age: string, moment: StingerMoment): void;
  fall(): void;
};

/** The music of the game, and nothing where the browser has no Web Audio. */
let music: Music | undefined;

/**
 * The music played from now on through the game's sound manager, each piece streamed from its file as
 * its turn comes; a playlist or stingers naming an age the catalogue does not hold are refused.
 */
export function followMusic(game: Phaser.Game, catalogue: Catalogue): void {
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

  /** The playlist of the chronicle standing, and nothing outside one. */
  let playlist: Playlist | undefined;
  let playing: Playing | undefined;
  /** The stinger started last, ringing still or not. */
  let ringing: Ringing | undefined;
  /** The silence's end, or a fall's. */
  let waiting: number | undefined;
  let round: Round = NO_ROUND;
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
    source.start();
    ringing = { source, gain };
    return end;
  };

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
    const element = new Audio(assetAt(piece.file));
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

  const next = (): void => {
    waiting = undefined;
    if (playlist === undefined) return;
    const drawn = nextPiece(playlist, round, switchedOn('streamer-mode'), Math.random);
    round = drawn.round;
    if (drawn.piece !== undefined) start(drawn.piece, false);
  };

  /** The piece standing gone, and the silence before the next. */
  const over = (): void => {
    drop();
    waiting = window.setTimeout(next, SILENCE * 1000);
  };

  const fallOut = (now: Playing, then: () => void): void => {
    now.falling = true;
    ramp(now.gain, 0, FALL);
    window.clearTimeout(waiting);
    waiting = window.setTimeout(() => {
      if (playing === now) then();
    }, FALL * 1000);
  };

  music = {
    rise(age) {
      drop();
      stingerFalls(CUT);
      through(lowered, [], 1);
      playlist = playlistOf(age);
      const drawn = nextPiece(playlist, round, switchedOn('streamer-mode'), Math.random);
      round = drawn.round;
      if (drawn.piece !== undefined) start(drawn.piece, true);
    },
    sting(age, moment) {
      const points = loweredUnder(moment, ring(age, moment));
      if (points !== undefined) through(lowered, points);
    },
    fall() {
      if (playlist === undefined) return;
      playlist = undefined;
      stingerFalls(FALL);
      // Held: a lowering coming back under the fall would swell the piece as it falls.
      through(lowered, []);
      window.clearTimeout(waiting);
      waiting = undefined;
      if (playing !== undefined) fallOut(playing, drop);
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
        round = roundGivenUp(round);
        const now = playing;
        if (!switchedOn('streamer-mode') || now === undefined) return;
        if (now.piece.claimed && !now.falling && playlist !== undefined) fallOut(now, over);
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

/** The music of the chronicle opening rising: its age's playlist from the next piece, cutting a fall. */
export function musicRises(age: string): void {
  music?.rise(age);
}

/**
 * The age's stinger of the moment started, taking the place of one still ringing, the music lowered
 * under it; where it is not to be heard, the music stands as it was, but for an ending, which silences
 * it all the same.
 */
export function playStinger(age: string, moment: StingerMoment): void {
  music?.sting(age, moment);
}

/**
 * The music of the chronicle being left falling to nothing, a stinger still ringing with it, and
 * nothing kept of where it was.
 */
export function musicFalls(): void {
  music?.fall();
}
