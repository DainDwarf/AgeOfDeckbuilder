import Phaser from 'phaser';
import { CATALOGUE } from '../content/catalogue';
import { abandoned, type Choices, type Payment, tutorialSeen } from '../rules/campaign';
import { entersOn, refuses, triedAt } from '../rules/cards';
import { costOf, type Entering, entered } from '../rules/catalogue';
import {
  admitted,
  apply,
  type Command,
  chartedAndRead,
  declaresWar,
  outcome,
  refusalOf,
  tileAimed,
  type UnitCommand,
} from '../rules/chronicle';
import { cityCommand, claimable, type ReassignCommand, tileCost, tileRefusal } from '../rules/city';
import { sameTile, type TileCoords, type TilesBeside, tileAt, tileKey } from '../rules/map';
import { CORE_RESOURCES, RESOURCES, type Resource } from '../rules/resources';
import { tilesInFog } from '../rules/sight';
import { type Change, leaf, runtimeErrors, type Stage, walked } from '../rules/stages';
import {
  type Chronicle,
  cityOn,
  dealWaiting,
  holds,
  onSettlePhase,
  playable,
} from '../rules/state';
import { type Unit, unitAt, unitOf } from '../rules/units';
import { tileYield } from '../rules/yields';
import { chronicleScreenAtSpeed } from './animation-speed';
import { createBand, trayNow } from './band';
import { boundTo, type Press, pressOf } from './bindings';
import { createFootBubble } from './card-face';
import { dropWaitedMotion, stopAllMotion } from './card-motion';
import { createChronicleFaces } from './chronicle-faces';
import { createCityModeChange, piecesAcross, piecesFlown, ringsHeld } from './city-mode-change';
import { createCityPanel } from './city-panel';
import { offerEntries, resetConsole } from './debug-console';
import {
  type Box,
  boxAcross,
  holdDesignSpace,
  onResize,
  type Stratum,
  screenSize,
  stratumOf,
} from './design-space';
import { createDisplayButton } from './display-button';
import { createEndTurnButton } from './end-turn-button';
import { dealtAnswerTexts } from './event-text';
import { createHand } from './hand';
import { type Card, cardsOf, createInfoPanel } from './infopanel';
import { onKeyDown, onWheel, onWheelNotches } from './keys';
import { createLog } from './log';
import {
  type AimShown,
  type ClaimShown,
  createMapView,
  type Drawn,
  type MapSelection,
  type PressedTile,
  type RimDrawing,
} from './map';
import { mapOf } from './map-scene';
import { createMenuButton, raiseMenu } from './menu';
import { type ChronicleUnderMenu, resetMenu, warnOfWar } from './menu-scene';
import { playStinger } from './music';
import { createOverlay } from './overlay';
import { type MetaScreen, openMetaScreen, overlayOf, screenAhead } from './overlay-scene';
import { abandonPayoutOf, type Payout } from './payout';
import { createPiles } from './piles';
import { createPinnedAchievements } from './pinned-achievement';
import {
  awayUnder,
  COVERED,
  onLetGoOffCanvas,
  type Scrim,
  stopsThePointer,
  thingUnder,
} from './pointer';
import { refused, refusedAim } from './refusal-lines';
import { createRefusalNote } from './refusal-note';
import { createResourceBar } from './resource-bar';
import {
  campaignHeld,
  keepCampaign,
  keepChronicle,
  keepLaunched,
  type Opening,
  type Saved,
} from './save-entry';
import { changeScreen } from './screen-change';
import { createSmallCards } from './small-card';
import { createModeFrame, createSettlePanel } from './standing';
import { createSummary } from './summary';
import { text } from './text';
import { createTooltip } from './tooltip';
import { pileRound } from './tray-layout';
import { createTurnBanner } from './turn-banner';
import { type ChronicleThings, tutorialShown } from './tutorial';
import { shownAbout } from './tutorial-layout';
import {
  chartedAs,
  createTutorialsMet,
  enemiesInSight,
  firstInHand,
  firstNamingChallenge,
  firstTrophyDealt,
  nearestFirst,
  nearestPrepared,
  thingsStanding,
} from './tutorials-met';
import { createUnitsToAct } from './units-to-act';

type Part = {
  render(chronicle: Chronicle): void;
  /**
   * What this part plays for the stage. For a change or a group holding nothing, nothing means the
   * scene renders it at once; for a group holding stages, nothing means this part renders nothing
   * for it. A part plays a group or the stages it holds, never both.
   */
  play?(stage: Stage): Promise<void> | undefined;
  /** What the play-out waits for before the stage plays at all, and nothing where it waits for nothing. */
  holdsAhead?(stage: Stage): Promise<void> | undefined;
  /** Whether this part raises a window on the stage, which waits for every flourish holding the play-out. */
  raisesWindow?(stage: Stage): boolean;
};

/**
 * What starts a flourish on a stage, which a window rising later in the play-out waits for, and
 * nothing for a stage it starts none on: nothing else of the play-out waits for it.
 */
type Holding = { holds(stage: Stage): Promise<void> | undefined };

/** Every `runtime-error` among the stages, on the console with the group holding it where one does. */
function logRuntimeErrors(stages: readonly Stage[]): void {
  for (const { during } of runtimeErrors(stages)) {
    console.error(during === undefined ? 'runtime-error' : `runtime-error during ${during}`);
  }
}

/** Where a press landed or was let go: on a thing, on a drawn tile, or beside the things. */
type Place =
  | { readonly kind: 'thing'; readonly on: Phaser.GameObjects.GameObject }
  | { readonly kind: 'tile'; readonly tile: TileCoords }
  | { readonly kind: 'beside' };

function samePlace(one: Place, other: Place): boolean {
  switch (one.kind) {
    case 'thing':
      return other.kind === 'thing' && other.on === one.on;
    case 'tile':
      return other.kind === 'tile' && tileKey(other.tile) === tileKey(one.tile);
    case 'beside':
      return other.kind === 'beside';
  }
}

/** The tile a command was pressed on, and nothing for one pressed on none. */
function tilePressedBy(command: Command): TileCoords | undefined {
  switch (command.type) {
    case 'move':
    case 'attack':
    case 'assign':
    case 'claim':
      return command.tile;
    case 'reassign':
      return command.to;
    case 'play':
      return tileAimed(command);
    case 'end-turn':
    case 'take':
      return undefined;
  }
}

/**
 * The declaration of war a stage plays: a `relations` change, or the one an `attack` group holds,
 * whose lunge the map plays at the group's own cue; nothing for any other stage.
 */
function declarationIn(stage: Stage): Change | undefined {
  switch (stage.kind) {
    case 'change':
      return stage.name === 'relations' ? stage : undefined;
    case 'group':
      return stage.name === 'attack'
        ? stage.stages.find(
            (held): held is Change => held.kind === 'change' && held.name === 'relations',
          )
        : undefined;
  }
}

/** Whether the bars read their reckoning through the command's play-out: the end of turn's they may not. */
function reckonsThrough(command: Command): boolean {
  switch (command.type) {
    case 'end-turn':
    case 'take':
      return false;
    case 'play':
    case 'move':
    case 'attack':
    case 'assign':
    case 'reassign':
    case 'claim':
      return true;
  }
}

export class ChronicleScene extends Phaser.Scene implements ChronicleUnderMenu {
  abandon!: () => void;

  private choices!: Choices;
  private current!: Chronicle;
  /** What the chronicle paid into the campaign as it ended, and nothing before it has. */
  private payment: Payment | undefined;
  /**
   * The play-out running on the chronicle screen as it stands, with the chronicle its command
   * leaves, and nothing while none is.
   */
  private sequence: { readonly leaves: Chronicle } | undefined;

  constructor() {
    super('ui');
  }

  init({ resumed, ...choices }: Saved): void {
    this.choices = choices;
    this.payment = undefined;
    this.current = resumed;
  }

  /** The chronicle as it stands, for whoever holds the game through `window.game`. */
  get chronicle(): Chronicle {
    return this.current;
  }

  /** The chronicle the rules have left, ahead of the screen while a play-out is still showing it. */
  private get latest(): Chronicle {
    return this.sequence?.leaves ?? this.current;
  }

  /** Whether a command is still playing out its stages: the chronicle moves on under it. */
  get playing(): boolean {
    return this.sequence !== undefined;
  }

  get inProgress(): boolean {
    return this.latest.ending === undefined;
  }

  abandonPays(): Payout {
    return abandonPayoutOf(CATALOGUE, campaignHeld(), this.latest);
  }

  /** The play-out the screen was in the middle of let go of, its tail committing nothing. */
  private letGo(): void {
    this.sequence = undefined;
    stopAllMotion(this);
    stopAllMotion(mapOf(this));
  }

  /** The screen of the meta opened in the chronicle screen's place. */
  leave(to: MetaScreen): void {
    this.letGo();
    openMetaScreen(this.game, to);
  }

  /** A new chronicle on the choices this one was launched on and the seed typed. */
  private launchOn(seed: number): void {
    this.letGo();
    openChronicle(this.game, { ...this.choices, seed });
  }

  create(): void {
    chronicleScreenAtSpeed(this.game.scene);
    const map = mapOf(this);
    const camera = this.cameras.main;
    const stratum = (): Stratum => stratumOf(this.add.layer(), camera);
    const ui = {
      modeFrame: stratum(),
      band: stratum(),
      summary: stratum(),
      pinned: stratum(),
      /** The Menu button and the map's display buttons. */
      corner: stratum(),
      /** The piles and the resting cards of the hand. */
      resting: stratum(),
      /** City mode's panel and the settle phase's, under the resource bar's, which hides their tops. */
      hung: stratum(),
      bar: stratum(),
      endTurn: stratum(),
      turnBanner: stratum(),
      /** The deal window's ribbon and its button, while the window stands minimized. */
      minimized: stratum(),
      flight: stratum(),
      lifted: stratum(),
      aimLine: stratum(),
      note: stratum(),
      smallCard: stratum(),
      tooltip: stratum(),
    };
    holdDesignSpace(this, camera);
    stopsThePointer(
      this,
      () => 'no button held',
      () => true,
    );
    const band = createBand(this, ui.band);

    /** The one bubble each surface raises; the overlay builds its own. */
    const tooltip = {
      map: createTooltip(map, map.strata.tooltip),
      ui: createTooltip(this, ui.tooltip),
    };
    // One of each for the surface's every face: a second bubble would hide the first's as its own goes
    // down, and a second chain would stand a small card beside the first's.
    const footBubble = createFootBubble(tooltip.ui);

    createMenuButton(this, ui.corner, tooltip.ui);
    const iconsButton = createDisplayButton(
      this,
      ui.corner,
      tooltip.ui,
      { symbol: 'icons-button', at: 'icons', reads: 'button.icons' },
      true,
      (shown) => {
        view.showDiscs(shown);
        reinspect();
      },
    );
    const signsButton = createDisplayButton(
      this,
      ui.corner,
      tooltip.ui,
      { symbol: 'faction-signs-button', at: 'signs', reads: 'button.faction-signs' },
      false,
      (shown) => {
        view.showSigns(shown);
        reinspect();
      },
    );
    const hexGridButton = createDisplayButton(
      this,
      ui.corner,
      tooltip.ui,
      { symbol: 'hex-grid-button', at: 'hexGrid', reads: 'button.hex-grid' },
      false,
      (shown) => {
        view.showHexGrid(shown);
      },
    );

    /** Whether every unit, every city and every camp wears its faction's sign. */
    const signs = (): boolean => signsButton.shown();

    const faces = {
      footBubble,
      small: createSmallCards(this, ui.smallCard, CATALOGUE, signs, footBubble, (name) => {
        overlay.inspectNamed(name);
      }),
      cards: createChronicleFaces(this, ui.resting, CATALOGUE, this.current),
    };

    const parts: Part[] = [];
    const holding: Holding[] = [];
    const view = createMapView(map, map.strata, CATALOGUE, this.current, {
      discs: iconsButton.shown(),
      signs: signs(),
      hexGrid: hexGridButton.shown(),
    });
    const panel = createInfoPanel(map, map.strata.infopanel, CATALOGUE, tooltip.map, {
      small: faces.small,
      on: ui.smallCard,
      inspect: (name) => {
        overlay.inspectNamed(name);
      },
    });
    const note = createRefusalNote(map, map.strata.note);
    // A press reaches the map only where this scene lets it through.
    note.hearPressesOf(this);
    const summary = createSummary(this, ui.summary, CATALOGUE, tooltip.ui);

    /**
     * The tile selected or the one the selected unit stands on, and nothing while neither is: which
     * of the two is selected is the map's to answer (`unitSelected`).
     */
    let selection: PressedTile | undefined;

    /** Whether city mode is on: a left click on the selection is the city's act on that tile. */
    let cityMode = false;

    /** Whether the claim is what is selected, being aimed at the tiles the city may claim. */
    let claimAimed = false;

    /** The tile the infopanel is inspecting, as the map draws it, its cards, and which of them it shows. */
    let inspection: { on: PressedTile; face: Drawn; cards: Card[]; card: number } | undefined;

    /** The inspection let go of on its own: the infopanel down, whatever is selected still ringed. */
    const uninspect = (): void => {
      inspection = undefined;
      panel.hide();
    };

    /**
     * Nothing selected and nothing inspected. Every state change goes through here, and so does the
     * hand before it takes the selection: neither verb outlives one, on a tile or on a card.
     */
    const dismiss = (): void => {
      select(undefined);
    };

    const paint = (): void => {
      for (const part of parts) part.render(this.current);
    };

    /**
     * Whether the resource bar and the city's bars read what ending the turn would do, and the
     * tutorials read for the pills that came or went with it.
     */
    const reckons = (on: boolean): void => {
      bar.live(on);
      cityPanel.live(on);
      view.reckons(on);
      toAct.live(on);
      tutorialsMet.read();
    };

    /**
     * The hand, the button and the map's hold live, or, under the deal window minimized, the hand
     * read, the hold dead and the button bringing the window back.
     */
    const liven = (): void => {
      const minimized = overlay.minimized();
      hand.live(minimized ? 'read' : 'live');
      endTurn.live(true);
      cityPanel.closes(true);
      view.takesHold(!minimized);
    };

    /**
     * The screen standing on the chronicle, every part painted on it, the bar reckoning, the hand, the
     * button and the map's hold livened, no end of turn playing out, and the next tutorial due raised.
     */
    const stand = (on: Chronicle): void => {
      this.current = on;
      paint();
      liven();
      reckons(true);
      view.turnEnding(false);
      this.sequence = undefined;
      overlay.tutor();
    };

    /** The command played out, and whether its play-out ran to its end: none starts over another. */
    const playOut = async (command: Command): Promise<boolean> => {
      if (this.sequence !== undefined) return false;
      if (command.type === 'end-turn') view.turnEnding(true);
      return playStages(
        apply(CATALOGUE, this.current, command),
        reckonsThrough(command),
        tilePressedBy(command),
      );
    };

    /**
     * War declared announced on a stage playing a declaration not among those `announced`, which takes
     * it, its stamps going out from the tile pressed or else the player's city: the chronicle the
     * declaration leaves, and what answers once the banner has gone.
     */
    const announcesWar = (
      stage: Stage,
      pressed: TileCoords | undefined,
      announced: Set<Change>,
    ): { readonly chronicle: Chronicle; readonly gone: Promise<void> } | undefined => {
      const declaration = declarationIn(stage);
      if (declaration === undefined || announced.has(declaration)) return undefined;
      announced.add(declaration);
      const { chronicle } = declaration;
      view.stampWar(chronicle, pressed ?? chronicle.city);
      playStinger(chronicle.age, 'war-declared');
      return { chronicle, gone: turnBanner.land(text('chronicle.war-declared'), true) };
    };

    // The button and the hand are dead for the whole play-out: a card played or hovered under it would
    // be animated, reverted, and kill the very tweens the stages wait on. A play-out the screen has let
    // go of commits nothing from its tail, and answers that it did not run to its end.
    const playStages = async (
      stages: readonly Stage[],
      reckoning: boolean,
      pressed?: TileCoords,
    ): Promise<boolean> => {
      logRuntimeErrors(stages);
      const after = outcome(stages);
      if (after !== this.current) this.payment = keepChronicle(this.choices, after);
      const running = { leaves: after };
      this.sequence = running;
      if (onSettlePhase(this.current) && !onSettlePhase(after)) {
        playStinger(after.age, 'settle-phase-ended');
      }
      log.hear(stages);
      overlay.hear(stages);
      let held = false;
      const flourishes: Promise<void>[] = [];
      // The walk meets an attack's declaration twice, in its group and as the group's own change.
      const announced = new Set<Change>();

      try {
        endTurn.live(false);
        hand.live('dead');
        cityPanel.closes(false);
        reckons(reckoning);
        dismiss();

        for (const stage of walked(stages)) {
          if (this.sequence !== running) return false;
          const ahead = parts.flatMap((part) => part.holdsAhead?.(stage) ?? []);
          if (ahead.length > 0) {
            await Promise.all(ahead);
            if (this.sequence !== running) return false;
          }
          if (parts.some((part) => part.raisesWindow?.(stage) === true)) {
            await Promise.all(flourishes);
            if (this.sequence !== running) return false;
          }
          const isLeaf = leaf(stage);
          if (isLeaf) this.current = stage.chronicle;
          for (const starter of holding) {
            const flourish = starter.holds(stage);
            if (flourish !== undefined) flourishes.push(flourish);
          }
          // A group's declaration is one of its own stages, met after the group's motion, the lunge:
          // the screen stands on it here and holds the lunge. A change's renders first and holds
          // what follows it.
          const war = announcesWar(stage, pressed, announced);
          if (war !== undefined && !isLeaf) {
            this.current = war.chronicle;
            for (const part of parts) part.render(this.current);
            await war.gone;
            if (this.sequence !== running) return false;
          }
          const motions: Promise<void>[] = war !== undefined && isLeaf ? [war.gone] : [];
          for (const part of parts) {
            const motion = part.play?.(stage);
            if (motion !== undefined) motions.push(motion);
            else if (isLeaf) part.render(this.current);
          }
          await Promise.all(motions);
        }
      } finally {
        held = this.sequence === running;
        if (held) stand(after);
      }
      return held;
    };

    /** Every yield rising and every flourish taken down, those a play-out that has ended raised among them. */
    const takeDownFlourishes = (): void => {
      view.takeDownRisesAndFlourishes();
      ledger.takeDown();
      overlay.takeDown();
      turnBanner.takeDown();
    };

    /**
     * The play-out in flight let go of, its skipped lines logged and a skipped landing's window
     * raised, every flourish taken down, and the chronicle it leaves, nothing painted on it yet. Its
     * motions are dropped, not stopped: a stop would run what each chains after it over the screen.
     */
    const cutShort = (): Chronicle | undefined => {
      const running = this.sequence;
      if (running === undefined) return undefined;
      this.sequence = undefined;
      dropWaitedMotion(this);
      dropWaitedMotion(map);
      takeDownFlourishes();
      log.cutShort();
      overlay.cutShort();
      return running.leaves;
    };

    /** The play-out in flight let go of, the screen standing on what it leaves. */
    const jumpToEnd = (): void => {
      const leaves = cutShort();
      if (leaves !== undefined) stand(leaves);
    };

    /**
     * A unit entered on the chronicle the rules have left, played as a card's entering plays, what it
     * sees charted and what it meets read as a command's are.
     */
    const enterUnit = (entering: Entering): void => {
      jumpToEnd();
      const { stages } = entered(CATALOGUE, this.current, entering);
      const reckoning = true;
      void playStages(chartedAndRead(CATALOGUE, this.current, stages), reckoning);
    };

    this.abandon = () => {
      // Never stood on: a deal waiting there would raise its window, heard, for the ending to replace.
      this.current = cutShort() ?? this.current;
      takeDownFlourishes();
      const reckoning = false;
      void playStages(abandoned(this.current).stages, reckoning);
    };

    /** The summary reading the selection as the map now draws its tile, or down where none stands. */
    const summarise = (): void => {
      const face = selection === undefined ? undefined : view.drawnAs(selection.tile);
      summary.read(
        face === undefined
          ? undefined
          : {
              cards: cardsOn(face),
              unit: view.unitSelected(),
              tile: face.tile,
              yields: tileYield(CATALOGUE, this.current, face.tile, besideOnMap),
            },
      );
    };

    /**
     * The selection standing marked on the map, the unit on its tile where `unit`, its rim held until
     * the tile's flourish ends where `rim` says so, summarised, and the tutorials read for what it
     * met, the next due raised.
     */
    const markSelection = (unit: boolean, rim: RimDrawing = 'drawn'): void => {
      view.markSelected(selection?.tile, unit, rim);
      summarise();
      tutorialsMet.read();
      overlay.tutor();
    };

    /** The map's selection, a unit or a tile, and nothing while the claim or nothing is selected. */
    const selectionRead = (): MapSelection | undefined =>
      selection === undefined ? undefined : { tile: selection.tile, unit: view.unitSelected() };

    /** The unit the map's selection is, of whatever faction, and nothing while it is a tile or nothing. */
    const unitOfSelection = (): Unit | undefined => {
      const selected = selectionRead();
      return selected?.unit ? unitAt(this.current.units, selected.tile) : undefined;
    };

    /**
     * The one place the screen's selection changes: the unit on the tile, or the tile where `unit` is
     * false or the map has no unit to select there, or the claim, or nothing; and the card the hand
     * held, the note over it and, unless `inspected` keeps it, the inspection let go of.
     */
    const select = (
      found: PressedTile | 'claim' | undefined,
      unit = true,
      inspected: 'dropped' | 'kept' = 'dropped',
      rim: RimDrawing = 'drawn',
    ): void => {
      if (found !== undefined && found !== 'claim' && view.isSelected(found.tile, unit)) return;
      selection = found === 'claim' ? undefined : found;
      note.hide();
      if (inspected === 'dropped') uninspect();
      hand.unselect();
      aimClaim(found === 'claim');
      markSelection(unit, rim);
    };

    /** The unit being aimed let go of: selected no more, the inspection standing. */
    const unaimUnit = (): void => {
      selection = undefined;
      markSelection(false);
    };

    /**
     * The claim being aimed or let go of, and nothing else: the map marking the tiles the city may
     * claim, and culture's reading of the panel sunk, while it is.
     */
    const aimClaim = (on: boolean): void => {
      claimAimed = on;
      view.aimClaim(on ? claimShown : undefined);
      cityPanel.aimed(on);
    };

    /** Whatever is being aimed let go of, a card, a unit or the claim, as a left click on a thing lets it go. */
    const unaimAll = (): void => {
      hand.unaim();
      if (view.unitBeingAimed()) unaimUnit();
      if (claimAimed) aimClaim(false);
    };

    /**
     * One step of the inspection on a tile: the next of its cards in the infopanel, and after the
     * last of them the first again; on a tile it does not stand on yet, the tile's first card, or the
     * first of the tile's own past its unit's where `tileOwn`.
     */
    const inspect = (on: PressedTile, tileOwn: boolean): void => {
      const face = view.drawnAs(on.tile);
      if (face === undefined) {
        uninspect();
        return;
      }
      const cards = cardsOn(face);
      const already =
        inspection !== undefined && tileKey(inspection.on.tile) === tileKey(on.tile)
          ? inspection
          : undefined;
      const opening = tileOwn ? cards.findIndex((card) => card.kind !== 'unit') : 0;
      const stepped = already === undefined ? opening : (already.card + 1) % cards.length;
      panel.show(cards, stepped, on.at, already !== undefined && stepped !== already.card);
      inspection = { on, face, cards, card: stepped };
    };

    /** The faces the map draws, read beside any tile: what a tile's yield is read on. */
    const besideOnMap: TilesBeside = (coord) => view.drawnAs(coord)?.tile;

    /**
     * The cards an inspection steps on a tile the map draws so, as the screen now shows the discs and
     * the signs.
     */
    const cardsOn = (face: Drawn): Card[] =>
      cardsOf(CATALOGUE, face, this.current, besideOnMap, {
        discs: iconsButton.shown(),
        signs: signs(),
      });

    /** The card the infopanel stands read again, as the screen now shows the discs and the signs. */
    const reinspect = (): void => {
      if (inspection === undefined) return;
      inspection = { ...inspection, cards: cardsOn(inspection.face) };
      panel.reread(inspection.cards[inspection.card]);
    };

    const act = async (found: PressedTile): Promise<void> => {
      const refusal = tileRefusal(CATALOGUE, this.current, found.tile);
      if (refusal === undefined) return;
      const command = cityCommand(CATALOGUE, this.current, found.tile);
      if (command === undefined) {
        note.overTile(refused(tileCost(this.current, found.tile), refusal), found.at);
        return;
      }
      if (!(await playOut(command))) return;
      select(
        view.pressedOn(found.tile),
        true,
        'dropped',
        command.type === 'claim' ? 'held' : 'drawn',
      );
    };

    /** The claim as the map shows it while it is being aimed: the rules' answer at a tile, and the act. */
    const claimShown: ClaimShown = {
      asks: (tile) => {
        const [cost] = tileCost(this.current, tile);
        const refusal = tileRefusal(CATALOGUE, this.current, tile);
        return { cost, unaffordable: refusal !== undefined && !playable(refusal) };
      },
      chosen: (found) => {
        void act(found);
      },
    };

    /** The press landed, or, where it declares war, the warning raised that lands it gone through. */
    const warnedOrLanded = (command: UnitCommand, land: () => void): void => {
      if (declaresWar(CATALOGUE, this.current, command)) warnOfWar(this, command, land);
      else land();
    };

    const commandUnit = async (command: UnitCommand): Promise<void> => {
      if (!(await playOut(command))) return;
      const on = unitOf(this.current.units, command.unit)?.tile;
      if (on !== undefined) select(view.pressedOn(on));
    };

    /**
     * One population carried onto another tile by a drag in city mode: the play-out runs, and the
     * tile it landed on is selected, so the next press on it is the city's next act there. A drag
     * that landed while another command was playing out did nothing, and selects nothing either.
     */
    const reassign = async (command: ReassignCommand): Promise<void> => {
      if (!(await playOut(command))) return;
      select(view.pressedOn(command.to));
    };

    /** Whether anything may be aimed or commanded: nothing is while a deal waits. */
    const aims = (): boolean => !dealWaiting(this.current);

    /**
     * Whether a left click on the tile acts on the selection, the tile selected: the city's act there
     * in city mode where the city holds it, and city mode entered on the player's city's own tile out
     * of it.
     */
    const actsOn = (tile: TileCoords): boolean => {
      if (selection === undefined || view.unitSelected() || !sameTile(tile, selection.tile)) {
        return false;
      }
      if (cityMode) return aims() && holds(this.current, tile);
      return cityOn(this.current, tile) === 'player' && entersCityMode();
    };

    view.onPress(
      (found) => {
        if (selection === undefined || !sameTile(found.tile, selection.tile)) select(found);
        else if (actsOn(found.tile)) {
          if (cityMode) void act(found);
          else enterCityMode();
        } else if (view.unitSelected()) select(found, false);
        else select(found);
      },
      actsOn,
      () => {
        panel.rescale();
        note.rescale();
      },
      (command) => {
        warnedOrLanded(command, () => {
          void commandUnit(command);
        });
      },
      (command) => {
        void reassign(command);
      },
    );

    const away = awayUnder(this);
    // Either scrim takes every key it stands under and offers none of them on, so a pan key held as
    // it rises would pan on for ever.
    const under = (scrim: Scrim, up: boolean): void => {
      view.live(!away(scrim, up));
    };

    const overlay = createOverlay({
      scene: overlayOf(this),
      catalogue: CATALOGUE,
      signs,
      covering: (over) => {
        under('overlay', over);
      },
      take: (at) => {
        void playOut({ type: 'take', at });
      },
      paid: () => this.payment,
      leave: () => {
        this.leave('campaign');
      },
      minimizing: { on: ui.minimized, tooltip: tooltip.ui, switched: liven },
      capstoneLanding: () => ledger.landing,
      tutorialDue: (on) => {
        const playsOut = this.playing || cityModeChange.playing() || view.centring();
        if (on === 'screen' && playsOut) return undefined;
        const tutorial = tutorialsMet.next(on);
        if (tutorial === undefined) return undefined;
        return {
          ...tutorialShown(tutorial, tutorialThings),
          seen: () => {
            tutorialThings.cardLifted(undefined);
            keepCampaign(tutorialSeen(campaignHeld(), tutorial));
          },
        };
      },
      windowRisen: () => {
        tutorialsMet.read();
      },
    });
    view.onCentred(() => overlay.tutor());

    /** The texts the answers of the chronicle's first deal read, as the deal window shows them. */
    const answerTexts = (): string[] => dealtAnswerTexts(CATALOGUE, this.current);

    const tutorialsMet = createTutorialsMet(
      (among) =>
        thingsStanding(
          CATALOGUE,
          this.current,
          {
            cityMode,
            stockOnPill: bar.stockOnPill(),
            selection: selectionRead(),
            windowWhole: overlay.windowWhole(),
            answerTexts,
          },
          among,
        ),
      (tutorial) => !campaignHeld().tutorialsSeen.includes(tutorial),
    );

    /** A box on the map's canvas carried onto the UI. */
    const onUi = (box: Box): Box => boxAcross(box, ui.hung.at);

    /** A tile carried onto the UI as far as the screen shows it, and nothing where it shows none of it. */
    const tileShown = (tile: TileCoords): Box | undefined =>
      shownAbout([onUi(view.tileOnCanvas(tile))], screenSize());

    /** The tile nearest the player's city among those the screen shows, as far as it shows it. */
    const nearestShown = (tiles: readonly TileCoords[]): Box | undefined =>
      nearestFirst(this.current, tiles)
        .map(tileShown)
        .find((box) => box !== undefined);

    const tutorialThings: ChronicleThings = {
      settlePanel: () => settlePanel.box(),
      hand: () => hand.restingBox(),
      endTurn: () => trayNow().endTurn,
      exhaustPile: () => pileRound(trayNow().piles['exhaust-pile']),
      cityPanel: () => cityPanel.box(),
      cityTile: () => {
        const { city } = this.current;
        return city === undefined ? undefined : tileShown(city);
      },
      foodOnPanel: () => cityPanel.piecesHome().food,
      reading: (key) => bar.readingBox(key),
      coreReadings: () =>
        shownAbout(
          CORE_RESOURCES.map((resource) => bar.readingBox(resource)),
          screenSize(),
        ),
      yieldOverlayButtonAndCoreReadings: () =>
        shownAbout(
          [
            bar.yieldOverlayButtonBox(),
            ...CORE_RESOURCES.map((resource) => bar.readingBox(resource)),
          ],
          screenSize(),
        ),
      onPill: () => {
        const stock = bar.stockOnPill();
        return stock === undefined ? undefined : bar.readingBox(stock);
      },
      claimable: () =>
        shownAbout(
          claimable(CATALOGUE, this.current, 'player').map((tile) => onUi(view.tileOnCanvas(tile))),
          screenSize(),
        ),
      selectedTile: () => {
        const selected = selectionRead();
        return selected === undefined ? undefined : onUi(view.tileOnCanvas(selected.tile));
      },
      summary: () => summary.box(),
      onSummary: (stat) => summary.readingBox(stat),
      nearestInFog: () => nearestShown(tilesInFog(CATALOGUE, this.current)),
      cardLifted: (kind) =>
        hand.standLifted(
          kind === undefined ? undefined : firstInHand(CATALOGUE, this.current, kind)?.key,
        ),
      firstWorker: () =>
        this.current.units
          .filter((unit) => unit.faction === 'player' && unit.stats.worker)
          .sort((one, other) => one.id - other.id)
          .map((unit) => tileShown(unit.tile))
          .find((box) => box !== undefined),
      nearestCamp: () => nearestShown(chartedAs(CATALOGUE, this.current, 'camp')),
      nearestEnemy: () => nearestShown(enemiesInSight(CATALOGUE, this.current)),
      nearestSite: () => nearestShown(chartedAs(CATALOGUE, this.current, 'site')),
      nearestPrepared: () => {
        const prepared = nearestPrepared(this.current, enemiesInSight(CATALOGUE, this.current));
        if (prepared === undefined) throw new Error('no enemy in sight stands prepared');
        return { prepares: prepared.prepares, tile: () => tileShown(prepared) };
      },
      dealRibbon: () => shownAbout([overlay.dealShown().ribbon], screenSize()),
      dealtRow: () => shownAbout(overlay.dealShown().entries, screenSize()),
      dealMinimize: () => shownAbout([overlay.dealShown().minimize], screenSize()),
      firstTrophy: () => {
        const at = firstTrophyDealt(CATALOGUE, this.current);
        if (at === undefined) throw new Error('the deal standing deals no trophy');
        return shownAbout([overlay.dealShown().entries[at]], screenSize());
      },
      answerNamingChallenge: () => {
        const at = firstNamingChallenge(CATALOGUE, answerTexts());
        if (at === undefined)
          throw new Error('the deal standing deals no answer naming a challenge');
        return shownAbout([overlay.dealShown().entries[at]], screenSize());
      },
      capstonePanel: () => shownAbout([overlay.landingPanel()], screenSize()),
      payout: () => shownAbout([overlay.endingShown().payout], screenSize()),
      endChronicle: () => shownAbout([overlay.endingShown().endChronicle], screenSize()),
    };

    const endTurn = createEndTurnButton(this, ui.endTurn, tooltip.ui, {
      endTurn: () => {
        leaveCityMode({ heard: false });
        void playOut({ type: 'end-turn' });
      },
      minimized: () => overlay.minimized(),
      bringBack: () => {
        overlay.bringBack();
      },
    });
    const turnBanner = createTurnBanner(this, ui.turnBanner);
    /**
     * The unit the count counts next selected, the inspection standing, and the map centred on it;
     * nothing while a command plays out or a held press carries what it took hold of.
     */
    const selectNextToAct = (): void => {
      if (this.playing || view.pressCarries() || hand.pressCarries()) return;
      // Read before the aim is let go, which drops a unit being aimed from the selection.
      const selected = unitOfSelection();
      const next = toAct.next(selected?.faction === 'player' ? selected.id : undefined);
      if (next === undefined) return;
      unaimAll();
      // Ahead of the selection: a tutorial it raises stops the map taking a pan.
      view.centreOn([next.tile]);
      select(view.pressedOn(next.tile), true, 'kept');
    };

    const toAct = createUnitsToAct(this, ui.endTurn, CATALOGUE, tooltip.ui, selectNextToAct);

    const hand = createHand(this, ui, faces, CATALOGUE, {
      play: (key, aimed) => {
        void playOut({ type: 'play', key, ...aimed });
      },
      dismiss,
      aimTile: ({ key, id }, card, released) => {
        // Nothing changes the chronicle while an aim stands, so the refusal it opens on is still the
        // rules' answer at the press that lands it, and no play is sent for one they would refuse.
        const refusal = refusalOf(CATALOGUE, this.current, id);

        /** What the card's play at a tile would give, tile by tile; nothing for a card aimed at a unit. */
        const gives: AimShown['gives'] = (tile, faces) => {
          switch (card.aim) {
            case 'tile':
              return triedAt(CATALOGUE, this.current, card, tile, faces).gives;
            case 'unit':
              return [];
          }
        };

        /** What the card's aim admits, as the map shows what it is aimed at: a tile, or a unit. */
        const shownAs = (admits: TileCoords[]): AimShown => {
          const unaffordable = refusal.unaffordable.length > 0;
          switch (card.aim) {
            case 'tile':
              return { tiles: admits, units: [], gives, unaffordable };
            case 'unit':
              return { tiles: [], units: admits, gives, unaffordable };
          }
        };

        return view.aimTile(
          shownAs(admitted(CATALOGUE, this.current, card)),
          (tile) => {
            if (!playable(refusal)) {
              note.overTile(refused(costOf(CATALOGUE, id), refusal), view.faceOf(tile));
              return;
            }
            hand.unselect();
            void playOut({ type: 'play', key, aim: card.aim, tile });
          },
          (found) => {
            const tile = tileAt(this.current.tiles, found.tile);
            const block =
              tile === undefined ? undefined : refuses(CATALOGUE, this.current, card, tile);
            if (block === undefined) return;
            note.overTile(refusedAim(block), found.at);
          },
          released,
        );
      },
      inspect: (card) => overlay.inspect(this.current, card),
      inspectNamed: (name) => overlay.inspectNamed(name),
    });

    const settleFrame = createModeFrame(this, ui.modeFrame, 'settle-phase', 'settle-phase-frame');
    const settlePanel = createSettlePanel(this, ui.hung);
    const cityFrame = createModeFrame(this, ui.modeFrame, 'city-mode', 'city-frame');

    /**
     * The one place the settle phase's frame and panel are shown or hidden, as far as city mode has
     * not taken their place, and a render calls it: the phase ends under the player on the turn's
     * tick, where city mode is only ever left through the two doors below.
     */
    const showSettleStanding = (chronicle: Chronicle): void => {
      const strength = onSettlePhase(chronicle) ? 1 - cityModeChange.look().settle : 0;
      settleFrame.stand(strength);
      settlePanel.stand(strength);
    };

    /** Whether city mode would be raised now. */
    const entersCityMode = (): boolean =>
      !cityMode && !this.playing && this.current.city !== undefined;

    /**
     * City mode raised: what was pending on the chronicle screen is let go of and it passes, the claim
     * selected where `claim` asks for it and it may be aimed.
     */
    const enterCityMode = (claim = false): void => {
      if (!entersCityMode()) return;
      dismiss();
      cityMode = true;
      pressesFollowCityMode();
      cityModeChange.turnIn();
      tutorialsMet.read();
      if (claim && aims()) select('claim');
    };

    /** City mode left, heard unless `heard` is false, and nothing while a command plays out. */
    const leaveCityMode = ({ heard } = { heard: true }): void => {
      if (!cityMode || this.playing) return;
      cityMode = false;
      dismiss();
      pressesFollowCityMode();
      cityModeChange.turnOut(heard);
      tutorialsMet.read();
    };

    /** The panel, the map and the count of units to act taking presses as city mode now is. */
    const pressesFollowCityMode = (): void => {
      cityPanel.takes(cityMode);
      view.cityMode(cityMode);
      toAct.cityMode(cityMode);
    };

    const cityPanel = createCityPanel(this, ui.hung, CATALOGUE, tooltip.ui, {
      civilization: this.choices.civilization,
      leave: () => {
        leaveCityMode();
      },
      claim: () => {
        if (claimAimed) aimClaim(false);
        else select('claim');
      },
      claims: aims,
    });

    const cityModeChange = createCityModeChange(this, {
      pan: () => view.holdAtWallClock(this.current.held),
      rings: () => ringsHeld(this.current),
      show: (look) => {
        cityFrame.stand(look.frame);
        showSettleStanding(this.current);
        view.showCityMode(look.rings);
        const onPanel = piecesAcross(cityPanel.piecesHome(), ui.hung.onCanvas);
        const flown = piecesFlown(view.cityPiecesHome(), onPanel, look.flight);
        cityPanel.fly(look.flight, piecesAcross(flown, ui.hung.at));
        view.flyCityPieces(look.flight, onPanel);
      },
      played: () => {
        overlay.tutor();
      },
    });

    const bar = createResourceBar(this, ui.bar, CATALOGUE, tooltip.ui, {
      cityMode: (by) => {
        enterCityMode(by === 'culture');
      },
      entersCityMode,
      toggleYield: (resource) => {
        toggleYield(resource);
      },
      clearOrShowAllYields: () => {
        clearOrShowAllYields();
      },
    });

    /**
     * The resources the yield overlay shows, empty while it is off. It is a display and not a mode:
     * city mode, an aim, an inspection and a state change all leave it exactly as it stands.
     */
    let yields = new Set<Resource>();

    const showYields = (): void => {
      view.showYields(yields);
      bar.latch(yields);
    };

    /** One resource in or out of the overlay: the bar's five core readings each toggle their own. */
    const toggleYield = (resource: Resource): void => {
      yields = new Set(yields);
      if (!yields.delete(resource)) yields.add(resource);
      showYields();
    };

    /** The yield key: everything the overlay shows is cleared, or, from nothing, every resource. */
    const clearOrShowAllYields = (): void => {
      yields = yields.size > 0 ? new Set() : new Set(RESOURCES);
      showYields();
    };

    // Read outside Phaser's dispatch: a hit test inside it refills the list being walked
    // (docs/PHASER.md).
    const placeUnder = (): { readonly place: Place; readonly onMap: boolean } => {
      const on = thingUnder(this.game);
      const onMap = view.placeOf(on);
      if (onMap !== undefined) {
        const { tile } = onMap;
        return {
          place: tile === undefined ? { kind: 'beside' } : { kind: 'tile', tile },
          onMap: true,
        };
      }
      if (on === undefined || bar.isPaper(on) || band.isPaper(on)) {
        return { place: { kind: 'beside' }, onMap: false };
      }
      return { place: { kind: 'thing', on }, onMap: false };
    };

    /**
     * The one door every left click takes, after the thing it lands on has reacted to its own: a claim
     * that reaction aimed, the claim not aimed as the press landed, is no aimed thing to let go.
     */
    const leftClicked = (place: Place, claimWasAimed: boolean): void => {
      switch (place.kind) {
        case 'thing':
          if (hand.owns(place.on) || toAct.owns(place.on) || (claimAimed && !claimWasAimed)) return;
          unaimAll();
          return;
        case 'tile':
          view.click(place.tile);
          return;
        case 'beside':
          dismiss();
          return;
      }
      const unlisted: never = place;
      throw new Error(`no place is ${JSON.stringify(unlisted)}`);
    };

    /** The one door every right click takes, after the thing it lands on has reacted to its own. */
    const rightClicked = (place: Place): void => {
      switch (place.kind) {
        case 'thing':
          return;
        case 'tile':
          inspect(
            view.pressedOn(place.tile),
            selection !== undefined && sameTile(selection.tile, place.tile) && !view.unitSelected(),
          );
          return;
        case 'beside':
          uninspect();
          return;
      }
      const unlisted: never = place;
      throw new Error(`no place is ${JSON.stringify(unlisted)}`);
    };

    /** Where each press held landed, whether on the map, and whether the claim was being aimed then. */
    const landings = new Map<
      Press,
      { readonly place: Place; readonly onMap: boolean; readonly claimAimed: boolean }
    >();
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      const press = pressOf(pointer);
      if (press === undefined) return;
      queueMicrotask(() => {
        landings.set(press, { ...placeUnder(), claimAimed });
      });
    });
    this.input.on('pointerup', (pointer: Phaser.Input.Pointer) => {
      const press = pressOf(pointer);
      if (press === undefined) return;
      // After the map scene's dispatch of this release too, in which the map lets go of what its press
      // took hold of.
      queueMicrotask(() => {
        const from = landings.get(press);
        landings.delete(press);
        if (from === undefined || (from.onMap && view.carried(press))) return;
        const to = placeUnder();
        if (!samePlace(from.place, to.place)) return;
        switch (press) {
          case 'left':
            leftClicked(to.place, from.claimAimed);
            return;
          case 'right':
            rightClicked(to.place);
            return;
        }
        const unlisted: never = press;
        throw new Error(`no press is ${JSON.stringify(unlisted)}`);
      });
    });
    onLetGoOffCanvas(this, (press) => {
      landings.delete(press);
    });

    onWheel(this, (by, over) => {
      for (const panel of [ledger.scrolls, log.scrolls]) if (panel.under(over)) panel.wheel(by);
    });
    // On this scene and not the map's: this one stops the pointer over the hand and the bar, where
    // the wheel still zooms.
    onWheelNotches(
      this,
      (over) => ![ledger.scrolls, log.scrolls].some((panel) => panel.under(over)),
      (notches) => {
        view.zoom(-notches);
      },
    );

    // A window on the overlay takes every key ahead of this scene, so nothing here is gated on what
    // stands over the screen; the map's own reader reacts to the pan and zoom keys.
    onKeyDown(this, (press) => {
      if (boundTo(press, 'city')) {
        if (cityMode) leaveCityMode();
        else enterCityMode();
        return;
      }
      if (boundTo(press, 'yields')) {
        clearOrShowAllYields();
        return;
      }
      if (boundTo(press, 'icons')) {
        iconsButton.switch();
        return;
      }
      if (boundTo(press, 'inspect')) {
        const selected = hand.selection();
        if (selected !== undefined) overlay.inspect(this.current, selected);
        else if (selection !== undefined) inspect(selection, !view.unitSelected());
        return;
      }
      if (boundTo(press, 'next-unit')) {
        selectNextToAct();
        return;
      }
      if (!boundTo(press, 'back')) return;
      if (inspection !== undefined) {
        uninspect();
        return;
      }
      if (hand.unselect()) return;
      if (selection !== undefined || claimAimed) {
        select(undefined);
        return;
      }
      if (cityMode) {
        leaveCityMode();
        return;
      }
      if (overlay.minimized()) overlay.bringBack();
      else raiseMenu(this);
    });

    resetConsole(this);
    offerEntries(this, {
      seed: {
        reads: () => this.current.seed,
        launch: (seed) => {
          this.launchOn(seed);
        },
      },
      veiled: (veils) => {
        view.showVeils(veils);
        summarise();
      },
      unit: {
        reads: () => {
          const chronicle = this.latest;
          return {
            ended: chronicle.ending !== undefined,
            selected: view.unitSelected() ? undefined : selection?.tile,
            holdsKind: (kind) => Object.hasOwn(CATALOGUE.units, kind),
            holdsScript: (script) => Object.hasOwn(CATALOGUE.scripts, script),
            refusal: (kind, tile) => {
              const at = tileAt(chronicle.tiles, tile);
              if (at === undefined) throw new Error(`no tile of the map is ${tileKey(tile)}`);
              return entersOn(kind).refuses(CATALOGUE, chronicle, at, 'player');
            },
          };
        },
        enter: enterUnit,
      },
    });
    resetMenu(this, (up) => {
      under('menu', up);
      // The overlay's own scrims are no cover to the overlay: whatever rises on them takes down what
      // it covers.
      if (up) overlayOf(this).input.emit(COVERED);
    });

    const ledger = createPinnedAchievements(
      this,
      ui.pinned,
      CATALOGUE,
      this.current,
      campaignHeld().pins,
      {
        small: faces.small,
        inspect: (name) => {
          overlay.inspectNamed(name);
        },
        tooltip: tooltip.ui,
        unaim: unaimAll,
        capstone: () => {
          overlay.raiseCapstone(this.current);
        },
      },
    );
    const log = createLog(this, ui.pinned, {
      tooltip: tooltip.ui,
      unaim: unaimAll,
      map: view,
    });

    parts.push(
      // A card added has its face before the piles and the hand read it, and a card banished keeps its
      // face until the hand has let it go.
      { render: faces.cards.fillIn },
      // Ahead of the map, so it asks what the map plays a stage on before the map renders past it.
      log,
      view,
      // After the map, whose faces it reads.
      { render: summarise },
      bar,
      cityPanel,
      createPiles(
        this,
        ui,
        { tooltip: tooltip.ui, cards: faces.cards },
        {
          browse: (pile) => overlay.browse(pile, this.current),
          unaim: unaimAll,
        },
      ),
      hand,
      { render: faces.cards.lose },
      endTurn,
      toAct,
      { render: showSettleStanding },
      ledger,
      // Ahead of the overlay, which raises what this reading meets.
      { render: tutorialsMet.read },
      overlay,
    );
    holding.push(turnBanner);
    paint();

    // A motion runs to the place its target held as it began (`travel`): a play-out a change of
    // shape catches midway lands at once.
    let shaped = screenSize();
    onResize(this, () => {
      const now = screenSize();
      if (now.width === shaped.width && now.height === shaped.height) return;
      shaped = now;
      jumpToEnd();
      takeDownFlourishes();
    });
  }
}

/**
 * The chronicle the opening opens on: the one it resumes, or one launched on its choices from the seed
 * typed or else a fresh one, kept as the save in place of the one it held. The fresh seed is the one
 * place entropy enters the game: `src/rules/` draws only from the seed it is handed.
 */
function openedOn({ resumed, seed, ...choices }: Opening): Saved {
  if (resumed !== undefined) return { ...choices, resumed };
  const drawn = seed === undefined ? (Math.random() * 2 ** 32) | 0 : seed;
  const { stages, chronicle } = keepLaunched(choices, drawn);
  logRuntimeErrors(stages);
  return { ...choices, resumed: chronicle };
}

/**
 * The chronicle screen started in place of the screen standing, on the chronicle opened. The overlay
 * is put ahead and the map started before it: it reaches into both as it is created.
 */
export function standChronicle(game: Phaser.Game, opened: Saved): void {
  screenAhead(game, 'window');
  game.scene.start('map');
  game.scene.start('ui', opened);
}

/**
 * The chronicle screen opened on the opening from the screen standing, through the dark, to its age's
 * music: a launch is kept as the save at the press.
 */
export function openChronicle(game: Phaser.Game, opening: Opening): void {
  const opened = openedOn(opening);
  changeScreen(game, 'screen', { of: 'chronicle', age: opened.age }, () => {
    standChronicle(game, opened);
  });
}
