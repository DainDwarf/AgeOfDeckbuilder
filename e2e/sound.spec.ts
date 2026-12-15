import { expect, type Page, test } from '@playwright/test';
import type Phaser from 'phaser';
import { loudnessAfter, parseLoudness } from '../src/ui/sound-effects';
import { text } from '../src/ui/text';
import {
  click,
  mainMenuShown,
  onScreen,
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

/** A press on the Sound effects row, waited for until it reads that loudness. */
async function pressedTo(page: Page, loudness: number): Promise<void> {
  await click(page, ROW);
  await expect.poll(() => textOf(page, `${ROW}-label`)).toBe(loudnessRead(loudness));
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

test('Sound lists the Sound effects row, reading 50% until it is pressed; a press moves it to the next loudness, heard as the switch, a reload opens on it, and at 0% a press is heard as nothing', async ({
  page,
}) => {
  const problems = watch(page);
  const first = parseLoudness(null);
  const kept = loudnessAfter(first);
  await readNames(page);
  await page.goto('/');
  await mainMenuRecorded(page);

  await opened(page, 'main-menu-settings', 'settings');
  await opened(page, 'settings-sound', 'sound');
  expect(await textOf(page, `${ROW}-label`)).toBe(loudnessRead(first));
  await pressedTo(page, kept);
  expect(await soundsPlayed(page)).toEqual(['press', 'press', 'switch']);

  await page.reload();
  await mainMenuRecorded(page);
  await opened(page, 'main-menu-settings', 'settings');
  await opened(page, 'settings-sound', 'sound');
  expect(await textOf(page, `${ROW}-label`)).toBe(loudnessRead(kept));

  const heard = ['press', 'press'];
  for (let loudness = loudnessAfter(kept); ; loudness = loudnessAfter(loudness)) {
    await pressedTo(page, loudness);
    if (loudness === 0) break;
    heard.push('switch');
  }
  await opened(page, 'sound-back', 'settings');
  expect(await soundsPlayed(page)).toEqual(heard);

  expect(problems).toEqual([]);
});
