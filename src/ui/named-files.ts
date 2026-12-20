import type { Catalogue } from '../rules/catalogue';
import { agePaintingsOf, paintingToComeOf } from './age-paintings';
import { artSheet } from './art-sheet';
import { BLOW_FILES } from './blow-flourish';
import type { AssetAt } from './boot-fetches';
import { DUST_FILES } from './built-flourish';
import { CARDS_SHEET } from './card-frames';
import { CHROME_SHEET } from './chrome-kit';
import { CURSOR_FILES } from './cursor';
import { VICTORY_GLOW_FILE } from './ending-shape';
import { GLINT_FILES } from './flourish';
import { DIRT_FILES } from './killed-flourish';
import { MAIN_MENU_PICTURE } from './main-menu-picture';
import { MARBLE_FILE } from './marble-picture';
import {
  BUILDING_SHEET,
  FACE_SHEET,
  featureSheet,
  GLYPH_SHEET,
  RIVER_SHEET,
  UNIT_SHEET,
} from './marks';
import { medallionSheet } from './medallion-picture';
import { META_PLAYLIST, PLAYLISTS } from './playlist';
import { regionSheet } from './region-pictures';
import { FLARE_FILE, RING_FILE } from './row-flourish';
import type { Sheet, WholeFile } from './sheet';
import { SOUND_TAKES } from './sounds';

/** The folder every file the game names stands in, under the game's own address and under `public/`. */
export const ASSETS_FOLDER = 'assets';

/** A weight of the game's face: its file, and the weight it is drawn at. */
export type FontFile = { readonly file: string; readonly weight: string };

const FONT_FILES: readonly FontFile[] = [
  { file: 'store/fonts/source-sans-3/SourceSans3-Regular.ttf.woff2', weight: '400' },
  { file: 'store/fonts/source-sans-3/SourceSans3-Bold.ttf.woff2', weight: '700' },
];

/**
 * What the game draws and plays: its sheets, its whole files, its face's weights, the other files it
 * names, its sounds', its music's and its cursors', and every file it can ask for, all of theirs.
 */
export type NamedFiles = {
  readonly sheets: readonly Sheet[];
  readonly wholes: readonly WholeFile[];
  readonly fonts: readonly FontFile[];
  readonly others: readonly string[];
  readonly files: ReadonlySet<string>;
};

/**
 * Every file a game naming these asks for once the textures under the keys `painted` holds stand
 * painted ahead: a file only those are drawn from is asked for by none, and one another list names
 * too is asked for still.
 */
export function askedPainted(
  { sheets, wholes, fonts, others }: Omit<NamedFiles, 'files'>,
  painted: ReadonlySet<string>,
): Set<string> {
  const unpainted = <Keyed extends { readonly key: string }>(list: readonly Keyed[]): Keyed[] =>
    list.filter(({ key }) => !painted.has(key));
  return new Set([
    ...unpainted(sheets).flatMap(({ files, rasterised }) => [
      ...files,
      ...(rasterised?.files ?? []),
    ]),
    ...unpainted(wholes).map(({ file }) => file),
    ...fonts.map(({ file }) => file),
    ...others,
  ]);
}

/** The game's lists gathered, with every file it can ask for. */
export function namedOf(lists: Omit<NamedFiles, 'files'>): NamedFiles {
  return { ...lists, files: askedPainted(lists, new Set()) };
}

/** The keys of the textures a build paints ahead: every sheet's, and the marble's under its wash. */
export function paintedAheadOf({ sheets }: NamedFiles): ReadonlySet<string> {
  return new Set([...sheets.map(({ key }) => key), MARBLE_FILE.key]);
}

/** Every file the game names on that catalogue, by the lists that draw and play them. */
export function namedFiles(catalogue: Catalogue): NamedFiles {
  // The features, art and medallions sheets last, in that order: the features' tinted paintings, the
  // river's cut and the deer in his net are drawn off the others', the cards' pictures off every other,
  // and the medallions' off the cards'.
  const sheets: readonly Sheet[] = [
    CHROME_SHEET,
    CARDS_SHEET,
    FACE_SHEET,
    RIVER_SHEET,
    BUILDING_SHEET,
    UNIT_SHEET,
    GLYPH_SHEET,
    featureSheet(catalogue),
    artSheet(catalogue),
    medallionSheet(catalogue),
    regionSheet(catalogue),
  ];
  const wholes: readonly WholeFile[] = [
    MAIN_MENU_PICTURE,
    MARBLE_FILE,
    ...agePaintingsOf(catalogue),
    paintingToComeOf(catalogue),
    ...GLINT_FILES,
    FLARE_FILE,
    RING_FILE,
    VICTORY_GLOW_FILE,
    ...DUST_FILES,
    ...DIRT_FILES,
    ...Object.values(BLOW_FILES),
  ];
  return namedOf({
    sheets,
    wholes,
    fonts: FONT_FILES,
    others: [
      ...SOUND_TAKES,
      ...[META_PLAYLIST, ...Object.values(PLAYLISTS)].flat().map(({ file }) => file),
      ...CURSOR_FILES,
    ],
  });
}

/** The addresses the game asks its files at, under the assets folder; a file the list does not name is refused. */
export function addressesOf(files: ReadonlySet<string>): AssetAt {
  return (file) => {
    if (!files.has(file)) throw new Error(`the game names no file ${file}`);
    return `${import.meta.env.BASE_URL}${ASSETS_FOLDER}/${file}`;
  };
}
