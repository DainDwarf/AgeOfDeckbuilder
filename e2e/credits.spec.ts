import { readFileSync } from 'node:fs';
import { expect, type Page, test } from '@playwright/test';
import { SHADOW_MARGIN } from '../src/ui/chrome-kit';
import { creditsListed, LINKS, lineRead, type MakersLine } from '../src/ui/credits';
import { text } from '../src/ui/text';
import { buildVersion } from '../tools/version';
import {
  click,
  cursorAt,
  offsetOf,
  onScreen,
  openSaved,
  PAST_REST,
  pieceOnScreenOf,
  readings,
  resizedTo,
  rested,
  scrolled,
  scrolledInto,
  settledOn,
  standing,
  titleOf,
  tooltipText,
  tooltipUp,
  waitGameClock,
  watch,
  wheel,
} from './chronicle-screen';

const LICENCE = readFileSync(new URL('../LICENSE', import.meta.url), 'utf-8');
const RECORD = readFileSync(new URL('../public/assets/LICENSES.md', import.meta.url), 'utf-8');
const LISTED = creditsListed(RECORD);

/** The names a makers' line's rows may take: one more than its words, those it does not need standing nowhere. */
function rowsOf(heading: number, at: number, line: MakersLine): string[] {
  const words = lineRead(line).split(' ').length;
  return Array.from({ length: words + 1 }, (_, row) => `credits-${heading}-${at}-${row}`);
}

/** Every name the Credits list may give, top down: each heading, then its lines' rows. */
const NAMES = LISTED.flatMap(({ lines }, heading) => [
  `credits-${heading}`,
  ...lines.flatMap((line, at) => rowsOf(heading, at, line)),
]);

/** An address on the Credits list: its underline's name, the rows its line may take, and its site. */
type Address = { readonly rule: string; readonly rows: readonly string[]; readonly opens: string };

const ADDRESSES: readonly Address[] = LISTED.flatMap(({ lines }, heading) =>
  lines.flatMap((line, at) =>
    line.flatMap(({ opens }, stretch) =>
      opens === undefined
        ? []
        : [
            {
              rule: `credits-${heading}-${at}-address-${stretch}-rule`,
              rows: rowsOf(heading, at, line),
              opens,
            },
          ],
    ),
  ),
);

/** Where an address stands on the page: across the middle of its underline, down the middle of the row it underlines. */
async function addressAt(page: Page, { rule, rows }: Address): Promise<{ x: number; y: number }> {
  const read = await readings(page, [rule, ...rows]);
  const under = read(rule).boundsOnScreen;
  const row = rows
    .map(read)
    .filter(({ standing }) => standing)
    .map(({ boundsOnScreen }) => boundsOnScreen)
    .find(({ y, height }) => y <= under.y && under.y <= y + height);
  if (row === undefined) throw new Error(`${rule} underlines no row`);
  return { x: under.x + under.width / 2, y: row.y + row.height / 2 };
}

/** The last row the Credits list stands. */
async function lastRow(page: Page): Promise<string> {
  const seen = await readings(page, NAMES);
  const last = NAMES.filter((name) => seen(name).standing).at(-1);
  if (last === undefined) throw new Error('the Credits list stands no row');
  return last;
}

/** How far the named window stands clear of the screen's top and of its foot, in units, its shadow left out. */
function clearOfScreen(page: Page, which: string): Promise<{ over: number; under: number }> {
  return page.evaluate(
    ([name, margin]) => {
      const found = window.named?.(name);
      // A window's panel is its first part (`createChromeWindow` in `src/ui/chrome.ts`).
      const panel = (found?.object as Phaser.GameObjects.Container | undefined)?.list[0] as
        | Phaser.GameObjects.NineSlice
        | undefined;
      if (found === undefined || panel === undefined) throw new Error(`no ${name} stands`);
      const box = panel.getBounds();
      const shadow = margin * panel.scaleY;
      const { worldView } = found.camera;
      return { over: box.y + shadow - worldView.y, under: worldView.bottom - box.bottom + shadow };
    },
    [which, SHADOW_MARGIN] as const,
  );
}

/**
 * The chronicle a new campaign settles on its first seed, opened as the save the boot finds it, every
 * request a tab makes outside the dev server answered empty.
 */
async function openedOn(page: Page, server: string): Promise<void> {
  await page
    .context()
    .route('**/*', (route) =>
      new URL(route.request().url()).origin === new URL(server).origin
        ? route.continue()
        : route.fulfill({ status: 200, contentType: 'text/plain', body: '' }),
    );
  await openSaved(page, settledOn(1));
}

/** The menu raised over the chronicle screen, and its window rested on. */
async function menuRaised(page: Page): Promise<void> {
  await click(page, 'menu-button');
  await expect.poll(() => standing(page, 'menu')).toBe(true);
  await rested(page);
}

/** Credits pressed on the menu standing, and its window rested on. */
async function creditsOpened(page: Page): Promise<void> {
  await click(page, 'menu-credits');
  await expect.poll(() => standing(page, 'credits')).toBe(true);
  await rested(page);
}

/** The tab a left click at the point opens, loaded; the caller closes it. */
async function tabOpenedAt(page: Page, at: { x: number; y: number }): Promise<Page> {
  const opening = page.context().waitForEvent('page');
  await page.mouse.click(at.x, at.y);
  const tab = await opening;
  await expect.poll(() => tab.url()).not.toBe('about:blank');
  await tab.waitForLoadState();
  return tab;
}

/** The address a left click at the point opens in a new tab, the tab closed after. */
async function addressOpenedAt(page: Page, at: { x: number; y: number }): Promise<string> {
  const tab = await tabOpenedAt(page, at);
  const address = tab.url();
  await tab.close();
  return address;
}

test('the menu lists Credits between Settings and Main menu over the version, and Credits reads the makers off the packs’ licence record over Licences and Back side by side, the version under them, Back closing it onto the menu', async ({
  page,
  baseURL,
}) => {
  const problems = watch(page);
  await openedOn(page, baseURL ?? '');
  await menuRaised(page);
  const menu = await readings(page, [
    'menu-settings',
    'menu-credits',
    'menu-credits-label',
    'menu-main-menu',
    'menu-version',
  ]);
  expect(menu('menu-credits-label').text).toBe(text('menu.credits'));
  expect(menu('menu-settings').onScreen.y).toBeLessThan(menu('menu-credits').onScreen.y);
  expect(menu('menu-credits').onScreen.y).toBeLessThan(menu('menu-main-menu').onScreen.y);
  expect(menu('menu-version').text).toBe(buildVersion());

  await creditsOpened(page);
  const seen = await readings(page, [
    ...NAMES,
    `credits-${LISTED.length}`,
    'credits-licences',
    'credits-licences-label',
    'credits-back',
    'credits-back-label',
    'credits-version',
  ]);
  const shown = NAMES.filter((name) => seen(name).standing);
  expect(
    LISTED.map(({ lines }, heading) => ({
      heading: seen(`credits-${heading}`).text,
      lines: lines.map((line, at) =>
        rowsOf(heading, at, line)
          .filter((name) => seen(name).standing)
          .map((name) => seen(name).text)
          .join(' '),
      ),
    })),
  ).toEqual(LISTED.map(({ heading, lines }) => ({ heading, lines: lines.map(lineRead) })));
  expect(seen(`credits-${LISTED.length}`).standing).toBe(false);
  const tops = shown.map((name) => seen(name).onScreen.y);
  expect(tops).toEqual([...tops].sort((one, other) => one - other));

  expect(seen('credits-licences-label').text).toBe(text('credits.licences'));
  expect(seen('credits-back-label').text).toBe(text('control.back'));
  expect(seen('credits-licences').onScreen.y).toBe(seen('credits-back').onScreen.y);
  expect(seen('credits-licences').onScreen.x).toBeLessThan(seen('credits-back').onScreen.x);
  expect(seen('credits-version').text).toBe(buildVersion());
  expect(seen('credits-version').onScreen.y).toBeGreaterThan(seen('credits-back').onScreen.y);
  expect(await titleOf(page, 'credits')).toBe(text('menu.credits'));

  await click(page, 'credits-back');
  await expect.poll(() => standing(page, 'menu')).toBe(true);
  expect(await standing(page, 'credits')).toBe(false);

  expect(problems).toEqual([]);
});

test('a rest on a link of the menu raises its name under it, a right click opens nothing, and a left click opens its site in a new tab, the menu standing as it was', async ({
  page,
  baseURL,
}) => {
  const problems = watch(page);
  await openedOn(page, baseURL ?? '');
  await menuRaised(page);

  for (const { sign, reads, opens } of LINKS) {
    const at = await onScreen(page, sign);
    expect(await cursorAt(page, at)).toBe('pointing hand');
    await waitGameClock(page, PAST_REST);
    expect(await tooltipUp(page, 'tooltip-menu')).toBe(true);
    expect(await tooltipText(page, 'tooltip-menu')).toBe(text(reads));
    expect((await onScreen(page, 'tooltip-menu')).y).toBeGreaterThan(at.y);

    const tabs = page.context().pages().length;
    await page.mouse.click(at.x, at.y, { button: 'right' });
    await rested(page);
    expect(page.context().pages().length).toBe(tabs);

    expect(await addressOpenedAt(page, at)).toBe(new URL(opens).href);
    expect(await standing(page, 'menu')).toBe(true);
  }

  await page.keyboard.press('Escape');
  await expect.poll(() => standing(page, 'menu')).toBe(false);
  expect(await tooltipUp(page, 'tooltip-menu')).toBe(false);

  expect(problems).toEqual([]);
});

/**
 * How many addresses each test walks: the list shared evenly among as few tests as walk four at the
 * most, an address costing seconds and the whole list in one test passing CI's limit.
 */
const ADDRESSES_A_TEST = Math.ceil(ADDRESSES.length / Math.ceil(ADDRESSES.length / 4));

test('the Credits list holds an address', () => {
  expect(ADDRESSES).not.toEqual([]);
});

for (let from = 0; from < ADDRESSES.length; from += ADDRESSES_A_TEST) {
  const walked = ADDRESSES.slice(from, from + ADDRESSES_A_TEST);
  test(`addresses ${from + 1} to ${from + walked.length} of the Credits list, top down: each is the pointing hand under the pointer, its underline thicker there, and a left click opens its site in a new tab, Credits standing as it was`, async ({
    page,
    baseURL,
  }) => {
    await addressesWalked(page, baseURL ?? '', walked);
  });
}

/**
 * Each address, scrolled to on Credits opened over the chronicle screen: the pointing hand under the
 * pointer, its underline thicker there, and a left click opening its site, Credits standing.
 */
async function addressesWalked(
  page: Page,
  server: string,
  addresses: readonly Address[],
): Promise<void> {
  const problems = watch(page);
  await openedOn(page, server);
  await menuRaised(page);
  await creditsOpened(page);
  const title = await onScreen(page, 'credits-title');

  for (const address of addresses) {
    await scrolledInto(page, 'credits', address.rule);
    await page.mouse.move(title.x, title.y);
    await rested(page);
    const resting = (await readings(page, [address.rule]))(address.rule);
    const at = await addressAt(page, address);
    expect(await cursorAt(page, at)).toBe('pointing hand');
    const pointed = (await readings(page, [address.rule]))(address.rule);
    expect(pointed.boundsOnScreen.height).toBeGreaterThan(resting.boundsOnScreen.height);

    expect(await addressOpenedAt(page, at)).toBe(new URL(address.opens).href);
    expect(await standing(page, 'credits')).toBe(true);
  }

  expect(problems).toEqual([]);
}

test('on the least screen Credits stands clear of its top and foot alike, its list scrolling under the wheel between the band and a rule over Licences and Back, which hold still; an address cut at rest opens once scrolled to, a drag of the list opens nothing, and on a screen that holds it Credits stands whole, wearing no rule and no scrollbar', async ({
  page,
  baseURL,
}) => {
  const problems = watch(page);
  await openedOn(page, baseURL ?? '');
  await menuRaised(page);
  await creditsOpened(page);

  const clear = await clearOfScreen(page, 'credits');
  expect(clear.over).toBeGreaterThan(0);
  expect(clear.under).toBeCloseTo(clear.over, 0);

  const last = await lastRow(page);
  const rules = ADDRESSES.map(({ rule }) => rule);
  const rest = await readings(page, [
    last,
    'credits-rows-rule',
    'credits-rows-track',
    'credits-back',
    ...rules,
  ]);
  expect(rest('credits-rows-rule').standing).toBe(true);
  expect(rest('credits-rows-track').standing).toBe(true);
  const cut = rest('credits-rows-rule').boundsOnScreen.y;
  expect(rest(last).boundsOnScreen.y).toBeGreaterThan(cut);
  const back = rest('credits-back').onScreen;
  const cutAtRest = ADDRESSES.filter(({ rule }) => rest(rule).boundsOnScreen.y > cut);

  const { overflow } = await scrolled(page, 'credits-rows');
  await wheel(page, overflow, 'credits-rows-frame');
  await expect.poll(() => offsetOf(page, 'credits-rows')).toBe(overflow);
  const end = await readings(page, [
    last,
    'credits-rows-frame',
    'credits-rows-rule',
    'credits-back',
    ...rules,
  ]);
  const lastRowAtEnd = end(last).boundsOnScreen;
  expect(lastRowAtEnd.y + lastRowAtEnd.height).toBeLessThanOrEqual(
    end('credits-rows-rule').boundsOnScreen.y,
  );
  expect(end('credits-back').onScreen).toEqual(back);

  // A row's underline stands within it: a row's height under the list's top, the row is whole in view.
  const top = end('credits-rows-frame').boundsOnScreen.y + lastRowAtEnd.height;
  const inView = cutAtRest.find(({ rule }) => end(rule).boundsOnScreen.y >= top);
  if (inView === undefined) throw new Error('no address cut at rest stands in view at the end');
  const at = await addressAt(page, inView);
  expect(await addressOpenedAt(page, at)).toBe(new URL(inView.opens).href);

  const tabs = page.context().pages().length;
  await page.mouse.move(at.x, at.y);
  await page.mouse.down();
  await page.mouse.move(at.x, at.y + lastRowAtEnd.height / 2, { steps: 5 });
  await page.mouse.move(at.x, at.y + lastRowAtEnd.height, { steps: 5 });
  await page.mouse.up();
  await rested(page);
  await rested(page);
  expect(page.context().pages().length).toBe(tabs);
  expect(await offsetOf(page, 'credits-rows')).toBeLessThan(overflow);

  const viewport = page.viewportSize();
  if (viewport === null) throw new Error('the page has no viewport');
  await resizedTo(page, {
    width: viewport.width,
    height: viewport.height + Math.ceil(overflow * back.unit),
  });
  await expect.poll(async () => (await scrolled(page, 'credits-rows')).overflow).toBe(0);
  const whole = await readings(page, [
    last,
    'credits-rows-rule',
    'credits-rows-track',
    'credits-back',
  ]);
  expect(whole('credits-rows-rule').standing).toBe(false);
  expect(whole('credits-rows-track').standing).toBe(false);
  const lastRowWhole = whole(last).boundsOnScreen;
  expect(lastRowWhole.y + lastRowWhole.height).toBeLessThan(
    pieceOnScreenOf(whole('credits-back')).y,
  );
  const clearWhole = await clearOfScreen(page, 'credits');
  expect(clearWhole.over).toBeGreaterThan(0);
  expect(clearWhole.under).toBeCloseTo(clearWhole.over, 0);

  expect(problems).toEqual([]);
});

test('Licences opens the licences’ page in a new tab, the game’s licence over the packs’ record and, on the dev server, nothing after them', async ({
  page,
  baseURL,
}) => {
  const problems = watch(page);
  await openedOn(page, baseURL ?? '');
  await menuRaised(page);
  await creditsOpened(page);

  const tab = await tabOpenedAt(page, await onScreen(page, 'credits-licences'));
  expect(new URL(tab.url()).origin).toBe(new URL(baseURL ?? '').origin);
  const shown = await tab.evaluate(() => document.querySelector('pre')?.textContent);
  await tab.close();
  expect(shown?.split(`\n${'='.repeat(72)}\n\n`)).toEqual([
    `THE GAME\n${LICENCE.trimEnd()}\n`,
    `THE PACKS\n${RECORD.trimEnd()}\n`,
  ]);
  expect(await standing(page, 'credits')).toBe(true);

  expect(problems).toEqual([]);
});
