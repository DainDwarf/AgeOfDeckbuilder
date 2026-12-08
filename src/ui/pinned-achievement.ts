import Phaser from 'phaser';
import { achievementOf, type Catalogue, capstoneOf } from '../rules/catalogue';
import { capstoneCountOn, countOn } from '../rules/chronicle';
import type { Stage } from '../rules/stages';
import { type Chronicle, type ChronicleAchievement, capstoneLanded } from '../rules/state';
import { atWallClock, INTO_NOTHING, OUT_OF_NOTHING } from './animation-speed';
import { capstoneRowAt, glowComingInAt } from './capstone-landing-shape';
import {
  createChromePanel,
  createGlow,
  createVeil,
  PANEL_RIMS,
  PAST_THE_EDGE,
  STRIP_INSET,
  standChromePanel,
  veilOverStripRow,
} from './chrome';
import { CAPSTONE_GLOWS } from './chrome-kit';
import { addText, type Box, boxAcross, inked, type Stratum } from './design-space';
import { faintRule } from './drawn-lines';
import { capstoneName } from './event-text';
import { FLOURISH, litAt } from './flourish';
import { createFoldTab, createTabLook, TAB_OUTSIDE, TAB_ROOM } from './fold-tab';
import {
  type RowFlourishAt,
  type RowFlourishMark,
  rowFlourishMark,
  showRowFlourish,
} from './ledger-flourish';
import { colourOver, css, LOOK } from './look';
import { createPanel, cutToStencil, type Held, type Panel } from './panel';
import { LEDGER, LOG } from './pinned-layout';
import { drawRun, NAME_LINE, NAME_STYLE, PAD_X, PAD_Y, TEXT_LINE, TEXT_STYLE } from './plate';
import {
  checkMarkScale,
  flourishShare,
  OUT_STAY,
  ROW_AT_REST,
  ROW_TURN,
  rowChangeAt,
} from './row-flourish';
import { type Name, namedAt, spotOn } from './run-label';
import type { SmallCards } from './small-card';
import type { Point } from './stack';
import { achievementGoal, capstoneLays, capstonePasses, technologyName, text } from './text';
import type { Tooltip } from './tooltip';

/** An achievement the ledger reads, and the technology it earns. */
type Pinned = { readonly id: string; readonly technology: string; readonly need: number };

/** A row of the ledger: what of it reacts to the pointer, and its laying at a top as the chronicle stands. */
type Row = {
  readonly held: Held;
  /** The row laid at `top`; how tall it stands. */
  lay(standing: Chronicle, top: number): number;
};

/** An achievement's row, and its reach played on it. */
type AchievementRow = Row & {
  readonly id: string;
  readonly root: Phaser.GameObjects.Container;
  /** How tall it stands reading its goal. */
  readonly open: number;
  /** The row standing that long after its reach at the designed speed, or at rest. */
  reaching(elapsed: number | undefined): void;
  /** The rule standing along its top, or not. */
  ruled(on: boolean): void;
  /** Where it stands on the screen, as its flourish draws there. */
  onScreen(): Omit<RowFlourishAt, 'shown'>;
  /** Its goal cut to its box standing there while it closes. */
  cut(at: Omit<RowFlourishAt, 'shown'>): void;
};

/**
 * The capstone's row: what of it reacts to the pointer, and its laying at a top as the chronicle
 * stands, read as it stood before its landing, opening to its landing that long after the panel landed
 * on it at the designed speed, or as the chronicle has it.
 */
type CapstoneRow = Row & {
  landing(at: 'held' | number | undefined): void;
  /** The box the window's panel lands on, in the ledger's stratum: its glow's, on its one line. */
  landsOn(): Box;
};

/**
 * The capstone's row as its landing's window's panel flies to it, which `land` answers for; a fold
 * or a bring-back while the panel flies, or the row opens, lands the row at once.
 */
export type CapstoneLanding = {
  /**
   * Where the panel lands, on the canvas: the capstone's row standing on its one line, or the folded
   * tab's face; nothing once the row no longer waits for it.
   */
  target(): Box | undefined;
  /** The panel flying to the row. */
  flies(): void;
  /**
   * The panel landed: the row opening and its glow coming in, or the tab's; answering once the row
   * stands open, at once on the tab, and as the landing is taken down.
   */
  land(): Promise<void>;
};

/**
 * The capstone landing on screen: its row waiting on its first reading for the panel, as the window
 * stands and as the panel flies, then opening, that long after the panel landed at the designed
 * speed, the motion carrying it and the play-out told once the row stands open.
 */
type RowLanding =
  | { readonly phase: 'held' | 'flying' }
  | {
      readonly phase: 'opening';
      elapsed: number;
      readonly motion: Phaser.Tweens.Tween;
      readonly open: () => void;
    };

/** How tall a row reading its name line alone stands. */
const NAME_ROW = 2 * PAD_Y + NAME_LINE;

/** How wide a row's box stands, its rule's length. */
const ROW_WIDTH = LEDGER.width - LEDGER.ruleShort;

/** The chronicle's row of the achievement; one it does not hold throws. */
function rowIn(standing: Chronicle, id: string): ChronicleAchievement {
  const row = standing.achievements.find((achievement) => achievement.id === id);
  if (row === undefined) throw new Error(`the chronicle's row holds no ${id}`);
  return row;
}

/**
 * The panel a folded ledger brings out by itself: the rows on it in the ledger's order, those whose
 * flourish waits for it to stand whole, where it stands in its coming and going, how far out it
 * stands, and the motion carrying it.
 */
type Out = {
  readonly rows: AchievementRow[];
  waiting: AchievementRow[];
  phase: 'coming' | 'standing' | 'staying' | 'going';
  share: number;
  motion: Phaser.Tweens.Tween | undefined;
};

/** A reach playing on its row: how long after it the row stands, the motion carrying it, and its flourish's marks. */
type Reach = {
  elapsed: number;
  readonly motion: Phaser.Tweens.Tween;
  readonly mark: RowFlourishMark;
  readonly draw: (progress: number, at: RowFlourishAt) => void;
};

/**
 * The ledger against the screen's left edge, a row to the capstone at its top, then a row to each
 * achievement earning a pinned technology the chronicle reads, and the tab folding it; past its
 * lowest foot its rows scroll as a browse's. An achievement reached plays on its row, folded or not.
 */
export function createPinnedAchievements(
  scene: Phaser.Scene,
  on: Stratum,
  catalogue: Catalogue,
  chronicle: Chronicle,
  pins: readonly string[],
  {
    small,
    inspect,
    tooltip,
    unaim,
    capstone,
  }: {
    small: SmallCards;
    inspect: (name: Name) => void;
    tooltip: Tooltip;
    /**
     * Whatever is being aimed let go, as a left click on a thing lets it go: the tab a left click
     * moves, and the capstone's row a window covers, are gone from under the pointer before the
     * screen reads what the click was let go on.
     */
    unaim: () => void;
    /** The capstone's window raised. */
    capstone: () => void;
  },
): {
  render(chronicle: Chronicle): void;
  /**
   * Plays an achievement reached on its row; from the capstone's landing, holds its row on its first
   * reading for the panel of the window it raises, and stands the rows at their top as it rises.
   */
  play(stage: Stage): undefined;
  /**
   * Every reach playing taken down, its row at rest, the folded ledger's row back in the edge, and
   * the capstone's landing taken down, its row landed.
   */
  takeDown(): void;
  readonly landing: CapstoneLanding;
  readonly scrolls: Pick<Panel, 'under' | 'wheel'>;
} {
  const read = chronicle.achievements.flatMap(({ id }): Pinned[] => {
    const { technology, need } = achievementOf(catalogue, chronicle.age, id);
    return pins.includes(technology) ? [{ id, technology, need }] : [];
  });

  const tab = createFoldTab(scene, on, {
    name: 'pinned-achievements',
    reads: text('button.pinned-achievements'),
    tooltip,
    unaim,
    fold: () => {
      takeDown('kept');
    },
  });
  const back = createChromePanel(scene, PANEL_RIMS.strip).setName('pinned-achievements');
  on.layer.add(back);
  const held = scene.add.container(0, 0).setName('pinned-rows');
  const achievementRows = read.map((each) =>
    createRow(scene, held, catalogue, each, { small, inspect, on }),
  );
  const capstoneRow = createCapstoneRow(scene, held, catalogue, chronicle.timeline.capstone.id, {
    unaim,
    capstone,
    small,
    inspect,
    on,
  });
  const rows: Row[] = [capstoneRow, ...achievementRows];
  const panel = createPanel(
    { scene, on, follow: small.follow },
    {
      name: 'pinned-achievements-rows',
      frame: { x: 0, y: LEDGER.top, width: LEDGER.width, height: TAB_ROOM },
      parts: [held],
      held: rows.map((row) => row.held),
      foot: LEDGER.top + TAB_ROOM,
    },
  );

  const outTab = createTabLook(scene, on, 'pinned-achievements-out');
  const outBack = createChromePanel(scene, PANEL_RIMS.strip).setName('pinned-achievements-out');
  const outRows = scene.add.container(0, 0).setName('pinned-out-rows');
  // Over the log, made after the ledger on the same stratum: a glint reaches past the ledger's foot.
  const marks = scene.add.layer().setName('pinned-flourishes').setDepth(1);
  on.layer.add([outBack, outRows, marks]);
  const spareMarks: RowFlourishMark[] = [];
  let marksMade = 0;
  const tallest = Math.max(NAME_ROW, ...achievementRows.map((row) => row.open));

  let standing = chronicle;
  /** The ledger's foot and its rows' as last laid. */
  let laid = { foot: 0, rows: 0 };
  const reaches = new Map<AchievementRow, Reach>();
  let out: Out | undefined;
  let landing: RowLanding | undefined;

  /** The folded ledger's row and the rows on it laid as far out as it stands, the folded tab giving way to it. */
  const layOut = (): void => {
    outBack.setVisible(out !== undefined);
    outRows.setVisible(out !== undefined);
    outTab.show(out !== undefined);
    if (out === undefined) return;
    let tall = 0;
    for (const [at, row] of out.rows.entries()) {
      row.ruled(at > 0);
      tall += row.lay(standing, tall);
    }
    const height = Math.max(TAB_ROOM, tall + LEDGER.foot);
    const across = -(LEDGER.width + TAB_OUTSIDE) * (1 - out.share);
    outRows.setPosition(across, LEDGER.top + (height - LEDGER.foot - tall) / 2);
    standChromePanel(outBack, {
      x: across - PAST_THE_EDGE,
      y: LEDGER.top,
      width: LEDGER.width + PAST_THE_EDGE,
      height,
    });
    outTab.lay(LEDGER.top, across);
    tab.giveWay(out.share);
  };

  /** Every reach's flourish drawn where its row stands, and its goal cut there. */
  const drawReaches = (): void => {
    for (const [row, reach] of reaches) {
      const at = row.onScreen();
      row.cut(at);
      const progress = flourishShare(reach.elapsed);
      const framed =
        out?.rows.includes(row) === true || (at.y + at.height > LEDGER.top && at.y < laid.foot);
      reach.draw(progress, { ...at, shown: progress < 1 && framed });
    }
  };

  const lay = (): void => {
    const landingAt = (() => {
      switch (landing?.phase) {
        case undefined:
          return undefined;
        case 'held':
        case 'flying':
          return 'held';
        case 'opening':
          return landing.elapsed;
      }
    })();
    capstoneRow.landing(landingAt);
    let top = LEDGER.top;
    const outside: readonly Row[] = out?.rows ?? [];
    for (const row of rows) if (!outside.includes(row)) top += row.lay(standing, top);
    const under = top + LEDGER.foot;
    const foot = Math.min(Math.max(under, LEDGER.top + TAB_ROOM), LOG.top - LEDGER.overTheLog);
    if (laid.foot !== foot || laid.rows !== under) {
      laid = { foot, rows: under };
      standChromePanel(back, {
        x: -PAST_THE_EDGE,
        y: LEDGER.top,
        width: LEDGER.width + PAST_THE_EDGE,
        height: foot - LEDGER.top,
      });
      panel.place(
        { x: 0, y: LEDGER.top, width: LEDGER.width, height: foot - LEDGER.top },
        0,
        under,
      );
    }
    back.setVisible(!tab.folded);
    panel.show(!tab.folded);

    const tallied = achievementRows.filter(
      (row) =>
        rowIn(standing, row.id).reached &&
        (out === undefined || out.phase === 'going' || !out.rows.includes(row)),
    ).length;
    tab.glows(
      capstoneLanded(standing) && landingAt !== 'held',
      landingAt === undefined || landingAt === 'held' ? undefined : glowComingInAt(landingAt),
    );
    tab.lay(
      LEDGER.top,
      read.length > 0
        ? text('achievement.tally', { reached: tallied, pinned: read.length })
        : undefined,
    );
    layOut();
    drawReaches();
  };

  /** The row's reach played from its first moment, its flourish drawn over it. */
  const flourish = (row: AchievementRow): void => {
    const mark =
      spareMarks.pop() ??
      rowFlourishMark(scene, marks, `pinned-flourish-${marksMade++}`, {
        width: ROW_WIDTH,
        height: tallest,
      });
    const playing: Reach = {
      elapsed: 0,
      mark,
      draw: showRowFlourish(mark, `flourish-${row.root.name}`),
      motion: scene.tweens.addCounter({
        from: 0,
        to: ROW_AT_REST,
        duration: ROW_AT_REST,
        onUpdate: (counter) => {
          playing.elapsed = counter.getValue() ?? 0;
          row.reaching(playing.elapsed);
          lay();
        },
        onComplete: () => {
          settle(row);
        },
      }),
    };
    reaches.set(row, playing);
    row.reaching(0);
  };

  /** The reach on the row taken off, the row at rest. */
  const rest = (row: AchievementRow, reach: Reach): void => {
    reaches.delete(row);
    reach.mark.layer.setVisible(false);
    spareMarks.push(reach.mark);
    row.reaching(undefined);
  };

  /** The folded ledger's row coming out of the edge from where it stands, its waiting rows' flourishes starting once it stands whole. */
  const comeOut = (panelOut: Out): void => {
    panelOut.motion?.stop();
    panelOut.phase = 'coming';
    panelOut.motion = atWallClock(
      scene,
      scene.tweens.add({
        targets: panelOut,
        share: 1,
        duration: OUT_OF_NOTHING * (1 - panelOut.share),
        ease: 'Quad.Out',
        onUpdate: lay,
        onComplete: () => {
          panelOut.phase = 'standing';
          panelOut.motion = undefined;
          for (const row of panelOut.waiting) flourish(row);
          panelOut.waiting = [];
          lay();
        },
      }),
    );
  };

  /** The rows on the folded ledger's panel back in the ledger, in its order, and the folded tab standing. */
  const putBack = (): void => {
    if (out === undefined) return;
    for (const row of out.rows) {
      held.addAt(row.root, rows.indexOf(row));
      row.ruled(true);
    }
    out = undefined;
    tab.giveWay(undefined);
  };

  /** The folded ledger's row staying a moment, then going back into the edge. */
  const stay = (panelOut: Out): void => {
    panelOut.phase = 'staying';
    panelOut.motion = atWallClock(
      scene,
      scene.tweens.addCounter({
        duration: OUT_STAY,
        onComplete: () => {
          panelOut.phase = 'going';
          panelOut.motion = atWallClock(
            scene,
            scene.tweens.add({
              targets: panelOut,
              share: 0,
              duration: INTO_NOTHING * panelOut.share,
              ease: 'Quad.In',
              onUpdate: lay,
              onComplete: () => {
                putBack();
                lay();
              },
            }),
          );
        },
      }),
    );
  };

  /** A reach ended on its row, and the folded ledger's row staying once the last on it has come to rest. */
  const settle = (row: AchievementRow): void => {
    const reach = reaches.get(row);
    if (reach !== undefined) rest(row, reach);
    if (
      out?.phase === 'standing' &&
      out.waiting.length === 0 &&
      out.rows.every((one) => !reaches.has(one))
    ) {
      stay(out);
    }
    lay();
  };

  /** An achievement reached on its row: played there, or on the folded ledger's row brought out for it. */
  const reach = (row: AchievementRow): void => {
    if (!tab.folded) {
      flourish(row);
      return;
    }
    outRows.add(row.root);
    if (out === undefined) {
      out = { rows: [row], waiting: [row], phase: 'coming', share: 0, motion: undefined };
      row.reaching(0);
      comeOut(out);
      return;
    }
    out.rows.push(row);
    out.rows.sort((one, other) => achievementRows.indexOf(one) - achievementRows.indexOf(other));
    switch (out.phase) {
      case 'coming':
        out.waiting.push(row);
        row.reaching(0);
        return;
      case 'standing':
        flourish(row);
        return;
      case 'staying':
        out.motion?.stop();
        out.phase = 'standing';
        flourish(row);
        return;
      case 'going':
        out.waiting.push(row);
        row.reaching(0);
        comeOut(out);
        return;
    }
    const unlisted: never = out.phase;
    throw new Error(`no phase is ${JSON.stringify(unlisted)}`);
  };

  /**
   * Every reach and the capstone's landing taken down, the capstone's row waiting for a panel that has
   * not flown yet kept waiting where `waiting` says so.
   */
  const takeDown = (waiting: 'kept' | 'ended'): void => {
    for (const [row, playing] of reaches) {
      playing.motion.stop();
      rest(row, playing);
    }
    if (out !== undefined) {
      out.motion?.stop();
      for (const row of out.waiting) row.reaching(undefined);
      putBack();
    }
    if (landing?.phase === 'opening') {
      landing.motion.stop();
      landing.open();
    }
    if (!(waiting === 'kept' && landing?.phase === 'held')) landing = undefined;
    lay();
  };

  /** The capstone's row opening from the panel's landing, its glow coming in, or the folded tab's. */
  const land = (): Promise<void> =>
    new Promise((open) => {
      const opening: Extract<RowLanding, { readonly phase: 'opening' }> = {
        phase: 'opening',
        elapsed: 0,
        open,
        motion: scene.tweens.addCounter({
          from: 0,
          to: FLOURISH.length,
          duration: FLOURISH.length,
          onUpdate: (counter) => {
            opening.elapsed = counter.getValue() ?? 0;
            if (opening.elapsed >= ROW_TURN) open();
            lay();
          },
          onComplete: () => {
            landing = undefined;
            open();
            lay();
          },
        }),
      };
      landing = opening;
      if (tab.folded) open();
      lay();
    });

  lay();

  return {
    render(next: Chronicle): void {
      standing = next;
      lay();
    },
    play(stage) {
      if (stage.kind === 'change' && stage.name === 'reached') {
        for (const row of achievementRows) {
          if (!rowIn(stage.before, row.id).reached && rowIn(stage.chronicle, row.id).reached) {
            reach(row);
          }
        }
      }
      if (
        stage.kind === 'change' &&
        !capstoneLanded(stage.before) &&
        capstoneLanded(stage.chronicle)
      ) {
        landing = { phase: 'held' };
      }
      if (stage.kind === 'group' && stage.name === 'capstone-landing') panel.toTop();
      return undefined;
    },
    takeDown: () => {
      takeDown('ended');
    },
    landing: {
      target() {
        if (landing?.phase !== 'held' && landing?.phase !== 'flying') return undefined;
        return boxAcross(tab.folded ? tab.face() : capstoneRow.landsOn(), on.onCanvas);
      },
      flies() {
        if (landing?.phase === 'held') landing = { phase: 'flying' };
      },
      land,
    },
    scrolls: panel,
  };
}

/**
 * A row's form, named `plate`: the rule along its top where `ruled`, and its face holding its name at
 * the left end of its name line.
 */
type RowForm = {
  readonly root: Phaser.GameObjects.Container;
  readonly face: Phaser.GameObjects.Container;
  readonly rule: Phaser.GameObjects.Rectangle;
  readonly named: Phaser.GameObjects.Text;
  /** A text the face holds at the right end of the name line, `<plate>-<end>`, reading nothing. */
  endOf(end: string): Phaser.GameObjects.Text;
  /** The box the row covers, as last laid. */
  box(): Box;
  /** The row laid at `top`, this tall. */
  standAt(top: number, height: number): void;
};

function rowFormOf(
  scene: Phaser.Scene,
  held: Phaser.GameObjects.Container,
  { plate, name, ruled }: { plate: string; name: string; ruled: boolean },
): RowForm {
  const root = scene.add.container(0, 0).setName(plate);
  const rule = faintRule(scene, 0, 0, ROW_WIDTH).setVisible(ruled).setName(`${plate}-rule`);
  const face = scene.add.container(0, 0).setName(`${plate}-face`);
  root.add([rule, face]);
  held.add(root);
  let tall = NAME_ROW;

  const ink = css(LOOK.charcoalInk);
  const nameLine = PAD_Y + NAME_LINE / 2;
  const named = addText(scene, PAD_X, nameLine, name, { ...NAME_STYLE, color: ink })
    .setOrigin(0, 0.5)
    .setName(`${plate}-name`);
  face.add(named);
  return {
    root,
    face,
    rule,
    named,
    endOf(end) {
      const ended = addText(scene, LEDGER.width - PAD_X, nameLine, '', {
        ...TEXT_STYLE,
        color: ink,
      })
        .setOrigin(1, 0.5)
        .setName(`${plate}-${end}`);
      face.add(ended);
      return ended;
    },
    box: () => ({ x: 0, y: root.y, width: LEDGER.width, height: tall }),
    standAt(top, height) {
      root.setY(top);
      tall = height;
    },
  };
}

/**
 * What a row reads under its name line: entries drawn one under the other as the goal is, in one
 * container, `<plate>-goal-run`, each label named as handed; the names in them react to the pointer
 * while the row reads them.
 */
type GoalRead = {
  readonly run: Phaser.GameObjects.Container;
  /** How tall the row stands reading it. */
  readonly height: number;
  /** The names read, reacting, or none. */
  read(on: boolean): void;
  /** The name read under a point of the design space, and nothing where none is. */
  nameAt(at: Point): Name | undefined;
  /** The small card of the name read under the pointer raised, or none. */
  point(at: Point | undefined): void;
  /** Cut to the box of its row standing there on its stratum, as it reads while its row turns, or uncut. */
  cut(at: Box | undefined): void;
};

function goalReadOf(
  scene: Phaser.Scene,
  { face, plate, on }: { face: Phaser.GameObjects.Container; plate: string; on: Stratum },
  entries: readonly { readonly entry: string; readonly label: string }[],
  small: SmallCards,
): GoalRead {
  const run = scene.add.container(0, 0).setName(`${plate}-goal-run`);
  face.add(run);
  const { stencil, mask } = cutToStencil(scene, run, on.camera);
  mask?.setActive(false);
  const drawn: Name[] = [];
  let lines = 0;
  for (const { entry, label } of entries) {
    const at = { x: PAD_X, y: PAD_Y + NAME_LINE + TEXT_LINE * lines + TEXT_LINE / 2 };
    const one = drawRun(scene, run, entry, at, LEDGER.width - 2 * PAD_X, LOOK.charcoalInk);
    one.label.setName(label);
    drawn.push(...one.names);
    lines += one.lines;
  }
  let names: readonly Name[] = drawn;
  const nameAt = ({ x, y }: Point): Name | undefined => namedAt(run, names, x, y);
  return {
    run,
    height: NAME_ROW + TEXT_LINE * lines,
    read(on) {
      names = on ? drawn : [];
      face.setData('names', names);
    },
    nameAt,
    point(at) {
      const under = at === undefined ? undefined : nameAt(at);
      small.over(
        under === undefined ? undefined : { name: under, where: () => spotOn(run, under) },
      );
    },
    cut(at) {
      mask?.setActive(at !== undefined);
      if (at !== undefined) {
        stencil.setPosition(at.x + at.width / 2, at.y + at.height / 2).setSize(at.width, at.height);
      }
    },
  };
}

/**
 * The capstone's row: its name and the word naming it the capstone until it lands, its count, what
 * passes it and what it lays on every turn after, glowing; under the pointer lighter, a left click and
 * a right click off a name raising the capstone's window, the left letting go of what is aimed first.
 */
function createCapstoneRow(
  scene: Phaser.Scene,
  held: Phaser.GameObjects.Container,
  catalogue: Catalogue,
  id: string,
  presses: {
    readonly unaim: () => void;
    readonly capstone: () => void;
    readonly small: SmallCards;
    readonly inspect: (name: Name) => void;
    readonly on: Stratum;
  },
): CapstoneRow {
  const plate = 'pinned-capstone';
  const { need } = capstoneOf(catalogue, id);
  const { root, face, endOf, box, standAt } = rowFormOf(scene, held, {
    plate,
    name: capstoneName(id),
    ruled: false,
  });
  const word = endOf('word').setText(text('capstone.word'));
  const count = endOf('count');
  const lays = capstoneLays(id);
  const goal = goalReadOf(
    scene,
    { face, plate, on: presses.on },
    [
      { entry: capstonePasses(id, need), label: `${plate}-goal` },
      ...(lays === undefined ? [] : [{ entry: lays, label: `${plate}-lays` }]),
    ],
    presses.small,
  );
  const veil = createVeil(scene, `${plate}-veil`);
  const glow = createGlow(scene, CAPSTONE_GLOWS.row, `${plate}-glow`);
  root.addAt([...glow.slices, veil], root.list.indexOf(face));
  /** How tall the row was last laid, and how many times its own reach its glow was. */
  let laid = { height: 0, reach: 0 };
  let landing: 'held' | number | undefined;

  /** The box its glow stands on as the row stands that tall, in the row's own space. */
  const glowBox = (height: number): Box => ({
    x: 0,
    // The row stands against the ledger's top: its glow starts under the panel's rim.
    y: STRIP_INSET,
    width: LEDGER.width - STRIP_INSET,
    height: height - STRIP_INSET,
  });

  /** The veil and the glow laid on the row standing that tall, the glow reaching `reach` times its own. */
  const standGlowAndVeil = (height: number, reach: number): void => {
    if (laid.height === height && laid.reach === reach) return;
    laid = { height, reach };
    veilOverStripRow(veil, LEDGER.width, height);
    glow.stand(glowBox(height), reach);
  };

  /** The row as it reads opening that long after the panel landed on it; how tall it stands. */
  const opening = (standing: Chronicle, top: number, elapsed: number): number => {
    const { closed, word: kept, read } = capstoneRowAt(elapsed);
    const height = goal.height - (goal.height - NAME_ROW) * closed;
    standAt(top, height);
    word.setVisible(kept > 0).setAlpha(kept);
    count
      .setText(text('achievement.count', { count: capstoneCountOn(catalogue, standing), need }))
      .setVisible(need > 1 && read > 0)
      .setAlpha(read);
    goal.run.setVisible(read > 0).setAlpha(read);
    goal.read(closed === 0);
    const { tx, ty } = root.getWorldTransformMatrix();
    goal.cut(closed > 0 ? { x: tx, y: ty, width: LEDGER.width, height } : undefined);
    const coming = glowComingInAt(elapsed);
    standGlowAndVeil(height, coming.reach);
    glow.strength(coming.strength);
    return height;
  };

  /** The row as it reads landed, or not, as the chronicle stands; how tall it stands. */
  const atRest = (standing: Chronicle, top: number, landed: boolean): number => {
    const height = landed ? goal.height : NAME_ROW;
    standAt(top, height);
    word.setVisible(!landed).setAlpha(1);
    count
      .setText(text('achievement.count', { count: capstoneCountOn(catalogue, standing), need }))
      .setVisible(landed && need > 1)
      .setAlpha(1);
    goal.run.setVisible(landed).setAlpha(1);
    goal.read(landed);
    goal.cut(undefined);
    glow.strength(landed ? 1 : 0);
    standGlowAndVeil(height, 1);
    return height;
  };

  return {
    held: {
      get box() {
        return box();
      },
      reactions: {
        point(at) {
          veil.setVisible(at !== undefined);
          goal.point(at);
        },
        rests: (at) => goal.nameAt(at) !== undefined,
        inspect(at) {
          const under = goal.nameAt(at);
          if (under === undefined) presses.capstone();
          else presses.inspect(under);
        },
      },
      press: () => {
        presses.unaim();
        presses.capstone();
      },
    },
    lay(standing, top) {
      const landed = capstoneLanded(standing);
      if (!landed || landing === undefined) return atRest(standing, top, landed);
      if (landing === 'held') return atRest(standing, top, false);
      return opening(standing, top, landing);
    },
    landing(at) {
      landing = at;
    },
    landsOn() {
      const { tx, ty } = root.getWorldTransformMatrix();
      const { x, y, width, height } = glowBox(NAME_ROW);
      return { x: tx + x, y: ty + y, width, height };
    },
  };
}

/**
 * One achievement's row: its name, its count and its goal while the achievement is not reached, its
 * name line alone in the reached ink once it is, and the rule along its top; a name in the goal
 * reacts to the rest and the right click.
 */
function createRow(
  scene: Phaser.Scene,
  held: Phaser.GameObjects.Container,
  catalogue: Catalogue,
  { id, technology, need }: Pinned,
  { small, inspect, on }: { small: SmallCards; inspect: (name: Name) => void; on: Stratum },
): AchievementRow {
  const plate = `pinned-achievement-${technology}`;
  const name = technologyName(technology);
  const reachedName = text('achievement.reached', { achievement: name });
  const { root, face, rule, named, endOf, box, standAt } = rowFormOf(scene, held, {
    plate,
    name,
    ruled: true,
  });
  const count = endOf('count');

  const lit = [
    scene.add.rectangle(0, 0, ROW_WIDTH, NAME_ROW, LOOK.influence),
    scene.add
      .rectangle(0, 0, ROW_WIDTH, NAME_ROW, LOOK.influence)
      .setBlendMode(Phaser.BlendModes.ADD),
  ].map((part) => part.setOrigin(0).setVisible(false));
  root.addAt(lit, root.list.indexOf(face));

  // Measured off the entry itself, or the name jumps as the row comes to rest reading it.
  const wide = named.setText(reachedName).width;
  const step = wide - named.setText(name).width;
  const check = addText(
    scene,
    0,
    named.y,
    reachedName.slice(0, reachedName.indexOf(name)).trimEnd(),
    { ...NAME_STYLE, color: css(LOOK.charcoalInk) },
  )
    .setOrigin(0.5)
    .setName(`${plate}-check`)
    .setVisible(false);
  check.setX(PAD_X + check.width / 2);
  face.add(check);

  const goal = goalReadOf(
    scene,
    { face, plate, on },
    [{ entry: achievementGoal(id, need), label: `${plate}-goal` }],
    small,
  );
  const fullHeight = goal.height;
  const goalRun = goal.run;

  /** How long after its reach the row stands at the designed speed, and nothing at rest. */
  let elapsed: number | undefined;

  /** The row at rest as the chronicle stands; how tall it stands. */
  const atRest = (standing: Chronicle, top: number): number => {
    const row = rowIn(standing, id);
    const { reached } = row;
    const height = reached ? NAME_ROW : fullHeight;
    standAt(top, height);
    goalRun.setVisible(!reached).setAlpha(1);
    goal.read(!reached);
    inked(named, reached ? LOOK.reachedAchievementInk : LOOK.charcoalInk);
    named.setText(reached ? reachedName : name).setX(PAD_X);
    inked(check, LOOK.charcoalInk);
    check.setVisible(false).setAlpha(1).setScale(1);
    count
      .setText(text('achievement.count', { count: countOn(catalogue, standing, row), need }))
      .setVisible(!reached && need > 1)
      .setAlpha(1);
    for (const part of lit) part.setVisible(false);
    return height;
  };

  /** The row that long after its reach; how tall it stands. */
  const reaching = (since: number, top: number): number => {
    const change = rowChangeAt(since, { open: fullHeight, reached: NAME_ROW });
    standAt(top, change.height);
    goalRun.setVisible(change.faded < 1).setAlpha(1 - change.faded);
    goal.read(false);
    const ink = colourOver(LOOK.reachedAchievementInk, LOOK.charcoalInk, change.inked);
    inked(named, ink);
    named.setText(name).setX(PAD_X + step * change.came);
    inked(check, ink);
    check
      .setVisible(change.came > 0)
      .setAlpha(change.came)
      .setScale(checkMarkScale(change.progress));
    count
      .setText(text('achievement.count', { count: need, need }))
      .setVisible(need > 1 && change.faded < 1)
      .setAlpha(1 - change.faded);
    const { laid, added } = litAt(change.progress);
    lit[0]
      .setSize(ROW_WIDTH, change.height)
      .setFillStyle(LOOK.influence, laid)
      .setVisible(laid > 0);
    lit[1]
      .setSize(ROW_WIDTH, change.height)
      .setFillStyle(LOOK.influence, added)
      .setVisible(added > 0);
    return change.height;
  };

  return {
    id,
    root,
    open: fullHeight,
    held: {
      get box() {
        return box();
      },
      reactions: {
        point: goal.point,
        rests: (at) => goal.nameAt(at) !== undefined,
        inspect(at) {
          const under = goal.nameAt(at);
          if (under !== undefined) inspect(under);
        },
      },
    },
    lay(standing, top) {
      return elapsed === undefined ? atRest(standing, top) : reaching(elapsed, top);
    },
    reaching(since) {
      elapsed = since;
      if (since === undefined) goal.cut(undefined);
    },
    ruled(on) {
      rule.setVisible(on);
    },
    onScreen() {
      const { tx, ty } = root.getWorldTransformMatrix();
      return {
        x: tx,
        y: ty,
        width: ROW_WIDTH,
        height: box().height,
        stamp: { x: check.x, y: check.y },
      };
    },
    cut(at) {
      const cutting = elapsed !== undefined && elapsed > 0 && goalRun.visible;
      goal.cut(cutting ? at : undefined);
    },
  };
}
