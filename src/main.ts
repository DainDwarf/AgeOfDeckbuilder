// First, before any import that can throw as it is evaluated: the watch is only as early as it is.
import './failed-boot';
import sizes from 'virtual:file-sizes';
import painted from 'virtual:painted-ahead';
import Phaser from 'phaser';
import { BOOT_LINE } from './boot-line';
import { CATALOGUE } from './content/catalogue';
import { booted } from './failed-boot';
import { type BootFetches, bootFetches } from './ui/boot-fetches';
import { CampaignScreen } from './ui/campaign-screen';
import { ChronicleScene, standChronicle } from './ui/chronicle-scene';
import { CollectionScreen } from './ui/collection-screen';
import { fetchCursors } from './ui/cursor';
import { DebugConsole } from './ui/debug-console';
import { backingSize, followPixelRatio, followWindow, UI_FAMILY } from './ui/design-space';
import { readMouseKeys } from './ui/keys';
import { LaunchScreen } from './ui/launch-screen';
import { css, LOOK } from './ui/look';
import { MainMenu } from './ui/main-menu';
import { MapScene } from './ui/map-scene';
import { marbleUnmipmapped, washMarble } from './ui/marble';
import { MenuScene } from './ui/menu-scene';
import { followMusic } from './ui/music';
import { addressesOf, askedPainted, type FontFile, namedFiles } from './ui/named-files';
import { OverlayScene, standMetaScreen } from './ui/overlay-scene';
import { followPointer, releaseOnBlur } from './ui/pointer';
import { type Saved, savedOpening } from './ui/save-entry';
import { openFirst, ScreenChange } from './ui/screen-change';
import {
  type Decoded,
  decodedFiles,
  drawSheets,
  finishedFiles,
  finishedSheets,
  type Sheet,
} from './ui/sheet';
import { decodedSounds, hearFirstPress, takeSounds } from './ui/sounds';

// The e2e suite and browser-console debugging observe the running game through this handle;
// it is optional because the window exists before the game does.
declare global {
  interface Window {
    game?: Phaser.Game;
  }
}

/** The screen the boot opens: the main menu, or the chronicle screen on the chronicle the save holds. */
type FirstScreen =
  | { readonly on: 'main-menu' }
  | { readonly on: 'chronicle'; readonly opening: Saved };

/**
 * What the address asks for: the chronicle the save holds, which it must hold, where it names
 * `continue`; and the main menu otherwise.
 */
function firstScreen(): FirstScreen {
  const asked = new URLSearchParams(window.location.search).get('continue');
  if (asked === null) return { on: 'main-menu' };
  const saved = savedOpening();
  if (saved === undefined) throw new Error('the save holds no chronicle to continue');
  return { on: 'chronicle', opening: saved };
}

const first = firstScreen();

/**
 * One weight of the face fetched by the boot and in the document: a file that cannot be fetched
 * rejects.
 */
async function loadFace({ file, weight }: FontFile, fetches: BootFetches): Promise<void> {
  const face = await fetches.ending(file, (address) =>
    new FontFace(UI_FAMILY, `url(${address})`, { weight }).load(),
  );
  document.fonts.add(face);
}

/** The first screen started under the dark, the console and the menu, its music rising. */
function startFirst(screen: FirstScreen): void {
  switch (screen.on) {
    case 'main-menu':
      openFirst(
        game,
        { of: 'meta' },
        () => {
          standMetaScreen(game, 'main-menu');
        },
        BOOT_LINE,
      );
      return;
    case 'chronicle':
      openFirst(
        game,
        { of: 'chronicle', age: screen.opening.age },
        () => {
          standChronicle(game, screen.opening);
        },
        BOOT_LINE,
      );
      return;
  }
  const unlisted: never = screen;
  throw new Error(`no first screen is ${JSON.stringify(unlisted)}`);
}

/**
 * Each sheet that asks for it read through the card's anisotropic filter at the most the card gives;
 * a browser without the extension draws it unfiltered.
 */
function filterAnisotropically(
  renderer: Phaser.Renderer.WebGL.WebGLRenderer,
  textures: Phaser.Textures.TextureManager,
  sheets: readonly Sheet[],
): void {
  const { gl } = renderer;
  const extension = gl.getExtension('EXT_texture_filter_anisotropic');
  if (extension === null) return;
  const most: number = gl.getParameter(extension.MAX_TEXTURE_MAX_ANISOTROPY_EXT);
  for (const { key, anisotropic } of sheets) {
    if (anisotropic !== true) continue;
    // Bound through Phaser, whose record of what each unit holds a bare `bindTexture` would falsify.
    renderer.glTextureUnits.bind(textures.get(key).source[0].glTexture, 0);
    gl.texParameterf(gl.TEXTURE_2D, extension.TEXTURE_MAX_ANISOTROPY_EXT, most);
  }
}

const named = namedFiles(CATALOGUE);
const { sheets, wholes, fonts } = named;
const at = addressesOf(
  painted === undefined
    ? named.files
    : new Set([
        ...askedPainted(named, new Set(Object.keys(painted))),
        ...Object.values(painted).map(({ picture }) => picture),
      ]),
);

/** The sheets, the marble and the whole files made textures, painted now or by the build ahead. */
function texturesMade(textures: Phaser.Textures.TextureManager, decoded: Decoded): void {
  if (painted === undefined) {
    drawSheets(textures, sheets, decoded, wholes);
    washMarble(textures);
  } else {
    finishedSheets(textures, sheets, painted, decoded, wholes);
    marbleUnmipmapped(textures);
  }
}

hearFirstPress();

const fetches = bootFetches(at, sizes, (share) => BOOT_LINE.reads(share));
// Before the game: a Text keeps the fallback's measures for a face loaded after it (docs/PHASER.md).
const [decoded, sounds] = await Promise.all([
  painted === undefined
    ? decodedFiles(sheets, wholes, fetches)
    : finishedFiles(painted, wholes, fetches),
  decodedSounds(fetches),
  ...fonts.map((font) => loadFace(font, fetches)),
  fetchCursors(fetches),
]);

const backing = backingSize();
const game = new Phaser.Game({
  type: Phaser.WEBGL,
  width: backing.width,
  height: backing.height,
  backgroundColor: css(LOOK.page),
  // A build refuses a game that logs anything as it opens (`tools/build-body.ts`).
  banner: false,
  disableContextMenu: true,
  // With it on, a scene's timers and held keys run slow under 60 frames a second (docs/PHASER.md).
  fps: { smoothStep: false },
  render: { mipmapFilter: 'LINEAR_MIPMAP_LINEAR' },
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    // Left to itself Phaser sends a bare div of its own, and the browser's black shows around the design.
    fullscreenTarget: document.body,
  },
});
// At once: a boot failing from here on is destroyed through this handle.
window.game = game;
// The tower's barriers rest on this; on, a stopped release strands a drag off the hand (docs/PHASER.md).
game.input.globalTopOnly = false;
// Added bottom up, started top down: render order is the add order, key order the start order (docs/PHASER.md).
game.scene.add('main-menu', MainMenu);
game.scene.add('campaign', CampaignScreen);
game.scene.add('launch', LaunchScreen);
game.scene.add('collection', CollectionScreen);
game.scene.add('map', MapScene);
game.scene.add('ui', ChronicleScene);
game.scene.add('overlay', OverlayScene);
game.scene.add('menu', MenuScene);
game.scene.add('screen-change', ScreenChange);
game.scene.add('console', DebugConsole);
game.events.once(Phaser.Core.Events.READY, () => {
  const renderer = game.renderer as Phaser.Renderer.WebGL.WebGLRenderer;
  texturesMade(game.textures, decoded);
  takeSounds(game, sounds);
  filterAnisotropically(renderer, game.textures, sheets);
  // A restored context makes every texture anew without the anisotropy (docs/PHASER.md).
  renderer.on(Phaser.Renderer.Events.RESTORE_WEBGL, () => {
    filterAnisotropically(renderer, game.textures, sheets);
  });
  // The screen the boot opens reaches into the scenes started ahead of it as it is created: one started
  // after it has no handle yet to be reached by, and the boot throws.
  game.scene.start('console');
  game.scene.start('screen-change');
  game.scene.start('menu');
  startFirst(first);
  booted();
});
followWindow(game);
followPixelRatio(game);
followPointer(game, at);
releaseOnBlur(game);
readMouseKeys(game);
followMusic(game, CATALOGUE, at);
