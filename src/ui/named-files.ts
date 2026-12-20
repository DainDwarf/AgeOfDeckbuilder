import type { Catalogue } from '../rules/catalogue';
import { agePaintingsOf, paintingToComeOf } from './age-paintings';
import { artSheet } from './art-sheet';
import { BLOW_FILES } from './blow-flourish';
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
import type { AssetAt, Sheet, WholeFile } from './sheet';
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
 * What the game draws and plays: its sheets, its whole files and its face's weights, and every file it
 * can ask for, theirs, its sounds', its music's and its cursors' with them.
 */
export type NamedFiles = {
  readonly sheets: readonly Sheet[];
  readonly wholes: readonly WholeFile[];
  readonly fonts: readonly FontFile[];
  readonly files: ReadonlySet<string>;
};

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
  const files = new Set([
    ...sheets.flatMap(({ files, rasterised }) => [...files, ...(rasterised?.files ?? [])]),
    ...wholes.map(({ file }) => file),
    ...FONT_FILES.map(({ file }) => file),
    ...SOUND_TAKES,
    ...[META_PLAYLIST, ...Object.values(PLAYLISTS)].flat().map(({ file }) => file),
    ...CURSOR_FILES,
  ]);
  return { sheets, wholes, fonts: FONT_FILES, files };
}

/** The addresses the game asks its files at, under the assets folder; a file the list does not name is refused. */
export function addressesOf(files: ReadonlySet<string>): AssetAt {
  return (file) => {
    if (!files.has(file)) throw new Error(`the game names no file ${file}`);
    return `${import.meta.env.BASE_URL}${ASSETS_FOLDER}/${file}`;
  };
}
