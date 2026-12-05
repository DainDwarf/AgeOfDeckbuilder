import { expect, type JSHandle, type Page, test } from '@playwright/test';
import type Phaser from 'phaser';
import { CATALOGUE } from '../src/content/catalogue';
import { aimOf } from '../src/rules/cards';
import { unitKind } from '../src/rules/catalogue';
import { apply, outcome } from '../src/rules/chronicle';
import { arrived, claimable } from '../src/rules/city';
import {
  type Corner,
  cornerKey,
  cornersOf,
  discAround,
  type TileCoords,
  tileKey,
} from '../src/rules/map';
import { charted, inSight } from '../src/rules/sight';
import { type Change, type Stage, walked } from '../src/rules/stages';
import { assignedTo, type Chronicle, holderOf } from '../src/rules/state';
import { ANIMATION_SPEEDS } from '../src/ui/animation-speed';
import { BORDER_FLOURISH } from '../src/ui/border-flourish';
import type { Point } from '../src/ui/border-loops';
import type { ChronicleScene } from '../src/ui/chronicle-scene';
import { LOOK } from '../src/ui/look';
import { PAINTING_CHANGE } from '../src/ui/map-walk';
import { cornerOnLattice, latticeAt } from '../src/ui/marks';
import {
  type BorderStroke,
  barReadingOn,
  borderColours,
  borderStretches,
  borderStrokes,
  borderStrokesShown,
  borderWhole,
  chronicleOf,
  cityModeChanged,
  claimedAt,
  claimMarked,
  click,
  clockAhead,
  cultureGained,
  dragOut,
  endedTurn,
  type FlourishShown,
  FRAME,
  firstSeed,
  flourishesShown,
  flourishing,
  freeFor,
  heldClock,
  idsOf,
  inCityMode,
  mapOrder,
  neutralCampaign,
  noFlourish,
  onDesignedSpeed,
  openSaved,
  playedOut,
  playerCityTile,
  playing,
  readings,
  ringedTile,
  settledOn,
  stoppedTurn,
  tileOnScreen,
  unitEntered,
  WARRIOR,
  watch,
  withOnTop,
  wornAsDrawn,
  yieldShown,
} from './chronicle-screen';

/** In the page: whether a line of the map's borders stands partly faded, neither gone nor whole. */
function partlyGivenWay(): boolean {
  return (window.shownIn?.('border') ?? []).some((object) => {
    const { alpha } = object as Phaser.GameObjects.Graphics;
    return object.type === 'Graphics' && alpha > 0 && alpha < 1;
  });
}

/** In the page: whether a flourish the map shows has a glint shown. */
function glinting(): boolean {
  return (window.flourishesShown?.() ?? []).some(({ glints }) => glints.length > 0);
}

/** In the page: whether the selection's rim shows, on the face of the tile of that key. */
function rimOn(key: string): boolean {
  const [band] = (window.shownIn?.('selected') ?? []) as Phaser.GameObjects.Image[];
  const face = window.named?.(`tile-${key}`)?.object as Phaser.GameObjects.Image | undefined;
  return band !== undefined && face !== undefined && band.x === face.x && band.y === face.y;
}

/** The corner of a tile standing nearest a point about the tile's middle. */
function cornerNearest(tile: TileCoords, at: Point): Corner {
  const middle = latticeAt(tile);
  const off = (corner: Corner): number => {
    const { x, y } = cornerOnLattice(corner);
    return Math.hypot(x - middle.x - at.x, y - middle.y - at.y);
  };
  return cornersOf(tile).reduce((nearest, corner) =>
    off(corner) < off(nearest) ? corner : nearest,
  );
}

/** Whether a flourish shows on the tile in that colour alone. */
function flourishOn(
  flourishes: readonly FlourishShown[],
  tile: TileCoords,
  colour: number,
): boolean {
  return flourishes.some(
    (shown) =>
      shown.tile === tileKey(tile) && shown.colours.length === 1 && shown.colours[0] === colour,
  );
}

/**
 * The page's clock moved on a frame at a time until `done` answers in the page, the chronicle screen
 * drawing a frame at each; how long that took.
 */
async function framesUntil(page: Page, done: () => boolean, what: string): Promise<number> {
  let took = 0;
  while (!(await page.evaluate(done))) {
    if (took > 3000) throw new Error(`${what} never came`);
    await clockAhead(page, FRAME);
    took += FRAME;
  }
  return took;
}

/** The chronicle opened on the page's clock, its border read whole, and the clock held there. */
async function openedOnHeldClock(page: Page, chronicle: Chronicle): Promise<BorderStroke[]> {
  await page.clock.install();
  await openSaved(page, chronicle);
  const wore = await borderStrokes(page);
  await heldClock(page);
  return wore;
}

/** The claim aimed by a press on culture, city mode come in, and the tile claimed by a left click on it. */
async function claimedOnScreen(page: Page, tile: TileCoords): Promise<void> {
  await click(page, 'reading-culture');
  await framesUntil(page, cityModeChanged, 'city mode');
  expect(await claimMarked(page)).toContain(tileKey(tile));
  const at = await tileOnScreen(page, tile);
  await page.mouse.click(at.x, at.y);
}

/** Seed 1's turn 1, the city settled, with a claim's culture gained and charted as a command is. */
function culturePaid(chronicle = settledOn(1)): Chronicle {
  return charted(CATALOGUE, cultureGained(chronicle));
}

/** The first tile the city may claim, in the order the rules list them. */
function firstClaim(chronicle: Chronicle): TileCoords {
  const [tile] = claimable(CATALOGUE, chronicle, 'player');
  if (tile === undefined)
    throw new Error(`turn ${chronicle.turn} holds no tile the city may claim`);
  return tile;
}

/** A stroke by what it draws, whatever its strength. */
function strokeKey({ colour, width, points }: BorderStroke): string {
  return JSON.stringify({ colour, width, points });
}

test('a claim in city mode lands at once, the tile held, selected and read, while the border gives way: the stretches it takes and gives up partly faded, every other whole, and the border ending as the rules draw it', async ({
  page,
}) => {
  const problems = watch(page);
  const paid = culturePaid();
  const tile = firstClaim(paid);
  const claimed = outcome(apply(CATALOGUE, paid, { type: 'claim', tile }));
  expect(claimed.held).toContainEqual(tile);
  onDesignedSpeed(page);

  const wore = await openedOnHeldClock(page, paid);
  await claimedOnScreen(page, tile);
  await framesUntil(page, partlyGivenWay, 'the border giving way');

  const shown = await borderStrokesShown(page);
  const read = await readings(page, ['reading-culture-value', 'assigned']);
  expect(await playing(page)).toBe(false);
  expect(await chronicleOf(page)).toEqual(claimed);
  expect(await ringedTile(page)).toBe(tileKey(tile));
  expect(read('reading-culture-value').text).toBe(barReadingOn(claimed, 'culture'));
  expect(read('assigned').count).toBe(claimed.assigned.length);

  await framesUntil(page, borderWhole, 'the border standing whole');
  const takes = await borderStrokes(page);
  expect(await borderColours(page)).toEqual(borderStretches(wornAsDrawn(claimed)));

  const [before, after] = [wore, takes].map((strokes) => new Set(strokes.map(strokeKey)));
  expect(new Set(shown.map(strokeKey))).toEqual(new Set([...before, ...after]));
  const standing = shown.filter(
    (stroke) => before.has(strokeKey(stroke)) && after.has(strokeKey(stroke)),
  );
  const coming = shown.filter((stroke) => !before.has(strokeKey(stroke)));
  const going = shown.filter((stroke) => !after.has(strokeKey(stroke)));
  expect(standing.length).toBeGreaterThan(0);
  expect(coming.length).toBeGreaterThan(0);
  expect(going.length).toBeGreaterThan(0);
  expect(standing.every(({ strength }) => strength === 1)).toBe(true);
  const [{ strength: share }] = coming;
  expect(share).toBeGreaterThan(0);
  expect(share).toBeLessThan(1);
  expect(coming.every(({ strength }) => strength === share)).toBe(true);
  for (const { strength } of going) expect(strength).toBeCloseTo(1 - share, 6);

  expect(problems).toEqual([]);
});

test('a claim in city mode lights the tile claimed in the player’s border’s colour over the yield glyphs it wears, its first glints either side of a corner it shares with a tile the city held; the tile, selected at once, wears its rim once the flourish has ended', async ({
  page,
}) => {
  const problems = watch(page);
  const paid = culturePaid();
  const tile = firstClaim(paid);
  const key = tileKey(tile);
  onDesignedSpeed(page);

  await openedOnHeldClock(page, paid);
  await claimedOnScreen(page, tile);
  await framesUntil(page, glinting, 'the first glints');

  const shown = await flourishesShown(page);
  expect(flourishOn(shown, tile, LOOK.civilization)).toBe(true);
  expect(shown).toHaveLength(1);
  const [one, other] = shown[0].glints;
  expect(shown[0].glints).toHaveLength(2);
  const corner = cornerNearest(tile, { x: (one.x + other.x) / 2, y: (one.y + other.y) / 2 });
  expect(paid.held.some((held) => cornersOf(held).map(cornerKey).includes(cornerKey(corner)))).toBe(
    true,
  );
  expect((await yieldShown(page)).patched).toContain(key);
  const groups = (await mapOrder(page, [])).groups.map(({ name }) => name);
  expect(groups.indexOf('flourishes')).toBeGreaterThan(groups.indexOf('yields'));
  expect(await ringedTile(page)).toBe(key);
  expect(await page.evaluate(rimOn, key)).toBe(false);

  await framesUntil(page, noFlourish, 'the flourish ending');
  expect(await ringedTile(page)).toBe(key);
  expect(await page.evaluate(rimOn, key)).toBe(true);

  expect(problems).toEqual([]);
});

test('a press on another tile while the claimed tile’s flourish plays selects that tile with its rim at once, and the claimed tile’s rim never comes', async ({
  page,
}) => {
  const problems = watch(page);
  const paid = culturePaid();
  const tile = firstClaim(paid);
  const city = tileKey(playerCityTile(paid));
  onDesignedSpeed(page);

  await openedOnHeldClock(page, paid);
  await claimedOnScreen(page, tile);
  await framesUntil(page, flourishing, 'the flourish');
  const at = await tileOnScreen(page, playerCityTile(paid));
  await page.mouse.click(at.x, at.y);
  await clockAhead(page, FRAME);
  expect(await page.evaluate(flourishing)).toBe(true);
  expect(await ringedTile(page)).toBe(city);
  expect(await page.evaluate(rimOn, city)).toBe(true);

  await framesUntil(page, noFlourish, 'the flourish ending');
  await clockAhead(page, FRAME);
  expect(await ringedTile(page)).toBe(city);
  expect(await page.evaluate(rimOn, city)).toBe(true);

  expect(problems).toEqual([]);
});

test('a population assigned while the border gives way and the claimed tile’s flourish plays is assigned at once, and both go on', async ({
  page,
}) => {
  const problems = watch(page);
  const bare = settledOn(1);
  const first = firstClaim(culturePaid(bare));
  const once = claimedAt(bare, first);
  if (once === undefined) throw new Error('seed 1 claims no tile on its turn 1');
  expect(assignedTo(once, first)).toBe(false);
  const peopled = arrived(arrived(once, 'player').chronicle, 'player').chronicle;
  const paid = culturePaid(peopled);
  const tile = firstClaim(paid);
  const claimed = outcome(apply(CATALOGUE, paid, { type: 'claim', tile }));
  const assigned = outcome(apply(CATALOGUE, claimed, { type: 'assign', tile: first }));
  expect(assignedTo(assigned, first)).toBe(true);
  onDesignedSpeed(page);

  await openedOnHeldClock(page, paid);
  await claimedOnScreen(page, tile);
  await framesUntil(page, partlyGivenWay, 'the border giving way');

  const at = await tileOnScreen(page, first);
  await page.mouse.click(at.x, at.y);
  await clockAhead(page, FRAME);
  await page.mouse.click(at.x, at.y);
  await clockAhead(page, FRAME);
  expect(await chronicleOf(page)).toEqual(assigned);
  expect(await page.evaluate(partlyGivenWay)).toBe(true);
  expect(flourishOn(await flourishesShown(page), tile, LOOK.civilization)).toBe(true);

  await framesUntil(page, borderWhole, 'the border standing whole');
  expect(await borderColours(page)).toEqual(borderStretches(wornAsDrawn(assigned)));

  expect(problems).toEqual([]);
});

for (const speed of [ANIMATION_SPEEDS[0], ANIMATION_SPEEDS[ANIMATION_SPEEDS.length - 1]]) {
  test(`at ×${speed}, the border gives way over a tile’s painting change and the claimed tile’s flourish plays over its own length, both at that speed, the tile’s rim coming as the flourish ends`, async ({
    page,
  }) => {
    const problems = watch(page);
    const paid = culturePaid();
    const tile = firstClaim(paid);
    if (speed === ANIMATION_SPEEDS[0]) onDesignedSpeed(page);

    await openedOnHeldClock(page, paid);
    await claimedOnScreen(page, tile);
    const took = await framesUntil(page, borderWhole, 'the border standing whole');
    expect(took).toBeGreaterThanOrEqual(PAINTING_CHANGE / speed - 2 * FRAME);
    expect(took).toBeLessThanOrEqual(PAINTING_CHANGE / speed + 2 * FRAME);

    expect(await page.evaluate(rimOn, tileKey(tile))).toBe(false);
    const flourished = took + (await framesUntil(page, noFlourish, 'the flourish ending'));
    expect(flourished).toBeGreaterThanOrEqual(BORDER_FLOURISH.length / speed - 2 * FRAME);
    expect(flourished).toBeLessThanOrEqual(BORDER_FLOURISH.length / speed + 2 * FRAME);
    expect(await page.evaluate(rimOn, tileKey(tile))).toBe(true);

    expect(problems).toEqual([]);
  });
}

/** Whether a stage is a tile taken into the border of `whose`. */
function takenBy(
  stage: Stage,
  whose: 'player' | 'neutral',
): stage is Change & { tile: TileCoords } {
  return (
    stage.kind === 'change' &&
    stage.name === 'held' &&
    holderOf(stage.chronicle, stage.tile) === whose
  );
}

/**
 * The first seed's chronicle, the city settled bare, with the card of the catalogue that takes the
 * tile it is played at into the player's border on top of its draw pile and its turn ended, drawing
 * it; where the card lies in the hand, the tile it is played at, and the chronicle the play leaves.
 */
function takingCardDrawn(): {
  chronicle: Chronicle;
  index: number;
  tile: TileCoords;
  played: Chronicle;
} {
  return firstSeed(
    'draws the card that takes a tile into the border, playable at a tile',
    (seed) => {
      const settled = settledOn(seed);
      const tile = firstClaim(settled);
      const card = Object.entries(CATALOGUE.cards).find(([, content]) => {
        const aim = aimOf(content);
        return (
          aim.aim === 'tile' &&
          aim.effect(CATALOGUE, settled, tile).stages.some((stage) => takenBy(stage, 'player'))
        );
      });
      if (card === undefined)
        throw new Error('no card of the catalogue takes a tile into the border');
      const chronicle = endedTurn(withOnTop(settled, [card[0]]));
      const index = idsOf(chronicle.hand).indexOf(card[0]);
      if (index === -1) return undefined;
      const { key } = chronicle.hand[index];
      for (const at of claimable(CATALOGUE, chronicle, 'player')) {
        const stages = apply(CATALOGUE, chronicle, { type: 'play', key, aim: 'tile', tile: at });
        if ([...walked(stages)].some((stage) => takenBy(stage, 'player'))) {
          return { chronicle, index, tile: at, played: outcome(stages) };
        }
      }
      return undefined;
    },
  );
}

/**
 * Each frame the map draws from here: whether its border gave way, the flourishes it showed, and
 * whether a play-out was running.
 */
type Watched = { givingWay: boolean; flourishes: FlourishShown[]; playing: boolean }[];

/** What the map shows of its border and its flourishes at each of its frames from here on, kept in the page. */
function borderWatched(page: Page): Promise<JSHandle<Watched>> {
  return page.evaluateHandle(() => {
    const seen: Watched = [];
    const map = window.game?.scene.getScene('map');
    const ui = window.game?.scene.getScene<ChronicleScene>('ui');
    if (map === undefined || ui === undefined) throw new Error('no chronicle screen stands');
    map.events.on('postupdate', () => {
      const lines = window.shownIn?.('border') ?? [];
      const givingWay = lines.some(
        (object) => object.type === 'Graphics' && (object as Phaser.GameObjects.Graphics).alpha < 1,
      );
      seen.push({ givingWay, flourishes: window.flourishesShown?.() ?? [], playing: ui.playing });
    });
    return seen;
  });
}

test('a card that takes a tile into the border plays it with city mode off, the tile lit in the player’s border’s colour and nothing selected, and the border ends as the rules draw it', async ({
  page,
}) => {
  const problems = watch(page);
  const { chronicle, index, tile, played } = takingCardDrawn();
  onDesignedSpeed(page);

  await openSaved(page, chronicle);
  const watched = await borderWatched(page);
  await dragOut(page, index);
  const at = await tileOnScreen(page, tile);
  await page.mouse.click(at.x, at.y);
  await playedOut(page);

  expect(await chronicleOf(page)).toEqual(played);
  expect(await borderColours(page)).toEqual(borderStretches(wornAsDrawn(played)));
  const frames = await watched.jsonValue();
  expect(frames.some(({ givingWay }) => givingWay)).toBe(true);
  expect(frames.some(({ flourishes }) => flourishOn(flourishes, tile, LOOK.civilization))).toBe(
    true,
  );
  expect(await ringedTile(page)).toBeUndefined();
  expect(await inCityMode(page)).toBe(false);

  expect(problems).toEqual([]);
});

const CAMPAIGN = neutralCampaign();

/** The first tile the neutral's city takes into its border on the end of this chronicle's turn, as the stage that takes it. */
function neutralTaking(chronicle: Chronicle): (Change & { tile: TileCoords }) | undefined {
  return [...walked(apply(CATALOGUE, chronicle, { type: 'end-turn' }))].find(
    (stage): stage is Change & { tile: TileCoords } => takenBy(stage, 'neutral'),
  );
}

/** Whether the map draws a stage's tile in sight, as it stands before the stage or as the stage leaves it. */
function seenAcross({ before, chronicle, tile }: Change & { tile: TileCoords }): boolean {
  const key = tileKey(tile);
  return inSight(CATALOGUE, before).has(key) || inSight(CATALOGUE, chronicle).has(key);
}

/**
 * The first seed's turn on the campaign reaching the neutral, its turns ended, whose end of turn the
 * neutral's city takes a tile out of sight on; and that turn with a warrior of the player's entered
 * near the tile, which it then takes in sight.
 */
function beforeTheNeutralTakes(): { unseen: Chronicle; seen: Chronicle } {
  const stats = unitKind(CATALOGUE, WARRIOR);
  return firstSeed('takes a tile into the neutral’s border by turn 10, out of sight', (seed) => {
    let chronicle = settledOn(seed, [], CAMPAIGN);
    while (chronicle.turn <= 10 && chronicle.ending === undefined) {
      const taking = neutralTaking(chronicle);
      if (taking === undefined) {
        chronicle = endedTurn(chronicle);
        continue;
      }
      if (seenAcross(taking)) return undefined;
      for (const near of discAround(taking.tile, 2)) {
        if (!freeFor(chronicle, stats, near)) continue;
        const seen = unitEntered(chronicle, { type: WARRIOR, faction: 'player', tile: near });
        const again = neutralTaking(seen);
        if (again !== undefined && seenAcross(again)) return { unseen: chronicle, seen };
      }
      return undefined;
    }
    return undefined;
  });
}

test('the neutral’s city taking a tile in sight makes its border give way and lights the tile in the neutral’s colour while the end of turn goes on', async ({
  page,
}) => {
  const problems = watch(page);
  const { seen } = beforeTheNeutralTakes();
  const taking = neutralTaking(seen);
  if (taking === undefined) throw new Error('the neutral’s city takes no tile on this end of turn');
  onDesignedSpeed(page);

  await openSaved(page, seen, CAMPAIGN);
  const watched = await borderWatched(page);
  await stoppedTurn(page);

  const frames = await watched.jsonValue();
  expect(frames.some(({ givingWay, playing }) => givingWay && playing)).toBe(true);
  expect(
    frames.some(
      ({ flourishes, playing }) => playing && flourishOn(flourishes, taking.tile, LOOK.neutral),
    ),
  ).toBe(true);

  expect(problems).toEqual([]);
});

test('the neutral’s city taking a tile out of sight gives no border way and lights nothing', async ({
  page,
}) => {
  const problems = watch(page);
  const { unseen } = beforeTheNeutralTakes();
  onDesignedSpeed(page);

  await openSaved(page, unseen, CAMPAIGN);
  const watched = await borderWatched(page);
  await stoppedTurn(page);

  const frames = await watched.jsonValue();
  expect(frames.length).toBeGreaterThan(0);
  expect(frames.some(({ givingWay }) => givingWay)).toBe(false);
  expect(frames.some(({ flourishes }) => flourishes.length > 0)).toBe(false);

  expect(problems).toEqual([]);
});
