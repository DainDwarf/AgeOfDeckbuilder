import type { Catalogue } from '../rules/catalogue';
import type { Painted } from './launch-layout';
import type { WholeFile } from './sheet';

/** An age's painting, made a texture of its own at the boot. */
export type AgePainting = WholeFile & Painted;

/** Each age's painting by the age's id, in the order of history, ages the catalogue does not hold among them. */
const AGE_PAINTINGS: readonly { readonly age: string; readonly painting: AgePainting }[] = [
  {
    age: 'nomadic',
    painting: {
      key: 'painting-nomadic',
      file: 'store/paintings/cole-savage-state.jpg',
      width: 2560,
      height: 1591,
      cutOffLeft: 0.57,
      cutOffTop: 0.6,
    },
  },
  {
    age: 'stone',
    painting: {
      key: 'painting-stone',
      file: 'store/paintings/constable-stonehenge.jpg',
      width: 2440,
      height: 1564,
      cutOffLeft: 0.5,
      cutOffTop: 0.7,
    },
  },
  {
    age: 'bronze',
    painting: {
      key: 'painting-bronze',
      file: 'store/paintings/turner-ulysses-polyphemus.jpg',
      width: 2560,
      height: 1666,
      cutOffLeft: 0.5,
      cutOffTop: 0.6,
    },
  },
];

/** Every age with a painting, in the order of history. */
export const PAINTED_AGES: readonly string[] = AGE_PAINTINGS.map(({ age }) => age);

/** Where an age stands among the paintings; an age with none is refused. */
function placeOf(age: string): number {
  const at = AGE_PAINTINGS.findIndex((each) => each.age === age);
  if (at === -1) throw new Error(`no painting stands for the age ${age}`);
  return at;
}

/** The painting of an age; an age with none is refused. */
export function paintingOf(age: string): AgePainting {
  return AGE_PAINTINGS[placeOf(age)].painting;
}

/** The painting of every age the catalogue holds, in the order of history; an age with none is refused. */
export function agePaintingsOf(catalogue: Catalogue): AgePainting[] {
  return Object.keys(catalogue.ages).map(paintingOf);
}

/** The painting of the age after the last the catalogue holds; a last age with none, or none after it, is refused. */
export function paintingToComeOf(catalogue: Catalogue): AgePainting {
  const ages = Object.keys(catalogue.ages);
  const last = ages[ages.length - 1];
  const after = AGE_PAINTINGS[placeOf(last) + 1];
  if (after === undefined) throw new Error(`no painting stands for the age after ${last}`);
  return after.painting;
}
