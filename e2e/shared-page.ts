import { type Browser, test as base, type Page } from '@playwright/test';
import { bootedToShare, setBack } from './chronicle-screen';

/** The page the tests of one spec file share, made on the worker's browser, and the file it was booted for. */
type Shared = { readonly browser: Browser; page?: Page; file?: string };

/**
 * A test on the page its spec file's tests share: booted for the file's first test, set back before
 * every test. A failed test takes its worker down, and the file goes on in a worker booting anew.
 */
export const test = base.extend<object, { shared: Shared }>({
  shared: [async ({ browser }, use) => use({ browser }), { scope: 'worker' }],
  page: async ({ shared }, use, testInfo) => {
    if (shared.page === undefined || shared.file !== testInfo.file) {
      // The page goes first: a context closed with its page in it is shot for the test running.
      await shared.page?.close();
      await shared.page?.context().close();
      // Made inside a test, so the runner hands the context the config's options.
      const context = await shared.browser.newContext();
      shared.page = await context.newPage();
      shared.file = testInfo.file;
      await bootedToShare(shared.page);
    }
    const { page } = shared;
    await page.evaluate(() => window.game?.loop.wake());
    await setBack(page);
    await use(page);
    page.removeAllListeners('console');
    page.removeAllListeners('pageerror');
  },
});

/**
 * A test on a page of its own, booted as it opens: one whose page is made before the game boots or
 * loaded again, and one testing the boot, the address or the save's own reading.
 */
export const ownBoot = test.extend({
  page: async ({ context, shared }, use) => {
    // A page drawing beside it draws both slower, and a page left drawing keeps drawing: the loop's
    // sleep stops its frames (phaser/src/core/TimeStep.js:781-789) until a shared test wakes it.
    await shared.page?.evaluate(() => window.game?.loop.sleep());
    await use(await context.newPage());
  },
});
