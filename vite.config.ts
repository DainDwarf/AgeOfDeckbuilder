/// <reference types="vitest/config" />
import { existsSync, readFileSync, statSync } from 'node:fs';
import { copyFile, mkdir } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import type { SheetsPainted } from './tools/build-body.ts';
import { filesUnder } from './tools/files-under.ts';
import { storeHeld } from './tools/store-share.ts';
import { buildVersion } from './tools/version.ts';
import { throughRunner } from './tools/vite-boot.ts';

/** The notices of the code the game bundles, which Vite's own licence step writes at build alone. */
const BUNDLED_NOTICES = 'LICENSE-DEPENDENCIES.md';

/** The licences' page, beside the game's own page wherever it is served. */
const LICENCES_PAGE = 'licences.txt';

const LICENCE_RECORD = resolve('public/assets/LICENSES.md');

/** The module the code reads the licence record through; its type is declared in `src/vite-env.d.ts`. */
const LICENCE_RECORD_MODULE = 'virtual:licence-record';

/** The module the code reads what the build painted ahead through; its type is declared in `src/vite-env.d.ts`. */
const PAINTED_MODULE = 'virtual:painted-ahead';

/** The module the code reads the sizes of the build's files through; its type is declared in `src/vite-env.d.ts`. */
const SIZES_MODULE = 'virtual:file-sizes';

// The base is set on `build` only: Pages serves the bundle under the repository name, while the dev
// server, the e2e specs and the ui-check agent all reach the app at `/`.
export default defineConfig(({ command }) => {
  const store = storeShare();
  return {
    base: command === 'build' ? '/AgeOfDeckbuilder/' : '/',
    server: { port: 5173, strictPort: true },
    define: {
      'import.meta.env.BUILD_VERSION': JSON.stringify(buildVersion()),
      'import.meta.env.LICENCES_PAGE': JSON.stringify(LICENCES_PAGE),
    },
    build: { license: { fileName: BUNDLED_NOTICES }, copyPublicDir: false },
    plugins: [licences(), store.plugin, paintedAhead(store.held)],
    test: { include: ['src/**/*.test.ts', 'tools/**/*.test.ts'], maxWorkers: 4 },
  };
});

/**
 * The store's share a build holds: the folder it is read from, the assets folder in it, and its files
 * by their paths from there.
 */
type StoreShare = { readonly from: string; readonly folder: string; readonly files: Set<string> };

/**
 * The files of the store a build holds, by their paths from the assets folder, as `storeHeld` reads
 * them off what the game names and what it asks for once the build has painted its sheets ahead; a
 * named file the store lacks is refused.
 */
async function storeShipped(publicDir: string): Promise<{ folder: string; files: Set<string> }> {
  const { folder, named, asked } = await throughRunner(async (load) => {
    const { CATALOGUE } = await load<typeof import('./src/content/catalogue')>(
      '/src/content/catalogue.ts',
    );
    const { ASSETS_FOLDER, askedPainted, namedFiles, paintedAheadOf } =
      await load<typeof import('./src/ui/named-files')>('/src/ui/named-files.ts');
    const named = namedFiles(CATALOGUE);
    return {
      folder: ASSETS_FOLDER,
      named: named.files,
      asked: askedPainted(named, paintedAheadOf(named)),
    };
  });
  const assets = join(publicDir, folder);
  for (const file of named) {
    if (!existsSync(join(assets, file))) throw new Error(`the store holds no file ${file}`);
  }
  return { folder, files: storeHeld(named, asked, (pack) => filesUnder(join(assets, pack))) };
}

/** The build's own steps, loaded through Vite's module runner and handed to `use`, then awaited. */
function throughBuildBody<Made>(
  use: (body: typeof import('./tools/build-body')) => Promise<Made>,
): Promise<Made> {
  return throughRunner(async (load) =>
    use(await load<typeof import('./tools/build-body')>('/tools/build-body.ts')),
  );
}

/**
 * How many bytes each file a build holds under the assets folder is, by its path from there: the
 * store's share's, and the pictures painted ahead.
 */
function sizesOf(
  { from, folder, files }: StoreShare,
  { pictures }: SheetsPainted,
): Record<string, number> {
  return Object.fromEntries([
    ...[...files].map((file) => [file, statSync(join(from, folder, file)).size]),
    ...pictures.map(({ path, bytes }) => [path, bytes.length]),
  ]);
}

/**
 * The game's sheets and its marble painted ahead at a build and written into it, handed to the code
 * with their frames and, with the store's share `held` gives, the size of every file the build holds
 * under the assets folder, and the build then opened as it was written; on the dev server both modules
 * hand nothing, and the game paints at boot.
 */
function paintedAhead(held: () => StoreShare): Plugin {
  let building: { base: string; folder: string } | undefined;
  let painted: SheetsPainted | undefined;
  let written = false;
  return {
    name: 'painted-ahead',
    configResolved({ command, base, root, build }) {
      if (command === 'build') building = { base, folder: resolve(root, build.outDir) };
    },
    resolveId(id) {
      return id === PAINTED_MODULE || id === SIZES_MODULE ? `\0${id}` : null;
    },
    load(id) {
      const exported = (made: (painted: SheetsPainted) => unknown): string =>
        `export default ${painted === undefined ? 'undefined' : JSON.stringify(made(painted))};`;
      if (id === `\0${PAINTED_MODULE}`) return exported(({ table }) => table);
      if (id === `\0${SIZES_MODULE}`) return exported((all) => sizesOf(held(), all));
      return null;
    },
    async buildStart() {
      if (building === undefined) return;
      painted = await throughBuildBody((body) => body.sheetsPainted());
      for (const { path, bytes } of painted.pictures) {
        this.emitFile({ type: 'asset', fileName: `${painted.folder}/${path}`, source: bytes });
      }
    },
    writeBundle() {
      written = true;
    },
    async closeBundle() {
      // Reached by a build that failed too, which wrote nothing to open.
      if (building === undefined || !written) return;
      const { folder, base } = building;
      await throughBuildBody((body) => body.builtOpened(folder, base));
    },
  };
}

/**
 * The store's share written into the build, under the assets folder, in place of `public/` whole; and
 * the share as the build read it, which a build reads before it loads a module.
 */
function storeShare(): { plugin: Plugin; held: () => StoreShare } {
  let shipped: StoreShare | undefined;
  const held = (): StoreShare => {
    if (shipped === undefined) throw new Error('the build read no share of the store');
    return shipped;
  };
  return {
    plugin: {
      name: 'store-share',
      apply: 'build',
      async configResolved({ publicDir }) {
        shipped = { from: publicDir, ...(await storeShipped(publicDir)) };
      },
      async writeBundle({ dir }) {
        if (dir === undefined) throw new Error('the build writes into no folder');
        const { from, folder, files } = held();
        await Promise.all(
          [...files].map(async (file) => {
            const to = join(dir, folder, file);
            await mkdir(dirname(to), { recursive: true });
            await copyFile(join(from, folder, file), to);
          }),
        );
      },
    },
    held,
  };
}

/** A licences' page: each part under its heading, a row of `=` between two. */
function licencesPage(parts: readonly (readonly [string, string])[]): string {
  return parts
    .map(([heading, part]) => `${heading}\n${part.trimEnd()}\n`)
    .join(`\n${'='.repeat(72)}\n\n`);
}

/** The licences' page's first two parts: the game's licence, and the packs' licence record. */
function ownParts(): (readonly [string, string])[] {
  return [
    ['THE GAME', readFileSync('LICENSE', 'utf-8')],
    ['THE PACKS', licenceRecord()],
  ];
}

function licenceRecord(): string {
  return readFileSync(LICENCE_RECORD, 'utf-8');
}

/**
 * The game's licence copied into the build beside its dependencies' notices, the licences' page,
 * which the build writes whole and the dev server serves without the notices, and the licence record
 * as a module of its own.
 */
function licences(): Plugin {
  return {
    name: 'licences',
    resolveId(id) {
      return id === LICENCE_RECORD_MODULE ? `\0${LICENCE_RECORD_MODULE}` : null;
    },
    load(id) {
      if (id !== `\0${LICENCE_RECORD_MODULE}`) return null;
      this.addWatchFile(LICENCE_RECORD);
      return `export default ${JSON.stringify(licenceRecord())};`;
    },
    configureServer(server) {
      server.middlewares.use(`/${LICENCES_PAGE}`, (_request, response) => {
        response.setHeader('Content-Type', 'text/plain; charset=utf-8');
        response.end(licencesPage(ownParts()));
      });
    },
    generateBundle: {
      // After Vite's own licence step, which emits the notices in this same hook.
      order: 'post',
      handler(_options, bundle) {
        const notices = bundle[BUNDLED_NOTICES];
        if (notices?.type !== 'asset') throw new Error(`the build wrote no ${BUNDLED_NOTICES}`);
        this.emitFile({
          type: 'asset',
          fileName: 'LICENSE',
          source: readFileSync('LICENSE', 'utf-8'),
        });
        this.emitFile({
          type: 'asset',
          fileName: LICENCES_PAGE,
          source: licencesPage([
            ...ownParts(),
            ['THE CODE THE GAME BUNDLES', Buffer.from(notices.source).toString('utf-8')],
          ]),
        });
      },
    },
  };
}
