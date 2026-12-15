import { describe, expect, it } from 'vitest';
import { drawsFrom } from '../rules/fixtures';
import {
  NO_ROUND,
  nextPiece,
  type Piece,
  type Playlist,
  type Round,
  roundGivenUp,
} from './playlist';

const PLAYLIST: Playlist = [
  { file: 'ph-claimed-1.ogg', claimed: true },
  { file: 'ph-claimed-2.ogg', claimed: true },
  { file: 'ph-free-1.ogg', claimed: false },
  { file: 'ph-free-2.ogg', claimed: false },
  { file: 'ph-free-3.ogg', claimed: false },
];

/** How many pieces are drawn from each seed, and from how many seeds. */
const DRAWN = 60;
const SEEDS = 20;

/** The pieces drawn one after another from a fresh start, Streamer mode as `streamerMode` says at each draw. */
function drawnFrom(
  playlist: Playlist,
  seed: number,
  streamerMode: (at: number) => boolean = () => false,
): Piece[] {
  const random = drawsFrom(seed);
  let round: Round = NO_ROUND;
  const drawn: Piece[] = [];
  for (let at = 0; at < DRAWN; at++) {
    const next = nextPiece(playlist, round, streamerMode(at), random);
    if (next.piece === undefined) throw new Error(`seed ${seed} drew nothing at ${at}`);
    drawn.push(next.piece);
    round = next.round;
  }
  return drawn;
}

const SEEDED = Array.from({ length: SEEDS }, (_, seed) => seed + 1);

/** The pieces cut into rounds of `size`. */
function roundsOf(pieces: readonly Piece[], size: number): Piece[][] {
  const rounds: Piece[][] = [];
  for (let at = 0; at + size <= pieces.length; at += size) rounds.push(pieces.slice(at, at + size));
  return rounds;
}

const files = (pieces: readonly Piece[]): string[] => pieces.map(({ file }) => file).sort();

describe('the playlist’s order', () => {
  it('plays every piece once a round', () => {
    for (const seed of SEEDED) {
      for (const round of roundsOf(drawnFrom(PLAYLIST, seed), PLAYLIST.length)) {
        expect(files(round)).toEqual(files(PLAYLIST));
      }
    }
  });

  it('never plays a piece twice running, across rounds too', () => {
    for (const seed of SEEDED) {
      const drawn = drawnFrom(PLAYLIST, seed);
      expect(drawn.slice(1).filter((piece, at) => piece === drawn[at])).toEqual([]);
    }
  });

  it('is drawn afresh each time round', () => {
    const orders = new Set(
      SEEDED.flatMap((seed) =>
        roundsOf(drawnFrom(PLAYLIST, seed), PLAYLIST.length).map((round) =>
          round.map(({ file }) => file).join(),
        ),
      ),
    );
    expect(orders.size).toBeGreaterThan(1);
  });

  it('plays a playlist of one piece again and again', () => {
    const [only] = PLAYLIST;
    expect(drawnFrom([only], 1)).toEqual(Array.from({ length: DRAWN }, () => only));
  });
});

describe('the playlist under Streamer mode', () => {
  it('leaves out every claimed piece, every other once a round', () => {
    const free = PLAYLIST.filter(({ claimed }) => !claimed);
    for (const seed of SEEDED) {
      const drawn = drawnFrom(PLAYLIST, seed, () => true);
      expect(drawn.filter(({ claimed }) => claimed)).toEqual([]);
      for (const round of roundsOf(drawn, free.length)) expect(files(round)).toEqual(files(free));
    }
  });

  it('turned on mid-round, plays no claimed piece from the next on', () => {
    for (const seed of SEEDED) {
      const drawn = drawnFrom(PLAYLIST, seed, (at) => at >= 2);
      expect(drawn.slice(2).filter(({ claimed }) => claimed)).toEqual([]);
    }
  });

  it('draws nothing where every piece is claimed', () => {
    const claimed = PLAYLIST.filter((piece) => piece.claimed);
    expect(nextPiece(claimed, NO_ROUND, true, drawsFrom(1)).piece).toBeUndefined();
  });

  it('turned off, has the round drawn again from every piece, its first never the piece drawn last', () => {
    for (const seed of SEEDED) {
      const random = drawsFrom(seed);
      let { piece, round } = nextPiece(PLAYLIST, NO_ROUND, true, random);
      const last = piece;
      round = roundGivenUp(round);
      const after: Piece[] = [];
      for (let at = 0; at < PLAYLIST.length; at++) {
        ({ piece, round } = nextPiece(PLAYLIST, round, false, random));
        if (piece === undefined) throw new Error(`seed ${seed} drew nothing`);
        after.push(piece);
      }
      expect(after[0]).not.toBe(last);
      expect(files(after)).toEqual(files(PLAYLIST));
    }
  });
});
