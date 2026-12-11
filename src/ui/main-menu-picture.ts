/**
 * The picture behind the main menu, made a texture of its own at the boot: its size in pixels, the
 * units of the design one pixel is drawn across, and how far right of the design's middle its middle
 * stands as its slide starts.
 */
export const MAIN_MENU_PICTURE = {
  key: 'main-menu-picture',
  file: 'store/main-menu/picture.jpg',
  width: 4060,
  height: 1710,
  unitsPerPixel: 0.5,
  startsRight: 170,
} as const;

/**
 * A slide back and forth along a way: its pace in units a second, and the seconds its speed takes to
 * rise out of each end of the way and to fall into the next.
 */
export type Slide = { readonly pace: number; readonly ease: number };

export const MAIN_MENU_SLIDE: Slide = { pace: 10, ease: 6 };

/** Where a slide stands on its way: how far from the way's west end, and whether it slides east. */
export type Along = { readonly along: number; readonly east: boolean };

/** How long the speed takes to rise out of an end of a way that long: the ease, or less where the way is too short for it. */
function riseOn({ pace, ease }: Slide, length: number): number {
  return Math.min(ease, length / pace);
}

/** How long one way that long takes from end to end. */
function wayTime(slide: Slide, length: number): number {
  return length / slide.pace + riseOn(slide, length);
}

/** How far a slide has come in `time` seconds out of rest, its speed rising along half a cosine over `rise`. */
function risen({ pace }: Slide, rise: number, time: number): number {
  return (pace / 2) * (time - (rise / Math.PI) * Math.sin((Math.PI * time) / rise));
}

/** How far along a way that long a slide stands `time` seconds after it set off east from the west end, on its way east. */
function outward(slide: Slide, length: number, time: number): number {
  const rise = riseOn(slide, length);
  const way = wayTime(slide, length);
  if (time <= rise) return risen(slide, rise, time);
  if (time >= way - rise) return length - risen(slide, rise, way - time);
  return (slide.pace * rise) / 2 + slide.pace * (time - rise);
}

/** How long a slide takes to come `along` a way that long from its west end, on its way east. */
function outwardTime(slide: Slide, length: number, along: number): number {
  const rise = riseOn(slide, length);
  const ramp = (slide.pace * rise) / 2;
  const rising = (distance: number): number => {
    let low = 0;
    let high = rise;
    for (let step = 0; step < 60; step++) {
      const middle = (low + high) / 2;
      if (risen(slide, rise, middle) < distance) low = middle;
      else high = middle;
    }
    return (low + high) / 2;
  };
  if (along <= ramp) return rising(along);
  if (along >= length - ramp) return wayTime(slide, length) - rising(length - along);
  return rise + (along - ramp) / slide.pace;
}

/** Where a slide stands on a way that long `time` seconds after it set off east from the way's west end. */
export function slidAt(slide: Slide, length: number, time: number): Along {
  const way = wayTime(slide, length);
  const at = ((time % (2 * way)) + 2 * way) % (2 * way);
  if (at < way) return { along: outward(slide, length, at), east: true };
  return { along: outward(slide, length, 2 * way - at), east: false };
}

/** How long after setting off east from the west end of a way that long a slide first stands where it is handed. */
export function slideTimeAt(slide: Slide, length: number, { along, east }: Along): number {
  const out = outwardTime(slide, length, along);
  return east ? out : 2 * wayTime(slide, length) - out;
}
