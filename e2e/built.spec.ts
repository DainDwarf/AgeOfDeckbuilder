import { expect, type JSHandle, type Page, test } from '@playwright/test';
import type Phaser from 'phaser';
import { CATALOGUE } from '../src/content/catalogue';
import type { Campaign } from '../src/rules/campaign';
import { built } from '../src/rules/cards';
import { ageOf } from '../src/rules/catalogue';
import { apply, outcome } from '../src/rules/chronicle';
import { type TileCoords, tileAt, tileKey } from '../src/rules/map';
import { buildingKind } from '../src/rules/map-kinds';
import { chartedAt } from '../src/rules/sight';
import { type Chronicle, cityOn } from '../src/rules/state';
import type { Point } from '../src/ui/border-loops';
import { BUILT_STAMP, PUFFS } from '../src/ui/built-flourish';
import type { ChronicleScene } from '../src/ui/chronicle-scene';
import { FLOURISH } from '../src/ui/flourish';
import { TILE_WIDTH } from '../src/ui/marks';
import {
  admittedBeside,
  aimed,
  campaignWith,
  chartedBy,
  chronicleOf,
  clockAhead,
  dragOut,
  framesUntil,
  handLive,
  heldClock,
  herdDealt,
  onDesignedSpeed,
  openSaved,
  paidOnDeer,
  playedOn,
  TRAPPING,
  take,
  tileOnScreen,
  watch,
} from './chronicle-screen';

/** The card that builds the farm. */
const FARM = 'farm';

/** What a build on a tile is read by: the name its stamped mark stands under, the tile's key, and the dust's puffs. */
type Reading = { readonly mark: string; readonly key: string; readonly puffs: readonly string[] };

/**
 * What the map shows of a build on a tile, in one question: its stamped mark's size, strength and
 * frames, nothing where it is not shown; whether the hand is dead; the tile's middle; and its
 * flourish, the places of the dust's puffs and the frames the light copies, nothing where none shows.
 */
type BuildShown = {
  readonly mark: { scale: number; alpha: number; frames: string[] } | undefined;
  readonly dead: boolean;
  readonly middle: Point;
  readonly flourish: { dust: Point[]; light: string[] } | undefined;
};

/** In the page: what the map shows of the build `reading` names. */
function buildShown({ mark, key, puffs }: Reading): BuildShown {
  type Shown = Phaser.GameObjects.Image | Phaser.GameObjects.Container;
  const stamped = window.named?.(mark)?.object as Shown | undefined;
  const framesOf = (object: Shown): string[] =>
    object.type === 'Container'
      ? ((object as Phaser.GameObjects.Container).list as Phaser.GameObjects.Image[])
          .filter(({ visible }) => visible)
          .map(({ frame }) => frame.name)
      : [(object as Phaser.GameObjects.Image).frame.name];
  const face = window.named?.(`tile-${key}`)?.object as Phaser.GameObjects.Image | undefined;
  if (face === undefined) throw new Error(`the map draws no tile ${key}`);
  const layer = (window.shownIn?.('flourishes') ?? []).find(
    ({ name }) => name === `built-flourish-${key}`,
  ) as Phaser.GameObjects.Layer | undefined;
  const shown = (layer?.list ?? []).filter(
    (child) => (child as Phaser.GameObjects.Image).visible,
  ) as Phaser.GameObjects.Image[];
  const dust = shown.filter(({ texture }) => puffs.includes(texture.key));
  return {
    mark:
      stamped?.visible === true
        ? { scale: stamped.scale, alpha: stamped.alpha, frames: framesOf(stamped) }
        : undefined,
    dead: window.game?.scene.getScene<ChronicleScene>('ui').playing === true,
    middle: { x: face.x, y: face.y },
    flourish:
      layer === undefined
        ? undefined
        : {
            dust: dust.map(({ x, y }) => ({ x, y })),
            light: shown.filter((image) => !dust.includes(image)).map(({ frame }) => frame.name),
          },
  };
}

/** In the page: whether the build's mark stands, still coming out of see-through. */
function comingIn(reading: Reading): boolean {
  const object = window.named?.(reading.mark)?.object as Phaser.GameObjects.Image | undefined;
  return object?.visible === true && object.alpha < 1;
}

/**
 * The card at that place in the hand dragged out and aimed on a page opened on the chronicle on the
 * designed speed and its clock, the clock held, and the card played by a left click on the tile.
 */
async function playedOnHeldClock(
  page: Page,
  { chronicle, index, tile }: { chronicle: Chronicle; index: number; tile: TileCoords },
  campaign: Campaign,
): Promise<void> {
  onDesignedSpeed(page);
  await page.clock.install();
  await openSaved(page, chronicle, campaign);
  await dragOut(page, index);
  await aimed(page);
  const at = await tileOnScreen(page, tile);
  await heldClock(page);
  await page.mouse.click(at.x, at.y);
}

/** That the flourish of a build stands over its tile: every puff of its dust, and its light on the stamped mark's own shape. */
function flourishStanding(shown: BuildShown): void {
  const { flourish, mark, middle } = shown;
  expect(flourish?.dust).toHaveLength(PUFFS.length);
  for (const puff of flourish?.dust ?? []) {
    expect(Math.hypot(puff.x - middle.x, puff.y - middle.y)).toBeLessThan(TILE_WIDTH);
  }
  expect([...(flourish?.light ?? [])].sort()).toEqual([...(mark?.frames ?? [])].sort());
  expect(flourish?.light.length).toBeGreaterThan(0);
}

test('a building played through a worker lands larger than it stands with the hand dead, stands at rest once its stamp has passed with the hand live under its flourish, the dust over its tile and its own shape lit, and the flourish is gone once its length has passed', async ({
  page,
}) => {
  const problems = watch(page);
  const campaign = campaignWith([FARM]);
  const paid = admittedBeside(FARM, campaign);
  const played = playedOn(paid.chronicle, paid.index, paid.tile);
  const key = tileKey(paid.tile);
  const reading: Reading = { mark: `building-pieces-${key}`, key, puffs: PUFFS };

  await playedOnHeldClock(page, paid, campaign);
  await framesUntil(page, comingIn, 'the stamp', reading);
  const landing = await page.evaluate(buildShown, reading);
  expect(landing.mark?.scale).toBeGreaterThan(1);
  expect(landing.dead).toBe(true);

  await clockAhead(page, BUILT_STAMP);
  await framesUntil(page, handLive, 'the hand live');
  const landed = await page.evaluate(buildShown, reading);
  expect(await chronicleOf(page)).toEqual(played);
  expect(landed.mark).toMatchObject({ scale: 1, alpha: 1 });
  flourishStanding(landed);

  await clockAhead(page, FLOURISH.length);
  expect((await page.evaluate(buildShown, reading)).flourish).toBeUndefined();

  expect(problems).toEqual([]);
});

test('an improvement played through a worker shows what it lays on the ground larger than at rest partway through its stamp, and its flourish over the tile once it lands, its own shape lit', async ({
  page,
}) => {
  const problems = watch(page);
  const campaign = campaignWith([TRAPPING]);
  const paid = paidOnDeer(TRAPPING, [], campaign);
  const placed = playedOn(paid.chronicle, paid.index, paid.tile);
  const key = tileKey(paid.tile);
  const reading: Reading = {
    mark: `improvement-painting-${TRAPPING}-alone-${key}`,
    key,
    puffs: PUFFS,
  };

  await playedOnHeldClock(page, paid, campaign);
  await framesUntil(page, comingIn, 'the stamp', reading);
  const landing = await page.evaluate(buildShown, reading);
  expect(landing.dead).toBe(true);

  await clockAhead(page, BUILT_STAMP);
  await framesUntil(page, handLive, 'the hand live');
  const landed = await page.evaluate(buildShown, reading);
  expect(await chronicleOf(page)).toEqual(placed);
  expect(landed.mark?.alpha).toBe(1);
  expect(landing.mark?.scale).toBeGreaterThan(landed.mark?.scale ?? Infinity);
  flourishStanding(landed);

  expect(problems).toEqual([]);
});

/** Each frame the map draws from here: whether a build's flourish shows, and how large the building on the tile of that key stands, where it is shown. */
type Watched = { flourish: boolean; scale: number | undefined }[];

/** What the map shows of builds at each of its frames from here on, kept in the page. */
function buildsWatched(page: Page, key: string): Promise<JSHandle<Watched>> {
  return page.evaluateHandle((watched) => {
    const seen: Watched = [];
    const map = window.game?.scene.getScene('map');
    if (map === undefined) throw new Error('no chronicle screen stands');
    map.events.on('postupdate', () => {
      const flourish = (window.shownIn?.('flourishes') ?? []).some(({ name }) =>
        name.startsWith('built-flourish-'),
      );
      const building = window.named?.(`building-pieces-${watched}`)?.object as
        | Phaser.GameObjects.Container
        | undefined;
      seen.push({ flourish, scale: building?.visible === true ? building.scale : undefined });
    });
    return seen;
  }, key);
}

/**
 * `herdDealt`'s chronicle stopped on the herd, the tile follow-it charts charted in fog and the age's
 * camp built on it out of sight after: the chronicle, where follow-it stands in the deal, and the tile.
 */
function campSeenLater(): { dealt: Chronicle; at: number; tile: TileCoords } {
  const { before, at, tile } = herdDealt();
  const dealt = outcome(apply(CATALOGUE, before, { type: 'end-turn' }));
  const { building } = ageOf(CATALOGUE, dealt.age).camp;
  const ground = tileAt(dealt.tiles, tile);
  if (
    ground === undefined ||
    ground.building !== undefined ||
    cityOn(dealt, tile) !== undefined ||
    !buildingKind(CATALOGUE, building).terrains.includes(ground.terrain)
  ) {
    throw new Error(`the tile follow-it charts takes no ${building}`);
  }
  const seenLater = built(CATALOGUE, chartedAt(CATALOGUE, dealt, tile), tile, building).chronicle;
  const charts = chartedBy(seenLater, at);
  if (charts === undefined || tileKey(charts) !== tileKey(tile)) {
    throw new Error('follow-it charts another tile once the camp stands');
  }
  return { dealt: seenLater, at, tile };
}

test('a building the map comes to draw on a tile charted, built there out of sight, grows onto it as any mark of a tile comes, and no flourish plays', async ({
  page,
}) => {
  const problems = watch(page);
  const { dealt, at, tile } = campSeenLater();
  onDesignedSpeed(page);

  await openSaved(page, dealt);
  const watched = await buildsWatched(page, tileKey(tile));
  await take(page, at);

  const frames = await watched.jsonValue();
  expect(frames.some(({ scale }) => scale !== undefined && scale > 0 && scale < 1)).toBe(true);
  expect(frames.some(({ flourish }) => flourish)).toBe(false);
  expect(frames.at(-1)?.scale).toBe(1);

  expect(problems).toEqual([]);
});
