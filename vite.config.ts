/// <reference types="vitest/config" />
import { existsSync, readFileSync } from 'node:fs';
import { copyFile, mkdir } from 'node:fs/promises';
import { dirname, extname, join, resolve } from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import { filesUnder } from './tools/files-under.ts';
import { buildVersion } from './tools/version.ts';
import { throughRunner } from './tools/vite-boot.ts';

/** The notices of the code the game bundles, which Vite's own licence step writes at build alone. */
const BUNDLED_NOTICES = 'LICENSE-DEPENDENCIES.md';

/** The licences' page, beside the game's own page wherever it is served. */
const LICENCES_PAGE = 'licences.txt';

const LICENCE_RECORD = resolve('public/assets/LICENSES.md');

/** The module the code reads the licence record through; its type is declared in `src/vite-env.d.ts`. */
const LICENCE_RECORD_MODULE = 'virtual:licence-record';

// The base is set on `build` only: Pages serves the bundle under the repository name, while the dev
// server, the e2e specs and the ui-check agent all reach the app at `/`.
export default defineConfig(({ command }) => ({
  base: command === 'build' ? '/AgeOfDeckbuilder/' : '/',
  server: { port: 5173, strictPort: true },
  define: {
    'import.meta.env.BUILD_VERSION': JSON.stringify(buildVersion()),
    'import.meta.env.LICENCES_PAGE': JSON.stringify(LICENCES_PAGE),
  },
  build: { license: { fileName: BUNDLED_NOTICES }, copyPublicDir: false },
  plugins: [licences(), storeShare()],
  test: { include: ['src/**/*.test.ts', 'tools/**/*.test.ts'], maxWorkers: 4 },
}));

/** The pack a file of the store stands in, `store/` and its folder there, and none for a file at the store's root. */
function packOf(file: string): string[] {
  const [store, pack, ...rest] = file.split('/');
  return store === 'store' && rest.length > 0 ? [`${store}/${pack}`] : [];
}

/**
 * The files of the store a build holds, by their paths from the assets folder: every file the game
 * names, and the papers of each pack it names one from, the pack's files whose extension no named file
 * wears; a named file the store lacks is refused.
 */
async function storeShipped(publicDir: string): Promise<{ folder: string; files: Set<string> }> {
  const { folder, named } = await throughRunner(async (load) => {
    const { CATALOGUE } = await load<typeof import('./src/content/catalogue')>(
      '/src/content/catalogue.ts',
    );
    const { ASSETS_FOLDER, namedFiles } =
      await load<typeof import('./src/ui/named-files')>('/src/ui/named-files.ts');
    return { folder: ASSETS_FOLDER, named: namedFiles(CATALOGUE).files };
  });
  const assets = join(publicDir, folder);
  for (const file of named) {
    if (!existsSync(join(assets, file))) throw new Error(`the store holds no file ${file}`);
  }
  const worn = new Set([...named].map((file) => extname(file)));
  const packs = new Set([...named].flatMap(packOf));
  const papers = [...packs]
    .flatMap((pack) => filesUnder(join(assets, pack)).map((file) => `${pack}/${file}`))
    .filter((file) => !worn.has(extname(file)));
  return { folder, files: new Set([...named, ...papers]) };
}

/** The store's share written into the build, under the assets folder, in place of `public/` whole. */
function storeShare(): Plugin {
  let shipped: { from: string; folder: string; files: Set<string> } | undefined;
  return {
    name: 'store-share',
    apply: 'build',
    async configResolved({ publicDir }) {
      shipped = { from: publicDir, ...(await storeShipped(publicDir)) };
    },
    async writeBundle({ dir }) {
      if (dir === undefined) throw new Error('the build writes into no folder');
      if (shipped === undefined) throw new Error('the build read no share of the store');
      const { from, folder, files } = shipped;
      await Promise.all(
        [...files].map(async (file) => {
          const to = join(dir, folder, file);
          await mkdir(dirname(to), { recursive: true });
          await copyFile(join(from, folder, file), to);
        }),
      );
    },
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
