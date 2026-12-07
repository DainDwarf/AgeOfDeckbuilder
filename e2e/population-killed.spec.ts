import { expect, type Page, test } from '@playwright/test';
import type Phaser from 'phaser';
import { CATALOGUE } from '../src/content/catalogue';
import { apply, outcome, reckoned } from '../src/rules/chronicle';
import { tileKey } from '../src/rules/map';
import { type Change, walked } from '../src/rules/stages';
import type { Chronicle } from '../src/rules/state';
import { glyphFileOf } from '../src/ui/cast';
import { FLOURISH } from '../src/ui/flourish';
import { GROW_SWELL, SWELL_LENGTH } from '../src/ui/grow-flourish';
import { css, LOOK } from '../src/ui/look';
import { text } from '../src/ui/text';
import { YIELD_RISE } from '../src/ui/yield-rise';
import {
  chronicleOf,
  click,
  clockAhead,
  endedTurn,
  FRAME,
  firstSeed,
  framesUntil,
  handLive,
  hazardsAdded,
  heldClock,
  hungry,
  onDesignedSpeed,
  openSaved,
  playerCityTile,
  settledOn,
  strikesInHand,
  watch,
} from './chronicle-screen';

/** The first change of the turn's end that takes a population from the player's city. */
function takenAsTurnEnds(chronicle: Chronicle): Change {
  for (const stage of walked(apply(CATALOGUE, chronicle, { type: 'end-turn' }))) {
    if (stage.kind === 'change' && stage.chronicle.population < stage.before.population) {
      return stage;
    }
  }
  throw new Error(`turn ${chronicle.turn}'s end takes no population`);
}

/** One thing a rise standing over the tile draws: a glyph's frame and colour, or a sign and its ink. */
type RiseShown = { frame: string; colour: number } | { sign: string; ink: unknown };

/** What the map shows of a population taken from the player's city on its tile. */
type LossShown = {
  /** How many times its size the badge is drawn. */
  pill: number | undefined;
  number: { text: string | undefined; scale: number | undefined };
  /** What of the badge's red stands shown: its shape, a Graphics, and its number's copy, a Text. */
  red: string[];
  /** How many copies of the building's paintings its red shows. */
  building: number;
  /** What each rise standing over the tile draws, in the order it holds them. */
  rises: RiseShown[][];
};

/** In the page: what the map shows of a population taken on the tile of that key. */
function lossIn(key: string): LossShown {
  const glyphIn = window.glyphIn;
  if (glyphIn === undefined) throw new Error('the page reads no glyph');
  const answered = <T>(answer: { value: T } | { complaint: string } | undefined): T | undefined =>
    answer !== undefined && 'value' in answer ? answer.value : undefined;
  const read = (name: string) => window.readName?.(name);
  const number = read(`population-${key}-number`);
  return {
    pill: answered(read(`population-${key}`)?.scale),
    number: { text: number?.text, scale: answered(number?.scale) },
    red: (window.shownIn?.(`taken-flourish-${key}`) ?? []).map(({ type }) => type),
    building: (window.shownIn?.(`taken-red-${key}`) ?? []).length,
    rises: (window.shownIn?.('rises') ?? [])
      .filter(({ name }) => name === `rise-${key}`)
      .map((rise) =>
        (rise as Phaser.GameObjects.Layer).list
          .filter((part) => (part as Phaser.GameObjects.Container).visible)
          .map((part): RiseShown => {
            if (part.type === 'Text') {
              const sign = part as Phaser.GameObjects.Text;
              return { sign: sign.text, ink: sign.style.color };
            }
            const drawn = glyphIn(part);
            return { frame: drawn.frame.name, colour: drawn.tint };
          }),
      ),
  };
}

/** What the map shows of a population taken from the player's city, read in one question to the page. */
function lossShown(page: Page, key: string): Promise<LossShown> {
  return page.evaluate(lossIn, key);
}

/** In the page: whether the mark of that name is drawn smaller than it stands. */
function dipping(name: string): boolean {
  const read = window.readName?.(name)?.scale;
  return read !== undefined && 'value' in read && read.value < 1;
}

/** In the page: how many times its size the mark of that name is drawn. */
function scaleOf(name: string): number | undefined {
  const read = window.readName?.(name)?.scale;
  return read !== undefined && 'value' in read ? read.value : undefined;
}

/** In the page: whether the ending screen has been raised over the chronicle screen, risen or rising. */
function endingRaised(): boolean {
  return window.readName?.('defeat').standing === true;
}

/** What the map shows of no population taken's flourish on the tile. */
const NO_FLOURISH = { red: [], building: 0 };

test('a hazard striking as the turn ends dips the badge reading its new number under the red of a population taken, the play-out waiting for the dip and not for the flourish', async ({
  page,
}) => {
  const problems = watch(page);
  const struck = hungry();
  const taken = takenAsTurnEnds(struck);
  const next = outcome(apply(CATALOGUE, struck, { type: 'end-turn' }));
  const key = tileKey(playerCityTile(struck));
  const pill = `population-${key}`;
  const was = String(taken.before.population);
  const red = css(LOOK.takenPastNothing);
  const leaving: RiseShown[] = [
    { sign: text('rise.population-taken'), ink: red },
    { frame: glyphFileOf('population'), colour: LOOK.takenPastNothing },
  ];

  onDesignedSpeed(page);
  await page.clock.install();
  await openSaved(page, struck);
  await heldClock(page);
  let shown = await lossShown(page, key);
  expect(shown).toMatchObject({ pill: 1, number: { text: was }, ...NO_FLOURISH });
  await click(page, 'end-turn');

  shown = await lossShown(page, key);
  for (let took = 0; shown.number.text === was; took += FRAME) {
    expect(shown).toMatchObject({ pill: 1, ...NO_FLOURISH });
    expect(shown.rises).not.toContainEqual(leaving);
    if (took > 3000) throw new Error('the strike never took the population');
    await clockAhead(page, FRAME);
    shown = await lossShown(page, key);
  }

  await framesUntil(page, dipping, 'the dip', pill);
  shown = await lossShown(page, key);
  expect(shown.pill).toBeLessThan(1);
  expect(shown.number).toEqual({ text: String(taken.chronicle.population), scale: shown.pill });
  expect(shown.red).toEqual(['Graphics', 'Text']);
  expect(shown.building).toBeGreaterThan(0);
  expect(shown.rises).toContainEqual(leaving);

  let least = Number.POSITIVE_INFINITY;
  let dipped = 0;
  for (
    let scale = shown.pill ?? 1;
    scale !== 1;
    scale = (await page.evaluate(scaleOf, pill)) ?? 1
  ) {
    least = Math.min(least, scale);
    if (dipped > SWELL_LENGTH + 4 * FRAME) throw new Error('the badge never came to rest');
    await clockAhead(page, FRAME);
    dipped += FRAME;
  }
  expect(least).toBeLessThan(1 / GROW_SWELL.to + 0.05);
  expect(least).toBeGreaterThanOrEqual(1 / GROW_SWELL.to);
  expect(dipped).toBeGreaterThanOrEqual(SWELL_LENGTH - 2 * FRAME);
  expect((await lossShown(page, key)).red).not.toEqual([]);

  await framesUntil(page, handLive, 'the hand live');
  expect(await chronicleOf(page)).toEqual(next);
  await clockAhead(page, YIELD_RISE.length);
  shown = await lossShown(page, key);
  expect(shown).toMatchObject({ pill: 1, ...NO_FLOURISH });
  expect(shown.rises).not.toContainEqual(leaving);

  expect(problems).toEqual([]);
});

test('a city’s last population taken by a strike as the turn ends raises no ending while its red plays, and the ending once it has', async ({
  page,
}) => {
  const problems = watch(page);
  const struck = firstSeed('draws a strike past its food on its one population', (seed) => {
    const settled = settledOn(seed);
    if (settled.population !== 1) return undefined;
    const earned = reckoned(CATALOGUE, endedTurn(settled));
    if (earned === undefined) return undefined;
    const past = endedTurn(settled).resources.food + earned.stocks.food + 1;
    const drawn = endedTurn(hazardsAdded(settled, [past]));
    if (drawn.population !== 1 || !strikesInHand(drawn)) return undefined;
    const { ending } = endedTurn(drawn);
    return ending?.outcome === 'defeat' && ending.cause === 'population' ? drawn : undefined;
  });
  const key = tileKey(playerCityTile(struck));

  onDesignedSpeed(page);
  await page.clock.install();
  await openSaved(page, struck);
  await heldClock(page);
  await click(page, 'end-turn');

  await framesUntil(
    page,
    (number) => window.readName?.(number).text === '0',
    'the badge reading 0',
    `population-${key}-number`,
  );
  expect(await page.evaluate(endingRaised)).toBe(false);
  let held = 0;
  // A frame at a time: a tween's start frame drops its delta, however long the frame (`BaseTween.js:561-562`).
  for (; held < FLOURISH.length / 2; held += FRAME) await clockAhead(page, FRAME);
  expect(await page.evaluate(endingRaised)).toBe(false);
  expect((await lossShown(page, key)).red).not.toEqual([]);

  held += await framesUntil(page, endingRaised, 'the ending');
  expect(held).toBeGreaterThanOrEqual(FLOURISH.length - 2 * FRAME);
  expect(held).toBeLessThanOrEqual(FLOURISH.length + 4 * FRAME);

  expect(problems).toEqual([]);
});
