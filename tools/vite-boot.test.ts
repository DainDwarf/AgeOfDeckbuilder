import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { expect, test } from 'vitest';
import { entryPrinted } from './entry-printed';
import { gameServed } from './vite-boot';

/** The dev server's cache folder, which holds its optimised dependencies. */
const DEV_CACHE = fileURLToPath(new URL('../node_modules/.vite', import.meta.url));

/** The dev server's cache as it stands: the folder's listing, and its dependencies' metadata where they stand. */
function devCacheStanding(): { listing: string[]; metadata: string | undefined } {
  const metadata = join(DEV_CACHE, 'deps', '_metadata.json');
  return {
    listing: existsSync(DEV_CACHE) ? readdirSync(DEV_CACHE).sort() : [],
    metadata: existsSync(metadata) ? readFileSync(metadata, 'utf8') : undefined,
  };
}

test('a forge run, a sim run over several seeds and the game served for a picture leave the dev server’s cache as it stood', async () => {
  const before = devCacheStanding();
  entryPrinted('forge-save.ts', ['--list', 'stone']);
  entryPrinted('sim.ts', ['--seeds', '3', '--turns', '2']);
  const game = await gameServed();
  try {
    const entry = await fetch(new URL('/src/main.ts', game.address));
    expect(entry.ok).toBe(true);
    // Awaited so the optimiser is through before the close, which would leave its temporary folder.
    for (const [, optimised] of (await entry.text()).matchAll(/"([^"]*\/deps\/[^"]+)"/g)) {
      expect((await fetch(new URL(optimised, game.address))).ok).toBe(true);
    }
  } finally {
    await game.close();
  }

  expect(devCacheStanding()).toEqual(before);
}, 120_000);
