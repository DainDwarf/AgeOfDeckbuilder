import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { chromium, type Page } from '@playwright/test';
import type Phaser from 'phaser';
import {
  consoleKey,
  dealMinimized,
  enter,
  latticeOnScreen,
  onScreen,
  openSaved,
  rested,
  standing,
  tileOnScreen,
} from '../e2e/chronicle-screen';
import { CATALOGUE } from '../src/content/catalogue';
import { type Campaign, type Choices, civilizationIn, openingChoices } from '../src/rules/campaign';
import { aimOf } from '../src/rules/cards';
import { ageOf, type Catalogue, cardOf, catalogued } from '../src/rules/catalogue';
import { admitted, launched, launchedFromCampaign } from '../src/rules/chronicle';
import { CENTRE, type TileCoords, tileKey } from '../src/rules/map';
import { freshCampaign } from '../src/rules/save';
import { type Chronicle, onSettlePhase } from '../src/rules/state';
import { CARD_WIDTH } from '../src/ui/card-frames';
import { heightOf } from '../src/ui/card-shape';
import type { Point } from '../src/ui/design-space';
import { MAIN_MENU_PICTURE } from '../src/ui/main-menu-picture';
import { CLOSEST_ZOOM, ZOOM_PER_NOTCH } from '../src/ui/map-zoom';
import { REGION_PICTURE, regionPictureOf } from '../src/ui/region-pictures';
import { mapFrameOf } from '../src/ui/tray-layout';
import { ranked, tileOrder } from './builder';
import { civilizationHandedIn, type FlagValues, readFlags, stringFlag, wholeFlag } from './flags';
import { learnedWithNeeds, technologiesReaching, technologyUnlocking } from './learned-with-needs';
import {
  cutOnPage,
  type Lattice,
  type MapCut,
  regionPictureCut,
  sidesOffTheMap,
} from './menu-picture-cut';
import { PERSONAS } from './personas';
import { type Gambit, playedBy } from './sim-driver';
import { gameServed } from './vite-boot';

const USAGE = [
  'usage: npm run menu-picture -- [--seed <n>] [--persona <name>] [--turn <n>] [--civilization <json|path>] [--out <path>]',
  '       npm run menu-picture -- --region <region> [--seed <n>] [--out <path>]',
].join('\n');

const FLAGS = {
  seed: { type: 'string' },
  persona: { type: 'string' },
  turn: { type: 'string' },
  civilization: { type: 'string' },
  out: { type: 'string' },
  region: { type: 'string' },
} as const;

/** The age the main menu's picture's map is dealt in. */
const AGE = 'stone';

/** How many units of the design a map unit is drawn across in the main menu's picture. */
const UNITS_PER_MAP_UNIT = 2.5;

/** How far right of the main menu's picture's middle the map's middle tile stands, in units of the design. */
const MIDDLE_TILE_RIGHT = 170;

/** The density the main menu's picture is shot at: its pixels to a map unit. */
const DENSITY = UNITS_PER_MAP_UNIT / MAIN_MENU_PICTURE.unitsPerPixel;

/** The scenes standing over the map, hidden for the shot. */
const OVER_THE_MAP = ['ui', 'overlay', 'menu', 'console'];

/** What the map lays beyond its disc, the marble, its wash and the disc's shadow, hidden for the shot. */
const BEYOND_THE_DISC = 'beyond-the-disc';

const SETTLED_EAST: Gambit = {
  sentence:
    'On the settle phase, settle on the tile the settle admits that stands furthest east, the nearer the middle row of two as far east',
  command: (catalogue, chronicle) => {
    if (!onSettlePhase(chronicle) || chronicle.city !== undefined) return undefined;
    const { key, id } = chronicle.hand[0];
    const aim = aimOf(cardOf(catalogue, id));
    if (aim.aim !== 'tile') return undefined;
    const order = tileOrder(chronicle);
    const [tile] = ranked(
      admitted(catalogue, chronicle, aim).map((at) => ({
        item: at,
        rank: [-(at.q + at.r / 2), Math.abs(at.r - CENTRE.r), order(at)],
      })),
    );
    return tile === undefined ? undefined : { type: 'play', key, aim: 'tile', tile };
  },
};

/** The picture made: the region's `--region` names, and the main menu's without it. */
export async function menuPicture(args: readonly string[]): Promise<void> {
  const { values, positionals } = readFlags(args, FLAGS, USAGE);
  if (positionals.length > 0) throw new Error(USAGE);
  const region = stringFlag(values, 'region', USAGE);
  await (region === undefined ? mainMenuPicture(values) : regionPicture(values, region));
}

/**
 * The main menu's picture made: a chronicle of the Stone Age played headlessly by a persona to the
 * opening of the turn named, then shot. A chronicle ending before that turn is refused, and so is
 * anything else wrong, before anything is written.
 */
async function mainMenuPicture(values: FlagValues): Promise<void> {
  const seed = wholeFlag(values, 'seed', 1, USAGE) ?? 37;
  const turn = wholeFlag(values, 'turn', 1, USAGE) ?? 42;
  const out = resolve(
    stringFlag(values, 'out', USAGE) ?? `public/assets/${MAIN_MENU_PICTURE.file}`,
  );
  const persona = stringFlag(values, 'persona', USAGE) ?? 'builder';
  if (!Object.hasOwn(PERSONAS, persona)) {
    throw new Error(`no persona ${persona}; the personas: ${Object.keys(PERSONAS).join(', ')}`);
  }

  const campaign = learnedWithNeeds(
    CATALOGUE,
    freshCampaign(CATALOGUE),
    technologiesReaching(CATALOGUE, AGE),
  );
  const choices = openingChoices(CATALOGUE, campaign);
  const handedIn = stringFlag(values, 'civilization', USAGE);
  const civilization =
    handedIn === undefined
      ? civilizationIn(CATALOGUE, campaign, choices.civilization)
      : civilizationHandedIn(CATALOGUE, handedIn, USAGE);
  const launch = launched(
    CATALOGUE,
    choices.age,
    choices.region,
    seed,
    civilization,
    campaign.technologies,
  );
  const { chronicle, end } = playedBy(
    CATALOGUE,
    [SETTLED_EAST, ...PERSONAS[persona]()],
    launch,
    turn,
  );
  if (end.outcome !== 'stopped' || end.cause !== 'turn-cap') {
    throw new Error(`seed ${seed} ends on turn ${end.turn}, before turn ${turn}`);
  }

  await shotWritten({
    chronicle,
    campaign,
    choices,
    picture: MAIN_MENU_PICTURE,
    density: DENSITY,
    quality: 80,
    cut: mainMenuCut(),
    out,
    told: async (page, { middle }) =>
      `seed ${seed} on turn ${chronicle.turn}, ${await cityRead(page, middle, chronicle.city)}`,
  });
}

/**
 * The region's picture made: a map of the region dealt bare on the last age that holds it, the
 * chronicle launched on it shot on the settle phase, never played. A region no age holds is refused,
 * and so is anything else wrong, before anything is written.
 */
async function regionPicture(values: FlagValues, region: string): Promise<void> {
  for (const flag of ['persona', 'turn', 'civilization']) {
    if (values[flag] !== undefined) {
      throw new Error(`--${flag} beside --region: a region's picture is never played\n${USAGE}`);
    }
  }
  const seed = wholeFlag(values, 'seed', 1, USAGE) ?? 37;
  const ages = Object.keys(CATALOGUE.ages);
  const age = [...ages].reverse().find((id) => Object.hasOwn(ageOf(CATALOGUE, id).regions, region));
  if (age === undefined) {
    const held = new Set(ages.flatMap((id) => Object.keys(ageOf(CATALOGUE, id).regions)));
    throw new Error(`no age holds a region ${region}; the regions: ${[...held].join(', ')}`);
  }
  const { file } = regionPictureOf(region);
  const out = resolve(stringFlag(values, 'out', USAGE) ?? `public/assets/${file}`);

  const unlocking = technologyUnlocking(CATALOGUE, region);
  const campaign = learnedWithNeeds(CATALOGUE, freshCampaign(CATALOGUE), [
    ...technologiesReaching(CATALOGUE, age),
    ...(unlocking === undefined ? [] : [unlocking]),
  ]);
  const choices = { ...openingChoices(CATALOGUE, campaign), age, region };
  const { chronicle } = launchedFromCampaign(bare(CATALOGUE, age, region), campaign, choices, seed);

  await shotWritten({
    chronicle,
    campaign,
    choices,
    picture: REGION_PICTURE,
    density: 1 / REGION_PICTURE.mapUnitsPerPixel,
    quality: 86,
    cut: regionPictureCut(),
    out,
    told: async () => `the region ${region} of the age ${age} dealt bare from seed ${seed}`,
  });
}

/**
 * The content with the age's region dealing no camp, no site, no feature and no neutral's city,
 * validated as the content is.
 */
function bare(catalogue: Catalogue, age: string, region: string): Catalogue {
  const owned = ageOf(catalogue, age);
  const regions = {
    ...owned.regions,
    [region]: {
      ...owned.regions[region],
      camps: 0,
      sites: [],
      featureShares: [],
      neutralFromCentre: undefined,
    },
  };
  return catalogued({ ...catalogue, ages: { ...catalogue.ages, [age]: { ...owned, regions } } });
}

/** A chronicle to shoot, the save it is planted in, and how its shot is cut, checked and written. */
type Shooting = {
  readonly chronicle: Chronicle;
  readonly campaign: Campaign;
  readonly choices: Choices;
  readonly picture: { readonly width: number; readonly height: number };
  readonly density: number;
  readonly quality: number;
  readonly cut: MapCut;
  readonly out: string;
  /** What the run says of the chronicle shot, read off the page once the shot is taken. */
  readonly told: (page: Page, lattice: Lattice) => Promise<string>;
};

/**
 * The chronicle opened on the running game, Ambient animation off, its map zoomed in to the closest
 * about its middle tile and shot with both veils off and nothing of the interface drawn, cut to its
 * box, and the shot written as the picture. A map standing at any other zoom, a box reaching past the
 * map's last tile and a shot of another size than the picture's are refused before anything is
 * written.
 */
async function shotWritten({
  chronicle,
  campaign,
  choices,
  picture,
  density,
  quality,
  cut,
  out,
  told,
}: Shooting): Promise<void> {
  const game = await gameServed();
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({
      baseURL: game.address,
      viewport: windowFor(cut),
      deviceScaleFactor: density / CLOSEST_ZOOM,
      reducedMotion: 'reduce',
    });
    await openSaved(page, chronicle, campaign, choices);
    // A deal standing keeps the map from zooming, and minimized it lets it zoom unanswered.
    if (await standing(page, 'deal')) await dealMinimized(page);
    const opened = await onScreen(page, `tile-${tileKey(CENTRE)}`);
    await page.mouse.move(opened.x, opened.y);
    // Enough to carry a zoom of one to the closest: the screen opens on no zoom further out.
    for (let press = 0; press < Math.log(CLOSEST_ZOOM) / Math.log(ZOOM_PER_NOTCH); press++) {
      await page.keyboard.press('=');
      await rested(page);
    }
    // Off the page, so the pointer stands on nothing, as it does before its first move.
    await page.mouse.move(-1, -1);
    await consoleKey(page);
    await enter(page, 'uncharted');
    await enter(page, 'fog');
    await consoleKey(page);
    await page.evaluate(
      ({ scenes, beyond }) => {
        for (const key of scenes) window.game?.scene.getScene(key)?.sys.setVisible(false);
        const laid = window.named?.(beyond)?.object as Phaser.GameObjects.Layer | undefined;
        if (laid === undefined) throw new Error(`nothing named ${beyond} stands on the map`);
        laid.setVisible(false);
      },
      { scenes: OVER_THE_MAP, beyond: BEYOND_THE_DISC },
    );
    await rested(page);
    const lattice = await latticeOnScreen(page);
    if (Math.abs(lattice.middle.unit - CLOSEST_ZOOM) > 1e-3) {
      throw new Error(
        `a map unit stands ${lattice.middle.unit} pixels of the page across, not ${CLOSEST_ZOOM} at the closest zoom`,
      );
    }
    const box = cutOnPage(cut, lattice.middle, CLOSEST_ZOOM);
    const off = sidesOffTheMap(chronicle.tiles, lattice, box);
    if (off.length > 0) {
      throw new Error(
        `the picture reaches past the map's last tile on its ${new Intl.ListFormat('en').format(off)}`,
      );
    }
    const shot = await page.screenshot({ type: 'jpeg', quality, clip: box });
    const { width, height } = jpegSize(shot);
    if (width !== picture.width || height !== picture.height) {
      throw new Error(
        `the shot is ${width} by ${height}, not the picture's ${picture.width} by ${picture.height}`,
      );
    }
    mkdirSync(dirname(out), { recursive: true });
    writeFileSync(out, shot);
    console.log(await told(page, lattice));
  } finally {
    await browser.close();
    await game.close();
  }
  console.log(`wrote ${out}`);
}

/**
 * Where the city stands from the map's middle tile on the page, in map units east and north: on the
 * window shot, a map unit is as many pixels of the page as the closest zoom.
 */
async function cityRead(page: Page, middle: Point, city: TileCoords | undefined): Promise<string> {
  if (city === undefined) return 'the city standing nowhere';
  const at = await tileOnScreen(page, city);
  const east = Math.round((at.x - middle.x) / CLOSEST_ZOOM);
  const north = Math.round((middle.y - at.y) / CLOSEST_ZOOM);
  return `the city ${east} map units east and ${north} north of the map's middle tile`;
}

/**
 * The main menu's picture's cut: as many map units as the picture holds at its density, the map's
 * middle tile standing right of its middle as far as the picture says, at its height.
 */
function mainMenuCut(): MapCut {
  const width = Math.round(MAIN_MENU_PICTURE.width / DENSITY);
  const height = Math.round(MAIN_MENU_PICTURE.height / DENSITY);
  return {
    x: Math.round(-MIDDLE_TILE_RIGHT / UNITS_PER_MAP_UNIT - width / 2),
    y: Math.round(-height / 2),
    width,
    height,
  };
}

/**
 * The window the chronicle screen is shot on: one holding the cut whole about the middle of the frame
 * the map opens centred in, at the closest zoom.
 */
function windowFor(cut: MapCut): { width: number; height: number } {
  const across = Math.max(-cut.x, cut.x + cut.width) * CLOSEST_ZOOM;
  const down = Math.max(-cut.y, cut.y + cut.height) * CLOSEST_ZOOM;
  const width = 2 * across;
  // The frame stands as tall as the window less what the tray takes, whatever the window's height.
  const tray = -mapFrameOf({ width, height: 0 }, heightOf(CARD_WIDTH)).height;
  return { width, height: 2 * down + tray };
}

/** How many pixels wide and tall a JPEG's text says it is, read off its first frame's header. */
function jpegSize(file: Buffer): { width: number; height: number } {
  for (let at = 2; at + 9 < file.length; at += 2 + file.readUInt16BE(at + 2)) {
    const marker = file[at + 1];
    if (marker >= 0xc0 && marker <= 0xc3) {
      return { width: file.readUInt16BE(at + 7), height: file.readUInt16BE(at + 5) };
    }
  }
  throw new Error('the shot is no JPEG with a frame');
}
