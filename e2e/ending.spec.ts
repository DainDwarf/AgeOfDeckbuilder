import { expect, type Page, test } from '@playwright/test';
import type Phaser from 'phaser';
import { CATALOGUE } from '../src/content/catalogue';
import { paidInto } from '../src/rules/campaign';
import { achievementOf } from '../src/rules/catalogue';
import { apply, outcome } from '../src/rules/chronicle';
import { type TileCoords, tileKey } from '../src/rules/map';
import { freshCampaign } from '../src/rules/save';
import type { Chronicle } from '../src/rules/state';
import { RIBBONS } from '../src/ui/chrome-kit';
import { inCollectionOrder } from '../src/ui/collection-layout';
import { payoutWholeAfter, VICTORY_GLOW_FILE } from '../src/ui/ending-shape';
import { css, LOOK } from '../src/ui/look';
import { cardName, technologyName, text } from '../src/ui/text';
import {
  aimed,
  beforeTheFall,
  click,
  clockAhead,
  cursorOverCanvas,
  defeatShown,
  dragOut,
  FRAME,
  heldClock,
  heldSave,
  influenceCardGaining,
  landed,
  mainMenuShown,
  onDesignedSpeed,
  onScreen,
  openSaved,
  playedOn,
  playedOnHeldClock,
  playedOut,
  readings,
  rested,
  screenOpened,
  standing,
  stoppedTurn,
  textOf,
  victoryShown,
  watch,
  withOnTop,
} from './chronicle-screen';

/** The chronicle opened and the play that wins it made: the ending screen rises from here. */
async function playTheWin(
  page: Page,
  chronicle: Chronicle,
  index: number,
  tile: TileCoords,
): Promise<void> {
  await openSaved(page, chronicle);
  await dragOut(page, index);
  await aimed(page);
  await click(page, `tile-${tileKey(tile)}`);
}

/**
 * The ending screen at a frame: how strong it stands, which of its rows stand and how strong, its
 * total, and whether End chronicle reacts.
 */
type PayoutFrame = {
  readonly risen: number;
  readonly rows: readonly { readonly standing: boolean; readonly strength: number }[];
  readonly total: string | undefined;
  readonly live: boolean;
};

/** In the page: the ending screen of that outcome holding that many rows, as `PayoutFrame` reads it. */
function payoutFrame({ outcome, rows }: { outcome: string; rows: number }): PayoutFrame {
  const read = window.readName;
  if (read === undefined) throw new Error('the page reads no name');
  const screen = window.named?.(outcome)?.object as Phaser.GameObjects.Container | undefined;
  return {
    risen: screen?.visible === true ? screen.alpha : 0,
    rows: Array.from({ length: rows }, (_, at) => {
      const row = read(`ending-row-${at}`);
      return { standing: row.standing, strength: row.strengths[0] ?? 0 };
    }),
    total: read('ending-total').text,
    live: window.named?.('end-chronicle')?.object.input?.enabled === true,
  };
}

/**
 * The page's clock moved on a frame at a time from the press that ends the chronicle until End
 * chronicle reacts, the ending screen read at each frame.
 */
async function payoutPlayedOut(
  page: Page,
  outcome: 'victory' | 'defeat',
  rows: number,
): Promise<PayoutFrame[]> {
  const frames: PayoutFrame[] = [];
  for (let took = 0; ; took += FRAME) {
    const frame = await page.evaluate(payoutFrame, { outcome, rows });
    frames.push(frame);
    if (frame.live) return frames;
    if (took > 20_000) throw new Error('the payout never stood whole');
    await clockAhead(page, FRAME);
  }
}

/** The payout as it played, row by row after the rise, against the influence the chronicle paid. */
function expectPaidOutInOrder(frames: readonly PayoutFrame[], influence: number): void {
  const risen = frames.findIndex(({ risen }) => risen === 1);
  const rows = frames[risen].rows.length;
  expect(rows).toBeGreaterThan(1);
  expect(frames[risen]).toMatchObject({ total: '0', live: false });
  expect(frames[risen].rows.some(({ standing }) => standing)).toBe(false);
  const came = frames[risen].rows.map((_, at) =>
    frames.findIndex((frame) => frame.rows[at].standing),
  );
  expect(came[0]).toBeGreaterThan(risen);
  for (let at = 1; at < rows; at++) expect(came[at]).toBeGreaterThanOrEqual(came[at - 1]);
  expect(came.at(-1)).toBeGreaterThan(came[0]);
  const whole = frames.length - 1;
  expect((whole - risen) * FRAME).toBeGreaterThanOrEqual(payoutWholeAfter(rows) - 2 * FRAME);
  expect(frames[whole].total).toBe(String(influence));
  expect(frames[whole].rows).toEqual(
    Array.from({ length: rows }, () => ({ standing: true, strength: 1 })),
  );
  const totals = frames.slice(risen).map(({ total }) => Number(total));
  for (let at = 1; at < totals.length; at++) {
    expect(totals[at]).toBeGreaterThanOrEqual(totals[at - 1]);
  }
}

/**
 * What the ending screen wears: its ribbon's frame, and whether the glow behind it and the edges'
 * glow stand.
 */
async function dressOf(
  page: Page,
): Promise<{ ribbon: string; glow: boolean; edges: boolean; glowTexture: string | undefined }> {
  const seen = await readings(page, ['ending-ribbon', 'ending-glow', 'ending-edges-glow']);
  const glow = seen('ending-glow');
  return {
    ribbon: seen('ending-ribbon').frame,
    glow: glow.standing,
    edges: seen('ending-edges-glow').standing,
    glowTexture: glow.standing ? glow.texture : undefined,
  };
}

test('the play that ends the chronicle pays it into the campaign: the ending screen reads what it paid, its achievements then the trophies it kept that carry influence, the save holds the campaign paid into and no chronicle, and the campaign screen its End chronicle opens reads the influence paid', async ({
  page,
}) => {
  const problems = watch(page);
  const landing = landed();
  const { index, tile } = landing;
  const gaining = influenceCardGaining('trophy', (influence) => influence > 0);
  const none = influenceCardGaining('trophy', (influence) => influence === 0);
  const chronicle = withOnTop(landing.chronicle, [gaining, gaining, none]);
  const won = playedOn(chronicle, index, tile);
  const paid = paidInto(CATALOGUE, freshCampaign(CATALOGUE), won);
  const carrying = paid.cards.filter(({ influence }) => influence > 0);
  const kept = inCollectionOrder(CATALOGUE, carrying, cardName);

  await playTheWin(page, chronicle, index, tile);
  await playedOut(page);
  await expect.poll(() => victoryShown(page)).toBe(true);

  expect(paid.achievements.length).toBeGreaterThan(0);
  expect(paid.influence).toBeGreaterThan(0);
  expect(paid.cards.map(({ id }) => id).sort()).toEqual([gaining, none].sort());
  expect(kept.map(({ id }) => id)).toEqual([gaining]);
  for (const [at, id] of paid.achievements.entries()) {
    const { technology, influence } = achievementOf(CATALOGUE, won.age, id);
    expect(await textOf(page, `ending-row-${at}`)).toBe(
      text('achievement.reached', { achievement: technologyName(technology) }),
    );
    expect(await textOf(page, `ending-row-${at}-influence`)).toBe(
      influence > 0 ? String(influence) : undefined,
    );
  }
  const rows = kept.map((_, at) => `ending-row-${paid.achievements.length + at}`);
  const seen = await readings(page, [
    ...rows.flatMap((row) => [row, `${row}-copies`, `${row}-influence`]),
    `ending-row-${paid.achievements.length + kept.length}`,
  ]);
  expect(
    rows.map((row) => [seen(row).text, seen(`${row}-copies`).text, seen(`${row}-influence`).text]),
  ).toEqual(
    kept.map(({ id, copies, influence }) => [
      cardName(id),
      copies > 1 ? text('collection.row-copies', { copies }) : undefined,
      String(influence),
    ]),
  );
  expect(seen(`ending-row-${paid.achievements.length + kept.length}`).standing).toBe(false);
  expect(await textOf(page, 'ending-total-label')).toBe(text('label.influence'));
  expect(await textOf(page, 'ending-total')).toBe(String(paid.influence));

  expect(await heldSave(page)).toEqual({
    campaign: paid.campaign,
    chronicle: undefined,
    dropped: [],
  });

  expect(await textOf(page, 'end-chronicle-label')).toBe(text('ending.end-chronicle'));
  await rested(page);
  await click(page, 'end-chronicle');
  await screenOpened(page, 'campaign');
  expect(await textOf(page, 'reading-influence-value')).toBe(String(paid.campaign.influence));
  await page.keyboard.press('Escape');
  await mainMenuShown(page);
  expect(await standing(page, 'main-menu-continue-line')).toBe(false);

  expect(problems).toEqual([]);
});

test('a defeat keeps on the payout the challenge it kept, greyed, reading what its copies would have paid and crossed out end to end, while the trophy it kept reads as paid and the total reads what was paid', async ({
  page,
}) => {
  const problems = watch(page);
  const challenge = influenceCardGaining('challenge', (influence) => influence > 0);
  const trophy = influenceCardGaining('trophy', (influence) => influence > 0);
  const standing = withOnTop(beforeTheFall(), [challenge, challenge, trophy]);
  const fallen = outcome(apply(CATALOGUE, standing, { type: 'end-turn' }));
  const paid = paidInto(CATALOGUE, freshCampaign(CATALOGUE), fallen);
  const kept = inCollectionOrder(CATALOGUE, paid.cards, cardName);
  const rows = kept.map((_, at) => `ending-row-${paid.achievements.length + at}`);

  await openSaved(page, standing);
  await stoppedTurn(page);
  await expect.poll(() => defeatShown(page)).toBe(true);

  expect(fallen.ending?.outcome).toBe('defeat');
  expect(kept.map(({ id, paid }) => [id, paid]).sort()).toEqual(
    [
      [challenge, false],
      [trophy, true],
    ].sort(),
  );
  const seen = await readings(page, [
    ...rows.flatMap((row) => [row, `${row}-copies`, `${row}-influence`, `${row}-crossed`]),
    'ending-total',
  ]);
  expect(
    rows.map((row) => [
      seen(row).text,
      seen(`${row}-copies`).text,
      seen(`${row}-influence`).text,
      [seen(row).ink, seen(`${row}-influence`).ink],
      seen(`${row}-crossed`).standing,
    ]),
  ).toEqual(
    kept.map(({ id, copies, influence, paid }) => {
      const ink = css(paid ? LOOK.paleInk : LOOK.unpaidInk);
      return [
        cardName(id),
        copies > 1 ? text('collection.row-copies', { copies }) : undefined,
        String(influence),
        [ink, ink],
        !paid,
      ];
    }),
  );
  const crossed = rows[kept.findIndex(({ paid }) => !paid)];
  expect(seen(`${crossed}-crossed`).fill).toBe(LOOK.unpaidInk);
  expect(seen(`${crossed}-crossed`).across.left).toBe(seen(crossed).across.left);
  expect(seen(`${crossed}-crossed`).across.right).toBe(seen(`${crossed}-influence`).across.right);
  expect(seen('ending-total').text).toBe(String(paid.influence));

  expect(problems).toEqual([]);
});

test('End chronicle reacts to no press and reads an arrow while the payout’s rows come under the risen screen, and reads the pointing hand under a pointer resting on it once the payout stands whole', async ({
  page,
}) => {
  const problems = watch(page);
  const { chronicle, index, tile } = landed();
  onDesignedSpeed(page);

  await playTheWin(page, chronicle, index, tile);
  // The payout comes on the overlay's tweens, held in the first frame its first row stands, so the
  // press below lands while the rows come however slow the runner.
  await page.waitForFunction(() => {
    const screen = window.named?.('victory')?.object as Phaser.GameObjects.Container | undefined;
    const row = window.named?.('ending-row-0')?.object as Phaser.GameObjects.Text | undefined;
    if (screen?.alpha !== 1 || row?.visible !== true) return false;
    window.game?.scene.getScene('overlay').tweens.pauseAll();
    return true;
  });
  expect(await victoryShown(page)).toBe(false);

  await rested(page);
  const at = await onScreen(page, 'end-chronicle');
  await page.mouse.move(at.x, at.y);
  await rested(page);
  expect(await cursorOverCanvas(page)).toBe('arrow');
  await page.mouse.down();
  await page.mouse.up();
  await rested(page);
  expect(await victoryShown(page)).toBe(false);
  expect(await page.evaluate(() => window.game?.scene.isActive('campaign'))).toBe(false);
  expect(await cursorOverCanvas(page)).toBe('arrow');

  await page.evaluate(() => {
    window.game?.scene.getScene('overlay').tweens.resumeAll();
  });
  await expect.poll(() => victoryShown(page)).toBe(true);
  await rested(page);
  expect(await cursorOverCanvas(page)).toBe('pointing hand');
  await page.mouse.down();
  await page.mouse.up();
  await screenOpened(page, 'campaign');

  expect(problems).toEqual([]);
});

test('a victory rises on its gold ribbon in the glow behind it, the screen’s edges unlit, and pays out row by row once it has risen, the influence paid in all counting up from 0 and End chronicle reacting once the last row’s influence has ticked in', async ({
  page,
}) => {
  const problems = watch(page);
  const landing = landed();
  const gaining = influenceCardGaining('trophy', (influence) => influence > 0);
  const chronicle = withOnTop(landing.chronicle, [gaining, gaining]);
  const won = playedOn(chronicle, landing.index, landing.tile);
  const paid = paidInto(CATALOGUE, freshCampaign(CATALOGUE), won);
  const rows =
    paid.achievements.length + paid.cards.filter(({ influence }) => influence > 0).length;

  await playedOnHeldClock(page, { ...landing, chronicle });
  const frames = await payoutPlayedOut(page, 'victory', rows);

  expect(won.ending?.outcome).toBe('victory');
  expectPaidOutInOrder(frames, paid.influence);
  expect(await dressOf(page)).toEqual({
    ribbon: RIBBONS.gold.frame,
    glow: true,
    edges: false,
    glowTexture: VICTORY_GLOW_FILE.key,
  });

  expect(problems).toEqual([]);
});

test('a defeat rises on the steel ribbon, the screen’s edges glowing, and pays out row by row once it has risen, the challenge it kept struck among them, End chronicle reacting once the last row’s influence has ticked in', async ({
  page,
}) => {
  const problems = watch(page);
  const challenge = influenceCardGaining('challenge', (influence) => influence > 0);
  const trophy = influenceCardGaining('trophy', (influence) => influence > 0);
  const before = withOnTop(beforeTheFall(), [challenge, challenge, trophy]);
  const fallen = outcome(apply(CATALOGUE, before, { type: 'end-turn' }));
  const paid = paidInto(CATALOGUE, freshCampaign(CATALOGUE), fallen);
  const rows =
    paid.achievements.length + paid.cards.filter(({ influence }) => influence > 0).length;

  onDesignedSpeed(page);
  await page.clock.install();
  await openSaved(page, before);
  await heldClock(page);
  await click(page, 'end-turn');
  const frames = await payoutPlayedOut(page, 'defeat', rows);

  expect(fallen.ending?.outcome).toBe('defeat');
  expect(paid.cards.some(({ paid }) => !paid)).toBe(true);
  expectPaidOutInOrder(frames, paid.influence);
  expect(await dressOf(page)).toEqual({
    ribbon: RIBBONS.steel.frame,
    glow: false,
    edges: true,
    glowTexture: undefined,
  });

  expect(problems).toEqual([]);
});

test('a defeat that paid nothing holds no row, its total reading 0 and End chronicle reacting as the screen has risen', async ({
  page,
}) => {
  const problems = watch(page);
  const before = beforeTheFall();
  const paid = paidInto(
    CATALOGUE,
    freshCampaign(CATALOGUE),
    outcome(apply(CATALOGUE, before, { type: 'end-turn' })),
  );

  onDesignedSpeed(page);
  await page.clock.install();
  await openSaved(page, before);
  await heldClock(page);
  await click(page, 'end-turn');
  const frames = await payoutPlayedOut(page, 'defeat', 1);

  expect(paid.achievements).toEqual([]);
  expect(paid.cards.filter(({ influence }) => influence > 0)).toEqual([]);
  const risen = frames.findIndex(({ risen }) => risen === 1);
  expect(risen).toBe(frames.length - 1);
  expect(frames[risen]).toEqual({
    risen: 1,
    rows: [{ standing: false, strength: 0 }],
    total: '0',
    live: true,
  });

  expect(problems).toEqual([]);
});
