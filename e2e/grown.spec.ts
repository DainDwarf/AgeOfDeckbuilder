import { expect, type Page, test } from '@playwright/test';
import type Phaser from 'phaser';
import { CATALOGUE } from '../src/content/catalogue';
import { apply, outcome } from '../src/rules/chronicle';
import { growthThreshold } from '../src/rules/city';
import { tileKey } from '../src/rules/map';
import { type Change, walked } from '../src/rules/stages';
import type { Chronicle } from '../src/rules/state';
import { glyphFileOf } from '../src/ui/cast';
import { DRAIN, GROW_SWELL, SWELL_LENGTH } from '../src/ui/grow-flourish';
import { LOOK } from '../src/ui/look';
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
  heldClock,
  onDesignedSpeed,
  openSaved,
  playerCityTile,
  settledOn,
  watch,
} from './chronicle-screen';

/** A chronicle short of its growth threshold whose player's city grows as its turn ends, and that growth's two stages. */
type Growing = { chronicle: Chronicle; spent: Change; arrival: Change };

/** The chronicle with what growth its turn's end brings, where the player's city grows from short of its threshold. */
function growingOn(chronicle: Chronicle): Growing | undefined {
  if (chronicle.resources.food >= growthThreshold(chronicle, 'player')) return undefined;
  const stages = apply(CATALOGUE, chronicle, { type: 'end-turn' });
  if (outcome(stages).ending !== undefined) return undefined;
  for (const stage of walked(stages)) {
    if (stage.kind !== 'group' || stage.name !== 'grow') continue;
    const changes = stage.stages.filter((held): held is Change => held.kind === 'change');
    const spent = changes.find(
      ({ name, before, chronicle: after }) =>
        name === 'stock' && after.resources.food < before.resources.food,
    );
    const arrival = changes.find(
      ({ name, before, chronicle: after }) =>
        name === 'population' && after.population > before.population,
    );
    if (spent !== undefined && arrival !== undefined) return { chronicle, spent, arrival };
  }
  return undefined;
}

/** The share of the player's city's food bar its stock fills on the chronicle. */
function filledOn(chronicle: Chronicle): number {
  return Math.min(chronicle.resources.food / growthThreshold(chronicle, 'player'), 1);
}

/** In the page: how many times its size the mark of that name is drawn. */
function scaleOf(name: string): number | undefined {
  const read = window.readName?.(name)?.scale;
  return read !== undefined && 'value' in read ? read.value : undefined;
}

/** In the page: whether the mark of that name is drawn larger than it stands. */
function swelling(name: string): boolean {
  const read = window.readName?.(name)?.scale;
  return read !== undefined && 'value' in read && read.value > 1;
}

/** What the map shows of the player's city's growth on its tile. */
type GrowthShown = {
  /** How many times its size the badge is drawn. */
  pill: number | undefined;
  number: { text: string | undefined; scale: number | undefined };
  /** The share of the food bar its filled part covers. */
  filled: number | undefined;
  flourish: boolean;
  light: boolean;
  /** What each rise standing over the tile draws, glyph by glyph. */
  rises: { frame: string; colour: number }[][];
};

/** In the page: what the map shows of the player's city's growth on the tile of that key. */
function growthIn(key: string): GrowthShown {
  const glyphIn = window.glyphIn;
  if (glyphIn === undefined) throw new Error('the page reads no glyph');
  const answered = <T>(answer: { value: T } | { complaint: string } | undefined): T | undefined =>
    answer !== undefined && 'value' in answer ? answer.value : undefined;
  const read = (name: string) => window.readName?.(name);
  const number = read(`population-${key}-number`);
  return {
    pill: answered(read(`population-${key}`)?.scale),
    number: { text: number?.text, scale: answered(number?.scale) },
    filled: answered(read(`city-bar-food-${key}`)?.bar)?.filled.share,
    flourish: read(`grow-flourish-${key}`)?.standing === true,
    light: read(`grow-light-${key}`)?.standing === true,
    rises: (window.shownIn?.('rises') ?? [])
      .filter(({ name }) => name === `rise-${key}`)
      .map((rise) =>
        (rise as Phaser.GameObjects.Layer).list
          .filter((glyph) => (glyph as Phaser.GameObjects.Container).visible)
          .map((glyph) => {
            const drawn = glyphIn(glyph as Phaser.GameObjects.Container);
            return { frame: drawn.frame.name, colour: drawn.tint };
          }),
      ),
  };
}

/** What the map shows of the player's city's growth, read in one question to the page. */
function growthShown(page: Page, key: string): Promise<GrowthShown> {
  return page.evaluate(growthIn, key);
}

test('a city growing as its turn ends drains its food bar once the tick has ended, then swells its badge reading its new number under its flourish, the play-out waiting for neither the flourish nor the glyph', async ({
  page,
}) => {
  const problems = watch(page);
  const { chronicle, spent, arrival } = firstSeed(
    'grows the player’s city as a turn ends, from short of its threshold',
    (seed) => {
      let turn = settledOn(seed);
      for (let ended = 0; ended < 20 && turn.ending === undefined; ended++) {
        const growing = growingOn(turn);
        if (growing !== undefined) return growing;
        turn = endedTurn(turn);
      }
      return undefined;
    },
  );
  const next = outcome(apply(CATALOGUE, chronicle, { type: 'end-turn' }));
  const key = tileKey(playerCityTile(chronicle));
  const pill = `population-${key}`;
  const was = String(spent.chronicle.population);
  const population = { frame: glyphFileOf('population'), colour: LOOK.population };

  onDesignedSpeed(page);
  await page.clock.install();
  await openSaved(page, chronicle);
  await heldClock(page);
  await click(page, 'end-turn');

  await framesUntil(
    page,
    (bar) => {
      const read = window.readName?.(bar)?.bar;
      return read !== undefined && 'value' in read && read.value.filled.share === 1;
    },
    'the food bar full',
    `city-bar-food-${key}`,
  );
  let shown = await growthShown(page, key);
  for (let took = 0; shown.filled === 1; took += FRAME) {
    expect(shown).toMatchObject({ pill: 1, number: { text: was }, flourish: false, light: false });
    if (took > 3000) throw new Error('the food bar never drained');
    await clockAhead(page, FRAME);
    shown = await growthShown(page, key);
  }

  expect(shown.filled).toBeGreaterThan(filledOn(spent.chronicle));
  expect(shown).toMatchObject({ pill: 1, number: { text: was }, flourish: false, light: false });

  const drained = await framesUntil(page, swelling, 'the swell', pill);
  expect(drained).toBeGreaterThanOrEqual(DRAIN - 2 * FRAME);
  expect(drained).toBeLessThanOrEqual(DRAIN + 3 * FRAME);
  shown = await growthShown(page, key);
  expect(shown.pill).toBeGreaterThan(1);
  expect(shown.number).toEqual({ text: String(arrival.chronicle.population), scale: shown.pill });
  expect(shown.filled).toBeCloseTo(filledOn(arrival.chronicle), 6);
  expect(shown).toMatchObject({ flourish: true, light: true });
  expect(shown.rises).toContainEqual([population]);

  let peak = 0;
  let swelled = 0;
  for (
    let scale = shown.pill ?? 0;
    scale !== 1;
    scale = (await page.evaluate(scaleOf, pill)) ?? 0
  ) {
    peak = Math.max(peak, scale);
    if (swelled > SWELL_LENGTH + 4 * FRAME) throw new Error('the badge never came to rest');
    await clockAhead(page, FRAME);
    swelled += FRAME;
  }
  expect(peak).toBeGreaterThan(GROW_SWELL.to - 0.1);
  expect(peak).toBeLessThanOrEqual(GROW_SWELL.to);
  expect(swelled).toBeGreaterThanOrEqual(SWELL_LENGTH - 2 * FRAME);
  expect((await growthShown(page, key)).flourish).toBe(true);

  await framesUntil(page, handLive, 'the hand live');
  expect(await chronicleOf(page)).toEqual(next);
  await clockAhead(page, YIELD_RISE.length);
  shown = await growthShown(page, key);
  expect(shown).toMatchObject({ pill: 1, flourish: false, light: false });
  expect(shown.rises).not.toContainEqual([population]);

  expect(problems).toEqual([]);
});
