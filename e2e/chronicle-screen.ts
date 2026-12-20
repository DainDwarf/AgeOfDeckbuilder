import { randomUUID } from 'node:crypto';
import { expect, type Locator, type Page } from '@playwright/test';
import type Phaser from 'phaser';
import { CATALOGUE } from '../src/content/catalogue';
import {
  addedTo,
  bought,
  type Campaign,
  type Choices,
  civilizationIn,
  learningsShown,
  openingChoices,
  type Payment,
  paidInto,
  TUTORIALS,
  type Tutorial,
  tutorialSeen,
  tutorialsForgotten,
} from '../src/rules/campaign';
import {
  aimOf,
  built,
  type CardKind,
  featurePlaced,
  firstRefusal,
  gained,
  improvementPlaced,
  made,
  outside,
  slotFree,
  terraformed,
} from '../src/rules/cards';
import {
  type Aim,
  achievementOf,
  ageOf,
  ageUnlockedBy,
  type Civilization,
  cardOf,
  costOf,
  damageOf,
  type Entering,
  entered,
  fullHealth,
  type InfluenceCard,
  neutralOf,
  neutralScriptOf,
  placingOf,
  standsOnEntering,
  strikeOf,
  technologyOf,
  unitKind,
} from '../src/rules/catalogue';
import {
  admitted,
  anythingByHand,
  apply,
  broughtInRange,
  byHand,
  countOn,
  launchedFromCampaign,
  outcome,
  reckoned,
  refusalOf,
  type UnitCommand,
  unitsToAct,
} from '../src/rules/chronicle';
import {
  arrived,
  claimable,
  cultureThreshold,
  growthThreshold,
  warDeclared,
} from '../src/rules/city';
import { enemyEntering } from '../src/rules/enemies';
import {
  CENTRE,
  cornerKey,
  distance,
  neighbours,
  riversAlong,
  runsAlong,
  type Tile,
  type TileCoords,
  tileAt,
  tileKey,
  tilesBeside,
} from '../src/rules/map';
import { buildingKind, featureKind, improvementKind } from '../src/rules/map-kinds';
import { RESOURCES, type Resource } from '../src/rules/resources';
import { freshCampaign, readSave, type Save, type SaveRead, writeSave } from '../src/rules/save';
import { addedToDrawPileTop, answerRefusal, offered, unitDamaged } from '../src/rules/schedule';
import { charted, chartedAt, inSight } from '../src/rules/sight';
import {
  type Aimed,
  type Change,
  followed,
  type Group,
  type Stage,
  unchanged,
  walked,
} from '../src/rules/stages';
import {
  type CardId,
  type Chronicle,
  type ChronicleAchievement,
  type ChronicleCard,
  capstoneLanded,
  type Deal,
  holderOf,
  idle,
  playable,
} from '../src/rules/state';
import {
  actsAsEnemy,
  type Faction,
  relationsOf,
  standsOn,
  type Unit,
  type UnitStats,
  unitAt,
  unitOf,
} from '../src/rules/units';
import { tileYield } from '../src/rules/yields';
import {
  ANIMATION_SPEED_ENTRY,
  ANIMATION_SPEEDS,
  serialiseAnimationSpeed,
} from '../src/ui/animation-speed';
import { type Bindings, DEFAULTS, STORED, serialiseControls, UPRIGHT } from '../src/ui/bindings';
import { UNIT_BOB } from '../src/ui/breath';
import { CARD_WIDTH } from '../src/ui/card-frames';
import { heightOf } from '../src/ui/card-shape';
import { glyphFileOf, type PileKind } from '../src/ui/cast';
import {
  BUTTONS,
  type ButtonLook,
  type ButtonPiece,
  FIELD,
  INACTIVE_TAB,
  SHADOW_MARGIN,
  STEEL,
} from '../src/ui/chrome-kit';
import type { ChronicleScene } from '../src/ui/chronicle-scene';
import { inCollectionOrder, type PileStack, pileStacksOf } from '../src/ui/collection-layout';
import { CURSORS, type Cursor } from '../src/ui/cursor';
import type { Point } from '../src/ui/design-space';
import { eventName } from '../src/ui/event-text';
import { cardFaceAtStart, type Face, namedFace, terrainFace, terrainOnTile } from '../src/ui/face';
import { type BarReading, css, drained, LOOK, multiplied } from '../src/ui/look';
import { eventLore } from '../src/ui/lore';
import { latticeAt, unitPaintingOf } from '../src/ui/marks';
import type { NavbarScreen } from '../src/ui/navbar';
import { refused, type Said } from '../src/ui/refusal-lines';
import type { Name } from '../src/ui/run-label';
import { SAVE_ENTRY } from '../src/ui/save-entry';
import {
  ageName,
  cardName,
  referenceName,
  regionName,
  type TextKey,
  technologyName,
  text,
} from '../src/ui/text';
import { layOutRun, namedOnce, type Reference, type Run, referencesIn } from '../src/ui/text-run';
import { mapFrameOf } from '../src/ui/tray-layout';
import { type YieldRise, yieldRiseOf } from '../src/ui/yield-rise';
import { learnedWithNeeds } from '../tools/learned-with-needs';

/** What the page answers of a reading: its value, or what a read of it throws. */
type Answer<T> = { value: T } | { complaint: string };

/** What the page answers of one name, each reading as `Reading` reads it. */
type PageReading = {
  standing: boolean;
  count: number;
  text: string | undefined;
  ink: string | undefined;
  dimmed: boolean | undefined;
  selected: boolean | undefined;
  card: string | undefined;
  shows: Answer<boolean>;
  fill: Answer<number | undefined>;
  bar: Answer<BarParts>;
  tint: Answer<number | undefined>;
  tints: (number | undefined)[];
  strengths: number[];
  glyphColours: Answer<number[]>;
  glyphsDrawn: Answer<string[]>;
  place: Answer<{ x: number; y: number }>;
  placeOnScreen: Answer<OnScreen>;
  axes: Answer<Axes>;
  scale: Answer<number>;
  commandsHeld: Answer<number>;
  ringed: Answer<boolean>;
  rules: Answer<string>;
  rulesRead: Answer<string[]>;
  numbers: Answer<string[]>;
  answerText: Answer<string>;
  answerRead: Answer<string[]>;
  names: Answer<DrawnName[]>;
  onScreen: Answer<OnScreen>;
  frame: Answer<string>;
  texture: Answer<string>;
  kindLabelOnScreen: Answer<Spot>;
  windowOnScreen: Answer<OnScreen>;
  art: Answer<string>;
  windowUnit: Answer<UnitMarkShown | undefined>;
  influence: Answer<{ text: string; onScreen: Spot }>;
  discs: Answer<DiscRead[]>;
  stats: Answer<StatShown[]>;
  answerNameOnScreen: Answer<Spot>;
  repeat: Answer<Repeat>;
  boundsOnScreen: Answer<Frame>;
  across: Answer<Across>;
  scrolled: Answer<Scrolled>;
};

declare global {
  interface Window {
    /**
     * The named object and the camera that paints it, on whichever running scene it stands. A name
     * may sit any depth down inside a Layer or a container, so `children.getByName` finds nothing.
     */
    named?: (
      name: string,
    ) =>
      | { object: Phaser.GameObjects.GameObject; camera: Phaser.Cameras.Scene2D.Camera }
      | undefined;
    /** What one name reads on the running scenes. */
    readName?: (name: string) => PageReading;
    /** What the face the infopanel stands reads, as a name reads; it reads none while it stands no face. */
    readPanelFace?: () => PageReading;
    /** The named Layer's or container's own objects that are shown. */
    shownIn?: (name: string) => Phaser.GameObjects.GameObject[] | undefined;
    /**
     * Whether the named object's rise has ended: it stands at full strength and no tween plays on it.
     * A tween can write its end value a frame before it completes (`docs/PHASER.md`).
     */
    riseEnded?: (name: string) => boolean;
    /** The keys of the tiles the map lights for a unit: the reach's landings and steps. */
    litKeys?: () => string[];
    /** Each ring the map shows: the key of the tile its unit stands on, its colour and its size. */
    ringsShown?: () => UnitRingShown[];
    /** Each flourish of a tile entering a border the map shows. */
    flourishesShown?: () => FlourishShown[];
    /**
     * How many faces the map shows, the marks of its terrain named for their tile, the beaches and
     * the voids left out; and how many of them that tint darkens.
     */
    faceCounts?: (fog: number) => { shown: number; inFog: number };
    /** What the unit mark standing on the tile of that key shows, and nothing where none stands. */
    unitMarkOn?: (key: string) => UnitMarkShown | undefined;
    /** The faction sign the tile of that key shows, a city's or a camp's, and nothing where it shows none. */
    tileSignOn?: (key: string) => DiscShown | undefined;
    /** The site's pointer the tile of that key shows, and nothing where it shows none. */
    sitePointerShownOn?: (key: string) => PointerShown | undefined;
    /** The image a `glyphMark` draws its glyph in, its outline left out. */
    glyphIn?: (mark: Phaser.GameObjects.GameObject) => Phaser.GameObjects.Image;
    /** `hear` called at each frame of the map standing, until the map stops. */
    onMapFrame?: (hear: () => void) => void;
  }
}

/** The tile the city stands on, for a spec whose chronicle has settled it. */
export function playerCityTile(chronicle: Chronicle): TileCoords {
  if (chronicle.city === undefined) throw new Error('the city of this chronicle stands nowhere');
  return chronicle.city;
}

/** The first influence card of the catalogue of that kind whose influence `gains` holds of. */
export function influenceCardGaining(
  kind: InfluenceCard['kind'],
  gains: (influence: number) => boolean,
): CardId {
  const found = Object.entries(CATALOGUE.cards).find(
    ([, card]) => card.kind === kind && gains(card.influence),
  );
  if (found === undefined) throw new Error(`the catalogue holds no such ${kind}`);
  return found[0];
}

/** The chronicle with each card added to the top of its draw pile, in turn. */
export function withOnTop(chronicle: Chronicle, ids: readonly CardId[]): Chronicle {
  return ids.reduce((held, id) => addedToDrawPileTop(CATALOGUE, held, id).chronicle, chronicle);
}

/** The technology whose achievement counts what the city holds, which claims alone reach. */
export const HOLDING = 'agriculture';

/** The name the technology's pinned achievement stands under on the chronicle screen. */
export function pinnedAchievement(technology: string): string {
  return `pinned-achievement-${technology}`;
}

/** The row of the chronicle's achievement that earns the technology; one it does not read throws. */
export function rowOf(chronicle: Chronicle, technology: string): ChronicleAchievement {
  const row = chronicle.achievements.find(
    ({ id }) => achievementOf(CATALOGUE, chronicle.age, id).technology === technology,
  );
  if (row === undefined)
    throw new Error(`the chronicle reads no achievement earning ${technology}`);
  return row;
}

/**
 * The first seed's chronicle launched from the campaign as `settledOn` launches it, settled bare and
 * taken by claims alone to the one that reaches the achievement earning `HOLDING`: the chronicle
 * before that claim's culture is gained, the tile it claims, and the chronicle it leaves.
 */
export function lastClaimToHolding(campaign: Campaign): {
  before: Chronicle;
  tile: TileCoords;
  reached: Chronicle;
} {
  return firstSeed(`reaches the achievement earning ${HOLDING} by claims`, (seed) => {
    let chronicle = settledOn(seed, [], campaign);
    for (;;) {
      const counted = countOn(CATALOGUE, chronicle, rowOf(chronicle, HOLDING));
      const culture = cultureGained(chronicle);
      const next = claimable(CATALOGUE, culture, 'player')
        .map((tile) => ({
          tile,
          claimed: claimedOn(culture, tile),
        }))
        .find(({ claimed }) => {
          const row = rowOf(claimed, HOLDING);
          return row.reached || countOn(CATALOGUE, claimed, row) > counted;
        });
      if (next === undefined) return undefined;
      if (rowOf(next.claimed, HOLDING).reached) {
        return { before: chronicle, tile: next.tile, reached: next.claimed };
      }
      chronicle = next.claimed;
    }
  });
}

/**
 * The chronicle one claim short of the achievement earning `HOLDING`, its claim's culture gained and
 * charted as a command is; the tiles whose claim reaches it, in the order the rules list them.
 */
export function oneClaimShort(campaign: Campaign): { paid: Chronicle; reaching: TileCoords[] } {
  const paid = charted(CATALOGUE, cultureGained(lastClaimToHolding(campaign).before));
  const reaching = claimable(CATALOGUE, paid, 'player').filter(
    (tile) => rowOf(claimedOn(paid, tile), HOLDING).reached,
  );
  expect(rowOf(paid, HOLDING).reached).toBe(false);
  expect(reaching.length).toBeGreaterThan(0);
  return { paid, reaching };
}

/** In the page: whether a flourish shows over a row of the ledger. */
export function rowFlourishing(): boolean {
  return (window.shownIn?.('pinned-flourishes') ?? []).length > 0;
}

/** The chronicle `lastClaimToHolding` reaches. */
export function reachedByClaims(campaign: Campaign): Chronicle {
  return lastClaimToHolding(campaign).reached;
}

/**
 * A new campaign that has seen every tutorial but those `unseen` names: with none named, the campaign
 * the helpers building or planting a chronicle default to, so that a chronicle they open meets none.
 */
export function tutoredCampaign(unseen: readonly Tutorial[] = []): Campaign {
  return tutoredAs(freshCampaign(CATALOGUE), unseen);
}

/** The campaign with the tutorials it has seen forgotten, then every one seen but those `unseen` names. */
export function tutoredAs(campaign: Campaign, unseen: readonly Tutorial[]): Campaign {
  return TUTORIALS.filter((tutorial) => !unseen.includes(tutorial)).reduce(
    tutorialSeen,
    tutorialsForgotten(campaign),
  );
}

/**
 * The chronicle the rules launch on the seed on the game's content from the campaign, a new one
 * unless one is given, on the choices given, or those the launch screen opens on over it.
 */
export function launchedAs(
  seed: number,
  campaign = tutoredCampaign(),
  choices = openingChoices(CATALOGUE, campaign),
): Chronicle {
  return launchedFromCampaign(CATALOGUE, campaign, choices, seed).chronicle;
}

/**
 * The civilization the launch screen opens on over the campaign, a new one unless one is given, as a
 * chronicle is launched on it.
 */
export function civilizationOpened(campaign = tutoredCampaign()): Civilization {
  return civilizationIn(CATALOGUE, campaign, openingChoices(CATALOGUE, campaign).civilization);
}

/**
 * A tile of the centre part the settle, first in the hand of a chronicle launched, admits: not the
 * middle one, which stands under the settle phase's panel, where a press lands on the panel.
 */
export function settleTile(opened: Chronicle): TileCoords {
  const settle = aimOf(cardOf(CATALOGUE, opened.hand[0].id));
  if (settle.aim !== 'tile') throw new Error(`${opened.hand[0].id} is aimed at no tile`);
  const centre = new Set(opened.centre.map(tileKey));
  const tile = admitted(CATALOGUE, opened, settle).find(
    (coord) => centre.has(tileKey(coord)) && tileKey(coord) !== tileKey(CENTRE),
  );
  if (tile === undefined) throw new Error('the settle admits no tile of the centre part');
  return tile;
}

/**
 * A chronicle launched as `launchedAs` launches it and settling headlessly, on the settle phase still:
 * the city section's card, first in hand, played on the centre tile, and the ones `onCity` names
 * played on the city's tile.
 */
export function settlingOn(
  seed: number,
  onCity: readonly CardId[] = [],
  campaign = tutoredCampaign(),
  choices = openingChoices(CATALOGUE, campaign),
): Chronicle {
  let settling = playedOn(launchedAs(seed, campaign, choices), 0, CENTRE);
  const city = playerCityTile(settling);
  for (const card of onCity)
    settling = playedOn(settling, idsOf(settling.hand).indexOf(card), city);
  return settling;
}

/** The chronicle `settlingOn` leaves with its settle phase ended, the rest of the hand in it. */
export function settledOn(
  seed: number,
  onCity: readonly CardId[] = [],
  campaign = tutoredCampaign(),
  choices = openingChoices(CATALOGUE, campaign),
): Chronicle {
  return outcome(
    apply(CATALOGUE, settlingOn(seed, onCity, campaign, choices), { type: 'end-turn' }),
  );
}

/** The chronicle the card at that place in the hand leaves, played on the tile; a refusal throws. */
export function playedOn(chronicle: Chronicle, index: number, tile: TileCoords): Chronicle {
  return playedAs(chronicle, index, { aim: 'tile', tile });
}

/** The chronicle the card at that place in the hand leaves, played at nothing; a refusal throws. */
export function playedAtNothing(chronicle: Chronicle, index: number): Chronicle {
  return playedAs(chronicle, index, { aim: 'none' });
}

/**
 * The chronicle the card at that place in the hand leaves, played at the card lying at `card` in the
 * hand; a refusal throws.
 */
export function playedAtCard(chronicle: Chronicle, index: number, card: number): Chronicle {
  return playedAs(chronicle, index, { aim: 'hand', card: chronicle.hand[card].key });
}

/**
 * The chronicle the card at that place in the hand leaves, played at the unit standing on the tile;
 * a refusal throws.
 */
export function playedAtUnit(chronicle: Chronicle, index: number, tile: TileCoords): Chronicle {
  return playedAs(chronicle, index, { aim: 'unit', tile });
}

function playedAs(chronicle: Chronicle, index: number, aimed: Aimed): Chronicle {
  const held = chronicle.hand[index];
  const played =
    held && outcome(apply(CATALOGUE, chronicle, { type: 'play', key: held.key, ...aimed }));
  if (played === undefined || played === chronicle) {
    const card = held?.id ?? `no card at ${index}`;
    throw new Error(`seed ${chronicle.seed} refuses ${card} aimed as ${JSON.stringify(aimed)}`);
  }
  return played;
}

/** How far up a card comes before the release plays it or aims it, in design units, and then some. */
const DRAG = 140;

/** Where a named object's centre sits on the page, and what one design unit measures there. */
export type OnScreen = { x: number; y: number; unit: number };

/** Where a line of text a face draws sits on the page, its middle, and how wide and tall it stands there. */
type Spot = { x: number; y: number; width: number; height: number };

/** A name a face draws: where it sits on the page, and what it names. */
type DrawnName = { spot: Spot; reference: Reference };

/**
 * A stat a unit's card reads: the stat, the frame its sign draws, a badge's or a glyph's, its number,
 * and where its number sits on the page.
 */
export type StatShown = { stat: string; sign: string; number: string; onScreen: Spot };

/** A disc a face shows, a cost's, its influence's or its foot's: the frame its glyph draws, and its number. */
export type DiscRead = { glyph: string; number: string };

/** An object's left and right ends and its middle across, in design units. */
type Across = { left: number; right: number; middle: number };

/**
 * Where one step of an object's own along its x and along its y lands in the design space: its turn,
 * its two scales and their signs together.
 */
export type Axes = { x: { x: number; y: number }; y: { x: number; y: number } };

/** How far a panel stands scrolled, and how far it can. */
type Scrolled = { offset: number; overflow: number };

/**
 * What a unit's mark shows: the tints of its halo and its painting, nothing where one is untinted,
 * the frame its painting draws, the frame his canoe under it draws, its faction's sign, its badge and
 * its health bar, nothing where it wears none.
 */
export type UnitMarkShown = {
  halo: number | undefined;
  painting: number | undefined;
  paintedAs: string;
  canoe: string | undefined;
  sign: DiscShown | undefined;
  badge: DiscShown | undefined;
  bar: BarShown | undefined;
};

/**
 * A disc a unit's mark or a tile wears, a faction's sign or a unit's badge: its fill and its rim's
 * colour, the frame its glyph draws, and the glyph's tint.
 */
export type DiscShown = { disc: number; rim: number; glyph: string; ink: number | undefined };

/**
 * A site's pointer a tile wears: the tint multiplied into the pointer, nothing where it carries none,
 * the frame its sign draws, and the sign's tint.
 */
export type PointerShown = { tint: number | undefined; glyph: string; ink: number | undefined };

/**
 * A unit's health bar: the health it shows held and the health it shows an attack would remove, each
 * a share of the bar's length, and the file of the glyph at its foot.
 */
export type BarShown = { held: number; removed: number; glyph: string };

/**
 * The health bar a unit wears as the rules read it, with the attack of that damage read on it or
 * none: the health it holds and the health the attack would remove, the smaller of the damage and
 * the health held, as shares of its full health, and the skull at its foot where the attack would kill.
 */
export function barOf(unit: Unit, damage: number | undefined): Record<keyof BarShown, unknown> {
  const full = fullHealth(CATALOGUE, unit.stats);
  const { health } = unit.stats;
  return {
    held: expect.closeTo(health / full, 6),
    removed: expect.closeTo(Math.min(damage ?? 0, health) / full, 6),
    glyph: glyphFileOf(damage !== undefined && damage >= health ? 'killed' : 'health'),
  };
}

/** A part of a bar: the share of the bar's length it covers, none while it is hidden, and its colour at its strength. */
export type BarPartShown = { share: number; colour: number; strength: number };

/** What a bar shows: the part filled from its start, its foot or its left, and the part past that. */
export type BarParts = { filled: BarPartShown; past: BarPartShown };

/** Everything the run logged that it should not have; a clean run leaves it empty. */
export function watch(page: Page): string[] {
  const problems: string[] = [];
  page.on('console', (message) => {
    if (message.type() === 'error') problems.push(`console: ${message.text()}`);
  });
  page.on('pageerror', (error) => problems.push(`page: ${error.message}`));
  return problems;
}

/**
 * Closes the capstone's window standing by a press on the capstone once it stands whole, waits out
 * the landing that plays out after it, and rests: the back key is rebindable, and specs rebind it.
 */
export async function capstoneClosed(page: Page): Promise<void> {
  await restedWhole(page, 'capstone');
  await click(page, 'capstone-card-0');
  await expect.poll(() => standing(page, 'capstone')).toBe(false);
  await playedOut(page);
  await rested(page);
}

/** The pages `onDesignedSpeed` took out of the plant. */
const ON_DESIGNED_SPEED = new WeakSet<Page>();

/**
 * This page opens on the designed speed, called before its open. The entry is left alone, not
 * written: a write at every load would take back the speed a press kept across a reload.
 */
export function onDesignedSpeed(page: Page): void {
  ON_DESIGNED_SPEED.add(page);
}

/** The text written under the entry at every load of the pages this one loads from now on. */
export async function plantEntry(page: Page, entry: string, text: string): Promise<void> {
  await page.addInitScript(
    ({ entry, text }) => {
      window.localStorage.setItem(entry, text);
    },
    { entry, text },
  );
}

/** The words the browser refuses its storage in, here. */
export const STORAGE_REFUSED = 'the storage is refused';

/** The pages this one loads from now on refuse every access to their storage. */
export async function refuseStorage(page: Page): Promise<void> {
  await page.addInitScript((words) => {
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new DOMException(words, 'SecurityError');
      },
    });
  }, STORAGE_REFUSED);
}

/** The fastest speed the player can set, kept as the one the pages this one loads from now on find. */
async function plantFastestSpeed(page: Page): Promise<void> {
  const fastest = ANIMATION_SPEEDS[ANIMATION_SPEEDS.length - 1];
  await plantEntry(page, ANIMATION_SPEED_ENTRY, serialiseAnimationSpeed(fastest));
}

/**
 * Gives the pages this one loads from now on `window.named` and `window.readName`, and the fastest
 * speed unless `onDesignedSpeed` took the page.
 */
export async function readNames(page: Page): Promise<void> {
  if (!ON_DESIGNED_SPEED.has(page)) await plantFastestSpeed(page);
  await page.addInitScript(() => {
    const within = (
      list: Phaser.GameObjects.GameObject[],
      name: string,
      found: Phaser.GameObjects.GameObject[],
    ): Phaser.GameObjects.GameObject[] => {
      for (const child of list) {
        if (child.name === name) found.push(child);
        const inside = (child as Phaser.GameObjects.Container).list;
        if (Array.isArray(inside)) within(inside, name, found);
      }
      return found;
    };

    /** Every place a name may stand: each running scene's display list, under its main camera. */
    const places = (): {
      list: Phaser.GameObjects.GameObject[];
      camera: Phaser.Cameras.Scene2D.Camera;
    }[] =>
      (window.game?.scene.getScenes(true) ?? []).map((scene) => ({
        list: scene.children.list,
        camera: scene.cameras.main,
      }));

    /** Every object of the name on the running scenes, in the order walked, under its camera. */
    const everyNamed = (
      name: string,
    ): { object: Phaser.GameObjects.GameObject; camera: Phaser.Cameras.Scene2D.Camera }[] =>
      places().flatMap((place) =>
        within(place.list, name, []).map((object) => ({ object, camera: place.camera })),
      );

    /** Where an object's visibility may be taken from it: itself and every parent over it. */
    type Parented = {
      visible?: boolean;
      parentContainer?: Parented | null;
      displayList?: Parented | null;
    };

    // A Layer's or a Container's own `visible` hides its children, whose own flag stays up.
    const isShown = (object: Parented): boolean => {
      if (object.visible === false) return false;
      const parent = object.parentContainer ?? object.displayList;
      return parent === undefined || parent === null || isShown(parent);
    };

    const shownOf = <T extends { object: Phaser.GameObjects.GameObject }>(all: T[]): T[] =>
      all.filter(({ object }) => isShown(object as Parented));

    /** The first of the name that is shown, else the first: a pool keeps a name on what it hid. */
    const firstOf = <T extends { object: Phaser.GameObjects.GameObject }>(
      all: T[],
    ): T | undefined => shownOf(all)[0] ?? all[0];

    window.named = (name) => firstOf(everyNamed(name));

    window.shownIn = (name) => {
      const parent = window.named?.(name)?.object as Phaser.GameObjects.Container | undefined;
      return parent?.list.filter((child) => isShown(child as Parented));
    };

    // A stop keeps the scene's emitter and takes off only the transitions' listeners
    // (phaser/src/scene/Systems.js:774-790): a listener left on would hear every opening after.
    window.onMapFrame = (hear) => {
      const map = window.game?.scene.getScene('map');
      if (map === undefined || map === null) throw new Error('no chronicle screen stands');
      map.events.on('postupdate', hear);
      map.events.once('shutdown', () => map.events.off('postupdate', hear));
    };

    window.riseEnded = (name) => {
      const object = window.named?.(name)?.object;
      return (
        object !== undefined &&
        isShown(object as Parented) &&
        (object as Phaser.GameObjects.Layer).alpha === 1 &&
        !object.scene.tweens.isTweening(object)
      );
    };

    // The reach is one layer carrying the keys of the tiles it lights.
    window.litKeys = () => {
      const lit = window.shownIn?.('lit');
      if (lit === undefined) throw new Error('the map is not on the chronicle screen');
      return lit.flatMap((mark) => {
        const keys = mark.getData('lit') as string[] | undefined;
        if (keys === undefined) throw new Error(`the lit ${mark.type} names no tile`);
        return keys;
      });
    };

    // A ring is a container carrying its tile's key around one image, which the tint colours; a
    // breath scales the container.
    window.ringsShown = () => {
      const rings = window.shownIn?.('rings') as Phaser.GameObjects.Container[] | undefined;
      if (rings === undefined) throw new Error('the map is not on the chronicle screen');
      return rings.map((ring) => ({
        tile: ring.getData('tile') as string,
        colour: (ring.list[0] as Phaser.GameObjects.Image).tint,
        size: ring.scale,
      }));
    };

    // A flourish is `borderFlourishMark`'s in `src/ui/map-flourish.ts`, named for its tile: the tile
    // lit, laid then added, the line, then the glints.
    window.flourishesShown = () => {
      const flourishes = window.shownIn?.('flourishes') as Phaser.GameObjects.Layer[] | undefined;
      if (flourishes === undefined) throw new Error('the map is not on the chronicle screen');
      const bordered = flourishes.filter(({ name }) => name.startsWith('flourish-'));
      return bordered.map((flourish) => {
        const [laid, added, , ...glints] = flourish.list as [
          Phaser.GameObjects.Polygon,
          Phaser.GameObjects.Polygon,
          Phaser.GameObjects.Image,
          ...Phaser.GameObjects.Image[],
        ];
        return {
          tile: flourish.name.replace(/^flourish-/, ''),
          colours: [
            ...new Set([laid.fillColor, added.fillColor, ...glints.map(({ tint }) => tint)]),
          ],
          glints: glints
            .filter((glint) => isShown(glint as Parented))
            .map((glint) => ({ x: glint.x - laid.x, y: glint.y - laid.y })),
        };
      });
    };

    window.faceCounts = (fog) => {
      const marks = window.shownIn?.('terrain');
      if (marks === undefined) throw new Error('there is no terrain on the chronicle screen');
      const faces = marks.filter((mark) => mark.name.startsWith('tile-'));
      const inFog = faces.filter((face) => (face as Phaser.GameObjects.Image).tint === fog);
      return { shown: faces.length, inFog: inFog.length };
    };

    // A bar is `barMarker`'s in `src/ui/map-marks.ts`: its track, its ground the bar's whole length,
    // the part filled from its start and the part past that, laid along its longer side.
    const barPartsOf = (bar: Phaser.GameObjects.Container): BarParts => {
      const [, ground, filled, past] = bar.list as Phaser.GameObjects.Rectangle[];
      const flat = ground.width > ground.height;
      const shown = (part: Phaser.GameObjects.Rectangle): BarPartShown => ({
        share: part.visible ? (flat ? part.width / ground.width : part.height / ground.height) : 0,
        colour: part.fillColor,
        strength: part.fillAlpha,
      });
      return { filled: shown(filled), past: shown(past) };
    };

    // A `glyphMark` (`src/ui/glyphs.ts`) holds its outline, then the glyph itself.
    window.glyphIn = (mark) =>
      (mark as Phaser.GameObjects.Container).list[1] as Phaser.GameObjects.Image;

    const isGlyphMark = (object: Phaser.GameObjects.GameObject): boolean => {
      const held = (object as Partial<Phaser.GameObjects.Container>).list;
      return Array.isArray(held) && held.length === 2 && held.every(({ type }) => type === 'Image');
    };

    // A run's glyphs are `glyphMark`s beside its label in one container, where the label leaves
    // spaces for them, and Phaser centres each line on its width ceiled (`docs/PHASER.md`).
    const readRun = (label: Phaser.GameObjects.Text): string[] => {
      if (label.style.align !== 'center') throw new Error(`${label.name} is no centred text`);
      const glyphIn = window.glyphIn;
      if (glyphIn === undefined) throw new Error('the page reads no glyph');
      const lines = label.getWrappedText();
      const measure = (content: string): number => label.context.measureText(content).width;
      const { left = 0, right = 0, top: over = 0, bottom = 0 } = label.padding;
      const pitch = (label.height - over - bottom + label.lineSpacing) / lines.length;
      const top = label.y - label.displayOriginY + over;
      const middle = label.x - label.displayOriginX + left + (label.width - left - right) / 2;
      const read: { line: number; x: number; drawn: string }[] = [];
      for (const [line, content] of lines.entries()) {
        const width = Math.ceil(measure(content));
        for (const word of content.matchAll(/\S+/g)) {
          read.push({ line, x: measure(content.slice(0, word.index)) - width / 2, drawn: word[0] });
        }
      }
      for (const mark of label.parentContainer.list) {
        if (!isGlyphMark(mark) || !isShown(mark as Parented)) continue;
        const { x, y } = mark as Phaser.GameObjects.Container;
        read.push({
          line: Math.floor((y - top) / pitch),
          x: x - middle,
          drawn: glyphIn(mark).frame.name,
        });
      }
      return read
        .sort((one, other) => one.line - other.line || one.x - other.x)
        .map(({ drawn }) => drawn);
    };

    const tintOf = (image: Phaser.GameObjects.Image): number | undefined =>
      image.isTinted ? image.tint : undefined;

    // A disc stands before the `glyphMark` on it in the container holding both.
    const discShown = (disc: Phaser.GameObjects.Arc): DiscShown | undefined => {
      if (!isShown(disc as Parented)) return undefined;
      const holder = disc.parentContainer;
      const glyph = window.glyphIn?.(holder.list[holder.list.indexOf(disc) + 1]);
      if (glyph === undefined) throw new Error('the page reads no glyph');
      return {
        disc: disc.fillColor,
        rim: disc.strokeColor,
        glyph: glyph.frame.name,
        ink: tintOf(glyph),
      };
    };

    /** The circles a unit's mark holds: its faction sign's disc, then its badge's. */
    const unitDiscsOf = (
      mark: Phaser.GameObjects.Container,
    ): { sign: Phaser.GameObjects.Arc; badge: Phaser.GameObjects.Arc } => {
      const [sign, badge] = mark.list.filter(
        (one) => one.type === 'Arc',
      ) as Phaser.GameObjects.Arc[];
      if (sign === undefined || badge === undefined) {
        throw new Error('a unit mark holds no sign and badge');
      }
      return { sign, badge };
    };

    window.tileSignOn = (key) => {
      const sign = window.named?.(`faction-sign-${key}`)?.object as
        | Phaser.GameObjects.Container
        | undefined;
      return sign === undefined ? undefined : discShown(sign.list[0] as Phaser.GameObjects.Arc);
    };

    // A site's pointer is `sitePointerMarker`'s in `src/ui/map-own-marks.ts`: the pointer's image,
    // then the `glyphMark` of the sign on it.
    window.sitePointerShownOn = (key) => {
      const mark = window.named?.(`site-pointer-${key}`)?.object as
        | Phaser.GameObjects.Container
        | undefined;
      if (mark === undefined || !isShown(mark as Parented)) return undefined;
      const [pointer, sign] = mark.list;
      const glyph = window.glyphIn?.(sign);
      if (glyph === undefined) throw new Error('the page reads no glyph');
      return {
        tint: tintOf(pointer as Phaser.GameObjects.Image),
        glyph: glyph.frame.name,
        ink: tintOf(glyph),
      };
    };

    // A unit's mark is `unitMarker`'s in `src/ui/map-marks.ts`. Its frames end as `linedName`'s and
    // `haloName`'s in `src/ui/marks.ts`.
    const unitMarkShown = (mark: Phaser.GameObjects.Container, where: string): UnitMarkShown => {
      const images = mark.list.filter((one) => one.type === 'Image') as Phaser.GameObjects.Image[];
      const framed = (frame: string): Phaser.GameObjects.Image => {
        const image = images.find((one) => one.frame.name.endsWith(frame));
        if (image === undefined) throw new Error(`the unit mark ${where} draws no ${frame}`);
        return image;
      };
      const { sign, badge } = unitDiscsOf(mark);
      const glyphIn = window.glyphIn;
      if (glyphIn === undefined) throw new Error('the page reads no glyph');
      // The health bar is the mark's last container: the health held under the health removed, then
      // the `glyphMark` at its foot.
      const bar = mark.list.at(-1) as Phaser.GameObjects.Container | undefined;
      if (bar?.type !== 'Container') throw new Error(`the unit mark ${where} holds no health bar`);
      const { filled, past } = barPartsOf(bar);
      const foot = glyphIn(bar.list[4]);
      // His canoe is the mark's first image (`unitMarker` in `src/ui/map-marks.ts`).
      const [canoe] = images;
      const painting = framed('#lined');
      return {
        halo: tintOf(framed('#halo')),
        painting: tintOf(painting),
        paintedAs: painting.frame.name,
        canoe: canoe.visible ? canoe.frame.name : undefined,
        sign: discShown(sign),
        badge: discShown(badge),
        bar: bar.visible
          ? {
              held: filled.share + past.share,
              removed: past.share,
              glyph: foot.frame.name,
            }
          : undefined,
      };
    };

    // A tile in fog carries a nameless mark, found by standing where the tile's face does.
    window.unitMarkOn = (key) => {
      const face = window.named?.(`tile-${key}`)?.object as Phaser.GameObjects.Image | undefined;
      if (face === undefined) return undefined;
      const marks = (window.shownIn?.('units') ?? []) as Phaser.GameObjects.Container[];
      const mark = marks.find((one) => one.x === face.x && one.y === face.y);
      return mark === undefined ? undefined : unitMarkShown(mark, `on ${key}`);
    };

    /** Where a point of the camera's world sits on the page, and what one unit of it measures there. */
    const onPage = (camera: Phaser.Cameras.Scene2D.Camera, x: number, y: number): OnScreen => {
      const origin = camera.getWorldPoint(0, 0);
      const canvas = camera.scene.game.canvas;
      const rect = canvas.getBoundingClientRect();
      // Not the difference of two world points: that rounds at the scroll's magnitude, so a pan alone
      // would move the unit read.
      const unit = (rect.width / canvas.width) * camera.zoomX;
      return { x: rect.left + (x - origin.x) * unit, y: rect.top + (y - origin.y) * unit, unit };
    };

    const answer = <T>(read: () => T): Answer<T> => {
      try {
        return { value: read() };
      } catch (error) {
        return { complaint: error instanceof Error ? error.message : String(error) };
      }
    };

    // A Container's own `getBounds` counts the children it hides, and a cropped Image's the part it
    // cuts away (`docs/PHASER.md`).
    const shownBounds = (
      object: Phaser.GameObjects.GameObject,
    ): Phaser.Geom.Rectangle | undefined => {
      const box = (object as Partial<Phaser.GameObjects.Components.GetBounds>).getBounds?.();
      const cropped = object as Partial<Phaser.GameObjects.Image> & {
        _crop?: { x: number; y: number; width: number; height: number };
      };
      if (box !== undefined && cropped.isCropped === true && cropped._crop !== undefined) {
        const { x, y, width, height } = cropped._crop;
        const at = (cropped as Phaser.GameObjects.Image).getWorldTransformMatrix();
        const { displayOriginX, displayOriginY } = cropped as Phaser.GameObjects.Image;
        const corners = [
          [x, y],
          [x + width, y],
          [x, y + height],
          [x + width, y + height],
        ].map(([across, down]) =>
          at.transformPoint(across - displayOriginX, down - displayOriginY),
        );
        const left = Math.min(...corners.map((corner) => corner.x));
        const top = Math.min(...corners.map((corner) => corner.y));
        const right = Math.max(...corners.map((corner) => corner.x));
        const bottom = Math.max(...corners.map((corner) => corner.y));
        return box.setTo(left, top, right - left, bottom - top);
      }
      const children = (object as Partial<Phaser.GameObjects.Container>).list;
      if (box === undefined || !Array.isArray(children)) return box;
      const shown = children
        .filter((child) => (child as Parented).visible !== false)
        .flatMap((child) => shownBounds(child) ?? []);
      if (shown.length === 0) return box;
      const left = Math.min(...shown.map(({ x }) => x));
      const top = Math.min(...shown.map(({ y }) => y));
      const right = Math.max(...shown.map(({ x, width }) => x + width));
      const bottom = Math.max(...shown.map(({ y, height }) => y + height));
      return box.setTo(left, top, right - left, bottom - top);
    };

    /** What the objects found read, the first of them shown standing for them all, called by that name. */
    const readOf = (
      name: string,
      all: { object: Phaser.GameObjects.GameObject; camera: Phaser.Cameras.Scene2D.Camera }[],
    ): PageReading => {
      const first = firstOf(all);
      const object = first?.object;
      const found = (): {
        object: Phaser.GameObjects.GameObject;
        camera: Phaser.Cameras.Scene2D.Camera;
      } => {
        if (first === undefined) throw new Error(`nothing named ${name} stands on the screen`);
        return first;
      };
      // `getData` gives an object that holds none a data manager of its own.
      const data = (key: string): unknown =>
        (object?.data as Phaser.Data.DataManager | null | undefined)?.get(key);
      const matrix = (): Phaser.GameObjects.Components.TransformMatrix => {
        const transformed = found().object as Partial<Phaser.GameObjects.Components.Transform>;
        const at = transformed.getWorldTransformMatrix?.();
        if (at === undefined) throw new Error(`${name} stands at no place`);
        return at;
      };
      const bounds = (): Phaser.Geom.Rectangle => {
        const box = shownBounds(found().object);
        if (box === undefined) throw new Error(`${name} has no bounds`);
        return box;
      };
      /** The part of that name the object holds, among its own children first, then theirs. */
      const part = (named: string, complaint: string): Phaser.GameObjects.GameObject => {
        const within = (
          holder: Phaser.GameObjects.GameObject,
        ): Phaser.GameObjects.GameObject | undefined => {
          const parts = (holder as Partial<Phaser.GameObjects.Container>).list;
          if (!Array.isArray(parts)) return undefined;
          return (
            parts.find((one) => one.name === named) ??
            parts.map(within).find((one) => one !== undefined)
          );
        };
        const inside = within(found().object);
        if (inside === undefined) throw new Error(complaint);
        return inside;
      };
      /** The glyph of every `glyphMark` of the name that stands shown; any other object throws. */
      const glyphsShown = (): Phaser.GameObjects.Image[] => {
        const glyphIn = window.glyphIn;
        if (glyphIn === undefined) throw new Error('the page reads no glyph');
        return shownOf(all).map(({ object }) => {
          if (!isGlyphMark(object)) throw new Error(`${name} is no glyph`);
          return glyphIn(object);
        });
      };
      /** Where a Text sits on the page, its middle, and how wide and tall it stands there. */
      const textOnScreen = (label: Phaser.GameObjects.Text): Spot => {
        const middle = label
          .getWorldTransformMatrix()
          .transformPoint(
            (0.5 - label.originX) * label.width,
            (0.5 - label.originY) * label.height,
          );
        const shown = onPage(found().camera, middle.x, middle.y);
        return {
          x: shown.x,
          y: shown.y,
          width: label.width * shown.unit,
          height: label.height * shown.unit,
        };
      };
      /** Where a Text the object holds sits on the page, its middle, and how tall it stands there. */
      const partOnScreen = (named: string, complaint: string): Spot =>
        textOnScreen(part(named, complaint) as Phaser.GameObjects.Text);
      const standingCount = shownOf(all).length;
      return {
        standing: standingCount > 0,
        count: standingCount,
        text: (object as Phaser.GameObjects.Text | undefined)?.text,
        ink: (object as Partial<Phaser.GameObjects.Text> | undefined)?.style?.color as
          | string
          | undefined,
        dimmed: data('dimmed') as boolean | undefined,
        selected: data('selected') as boolean | undefined,
        card: object === undefined ? undefined : (data('card') as string),
        shows: answer(
          () =>
            (found().object as Partial<Phaser.GameObjects.Components.Visible>).visible as boolean,
        ),
        fill: answer(
          () =>
            (found().object as Partial<Phaser.GameObjects.Shape>).fillColor ??
            (data('fill') as number | undefined),
        ),
        bar: answer(() => {
          const bar = found().object as Partial<Phaser.GameObjects.Container>;
          if (!Array.isArray(bar.list)) throw new Error(`${name} is no bar`);
          return barPartsOf(bar as Phaser.GameObjects.Container);
        }),
        tint: answer(() => {
          const tinted = found().object as Partial<Phaser.GameObjects.Components.Tint>;
          if (tinted.isTinted === undefined) throw new Error(`${name} takes no tint`);
          return tinted.isTinted ? tinted.tint : undefined;
        }),
        tints: shownOf(all).map(({ object }) => {
          const tinted = object as Partial<Phaser.GameObjects.Components.Tint>;
          return tinted.isTinted === true ? tinted.tint : undefined;
        }),
        strengths: shownOf(all).map(
          ({ object }) => (object as Partial<Phaser.GameObjects.Components.Alpha>).alpha ?? 1,
        ),
        glyphColours: answer(() => glyphsShown().map(({ tint }) => tint)),
        glyphsDrawn: answer(() => glyphsShown().map(({ frame }) => frame.name)),
        place: answer(() => {
          const at = matrix();
          return { x: at.tx, y: at.ty };
        }),
        placeOnScreen: answer(() => {
          const at = matrix();
          return onPage(found().camera, at.tx, at.ty);
        }),
        axes: answer(() => {
          const at = matrix();
          return { x: { x: at.a, y: at.b }, y: { x: at.c, y: at.d } };
        }),
        scale: answer(() => {
          const scaled = (found().object as Partial<Phaser.GameObjects.Components.Transform>)
            .scaleX;
          if (scaled === undefined) throw new Error(`${name} takes no scale`);
          return scaled;
        }),
        commandsHeld: answer(() => {
          const buffer = (found().object as Partial<Phaser.GameObjects.Graphics>).commandBuffer;
          if (buffer === undefined) throw new Error(`${name} is no Graphics`);
          return buffer.length;
        }),
        ringed: answer(() => {
          const ring = part('ring', `${name} wears no selection's ring`);
          return (ring as Phaser.GameObjects.GameObject & { visible: boolean }).visible;
        }),
        rules: answer(
          () => (part('rules', `${name} is no card face`) as Phaser.GameObjects.Text).text,
        ),
        rulesRead: answer(() =>
          readRun(part('rules', `${name} is no card face`) as Phaser.GameObjects.Text),
        ),
        // A face's row of numbers is its signs, Texts, and its glyphs, `glyphMark`s.
        numbers: answer(() => {
          const row = part('numbers', `${name} is no card face`) as Phaser.GameObjects.Container;
          if (!isShown(row as Parented)) return [];
          const glyphIn = window.glyphIn;
          if (glyphIn === undefined) throw new Error('the page reads no glyph');
          return (row.list as (Phaser.GameObjects.Text | Phaser.GameObjects.Container)[])
            .filter((child) => child.visible)
            .sort((one, other) => one.x - other.x)
            .map((child) =>
              child.type === 'Text'
                ? (child as Phaser.GameObjects.Text).text
                : glyphIn(child).frame.name,
            );
        }),
        answerText: answer(
          () => (part('text', `${name} is no answer`) as Phaser.GameObjects.Text).text,
        ),
        answerRead: answer(() =>
          readRun(part('text', `${name} is no answer`) as Phaser.GameObjects.Text),
        ),
        names: answer(() => {
          const { camera } = found();
          const drawn = (data('names') as Name[] | undefined) ?? [];
          if (drawn.length === 0) return [];
          const at = matrix();
          return drawn.map(({ x, y, width, height, reference }) => {
            const middle = at.transformPoint(x, y);
            const shown = onPage(camera, middle.x, middle.y);
            const spot = {
              x: shown.x,
              y: shown.y,
              width: width * shown.unit,
              height: height * shown.unit,
            };
            return { spot, reference };
          });
        }),
        onScreen: answer(() => {
          const { object, camera } = found();
          // A painted face rises above its tile: an Image is read where it stands, not at its picture's middle.
          if (object.type === 'Image') {
            const at = matrix();
            return onPage(camera, at.tx, at.ty);
          }
          const box = bounds();
          return onPage(camera, box.centerX, box.centerY);
        }),
        frame: answer(() => {
          const drawn = (found().object as Partial<Phaser.GameObjects.Image>).frame;
          if (drawn === undefined) throw new Error(`${name} draws no frame`);
          return drawn.name;
        }),
        texture: answer(() => {
          const drawn = (found().object as Partial<Phaser.GameObjects.Image>).texture;
          if (drawn === undefined) throw new Error(`${name} draws no texture`);
          return drawn.key;
        }),
        kindLabelOnScreen: answer(() => partOnScreen('kind-label', `${name} wears no kind label`)),
        // The marks of what a card goes on stand at the foot of its window: the upper quarter of its
        // art box lies off every name and every hover.
        windowOnScreen: answer(() => {
          const box = part('art-box', `${name} is no card face`) as Phaser.GameObjects.Image;
          const at = box
            .getWorldTransformMatrix()
            .transformPoint(
              box.width / 2 - box.displayOriginX,
              box.height / 4 - box.displayOriginY,
            );
          return onPage(found().camera, at.x, at.y);
        }),
        art: answer(
          () => (part('art-box', `${name} is no card face`) as Phaser.GameObjects.Image).frame.name,
        ),
        // A face's window holds its unit's mark, a container, just over its art box, and its front,
        // an image, there where it never held one (`createCardFace` in `src/ui/card-face.ts`).
        windowUnit: answer(() => {
          const box = part('art-box', `${name} is no card face`);
          const holder = box.parentContainer;
          const mark = holder.list[holder.list.indexOf(box) + 1];
          if (mark.type !== 'Container' || !isShown(mark as Parented)) return undefined;
          return unitMarkShown(mark as Phaser.GameObjects.Container, `in the window of ${name}`);
        }),
        influence: answer(() => {
          const complaint = `${name} wears no influence's disc`;
          const label = part('influence-label', complaint) as Phaser.GameObjects.Text;
          return { text: label.text, onScreen: partOnScreen('influence-label', complaint) };
        }),
        // A disc is `discMarkOf`'s in `src/ui/card-face.ts`: the pack's disc, its `glyphMark`, then its
        // number, standing in the face itself.
        discs: answer(() => {
          const face = found().object as Partial<Phaser.GameObjects.Container>;
          if (!Array.isArray(face.list)) throw new Error(`${name} is no card face`);
          const glyphIn = window.glyphIn;
          if (glyphIn === undefined) throw new Error('the page reads no glyph');
          return (face.list as Phaser.GameObjects.Container[])
            .filter(
              (child) =>
                Array.isArray(child.list) &&
                child.list.map(({ type }) => type).join() === 'Image,Container,Text' &&
                isShown(child as Parented),
            )
            .map((disc) => ({
              glyph: glyphIn(disc.list[1]).frame.name,
              number: (disc.list[2] as Phaser.GameObjects.Text).text,
            }));
        }),
        // A stat is `badgeOf`'s or `boxStatOf`'s in `src/ui/card-face.ts`: its badge's image or its
        // `glyphMark`, then its number.
        stats: answer(() => {
          const face = found().object as Partial<Phaser.GameObjects.Container>;
          if (!Array.isArray(face.list)) throw new Error(`${name} is no card face`);
          const glyphIn = window.glyphIn;
          if (glyphIn === undefined) throw new Error('the page reads no glyph');
          return (face.list as Phaser.GameObjects.Container[])
            .filter((child) => child.name.startsWith('stat-') && isShown(child as Parented))
            .map((stat) => {
              const [sign, number] = stat.list as [
                Phaser.GameObjects.Image | Phaser.GameObjects.Container,
                Phaser.GameObjects.Text,
              ];
              const drawn =
                sign.type === 'Image' ? (sign as Phaser.GameObjects.Image) : glyphIn(sign);
              return {
                stat: stat.name.slice('stat-'.length),
                sign: drawn.frame.name,
                number: number.text,
                onScreen: textOnScreen(number),
              };
            });
        }),
        answerNameOnScreen: answer(() => partOnScreen('name', `${name} is no answer`)),
        // A TileSprite's texture coordinate at a point of its own is its tile position plus the
        // point over its tile scale (`renderNodes/texturer/TexturerTileSprite.js:94-103`).
        repeat: answer(() => {
          const tiled = found().object as Partial<Phaser.GameObjects.TileSprite>;
          if (tiled.type !== 'TileSprite') throw new Error(`${name} repeats nothing`);
          const sprite = tiled as Phaser.GameObjects.TileSprite;
          const at = matrix();
          const first = at.transformPoint(
            -sprite.tilePositionX * sprite.tileScaleX - sprite.displayOriginX,
            -sprite.tilePositionY * sprite.tileScaleY - sprite.displayOriginY,
          );
          const shown = onPage(found().camera, first.x, first.y);
          return {
            x: shown.x,
            y: shown.y,
            across: sprite.frame.width * sprite.tileScaleX * at.a * shown.unit,
          };
        }),
        boundsOnScreen: answer(() => {
          const box = bounds();
          const corner = onPage(found().camera, box.x, box.y);
          return {
            x: corner.x,
            y: corner.y,
            width: box.width * corner.unit,
            height: box.height * corner.unit,
          };
        }),
        across: answer(() => {
          const box = bounds();
          return { left: box.left, right: box.right, middle: box.centerX };
        }),
        scrolled: answer(() => {
          const panel = found().object as Phaser.GameObjects.Container;
          const overflow = data('overflow');
          if (typeof overflow !== 'number') throw new Error(`${name} is no panel`);
          // A panel scrolls by its own y, and a y of 0 negated is -0, which `toBe(0)` refuses.
          return { offset: -panel.y + 0, overflow };
        }),
      };
    };

    window.readName = (name) => readOf(name, everyNamed(name));

    // A face is `createCardFace`'s root in `src/ui/card-face.ts`, the one container carrying its names.
    const facesIn = (holder: Phaser.GameObjects.GameObject): Phaser.GameObjects.GameObject[] => {
      const parts = (holder as Partial<Phaser.GameObjects.Container>).list;
      if (!Array.isArray(parts)) return [];
      return parts.flatMap((part) =>
        (part.data as Phaser.Data.DataManager | null)?.has('names') === true
          ? [part]
          : facesIn(part),
      );
    };

    window.readPanelFace = () => {
      const panel = window.named?.('infopanel');
      const faces =
        panel === undefined
          ? []
          : facesIn(panel.object).map((object) => ({ object, camera: panel.camera }));
      return readOf("the infopanel's face", faces);
    };
  });
}

/** What the page answers of one name, and nothing on a page `readNames` never reached. */
function asked(page: Page, name: string): Promise<PageReading | undefined> {
  return page.evaluate((target) => window.readName?.(target), name);
}

/** What one name reads, in one question to the page. */
export async function reading(page: Page, name: string): Promise<Reading> {
  return readingOf(name, await asked(page, name));
}

/**
 * The campaign kept as the save the next page this one loads finds, with no chronicle beside it; a
 * save the reading would refuse throws here.
 */
export async function plantCampaign(page: Page, campaign: Campaign): Promise<void> {
  await kept(page, writeSave(CATALOGUE, campaign));
}

/** The bindings kept as the ones the pages this one loads from now on find, the wheel as it began. */
export async function plantControls(page: Page, bindings: Bindings): Promise<void> {
  await plantEntry(page, STORED, serialiseControls(bindings, UPRIGHT));
}

/** What the browser keeps under the entry right now, and nothing where it keeps nothing. */
export function storedUnder(page: Page, entry: string): Promise<string | null> {
  return page.evaluate((key) => window.localStorage.getItem(key), entry);
}

/** The save the game keeps, read as the game reads it; a game that keeps none throws here. */
export async function heldSave(page: Page): Promise<SaveRead> {
  const saved = await storedUnder(page, SAVE_ENTRY);
  if (saved === null) throw new Error('the game keeps no save');
  return readSave(CATALOGUE, saved);
}

/** The save waited for until it holds the campaign handed, and a drawn frame after. */
export async function saved(page: Page, campaign: Campaign): Promise<void> {
  await expect
    .poll(async () => (await heldSave(page).catch(() => undefined))?.campaign)
    .toEqual(campaign);
  await rested(page);
}

/**
 * A left click on the named object, the save waited for until it holds the campaign `move` makes of
 * the one handed: the campaign the save now holds.
 */
export async function pressed(
  page: Page,
  name: string,
  campaign: Campaign,
  move: (campaign: Campaign) => Campaign,
): Promise<Campaign> {
  const moved = move(campaign);
  const at = await onScreen(page, name);
  await page.mouse.click(at.x, at.y);
  await saved(page, moved);
  return moved;
}

/** The text kept as the save the next page this one loads finds; a page after it finds what play left. */
async function kept(page: Page, text: string): Promise<void> {
  await page.addInitScript(
    ({ entry, saved, mark }) => {
      // An init script runs again at every load of the page, and would write over what play kept.
      if (window.sessionStorage.getItem(mark) !== null) return;
      window.sessionStorage.setItem(mark, '');
      window.localStorage.setItem(entry, saved);
    },
    { entry: SAVE_ENTRY, saved: text, mark: `planted-${randomUUID()}` },
  );
}

/** The failed boot's page standing, and the words under its sentence. */
export async function failedWords(page: Page): Promise<Locator> {
  const sentence = page.getByText(text('boot.failed'), { exact: true });
  await expect(sentence).toBeVisible();
  const words = sentence.locator('xpath=following-sibling::*[1]');
  await expect(words).toBeVisible();
  return words;
}

/**
 * In the page: how much of the window's width the boot's line stands across, out of one, or nothing
 * where none stands: the line is what the page draws of its own that holds no word, Vite's error
 * overlay, whose words stand in its shadow, set aside.
 */
export function bootLineShare(): number | undefined {
  const line = [...document.body.children].find(
    (drawn) =>
      !(drawn instanceof HTMLCanvasElement || drawn instanceof HTMLScriptElement) &&
      drawn.shadowRoot === null &&
      drawn.textContent === '',
  );
  return line === undefined ? undefined : line.getBoundingClientRect().width / window.innerWidth;
}

/** Waits for the main menu to stand, its entries pressable on it. */
export async function mainMenuShown(page: Page): Promise<void> {
  await screenChanged(page);
  await page.waitForFunction(() => window.game?.scene.isActive('main-menu') === true);
  await expect.poll(() => standing(page, 'main-menu-campaign')).toBe(true);
  await rested(page);
}

/** Waits for the change of screen under way to end on the chronicle screen. */
export async function chronicleScreenShown(page: Page): Promise<void> {
  await screenChanged(page);
  await page.waitForFunction(() => window.game?.scene.isActive('ui') === true);
}

/** The object whose standing says the screen stands, pressable. */
function entryShownBy(screen: NavbarScreen): string {
  switch (screen) {
    case 'campaign':
      return 'navbar-launch';
    case 'launch':
      return 'launch-button';
    case 'collection':
      return 'collection-mode';
  }
}

/** In the page: whether the campaign screen's tree plays no learning, every medallion on it reacting. */
export function treeStands(): boolean {
  return window.named?.('tree-learning') === undefined;
}

/** The flourish of a copy of that card bought on the collection screen waited out, its price reacting again. */
export async function boughtPlayed(page: Page, card: CardId): Promise<void> {
  await page.waitForFunction(
    (name) => window.named?.(name) === undefined,
    `bought-flourish-${card}`,
  );
  await rested(page);
}

/** The screen a press has just opened waited for, pressable, the learnings the campaign screen plays played. */
export async function screenOpened(page: Page, screen: NavbarScreen): Promise<void> {
  await screenChanged(page);
  await page.waitForFunction((key) => window.game?.scene.isActive(key) === true, screen);
  await expect.poll(() => standing(page, entryShownBy(screen))).toBe(true);
  if (screen === 'campaign') await page.waitForFunction(treeStands);
  await rested(page);
}

/** The main menu's entry for the screen pressed on the main menu a boot stands on, and that screen waited for. */
export async function fromMainMenu(page: Page, screen: NavbarScreen): Promise<void> {
  await mainMenuShown(page);
  await click(page, `main-menu-${screen}`);
  await screenOpened(page, screen);
}

/** The navbar's button for the screen pressed on the navbar standing, and that screen waited for. */
export async function fromNavbar(page: Page, screen: NavbarScreen): Promise<void> {
  await click(page, `navbar-${screen}`);
  await screenOpened(page, screen);
}

/** The collection screen the main menu opens, on the main menu a boot stands on. */
export async function collectionOpened(page: Page): Promise<void> {
  await fromMainMenu(page, 'collection');
}

/** The collection screen the main menu opens on the campaign. */
export async function openCollection(page: Page, campaign = tutoredCampaign()): Promise<void> {
  await mainMenuOn(page, { campaign });
  await collectionOpened(page);
}

/** The deck editing mode a press on the civilization's pile opens, and a drawn frame after it. */
export async function pilePressed(page: Page, civilization: string): Promise<void> {
  await click(page, `collection-civilization-${civilization}`);
  await expect.poll(() => standing(page, 'deck-editing-mode')).toBe(true);
  await rested(page);
}

/**
 * Main menu pressed on the menu standing, and Chronicle pressed on the main menu it opens, the launch
 * screen it opens waited for.
 */
export async function mainMenuThenChronicle(page: Page): Promise<void> {
  await rested(page);
  await click(page, 'menu-main-menu');
  await fromMainMenu(page, 'launch');
}

/** Continue pressed on the main menu standing, and the chronicle screen it opens waited for. */
export async function pressContinue(page: Page): Promise<void> {
  await rested(page);
  await click(page, 'main-menu-continue');
  await chronicleScreenShown(page);
}

/**
 * Main menu pressed on the menu standing, and Continue pressed on the main menu it opens, the
 * chronicle screen it opens waited for.
 */
export async function mainMenuThenContinue(page: Page): Promise<void> {
  await rested(page);
  await click(page, 'menu-main-menu');
  await mainMenuShown(page);
  await pressContinue(page);
}

/**
 * Launch pressed on the launch screen standing over a save holding no chronicle, and the chronicle
 * screen it raises waited for.
 */
export async function launchedFromScreen(page: Page): Promise<void> {
  await rested(page);
  await click(page, 'launch-button');
  await chronicleRaised(page);
}

/**
 * Launch pressed on the launch screen standing over a save holding a chronicle, and the launch
 * warning it raises waited for and rested on.
 */
export async function launchWarned(page: Page): Promise<void> {
  await rested(page);
  await click(page, 'launch-button');
  await expect.poll(() => standing(page, 'launch-warning')).toBe(true);
  await rested(page);
}

/**
 * Launch pressed on the launch screen standing over a save holding a chronicle and its warning gone
 * through, and the chronicle screen it raises waited for.
 */
export async function launchedThroughWarning(page: Page): Promise<void> {
  await launchWarned(page);
  await click(page, 'launch-warning-through');
  await chronicleRaised(page);
}

/** The chronicle screen a launch raises waited for, one hand laid out on it. */
export async function chronicleRaised(page: Page): Promise<void> {
  await chronicleScreenShown(page);
  await expect.poll(() => counted(page, 'hand-0')).toBe(1);
}

/**
 * The chronicle kept as the save the next page finds, beside the campaign and on the choices it was
 * launched from, by default a new one and the choices the launch screen opens on, and that page given
 * the names; a save the reading would refuse throws here.
 */
export async function plantSaved(
  page: Page,
  chronicle: Chronicle,
  campaign?: Campaign,
  choices?: Choices,
): Promise<void> {
  await plantSave(page, saveOf(chronicle, campaign, choices));
}

/** The save kept as the one the next page finds, and that page given the names. */
async function plantSave(page: Page, save: Save): Promise<void> {
  await readNames(page);
  await kept(page, writeSave(CATALOGUE, save.campaign, save.chronicle));
}

/**
 * The save holding the chronicle beside the campaign, on the choices it was launched from: by default
 * a new campaign and the choices the launch screen opens on.
 */
function saveOf(
  chronicle: Chronicle,
  campaign = tutoredCampaign(),
  choices = openingChoices(CATALOGUE, campaign),
): Save {
  return { campaign, chronicle: { chronicle, civilization: choices.civilization } };
}

/** The main menu a boot stands on, finding the save handed. */
async function mainMenuOn(page: Page, save: Save): Promise<void> {
  await plantSave(page, save);
  await page.goto('/');
}

/** The main menu standing over the save holding the chronicle beside the campaign, its entries pressable. */
export async function mainMenuOver(
  page: Page,
  chronicle: Chronicle,
  campaign?: Campaign,
): Promise<void> {
  await mainMenuOn(page, saveOf(chronicle, campaign));
  await mainMenuShown(page);
}

/** The launch screen Chronicle opens from the main menu, over the save holding the chronicle. */
export async function launchScreenOver(
  page: Page,
  chronicle: Chronicle,
  campaign?: Campaign,
): Promise<void> {
  await mainMenuOn(page, saveOf(chronicle, campaign));
  await fromMainMenu(page, 'launch');
}

/** The launch screen Chronicle opens from the main menu on the campaign. */
export async function openLaunch(page: Page, campaign = tutoredCampaign()): Promise<void> {
  await mainMenuOn(page, { campaign });
  await fromMainMenu(page, 'launch');
}

/** The campaign screen Campaign opens from the main menu on the campaign, its tree standing. */
export async function openCampaign(page: Page, campaign = tutoredCampaign()): Promise<void> {
  await mainMenuOn(page, { campaign });
  await fromMainMenu(page, 'campaign');
}

/** Whether each option named stands selected, in one question to the page. */
export async function optionsSelected(page: Page, options: readonly string[]): Promise<boolean[]> {
  const seen = await readings(page, options);
  return options.map((option) => seen(option).selected === true);
}

/** What each named container reads, the texts among its own parts line by line, in one question to the page. */
export function readsOf(page: Page, names: readonly string[]): Promise<string[][]> {
  return page.evaluate(
    (named) =>
      named.map((name) => {
        const container = window.named?.(name)?.object as Phaser.GameObjects.Container | undefined;
        if (container === undefined) throw new Error(`nothing named ${name} stands`);
        return container.list
          .filter((part) => part.type === 'Text')
          .map((part) => (part as Phaser.GameObjects.Text).text);
      }),
    names,
  );
}

/** The name a technology's medallion stands under on the campaign screen. */
export function medallion(technology: string): string {
  return `medallion-${technology}`;
}

/** What a technology's reading reads under its rule, line by line: what the technology unlocks. */
export function unlocksRead(technology: string): string[] {
  const { unlocks } = technologyOf(CATALOGUE, technology);
  const age = ageUnlockedBy(CATALOGUE, technology);
  return [
    ...Object.entries(unlocks.cards).map(([card, copies]) =>
      text('medallion.cards', { copies, card }),
    ),
    ...(unlocks.region === undefined
      ? []
      : [text('medallion.region', { region: regionName(unlocks.region) })]),
    ...(age === undefined ? [] : [text('medallion.age', { age: ageName(age) })]),
    ...(unlocks.city === undefined
      ? []
      : [text('medallion.building', { building: unlocks.city.building })]),
  ];
}

/** What a medallion stands as and reads, its reading's lines among them. */
export type MedallionRead = {
  state: string;
  name: string;
  /** What its line reads: the influence's number, where it reads one, and how many cards' signs. */
  line: { influence: string | undefined; cards: number };
  reading: { name: string; goal: string; unlocks: string[] } | undefined;
};

/** What a technology's medallion stands as and reads, in one question to the page. */
export function medallionReads(page: Page, technology: string): Promise<MedallionRead> {
  return page.evaluate((named) => {
    const holder = window.named?.(named)?.object;
    if (holder === undefined) throw new Error(`there is no ${named}`);
    const textOf = (name: string): string | undefined =>
      window.named?.(name) === undefined ? undefined : window.readName?.(name).text;
    const countOf = (prefix: string): number => {
      let count = 0;
      while (window.named?.(`${prefix}-${count}`) !== undefined) count++;
      return count;
    };
    const unlocks: string[] = [];
    for (let at = 0; at < countOf(`${named}-reading-reward`); at++) {
      unlocks.push(textOf(`${named}-reading-reward-${at}`) ?? '');
    }
    const readingName = textOf(`${named}-reading-name`);
    return {
      state: holder.getData('state') as string,
      name: textOf(`${named}-name`) ?? '',
      line: { influence: textOf(`${named}-influence`), cards: countOf(`${named}-card`) },
      reading:
        readingName === undefined
          ? undefined
          : { name: readingName, goal: textOf(`${named}-reading-goal`) ?? '', unlocks },
    };
  }, medallion(technology));
}

/** Opens the chronicle the save holds straight, as the address word `continue` does. */
export async function continued(page: Page): Promise<void> {
  await page.goto('/?continue=1');
  await chronicleScreenShown(page);
}

/**
 * Opens the chronicle as the save the boot finds, planted as `plantSaved` plants it, under the
 * capstone's window every resumed chronicle opens under.
 */
export async function openedOnCapstone(
  page: Page,
  chronicle: Chronicle,
  campaign?: Campaign,
  choices?: Choices,
): Promise<void> {
  await plantSaved(page, chronicle, campaign, choices);
  await continued(page);
  await expect.poll(() => standing(page, 'capstone')).toBe(true);
  await rested(page);
}

/** Opens the chronicle as `openedOnCapstone` does, and closes the capstone's window. */
export async function openSaved(
  page: Page,
  chronicle: Chronicle,
  campaign?: Campaign,
  choices?: Choices,
): Promise<void> {
  await openedOnCapstone(page, chronicle, campaign, choices);
  await capstoneClosed(page);
}

/**
 * The page loaded again on the address that continued the save, the capstone's window a resumed
 * chronicle opens under waited for.
 */
export async function reloadedOnCapstone(page: Page): Promise<void> {
  await page.reload();
  await chronicleScreenShown(page);
  await expect.poll(() => standing(page, 'capstone')).toBe(true);
  await rested(page);
}

/**
 * In the page: whether the change of screen under way, or the boot's, has ended, the dark faded to
 * nothing and the screen opened taking presses under it.
 */
export function changeOver(): boolean {
  const scene = window.game?.scene.getScene('screen-change');
  if (scene === undefined || scene === null || !scene.sys.isActive()) return false;
  const [strip, room, cover] = ['screen-change-strip', 'screen-change-room', 'screen-change'].map(
    (name) => scene.children.getByName(name) as Phaser.GameObjects.Rectangle | null,
  );
  return cover?.input?.enabled === false && strip?.alpha === 0 && room?.alpha === 0;
}

/** Waits for the change of screen under way, or the boot's, to end. */
export async function screenChanged(page: Page): Promise<void> {
  await page.waitForFunction(changeOver);
}

/** A frame's length on the page's clock. */
export const FRAME = 16;

/** The longest the page's clock moves at once: a tween counts a longer gap as a frame's (docs/PHASER.md). */
const CLOCK_STEP = 250;

/** The page's clock, installed before the page opened, held from here: it moves only as `clockAhead` moves it. */
export async function heldClock(page: Page): Promise<void> {
  const now = await page.evaluate(() => Date.now());
  // Ahead of the time read: the clock runs on until the pause lands, and a pause behind it throws.
  await page.clock.pauseAt(now + 1000);
}

/** The page's clock installed, before the page opens. */
export async function clockInstalled(page: Page): Promise<void> {
  await page.clock.install();
}

/**
 * The card at that place in the hand dragged out and aimed on a page opened on the chronicle on the
 * designed speed and its clock, and the clock held; where the tile stands on the page.
 */
export async function aimedOnHeldClock(
  page: Page,
  { chronicle, index, tile }: { chronicle: Chronicle; index: number; tile: TileCoords },
  campaign?: Campaign,
): Promise<OnScreen> {
  onDesignedSpeed(page);
  await clockInstalled(page);
  await openSaved(page, chronicle, campaign);
  await dragOut(page, index);
  await aimed(page);
  const at = await tileOnScreen(page, tile);
  await heldClock(page);
  return at;
}

/** The card aimed as `aimedOnHeldClock` aims it, and played by a left click on the tile. */
export async function playedOnHeldClock(
  page: Page,
  play: { chronicle: Chronicle; index: number; tile: TileCoords },
  campaign?: Campaign,
): Promise<void> {
  const at = await aimedOnHeldClock(page, play, campaign);
  await page.mouse.click(at.x, at.y);
}

/**
 * The page opened on the chronicle on the designed speed and its clock, the attacker selected, the
 * clock held, and the attack made by a left click on the tile it aims at.
 */
export async function attackedOnHeldClock(
  page: Page,
  chronicle: Chronicle,
  attack: UnitCommand,
  from: TileCoords,
  campaign?: Campaign,
): Promise<void> {
  onDesignedSpeed(page);
  await clockInstalled(page);
  await openSaved(page, chronicle, campaign);
  await unitSelectedOn(page, from);
  await rested(page);
  const target = await tileOnScreen(page, attack.tile);
  await heldClock(page);
  await page.mouse.click(target.x, target.y);
}

/** In the page: whether the unit on the tile of that key is fading, neither whole nor gone. */
export function fading(key: string): boolean {
  const marker = window.named?.(`unit-${key}`)?.object as Phaser.GameObjects.Container | undefined;
  return marker?.visible === true && marker.alpha > 0 && marker.alpha < 1;
}

/** The page's clock moved on that long, a frame drawn at each step. */
export async function clockAhead(page: Page, span: number): Promise<void> {
  for (let left = span; left > 0; left -= CLOCK_STEP) {
    await page.clock.fastForward(Math.min(CLOCK_STEP, left));
  }
}

/**
 * The clock moved a stride at a time until `done` answers in the page, handed `arg`, a frame drawn at
 * each. A check true on a motion's start frame catches it there on any stride, that frame dropping its
 * delta (`BaseTween.js:579-580`); one true only once it has moved lands up to a stride inside it.
 */
export async function framesUntil<T = undefined>(
  page: Page,
  done: (arg: T) => boolean,
  what: string,
  arg?: T,
  stride = CLOCK_STEP,
): Promise<void> {
  for (let took = 0; !(await page.evaluate(done as (handed: unknown) => boolean, arg)); ) {
    if (took > FRAMES_UNTIL_BUDGET) {
      const before = await loopFrame(page);
      await clockAhead(page, stride);
      const after = await loopFrame(page);
      throw new Error(
        `${what} never came: the game's frame read ${before}, and ${after} a stride on`,
      );
    }
    await clockAhead(page, stride);
    took += stride;
  }
}

/**
 * How long of the page's clock `framesUntil` moves before it gives up: longer than a whole end of turn
 * on the designed speed, which a wait for the capstone's window plays through.
 */
const FRAMES_UNTIL_BUDGET = 16000;

/**
 * The game loop's frame count: one that no stride moves is a loop a throw in a step has stopped, as
 * Phaser asks for no next frame after it (`RequestAnimationFrame.js:97-104`).
 */
function loopFrame(page: Page): Promise<number | undefined> {
  return page.evaluate(() => window.game?.loop.frame);
}

/**
 * That each unit in `still` stands still and each in `bob` bobs: two readings of where its painting
 * stands, a stretch of the clock apart, that agree or that differ.
 */
export async function swayed(
  page: Page,
  still: readonly Unit[],
  bob: readonly Unit[],
): Promise<void> {
  const tiles = [...still, ...bob].map(({ tile }) => tile);
  const first = await partsOn(page, tiles);
  await clockAhead(page, RISE_STEP);
  const second = await partsOn(page, tiles);
  expect(first.map(({ painting }, at) => riseAtRest(second[at].painting - painting))).toEqual([
    ...still.map(() => true),
    ...bob.map(() => false),
  ]);
}

/** The clock moved on past a gesture's first frame and a whole bob, so every bob it stopped or let go of has done so. */
export async function bobWaitedOut(page: Page): Promise<void> {
  await begun(page);
  await clockAhead(page, UNIT_BOB);
}

/**
 * The claim aimed by a press on culture, city mode come in on the page's clock, and the tile claimed
 * by a left click on it.
 */
export async function claimedOnScreen(page: Page, tile: TileCoords): Promise<void> {
  await click(page, 'reading-culture');
  await framesUntil(page, cityModeChanged, 'city mode');
  expect(await claimMarked(page)).toContain(tileKey(tile));
  const at = await tileOnScreen(page, tile);
  await page.mouse.click(at.x, at.y);
}

/**
 * Two frames drawn after the press that began a motion: a tween's first frame moves it nothing
 * (`BaseTween.js:579`, `TweenData.js:265`), so it counts from the second, a frame either way.
 */
export async function begun(page: Page): Promise<void> {
  await clockAhead(page, FRAME);
  await clockAhead(page, FRAME);
}

/** The clock opened on the chronicle as its save holds it, and held there; where the tile stands on the page. */
export async function clockHeldOn(
  page: Page,
  tile: TileCoords,
  chronicle: Chronicle,
  campaign?: Campaign,
): Promise<{ x: number; y: number }> {
  await clockInstalled(page);
  await openSaved(page, chronicle, campaign);
  const at = await tileOnScreen(page, tile);
  await heldClock(page);
  return at;
}

/**
 * A left click on the named object, the clock moved on a stride at a time until the next stands and a
 * frame more, so its objects take a press.
 */
async function walkedOn(page: Page, name: string, next: string): Promise<void> {
  await click(page, name);
  await framesUntil(page, namedStanding, `${next} after a click on ${name}`, next);
  await clockAhead(page, FRAME);
}

/** The Graphics window's Ambient animation row, which a press on turns it. */
export const AMBIENT_ANIMATION_ROW = 'graphics-ambient-animation';

/** What a row a press turns on or off reads, On or Off. */
export function onOffRead(on: boolean): string {
  return text(on ? 'graphics.on' : 'graphics.off');
}

/** From the chronicle screen into Graphics on the held clock, the way the player walks there. */
export async function walkedIntoGraphics(page: Page): Promise<void> {
  await walkedOn(page, 'menu-button', 'menu');
  await walkedOn(page, 'menu-settings', 'settings');
  await walkedOn(page, 'settings-graphics', 'graphics');
}

/** The ledger's panel, its tab, and the glow round the tab folded. */
export const LEDGER_PANEL = 'pinned-achievements';
export const LEDGER_TAB = `${LEDGER_PANEL}-tab`;
export const LEDGER_TAB_GLOW = `${LEDGER_TAB}-glow`;

/**
 * The chronicle opened on the designed speed and on the page's clock, the ledger folded where
 * `folded`, the clock held, and the turn ended by a press on End turn.
 */
export async function endedOnHeldClock(
  page: Page,
  chronicle: Chronicle,
  folded = false,
): Promise<void> {
  onDesignedSpeed(page);
  await clockInstalled(page);
  await openSaved(page, chronicle);
  if (folded) {
    await click(page, LEDGER_TAB);
    await expect.poll(() => standing(page, LEDGER_PANEL)).toBe(false);
  }
  await heldClock(page);
  await click(page, 'end-turn');
}

/**
 * The window the capstone's landing raises risen whole on the held clock, over the chronicle it has
 * landed on, a left click on the capstone as it rises closing nothing.
 */
export async function landingWhole(page: Page): Promise<void> {
  await framesUntil(page, namedStanding, 'the capstone’s window', 'capstone');
  expect(capstoneLanded(await chronicleOf(page))).toBe(true);
  await click(page, 'capstone-card-0');
  await begun(page);
  expect(await page.evaluate(windowWhole, 'capstone')).toBe(false);
  await framesUntil(page, windowWhole, 'the capstone’s window whole', 'capstone');
}

/** How far the page's clock moves between two readings of the units' bobs, a frame drawn at each. */
export const RISE_STEP = 100;

/** How near its rest a part stands at rest: the hair a motion's end can leave (docs/PHASER.md). */
const HAIR = 1e-5;

/**
 * Where a unit's mark stands its painting, its halo and his canoe about the mark's own point, where it
 * stands every other part, and whether his canoe, its health bar and its faction sign show.
 */
export type PartsShown = {
  painting: number;
  halo: number;
  canoe: number;
  others: number[];
  canoeShown: boolean;
  barShown: boolean;
  signShown: boolean;
};

/** What the marks of the units on these tiles stand, in one question to the page. */
export function partsOn(page: Page, tiles: readonly TileCoords[]): Promise<PartsShown[]> {
  return page.evaluate(
    (keys) =>
      keys.map((key) => {
        const mark = window.named?.(`unit-${key}`)?.object as
          | Phaser.GameObjects.Container
          | undefined;
        if (mark === undefined) throw new Error(`no unit’s mark stands on ${key}`);
        // `unitMarker` in `src/ui/map-marks.ts`: his canoe, the halo, the painting, then its faction
        // sign's disc and glyph, its badge's, and its health bar.
        const [canoe, halo, painting, ...others] = mark.list as Phaser.GameObjects.Image[];
        const [sign] = others;
        const bar = others[others.length - 1];
        return {
          painting: painting.y,
          halo: halo.y,
          canoe: canoe.y,
          others: others.map(({ y }) => y),
          canoeShown: canoe.visible,
          barShown: bar.visible,
          signShown: sign.visible,
        };
      }),
    tiles.map(tileKey),
  );
}

/** Whether a part risen that far stands at rest. */
export function riseAtRest(rise: number): boolean {
  return Math.abs(rise) < HAIR;
}

/** Waits for a drawn frame, so a camera moved since answers for where it now stands. */
export function rested(page: Page): Promise<void> {
  return page.evaluate(
    () =>
      new Promise<void>((done) => {
        requestAnimationFrame(() => requestAnimationFrame(() => done()));
      }),
  );
}

/** Two frames, so the chronicle screen has reacted to whatever the last gesture handed it. */
export async function reacted(page: Page): Promise<void> {
  await rested(page);
  await rested(page);
}

/**
 * Waits for the deal's window to stand whole, then for a drawn frame: a left click on an entry before
 * it is whole takes nothing.
 */
export async function restedOnDeal(page: Page): Promise<void> {
  await restedWhole(page, 'deal');
}

/**
 * Waits for the window of that name to stand whole, its rise ended on the scrim's stratum, then for a
 * drawn frame.
 */
async function restedWhole(page: Page, name: 'deal' | 'capstone'): Promise<void> {
  await page.waitForFunction(windowWhole, name);
  await rested(page);
}

/** In the page: whether the object of that name stands. */
export function namedStanding(name: string): boolean {
  return window.readName?.(name).standing === true;
}

/** In the page: whether the window of that name stands whole, its rise ended on the scrim's stratum. */
export function windowWhole(name: string): boolean {
  return window.readName?.(name).standing === true && window.riseEnded?.('scrim') === true;
}

/** The deal window, standing whole, minimized by a left click on its button. */
export async function dealMinimized(page: Page): Promise<void> {
  await restedOnDeal(page);
  await click(page, 'deal-minimize');
  await expect.poll(() => standing(page, 'minimized-deal-ribbon')).toBe(true);
  await rested(page);
}

/** Longer than the hand-over a small card waits out before it goes down, so one going has gone. */
export const PAST_HANDOVER = 400;

/** Longer than the rest a tooltip waits out, so one that were coming has had every chance to. */
export const PAST_REST = 800;

/** Waits out a span of the clock a scene's timers run on. */
export function waitGameClock(page: Page, span: number): Promise<void> {
  return page.evaluate(
    (ms) =>
      new Promise<void>((done) => {
        const [scene] = window.game?.scene.getScenes(true) ?? [];
        if (scene === undefined) throw new Error('no scene is running');
        scene.time.delayedCall(ms, () => done());
      }),
    span,
  );
}

export function chronicleOf(page: Page): Promise<Chronicle> {
  return page.evaluate(() => {
    const scene = window.game?.scene.getScene<ChronicleScene>('ui');
    if (scene === undefined) throw new Error('the ui scene is not running');
    return scene.chronicle;
  });
}

/** What the cards of a pile are, by id, in pile order. */
export function idsOf(pile: readonly ChronicleCard[]): CardId[] {
  return pile.map(({ id }) => id);
}

/** The units of the player's standing on the chronicle, in unit order: the camps' guards left out. */
export function playersOf(chronicle: Chronicle): Unit[] {
  return chronicle.units.filter((unit) => unit.faction === 'player');
}

export function enemiesOf(chronicle: Chronicle): Unit[] {
  return chronicle.units.filter((unit) => unit.faction === 'enemy');
}

/** In the page: whether the chronicle screen has played out what it was handed, the hand live. */
export function handLive(): boolean {
  return window.game?.scene.getScene<ChronicleScene>('ui').playing === false;
}

/** Whether the end of turn is still playing out its stages. */
export function playing(page: Page): Promise<boolean> {
  return page.evaluate(() => window.game?.scene.getScene<ChronicleScene>('ui').playing === true);
}

export async function onScreen(page: Page, name: string): Promise<OnScreen> {
  return (await reading(page, name)).onScreen;
}

/** Whether a named object stands where it was measured, to the page pixel. */
export async function stillAt(page: Page, name: string, was: OnScreen): Promise<boolean> {
  return samePixel(await onScreen(page, name), was);
}

/**
 * Whether a named object's own point stands where it was measured, to the page pixel: where a unit's
 * mark stands, which its bob never moves.
 */
export async function placedAt(page: Page, name: string, was: OnScreen): Promise<boolean> {
  return samePixel((await reading(page, name)).placeOnScreen, was);
}

/** Whether two points of the page stand on the same pixel. */
function samePixel(now: OnScreen, was: OnScreen): boolean {
  return Math.round(now.x - was.x) === 0 && Math.round(now.y - was.y) === 0;
}

/** An entry laid out as a run on a measure of one to the character, a line running as long as it holds. */
function charRun(entry: string): Run {
  const measure = (content: string): number => content.length;
  const metrics = { width: Number.POSITIVE_INFINITY, glyph: 1, bearing: 0, space: 1 };
  return layOutRun(entry, measure, metrics, referenceName);
}

/** What an entry names, each thing once, at its first name, in its order. */
export function namedOnceIn(entry: string): Reference[] {
  return namedOnce(charRun(entry).names).map((name) => name.reference);
}

/** What an entry draws, in reading order, as `rulesRead` and `answerRead` read it off the page. */
export function readIn(entry: string): string[] {
  const run = charRun(entry);
  const words = run.content.split('\n').flatMap((content, line) =>
    [...content.matchAll(/\S+/g)].map((word) => ({
      line,
      x: word.index - run.widths[line] / 2,
      drawn: word[0],
    })),
  );
  const glyphs = run.glyphs.map(({ symbol, x, line }) => ({ line, x, drawn: glyphFileOf(symbol) }));
  return [...words, ...glyphs]
    .sort((one, other) => one.line - other.line || one.x - other.x)
    .map(({ drawn }) => drawn);
}

/**
 * Where a name the named face's rules entry draws sits on the page, the first it draws at 0, and how
 * tall its line stands there.
 */
export async function nameOnScreen(page: Page, face: string, at = 0): Promise<Spot> {
  return nameAt(face, await asked(page, face), at);
}

/**
 * A name of a card of the hand, the first of the first card unless told, read once the card has come
 * to rest lifted under the pointer: the lift carries the name up off where it lay.
 */
export function liftedName(
  page: Page,
  lying: { x: number; y: number },
  face = 'hand-0',
  at = 0,
): Promise<{ x: number; y: number }> {
  return liftedPart(page, () => nameOnScreen(page, face, at), lying);
}

/** A part of a card of the hand, read by `at`, once the card has come to rest lifted out of the hand. */
export async function liftedPart(
  page: Page,
  at: () => Promise<{ x: number; y: number }>,
  lying: { x: number; y: number },
): Promise<{ x: number; y: number }> {
  let part = lying;
  await expect
    .poll(async () => {
      const was = await at();
      await rested(page);
      part = await at();
      return part.y < lying.y && part.y === was.y;
    })
    .toBe(true);
  return part;
}

/** Where the named face's kind label sits on the page, and how tall it stands there. */
export async function kindLabelOnScreen(page: Page, face: string): Promise<Spot> {
  return (await reading(page, face)).kindLabelOnScreen;
}

/** A point of the named face's window on the page, off every name and every hover of the face. */
export async function windowOnScreen(page: Page, face: string): Promise<OnScreen> {
  return (await reading(page, face)).windowOnScreen;
}

/** What the canvas's style asks the browser to draw the pointer as. */
export function cursorStyleOnCanvas(page: Page): Promise<string> {
  return page.locator('canvas').evaluate((canvas: HTMLCanvasElement) => canvas.style.cursor);
}

/** The picture a cursor style names, read by its file; a style naming none of the nine is refused. */
export function cursorNamedBy(style: string): Cursor {
  const named = (Object.keys(CURSORS) as Cursor[]).filter((cursor) =>
    style.includes(`/${CURSORS[cursor].file}"`),
  );
  if (named.length !== 1) throw new Error(`the cursor style "${style}" names no one picture`);
  return named[0];
}

/** The picture the pointer wears over the canvas. */
export async function cursorOverCanvas(page: Page): Promise<Cursor> {
  return cursorNamedBy(await cursorStyleOnCanvas(page));
}

/** The picture the pointer wears moved to this point, a drawn frame after. */
export async function cursorAt(page: Page, at: { x: number; y: number }): Promise<Cursor> {
  await page.mouse.move(at.x, at.y);
  await rested(page);
  return cursorOverCanvas(page);
}

/**
 * Where the map's lattice stands on the page: the middle tile's face and the faces one step from it
 * along q and along r. The three are charted from the settle phase on, so they can always be measured.
 */
export async function latticeOnScreen(page: Page): Promise<LatticeOnScreen> {
  const [middle, alongQ, alongR] = [
    CENTRE,
    { q: CENTRE.q + 1, r: CENTRE.r },
    { q: CENTRE.q, r: CENTRE.r + 1 },
  ].map((tile) => `tile-${tileKey(tile)}`);
  const seen = await readings(page, [middle, alongQ, alongR]);
  return {
    middle: seen(middle).onScreen,
    alongQ: seen(alongQ).onScreen,
    alongR: seen(alongR).onScreen,
  };
}

/** Where the map's lattice stands on the page: its middle tile's face and the two one step from it. */
export type LatticeOnScreen = {
  readonly middle: OnScreen;
  readonly alongQ: OnScreen;
  readonly alongR: OnScreen;
};

export async function tileOnScreen(page: Page, coord: TileCoords): Promise<OnScreen> {
  return onLattice(await latticeOnScreen(page), coord);
}

/** Where a tile's middle sits on the page, the map's lattice standing where it was read. */
export function onLattice(
  { middle: origin, alongQ, alongR }: LatticeOnScreen,
  coord: TileCoords,
): OnScreen {
  const q = coord.q - CENTRE.q;
  const r = coord.r - CENTRE.r;
  return {
    x: origin.x + q * (alongQ.x - origin.x) + r * (alongR.x - origin.x),
    y: origin.y + q * (alongQ.y - origin.y) + r * (alongR.y - origin.y),
    unit: origin.unit,
  };
}

/** Moves the pointer onto the tile's face, in one move. */
export async function pointAt(page: Page, tile: TileCoords): Promise<void> {
  const at = await onScreen(page, `tile-${tileKey(tile)}`);
  await page.mouse.move(at.x, at.y);
}

/** The tiles beside one along q, east and west: the infopanel stands east of the tile it reads. */
export function eastOf({ q, r }: TileCoords): TileCoords {
  return { q: q + 1, r };
}

export function westOf({ q, r }: TileCoords): TileCoords {
  return { q: q - 1, r };
}

/**
 * A point beside the tiles: up and left of the centre, inside the map's frame, far enough out for
 * the nearest tile to be well outside the map's disc, and under nothing of the chronicle screen that
 * takes the pointer; one under such a thing throws, naming it.
 */
export async function besideTiles(page: Page): Promise<{ x: number; y: number }> {
  const middle = await onScreen(page, `tile-${tileKey(CENTRE)}`);
  // Over the ledger's top: under it, down the screen's left side, the ledger and the log stand.
  const at = { x: middle.x - 480 * middle.unit, y: middle.y - 200 * middle.unit };
  const over = await takersAt(page, at);
  if (over.length > 0)
    throw new Error(`the point beside the tiles stands under ${over.join(', ')}`);
  return at;
}

/** What on the chronicle screen's own scene takes the pointer at that point of the page, by name. */
function takersAt(page: Page, at: { x: number; y: number }): Promise<string[]> {
  return page.evaluate(({ x, y }) => {
    const scene = window.game?.scene.getScene('ui');
    if (scene === undefined || scene === null) throw new Error('the chronicle screen is not up');
    const rect = scene.game.canvas.getBoundingClientRect();
    const unit = rect.width / scene.game.canvas.width;
    const camera = scene.cameras.main;
    const world = camera.getWorldPoint((x - rect.left) / unit, (y - rect.top) / unit);
    type Taker = Phaser.GameObjects.GameObject &
      Phaser.GameObjects.Components.GetBounds & {
        visible?: boolean;
        parentContainer?: Phaser.GameObjects.Container | null;
      };
    const shown = (object: { visible?: boolean; parentContainer?: unknown } | null): boolean =>
      object === null ||
      object === undefined ||
      (object.visible !== false && shown((object.parentContainer ?? null) as Taker | null));
    // Every object made interactive is in a list the input plugin keeps private
    // (phaser/src/input/InputPlugin.js:347, :657).
    const { _list: takers } = scene.input as unknown as { _list: Taker[] };
    return takers
      .filter((object) => object.input?.enabled === true && shown(object))
      .filter((object) => object.getBounds().contains(world.x, world.y))
      .map((object) => object.name || object.type);
  }, at);
}

/**
 * A point on the band, inside its left side or the canvas's left edge, whichever stands further in,
 * and short of the draw pile, which stands a margin in; halfway down what of it the canvas shows.
 */
export async function onTheBand(page: Page): Promise<{ x: number; y: number }> {
  const band = await pieceOnScreen(page, 'band');
  const canvas = await canvasOf(page);
  const bottom = Math.min(band.y + band.height, canvas.bottom);
  return { x: Math.max(band.x, canvas.left) + 8 * band.unit, y: (band.y + bottom) / 2 };
}

/** The canvas's box on the page. */
export function canvasOf(page: Page): Promise<DOMRect> {
  return page
    .locator('canvas')
    .evaluate((shown: HTMLCanvasElement) => shown.getBoundingClientRect().toJSON() as DOMRect);
}

/** A rectangle on the page. */
export type Frame = { x: number; y: number; width: number; height: number };

/** Where a repeating texture's first repeat starts on the page, and how wide one repeat stands there. */
export type Repeat = { x: number; y: number; across: number };

/** A frame on the page expected to cover the whole of a window that size. */
export function expectCovering(
  frame: Frame,
  { width, height }: { width: number; height: number },
): void {
  expect(frame.x).toBeLessThanOrEqual(0);
  expect(frame.y).toBeLessThanOrEqual(0);
  expect(frame.x + frame.width).toBeGreaterThanOrEqual(width);
  expect(frame.y + frame.height).toBeGreaterThanOrEqual(height);
}

/**
 * Where the scrim standing on the scene of that key covers the page, cut to where the scene's camera
 * paints: the shown rectangle in the scrim's colour at its strength, on the scene or in its layers.
 */
export function scrimOnPage(page: Page, key: 'overlay' | 'menu'): Promise<Frame> {
  const { colour, strength } = LOOK.scrim;
  return page.evaluate(
    ({ key, colour, strength }) => {
      const scene = window.game?.scene.getScene(key);
      if (scene === undefined || scene === null) throw new Error(`the ${key} scene is not running`);
      const shown = (list: Phaser.GameObjects.GameObject[]): Phaser.GameObjects.GameObject[] =>
        list.flatMap((object) => {
          if (!(object as Phaser.GameObjects.Layer).visible) return [];
          return object.type === 'Layer'
            ? shown((object as Phaser.GameObjects.Layer).list)
            : [object];
        });
      const scrim = shown(scene.children.list).find(
        (object): object is Phaser.GameObjects.Rectangle =>
          object.type === 'Rectangle' &&
          (object as Phaser.GameObjects.Rectangle).fillColor === colour &&
          (object as Phaser.GameObjects.Rectangle).fillAlpha === strength,
      );
      if (scrim === undefined) throw new Error(`no scrim stands on the ${key} scene`);
      const camera = scene.cameras.main;
      const canvas = scene.game.canvas;
      const rect = canvas.getBoundingClientRect();
      const unit = rect.width / canvas.width;
      const onPage = (x: number, y: number): { x: number; y: number } => ({
        x: rect.left + (camera.x + (x - camera.worldView.x) * camera.zoom) * unit,
        y: rect.top + (camera.y + (y - camera.worldView.y) * camera.zoom) * unit,
      });
      const from = onPage(scrim.x, scrim.y);
      const to = onPage(scrim.x + scrim.width, scrim.y + scrim.height);
      const left = Math.max(from.x, rect.left + camera.x * unit);
      const top = Math.max(from.y, rect.top + camera.y * unit);
      const right = Math.min(to.x, rect.left + (camera.x + camera.width) * unit);
      const bottom = Math.min(to.y, rect.top + (camera.y + camera.height) * unit);
      return { x: left, y: top, width: right - left, height: bottom - top };
    },
    { key, colour, strength },
  );
}

/** Whether a point on the page stands inside a rectangle of it. */
export function inside(at: { x: number; y: number }, frame: Frame): boolean {
  return (
    at.x > frame.x &&
    at.x < frame.x + frame.width &&
    at.y > frame.y &&
    at.y < frame.y + frame.height
  );
}

/**
 * Drags the map until the tile stands off the frame: the map is zoomed in first, since its own
 * bounds keep a frame at full width from ever carrying a tile near the middle of the disc out of
 * itself; then sideways, and up or down after it.
 */
export async function dragOutOfFrame(page: Page, coord: TileCoords): Promise<void> {
  const frame = await mapFrame(page);
  const middle = { x: frame.x + frame.width / 2, y: frame.y + frame.height / 2 };
  await page.mouse.move(middle.x, middle.y);
  for (let notch = 0; notch < 2; notch++) await page.mouse.wheel(0, -100);
  await rested(page);

  for (const step of [
    { x: frame.width / 3, y: 0 },
    { x: 0, y: frame.height / 4 },
  ]) {
    for (let pass = 0; pass < 6; pass++) {
      const at = await tileOnScreen(page, coord);
      if (!inside(at, frame)) return;
      const way = Math.sign(step.x === 0 ? at.y - middle.y : at.x - middle.x) || 1;
      await dragBetween(page, middle, { x: middle.x + step.x * way, y: middle.y + step.y * way });
      await rested(page);
    }
  }
}

/** The smallest window the chronicle screen is laid out for at 100%, and a wider and taller one. */
export const DESIGN_WINDOW = { width: 1280, height: 720 };
export const WIDE = { width: 1920, height: 1080 };

/** The canvas's backing store, and the room it takes on screen measured in the same device pixels. */
export type Backing = { width: number; height: number; onWidth: number; onHeight: number };

export function backingOf(page: Page): Promise<Backing> {
  return page.locator('canvas').evaluate((canvas: HTMLCanvasElement) => {
    const rect = canvas.getBoundingClientRect();
    return {
      width: canvas.width,
      height: canvas.height,
      onWidth: Math.round(rect.width * window.devicePixelRatio),
      onHeight: Math.round(rect.height * window.devicePixelRatio),
    };
  });
}

/** In the page: whether the backing store has left the size it was measured at. */
function backingLeft({ width, height }: { width: number; height: number }): boolean {
  const canvas = document.querySelector('canvas');
  return canvas?.width !== width || canvas.height !== height;
}

/** Waits for the backing store to leave the size it was measured at. */
export async function backingLeaves(page: Page, was: Backing): Promise<void> {
  await page.waitForFunction(backingLeft, { width: was.width, height: was.height });
}

/** The window set to that size, and the screen laid out for it and drawn. */
export async function resizedTo(
  page: Page,
  size: { width: number; height: number },
): Promise<void> {
  const was = await backingOf(page);
  await page.setViewportSize(size);
  await backingLeaves(page, was);
  await rested(page);
}

/**
 * The window set to that size on the page's held clock, the clock moved on a frame at a time until
 * the backing store has taken it, and the screen laid out for it and drawn.
 */
export async function resizedOnHeldClock(
  page: Page,
  size: { width: number; height: number },
): Promise<void> {
  const { width, height } = await backingOf(page);
  await page.setViewportSize(size);
  await framesUntil(
    page,
    backingLeft,
    'the backing store of the window resized',
    { width, height },
    FRAME,
  );
  await begun(page);
}

/** Where each running scene's camera is cut on the page, by the scene's key. */
export function cameraCuts(page: Page): Promise<Record<string, Frame>> {
  return page.evaluate(() => {
    const game = window.game;
    if (game === undefined) throw new Error('the game is not running');
    // A camera's viewport is measured in the backing store the canvas is drawn scaled down from.
    const rect = game.canvas.getBoundingClientRect();
    const unit = rect.width / game.canvas.width;
    return Object.fromEntries(
      game.scene.getScenes(true).map((scene) => {
        const { x, y, width, height } = scene.cameras.main;
        const cut = {
          x: rect.left + x * unit,
          y: rect.top + y * unit,
          width: width * unit,
          height: height * unit,
        };
        return [scene.scene.key, cut];
      }),
    );
  });
}

/**
 * Where the frame the map is centred in, bounded by and holds a stage clear of stands on the page: no
 * camera is cut to it, so it is the game's own reckoning on the screen's size.
 */
export async function mapFrame(page: Page): Promise<Frame> {
  const screen = await page.evaluate(() => {
    const scene = window.game?.scene.getScene('ui');
    if (scene === undefined || scene === null) throw new Error('the chronicle screen is not up');
    const { canvas } = scene.game;
    const rect = canvas.getBoundingClientRect();
    const pixel = rect.width / canvas.width;
    const camera = scene.cameras.main;
    return {
      left: rect.left + camera.x * pixel,
      top: rect.top + camera.y * pixel,
      unit: camera.zoom * pixel,
      width: camera.width / camera.zoom,
      height: camera.height / camera.zoom,
    };
  });
  const frame = mapFrameOf(screen, heightOf(CARD_WIDTH));
  return {
    x: screen.left + frame.x * screen.unit,
    y: screen.top + frame.y * screen.unit,
    width: frame.width * screen.unit,
    height: frame.height * screen.unit,
  };
}

/** Where the middle of the tiles' faces stands on the page, and what a unit of the map measures there. */
export async function middleOnScreen(
  page: Page,
  tiles: readonly TileCoords[],
): Promise<{ x: number; y: number; unit: number }> {
  const names = tiles.map((tile) => `tile-${tileKey(tile)}`);
  const seen = await readings(page, names);
  const at = names.map((name) => seen(name).onScreen);
  const across = (axis: 'x' | 'y'): number =>
    (Math.min(...at.map((each) => each[axis])) + Math.max(...at.map((each) => each[axis]))) / 2;
  return { x: across('x'), y: across('y'), unit: at[0].unit };
}

/** How far the middle of the tiles stands from the middle of the map's frame, on the page. */
export async function offTheFrameMiddle(page: Page, tiles: readonly TileCoords[]): Promise<number> {
  const frame = await mapFrame(page);
  const middle = await middleOnScreen(page, tiles);
  return Math.hypot(
    middle.x - (frame.x + frame.width / 2),
    middle.y - (frame.y + frame.height / 2),
  );
}

/** How far a press travels on the page before it is a drag and no longer a click. */
export function dragSlack(page: Page): Promise<number> {
  return page.evaluate(() => {
    const scene = window.game?.scene.getScene('map');
    if (scene === null || scene === undefined) throw new Error('the map scene is not running');
    const canvas = scene.game.canvas;
    // Phaser measures the slack between raw pointer positions, in the backing store's pixels.
    return (
      (scene.input.dragDistanceThreshold * canvas.getBoundingClientRect().width) / canvas.width
    );
  });
}

/**
 * A point above the window, which the canvas fills: Chromium tells the canvas the pointer went out
 * on a move there, and a press released there reaches the window off the canvas.
 */
export function offCanvas(page: Page): Promise<{ x: number; y: number }> {
  return page.locator('canvas').evaluate((canvas: HTMLCanvasElement) => {
    const rect = canvas.getBoundingClientRect();
    return { x: rect.left + rect.width / 2, y: -20 };
  });
}

/** The canvas's top left corner: on the scrim, beside a window's cards. */
export function besideTheCards(page: Page): Promise<{ x: number; y: number }> {
  return page.locator('canvas').evaluate((canvas: HTMLCanvasElement) => {
    const rect = canvas.getBoundingClientRect();
    return { x: rect.left + 10, y: rect.top + 10 };
  });
}

/**
 * A point on the scrim beside the deal window's cards: at the left edge, clear of the frame they are
 * laid in and of the resource bar, which stands over the scrim while a deal waits to be taken.
 */
export function besideTheDeal(page: Page): Promise<{ x: number; y: number }> {
  return page.locator('canvas').evaluate((canvas: HTMLCanvasElement) => {
    const rect = canvas.getBoundingClientRect();
    return { x: rect.left + 8, y: rect.top + rect.height / 2 };
  });
}

/**
 * In the page: whether the ending screen of that outcome stands whole over the chronicle screen, its
 * rise ended and its payout whole, which End chronicle reacting says.
 */
function endingWhole(outcome: string): boolean {
  const button = window.named?.('end-chronicle')?.object;
  return window.riseEnded?.(outcome) === true && button?.input?.enabled === true;
}

/** Whether the victory screen stands whole over the chronicle screen, its payout whole. */
export function victoryShown(page: Page): Promise<boolean> {
  return page.evaluate(endingWhole, 'victory');
}

/** Whether the defeat screen stands whole over the chronicle screen, its payout whole. */
export function defeatShown(page: Page): Promise<boolean> {
  return page.evaluate(endingWhole, 'defeat');
}

/**
 * The chronicle opened on the campaign, `tutoredCampaign` unless one is given, and the play that wins
 * it made: the ending screen rises from here.
 */
export async function playTheWin(
  page: Page,
  chronicle: Chronicle,
  index: number,
  tile: TileCoords,
  campaign?: Campaign,
): Promise<void> {
  await openSaved(page, chronicle, campaign);
  await dragOut(page, index);
  await aimed(page);
  await click(page, `tile-${tileKey(tile)}`);
}

/**
 * The victory screen's payout held while its rows come: the overlay's tweens paused in the first frame
 * its first row stands under the risen screen, so what follows lands while the rows come however slow
 * the runner. `payoutLetGo` lets it come on.
 */
export async function payoutHeld(page: Page): Promise<void> {
  await page.waitForFunction(() => {
    const screen = window.named?.('victory')?.object as Phaser.GameObjects.Container | undefined;
    const row = window.named?.('ending-row-0')?.object as Phaser.GameObjects.Text | undefined;
    if (screen?.alpha !== 1 || row?.visible !== true) return false;
    window.game?.scene.getScene('overlay').tweens.pauseAll();
    return true;
  });
}

/** The payout `payoutHeld` held let come on. */
export async function payoutLetGo(page: Page): Promise<void> {
  await page.evaluate(() => {
    window.game?.scene.getScene('overlay').tweens.resumeAll();
  });
}

/** What the named text reads, and nothing where none of that name stands. */
export async function textOf(page: Page, name: string): Promise<string | undefined> {
  return (await reading(page, name)).text;
}

/** Whether an object of that name stands shown on any running scene, every parent over it shown too. */
export async function standing(page: Page, name: string): Promise<boolean> {
  return (await reading(page, name)).standing;
}

/**
 * What the named face stands, by the id of its card or of the thing it is a face of its own of, and
 * nothing where no such face is up: a browse's cards, a small card and the card shown large each
 * carry theirs.
 */
export async function cardOnFace(page: Page, name: string): Promise<string | undefined> {
  return (await reading(page, name)).card;
}

/** What the face a name of the thing raises stands, as `cardOnFace` reads it. */
export function standsFor(reference: Reference): string {
  return namedFace(CATALOGUE, reference, {}, false).id;
}

/**
 * Whether the named object's own flag is up, whatever its parents show; what a mode raises stands
 * there hidden while it is off.
 */
export async function shows(page: Page, name: string): Promise<boolean> {
  return (await reading(page, name)).shows;
}

/**
 * What a piece of the chrome wears: a button of the kit in one of its looks, the kit's inactive tab,
 * its field, or its steel.
 */
export type PieceWorn =
  | { readonly piece: ButtonPiece; readonly look: ButtonLook }
  | { readonly piece: 'inactive-tab' | 'field' | 'steel' };

/** What a piece of the chrome wears, read off the frame of the kit its reading draws. */
export function pieceWornOf({ frame }: Reading): PieceWorn {
  if (frame === INACTIVE_TAB.frame) return { piece: 'inactive-tab' };
  if (frame === FIELD.frame) return { piece: 'field' };
  if (frame === STEEL.frame) return { piece: 'steel' };
  for (const [piece, { looks }] of Object.entries(BUTTONS)) {
    for (const look of Object.keys(looks) as ButtonLook[]) {
      if (looks[look] === frame) {
        return { piece: piece as ButtonPiece, look };
      }
    }
  }
  throw new Error(`${frame} is no button of the kit and no well`);
}

/** What the named piece of the chrome wears, in one question to the page. */
export async function pieceWorn(page: Page, name: string): Promise<PieceWorn> {
  return pieceWornOf(await reading(page, name));
}

/**
 * What the named reading stands in, its well or the gold, and nothing while it stands in neither: a
 * reading of the bar or one of city mode's panel.
 */
export async function wellWorn(page: Page, name: string): Promise<PieceWorn | undefined> {
  const well = await reading(page, `${name}-well`);
  return well.shows ? pieceWornOf(well) : undefined;
}

/** Where the named piece of the chrome's own box stands on the page, in one question to the page. */
export async function pieceOnScreen(page: Page, name: string): Promise<Frame & { unit: number }> {
  return pieceOnScreenOf(await reading(page, name));
}

/**
 * Where the named panel stands against the resource bar, in one question to the page: how far over
 * the bar's foot its top stands, how far under it its own foot, and how far right of the bar's middle
 * its middle, in pixels of the page.
 */
export async function hungFromTheBar(
  page: Page,
  name: string,
): Promise<{ over: number; under: number; aside: number }> {
  const read = await readings(page, ['resource-bar-panel', name]);
  const bar = pieceOnScreenOf(read('resource-bar-panel'));
  const panel = pieceOnScreenOf(read(name));
  const foot = bar.y + bar.height;
  return {
    over: foot - panel.y,
    under: panel.y + panel.height - foot,
    aside: panel.x + panel.width / 2 - (bar.x + bar.width / 2),
  };
}

/** Where a piece of the chrome's own box stands on the page, the shadow round it left out. */
export function pieceOnScreenOf(piece: Reading): Frame & { unit: number } {
  const { x, y, width, height } = piece.boundsOnScreen;
  const { unit } = piece.onScreen;
  const room = SHADOW_MARGIN * piece.scale * unit;
  return { x: x + room, y: y + room, width: width - 2 * room, height: height - 2 * room, unit };
}

/** How many objects of that name stand shown on the chronicle screen: one still painted, plus any left over. */
export async function counted(page: Page, name: string): Promise<number> {
  return (await reading(page, name)).count;
}

/** What one name reads; a reading the name cannot give throws where it is read. */
export type Reading = {
  readonly standing: boolean;
  readonly count: number;
  readonly text: string | undefined;
  /** The ink a text reads in; an object that is no text answers nothing. */
  readonly ink: string | undefined;
  readonly dimmed: boolean | undefined;
  /** Whether a launch screen's option stands selected. */
  readonly selected: boolean | undefined;
  readonly card: string | undefined;
  readonly shows: boolean;
  /**
   * What the object is painted, a drawn one's fill read from its data; an object that carries no
   * fill answers nothing.
   */
  readonly fill: number | undefined;
  /** What a bar shows; an object that is no bar throws. */
  readonly bar: BarParts;
  /** The tint multiplied into an image, nothing where it carries none; an object that takes no tint throws. */
  readonly tint: number | undefined;
  /** The tint of every object of the name that stands shown, nothing for one that carries none. */
  readonly tints: readonly (number | undefined)[];
  /** The strength every object of the name that stands shown is drawn at, its own alpha. */
  readonly strengths: readonly number[];
  /** The colour the glyph of every `glyphMark` of the name that stands shown is drawn in; any other object throws. */
  readonly glyphColours: readonly number[];
  /** The frame the glyph of every `glyphMark` of the name that stands shown draws, by name; any other object throws. */
  readonly glyphsDrawn: readonly string[];
  /** Where the object stands in the design space: the point it is drawn about, a face's bottom centre. */
  readonly place: { x: number; y: number };
  /** Where the point the object is drawn about sits on the page. */
  readonly placeOnScreen: OnScreen;
  readonly axes: Axes;
  /** How much larger than its own frame the object is drawn across. */
  readonly scale: number;
  /**
   * How long a Graphics' command buffer runs, its commands with their arguments: none once cleared,
   * where no default style was set (docs/PHASER.md); any other object throws.
   */
  readonly commandsHeld: number;
  readonly ringed: boolean;
  /**
   * The text the face draws, its marks as written: its rules entry, led by a building's in-range text
   * or by the numbers run in it where it reads them so.
   */
  readonly rules: string;
  /**
   * What the face's text draws, in reading order: each word as it draws it, each glyph as the frame
   * it draws; a face whose text is not centred throws.
   */
  readonly rulesRead: readonly string[];
  /**
   * What the face's row of what its thing gives and takes reads, left to right: a sign as its text, a
   * glyph as the frame it draws; nothing for a face that shows no row.
   */
  readonly numbers: readonly string[];
  /** The answer's text, its marks as written, a list's lines one to a line. */
  readonly answerText: string;
  /** What the answer's text draws, in reading order, read as `rulesRead` reads a face's. */
  readonly answerRead: readonly string[];
  /** Whether the face draws a name, in its rules entry or at the foot of its window. */
  readonly drawsName: boolean;
  /** What each name the face draws names: its rules entry's in the order it draws them, then its window's. */
  readonly references: readonly Reference[];
  /** Where each name the face draws sits on the page, in the order `references` reads them. */
  readonly namesOnScreen: readonly Spot[];
  readonly onScreen: OnScreen;
  /** The frame of its texture the object draws, by name. */
  readonly frame: string;
  /** The texture the object draws, by its key. */
  readonly texture: string;
  readonly nameOnScreen: Spot;
  readonly kindLabelOnScreen: Spot;
  /** A point of a face's window, off every name and every hover of the face. */
  readonly windowOnScreen: OnScreen;
  /** The frame of the art sheet a face's art box draws, by name. */
  readonly art: string;
  /** What the unit a face's window holds over its art box shows, and nothing where it holds none. */
  readonly windowUnit: UnitMarkShown | undefined;
  /**
   * The number on a face's influence disc, and where it sits on the page, its middle, and how tall it
   * stands there.
   */
  readonly influence: { readonly text: string; readonly onScreen: Spot };
  /** Each disc a face shows, a cost's, its influence's or its foot's, in the order it holds them. */
  readonly discs: readonly DiscRead[];
  /** Each stat a face shows of its unit, in the order it draws them; nothing on a face showing none. */
  readonly stats: readonly StatShown[];
  /** Where the answer's name sits on the page, its middle, and how tall it stands there. */
  readonly answerNameOnScreen: Spot;
  /** Where a repeating texture's repeats stand on the page; an object that repeats nothing throws. */
  readonly repeat: Repeat;
  /** Where the object's bounds stand on the page. */
  readonly boundsOnScreen: Frame;
  readonly across: Across;
  readonly scrolled: Scrolled;
};

/** The reading of what the page answered of a name; a page `readNames` never reached answers nothing. */
function readingOf(name: string, answered: PageReading | undefined): Reading {
  return {
    standing: answered?.standing ?? false,
    get count() {
      if (answered === undefined) throw new Error('no chronicle was opened on this page');
      return answered.count;
    },
    text: answered?.text,
    ink: answered?.ink,
    dimmed: answered?.dimmed,
    selected: answered?.selected,
    card: answered?.card,
    get shows() {
      return owed(name, answered?.shows);
    },
    get fill() {
      return owed(name, answered?.fill);
    },
    get bar() {
      return owed(name, answered?.bar);
    },
    get tint() {
      return owed(name, answered?.tint);
    },
    get tints() {
      if (answered === undefined) throw new Error('no chronicle was opened on this page');
      return answered.tints;
    },
    get strengths() {
      if (answered === undefined) throw new Error('no chronicle was opened on this page');
      return answered.strengths;
    },
    get glyphColours() {
      return owed(name, answered?.glyphColours);
    },
    get glyphsDrawn() {
      return owed(name, answered?.glyphsDrawn);
    },
    get place() {
      return owed(name, answered?.place);
    },
    get placeOnScreen() {
      return owed(name, answered?.placeOnScreen);
    },
    get axes() {
      return owed(name, answered?.axes);
    },
    get scale() {
      return owed(name, answered?.scale);
    },
    get commandsHeld() {
      return owed(name, answered?.commandsHeld);
    },
    get ringed() {
      return owed(name, answered?.ringed);
    },
    get rules() {
      return owed(name, answered?.rules);
    },
    get rulesRead() {
      return owed(name, answered?.rulesRead);
    },
    get numbers() {
      return owed(name, answered?.numbers);
    },
    get answerText() {
      return owed(name, answered?.answerText);
    },
    get answerRead() {
      return owed(name, answered?.answerRead);
    },
    get drawsName() {
      return owed(name, answered?.names).length > 0;
    },
    get references() {
      return owed(name, answered?.names).map(({ reference }) => reference);
    },
    get namesOnScreen() {
      return owed(name, answered?.names).map(({ spot }) => spot);
    },
    get onScreen() {
      return owed(name, answered?.onScreen);
    },
    get frame() {
      return owed(name, answered?.frame);
    },
    get texture() {
      return owed(name, answered?.texture);
    },
    get nameOnScreen() {
      return nameAt(name, answered, 0);
    },
    get kindLabelOnScreen() {
      return owed(name, answered?.kindLabelOnScreen);
    },
    get windowOnScreen() {
      return owed(name, answered?.windowOnScreen);
    },
    get art() {
      return owed(name, answered?.art);
    },
    get windowUnit() {
      return owed(name, answered?.windowUnit);
    },
    get influence() {
      return owed(name, answered?.influence);
    },
    get discs() {
      return owed(name, answered?.discs);
    },
    get stats() {
      return owed(name, answered?.stats);
    },
    get answerNameOnScreen() {
      return owed(name, answered?.answerNameOnScreen);
    },
    get repeat() {
      return owed(name, answered?.repeat);
    },
    get boundsOnScreen() {
      return owed(name, answered?.boundsOnScreen);
    },
    get across() {
      return owed(name, answered?.across);
    },
    get scrolled() {
      return owed(name, answered?.scrolled);
    },
  };
}

/** The value the page answered of a reading of the name; what it complained of throws. */
function owed<T>(name: string, answer: Answer<T> | undefined): T {
  if (answer === undefined) throw new Error(`nothing named ${name} stands on the screen`);
  if ('complaint' in answer) throw new Error(answer.complaint);
  return answer.value;
}

/** Where the name at that place among those the face draws sits on the page. */
function nameAt(face: string, answered: PageReading | undefined, at: number): Spot {
  const drawn = owed(face, answered?.names)[at];
  if (drawn === undefined) throw new Error(`${face} draws no name at ${at}`);
  return drawn.spot;
}

/**
 * Every name handed read in one question to the page, and the reading of one of them; a name not
 * handed throws.
 */
export async function readings(
  page: Page,
  names: readonly string[],
): Promise<(name: string) => Reading> {
  const answers = await page.evaluate(
    (targets) => targets.map((target) => window.readName?.(target)),
    names,
  );
  return readerOf(names, answers);
}

/** The reading of one of the names handed, out of what the page answered of each; a name not handed throws. */
function readerOf(
  names: readonly string[],
  answers: readonly (PageReading | undefined)[],
): (name: string) => Reading {
  const read = new Map(names.map((name, at) => [name, readingOf(name, answers[at])]));
  return (name) => {
    const reading = read.get(name);
    if (reading === undefined) throw new Error(`${name} was not read`);
    return reading;
  };
}

/**
 * Every name handed read, and the unit mark standing on each tile handed, in one question to the
 * page: the reading of one of the names, and what a tile's mark shows; nothing on a tile no mark
 * stands on.
 */
export async function readingsAndUnitMarks(
  page: Page,
  names: readonly string[],
  tiles: readonly TileCoords[],
): Promise<{
  read: (name: string) => Reading;
  unitMarkOn: (tile: TileCoords) => UnitMarkShown | undefined;
}> {
  const keys = tiles.map(tileKey);
  const { answers, marks } = await page.evaluate(
    ({ targets, on }) => ({
      answers: targets.map((target) => window.readName?.(target)),
      marks: on.map((key) => window.unitMarkOn?.(key)),
    }),
    { targets: names, on: keys },
  );
  return {
    read: readerOf(names, answers),
    unitMarkOn: (tile) => {
      const at = keys.indexOf(tileKey(tile));
      if (at < 0) throw new Error(`no unit mark was read on ${tileKey(tile)}`);
      return marks[at] ?? undefined;
    },
  };
}

/** The faction signs a tile shows: its own, a city's or a camp's, and its unit's; nothing for one it shows none of. */
export type SignsShown = { tile: DiscShown | undefined; unit: DiscShown | undefined };

/** The faction signs each tile handed shows, in one question to the page. */
export function signsOn(page: Page, tiles: readonly TileCoords[]): Promise<SignsShown[]> {
  return page.evaluate(
    (keys) =>
      keys.map((key) => ({
        tile: window.tileSignOn?.(key),
        unit: window.unitMarkOn?.(key)?.sign,
      })),
    tiles.map(tileKey),
  );
}

/** The site's pointer each tile handed shows, in one question to the page; nothing on a tile showing none. */
export function sitePointersOn(
  page: Page,
  tiles: readonly TileCoords[],
): Promise<(PointerShown | undefined)[]> {
  return page.evaluate(
    (keys) => keys.map((key) => window.sitePointerShownOn?.(key)),
    tiles.map(tileKey),
  );
}

/** The frame the painting of the unit standing on the tile is drawn from; a tile no unit stands on throws. */
export function paintedOn(chronicle: Chronicle, tile: TileCoords): string {
  const unit = unitAt(chronicle.units, tile);
  if (unit === undefined) throw new Error(`no unit stands on ${tileKey(tile)}`);
  return unitPaintingOf(unit.stats.type).painting;
}

/** What the unit mark standing on each tile handed shows, in one question to the page; nothing on a tile no mark stands on. */
export async function unitMarksOn(
  page: Page,
  tiles: readonly TileCoords[],
): Promise<(UnitMarkShown | undefined)[]> {
  const { unitMarkOn } = await readingsAndUnitMarks(page, [], tiles);
  return tiles.map(unitMarkOn);
}

/**
 * What a reading of the resource bar reads on the chronicle, as `readsAs` in
 * `src/ui/resource-bar.ts` paints it.
 */
export function barReadingOn(chronicle: Chronicle, reading: BarReading): string {
  switch (reading) {
    case 'idle':
      return text('reading.over', { count: idle(chronicle), over: chronicle.population });
    case 'food':
    case 'culture':
    case 'production':
    case 'military':
    case 'money':
    case 'science':
      return String(chronicle.resources[reading]);
  }
}

/** The items in the order their places read on the screen: top down, each line left to right. */
export function readOrder<T>(
  items: readonly T[],
  placeOf: (item: T) => { x: number; y: number },
): T[] {
  return [...items].sort((a, b) => {
    const first = placeOf(a);
    const second = placeOf(b);
    return first.y - second.y || first.x - second.x;
  });
}

/** How many marks the named container of the map is showing. */
export function marksIn(page: Page, name: string): Promise<number> {
  return page.evaluate((target) => {
    const marks = window.shownIn?.(target);
    if (marks === undefined) throw new Error(`there is no ${target} on the chronicle screen`);
    return marks.length;
  }, name);
}

/**
 * A tile the map draws wearing a border: whose, a city's for a tile it holds and the enemies' for a
 * camp's, and whether the map draws the tile in fog.
 */
export type Worn = {
  readonly tile: TileCoords;
  readonly whose: Faction;
  readonly inFog: boolean;
};

/** The colour a border is drawn in, and how many stretches its line runs along each edge. */
function borderOf(whose: Faction): { colour: number; perEdge: number } {
  switch (whose) {
    case 'player':
      return { colour: LOOK.civilization, perEdge: 2 };
    case 'neutral':
      return { colour: LOOK.neutral, perEdge: 2 };
    case 'enemy':
      return { colour: LOOK.enemy, perEdge: 1 };
  }
}

/**
 * How many stretches of the map's borders each colour stands for over these tiles, by the colour's
 * value: the border's own along each edge whose neighbour wears none of it, off the disc included,
 * in its colour darkened by the fog's tint where the tile is in fog.
 */
export function borderStretches(worn: readonly Worn[]): Record<number, number> {
  const wearers = (whose: Faction): Set<string> =>
    new Set(worn.filter((one) => one.whose === whose).map(({ tile }) => tileKey(tile)));
  const counts: Record<number, number> = {};
  for (const { tile, whose, inFog } of worn) {
    const alike = wearers(whose);
    const edges = neighbours(tile).filter((beside) => !alike.has(tileKey(beside)));
    if (edges.length === 0) continue;
    const { colour: own, perEdge } = borderOf(whose);
    const colour = inFog ? multiplied(own, LOOK.fog) : own;
    counts[colour] = (counts[colour] ?? 0) + perEdge * edges.length;
  }
  return counts;
}

/** The tiles among these faces, the chronicle's own unless named, that carry its age's camp. */
export function campsOf(
  chronicle: Chronicle,
  faces: readonly Tile[] = chronicle.tiles,
): TileCoords[] {
  const { building } = ageOf(CATALOGUE, chronicle.age).camp;
  return faces.filter((face) => face.building === building).map(({ q, r }) => ({ q, r }));
}

/**
 * The tiles among these faces that carry the chronicle's age's camp, each wearing the enemies'
 * border, in fog where `inFog` says, nowhere unless it is named.
 */
export function campsWorn(
  chronicle: Chronicle,
  faces: readonly Tile[],
  inFog: (tile: TileCoords) => boolean = () => false,
): Worn[] {
  return campsOf(chronicle, faces).map((tile) => ({ tile, whose: 'enemy', inFog: inFog(tile) }));
}

/**
 * Every tile the map draws of the chronicle wearing a border, the uncharted among them where the
 * console shows them: a tile in fog as last seen, the enemies' on every face carrying the camp.
 */
export function wornAsDrawn(chronicle: Chronicle, uncharted = false): Worn[] {
  const seen = inSight(CATALOGUE, chronicle);
  const kept = new Map(chronicle.snapshots.map((snapshot) => [tileKey(snapshot), snapshot]));
  const inFog = (tile: TileCoords): boolean => !seen.has(tileKey(tile));
  const drawn = chronicle.tiles.flatMap((tile) => {
    const snapshot = kept.get(tileKey(tile));
    if (snapshot === undefined) {
      return uncharted ? [{ tile, face: tile, holder: holderOf(chronicle, tile) }] : [];
    }
    return inFog(tile)
      ? [{ tile, face: snapshot.tile, holder: snapshot.holder }]
      : [{ tile, face: tile, holder: holderOf(chronicle, tile) }];
  });
  const held = drawn.flatMap(({ tile, holder }): Worn[] =>
    holder === undefined ? [] : [{ tile, whose: holder, inFog: inFog(tile) }],
  );
  return [
    ...held,
    ...campsWorn(
      chronicle,
      drawn.map(({ face }) => face),
      inFog,
    ),
  ];
}

/** One stroke of a line of the map's borders: its colour, its width, and the points it runs through. */
export type BorderStroke = {
  readonly colour: number;
  readonly width: number;
  readonly points: readonly Point[];
};

/** A command a reading here meets in a Graphics' buffer, by its name in Phaser's `Commands.js`. */
type GraphicsCommandName =
  | 'ARC'
  | 'BEGIN_PATH'
  | 'LINE_TO'
  | 'MOVE_TO'
  | 'LINE_STYLE'
  | 'FILL_STYLE'
  | 'FILL_PATH'
  | 'STROKE_PATH'
  | 'FILL_TRIANGLE';

// A Graphics keeps its commands flat in one buffer, each a number followed by its arguments: the
// numbers are `phaser/src/gameobjects/graphics/Commands.js`'s, the counts what `Graphics.js` pushes.
const GRAPHICS_COMMANDS: Readonly<
  Record<number, { name: GraphicsCommandName; takes: number } | undefined>
> = {
  0: { name: 'ARC', takes: 7 },
  1: { name: 'BEGIN_PATH', takes: 0 },
  4: { name: 'LINE_TO', takes: 2 },
  5: { name: 'MOVE_TO', takes: 2 },
  6: { name: 'LINE_STYLE', takes: 3 },
  7: { name: 'FILL_STYLE', takes: 2 },
  8: { name: 'FILL_PATH', takes: 0 },
  9: { name: 'STROKE_PATH', takes: 0 },
  10: { name: 'FILL_TRIANGLE', takes: 6 },
};

/** A command a Graphics was told: its name and the arguments that follow it. */
export type GraphicsCommand = { readonly name: GraphicsCommandName; readonly args: number[] };

/** The commands a Graphics' buffer holds, in the order told; a command no reading here meets throws. */
export function graphicsCommands(buffer: readonly number[]): GraphicsCommand[] {
  const commands: GraphicsCommand[] = [];
  for (let at = 0; at < buffer.length; ) {
    const known = GRAPHICS_COMMANDS[buffer[at]];
    if (known === undefined) throw new Error(`a Graphics holds the command ${buffer[at]}`);
    commands.push({ name: known.name, args: buffer.slice(at + 1, at + 1 + known.takes) });
    at += 1 + known.takes;
  }
  return commands;
}

/** In the page: whether every line of the map's borders stands at its full strength, none giving way. */
export function borderWhole(): boolean {
  const border = window.shownIn?.('border');
  if (border === undefined) throw new Error('there is no border on the chronicle screen');
  return border.every(
    (object) => object.type !== 'Graphics' || (object as Phaser.GameObjects.Graphics).alpha === 1,
  );
}

/**
 * What the lines of the map's borders were told to draw, as they stand: how many line styles each
 * colour was set by, by the colour's value, and every stroke.
 */
async function borderShown(
  page: Page,
): Promise<{ styles: Record<number, number>; strokes: BorderStroke[] }> {
  const buffers = await page.evaluate(() => {
    const border = window.shownIn?.('border');
    if (border === undefined) throw new Error('there is no border on the chronicle screen');
    return border
      .filter((object) => object.type === 'Graphics')
      .map((object) => (object as Phaser.GameObjects.Graphics).commandBuffer as number[]);
  });
  const styles: Record<number, number> = {};
  const strokes: BorderStroke[] = [];
  for (const buffer of buffers) {
    let style: { colour: number; width: number } | undefined;
    let points: Point[] = [];
    for (const { name, args } of graphicsCommands(buffer)) {
      switch (name) {
        case 'LINE_STYLE':
          style = { width: args[0], colour: args[1] };
          styles[style.colour] = (styles[style.colour] ?? 0) + 1;
          break;
        case 'BEGIN_PATH':
          points = [];
          break;
        case 'MOVE_TO':
        case 'LINE_TO':
          points.push({ x: args[0], y: args[1] });
          break;
        case 'STROKE_PATH':
          if (style === undefined) throw new Error("a border's line strokes before any line style");
          strokes.push({ ...style, points });
          break;
        case 'ARC':
        case 'FILL_STYLE':
        case 'FILL_PATH':
        case 'FILL_TRIANGLE':
          throw new Error(`a border's line holds the command ${name}`);
      }
    }
  }
  return { styles, strokes };
}

/** One fill style the hex grid was told: its colour, its strength, and every corner of the triangles filled in it. */
export type HexGridFill = {
  readonly colour: number;
  readonly strength: number;
  readonly points: readonly Point[];
};

/**
 * What the hex grid shows, each of its Graphics in the order drawn as the fill styles that filled
 * anything there; none while it is hidden.
 */
export async function hexGridFills(page: Page): Promise<HexGridFill[][]> {
  const buffers = await page.evaluate(() => {
    const grid = window.shownIn?.('hex-grid');
    if (grid === undefined) throw new Error('there is no hex grid on the map');
    return grid
      .filter((object) => object.type === 'Graphics')
      .map((object) => (object as Phaser.GameObjects.Graphics).commandBuffer as number[]);
  });
  return buffers.map((buffer) => {
    const fills: { colour: number; strength: number; points: Point[] }[] = [];
    for (const { name, args } of graphicsCommands(buffer)) {
      switch (name) {
        case 'FILL_STYLE':
          fills.push({ colour: args[0], strength: args[1], points: [] });
          break;
        case 'FILL_TRIANGLE': {
          const fill = fills.at(-1);
          if (fill === undefined) throw new Error('the hex grid fills before any fill style');
          for (let at = 0; at < args.length; at += 2)
            fill.points.push({ x: args[at], y: args[at + 1] });
          break;
        }
        // The style a Graphics is made with (docs/PHASER.md).
        case 'LINE_STYLE':
          break;
        case 'ARC':
        case 'BEGIN_PATH':
        case 'LINE_TO':
        case 'MOVE_TO':
        case 'FILL_PATH':
        case 'STROKE_PATH':
          throw new Error(`the hex grid holds the command ${name}`);
      }
    }
    return fills.filter(({ points }) => points.length > 0);
  });
}

/**
 * How many stretches of the map's borders are drawn in each colour, by the colour's value, once no
 * border gives way.
 */
export async function borderColours(page: Page): Promise<Record<number, number>> {
  await page.waitForFunction(borderWhole);
  return (await borderShown(page)).styles;
}

/** Every stroke the lines of the map's borders were told to draw, once no border gives way. */
export async function borderStrokes(page: Page): Promise<BorderStroke[]> {
  await page.waitForFunction(borderWhole);
  return (await borderShown(page)).strokes;
}

/** How many faces the map shows, and how many of them the fog's tint darkens. */
export async function faceCounts(page: Page): Promise<{ shown: number; inFog: number }> {
  const counts = await page.evaluate((fog) => window.faceCounts?.(fog), LOOK.fog);
  if (counts === undefined) throw new Error('no chronicle was opened on this page');
  return counts;
}

/** How many features the map shows: the icons of its features named for their tile, their discs and what they lay on the ground left out. */
export function featuresShown(page: Page): Promise<number> {
  return page.evaluate(() => {
    const marks = window.shownIn?.('features');
    if (marks === undefined) throw new Error('there are no features on the chronicle screen');
    return marks.filter((mark) => /^feature-[-\d]+,[-\d]+$/.test(mark.name)).length;
  });
}

/** How many yield glyphs of each resource: what the map shows, or what a set of tiles is owed. */
export type Glyphs = Record<Resource, number>;

export function noGlyphs(): Glyphs {
  return Object.fromEntries(RESOURCES.map((resource) => [resource, 0])) as Glyphs;
}

/**
 * What the map shows of the yield, or what a set of tiles is owed: how many glyphs of each resource,
 * and the tiles wearing a patch under theirs, by tile key, in key order.
 */
export type YieldShown = { glyphs: Glyphs; patched: string[] };

/** The name every yield glyph of a resource stands under. */
export function glyphName(resource: Resource): string {
  return `yield-${resource}`;
}

/** What the map shows of the yield, in one question to the page. */
export async function yieldShown(page: Page): Promise<YieldShown> {
  const names = RESOURCES.map(glyphName);
  const { answers, patches } = await page.evaluate(
    (targets) => ({
      answers: targets.map((target) => window.readName?.(target)),
      patches: window.shownIn?.('yield-patches')?.map(({ name }) => name),
    }),
    names,
  );
  if (patches === undefined) throw new Error('there are no yield patches on the map');
  const read = readerOf(names, answers);
  const glyphs = noGlyphs();
  for (const resource of RESOURCES) glyphs[resource] = read(glyphName(resource)).count;
  return { glyphs, patched: patches.map((name) => name.replace(/^yield-patch-/, '')).sort() };
}

/** The well a reading of the bar is latched down in. */
const latchWell = (resource: Resource): string => `reading-${resource}-well`;

/** The wells the bar's readings are latched down in, read together by `latchedIn`. */
export const LATCH_WELLS = RESOURCES.map(latchWell);

/** Which readings the bar has latched down, in the order the bar reads them, off the readings of `LATCH_WELLS`. */
export function latchedIn(read: (name: string) => Reading): Resource[] {
  return RESOURCES.filter((resource) => read(latchWell(resource)).shows);
}

/** Which readings the bar has latched down, in the order the bar reads them, in one question to the page. */
export async function latched(page: Page): Promise<Resource[]> {
  return latchedIn(await readings(page, LATCH_WELLS));
}

/** How many yield glyphs of each resource stand on the map. */
export async function glyphs(page: Page): Promise<Glyphs> {
  return (await yieldShown(page)).glyphs;
}

/**
 * How many yield glyphs of each resource stand on the map in the resource's colour, and how many in
 * its grey, read off the readings of each resource's `glyphName`; a glyph in any other colour, or at
 * less than its full strength, throws.
 */
export function glyphsByColour(read: (name: string) => Reading): { colour: Glyphs; grey: Glyphs } {
  const [colour, grey] = [noGlyphs(), noGlyphs()];
  for (const resource of RESOURCES) {
    const glyph = read(glyphName(resource));
    const own = LOOK.reading[resource];
    for (const strength of glyph.strengths) {
      if (strength !== 1) throw new Error(`a glyph of ${resource} stands at ${strength}`);
    }
    for (const drawn of glyph.glyphColours) {
      if (drawn === own) colour[resource] += 1;
      else if (drawn === drained(own)) grey[resource] += 1;
      else throw new Error(`a glyph of ${resource} is drawn in ${drawn.toString(16)}`);
    }
  }
  return { colour, grey };
}

/** The strength the map draws its units at: their group's own, by the strength of the sheet it composites them on where it does. */
export function unitsStrength(page: Page): Promise<number> {
  return page.evaluate(() => {
    const units = window.named?.('units')?.object as Phaser.GameObjects.Layer | undefined;
    if (units === undefined) throw new Error('there are no units on the chronicle screen');
    const sheet = units.willRenderFilters() ? units.filterCamera.alpha : 1;
    return units.alpha * sheet;
  });
}

/**
 * Every face the map draws of a chronicle: the tile a snapshot holds is the tile itself while it is
 * in sight, and the tile as it was last seen once it is not.
 */
export function drawnFaces(chronicle: Chronicle): Tile[] {
  return chronicle.snapshots.map((snapshot) => snapshot.tile);
}

/**
 * How many glyphs each resource is owed for the faces of the chronicle's map `counted` keeps, every
 * face it draws read beside them: one for every point they yield of it.
 */
export function glyphsOf(
  chronicle: Chronicle,
  faces: readonly Tile[],
  counted: (face: Tile) => boolean = () => true,
): Glyphs {
  return yieldOwed(chronicle, faces, (face) => (counted(face) ? RESOURCES : [])).glyphs;
}

/**
 * What the faces of the chronicle's map are owed of the resources `asked` names for each, every face
 * it draws read beside them: a glyph for every point, and a patch on every face owed one.
 */
export function yieldOwed(
  chronicle: Chronicle,
  faces: readonly Tile[],
  asked: (face: Tile) => readonly Resource[],
): YieldShown {
  const glyphs = noGlyphs();
  const patched: string[] = [];
  const beside = tilesBeside(faces);
  for (const face of faces) {
    const yields = tileYield(CATALOGUE, chronicle, face, beside);
    let owed = false;
    for (const resource of asked(face)) {
      glyphs[resource] += yields[resource] ?? 0;
      owed ||= (yields[resource] ?? 0) > 0;
    }
    if (owed) patched.push(tileKey(face));
  }
  return { glyphs, patched: patched.sort() };
}

/** How far the named panel stands scrolled, the browse unless another is named, and how far it can. */
export async function scrolled(page: Page, panel = 'browse'): Promise<Scrolled> {
  return (await reading(page, panel)).scrolled;
}

/** How many pieces of river the map draws on a chronicle: one on each corner of the runs along the tiles it charted. */
export function riverRuns(chronicle: Chronicle): number {
  const runs = riversAlong(chronicle.rivers, new Set(chronicle.snapshots.map(tileKey)));
  return new Set(runs.flat().map(cornerKey)).size;
}

/**
 * What the first seed of one to a thousand answers; the complaint tails `no seed under a thousand`
 * in the throw when none of them answers at all.
 */
export function firstSeed<T>(complaint: string, answer: (seed: number) => T | undefined): T {
  for (let seed = 1; seed <= 1000; seed++) {
    const found = answer(seed);
    if (found !== undefined) return found;
  }
  throw new Error(`no seed under a thousand ${complaint}`);
}

/**
 * A card of a hand as the rules judge it: its kind, what it is aimed at, whether it has a cost, and
 * whether they would play it.
 */
export type Judged = {
  readonly kind: CardKind;
  readonly aim: Aim['aim'];
  readonly costs: boolean;
  readonly playable: boolean;
};

/** Where the first card of the hand lies that `such` holds of, judged on the chronicle, or -1. */
export function inHand(chronicle: Chronicle, such: (card: Judged) => boolean): number {
  return chronicle.hand.findIndex(({ id }) => {
    const card = cardOf(CATALOGUE, id);
    const judged = playable(refusalOf(CATALOGUE, chronicle, id));
    const costs = costOf(CATALOGUE, id).length > 0;
    return such({ kind: card.kind, aim: aimOf(card).aim, costs, playable: judged });
  });
}

/** Whether the card at that place in the hand is aimed at a tile or a unit and admits the tile. */
export function admits(chronicle: Chronicle, index: number, at: TileCoords): boolean {
  const held = chronicle.hand[index];
  if (held === undefined) return false;
  const card = aimOf(cardOf(CATALOGUE, held.id));
  switch (card.aim) {
    case 'tile':
    case 'unit':
      return admitted(CATALOGUE, chronicle, card).some((tile) => tileKey(tile) === tileKey(at));
    case 'none':
    case 'hand':
      return false;
  }
}

/**
 * The first seed's turn 1 launched from the campaign, a new one unless given, its city settled bare,
 * whose hand holds a card `such` holds of, and where it lies; `named` tails the complaint when no
 * seed does.
 */
export function bareWith(
  named: string,
  such: (card: Judged) => boolean,
  campaign = tutoredCampaign(),
): { chronicle: Chronicle; index: number } {
  const { age } = openingChoices(CATALOGUE, campaign);
  return firstSeed(`opens the ${age} age’s turn 1 on ${named}`, (seed) => {
    const chronicle = settledOn(seed, [], campaign);
    const index = inHand(chronicle, such);
    return index === -1 ? undefined : { chronicle, index };
  });
}

/** A card aimed at a tile the city can pay for. */
export function tilePlayable({ aim, playable }: Judged): boolean {
  return aim === 'tile' && playable;
}

/** The first seed's turn 1, settled bare, with a card aimed at a tile the city can pay for. */
export function bareAimable(): { chronicle: Chronicle; index: number } {
  return bareWith('a card aimed at a tile the city can pay for', tilePlayable);
}

/**
 * A tile the chronicle charts and leaves bare: its terrain and nothing else, no river running along
 * it, outside the border. So it inspects its terrain, and a right click on it claims nothing.
 */
export function bareTile(chronicle: Chronicle): TileCoords {
  const seen = new Set(chronicle.snapshots.map(tileKey));
  const found = chronicle.tiles.find(
    (tile) =>
      distance(tile, playerCityTile(chronicle)) === 2 &&
      seen.has(tileKey(tile)) &&
      tile.feature === undefined &&
      tile.building === undefined &&
      tile.improvements.length === 0 &&
      !runsAlong(chronicle.rivers, tile),
  );
  if (found === undefined) throw new Error('the chronicle charts no bare tile two tiles out');
  return { q: found.q, r: found.r };
}

/**
 * The chronicle with the first hazard that carries a counter added to its draw pile's top once for
 * each step handed, its counter read that many up from the one it starts at, the last added on top.
 */
export function hazardsAdded(chronicle: Chronicle, steps: readonly number[]): Chronicle {
  const found = Object.entries(CATALOGUE.cards).find(
    ([, card]) => card.kind === 'hazard' && Object.keys(card.counters ?? {}).length > 0,
  );
  if (found === undefined) throw new Error('the catalogue holds no hazard carrying a counter');
  const [hazard, { counters = {} }] = found;
  const [counter] = Object.keys(counters);
  let adding = chronicle;
  for (const step of steps) {
    const set = { [counter]: counters[counter] + step };
    adding = addedToDrawPileTop(CATALOGUE, adding, hazard, set).chronicle;
  }
  return adding;
}

/** Whether the hand holds a card that strikes. */
export function strikesInHand(chronicle: Chronicle): boolean {
  return chronicle.hand.some(({ id }) => strikeOf(cardOf(CATALOGUE, id)) !== undefined);
}

/** Whether the player's city grows as the chronicle's turn ends, from short of its growth threshold. */
function grows(chronicle: Chronicle): boolean {
  if (chronicle.resources.food >= growthThreshold(chronicle, 'player')) return false;
  const stages = apply(CATALOGUE, chronicle, { type: 'end-turn' });
  if (outcome(stages).ending !== undefined) return false;
  return [...walked(stages)].some((stage) => {
    if (stage.kind !== 'group' || stage.name !== 'grow') return false;
    const changes = stage.stages.filter((held): held is Change => held.kind === 'change');
    return (
      changes.some(
        ({ name, before, chronicle: after }) =>
          name === 'stock' && after.resources.food < before.resources.food,
      ) &&
      changes.some(
        ({ name, before, chronicle: after }) =>
          name === 'population' && after.population > before.population,
      )
    );
  });
}

/**
 * The first seed's chronicle, the city settled bare, its turns ended up to the one, inside twenty,
 * whose end grows the player's city from short of its growth threshold.
 */
export function beforeTheGrowth(): Chronicle {
  return firstSeed(
    'grows the player’s city as a turn ends, from short of its threshold',
    (seed) => {
      let turn = settledOn(seed);
      for (let ended = 0; ended < 20 && turn.ending === undefined; ended++) {
        if (grows(turn)) return turn;
        turn = endedTurn(turn);
      }
      return undefined;
    },
  );
}

/**
 * The first seed's turn 2, one population arrived idle, the hazard drawn at a counter past the food
 * the turn holds and earns: its strike takes a population, and the city stands after it.
 */
export function hungry(): Chronicle {
  return firstSeed('draws a strike past its food, the city standing after it', (seed) => {
    const peopled = arrived(settledOn(seed), 'player').chronicle;
    const next = endedTurn(peopled);
    const earned = reckoned(CATALOGUE, next);
    if (earned === undefined) return undefined;
    const past = next.resources.food + earned.stocks.food + 1;
    const drawn = endedTurn(hazardsAdded(peopled, [past]));
    if (!strikesInHand(drawn)) return undefined;
    const read = reckoned(CATALOGUE, drawn);
    if (read === undefined || !read.pastNothing.has('food') || read.population >= 0) {
      return undefined;
    }
    return endedTurn(drawn).ending === undefined ? drawn : undefined;
  });
}

/**
 * How many stacks each pile of `overflowingPiles` holds at least: four lines of a browse, which
 * reach past its frame further than a drag of a spec's travels.
 */
const OVERFLOWING = 32;

/** The stacks a browse lays out of a pile, as the rules read them. */
export function pileStacks(pile: readonly ChronicleCard[]): PileStack[] {
  return pileStacksOf(CATALOGUE, pile, cardName);
}

/**
 * Seed 1's turn 1, settled bare, the first card of the catalogue whose rules entry names a card added
 * to its draw pile's top: that chronicle, the card, the card it names, and where that name stands
 * among the entry's names.
 */
export function namingInDrawPile(): {
  holding: Chronicle;
  naming: string;
  named: string;
  name: number;
} {
  const opened = settledOn(1);
  for (const naming of Object.keys(CATALOGUE.cards)) {
    const names = referencesIn(
      cardFaceAtStart(CATALOGUE, naming, opened.citySection.building).rules,
    );
    const name = names.findIndex((reference) => reference.kind === 'card');
    if (name === -1) continue;
    const holding = addedToDrawPileTop(CATALOGUE, opened, naming).chronicle;
    return { holding, naming, named: names[name].id, name };
  }
  throw new Error('no card of the catalogue names a card');
}

/**
 * Seed 1's turn 1, settled bare, a hazard added to its draw pile's top at enough readings of its
 * counter to overflow both piles, and turns ended until those drawn overflow the discard pile.
 */
export function overflowingPiles(): Chronicle {
  let chronicle = hazardsAdded(
    settledOn(1),
    Array.from({ length: 2 * OVERFLOWING }, (_, reading) => reading),
  );
  while (pileStacks(chronicle.discardPile).length < OVERFLOWING) {
    if (chronicle.ending !== undefined) throw new Error('the chronicle ends before its piles fill');
    // A hand of hazards striking the city takes its population to none: it gains what they read.
    const read = chronicle.hand.flatMap(({ counters }) => Object.values(counters));
    const fed = gained(chronicle, { food: read.reduce((sum, value) => sum + value, 0) });
    chronicle = endedTurn(fed.chronicle);
  }
  if (pileStacks(chronicle.drawPile).length < OVERFLOWING) {
    throw new Error('the draw pile runs short of stacks before the discard pile fills');
  }
  return chronicle;
}

/** The chronicle with its turns ended up to the one before its timeline's next deal. */
export function beforeTheDeal(chronicle: Chronicle): Chronicle {
  let turning = chronicle;
  const due = turning.timeline.next;
  while (turning.turn < due - 1 && turning.ending === undefined) {
    turning = endedTurn(turning);
  }
  return turning;
}

/** The chronicle `beforeTheDeal` leaves with that end of turn applied: the chronicle stopped on the deal. */
export function stoppedOnDeal(chronicle: Chronicle): Chronicle {
  return outcome(apply(CATALOGUE, beforeTheDeal(chronicle), { type: 'end-turn' }));
}

/** The seed's turn 1 on the Nomadic content, settled bare, stopped on its timeline's first deal. */
export function firstDealt(seed: number): Chronicle {
  return stoppedOnDeal(settledOn(seed));
}

/**
 * The seed's turn 1 from the campaign, settled bare and readied, stopped on its timeline's first
 * deal, and nothing unless that deal is the event with no deal behind it.
 */
export function dealtAloneOn(
  seed: number,
  event: string,
  campaign: Campaign,
  readied: (settled: Chronicle) => Chronicle = (settled) => settled,
): Chronicle | undefined {
  const dealt = stoppedOnDeal(readied(settledOn(seed, [], campaign)));
  const [deal, ...behind] = dealt.deals;
  return deal?.of === 'event' && deal.event === event && behind.length === 0 ? dealt : undefined;
}

/**
 * The chronicle of the first seed whose turn 1 from the campaign, settled bare, first deals the event
 * alone, stopped on that deal.
 */
export function firstDealtAlone(event: string, campaign = tutoredCampaign()): Chronicle {
  return firstSeed(`deals the ${event} alone first`, (seed) => dealtAloneOn(seed, event, campaign));
}

/** The event whose answer charts the tile it deals a feature onto, and that answer. */
const HERD = 'herd';
const FOLLOW = 'follow-it';

/** The features follow-it deals, each onto the terrain it lies on. */
const HERDS = ['deer', 'cattle'];

/** Whether the map draws the tile on the chronicle: in sight, or charted in fog. */
function drawnOn(chronicle: Chronicle, key: string): boolean {
  return (
    inSight(CATALOGUE, chronicle).has(key) ||
    chronicle.snapshots.some((kept) => tileKey(kept) === key)
  );
}

/**
 * The chronicle with a feature placed on every tile the map draws that carries none and lies under
 * one of `HERDS`, so follow-it deals onto a tile the map does not draw.
 */
function herdsDrawnPlaced(chronicle: Chronicle): Chronicle {
  const lyingOn = new Map(
    HERDS.map((feature) => [featureKind(CATALOGUE, feature).terrain, feature]),
  );
  let placing = unchanged(chronicle);
  for (const { q, r, terrain, feature } of chronicle.tiles) {
    const herd = lyingOn.get(terrain);
    if (herd === undefined || feature !== undefined || !drawnOn(chronicle, tileKey({ q, r }))) {
      continue;
    }
    placing = followed(placing, (left) => featurePlaced(CATALOGUE, left, { q, r }, herd));
  }
  return placing.chronicle;
}

/**
 * The first seed, its turn 1 as `herdsDrawnPlaced` leaves it, whose first deal is the herd alone and
 * whose follow-it charts a tile the map does not draw: the chronicle whose end of turn deals it, where
 * follow-it stands in the deal, and the tile.
 */
export function herdDealt(): { before: Chronicle; at: number; tile: TileCoords } {
  const turns = 20;
  const complaint = `deals the herd alone as its first deal at one of ${turns} ended turns, its follow-it charting a tile the map does not draw`;
  return firstSeed(complaint, (seed) => {
    let before = herdsDrawnPlaced(settledOn(seed));
    if (before.deals.length > 0) return undefined;
    let dealt = before;
    for (let turn = 0; turn < turns && dealt.deals.length === 0; turn++) {
      if (dealt.ending !== undefined) return undefined;
      before = dealt;
      dealt = outcome(apply(CATALOGUE, dealt, { type: 'end-turn' }));
    }
    const [deal, ...behind] = dealt.deals;
    if (deal?.of !== 'event' || deal.event !== HERD || behind.length > 0) return undefined;

    const at = offered(CATALOGUE, dealt, deal).indexOf(FOLLOW);
    const tile = chartedBy(dealt, at);
    if (tile === undefined || drawnOn(dealt, tileKey(tile))) return undefined;
    return { before, at, tile };
  });
}

/** The tile the answer at that place in the deal standing on the chronicle charts, and nothing where it charts none. */
export function chartedBy(dealt: Chronicle, at: number): TileCoords | undefined {
  const [tile] = [...walked(apply(CATALOGUE, dealt, { type: 'take', at }))].flatMap((stage) =>
    stage.name === 'charted' ? [stage.tile] : [],
  );
  return tile;
}

/**
 * Seed 1's turn 1 with one enemy of the camp's kind entered with the raider script beside the city,
 * its turns ended, standing on the turn whose end captures the city before the timeline's first deal.
 */
export function beforeTheFall(): Chronicle {
  const beset = enemyBesideCity(settledOn(1));
  if (beset === undefined) throw new Error('seed 1 leaves no ground beside its city');
  let { chronicle } = beset;
  const due = chronicle.timeline.next;
  while (chronicle.turn < due - 1 && chronicle.ending === undefined) {
    const ended = endedTurn(chronicle);
    if (ended.ending?.outcome === 'defeat' && ended.ending.cause === 'capture') return chronicle;
    chronicle = ended;
  }
  throw new Error("the raider beside seed 1's city captures nothing before the first deal");
}

/** The chronicle with every unit acting as an enemy killed, as an attack's damage kills one. */
export function cleared(chronicle: Chronicle): Chronicle {
  let left = chronicle;
  for (const unit of chronicle.units) {
    if (!actsAsEnemy(unit, relationsOf(chronicle))) continue;
    left = unitDamaged(left, unit.tile, unit.stats.health).chronicle;
  }
  return left;
}

/**
 * What `answer` makes of the first seed it answers: the seed's turn 1 from the campaign, a new one
 * unless one is given, settled bare, its turns ended each on what `readied` makes of it, up to an
 * open turn the turn before its capstone lands, the one named where one is, and its end of turn.
 */
export function beforeTheLanding<T>(
  complaint: string,
  answer: (before: Chronicle, landed: Chronicle) => T | undefined,
  {
    campaign = tutoredCampaign(),
    capstone,
    readied = (chronicle) => chronicle,
  }: {
    readonly campaign?: Campaign;
    readonly capstone?: string;
    readonly readied?: (chronicle: Chronicle) => Chronicle;
  } = {},
): T {
  return firstSeed(complaint, (seed) => {
    let chronicle = settledOn(seed, [], campaign);
    const { id, turn } = chronicle.timeline.capstone;
    if (capstone !== undefined && id !== capstone) return undefined;
    while (chronicle.turn < turn - 1 && chronicle.ending === undefined) {
      chronicle = endedTurn(readied(chronicle));
    }
    if (chronicle.ending !== undefined || chronicle.deals.length > 0) return undefined;
    const landed = outcome(apply(CATALOGUE, chronicle, { type: 'end-turn' }));
    return landed.ending === undefined ? answer(chronicle, landed) : undefined;
  });
}

/** The card the capstone's landing adds, and the building its play builds. */
export const SHELTER = 'shelter';

/**
 * The first seed's turn after its capstone's landing, the shelter in the hand, its cost gained and a
 * worker on a tile claimed beside the city; where the shelter lies, that tile, which its aim admits,
 * and the chronicle the shelter played there wins.
 */
export function landed(): {
  chronicle: Chronicle;
  index: number;
  tile: TileCoords;
  won: Chronicle;
} {
  const card = cardOf(CATALOGUE, SHELTER);
  const aim = aimOf(card);
  if (aim.aim !== 'tile') throw new Error(`${SHELTER} is aimed at no tile`);
  return firstSeed('lands its capstone with a shelter to build beside the city', (seed) => {
    let turned = settledOn(seed);
    while (turned.turn <= turned.timeline.capstone.turn && turned.ending === undefined) {
      turned = endedTurn(turned);
    }
    if (turned.ending !== undefined || !idsOf(turned.hand).includes(SHELTER)) return undefined;

    for (const tile of neighbours(playerCityTile(turned))) {
      const claimed = claimedAt(turned, tile);
      if (claimed === undefined) continue;
      const paid = gained(claimed, card.cost).chronicle;
      const worked = entered(CATALOGUE, paid, { type: WORKER, faction: 'player', tile }).chronicle;
      const chronicle = charted(CATALOGUE, worked);
      if (!playable(refusalOf(CATALOGUE, chronicle, SHELTER))) continue;
      if (admitted(CATALOGUE, chronicle, aim).some((coord) => tileKey(coord) === tileKey(tile))) {
        const index = idsOf(chronicle.hand).indexOf(SHELTER);
        return { chronicle, index, tile, won: playedOn(chronicle, index, tile) };
      }
    }
    return undefined;
  });
}

/** A new campaign the win on the first seed's capstone landing has paid into, as its campaign screen has stood since. */
export function wonCampaign(): Campaign {
  return learningsShown(paidWin());
}

/** A new campaign the win on the first seed's capstone landing has paid into, its learnings not shown yet. */
export function paidWin(): Campaign {
  return paidInto(CATALOGUE, tutoredCampaign(), landed().won).campaign;
}

/**
 * A chronicle launched from the campaign that has reached an achievement, a trophy and a challenge
 * that gain influence laid on top of its draw pile.
 */
export function holdingEverything(campaign: Campaign): Chronicle {
  return withOnTop(reachedByClaims(campaign), [
    influenceCardGaining('trophy', (influence) => influence > 0),
    influenceCardGaining('challenge', (influence) => influence > 0),
  ]);
}

/**
 * A row of a payout as a window of the menu reads it: its words, copies and influence, the
 * ink of its words and of its influence, and whether it is struck.
 */
export type WindowRowRead = {
  reads: string | undefined;
  copies: string | undefined;
  influence: string | undefined;
  ink: string | undefined;
  influenceInk: string | undefined;
  crossed: boolean;
};

/**
 * The rows the payout of the payment reads in a window of the menu, the achievements of the age then
 * the influence cards that carry influence in the collection's order, in the window's ink, a card the
 * payment did not pay struck in the unpaid ink.
 */
export function windowRowsOf(payment: Payment, age: string): WindowRowRead[] {
  const ink = css(LOOK.charcoalInk);
  const reached = payment.achievements.map((id): WindowRowRead => {
    const { technology, influence } = achievementOf(CATALOGUE, age, id);
    const paying = influence > 0;
    return {
      reads: text('achievement.reached', { achievement: technologyName(technology) }),
      copies: undefined,
      influence: paying ? String(influence) : undefined,
      ink,
      influenceInk: paying ? ink : undefined,
      crossed: false,
    };
  });
  const carrying = payment.cards.filter(({ influence }) => influence > 0);
  const kept = inCollectionOrder(CATALOGUE, carrying, cardName).map(
    ({ id, copies, influence, paid }): WindowRowRead => {
      const read = paid ? ink : css(LOOK.unpaidInk);
      return {
        reads: cardName(id),
        copies: copies > 1 ? text('collection.row-copies', { copies }) : undefined,
        influence: String(influence),
        ink: read,
        influenceInk: read,
        crossed: !paid,
      };
    },
  );
  return [...reached, ...kept];
}

/**
 * What a warning of the menu reads: its title, its sentence, the line over its payout, the payout's
 * rows, whether a row stands past those counted, its total under its word, and its two presses.
 */
export type WarningRead = {
  title: string | undefined;
  sentence: string | undefined;
  line: string | undefined;
  rows: WindowRowRead[];
  past: boolean;
  label: string | undefined;
  total: string | undefined;
  through: string | undefined;
  back: string | undefined;
};

/**
 * What the warning named `warning` reads, its sentence the entry named `sentence` and `rows` of its
 * payout's rows counted, in one question to the page.
 */
export async function warningRead(
  page: Page,
  warning: string,
  sentence: TextKey,
  rows: number,
): Promise<WarningRead> {
  const named = Array.from({ length: rows }, (_, at) => `${warning}-row-${at}`);
  const seen = await readings(page, [
    `${warning}-title`,
    sentence,
    'abandon.pays',
    ...named.flatMap((row) => [row, `${row}-copies`, `${row}-influence`, `${row}-crossed`]),
    `${warning}-row-${rows}`,
    `${warning}-total-label`,
    `${warning}-total`,
    `${warning}-through-label`,
    `${warning}-back-label`,
  ]);
  return {
    title: seen(`${warning}-title`).text,
    sentence: seen(sentence).text,
    line: seen('abandon.pays').text,
    rows: named.map((row) => ({
      reads: seen(row).text,
      copies: seen(`${row}-copies`).text,
      influence: seen(`${row}-influence`).text,
      ink: seen(row).ink,
      influenceInk: seen(`${row}-influence`).ink,
      crossed: seen(`${row}-crossed`).standing,
    })),
    past: seen(`${warning}-row-${rows}`).standing,
    label: seen(`${warning}-total-label`).text,
    total: seen(`${warning}-total`).text,
    through: seen(`${warning}-through-label`).text,
    back: seen(`${warning}-back-label`).text,
  };
}

/** A turn 1 with the first worker entered on the city's tile, and the neighbour it steps onto. */
export type Step = {
  readonly entered: Chronicle;
  readonly tile: TileCoords;
  readonly stepped: Chronicle;
};

/**
 * The first seed's turn 1 on the Nomadic content whose first worker, entered on the city's tile,
 * steps onto a neighbour where `keeps` holds of the chronicle the step leaves: the first such
 * neighbour. The worker is the only unit of the player's on the map.
 */
export function workerStepped(
  complaint: string,
  keeps: (stepped: Chronicle, tile: TileCoords) => boolean,
): Step {
  return firstSeed(complaint, (seed) => {
    const entered = settledOn(seed, ['first-worker']);
    const [worker] = playersOf(entered);
    for (const tile of neighbours(playerCityTile(entered))) {
      const move = { type: 'move', unit: worker.id, tile } as const;
      const stepped = outcome(apply(CATALOGUE, entered, move));
      if (stepped !== entered && keeps(stepped, tile)) return { entered, tile, stepped };
    }
    return undefined;
  });
}

/** The stages gather raises, played from the hand on the tile. */
export function gatheredOn(chronicle: Chronicle, tile: TileCoords): Stage[] {
  const { key } = chronicle.hand[idsOf(chronicle.hand).indexOf(GATHER)];
  return apply(CATALOGUE, chronicle, { type: 'play', key, aim: 'tile', tile });
}

/** Every yield the stages raise, in the order they play. */
export function raisedBy(stages: readonly Stage[]): YieldRise[] {
  return [...walked(stages)].flatMap((stage) => yieldRiseOf(stage) ?? []);
}

/**
 * The first seed's turn 1 whose first worker steps off the city onto a tile gather admits and takes a
 * yield from.
 */
export function gatherStep(): Step {
  return workerStepped(
    'steps its first worker off the city onto a tile gather admits and takes a yield from',
    (stepped, tile) =>
      admits(stepped, idsOf(stepped.hand).indexOf(GATHER), tile) &&
      raisedBy(gatheredOn(stepped, tile)).length === 1,
  );
}

/** The tiles a site of the chronicle's age stands on, in the order the map lists them, each with its building. */
export function sitesOf(chronicle: Chronicle): (TileCoords & { readonly building: string })[] {
  const buildings = Object.values(ageOf(CATALOGUE, chronicle.age).sites).map(
    ({ building }) => building,
  );
  return chronicle.tiles.flatMap(({ q, r, building }) =>
    building !== undefined && buildings.includes(building) ? [{ q, r, building }] : [],
  );
}

/** The chronicle with the unit entered as every unit card enters one, and charted as a command is. */
export function unitEntered(chronicle: Chronicle, entering: Entering): Chronicle {
  return charted(CATALOGUE, entered(CATALOGUE, chronicle, entering).chronicle);
}

/**
 * Seed 1's turn 1 on the campaign, a fresh one unless named, with the age's camp built on the first
 * tile beside the city outside its border that the camp stands on, its slot empty and nobody on it,
 * and the unit `planted` names entered on it; and the camp.
 */
export function campBeside(
  planted: (camp: TileCoords) => Entering,
  campaign?: Campaign,
): { chronicle: Chronicle; camp: TileCoords } {
  const camped = campBuiltBeside(settledOn(1, [], campaign), planted);
  if (camped === undefined) throw new Error('seed 1 has no tile beside its city a camp stands on');
  return camped;
}

/**
 * The chronicle with the age's camp built on the first tile beside the city outside its border that
 * the camp stands on, its slot empty and nobody on it, and the unit `planted` names entered on it,
 * charted; and the camp. Nothing where no such tile is.
 */
export function campBuiltBeside(
  opened: Chronicle,
  planted: (camp: TileCoords) => Entering,
): { chronicle: Chronicle; camp: TileCoords } | undefined {
  const city = playerCityTile(opened);
  const { building } = ageOf(CATALOGUE, opened.age).camp;
  const { terrains } = buildingKind(CATALOGUE, building);
  const camp = neighbours(city).find((at) => {
    const tile = tileAt(opened.tiles, at);
    return (
      tile !== undefined &&
      firstRefusal(made(CATALOGUE, tile, terrains), slotFree(tile), outside(opened, tile)) ===
        undefined &&
      unitAt(opened.units, tile) === undefined
    );
  });
  if (camp === undefined) return undefined;
  const placed = charted(CATALOGUE, built(CATALOGUE, opened, camp, building).chronicle);
  return { chronicle: unitEntered(placed, planted(camp)), camp };
}

/** The seed's turn 1 with a unit of the player's of the kind, a warrior unless named, entered on the city's tile. */
export function guardedOn(seed: number, kind = WARRIOR): Chronicle {
  const settled = settledOn(seed);
  const city = playerCityTile(settled);
  return entered(CATALOGUE, settled, { type: kind, faction: 'player', tile: city }).chronicle;
}

/**
 * The chronicle with an enemy of the camp's kind entered with the raider script on the first tile
 * beside the city it stands on with nobody on it, charted, and the enemy; nothing where none is.
 */
export function enemyBesideCity(
  chronicle: Chronicle,
): { chronicle: Chronicle; enemy: Unit } | undefined {
  const stats = unitKind(CATALOGUE, campKind(chronicle));
  const beside = neighbours(playerCityTile(chronicle)).find((tile) =>
    freeFor(chronicle, stats, tile),
  );
  return beside === undefined ? undefined : enemyEnteredOn(chronicle, beside);
}

/**
 * The chronicle with an enemy of the camp's kind entered with the raider script on the tile, charted,
 * and the enemy; nothing where none stands there.
 */
export function enemyEnteredOn(
  chronicle: Chronicle,
  tile: TileCoords,
): { chronicle: Chronicle; enemy: Unit } | undefined {
  const { raider } = ageOf(CATALOGUE, chronicle.age).camp.scripts;
  const beset = unitEntered(chronicle, enemyEntering(campKind(chronicle), raider, tile));
  const enemy = unitAt(beset.units, tile);
  return enemy === undefined ? undefined : { chronicle: beset, enemy };
}

/**
 * The first seed's turn 1 with a warrior of the player's entered on the city's tile and one enemy of
 * the camp's kind entered with the raider script on a tile beside it, and the two units.
 */
export function warriorBesideAnEnemy(): { chronicle: Chronicle; warrior: Unit; enemy: Unit } {
  return firstSeed('stands an enemy beside its city', (seed) => {
    const beset = enemyBesideCity(guardedOn(seed));
    if (beset === undefined) return undefined;
    const [warrior] = playersOf(beset.chronicle);
    return { ...beset, warrior };
  });
}

/**
 * `warriorBesideAnEnemy`'s turn with the enemy hurt down to the damage the warrior's attack does, so
 * the attack kills it: the chronicle, the warrior, the enemy as hurt, and that damage.
 */
export function warriorBesideAHurtEnemy(): {
  chronicle: Chronicle;
  warrior: Unit;
  enemy: Unit;
  damage: number;
} {
  const beside = warriorBesideAnEnemy();
  const { warrior, enemy } = beside;
  const damage = damageOf(CATALOGUE, beside.chronicle.units, warrior);
  if (enemy.stats.health <= damage)
    throw new Error('the warrior kills the enemy at its full health');
  const chronicle = unitDamaged(
    beside.chronicle,
    enemy.tile,
    enemy.stats.health - damage,
  ).chronicle;
  const hurt = unitAt(chronicle.units, enemy.tile);
  if (hurt === undefined) throw new Error(`no enemy stands on ${tileKey(enemy.tile)}`);
  return { chronicle, warrior, enemy: hurt, damage };
}

/** The unit kind cards are played through. */
export const WORKER = 'worker';

/** The unit kind of the player's that fights. */
export const WARRIOR = 'warrior';

/** The unit kind that attacks over a range. */
export const ARCHER = 'archer';

/** The unit kind the first scout enters. */
export const SCOUT = 'scout';

/** The card the worker plays where it stands, which takes the tile's yield into the stock. */
export const GATHER = 'gather';

/** The card that places the improvement, and the improvement it places. */
export const TRAPPING = 'trapping';

/** The card that places the improvement going along a river, and the improvement it places. */
export const IRRIGATION = 'irrigation';

/** The card that removes a tile's feature. */
export const HUNT = 'hunt';

/** The unit card that enters a raft, and the unit kind it enters. */
export const RAFT = 'raft';

/** The card that heals, aimed at a unit. */
export const HEAL = 'heal';

/**
 * The chronicle with a raft of the player's entered on the water tile and a unit of the player's of
 * the kind entered on the other, and that unit; nothing where either stands on no such tile.
 */
export function rafted(
  chronicle: Chronicle,
  water: TileCoords,
  at: TileCoords,
  kind: string,
): { readonly chronicle: Chronicle; readonly unit: Unit } | undefined {
  const standsThere = (entering: string, tile: TileCoords): boolean =>
    standsOnEntering(CATALOGUE, entering, tileAt(chronicle.tiles, tile));
  if (!standsThere(RAFT, water) || !standsThere(kind, at)) return undefined;
  const withRaft = unitEntered(chronicle, { type: RAFT, faction: 'player', tile: water });
  const manned = unitEntered(withRaft, { type: kind, faction: 'player', tile: at });
  const unit = unitAt(manned.units, at);
  return unit === undefined ? undefined : { chronicle: manned, unit };
}

/**
 * The chronicle `rafted` makes with its unit stepped onto the raft by the move from the bank, and
 * nothing where it makes none or the move is refused.
 */
export function embarkedOnRaft(
  chronicle: Chronicle,
  water: TileCoords,
  bank: TileCoords,
  kind: string,
): Chronicle | undefined {
  const manned = rafted(chronicle, water, bank, kind);
  if (manned === undefined) return undefined;
  const move = { type: 'move', unit: manned.unit.id, tile: water } as const;
  const embarked = outcome(apply(CATALOGUE, manned.chronicle, move));
  return embarked === manned.chronicle ? undefined : embarked;
}

/**
 * What `made` makes of the first seed's turn 1 on the campaign, on the free tile nearest the city
 * that it makes something of, no further south than one row below the city, clear of the line over
 * the hand, each tile beside it it reads cleared the same way.
 */
export function nearTheCity<T>(
  campaign: Campaign,
  complaint: string,
  made: (
    opened: Chronicle,
    water: TileCoords,
    clear: (coord: TileCoords) => boolean,
  ) => T | undefined,
): T {
  return firstSeed(complaint, (seed) => {
    const opened = settledOn(seed, [], campaign);
    const city = playerCityTile(opened);
    const clear = (coord: TileCoords): boolean =>
      coord.r <= city.r + 1 && unitAt(opened.units, coord) === undefined;
    const nearest = [...opened.tiles].sort((a, b) => distance(a, city) - distance(b, city));
    for (const { q, r } of nearest) {
      const water = { q, r };
      if (!clear(water)) continue;
      const found = made(opened, water, clear);
      if (found !== undefined) return found;
    }
    return undefined;
  });
}

/**
 * Turn 2 of the first seed on a campaign that learned Raft with a warrior of the player's embarked on
 * a raft near the city, as `nearTheCity` finds it, beside a tile ashore it steps onto by hand: the
 * chronicle, the warrior, the raft's tile and that tile ashore.
 */
export function embarkedATurnOn(campaign: Campaign): {
  chronicle: Chronicle;
  warrior: Unit;
  water: TileCoords;
  ashore: TileCoords;
} {
  return nearTheCity(
    campaign,
    `opens turn 2 on a ${WARRIOR} embarked on a ${RAFT} near its city, beside a tile ashore`,
    (opened, water, clear) => {
      for (const bank of neighbours(water).filter(clear)) {
        const embarked = embarkedOnRaft(opened, water, bank, WARRIOR);
        if (embarked === undefined) continue;
        const ticked = endedTurn(embarked);
        const standing = unitAt(ticked.units, water);
        if (ticked.ending !== undefined || standing?.stats.type !== WARRIOR) continue;
        const off = byHand(CATALOGUE, ticked, standing).steps.find(
          (step) => step.landing === undefined && clear(step.tile),
        );
        if (off !== undefined) {
          return { chronicle: ticked, warrior: standing, water, ashore: off.tile };
        }
      }
      return undefined;
    },
  );
}

/** The technology that unlocks the card; a card no technology unlocks throws. */
function unlockerOf(card: CardId): string {
  const found = Object.keys(CATALOGUE.technologies).find((technology) =>
    Object.hasOwn(technologyOf(CATALOGUE, technology).unlocks.cards, card),
  );
  if (found === undefined) throw new Error(`no technology unlocks ${card}`);
  return found;
}

/**
 * A new campaign with a copy of each card handed added to the deck of the civilization it launches
 * on, in the order handed: the technology that unlocks the card learned with its needs, and a copy
 * bought first where that deck holds every copy the collection owns.
 */
export function campaignWith(cards: readonly CardId[]): Campaign {
  let campaign = tutoredCampaign();
  const { civilization } = openingChoices(CATALOGUE, campaign);
  for (const card of cards) {
    campaign = learnedWithNeeds(CATALOGUE, campaign, [unlockerOf(card)]);
    const { settle, cards: deck } = civilizationOpened(campaign);
    const held = [...settle, ...deck].filter((id) => id === card).length;
    if (held === campaign.collection.filter(({ id }) => id === card).length) {
      campaign = bought(CATALOGUE, campaign, card);
    }
    campaign = addedTo(CATALOGUE, campaign, civilization, card);
  }
  return campaign;
}

/** The age whose content names the neutral. */
export function neutralAge(): string {
  const found = Object.keys(CATALOGUE.ages).find((age) => ageOf(CATALOGUE, age).neutral);
  if (found === undefined) throw new Error('no age of the catalogue names the neutral');
  return found;
}

/**
 * A new campaign with the technology that unlocks the age naming the neutral learned with its needs,
 * every tutorial seen but those named.
 */
export function neutralCampaign(unseen: readonly Tutorial[] = []): Campaign {
  const age = neutralAge();
  const unlocker = Object.keys(CATALOGUE.technologies).find(
    (id) => ageUnlockedBy(CATALOGUE, id) === age,
  );
  if (unlocker === undefined) throw new Error(`no technology unlocks the age ${age}`);
  return learnedWithNeeds(CATALOGUE, tutoredCampaign(unseen), [unlocker]);
}

/** A campaign with the first technology the catalogue lists learned with its needs, every tutorial seen. */
export function learnedCampaign(): Campaign {
  const [first] = Object.keys(CATALOGUE.technologies);
  return learnedWithNeeds(CATALOGUE, tutoredCampaign(), [first]);
}

/**
 * The chronicle with the unit standing on the neutral's city's tile killed, as an attack's damage
 * kills one, and that tile.
 */
export function cityFreed(chronicle: Chronicle): { chronicle: Chronicle; city: TileCoords } {
  const city = chronicle.neutral?.city;
  if (city === undefined) throw new Error(`seed ${chronicle.seed} opens with no neutral`);
  const standing = unitAt(chronicle.units, city);
  if (standing === undefined) return { chronicle, city };
  return { chronicle: unitDamaged(chronicle, city, standing.stats.health).chronicle, city };
}

/** Seed 1's turn 1 on `neutralCampaign` with the neutral's city's tile freed, and that tile. */
export function seedOneFreed(): { chronicle: Chronicle; city: TileCoords } {
  return cityFreed(settledOn(1, [], neutralCampaign()));
}

/** The kind of the unit the neutral's script enters on this chronicle. */
export function kindEntered(chronicle: Chronicle): string {
  const age = neutralAge();
  const { script, ratio } = neutralOf(CATALOGUE, age);
  const card = script.enters(CATALOGUE, chronicle, ratio);
  const kind = ratio.find((row) => row.card === card)?.kind;
  if (kind === undefined) throw new Error(`the neutral of the age ${age} enters no unit`);
  return kind;
}

/**
 * `seedOneFreed`'s turn with a warrior of the player's entered on the first tile beside the neutral's
 * city that its move lands it on the city's tile from, and the command that lands it there.
 */
export function besideTheNeutralCity(): {
  chronicle: Chronicle;
  move: UnitCommand;
  from: TileCoords;
} {
  const { chronicle: opened, city } = seedOneFreed();
  for (const from of neighbours(city)) {
    if (tileAt(opened.tiles, from) === undefined || unitAt(opened.units, from) !== undefined) {
      continue;
    }
    if (holderOf(opened, from) !== undefined) continue;
    const chronicle = unitEntered(opened, { type: WARRIOR, faction: 'player', tile: from });
    const unit = unitAt(chronicle.units, from);
    if (unit === undefined) continue;
    const landsOn = byHand(CATALOGUE, chronicle, unit).landings.some(
      ({ tile }) => tileKey(tile) === tileKey(city),
    );
    if (landsOn) return { chronicle, move: { type: 'move', unit: unit.id, tile: city }, from };
  }
  throw new Error('no warrior of the player’s beside the neutral’s city on seed 1 lands on it');
}

/**
 * Carries the map by right-button drags from the middle of its frame, a third of the frame at most
 * each, until the tile stands in the frame's middle half.
 */
export async function broughtIn(page: Page, coord: TileCoords): Promise<void> {
  const frame = await mapFrame(page);
  const middle = { x: frame.x + frame.width / 2, y: frame.y + frame.height / 2 };
  const half = {
    x: frame.x + frame.width / 4,
    y: frame.y + frame.height / 4,
    width: frame.width / 2,
    height: frame.height / 2,
  };
  const step = (off: number, span: number): number => Math.max(-span / 3, Math.min(span / 3, off));
  for (let pass = 0; pass < 6; pass++) {
    const at = await tileOnScreen(page, coord);
    if (inside(at, half)) return;
    const to = {
      x: middle.x + step(middle.x - at.x, frame.width),
      y: middle.y + step(middle.y - at.y, frame.height),
    };
    await page.mouse.move(middle.x, middle.y);
    await page.mouse.down({ button: 'right' });
    await page.mouse.move((middle.x + to.x) / 2, (middle.y + to.y) / 2, { steps: 5 });
    await page.mouse.move(to.x, to.y, { steps: 5 });
    await page.mouse.up({ button: 'right' });
    await rested(page);
  }
  throw new Error(`the map never carried ${tileKey(coord)} into the middle of its frame`);
}

/** The card of the catalogue aimed at the hand. */
export const AIMED_AT_HAND = (() => {
  const found = Object.keys(CATALOGUE.cards).find(
    (id) => aimOf(cardOf(CATALOGUE, id)).aim === 'hand',
  );
  if (found === undefined) throw new Error('no card of the catalogue is aimed at the hand');
  return found;
})();

/**
 * The first seed's turn 1, its city settled bare, launched from `campaignWith` the card aimed at the
 * hand, whose hand holds that card and the city can play it: the campaign, where the card lies, and
 * where the first other card of the hand lies.
 */
export function aimableAtHand(): {
  campaign: Campaign;
  opened: Chronicle;
  card: number;
  other: number;
} {
  const campaign = campaignWith([AIMED_AT_HAND]);
  return firstSeed('opens turn 1 on the card aimed at the hand, playable', (seed) => {
    const opened = settledOn(seed, [], campaign);
    const card = inHand(opened, ({ aim, playable }) => aim === 'hand' && playable);
    if (card === -1) return undefined;
    return { campaign, opened, card, other: card === 0 ? 1 : 0 };
  });
}

/** The chronicle with the tile made the terrain the feature lies on, and that feature placed on it. */
export function featurePlacedOn(
  chronicle: Chronicle,
  tile: TileCoords,
  feature: string,
): Chronicle {
  const { terrain } = featureKind(CATALOGUE, feature);
  const ground =
    tileAt(chronicle.tiles, tile)?.terrain === terrain
      ? unchanged(chronicle)
      : terraformed(CATALOGUE, chronicle, tile, terrain);
  return followed(ground, (left) => featurePlaced(CATALOGUE, left, tile, feature)).chronicle;
}

/**
 * The chronicle with the tile made the terrain the feature lies on, that feature, the improvements
 * named and the building, where one is named, placed on it, and a worker entered there.
 */
export function onFeature(
  chronicle: Chronicle,
  tile: TileCoords,
  feature: string,
  improvements: readonly string[],
  building?: string,
): Chronicle {
  let ground = unchanged(featurePlacedOn(chronicle, tile, feature));
  for (const improvement of improvements) {
    ground = followed(ground, (left) => improvementPlaced(CATALOGUE, left, tile, improvement));
  }
  if (building !== undefined) {
    ground = followed(ground, (left) => built(CATALOGUE, left, tile, building));
  }
  return unitEntered(ground.chronicle, { type: WORKER, faction: 'player', tile });
}

/**
 * The chronicle with the first tile beside the city made the terrain of the feature Trapping names,
 * that feature and the improvements named placed on it, and a worker entered there.
 */
export function onDeer(
  chronicle: Chronicle,
  improvements: readonly string[],
): { chronicle: Chronicle; tile: TileCoords } {
  const [feature] = improvementKind(CATALOGUE, TRAPPING).features ?? [];
  if (feature === undefined) throw new Error(`${TRAPPING} names no feature`);
  const [tile] = neighbours(playerCityTile(chronicle));
  return { chronicle: onFeature(chronicle, tile, feature, improvements), tile };
}

/** The first tile the city may claim, in the order the rules list them. */
export function firstClaim(chronicle: Chronicle): TileCoords {
  const [tile] = claimable(CATALOGUE, chronicle, 'player');
  if (tile === undefined)
    throw new Error(`turn ${chronicle.turn} holds no tile the city may claim`);
  return tile;
}

/** The chronicle with a claim's culture gained. */
export function cultureGained(chronicle: Chronicle): Chronicle {
  return gained(chronicle, { culture: cultureThreshold(chronicle, 'player') }).chronicle;
}

/**
 * Of the tiles, the one standing farthest right on the map, so it stays on the screen with the city
 * carried to its left edge, and clear of the ledger.
 */
export function rightmost(tiles: readonly TileCoords[]): TileCoords {
  return tiles.reduce((right, tile) => (latticeAt(tile).x > latticeAt(right).x ? tile : right));
}

/** The chronicle a claim of the tile leaves. */
export function claimedOn(chronicle: Chronicle, tile: TileCoords): Chronicle {
  return outcome(apply(CATALOGUE, chronicle, { type: 'claim', tile }));
}

/** The chronicle with a claim's culture gained and the tile claimed, or nothing where it cannot be. */
export function claimedAt(chronicle: Chronicle, tile: TileCoords): Chronicle | undefined {
  const cultured = cultureGained(chronicle);
  const claimed = claimedOn(cultured, tile);
  return claimed === cultured ? undefined : claimed;
}

/**
 * The chronicle a search over the seeds found, a tile touching its city, and so well inside the
 * frame, and what the search found there.
 */
export type Found<T> = { readonly chronicle: Chronicle; readonly tile: Tile; readonly found: T };

/** The first of the city's neighbours that `found` answers, and its answer. */
export function besideOn<T>(
  chronicle: Chronicle,
  found: (tile: Tile) => T | undefined,
): Found<T> | undefined {
  for (const at of neighbours(playerCityTile(chronicle))) {
    const tile = tileAt(chronicle.tiles, at);
    if (tile === undefined) continue;
    const answer = found(tile);
    if (answer !== undefined) return { chronicle, tile, found: answer };
  }
  return undefined;
}

/** The first seed's turn 1 on the Nomadic content, its city settled bare, with a neighbour `found` answers. */
export function besideCity<T>(
  complaint: string,
  found: (tile: Tile, chronicle: Chronicle) => T | undefined,
): Found<T> {
  return firstSeed(complaint, (seed) => {
    const chronicle = settledOn(seed);
    return besideOn(chronicle, (tile) => found(tile, chronicle));
  });
}

/**
 * The first card of the catalogue that builds a building of its own, taking upkeep, naming no
 * feature and no river and giving nothing beside it, and that building.
 */
export const BUILT = (() => {
  for (const [card, content] of Object.entries(CATALOGUE.cards)) {
    const placing = placingOf(content);
    if (placing?.thing !== 'building' || placing.over !== undefined) continue;
    const { upkeep, features, river, givesBeside } = buildingKind(CATALOGUE, placing.building);
    if (upkeep !== undefined && !features && !river && !givesBeside) {
      return { card, building: placing.building };
    }
  }
  throw new Error('no card of the catalogue builds a building taking upkeep alone');
})();

/**
 * A tile beside the city the first of the buildings goes on, bare of building and improvement and
 * with nobody on it, claimed, and the buildings built there in turn, each over the one before.
 */
export function builtBeside(buildings: readonly string[]): Found<Chronicle> {
  const { terrains } = buildingKind(CATALOGUE, buildings[0]);
  return besideCity(`claims a tile beside the city ${buildings[0]} goes on`, (tile, chronicle) => {
    if (!terrains.includes(tile.terrain) || tile.building !== undefined) return undefined;
    if (tile.improvements.length > 0 || unitAt(chronicle.units, tile) !== undefined)
      return undefined;
    const claimed = claimedAt(chronicle, tile);
    if (claimed === undefined) return undefined;
    return buildings.reduce(
      (standing, building) => built(CATALOGUE, standing, tile, building).chronicle,
      claimed,
    );
  });
}

/** A turn 1 whose worker stands on a tile beside the city, a card in the hand and paid for. */
export type Paid = {
  readonly chronicle: Chronicle;
  readonly tile: TileCoords;
  readonly index: number;
};

/** The chronicle with the card's cost gained, and where the card lies in its hand. */
export function paidFor(
  chronicle: Chronicle,
  card: CardId,
): { readonly chronicle: Chronicle; readonly index: number } {
  const paid = gained(chronicle, cardOf(CATALOGUE, card).cost).chronicle;
  return { chronicle: paid, index: idsOf(paid.hand).indexOf(card) };
}

/** The first seed's turn 1 from the campaign whose hand holds the card, paid for as `paidFor` pays. */
export function paidInHand(
  card: CardId,
  campaign: Campaign,
): { readonly chronicle: Chronicle; readonly index: number } {
  return firstSeed(`opens turn 1 on ${card} in hand`, (seed) => {
    const settled = settledOn(seed, [], campaign);
    return idsOf(settled.hand).includes(card) ? paidFor(settled, card) : undefined;
  });
}

/**
 * The first seed's turn 1, launched from the campaign as `settledOn` launches it, with the card in
 * hand, on the ground `made` makes of it, with the card paid for; a seed it makes none of is passed
 * over.
 */
export function paidOnGround(
  card: CardId,
  made: (opened: Chronicle) => { chronicle: Chronicle; tile: TileCoords } | undefined,
  campaign = tutoredCampaign(),
): Paid {
  const { age } = openingChoices(CATALOGUE, campaign);
  return firstSeed(`opens the ${age} age’s turn 1 on ${card} in hand`, (seed) => {
    const opened = settledOn(seed, [], campaign);
    if (!idsOf(opened.hand).includes(card)) return undefined;
    const ground = made(opened);
    if (ground === undefined) return undefined;
    return { ...paidFor(ground.chronicle, card), tile: ground.tile };
  });
}

/**
 * The first seed's turn 1, launched from the campaign as `settledOn` launches it, with the card in
 * hand, on the deer the improvements named are placed on, with the card paid for.
 */
export function paidOnDeer(
  card: CardId,
  improvements: readonly string[],
  campaign?: Campaign,
): Paid {
  return paidOnGround(card, (opened) => onDeer(opened, improvements), campaign);
}

/**
 * The first seed's turn 1 from the campaign with the card in hand: a claim's culture gained, a tile
 * beside the city claimed, the card's cost gained and a worker entered there, the card's aim
 * admitting the tile.
 */
export function admittedBeside(card: CardId, campaign: Campaign): Paid {
  const { cost } = cardOf(CATALOGUE, card);
  return firstSeed(`opens turn 1 on ${card} to play beside the city`, (seed) => {
    const opened = settledOn(seed, [], campaign);
    if (!idsOf(opened.hand).includes(card)) return undefined;
    for (const tile of neighbours(playerCityTile(opened))) {
      const claimed = claimedAt(opened, tile);
      if (claimed === undefined) continue;
      const paid = gained(claimed, cost).chronicle;
      const chronicle = unitEntered(paid, { type: WORKER, faction: 'player', tile });
      if (!playable(refusalOf(CATALOGUE, chronicle, card))) continue;
      const index = idsOf(chronicle.hand).indexOf(card);
      if (admits(chronicle, index, tile)) return { chronicle, tile, index };
    }
    return undefined;
  });
}

/** The card that builds the Fishery, and the building it builds. */
export const FISHERY = 'fishery';

/**
 * Turn 2 of the first seed with two tiles beside its free city made coast, the first claimed and a
 * worker embarked on a raft there, the Fishery drawn and paid for, on what `ground` makes of it: its
 * tile, and the coast beside it outside the border.
 */
export function fisheryAdmitted(
  campaign: Campaign,
  ground: (paid: Chronicle, tile: TileCoords, beside: TileCoords) => Chronicle | undefined = (
    paid,
  ) => paid,
): Paid & { readonly beside: TileCoords } {
  const { terrains, givesBeside } = buildingKind(CATALOGUE, FISHERY);
  if (givesBeside === undefined) throw new Error(`${FISHERY} gives nothing beside it`);
  const [shore] = terrains;
  return firstSeed('opens turn 1 with ground to make coast beside a free city', (seed) => {
    const opened = settledOn(seed, [], campaign);
    const city = playerCityTile(opened);
    if (unitAt(opened.units, city) !== undefined) return undefined;
    for (const tile of neighbours(city)) {
      for (const beside of neighbours(city).filter((other) => distance(other, tile) === 1)) {
        const wet = followed(terraformed(CATALOGUE, opened, tile, shore), (left) =>
          terraformed(CATALOGUE, left, beside, givesBeside.terrain),
        ).chronicle;
        if (tileAt(wet.tiles, tile)?.terrain !== shore) continue;
        if (tileAt(wet.tiles, beside)?.terrain !== givesBeside.terrain) continue;
        const claimed = claimedAt(wet, tile);
        if (claimed === undefined) continue;
        const embarked = embarkedOnRaft(claimed, tile, city, WORKER);
        if (embarked === undefined) continue;
        const next = endedTurn(addedToDrawPileTop(CATALOGUE, embarked, FISHERY).chronicle);
        if (next.ending !== undefined) continue;
        const paid = paidFor(next, FISHERY);
        const grounded = ground(paid.chronicle, tile, beside);
        if (grounded === undefined || !admits(grounded, paid.index, tile)) continue;
        return { chronicle: grounded, index: paid.index, tile, beside };
      }
    }
    return undefined;
  });
}

/** The kind of the first row of the table the chronicle's age's camp opens with. */
export function campKind(chronicle: Chronicle): string {
  const [first] = ageOf(CATALOGUE, chronicle.age).camp.opening;
  return first.kind;
}

/**
 * The tiles that far from the city a unit of the kind can stand on with nobody on them, in the order
 * the map lists them.
 */
export function freeGround(chronicle: Chronicle, kind: string, away: number): TileCoords[] {
  const stats = unitKind(CATALOGUE, kind);
  const city = playerCityTile(chronicle);
  return chronicle.tiles
    .filter((tile) => distance(tile, city) === away && freeFor(chronicle, stats, tile))
    .map(({ q, r }) => ({ q, r }));
}

/**
 * Seed 1's bare turn 1 on a campaign reaching the neutral, a unit of the neutral's of the first
 * fighting kind its ratio names entered four tiles from the city out of its sight, wounded, its tile
 * charted, wounded again unseen, and war declared after; the campaign, and the tile.
 */
export function neutralInFog(): { chronicle: Chronicle; campaign: Campaign; fog: TileCoords } {
  const campaign = neutralCampaign();
  const bare = settledOn(1, [], campaign);
  const neutral = neutralOf(CATALOGUE, bare.age);
  const kind = neutral.ratio.find((row) => !unitKind(CATALOGUE, row.kind).worker)?.kind;
  if (kind === undefined) throw new Error(`the neutral of the age ${bare.age} fights with no kind`);
  if (unitKind(CATALOGUE, kind).health <= 2) throw new Error(`${kind} lives through no two wounds`);
  const seen = inSight(CATALOGUE, bare);
  const fog = freeGround(bare, kind, 4).find((tile) => !seen.has(tileKey(tile)));
  if (fog === undefined) throw new Error('seed 1 leaves no ground unseen four tiles from its city');
  const script = neutralScriptOf(CATALOGUE, neutral, kind);
  const entered = unitEntered(bare, { type: kind, faction: 'neutral', script, tile: fog });
  const kept = chartedAt(CATALOGUE, unitDamaged(entered, fog, 1).chronicle, fog);
  const unseen = unitDamaged(kept, fog, 1).chronicle;
  return { chronicle: warDeclared(unseen).chronicle, campaign, fog };
}

export type Attack = Extract<Group, { readonly name: 'attack' }>;

/** Every attack the end of turn makes on the chronicle, in the order it plays them. */
export function attacksAtTheEndOfTurn(chronicle: Chronicle): Attack[] {
  return [...walked(apply(CATALOGUE, chronicle, { type: 'end-turn' }))].filter(
    (stage): stage is Attack => stage.kind === 'group' && stage.name === 'attack',
  );
}

/** Whether the map draws the tile live on the chronicle it stands on as the stage plays, or on the one it leaves. */
export function seenAt(stage: Stage, tile: TileCoords): boolean {
  return [stage.before, stage.chronicle].some((chronicle) =>
    inSight(CATALOGUE, chronicle).has(tileKey(tile)),
  );
}

/**
 * The chronicle `neutralInFog` stands, an enemy entered out of sight beside the neutral's unit in
 * the fog, whose end of turn makes an attack the map plays on neither of its tiles; the attack.
 */
export function foughtInFog(): { chronicle: Chronicle; campaign: Campaign; attack: Attack } {
  const { chronicle, campaign, fog } = neutralInFog();
  const seen = inSight(CATALOGUE, chronicle);
  for (const beside of neighbours(fog)) {
    if (seen.has(tileKey(beside)) || unitAt(chronicle.units, beside) !== undefined) continue;
    const beset = enemyEnteredOn(chronicle, beside);
    if (beset === undefined) continue;
    const attack = attacksAtTheEndOfTurn(beset.chronicle).find(
      (each) => !seenAt(each, each.attacker) && !seenAt(each, each.target),
    );
    if (attack !== undefined) return { chronicle: beset.chronicle, campaign, attack };
  }
  throw new Error('no enemy entered beside the neutral’s unit in the fog fights out of sight');
}

/** Whether a unit of the kind stands on the tile ashore with nobody on it. */
export function freeFor(chronicle: Chronicle, stats: UnitStats, tile: TileCoords): boolean {
  return (
    standsOn(CATALOGUE, stats, false, tileAt(chronicle.tiles, tile)) &&
    unitAt(chronicle.units, tile) === undefined
  );
}

/**
 * The first landing the rules offer a unit that spends its last move points and leaves it, and each
 * unit numbered in `idle`, with nothing to do by hand, and the chronicle the step leaves; nothing
 * where no landing does.
 */
export function spentOn(
  chronicle: Chronicle,
  unit: Unit,
  idle: readonly number[],
): { to: TileCoords; after: Chronicle } | undefined {
  for (const { tile, cost } of byHand(CATALOGUE, chronicle, unit).landings) {
    if (cost !== unit.movePoints) continue;
    const after = outcome(apply(CATALOGUE, chronicle, { type: 'move', unit: unit.id, tile }));
    const stuck = [unit.id, ...idle].every((id) => {
      const standing = unitOf(after.units, id);
      return standing !== undefined && !anythingByHand(CATALOGUE, after, standing, false);
    });
    if (stuck) return { to: tile, after };
  }
  return undefined;
}

/**
 * The first seed's turn 1, launched from a campaign holding the heal card, with that card in hand and
 * paid for, a warrior of the player's hurt on the city's tile and another on a tile beside it the city
 * has claimed, an enemy beside the city, and a bare tile nobody stands on.
 */
export function hurtBesideAnEnemy(campaign: Campaign): {
  chronicle: Chronicle;
  index: number;
  city: TileCoords;
  enemy: TileCoords;
  bare: TileCoords;
} {
  return firstSeed(`opens turn 1 on ${HEAL} in hand, an enemy beside its city`, (seed) => {
    const opened = settledOn(seed, [], campaign);
    if (!idsOf(opened.hand).includes(HEAL)) return undefined;
    const city = playerCityTile(opened);
    const warrior = unitKind(CATALOGUE, WARRIOR);
    const [claim] = neighbours(city).flatMap((tile) => {
      const claimed = freeFor(opened, warrior, tile) ? claimedAt(opened, tile) : undefined;
      return claimed === undefined ? [] : [{ tile, claimed }];
    });
    if (claim === undefined) return undefined;
    let guarded = claim.claimed;
    for (const tile of [city, claim.tile]) {
      const standing = unitEntered(guarded, { type: WARRIOR, faction: 'player', tile });
      guarded = unitDamaged(standing, tile, 1).chronicle;
    }
    const beset = enemyBesideCity(guarded);
    if (beset === undefined) return undefined;
    const bare = bareTile(beset.chronicle);
    if (unitAt(beset.chronicle.units, bare) !== undefined) return undefined;
    const { chronicle, index } = paidFor(beset.chronicle, HEAL);
    return { chronicle, index, city, enemy: beset.enemy.tile, bare };
  });
}

/** Five units of the player's, two of them spent, and the step that spends a third. */
export type FiveUnits = {
  readonly chronicle: Chronicle;
  readonly spent: readonly Unit[];
  readonly stepper: Unit;
  readonly to: TileCoords;
  readonly stepped: Chronicle;
};

/**
 * `hurtBesideAnEnemy`'s chronicle with three warriors of the player's entered two and three tiles off
 * the city, the first two each spent by the step `spentOn` finds, and that step for the third.
 */
export function fiveUnits(campaign: Campaign): FiveUnits {
  const { chronicle: hurt } = hurtBesideAnEnemy(campaign);
  const warrior = unitKind(CATALOGUE, WARRIOR);
  let grown = hurt;
  const spent: number[] = [];
  for (const tile of [2, 3].flatMap((away) => freeGround(hurt, WARRIOR, away))) {
    if (!freeFor(grown, warrior, tile)) continue;
    const entered = unitEntered(grown, { type: WARRIOR, faction: 'player', tile });
    const unit = unitAt(entered.units, tile);
    const step = unit === undefined ? undefined : spentOn(entered, unit, spent);
    if (unit === undefined || step === undefined) continue;
    if (spent.length < 2) {
      grown = step.after;
      spent.push(unit.id);
      continue;
    }
    const players = playersOf(entered);
    const acting = players.filter(({ id }) => !spent.includes(id)).map(({ id }) => id);
    if (players.length !== 5 || [...unitsToAct(CATALOGUE, entered)].join() !== acting.join()) {
      throw new Error(
        'the five units of the player’s are not three that can still act and two spent',
      );
    }
    return {
      chronicle: entered,
      spent: spent.flatMap((id) => unitOf(entered.units, id) ?? []),
      stepper: unit,
      to: step.to,
      stepped: step.after,
    };
  }
  throw new Error('no ground off the city takes three warriors each spent by one step');
}

/** The settle card that enters the scout. */
export const FIRST_SCOUT = 'first-scout';

/** The chronicle the first unit of the player's step there leaves, or none where the rules refuse the move. */
export function firstUnitStepped(chronicle: Chronicle, to: TileCoords): Chronicle | undefined {
  const [unit] = playersOf(chronicle);
  const moved = outcome(apply(CATALOGUE, chronicle, { type: 'move', unit: unit.id, tile: to }));
  return moved === chronicle ? undefined : moved;
}

/**
 * Seed 1's turn 1 with the first scout on the city, and the first neighbour whose round trip, out
 * `there` and `back`, leaves the tile it stepped onto in sight, a tile it charted from there in fog,
 * and a tile nobody has seen uncharted.
 */
export function scoutRoundTrip(): {
  scouted: Chronicle;
  out: TileCoords;
  there: Chronicle;
  back: Chronicle;
  fog: TileCoords;
  uncharted: TileCoords;
} {
  const scouted = settledOn(1, [FIRST_SCOUT]);
  const city = playerCityTile(scouted);
  const before = new Set(scouted.snapshots.map(tileKey));
  for (const out of neighbours(city)) {
    const there = firstUnitStepped(scouted, out);
    const back = there && firstUnitStepped(there, city);
    if (there === undefined || back === undefined) continue;
    const seen = inSight(CATALOGUE, back);
    const chartedTiles = new Set(back.snapshots.map(tileKey));
    const fog = back.snapshots.find(
      (snapshot) => !seen.has(tileKey(snapshot)) && !before.has(tileKey(snapshot)),
    );
    const uncharted = back.tiles.find((tile) => !chartedTiles.has(tileKey(tile)));
    if (fog === undefined || uncharted === undefined) continue;
    return {
      scouted,
      out,
      there,
      back,
      fog: { q: fog.q, r: fog.r },
      uncharted: { q: uncharted.q, r: uncharted.r },
    };
  }
  throw new Error('no round trip of the scout off the city leaves a tile in fog');
}

/** The tile nearest the city that has never been in sight: the closest dark ground to press on. */
export function nearestUncharted(chronicle: Chronicle): TileCoords {
  const seen = new Set(chronicle.snapshots.map(tileKey));
  let nearest: TileCoords | undefined;
  let away = Infinity;
  for (const tile of chronicle.tiles) {
    if (seen.has(tileKey(tile))) continue;
    const off = distance(tile, playerCityTile(chronicle));
    if (off >= away) continue;
    away = off;
    nearest = { q: tile.q, r: tile.r };
  }
  if (nearest === undefined) throw new Error('this chronicle has charted the whole disc');
  return nearest;
}

/**
 * Waits for the card being aimed to lay its catcher over the map, which a press aims on, and for a
 * frame after: Phaser hit-tests a new interactive object only from the next frame, and a press
 * landing before it is lost with the aim left standing.
 */
export async function aimed(page: Page): Promise<void> {
  await page.waitForFunction(() => window.named?.('aim') !== undefined);
  await rested(page);
}

/** What the face the infopanel stands reads, as a named face reads; nothing stands while the panel is down. */
export async function panelFace(page: Page): Promise<Reading> {
  return readingOf("the infopanel's face", await page.evaluate(() => window.readPanelFace?.()));
}

/**
 * What a face's row of what its thing gives reads, as `numbers` reads it off the page: the sign of
 * what is given and one glyph to each point, nothing where it gives none.
 */
export function givesRead(face: Face): string[] {
  const glyphs = face.gives.map(glyphFileOf);
  return glyphs.length === 0 ? [] : [text('face.gives'), ...glyphs];
}

/** What a terrain card reads that the infopanel's is held to: what it stands, its text, its row and its disc. */
export type TerrainRead = {
  readonly card: string | undefined;
  readonly rules: string;
  readonly numbers: readonly string[];
  readonly discs: readonly DiscRead[];
};

/** What a terrain card read on the page reads that the infopanel's is held to. */
export function terrainSeen({ card, rules, numbers, discs }: Reading): TerrainRead {
  return { card, rules, numbers, discs };
}

/**
 * What the infopanel's terrain card of the tile at `at` reads, as `terrainSeen` reads it: read off the
 * face the map draws of it on the chronicle, every face it draws beside it, the discs of its row shown.
 */
export function terrainRead(chronicle: Chronicle, at: TileCoords): TerrainRead {
  const faces = drawnFaces(chronicle);
  const drawn = faces.find((one) => tileKey(one) === tileKey(at));
  if (drawn === undefined) throw new Error(`the map draws no face of ${tileKey(at)}`);
  const face = terrainFace(terrainOnTile(CATALOGUE, chronicle, drawn, tilesBeside(faces), true));
  if (face.footDisc === undefined) throw new Error(`the face of ${face.id} reads no disc`);
  const { symbol, reading } = face.footDisc;
  return {
    card: face.id,
    rules: face.rules,
    numbers: givesRead(face),
    discs: [{ glyph: glyphFileOf(symbol), number: reading }],
  };
}

/**
 * What the summary reads: its name, what ends its first row, and its second row as `numbers` reads a
 * face's row.
 */
export type SummaryRead = {
  readonly name: string | undefined;
  readonly aside: string | undefined;
  readonly numbers: readonly string[];
};

/** What the summary reads, in one question to the page, and nothing while it stands down. */
export async function summaryRead(page: Page): Promise<SummaryRead | undefined> {
  const read = await readings(page, ['summary', 'summary-name', 'summary-aside']);
  if (!read('summary').standing) return undefined;
  return {
    name: read('summary-name').text,
    aside: read('summary-aside').text,
    numbers: read('summary').numbers,
  };
}

/** Which card of the tile the infopanel is showing, or nothing while it stands down. */
export function shownCard(page: Page): Promise<string | undefined> {
  return page.evaluate(() => {
    const panel = window.named?.('infopanel')?.object as Phaser.GameObjects.Container | undefined;
    if (panel === undefined) throw new Error('the infopanel is not on the chronicle screen');
    return panel.visible ? (panel.getData('card') as string) : undefined;
  });
}

/** Whether the named bubble stands; there is one per surface, named after it. */
export function tooltipUp(page: Page, name: string): Promise<boolean> {
  return page.evaluate((target) => {
    const bubble = window.named?.(target)?.object as Phaser.GameObjects.Container | undefined;
    if (bubble === undefined) throw new Error(`there is no ${target}`);
    return bubble.visible;
  }, name);
}

/** What the named bubble reads. */
export function tooltipText(page: Page, name: string): Promise<string> {
  return page.evaluate((target) => {
    const bubble = window.named?.(target)?.object as Phaser.GameObjects.Container | undefined;
    if (bubble === undefined) throw new Error(`there is no ${target}`);
    const label = bubble.list.find((part) => part.type === 'Text') as
      | Phaser.GameObjects.Text
      | undefined;
    if (label === undefined) throw new Error(`${target} holds no text`);
    return label.text;
  }, name);
}

/**
 * What each Text the named bubble shows reads, top to bottom, and whether it is set bold: a title
 * stands over the message where one was handed.
 */
export function tooltipLines(page: Page, name: string): Promise<{ text: string; bold: boolean }[]> {
  return page.evaluate((target) => {
    const bubble = window.named?.(target)?.object as Phaser.GameObjects.Container | undefined;
    if (bubble === undefined) throw new Error(`there is no ${target}`);
    return (bubble.list.filter((part) => part.type === 'Text') as Phaser.GameObjects.Text[])
      .filter((label) => label.visible)
      .sort((one, other) => one.y - other.y)
      .map((label) => ({ text: label.text, bold: label.style.fontStyle === 'bold' }));
  }, name);
}

/** What the note refusing the card on the chronicle says, line by line, as the rules answer it. */
export function refusalSaid(chronicle: Chronicle, id: CardId): Said {
  return refused(costOf(CATALOGUE, id), refusalOf(CATALOGUE, chronicle, id));
}

/**
 * The first card the rules refuse on turn 1, dragged past the play height and released on the canvas,
 * where it stands selected under its note.
 */
export async function refusedLiftedOut(
  page: Page,
): Promise<{ opened: Chronicle; card: CardId; index: number; name: string; home: OnScreen }> {
  const { chronicle: opened, index } = bareWith(
    'a card the rules refuse',
    ({ playable }) => !playable,
  );
  await openSaved(page, opened);

  const name = `hand-${index}`;
  const home = await onScreen(page, name);
  await dragOut(page, index);
  return { opened, card: opened.hand[index].id, index, name, home };
}

/** What the refusal note says, line by line, or nothing while none stands. */
export function refusalLines(page: Page): Promise<string[] | undefined> {
  return page.evaluate(() => {
    const note = window.named?.('refusal')?.object as Phaser.GameObjects.Container | undefined;
    if (note === undefined) return undefined;
    return note.list
      .filter((line) => line.type === 'Text')
      .map((line) => (line as Phaser.GameObjects.Text).text);
  });
}

/** What the culture threshold on the map reads, or nothing while no tile wears one. */
export function thresholdShown(page: Page): Promise<string | undefined> {
  return page.evaluate(() => {
    const mark = window.named?.('threshold')?.object as Phaser.GameObjects.Container | undefined;
    if (mark === undefined || !mark.visible) return undefined;
    return mark.list
      .filter((part) => part.type === 'Text')
      .map((part) => (part as Phaser.GameObjects.Text).text)[0];
  });
}

/**
 * What the named window's title reads — a title is named after the window it heads — or nothing
 * while that window stands down.
 */
export function titleOf(page: Page, name: string): Promise<string | undefined> {
  return textOf(page, `${name}-title`);
}

/**
 * What the named window's lore reads — a lore is named after the window it stands in — or nothing
 * while that window stands down.
 */
export function loreOf(page: Page, name: string): Promise<string | undefined> {
  return textOf(page, `${name}-lore`);
}

/** An entry of the log: a turn's heading, or a line's words, every space left out. */
export type LogEntry = { readonly heading: string } | { readonly line: string };

/** An entry's words with every space left out: what `logRead` reads a line as. */
export function squeezed(entry: string): string {
  return entry.replace(/\s+/g, '');
}

/** An entry of the log as it stands: a heading, or a line with the name of what draws it and whether it is lit. */
type LogShownEntry =
  | { readonly heading: string }
  | { readonly line: string; readonly name: string; readonly lit: boolean };

/**
 * What the log holds, top down, nothing where it stands none, and each ring of the log's the map
 * shows: each heading, and each line's words row by row, left to right on each, their spaces left
 * out, the log laying a space as a gap; each ring by its tile's key, in key order, and its line's tint.
 */
function logShown(page: Page): Promise<{ entries: LogShownEntry[]; rings: RingShown[] }> {
  return page.evaluate(() => {
    // A ring is a container carrying its tile's key around its dark edge and its line, which the
    // tint colours.
    const rings = ((window.shownIn?.('log-rings') ?? []) as Phaser.GameObjects.Container[])
      .map((ring) => ({
        tile: ring.getData('tile') as string,
        colour: (ring.list[1] as Phaser.GameObjects.Image).tint,
      }))
      .sort((one, other) => one.tile.localeCompare(other.tile));
    const held = window.named?.('log-held')?.object as Phaser.GameObjects.Container | undefined;
    if (held === undefined) return { entries: [], rings };
    const shown = <T extends Phaser.GameObjects.GameObject>(list: T[]): T[] =>
      list.filter((part) => (part as unknown as Phaser.GameObjects.Components.Visible).visible);
    const named = (prefix: string) =>
      shown(held.list).filter((part) => part.name.startsWith(prefix)) as (
        | Phaser.GameObjects.Text
        | Phaser.GameObjects.Container
      )[];
    const headings = (named('log-heading-') as Phaser.GameObjects.Text[]).map((heading) => ({
      y: heading.y,
      entry: { heading: heading.text },
    }));
    const lines = (named('log-line-') as Phaser.GameObjects.Container[]).map((line) => {
      const parts = shown(line.list);
      const texts = parts.filter((part): part is Phaser.GameObjects.Text => part.type === 'Text');
      texts.sort((one, other) => one.y - other.y || one.x - other.x);
      return {
        y: line.y,
        entry: {
          line: texts.map((part) => part.text.replace(/\s+/g, '')).join(''),
          name: line.name,
          lit: parts.some((part) => part.name === `${line.name}-veil`),
        },
      };
    });
    const entries = [...headings, ...lines]
      .sort((one, other) => one.y - other.y)
      .map(({ entry }) => entry);
    return { entries, rings };
  });
}

/**
 * What the log holds, top down, and nothing where it stands none: each heading, and each line's words
 * row by row, left to right on each, their spaces left out, the log laying a space as a gap.
 */
export async function logRead(page: Page): Promise<LogEntry[]> {
  return (await logShown(page)).entries.map((entry) =>
    'heading' in entry ? { heading: entry.heading } : { line: entry.line },
  );
}

/** The name of what draws the line of the log reading so, as `logRead` reads one; none such throws. */
export async function logLineNamed(page: Page, line: string): Promise<string> {
  const found = (await logShown(page)).entries.find(
    (entry) => 'line' in entry && entry.line === line,
  );
  if (found === undefined || !('name' in found)) throw new Error(`the log holds no line ${line}`);
  return found.name;
}

/** The lines of the log lit, as `logRead` reads them, and the rings of the log's the map shows. */
export async function logPointed(page: Page): Promise<{ lit: string[]; rings: RingShown[] }> {
  const { entries, rings } = await logShown(page);
  return {
    lit: entries.flatMap((entry) => ('line' in entry && entry.lit ? [entry.line] : [])),
    rings,
  };
}

/** What the line over the hand says the card being aimed is played at, or nothing while none stands. */
export function aimLine(page: Page): Promise<string | undefined> {
  return page.evaluate(() => {
    const line = window.named?.('aim-line')?.object as Phaser.GameObjects.Container | undefined;
    if (line === undefined) return undefined;
    return line.list
      .filter((part) => part.type === 'Text')
      .map((part) => (part as Phaser.GameObjects.Text).text)[0];
  });
}

/** Whether the end-turn button wears its hover look. */
export async function endTurnHovered(page: Page): Promise<boolean> {
  const worn = await pieceWorn(page, 'end-turn');
  return 'look' in worn && worn.look === 'hover';
}

/**
 * In the page: whether city mode's coming in or its going has ended, whichever way the last press
 * turned it: its frame, its panel and the map's marks whole with the panel taking presses, or gone;
 * the settle phase's frame and panel whole where they stand; and every unit back among the rest.
 */
export function cityModeChanged(): boolean {
  const named = (name: string): Phaser.GameObjects.GameObject | undefined =>
    window.named?.(name)?.object;
  const panel = named('city-mode-panel') as Phaser.GameObjects.NineSlice | undefined;
  const root = named('city-mode') as Phaser.GameObjects.Container | undefined;
  const frame = named('city-frame') as Phaser.GameObjects.NineSlice | undefined;
  const settleFrame = named('settle-phase-frame') as Phaser.GameObjects.NineSlice | undefined;
  const settlePanel = named('settle-phase') as Phaser.GameObjects.Container | undefined;
  const held = named('assigned-marks') as Phaser.GameObjects.Layer | undefined;
  const units = named('units') as Phaser.GameObjects.Layer | undefined;
  const strata = units?.displayList as Phaser.GameObjects.Layer | undefined;
  if (
    panel === undefined ||
    root === undefined ||
    frame === undefined ||
    settleFrame === undefined ||
    settlePanel === undefined ||
    held === undefined ||
    strata === undefined
  ) {
    return false;
  }
  const whole = (object: { visible: boolean; alpha: number }): boolean =>
    object.visible && object.alpha === 1;
  const on = panel.input?.enabled === true;
  const pieces = ['food', 'culture', 'population'].map(
    (piece) => named(`city-mode-${piece}-piece`) as Phaser.GameObjects.Container,
  );
  const panelStands = on
    ? root.visible &&
      panel.alpha === 1 &&
      pieces.every((piece) => piece.alpha === 1 && piece.scaleX === 1 && piece.scaleY === 1)
    : !root.visible;
  const frameStands = on ? whole(frame) : !frame.visible;
  const marksStand = (held.list as Phaser.GameObjects.Container[]).every(
    (mark) => !mark.visible || mark.alpha === 1,
  );
  const unitsHome = strata.list.every(
    (child) => child.name !== '' || ((child as Phaser.GameObjects.Layer).list ?? []).length === 0,
  );
  const settleStands =
    (!settleFrame.visible || settleFrame.alpha === 1) &&
    (!settlePanel.visible || settlePanel.y === root.y);
  return panelStands && frameStands && marksStand && unitsHome && settleStands;
}

/**
 * Whether the chronicle screen shows city mode is on, once its coming in or its going has ended: its
 * frame and its panel stand, or neither does.
 */
export async function inCityMode(page: Page): Promise<boolean> {
  await page.waitForFunction(cityModeChanged);
  const read = await readings(page, ['city-mode', 'city-frame']);
  const panel = read('city-mode').shows;
  expect(read('city-frame').shows).toBe(panel);
  return panel;
}

/** What the end-turn button wears: its piece, and the sign on it with the sign's ink. */
export type EndTurnWorn = {
  readonly piece: PieceWorn['piece'];
  readonly signs: readonly string[];
  readonly inks: readonly number[];
};

/** What the end-turn button wears, out of readings that hold `end-turn` and `end-turn-sign`. */
export function endTurnWornOf(read: (name: string) => Reading): EndTurnWorn {
  const sign = read('end-turn-sign');
  return {
    piece: pieceWornOf(read('end-turn')).piece,
    signs: sign.glyphsDrawn,
    inks: sign.glyphColours,
  };
}

/** What the end-turn button's chip reads, and nothing while it wears none. */
export async function endTurnChip(page: Page): Promise<string | undefined> {
  const count = (await readings(page, ['end-turn-count']))('end-turn-count');
  return count.standing ? count.text : undefined;
}

/** Whether the named stack stands dimmed, and nothing where no stack of that name stands. */
export async function stackDimmed(page: Page, name: string): Promise<boolean | undefined> {
  return (await reading(page, name)).dimmed;
}

/** Which tile is selected, or nothing while none is. */
export function ringedTile(page: Page): Promise<string | undefined> {
  return page.evaluate(() => {
    const ring = window.named?.('selected')?.object;
    if (ring === undefined) throw new Error('the ring is not on the chronicle screen');
    return ring.getData('tile') as string | undefined;
  });
}

/**
 * The tile the map rings, how many tiles it lights for a unit, and the infopanel's card with where
 * it stands on the map, if up.
 */
export function ringedLitAndInspecting(page: Page): Promise<{
  ringed: string | undefined;
  lit: number;
  inspecting: { card: string; x: number; y: number } | undefined;
}> {
  return page.evaluate(() => {
    const ring = window.named?.('selected')?.object;
    const lit = window.litKeys?.();
    const panel = window.named?.('infopanel')?.object as Phaser.GameObjects.Container | undefined;
    if (ring === undefined || lit === undefined || panel === undefined) {
      throw new Error('the map is not on the chronicle screen');
    }
    return {
      ringed: ring.getData('tile') as string | undefined,
      lit: lit.length,
      inspecting: panel.visible
        ? { card: panel.getData('card') as string, x: panel.x, y: panel.y }
        : undefined,
    };
  });
}

/**
 * A flourish the map shows: the key of its tile, the colours its marks wear, and where each glint
 * shown stands about the tile's middle.
 */
export type FlourishShown = { tile: string; colours: number[]; glints: Point[] };

/** Every flourish the map shows, in one question to the page. */
export function flourishesShown(page: Page): Promise<FlourishShown[]> {
  return page.evaluate(() => {
    const shown = window.flourishesShown?.();
    if (shown === undefined) throw new Error('the map is not on the chronicle screen');
    return shown;
  });
}

/** In the page: whether the map shows a flourish. */
export function flourishing(): boolean {
  return (window.shownIn?.('flourishes') ?? []).length > 0;
}

/** In the page: whether the map shows no flourish. */
export function noFlourish(): boolean {
  return (window.shownIn?.('flourishes') ?? []).length === 0;
}

/** Whether a flourish shows on the tile in that colour alone. */
export function flourishOn(
  flourishes: readonly FlourishShown[],
  tile: TileCoords,
  colour: number,
): boolean {
  return flourishes.some(
    (shown) =>
      shown.tile === tileKey(tile) && shown.colours.length === 1 && shown.colours[0] === colour,
  );
}

/** The names the city's food bar, its culture bar and its badge stand under on its tile. */
export function cityWearing(city: TileCoords): string[] {
  const key = tileKey(city);
  return [`city-bar-food-${key}`, `city-bar-culture-${key}`, `population-${key}`];
}

/** A ring the map shows: the key of the tile its unit stands on, and the colour it is tinted. */
export type RingShown = { tile: string; colour: number };

/** A unit's ring the map shows, and its size against its own. */
export type UnitRingShown = RingShown & { size: number };

/**
 * A rim the map shows: its tile's key, the painting its band is, and how strong the band and the
 * line stand, to the hundredth.
 */
export type RimShown = { tile: string; band: string; strength: number; line: number };

/**
 * The selected tile's rim while it shows, an aimed card's rims and every ring, those in tile key
 * order, a ring's size to the hundredth.
 */
type MarksShown = {
  selected: RimShown | undefined;
  aimed: RimShown[];
  rings: UnitRingShown[];
};

/** What the map shows of the selection and the aim, in one question to the page. */
export function marksShown(page: Page): Promise<MarksShown> {
  return page.evaluate(() => {
    const hundredth = (value: number): number => Math.round(value * 100) / 100;
    const rimOf = (tile: string, [band, line]: Phaser.GameObjects.GameObject[]): RimShown => {
      const image = band as Phaser.GameObjects.Image;
      const edge = line as Phaser.GameObjects.Polygon;
      return {
        tile,
        band: image.texture.key,
        strength: hundredth(image.alpha),
        line: hundredth(edge.alpha * edge.strokeAlpha),
      };
    };
    const selected = window.named?.('selected')?.object;
    const rim = window.shownIn?.('selected');
    const aimed = window.shownIn?.('aim-lit') as Phaser.GameObjects.Container[] | undefined;
    const rings = window.ringsShown?.();
    if (selected === undefined || rim === undefined || aimed === undefined || rings === undefined) {
      throw new Error('the map is not on the chronicle screen');
    }
    const byTile = (one: { tile: string }, other: { tile: string }): number =>
      one.tile.localeCompare(other.tile);
    return {
      selected: rim.length === 0 ? undefined : rimOf(selected.getData('tile') as string, rim),
      aimed: aimed.map((mark) => rimOf(mark.getData('tile') as string, mark.list)).sort(byTile),
      rings: rings.map((ring) => ({ ...ring, size: hundredth(ring.size) })).sort(byTile),
    };
  });
}

/** The selected tile's rim, which throws where none shows. */
export async function selectedRim(page: Page): Promise<RimShown> {
  const { selected } = await marksShown(page);
  if (selected === undefined) throw new Error('no selected tile shows its rim');
  return selected;
}

/**
 * The tiles of the rings in the selection's white and of those in the attack's colour, each list by
 * tile key in key order; a ring in any other colour throws.
 */
function ringsByColour(rings: readonly RingShown[]): { rings: string[]; marked: string[] } {
  const strange = rings.find(({ colour }) => colour !== LOOK.selected && colour !== LOOK.attack);
  if (strange !== undefined) {
    throw new Error(`the ring on ${strange.tile} is ${strange.colour.toString(16)}`);
  }
  const tilesIn = (colour: number): string[] =>
    rings
      .filter((ring) => ring.colour === colour)
      .map(({ tile }) => tile)
      .sort();
  return { rings: tilesIn(LOOK.selected), marked: tilesIn(LOOK.attack) };
}

/** What the chronicle screen shows of its selection and the inspection, as `selectionShown` reads it. */
export type SelectionShown = {
  selected: string | undefined;
  rings: string[];
  rims: string[];
  lit: string[];
  marked: string[];
  card: string | undefined;
};

/**
 * In one question, once no flourish shows: the tile selected; the tiles ringed in white; the tiles
 * wearing the selection's rim, the selected one and an aimed card's; the tiles lit; the tiles ringed
 * in the attack's colour, each by tile key, in key order; and the infopanel's card, if up.
 */
export async function selectionShown(page: Page): Promise<SelectionShown> {
  // A claim's tile wears its rim only once its flourish has ended; the wait sits out a build's too.
  await page.waitForFunction(noFlourish);
  const { rings, ...shown } = await page.evaluate(() => {
    const selected = window.named?.('selected')?.object;
    const rings = window.ringsShown?.();
    const rim = window.shownIn?.('selected');
    const aimed = window.shownIn?.('aim-lit');
    const lit = window.litKeys?.();
    const panel = window.named?.('infopanel')?.object as Phaser.GameObjects.Container | undefined;
    if (
      selected === undefined ||
      rings === undefined ||
      rim === undefined ||
      aimed === undefined ||
      lit === undefined ||
      panel === undefined
    ) {
      throw new Error('the map is not on the chronicle screen');
    }
    const tileOf = (mark: Phaser.GameObjects.GameObject): string => mark.getData('tile') as string;
    return {
      selected: selected.getData('tile') as string | undefined,
      rings,
      rims: [...(rim.length > 0 ? [tileOf(selected)] : []), ...aimed.map(tileOf)].sort(),
      lit: lit.sort(),
      card: panel.visible ? (panel.getData('card') as string) : undefined,
    };
  });
  return { ...shown, ...ringsByColour(rings) };
}

/**
 * The tiles whose units wear their ring in the selection's white, and the tiles wearing the
 * selection's rim, the selected one and those a card being aimed lights: each by tile key, in key
 * order.
 */
export async function ringsAndRims(page: Page): Promise<{ rings: string[]; rims: string[] }> {
  const { rings, rims } = await selectionShown(page);
  return { rings, rims };
}

/**
 * The tiles the map lights for the unit standing on the tile, and the tiles whose units it marks,
 * each by tile key, in key order.
 */
export function litFor(
  chronicle: Chronicle,
  tile: TileCoords,
): { lit: string[]; marked: string[] } {
  const unit = unitAt(chronicle.units, tile);
  if (unit === undefined) throw new Error(`no unit stands on ${tileKey(tile)}`);
  const { landings, steps, targets } = byHand(CATALOGUE, chronicle, unit);
  const stepped = broughtInRange(CATALOGUE, chronicle, unit).map(({ target }) => target);
  return {
    lit: [...landings, ...steps].map(({ tile }) => tileKey(tile)).sort(),
    marked: [...targets, ...stepped].map((target) => tileKey(target.tile)).sort(),
  };
}

/**
 * The tile selected, the tiles whose units wear their ring in the selection's white, the tiles the
 * map lights for a unit and the tiles whose units it marks, each by tile key, the lists in key
 * order: read together, in one question.
 */
export async function ringedAndLit(page: Page): Promise<{
  selected: string | undefined;
  rings: string[];
  lit: string[];
  marked: string[];
}> {
  const { selected, rings, lit, marked } = await selectionShown(page);
  return { selected, rings, lit, marked };
}

/** A group the map draws, by its name, and the stratum it stands on, counted from the ground up. */
export type MapGroup = { name: string; stratum: number };

/**
 * The map's named groups as they were drawn at the last frame, from the ground up, each with the
 * stratum it stands on; the tiles whose units wear a ring of any colour, by tile key, in key order;
 * and the name of the group the unit's marker stands in on each of these tiles and of those.
 */
export function mapOrder(
  page: Page,
  tiles: readonly string[],
): Promise<{ groups: MapGroup[]; rings: string[]; markersIn: Record<string, string | undefined> }> {
  return page.evaluate((asked) => {
    const map = window.game?.scene.getScene('map');
    if (map === undefined || map === null) {
      throw new Error('the map is not on the chronicle screen');
    }
    // A display list sorts itself by depth as it draws (docs/PHASER.md), so after a frame its order
    // is the order drawn; a catcher is a zone, which draws nothing.
    const strata = map.children.list as Phaser.GameObjects.Layer[];
    const groups = strata.flatMap((stratum, at) =>
      stratum.list.flatMap((child) =>
        child.name === '' || child.type === 'Zone' ? [] : [{ name: child.name, stratum: at }],
      ),
    );
    const ringed = window.ringsShown?.();
    if (ringed === undefined) throw new Error('the map is not on the chronicle screen');
    const rings = ringed.map(({ tile }) => tile).sort();
    const markersIn = Object.fromEntries(
      [...new Set([...asked, ...rings])].map((key) => {
        const marker = window.named?.(`unit-${key}`)?.object;
        if (marker === undefined) throw new Error(`no unit's marker stands on ${key}`);
        return [key, (marker.displayList as Phaser.GameObjects.Layer | null)?.name];
      }),
    );
    return { groups, rings, markersIn };
  }, tiles);
}

/** The names of what the named group of the map shows, in the order it was drawn at the last frame. */
export function drawnIn(page: Page, group: string): Promise<string[]> {
  return page.evaluate((target) => {
    const shown = window.shownIn?.(target);
    if (shown === undefined) throw new Error(`there is no ${target} on the map`);
    return shown.map(({ name }) => name);
  }, group);
}

/** A point on the map's own surface. */
type OnMap = { x: number; y: number };

/**
 * A unit's path as the map draws it: its tiles' keys, from the unit's to the landing, and where each
 * of their faces stands; where each chevron stands, in the order drawn; and what the number reads and
 * where it stands, all on the map's own surface.
 */
export type PathDrawn = {
  tiles: string[];
  faces: OnMap[];
  chevrons: OnMap[];
  left: { text: string; at: OnMap };
};

/** The path the map draws, and nothing while none stands. */
export function pathDrawn(page: Page): Promise<PathDrawn | undefined> {
  return page.evaluate(() => {
    // The path is one layer carrying its tiles' keys, and the attack's while it draws the attack.
    const layer = window.named?.('path')?.object;
    const shown = window.shownIn?.('path');
    if (layer === undefined || shown === undefined) {
      throw new Error('the map is not on the chronicle screen');
    }
    const tiles = layer.getData('path') as string[];
    if (tiles.length === 0) return undefined;
    const placeOf = (object: Phaser.GameObjects.GameObject): OnMap => {
      const placed = object as Phaser.GameObjects.Image;
      return { x: placed.x, y: placed.y };
    };
    const left = shown.find((mark) => mark.name === 'path-left') as Phaser.GameObjects.Container;
    const number = left.list.find((part) => part.type === 'Text') as Phaser.GameObjects.Text;
    return {
      tiles,
      faces: tiles.map((key) => {
        const face = window.named?.(`tile-${key}`)?.object;
        if (face === undefined) throw new Error(`there is no face on ${key}`);
        return placeOf(face);
      }),
      chevrons: shown.filter((mark) => mark.name === 'path-chevron').map(placeOf),
      left: { text: number.text, at: placeOf(left) },
    };
  });
}

/**
 * The attack as the map draws it: its two tiles' keys, the attacker's first, and where their faces
 * stand; where the arrow's middle stands and the way it points, in radians, on the map's own surface;
 * and the health bar the attacked unit wears.
 */
export type AttackDrawn = {
  tiles: string[];
  faces: OnMap[];
  arrow: { at: OnMap; angle: number };
  bar: BarShown;
};

/** What the map draws for a unit being aimed, as `aimDrawn` reads it. */
export type AimDrawn = {
  rings: string[];
  marked: string[];
  lit: string[];
  hexagons: string[];
  path: string[];
  left: string | undefined;
  attack: AttackDrawn | undefined;
};

/**
 * In one question: the tiles ringed in white and those ringed in the attack's colour; the tiles lit;
 * the tiles the reach draws a hexagon on; the path's tiles and what its number reads, while it
 * stands; and the attack, while it stands.
 */
export async function aimDrawn(page: Page): Promise<AimDrawn> {
  const { rings, ...drawn } = await page.evaluate(() => {
    const layer = window.named?.('path')?.object;
    const shown = window.shownIn?.('path');
    const rings = window.ringsShown?.();
    const lit = window.litKeys?.();
    const under = window.shownIn?.('lit');
    if (
      layer === undefined ||
      shown === undefined ||
      rings === undefined ||
      lit === undefined ||
      under === undefined
    ) {
      throw new Error('the map is not on the chronicle screen');
    }
    const placeOf = (object: Phaser.GameObjects.GameObject): OnMap => {
      const placed = object as Phaser.GameObjects.Image;
      return { x: placed.x, y: placed.y };
    };
    const tiles = layer.getData('attack') as string[];
    const arrow = shown.find((mark) => mark.name === 'attack-arrow') as
      | Phaser.GameObjects.Image
      | undefined;
    const left = shown.find((mark) => mark.name === 'path-left') as
      | Phaser.GameObjects.Container
      | undefined;
    const attack = (): AttackDrawn | undefined => {
      if (tiles.length === 0) return undefined;
      const bar = window.unitMarkOn?.(tiles[1])?.bar;
      if (arrow === undefined || bar === undefined) {
        throw new Error(`the attack on ${tiles[1]} stands without its arrow or its health bar`);
      }
      return {
        tiles,
        faces: tiles.map((key) => {
          const face = window.named?.(`tile-${key}`)?.object;
          if (face === undefined) throw new Error(`there is no face on ${key}`);
          return placeOf(face);
        }),
        arrow: { at: placeOf(arrow), angle: arrow.rotation },
        bar,
      };
    };
    return {
      rings,
      lit: lit.sort(),
      hexagons: under
        .filter((mark) => mark.type === 'Polygon')
        .map((mark) => mark.getData('tile') as string)
        .sort(),
      path: layer.getData('path') as string[],
      left: (left?.list.find((part) => part.type === 'Text') as Phaser.GameObjects.Text | undefined)
        ?.text,
      attack: attack(),
    };
  });
  return { ...drawn, ...ringsByColour(rings) };
}

/** The tiles the claim marks stand on, by tile key, in key order: none while they stand down. */
export function claimMarked(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    // The claim marks are one layer carrying their tiles' keys.
    const marks = window.shownIn?.('claim-marks');
    if (marks === undefined) throw new Error('the map is not on the chronicle screen');
    return marks
      .flatMap((mark) => {
        const keys = mark.getData('claimable') as string[] | undefined;
        if (keys === undefined) throw new Error(`the claim marks' ${mark.type} names no tile`);
        return keys;
      })
      .sort();
  });
}

export function offsetOf(page: Page, panel = 'browse'): Promise<number> {
  return scrolled(page, panel).then(({ offset }) => offset);
}

/**
 * How far the named panel stands scrolled, the browse unless another is named, after the key has been
 * held that long on the game's clock.
 */
export async function heldFor(
  page: Page,
  key: string,
  span: number,
  panel = 'browse',
): Promise<number> {
  await page.keyboard.down(key);
  await waitGameClock(page, span);
  await page.keyboard.up(key);
  await rested(page);
  return offsetOf(page, panel);
}

/** How far the map moved down the screen, read on that tile, under a press held a span of the game's clock. */
export async function mapHeldThrough(
  page: Page,
  tile: TileCoords,
  down: () => Promise<void>,
  up: () => Promise<void>,
): Promise<number> {
  const before = await tileOnScreen(page, tile);
  await down();
  await waitGameClock(page, 200);
  await up();
  await rested(page);
  await rested(page);
  return (await tileOnScreen(page, tile)).y - before.y;
}

/** How far the map moved down the screen, read on that tile, under a key held, under a modifier or not. */
export function mapHeldBy(
  page: Page,
  tile: TileCoords,
  key: string,
  under?: string,
): Promise<number> {
  return mapHeldThrough(
    page,
    tile,
    async () => {
      if (under !== undefined) await page.keyboard.down(under);
      await page.keyboard.down(key);
    },
    async () => {
      await page.keyboard.up(key);
      if (under !== undefined) await page.keyboard.up(under);
    },
  );
}

/** The keys the pan-down and pan-up controls stand on first, by their codes. */
export function panKeys(): { down: string; up: string } {
  const [down] = DEFAULTS['pan-down'];
  const [up] = DEFAULTS['pan-up'];
  if (down === undefined || up === undefined) throw new Error('a pan key stands on no key');
  return { down: down.code, up: up.code };
}

/**
 * The pan-down key held until the named panel, the browse unless another is named, stands at its
 * overflow and 200 ms of the game's clock more, standing there still; the pan-up key held until it
 * stands at its top; then the pan-down key tapped, moving it down: how far it stands scrolled then.
 */
export async function pannedToEndsThenTapped(
  page: Page,
  overflow: number,
  panel = 'browse',
): Promise<number> {
  const { down, up } = panKeys();
  await page.keyboard.down(down);
  await expect.poll(() => offsetOf(page, panel)).toBe(overflow);
  await waitGameClock(page, 200);
  expect(await offsetOf(page, panel)).toBe(overflow);
  await page.keyboard.up(down);

  await page.keyboard.down(up);
  await expect.poll(() => offsetOf(page, panel)).toBe(0);
  await page.keyboard.up(up);
  await rested(page);

  return tappedDown(page, panel);
}

/**
 * The pan-down key tapped, moving the named panel, the browse unless another is named, down: how far
 * it stands scrolled then.
 */
export async function tappedDown(page: Page, panel = 'browse'): Promise<number> {
  await page.keyboard.press(panKeys().down);
  await rested(page);
  await rested(page);
  const tapped = await offsetOf(page, panel);
  expect(tapped).toBeGreaterThan(0);
  return tapped;
}

/** The key above Tab, pressed by its place: the console opens under it, and closes again. */
export async function consoleKey(page: Page): Promise<void> {
  await page.keyboard.press('Backquote');
  await rested(page);
}

/** What the console reads, line by line, the line being typed last of all. */
export function consoleLines(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const root = window.named?.('console')?.object as Phaser.GameObjects.Container | undefined;
    if (root === undefined) throw new Error('no console stands on the screen');
    return root.list
      .filter((part) => part.type === 'Text')
      .map((part) => (part as Phaser.GameObjects.Text).text);
  });
}

/** One entry run at the open console, and the map redrawn under whatever it changed. */
export async function enter(page: Page, line: string): Promise<void> {
  await page.keyboard.type(line);
  await page.keyboard.press('Enter');
  await rested(page);
}

/** Clicks the named object where it stands on the page. */
export async function click(page: Page, name: string): Promise<void> {
  const at = await onScreen(page, name);
  await page.mouse.click(at.x, at.y);
}

/** From the chronicle screen into Settings, the way the player walks there. */
export async function intoSettings(page: Page): Promise<void> {
  await click(page, 'menu-button');
  await expect.poll(() => standing(page, 'menu')).toBe(true);
  await click(page, 'menu-settings');
  await expect.poll(() => standing(page, 'settings')).toBe(true);
}

/** From the chronicle screen into Graphics, the way the player walks there. */
export async function intoGraphics(page: Page): Promise<void> {
  await intoSettings(page);
  await click(page, 'settings-graphics');
  await expect.poll(() => standing(page, 'graphics')).toBe(true);
}

/** From the chronicle screen into Controls, the way the player walks there. */
export async function intoControls(page: Page): Promise<void> {
  await intoSettings(page);
  await click(page, 'settings-controls');
  await expect.poll(() => standing(page, 'controls')).toBe(true);
}

/** Out of Controls and back to a bare chronicle screen, on the back key. */
export async function outOfControls(page: Page): Promise<void> {
  await page.keyboard.press('Escape');
  await expect.poll(() => standing(page, 'settings')).toBe(true);
  await page.keyboard.press('Escape');
  await expect.poll(() => standing(page, 'menu')).toBe(true);
  await page.keyboard.press('Escape');
  await expect.poll(() => standing(page, 'menu')).toBe(false);
}

/** What one slot of the Controls window reads. */
export async function slotReads(page: Page, control: string, slot: number): Promise<string> {
  return (await slotsRead(page, [control]))[0][slot];
}

/** What both slots of each control handed read in the Controls window, row by row, in one question to the page. */
export async function slotsRead(page: Page, controls: readonly string[]): Promise<string[][]> {
  const rows = controls.map((control) => [0, 1].map((slot) => `controls-${control}-${slot}-label`));
  const seen = await readings(page, rows.flat());
  return rows.map((names) =>
    names.map((name) => {
      const label = seen(name).text;
      if (label === undefined) throw new Error(`there is no ${name}`);
      return label;
    }),
  );
}

/** The infopanel raised on the tile by a right click, its first card the unit's. */
export async function inspected(page: Page, tile: TileCoords): Promise<void> {
  await rested(page);
  const at = await onScreen(page, `tile-${tileKey(tile)}`);
  await page.mouse.click(at.x, at.y, { button: 'right' });
  await expect.poll(() => shownCard(page)).toBe('unit');
}

/** The middle of a pile's round on the page. */
export function pileAt(page: Page, pile: PileKind): Promise<OnScreen> {
  return onScreen(page, pile);
}

/** A left click on the tile selecting the unit it stands, waited for. */
export async function unitSelectedOn(page: Page, tile: TileCoords): Promise<void> {
  const at = await tileOnScreen(page, tile);
  await page.mouse.click(at.x, at.y);
  await expect.poll(() => ringedTile(page)).toBe(tileKey(tile));
}

/** The selected unit's left click on the tile that declares war, the warning it raises standing and rested on. */
export async function warnedAt(page: Page, tile: TileCoords, warning: string): Promise<void> {
  await rested(page);
  const at = await tileOnScreen(page, tile);
  await page.mouse.click(at.x, at.y);
  await expect.poll(() => standing(page, warning)).toBe(true);
  await rested(page);
}

/**
 * Opens the browse of the civilization the launch screen opens on over a new campaign, by a right
 * click on its pile, and waits for it to stand.
 */
export async function civilizationBrowsed(page: Page): Promise<void> {
  const { civilization } = openingChoices(CATALOGUE, freshCampaign(CATALOGUE));
  const pile = await onScreen(page, `launch-civilization-${civilization}-card`);
  await page.mouse.click(pile.x, pile.y, { button: 'right' });
  await expect.poll(() => standing(page, 'civilization-browse')).toBe(true);
  await rested(page);
}

/** Opens a pile's browse by a right click on its round, and waits for its stacks to be laid out. */
export async function browse(page: Page, pile: PileKind): Promise<void> {
  const at = await pileAt(page, pile);
  await page.mouse.click(at.x, at.y, { button: 'right' });
  await expect.poll(() => standing(page, 'browse')).toBe(true);
}

/** Wheels over the named frame, the browse's unless another is named, from the middle of it. */
export async function wheel(page: Page, by: number, frame = 'browse-frame'): Promise<void> {
  const middle = await onScreen(page, frame);
  await page.mouse.move(middle.x, middle.y);
  await page.mouse.wheel(0, by);
}

/**
 * The rows of the named window of the menu wheeled, Wheel scroll as it begins, until the named object
 * stands between their cuts: by as far as it stands past the cut it lies beyond.
 */
export async function scrolledInto(page: Page, window: string, name: string): Promise<void> {
  const frame = `${window}-rows-frame`;
  const read = await readings(page, [frame, name]);
  const cut = read(frame).boundsOnScreen;
  const thing = read(name).boundsOnScreen;
  const past =
    Math.max(0, thing.y + thing.height - (cut.y + cut.height)) - Math.max(0, cut.y - thing.y);
  if (past === 0) return;
  await wheel(page, Math.sign(past) * Math.ceil(Math.abs(past) / read(frame).onScreen.unit), frame);
  await rested(page);
}

/**
 * Waits for the chronicle screen to have played out whatever the last gesture handed it, first
 * giving that gesture a frame to reach the scene: the hand and the button are dead for the length
 * of a play-out, so a spec that presses either of them straight after would press nothing.
 */
export async function playedOut(page: Page): Promise<void> {
  await rested(page);
  await page.waitForFunction(
    () => window.game?.scene.getScene<ChronicleScene>('ui').playing === false,
  );
}

/**
 * The gesture that takes a card out of the hand; what the release does is the card's kind. A card
 * that plays at nothing is played out here and now; one that aims at a tile is left selected and
 * being aimed, and its play-out waits on the aim.
 */
export async function dragOut(page: Page, index: number): Promise<void> {
  const card = await onScreen(page, `hand-${index}`);
  await page.mouse.move(card.x, card.y);
  await page.mouse.down();
  await page.mouse.move(card.x, card.y - (DRAG / 2) * card.unit, { steps: 5 });
  await page.mouse.move(card.x, card.y - DRAG * card.unit, { steps: 5 });
  await page.mouse.up();
  await playedOut(page);
}

/**
 * The gesture that carries what one tile holds onto another: the press takes hold on the tile it
 * lands on and lets go on the tile it ends on, and whatever that release commands plays out from
 * there.
 */
export async function dragTiles(page: Page, from: TileCoords, to: TileCoords): Promise<void> {
  const held = await onScreen(page, `tile-${tileKey(from)}`);
  const landing = await onScreen(page, `tile-${tileKey(to)}`);
  await dragBetween(page, held, landing);
  await playedOut(page);
}

/** A left press landed on one page point, carried to another past the drag slack, and let go there. */
export async function dragBetween(
  page: Page,
  from: { x: number; y: number },
  to: { x: number; y: number },
  mouseSteps?: number,
): Promise<void> {
  await carriedBetween(page, from, to, mouseSteps);
  await page.mouse.up();
}

/**
 * Carries the map by a drag off the tile until the tile stands under the middle of the named object,
 * so a press that fell through the object would land on it.
 */
export async function carriedUnder(page: Page, tile: TileCoords, name: string): Promise<void> {
  await carriedTo(page, tile, await onScreen(page, name), name);
}

/** Carries the map by a drag off the tile until the tile stands at that point of the page, on `what`. */
export async function carriedTo(
  page: Page,
  tile: TileCoords,
  to: { x: number; y: number },
  what: string,
): Promise<void> {
  const face = `tile-${tileKey(tile)}`;
  await dragBetween(page, await onScreen(page, face), to);
  await rested(page);
  const now = await onScreen(page, face);
  if (Math.hypot(now.x - to.x, now.y - to.y) >= 2) {
    throw new Error(`the map stops short of carrying ${face} under ${what}`);
  }
}

/** A left press landed on one page point and carried to another past the drag slack, still held. */
export async function carriedBetween(
  page: Page,
  from: { x: number; y: number },
  to: { x: number; y: number },
  mouseSteps = 5,
): Promise<void> {
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  await page.mouse.move((from.x + to.x) / 2, (from.y + to.y) / 2, { steps: mouseSteps });
  await page.mouse.move(to.x, to.y, { steps: mouseSteps });
}

/** The same gesture onto a tile the unit lands on, waited out until it stands there. */
export async function dragUnit(page: Page, from: TileCoords, to: TileCoords): Promise<void> {
  await dragTiles(page, from, to);
  await page.waitForFunction((on) => {
    const chronicle = window.game?.scene.getScene<ChronicleScene>('ui').chronicle;
    return chronicle?.units.some((unit) => unit.tile.q === on.q && unit.tile.r === on.r) === true;
  }, to);
}

/**
 * Ends the turn on the button, and waits for the end of turn to finish playing out — the next turn
 * open, the deal it stopped on standing, or the chronicle ended — or to stop on the capstone's window
 * at its landing, which holds the play-out until it closes. The turn moves on partway through the
 * play-out, so the turn alone does not say the hand it deals is on the chronicle screen.
 */
export async function stoppedTurn(page: Page): Promise<void> {
  const { turn } = await chronicleOf(page);
  await click(page, 'end-turn');
  await turnStopped(page, turn);
}

/** Waits for the end of the turn `turn` to finish playing out, or to stop, as `stoppedTurn` reads it. */
export async function turnStopped(page: Page, turn: number): Promise<void> {
  await page.waitForFunction((next) => {
    const scene = window.game?.scene.getScene<ChronicleScene>('ui');
    if (scene === null || scene === undefined) return false;
    if (scene.playing) return window.named?.('capstone') !== undefined;
    const { chronicle } = scene;
    return chronicle.turn === next || chronicle.deals.length > 0 || chronicle.ending !== undefined;
  }, turn + 1);
}

/**
 * One whole turn: the end of turn, the first entry the rules admit of every deal it may stop on
 * taken through the window's presses, and the capstone's window a landing stops on closed by a press
 * on the capstone, the landing after it waited out.
 */
export async function endTurn(page: Page): Promise<void> {
  await stoppedTurn(page);
  while (await standing(page, 'deal')) await take(page, firstAdmitted(await chronicleOf(page)));
  if (await standing(page, 'capstone')) await capstoneClosed(page);
}

/** Takes the entry the deal window offers in that place, by one press once the window stands whole. */
export async function take(page: Page, at: number): Promise<void> {
  await restedOnDeal(page);
  await click(page, `deal-card-${at}`);
  await playedOut(page);
}

/**
 * The chronicle one whole turn leaves, played through the rules: the end of turn, and the first entry
 * the rules admit of every deal it may stop on taken. What every seed a spec searches for is run
 * forward with, a chronicle waiting on a deal taking no other command.
 */
export function endedTurn(chronicle: Chronicle): Chronicle {
  return firstEntriesTaken(outcome(apply(CATALOGUE, chronicle, { type: 'end-turn' })));
}

/**
 * The first entry the rules admit of every deal standing taken, one deal after another, as the
 * window's presses take them.
 */
export function firstEntriesTaken(chronicle: Chronicle): Chronicle {
  let taking = chronicle;
  while (taking.deals.length > 0) {
    const at = firstAdmitted(taking);
    const taken = outcome(apply(CATALOGUE, taking, { type: 'take', at }));
    if (taken === taking) throw new Error(`the take at ${at} is refused on turn ${taking.turn}`);
    taking = taken;
  }
  return taking;
}

/**
 * The chronicle of the first seed and turn, inside forty turns, whose deal offers an answer the city
 * cannot pay for, stopped on that deal, and that answer.
 */
export function unpaidDealt(): { dealt: Chronicle; answer: string } {
  return firstSeed('deals an answer its city cannot pay for inside forty turns', (seed) => {
    let chronicle = settledOn(seed);
    while (chronicle.turn < 40 && chronicle.ending === undefined) {
      const dealt = outcome(apply(CATALOGUE, chronicle, { type: 'end-turn' }));
      const [deal] = dealt.deals;
      if (deal?.of === 'event') {
        const answer = offered(CATALOGUE, dealt, deal).find(
          (id) => answerRefusal(CATALOGUE, dealt, deal.event, id).unaffordable.length > 0,
        );
        if (answer !== undefined) return { dealt, answer };
      }
      chronicle = firstEntriesTaken(dealt);
    }
    return undefined;
  });
}

/** The deal standing first on the chronicle; a chronicle standing on none throws. */
function dealStanding(chronicle: Chronicle): Deal {
  const [deal] = chronicle.deals;
  if (deal === undefined) throw new Error(`turn ${chronicle.turn} deals nothing`);
  return deal;
}

/** What the deal standing on the chronicle offers, in the order dealt. */
export function offeredOn(chronicle: Chronicle): readonly string[] {
  return offered(CATALOGUE, chronicle, dealStanding(chronicle));
}

/**
 * The event's deal standing on the chronicle read in one question with the names beside it, its
 * title, lore and answers asserted; the reading of a name beside it.
 */
export async function eventDealRead(
  page: Page,
  chronicle: Chronicle,
  event: string,
  beside: readonly string[],
): Promise<(name: string) => Reading> {
  const answers = offeredOn(chronicle);
  const drawn = answers.map((_, place) => `deal-card-${place}`);
  const shown = await readings(page, ['deal-title', 'deal-lore', ...beside, ...drawn]);
  expect(shown('deal-title').text).toBe(eventName(event));
  expect(shown('deal-lore').text).toBe(eventLore(event));
  expect(drawn.map((each) => shown(each).card)).toEqual(answers);
  return shown;
}

/**
 * The first place the deal standing offers an entry the rules admit: an answer nothing refuses, a
 * reward, or a card.
 */
export function firstAdmitted(chronicle: Chronicle): number {
  const deal = dealStanding(chronicle);
  switch (deal.of) {
    case 'event': {
      const at = offered(CATALOGUE, chronicle, deal).findIndex((id) =>
        playable(answerRefusal(CATALOGUE, chronicle, deal.event, id)),
      );
      if (at < 0) throw new Error(`turn ${chronicle.turn} deals no answer the rules admit`);
      return at;
    }
    case 'capture':
    case 'card':
      return 0;
  }
}

/**
 * Whether the card at this place in the hand stands lifted out of the lane with nothing under the
 * pointer: the lift a hover gives it is gone, so the one it keeps is the selection's.
 */
export async function selected(page: Page, index: number, home: OnScreen): Promise<boolean> {
  const beside = await onScreen(page, `hand-${index === 0 ? 1 : index - 1}`);
  await page.mouse.move(beside.x, beside.y - 200 * beside.unit);
  await rested(page);
  const now = await onScreen(page, `hand-${index}`);
  return now.y < home.y;
}
