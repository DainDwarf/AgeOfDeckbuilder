import { expect, type Page, test } from '@playwright/test';
import { CATALOGUE } from '../src/content/catalogue';
import { addedTo, bought, type Campaign, removedFrom, unaffordableIn } from '../src/rules/campaign';
import { terraformed } from '../src/rules/cards';
import { achievementOf, cardOf, damageOf, standsOnEntering } from '../src/rules/catalogue';
import { apply, outcome } from '../src/rules/chronicle';
import { arrived } from '../src/rules/city';
import { sameTile, type TileCoords, tileKey } from '../src/rules/map';
import { unitDamaged } from '../src/rules/schedule';
import { charted } from '../src/rules/sight';
import { type Stage, walked } from '../src/rules/stages';
import { type CardId, type Chronicle, dealWaiting } from '../src/rules/state';
import { type Unit, unitAt, unitOf } from '../src/rules/units';
import { BUILT_FLOURISH_LATE } from '../src/ui/built-flourish';
import { deckRowsOf, stacksOf } from '../src/ui/collection-layout';
import {
  META_PLAYLIST,
  type Piece,
  PLAYLISTS,
  type Playlist,
  playlistOf,
} from '../src/ui/playlist';
import {
  loudnessAt,
  parseLoudness,
  SOUND_ENTRIES,
  type SoundSetting,
  type Switched,
  serialiseLoudness,
  switchedOf,
} from '../src/ui/sound-settings';
import { SOUNDS, type SoundName, type StingerName } from '../src/ui/sounds';
import { type StingerMoment, stingerOf } from '../src/ui/stingers';
import { serialiseSwitch } from '../src/ui/storage';
import { cardName, text } from '../src/ui/text';
import { learnedWithNeeds, technologiesReaching } from '../tools/learned-with-needs';
import {
  ARCHER,
  admits,
  admittedBeside,
  aimed,
  aimedOnHeldClock,
  BUILT,
  beforeTheDeal,
  beforeTheFall,
  beforeTheGrowth,
  beforeTheLanding,
  begun,
  besideTheCards,
  besideTheNeutralCity,
  broughtIn,
  campaignWith,
  campBuiltBeside,
  capstoneClosed,
  cardOnFace,
  chronicleOf,
  civilizationBrowsed,
  civilizationOpened,
  claimedAt,
  claimedOnScreen,
  click,
  clockAhead,
  clockHeldOn,
  clockInstalled,
  continued,
  cultureGained,
  defeatShown,
  dragBetween,
  dragOut,
  dragOutOfFrame,
  dragTiles,
  endedOnHeldClock,
  endedTurn,
  enemyBesideCity,
  FIRST_SCOUT,
  FRAME,
  firstClaim,
  firstDealtAlone,
  firstSeed,
  flourishing,
  foughtInFog,
  framesUntil,
  freeGround,
  fromNavbar,
  GATHER,
  gatheredOn,
  gatherStep,
  guardedOn,
  heldClock,
  heldSave,
  hungry,
  idsOf,
  inCityMode,
  inside,
  LEDGER_PANEL,
  LEDGER_TAB,
  landed,
  landingWhole,
  latched,
  launchedAs,
  launchedFromScreen,
  learnedCampaign,
  mainMenuOver,
  mainMenuShown,
  mapFrame,
  namedStanding,
  nameOnScreen,
  namingInDrawPile,
  neutralCampaign,
  noFlourish,
  offeredOn,
  onDesignedSpeed,
  oneClaimShort,
  onOffRead,
  onScreen,
  openCollection,
  openedOnCapstone,
  openLaunch,
  openSaved,
  type Paid,
  paidInHand,
  paidOnDeer,
  paidWin,
  pieceOnScreenOf,
  pilePressed,
  pileStacks,
  plantCampaign,
  plantEntry,
  playedAtNothing,
  playedOn,
  playedOut,
  playerCityTile,
  playersOf,
  playing,
  pressContinue,
  pressed,
  raisedBy,
  reacted,
  readings,
  readNames,
  refusalLines,
  refuseStorage,
  rested,
  restedOnDeal,
  rightmost,
  rowFlourishing,
  saved,
  screenOpened,
  seenAt,
  settledOn,
  settleTile,
  settlingOn,
  standing,
  stoppedTurn,
  TRAPPING,
  take,
  textOf,
  tileOnScreen,
  tutoredCampaign,
  unitEntered,
  unitSelectedOn,
  victoryShown,
  WARRIOR,
  WIDE,
  WORKER,
  warnedAt,
  warriorBesideAHurtEnemy,
  watch,
  windowOnScreen,
  windowWhole,
  withOnTop,
  wonCampaign,
} from './chronicle-screen';

declare global {
  interface Window {
    /** The key of every sound started since `recorded` ran. */
    soundsPlayed?: string[];
    /** The key of every one of them that has ended, played out or taken down. */
    soundsEnded?: string[];
    /**
     * How the music has stood from the first time it was whole, as `musicWatched` reads it: each time it
     * came to the whole of its loudness, and each time to nothing.
     */
    musicStood?: ('silent' | 'whole')[];
    /** Whether two pieces have reached the speakers at once since the music was first watched. */
    piecesTogether?: boolean;
  }
}

/** The sound of the game's table that holds the key among its takes. */
function soundOf(key: string): SoundName {
  const names = (Object.keys(SOUNDS) as SoundName[]).filter((name) =>
    SOUNDS[name].takes.includes(key),
  );
  if (names.length !== 1) throw new Error(`${names.length} sounds of the game's table hold ${key}`);
  return names[0];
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

/**
 * In the page: every sound started from now on recorded by its key in the game's audio cache, and
 * recorded again once it has ended, played out or taken down, whatever of the game starts it.
 */
function recorded(): void {
  const played: string[] = [];
  const ended: string[] = [];
  window.soundsPlayed = played;
  window.soundsEnded = ended;
  const start = AudioBufferSourceNode.prototype.start;
  AudioBufferSourceNode.prototype.start = function (...when) {
    const audio = window.game?.cache.audio;
    const key = audio?.getKeys().find((each) => audio.get(each) === this.buffer);
    if (key === undefined) throw new Error('a sound is started that the audio cache does not hold');
    played.push(key);
    this.addEventListener('ended', () => ended.push(key));
    start.apply(this, when);
  };
}

/**
 * In the page, before the game: `musicStood` told each time the gains between the piece started last
 * and the speakers come to the loudness handed, or, once they have, to nothing, read too as it is
 * paused; and `piecesTogether` once two playing pieces reach the speakers at once.
 */
function musicWatched(whole: number): void {
  const feeds = new Map<AudioNode, AudioNode>();
  const pieces: MediaElementAudioSourceNode[] = [];
  const connect = AudioNode.prototype.connect as (to: AudioNode) => AudioNode;
  AudioNode.prototype.connect = function (this: AudioNode, to: AudioNode) {
    feeds.set(this, to);
    if (this instanceof MediaElementAudioSourceNode) pieces.push(this);
    return connect.call(this, to);
  } as typeof AudioNode.prototype.connect;
  const loudnessOf = (piece: AudioNode): number => {
    let loudness = 1;
    for (let node: AudioNode | undefined = piece; node !== undefined; node = feeds.get(node)) {
      if (node instanceof GainNode) loudness *= node.gain.value;
    }
    return loudness;
  };

  const stood: ('silent' | 'whole')[] = [];
  window.musicStood = stood;
  window.piecesTogether = false;
  const standAt = (loudness: number): void => {
    const last = stood.at(-1);
    if (loudness === Math.fround(whole) && last !== 'whole') stood.push('whole');
    if (loudness === 0 && last === 'whole') stood.push('silent');
  };
  // The piece after it starts in the instant one is let go of, and a reading a frame apart misses
  // the nothing between them.
  const pause = HTMLMediaElement.prototype.pause;
  HTMLMediaElement.prototype.pause = function (this: HTMLMediaElement) {
    const piece = pieces.find((each) => each.mediaElement === this);
    if (piece !== undefined && piece === pieces.at(-1)) standAt(loudnessOf(piece));
    pause.call(this);
  };
  window.setInterval(() => {
    const heard = pieces.filter(
      (each) => !each.mediaElement.paused && each.mediaElement.src !== '' && loudnessOf(each) > 0,
    );
    if (heard.length > 1) window.piecesTogether = true;
    const piece = pieces.at(-1);
    if (piece !== undefined) standAt(loudnessOf(piece));
  }, 20);
}

/**
 * The music watched on the pages this one loads from now on, whole at that loudness of Music's, the
 * one it reads unturned unless another is given.
 */
async function watchMusic(page: Page, loudness: number = parseLoudness(null)): Promise<void> {
  await page.addInitScript(musicWatched, loudness / 100);
}

/** How the music has stood from the first time it was whole, as `musicWatched` tells it. */
async function musicStood(page: Page): Promise<('silent' | 'whole')[]> {
  const stood = await page.evaluate(() => window.musicStood);
  if (stood === undefined) throw new Error('the music is not watched');
  return stood;
}

/** Whether two pieces have been heard at once, as `musicWatched` tells it. */
async function piecesTogether(page: Page): Promise<boolean> {
  const together = await page.evaluate(() => window.piecesTogether);
  if (together === undefined) throw new Error('the music is not watched');
  return together;
}

/** The sound of the game's table the chronicle's age marks the moment with. */
function stingerFor({ age }: Chronicle, moment: StingerMoment): StingerName {
  const stinger = stingerOf(age, moment);
  if (stinger === undefined) throw new Error(`the age ${age} has no stingers`);
  return stinger;
}

/** The sounds of the game running recorded from now on. */
async function recordSounds(page: Page): Promise<void> {
  await page.evaluate(recorded);
}

/** The sounds played since `recordSounds`, as `soundOf` answers each, in the order they were played. */
async function soundsPlayed(page: Page): Promise<string[]> {
  const keys = await page.evaluate(() => {
    const played = window.soundsPlayed;
    if (played === undefined) throw new Error('no sound is recorded');
    return [...played];
  });
  return keys.map(soundOf);
}

/** The main menu the boot stands on, every sound played from then on recorded. */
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

/** The Sound window opened through Settings, from the main menu standing unless the menu's button is given. */
async function soundOpened(
  page: Page,
  settings: 'main-menu-settings' | 'menu-settings' = 'main-menu-settings',
): Promise<void> {
  await opened(page, settings, 'settings');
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

/** Every piece of every playlist, the meta's among them, once. */
const PIECES: readonly Piece[] = [
  ...new Set([...META_PLAYLIST, ...Object.values(PLAYLISTS).flat()]),
];

/** The piece of a playlist an address fetches, and nothing for any other address. */
function pieceAt(url: string): Piece | undefined {
  const { pathname } = new URL(url);
  return PIECES.find(({ file }) => pathname.endsWith(`/assets/${file}`));
}

/**
 * The pieces of the playlists the page asks for from now on, each once, in the order first asked for,
 * and those of them a playlist holds; those the server answered, and those it refused.
 */
function piecesAsked(page: Page): {
  asked: Piece[];
  of: (playlist: Playlist) => Piece[];
  answered: Set<Piece>;
  refused: Piece[];
} {
  const asked: Piece[] = [];
  const seen = {
    asked,
    of: (playlist: Playlist) => asked.filter((piece) => playlist.includes(piece)),
    answered: new Set<Piece>(),
    refused: [] as Piece[],
  };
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

test('a window the main menu raises on its own is heard as a window coming alone and the back key on it as a window going; a press on a button inside it is heard as the press and one on a row of Graphics as the switch; a press on a greyed button and a press dragged off its button are heard as nothing', async ({
  page,
}) => {
  const problems = watch(page);
  await readNames(page);
  await plantCampaign(page, learnedCampaign());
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
  expect(await soundsPlayed(page)).toEqual(['window-coming']);
  await page.keyboard.press('Escape');
  await expect.poll(() => standing(page, 'settings')).toBe(false);
  await rested(page);
  expect(await soundsPlayed(page)).toEqual(['window-coming', 'window-going']);

  await opened(page, 'main-menu-settings', 'settings');
  await opened(page, 'settings-graphics', 'graphics');
  await click(page, 'graphics-animation-speed');
  await expect
    .poll(() => soundsPlayed(page))
    .toEqual(['window-coming', 'window-going', 'window-coming', 'press', 'switch']);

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
  expect(await soundsPlayed(page)).toEqual(['window-coming', 'press']);
  await page.mouse.up();
  await expect.poll(() => soundsPlayed(page)).toEqual(['window-coming', 'press', 'switch']);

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
  expect(await soundsPlayed(page)).toEqual(['window-coming', 'press', 'switch']);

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
  await expect.poll(() => soundsPlayed(page)).toEqual(['window-coming', 'press', 'switch']);

  await rested(page);
  const turned = (setting: Switched): string => onOffRead(!switchedOf(setting, null));
  for (const setting of ['mute-in-background', 'streamer-mode'] as const) {
    await click(page, ROWS[setting]);
    await expect.poll(() => textOf(page, `${ROWS[setting]}-label`)).toBe(turned(setting));
  }
  expect(await soundsPlayed(page)).toEqual([
    'window-coming',
    'press',
    'switch',
    'switch',
    'switch',
  ]);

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

/** The last age of the catalogue that holds a playlist, its playlist, and a campaign that reaches it. */
function lastAgeWithAPlaylist(): { playlist: Playlist; campaign: Campaign } {
  const age = Object.keys(CATALOGUE.ages)
    .filter((each) => playlistOf(each).length > 0)
    .at(-1);
  if (age === undefined) throw new Error('no age of the catalogue holds a playlist');
  const campaign = learnedWithNeeds(
    CATALOGUE,
    tutoredCampaign(),
    technologiesReaching(CATALOGUE, age),
  );
  return { playlist: playlistOf(age), campaign };
}

test('the main menu a boot stands on asks for one piece of the meta’s playlist and none of an age’s, and the campaign, the launch and the collection screen opened from it ask for no other, the music whole from the first press and never silent between them; a chronicle launched from there asks for one piece of its age’s playlist, the meta’s music falling silent before it rises whole and never heard with it; left for the main menu, the meta’s music rises whole on another of its pieces; and the chronicle opened next, Streamer mode turned on meanwhile, asks for another piece of its age’s that no video may be claimed for', async ({
  page,
}) => {
  const problems = watch(page);
  const { playlist, campaign } = lastAgeWithAPlaylist();
  const pieces = piecesAsked(page);
  const { asked } = pieces;
  /** Every piece asked for waited for until the server answers it, and none refused. */
  const answered = async (): Promise<void> => {
    await expect.poll(() => asked.every((piece) => pieces.answered.has(piece))).toBe(true);
    expect(pieces.refused).toEqual([]);
  };
  await watchMusic(page);
  await readNames(page);
  await plantCampaign(page, campaign);

  await page.goto('/');
  await mainMenuShown(page);
  await expect.poll(() => asked.length).toBe(1);
  expect(META_PLAYLIST).toContain(asked[0]);
  await answered();

  await click(page, 'main-menu-campaign');
  await screenOpened(page, 'campaign');
  await expect.poll(() => musicStood(page)).toEqual(['whole']);
  await fromNavbar(page, 'launch');
  await fromNavbar(page, 'collection');
  await fromNavbar(page, 'launch');
  expect(asked).toHaveLength(1);
  expect(await musicStood(page)).toEqual(['whole']);

  await launchedFromScreen(page);
  await expect.poll(() => pieces.of(playlist).length).toBe(1);
  await answered();
  await expect.poll(() => musicStood(page)).toEqual(['whole', 'silent', 'whole']);
  await expect.poll(() => standing(page, 'capstone')).toBe(true);
  await capstoneClosed(page);
  await opened(page, 'menu-button', 'menu');
  await click(page, 'menu-main-menu');
  await mainMenuShown(page);
  await expect.poll(() => pieces.of(META_PLAYLIST).length).toBe(2);
  await answered();
  await expect
    .poll(() => musicStood(page))
    .toEqual(['whole', 'silent', 'whole', 'silent', 'whole']);
  expect(pieces.of(playlist)).toHaveLength(1);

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
  await expect.poll(() => pieces.of(playlist).length).toBe(2);
  expect(pieces.of(playlist)[1].claimed).toBe(false);
  await answered();
  expect(await piecesTogether(page)).toBe(false);

  expect(problems).toEqual([]);
});

test('under Streamer mode the main menu a boot stands on asks for no piece of the meta’s that a video may be claimed for, and neither does the meta’s music rising again as a chronicle is left', async ({
  page,
}) => {
  const problems = watch(page);
  const { campaign } = lastAgeWithAPlaylist();
  const pieces = piecesAsked(page);
  const claimed = (): Piece[] => pieces.of(META_PLAYLIST).filter((piece) => piece.claimed);
  await plantEntry(page, SOUND_ENTRIES['streamer-mode'], serialiseSwitch(true));
  await watchMusic(page);

  await mainMenuOver(page, launchedAs(1, campaign), campaign);
  await expect.poll(() => pieces.of(META_PLAYLIST).length).toBe(1);
  expect(claimed()).toEqual([]);

  await pressContinue(page);
  await expect.poll(() => standing(page, 'capstone')).toBe(true);
  await rested(page);
  await capstoneClosed(page);
  await opened(page, 'menu-button', 'menu');
  await click(page, 'menu-main-menu');
  await mainMenuShown(page);
  await expect.poll(() => musicStood(page)).toEqual(['whole', 'silent', 'whole']);
  expect(claimed()).toEqual([]);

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
  expect(await soundsPlayed(page)).toEqual(['near-blow', 'unit-killed']);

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

/**
 * What the press that raised the stages is heard as, with them: the press, a yield to each tile
 * yielding to the player, what else of them is heard, the turn's banner, then a card to each card
 * drawn, the shuffle where it falls among them, and the deal they end on.
 */
function pressAndStagesHeard(stages: readonly Stage[], ...between: SoundName[]): string[] {
  const opening = [...walked(stages)].flatMap((stage): SoundName[] => {
    if (stage.kind === 'group') return stage.name === 'turn' ? ['turn-banner-landed'] : [];
    if (stage.name === 'shuffled') return ['discard-pile-shuffled'];
    if (stage.name !== 'drawn') return [];
    const drawn = stage.chronicle.hand.length - stage.before.hand.length;
    return Array.from({ length: drawn }, () => 'card-drawn');
  });
  const yields = raisedBy(stages).map((): SoundName => 'tile-yielded');
  const deal: SoundName[] = dealWaiting(outcome(stages)) ? ['deal-rising'] : [];
  return ['press', ...yields, ...between, ...opening, ...deal];
}

/** What the end of turn on the chronicle is heard as, `between` what it holds beyond what every one does. */
function endHeard(chronicle: Chronicle, ...between: SoundName[]): string[] {
  return pressAndStagesHeard(apply(CATALOGUE, chronicle, { type: 'end-turn' }), ...between);
}

test('an end of turn that captures a camp in sight and kills a unit out of sight is heard as its press, its yields, the capture alone, then the deal it stops on', async ({
  page,
}) => {
  const problems = watch(page);
  const { chronicle, campaign } = capturedBesideAKillInFog();

  await openedRecorded(page, chronicle, campaign);
  await stoppedTurn(page);
  await restedOnDeal(page);
  expect(await soundsPlayed(page)).toEqual(endHeard(chronicle, 'capture'));

  expect(problems).toEqual([]);
});

/** The card at that place in the hand dragged out, aimed, played by a left click on the tile, and played out. */
async function playedOnTile(page: Page, index: number, tile: TileCoords): Promise<void> {
  await dragOut(page, index);
  await aimed(page);
  await click(page, `tile-${tileKey(tile)}`);
  await playedOut(page);
}

test('the settle played is heard as the city settled alone, and a settle card’s unit entering after it as a unit entering', async ({
  page,
}) => {
  const problems = watch(page);
  const opened = launchedAs(1);
  const tile = settleTile(opened);
  const scout = idsOf(playedOn(opened, 0, tile).hand).indexOf(FIRST_SCOUT);

  await openedRecorded(page, opened);
  await playedOnTile(page, 0, tile);
  expect(await soundsPlayed(page)).toEqual(['settle-stamp']);
  await playedOnTile(page, scout, tile);
  expect(await soundsPlayed(page)).toEqual(['settle-stamp', 'unit-entered']);

  expect(problems).toEqual([]);
});

async function heardOnceStamped(
  page: Page,
  paid: Paid,
  campaign: Campaign,
  mark: string,
): Promise<string[]> {
  const at = await aimedOnHeldClock(page, paid, campaign);
  await recordSounds(page);
  await page.mouse.click(at.x, at.y);
  await framesUntil(page, namedStanding, 'the stamp', mark);
  await clockAhead(page, BUILT_FLOURISH_LATE / 2);
  expect(await soundsPlayed(page)).toEqual([]);

  await page.clock.resume();
  await playedOut(page);
  return soundsPlayed(page);
}

test('a building card played through a worker is heard as a building built, not before its stamp lands', async ({
  page,
}) => {
  const problems = watch(page);
  const { card } = BUILT;
  const campaign = campaignWith([card]);
  const paid = admittedBeside(card, campaign);

  const mark = `building-pieces-${tileKey(paid.tile)}`;
  expect(await heardOnceStamped(page, paid, campaign, mark)).toEqual(['building-stamp']);

  expect(problems).toEqual([]);
});

test('an improvement card played through a worker is heard as an improvement placed, not before its stamp lands', async ({
  page,
}) => {
  const problems = watch(page);
  const campaign = campaignWith([TRAPPING]);
  const paid = paidOnDeer(TRAPPING, [], campaign);

  const mark = `improvement-${TRAPPING}-${tileKey(paid.tile)}`;
  expect(await heardOnceStamped(page, paid, campaign, mark)).toEqual(['improvement-stamp']);

  expect(problems).toEqual([]);
});

test('a press on culture that brings city mode is heard as city mode coming alone, and the claim made there as a tile entering the border alone', async ({
  page,
}) => {
  const problems = watch(page);
  const paid = charted(CATALOGUE, cultureGained(settledOn(1)));
  const tile = firstClaim(paid);
  onDesignedSpeed(page);

  await clockHeldOn(page, tile, paid);
  await recordSounds(page);
  await claimedOnScreen(page, tile);
  await framesUntil(page, flourishing, 'the flourish');
  await framesUntil(page, noFlourish, 'the flourish ending');
  expect(await soundsPlayed(page)).toEqual(['city-mode-coming', 'tile-taken']);

  expect(problems).toEqual([]);
});

test('a press on a core reading and one on the yield overlay button are each heard as the switch', async ({
  page,
}) => {
  const problems = watch(page);

  await openedRecorded(page, settledOn(1));
  await click(page, 'reading-food');
  await expect.poll(() => latched(page)).toEqual(['food']);
  expect(await newlyPlayed(page)).toEqual(['switch']);

  await click(page, 'yield-overlay-button');
  await expect.poll(() => latched(page)).toEqual([]);
  expect(await newlyPlayed(page)).toEqual(['switch']);

  expect(problems).toEqual([]);
});

/**
 * The first seed's turn 1 with the first unit card of the deck in the hand and paid for, one
 * population arrived idle to make its unit of; and where the card lies.
 */
function unitCardPaid(): { chronicle: Chronicle; index: number } {
  const card = civilizationOpened().cards.find((id) => cardOf(CATALOGUE, id).kind === 'unit');
  if (card === undefined) throw new Error('the civilization’s deck holds no unit card');
  const { chronicle, index } = paidInHand(card, tutoredCampaign());
  return { chronicle: arrived(chronicle, 'player').chronicle, index };
}

test('a unit card let go is heard as a unit entering alone, and not as the population it is made of', async ({
  page,
}) => {
  const problems = watch(page);
  const { chronicle, index } = unitCardPaid();
  const played = playedAtNothing(chronicle, index);
  expect(played.population).toBe(chronicle.population - 1);

  await openedRecorded(page, chronicle);
  await dragOut(page, index);
  expect(await chronicleOf(page)).toEqual(played);
  expect(await soundsPlayed(page)).toEqual(['unit-entered']);

  expect(problems).toEqual([]);
});

test('an end of turn that grows the player’s city is heard as its press, its yields, a population arriving, its banner and its cards', async ({
  page,
}) => {
  const problems = watch(page);
  const growing = beforeTheGrowth();

  await openedRecorded(page, growing);
  await stoppedTurn(page);
  expect(await soundsPlayed(page)).toEqual(endHeard(growing, 'population-arrived'));

  expect(problems).toEqual([]);
});

test('an end of turn whose strike kills a population of the player’s is heard as its press, its yields, a population killed, its banner and its cards', async ({
  page,
}) => {
  const problems = watch(page);
  const struck = hungry();
  expect(endedTurn(struck).population).toBe(struck.population - 1);

  await openedRecorded(page, struck);
  await stoppedTurn(page);
  expect(await soundsPlayed(page)).toEqual(endHeard(struck, 'population-killed'));

  expect(problems).toEqual([]);
});

/**
 * The stages an end of turn may be heard by, by name, those `pressAndStagesHeard` reads left out: its
 * yields, its banner, its shuffle, its cards and its deal.
 */
const HEARD = ['held', 'retiled', 'killed', 'population', 'enter', 'attack', 'capture'];

/** Those of the stages, inside their groups too, that `HEARD` names. */
function heardAmong(stages: readonly Stage[]): Stage[] {
  return [...walked(stages)].filter(({ name }) => HEARD.includes(name));
}

/**
 * The tile a unit of the neutral's enters on as the turn ends, where all of `HEARD` that end of turn
 * holds is the neutral's city growing in sight and that population made the unit, entering in sight.
 */
function neutralGrowingIntoAUnit(chronicle: Chronicle): TileCoords | undefined {
  const stages = apply(CATALOGUE, chronicle, { type: 'end-turn' });
  const [grows, made, enters, ...others] = heardAmong(stages);
  if (grows?.name !== 'population' || made?.name !== 'population' || others.length > 0) {
    return undefined;
  }
  if (enters?.kind !== 'change' || enters.name !== 'enter') return undefined;
  const { neutral } = grows.before;
  if (neutral?.city === undefined || !seenAt(grows, neutral.city)) return undefined;
  if (grows.chronicle.neutral?.population !== neutral.population + 1) return undefined;
  const entered = unitAt(enters.chronicle.units, enters.tile);
  return entered?.faction === 'neutral' && seenAt(enters, enters.tile) ? enters.tile : undefined;
}

/**
 * `besideTheNeutralCity`'s chronicle, its turns ended up to the one, by turn 12, whose end
 * `neutralGrowingIntoAUnit` answers; and the tile the unit enters on.
 */
function beforeTheNeutralEnters(): { chronicle: Chronicle; tile: TileCoords } {
  let { chronicle } = besideTheNeutralCity();
  while (chronicle.turn <= 12 && chronicle.ending === undefined) {
    const tile = neutralGrowingIntoAUnit(chronicle);
    if (tile !== undefined) return { chronicle, tile };
    chronicle = endedTurn(chronicle);
  }
  throw new Error('seed 1 grows the neutral’s city into a unit in sight on no turn by turn 12');
}

test('an end of turn that grows the neutral’s city in sight and makes a unit of the population is heard as its press, the player’s yields, the population arriving, its banner and its cards, the neutral’s yields and the unit entering in sight heard as nothing', async ({
  page,
}) => {
  const problems = watch(page);
  const { chronicle, tile } = beforeTheNeutralEnters();

  await openedRecorded(page, chronicle, neutralCampaign());
  await stoppedTurn(page);
  expect(await standing(page, `unit-${tileKey(tile)}`)).toBe(true);
  expect(await soundsPlayed(page)).toEqual(endHeard(chronicle, 'population-arrived'));

  expect(problems).toEqual([]);
});

/**
 * The first seed's chronicle whose end of turn holds no stage of `HEARD` and no deal, three tiles
 * yielding and the hand drawn in that many parts, a shuffle between two: its turn 1, settled bare, a
 * population arrived and a tile claimed for it twice, its turns ended up to that one, by turn 6.
 */
function beforeAPlainEnd(parts: 1 | 2): Chronicle {
  return firstSeed(`draws in ${parts} as a turn ends on nothing else heard`, (seed) => {
    let chronicle = settledOn(seed);
    for (let claims = 0; claims < 2; claims++) {
      const peopled = arrived(chronicle, 'player').chronicle;
      const claimed = claimedAt(peopled, firstClaim(peopled));
      if (claimed === undefined) return undefined;
      chronicle = claimed;
    }
    while (chronicle.turn <= 6 && chronicle.ending === undefined) {
      const stages = apply(CATALOGUE, chronicle, { type: 'end-turn' });
      const drawn = [...walked(stages)].filter(({ name }) => name === 'drawn').length;
      const plain = heardAmong(stages).length === 0 && !dealWaiting(outcome(stages));
      if (raisedBy(stages).length === 3 && drawn === parts && plain) return chronicle;
      chronicle = endedTurn(chronicle);
    }
    return undefined;
  });
}

test('an end of turn with no shuffle is heard as its press, a yield to each tile that yields, its banner, then a card to each card drawn', async ({
  page,
}) => {
  const problems = watch(page);
  const ending = beforeAPlainEnd(1);

  await openedRecorded(page, ending);
  await stoppedTurn(page);
  expect(await soundsPlayed(page)).toEqual(endHeard(ending));

  expect(problems).toEqual([]);
});

test('an end of turn whose draw pile runs short is heard with the shuffle between the cards drawn before it and those drawn after', async ({
  page,
}) => {
  const problems = watch(page);
  const ending = beforeAPlainEnd(2);

  await openedRecorded(page, ending);
  await stoppedTurn(page);
  expect(await soundsPlayed(page)).toEqual(endHeard(ending));

  expect(problems).toEqual([]);
});

test('a card that makes a tile yield is heard as that tile yielding alone', async ({ page }) => {
  const problems = watch(page);
  const { stepped, tile } = gatherStep();

  await openedRecorded(page, stepped);
  await playedOnTile(page, idsOf(stepped.hand).indexOf(GATHER), tile);
  expect(await chronicleOf(page)).toEqual(outcome(gatheredOn(stepped, tile)));
  expect(await soundsPlayed(page)).toEqual(['tile-yielded']);

  expect(problems).toEqual([]);
});

/** The sounds played since they were last asked for here, as `soundOf` answers each, once the screen has reacted. */
async function newlyPlayed(page: Page): Promise<string[]> {
  await reacted(page);
  const keys = await page.evaluate(() => window.soundsPlayed?.splice(0));
  if (keys === undefined) throw new Error('no sound is recorded');
  return keys.map(soundOf);
}

/** A left click on the scrim, beside every window and every card shown large. */
async function pressedBeside(page: Page): Promise<void> {
  const at = await besideTheCards(page);
  await page.mouse.click(at.x, at.y);
}

test('over the chronicle screen the Menu button and the back key are each heard as a window coming alone, a step into Credits and its Back as two presses, a step back by the back key as nothing, the back key and a press beside the menu each as a window going, and Main menu as its press alone', async ({
  page,
}) => {
  const problems = watch(page);

  await openedRecorded(page, settledOn(1));
  await opened(page, 'menu-button', 'menu');
  expect(await newlyPlayed(page)).toEqual(['window-coming']);
  await opened(page, 'menu-credits', 'credits');
  await opened(page, 'credits-back', 'menu');
  expect(await newlyPlayed(page)).toEqual(['press', 'press']);
  await page.keyboard.press('Escape');
  await expect.poll(() => standing(page, 'menu')).toBe(false);
  expect(await newlyPlayed(page)).toEqual(['window-going']);

  await page.keyboard.press('Escape');
  await expect.poll(() => standing(page, 'menu')).toBe(true);
  expect(await newlyPlayed(page)).toEqual(['window-coming']);
  await pressedBeside(page);
  await expect.poll(() => standing(page, 'menu')).toBe(false);
  expect(await newlyPlayed(page)).toEqual(['window-going']);

  await opened(page, 'menu-button', 'menu');
  await opened(page, 'menu-settings', 'settings');
  expect(await newlyPlayed(page)).toEqual(['window-coming', 'press']);
  await page.keyboard.press('Escape');
  await expect.poll(() => standing(page, 'menu')).toBe(true);
  expect(await newlyPlayed(page)).toEqual([]);

  await click(page, 'menu-main-menu');
  await mainMenuShown(page);
  expect(await newlyPlayed(page)).toEqual(['press']);

  expect(problems).toEqual([]);
});

test('a move that declares war is heard as a window coming alone, the warning’s Back as a window going alone, and the warning gone through as its press, then war declared’s stinger alone, the music silent under it and whole again after it', async ({
  page,
}) => {
  const problems = watch(page);
  const warning = 'move-warning';
  const { chronicle, move, from } = besideTheNeutralCity();
  await watchMusic(page);

  await openedRecorded(page, chronicle, neutralCampaign());
  await broughtIn(page, move.tile);
  await unitSelectedOn(page, from);
  await warnedAt(page, move.tile, warning);
  expect(await newlyPlayed(page)).toEqual(['window-coming']);
  await click(page, `${warning}-back`);
  await expect.poll(() => standing(page, warning)).toBe(false);
  expect(await newlyPlayed(page)).toEqual(['window-going']);

  await warnedAt(page, move.tile, warning);
  expect(await newlyPlayed(page)).toEqual(['window-coming']);
  await expect.poll(() => musicStood(page)).toEqual(['whole']);
  await click(page, `${warning}-through`);
  await playedOut(page);
  expect(await chronicleOf(page)).toEqual(outcome(apply(CATALOGUE, chronicle, move)));
  expect(await newlyPlayed(page)).toEqual(['press', stingerFor(chronicle, 'war-declared')]);
  await expect.poll(() => musicStood(page)).toEqual(['whole', 'silent', 'whole']);

  expect(problems).toEqual([]);
});

test('a press on a pile is heard as a window coming alone, a right click on a card of its browse and one on a name of that card each as a card shown large, and the back key three times as a card, a card, then a window going', async ({
  page,
}) => {
  const problems = watch(page);
  const { holding, naming, named, name } = namingInDrawPile();
  const at = pileStacks(holding.drawPile).findIndex(({ card }) => card.id === naming);

  await openedRecorded(page, holding);
  await opened(page, 'draw-pile', 'browse');
  expect(await newlyPlayed(page)).toEqual(['window-coming']);

  const card = await windowOnScreen(page, `browse-card-${at}`);
  await page.mouse.click(card.x, card.y, { button: 'right' });
  await expect.poll(() => cardOnFace(page, 'inspection')).toBe(naming);
  expect(await newlyPlayed(page)).toEqual(['card-shown-large']);
  const lying = await nameOnScreen(page, 'inspection', name);
  await page.mouse.click(lying.x, lying.y, { button: 'right' });
  await expect.poll(() => cardOnFace(page, 'inspection')).toBe(named);
  expect(await newlyPlayed(page)).toEqual(['card-shown-large']);

  await page.keyboard.press('Escape');
  await expect.poll(() => cardOnFace(page, 'inspection')).toBe(naming);
  expect(await newlyPlayed(page)).toEqual(['card-shown-large']);
  await page.keyboard.press('Escape');
  await expect.poll(() => standing(page, 'inspection')).toBe(false);
  expect(await newlyPlayed(page)).toEqual(['card-shown-large']);
  await page.keyboard.press('Escape');
  await expect.poll(() => standing(page, 'browse')).toBe(false);
  expect(await newlyPlayed(page)).toEqual(['window-going']);

  expect(problems).toEqual([]);
});

test('a right click on a card of the hand is heard as a card shown large, and a press beside it as the same sound', async ({
  page,
}) => {
  const problems = watch(page);

  await openedRecorded(page, settledOn(1));
  const card = await onScreen(page, 'hand-0');
  await page.mouse.click(card.x, card.y, { button: 'right' });
  await expect.poll(() => standing(page, 'inspection')).toBe(true);
  expect(await newlyPlayed(page)).toEqual(['card-shown-large']);
  await pressedBeside(page);
  await expect.poll(() => standing(page, 'inspection')).toBe(false);
  expect(await newlyPlayed(page)).toEqual(['card-shown-large']);

  expect(problems).toEqual([]);
});

test('on the launch screen a civilization’s browse is heard as a window coming, and a press beside it as a window going', async ({
  page,
}) => {
  const problems = watch(page);

  await openLaunch(page);
  await recordSounds(page);
  await civilizationBrowsed(page);
  expect(await newlyPlayed(page)).toEqual(['window-coming']);
  await pressedBeside(page);
  await expect.poll(() => standing(page, 'civilization-browse')).toBe(false);
  expect(await newlyPlayed(page)).toEqual(['window-going']);

  expect(problems).toEqual([]);
});

test('the window a refused save raises as the game opens, nothing pressed yet, is heard as nothing, and its Back as a window going alone', async ({
  page,
}) => {
  const problems = watch(page);
  await readNames(page);
  await refuseStorage(page);
  await page.addInitScript(recorded);

  await page.goto('/');
  await mainMenuShown(page);
  expect(await standing(page, 'refused-save')).toBe(true);
  expect(await newlyPlayed(page)).toEqual([]);
  await click(page, 'refused-save-back');
  await expect.poll(() => standing(page, 'refused-save')).toBe(false);
  expect(await newlyPlayed(page)).toEqual(['window-going']);

  expect(problems).toEqual([]);
});

test('Continue on the main menu onto a chronicle at war, past its settle phase, is heard as its press, then the capstone’s window coming, and a press on that window as a window going, no stinger heard', async ({
  page,
}) => {
  const problems = watch(page);
  const { chronicle, move } = besideTheNeutralCity();
  const atWar = outcome(apply(CATALOGUE, chronicle, move));
  expect(atWar.relations).toBe('hostile');

  await mainMenuOver(page, atWar, neutralCampaign());
  await recordSounds(page);
  await pressContinue(page);
  await expect.poll(() => standing(page, 'capstone')).toBe(true);
  expect(await newlyPlayed(page)).toEqual(['press', 'window-coming']);
  await capstoneClosed(page);
  expect(await newlyPlayed(page)).toEqual(['window-going']);

  expect(problems).toEqual([]);
});

test('a chronicle the address opens with nothing pressed is heard as nothing, its window’s closing by Escape too, then and after; opened again and closed by a press, as a window going alone', async ({
  page,
}) => {
  const problems = watch(page);
  await page.addInitScript(recorded);

  await openedOnCapstone(page, settledOn(1));
  await page.keyboard.press('Escape');
  await expect.poll(() => standing(page, 'capstone')).toBe(false);
  expect(await newlyPlayed(page)).toEqual([]);
  await opened(page, 'menu-button', 'menu');
  expect(await newlyPlayed(page)).toEqual(['window-coming']);

  await continued(page);
  await expect.poll(() => standing(page, 'capstone')).toBe(true);
  expect(await newlyPlayed(page)).toEqual([]);
  await capstoneClosed(page);
  expect(await newlyPlayed(page)).toEqual(['window-going']);

  expect(problems).toEqual([]);
});

test('the capstone’s window a chronicle opens on, closed onto a deal that waits, is heard as the deal alone', async ({
  page,
}) => {
  const problems = watch(page);

  await openedOnCapstone(page, firstDealtAlone('lean-season'));
  await recordSounds(page);
  await capstoneClosed(page);
  await restedOnDeal(page);
  expect(await newlyPlayed(page)).toEqual(['deal-rising']);

  expect(problems).toEqual([]);
});

test('a left click and a right click on the capstone’s row of the ledger are each heard as a window coming alone, and the back key and a press beside it each as a window going', async ({
  page,
}) => {
  const problems = watch(page);
  const closings = {
    left: () => page.keyboard.press('Escape'),
    right: () => pressedBeside(page),
  };

  await openedRecorded(page, settledOn(1));
  for (const button of ['left', 'right'] as const) {
    const row = await onScreen(page, 'pinned-capstone-name');
    await page.mouse.click(row.x, row.y, { button });
    await expect.poll(() => standing(page, 'capstone')).toBe(true);
    await rested(page);
    expect(await newlyPlayed(page)).toEqual(['window-coming']);
    await closings[button]();
    await expect.poll(() => standing(page, 'capstone')).toBe(false);
    expect(await newlyPlayed(page)).toEqual(['window-going']);
  }

  expect(problems).toEqual([]);
});

/**
 * The first seed's turn, settled bare, whose end deals an event and holds no stage of `HEARD`, one of
 * the event's answers refused by the rules and another killing a population; and the places of the two.
 */
function beforeAKillingAnswer(): { before: Chronicle; refusedAt: number; killingAt: number } {
  return firstSeed('deals an answer refused beside one that kills a population', (seed) => {
    const before = beforeTheDeal(settledOn(seed));
    const stages = apply(CATALOGUE, before, { type: 'end-turn' });
    const dealt = outcome(stages);
    if (!dealWaiting(dealt) || heardAmong(stages).length > 0) return undefined;
    const taken = offeredOn(dealt).map((_, at) => apply(CATALOGUE, dealt, { type: 'take', at }));
    const refusedAt = taken.findIndex((left) => left.some(({ name }) => name === 'refused'));
    const killingAt = taken.findIndex((left) => outcome(left).population < dealt.population);
    return refusedAt < 0 || killingAt < 0 ? undefined : { before, refusedAt, killingAt };
  });
}

test('an end of turn that deals an event is heard as the end of turn it is, then the deal; an answer the rules refuse as nothing, and one that kills a population as its press, then the population killed', async ({
  page,
}) => {
  const problems = watch(page);
  const { before, refusedAt, killingAt } = beforeAKillingAnswer();

  await openedRecorded(page, before);
  await stoppedTurn(page);
  await restedOnDeal(page);
  expect(await newlyPlayed(page)).toEqual(endHeard(before));

  await click(page, `deal-card-${refusedAt}`);
  await expect.poll(async () => (await refusalLines(page)) ?? []).not.toEqual([]);
  expect(await newlyPlayed(page)).toEqual([]);

  await take(page, killingAt);
  expect(await newlyPlayed(page)).toEqual(['press', 'population-killed']);

  expect(problems).toEqual([]);
});

test('a chronicle abandoned while an end of turn that leads to a deal plays is heard as the warning’s press, then a defeat’s stinger, the deal as nothing', async ({
  page,
}) => {
  const problems = watch(page);
  const before = beforeTheDeal(settledOn(1));
  expect(dealWaiting(outcome(apply(CATALOGUE, before, { type: 'end-turn' })))).toBe(true);
  await page.addInitScript(recorded);

  await endedOnHeldClock(page, before);
  await click(page, 'menu-button');
  await framesUntil(page, namedStanding, 'the menu', 'menu', FRAME);
  await clockAhead(page, FRAME);
  await click(page, 'menu-abandon');
  await framesUntil(page, namedStanding, 'the warning', 'abandon-warning', FRAME);
  await clockAhead(page, FRAME);
  expect(await playing(page)).toBe(true);
  const heard = await soundsPlayed(page);
  await click(page, 'abandon-warning-through');
  await page.clock.resume();
  await expect.poll(() => defeatShown(page)).toBe(true);
  expect(await soundsPlayed(page)).toEqual([...heard, 'press', stingerFor(before, 'defeat')]);

  expect(problems).toEqual([]);
});

/** Seed 1's turn 1, settled bare, two of the age's camps built beside the city, a warrior of the player's on each. */
function besideTwoCamps(): Chronicle {
  let chronicle = settledOn(1);
  for (let camps = 0; camps < 2; camps++) {
    const camped = campBuiltBeside(chronicle, (tile) => ({
      type: WARRIOR,
      faction: 'player',
      tile,
    }));
    if (camped === undefined) throw new Error('no tile beside the city takes the camp');
    ({ chronicle } = camped);
  }
  return chronicle;
}

test('with two camps captured by one end of turn, the reward taken that brings the second deal at once is heard as that deal alone, and the last one as its press, then the turn it opens', async ({
  page,
}) => {
  const problems = watch(page);
  const chronicle = besideTwoCamps();
  const first = outcome(apply(CATALOGUE, chronicle, { type: 'end-turn' }));
  expect(first.deals).toHaveLength(2);
  const second = outcome(apply(CATALOGUE, first, { type: 'take', at: 0 }));

  await openedRecorded(page, chronicle);
  await stoppedTurn(page);
  await restedOnDeal(page);
  expect(await newlyPlayed(page)).toEqual(endHeard(chronicle, 'capture', 'capture'));

  await take(page, 0);
  expect(await chronicleOf(page)).toEqual(second);
  expect(await newlyPlayed(page)).toEqual(['deal-rising']);

  await take(page, 0);
  const last = apply(CATALOGUE, second, { type: 'take', at: 0 });
  expect(await newlyPlayed(page)).toEqual(pressAndStagesHeard(last));

  expect(problems).toEqual([]);
});

/**
 * The first seed's open turn before its capstone lands, whose end of turn holds no stage of `HEARD`
 * and no deal.
 */
function beforeAPlainLanding(): Chronicle {
  return beforeTheLanding('lands its capstone on nothing else heard', (before, landed) => {
    const stages = apply(CATALOGUE, before, { type: 'end-turn' });
    return heardAmong(stages).length === 0 && !dealWaiting(landed) ? before : undefined;
  });
}

test('an end of turn the capstone lands on is heard as the end of turn it is, then the landing’s stinger alone as the window rises, a press on it as it rises as nothing; closed, it is heard as a window going, and its panel reaching the ledger as nothing', async ({
  page,
}) => {
  const problems = watch(page);
  const before = beforeAPlainLanding();
  await page.addInitScript(recorded);

  await endedOnHeldClock(page, before);
  await landingWhole(page);
  // The first window going is the one the chronicle opened on.
  const landed = ['window-going', ...endHeard(before), stingerFor(before, 'capstone-landed')];
  expect(await soundsPlayed(page)).toEqual(landed);

  await click(page, 'capstone-card-0');
  await page.clock.resume();
  await playedOut(page);
  expect(await standing(page, 'capstone')).toBe(false);
  expect(await soundsPlayed(page)).toEqual([...landed, 'window-going']);

  expect(problems).toEqual([]);
});

test('the window of a landing let go of under the turn’s banner stands with nothing more heard, and closed is heard as a window going', async ({
  page,
}) => {
  const problems = watch(page);
  await page.addInitScript(recorded);

  await endedOnHeldClock(page, beforeAPlainLanding());
  await framesUntil(page, namedStanding, 'the turn’s banner', 'turn-banner');
  const heard = await soundsPlayed(page);
  await page.setViewportSize(WIDE);
  await page.clock.resume();
  await playedOut(page);
  await page.waitForFunction(windowWhole, 'capstone');
  expect(await soundsPlayed(page)).toEqual(heard);

  await click(page, 'capstone-card-0');
  await expect.poll(() => standing(page, 'capstone')).toBe(false);
  await reacted(page);
  expect(await soundsPlayed(page)).toEqual([...heard, 'window-going']);

  expect(problems).toEqual([]);
});

/** What ending the settle phase on the chronicle is heard as, its stinger between its press and the turn it opens. */
function settlePhaseEndHeard(settling: Chronicle): string[] {
  return endHeard(settling, stingerFor(settling, 'settle-phase-ended'));
}

test('the settle phase ended is heard as its press, then its stinger, then the turn it opens', async ({
  page,
}) => {
  const problems = watch(page);
  const settling = settlingOn(1);

  await openedRecorded(page, settling);
  await stoppedTurn(page);
  expect(await newlyPlayed(page)).toEqual(settlePhaseEndHeard(settling));

  expect(problems).toEqual([]);
});

for (const { silenced, reads, kept } of [
  { silenced: 'music', reads: 'Music at 0%', kept: 'its sound effects' },
  { silenced: 'sound-effects', reads: 'Sound effects at 0%', kept: 'its stinger' },
] as const) {
  test(`with ${reads} the settle phase ended is heard as ${kept} alone`, async ({ page }) => {
    const problems = watch(page);
    const settling = settlingOn(1);
    const stinger = stingerFor(settling, 'settle-phase-ended');
    const heard = settlePhaseEndHeard(settling).filter(
      (sound) => (sound === stinger) === (silenced === 'sound-effects'),
    );
    await plantEntry(page, SOUND_ENTRIES[silenced], serialiseLoudness(0));

    await openedRecorded(page, settling);
    await stoppedTurn(page);
    expect(await newlyPlayed(page)).toEqual(heard);

    expect(problems).toEqual([]);
  });
}

test('the play that wins a chronicle is heard as what it plays, then a victory’s stinger, then the pinned achievement it reaches, the music silent under it and still silent once it has ended; the campaign screen after it plays the meta’s music whole, which falls silent before the chronicle launched next rises whole', async ({
  page,
}) => {
  const problems = watch(page);
  const { chronicle, index, tile } = landed();
  const stinger = stingerFor(chronicle, 'victory');
  await watchMusic(page);

  await openedRecorded(page, chronicle);
  await expect.poll(() => musicStood(page)).toEqual(['whole']);
  await playedOnTile(page, index, tile);
  await expect.poll(() => victoryShown(page)).toBe(true);
  expect(await newlyPlayed(page)).toEqual(['building-stamp', stinger, 'achievement-reached']);
  const [rung] = SOUNDS[stinger].takes;
  await page.waitForFunction((key) => window.soundsEnded?.includes(key) === true, rung);
  expect(await musicStood(page)).toEqual(['whole', 'silent']);

  await click(page, 'end-chronicle');
  await screenOpened(page, 'campaign');
  await expect.poll(() => musicStood(page)).toEqual(['whole', 'silent', 'whole']);
  await fromNavbar(page, 'launch');
  await launchedFromScreen(page);
  await expect
    .poll(() => musicStood(page))
    .toEqual(['whole', 'silent', 'whole', 'silent', 'whole']);
  expect(await piecesTogether(page)).toBe(false);

  expect(problems).toEqual([]);
});

test('the end of turn that captures the player’s city is heard as the end of turn it is, then a defeat’s stinger, taken down as the chronicle is left', async ({
  page,
}) => {
  const problems = watch(page);
  const standing = beforeTheFall();
  const stinger = stingerFor(standing, 'defeat');

  await openedRecorded(page, standing);
  await stoppedTurn(page);
  await expect.poll(() => defeatShown(page)).toBe(true);
  expect(await newlyPlayed(page)).toEqual(endHeard(standing, 'capture', stinger));

  await click(page, 'end-chronicle');
  // Well inside what its file, left alone, would still have to play.
  await expect
    .poll(() => page.evaluate(() => window.soundsEnded), { timeout: 5000 })
    .toContain(SOUNDS[stinger].takes[0]);

  expect(problems).toEqual([]);
});

test('a chronicle that ends with Music at 0% is silent still once Music is raised over its ending screen; the campaign screen after it plays the meta’s music whole, which falls silent before the chronicle launched next rises whole', async ({
  page,
}) => {
  const problems = watch(page);
  const raised = 100;
  await plantEntry(page, SOUND_ENTRIES.music, serialiseLoudness(0));
  await watchMusic(page, raised);

  await openSaved(page, beforeTheFall());
  await stoppedTurn(page);
  await expect.poll(() => defeatShown(page)).toBe(true);

  await page.keyboard.press('Escape');
  await expect.poll(() => standing(page, 'menu')).toBe(true);
  await rested(page);
  await soundOpened(page, 'menu-settings');
  const slider = await sliderOnScreen(page, ROWS.music);
  await page.mouse.click(Math.round(slider.to), slider.y);
  await reads(page, ROWS.music, raised);
  for (const window of ['sound', 'settings', 'menu']) {
    await page.keyboard.press('Escape');
    await expect.poll(() => standing(page, window)).toBe(false);
  }
  await rested(page);
  expect(await musicStood(page)).toEqual([]);

  await click(page, 'end-chronicle');
  await screenOpened(page, 'campaign');
  await expect.poll(() => musicStood(page)).toEqual(['whole']);
  await fromNavbar(page, 'launch');
  await launchedFromScreen(page);
  await expect.poll(() => musicStood(page)).toEqual(['whole', 'silent', 'whole']);

  expect(problems).toEqual([]);
});

/** What a claim reaching a pinned achievement is heard as, with the press on culture before it. */
const REACHING_CLAIM: readonly SoundName[] = [
  'city-mode-coming',
  'tile-taken',
  'achievement-reached',
];

test('a claim that reaches a pinned achievement is heard as the tile entering the border, then the achievement as its row’s flourish starts', async ({
  page,
}) => {
  const problems = watch(page);
  const campaign = wonCampaign();
  const { paid, reaching } = oneClaimShort(campaign);
  const tile = rightmost(reaching);
  onDesignedSpeed(page);

  await clockHeldOn(page, tile, paid, campaign);
  await recordSounds(page);
  await claimedOnScreen(page, tile);
  await framesUntil(page, rowFlourishing, 'the row’s flourish');
  expect(await soundsPlayed(page)).toEqual(REACHING_CLAIM);
  await page.clock.resume();
  await playedOut(page);
  expect(await newlyPlayed(page)).toEqual(REACHING_CLAIM);

  expect(problems).toEqual([]);
});

test('with the ledger folded, a claim that reaches a pinned achievement is heard as the tile entering the border, then the achievement once its row has come out', async ({
  page,
}) => {
  const problems = watch(page);
  const campaign = wonCampaign();
  const { paid, reaching } = oneClaimShort(campaign);
  const tile = rightmost(reaching);
  onDesignedSpeed(page);

  await clockInstalled(page);
  await openedRecorded(page, paid, campaign);
  await click(page, LEDGER_TAB);
  await expect.poll(() => standing(page, LEDGER_PANEL)).toBe(false);
  await newlyPlayed(page);
  await heldClock(page);
  await claimedOnScreen(page, tile);
  await framesUntil(page, namedStanding, 'the row coming out', `${LEDGER_PANEL}-out`);
  expect(await soundsPlayed(page)).toEqual(REACHING_CLAIM.slice(0, -1));
  await framesUntil(page, rowFlourishing, 'the row’s flourish');
  expect(await soundsPlayed(page)).toEqual(REACHING_CLAIM);

  expect(problems).toEqual([]);
});

/** The achievements the campaign pins that the later chronicle reads reached and the earlier does not. */
function newlyReached(before: Chronicle, after: Chronicle, { pins }: Campaign): string[] {
  return after.achievements
    .filter(({ id, reached }) => {
      const pinned = pins.includes(achievementOf(CATALOGUE, after.age, id).technology);
      return pinned && reached && !before.achievements.some((row) => row.id === id && row.reached);
    })
    .map(({ id }) => id);
}

/**
 * The first seed's chronicle from the campaign, every terrain a worker stands on laid under a worker
 * of the player's two tiles from the city, before the gather that newly reaches two pinned
 * achievements, each before it reaching none, by turn 20; and that gather's tile.
 */
function beforeTwoReached(campaign: Campaign): { chronicle: Chronicle; tile: TileCoords } {
  return firstSeed('reaches two pinned achievements by one gather', (seed) => {
    let chronicle = settledOn(seed, [], campaign);
    const worked = freeGround(chronicle, WORKER, 2);
    const [ground] = chronicle.tiles;
    const terrains = Object.keys(CATALOGUE.terrains).filter((terrain) =>
      standsOnEntering(CATALOGUE, WORKER, { ...ground, terrain }),
    );
    for (const [at, tile] of worked.entries()) {
      const terrain = terrains[at % terrains.length];
      const laid = terraformed(CATALOGUE, chronicle, tile, terrain).chronicle;
      chronicle = unitEntered(laid, { type: WORKER, faction: 'player', tile });
    }
    const gathers = worked.map(() => GATHER);
    while (chronicle.turn < 20) {
      chronicle = endedTurn(withOnTop(chronicle, gathers));
      if (chronicle.ending !== undefined) return undefined;
      for (;;) {
        const index = idsOf(chronicle.hand).indexOf(GATHER);
        const plays = worked
          .filter((tile) => admits(chronicle, index, tile))
          .map((tile) => {
            const after = outcome(gatheredOn(chronicle, tile));
            return { tile, after, reached: newlyReached(chronicle, after, campaign).length };
          });
        const both = plays.find(({ reached }) => reached === 2);
        if (both !== undefined) return { chronicle, tile: both.tile };
        const next = plays.find(({ reached }) => reached === 0);
        if (next === undefined) break;
        chronicle = next.after;
      }
    }
    return undefined;
  });
}

test('two pinned achievements one card reaches at once are heard as one', async ({ page }) => {
  const problems = watch(page);
  const campaign = wonCampaign();
  const { chronicle, tile } = beforeTwoReached(campaign);
  const gathered = gatheredOn(chronicle, tile);
  const yields = raisedBy(gathered).map(() => 'tile-yielded');

  await openedRecorded(page, chronicle, campaign);
  await playedOnTile(page, idsOf(chronicle.hand).indexOf(GATHER), tile);
  const after = await chronicleOf(page);
  expect(after).toEqual(outcome(gathered));
  expect(newlyReached(chronicle, after, campaign)).toHaveLength(2);
  expect(await newlyPlayed(page)).toEqual([...yields, 'achievement-reached']);

  expect(problems).toEqual([]);
});

test('the city key is heard as city mode coming, then as city mode going; the panel’s Close as city mode going alone; and End turn pressed in city mode as the end of turn it is, city mode going heard as nothing', async ({
  page,
}) => {
  const problems = watch(page);
  const ending = beforeAPlainEnd(1);
  const entered = async (): Promise<void> => {
    await page.keyboard.press('c');
    await expect.poll(() => inCityMode(page)).toBe(true);
    expect(await newlyPlayed(page)).toEqual(['city-mode-coming']);
  };

  await openedRecorded(page, ending);
  await entered();
  await page.keyboard.press('c');
  await expect.poll(() => inCityMode(page)).toBe(false);
  expect(await newlyPlayed(page)).toEqual(['city-mode-going']);

  await entered();
  await click(page, 'city-mode-close');
  await expect.poll(() => inCityMode(page)).toBe(false);
  expect(await newlyPlayed(page)).toEqual(['city-mode-going']);

  await entered();
  await stoppedTurn(page);
  await expect.poll(() => inCityMode(page)).toBe(false);
  expect(await newlyPlayed(page)).toEqual(endHeard(ending));

  expect(problems).toEqual([]);
});

test('the city key with no city on the map is heard as nothing', async ({ page }) => {
  const problems = watch(page);

  await openedRecorded(page, launchedAs(1));
  await page.keyboard.press('c');
  expect(await newlyPlayed(page)).toEqual([]);

  expect(problems).toEqual([]);
});

/** In the page: whether a sound has been played since `recordSounds`. */
function soundHeard(): boolean {
  return (window.soundsPlayed?.length ?? 0) > 0;
}

test('with the city’s border out of view the city key is heard as nothing until the map’s pan ends, then as city mode coming; city mode left while the pan runs is heard as nothing', async ({
  page,
}) => {
  const problems = watch(page);
  const chronicle = settledOn(1);
  const city = playerCityTile(chronicle);

  await clockInstalled(page);
  await openedRecorded(page, chronicle);
  const frame = await mapFrame(page);
  await dragOutOfFrame(page, city);
  const away = await tileOnScreen(page, city);
  await heldClock(page);

  await page.keyboard.press('c');
  await begun(page);
  await clockAhead(page, FRAME);
  const panned = await tileOnScreen(page, city);
  expect(panned).not.toEqual(away);
  expect(inside(panned, frame)).toBe(false);
  await page.keyboard.press('c');
  // Longer than any pan: a coming still waiting on this one would be heard.
  await clockAhead(page, 2000);
  expect(await soundsPlayed(page)).toEqual([]);

  await page.keyboard.press('c');
  await framesUntil(page, soundHeard, 'a sound');
  const heardAt = await tileOnScreen(page, city);
  expect(inside(heardAt, frame)).toBe(true);
  await page.clock.resume();
  expect(await inCityMode(page)).toBe(true);
  expect(await tileOnScreen(page, city)).toEqual(heardAt);
  expect(await soundsPlayed(page)).toEqual(['city-mode-coming']);

  expect(problems).toEqual([]);
});

test('the campaign screen opened on learnings not yet shown is heard as its press, then as a technology learned once a learning and as nothing more; opened again, as its press alone', async ({
  page,
}) => {
  const problems = watch(page);
  const paid = paidWin();
  expect(paid.unshown).not.toEqual([]);
  await readNames(page);
  await plantCampaign(page, paid);
  await page.goto('/');
  await mainMenuRecorded(page);

  await click(page, 'main-menu-campaign');
  await screenOpened(page, 'campaign');
  expect(await newlyPlayed(page)).toEqual([
    'press',
    ...paid.unshown.map(() => 'technology-learned'),
  ]);

  await fromNavbar(page, 'launch');
  const toLaunch = await newlyPlayed(page);
  await fromNavbar(page, 'campaign');
  expect(await newlyPlayed(page)).toEqual(toLaunch);
  expect(toLaunch).toEqual(['press']);

  expect(problems).toEqual([]);
});

test('on the collection screen a press on a price is heard as a copy bought alone, and a press on a greyed price as nothing', async ({
  page,
}) => {
  const problems = watch(page);
  const campaign = wonCampaign();
  const stacks = stacksOf(CATALOGUE, campaign.collection, cardName);
  const card = stacks.find(({ id }) => !unaffordableIn(CATALOGUE, campaign, id));
  const greyed = stacks.find(({ id }) => unaffordableIn(CATALOGUE, campaign, id));
  if (card === undefined || greyed === undefined) {
    throw new Error('the won campaign holds no affordable card beside an unaffordable one');
  }

  await openCollection(page, campaign);
  await recordSounds(page);
  await click(page, `collection-card-${greyed.id}-buy`);
  await rested(page);
  expect((await heldSave(page)).campaign).toEqual(campaign);
  expect(await newlyPlayed(page)).toEqual([]);

  await pressed(page, `collection-card-${card.id}-buy`, campaign, (held) =>
    bought(CATALOGUE, held, card.id),
  );
  expect(await newlyPlayed(page)).toEqual(['copy-bought']);

  expect(problems).toEqual([]);
});

test('in the deck editing mode a press on a row of the deck is heard as a card removed alone and a press on a card of the collection as a card added alone; a row let go on the collection’s side is heard as a card removed, a card of the collection let go on the civilization’s side as a card added, and a row let go on its own side as nothing', async ({
  page,
}) => {
  const problems = watch(page);
  let campaign = tutoredCampaign();
  const [[civilization]] = Object.entries(campaign.civilizations);
  const many = deckRowsOf(CATALOGUE, campaign, civilization, cardName).cards.find(
    ({ copies }) => copies > 1,
  );
  if (many === undefined) throw new Error('the first civilization holds no card twice');
  const { id } = many;
  const removed = (held: Campaign): Campaign => removedFrom(CATALOGUE, held, civilization, id);
  const added = (held: Campaign): Campaign => addedTo(CATALOGUE, held, civilization, id);

  await openCollection(page, campaign);
  await pilePressed(page, civilization);
  await recordSounds(page);
  campaign = await pressed(page, `deck-row-${id}`, campaign, removed);
  expect(await newlyPlayed(page)).toEqual(['card-removed']);
  campaign = await pressed(page, `collection-card-${id}`, campaign, added);
  expect(await newlyPlayed(page)).toEqual(['card-added']);

  const sides = await readings(page, ['civilization-panel-frame', 'collection-panel-frame']);
  const civilizationSide = sides('civilization-panel-frame').onScreen;
  const collectionSide = sides('collection-panel-frame').onScreen;
  await dragBetween(page, await onScreen(page, `deck-row-${id}`), collectionSide);
  campaign = removed(campaign);
  await saved(page, campaign);
  expect(await newlyPlayed(page)).toEqual(['card-removed']);
  await dragBetween(page, await onScreen(page, `collection-card-${id}`), civilizationSide);
  campaign = added(campaign);
  await saved(page, campaign);
  expect(await newlyPlayed(page)).toEqual(['card-added']);
  await dragBetween(page, await onScreen(page, `deck-row-${id}`), civilizationSide);
  await expect.poll(() => standing(page, 'carried-card')).toBe(false);
  await rested(page);
  expect((await heldSave(page)).campaign).toEqual(campaign);
  expect(await newlyPlayed(page)).toEqual([]);

  expect(problems).toEqual([]);
});

test('in the civilization mode the button under a stack that removes a copy is heard as a card removed alone, the one that adds it as a card added alone, and a price as a copy bought alone', async ({
  page,
}) => {
  const problems = watch(page);
  let campaign = wonCampaign();
  const [[civilization]] = Object.entries(campaign.civilizations);
  const owned = (card: CardId): number =>
    campaign.collection.filter((copy) => copy.id === card).length;
  const card = deckRowsOf(CATALOGUE, campaign, civilization, cardName).settle.find(
    ({ id, copies }) => copies === owned(id) && !unaffordableIn(CATALOGUE, campaign, id),
  );
  if (card === undefined) {
    throw new Error('the won campaign’s settle section holds no affordable card wholly');
  }
  const face = `civilization-card-${card.id}`;

  await openCollection(page, campaign);
  await pilePressed(page, civilization);
  await click(page, 'collection-to-civilization');
  await expect.poll(() => standing(page, 'civilization-mode')).toBe(true);
  await rested(page);
  await recordSounds(page);

  campaign = await pressed(page, `${face}-remove`, campaign, (held) =>
    removedFrom(CATALOGUE, held, civilization, card.id),
  );
  expect(await newlyPlayed(page)).toEqual(['card-removed']);
  campaign = await pressed(page, `${face}-add`, campaign, (held) =>
    addedTo(CATALOGUE, held, civilization, card.id),
  );
  expect(await newlyPlayed(page)).toEqual(['card-added']);
  await pressed(page, `${face}-buy`, campaign, (held) =>
    addedTo(CATALOGUE, bought(CATALOGUE, held, card.id), civilization, card.id),
  );
  expect(await newlyPlayed(page)).toEqual(['copy-bought']);

  expect(problems).toEqual([]);
});
