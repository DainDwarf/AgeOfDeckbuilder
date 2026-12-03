import { CATALOGUE } from '../content/catalogue';
import { type Campaign, type Choices, type Payment, paidAbandoned } from '../rules/campaign';
import { launchedFromCampaign } from '../rules/chronicle';
import {
  type ChronicleSave,
  freshCampaign,
  keptAfter,
  readSave,
  type Save,
  writeSave,
} from '../rules/save';
import { readSaveFile, type SaveFileRead, writeSaveFile } from '../rules/save-file';
import type { Sequence } from '../rules/stages';
import type { Chronicle } from '../rules/state';
import { store, stored, unstore } from './storage';

/**
 * What the chronicle screen opens on: the choices a chronicle begins on, and either the one resumed
 * on them or the seed typed for a new one.
 */
export type Opening = Choices &
  (
    | { readonly resumed: Chronicle; readonly seed?: never }
    | { readonly resumed?: never; readonly seed?: number }
  );

/** Where the browser keeps the save; the origin is shared with whatever else the host serves. */
export const SAVE_ENTRY = 'age-of-deckbuilder.save';

/** The chronicle in progress, on the choices it was launched on. */
export type Saved = Opening & { readonly resumed: Chronicle };

/** What the save holds: the campaign, and the chronicle in progress, where one stands. */
type Held = { readonly campaign: Campaign; readonly opening: Saved | undefined };

let held: Held | undefined;

/** The save as it stands: read the first time anything asks for it, and every write kept in it after. */
function read(): Held {
  held ??= readEntry();
  return held;
}

/** The campaign the save holds, or a new one on the first civilization. */
export function campaignHeld(): Campaign {
  return read().campaign;
}

/** The chronicle the save holds as it stands now, on the choices it was launched on, where one stands. */
export function savedOpening(): Saved | undefined {
  return read().opening;
}

function openingOf({ chronicle, civilization }: ChronicleSave): Saved {
  return { age: chronicle.age, region: chronicle.region, civilization, resumed: chronicle };
}

function progressOf(opening: Saved | undefined): ChronicleSave | undefined {
  return opening === undefined
    ? undefined
    : { chronicle: opening.resumed, civilization: opening.civilization };
}

/** The save held from now on, whole, and the browser's entry written with it. */
export function keepSave({ campaign, chronicle }: Save): void {
  held = { campaign, opening: chronicle === undefined ? undefined : openingOf(chronicle) };
  store(SAVE_ENTRY, writeSave(CATALOGUE, campaign, chronicle));
}

/** The campaign kept as the save's, beside the chronicle in progress, where one stands. */
export function keepCampaign(campaign: Campaign): void {
  keepSave({ campaign, chronicle: progressOf(read().opening) });
}

/**
 * The chronicle kept as the save, beside the campaign held; an ended one is kept as the campaign it
 * paid into, and the payment is answered.
 */
export function keepChronicle(
  { civilization }: Choices,
  chronicle: Chronicle,
): Payment | undefined {
  const after = keptAfter(CATALOGUE, read().campaign, { chronicle, civilization });
  keepSave(after);
  return after.payment;
}

/**
 * A chronicle launched on the choices and the seed and kept as the save, in one write with the
 * chronicle the save held abandoned and paid: the new one is launched on the campaign so paid.
 */
export function keepLaunched(choices: Choices, seed: number): Sequence {
  const { campaign, opening } = read();
  const paid =
    opening === undefined ? campaign : paidAbandoned(CATALOGUE, campaign, opening.resumed).campaign;
  const launch = launchedFromCampaign(CATALOGUE, paid, choices, seed);
  keepSave(
    keptAfter(CATALOGUE, paid, {
      chronicle: launch.chronicle,
      civilization: choices.civilization,
    }),
  );
  return launch;
}

/** The save as the game holds it now, as a save file's text. */
export function saveFileText(): string {
  const { campaign, opening } = read();
  return writeSaveFile(CATALOGUE, campaign, progressOf(opening));
}

/** A save file's text, read: the console says why each thing was refused or dropped. */
export function readSaveFileText(text: string): SaveFileRead {
  const read = readSaveFile(CATALOGUE, text);
  for (const reason of read.dropped) console.warn(reason);
  return read;
}

/** The save replaced by a new campaign on the first civilization. */
export function clearSave(): void {
  keepSave({ campaign: freshCampaign(CATALOGUE) });
}

/**
 * The save the browser keeps, read: the console says why each thing was dropped, and the entry is
 * rewritten without it, or removed where nothing of it stands.
 */
function readEntry(): Held {
  const fresh = {
    campaign: freshCampaign(CATALOGUE),
    opening: undefined,
  };
  const text = stored(SAVE_ENTRY);
  if (text === null) return fresh;
  const { campaign, chronicle: progress, dropped } = readSave(CATALOGUE, text);
  for (const reason of dropped) console.warn(reason);
  if (campaign !== undefined) {
    if (dropped.length > 0) store(SAVE_ENTRY, writeSave(CATALOGUE, campaign, progress));
  } else if (progress === undefined) {
    unstore(SAVE_ENTRY);
  }
  return {
    campaign: campaign ?? fresh.campaign,
    opening: progress === undefined ? undefined : openingOf(progress),
  };
}
