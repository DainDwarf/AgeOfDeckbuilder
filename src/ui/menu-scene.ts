import Phaser from 'phaser';
import { everyTutorialSeen, tutorialsForgotten } from '../rules/campaign';
import type { Command } from '../rules/chronicle';
import { saveFileName } from '../rules/save-file';
import { type Bind, boundTo, keyPressed } from './bindings';
import { holdDesignSpace, stratumOf, whileUp } from './design-space';
import { onScrollKeys, onWheel, readsKeys, type Scroller, takesMouseKeys } from './keys';
import {
  behind,
  createRefusedSaveWindow,
  createWarning,
  createWindow,
  type MenuPress,
  type MenuWindow,
  type Opened,
  type Opens,
  type RaisesMenu,
  type Said,
  type Warning,
} from './menu';
import { type CoversOverlay, type MetaScreen, openMetaScreen } from './overlay-scene';
import type { Payout } from './payout';
import { createScrim, stopsThePointer } from './pointer';
import {
  campaignHeld,
  clearSave,
  keepCampaign,
  keepSave,
  readSaveFileText,
  saveFileText,
} from './save-entry';
import { playInPlaceOfPress, playSound } from './sounds';
import { onRefused } from './storage';
import { createTooltip } from './tooltip';

/** What the menu asks of the chronicle scene, and all it ever holds of it. */
export type ChronicleUnderMenu = Phaser.Scene & {
  leave(to: MetaScreen): void;
  /** Whether the chronicle is in progress as the rules have left it, whatever the screen still shows. */
  readonly inProgress: boolean;
  /** The payout of abandoning the chronicle. */
  abandonPays(): Payout;
  /** The chronicle abandoned where it stands, the play-out in flight cut to its end first. */
  abandon(): void;
};

/** The windows the main menu lists itself, raised over it by its own buttons. */
export type MainMenuWindow = Extract<Opens, 'manage-save' | 'settings' | 'credits'>;

/** A window of the menu standing. */
type Standing = { readonly which: MenuWindow; readonly laid: Opened };

/**
 * What the menu says on the game's emitter as the first of its scrims rises or a change of screen
 * covers the screen, and as the last of them falls.
 */
const COVERED = 'menu-covered';

/** The presses that may declare war: a unit's step, and its attack. */
type WarPress = Extract<Command['type'], 'move' | 'attack'>;

/** The warning each press raises where it declares war. */
const WAR_WARNINGS: Record<WarPress, Warning> = {
  move: 'move-warning',
  attack: 'attack-warning',
};

/**
 * The menu and the window a refused save raises over it, on a scene of their own: started after the
 * console and before every screen, so the console takes a key ahead of it and it takes one ahead of
 * whatever stands under it, and never stopped, so it outlives every chronicle.
 */
export class MenuScene extends Phaser.Scene implements CoversOverlay, RaisesMenu {
  /** The menu raised on its first window, over whatever stands. */
  raise!: () => void;

  /** A window of the menu raised on its own, over whatever stands, closing back onto it. */
  raiseWindow!: (which: MainMenuWindow) => void;

  /**
   * The launch warning raised over the launch screen, reading the payout of launching where
   * it holds a row; going through launches.
   */
  warnOfLaunch!: (pays: Payout, launch: () => void) => void;

  /** The warning that a press declares war, raised over the chronicle screen; going through lands it. */
  warnOfWar!: (press: WarPress, declare: () => void) => void;

  /** The whole menu taken down, the scrim with it; the refused-save window stays. */
  close!: () => void;

  /**
   * The whole menu taken down for a change of screen, the scrim with it, the screen standing covered
   * from now on as under a scrim, until the next screen rises.
   */
  coverForChange!: () => void;

  /** The whole menu taken down for the screen now rising, which no change covers. */
  screenRises!: () => void;

  /** Whether either scrim stands, or a change of screen covers the screen standing. */
  covered!: () => boolean;

  constructor() {
    super('menu');
  }

  create(): void {
    holdDesignSpace(this, this.cameras.main);

    const scrim = createScrim(this, () => back());
    // The depths keep the tooltip over a window of the menu raised after it, and the refused-save
    // window's scrim and window over both.
    const tooltip = createTooltip(this, stratumOf(this.add.layer().setDepth(1), this.cameras.main));
    const refusedSaveScrim = createScrim(this, () => takeDownRefusedSave()).setDepth(2);

    /** The window standing, and nothing while the scrim is down. */
    let standing: Standing | undefined;

    /** The window raised while none stood, which closes onto the screen standing. */
    let first: MenuWindow | undefined;

    /** The refused-save window standing, and nothing while its scrim is down. */
    let refusedSave: Phaser.GameObjects.Container | undefined;

    /** Whether a change of screen covers the screen standing, from its press until the next one rises. */
    let changing = false;

    let covered = false;

    /**
     * The one place either scrim goes up or comes down, or a change covers the screen, and the screen
     * under them hears it.
     */
    const cover = (): void => {
      scrim.setVisible(standing !== undefined);
      refusedSaveScrim.setVisible(refusedSave !== undefined);
      const under = standing !== undefined || refusedSave !== undefined || changing;
      if (under === covered) return;
      covered = under;
      this.game.events.emit(COVERED, under);
    };

    const takeDownRefusedSave = (): void => {
      refusedSave?.destroy();
      refusedSave = undefined;
      cover();
      playInPlaceOfPress(this.game, 'window-going');
    };

    onRefused(() => {
      refusedSave = createRefusedSaveWindow(this, takeDownRefusedSave).setDepth(2);
      cover();
      // The save raises it, not the press that wrote the save, which keeps its own sound.
      playSound(this.game, 'window-coming');
    });

    const presses = {
      press: (press: MenuPress) => pressed(press),
      back: () => back(),
      open: openTab,
      tooltip,
    };

    /** The window laid in place of the one standing, and standing from now on, heard where none stood. */
    const stand = (which: MenuWindow, lay: () => Opened): Standing => {
      if (standing === undefined) {
        first = which;
        playInPlaceOfPress(this.game, 'window-coming');
      }
      standing?.laid.root.destroy();
      standing = { which, laid: lay() };
      cover();
      return standing;
    };

    /** The chronicle scene, while it stands under the menu. */
    const chronicleUnder = (): ChronicleUnderMenu | undefined => {
      const scenes = this.game.scene;
      return scenes.isActive('ui') ? scenes.getScene<ChronicleUnderMenu>('ui') : undefined;
    };

    const raise = (which: Opens, said: Said = {}): Standing =>
      stand(which, () => {
        const abandons = which === 'menu' && chronicleUnder()?.inProgress === true;
        return createWindow(this, which, presses, abandons ? { ...said, listed: 'abandon' } : said);
      });

    /** The warning raised, whose press goes through with what `through` does. */
    const warn = (which: Warning, through: () => void, said: Said = {}): Standing =>
      stand(which, () => createWarning(this, which, presses, through, said));

    /** The main menu opened anew in place of whatever screen stands, on the save as it now is. */
    const mainMenuStands = (): void => {
      const chronicle = chronicleUnder();
      if (chronicle !== undefined) chronicle.leave('main-menu');
      else openMetaScreen(this.game, 'main-menu');
    };

    /** A save file's text, arriving for the window it was chosen from: refused on it, or warned of. */
    const chosen = (asked: Standing, text: string): void => {
      if (standing !== asked) return;
      const { save, dropped } = readSaveFileText(text);
      if (save === undefined) raise('manage-save', { under: 'manage-save.refused' });
      else
        warn(
          'import-warning',
          () => {
            keepSave(save);
            mainMenuStands();
          },
          dropped.length > 0 ? { over: 'manage-save.dropped' } : {},
        );
    };

    const pressed = (press: MenuPress): void => {
      switch (press) {
        case 'main-menu':
          mainMenuStands();
          return;
        case 'abandon': {
          const chronicle = chronicleUnder();
          if (chronicle === undefined) throw new Error('no chronicle stands under the menu');
          warn(
            'abandon-warning',
            () => {
              close();
              chronicle.abandon();
            },
            abandonSaid(chronicle.abandonPays()),
          );
          return;
        }
        case 'manage-save':
        case 'settings':
        case 'controls':
        case 'graphics':
        case 'sound':
        case 'gameplay':
        case 'credits':
          raise(press);
          return;
        case 'skip-tutorials':
          keepCampaign(everyTutorialSeen(campaignHeld()));
          return;
        case 'reset-tutorials':
          keepCampaign(tutorialsForgotten(campaignHeld()));
          return;
        case 'licences':
          openTab(`${import.meta.env.BASE_URL}${import.meta.env.LICENCES_PAGE}`);
          return;
        case 'back':
          back();
          return;
        case 'export':
          raise('manage-save');
          download(saveFileName(new Date()), saveFileText());
          return;
        case 'import': {
          const asked = raise('manage-save');
          chooseFile((text) => chosen(asked, text));
          return;
        }
        case 'clear':
          warn('clear-warning', () => {
            clearSave();
            mainMenuStands();
          });
          return;
      }
      const unlisted: never = press;
      throw new Error(`no menu press is ${JSON.stringify(unlisted)}`);
    };

    const close = (): void => {
      standing?.laid.root.destroy();
      standing = undefined;
      cover();
    };

    /** One step back: onto the window this one was opened from, or off the screen altogether, heard. */
    const back = (): void => {
      if (standing === undefined) return;
      const step = standing.which === first ? undefined : behind(standing.which);
      if (step !== undefined) {
        raise(step);
        return;
      }
      close();
      playInPlaceOfPress(this.game, 'window-going');
    };

    /** What scrolls the window of the menu standing, while no refused-save window stands over it. */
    const scrolled = (): Scroller | undefined =>
      refusedSave === undefined ? standing?.laid.scrolls : undefined;

    // Ahead of takesMouseKeys below, which takes every mouse key: a mouse key taken is heard by no
    // listener after it, and one bound to a pan would scroll nothing.
    const dropUntilUp = onScrollKeys(this, (way, delta) => {
      scrolled()?.pan(way, delta);
    });
    onWheel(this, (by) => {
      scrolled()?.wheel(by);
    });

    /**
     * Every press taken while a window stands: the back key takes the refused-save window down while
     * it stands; under a window of the menu alone a slot listening binds it, the back key steps back.
     */
    const takes = (press: Bind): void => {
      if (refusedSave !== undefined) {
        if (boundTo(press, 'back')) takeDownRefusedSave();
        return;
      }
      if (standing === undefined) return;
      if (standing.laid.binds(press)) {
        dropUntilUp(press);
        return;
      }
      if (boundTo(press, 'back')) back();
    };

    stopsThePointer(
      this,
      () => 'every',
      () => true,
    );

    readsKeys(this, (event) => {
      if (!covered) return false;
      takes(keyPressed(event));
      return true;
    });
    takesMouseKeys(this, (press) => {
      if (!covered) return false;
      takes(press);
      return true;
    });

    this.raise = () => raise('menu');
    this.raiseWindow = (which) => {
      raise(which);
    };
    this.warnOfLaunch = (pays, launch) => {
      warn('launch-warning', launch, abandonSaid(pays));
    };
    this.warnOfWar = (press, declare) => {
      warn(WAR_WARNINGS[press], () => {
        close();
        declare();
      });
    };
    this.close = close;
    this.coverForChange = () => {
      changing = true;
      close();
    };
    this.screenRises = () => {
      changing = false;
      close();
    };
    this.covered = () => covered;
  }
}

/**
 * What a warning of an abandon reads after its sentence: the payout of the abandon, under
 * its line, where that payout holds a row, and nothing where it holds none.
 */
function abandonSaid(pays: Payout): Said {
  return pays.rows.length === 0 ? {} : { payout: { heading: 'abandon.pays', payout: pays } };
}

/** The text handed to the player as a file of that name, through the browser's own download. */
function download(name: string, text: string): void {
  const address = URL.createObjectURL(new Blob([text], { type: 'application/octet-stream' }));
  const link = document.createElement('a');
  link.href = address;
  link.download = name;
  link.click();
  // A browser may fetch the address after the click has returned.
  setTimeout(() => URL.revokeObjectURL(address), 60_000);
}

// The browser opens its file window only inside a press of the player's: the screen reacts to a
// button's release from inside the DOM's own mouseup (phaser/src/input/mouse/MouseManager.js:413,
// phaser/src/input/InputPlugin.js:2213), so nothing between the release and the click may await.
/** The browser's own file window, and the text of the file chosen in it once read; none chosen, nothing. */
function chooseFile(chosen: (text: string) => void): void {
  const input = document.createElement('input');
  input.type = 'file';
  input.addEventListener('change', () => {
    const file = input.files?.[0];
    if (file !== undefined) void file.text().then(chosen);
  });
  input.click();
}

// A browser opens a tab only inside a press of the player's, as it does `chooseFile`'s window.
/** The address opened in a new tab of the browser, the game standing as it was. */
export function openTab(address: string): void {
  window.open(address, '_blank', 'noopener');
}

/** The launch warning raised over the launch screen, for the scene standing it. */
export function warnOfLaunch(scene: Phaser.Scene, pays: Payout, launch: () => void): void {
  scene.game.scene.getScene<MenuScene>('menu').warnOfLaunch(pays, launch);
}

/** The warning that the command declares war raised over the chronicle screen; going through lands it. */
export function warnOfWar(
  scene: Phaser.Scene,
  command: Extract<Command, { readonly type: WarPress }>,
  declare: () => void,
): void {
  scene.game.scene.getScene<MenuScene>('menu').warnOfWar(command.type, declare);
}

/** A window of the menu raised on its own over the screen standing, for the screen that asked for it. */
export function raiseWindow(scene: Phaser.Scene, which: MainMenuWindow): void {
  scene.game.scene.getScene<MenuScene>('menu').raiseWindow(which);
}

/**
 * The menu taken down for the screen now rising, which hears every scrim of the menu scene rise and
 * fall from then on, and at once the refused-save window's, which may stand already.
 */
export function resetMenu(scene: Phaser.Scene, covering: (covered: boolean) => void): void {
  const menu = scene.game.scene.getScene<MenuScene>('menu');
  menu.screenRises();
  whileUp(scene, scene.game.events, COVERED, covering);
  if (menu.covered()) covering(true);
}
