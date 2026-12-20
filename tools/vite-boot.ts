import { fileURLToPath } from 'node:url';
import { createServer, createServerModuleRunner } from 'vite';

// Plain Node runs the entries and this file and resolves no extensionless import, so everything that
// imports `src/` is loaded through Vite's module runner; this file imports `vite` and `node:*` alone.

/** The repository's root, which the game and the tools are served from. */
const ROOT = fileURLToPath(new URL('..', import.meta.url));

/** A module loaded through Vite's module runner, by its path from the repository's root. */
export type Load = <Module>(path: string) => Promise<Module>;

/** What `use` makes of the modules it loads through Vite's module runner, awaited. */
export async function throughRunner<Made>(use: (load: Load) => Promise<Made>): Promise<Made> {
  const server = await createServer({
    configFile: false,
    root: ROOT,
    server: { middlewareMode: true, hmr: false, ws: false, watch: null },
    // An optimiser writing to the dev server's cache, `node_modules/.vite`, wipes it under the dev server.
    optimizeDeps: { noDiscovery: true },
    logLevel: 'error',
  });
  const runner = createServerModuleRunner(server.environments.ssr, { hmr: false });
  try {
    return await use((path) => runner.import(path));
  } finally {
    await runner.close();
    await server.close();
  }
}

/**
 * The tool's body, the module at that path from the repository's root, loaded through Vite's module
 * runner and handed to `run`, then awaited; whatever `run` throws is printed and the exit code is 1.
 */
export async function runBody<Body>(
  path: string,
  run: (body: Body) => void | Promise<void>,
): Promise<void> {
  try {
    await throughRunner(async (load) => run(await load<Body>(path)));
  } catch (error) {
    // A refusal, the rules' or the tool's, is a plain `Error`; anything else is a defect.
    console.error(error instanceof Error && error.constructor === Error ? error.message : error);
    process.exitCode = 1;
  }
}

/** The game served as `npm run dev` serves it, on a port of its own: its address, and the way to stop it. */
export async function gameServed(): Promise<{ readonly address: string; close(): Promise<void> }> {
  const server = await createServer({
    root: ROOT,
    // Not the dev server's cache, `node_modules/.vite`: an optimiser writing there wipes it under it.
    cacheDir: 'node_modules/.vite-tools',
    server: { port: 0, strictPort: false, hmr: false, watch: null },
    logLevel: 'error',
  });
  await server.listen();
  const [address] = server.resolvedUrls?.local ?? [];
  if (address === undefined) throw new Error('the game is served at no address');
  return { address, close: () => server.close() };
}
