import { expect, type Page, test } from '@playwright/test';
import type Phaser from 'phaser';
import { loudnessAt, parseLoudness } from '../src/ui/sound-effects';
import { text } from '../src/ui/text';
import {
  click,
  mainMenuShown,
  onScreen,
  pieceOnScreenOf,
  readings,
  readNames,
  rested,
  standing,
  textOf,
  watch,
} from './chronicle-screen';

declare global {
  interface Window {
    /** The name of every sound the game's sound manager was asked to play since `recordSounds`. */
    soundsPlayed?: string[];
  }
}

const ROW = 'sound-sound-effects';

/** Every sound the game's sound manager is asked to play from now on recorded by its name, and played. */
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

/** The names of the sounds played since `recordSounds`, in the order they were played. */
function soundsPlayed(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const played = window.soundsPlayed;
    if (played === undefined) throw new Error('no sound is recorded');
    return [...played];
  });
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

/** What the Sound effects row reads at that loudness. */
function loudnessRead(loudness: number): string {
  return text('sound.loudness', { loudness });
}

/** The Sound effects row waited for until it reads that loudness. */
async function reads(page: Page, loudness: number): Promise<void> {
  await expect.poll(() => textOf(page, `${ROW}-label`)).toBe(loudnessRead(loudness));
}

/**
 * Where the Sound effects slider's handle runs across the page, its middle half a handle inside each
 * end of the track, the height of the track's middle, and the share of the run a point across stands at.
 */
async function sliderOnScreen(
  page: Page,
): Promise<{ from: number; to: number; y: number; shareOf: (x: number) => number }> {
  const read = await readings(page, [`${ROW}-track`, `${ROW}-handle`]);
  const track = pieceOnScreenOf(read(`${ROW}-track`));
  const handle = pieceOnScreenOf(read(`${ROW}-handle`));
  const from = track.x + handle.width / 2;
  const to = track.x + track.width - handle.width / 2;
  return { from, to, y: track.y + track.height / 2, shareOf: (x) => (x - from) / (to - from) };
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

test('Sound lists the Sound effects row, reading 50% until its slider is moved; a press on the track reads the loudness of that place as it lands and is heard as the switch once let go, the handle dragged past the track’s start reads 0% and is heard as nothing, and a reload opens on the loudness kept', async ({
  page,
}) => {
  const problems = watch(page);
  await readNames(page);
  await page.goto('/');
  await mainMenuRecorded(page);

  await opened(page, 'main-menu-settings', 'settings');
  await opened(page, 'settings-sound', 'sound');
  expect(await textOf(page, `${ROW}-label`)).toBe(loudnessRead(parseLoudness(null)));

  const slider = await sliderOnScreen(page);
  const landed = Math.round(slider.from + 0.8 * (slider.to - slider.from));
  const pressed = loudnessAt(slider.shareOf(landed));
  await page.mouse.move(landed, slider.y);
  await page.mouse.down();
  await reads(page, pressed);
  expect(await soundsPlayed(page)).toEqual(['press', 'press']);
  await page.mouse.up();
  await expect.poll(() => soundsPlayed(page)).toEqual(['press', 'press', 'switch']);

  await rested(page);
  const handle = await onScreen(page, `${ROW}-handle`);
  const dropped = Math.round(slider.from - 60 * handle.unit);
  const dragged = loudnessAt(slider.shareOf(dropped));
  await page.mouse.move(handle.x, handle.y);
  await page.mouse.down();
  await page.mouse.move(dropped, handle.y - 40 * handle.unit, { steps: 4 });
  await reads(page, dragged);
  await page.mouse.up();
  await rested(page);
  expect(await soundsPlayed(page)).toEqual(['press', 'press', 'switch']);

  await page.reload();
  await mainMenuRecorded(page);
  await opened(page, 'main-menu-settings', 'settings');
  await opened(page, 'settings-sound', 'sound');
  expect(await textOf(page, `${ROW}-label`)).toBe(loudnessRead(dragged));

  expect(problems).toEqual([]);
});
