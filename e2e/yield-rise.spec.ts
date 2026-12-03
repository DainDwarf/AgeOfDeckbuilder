import { expect, type Page, test } from '@playwright/test';
import type Phaser from 'phaser';
import { CATALOGUE } from '../src/content/catalogue';
import { apply, type Command, outcome } from '../src/rules/chronicle';
import { arrived } from '../src/rules/city';
import { type TileCoords, tileKey } from '../src/rules/map';
import { RESOURCES } from '../src/rules/resources';
import { type Stage, walked } from '../src/rules/stages';
import type { Chronicle } from '../src/rules/state';
import { glyphFileOf } from '../src/ui/cast';
import type { ChronicleScene } from '../src/ui/chronicle-scene';
import { LOOK } from '../src/ui/look';
import { YIELD_RISE, type YieldRise, yieldGlyphsLaid, yieldRiseOf } from '../src/ui/yield-rise';
import {
  admits,
  besideCity,
  claimedAt,
  dragOut,
  idsOf,
  onDesignedSpeed,
  onScreen,
  openSaved,
  stoppedTurn,
  watch,
  workerStepped,
} from './chronicle-screen';

/** The card the worker plays where it stands, which takes the tile's yield into the stock. */
const GATHER = 'gather';

/** Gather played from the hand on the tile. */
function gatheredOn(chronicle: Chronicle, tile: TileCoords): Command {
  const { key } = chronicle.hand[idsOf(chronicle.hand).indexOf(GATHER)];
  return { type: 'play', key, aim: 'tile', tile };
}

/** A yield the rules raise, and the chronicle the stage raising it leaves. */
type Raised = { readonly rise: YieldRise; readonly leaves: Chronicle };

/** Every yield the stages raise, in the order they play. */
function raisedBy(stages: readonly Stage[]): Raised[] {
  return [...walked(stages)].flatMap((stage) => {
    const rise = yieldRiseOf(stage);
    return rise === undefined ? [] : [{ rise, leaves: stage.chronicle }];
  });
}

/** What the page shows of a rise caught: its glyphs, the bar's stocks, and what else stood then. */
type Caught = {
  /** Each glyph rising over the tile: the frame it draws, its colour, and where it stands off the tile's middle. */
  glyphs: { frame: string; colour: number; x: number; y: number }[];
  /** What the bar reads of each stock, in the order it reads them. */
  stocks: string[];
  /** The tiles of those asked about that a yield rises over too. */
  others: string[];
  playing: boolean;
};

/**
 * In the page: once a yield rises over the tile, the play-out over where `settled` asks for it, the
 * map's motions held where they stand and the rise read with what stands beside it; nothing before.
 */
function riseCaught({
  tile,
  others,
  settled,
  stocks,
}: {
  tile: string;
  others: string[];
  settled: boolean;
  stocks: string[];
}): Caught | undefined {
  const scene = window.game?.scene.getScene<ChronicleScene>('ui');
  const rising = (key: string) => window.shownIn?.(`rise-${key}`) ?? [];
  const glyphs = rising(tile) as Phaser.GameObjects.Container[];
  const face = window.named?.(`tile-${tile}`)?.object as Phaser.GameObjects.Image | undefined;
  const glyphIn = window.glyphIn;
  if (scene === undefined || face === undefined || glyphIn === undefined) return undefined;
  if (glyphs.length === 0 || (settled && scene.playing)) return undefined;
  window.game?.scene.getScene('map').tweens.pauseAll();
  return {
    glyphs: glyphs.map((mark) => ({
      frame: glyphIn(mark).frame.name,
      colour: glyphIn(mark).tint,
      x: mark.x - face.x,
      y: mark.y - face.y,
    })),
    stocks: stocks.map(
      (name) => (window.named?.(name)?.object as Phaser.GameObjects.Text | undefined)?.text ?? '',
    ),
    others: others.filter((key) => rising(key).length > 0),
    playing: scene.playing,
  };
}

/** The map's motions let go again, at the speed handed where its clock was held. */
async function resumed(page: Page, speed?: number): Promise<void> {
  await page.evaluate((scale) => {
    const { tweens } = window.game?.scene.getScene('map') ?? {};
    if (tweens === undefined) throw new Error('the map is not on the chronicle screen');
    if (scale !== undefined) tweens.timeScale = scale;
    tweens.resumeAll();
  }, speed);
}

/** The map's clock held, every motion of it standing from its first frame; the speed it ran at. */
function mapHeld(page: Page): Promise<number> {
  return page.evaluate(() => {
    const { tweens } = window.game?.scene.getScene('map') ?? {};
    if (tweens === undefined) throw new Error('the map is not on the chronicle screen');
    const speed = tweens.timeScale;
    tweens.timeScale = 0;
    return speed;
  });
}

/**
 * The glyphs of a rise as the page should show them caught: one to each point, the resource's own
 * glyph in its colour, laid on the tile's middle as its yield glyphs are and risen no further than
 * the rise's lift.
 */
function expectRising(caught: Caught, { owed }: YieldRise): void {
  const { places } = yieldGlyphsLaid(owed.length, YIELD_RISE.glyph);
  expect(caught.glyphs.map(({ frame, colour }) => ({ frame, colour }))).toEqual(
    owed.map((resource) => ({ frame: glyphFileOf(resource), colour: LOOK.reading[resource] })),
  );
  caught.glyphs.forEach(({ x, y }, at) => {
    expect(x).toBeCloseTo(places[at].x, 3);
    expect(y).toBeLessThanOrEqual(places[at].y + 1e-3);
    expect(y).toBeGreaterThanOrEqual(places[at].y - YIELD_RISE.lift - 1e-3);
  });
}

/** The names the bar reads its stocks under, in the order it reads them. */
const STOCKS = RESOURCES.map((resource) => `reading-${resource}-value`);

test('at an end of turn the first tile’s yield rises over it, the bar reading that tile’s points and not yet the next tile’s', async ({
  page,
}) => {
  const problems = watch(page);
  const {
    found: { chronicle, raised },
  } = besideCity(
    'claims a tile beside its city and works it, it and the city’s own yielding to the stock at income',
    (tile, settled) => {
      const claimed = claimedAt(settled, tile);
      if (claimed === undefined) return undefined;
      const peopled = arrived(claimed, 'player').chronicle;
      const worked = outcome(apply(CATALOGUE, peopled, { type: 'assign', tile }));
      const raised = raisedBy(apply(CATALOGUE, worked, { type: 'end-turn' }));
      return raised.length === 2 ? { chronicle: worked, raised } : undefined;
    },
  );
  const [first, second] = raised;
  const [tile, next] = [first.rise.tile, second.rise.tile].map(tileKey);
  onDesignedSpeed(page);

  await openSaved(page, chronicle);

  // A slow runner's frame can outlast the gap between two tiles: with the map's clock held, the
  // play-out stands on the first tile's gap however long the frames run. It holds only while the end
  // of turn waits on no map motion before its income, or the play-out stands there instead.
  const speed = await mapHeld(page);
  const caught = page.waitForFunction(riseCaught, {
    tile,
    others: [next],
    settled: false,
    stocks: STOCKS,
  });
  const ended = stoppedTurn(page);
  const seen = await (await caught).jsonValue();
  if (seen === undefined) throw new Error('waitForFunction resolved on no answer');
  await resumed(page, speed);
  await ended;

  expectRising(seen, first.rise);
  expect(seen.stocks).toEqual(
    RESOURCES.map((resource) => String(first.leaves.resources[resource])),
  );
  expect(seen.others).toEqual([]);

  expect(problems).toEqual([]);
});

test('a card that takes a tile’s yield leaves it rising over the tile once its play has played out, the hand live under it', async ({
  page,
}) => {
  const problems = watch(page);
  const step = workerStepped(
    'steps its first worker off the city onto a tile gather admits and takes a yield from',
    (stepped, tile) =>
      admits(stepped, idsOf(stepped.hand).indexOf(GATHER), tile) &&
      raisedBy(apply(CATALOGUE, stepped, gatheredOn(stepped, tile))).length === 1,
  );
  const index = idsOf(step.stepped.hand).indexOf(GATHER);
  const stages = apply(CATALOGUE, step.stepped, gatheredOn(step.stepped, step.tile));
  const [gathered] = raisedBy(stages);
  const key = tileKey(step.tile);
  expect(gathered.rise.tile).toEqual(step.tile);
  onDesignedSpeed(page);

  await openSaved(page, step.stepped);
  await dragOut(page, index);

  const caught = page.waitForFunction(riseCaught, {
    tile: key,
    others: [],
    settled: true,
    stocks: STOCKS,
  });
  const aimedAt = await onScreen(page, `tile-${key}`);
  await page.mouse.click(aimedAt.x, aimedAt.y);
  const seen = await (await caught).jsonValue();
  if (seen === undefined) throw new Error('waitForFunction resolved on no answer');
  const stood = await page.evaluate(
    () => window.game?.scene.getScene<ChronicleScene>('ui').chronicle,
  );
  await resumed(page);

  expectRising(seen, gathered.rise);
  expect(seen.playing).toBe(false);
  expect(stood).toEqual(outcome(stages));

  expect(problems).toEqual([]);
});
