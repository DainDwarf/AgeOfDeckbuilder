import { expect, type Page, test } from '@playwright/test';
import type Phaser from 'phaser';
import { arrived } from '../src/rules/city';
import { tileKey } from '../src/rules/map';
import type { Chronicle } from '../src/rules/state';
import { glyphFileOf } from '../src/ui/cast';
import type { ChronicleScene } from '../src/ui/chronicle-scene';
import { GLINT_FILES } from '../src/ui/flourish';
import { GROW_SWELL, UNIT_MADE } from '../src/ui/grow-flourish';
import { LOOK } from '../src/ui/look';
import { FLARE_FILE } from '../src/ui/row-flourish';
import {
  chronicleOf,
  clockAhead,
  FRAME,
  firstSeed,
  framesUntil,
  handLive,
  heldClock,
  idsOf,
  inHand,
  onDesignedSpeed,
  onScreen,
  openSaved,
  paidFor,
  playedAtNothing,
  playerCityTile,
  rested,
  selected,
  settledOn,
  WORKER,
  watch,
} from './chronicle-screen';

/**
 * The first seed's turn 1 with the worker card in hand, one population arrived idle and the card paid
 * for, nothing blocking it; and where it lies in the hand.
 */
function workerFromTheCity(): { readonly chronicle: Chronicle; readonly index: number } {
  return firstSeed(`opens turn 1 on a ${WORKER} its city can turn a population into`, (seed) => {
    const opened = settledOn(seed);
    if (!idsOf(opened.hand).includes(WORKER)) return undefined;
    const paid = paidFor(arrived(opened, 'player').chronicle, WORKER);
    const playable = inHand(
      paid.chronicle,
      ({ kind, aim, playable }) => kind === 'unit' && aim === 'none' && playable,
    );
    return playable === paid.index ? paid : undefined;
  });
}

/** What the map shows of a unit made of a population of the player's city on its tile. */
type MadeShown = {
  /** How many times its size the badge is drawn, and where its middle stands on the map. */
  pill: { scale: number; x: number } | undefined;
  number: string | undefined;
  /** The middle of the city's tile across, on the map. */
  tile: number | undefined;
  /** How many times its size the unit's marker on the tile is drawn, where it is shown. */
  unit: number | undefined;
  /** Population's glyph on its way: where it stands across the map, its frame, colour and strength. */
  glyph: { x: number; frame: string; colour: number; strength: number } | undefined;
  /** The glint's images shown: each one's texture and tint. */
  glint: { texture: string; tint: number }[] | undefined;
  live: boolean;
};

/** In the page: what the map shows of a unit made of a population on the city's tile of that key. */
function madeIn(key: string): MadeShown {
  const glyphIn = window.glyphIn;
  if (glyphIn === undefined) throw new Error('the page reads no glyph');
  const shown = <T>(name: string): T | undefined =>
    window.readName?.(name)?.standing === true
      ? (window.named?.(name)?.object as T | undefined)
      : undefined;
  const pill = shown<Phaser.GameObjects.Graphics>(`population-${key}`);
  const face = shown<Phaser.GameObjects.Image>(`tile-${key}`);
  const marker = shown<Phaser.GameObjects.Container>(`unit-${key}`);
  const way = shown<Phaser.GameObjects.Layer>(`glyph-to-unit-${key}`);
  const glint = shown<Phaser.GameObjects.Layer>(`unit-made-flourish-${key}`);
  const glyph = way?.list[0] as Phaser.GameObjects.Container | undefined;
  // A glyph to a unit is faded whole through its group's filter camera (`fadeGlyphs`).
  const strength = (way as unknown as { filterCamera: { alpha: number } } | undefined)?.filterCamera
    .alpha;
  return {
    pill: pill === undefined ? undefined : { scale: pill.scale, x: pill.x },
    number: shown<Phaser.GameObjects.Text>(`population-${key}-number`)?.text,
    tile: face?.x,
    unit: marker?.scale,
    glyph:
      glyph === undefined || strength === undefined
        ? undefined
        : {
            x: glyph.x,
            frame: glyphIn(glyph).frame.name,
            colour: glyphIn(glyph).tint,
            strength,
          },
    glint: (glint?.list as Phaser.GameObjects.Image[] | undefined)
      ?.filter(({ visible }) => visible)
      .map(({ texture, tint }) => ({ texture: texture.key, tint })),
    live: window.game?.scene.getScene<ChronicleScene>('ui').playing === false,
  };
}

/** What the map shows of a unit made of a population, read in one question to the page. */
function madeShown(page: Page, key: string): Promise<MadeShown> {
  return page.evaluate(madeIn, key);
}

/** In the page: whether the mark of that name is drawn smaller than `below` of its size. */
function dippedPast({ name, below }: { name: string; below: number }): boolean {
  const read = window.readName?.(name)?.scale;
  return read !== undefined && 'value' in read && read.value < below;
}

/** In the page: whether the unit on the tile of that key is drawn between nothing and its size. */
function unitGrowing(key: string): boolean {
  const marker = window.named?.(`unit-${key}`)?.object as Phaser.GameObjects.Container | undefined;
  return marker?.visible === true && marker.scale > 0 && marker.scale < 1;
}

/** In the page: whether population's glyph on its way to the unit on the tile of that key is gone. */
function glyphGone(key: string): boolean {
  return window.readName?.(`glyph-to-unit-${key}`)?.standing !== true;
}

test('a unit card played from the player’s city dips its badge reading its new number as population’s glyph hops to where the unit enters, then grows the unit under a glint in the build’s pale light, the play-out waiting for the dip, the hop and the growth and never for the glint', async ({
  page,
}) => {
  const problems = watch(page);
  const { chronicle, index } = workerFromTheCity();
  const played = playedAtNothing(chronicle, index);
  const key = tileKey(playerCityTile(chronicle));
  const was = String(chronicle.population);
  const glint = [FLARE_FILE.key, GLINT_FILES[0].key].map((texture) => ({
    texture,
    tint: LOOK.builtLight,
  }));
  expect(played.population).toBe(chronicle.population - 1);
  expect(played.units.filter(({ tile }) => tileKey(tile) === key)).toHaveLength(1);

  onDesignedSpeed(page);
  await page.clock.install();
  await openSaved(page, chronicle);
  const home = await onScreen(page, `hand-${index}`);
  await page.mouse.click(home.x, home.y);
  await rested(page);
  expect(await selected(page, index, home)).toBe(true);
  await heldClock(page);
  await page.mouse.click(home.x, home.y);

  let shown = await madeShown(page, key);
  for (let took = 0; shown.number === was; took += FRAME) {
    expect(shown).toMatchObject({ pill: { scale: 1 }, unit: undefined, glyph: undefined });
    expect(shown.glint).toBeUndefined();
    if (took > 3000) throw new Error('the play never took the population');
    await clockAhead(page, FRAME);
    shown = await madeShown(page, key);
  }

  await framesUntil(page, dippedPast, 'the dip part way', {
    name: `population-${key}`,
    below: (1 + 1 / GROW_SWELL.to) / 2,
  });
  shown = await madeShown(page, key);
  expect(shown.number).toBe(String(played.population));
  expect(shown.pill?.scale).toBeLessThan(1);
  expect(shown).toMatchObject({ unit: undefined, glint: undefined, live: false });
  expect(shown.glyph).toMatchObject({
    frame: glyphFileOf('population'),
    colour: LOOK.population,
  });
  expect(shown.glyph?.strength).toBeGreaterThan(0);
  expect(shown.glyph?.x).toBeLessThan(shown.pill?.x ?? Number.NEGATIVE_INFINITY);
  expect(shown.glyph?.x).toBeGreaterThan(shown.tile ?? Number.POSITIVE_INFINITY);

  await framesUntil(page, unitGrowing, 'the unit growing', key);
  shown = await madeShown(page, key);
  expect(shown.glint).toEqual(glint);
  expect(shown.live).toBe(false);
  expect(shown.glyph?.strength ?? 0).toBeLessThan(1);

  await framesUntil(page, glyphGone, 'the glyph gone', key);
  shown = await madeShown(page, key);
  expect(shown.unit).toBeGreaterThan(0);
  expect(shown.unit).toBeLessThan(1);
  expect(shown.glint).toEqual(glint);

  await framesUntil(page, handLive, 'the hand live');
  shown = await madeShown(page, key);
  expect(shown).toMatchObject({
    pill: { scale: 1 },
    number: String(played.population),
    unit: 1,
    glyph: undefined,
  });
  expect(shown.glint).toEqual(glint);
  expect(await chronicleOf(page)).toEqual(played);

  await clockAhead(page, UNIT_MADE.glint);
  shown = await madeShown(page, key);
  expect(shown).toMatchObject({ pill: { scale: 1 }, unit: 1, glyph: undefined });
  expect(shown.glint).toBeUndefined();
  expect(await chronicleOf(page)).toEqual(played);

  expect(problems).toEqual([]);
});
