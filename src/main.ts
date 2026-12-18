// First, before any import that can throw as it is evaluated: the watch is only as early as it is.
import './failed-boot';
import Phaser from 'phaser';
import { CATALOGUE } from './content/catalogue';
import { booted } from './failed-boot';
import { agePaintingsOf, paintingToComeOf } from './ui/age-paintings';
import { artSheet } from './ui/art-sheet';
import { BLOW_FILES } from './ui/blow-flourish';
import { DUST_FILES } from './ui/built-flourish';
import { CampaignScreen } from './ui/campaign-screen';
import { CARDS_SHEET } from './ui/card-frames';
import { CHROME_SHEET } from './ui/chrome-kit';
import { ChronicleScene, standChronicle } from './ui/chronicle-scene';
import { CollectionScreen } from './ui/collection-screen';
import { fetchCursors } from './ui/cursor';
import { DebugConsole } from './ui/debug-console';
import { backingSize, followPixelRatio, followWindow, UI_FAMILY } from './ui/design-space';
import { VICTORY_GLOW_FILE } from './ui/ending-shape';
import { GLINT_FILES } from './ui/flourish';
import { readMouseKeys } from './ui/keys';
import { DIRT_FILES } from './ui/killed-flourish';
import { LaunchScreen } from './ui/launch-screen';
import { css, LOOK } from './ui/look';
import { MainMenu } from './ui/main-menu';
import { MAIN_MENU_PICTURE } from './ui/main-menu-picture';
import { MapScene } from './ui/map-scene';
import { washMarble } from './ui/marble';
import { MARBLE_FILE } from './ui/marble-picture';
import {
  BUILDING_SHEET,
  FACE_SHEET,
  featureSheet,
  GLYPH_SHEET,
  RIVER_SHEET,
  UNIT_SHEET,
} from './ui/marks';
import { medallionSheet } from './ui/medallion-picture';
import { MenuScene } from './ui/menu-scene';
import { followMusic } from './ui/music';
import { OverlayScene, standMetaScreen } from './ui/overlay-scene';
import { followPointer, releaseOnBlur } from './ui/pointer';
import { regionSheet } from './ui/region-pictures';
import { FLARE_FILE, RING_FILE } from './ui/row-flourish';
import { type Saved, savedOpening } from './ui/save-entry';
import { openFirst, ScreenChange } from './ui/screen-change';
import { assetAt, decodedFiles, drawSheets, type Sheet, type WholeFile } from './ui/sheet';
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

/** One weight of the face fetched and in the document: a file that cannot be fetched rejects. */
async function loadFace(file: string, weight: string): Promise<void> {
  const source = `url(${assetAt(`store/fonts/source-sans-3/${file}`)})`;
  const face = new FontFace(UI_FAMILY, source, { weight });
  document.fonts.add(await face.load());
}

/** The first screen started under the dark, the console and the menu, its music rising. */
function startFirst(screen: FirstScreen): void {
  switch (screen.on) {
    case 'main-menu':
      openFirst(game, { of: 'meta' }, () => {
        standMetaScreen(game, 'main-menu');
      });
      return;
    case 'chronicle':
      openFirst(game, { of: 'chronicle', age: screen.opening.age }, () => {
        standChronicle(game, screen.opening);
      });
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

// The features, art and medallions sheets last, in that order: the features' tinted paintings, the
// river's cut and the deer in his net are drawn off the others', the cards' pictures off every other,
// and the medallions' off the cards'.
const SHEETS: readonly Sheet[] = [
  CHROME_SHEET,
  CARDS_SHEET,
  FACE_SHEET,
  RIVER_SHEET,
  BUILDING_SHEET,
  UNIT_SHEET,
  GLYPH_SHEET,
  featureSheet(CATALOGUE),
  artSheet(CATALOGUE),
  medallionSheet(CATALOGUE),
  regionSheet(CATALOGUE),
];

const WHOLES: readonly WholeFile[] = [
  MAIN_MENU_PICTURE,
  MARBLE_FILE,
  ...agePaintingsOf(CATALOGUE),
  paintingToComeOf(CATALOGUE),
  ...GLINT_FILES,
  FLARE_FILE,
  RING_FILE,
  VICTORY_GLOW_FILE,
  ...DUST_FILES,
  ...DIRT_FILES,
  ...Object.values(BLOW_FILES),
];

hearFirstPress();

// Before the game: a Text keeps the fallback's measures for a face loaded after it (docs/PHASER.md).
const [decoded, sounds] = await Promise.all([
  decodedFiles(SHEETS, WHOLES),
  decodedSounds(),
  loadFace('SourceSans3-Regular.ttf.woff2', '400'),
  loadFace('SourceSans3-Bold.ttf.woff2', '700'),
  fetchCursors(),
]);

const backing = backingSize();
const game = new Phaser.Game({
  type: Phaser.WEBGL,
  width: backing.width,
  height: backing.height,
  backgroundColor: css(LOOK.page),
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
  drawSheets(game.textures, SHEETS, decoded, WHOLES);
  washMarble(game.textures);
  takeSounds(game, sounds);
  filterAnisotropically(renderer, game.textures, SHEETS);
  // A restored context makes every texture anew without the anisotropy (docs/PHASER.md).
  renderer.on(Phaser.Renderer.Events.RESTORE_WEBGL, () => {
    filterAnisotropically(renderer, game.textures, SHEETS);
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
followPointer(game);
releaseOnBlur(game);
readMouseKeys(game);
followMusic(game, CATALOGUE);
