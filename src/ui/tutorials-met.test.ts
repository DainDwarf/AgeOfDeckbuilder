import { describe, expect, it } from 'vitest';
import { TUTORIALS, type Tutorial } from '../rules/campaign';
import { CATALOGUE, CITY, cityOf, standing, worker } from '../rules/fixtures';
import type { Chronicle } from '../rules/state';
import type { Unit } from '../rules/units';
import { createTutorialsMet, firstInHand, type TutorialsMet, thingStands } from './tutorials-met';

/** The tutorials met over the things `standing` holds, the campaign raising those `raised` holds. */
function metOver(
  standing: ReadonlySet<Tutorial>,
  raised: ReadonlySet<Tutorial> = new Set(TUTORIALS),
): TutorialsMet {
  return createTutorialsMet(
    (tutorial) => standing.has(tutorial),
    (tutorial) => raised.has(tutorial),
  );
}

/** Every tutorial the tutorials met raise, one after another, until none is due. */
function drained(met: TutorialsMet): Tutorial[] {
  const raised: Tutorial[] = [];
  for (let due = met.next(); due !== undefined; due = met.next()) raised.push(due);
  return raised;
}

describe('the tutorials met on the chronicle screen', () => {
  it('meet a thing as it comes to stand, and never again while it stands on', () => {
    const standing = new Set<Tutorial>(['claim']);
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
    const standing = new Set<Tutorial>(['stock']);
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
    const standing = new Set<Tutorial>(['city-mode']);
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
    const standing = new Set<Tutorial>(['stock']);
    const met = metOver(standing);
    met.read();
    standing.add('claim');
    standing.add('city-mode');
    met.read();
    expect(drained(met)).toEqual(['stock', 'city-mode', 'claim']);
  });
});

/** Whether the tutorial's thing stands on the chronicle, the map's selection that unit, out of city mode and no stock on its pill. */
function standsOver(tutorial: Tutorial, chronicle: Chronicle, unitOfSelection?: Unit): boolean {
  return thingStands(CATALOGUE, tutorial, chronicle, {
    cityMode: false,
    stockOnPill: undefined,
    unitOfSelection,
  });
}

describe('the things the units’ tutorials talk about', () => {
  it('a unit of the player’s selected on a turn is the unit’s thing; one of another faction, one selected on the settle phase and no unit selected are not', () => {
    const units = [worker(CITY), standing('enemy', { q: 1, r: 0 })];
    const onTurn = cityOf(['urban', 'plain'], { units });
    const settling = cityOf(['urban', 'plain'], { units, turn: 0 });
    const [own, enemy] = onTurn.units;

    expect(standsOver('unit', onTurn, own)).toBe(true);
    expect(standsOver('unit', onTurn, enemy)).toBe(false);
    expect(standsOver('unit', onTurn)).toBe(false);
    expect(standsOver('unit', settling, settling.units[0])).toBe(false);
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
