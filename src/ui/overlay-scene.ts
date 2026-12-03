import Phaser from 'phaser';
import { type Bind, keyPressed } from './bindings';
import { holdDesignSpace, type Shape, type Stratum, shapeScreen, stratumOf } from './design-space';
import { onScrollKeys, onWheel, readsKeys, takesMouseKeys } from './keys';
import { stopsThePointer } from './pointer';
import { changeScreen, type Darkened } from './screen-change';

/** What the overlay asks of the menu scene, and all it ever holds of it: whether a window of it stands. */
export type CoversOverlay = Phaser.Scene & { covered(): boolean };

/** What scrolls on the overlay, handed a frame of a key held and a turn of the wheel, down above zero. */
export type Scroller = {
  pan(way: number, delta: number): void;
  wheel(by: number): void;
};

/** The overlay's strata, in the order they stand, all painted by its one camera. */
export type Strata = {
  readonly scrim: Stratum;
  readonly large: Stratum;
  readonly note: Stratum;
  readonly smallCard: Stratum;
  readonly tooltip: Stratum;
};

/**
 * The scrim and what it carries, started through `screenAhead` and never put to sleep: while
 * nothing stands, the pointer falls through it.
 */
export class OverlayScene extends Phaser.Scene {
  /** Where whatever the screen under it raises on the overlay is added. */
  strata!: Strata;

  /** What the widget drawn here reacts to a key or a mouse key with, and nothing while none is built. */
  private taker: ((press: Bind) => boolean) | undefined;

  /** What the widget drawn here scrolls with, and nothing while none is built. */
  private scroller: Scroller | undefined;

  constructor() {
    super('overlay');
  }

  create(): void {
    const camera = this.cameras.main;
    this.strata = {
      scrim: stratumOf(this.add.layer().setName('scrim'), camera),
      large: stratumOf(this.add.layer().setName('large'), camera),
      note: stratumOf(this.add.layer().setName('note'), camera),
      smallCard: stratumOf(this.add.layer().setName('small-card'), camera),
      tooltip: stratumOf(this.add.layer().setName('tooltip'), camera),
    };
    // A restart keeps the instance and its fields (docs/PHASER.md), so the widget of the screen that
    // has just gone down would react to keys and the wheel until the next one is built.
    this.taker = undefined;
    this.scroller = undefined;
    holdDesignSpace(this, camera);
    stopsThePointer(
      this,
      () => 'every',
      () => true,
    );
    // Ahead of the taker's: a mouse key it takes reaches no reader subscribed after it.
    onScrollKeys(this, (way, delta) => {
      if (!this.game.scene.getScene<CoversOverlay>('menu').covered())
        this.scroller?.pan(way, delta);
    });
    readsKeys(this, (event) => this.taker?.(keyPressed(event)) === true);
    takesMouseKeys(this, (press) => this.taker?.(press) === true);
    onWheel(this, (by) => {
      this.scroller?.wheel(by);
    });
  }

  /** The one widget drawn on this scene, offered every key and mouse key ahead of the screen under it. */
  takes(taker: (press: Bind) => boolean): void {
    this.taker = taker;
  }

  /**
   * The one widget drawn on this scene, handed wherever the pointer stands every frame the two keys
   * that pan the map up and down carry what scrolls, while no window of the menu stands over it, and
   * every turn of the wheel, which a window of the menu stops before it reaches here.
   */
  scrolls(scroller: Scroller): void {
    this.scroller = scroller;
  }
}

/** Every screen of the meta, by the key of the scene it stands on. */
export const META_SCREENS = ['main-menu', 'campaign', 'launch', 'collection'] as const;

export type MetaScreen = (typeof META_SCREENS)[number];

/** Every scene a screen stands on: a screen of the meta's, and the chronicle screen's map and its UI. */
const SCREEN_SCENES: readonly string[] = [...META_SCREENS, 'map', 'ui'];

/**
 * The screen standing stopped and the overlay started anew, before the screen about to open is
 * started, on the shape that screen is laid out on: its keyboard plugin then hears a key first, and
 * nothing the screen before built on it reacts to one (docs/PHASER.md).
 */
export function screenAhead(game: Phaser.Game, shape: Shape): void {
  for (const key of SCREEN_SCENES) if (game.scene.isActive(key)) game.scene.stop(key);
  shapeScreen(game, shape);
  game.scene.start('overlay');
}

/**
 * The shape each screen of the meta is laid out on: the main menu's picture, the campaign screen's
 * grounds and the launch screen's painting reach the window's edges.
 */
const META_SHAPES: Readonly<Record<MetaScreen, Shape>> = {
  'main-menu': 'design to the edges',
  campaign: 'design to the edges',
  launch: 'design to the edges',
  collection: 'design',
};

/** The screen of the meta started in place of the screen standing, the overlay ahead of it. */
export function standMetaScreen(game: Phaser.Game, key: MetaScreen): void {
  screenAhead(game, META_SHAPES[key]);
  game.scene.start(key);
}

/** The screen of the meta opened from the screen standing, through the dark over what `darkened` names. */
export function openMetaScreen(
  game: Phaser.Game,
  key: MetaScreen,
  darkened: Darkened = 'screen',
): void {
  changeScreen(game, darkened, () => {
    standMetaScreen(game, key);
  });
}

/** The overlay scene of the game, for whichever screen draws on it. */
export function overlayOf(scene: Phaser.Scene): OverlayScene {
  return scene.game.scene.getScene<OverlayScene>('overlay');
}
