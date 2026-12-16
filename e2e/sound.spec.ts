import { expect, type Page, test } from '@playwright/test';
import type Phaser from 'phaser';
import { CATALOGUE } from '../src/content/catalogue';
import type { Campaign } from '../src/rules/campaign';
import { damageOf } from '../src/rules/catalogue';
import { apply, outcome } from '../src/rules/chronicle';
import { sameTile } from '../src/rules/map';
import { unitDamaged } from '../src/rules/schedule';
import { walked } from '../src/rules/stages';
import type { Chronicle } from '../src/rules/state';
import { type Unit, unitAt, unitOf } from '../src/rules/units';
import { type Piece, PLAYLISTS, playlistOf } from '../src/ui/playlist';
import {
  loudnessAt,
  parseLoudness,
  type SoundSetting,
  type Switched,
  switchedOf,
} from '../src/ui/sound-settings';
import { SOUNDS, type SoundName } from '../src/ui/sounds';
import { text } from '../src/ui/text';
import { learnedWithNeeds, technologiesReaching } from '../tools/learned-with-needs';
import {
  ARCHER,
  campBuiltBeside,
  capstoneClosed,
  click,
  dragTiles,
  enemyBesideCity,
  firstSeed,
  foughtInFog,
  guardedOn,
  launchedAs,
  mainMenuOver,
  mainMenuShown,
  onOffRead,
  onScreen,
  openSaved,
  pieceOnScreenOf,
  playersOf,
  pressContinue,
  readings,
  readNames,
  rested,
  restedOnDeal,
  seenAt,
  standing,
  stoppedTurn,
  textOf,
  tutoredCampaign,
  WARRIOR,
  warriorBesideAHurtEnemy,
  watch,
} from './chronicle-screen';

declare global {
  interface Window {
    /** The key of every sound the game's sound manager was asked to play since `recordSounds`. */
    soundsPlayed?: string[];
  }
}

/** The sound of the game's table that holds the key among its takes. */
function soundOf(key: string): SoundName {
  const names = Object.keys(SOUNDS) as SoundName[];
  const name = names.find((each) => SOUNDS[each].takes.includes(key));
  if (name === undefined) throw new Error(`no sound of the game's table holds ${key}`);
  return name;
}

/** The Sound window's rows, by the setting each sets. */
const ROWS: Record<SoundSetting, string> = {
  music: 'sound-music',
  'sound-effects': 'sound-sound-effects',
  'mute-in-background': 'sound-mute-in-background',
  'streamer-mode': 'sound-streamer-mode',
};

/** The rows in the order the window lists them. */
const LISTED = [
  ROWS.music,
  ROWS['sound-effects'],
  ROWS['mute-in-background'],
  ROWS['streamer-mode'],
];

/** Every sound the game's sound manager is asked to play from now on recorded by its key, and played. */
async function recordSounds(page: Page): Promise<void> {
  await page.evaluate(() => {
    const game = window.game;
    if (game === undefined) throw new Error('no game runs');
    const manager: Phaser.Sound.BaseSoundManager = game.sound;
    const play = manager.play.bind(manager);
    const played: string[] = [];
    window.soundsPlayed = played;
    manager.play = (key, extra) => {
      played.push(key);
      return play(key, extra);
    };
  });
}

/** The sounds played since `recordSounds`, by their names, in the order they were played. */
async function soundsPlayed(page: Page): Promise<SoundName[]> {
  const keys = await page.evaluate(() => {
    const played = window.soundsPlayed;
    if (played === undefined) throw new Error('no sound is recorded');
    return [...played];
  });
  return keys.map(soundOf);
}

/** The main menu a bare boot stands on, every sound played from then on recorded. */
async function mainMenuRecorded(page: Page): Promise<void> {
  await mainMenuShown(page);
  await recordSounds(page);
}

/** The window of that name opened by a press on the button, and rested on. */
async function opened(page: Page, button: string, opens: string): Promise<void> {
  await click(page, button);
  await expect.poll(() => standing(page, opens)).toBe(true);
  await rested(page);
}

/** The Sound window opened from the main menu standing, through Settings. */
async function soundOpened(page: Page): Promise<void> {
  await opened(page, 'main-menu-settings', 'settings');
  await opened(page, 'settings-sound', 'sound');
}

/** What a loudness's row reads at that loudness. */
function loudnessRead(loudness: number): string {
  return text('sound.loudness', { loudness });
}

/** The loudness's row waited for until it reads that loudness. */
async function reads(page: Page, row: string, loudness: number): Promise<void> {
  await expect.poll(() => textOf(page, `${row}-label`)).toBe(loudnessRead(loudness));
}

/**
 * How far down the page each row stands and what each reads, in the order the window lists them, in
 * one question to the page.
 */
async function rowsRead(page: Page): Promise<{ downs: number[]; reads: string[] }> {
  const seen = await readings(page, [...LISTED, ...LISTED.map((row) => `${row}-label`)]);
  return {
    downs: LISTED.map((row) => seen(row).boundsOnScreen.y),
    reads: LISTED.map((row) => seen(`${row}-label`).text ?? ''),
  };
}

/**
 * Where a loudness's slider's handle runs across the page, its middle half a handle inside each end of
 * the track, the height of the track's middle, and the share of the run a point across stands at.
 */
async function sliderOnScreen(
  page: Page,
  row: string,
): Promise<{ from: number; to: number; y: number; shareOf: (x: number) => number }> {
  const read = await readings(page, [`${row}-track`, `${row}-handle`]);
  const track = pieceOnScreenOf(read(`${row}-track`));
  const handle = pieceOnScreenOf(read(`${row}-handle`));
  const from = track.x + handle.width / 2;
  const to = track.x + track.width - handle.width / 2;
  return { from, to, y: track.y + track.height / 2, shareOf: (x) => (x - from) / (to - from) };
}

/** Every piece of every playlist, once. */
const PIECES: readonly Piece[] = [...new Set(Object.values(PLAYLISTS).flat())];

/** The piece of a playlist an address fetches, and nothing for any other address. */
function pieceAt(url: string): Piece | undefined {
  const { pathname } = new URL(url);
  return PIECES.find(({ file }) => pathname.endsWith(`/assets/${file}`));
}

/**
 * The pieces of the playlists the page asks for from now on, each once, in the order first asked for;
 * those the server answered, and those it refused.
 */
function piecesAsked(page: Page): { asked: Piece[]; answered: Set<Piece>; refused: Piece[] } {
  const seen = { asked: [] as Piece[], answered: new Set<Piece>(), refused: [] as Piece[] };
  page.on('request', (request) => {
    const piece = pieceAt(request.url());
    if (piece !== undefined && !seen.asked.includes(piece)) seen.asked.push(piece);
  });
  page.on('response', (response) => {
    const piece = pieceAt(response.url());
    if (piece === undefined) return;
    if (response.ok()) seen.answered.add(piece);
    else seen.refused.push(piece);
  });
  return seen;
}

test('a press on a button is heard as the press and one on a row of Graphics as the switch; a press on a greyed button, a key and a press dragged off its button are heard as nothing', async ({
  page,
}) => {
  const problems = watch(page);
  await readNames(page);
  await page.goto('/');
  await mainMenuRecorded(page);

  await click(page, 'main-menu-continue');
  await rested(page);
  expect(await soundsPlayed(page)).toEqual([]);

  const settings = await onScreen(page, 'main-menu-settings');
  await page.mouse.move(settings.x, settings.y);
  await page.mouse.down();
  await page.mouse.move(settings.x, settings.y - 200, { steps: 4 });
  await page.mouse.up();
  await rested(page);
  expect(await standing(page, 'settings')).toBe(false);
  expect(await soundsPlayed(page)).toEqual([]);

  await opened(page, 'main-menu-settings', 'settings');
  expect(await soundsPlayed(page)).toEqual(['press']);
  await page.keyboard.press('Escape');
  await expect.poll(() => standing(page, 'settings')).toBe(false);
  await rested(page);
  expect(await soundsPlayed(page)).toEqual(['press']);

  await opened(page, 'main-menu-settings', 'settings');
  await opened(page, 'settings-graphics', 'graphics');
  await click(page, 'graphics-animation-speed');
  await expect.poll(() => soundsPlayed(page)).toEqual(['press', 'press', 'press', 'switch']);

  expect(problems).toEqual([]);
});

test('Sound lists Music, Sound effects, Mute in background and Streamer mode, reading 50%, 50%, On and Off until the player turns them; a press on Sound effects’ track reads the loudness of that place as it lands and is heard as the switch once let go, the handle dragged past the track’s start reads 0% and is heard as nothing, and a reload opens on the loudness kept', async ({
  page,
}) => {
  const problems = watch(page);
  await readNames(page);
  await page.goto('/');
  await mainMenuRecorded(page);

  await soundOpened(page);
  const listed = await rowsRead(page);
  expect(listed.downs).toEqual([...listed.downs].sort((one, other) => one - other));
  expect(new Set(listed.downs).size).toBe(LISTED.length);
  expect(listed.reads).toEqual([
    loudnessRead(parseLoudness(null)),
    loudnessRead(parseLoudness(null)),
    onOffRead(switchedOf('mute-in-background', null)),
    onOffRead(switchedOf('streamer-mode', null)),
  ]);

  const row = ROWS['sound-effects'];
  const slider = await sliderOnScreen(page, row);
  const landed = Math.round(slider.from + 0.8 * (slider.to - slider.from));
  const pressed = loudnessAt(slider.shareOf(landed));
  await page.mouse.move(landed, slider.y);
  await page.mouse.down();
  await reads(page, row, pressed);
  expect(await soundsPlayed(page)).toEqual(['press', 'press']);
  await page.mouse.up();
  await expect.poll(() => soundsPlayed(page)).toEqual(['press', 'press', 'switch']);

  await rested(page);
  const handle = await onScreen(page, `${row}-handle`);
  const dropped = Math.round(slider.from - 60 * handle.unit);
  const dragged = loudnessAt(slider.shareOf(dropped));
  await page.mouse.move(handle.x, handle.y);
  await page.mouse.down();
  await page.mouse.move(dropped, handle.y - 40 * handle.unit, { steps: 4 });
  await reads(page, row, dragged);
  await page.mouse.up();
  await rested(page);
  expect(await soundsPlayed(page)).toEqual(['press', 'press', 'switch']);

  await page.reload();
  await mainMenuRecorded(page);
  await soundOpened(page);
  expect(await textOf(page, `${row}-label`)).toBe(loudnessRead(dragged));

  expect(problems).toEqual([]);
});

test('a press on Music’s track reads the loudness of that place and is heard as the switch once let go; a press on Mute in background and on Streamer mode turns each, heard as the switch; and a reload opens on what was kept', async ({
  page,
}) => {
  const problems = watch(page);
  await readNames(page);
  await page.goto('/');
  await mainMenuRecorded(page);
  await soundOpened(page);

  const slider = await sliderOnScreen(page, ROWS.music);
  const landed = Math.round(slider.from + 0.3 * (slider.to - slider.from));
  const pressed = loudnessAt(slider.shareOf(landed));
  await page.mouse.move(landed, slider.y);
  await page.mouse.down();
  await reads(page, ROWS.music, pressed);
  await page.mouse.up();
  await expect.poll(() => soundsPlayed(page)).toEqual(['press', 'press', 'switch']);

  await rested(page);
  const turned = (setting: Switched): string => onOffRead(!switchedOf(setting, null));
  for (const setting of ['mute-in-background', 'streamer-mode'] as const) {
    await click(page, ROWS[setting]);
    await expect.poll(() => textOf(page, `${ROWS[setting]}-label`)).toBe(turned(setting));
  }
  expect(await soundsPlayed(page)).toEqual(['press', 'press', 'switch', 'switch', 'switch']);

  await page.reload();
  await mainMenuRecorded(page);
  await soundOpened(page);
  expect((await rowsRead(page)).reads).toEqual([
    loudnessRead(pressed),
    loudnessRead(parseLoudness(null)),
    turned('mute-in-background'),
    turned('streamer-mode'),
  ]);

  expect(problems).toEqual([]);
});

test('no piece of a playlist is asked for at the boot or on the main menu; a chronicle opened asks for one piece of its age’s playlist and no other, and the one opened next, Streamer mode turned on meanwhile, asks for another that no video may be claimed for', async ({
  page,
}) => {
  const problems = watch(page);
  const age = Object.keys(CATALOGUE.ages)
    .filter((each) => playlistOf(each).length > 0)
    .at(-1);
  if (age === undefined) throw new Error('no age of the catalogue holds a playlist');
  const playlist = playlistOf(age);
  const campaign = learnedWithNeeds(
    CATALOGUE,
    tutoredCampaign(),
    technologiesReaching(CATALOGUE, age),
  );
  const pieces = piecesAsked(page);
  const { asked } = pieces;
  /** Every piece asked for waited for until the server answers it, and none refused. */
  const answered = async (): Promise<void> => {
    await expect.poll(() => asked.every((piece) => pieces.answered.has(piece))).toBe(true);
    expect(pieces.refused).toEqual([]);
  };

  await mainMenuOver(page, launchedAs(1, campaign), campaign);
  await rested(page);
  expect(asked).toEqual([]);

  await pressContinue(page);
  await expect.poll(() => asked.length).toBe(1);
  expect(playlist).toContain(asked[0]);
  await answered();
  await expect.poll(() => standing(page, 'capstone')).toBe(true);
  await rested(page);
  await capstoneClosed(page);
  await opened(page, 'menu-button', 'menu');
  await click(page, 'menu-main-menu');
  await mainMenuShown(page);
  await rested(page);
  expect(asked).toHaveLength(1);

  await soundOpened(page);
  await click(page, ROWS['streamer-mode']);
  await expect
    .poll(() => textOf(page, `${ROWS['streamer-mode']}-label`))
    .toBe(onOffRead(!switchedOf('streamer-mode', null)));
  for (const window of ['sound', 'settings']) {
    await page.keyboard.press('Escape');
    await expect.poll(() => standing(page, window)).toBe(false);
  }

  await pressContinue(page);
  await expect.poll(() => asked.length).toBe(2);
  expect(playlist).toContain(asked[1]);
  expect(asked[1].claimed).toBe(false);
  await answered();

  expect(problems).toEqual([]);
});

/**
 * The first seed's turn 1 with an archer of the player's on the city's tile and an enemy beside it
 * that the archer's attack does not kill, and the two units.
 */
function archerBesideAnEnemy(): { chronicle: Chronicle; archer: Unit; enemy: Unit } {
  const beside = firstSeed('stands an enemy beside its city', (seed) =>
    enemyBesideCity(guardedOn(seed, ARCHER)),
  );
  const [archer] = playersOf(beside.chronicle);
  const { enemy } = beside;
  const attack = { type: 'attack', unit: archer.id, tile: enemy.tile } as const;
  if (unitAt(outcome(apply(CATALOGUE, beside.chronicle, attack)).units, enemy.tile) === undefined) {
    throw new Error('the archer kills the enemy at its full health');
  }
  return { ...beside, archer };
}

/**
 * `foughtInFog`'s chronicle, the unit attacked hurt so the attack kills it, a warrior of the player's
 * on the age's camp built beside the city; its end of turn captures the camp in sight, and attacks
 * and kills out of it alone. And its campaign.
 */
function capturedBesideAKillInFog(): { chronicle: Chronicle; campaign: Campaign } {
  const { chronicle, campaign, attack } = foughtInFog();
  const attacker = unitAt(attack.before.units, attack.attacker);
  const target = unitAt(attack.before.units, attack.target);
  if (attacker === undefined || target === undefined) throw new Error('the attack names no unit');
  const damage = damageOf(CATALOGUE, attack.before.units, attacker);
  const standing = unitOf(chronicle.units, target.id);
  if (standing === undefined) throw new Error('the unit attacked stands nowhere at the start');
  const hurt = unitDamaged(chronicle, standing.tile, standing.stats.health - damage).chronicle;
  const camped = campBuiltBeside(hurt, (tile) => ({ type: WARRIOR, faction: 'player', tile }));
  if (camped === undefined) throw new Error('no tile beside the city takes the camp');

  const stages = [...walked(apply(CATALOGUE, camped.chronicle, { type: 'end-turn' }))];
  const captures = stages.some(
    (stage) =>
      stage.kind === 'group' && stage.name === 'capture' && sameTile(stage.tile, camped.camp),
  );
  const kills = stages.some((stage) => stage.kind === 'change' && stage.name === 'killed');
  const played = stages.some(
    (stage) =>
      (stage.kind === 'group' &&
        stage.name === 'attack' &&
        (seenAt(stage, stage.attacker) || seenAt(stage, stage.target))) ||
      (stage.kind === 'change' && stage.name === 'killed' && seenAt(stage, stage.tile)),
  );
  if (!captures || !kills || played) {
    throw new Error('the end of turn does not capture the camp beside a kill in the fog alone');
  }
  return { chronicle: camped.chronicle, campaign };
}

/** The page opened on the chronicle, every sound played from then on recorded. */
async function openedRecorded(
  page: Page,
  chronicle: Chronicle,
  campaign?: Campaign,
): Promise<void> {
  await openSaved(page, chronicle, campaign);
  await recordSounds(page);
}

test('an attack in sight from a unit whose range is one that kills is heard as the near blow, then as the unit killed', async ({
  page,
}) => {
  const problems = watch(page);
  const { chronicle, warrior, enemy } = warriorBesideAHurtEnemy();

  await openedRecorded(page, chronicle);
  await dragTiles(page, warrior.tile, enemy.tile);
  expect(await soundsPlayed(page)).toEqual(['near-blow', 'killed']);

  expect(problems).toEqual([]);
});

test('an attack in sight from a unit of a longer range is heard as the far blow', async ({
  page,
}) => {
  const problems = watch(page);
  const { chronicle, archer, enemy } = archerBesideAnEnemy();

  await openedRecorded(page, chronicle);
  await dragTiles(page, archer.tile, enemy.tile);
  expect(await soundsPlayed(page)).toEqual(['far-blow']);

  expect(problems).toEqual([]);
});

test('an end of turn that captures a camp in sight and kills a unit out of sight is heard as its press, then as the capture alone', async ({
  page,
}) => {
  const problems = watch(page);
  const { chronicle, campaign } = capturedBesideAKillInFog();

  await openedRecorded(page, chronicle, campaign);
  await stoppedTurn(page);
  await restedOnDeal(page);
  expect(await soundsPlayed(page)).toEqual(['press', 'capture']);

  expect(problems).toEqual([]);
});
