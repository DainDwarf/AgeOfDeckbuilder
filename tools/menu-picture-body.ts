import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { chromium, type Page } from '@playwright/test';
import {
  consoleKey,
  continued,
  enter,
  latticeOnScreen,
  plantSaved,
  rested,
  tileOnScreen,
} from '../e2e/chronicle-screen';
import { CATALOGUE } from '../src/content/catalogue';
import { civilizationIn, openingChoices } from '../src/rules/campaign';
import { aimOf } from '../src/rules/cards';
import { cardOf } from '../src/rules/catalogue';
import { admitted, launched } from '../src/rules/chronicle';
import { CENTRE, type TileCoords } from '../src/rules/map';
import { freshCampaign } from '../src/rules/save';
import { onSettlePhase } from '../src/rules/state';
import type { Point } from '../src/ui/border-loops';
import { MAIN_MENU_PICTURE } from '../src/ui/main-menu-picture';
import { ranked, tileOrder } from './builder';
import { civilizationHandedIn, readFlags, stringFlag, wholeFlag } from './flags';
import { learnedWithNeeds, technologiesReaching } from './learned-with-needs';
import { type PageBox, sidesOffTheMap } from './menu-picture-cut';
import { PERSONAS } from './personas';
import { type Gambit, playedBy } from './sim-driver';
import { gameServed } from './vite-boot';

const USAGE =
  'usage: npm run menu-picture -- [--seed <n>] [--persona <name>] [--turn <n>] [--civilization <json|path>] [--out <path>]';

const FLAGS = {
  seed: { type: 'string' },
  persona: { type: 'string' },
  turn: { type: 'string' },
  civilization: { type: 'string' },
  out: { type: 'string' },
} as const;

/** The age the picture's map is dealt in. */
const AGE = 'stone';

/** How many units of the design a map unit is drawn across in the picture. */
const UNITS_PER_MAP_UNIT = 2.5;

/** How far right of the picture's middle the map's middle tile stands, in units of the design. */
const MIDDLE_TILE_RIGHT = 170;

/**
 * The window the chronicle screen is shot on, where a map unit at the zoom it opens on is a pixel of
 * the page, and the density it is shot at: the picture's pixels to a map unit.
 */
const WINDOW = { width: 1280, height: 720 };
const DENSITY = UNITS_PER_MAP_UNIT / MAIN_MENU_PICTURE.unitsPerPixel;

/** The scenes standing over the map, hidden for the shot. */
const OVER_THE_MAP = ['ui', 'overlay', 'menu', 'console'];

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

/**
 * The main menu's picture made: a chronicle of the Stone Age played headlessly by a persona to the
 * opening of the turn named, then opened on the running game, its map shot with both veils off and
 * nothing of the interface drawn, and the shot written as the picture. A chronicle ending before that
 * turn is refused, and so is anything else wrong, before anything is written.
 */
export async function menuPicture(args: readonly string[]): Promise<void> {
  const { values, positionals } = readFlags(args, FLAGS, USAGE);
  if (positionals.length > 0) throw new Error(USAGE);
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

  const game = await gameServed();
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({
      baseURL: game.address,
      viewport: WINDOW,
      deviceScaleFactor: DENSITY,
    });
    await plantSaved(page, chronicle, campaign, choices);
    await continued(page);
    await rested(page);
    await consoleKey(page);
    await enter(page, 'uncharted');
    await enter(page, 'fog');
    await consoleKey(page);
    await page.evaluate((keys) => {
      for (const key of keys) window.game?.scene.getScene(key)?.sys.setVisible(false);
    }, OVER_THE_MAP);
    await rested(page);
    const lattice = await latticeOnScreen(page);
    const box = shotBox(lattice.middle);
    const off = sidesOffTheMap(chronicle.tiles, lattice, box);
    if (off.length > 0) {
      throw new Error(
        `the picture reaches past the map's last tile on its ${new Intl.ListFormat('en').format(off)}`,
      );
    }
    const shot = await page.screenshot({ type: 'jpeg', quality: 80, clip: box });
    const { width, height } = jpegSize(shot);
    if (width !== MAIN_MENU_PICTURE.width || height !== MAIN_MENU_PICTURE.height) {
      throw new Error(
        `the shot is ${width} by ${height}, not the picture's ${MAIN_MENU_PICTURE.width} by ${MAIN_MENU_PICTURE.height}`,
      );
    }
    mkdirSync(dirname(out), { recursive: true });
    writeFileSync(out, shot);
    console.log(
      `seed ${seed} on turn ${chronicle.turn}, ${await cityRead(page, lattice.middle, chronicle.city)}`,
    );
  } finally {
    await browser.close();
    await game.close();
  }
  console.log(`wrote ${out}`);
}

/**
 * Where the city stands from the map's middle tile on the page, in map units east and north: on the
 * window shot, a map unit is a pixel of the page.
 */
async function cityRead(page: Page, middle: Point, city: TileCoords | undefined): Promise<string> {
  if (city === undefined) return 'the city standing nowhere';
  const at = await tileOnScreen(page, city);
  const east = Math.round(at.x - middle.x);
  const north = Math.round(middle.y - at.y);
  return `the city ${east} map units east and ${north} north of the map's middle tile`;
}

/**
 * The picture's box on the page, in whole pixels of the page: as many of the shot's pixels as the
 * picture holds, the map's middle tile standing right of its middle as far as the picture says, at
 * its height.
 */
function shotBox(middle: Point): PageBox {
  // Chromium cuts a clip's size to whole pixels of the page before it scales it to the density, so a
  // box of 819.05 by 380.95 comes out 3440 by 1596, and one of 819 by 381 comes out 3440 by 1600.
  const width = Math.round(MAIN_MENU_PICTURE.width / DENSITY);
  const height = Math.round(MAIN_MENU_PICTURE.height / DENSITY);
  return {
    x: Math.round(middle.x - MIDDLE_TILE_RIGHT / UNITS_PER_MAP_UNIT - width / 2),
    y: Math.round(middle.y - height / 2),
    width,
    height,
  };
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
