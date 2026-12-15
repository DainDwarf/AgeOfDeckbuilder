/** A piece of music: its file, and whether a video that plays it may be claimed for it. */
export type Piece = { readonly file: string; readonly claimed: boolean };

/** The pieces a chronicle's music plays, in no order. */
export type Playlist = readonly Piece[];

const EARLY_AGES: Playlist = [
  { file: 'store/kevin-macleod/black-bird.ogg', claimed: true },
  { file: 'store/kevin-macleod/firesong.ogg', claimed: true },
  { file: 'store/kevin-macleod/lotus.ogg', claimed: true },
  { file: 'store/kevin-macleod/rite-of-passage.ogg', claimed: true },
  { file: 'store/kevin-macleod/the-sky-of-our-ancestors.ogg', claimed: true },
  { file: 'store/primeval/bony-village.ogg', claimed: false },
  { file: 'store/primeval/encountering-the-beasts.ogg', claimed: false },
  { file: 'store/primeval/exploring-pangaea.ogg', claimed: false },
];

/** Each age's playlist, by the age's id. */
export const PLAYLISTS: Readonly<Record<string, Playlist>> = {
  nomadic: EARLY_AGES,
  stone: EARLY_AGES,
};

/** The playlist of the age, and none where the table names no playlist for it. */
export function playlistOf(age: string): Playlist {
  return PLAYLISTS[age] ?? [];
}

/** The pieces of the playlist Streamer mode leaves, as it stands. */
function piecesLeft(playlist: Playlist, streamerMode: boolean): Playlist {
  return streamerMode ? playlist.filter(({ claimed }) => !claimed) : playlist;
}

/** The pieces still to play in the round under way, next first, and the piece drawn last. */
export type Round = { readonly ahead: readonly Piece[]; readonly last: Piece | undefined };

export const NO_ROUND: Round = { ahead: [], last: undefined };

/** The round under way given up, to be drawn again at the next piece; the piece drawn last kept. */
export function roundGivenUp(round: Round): Round {
  return { ahead: [], last: round.last };
}

/**
 * The next piece of the round under way and the round it leaves, a round drawn afresh where none of it
 * is left: every piece Streamer mode leaves, once each, never first the piece drawn last.
 */
export function nextPiece(
  playlist: Playlist,
  round: Round,
  streamerMode: boolean,
  random: () => number,
): { readonly piece: Piece | undefined; readonly round: Round } {
  const left = piecesLeft(playlist, streamerMode);
  let ahead = round.ahead.filter((piece) => left.includes(piece));
  if (ahead.length === 0) {
    const drawn = [...left];
    for (let at = drawn.length - 1; at > 0; at--) {
      const other = Math.floor(random() * (at + 1));
      [drawn[at], drawn[other]] = [drawn[other], drawn[at]];
    }
    const [first, ...others] = drawn;
    ahead = others.length > 0 && first === round.last ? [...others, first] : drawn;
  }
  const [piece, ...rest] = ahead;
  return { piece, round: { ahead: rest, last: piece ?? round.last } };
}
