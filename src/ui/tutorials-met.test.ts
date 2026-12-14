import { describe, expect, it } from 'vitest';
import { TUTORIALS, type Tutorial } from '../rules/campaign';
import { type Catalogue, cardOf } from '../rules/catalogue';
import { apply, outcome } from '../rules/chronicle';
import {
  builtOn,
  CAMP,
  CATALOGUE,
  CITY,
  camped,
  camping,
  cityOf,
  dealing,
  field,
  fullDraw,
  NO_GROWTH,
  neutralStanding,
  opening,
  plains,
  preparing,
  SITE,
  type Standing,
  settledOn,
  standing,
  withTile,
  worker,
} from '../rules/fixtures';
import { type Tile, type TileCoords, tileAt } from '../rules/map';
import { chartedAt } from '../rules/sight';
import type { Chronicle } from '../rules/state';
import type { Unit } from '../rules/units';
import type { MapSelection } from './map';
import {
  type ChronicleTutorial,
  createTutorialsMet,
  enemiesInSight,
  firstInHand,
  firstNamingChallenge,
  firstTrophyDealt,
  nearestFirst,
  nearestPrepared,
  type ScreenStanding,
  type StandsIn,
  type TutorialsMet,
  thingsStanding,
} from './tutorials-met';

/**
 * The tutorials met over the things `standing` holds, the campaign raising those `raised` holds, each
 * reading's tutorials asked pushed onto `asked`.
 */
function metOver(
  standing: ReadonlySet<ChronicleTutorial>,
  raised: ReadonlySet<Tutorial> = new Set(TUTORIALS),
  asked: ChronicleTutorial[][] = [],
): TutorialsMet {
  return createTutorialsMet(
    (among) => {
      asked.push([...among]);
      return new Set(among.filter((tutorial) => standing.has(tutorial)));
    },
    (tutorial) => raised.has(tutorial),
  );
}

/** Every tutorial the tutorials met raise there, one after another, until none is due. */
function drained(met: TutorialsMet, on: StandsIn = 'screen'): ChronicleTutorial[] {
  const raised: ChronicleTutorial[] = [];
  for (let due = met.next(on); due !== undefined; due = met.next(on)) raised.push(due);
  return raised;
}

describe('the tutorials met on the chronicle screen', () => {
  it('meet a thing as it comes to stand, and never again while it stands on', () => {
    const standing = new Set<ChronicleTutorial>(['claim']);
    const met = metOver(standing);
    met.read();
    expect(drained(met)).toEqual(['claim']);
    met.read();
    expect(drained(met)).toEqual([]);
    standing.delete('claim');
    met.read();
    standing.add('claim');
    met.read();
    expect(drained(met)).toEqual(['claim']);
  });

  it('queue nothing met while the campaign raises no tutorial, and wait for the thing to come to stand again', () => {
    const standing = new Set<ChronicleTutorial>(['stock']);
    const raised = new Set<Tutorial>();
    const met = metOver(standing, raised);
    met.read();
    raised.add('stock');
    met.read();
    expect(drained(met)).toEqual([]);
    standing.delete('stock');
    met.read();
    standing.add('stock');
    met.read();
    expect(drained(met)).toEqual(['stock']);
  });

  it('drop a tutorial whose thing has gone by its turn, raising the next one met', () => {
    const standing = new Set<ChronicleTutorial>(['city-mode']);
    const met = metOver(standing);
    met.read();
    standing.add('claim');
    met.read();
    standing.delete('city-mode');
    met.read();
    expect(drained(met)).toEqual(['claim']);
    standing.add('city-mode');
    met.read();
    expect(drained(met)).toEqual(['city-mode']);
  });

  it('raise the things met at one moment in the order the page lists them, after those met before', () => {
    const standing = new Set<ChronicleTutorial>(['stock']);
    const met = metOver(standing);
    met.read();
    standing.add('claim');
    standing.add('city-mode');
    met.read();
    expect(drained(met)).toEqual(['stock', 'city-mode', 'claim']);
  });

  it('raise over the window the one waiting whose thing stands in it, those met before it waiting on behind the window for the screen', () => {
    const standing = new Set<ChronicleTutorial>(['enemy']);
    const met = metOver(standing);
    met.read();
    standing.add('trophy');
    met.read();
    expect(drained(met, 'window')).toEqual(['trophy']);
    standing.delete('trophy');
    met.read();
    expect(drained(met)).toEqual(['enemy']);
  });

  it('read the thing of no tutorial the campaign has seen, and nothing at all once every one is seen', () => {
    const standing = new Set<ChronicleTutorial>(['stock', 'claim']);
    const raised = new Set<Tutorial>(TUTORIALS);
    raised.delete('claim');
    const asked: ChronicleTutorial[][] = [];
    const met = metOver(standing, raised, asked);
    met.read();
    expect(drained(met)).toEqual(['stock']);
    standing.delete('stock');
    met.read();
    standing.add('stock');
    met.read();
    expect(asked).not.toEqual([]);
    expect(asked.flat()).not.toContain('claim');

    raised.clear();
    asked.length = 0;
    met.read();
    expect(drained(met)).toEqual([]);
    expect(asked).toEqual([]);
  });
});

/**
 * Whether the tutorial's thing stands on the chronicle, the screen standing as handed, and otherwise
 * out of city mode, no stock on its pill, nothing selected, no window standing whole and no answer read.
 */
function standsOver(
  tutorial: ChronicleTutorial,
  chronicle: Chronicle,
  screen: Partial<ScreenStanding> = {},
): boolean {
  return thingsStanding(
    CATALOGUE,
    chronicle,
    {
      cityMode: false,
      stockOnPill: undefined,
      selection: undefined,
      windowWhole: undefined,
      answerTexts: () => [],
      ...screen,
    },
    [tutorial],
  ).has(tutorial);
}

/** The map's selection the unit is. */
function unitSelected({ tile }: Unit): MapSelection {
  return { tile, unit: true };
}

describe('the things the units’ tutorials talk about', () => {
  it('a unit of the player’s selected on a turn is the unit’s thing; one of another faction, one selected on the settle phase, its tile selected under it and no unit selected are not', () => {
    const units = [worker(CITY), standing('enemy', { q: 1, r: 0 })];
    const onTurn = cityOf(['urban', 'plain'], { units });
    const settling = cityOf(['urban', 'plain'], { units, turn: 0 });
    const [own, enemy] = onTurn.units;

    expect(standsOver('unit', onTurn, { selection: unitSelected(own) })).toBe(true);
    expect(standsOver('unit', onTurn, { selection: unitSelected(enemy) })).toBe(false);
    expect(standsOver('unit', onTurn, { selection: { tile: own.tile, unit: false } })).toBe(false);
    expect(standsOver('unit', onTurn)).toBe(false);
    expect(standsOver('unit', settling, { selection: unitSelected(settling.units[0]) })).toBe(
      false,
    );
  });

  it('a unit card in the hand is the unit card’s thing and an action card the worker action’s, the first of each in the hand’s order', () => {
    const holding = cityOf(['urban'], {
      hand: ['PH_Harvest', 'PH_Worker', 'PH_Forage', 'PH_Warrior', 'PH_Hunt'],
    });
    const neither = cityOf(['urban'], { hand: ['PH_Harvest', 'PH_Farm'] });

    expect(standsOver('unit-card', holding)).toBe(true);
    expect(standsOver('worker-action', holding)).toBe(true);
    expect(firstInHand(CATALOGUE, holding, 'unit')).toBe(holding.hand[1]);
    expect(firstInHand(CATALOGUE, holding, 'action')).toBe(holding.hand[2]);
    expect(standsOver('unit-card', neither)).toBe(false);
    expect(standsOver('worker-action', neither)).toBe(false);
  });
});

describe('the things the map’s tutorials talk about', () => {
  it('a tile selected is the tile’s thing, on the settle phase as on a turn, a unit standing on it or not; a unit selected and nothing selected are not', () => {
    const units = [worker(CITY)];
    const onTurn = cityOf(['urban', 'plain'], { units });
    const settling = cityOf(['urban', 'plain'], { units, turn: 0 });
    const [own] = onTurn.units;
    const bare = { q: 1, r: 0 };

    expect(standsOver('tile', onTurn, { selection: { tile: bare, unit: false } })).toBe(true);
    expect(standsOver('tile', onTurn, { selection: { tile: own.tile, unit: false } })).toBe(true);
    expect(standsOver('tile', settling, { selection: { tile: bare, unit: false } })).toBe(true);
    expect(standsOver('tile', onTurn, { selection: unitSelected(own) })).toBe(false);
    expect(standsOver('tile', onTurn)).toBe(false);
  });

  it('the centre part fallen into fog as turn 1 opens is fog’s thing; the settle phase, all of it in sight, holds none', () => {
    const settling = settledOn(opening(plains(8), { reach: 3 }), { q: 3, r: 0 });
    const ticked = outcome(apply(CATALOGUE, settling, { type: 'end-turn' }));

    expect(ticked.turn).toBe(1);
    expect(standsOver('fog', settling)).toBe(false);
    expect(standsOver('fog', ticked)).toBe(true);
  });
});

/** A city on the middle of a disc of plain out to six, these units standing on it, charted as far as it sees. */
function cityAmid(units: readonly Standing[], tiles: Tile[] = field(6)): Chronicle {
  return cityOf(['urban'], { tiles, units });
}

/** The chronicle with the tile at those coordinates carrying that building, or none. */
function builtAt(chronicle: Chronicle, at: TileCoords, building: string | undefined): Chronicle {
  const tile = tileAt(chronicle.tiles, at);
  if (tile === undefined) throw new Error('the map holds no such tile');
  return withTile(chronicle, { ...tile, building });
}

describe('the things the others’ tutorials talk about', () => {
  it('a camp or a site charted, in sight or in fog, is the camp’s or the site’s thing as its tile was last seen: one never charted is not, one captured in fog still is, one placed in fog is not', () => {
    const near = { q: 2, r: 0 };
    const far = { q: 5, r: 0 };
    const sited = cityAmid([], builtOn(camped(field(6), [far]), SITE, [near]));
    const inFog = chartedAt(CATALOGUE, sited, far);
    const charted = chartedAt(CATALOGUE, cityAmid([]), far);

    expect(standsOver('site', sited)).toBe(true);
    expect(standsOver('camp', sited)).toBe(false);
    expect(standsOver('camp', inFog)).toBe(true);
    expect(standsOver('site', inFog)).toBe(true);
    expect(standsOver('camp', builtAt(inFog, far, undefined))).toBe(true);
    expect(standsOver('camp', builtAt(charted, far, CAMP.building))).toBe(false);
  });

  it('an enemy in sight is the enemy’s thing; one a tile in fog keeps as last seen and a unit of the neutral’s in sight are not', () => {
    const away = { q: 4, r: 0 };
    const kept = chartedAt(CATALOGUE, cityAmid([standing('enemy', away)]), away);

    expect(standsOver('enemy', cityAmid([standing('enemy', { q: 1, r: 0 })]))).toBe(true);
    expect(standsOver('enemy', cityAmid([neutralStanding({ q: 1, r: 0 })]))).toBe(false);
    expect(kept.snapshots.some(({ unit }) => unit?.faction === 'enemy')).toBe(true);
    expect(standsOver('enemy', kept)).toBe(false);
  });

  it('an enemy in sight that has prepared is the prepare’s thing whatever it prepared, the nearest the player’s city talked about with what its prepare lands as; one unprepared and one out of sight are not', () => {
    const pillaging = cityAmid([
      preparing(standing('enemy', { q: 2, r: 0 })),
      preparing(standing('enemy', { q: 1, r: 0 })),
    ]);
    const capturing = cityAmid([
      preparing(standing('enemy', { q: 1, r: 0 })),
      preparing(standing('enemy', CITY)),
    ]);
    const nearest = (chronicle: Chronicle) =>
      nearestPrepared(chronicle, enemiesInSight(CATALOGUE, chronicle));

    expect(standsOver('prepare', pillaging)).toBe(true);
    expect(nearest(pillaging)).toEqual({ q: 1, r: 0, prepares: 'pillage' });
    expect(nearest(capturing)).toEqual({ ...CITY, prepares: 'capture' });
    expect(standsOver('prepare', cityAmid([standing('enemy', { q: 1, r: 0 })]))).toBe(false);
    expect(standsOver('prepare', cityAmid([preparing(standing('enemy', { q: 4, r: 0 }))]))).toBe(
      false,
    );
  });

  it('the nearest is the nearest the player’s city, and the nearest the disc’s centre before the city stands; those as near keep their order', () => {
    const unsettled = opening(plains(8), { reach: 3 });
    const settling = settledOn(unsettled, { q: 3, r: 0 });
    const tiles = [
      { q: 2, r: 0 },
      { q: -1, r: 0 },
      { q: 3, r: -1 },
      { q: 1, r: 0 },
    ];

    expect(nearestFirst(unsettled, tiles)).toEqual([tiles[1], tiles[3], tiles[0], tiles[2]]);
    expect(nearestFirst(settling, tiles)).toEqual([tiles[0], tiles[2], tiles[3], tiles[1]]);
  });
});

/**
 * The chronicle a unit of the player's standing on the tile through the end of turn leaves, on these
 * tiles, played on the fixture's content unless the test hands its own.
 */
function capturedThrough(tiles: Tile[], on: TileCoords, content: Catalogue = CATALOGUE): Chronicle {
  const holding = cityOf(['urban'], {
    ...NO_GROWTH,
    tiles,
    drawPile: fullDraw(),
    units: [standing('player', on)],
  });
  return outcome(apply(content, holding, { type: 'end-turn' }));
}

describe('the thing the trophy’s tutorial talks about', () => {
  it('a capture’s window dealing a trophy standing whole is the trophy’s thing, talked about at its first trophy in the order dealt; the window not yet whole, and a capture dealing no trophy, are not', () => {
    const away = { q: 3, r: 0 };
    const camp = capturedThrough(camped(field(4), [away]), away);
    const site = capturedThrough(builtOn(field(4), SITE, [away]), away);
    expect(camp.deals).toMatchObject([{ of: 'capture', building: CAMP.building }]);
    expect(site.deals).toMatchObject([{ of: 'capture', building: SITE }]);

    expect(standsOver('trophy', camp, { windowWhole: 'deal' })).toBe(true);
    expect(firstTrophyDealt(CATALOGUE, camp)).toBe(0);
    expect(standsOver('trophy', camp)).toBe(false);
    expect(standsOver('trophy', site, { windowWhole: 'deal' })).toBe(false);
    expect(firstTrophyDealt(CATALOGUE, site)).toBeUndefined();
  });

  it('a trophy dealt after a card of another kind is talked about at its own place in the row', () => {
    const away = { q: 3, r: 0 };
    const content = camping({ rewards: { PH_Idol: 1, PH_Spoils: 1 } });
    const camp = capturedThrough(camped(field(4), [away]), away, content);
    expect(camp.deals).toMatchObject([{ of: 'capture', building: CAMP.building }]);
    expect(cardOf(content, 'PH_Idol').kind).not.toBe('trophy');

    expect(firstTrophyDealt(content, camp)).toBe(1);
  });
});

/** A city's turn 2 ended onto the deal of an event, stopped on that deal. */
function eventDealt(): Chronicle {
  return outcome(
    apply(
      CATALOGUE,
      cityOf(['urban'], {
        ...NO_GROWTH,
        drawPile: fullDraw(),
        ...dealing({ turn: 2, event: 'PH_Hardship' }),
      }),
      { type: 'end-turn' },
    ),
  );
}

describe('the things the schedule’s tutorials talk about', () => {
  it('an event’s window standing whole is the event’s thing; the window not yet whole, a capture’s window and the landing’s window are not', () => {
    const dealt = eventDealt();
    const away = { q: 3, r: 0 };
    const camp = capturedThrough(camped(field(4), [away]), away);
    expect(dealt.deals).toMatchObject([{ of: 'event' }]);
    expect(camp.deals).toMatchObject([{ of: 'capture' }]);

    expect(standsOver('event', dealt, { windowWhole: 'deal' })).toBe(true);
    expect(standsOver('event', dealt)).toBe(false);
    expect(standsOver('event', dealt, { windowWhole: 'landing' })).toBe(false);
    expect(standsOver('event', camp, { windowWhole: 'deal' })).toBe(false);
  });

  it('an event’s window standing whole holding an answer whose text names a challenge is the challenge’s thing, the first such answer in the order dealt; answers naming a hazard or nothing, and the window not yet whole, are not', () => {
    const dealt = eventDealt();
    const hazard = 'Add [card:PH_Hunger] to the top of the draw pile';
    const paid = 'Pay 2[food]';
    const naming = [
      hazard,
      'Gain 1[population]\nAdd [card:PH_Ordeal] to the discard pile',
      'Add [card:PH_Curse] to the discard pile',
    ];
    expect(cardOf(CATALOGUE, 'PH_Hunger').kind).toBe('hazard');
    expect(dealt.deals).toMatchObject([{ of: 'event' }]);

    expect(standsOver('challenge', dealt, { windowWhole: 'deal', answerTexts: () => naming })).toBe(
      true,
    );
    expect(firstNamingChallenge(CATALOGUE, naming)).toBe(1);
    expect(standsOver('challenge', dealt, { answerTexts: () => naming })).toBe(false);
    expect(
      standsOver('challenge', dealt, { windowWhole: 'deal', answerTexts: () => [hazard, paid] }),
    ).toBe(false);
    expect(firstNamingChallenge(CATALOGUE, [hazard, paid])).toBeUndefined();
  });

  it('a hazard in the hand is the hazard’s thing, the first in the hand’s order; a hand holding none is not', () => {
    const holding = cityOf(['urban'], { hand: ['PH_Harvest', 'PH_Frost', 'PH_Hunger'] });

    expect(standsOver('hazard', holding)).toBe(true);
    expect(firstInHand(CATALOGUE, holding, 'hazard')).toBe(holding.hand[1]);
    expect(standsOver('hazard', cityOf(['urban'], { hand: ['PH_Harvest'] }))).toBe(false);
  });

  it('the window the capstone’s landing raises standing whole is the capstone’s thing; a deal’s window and none are not', () => {
    const onTurn = cityOf(['urban']);

    expect(standsOver('capstone', onTurn, { windowWhole: 'landing' })).toBe(true);
    expect(standsOver('capstone', onTurn, { windowWhole: 'deal' })).toBe(false);
    expect(standsOver('capstone', onTurn)).toBe(false);
  });
});

describe('the thing the ending’s tutorial talks about', () => {
  it('the ending screen standing whole is the ending’s thing and no other window’s; a deal’s window, the landing’s window and none are not', () => {
    const dealt = eventDealt();
    expect(dealt.deals).toMatchObject([{ of: 'event' }]);

    expect(standsOver('ending', dealt, { windowWhole: 'ending' })).toBe(true);
    expect(standsOver('event', dealt, { windowWhole: 'ending' })).toBe(false);
    expect(standsOver('capstone', dealt, { windowWhole: 'ending' })).toBe(false);
    expect(standsOver('ending', dealt, { windowWhole: 'deal' })).toBe(false);
    expect(standsOver('ending', dealt, { windowWhole: 'landing' })).toBe(false);
    expect(standsOver('ending', dealt)).toBe(false);
  });
});
