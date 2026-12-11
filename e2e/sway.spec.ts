import { expect, type Page } from '@playwright/test';
import type Phaser from 'phaser';
import { CATALOGUE } from '../src/content/catalogue';
import { aimOf } from '../src/rules/cards';
import { cardOf } from '../src/rules/catalogue';
import { admitted, unitsToAct } from '../src/rules/chronicle';
import { type TileCoords, tileAt, tileKey } from '../src/rules/map';
import { improvementKind } from '../src/rules/map-kinds';
import { chartedAt, inSight } from '../src/rules/sight';
import type { Unit } from '../src/rules/units';
import { BOB_TO_REST, UNIT_BOB } from '../src/ui/breath';
import type { Point } from '../src/ui/design-space';
import { FIRST_STEP_TAKEN, HERD_PATCH } from '../src/ui/herd-walk';
import { HERD_COPIES, herdOn } from '../src/ui/marks';
import { PUFF_LIFE } from '../src/ui/roof-puff';
import {
  AMBIENT_ANIMATION_ROW,
  begun,
  bobWaitedOut,
  campaignWith,
  campsOf,
  carriedBetween,
  chronicleOf,
  click,
  clockAhead,
  clockInstalled,
  dragUnit,
  enemiesOf,
  FRAME,
  featurePlacedOn,
  firstUnitStepped,
  fiveUnits,
  HEAL,
  heldClock,
  idsOf,
  nearestUncharted,
  onDesignedSpeed,
  onScreen,
  openSaved,
  playedOut,
  playerCityTile,
  playersOf,
  playing,
  scoutRoundTrip,
  settledOn,
  swayed,
  TRAPPING,
  tileOnScreen,
  walkedIntoGraphics,
  watch,
} from './chronicle-screen';
import { ownBoot } from './shared-page';

/**
 * Where each animal of the herd on each tile stands about the tile's middle, by its copy, in one
 * question: the middle of its painting, which is held at its feet.
 */
function herdsStanding(page: Page, tiles: readonly TileCoords[]): Promise<Point[][]> {
  return page.evaluate(
    ({ keys, copies }) =>
      keys.map((key) => {
        const face = window.named?.(`tile-${key}`)?.object as Phaser.GameObjects.Image | undefined;
        if (face === undefined) throw new Error(`the map draws no tile at ${key}`);
        return Array.from({ length: copies }, (_, copy) => {
          const animal = window.named?.(`herd-${key}-${copy}`)?.object as
            | Phaser.GameObjects.Image
            | undefined;
          if (animal === undefined) throw new Error(`no animal ${copy} of a herd stands on ${key}`);
          return {
            x: animal.x - face.x,
            y: animal.y - (animal.originY - 0.5) * animal.displayHeight - face.y,
          };
        });
      }),
    { keys: tiles.map(tileKey), copies: HERD_COPIES },
  );
}

/** Whether each tile's building stands, and how many puffs of smoke the map shows over it, in one question. */
function smokeOver(
  page: Page,
  tiles: readonly TileCoords[],
): Promise<{ building: boolean; puffs: number }[]> {
  return page.evaluate((keys) => {
    const smoke = window.named?.('roof-smoke')?.object as Phaser.GameObjects.Layer | undefined;
    if (smoke === undefined) throw new Error('the map draws no smoke');
    return keys.map((key) => ({
      building: window.readName?.(`building-${key}`).standing === true,
      puffs: smoke.list.filter(
        (puff) => puff.name === `roof-smoke-${key}` && (puff as Phaser.GameObjects.Image).visible,
      ).length,
    }));
  }, tiles.map(tileKey));
}

/** Whether an animal stands on that spot, within what the page's arithmetic strays by. */
function onSpot(animal: Point, spot: Point): boolean {
  return Math.abs(animal.x - spot.x) < 1e-6 && Math.abs(animal.y - spot.y) < 1e-6;
}

/** The units handed but those of the numbers of `but`. */
function besides(units: readonly Unit[], but: readonly Unit[]): Unit[] {
  const left = new Set(but.map(({ id }) => id));
  return units.filter(({ id }) => !left.has(id));
}

ownBoot(
  'a dimmed unit of the player’s and an enemy do not bob; the unit selected, each unit a card being aimed admits, and a unit a held press carries stand still; a unit still to act that is none of those bobs',
  async ({ page }) => {
    const problems = watch(page);
    const campaign = campaignWith([HEAL]);
    const { chronicle, spent, stepper, to } = fiveUnits(campaign);
    const heal = aimOf(cardOf(CATALOGUE, HEAL));
    if (heal.aim !== 'unit') throw new Error(`${HEAL} is aimed at no unit`);
    const admits = new Set(admitted(CATALOGUE, chronicle, heal).map(tileKey));
    const players = playersOf(chronicle);
    const healed = players.filter(({ tile }) => admits.has(tileKey(tile)));
    expect(healed.length).toBeGreaterThan(1);
    expect(healed.map(({ id }) => id)).not.toContain(stepper.id);
    const [enemy] = enemiesOf(chronicle);
    const lit = players.filter(({ id }) => unitsToAct(CATALOGUE, chronicle).has(id));
    expect(lit.map(({ id }) => id)).not.toContain(spent[0].id);
    expect(besides(lit, [stepper]).length).toBeGreaterThan(0);
    const neverBob = [...spent, enemy];

    await clockInstalled(page);
    await openSaved(page, chronicle, campaign);
    const card = await onScreen(page, `hand-${idsOf(chronicle.hand).indexOf(HEAL)}`);
    const home = await tileOnScreen(page, stepper.tile);
    const away = await tileOnScreen(page, to);
    await heldClock(page);

    await page.mouse.click(home.x, home.y);
    await bobWaitedOut(page);
    await swayed(page, [stepper, ...neverBob], besides(lit, [stepper]));

    await page.mouse.click(card.x, card.y);
    await bobWaitedOut(page);
    await swayed(page, [...healed, ...neverBob], besides(lit, healed));

    await page.keyboard.press('Escape');
    await carriedBetween(page, home, away);
    await bobWaitedOut(page);
    await swayed(page, [stepper, ...neverBob], besides(lit, [stepper]));

    await page.mouse.move(home.x, home.y, { steps: 5 });
    await page.mouse.up();
    await clockAhead(page, FRAME);
    expect(await chronicleOf(page)).toEqual(chronicle);

    expect(problems).toEqual([]);
  },
);

ownBoot(
  'every unit of the player’s stands still while city mode is on, and the units still to act bob once it has gone',
  async ({ page }) => {
    const problems = watch(page);
    const campaign = campaignWith([HEAL]);
    const { chronicle } = fiveUnits(campaign);
    const players = playersOf(chronicle);
    const lit = players.filter(({ id }) => unitsToAct(CATALOGUE, chronicle).has(id));

    await clockInstalled(page);
    await openSaved(page, chronicle, campaign);
    await heldClock(page);

    await page.keyboard.press('c');
    await bobWaitedOut(page);
    await swayed(page, players, []);

    await page.keyboard.press('c');
    await bobWaitedOut(page);
    await swayed(page, [], lit);

    expect(problems).toEqual([]);
  },
);

ownBoot(
  'every unit of the player’s stands still while the end of turn plays out, and the units still to act bob once it has ended',
  async ({ page }) => {
    const problems = watch(page);
    const campaign = campaignWith([HEAL]);
    const { chronicle } = fiveUnits(campaign);
    const players = playersOf(chronicle);
    onDesignedSpeed(page);

    await clockInstalled(page);
    await openSaved(page, chronicle, campaign);
    const button = await onScreen(page, 'end-turn');
    await heldClock(page);
    // A unit still waiting on its beat reads still whether or not the end of turn stops it.
    await clockAhead(page, UNIT_BOB);

    await page.mouse.click(button.x, button.y);
    await begun(page);
    await clockAhead(page, BOB_TO_REST);
    expect(await playing(page)).toBe(true);
    await swayed(page, players, []);
    expect(await playing(page)).toBe(true);

    await page.clock.resume();
    await playedOut(page);
    await heldClock(page);
    const next = await chronicleOf(page);
    const acting = playersOf(next).filter(({ id }) => unitsToAct(CATALOGUE, next).has(id));
    expect(acting.length).toBeGreaterThan(1);
    await clockAhead(page, UNIT_BOB);
    await swayed(page, [], acting);

    expect(problems).toEqual([]);
  },
);

ownBoot(
  'each animal of a herd in sight walks off its own spot and stays on its tile while a herd in fog stands at its spots; a herd whose tile leaves sight holds where each animal stood; and with Ambient animation off every animal walks back to its own spot',
  async ({ page }) => {
    const problems = watch(page);
    const { scouted, there, out, fog: seen } = scoutRoundTrip();
    const city = playerCityTile(scouted);
    const [feature] = improvementKind(CATALOGUE, TRAPPING).features ?? [];
    if (feature === undefined) throw new Error(`${TRAPPING} names no feature`);
    const herded = chartedAt(CATALOGUE, featurePlacedOn(there, seen, feature), seen);
    const fog = nearestUncharted(herded);
    const chronicle = chartedAt(CATALOGUE, featurePlacedOn(herded, fog, feature), fog);
    const left = firstUnitStepped(chronicle, city);
    if (left === undefined) throw new Error('the scout cannot step back onto the city');
    expect([seen, fog].map((tile) => tileAt(chronicle.tiles, tile)?.feature)).toEqual([
      feature,
      feature,
    ]);
    expect([chronicle, left].map((on) => inSight(CATALOGUE, on).has(tileKey(seen)))).toEqual([
      true,
      false,
    ]);
    expect(inSight(CATALOGUE, chronicle).has(tileKey(fog))).toBe(false);
    const spots = [seen, fog].map((tile) => herdOn(tile).map(({ x, y }) => ({ x, y })));
    const atSpots = (herds: readonly Point[][]): boolean[][] =>
      herds.map((animals, herd) =>
        animals.map((animal, copy) => onSpot(animal, spots[herd][copy])),
      );
    const offSpots = spots[0].map(() => false);

    await clockInstalled(page);
    await openSaved(page, chronicle);
    await heldClock(page);
    await clockAhead(page, (FIRST_STEP_TAKEN + 1) * 1000);

    const [walked, held] = await herdsStanding(page, [seen, fog]);
    expect(atSpots([walked, held])).toEqual([offSpots, held.map(() => true)]);
    for (const { x, y } of walked) {
      expect(Math.abs(x)).toBeLessThanOrEqual(HERD_PATCH.x);
      expect(Math.abs(y)).toBeLessThanOrEqual(HERD_PATCH.y);
    }

    await page.clock.resume();
    await dragUnit(page, out, city);
    await playedOut(page);
    await heldClock(page);
    expect(await chronicleOf(page)).toEqual(left);
    const [stood] = await herdsStanding(page, [seen]);
    expect(atSpots([stood])).toEqual([offSpots]);
    await clockAhead(page, (FIRST_STEP_TAKEN + 1) * 1000);
    const [still] = await herdsStanding(page, [seen]);
    expect(still.map((animal, copy) => onSpot(animal, stood[copy]))).toEqual(stood.map(() => true));

    await walkedIntoGraphics(page);
    await click(page, AMBIENT_ANIMATION_ROW);
    await begun(page);
    await clockAhead(page, BOB_TO_REST);
    expect(atSpots(await herdsStanding(page, [seen, fog]))).toEqual(
      spots.map((animals) => animals.map(() => true)),
    );

    expect(problems).toEqual([]);
  },
);

ownBoot(
  'smoke rises over the city in sight and none over a camp in fog; with Ambient animation off the puffs already risen rise away and none stands once a puff’s life has passed',
  async ({ page }) => {
    const problems = watch(page);
    const opened = settledOn(1);
    const [camp] = campsOf(opened);
    if (camp === undefined) throw new Error('seed 1 deals no camp');
    const chronicle = chartedAt(CATALOGUE, opened, camp);
    const city = playerCityTile(chronicle);
    const seen = inSight(CATALOGUE, chronicle);
    expect([city, camp].map((tile) => seen.has(tileKey(tile)))).toEqual([true, false]);

    await clockInstalled(page);
    await openSaved(page, chronicle);
    await heldClock(page);
    await begun(page);

    const [overCity, overCamp] = await smokeOver(page, [city, camp]);
    expect([overCity.building, overCamp.building]).toEqual([true, true]);
    expect(overCity.puffs).toBeGreaterThan(0);
    expect(overCamp.puffs).toBe(0);

    await walkedIntoGraphics(page);
    await click(page, AMBIENT_ANIMATION_ROW);
    await begun(page);
    const [risingAway] = await smokeOver(page, [city]);
    expect(risingAway.puffs).toBeGreaterThan(0);
    await clockAhead(page, PUFF_LIFE * 1000);
    expect((await smokeOver(page, [city, camp])).map(({ puffs }) => puffs)).toEqual([0, 0]);

    expect(problems).toEqual([]);
  },
);
