import { store, stored } from './storage';

/**
 * Where the browser keeps Ambient animation once the player has pressed it, apart from what the
 * Controls window's Default puts back.
 */
export const AMBIENT_ANIMATION_ENTRY = 'age-of-deckbuilder.ambient-animation';

/**
 * Whether what loops by itself moves: as kept where the player has pressed it, and otherwise on
 * unless the system asks for less motion. What is kept and reads neither is as if nothing were.
 */
export function ambientAnimationOf(kept: string | null, lessAsked: boolean): boolean {
  if (kept === 'on') return true;
  if (kept === 'off') return false;
  return !lessAsked;
}

export function serialiseAmbientAnimation(on: boolean): string {
  return on ? 'on' : 'off';
}

/** What the browser keeps and what the system asks as last heard, read the first time either is asked for. */
let read: { readonly kept: string | null; readonly lessAsked: boolean } | undefined;

/** Who hears Ambient animation turn. */
const hearers = new Set<(on: boolean) => void>();

/** What the setting stands on now, the system followed from the first reading on. */
function readNow(): { readonly kept: string | null; readonly lessAsked: boolean } {
  if (read === undefined) {
    const lessMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    read = { kept: stored(AMBIENT_ANIMATION_ENTRY), lessAsked: lessMotion.matches };
    lessMotion.addEventListener('change', ({ matches }) => {
      changed({ ...readNow(), lessAsked: matches });
    });
  }
  return read;
}

/** The setting standing on that from here, every hearer told where Ambient animation turns. */
function changed(next: { readonly kept: string | null; readonly lessAsked: boolean }): void {
  const was = ambientAnimation();
  read = next;
  const on = ambientAnimation();
  if (on === was) return;
  for (const hear of [...hearers]) hear(on);
}

/** Whether what loops by itself moves. */
export function ambientAnimation(): boolean {
  const { kept, lessAsked } = readNow();
  return ambientAnimationOf(kept, lessAsked);
}

/** Ambient animation turned to what it does not read, and kept: the system is followed no more. */
export function pressAmbientAnimation(): void {
  const kept = serialiseAmbientAnimation(!ambientAnimation());
  store(AMBIENT_ANIMATION_ENTRY, kept);
  changed({ ...readNow(), kept });
}

/** `hear` told whenever Ambient animation turns, until what this hands back is called. */
export function onAmbientAnimation(hear: (on: boolean) => void): () => void {
  hearers.add(hear);
  return () => {
    hearers.delete(hear);
  };
}
