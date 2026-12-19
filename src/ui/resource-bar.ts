import type Phaser from 'phaser';
import type { Catalogue } from '../rules/catalogue';
import { type Reckoning, reckoned } from '../rules/chronicle';
import { assignWaiting, claimWaiting } from '../rules/city';
import { RESOURCES, type Resource } from '../rules/resources';
import { type Group, type Stage, walked } from '../rules/stages';
import { type Chronicle, idle } from '../rules/state';
import { layOutReadings, type Placed, READING_TICK, type Zone } from './bar-layout';
import { EASE, ended, stopMotion } from './card-motion';
import type { CastSymbol } from './cast';
import {
  createChromePanel,
  createChromeWell,
  PANEL_RIMS,
  PAST_THE_EDGE,
  placeChromeWell,
  standChromePanel,
  type WellPiece,
} from './chrome';
import { type CityBarStock, cityBarOf, thresholdOf } from './city-bar';
import {
  addText,
  BAR_HEIGHT,
  type Box,
  inked,
  onResize,
  ownBoxOf,
  type Point,
  type SizedStyle,
  type Stratum,
  screenSize,
  UI_FONT,
} from './design-space';
import { type GlyphPaint, glyphOf } from './glyphs';
import { type BarReading, css, LOOK } from './look';
import { asThresholdBar, type ThresholdBarSize, thresholdBarMarker } from './map-marks';
import { onClick, onHover, type Pointing, reactsTo } from './pointer';
import type { SoundEffectName } from './sounds';
import { text } from './text';
import { STANDOFF, type Tooltip } from './tooltip';

const VALUE_STYLE = { fontFamily: UI_FONT, fontSize: '18px', color: css(LOOK.ink) };
const RECKONING_STYLE = { fontFamily: UI_FONT, fontSize: '13px', color: css(LOOK.ink) };

/** The weight a reckoning on its pill is set in. */
const ON_THE_PILL = 'bold';

/** How far past its glyph a reading starts its value. */
const GLYPH_TO_VALUE = 6;

/** A reading's glyph on the resource bar, a side of its square. */
export const BAR_GLYPH = 22;

/** How far the plate's ends stand off its first reading and its last. */
const PLATE_END = 16;

/** How far a reckoning's pill reaches past its number, sideways and up and down. */
const PILL_PAD = { x: 4, y: 1.5 };

/** How thick a threshold's bar under its reading is, and how far under the reading's middle its top stands. */
const THRESHOLD_BAR_WIDTH = 5;
const THRESHOLD_BAR_DROP = 13;

/** How far what sits in a well is pressed down and to the right. */
export const SUNK = 1;

/** How wide the yield overlay button's sign stands on the bar. */
const YIELD_OVERLAY_SIGN = 26;

/** How wide each glyph of the yield overlay button's ring stands, and the ring's radius, as shares of its sign. */
const RING_GLYPH = 0.36;
const RING_RADIUS = 0.36;

/** The readings the bar carries, in the order it reads them. */
const READINGS: readonly BarReading[] = [...RESOURCES, 'idle'];

/** The readings the city is managed by: pressing either of them enters city mode. */
const CITY_READINGS = ['culture', 'idle'] as const;

export type CityReading = (typeof CITY_READINGS)[number];

/** Whether a press on this reading enters city mode instead of toggling its resource. */
function managesCity(key: BarReading): key is CityReading {
  return CITY_READINGS.some((reading) => reading === key);
}

/** What a reading's tooltip reads: its sentence, under its name where it has one. */
export type Tip = { readonly title?: string; readonly message: string };

/** A reading as a bar draws one: the glyph, the value, and the zone its tooltip is raised from. */
export type Reading = {
  readonly chip: Phaser.GameObjects.Container;
  readonly value: Phaser.GameObjects.Text;
  readonly hover: Phaser.GameObjects.Zone;
};

/** What sits in a well of the bar: everything it shows together, and the well it is pressed into. */
type SitsInAWell = {
  readonly face: Phaser.GameObjects.Container;
  readonly well: Phaser.GameObjects.NineSlice;
};

/** The yield overlay button as the bar draws it: its sign, its zone, and the box its well is drawn over. */
type YieldOverlayButton = SitsInAWell & {
  readonly sign: Phaser.GameObjects.Container;
  readonly hover: Phaser.GameObjects.Zone;
  readonly wellBox: Box;
};

/** The threshold's bar a reading wears under it: its mark, its size, and the stock it reads. */
type ThresholdBar = {
  readonly mark: Phaser.GameObjects.Container;
  readonly size: ThresholdBarSize;
  readonly stock: CityBarStock;
};

/**
 * A value, and after it what ending the turn now would do to it, on the pill it stands on while it
 * reads a stock taken past nothing, or the population taken.
 */
export type Reckoner = {
  readonly value: Phaser.GameObjects.Text;
  readonly reckoning: Phaser.GameObjects.Text;
  readonly pill: Phaser.GameObjects.Rectangle;
};

type Entry = Reading &
  Reckoner & {
    readonly key: BarReading;
    /** The threshold's bar under food's reading and culture's, and none under the others. */
    readonly threshold: ThresholdBar | undefined;
    /** How far past the glyph the reading reaches, whatever its value reads: `roomOf`. */
    readonly room: number;
    /** Everything the reading shows together: what the well presses into the bar. */
    readonly face: Phaser.GameObjects.Container;
    /**
     * The well the reading sits in while it is latched down, or the gold it stands on while its act
     * waits; it stands only then, over the box `wellBox` holds.
     */
    readonly well: Phaser.GameObjects.NineSlice;
    readonly wellBox: Box;
    /** What the value reads, as the number a tick runs through; the text follows it. */
    readonly ticking: { count: number };
    /** What the reckoning reads, as the last reckoning left it. */
    readonly reckoned: { last: Reckoned };
  };

/** What a reading stands on: a panel's charcoal, the well it is latched down in, or the gold of an act waiting. */
export type StandsOn = 'charcoal' | Exclude<WellPiece, 'field'>;

/** The inks a reading's value and its reckoning read in on what it stands on, a reckoning on its pill aside. */
const INKS: Readonly<Record<StandsOn, { value: number; gain: number; loss: number }>> = {
  charcoal: { value: LOOK.charcoalInk, gain: LOOK.gain, loss: LOOK.loss },
  'inactive-tab': { value: LOOK.charcoalInk, gain: LOOK.gain, loss: LOOK.loss },
  gold: { value: LOOK.metalInk, gain: LOOK.gainOnGold, loss: LOOK.lossOnGold },
};

/** What ending the turn would do to a reading: the count it moves by, and whether it stands on the pill. */
export type Reckoned = { readonly count: number; readonly taken: boolean };

const NOTHING_RECKONED: Reckoned = { count: 0, taken: false };

export type ResourceBar = {
  render(chronicle: Chronicle): void;
  play(stage: Stage): Promise<void> | undefined;
  /** Whether the bar reads the reckoning of what it renders, or none. */
  live(on: boolean): void;
  /** Latches down the readings of these resources, and lets every other one back up. */
  latch(shown: ReadonlySet<Resource>): void;
  /** Whether the object is the bar's paper between its readings, which is beside the things. */
  isPaper(object: Phaser.GameObjects.GameObject): boolean;
  /** Where a reading stands on the stratum. */
  readingBox(key: BarReading): Box;
  /** Where the yield overlay button stands on the stratum. */
  yieldOverlayButtonBox(): Box;
  /** The first stock, in the bar's order, whose reading stands on its pill as the bar reads now. */
  stockOnPill(): Resource | undefined;
};

export function createResourceBar(
  scene: Phaser.Scene,
  on: Stratum,
  catalogue: Catalogue,
  tooltip: Tooltip,
  presses: {
    /** City mode entered by a press on one of the two readings that enter it. */
    cityMode: (by: CityReading) => void;
    /** Whether `cityMode` would enter city mode now. */
    entersCityMode: () => boolean;
    toggleYield: (resource: Resource) => void;
    /** The yield overlay button's press: what the yield key does. */
    clearOrShowAllYields: () => void;
  },
): ResourceBar {
  const { cityMode, entersCityMode, toggleYield, clearOrShowAllYields } = presses;
  const bar = scene.add.container(0, 0);
  on.layer.add(bar);

  /** The chronicle last rendered, and whether the bar reads its reckoning. */
  let rendered: Chronicle | undefined;
  let live = true;

  const tipOf = (key: BarReading) => (): Tip => {
    if (rendered === undefined) throw new Error('the bar raised a tooltip before it rendered');
    return readingTip(rendered, key);
  };

  const space = valueSpace(scene);
  const pill = pillRoom(scene);
  const yieldOverlayButton = createYieldOverlayButton(scene, bar, tooltip);
  const unplaced = READINGS.map((key) =>
    createEntry(
      scene,
      bar,
      tooltip,
      key,
      roomOf(scene, key, space, pill),
      tipOf(key),
      () => !managesCity(key) || entersCityMode(),
    ),
  );
  const row = layOutReadings(
    [YIELD_OVERLAY_SIGN, ...unplaced.map((entry) => readingWidth(entry.room))],
    PLATE_END,
  );
  const [buttonPlaced, ...readingsPlaced] = row.readings;
  const button = placeYieldOverlayButton(yieldOverlayButton, buttonPlaced);
  const entries = unplaced.map((entry, index) => place(entry, readingsPlaced[index]));

  const panel = createChromePanel(scene, PANEL_RIMS.strip).setName('resource-bar-panel');
  standChromePanel(panel, {
    x: 0,
    y: -PAST_THE_EDGE,
    width: row.width,
    height: BAR_HEIGHT + PAST_THE_EDGE,
  });
  // Never marked as reacting: it lies between the readings, and the pointer there is the arrow.
  const paper = scene.add
    .zone(0, 0, row.width, BAR_HEIGHT)
    .setOrigin(0, 0)
    .setName('resource-bar')
    .setInteractive();
  bar.addAt([panel, paper], 0);

  onResize(scene, () => {
    bar.setX((screenSize().width - row.width) / 2);
  });

  /** A box of the bar carried onto the stratum. */
  const onTheStratum = (box: Box): Box => ({ ...box, x: bar.x + box.x, y: bar.y + box.y });

  onClick(button.hover, clearOrShowAllYields);
  for (const entry of entries) {
    const { key } = entry;
    onClick(entry.hover, () => {
      if (managesCity(key)) cityMode(key);
      else toggleYield(key);
    });
  }

  /** The readings the bar has ticking; a render owns them and takes them down. */
  let readingsTicking: Entry[] = [];

  /** The resources the overlay holds latched, and the readings whose act in city mode is waiting. */
  let latched: ReadonlySet<Resource> = new Set();
  let waiting: ReadonlySet<BarReading> = new Set();

  /** What a reading stands on as the bar stands. */
  const standsOn = ({ key }: Entry): StandsOn => {
    if (waiting.has(key)) return 'gold';
    return key !== 'idle' && latched.has(key) ? 'inactive-tab' : 'charcoal';
  };

  /** A reading's value and reckoning inked for what it stands on. */
  const ink = (entry: Entry): void => {
    inkReckoner(entry, standsOn(entry), entry.reckoned.last);
  };

  /**
   * Every reading put in its well, stood on the gold or lifted out of both, and the yield overlay
   * button sunk while the overlay shows anything. A latch and a render each arrive without the other,
   * so both states are painted from here.
   */
  const dress = (): void => {
    for (const entry of entries) {
      standReading(entry, standsOn(entry), entry.wellBox, entry.reckoned.last);
    }
    standFace(button, latched.size > 0 ? 'inactive-tab' : 'charcoal', button.wellBox);
  };

  // Dead through the end of turn's play-out: on the chronicles it passes through, the reckoning reads
  // the income again after the income, the strikes still in hand counted a second time, and the
  // income alone after the discard.
  const reckon = (): void => {
    const read = live && rendered !== undefined ? reckoned(catalogue, rendered) : undefined;
    for (const entry of entries) {
      const reckoning = reckoningOf(read, entry.key);
      entry.reckoned.last = reckoning;
      showReckoning(entry, reckoning, space);
      const { threshold } = entry;
      if (threshold !== undefined && rendered !== undefined) {
        const { mark, size, stock } = threshold;
        asThresholdBar(mark, size, stock, cityBarOf(rendered, stock, read?.stocks[stock]));
      }
      ink(entry);
    }
  };

  const render = (chronicle: Chronicle): void => {
    for (const entry of readingsTicking) stopMotion(scene, entry.ticking);
    readingsTicking = [];
    for (const entry of entries) {
      const count = readingOf(chronicle, entry.key);
      entry.ticking.count = count;
      entry.value.setText(readsAs(chronicle, entry.key, count));
    }
    rendered = chronicle;
    waiting = actsWaiting(catalogue, chronicle);
    reckon();
    dress();
  };

  /** Every reading that changed ticks to where it stands. */
  const tick = (chronicle: Chronicle): Promise<void> | undefined => {
    const moved = entries.filter(
      (entry) => entry.ticking.count !== readingOf(chronicle, entry.key),
    );
    if (moved.length === 0) return undefined;
    readingsTicking = moved;

    return Promise.all(
      moved.map((entry) =>
        ended(
          scene.tweens.add({
            targets: entry.ticking,
            count: readingOf(chronicle, entry.key),
            duration: READING_TICK,
            ease: EASE,
            onUpdate: () =>
              entry.value.setText(readsAs(chronicle, entry.key, Math.round(entry.ticking.count))),
          }),
        ),
      ),
    ).then(() => {
      // A render while these were ticking took them down and painted the readings it stands on.
      if (readingsTicking === moved) render(chronicle);
    });
  };

  /**
   * The stages under a tick the bar played: it answers each of them with nothing to wait on and
   * renders none of them, or every reading the tick moved would snap back to theirs.
   */
  const claimed = new Set<Stage>();

  const grouped = (stage: Group): Promise<void> | undefined => {
    switch (stage.name) {
      case 'grow':
        for (const held of walked(stage.stages)) claimed.add(held);
        return tick(stage.chronicle);
      case 'income':
      case 'played':
      case 'refused':
      case 'assign':
      case 'claim':
      case 'neutral-played':
      case 'strike':
      case 'turn':
      case 'enemy-phase':
      case 'capstone-landing':
      case 'capstone-continued':
      case 'deal':
      case 'answer':
      case 'reward':
      case 'choice':
      case 'attack':
      case 'capture':
        return undefined;
    }
  };

  return {
    render,
    play(stage: Stage): Promise<void> | undefined {
      if (claimed.delete(stage)) return Promise.resolve();
      switch (stage.kind) {
        case 'change':
          return undefined;
        case 'group':
          return grouped(stage);
      }
    },
    live(on: boolean): void {
      live = on;
      reckon();
    },
    latch(shown: ReadonlySet<Resource>): void {
      latched = shown;
      dress();
    },
    isPaper(object: Phaser.GameObjects.GameObject): boolean {
      return object === paper;
    },
    readingBox(key: BarReading): Box {
      return onTheStratum(entries[READINGS.indexOf(key)].wellBox);
    },
    yieldOverlayButtonBox(): Box {
      return onTheStratum(button.wellBox);
    },
    stockOnPill(): Resource | undefined {
      return RESOURCES.find((resource) => entries[READINGS.indexOf(resource)].reckoned.last.taken);
    },
  };
}

/** How wide a space after a value stands: how far after it its reckoning starts. */
export function valueSpace(scene: Phaser.Scene): number {
  return measured(scene, ' ', VALUE_STYLE);
}

/** How wide a reckoning of two digits stands on its pill: what every reading's room is measured with. */
function pillRoom(scene: Phaser.Scene): number {
  const loss = measured(scene, text('reading.minus', { count: '00' }), {
    ...RECKONING_STYLE,
    fontStyle: ON_THE_PILL,
  });
  return loss + 2 * PILL_PAD.x;
}

/** How wide that text stands in that style, its own box. */
function measured(scene: Phaser.Scene, shown: string, style: SizedStyle): number {
  const sample = addText(scene, 0, 0, shown, style);
  const { width } = ownBoxOf(sample);
  sample.destroy();
  return width;
}

/**
 * The room after a reading's glyph that no value moves: the widest value it reads, a space, and a
 * reckoning of two digits on its pill. A value wider than that grows into the gap after the reading,
 * its reckoning with it.
 */
function roomOf(scene: Phaser.Scene, key: BarReading, space: number, pill: number): number {
  return measured(scene, widestOf(key), VALUE_STYLE) + space + pill;
}

/** The widest value a reading reads. */
function widestOf(key: BarReading): string {
  switch (key) {
    case 'idle':
      return text('reading.over', { count: '00', over: '00' });
    case 'food':
    case 'culture':
      return '00';
    case 'production':
    case 'military':
    case 'money':
    case 'science':
      return '000';
  }
}

/** The symbol whose glyph a reading wears. */
function chipSymbol(key: BarReading): CastSymbol {
  switch (key) {
    case 'idle':
      return 'population';
    case 'food':
    case 'production':
    case 'military':
    case 'money':
    case 'science':
    case 'culture':
      return key;
  }
}

/** A reading's smaller glyph, a side of its square. */
export const READING_GLYPH = 10 * Math.SQRT2;

/** A glyph of `READING_GLYPH` standing at that point. */
export function chipAt(
  scene: Phaser.Scene,
  { x, y }: Point,
  symbol: CastSymbol,
  paint?: GlyphPaint,
): Phaser.GameObjects.Container {
  return glyphOf(scene, symbol, READING_GLYPH, paint).setPosition(x, y);
}

/**
 * A reading named `reading-<name>`, its value `reading-<name>-value`, whose tooltip is raised under
 * it, reacting to a left click while `clicks` holds, the click heard as `sound`. The caller adds its
 * parts to the bar and places it.
 */
export function createReading(
  scene: Phaser.Scene,
  tooltip: Tooltip,
  shown: {
    name: string;
    symbol: CastSymbol;
    tip: () => Tip;
    clicks?: () => boolean;
    sound?: SoundEffectName;
  },
): Reading {
  const chip = glyphOf(scene, shown.symbol, BAR_GLYPH);
  const value = createValue(scene, `reading-${shown.name}`);
  const hover = createBarZone(scene, tooltip, `reading-${shown.name}`, shown.tip, () => ({
    clicks: shown.clicks?.() === true,
    sound: shown.sound,
    rests: true,
  }));
  return { chip, value, hover };
}

/** A zone of a bar named `name`, as high as the bar, raising its tooltip under it and reacting as `pointing` answers. */
function createBarZone(
  scene: Phaser.Scene,
  tooltip: Tooltip,
  name: string,
  tip: () => Tip,
  pointing: () => Pointing,
): Phaser.GameObjects.Zone {
  const hover = scene.add.zone(0, 0, 1, BAR_HEIGHT).setOrigin(0, 0).setName(name).setInteractive();
  reactsTo(hover, pointing);
  onHover(
    hover,
    () => {
      const { title, message } = tip();
      tooltip.under(hover, message, hover.getBounds().x, BAR_HEIGHT + STANDOFF, title);
    },
    () => tooltip.hide(),
  );
  return hover;
}

/**
 * The yield overlay button, its zone named `yield-overlay-button`, its well `yield-overlay-button-well`
 * and its sign `yield-overlay-button-sign`: the six resources' glyphs on a ring, food's at the top and
 * the rest clockwise in the bar's order. The caller places it.
 */
function createYieldOverlayButton(
  scene: Phaser.Scene,
  bar: Phaser.GameObjects.Container,
  tooltip: Tooltip,
): Omit<YieldOverlayButton, 'wellBox'> {
  const name = 'yield-overlay-button';
  const radius = RING_RADIUS * YIELD_OVERLAY_SIGN;
  const ring = RESOURCES.map((resource, at) => {
    const angle = (at / RESOURCES.length) * 2 * Math.PI - Math.PI / 2;
    return glyphOf(scene, resource, RING_GLYPH * YIELD_OVERLAY_SIGN).setPosition(
      radius * Math.cos(angle),
      radius * Math.sin(angle),
    );
  });
  const sign = scene.add.container(0, 0, ring).setName(`${name}-sign`);
  const face = scene.add.container(0, 0, [sign]);
  const well = createChromeWell(scene, `${name}-well`).setVisible(false);
  const hover = createBarZone(
    scene,
    tooltip,
    name,
    () => ({ message: text('button.yield-overlay') }),
    () => ({ clicks: true, sound: 'switch', rests: true }),
  );
  bar.add([well, face, hover]);
  return { sign, face, well, hover };
}

/** The yield overlay button where the layout stands it, its sign about the middle of its place. */
function placeYieldOverlayButton(
  button: Omit<YieldOverlayButton, 'wellBox'>,
  { at, zone }: Placed,
): YieldOverlayButton {
  button.sign.setPosition(at + YIELD_OVERLAY_SIGN / 2, BAR_HEIGHT / 2);
  placeBarZone(button.hover, zone);
  return { ...button, wellBox: wellBoxOf(zone) };
}

/** A reading's value reading nothing yet, named `<name>-value`, standing from its left end. */
export function createValue(scene: Phaser.Scene, name: string): Phaser.GameObjects.Text {
  return addText(scene, 0, 0, '', VALUE_STYLE).setOrigin(0, 0.5).setName(`${name}-value`);
}

/**
 * A reading's reckoning reading nothing yet, named `<name>-reckoning`, and its pill `<name>-pill`,
 * hidden, both about a middle `middle` down; `showReckoning` places them after the value.
 */
export function createReckoning(
  scene: Phaser.Scene,
  name: string,
  middle: number,
): Pick<Reckoner, 'reckoning' | 'pill'> {
  // Rounded past any height it is given: Phaser rounds a rectangle to half its smaller side at most.
  const pill = scene.add
    .rectangle(0, middle, 1, 1, LOOK.takenPastNothing)
    .setRounded(BAR_HEIGHT)
    .setName(`${name}-pill`)
    .setVisible(false);
  const reckoning = addText(scene, 0, middle, '', RECKONING_STYLE)
    .setOrigin(0, 0.5)
    .setName(`${name}-reckoning`);
  return { reckoning, pill };
}

function createEntry(
  scene: Phaser.Scene,
  bar: Phaser.GameObjects.Container,
  tooltip: Tooltip,
  key: BarReading,
  room: number,
  tip: () => Tip,
  clicks: () => boolean,
): Omit<Entry, 'wellBox'> {
  const reading = createReading(scene, tooltip, {
    name: key,
    symbol: chipSymbol(key),
    tip,
    clicks,
    sound: managesCity(key) ? undefined : 'switch',
  });
  const { chip, value, hover } = reading;
  const { reckoning, pill } = createReckoning(scene, `reading-${key}`, BAR_HEIGHT / 2);
  const threshold = thresholdBarUnder(scene, key, readingWidth(room));
  // The well is added first, so the reading it holds is painted inside it.
  const well = createChromeWell(scene, `reading-${key}-well`).setVisible(false);
  const face = scene.add.container(0, 0, [
    chip,
    value,
    pill,
    reckoning,
    ...(threshold === undefined ? [] : [threshold.mark]),
  ]);
  bar.add([well, face, hover]);
  return {
    ...reading,
    key,
    reckoning,
    pill,
    threshold,
    room,
    face,
    well,
    ticking: { count: 0 },
    reckoned: { last: NOTHING_RECKONED },
  };
}

/** The threshold's bar a reading that long wears under it, named `reading-<key>-bar`: food's and culture's alone. */
function thresholdBarUnder(
  scene: Phaser.Scene,
  key: BarReading,
  length: number,
): ThresholdBar | undefined {
  switch (key) {
    case 'food':
    case 'culture': {
      const size = { length, width: THRESHOLD_BAR_WIDTH };
      return {
        mark: thresholdBarMarker(scene).setName(`reading-${key}-bar`),
        size,
        stock: key,
      };
    }
    case 'production':
    case 'military':
    case 'money':
    case 'science':
    case 'idle':
      return undefined;
  }
}

/** How wide a reading's content stands for the bar's row, its value taking the width handed. */
export function readingWidth(value: number): number {
  return BAR_GLYPH + GLYPH_TO_VALUE + value;
}

/** A reading where the layout stands it. */
export function placeReading({ chip, value, hover }: Reading, { at, zone }: Placed): void {
  placeGlyphAndValue(chip, value, BAR_GLYPH, at, BAR_HEIGHT / 2);
  placeBarZone(hover, zone);
}

/** A zone of a bar where the layout stands it, covering the bar's height less the edge at its foot. */
function placeBarZone(hover: Phaser.GameObjects.Zone, zone: Zone): void {
  hover.setPosition(zone.x, 0).setSize(zone.width, BAR_HEIGHT - 1);
}

/** The box a well over that zone of the bar is drawn over. */
function wellBoxOf(zone: Zone): Box {
  return { x: zone.x, y: 0, width: zone.width, height: BAR_HEIGHT };
}

/** A glyph that wide standing from `at`, about `middle`, and a value starting just past it. */
export function placeGlyphAndValue(
  chip: Phaser.GameObjects.Container,
  value: Phaser.GameObjects.Text,
  glyph: number,
  at: number,
  middle: number,
): void {
  chip.setPosition(at + glyph / 2, middle);
  const start = at + glyph + GLYPH_TO_VALUE;
  value.setPosition(start, middle);
  value.x += start - ownBoxOf(value).x;
}

/** One reading where the row stands it, its threshold's bar under it, and the box its well is drawn over. */
function place(entry: Omit<Entry, 'wellBox'>, placed: Placed): Entry {
  placeReading(entry, placed);
  const { threshold } = entry;
  threshold?.mark.setPosition(
    placed.at + threshold.size.length / 2,
    BAR_HEIGHT / 2 + THRESHOLD_BAR_DROP + THRESHOLD_BAR_WIDTH / 2,
  );
  return { ...entry, wellBox: wellBoxOf(placed.zone) };
}

/**
 * A reading's reckoning reading what it is handed, a space after the value, on its pill where it is
 * taken past nothing, set heavier there.
 */
export function showReckoning(
  { value, reckoning, pill }: Reckoner,
  { count, taken }: Reckoned,
  space: number,
): void {
  // Each of the two writes compares before it redraws (phaser/src/gameobjects/text/Text.js:653-658,
  // phaser/src/gameobjects/text/TextStyle.js:661-671).
  reckoning.setText(signedCount(count)).setFontStyle(taken ? ON_THE_PILL : '');
  const after = ownBoxOf(value);
  const start = after.x + after.width + space;
  reckoning.x += (taken ? start + PILL_PAD.x : start) - ownBoxOf(reckoning).x;
  pill.setVisible(taken);
  if (!taken) return;
  const number = ownBoxOf(reckoning);
  const width = number.width + 2 * PILL_PAD.x;
  const height = number.height + 2 * PILL_PAD.y;
  if (pill.width !== width || pill.height !== height) pill.setSize(width, height);
  pill.setPosition(start + width / 2, reckoning.y);
}

/** A reading's value and reckoning inked for what it stands on and what the reckoning reads. */
export function inkReckoner(
  { value, reckoning }: Reckoner,
  on: StandsOn,
  { count, taken }: Reckoned,
): void {
  const inks = INKS[on];
  inked(value, inks.value);
  inked(
    reckoning,
    taken ? LOOK.takenPastNothingInk : count > 0 ? inks.gain : count < 0 ? inks.loss : inks.value,
  );
}

/** A reading stood on what it stands on, as `standFace` stands it, its value and its reckoning inked for it. */
export function standReading(
  reading: Reckoner & SitsInAWell,
  on: StandsOn,
  box: Box,
  reckoned: Reckoned,
): void {
  standFace(reading, on, box);
  inkReckoner(reading, on, reckoned);
}

/**
 * What sits in a well of a bar stood on what it stands on: in a well or on the gold, that piece laid
 * over the box and the face pressed down into it, and on the charcoal neither.
 */
function standFace({ face, well }: SitsInAWell, on: StandsOn, box: Box): void {
  const down = on !== 'charcoal';
  well.setVisible(down);
  if (down) placeChromeWell(well, on, box);
  face.setPosition(down ? SUNK : 0, down ? SUNK : 0);
}

/** What a reading's tooltip reads on the chronicle: its name over its sentence. */
export function readingTip(chronicle: Chronicle, key: BarReading): Tip {
  return { title: nameOf(chronicle, key), message: text(`tooltip.${key}`) };
}

/** What a reading's tooltip names it on the chronicle: food and culture with their stock over its threshold. */
function nameOf(chronicle: Chronicle, key: BarReading): string {
  switch (key) {
    case 'food':
    case 'culture':
      return text(`label.${key}`, {
        count: chronicle.resources[key],
        over: thresholdOf(chronicle, key),
      });
    case 'production':
    case 'military':
    case 'money':
    case 'science':
    case 'idle':
      return text(`label.${key}`);
  }
}

/** The number a reading's tick runs through: a stock, or the idle population. */
function readingOf(chronicle: Chronicle, key: BarReading): number {
  switch (key) {
    case 'idle':
      return idle(chronicle);
    case 'food':
    case 'production':
    case 'military':
    case 'money':
    case 'science':
    case 'culture':
      return chronicle.resources[key];
  }
}

/** How a reading paints that count: a stock alone, and the idle population over the population. */
function readsAs(chronicle: Chronicle, key: BarReading, count: number): string {
  switch (key) {
    case 'idle':
      return text('reading.over', { count, over: chronicle.population });
    case 'food':
    case 'production':
    case 'military':
    case 'money':
    case 'science':
    case 'culture':
      return String(count);
  }
}

/** The readings whose act in city mode is waiting on the player. */
function actsWaiting(catalogue: Catalogue, chronicle: Chronicle): ReadonlySet<BarReading> {
  const waiting = new Set<BarReading>();
  if (claimWaiting(catalogue, chronicle)) waiting.add('culture');
  if (assignWaiting(chronicle)) waiting.add('idle');
  return waiting;
}

/**
 * What ending the turn would do to a reading: the count it moves by, and whether it is a stock taken
 * past nothing or the population taken; nothing where no reckoning is read.
 */
export function reckoningOf(read: Reckoning | undefined, key: BarReading): Reckoned {
  if (read === undefined) return NOTHING_RECKONED;
  switch (key) {
    case 'idle':
      return { count: read.population, taken: read.population < 0 };
    case 'food':
    case 'production':
    case 'military':
    case 'money':
    case 'science':
    case 'culture':
      return { count: read.stocks[key], taken: read.pastNothing.has(key) };
  }
}

/** How a count of what moves paints: signed, and nothing where it moves nothing. */
export function signedCount(count: number): string {
  if (count > 0) return text('reading.plus', { count });
  if (count < 0) return text('reading.minus', { count: -count });
  return '';
}
