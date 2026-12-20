import { extname } from 'node:path';

/** The pack a file of the store stands in, `store/` and its folder there, and none for a file at the store's root. */
function packOf(file: string): string[] {
  const [store, pack, ...rest] = file.split('/');
  return store === 'store' && rest.length > 0 ? [`${store}/${pack}`] : [];
}

/**
 * The files of the store a build holds, by their paths from the assets folder: every file the built
 * game asks for, and the papers of each pack the game names a file from, those of the pack's files,
 * as `filesOf` lists them from the pack's folder, whose extension no file the game names wears.
 */
export function storeHeld(
  named: ReadonlySet<string>,
  asked: ReadonlySet<string>,
  filesOf: (pack: string) => readonly string[],
): Set<string> {
  const worn = new Set([...named].map((file) => extname(file)));
  const packs = new Set([...named].flatMap(packOf));
  const papers = [...packs]
    .flatMap((pack) => filesOf(pack).map((file) => `${pack}/${file}`))
    .filter((file) => !worn.has(extname(file)));
  return new Set([...asked, ...papers]);
}
