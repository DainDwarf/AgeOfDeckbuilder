import { describe, expect, it } from 'vitest';
import { TUTORIALS, type Tutorial } from '../rules/campaign';
import { createTutorialsMet, type TutorialsMet } from './tutorials-met';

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
