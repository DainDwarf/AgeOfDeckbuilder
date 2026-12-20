import { createHash } from 'node:crypto';
import { chromium, expect, type Page } from '@playwright/test';
import { preview } from 'vite';
import {
  capstoneClosed,
  chronicleRaised,
  fromMainMenu,
  mainMenuShown,
  plantSaved,
  readNames,
  settledOn,
  standing,
} from '../e2e/chronicle-screen';
import { CATALOGUE } from '../src/content/catalogue';
import { ASSETS_FOLDER, namedFiles, paintedAheadOf } from '../src/ui/named-files';
import type { FrameCut, PaintedAhead } from '../src/ui/sheet';
import { gameServed } from './vite-boot';

/** How strongly a picture painted ahead is compressed, as the browser's encoder reads a quality. */
const STRENGTH = 0.8;

/** The folder of the assets folder the pictures painted ahead stand in. */
const PAINTED_FOLDER = 'painted';

/** How long the game is waited for at any one step: a fresh server under software drawing is slow. */
const PATIENCE = 300_000;

/** The seed of the chronicle the build opens. */
const SEED = 1;

/** A picture painted ahead: its path from the assets folder, and what it holds. */
export type PaintedFile = { readonly path: string; readonly bytes: Buffer };

/** What the build paints ahead: the table the built game reads, and the pictures, under the assets folder. */
export type SheetsPainted = {
  readonly folder: string;
  readonly table: PaintedAhead;
  readonly pictures: readonly PaintedFile[];
};

/** A picture read off the running game: its texture's key, its bytes in base 64, and its frames. */
type ReadOff = { readonly key: string; readonly bytes: string; readonly frames: FrameCut[] };

/**
 * Every texture a build paints ahead read off the game served as the dev server serves it, booted in
 * Playwright's Chromium to the main menu: each written as one picture compressed with loss, at a path
 * that changes with what it holds, with its frames.
 */
export async function sheetsPainted(): Promise<SheetsPainted> {
  const keys = [...paintedAheadOf(namedFiles(CATALOGUE))];
  const read = await onPage(async (page) => {
    const game = await gameServed();
    try {
      const logged: string[] = [];
      page.on('pageerror', (error) => logged.push(error.message));
      await page.goto(game.address);
      await page
        .waitForFunction(() => window.game?.scene.isActive('main-menu') === true)
        .catch((error: unknown) => {
          throw new Error(
            [...logged, 'the game served to paint its sheets did not reach the main menu'].join(
              '\n',
            ),
            { cause: error },
          );
        });
      return await page.evaluate(readOff, { keys, strength: STRENGTH });
    } finally {
      await game.close();
    }
  });
  const pictures = read.map(({ key, bytes }) => {
    const held = Buffer.from(bytes, 'base64');
    const digest = createHash('sha256').update(held).digest('hex').slice(0, 12);
    return { key, path: `${PAINTED_FOLDER}/${key}-${digest}.webp`, bytes: held };
  });
  const table: PaintedAhead = Object.fromEntries(
    read.map(({ frames }, at) => [pictures[at].key, { picture: pictures[at].path, frames }]),
  );
  return { folder: ASSETS_FOLDER, table, pictures };
}

/** In the page: each texture under those keys written as a picture of that strength, all at once, with its frames. */
async function readOff({
  keys,
  strength,
}: {
  keys: readonly string[];
  strength: number;
}): Promise<ReadOff[]> {
  const textures = window.game?.textures;
  if (textures === undefined) throw new Error('no game stands on the page');
  return Promise.all(
    keys.map(async (key) => {
      const texture = textures.get(key);
      const canvas = texture.getSourceImage();
      if (!(canvas instanceof HTMLCanvasElement)) throw new Error(`${key} stands on no canvas`);
      const blob = await new Promise<Blob>((done, fail) =>
        canvas.toBlob(
          (written) => (written === null ? fail(new Error(`${key} wrote nothing`)) : done(written)),
          'image/webp',
          strength,
        ),
      );
      const held = new Uint8Array(await blob.arrayBuffer());
      let bytes = '';
      for (let at = 0; at < held.length; at += 0x8000) {
        bytes += String.fromCharCode(...held.subarray(at, at + 0x8000));
      }
      const frames = texture.getFrameNames().map((name) => {
        const { cutX, cutY, cutWidth, cutHeight } = texture.get(name);
        return { name, x: cutX, y: cutY, width: cutWidth, height: cutHeight };
      });
      return { key, bytes: btoa(bytes), frames };
    }),
  );
}

/**
 * The build in that folder, served on that base on a port of its own as Pages and itch serve it,
 * opened in Playwright's Chromium: the main menu from the bare address, the launch screen from it, and
 * a chronicle with cards in hand from a planted save. Anything the game logs, any file it asks for
 * that the build does not hold and any screen it does not reach is refused, one line each.
 */
export async function builtOpened(folder: string, base: string): Promise<void> {
  const served = await preview({
    configFile: false,
    base,
    appType: 'mpa',
    build: { outDir: folder },
    preview: { port: 0, strictPort: false },
    logLevel: 'error',
  });
  try {
    const [address] = served.resolvedUrls?.local ?? [];
    if (address === undefined) throw new Error('the build is served at no address');
    await onPage(async (page) => {
      const refused: string[] = [];
      let stop: (refusal: Error) => void = () => undefined;
      const stopped = new Promise<never>((_, fail) => {
        stop = fail;
      });
      stopped.catch(() => undefined);
      const refuse = (refusal: string): void => {
        refused.push(refusal);
        stop(new Error(refusal));
      };
      page.on('console', (message) => {
        // The browser's own messages, its GPU's among them, stand at the page and in no script.
        if (!message.location().url.endsWith('.js')) return;
        refuse(`the built game logged: ${message.text()}`);
      });
      page.on('pageerror', (error) => refuse(`the built game logged: ${error.message}`));
      page.on('response', (response) => {
        if (response.status() >= 400) {
          refuse(`the built game asked for ${response.url()}, which the build does not hold`);
        }
      });
      const reached = async (screen: string, walk: () => Promise<void>): Promise<void> => {
        try {
          await Promise.race([walk(), stopped]);
        } catch (error) {
          throw new Error([...refused, `the built game did not reach ${screen}`].join('\n'), {
            cause: error,
          });
        }
      };
      await readNames(page);
      await reached('the main menu', async () => {
        await page.goto(address);
        await mainMenuShown(page);
      });
      await reached('the launch screen', () => fromMainMenu(page, 'launch'));
      await reached('a chronicle', async () => {
        await plantSaved(page, settledOn(SEED));
        await page.goto(new URL('?continue=1', address).href);
        await chronicleRaised(page);
        await expect.poll(() => standing(page, 'capstone')).toBe(true);
        await capstoneClosed(page);
      });
      if (refused.length > 0) throw new Error(refused.join('\n'));
    });
  } finally {
    await served.close();
  }
}

/** What `use` makes of a page of Playwright's Chromium, its every wait as patient as the slowest boot. */
async function onPage<Made>(use: (page: Page) => Promise<Made>): Promise<Made> {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    page.setDefaultTimeout(PATIENCE);
    return await use(page);
  } finally {
    await browser.close();
  }
}
