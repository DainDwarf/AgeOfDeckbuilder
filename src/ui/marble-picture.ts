import type { WholeFile } from './sheet';

/** The marble's photograph, made a texture of its own at the boot. */
export const MARBLE_FILE: WholeFile = { key: 'marble', file: 'store/marble/marble016-color.jpg' };

/**
 * How far one repeat of the marble spans: in map units on the chronicle screen, in units of the
 * design on the collection screen.
 */
export const MARBLE_REPEAT = { chronicle: 1765, collection: 1365 } as const;
