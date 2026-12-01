import type { Catalogue } from '../rules/catalogue';
import type { Painted } from './launch-layout';
import type { WholeFile } from './sheet';

/** An age's painting, made a texture of its own at the boot. */
export type AgePainting = WholeFile & Painted;

/** Each age's painting, by the age's id. */
const AGE_PAINTINGS: Readonly<Record<string, AgePainting>> = {
  nomadic: {
    key: 'painting-nomadic',
    file: 'paintings/cole-savage-state.jpg',
    width: 2560,
    height: 1591,
    cutOffTop: 0.6,
  },
  stone: {
    key: 'painting-stone',
    file: 'paintings/constable-stonehenge.jpg',
    width: 2440,
    height: 1564,
    cutOffTop: 0.7,
  },
};

/** The painting of an age; an age with none is refused. */
export function paintingOf(age: string): AgePainting {
  if (!Object.hasOwn(AGE_PAINTINGS, age)) throw new Error(`no painting stands for the age ${age}`);
  return AGE_PAINTINGS[age];
}

/** The painting of every age the catalogue holds, in the order of history; an age with none is refused. */
export function agePaintingsOf(catalogue: Catalogue): AgePainting[] {
  return Object.keys(catalogue.ages).map(paintingOf);
}
