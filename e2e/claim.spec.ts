import { expect, type JSHandle, type Page, test } from '@playwright/test';
import type Phaser from 'phaser';
import { CATALOGUE } from '../src/content/catalogue';
import { aimOf } from '../src/rules/cards';
import { apply, outcome } from '../src/rules/chronicle';
import { arrived, claimable } from '../src/rules/city';
import { type TileCoords, tileKey } from '../src/rules/map';
import { charted, inSight } from '../src/rules/sight';
import { type Change, type Stage, walked } from '../src/rules/stages';
import { assignedTo, type Chronicle, holderOf } from '../src/rules/state';
import { LOOK } from '../src/ui/look';
import {
  type BorderStroke,
  barReadingOn,
  borderColours,
  borderStretches,
  borderStrokes,
  borderStrokesShown,
  borderWhole,
  chronicleOf,
  claimedAt,
  claimedOnScreen,
  clockAhead,
  cultureGained,
  dragOut,
  endedTurn,
  type FlourishShown,
  FRAME,
  firstSeed,
  flourishesShown,
  flourishing,
  flourishOn,
  framesUntil,
  heldClock,
  idsOf,
  inCityMode,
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
  watch,
  withOnTop,
  wornAsDrawn,
} from './chronicle-screen';

/** In the page: whether a line of the map's borders stands partly faded, neither gone nor whole. */
function partlyGivenWay(): boolean {
  return (window.shownIn?.('border') ?? []).some((object) => {
    const { alpha } = object as Phaser.GameObjects.Graphics;
    return object.type === 'Graphics' && alpha > 0 && alpha < 1;
  });
}

/** In the page: whether the selection's rim shows, on the face of the tile of that key. */
function rimOn(key: string): boolean {
  const [band] = (window.shownIn?.('selected') ?? []) as Phaser.GameObjects.Image[];
  const face = window.named?.(`tile-${key}`)?.object as Phaser.GameObjects.Image | undefined;
  return band !== undefined && face !== undefined && band.x === face.x && band.y === face.y;
}

/** The chronicle opened on the page's clock, its border read whole, and the clock held there. */
async function openedOnHeldClock(page: Page, chronicle: Chronicle): Promise<BorderStroke[]> {
  await page.clock.install();
  await openSaved(page, chronicle);
  const wore = await borderStrokes(page);
  await heldClock(page);
  return wore;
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

/** Each frame the map draws from here: whether its border gave way, and the flourishes it showed. */
type Watched = { givingWay: boolean; flourishes: FlourishShown[] }[];

/** What the map shows of its border and its flourishes at each of its frames from here on, kept in the page. */
function borderWatched(page: Page): Promise<JSHandle<Watched>> {
  return page.evaluateHandle(() => {
    const seen: Watched = [];
    const map = window.game?.scene.getScene('map');
    if (map === undefined) throw new Error('no chronicle screen stands');
    map.events.on('postupdate', () => {
      const lines = window.shownIn?.('border') ?? [];
      const givingWay = lines.some(
        (object) => object.type === 'Graphics' && (object as Phaser.GameObjects.Graphics).alpha < 1,
      );
      seen.push({ givingWay, flourishes: window.flourishesShown?.() ?? [] });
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
 * neutral's city takes a tile out of sight on.
 */
function beforeTheNeutralTakes(): { unseen: Chronicle } {
  return firstSeed('takes a tile into the neutral’s border by turn 10, out of sight', (seed) => {
    let chronicle = settledOn(seed, [], CAMPAIGN);
    while (chronicle.turn <= 10 && chronicle.ending === undefined) {
      const taking = neutralTaking(chronicle);
      if (taking === undefined) {
        chronicle = endedTurn(chronicle);
        continue;
      }
      return seenAcross(taking) ? undefined : { unseen: chronicle };
    }
    return undefined;
  });
}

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
