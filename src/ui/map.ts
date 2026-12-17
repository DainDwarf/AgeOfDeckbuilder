import Phaser from 'phaser';
import type { GivenTo } from '../rules/cards';
import {
  ageOf,
  type Catalogue,
  captureOf,
  damageOf,
  fullHealth,
  inCanoe,
} from '../rules/catalogue';
import {
  anythingByHand,
  apply,
  broughtInRange,
  byHand,
  outcome,
  reckoned,
  type Step,
  type UnitCommand,
  unitsToAct,
} from '../rules/chronicle';
import { claimable, givingYield, type ReassignCommand } from '../rules/city';
import { preparedAs } from '../rules/enemies';
import {
  type BuildingTypeId,
  cornerKey,
  cornersOf,
  distance,
  neighbours,
  sameTile,
  type Tile,
  type TileCoords,
  type TilesBeside,
  tileAt,
  tileKey,
  tilesBeside,
} from '../rules/map';
import { neutralBuilding } from '../rules/map-kinds';
import { RESOURCES, type Resource } from '../rules/resources';
import { inSight, unitShown } from '../rules/sight';
import type { Stage } from '../rules/stages';
import {
  assignedTo,
  type Chronicle,
  CITY_FACTIONS,
  type CityFaction,
  type Cost,
  cityOn,
  cityRows,
  cityTileOf,
  dealWaiting,
  holderOf,
  holds,
  type Snapshot,
} from '../rules/state';
import {
  everyUnit,
  type Faction,
  type Landing,
  pathTo,
  type Unit,
  unitAt,
  unitOf,
} from '../rules/units';
import { tileYield } from '../rules/yields';
import type { Press } from './bindings';
import { type Bob, unitBob } from './bob';
import { AIM_BREATH, type Breath, breathe, SELECTION_BREATH } from './breath';
import { BROUGHT, type Brought, builtFoot } from './built-flourish';
import { stopMotion } from './card-motion';
import {
  barBetween,
  CITY_BAR_STOCKS,
  type CityBar,
  type CityBarStock,
  cityBarOf,
} from './city-bar';
import { between, CITY_PIECES, type CityPiece } from './city-mode-change';
import {
  type Box,
  boxAcross,
  cutTexts,
  onResize,
  type Point,
  type Stratum,
  whileUp,
} from './design-space';
import { glyphMark } from './glyphs';
import { type HealthBar, healthBarOf } from './health-bar';
import { herdWander } from './herd-wander';
import { boxRound } from './launch-layout';
import { createLogRings, type Ringed } from './log-rings';
import { LOOK } from './look';
import {
  createBorder,
  createClaimMarks,
  createDiscShadow,
  createHexGrid,
  createReach,
  discInside,
  type GivingWay,
  type Reach,
  type WornAsDrawn,
} from './map-border';
import { createMapCamera } from './map-camera';
import { selectionRims, unitRings } from './map-fade';
import {
  blowFlourishMark,
  borderFlourishMark,
  builtFlourishMark,
  captureFlourishMark,
  growFlourishMark,
  growLightMark,
  killedFlourishMark,
  type StandingBadge,
  takenFlourishMark,
  takenRedMark,
  unitMadeFlourishMark,
} from './map-flourish';
import { createMapGrab } from './map-grab';
import {
  asBuildingPatch,
  asDarkened,
  asPieces,
  asUnit,
  asUnitHealthBar,
  fogDark,
  paintedBoxOf,
  positionOf,
  roofOf,
  type TileDark,
  tileFace,
  type UnitShade,
  unitBobbed,
  unitMarker,
  unitStandsAt,
} from './map-marks';
import {
  type Coming,
  createMapMotion,
  type FaceChange,
  type SightOn,
  type Swap,
  type TileChange,
} from './map-motion';
import {
  asHeldMark,
  asIcon,
  asRowDisc,
  asSitePointer,
  asTerrain,
  asVoid,
  buildingStandsAs,
  cityBarMarker,
  darkenSitePointer,
  ditchesOf,
  featureMarksOn,
  givenPlate,
  glyphToUnitMark,
  heldMark,
  improvementLyingOf,
  improvementMarksOn,
  lyingOf,
  type Mark,
  mapHexagon,
  type PopulationBadge,
  populationBadge,
  rowDisc,
  shoreOn,
  showCityBadge,
  showCityBar,
  showGiven,
  showThreshold,
  showTileSign,
  showTileYield,
  sitePointerAs,
  sitePointerMarker,
  type TileObjects,
  thresholdMark,
  tileSignMarker,
  unitMotionTargets,
  wearing,
  yieldPatch,
  yieldRiseMark,
} from './map-own-marks';
import { createPath } from './map-path';
import {
  asPressedStraight,
  asRiverMouth,
  asRiverPiece,
  type RiverPiece,
  riverPieces,
} from './map-rivers';
import type { MapStrata } from './map-scene';
import { createMarble } from './marble';
import { MARBLE_REPEAT } from './marble-picture';
import {
  BUILDING_SHEET,
  buildingPaintingsOf,
  FACE_SHEET,
  FEATURE_DISC,
  FEATURE_SHEET_KEY,
  facePaintingOn,
  featureIconOf,
  featureToldOn,
  ICON_WIDTH,
  IMPROVEMENT_DISC,
  onBuildingPatch,
  paintingOn,
  RIVER_SHEET,
  ROW_RISE,
  rowOf,
  SQUASH,
  TILE_SIZE,
  TILE_WIDTH,
} from './marks';
import { type Commanded, NO_REACTION, type Pointing, reactsTo, thingUnder } from './pointer';
import { asPainted, poolOf, rootedPoolOf } from './pool';
import { smokeOverRoofs } from './smoke-over-roofs';
import { VEILS_ON, type Veils } from './veils';
import { createWarStamps } from './war-stamps';

/** How far over its tile's row a face crossfading in stands, short of the row in front. */
const CROSSFADE_RISE = 0.5;

/** How far over the face it lies on a beach stands: short of a face crossfading in over that one. */
const SHORE_RISE = 0.25;

/** How far over its tile's row a building's pieces stand: over its patch, short of the row in front. */
const PIECES_RISE = 0.5;

/**
 * Where a live unit's marker stands among the units, over a unit the fog keeps at 0, and where the
 * one a press carries stands, over them all.
 */
const UNIT_DEPTH = 1;
const CARRIED_DEPTH = 2;

/** What a tile inside the border shows of itself while city mode is on: every resource it yields. */
const EVERY_RESOURCE: ReadonlySet<Resource> = new Set(RESOURCES);

/** Where a tile's face stands on the map's own surface, for whatever stands beside it there. */
export type TileFace = {
  readonly x: number;
  readonly y: number;
  /** How far the face reaches from its middle, in map units. */
  readonly radius: number;
};

/** A tile a press landed on, and where it stands for whatever floats beside it. */
export type PressedTile = {
  readonly tile: TileCoords;
  readonly at: TileFace;
};

/** What the map draws of a tile: the face it draws, and the snapshot it draws it from, if it does. */
export type Drawn = {
  readonly tile: Tile;
  /**
   * The snapshot the face is drawn from, whoever stood on it included, and none where the face is the
   * tile as it stands: a snapshot answers for its tile whole.
   */
  readonly snapshot?: Snapshot;
};

/**
 * What a card being aimed admits as the map shows it: the tiles it lights, the tiles whose units it
 * rings, what its play at a tile it lights would give, read on the faces the map draws, and whether
 * the player's city cannot pay for it.
 */
export type AimShown = {
  readonly tiles: readonly TileCoords[];
  readonly units: readonly TileCoords[];
  readonly gives: (tile: TileCoords, faces: TilesBeside) => readonly GivenTo[];
  readonly unaffordable: boolean;
};

/**
 * The claim being aimed as the map shows it at a tile the player's city may claim: what it asks for
 * there and whether the city cannot pay for it, and what a left click there is.
 */
export type ClaimShown = {
  readonly asks: (tile: TileCoords) => ClaimAsked;
  readonly chosen: (at: PressedTile) => void;
};

/** What the claim asks for at a tile, and whether the player's city cannot pay for it there. */
type ClaimAsked = { readonly cost: Cost; readonly unaffordable: boolean };

export type MapView = {
  render(chronicle: Chronicle): void;
  play(stage: Stage): Promise<void> | undefined;
  /** What the play-out waits for ahead of the stage, and nothing where it waits for nothing. */
  holdsAhead(stage: Stage): Promise<void> | undefined;
  /**
   * Which tiles a stage leaving this chronicle plays on, asked as the stage plays, or with the
   * chronicle the map would stand on for a stage that never played.
   */
  sightOn(chronicle: Chronicle, standing?: Chronicle): SightOn;
  /**
   * Every yield rising over its tile, every flourish of a tile entering a border, of a building built,
   * of a city growing, of a population taken, of a blow, of a unit killed or of a capture and every
   * stamp of war declared taken off the map; a render takes none down.
   */
  takeDownRisesAndFlourishes(): void;
  /**
   * The Hostile glyph stamped over each unit of the neutral's on a tile drawn live on this chronicle
   * and over its city where the map draws it, nearer `from` first, waited on by nothing.
   */
  stampWar(chronicle: Chronicle, from: TileCoords | undefined): void;
  /**
   * Lights the tiles it is given and rings the units, those the map draws, aims at their tiles,
   * plates what the lit tile the pointer is on would give, and answers the way to let the aim go,
   * which `released` follows.
   */
  aimTile(
    admitted: AimShown,
    chosen: (tile: TileCoords) => void,
    refused: (at: PressedTile) => void,
    released: () => void,
  ): () => void;
  /**
   * Where the pointer is on the map, it being on this thing: on a drawn tile or beside the tiles;
   * nothing where the thing is none of the map's.
   */
  placeOf(
    on: Phaser.GameObjects.GameObject | undefined,
  ): { readonly tile: TileCoords | undefined } | undefined;
  /** Whether the last press of that button landed on the map carried it or what it took hold of. */
  carried(press: Press): boolean;
  /**
   * A left click on a drawn tile: the aim's while one stands, else the step or the attack of the unit
   * lit where it lights that tile or marks the unit on it, else the claim's where it marks the tile,
   * else the tile reported to `onPress`.
   */
  click(tile: TileCoords): void;
  /** Whether the selected unit lights or marks anything: it is being aimed. */
  unitBeingAimed(): boolean;
  /**
   * Reports a click on a drawn tile to `clicked`, `acts` saying whether one on that tile acts on the
   * selection; `commanded` is the step or the attack a click or a drag onto a lit unit's tile is, and
   * `reassigned` the population a drag in city mode carries. Called once.
   */
  onPress(
    clicked: (found: PressedTile) => void,
    acts: (tile: TileCoords) => boolean,
    zoomed: () => void,
    commanded: (command: UnitCommand) => void,
    reassigned: (command: ReassignCommand) => void,
  ): void;
  /**
   * Rings the unit the map draws on the selected tile, in sight or kept in fog, and lights what it
   * can do where `unit` asks for it, city mode is off and no deal waits, else rims the tile, the rim
   * held until the tile's flourish ends where `rim` says so; each breathes anew from rest, the attack's rings with it.
   */
  markSelected(tile: TileCoords | undefined, unit: boolean, rim?: RimDrawing): void;
  /** Whether `markSelected` on the tile, asking for its unit or not, would select what is selected. */
  isSelected(tile: TileCoords, unit: boolean): boolean;
  /** Whether what is selected is the unit drawn on the selected tile, and not the tile. */
  unitSelected(): boolean;
  /** Where a tile's face stands, for whatever floats beside a tile no press picked out. */
  faceOf(tile: TileCoords): TileFace;
  /** The box about a tile's hexagon on the canvas, as the map stands now. */
  tileOnCanvas(tile: TileCoords): Box;
  /** A tile named as a press landed on it names it: where its face stands goes with it. */
  pressedOn(tile: TileCoords): PressedTile;
  /** The face the map draws of a tile, and nothing at all for a tile it draws none of. */
  drawnAs(tile: TileCoords): Drawn | undefined;
  /**
   * Shows what every tile yields of these resources, a glyph for each point of it on the tile's
   * patch; an empty set takes the overlay down.
   */
  showYields(shown: ReadonlySet<Resource>): void;
  /** Whether a press on the map is city mode's: a unit is not selected, nor lit, nor taken hold of. */
  cityMode(on: boolean): void;
  /**
   * City mode's look on the map, as far as the mode stands on each ring of the tiles the player's
   * city holds, its own tile's first, the tiles outside the border with the last.
   */
  showCityMode(rings: readonly number[]): void;
  /** Where the player's city's badge and bars stand at home on the canvas, each the map draws. */
  cityPiecesHome(): Partial<Record<CityPiece, Box>>;
  /**
   * The player's city's badge and bars flown `share` of the way from its tile to the boxes handed
   * on the canvas, faded as far, gone once they land; at home at nothing.
   */
  flyCityPieces(share: number, to: Record<CityPiece, Box>): void;
  /**
   * The claim being aimed, the claim marks on every tile the player's city may claim and the marked
   * tile the pointer is on wearing what the claim asks for; nothing takes both down.
   */
  aimClaim(claim: ClaimShown | undefined): void;
  /** Draws the map under these veils: what the console's two switches take off and put back. */
  showVeils(veils: Veils): void;
  /** Shows or hides the faction sign every unit, every city and every camp wears. */
  showSigns(shown: boolean): void;
  /** Shows or hides the discs of every tile's row, the features' and the improvements', with what they wear. */
  showDiscs(shown: boolean): void;
  /** Shows or hides the hex grid, a line along every edge of every tile. */
  showHexGrid(shown: boolean): void;
  /** Whether the pan and zoom keys and the wheel move the map; they do not while a scrim stands. */
  live(on: boolean): void;
  /**
   * Whether a left press takes hold of the unit or the population it lands on; one that takes hold of
   * nothing pans the map.
   */
  takesHold(on: boolean): void;
  /** Whether the left press held carries the unit or the population it took hold of. */
  pressCarries(): boolean;
  /** Whether the city's bars read what ending the turn would add, or show the stocks alone. */
  reckons(on: boolean): void;
  /** Whether the end of turn is playing out: no unit bobs while it is. */
  turnEnding(on: boolean): void;
  /** Notches of zoom, in above zero, about the pointer. */
  zoom(notches: number): void;
  /** Each tile handed wearing the log's ring of its faction, in place of those worn before. */
  ringLogged(rings: readonly Ringed[]): void;
  /** The map panned, its zoom standing, to centre these tiles in its frame, where the hand moves it. */
  centreOn(tiles: readonly TileCoords[]): void;
  /** Whether a pan `centreOn` started is running. */
  centring(): boolean;
  /** `then` called each time a pan `centreOn` started ends with no other taking over. Called once. */
  onCentred(then: () => void): void;
  /**
   * The map panned at the wall clock's pace, its zoom standing, until it holds these tiles as the
   * end of turn holds a change's, the pan handed back; nothing where it holds them already.
   */
  holdAtWallClock(tiles: readonly TileCoords[]): Phaser.Tweens.Tween | undefined;
};

/** Whether the map shows the discs of every tile's row, the faction signs and the hex grid. */
export type MapDisplays = {
  readonly discs: boolean;
  readonly signs: boolean;
  readonly hexGrid: boolean;
};

/** Where a tile's face stands, at the size every tile is drawn at. */
function faceAt(tile: TileCoords): TileFace {
  return { ...positionOf(tile), radius: TILE_SIZE };
}

/** A tile a press landed on named: where its face stands goes with it. */
function pressedOn(tile: TileCoords): PressedTile {
  return { tile, at: faceAt(tile) };
}

/** A selected tile, and whether the unit drawn on it is what is selected in its place. */
export type MapSelection = { readonly tile: TileCoords; readonly unit: boolean };

/** The selection's rim: its band, and its line along the tile's edge. */
type Rim = readonly [Phaser.GameObjects.Image, Phaser.GameObjects.Polygon];

/** A selected tile's rim drawn at once, or held until the flourish playing on its tile ends. */
export type RimDrawing = 'drawn' | 'held';

/**
 * A unit the lit unit marks, by its number and its tile, and the landing it would step to first where
 * it is not already in range.
 */
type Marked = {
  readonly unit: number;
  readonly tile: TileCoords;
  readonly landing: Landing | undefined;
};

/**
 * What the pointer reads of a unit being aimed: its path to one of its landings, its path to a tile
 * it embarks or disembarks onto, or its attack on a unit it marks.
 */
type PointerReading =
  | { readonly kind: 'path'; readonly landing: Landing }
  | { readonly kind: 'step'; readonly step: Step }
  | { readonly kind: 'attack'; readonly target: Marked };

/** An attack the pointer reads: the unit it is read on, by its number, and the attacker's damage. */
type AttackShown = { readonly unit: number; readonly damage: number };

/** The tile the pointer read it on. */
function readOn(read: PointerReading): TileCoords {
  switch (read.kind) {
    case 'path':
      return read.landing.tile;
    case 'step':
      return read.step.tile;
    case 'attack':
      return read.target.tile;
  }
}

/** The command a left click where the pointer read it is. */
function commandOf(read: PointerReading): Commanded {
  switch (read.kind) {
    case 'path':
    case 'step':
      return 'step';
    case 'attack':
      return 'attack';
  }
}

/** What the map draws of a chronicle and what of it it draws live, by tile key, and the snapshots it draws in fog. */
type Drawing = {
  readonly drawn: ReadonlySet<string>;
  readonly live: ReadonlySet<string>;
  readonly charted: ReadonlyMap<string, Snapshot>;
};

/** What a mark of a tile's face is a mark of. */
type FaceMarkKind =
  | 'feature-lying'
  | 'feature'
  | 'improvement-lying'
  | 'ditch'
  | 'improvement'
  | 'building-patch'
  | 'building'
  | 'city-building'
  | 'site-pointer';

/**
 * One mark a tile's face wears: what it is a mark of and what it is, alike on two faces wearing it,
 * the layer it stands in and the names its objects stand under there, where it stands across the
 * tile, the way to paint it, and the way to darken what a paint of it painted, touching nothing else.
 */
type FaceMark = {
  readonly kind: FaceMarkKind;
  readonly is: string;
  readonly on: Phaser.GameObjects.Layer;
  readonly names: readonly string[];
  readonly x: number;
  paint(dark: TileDark): Mark[];
  darken(painted: readonly Mark[], dark: TileDark): void;
};

/** Images of the map darkened by their tile's dark. */
function tinted(images: readonly Mark[], dark: TileDark): void {
  for (const image of images) asDarkened(image as Phaser.GameObjects.Image, dark);
}

/**
 * What a mark of a tile's face is in a build: stamped and lit as a building or as what an improvement
 * lies as, stamped alone as a ditch, the patch under the building, or growing as any mark comes.
 */
type BuildPart = 'building' | 'lying' | 'ditch' | 'patch' | 'growing';

/** A mark of that kind's part in a build, and what the build it makes of the tile's change brings, where it makes one. */
function inBuild(kind: FaceMarkKind): {
  readonly part: BuildPart;
  readonly brings: Brought | undefined;
} {
  switch (kind) {
    case 'city-building':
      return { part: 'building', brings: 'settle' };
    case 'building':
      return { part: 'building', brings: 'building' };
    case 'improvement':
      return { part: 'growing', brings: 'improvement' };
    case 'improvement-lying':
      return { part: 'lying', brings: undefined };
    case 'ditch':
      return { part: 'ditch', brings: undefined };
    case 'building-patch':
      return { part: 'patch', brings: undefined };
    case 'feature-lying':
    case 'feature':
    case 'site-pointer':
      return { part: 'growing', brings: undefined };
  }
}

/** What a build brings among the marks coming, and nothing where they make no build. */
function broughtBy(coming: readonly FaceMark[]): Brought | undefined {
  return BROUGHT.find((brought) => coming.some(({ kind }) => inBuild(kind).brings === brought));
}

/** The object of that name the group shows, nothing where it shows none: a pool keeps a name on what it hid. */
function shownNamed(on: Phaser.GameObjects.Layer, name: string): Mark | undefined {
  return on.list.find((object) => object.name === name && (object as Mark).visible) as
    | Mark
    | undefined;
}

/** The paintings a stamped mark shows: an image alone, or every image its container shows. */
function paintingsIn(mark: Mark): Phaser.GameObjects.Image[] {
  if (!(mark instanceof Phaser.GameObjects.Container)) return [mark as Phaser.GameObjects.Image];
  // A container from a pool keeps the pieces a larger building wanted, hidden.
  return (mark.list as Phaser.GameObjects.Image[]).filter(({ visible }) => visible);
}

/** The phase city mode stands at on a ring: out of it, partway, or in it. */
function phaseOf(strength: number): 'out' | 'partway' | 'in' {
  if (strength <= 0) return 'out';
  return strength >= 1 ? 'in' : 'partway';
}

/**
 * The face the map draws of a tile, which everything the chronicle screen reads off the map reads
 * too: the tile as it stands where the map draws it live or has no snapshot of it to draw, and the
 * tile its snapshot last saw where it draws it in fog. Nothing for a tile it draws none of.
 */
function faceIn(drawing: Drawing, tile: Tile): Drawn | undefined {
  const key = tileKey(tile);
  if (!drawing.drawn.has(key)) return undefined;
  const snapshot = drawing.charted.get(key);
  if (drawing.live.has(key) || snapshot === undefined) return { tile };
  return { tile: snapshot.tile, snapshot };
}

/** The faces the map draws of these tiles, read beside any tile: what a yield and a beach read there. */
function facesIn(drawing: Drawing, tiles: readonly Tile[]): TilesBeside {
  return tilesBeside(tiles.flatMap((tile) => faceIn(drawing, tile)?.tile ?? []));
}

/**
 * The map and everything standing on it, on a surface of its own that pans and zooms under the UI.
 * Every layer of every tile and every unit are written again on each state change, the border where
 * it moved; and a card is aimed here — the rules say which tiles light up, never this file.
 */
export function createMapView(
  scene: Phaser.Scene,
  strata: MapStrata,
  catalogue: Catalogue,
  chronicle: Chronicle,
  displays: MapDisplays,
): MapView {
  const map = strata.terrain;

  const group = (on: Stratum, name: string): Phaser.GameObjects.Layer => {
    const layer = scene.add.layer().setName(name);
    on.layer.add(layer);
    return layer;
  };

  const inside = discInside(chronicle.tiles);
  const marble = createMarble(scene, MARBLE_REPEAT.chronicle, 'map', inside);
  group(strata.terrain, 'beyond-the-disc').add([
    ...marble.pieces,
    ...createDiscShadow(scene, chronicle.tiles, inside),
  ]);
  const ground = group(strata.terrain, 'terrain');
  const hexGridGroup = group(strata.terrain, 'hex-grid').setVisible(displays.hexGrid);
  const hexGrid = createHexGrid(scene, hexGridGroup, chronicle.tiles);
  const rivers = group(strata.terrain, 'rivers');
  const ditches = group(strata.terrain, 'ditches');
  const lying = group(strata.terrain, 'lying');
  const claimLayer = group(strata.terrain, 'claim-marks');
  const claimMarks = createClaimMarks(scene, claimLayer, chronicle.tiles);
  const border = createBorder(scene, group(strata.terrain, 'border'), chronicle.tiles);
  const built = group(strata.buildings, 'buildings');
  const features = group(strata.buildings, 'features');
  const improvements = group(strata.buildings, 'improvements');
  const sitePointers = group(strata.buildings, 'site-pointers');
  const roofPuffs = group(strata.buildings, 'roof-smoke');
  // On the three layers and never on their marks: every render and every motion writes the marks' own.
  const showDiscs = (on: boolean): void => {
    for (const layer of [features, improvements, sitePointers]) layer.setVisible(on);
  };
  showDiscs(displays.discs);
  const reach = createReach(scene, group(strata.selection, 'lit'), chronicle.tiles);
  const rings = group(strata.selection, 'rings');
  const selected = group(strata.selection, 'selected');
  const aimLit = group(strata.selection, 'aim-lit');
  const pathGroup = group(strata.selection, 'path');
  const path = createPath(scene, pathGroup);
  const logRings = createLogRings(scene, group(strata.selection, 'log-rings'));
  const marks = group(strata.units, 'units');
  // A Layer's alpha fades each child apart (`LayerWebGLRenderer.js:102`), one part showing through
  // another; its filter camera's alpha fades what it composites whole (`renderNodes/Camera.js:317`).
  marks.enableFilters().filterCamera.setAlpha(LOOK.unitsInCityMode);
  const growLights = group(strata.units, 'grow-lights');
  const cityBadgeLayer = group(strata.units, 'city-badges');
  const yieldPatches = group(strata.yields, 'yield-patches');
  const glyphs = group(strata.yields, 'yields');
  const assignedLayer = group(strata.yields, 'assigned-marks');
  const thresholds = group(strata.yields, 'thresholds');
  const rises = group(strata.yields, 'rises');
  const glyphsToUnits = group(strata.yields, 'glyphs-to-units');
  const flourishes = group(strata.yields, 'flourishes');
  /** How many border flourishes' marks the map has made, each line's canvas under a key of its own. */
  let borderFlourishesMade = 0;
  const warStamps = createWarStamps(scene, group(strata.yields, 'war-stamps'));

  /** What each tile of the disc keeps, by its key. */
  const tileObjects: Record<string, TileObjects> = Object.fromEntries(
    chronicle.tiles.map((tile) => {
      const key = tileKey(tile);
      const { x, y } = positionOf(tile);
      const kept = <T extends Mark>(on: Phaser.GameObjects.Layer, mark: T): T => {
        on.add(mark.setPosition(x, y).setVisible(false));
        return mark;
      };
      const featureNames = featureMarksOn(key);
      return [
        key,
        {
          // Added before the face it stands under at the same depth.
          void: kept(ground, asVoid(tileFace(scene), tile).setName(`void-${key}`).setDepth(tile.r)),
          face: kept(ground, tileFace(scene).setName(`tile-${key}`).setDepth(tile.r)),
          shore: kept(
            ground,
            tileFace(scene)
              .setName(`shore-${key}`)
              .setDepth(tile.r + SHORE_RISE),
          ),
          featureDisc: kept(features, rowDisc(scene).setName(featureNames.disc)),
          feature: kept(
            features,
            scene.add.image(0, 0, FEATURE_SHEET_KEY).setName(featureNames.icon),
          ),
        },
      ];
    }),
  );
  const paintedOnTiles = Object.values(tileObjects).flatMap(
    ({ face, shore, featureDisc, feature }) => [face, shore, featureDisc, feature],
  );

  const crossfadePool = poolOf(ground, () => tileFace(scene));
  const lyingPool = poolOf(lying, () => scene.add.image(0, 0, FEATURE_SHEET_KEY));
  const ditchPool = poolOf(ditches, () =>
    scene.add.container(0, 0, [scene.add.image(0, 0, RIVER_SHEET.key)]),
  );
  const buildingPatchPool = poolOf(built, () => scene.add.image(0, 0, BUILDING_SHEET.key));
  const piecesPool = poolOf(built, () => scene.add.container(0, 0));
  const improvementDiscPool = poolOf(improvements, () => rowDisc(scene));
  // The depth alone keeps an icon over its disc: both pools add to one layer in no order of pairs.
  const improvementIconPool = poolOf(improvements, () =>
    scene.add.image(0, 0, FEATURE_SHEET_KEY).setDepth(1),
  );
  const sitePointerPool = poolOf(sitePointers, () => sitePointerMarker(scene));
  const fogUnitPool = poolOf(marks, () => unitMarker(scene));
  const riverPool = poolOf(rivers, () => scene.add.image(0, 0, RIVER_SHEET.key));
  const straightPool = poolOf(rivers, () =>
    scene.add.container(0, 0, [scene.add.image(0, 0, RIVER_SHEET.key)]),
  );
  const glyphPool = poolOf(glyphs, () => glyphMark(scene));
  const yieldPatchPool = poolOf(yieldPatches, () => yieldPatch(scene));
  const heldMarkPool = poolOf(assignedLayer, () => heldMark(scene));
  // Added before the pool makes any mark, so every mark stands over it.
  const leftDisc = heldMark(scene).setVisible(false);
  assignedLayer.add(leftDisc);

  /** The piece each corner of a river wears on the chronicle the map stands on, by the corner's key, and what painted it. */
  let riversWorn = new Map<string, { readonly piece: RiverPiece; readonly painted: Mark[] }>();

  const rims = selectionRims(scene);
  /** The selection's rim and line on no tile, at rest. */
  const rimOf = (): Rim => [
    rims.made(),
    scene.add
      .polygon(0, 0, mapHexagon(TILE_SIZE - 0.5), 0, 0)
      .setStrokeStyle(1, LOOK.selected, LOOK.selectionLine),
  ];
  /** A rim that deep into its breath, from 0 at rest to 1 at its deepest. */
  const rimBreathed = (rim: Rim, deep: number): void => {
    rims.deepened(rim[0], deep);
    for (const mark of rim) mark.setAlpha(1 - 0.25 * deep);
  };
  const selectedRim = rimOf();
  for (const mark of selectedRim) mark.setVisible(false);
  selected.add([...selectedRim]);
  const aimRimPool = rootedPoolOf(aimLit, () => {
    const rim = rimOf();
    return { root: scene.add.container(0, 0, [...rim]), rim };
  });

  const ringOn = unitRings(scene);
  // In a container: a take sets the scale back to one, and the ring is painted at four times its size.
  const ringPool = poolOf(rings, () => scene.add.container(0, 0, [ringOn()]));
  /** A ring that deep into its breath, from 0 at rest to 1 at its deepest. */
  const ringBreathed = (ring: Phaser.GameObjects.Container, deep: number): void => {
    ring.setScale(1 + 0.2 * deep);
  };

  const thresholdOnTile = thresholdMark(scene);
  thresholds.add(thresholdOnTile.root);
  const givenPool = rootedPoolOf(thresholds, () => givenPlate(scene));

  const cityBars: Record<CityBarStock, Phaser.GameObjects.Container> = {
    food: cityBarMarker(scene),
    culture: cityBarMarker(scene),
  };
  cityBadgeLayer.add(CITY_BAR_STOCKS.map((stock) => cityBars[stock]));
  const cityBadges: Record<CityFaction, PopulationBadge> = {
    player: populationBadge(scene, 'player'),
    neutral: populationBadge(scene, 'neutral'),
  };
  for (const whose of CITY_FACTIONS) {
    cityBadgeLayer.add([cityBadges[whose].pill, cityBadges[whose].number]);
  }
  const tileSignPool = poolOf(cityBadgeLayer, () => tileSignMarker(scene));

  /** The marker of each unit of the chronicle the map stands on, by the number it is named by. */
  const unitMarkers = new Map<number, Phaser.GameObjects.Container>();
  /** The bob of each unit's marker that has bobbed, by the unit's number. */
  const bobs = new Map<number, Bob>();
  /** Whether the end of turn is playing out. */
  let endingTurn = false;
  /** The unit a held press carries; nothing while it carries none. */
  let carriedUnit: number | undefined;
  /** The mark drawn on each tile the population stands on while city mode is on, by its tile's key. */
  let assignedMarks = new Map<string, Phaser.GameObjects.Container>();

  let presser: Phaser.GameObjects.Zone | undefined;
  /** What a left click on a drawn tile is while no aim stands. */
  let clickedTile: ((tile: TileCoords) => void) | undefined;
  /** What a left click on a drawn tile is to the aim standing, and nothing while none does. */
  let aimClicked: ((tile: TileCoords) => void) | undefined;
  let rescale: (() => void) | undefined;

  const frame = createMapCamera(scene, map, chronicle.tiles, () => {
    paintAtZoom();
    rescale?.();
  });
  frame.cover(marble.lay);

  /** The resources the yield overlay is showing; empty while it is off. */
  let showing: ReadonlySet<Resource> = new Set();

  /** Whether a press on the map is city mode's: it is while the mode is on, from the press entering it. */
  let marking = false;

  /**
   * How far city mode stands on each ring of the tiles the player's city holds, its own tile's
   * first, the tiles outside its border with the last; and the phase each stood at as the city's
   * marks and yields were last painted.
   */
  let cityRings: readonly number[] = [0];
  let cityPhases = 'out';

  /**
   * How far the player's city's badge and bars have flown off its tile, and where to on the canvas;
   * nothing while they stand at home.
   */
  let cityFlight: { readonly share: number; readonly to: Record<CityPiece, Box> } | undefined;

  /**
   * How far the player's city's badge and bars have scaled up from nothing, and the point they scale
   * about; nothing while they stand whole.
   */
  let cityScale: { readonly share: number; readonly about: Point } | undefined;

  /** Where the player's city's badge and bars stood at home as the map last painted them. */
  const cityPiecesAt: Partial<Record<CityPiece, Box>> = {};

  /** Where the neutral's city's badge stood as the map last painted it, nothing where it painted none. */
  let neutralBadgeAt: Box | undefined;

  /** How many times its size each city's badge swells to about its own middle, nothing while at rest. */
  const swells: Partial<Record<CityFaction, number>> = {};

  /** The way to darken each tile the player's city holds that the map draws live, by its key. */
  const heldDarkens = new Map<string, (dark: TileDark) => void>();

  /**
   * The yields of each tile city mode stands partway on, what shows out of the mode and what in it;
   * and the mark of each tile the city holds while the mode stands on any.
   */
  let yieldsPartway: { readonly tile: TileCoords; readonly out: Mark[]; readonly in: Mark[] }[] =
    [];
  let heldMarksShown: { readonly tile: TileCoords; readonly mark: Mark }[] = [];

  /** The ring of city mode's spread a tile of a chronicle stands on: the outermost outside the border. */
  const ringOf = (chronicle: Chronicle, tile: TileCoords): number => {
    const outermost = cityRings.length - 1;
    const home = cityTileOf(chronicle, 'player');
    if (home === undefined || !holds(chronicle, tile)) return outermost;
    return Math.min(distance(home, tile), outermost);
  };

  /** How far city mode stands on a tile of a chronicle. */
  const modeOn = (chronicle: Chronicle, tile: TileCoords): number =>
    cityRings[ringOf(chronicle, tile)];

  /** The tile wearing the culture threshold and what it asks for; nothing while no tile wears one. */
  let threshold: { readonly tile: TileCoords; readonly cost: Cost } | undefined;

  /**
   * The claim being aimed, and the tiles its marks stand on with what it asks for at each, read as
   * they were painted; nothing and none while it is not.
   */
  let claim: ClaimShown | undefined;
  let claimMarked: readonly (ClaimAsked & { readonly tile: TileCoords })[] = [];

  /**
   * The card being aimed as the pointer reads it: the catcher its aim runs on, the tiles it rims,
   * and what its play at one would give; nothing while no card is aimed.
   */
  let aiming:
    | {
        readonly catcher: Phaser.GameObjects.Zone;
        readonly rimmed: readonly TileCoords[];
        readonly gives: AimShown['gives'];
      }
    | undefined;

  /** The lit tile the pointer is on and what the play there would give; nothing while it is on none. */
  let plated: { readonly tile: TileCoords; readonly gives: readonly GivenTo[] } | undefined;

  /** The breath of the selection's marks, and nothing while nothing is selected or its rim is held. */
  let selectionBreath: Breath | undefined;
  /** The selection whose rim waits for its tile's flourish to end, and nothing while no rim waits. */
  let rimHeld: symbol | undefined;
  /** The breath of the aim's marks, and nothing while no card is aimed. */
  let aimBreath: Breath | undefined;
  /**
   * The selected unit's ring, the rings the aim puts on units and the attack's rings, as the last
   * paint of the rings took them.
   */
  let selectedUnitRing: Phaser.GameObjects.Container | undefined;
  let aimRings: Phaser.GameObjects.Container[] = [];
  let attackRings: Phaser.GameObjects.Container[] = [];

  /**
   * The ground every aim runs on: its own catcher, a rim on each of these tiles breathing with the
   * rings the aim puts on units, and the tile presses held off.
   */
  const openAim = (
    rimmed: readonly TileCoords[],
  ): { catcher: Phaser.GameObjects.Zone; close: () => void } => {
    presser?.disableInteractive();
    const catcher = frame.catcherZone('aim');
    aimRimPool.hide();
    const aimRims = rimmed.map((coord) => {
      const { x, y } = positionOf(coord);
      const { root, rim } = aimRimPool.take();
      root.setPosition(x, y).setData('tile', tileKey(coord));
      return rim;
    });
    const breath = breathe(scene, AIM_BREATH, (deep) => {
      for (const rim of aimRims) rimBreathed(rim, deep);
      for (const ring of aimRings) ringBreathed(ring, deep);
    });
    aimBreath = breath;
    return {
      catcher,
      close: (): void => {
        catcher.destroy();
        breath.stop();
        if (aimBreath === breath) {
          aimBreath = undefined;
          aimRimPool.hide();
        }
        presser?.setInteractive();
      },
    };
  };

  /** The chronicle the map stands on: which marker is whose is read from it. */
  let shown: Chronicle | undefined;
  /** What the map draws of that chronicle. */
  let { drawn, live, charted }: Drawing = { drawn: new Set(), live: new Set(), charted: new Map() };
  const herds = herdWander(scene, lying, (tile) => live.has(tileKey(tile)));
  const roofsSmoking = smokeOverRoofs(scene, roofPuffs, (tile) => live.has(tileKey(tile)));
  /** The veils the map draws under; both stand until the console takes one off. */
  let veils: Veils = VEILS_ON;
  /** Whether every unit, every city and every camp wears its faction's sign. */
  let signed = displays.signs;

  /**
   * What the map draws of a chronicle: a tile in sight live, a tile charted as its snapshot has it,
   * in fog, and each veil taken off widens one of those. Answered for whichever chronicle is asked
   * about, which is not always the one the map stands on.
   */
  const drawing = (chronicle: Chronicle): Drawing => {
    const seen = inSight(catalogue, chronicle);
    const charted = new Map(chronicle.snapshots.map((snapshot) => [tileKey(snapshot), snapshot]));
    const keys = chronicle.tiles.map(tileKey);
    const shownKeys = new Set(
      veils.uncharted ? keys.filter((key) => seen.has(key) || charted.has(key)) : keys,
    );
    return { drawn: shownKeys, live: veils.fog ? seen : shownKeys, charted };
  };

  /** The face the map draws of a tile on the chronicle it stands on. */
  const drawnOf = (tile: Tile): Drawn | undefined => faceIn({ drawn, live, charted }, tile);

  /**
   * The tile a press lands on: the one the map draws whose face it landed inside, and nothing where
   * the map draws none. A regular hexagon is exactly the ground closer to its own centre than to any
   * other, so the press is measured with the lattice's squash taken out.
   */
  const tileUnder = (x: number, y: number): TileCoords | undefined => {
    let nearest: TileCoords | undefined;
    let best = Infinity;
    for (const tile of shown?.tiles ?? []) {
      if (!drawn.has(tileKey(tile))) continue;
      const at = positionOf(tile);
      const gap = Math.hypot(at.x - x, (at.y - y) / SQUASH);
      if (gap < best) {
        best = gap;
        nearest = { q: tile.q, r: tile.r };
      }
    }
    return best <= TILE_SIZE ? nearest : undefined;
  };

  /** The drawn tile the pointer stands over, and nothing where it stands over none. */
  const pointerTile = (): TileCoords | undefined => {
    const pointer = scene.input.activePointer;
    const at = map.at(pointer.x, pointer.y);
    return tileUnder(at.x, at.y);
  };

  /**
   * The glyphs of every tile the map draws on their patches: in city mode every resource inside the
   * border, grey on an assigned tile not giving its yield at income, and the overlay's on any other
   * tile; both where the mode stands partway.
   */
  const paintYields = (): void => {
    glyphPool.hide();
    yieldPatchPool.hide();
    yieldsPartway = [];
    const current = shown;
    if (current === undefined) return;

    const faces = facesIn({ drawn, live, charted }, current.tiles);
    const giving = givingYield(current, 'player');
    for (const tile of current.tiles) {
      const face = drawnOf(tile);
      if (face === undefined) continue;
      const yields = tileYield(catalogue, current, face.tile, faces);
      const owedOf = (asked: ReadonlySet<Resource>): Resource[] => {
        const owed: Resource[] = [];
        for (const resource of RESOURCES) {
          if (!asked.has(resource)) continue;
          for (let left = yields[resource] ?? 0; left > 0; left--) owed.push(resource);
        }
        return owed;
      };
      const shownOf = (owed: readonly Resource[], grey: boolean): Mark[] =>
        owed.length === 0 ? [] : showTileYield(glyphPool, yieldPatchPool, tile, owed, grey);
      const out = owedOf(showing);
      const strength = holds(current, tile) ? modeOn(current, tile) : 0;
      if (strength <= 0) {
        shownOf(out, false);
        continue;
      }
      const inside = owedOf(EVERY_RESOURCE);
      const grey = assignedTo(current, tile) && !giving(tile);
      if (strength >= 1 || (!grey && out.join() === inside.join())) {
        shownOf(inside, grey);
        continue;
      }
      yieldsPartway.push({ tile, out: shownOf(out, false), in: shownOf(inside, grey) });
    }
    fadeYields();
  };

  /** The yields of each tile city mode stands partway on, each side as strong as it stands there. */
  const fadeYields = (): void => {
    const current = shown;
    if (current === undefined) return;
    for (const { tile, out, in: inside } of yieldsPartway) {
      const strength = modeOn(current, tile);
      for (const mark of out) mark.setAlpha(1 - strength);
      for (const mark of inside) mark.setAlpha(strength);
    }
  };

  /** The culture threshold on the tile that wears it. */
  const paintThreshold = (): void => {
    thresholdOnTile.root.setVisible(false);
    if (threshold !== undefined) showThreshold(thresholdOnTile, threshold.tile, threshold.cost);
  };

  /** The claim's mark on the tile handed, and nothing where it marks none. */
  const claimMarkOn = (
    tile: TileCoords | undefined,
  ): (ClaimAsked & { readonly tile: TileCoords }) | undefined =>
    tile === undefined ? undefined : claimMarked.find((marked) => sameTile(marked.tile, tile));

  /** The tile handed wearing what the claim asks for there where the claim marks it, and no tile else. */
  const thresholdOn = (tile: TileCoords | undefined): void => {
    const on = claimMarkOn(tile);
    threshold = on === undefined ? undefined : { tile: on.tile, cost: on.cost };
    paintThreshold();
  };

  /** A plate on each tile the play under the pointer would give to, its sign at the map's zoom. */
  const paintPlates = (): void => {
    givenPool.hide();
    const resolution = frame.atZoom();
    for (const { tile, yields, already } of plated?.gives ?? []) {
      const plate = givenPool.take();
      cutTexts([plate.number], resolution);
      showGiven(plate, tile, yields, already);
    }
  };

  /**
   * The player's city's badge or bar, standing at home in that box, flown as far as it has flown off
   * its tile, faded as far and gone once it has landed, scaled up as far as it has, and the badge
   * swelled as far as it has.
   */
  const flown = (
    piece: CityPiece,
    objects: readonly (Mark | Phaser.GameObjects.Graphics | Phaser.GameObjects.Text)[],
    home: Box,
  ): void => {
    cityPiecesAt[piece] = home;
    const share = cityFlight?.share ?? 0;
    const to = cityFlight === undefined ? home : boxAcross(cityFlight.to[piece], map.at);
    const flying = between(home, to, share);
    const at =
      cityScale === undefined
        ? flying
        : between({ ...cityScale.about, width: 0, height: 0 }, flying, cityScale.share);
    const swell = piece === 'population' ? (swells.player ?? 1) : 1;
    for (const object of objects) {
      object
        .setVisible(share < 1)
        .setPosition(at.x + at.width / 2, at.y + at.height / 2)
        .setScale((swell * at.width) / home.width, (swell * at.height) / home.height)
        .setAlpha(1 - share);
    }
  };

  /** A city's badge standing at home in that box, the player's flown as far as it has, swelled as far as it has. */
  const placeBadge = (whose: CityFaction, home: Box): void => {
    const { pill, number } = cityBadges[whose];
    switch (whose) {
      case 'player':
        flown('population', [pill, number], home);
        return;
      case 'neutral':
        for (const object of [pill, number]) object.setScale(swells.neutral ?? 1);
        return;
    }
    const unlisted: never = whose;
    throw new Error(`no city badge is placed for ${JSON.stringify(unlisted)}`);
  };

  /** The player's city's badge and bars standing where they stood at home, flown and scaled up as far as they have. */
  const placeCityPieces = (): void => {
    const { player } = cityBadges;
    const { population } = cityPiecesAt;
    if (population !== undefined) flown('population', [player.pill, player.number], population);
    for (const stock of CITY_BAR_STOCKS) {
      const home = cityPiecesAt[stock];
      if (home !== undefined) flown(stock, [cityBars[stock]], home);
    }
  };

  /** The middle of the box the player's city's badge and bars fill together at home, and nothing where none stands. */
  const cityPiecesMiddle = (): Point | undefined => {
    const homes = CITY_PIECES.flatMap((piece) => cityPiecesAt[piece] ?? []);
    if (homes.length === 0) return undefined;
    const box = boxRound(
      homes.flatMap(({ x, y, width, height }) => [
        { x, y },
        { x: x + width, y: y + height },
      ]),
    );
    return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  };

  /**
   * Each city's badge on its own tile, where the map draws that tile live, on the chronicle it
   * stands on, the player's city's flown as far as it has: a growth, a take and a capture change
   * the number, so this follows every render.
   */
  const paintCityBadges = (): void => {
    const current = shown;
    if (current === undefined) return;
    delete cityPiecesAt.population;
    neutralBadgeAt = undefined;
    for (const whose of CITY_FACTIONS) {
      const badge = cityBadges[whose];
      badge.pill.setVisible(false);
      badge.number.setVisible(false);
      const tile = cityTileOf(current, whose);
      const rows = cityRows(current, whose);
      if (tile === undefined || rows === undefined || !live.has(tileKey(tile))) continue;
      const home = showCityBadge(badge, tile, whose, rows.population);
      if (whose === 'neutral') neutralBadgeAt = home;
      placeBadge(whose, home);
    }
  };

  /**
   * The city's badge standing on its tile as the map last painted it there, and nothing where it
   * painted none or flies the player's off its tile.
   */
  const badgeStanding = (whose: CityFaction): StandingBadge | undefined => {
    const { number } = cityBadges[whose];
    switch (whose) {
      case 'player': {
        const box = cityPiecesAt.population;
        return box === undefined || cityFlight !== undefined ? undefined : { box, number };
      }
      case 'neutral':
        return neutralBadgeAt === undefined ? undefined : { box: neutralBadgeAt, number };
    }
  };

  /**
   * The faction sign on the chronicle the map stands on, shown where the signs are on, darkened in
   * fog: on every face the map draws of a city's own tile, as it stands or as its snapshot last saw
   * it, and on every face it draws carrying the age's camp.
   */
  const paintTileSigns = (): void => {
    tileSignPool.hide();
    const current = shown;
    if (current === undefined) return;
    const signOn = (tile: TileCoords, faction: Faction): void => {
      showTileSign(tileSignPool.take(), tile, faction, fogDark(!live.has(tileKey(tile))), signed);
    };
    const age = ageOf(catalogue, current.age);
    const ownBuilding = (whose: CityFaction): string => {
      switch (whose) {
        case 'player':
          return current.citySection.building;
        case 'neutral':
          return neutralBuilding(catalogue, age, `the age ${current.age}`);
      }
    };
    /** The city whose own tile a face shows: a snapshot's where it keeps that city's own building. */
    const cityShown = (tile: Tile, { snapshot }: Drawn): CityFaction | undefined => {
      if (snapshot === undefined) return cityOn(current, tile);
      const { holder } = snapshot;
      if (holder === undefined || snapshot.tile.building !== ownBuilding(holder)) return undefined;
      return holder;
    };
    for (const tile of current.tiles) {
      const face = drawnOf(tile);
      if (face === undefined) continue;
      const city = cityShown(tile, face);
      if (city !== undefined) signOn(tile, city);
      else if (face.tile.building === age.camp.building) signOn(tile, 'enemy');
    }
  };

  /** Whether the city's bars read what ending the turn would add. */
  let reckoning = true;

  /**
   * The player's city's bars on its own tile, where the map draws that tile live, on the chronicle it
   * stands on, flown as far as they have: a card, an income and a growth change what they read, so
   * this follows every render.
   */
  const paintCityBars = (): void => {
    for (const stock of CITY_BAR_STOCKS) {
      cityBars[stock].setVisible(false);
      delete cityPiecesAt[stock];
    }
    const current = shown;
    const tile = current === undefined ? undefined : cityTileOf(current, 'player');
    if (current === undefined || tile === undefined || !live.has(tileKey(tile))) return;
    const shares = cityBarsOn(current);
    for (const stock of CITY_BAR_STOCKS) placeCityBar(stock, tile, shares[stock]);
  };

  /** What each of the player's city's bars shows on a chronicle, what ending the turn would add while the map reckons it. */
  const cityBarsOn = (on: Chronicle): Record<CityBarStock, CityBar> => {
    const turn = reckoning ? reckoned(catalogue, on)?.stocks : undefined;
    return {
      food: cityBarOf(on, 'food', turn?.food),
      culture: cityBarOf(on, 'culture', turn?.culture),
    };
  };

  /** The player's city's bar of a stock showing that, on its city's tile, flown as far as it has. */
  const placeCityBar = (stock: CityBarStock, tile: TileCoords, shows: CityBar): void => {
    const bar = cityBars[stock];
    flown(stock, [bar], showCityBar(bar, tile, stock, shows));
  };

  /** Every text the map raises at its own zoom, raised again. */
  const paintAtZoom = (): void => {
    const numbers = CITY_FACTIONS.map((whose) => cityBadges[whose].number);
    cutTexts([thresholdOnTile.number, path.number, ...numbers], frame.atZoom());
    paintThreshold();
    paintPlates();
    paintCityBadges();
  };

  // The map scene re-rasterises every text it holds at its own factor when the window changes, and
  // subscribed to that at its create, ahead of the map: this raises the map's own again after it.
  onResize(scene, paintAtZoom);

  /**
   * City mode's marks, one on every tile the player's city holds while the mode is on or stands on
   * that tile, as strong as it stands there, its disc empty where nobody is assigned to the tile; and
   * the claim's. An assign changes them, so a render repaints them.
   */
  const paintCityMarks = (): void => {
    heldMarkPool.hide();
    leftDisc.setVisible(false);
    assignedMarks = new Map();
    heldMarksShown = [];
    paintClaimMarks();
    const current = shown;
    if (current === undefined) return;
    const marked = (coord: TileCoords): boolean => marking || modeOn(current, coord) > 0;
    const markOn = (coord: TileCoords, assigned: boolean): Phaser.GameObjects.Container => {
      const mark = asHeldMark(heldMarkPool.take(), coord, assigned);
      heldMarksShown.push({ tile: coord, mark });
      return mark;
    };
    // The empty discs taken first, so a mark carried stands over every one of them.
    for (const coord of current.held) {
      if (marked(coord) && !assignedTo(current, coord)) markOn(coord, false);
    }
    for (const coord of current.assigned) {
      if (marked(coord)) assignedMarks.set(tileKey(coord), markOn(coord, true));
    }
    fadeCityMarks();
  };

  /** City mode's marks, each as strong as the mode stands on its tile, and the claim's as on the outermost ring. */
  const fadeCityMarks = (): void => {
    const current = shown;
    if (current === undefined) return;
    for (const { tile, mark } of heldMarksShown) mark.setAlpha(modeOn(current, tile));
    claimLayer.setAlpha(cityRings[cityRings.length - 1]);
  };

  /**
   * The claim marks on every tile the player's city may claim while the claim is being aimed, and on
   * none while it is not; a claim moves them, so a render repaints them.
   */
  const paintClaimMarks = (): void => {
    const current = shown;
    const aimed = claim;
    if (aimed === undefined || current === undefined) {
      claimMarked = [];
      claimMarks.paint(undefined);
      return;
    }
    const tiles = claimable(catalogue, current, 'player');
    claimMarked = tiles.map((tile) => ({ ...aimed.asks(tile), tile }));
    claimMarks.paint({ held: current.held, claimable: tiles });
  };

  /**
   * What darkens a tile's paintings on a chronicle the map draws so: the fog off sight, and in sight
   * city mode's dark on a tile the player's city holds that nobody is assigned to, as far as the mode
   * stands there.
   */
  const darkOn = (chronicle: Chronicle, seen: Drawing, tile: TileCoords): TileDark => {
    if (!seen.live.has(tileKey(tile))) return 'fog';
    if (!holds(chronicle, tile) || assignedTo(chronicle, tile)) return 'clear';
    const strength = modeOn(chronicle, tile);
    return strength > 0 ? { unassigned: strength } : 'clear';
  };

  /** What darkens a tile's paintings on the chronicle the map stands on. */
  const darkOf = (tile: TileCoords): TileDark =>
    shown === undefined ? 'clear' : darkOn(shown, { drawn, live, charted }, tile);

  /** Whether a face's building is one of the sites of the chronicle's age. */
  const isSite = (chronicle: Chronicle, building: BuildingTypeId | undefined): boolean =>
    building !== undefined && captureOf(catalogue, chronicle.age, building)?.takes === 'site';

  /** Whether a face's building is a city's own: the player's city's, or the neutral's of the chronicle's age. */
  const isCityBuilding = (chronicle: Chronicle, building: BuildingTypeId): boolean =>
    building === chronicle.citySection.building ||
    building === ageOf(catalogue, chronicle.age).neutral?.building;

  /**
   * A building standing on its tile, darkened by its tile's dark: its pieces from the pool, the front
   * one named for the tile and each behind it for its place.
   */
  const buildingOn = (
    building: BuildingTypeId,
    coord: TileCoords,
    dark: TileDark,
  ): Phaser.GameObjects.Container => {
    const key = tileKey(coord);
    const { x, y } = positionOf(coord);
    const paintings = buildingPaintingsOf(building);
    const pieces = asPieces(
      piecesPool.take(),
      paintings,
      false,
      (files) => paintingOn(files, coord),
      dark,
    );
    const front = paintings.pieces.length - 1;
    paintings.pieces.forEach((_, at) => {
      pieces.list[at].setName(at === front ? `building-${key}` : `building-${key}-${at}`);
    });
    return pieces
      .setPosition(x, y)
      .setDepth(coord.r + PIECES_RISE)
      .setName(buildingStandsAs(key));
  };

  /**
   * The marks a face of a tile wears on a chronicle, in the order a full paint paints them. A tile's
   * change finds a mark the map drew by the names here, so each is the name its objects stand under.
   */
  const faceMarksOf = (chronicle: Chronicle, face: Tile, tile: TileCoords): FaceMark[] => {
    const key = tileKey(tile);
    const { x, y } = positionOf(tile);
    const row = rowOf(face, x);
    const marks: FaceMark[] = [];
    const told = featureToldOn(face);
    if (told !== undefined) {
      const laid = lyingOf(told, tile);
      const own = tileObjects[key];
      marks.push(
        {
          kind: 'feature-lying',
          is: `feature-lying:${told}`,
          on: lying,
          names: laid.map(({ name }) => name),
          x,
          paint: (dark) => {
            const painted = laid.map(({ paint }) => paint(lyingPool.take(), dark));
            herds.laid(told, tile, painted);
            return painted;
          },
          darken: tinted,
        },
        {
          kind: 'feature',
          is: `feature:${told}`,
          on: features,
          names: Object.values(featureMarksOn(key)),
          x: row.feature,
          paint: (dark) => [
            asRowDisc(asPainted(own.featureDisc), FEATURE_DISC, dark).setPosition(
              row.feature,
              y - ROW_RISE,
            ),
            asIcon(asPainted(own.feature), featureIconOf(told), ICON_WIDTH, dark).setPosition(
              row.feature,
              y - ROW_RISE,
            ),
          ],
          darken: ([disc, icon], dark) => {
            asRowDisc(disc as Phaser.GameObjects.Arc, FEATURE_DISC, dark);
            tinted([icon], dark);
          },
        },
      );
    }
    for (const laid of improvementLyingOf(face, tile)) {
      marks.push({
        kind: 'improvement-lying',
        is: `improvement-lying:${laid.name}`,
        on: lying,
        names: [laid.name],
        x,
        paint: (dark) => [laid.paint(lyingPool.take(), dark)],
        darken: tinted,
      });
    }
    for (const laid of ditchesOf(face, tile, chronicle.rivers)) {
      marks.push({
        kind: 'ditch',
        is: `ditch:${laid.name}`,
        on: ditches,
        names: [laid.name],
        x,
        paint: (dark) => [laid.paint(ditchPool.take(), dark)],
        darken: (painted, dark) => {
          tinted(
            painted.map((ditch) => (ditch as Phaser.GameObjects.Container).getAt<Mark>(0)),
            dark,
          );
        },
      });
    }
    face.improvements.forEach((improvement, index) => {
      const slot = row.improvements[index];
      const { names, icon, width } = improvementMarksOn(improvement, face.feature, key);
      marks.push({
        kind: 'improvement',
        is: `improvement:${improvement}`,
        on: improvements,
        names: [names.disc, names.icon],
        x: slot,
        paint: (dark) => [
          asRowDisc(improvementDiscPool.take(), IMPROVEMENT_DISC, dark)
            .setPosition(slot, y - ROW_RISE)
            .setName(names.disc),
          asIcon(improvementIconPool.take(), icon, width, dark)
            .setPosition(slot, y - ROW_RISE)
            .setName(names.icon),
        ],
        darken: ([disc, icon], dark) => {
          asRowDisc(disc as Phaser.GameObjects.Arc, IMPROVEMENT_DISC, dark);
          tinted([icon], dark);
        },
      });
    });
    const { building } = face;
    if (building !== undefined) {
      const patch = `building-patch-${key}`;
      if (onBuildingPatch(building)) {
        marks.push({
          kind: 'building-patch',
          is: 'building-patch',
          on: built,
          names: [patch],
          x,
          paint: (dark) => [
            asBuildingPatch(buildingPatchPool.take(), dark)
              .setPosition(x, y)
              .setDepth(tile.r)
              .setName(patch),
          ],
          darken: tinted,
        });
      }
      marks.push({
        kind: isCityBuilding(chronicle, building) ? 'city-building' : 'building',
        is: `building:${building}`,
        on: built,
        names: [buildingStandsAs(key)],
        x,
        paint: (dark) => [buildingOn(building, tile, dark)],
        darken: (painted, dark) => {
          tinted(
            painted.flatMap((pieces) => (pieces as Phaser.GameObjects.Container).list as Mark[]),
            dark,
          );
        },
      });
    }
    if (isSite(chronicle, building)) {
      marks.push({
        kind: 'site-pointer',
        is: 'site-pointer',
        on: sitePointers,
        names: [sitePointerAs(key)],
        x,
        paint: (dark) => [asSitePointer(sitePointerPool.take(), tile, dark)],
        darken: (painted, dark) => {
          for (const pointer of painted) {
            darkenSitePointer(pointer as Phaser.GameObjects.Container, dark);
          }
        },
      });
    }
    return marks;
  };

  /**
   * Every layer of one tile as the map draws it on a chronicle, the faces drawn there beside it, and
   * every object painted for it, whole, over whatever a motion left, darkened by its dark. The units
   * of a live tile are hung by the render; a tile in fog carries its unit with it.
   */
  const paintTile = (
    chronicle: Chronicle,
    seen: Drawing,
    faces: TilesBeside,
    tile: Tile,
  ): Mark[] => {
    const drawing = faceIn(seen, tile);
    if (drawing === undefined) return [];
    const face = drawing.tile;
    const key = tileKey(tile);
    const own = tileObjects[key];
    const painted: Mark[] = [];

    const { x, y } = positionOf(tile);
    const dark = darkOn(chronicle, seen, tile);
    painted.push(asTerrain(asPainted(own.face), face, tile, dark));
    const shore = shoreOn(catalogue, faces, tile);
    if (shore !== undefined) {
      painted.push(wearing(asPainted(own.shore), FACE_SHEET.key, shore, dark));
    }
    const grounds = [...painted];
    const darkens = faceMarksOf(chronicle, face, tile).map((mark) => {
      const objects = mark.paint(dark);
      painted.push(...objects);
      return (to: TileDark): void => {
        mark.darken(objects, to);
      };
    });
    if (seen.live.has(key) && holds(chronicle, tile)) {
      heldDarkens.set(key, (to) => {
        tinted(grounds, to);
        for (const darken of darkens) darken(to);
      });
    }
    if (seen.live.has(key)) return painted;
    const standing = unitShown(chronicle.units, drawing);
    if (standing !== undefined) {
      const { stats, faction } = standing;
      const prepares = preparedAs(chronicle, standing);
      const bar = barOf(standing, undefined);
      const kept = asUnit(
        fogUnitPool.take(),
        stats.type,
        faction,
        inCanoe(catalogue, standing),
        'fog',
        prepares,
        bar,
        signed,
      );
      painted.push(kept.setPosition(x, y));
    }
    return painted;
  };

  /**
   * Every layer of every tile the map draws, on the chronicle it stands on, and his void on every
   * other tile. A terraform changes a tile's terrain and takes its feature with it, an improvement is
   * placed on it and a building is built on it, so every layer follows every render.
   */
  const paintTiles = (): void => {
    stopMotion(scene, paintedOnTiles);
    for (const object of paintedOnTiles) object.setVisible(false);
    crossfadePool.hide();
    lyingPool.hide();
    ditchPool.hide();
    buildingPatchPool.hide();
    piecesPool.hide();
    improvementDiscPool.hide();
    improvementIconPool.hide();
    sitePointerPool.hide();
    fogUnitPool.hide();
    heldDarkens.clear();
    for (const [key, own] of Object.entries(tileObjects)) own.void.setVisible(!drawn.has(key));
    if (shown === undefined) return;
    const seen = { drawn, live, charted };
    const faces = facesIn(seen, shown.tiles);
    const current = shown;
    herds.relaid(() => {
      for (const tile of current.tiles) paintTile(current, seen, faces, tile);
    });
    // On a whole paint alone: a build's stamp moves the pieces it brings through a counter, which
    // `isTweening` cannot see (`stamp` in map-motion.ts).
    roofsSmoking.stood(
      current.tiles.flatMap((tile) => {
        const building = drawnOf(tile)?.tile.building;
        if (building === undefined) return [];
        const pieces = shownNamed(built, buildingStandsAs(tileKey(tile))) as
          | Phaser.GameObjects.Container
          | undefined;
        const at = pieces && roofOf(pieces, buildingPaintingsOf(building));
        return pieces === undefined || at === undefined ? [] : [{ tile, at, pieces }];
      }),
    );
  };

  /** The piece each corner of a river wears on a chronicle, by the corner's key, read off what the map draws of it. */
  const piecesOn = (chronicle: Chronicle, seen: Drawing): Map<string, RiverPiece> =>
    riverPieces(catalogue, chronicle.rivers, seen.drawn, seen.live, facesIn(seen, chronicle.tiles));

  /** A corner's piece painted from the pools: a mouth with the straight pressed into it. */
  const paintPiece = (piece: RiverPiece): Mark[] => {
    switch (piece.kind) {
      case 'piece':
        return [asRiverPiece(riverPool.take(), piece)];
      case 'mouth':
        return [
          asPressedStraight(straightPool.take(), piece),
          asRiverMouth(riverPool.take(), piece),
        ];
    }
  };

  /** Every corner of every river along the tiles the map draws, wearing its piece on the chronicle it stands on. */
  const paintRivers = (): void => {
    riverPool.hide();
    straightPool.hide();
    riversWorn = new Map();
    if (shown === undefined) return;
    for (const [key, piece] of piecesOn(shown, { drawn, live, charted })) {
      riversWorn.set(key, { piece, painted: paintPiece(piece) });
    }
  };

  /** What is selected, and nothing while nothing is. */
  let selection: MapSelection | undefined;

  /** The tiles whose units the card being aimed rings, none while no aim rings any. */
  let aimRinged: readonly TileCoords[] = [];

  /** The unit standing on a tile in sight on the chronicle the map stands on: the one an aim's ring there is worn by. */
  const wearerOn = (tile: TileCoords): Unit | undefined =>
    shown === undefined || !live.has(tileKey(tile)) ? undefined : unitAt(shown.units, tile);

  /** The face the map draws of a tile named by its coordinates, and nothing where it draws none. */
  const drawnAs = (tile: TileCoords): Drawn | undefined => {
    const standing = shown === undefined ? undefined : tileAt(shown.tiles, tile);
    return standing === undefined ? undefined : drawnOf(standing);
  };

  /** Whether a selection on the tile can be the unit the map draws there: never in city mode. */
  const unitSelectableOn = (tile: TileCoords): boolean => {
    const face = marking ? undefined : drawnAs(tile);
    return face !== undefined && shown !== undefined && unitShown(shown.units, face) !== undefined;
  };

  /** The selection on the tile, the unit drawn there where `unit` asks for it and it is selectable. */
  const selectionOn = (tile: TileCoords, unit: boolean): MapSelection => ({
    tile: { q: tile.q, r: tile.r },
    unit: unit && unitSelectableOn(tile),
  });

  /** Whether a selection on the tile, asking for its unit or not, is what is already selected. */
  const isSelected = (tile: TileCoords, unit: boolean): boolean => {
    if (selection === undefined || !sameTile(selection.tile, tile)) return false;
    return selectionOn(tile, unit).unit === selection.unit;
  };

  /** The tile of the selected unit, and nothing while a tile or nothing is selected. */
  const selectedUnit = (): TileCoords | undefined => (selection?.unit ? selection.tile : undefined);

  /**
   * Which unit the map is lighting for, as it stood when lit, its landings, its steps, the units it
   * marks, and whether it is being aimed; nothing while none is lit.
   */
  let lit:
    | {
        readonly standing: Unit;
        readonly landings: Landing[];
        readonly steps: Step[];
        readonly targets: Marked[];
        readonly aimed: boolean;
      }
    | undefined;

  /** A ring from the pool about the unit standing on the tile, in that colour. */
  const ringAbout = (tile: TileCoords, colour: number): Phaser.GameObjects.Container => {
    const { x, y } = unitStandsAt(tile);
    const ring = ringPool.take().setPosition(x, y).setData('tile', tileKey(tile));
    ring.getAt<Phaser.GameObjects.Image>(0).setTint(colour);
    return ring;
  };

  /**
   * The selection and the aim as the chronicle the map stands on wears them: the selected unit
   * ringed, the selected tile's rim where no unit is selected, each unit the aim rings ringed and
   * each unit the lit unit marks ringed in the attack's colour, each where its breath stands.
   */
  const paintRings = (): void => {
    const onSelection = selectedUnit();
    for (const mark of selectedRim) {
      mark.setVisible(
        selection !== undefined && onSelection === undefined && rimHeld === undefined,
      );
    }
    ringPool.hide();
    selectedUnitRing =
      onSelection === undefined ? undefined : ringAbout(onSelection, LOOK.selected);
    aimRings = aimRinged
      .filter((tile) => wearerOn(tile) !== undefined)
      .map((tile) => ringAbout(tile, LOOK.selected));
    attackRings = (lit?.targets ?? []).map(({ tile }) => ringAbout(tile, LOOK.attack));
    selectionBreath?.again();
    aimBreath?.again();
  };

  /** The selection's marks breathing from rest, and the attack's rings with them. */
  const breatheSelection = (): void => {
    const own = breathe(scene, SELECTION_BREATH, (deep) => {
      rimBreathed(selectedRim, deep);
      if (selectedUnitRing !== undefined) ringBreathed(selectedUnitRing, deep);
    });
    const attack = breathe(scene, AIM_BREATH, (deep) => {
      for (const ring of attackRings) ringBreathed(ring, deep);
    });
    selectionBreath = {
      again(): void {
        own.again();
        attack.again();
      },
      stop(): void {
        own.stop();
        attack.stop();
      },
    };
  };

  /** What the lit unit's pointer reads, and nothing while it reads nothing. */
  let pointerReading: PointerReading | undefined;

  /** The attack the pointer reads, and nothing while it reads none. */
  let attackShown: AttackShown | undefined;

  /** The damage of the attack the pointer reads on a unit, and none where it reads none on it. */
  const damageReadOn = (unit: Unit): number | undefined =>
    attackShown?.unit === unit.id ? attackShown.damage : undefined;

  /** The health bar a unit wears, with the damage of an attack read on it where one is handed. */
  const barOf = (
    { stats }: Pick<Unit, 'stats'>,
    damage: number | undefined,
  ): HealthBar | undefined => healthBarOf(stats.health, fullHealth(catalogue, stats), damage);

  /** What a live unit's marker is darkened by on a chronicle: the dim of a unit of the player's that can do nothing on the map. */
  const shadeOf = (chronicle: Chronicle, unit: Unit): UnitShade =>
    unit.faction !== 'player' || unitsToAct(catalogue, chronicle).has(unit.id) ? 'clear' : 'dimmed';

  /**
   * The health bar of a unit's marker painted as the unit wears it on a chronicle, the rest of the
   * marker left as it stands.
   */
  const paintBar = (
    marker: Phaser.GameObjects.Container,
    chronicle: Chronicle,
    unit: Unit,
  ): void => {
    paintBarAs(marker, chronicle, unit, barOf(unit, damageReadOn(unit)));
  };

  /** The health bar of a unit's marker painted as the bar handed, darkened as the unit is on a chronicle. */
  const paintBarAs = (
    marker: Phaser.GameObjects.Container,
    chronicle: Chronicle,
    unit: Unit,
    bar: HealthBar | undefined,
  ): void => {
    asUnitHealthBar(marker, bar, shadeOf(chronicle, unit));
  };

  /**
   * The health bar of the unit of that number painted on the chronicle the map stands on; nothing
   * where no unit is named or the map keeps no marker of it.
   */
  const paintBarOf = (unit: number | undefined): void => {
    const current = shown;
    if (unit === undefined || current === undefined) return;
    const marker = unitMarkers.get(unit);
    const standing = unitOf(current.units, unit);
    if (marker !== undefined && standing !== undefined) paintBar(marker, current, standing);
  };

  /**
   * The path or the attack the lit unit reads drawn, and the attack read where it draws one; nothing
   * where it draws neither.
   */
  const drawReading = (
    read: PointerReading | undefined,
  ): { readonly attack: AttackShown | undefined } | undefined => {
    const current = shown;
    if (read === undefined || lit === undefined || current === undefined) return undefined;
    switch (read.kind) {
      case 'path': {
        const tiles = pathTo(catalogue, current, lit.standing, read.landing.tile);
        if (tiles === undefined) return undefined;
        path.showPath(tiles, lit.standing.movePoints - read.landing.cost);
        return { attack: undefined };
      }
      case 'step': {
        const { landing, tile } = read.step;
        const walk =
          landing === undefined
            ? [lit.standing.tile]
            : pathTo(catalogue, current, lit.standing, landing.tile);
        if (walk === undefined) return undefined;
        path.showPath([...walk, tile], 0);
        return { attack: undefined };
      }
      case 'attack': {
        const { unit, tile, landing } = read.target;
        if (landing === undefined) {
          path.showAttack(lit.standing.tile, tile);
          return { attack: { unit, damage: damageOf(catalogue, current.units, lit.standing) } };
        }
        const tiles = pathTo(catalogue, current, lit.standing, landing.tile);
        const step: UnitCommand = { type: 'move', unit: lit.standing.id, tile: landing.tile };
        const { units } = outcome(apply(catalogue, current, step));
        const landed = unitAt(units, landing.tile);
        if (tiles === undefined || landed === undefined) return undefined;
        path.showStepAndAttack(tiles, lit.standing.movePoints - landing.cost, tile);
        return { attack: { unit, damage: damageOf(catalogue, units, landed) } };
      }
    }
  };

  /**
   * The lit unit reading this, or nothing: its path drawn to the landing, or its attack drawn on the
   * unit, and the health bars of the unit the attack was read on and of the one it is read on
   * painted again.
   */
  const showReading = (read: PointerReading | undefined): void => {
    const was = attackShown?.unit;
    const reading = drawReading(read);
    if (reading === undefined) path.hide();
    pointerReading = reading === undefined ? undefined : read;
    attackShown = reading?.attack;
    paintBarOf(was);
    paintBarOf(attackShown?.unit);
  };

  /** What the lit unit reads on a tile: the path where it is lit, the attack where it marks the unit; nothing elsewhere. */
  const readingOn = (tile: TileCoords): PointerReading | undefined => {
    const landing = lit?.landings.find((one) => sameTile(one.tile, tile));
    if (landing !== undefined) return { kind: 'path', landing };
    const step = lit?.steps.find((one) => sameTile(one.tile, tile));
    if (step !== undefined) return { kind: 'step', step };
    const target = lit?.targets.find((one) => sameTile(one.tile, tile));
    return target === undefined ? undefined : { kind: 'attack', target };
  };

  /**
   * What the unit of the player's on a tile can do: its landings and its steps drawn as one region
   * with its own tile, each unit it can attack ringed in the attack's colour. Nothing is lit while
   * the city marks stand or a deal waits, and a press commands only a unit lit here.
   */
  const lightUnit = (tile: TileCoords | undefined): void => {
    const current = shown;
    const standing =
      tile === undefined || current === undefined || marking || dealWaiting(current)
        ? undefined
        : unitAt(current.units, tile);
    const was = lit?.standing;
    lit = undefined;
    let reached: Reach | undefined;
    if (current !== undefined && standing?.faction === 'player') {
      const { landings, steps, targets } = byHand(catalogue, current, standing);
      const stepped = broughtInRange(catalogue, current, standing);
      lit = {
        standing,
        landings,
        steps,
        targets: [
          ...targets.map((other) => ({ unit: other.id, tile: other.tile, landing: undefined })),
          ...stepped.map(({ target, landing }) => ({
            unit: target.id,
            tile: target.tile,
            landing,
          })),
        ],
        aimed: anythingByHand(catalogue, current, standing, true),
      };
      reached = { own: standing.tile, lit: [...landings, ...steps].map(({ tile }) => tile) };
    }
    reach.paint(reached);

    const kept = pointerReading;
    // A step moves the unit and an attack spends an action: neither keeps what the pointer read.
    const asBefore =
      was !== undefined &&
      standing !== undefined &&
      was.id === standing.id &&
      sameTile(was.tile, standing.tile) &&
      was.action === standing.action;
    showReading(kept === undefined || !asBefore ? undefined : readingOn(readOn(kept)));
    paintRings();
  };

  /**
   * The pointer read once a frame while a unit is being aimed: a lit tile it is on takes the path, a
   * marked unit the attack, and anywhere else, neither is drawn.
   */
  const followPointer = (): void => {
    if (lit === undefined || !lit.aimed || presser === undefined) return;
    const tile = thingUnder(scene.game) === presser ? pointerTile() : undefined;
    if (
      tile !== undefined &&
      pointerReading !== undefined &&
      sameTile(readOn(pointerReading), tile)
    )
      return;
    const read = tile === undefined ? undefined : readingOn(tile);
    if (read !== undefined || pointerReading !== undefined) showReading(read);
  };

  /**
   * The pointer read once a frame while a card is being aimed: a lit tile it is on wears what the
   * play there would give, and anywhere else, the plates go.
   */
  const followAim = (): void => {
    if (aiming === undefined) return;
    const tile = thingUnder(scene.game) === aiming.catcher ? pointerTile() : undefined;
    const on =
      tile === undefined ? undefined : aiming.rimmed.find((coord) => sameTile(coord, tile));
    const was = plated?.tile;
    if (on === was || (on !== undefined && was !== undefined && sameTile(on, was))) return;
    platesOn(on);
  };

  /** The plates of what the card being aimed would give at the tile, on the faces the map draws now. */
  const platesOn = (tile: TileCoords | undefined): void => {
    plated =
      tile === undefined || aiming === undefined || shown === undefined
        ? undefined
        : { tile, gives: aiming.gives(tile, facesIn({ drawn, live, charted }, shown.tiles)) };
    paintPlates();
  };
  /**
   * The pointer read once a frame while the claim is being aimed: a marked tile it is on wears what
   * the claim asks for there, and anywhere else, nothing does.
   */
  const followClaim = (): void => {
    if (claim === undefined) return;
    const under = presser !== undefined && thingUnder(scene.game) === presser;
    const on = claimMarkOn(under ? pointerTile() : undefined)?.tile;
    const was = threshold?.tile;
    if (on === was || (on !== undefined && was !== undefined && sameTile(on, was))) return;
    thresholdOn(on);
  };
  // Outside Phaser's dispatch: a hit test inside it refills the list being walked (docs/PHASER.md).
  whileUp(scene, scene.events, Phaser.Scenes.Events.UPDATE, followPointer);
  whileUp(scene, scene.events, Phaser.Scenes.Events.UPDATE, followAim);
  whileUp(scene, scene.events, Phaser.Scenes.Events.UPDATE, followClaim);

  /**
   * The tiles the border the next paint of it gives way round: asked by a stage the map answers
   * nothing for, which the scene renders straight after, by a settle as it lands, or by a capture.
   */
  let borderGivingWay: GivingWay | undefined;

  /**
   * The chronicle a settle's border comes in on ahead of the change that holds the tile, which the
   * border is painted from until the map stands on it; nothing while no settle's border comes in.
   */
  let borderAhead: Chronicle | undefined;

  /**
   * The keys of each faction's tiles a capture's border has gone from ahead of the map drawing them
   * on none, which the border is painted without until a paint finds none of them; nothing meanwhile.
   */
  let borderGoing: Readonly<Record<Faction, ReadonlySet<string>>> | undefined;

  /** One thing for each faction. */
  const byFaction = <T>(of: (whose: Faction) => T): Record<Faction, T> => ({
    player: of('player'),
    neutral: of('neutral'),
    enemy: of('enemy'),
  });

  /**
   * Each faction's tiles wearing its border on a chronicle as these faces draw it, darkened in fog:
   * both cities' around each one's tiles, and the enemies' around every face carrying the age's camp.
   */
  const wornOn = (current: Chronicle, seen: Drawing): Record<Faction, WornAsDrawn[]> => {
    const { building: camp } = ageOf(catalogue, current.age).camp;
    const worn: Record<Faction, WornAsDrawn[]> = { player: [], neutral: [], enemy: [] };
    for (const tile of current.tiles) {
      const face = faceIn(seen, tile);
      if (face === undefined) continue;
      const inFog = !seen.live.has(tileKey(tile));
      const holder = face.snapshot === undefined ? holderOf(current, tile) : face.snapshot.holder;
      if (holder !== undefined) worn[holder].push({ tile, inFog });
      if (face.tile.building === camp) worn.enemy.push({ tile, inFog });
    }
    return worn;
  };

  /**
   * Every border on the chronicle the map stands on, or the one a settle's border comes in on, as
   * `wornOn` reads it, less the tiles a capture's border has gone from; painted again on every render.
   */
  const paintBorder = (): void => {
    const current = borderAhead ?? shown;
    if (current === undefined) return;
    const seen = borderAhead === undefined ? { drawn, live, charted } : drawing(borderAhead);
    const worn = wornOn(current, seen);
    const gone = borderGoing;
    const left =
      gone === undefined
        ? worn
        : byFaction((whose) => worn[whose].filter(({ tile }) => !gone[whose].has(tileKey(tile))));
    if (Object.values(left).flat().length === Object.values(worn).flat().length) {
      borderGoing = undefined;
    }
    border.paint(left, borderGivingWay);
    borderGivingWay = undefined;
  };

  /**
   * The border painted now without the tiles it wears on the chronicle the map stands on and on none
   * of `on`, giving way round them, until a paint finds none of them.
   */
  const borderGoes = (on: Chronicle): void => {
    if (shown === undefined) return;
    const now = wornOn(shown, { drawn, live, charted });
    const then = wornOn(on, drawing(on));
    const gone = byFaction((whose) => {
      const stays = new Set(then[whose].map(({ tile }) => tileKey(tile)));
      return now[whose].map(({ tile }) => tile).filter((tile) => !stays.has(tileKey(tile)));
    });
    const tiles = Object.values(gone).flat();
    if (tiles.length === 0) return;
    borderGoing = byFaction((whose) => new Set(gone[whose].map(tileKey)));
    borderGivingWay = { tiles, delay: 0 };
    paintBorder();
  };

  /** The marker of the unit of that number, and nothing where the map keeps none. */
  const markerOf = (unit: number): Phaser.GameObjects.Container | undefined =>
    unitMarkers.get(unit);

  /** A unit's marker, made the first time a render or a motion meets it. */
  const markerKeptFor = (unit: Unit): Phaser.GameObjects.Container => {
    const kept = unitMarkers.get(unit.id);
    if (kept !== undefined) return kept;
    const marker = unitMarker(scene).setDepth(UNIT_DEPTH);
    marks.add(marker);
    unitMarkers.set(unit.id, marker);
    return marker;
  };

  /**
   * A unit's marker as the map draws it on a chronicle, over whatever a motion left, with its health
   * bar and the attack the pointer reads on it, and a tile not drawn live showing none of it.
   */
  const paintUnit = (
    chronicle: Chronicle,
    seen: Drawing,
    unit: Unit,
  ): Phaser.GameObjects.Container => {
    const marker = markerKeptFor(unit);
    const key = tileKey(unit.tile);
    const { x, y } = positionOf(unit.tile);
    stopMotion(scene, unitMotionTargets(marker));
    asPainted(marker).setPosition(x, y).setName(`unit-${key}`).setVisible(seen.live.has(key));
    const { stats, faction } = unit;
    const prepares = preparedAs(chronicle, unit);
    const bar = barOf(unit, damageReadOn(unit));
    const shade = shadeOf(chronicle, unit);
    const canoed = inCanoe(catalogue, unit);
    asUnit(marker, stats.type, faction, canoed, shade, prepares, bar, signed);
    // `asUnit` stands the painting, the halo and the canoe at rest, under whatever bob is under way.
    bobs.get(unit.id)?.again();
    return marker;
  };

  /**
   * Every unit of a chronicle written, the marker of a unit carrying another hidden, and the markers
   * of the units gone destroyed.
   */
  const paintUnits = (current: Chronicle): void => {
    const standing = new Set(current.units.map((unit) => unit.id));
    const kept = new Set(everyUnit(current.units).map((unit) => unit.id));
    for (const [id, marker] of unitMarkers) {
      if (standing.has(id)) continue;
      stopMotion(scene, unitMotionTargets(marker));
      if (kept.has(id)) {
        marker.setVisible(false);
        continue;
      }
      bobs.get(id)?.stop();
      bobs.delete(id);
      marker.destroy();
      unitMarkers.delete(id);
    }
    for (const unit of current.units) paintUnit(current, { drawn, live, charted }, unit);
  };

  /** Each unit of the player's that may bob bobbing, by `docs/CHRONICLE-SCREEN.md`; each other coming to rest. */
  const bobUnits = (): void => {
    const current = shown;
    const free = new Set<number>();
    const allStill =
      endingTurn ||
      marking ||
      cityFlight !== undefined ||
      cityRings.some((strength) => strength > 0);
    if (current !== undefined && !allStill) {
      const onSelection = selectedUnit();
      const stillOn = new Set(
        [...aimRinged, ...(onSelection === undefined ? [] : [onSelection])].map(tileKey),
      );
      for (const unit of current.units) {
        const marker = unitMarkers.get(unit.id);
        if (
          unit.faction === 'player' &&
          unit.id !== carriedUnit &&
          marker?.visible === true &&
          shadeOf(current, unit) === 'clear' &&
          !stillOn.has(tileKey(unit.tile)) &&
          !unitMotionTargets(marker).some((target) => scene.tweens.isTweening(target))
        ) {
          free.add(unit.id);
          if (!bobs.has(unit.id)) {
            bobs.set(
              unit.id,
              unitBob(scene, unit.id, (height) => {
                unitBobbed(marker, height);
              }),
            );
          }
        }
      }
    }
    for (const [id, bob] of bobs) bob.may(free.has(id));
  };
  // Before the frame's motions move anything: a motion that ends in it has not yet handed on what
  // follows it, a selection or a render (docs/PHASER.md).
  whileUp(scene, scene.events, Phaser.Scenes.Events.PRE_UPDATE, bobUnits);

  /** A layer of its own for the units on a ring inside the outermost, made as first needed. */
  const ringLayers: Phaser.GameObjects.Layer[] = [];
  const ringLayerOf = (ring: number): Phaser.GameObjects.Layer => {
    while (ringLayers.length <= ring) {
      const layer = scene.add.layer();
      strata.units.layer.add(layer);
      strata.units.layer.moveBelow(layer, growLights);
      layer.enableFilters();
      ringLayers.push(layer);
    }
    return ringLayers[ring];
  };

  /** Where each unit stood among the rest as the first of them left for a ring's layer. */
  let unitsOrder = new Map<Phaser.GameObjects.GameObject, number>();

  /**
   * A marker back among the rest where it stood as the first of them left: at one depth, they draw
   * in that order.
   */
  const sentHome = (marker: Phaser.GameObjects.Container): void => {
    const stood = (unit: Phaser.GameObjects.GameObject): number =>
      unitsOrder.get(unit) ?? Number.POSITIVE_INFINITY;
    const above = marks.list.findIndex((unit) => stood(unit) > stood(marker));
    if (above < 0) marks.add(marker);
    else marks.addAt(marker, above);
  };

  /** How strong the units stand on a ring city mode stands that far on. */
  const unitsStrength = (strength: number): number => 1 - (1 - LOOK.unitsInCityMode) * strength;

  /**
   * Every unit faded as far as city mode stands on its tile, those on each ring inside the outermost
   * on that ring's own layer while the rings stand apart, and every one among the rest once they
   * stand alike.
   */
  const fadeUnits = (): void => {
    const outermost = cityRings.length - 1;
    const last = cityRings[outermost];
    const alike = cityRings.every((strength) => strength === last);
    marks.setFiltersForceComposite(last > 0).filterCamera.setAlpha(unitsStrength(last));
    const current = shown;
    const tiles = new Map((current?.units ?? []).map((unit) => [unit.id, unit.tile]));
    for (const [id, marker] of unitMarkers) {
      const tile = tiles.get(id);
      const ring =
        alike || current === undefined || tile === undefined ? outermost : ringOf(current, tile);
      if (ring === outermost) {
        if (marker.displayList !== marks) sentHome(marker);
        continue;
      }
      const on = ringLayerOf(ring);
      if (marker.displayList === on) continue;
      if (ringLayers.every((layer) => layer.length === 0)) {
        unitsOrder = new Map(marks.list.map((unit, index) => [unit, index]));
      }
      on.add(marker);
    }
    ringLayers.forEach((layer, ring) => {
      layer
        .setFiltersForceComposite(!alike)
        .filterCamera.setAlpha(unitsStrength(cityRings[ring] ?? last));
    });
  };

  /** Every tile the player's city holds darkened as far as city mode stands on it. */
  const darkenHeld = (): void => {
    for (const tile of shown?.held ?? []) heldDarkens.get(tileKey(tile))?.(darkOf(tile));
  };

  const render = (current: Chronicle): void => {
    motion.takeDown();
    shown = current;
    if (current === borderAhead) borderAhead = undefined;
    ({ drawn, live, charted } = drawing(current));
    if (selection !== undefined) selection = selectionOn(selection.tile, selection.unit);

    paintTiles();
    hexGrid.paint(live);
    paintRivers();
    paintBorder();
    paintUnits(current);
    paintCityBadges();
    paintTileSigns();
    paintCityBars();
    paintCityMarks();
    thresholdOn(threshold?.tile);
    paintYields();
    lightUnit(selectedUnit());
    platesOn(plated?.tile);
    fadeUnits();
    grab.keepCarried();
  };

  /** A beach from the pool the terrain crossfades on, standing over the face it lies on, darkened by its dark. */
  const shoreOver = (
    face: Phaser.GameObjects.Image,
    painting: string,
    dark: TileDark,
  ): Phaser.GameObjects.Image =>
    wearing(crossfadePool.take().setDepth(face.depth + SHORE_RISE), FACE_SHEET.key, painting, dark);

  /**
   * The move between the face the map draws of a tile and a chronicle's, in the dark the map stands
   * on: the painting crossfading with the beach the new face wears, and the marks going, sliding and
   * coming; nothing where the two faces are alike.
   */
  const faceBetween = (
    chronicle: Chronicle,
    coord: TileCoords,
    from: Tile,
    to: Tile,
    shore: string | undefined,
  ): FaceChange | undefined => {
    const dark = darkOf(coord);
    const was = faceMarksOf(chronicle, from, coord);
    const is = faceMarksOf(chronicle, to, coord);
    const alike = (marks: readonly FaceMark[], mark: FaceMark): FaceMark | undefined =>
      marks.find((other) => other.is === mark.is);
    const going = was.filter((mark) => alike(is, mark) === undefined);
    const sliding = was.flatMap((mark) => {
      const next = alike(is, mark);
      return next === undefined || next.x === mark.x ? [] : [{ mark, x: next.x }];
    });
    const coming = is.filter((mark) => alike(was, mark) === undefined);
    const crossfades = facePaintingOn(from, coord).painting !== facePaintingOn(to, coord).painting;
    if (!crossfades && going.length === 0 && sliding.length === 0 && coming.length === 0) {
      return undefined;
    }

    const { x, y } = positionOf(coord);
    /** The objects the map shows a mark as, found by its names. */
    const shownAs = (mark: FaceMark): Mark[] =>
      mark.names.flatMap((name) => shownNamed(mark.on, name) ?? []);
    return {
      kind: 'between',
      crossfade: crossfades
        ? () => {
            const face = asTerrain(
              crossfadePool.take().setDepth(coord.r + CROSSFADE_RISE),
              to,
              coord,
              dark,
            ).setPosition(x, y);
            return shore === undefined
              ? [face]
              : [face, shoreOver(face, shore, dark).setPosition(x, y)];
          }
        : undefined,
      standing: () => ({
        going: going.flatMap(shownAs),
        sliding: sliding.flatMap(({ mark, x: slot }) =>
          shownAs(mark).map((object) => ({ mark: object, x: slot })),
        ),
      }),
      coming: (stamping) => {
        const brought = stamping ? broughtBy(coming) : undefined;
        return brought === undefined
          ? { growing: coming.flatMap((mark) => mark.paint(dark)), built: undefined }
          : builtOn(coord, coming, brought, dark);
      },
    };
  };

  /**
   * The marks a build brings onto a tile, painted where they stand: the paintings of a building and
   * whatever an improvement lies as, stamped and lit, the patch under the building, and the rest growing.
   */
  const builtOn = (
    coord: TileCoords,
    coming: readonly FaceMark[],
    brought: Brought,
    dark: TileDark,
  ): Coming => {
    const parts: Record<BuildPart, Mark[]> = {
      building: [],
      lying: [],
      ditch: [],
      patch: [],
      growing: [],
    };
    for (const mark of coming) parts[inBuild(mark.kind).part].push(...mark.paint(dark));
    const { building, lying, ditch, patch, growing } = parts;
    const foot = builtFoot(
      positionOf(coord),
      TILE_WIDTH,
      paintedBoxOf(building.flatMap(paintingsIn)),
      paintedBoxOf(lying.flatMap(paintingsIn)),
    );
    const stamped = [...building, ...lying, ...ditch];
    return { growing, built: { brought, stamped, patch, lit: stamped.flatMap(paintingsIn), foot } };
  };

  /**
   * The paintings beside a changed tile a chronicle moves, the beaches of the tiles the map draws
   * beside it and the river pieces at its corners, each new one painted and each kept one; nothing
   * where none moves.
   */
  const besideChanged = (
    chronicle: Chronicle,
    seen: Drawing,
    faces: TilesBeside,
    coord: TileCoords,
  ): (() => Swap) | undefined => {
    const current = shown;
    const shores = neighbours(coord).flatMap((beside) => {
      const stood = current === undefined ? undefined : tileAt(current.tiles, beside);
      if (stood === undefined || drawnOf(stood) === undefined) return [];
      const { face, shore } = tileObjects[tileKey(beside)];
      const kept = shore.visible ? shore : undefined;
      const painting = shoreOn(catalogue, faces, beside);
      if (painting === kept?.frame.name) return [];
      return [
        {
          kept: kept === undefined ? [] : [kept],
          paint: (): Mark[] => {
            if (painting === undefined) return [];
            const { x, y } = positionOf(beside);
            return [shoreOver(face, painting, darkOf(beside)).setPosition(x, y)];
          },
        },
      ];
    });
    const pieces = piecesOn(chronicle, seen);
    const rivers = cornersOf(coord).flatMap((corner) => {
      const key = cornerKey(corner);
      const kept = riversWorn.get(key);
      const piece = pieces.get(key);
      if (piece?.painting === kept?.piece.painting) return [];
      return [
        {
          kept: kept?.painted ?? [],
          paint: (): Mark[] => (piece === undefined ? [] : paintPiece(piece)),
        },
      ];
    });
    const moved = [...shores, ...rivers];
    if (moved.length === 0) return undefined;
    return () => ({
      coming: moved.flatMap(({ paint }) => paint()),
      going: moved.flatMap(({ kept }) => kept),
    });
  };

  /**
   * The change of a tile from the chronicle the map stands on to another, and nothing where it
   * changes nothing the map draws: a tile newly drawn is painted whole.
   */
  const tileChange = (chronicle: Chronicle, coord: TileCoords): TileChange | undefined => {
    const leaves = tileAt(chronicle.tiles, coord);
    if (leaves === undefined) return undefined;
    const seen = drawing(chronicle);
    const to = faceIn(seen, leaves);
    if (to === undefined) return undefined;
    const faces = facesIn(seen, chronicle.tiles);
    const stood = shown === undefined ? undefined : tileAt(shown.tiles, coord);
    const from = stood === undefined ? undefined : drawnOf(stood);
    const face: FaceChange | undefined =
      from === undefined
        ? { kind: 'drawn', paint: () => paintTile(chronicle, seen, faces, leaves) }
        : faceBetween(chronicle, coord, from.tile, to.tile, shoreOn(catalogue, faces, coord));
    const beside = besideChanged(chronicle, seen, faces, coord);
    if (face === undefined && beside === undefined) return undefined;
    return { face, beside };
  };

  const motion = createMapMotion(scene, catalogue, {
    shown: () => shown,
    liveOn: (chronicle) => (chronicle === undefined ? live : drawing(chronicle).live),
    tileChange,
    markerOf,
    paintMarkers: (chronicle, units) => {
      const seen = drawing(chronicle);
      return units.map((unit) => paintUnit(chronicle, seen, unit));
    },
    paintHealthBar: paintBar,
    paintHealthBarAs: paintBarAs,
    render,
    borderTakes: (tile) => {
      borderGivingWay = { tiles: [tile], delay: 0 };
    },
    borderComesIn: (tile, on, delay) => {
      borderAhead = on;
      borderGivingWay = { tiles: [tile], delay };
      paintBorder();
    },
    borderGoes,
    borderWhole: () => {
      borderAhead = undefined;
      borderGoing = undefined;
      border.whole();
    },
    cityScaled: (share) => {
      if (share === undefined) cityScale = undefined;
      else {
        const about = cityScale?.about ?? cityPiecesMiddle();
        cityScale = about === undefined ? undefined : { share, about };
      }
      placeCityPieces();
    },
    badgeStanding,
    badgeMarks: (whose) => {
      const { pill, number } = cityBadges[whose];
      return badgeStanding(whose) === undefined ? [] : [pill, number];
    },
    badgeSwelled: (whose, scale) => {
      swells[whose] = scale;
      const standing = badgeStanding(whose);
      if (standing !== undefined) placeBadge(whose, standing.box);
    },
    foodBarBetween: (from, to) => {
      const tile = cityTileOf(to, 'player');
      const [was, is] = [cityBarsOn(from).food, cityBarsOn(to).food];
      return (share) => {
        if (tile !== undefined) placeCityBar('food', tile, barBetween(was, is, share));
      };
    },
    buildingPaintingsOn: (tile) => {
      const pieces = shownNamed(built, buildingStandsAs(tileKey(tile)));
      return pieces === undefined ? [] : paintingsIn(pieces);
    },
    hold: frame.hold,
    riseMark: () => yieldRiseMark(scene, rises),
    glyphToUnitMark: () => glyphToUnitMark(scene, glyphsToUnits),
    unitMadeFlourishMark: () => unitMadeFlourishMark(scene, flourishes),
    takenFlourishMark: () => takenFlourishMark(scene, flourishes),
    takenRedMark: () => takenRedMark(scene, growLights),
    borderFlourishMark: () =>
      borderFlourishMark(scene, flourishes, `flourish-line-${borderFlourishesMade++}`),
    builtFlourishMark: () => builtFlourishMark(scene, flourishes),
    blowFlourishMark: () => blowFlourishMark(scene, flourishes),
    killedFlourishMark: () => killedFlourishMark(scene, flourishes),
    captureFlourishMark: () => captureFlourishMark(scene, flourishes),
    growFlourishMark: () => growFlourishMark(scene, flourishes),
    growLightMark: () => growLightMark(scene, growLights),
  });

  const grab = createMapGrab(scene, map, frame, {
    shown: () => shown,
    marking: () => marking,
    selectedUnit,
    tileUnder,
    lightUnit,
    markerOf,
    carry: (unit) => {
      carriedUnit = unit;
      for (const [id, marker] of unitMarkers) {
        marker.setDepth(id === unit ? CARRIED_DEPTH : UNIT_DEPTH);
      }
    },
    assignedMarkOn: (tile) => assignedMarks.get(tileKey(tile)),
    leftEmpty: (tile) => {
      leftDisc.setVisible(tile !== undefined);
      if (tile !== undefined) asHeldMark(leftDisc, tile, false);
    },
  });

  return {
    live: frame.live,

    takesHold: grab.takesHold,

    pressCarries: grab.pressCarries,

    reckons(on: boolean): void {
      reckoning = on;
      paintCityBars();
    },

    turnEnding(on: boolean): void {
      endingTurn = on;
    },

    zoom: frame.zoomBy,

    ringLogged: logRings,

    centreOn: frame.centreOn,

    centring: frame.centring,

    onCentred: frame.onCentred,

    holdAtWallClock: frame.holdAtWallClock,

    render,

    play(stage: Stage): Promise<void> | undefined {
      grab.homeAtOnce();
      return motion.play(stage);
    },

    holdsAhead: motion.holdsAhead,

    sightOn: motion.sightOn,

    takeDownRisesAndFlourishes(): void {
      motion.takeDownRisesAndFlourishes();
      warStamps.takeDown();
    },

    stampWar(on: Chronicle, from: TileCoords | undefined): void {
      const seen = drawing(on);
      const marked = new Map<string, TileCoords>();
      for (const { faction, tile } of on.units) {
        if (faction === 'neutral' && seen.live.has(tileKey(tile))) marked.set(tileKey(tile), tile);
      }
      const city = on.neutral?.city;
      if (city !== undefined && seen.drawn.has(tileKey(city))) marked.set(tileKey(city), city);
      warStamps.stamp([...marked.values()], from);
    },

    onPress(
      clicked: (found: PressedTile) => void,
      acts: (tile: TileCoords) => boolean,
      zoomed: () => void,
      commanded: (command: UnitCommand) => void,
      reassigned: (command: ReassignCommand) => void,
    ): void {
      rescale = zoomed;
      const catcher = frame.catcherZone('press');
      presser = catcher;
      reactsTo(catcher, (): Pointing => {
        const tile = pointerTile();
        if (tile === undefined) return NO_REACTION;
        const read = lit?.aimed === true ? readingOn(tile) : undefined;
        if (read !== undefined) return { commands: commandOf(read) };
        const marked = claimMarkOn(tile);
        if (marked !== undefined)
          return marked.unaffordable ? { refused: true } : { commands: 'aim' };
        return { takesHold: grab.holdsOn(tile), clicks: acts(tile) };
      });

      /** The step or the attack a release on a tile is for the unit the map has lit, and nothing else. */
      const commandUnitOn = (unit: number, on: TileCoords): boolean => {
        if (lit?.standing.id !== unit) return false;
        if ([...lit.landings, ...lit.steps].some(({ tile }) => sameTile(tile, on))) {
          commanded({ type: 'move', unit, tile: on });
          return true;
        }
        if (lit.targets.some((target) => sameTile(target.tile, on))) {
          commanded({ type: 'attack', unit, tile: on });
          return true;
        }
        return false;
      };

      clickedTile = (tile) => {
        if (lit !== undefined && commandUnitOn(lit.standing.id, tile)) return;
        const marked = claimMarkOn(tile);
        if (claim !== undefined && marked !== undefined) claim.chosen(pressedOn(marked.tile));
        else clicked(pressedOn(tile));
      };

      grab.onPress(catcher, commandUnitOn, reassigned);
    },

    markSelected(tile: TileCoords | undefined, unit: boolean, rim: RimDrawing = 'drawn'): void {
      selection = tile === undefined ? undefined : selectionOn(tile, unit);
      selected.setData('tile', tile === undefined ? undefined : tileKey(tile));
      selectionBreath?.stop();
      selectionBreath = undefined;
      const flourishing =
        rim === 'held' && selection !== undefined && !selection.unit
          ? motion.borderFlourishEnding(selection.tile)
          : undefined;
      const hold = flourishing === undefined ? undefined : Symbol('rim held');
      rimHeld = hold;
      if (tile !== undefined) {
        const { x, y } = positionOf(tile);
        for (const mark of selectedRim) mark.setPosition(x, y);
        if (flourishing === undefined) breatheSelection();
        else {
          void flourishing.then((how) => {
            if (how === 'left' || rimHeld !== hold) return;
            rimHeld = undefined;
            breatheSelection();
            paintRings();
          });
        }
      }
      lightUnit(selectedUnit());
    },

    isSelected,

    unitSelected(): boolean {
      return selectedUnit() !== undefined;
    },

    faceOf(tile: TileCoords): TileFace {
      return faceAt(tile);
    },

    tileOnCanvas(tile: TileCoords): Box {
      const { x, y } = positionOf(tile);
      const half = { across: TILE_WIDTH / 2, down: TILE_SIZE * SQUASH };
      const box = {
        x: x - half.across,
        y: y - half.down,
        width: 2 * half.across,
        height: 2 * half.down,
      };
      return boxAcross(box, map.onCanvas);
    },

    pressedOn,

    drawnAs,

    showYields(shownResources: ReadonlySet<Resource>): void {
      showing = shownResources;
      paintYields();
    },

    cityMode(on: boolean): void {
      marking = on;
      grab.dropPopulation();
      if (shown !== undefined) render(shown);
    },

    showCityMode(rings: readonly number[]): void {
      cityRings = rings;
      const phases = rings.map(phaseOf).join();
      if (phases === cityPhases) {
        fadeYields();
        fadeCityMarks();
      } else {
        cityPhases = phases;
        paintYields();
        paintCityMarks();
        grab.keepCarried();
      }
      darkenHeld();
      fadeUnits();
    },

    cityPiecesHome(): Partial<Record<CityPiece, Box>> {
      const home: Partial<Record<CityPiece, Box>> = {};
      for (const piece of CITY_PIECES) {
        const box = cityPiecesAt[piece];
        if (box !== undefined) home[piece] = boxAcross(box, map.onCanvas);
      }
      return home;
    },

    flyCityPieces(share: number, to: Record<CityPiece, Box>): void {
      cityFlight = share > 0 ? { share, to } : undefined;
      placeCityPieces();
    },

    aimClaim(aimed: ClaimShown | undefined): void {
      claim = aimed;
      paintClaimMarks();
      thresholdOn(undefined);
    },

    showVeils(next: Veils): void {
      veils = next;
      if (shown !== undefined) render(shown);
    },

    showSigns(on: boolean): void {
      signed = on;
      if (shown !== undefined) render(shown);
    },

    showDiscs,

    showHexGrid(on: boolean): void {
      hexGridGroup.setVisible(on);
    },

    aimTile(
      admitted: AimShown,
      chosen: (tile: TileCoords) => void,
      refused: (at: PressedTile) => void,
      released: () => void,
    ): () => void {
      const drawnOnes = (tiles: readonly TileCoords[]): TileCoords[] =>
        tiles.filter((coord) => drawn.has(tileKey(coord)));
      const rimmed = drawnOnes(admitted.tiles);
      const { catcher, close } = openAim(rimmed);
      const ringing = drawnOnes(admitted.units);
      aimRinged = ringing;
      paintRings();
      const read = { catcher, rimmed, gives: admitted.gives };
      aiming = read;
      platesOn(undefined);

      const admits = (tile: TileCoords): boolean =>
        [...rimmed, ...ringing].some((coord) => sameTile(coord, tile));
      reactsTo(catcher, (): Pointing => {
        const tile = pointerTile();
        if (tile === undefined) return NO_REACTION;
        return !admitted.unaffordable && admits(tile) ? { commands: 'aim' } : { refused: true };
      });
      const click = (tile: TileCoords): void => {
        if (admits(tile)) chosen(tile);
        else refused(pressedOn(tile));
      };
      aimClicked = click;

      const stop = frame.takePress(catcher, {});

      return () => {
        stop();
        close();
        if (aimClicked === click) aimClicked = undefined;
        if (aimRinged === ringing) {
          aimRinged = [];
          paintRings();
        }
        if (aiming === read) {
          aiming = undefined;
          platesOn(undefined);
        }
        released();
      };
    },

    placeOf(
      on: Phaser.GameObjects.GameObject | undefined,
    ): { readonly tile: TileCoords | undefined } | undefined {
      if (!(on instanceof Phaser.GameObjects.Zone) || !frame.catches(on)) return undefined;
      return { tile: pointerTile() };
    },

    carried: frame.carried,

    click(tile: TileCoords): void {
      (aimClicked ?? clickedTile)?.(tile);
    },

    unitBeingAimed(): boolean {
      return lit?.aimed === true;
    },
  };
}
