import Phaser from 'phaser';
import { CATALOGUE } from '../content/catalogue';
import {
  agesReached,
  type Campaign,
  type CampaignCivilization,
  type Choices,
  influenceCardsIn,
  openingChoices,
  paidGivenUp,
} from '../rules/campaign';
import type { Catalogue } from '../rules/catalogue';
import { biomeKind } from '../rules/map-kinds';
import type { Chronicle } from '../rules/state';
import { standBrowse } from './browse';
import { createFootBubble } from './card-face';
import { openChronicle } from './chronicle-scene';
import { createPile } from './civilization-pile';
import { offerEntries } from './debug-console';
import {
  addText,
  awayUnder,
  CLICKS,
  COVERED,
  corners,
  DESIGN_WIDTH,
  hexagon,
  holdDesignSpace,
  MARGIN,
  onClick,
  reactsTo,
  UI_FONT,
} from './design-space';
import { UNSIGNED } from './face';
import { clustersOf, withAge } from './launch-layout';
import { css, LOOK } from './look';
import { backLeavesForMainMenu } from './main-menu';
import { groundColourOf, terrainColourOf } from './marks';
import { resetMenu, warnOfLaunch } from './menu-scene';
import { ROOM, wearNavbar } from './navbar';
import { overlayOf } from './overlay-scene';
import { type CountedLine, laidLine, ledgerRowsOf, paymentLedgerOf } from './payment-ledger';
import { campaignHeld, type Opening, savedOpening } from './save-entry';
import { inspectedThrough, type Laying, layingOf } from './stack';
import { ageName, regionName, type TextKey, text, whereChronicleStands } from './text';

const LEFT = ROOM.x + MARGIN;
const RIGHT = DESIGN_WIDTH - MARGIN;

const ARROW_TOP = 110;
const ARROW_HEIGHT = 64;
const NOTCH = 0.4 * ARROW_HEIGHT;
const ARROW_GROWTH = 0.14 * ARROW_HEIGHT;

const CLUSTER_Y = 310;
const CLUSTER_FIRST = LEFT + 70;
const CLUSTER_APART = 170;
const HEX_RADIUS = 21;
const CLUSTER_GROWTH = 1.15;
const REGION_NAME_Y = 390;

const PILE_FIRST = LEFT + 30;
const PILE_APART = 190;
const PILE_TOP = 476;

const BUTTON_WIDTH = 300;
const BUTTON_HEIGHT = 44;
const BUTTON_GAP = 24;
const LAUNCH_BOTTOM = 696;

const EDGE = 2;

const INK = css(LOOK.ink);
const PALE = css(LOOK.paleInk);
const LABEL_STYLE = { fontFamily: UI_FONT, fontSize: '18px', fontStyle: 'bold', color: INK };
const PALE_STYLE = { ...LABEL_STYLE, color: PALE };
const UNKNOWN_STYLE = { ...LABEL_STYLE, color: css(LOOK.unknownInk) };
const GREYED_STYLE = { ...LABEL_STYLE, color: css(LOOK.greyedInk) };
const LINE_STYLE = { fontFamily: UI_FONT, fontSize: '16px', fontStyle: 'bold', color: INK };

type Row = 'age' | 'region' | 'civilization';

/**
 * An option's drawing, the parts of it a press lands on, how a press on it selects, and whether it
 * fades by its container's strength while unselected, which an option that dims itself does not.
 */
type Option = {
  readonly row: Row;
  readonly option: string;
  readonly selected: boolean;
  readonly parts: readonly Phaser.GameObjects.GameObject[];
  readonly hits: readonly Phaser.GameObjects.GameObject[];
  readonly fades: boolean;
};

/**
 * What Continue reads under where the chronicle stands, as the ending screen's ledger reads it
 * without the influence: each achievement it has reached under its technology's name, then each
 * influence card it holds that carries influence, in the collection's order.
 */
function heldReadingsOf(catalogue: Catalogue, chronicle: Chronicle): CountedLine[] {
  const reached = chronicle.achievements.filter(({ reached }) => reached).map(({ id }) => id);
  const held = influenceCardsIn(catalogue, chronicle).map(({ id, copies, influence }) => ({
    id,
    copies,
    influence,
    ended: false as const,
  }));
  return ledgerRowsOf(catalogue, chronicle.age, reached, held);
}

/** What Continue reads under its label: where the chronicle stands, then what it holds. */
function readingsOf(catalogue: Catalogue, chronicle: Chronicle): CountedLine[] {
  return [{ reads: whereChronicleStands(chronicle) }, ...heldReadingsOf(catalogue, chronicle)];
}

/** A polygon standing on these corners, placed where they are. */
function polygonOn(
  scene: Phaser.Scene,
  raw: readonly (readonly [number, number])[],
  fill: number,
): Phaser.GameObjects.Polygon {
  const xs = raw.map(([x]) => x);
  const ys = raw.map(([, y]) => y);
  const x = (Math.min(...xs) + Math.max(...xs)) / 2;
  const y = (Math.min(...ys) + Math.max(...ys)) / 2;
  return scene.add.polygon(x, y, corners(raw.flat()), fill);
}

/** A polygon reacting to a press on its own shape, not on the box around it. */
function pressedOnShape(polygon: Phaser.GameObjects.Polygon): Phaser.GameObjects.Polygon {
  return polygon.setInteractive(polygon.geom, Phaser.Geom.Polygon.Contains);
}

/** The time arrow: one segment per age in the order of history, each age not reached unknown. */
function arrowOf(
  { scene, catalogue }: Laying,
  reached: readonly string[],
  age: string,
): { options: Option[]; unknownAges: Phaser.GameObjects.Container[] } {
  const ages = Object.keys(catalogue.ages);
  const each = (RIGHT - LEFT - NOTCH) / ages.length;
  const options: Option[] = [];
  const unknownAges: Phaser.GameObjects.Container[] = [];
  for (const [at, id] of ages.entries()) {
    const known = reached.includes(id);
    const selected = id === age;
    const grow = selected ? ARROW_GROWTH : 0;
    const from = LEFT + at * each;
    const to = from + each;
    const top = ARROW_TOP - grow;
    const bottom = ARROW_TOP + ARROW_HEIGHT + grow;
    const middle = ARROW_TOP + ARROW_HEIGHT / 2;
    const raw: [number, number][] = [
      [from, top],
      [to, top],
      [to + NOTCH, middle],
      [to, bottom],
      [from, bottom],
      ...(at > 0 ? [[from + NOTCH, middle] as [number, number]] : []),
    ];
    const segment = polygonOn(scene, raw, known ? groundColourOf(id) : LOOK.unknownFill);
    const x = from + each / 2 + NOTCH / 2;
    if (!known) {
      segment.setStrokeStyle(EDGE, LOOK.arrowEdge);
      const label = addText(scene, x, middle, text('launch.unknown-age'), UNKNOWN_STYLE).setOrigin(
        0.5,
      );
      unknownAges.push(
        scene.add
          .container(0, 0, [segment, label])
          .setName(`launch-age-${id}`)
          .setData('selected', false),
      );
      continue;
    }
    segment.setStrokeStyle(EDGE, selected ? LOOK.selected : LOOK.arrowEdge);
    const name = addText(scene, x, middle, ageName(id), PALE_STYLE).setOrigin(0.5);
    options.push({
      row: 'age',
      option: id,
      selected,
      parts: [segment, name],
      hits: [pressedOnShape(segment)],
      fades: true,
    });
  }
  return { options, unknownAges };
}

/**
 * The selected age's regions in a row, each a cluster of seven hexagons over its name, each region the
 * campaign has not reached unknown.
 */
function regionsOf(
  { scene, catalogue }: Laying,
  campaign: Campaign,
  age: string,
  region: string,
): { options: Option[]; unknownRegions: Phaser.GameObjects.Container[] } {
  const touching = Math.sqrt(3) * HEX_RADIUS;
  const colourOf = (biome: string): number => terrainColourOf(biomeKind(catalogue, biome).origin);
  const options: Option[] = [];
  const unknownRegions: Phaser.GameObjects.Container[] = [];
  const clusters = clustersOf(catalogue, campaign, age);
  for (const [at, { region: id, reached, biomes }] of clusters.entries()) {
    const selected = id === region;
    const x = CLUSTER_FIRST + at * CLUSTER_APART;
    const hexagons = biomes.map((biome, place) => {
      const angle = (Math.PI / 3) * (place - 1);
      const away = place === 0 ? 0 : touching;
      return scene.add.polygon(
        away * Math.cos(angle),
        away * Math.sin(angle),
        hexagon(HEX_RADIUS),
        reached ? colourOf(biome) : LOOK.unknownFill,
      );
    });
    if (!reached) {
      for (const shape of hexagons) shape.setStrokeStyle(1, LOOK.regionEdge);
      const label = addText(scene, 0, 0, text('launch.unknown-region'), UNKNOWN_STYLE).setOrigin(
        0.5,
      );
      unknownRegions.push(
        scene.add
          .container(x, CLUSTER_Y, [...hexagons, label])
          .setName(`launch-region-${id}`)
          .setData('selected', false),
      );
      continue;
    }
    for (const shape of hexagons) {
      pressedOnShape(
        shape.setStrokeStyle(selected ? EDGE : 1, selected ? LOOK.selected : LOOK.regionEdge),
      );
    }
    const cluster = scene.add
      .container(x, CLUSTER_Y, hexagons)
      .setScale(selected ? CLUSTER_GROWTH : 1);
    const name = addText(scene, x, REGION_NAME_Y, regionName(id), PALE_STYLE)
      .setOrigin(0.5)
      .setInteractive();
    options.push({
      row: 'region',
      option: id,
      selected,
      parts: [cluster, name],
      hits: [...hexagons, name],
      fades: true,
    });
  }
  return { options, unknownRegions };
}

/** The campaign's civilizations in a row, each its pile, a right click on it raising its browse. */
function pilesOf(
  laying: Laying,
  civilizations: Readonly<Record<string, CampaignCivilization>>,
  civilization: string,
  browse: (civilization: string) => void,
): Option[] {
  const { scene, inspecting } = laying;
  return Object.entries(civilizations).map(([id, owned], at): Option => {
    const selected = id === civilization;
    const pile = createPile(
      laying,
      owned,
      {
        left: PILE_FIRST + at * PILE_APART,
        top: PILE_TOP,
        stands: selected ? 'selected' : 'unselected',
      },
      `launch-civilization-${id}`,
      () => {
        browse(id);
      },
    );
    const zone = inspectedThrough(scene, pile, inspecting.on);
    return {
      row: 'civilization',
      option: id,
      selected,
      parts: [...pile.parts, zone],
      hits: [zone],
      fades: false,
    };
  });
}

/** The launch screen: the three choices in bands under their words, and Continue over Launch. */
export class LaunchScreen extends Phaser.Scene {
  constructor() {
    super('launch');
  }

  create(): void {
    holdDesignSpace(this, this.cameras.main);
    const { content, bubbles, tooltip } = wearNavbar(this, 'launch');
    backLeavesForMainMenu(this);
    const away = awayUnder(this);
    const overlay = overlayOf(this);
    const { large, open: browse } = standBrowse(overlay, CATALOGUE, (up) => {
      away('overlay', up);
    });
    resetMenu(this, (under) => {
      away('menu', under);
      if (under) overlay.input.emit(COVERED);
    });
    const laying = layingOf(this, CATALOGUE, UNSIGNED, {
      on: bubbles,
      smallOn: bubbles,
      footBubble: createFootBubble(tooltip),
      large,
    });
    const campaign = campaignHeld();
    const reached = agesReached(CATALOGUE, campaign);
    let chosen: Choices = openingChoices(CATALOGUE, campaign);
    let root: Phaser.GameObjects.Container | undefined;

    const open = (opening: Opening): void => {
      openChronicle(this.scene, opening);
    };
    offerEntries(this, {
      seed: {
        reads: () => savedOpening()?.resumed.seed,
        launch: (seed) => {
          open({ ...chosen, seed });
        },
      },
      veiled: undefined,
      unit: undefined,
    });

    const select = (row: Row, option: string): void => {
      switch (row) {
        case 'age':
          chosen = withAge(CATALOGUE, campaign, chosen, option);
          lay();
          return;
        case 'region':
          chosen = { ...chosen, region: option };
          lay();
          return;
        case 'civilization':
          chosen = { ...chosen, civilization: option };
          lay();
          return;
      }
      const unlisted: never = row;
      throw new Error(`no launch row is ${JSON.stringify(unlisted)}`);
    };

    const drawn = ({
      row,
      option,
      selected,
      parts,
      hits,
      fades,
    }: Option): Phaser.GameObjects.Container => {
      for (const hit of hits) {
        reactsTo(hit, () => CLICKS);
        onClick(hit, () => select(row, option));
      }
      return this.add
        .container(0, 0, [...parts])
        .setName(`launch-${row}-${option}`)
        .setData('selected', selected)
        .setAlpha(fades && !selected ? LOOK.unselected : 1);
    };

    const word = (key: TextKey, y: number): Phaser.GameObjects.Text =>
      addText(this, LEFT, y, text(key), PALE_STYLE).setOrigin(0, 0.5);

    const lay = (): void => {
      laying.inspecting.small.down();
      root?.destroy();
      root = this.add.container(0, 0).setName('launch');
      content.add(root);

      const arrow = arrowOf(laying, reached, chosen.age);
      const regions = regionsOf(laying, campaign, chosen.age, chosen.region);
      const lastSelected = (options: Option[]): Option[] => [
        ...options.filter(({ selected }) => !selected),
        ...options.filter(({ selected }) => selected),
      ];
      root.add([
        word('launch.age', 84),
        ...arrow.unknownAges,
        ...lastSelected(arrow.options).map(drawn),
        word('launch.region', 222),
        ...regions.unknownRegions,
        ...regions.options.map(drawn),
        word('launch.civilization', 450),
        ...pilesOf(laying, campaign.civilizations, chosen.civilization, (civilization) => {
          browse(campaignHeld(), civilization);
        }).map(drawn),
        ...buttonsOf(laying, open, () => chosen),
      ]);
    };

    lay();
  }
}

/**
 * Continue over Launch at the room's bottom right: Launch through the launch warning where Continue
 * reads anything under where the chronicle stands, Continue greyed while the save holds none.
 */
function buttonsOf(
  { scene, catalogue }: Laying,
  open: (opening: Opening) => void,
  choices: () => Choices,
): Phaser.GameObjects.GameObject[] {
  const middle = RIGHT - BUTTON_WIDTH / 2;
  const launchY = LAUNCH_BOTTOM - BUTTON_HEIGHT / 2;
  const launch = scene.add
    .rectangle(middle, launchY, BUTTON_WIDTH, BUTTON_HEIGHT, LOOK.button)
    .setName('launch-button')
    .setInteractive();
  reactsTo(launch, () => CLICKS);
  onClick(launch, () => {
    const held = savedOpening();
    if (held === undefined || heldReadingsOf(catalogue, held.resumed).length === 0) {
      open(choices());
      return;
    }
    const { resumed } = held;
    const paid = paidGivenUp(catalogue, campaignHeld(), resumed);
    const pays = paymentLedgerOf(catalogue, resumed.age, paid);
    warnOfLaunch(scene, pays, () => open(choices()));
  });
  const launchLabel = addText(scene, middle, launchY, text('launch.button'), LABEL_STYLE)
    .setOrigin(0.5)
    .setName('launch-button-label');

  const saved = savedOpening();
  const label = addText(
    scene,
    middle,
    0,
    text('launch.continue'),
    saved === undefined ? GREYED_STYLE : LABEL_STYLE,
  )
    .setOrigin(0.5, 0)
    .setName('launch-continue-label');
  const lines = (saved === undefined ? [] : readingsOf(catalogue, saved.resumed)).map(
    (reading, index) => laidLine(scene, reading, LINE_STYLE, `launch-continue-line-${index}`),
  );
  const height = BUTTON_HEIGHT + lines.reduce((sum, line) => sum + line.height, 0);
  const top = LAUNCH_BOTTOM - BUTTON_HEIGHT - BUTTON_GAP - height;
  const face = scene.add
    .rectangle(
      middle,
      top + height / 2,
      BUTTON_WIDTH,
      height,
      saved === undefined ? LOOK.greyedFill : LOOK.button,
    )
    .setName('launch-continue');
  if (saved !== undefined) {
    face.setInteractive();
    reactsTo(face, () => CLICKS);
    onClick(face, () => open(saved));
  }
  let y = top + (BUTTON_HEIGHT - label.height) / 2;
  label.setY(y);
  y += label.height;
  for (const line of lines) {
    line.place(middle - line.width / 2, y);
    y += line.height;
  }
  return [launch, launchLabel, face, label, ...lines.flatMap(({ parts }) => parts)];
}
