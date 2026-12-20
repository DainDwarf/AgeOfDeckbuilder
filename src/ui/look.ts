import type { Resource } from '../rules/resources';
import type { Faction } from '../rules/units';
import type { BadgeStat, FrontColour } from './face';

/**
 * A kind's colour as a card's frame wears it: the hue its paper is turned to, in degrees, the
 * saturation that paper's own is scaled by, and how much its lightness is scaled by.
 */
export type KindColour = {
  readonly hue: number;
  readonly saturation: number;
  readonly darkness: number;
};

/** What the resource bar reads: one resource, or the idle population. */
export type BarReading = Resource | 'idle';

/** A colour laid over what is under it, at the strength it rests at. */
export type Wash = { readonly colour: number; readonly strength: number };

/** A shadow in a colour at its strength, blurred over `blur` units and falling `fall` units under what casts it. */
export type Shadow = Wash & { readonly blur: number; readonly fall: number };

/** Every colour of the screen, by the role it paints. */
export type Look = {
  readonly cityMode: number;
  readonly civilization: number;
  readonly enemy: number;
  readonly neutral: number;
  /**
   * What the attack's marks are drawn in: the ring on a unit the selected unit can attack, the arrow
   * to it, and the health the attack would remove on its health bar.
   */
  readonly attack: number;
  /**
   * The veil a pile's round, a well a press lands on and a slider's handle wear under the pointer,
   * under their words and signs.
   */
  readonly underPointer: Wash;
  /** The strength the sign of a pile holding no card is darkened by. */
  readonly emptyPileSign: number;
  readonly selected: number;
  /** The strength the selection's rim rests at on the selected tile's edge and on a unit's ring. */
  readonly selectionRim: number;
  /** The strength the selection's line along the selected tile's edge and along a unit's ring rests at. */
  readonly selectionLine: number;
  readonly selectedEdge: number;
  /** The strength the reach's band rests at where it meets the reach's line. */
  readonly reachBand: number;
  /** The strength the reach's line along the region's edges rests at. */
  readonly reachLine: number;
  /** The strength a unit's path's chevrons rest at, and the dark edge under them. */
  readonly pathChevron: number;
  readonly pathEdge: number;
  /** The strength the hex grid's line rests at, and the dark edge under it. */
  readonly hexGridLine: number;
  readonly hexGridEdge: number;
  /** The log's ring of each faction: the line round a tile a line of the log under the pointer reads. */
  readonly logRing: Readonly<Record<Faction, number>>;
  /** The strength the dark edge under the log's ring rests at. */
  readonly logRingEdge: number;
  /** The light war declared stamps with: the ring, the flash, and the glyph on the map. */
  readonly warLight: number;
  /** The light a building built is lit in, on its own shape and on what an improvement placed lies as. */
  readonly builtLight: number;
  /** The colour of the dust a building built throws out from its foot, and of the smoke rising where a unit was killed. */
  readonly dust: number;
  readonly pin: number;
  /** The dark line on each side of a pinned medallion's edge. */
  readonly pinEdge: number;
  readonly thresholdInk: number;
  /** The ink the population badge on the player's city's tile reads in. */
  readonly civilizationCityBadgeInk: number;
  /** The ink the population badge on the neutral's city's tile reads in. */
  readonly neutralCityBadgeInk: number;
  /** The ink the glyph on a prepared unit's badge reads in, whoever's the unit is. */
  readonly unitBadgeInk: number;
  /** The ink the player's faction sign reads in, on the civilization's colour. */
  readonly civilizationSignInk: number;
  /** The ink the neutral's faction sign reads in, on the neutral's colour. */
  readonly neutralSignInk: number;
  /** The ink the enemies' faction sign reads in, on the enemies' colour. */
  readonly enemySignInk: number;
  /** The ink a site's sign reads in, on its pointer. */
  readonly siteSignInk: number;
  /** The health a unit holds on its health bar, and the rest of the bar, the health it lost. */
  readonly health: number;
  readonly healthLost: number;
  /**
   * The heart at a health bar's foot, its red the bits thrown out where a unit was killed take, and
   * the skull an attack that would kill sets in its place.
   */
  readonly heart: number;
  readonly skull: number;
  /** The dark outline every glyph is drawn over. */
  readonly glyphOutline: number;
  /** The rest of a city's bar past the stock, the grey of a threshold not yet met. */
  readonly thresholdNotMet: number;
  /**
   * The strength the part of a city's bar ending the turn would add rests at, in its resource's
   * colour over the grey of a threshold not yet met.
   */
  readonly addedByTurn: number;
  /**
   * The strength the plate of the yield a card being aimed would give stands at on a tile one of the
   * building's kind already gives to.
   */
  readonly givenAlready: number;
  readonly settlePhase: number;
  readonly panelFill: number;
  readonly panelEdge: number;
  readonly ink: number;
  readonly faintInk: number;
  /** The ink words and signs read in on the charcoal of the chrome's panels and in its wells. */
  readonly charcoalInk: number;
  /** The ink words and signs read in on the chrome's silver and gold: a button's, and a window's gold band. */
  readonly metalInk: number;
  /** The thin dark outline a tutorial's arrow, its line and its head, is drawn over. */
  readonly tutorialArrowOutline: number;
  readonly paleInk: number;
  /** The paler ink a panel's lesser words and signs read in beside the charcoal's. */
  readonly panelPalerInk: number;
  /** The ink a reached row of the pinned achievements' ledger reads in. */
  readonly reachedAchievementInk: number;
  /** The fainter ink a turn's heading reads in on the log. */
  readonly logHeadingInk: number;
  /** The fainter ink the turns left read in on city mode's panel, their number and their hourglass. */
  readonly turnsLeftInk: number;
  /** The fainter ink a heading of the Credits window reads in, over its makers' lines. */
  readonly creditsHeadingInk: number;
  /** The fainter ink the version reads in at a window's foot. */
  readonly versionInk: number;
  /** The strength a rule between two rows of a panel rests at, in the pale ink. */
  readonly rowRule: number;
  readonly answerInk: number;
  readonly page: number;
  readonly mapOutline: number;
  /** The tint every painting and mark of a tile in fog is multiplied by. */
  readonly fog: number;
  /** The tint city mode multiplies every painting of a held tile nobody is assigned to by. */
  readonly unassigned: number;
  /** The strength a city's border band rests at where it meets the line. */
  readonly borderBand: number;
  /** The strength a unit's halo rests at on its painting's outline. */
  readonly unitHalo: number;
  /** The stone everything worked is: the disc an improvement's icon stands on. */
  readonly workedStone: number;
  readonly population: number;
  readonly influence: number;
  readonly greyedInk: number;
  /**
   * The strength a button that can do nothing darkens the kit's steel by where it wears it darkened,
   * and the ink its words and its glyphs read in there.
   */
  readonly greyedButton: number;
  readonly greyedButtonInk: number;
  /**
   * The ink a row of the ending screen's payout reads in for a card kept that this ending does not
   * pay, and the line that crosses that row out.
   */
  readonly unpaidInk: number;
  /**
   * The strength an age, a region and a pile of the launch screen are darkened toward the page at
   * while another of their row is selected.
   */
  readonly unselected: number;
  /** The strength the backs waiting under the infopanel's card rest at. */
  readonly waitingUnder: number;
  /** The edge a segment of the launch screen's time arrow wears while it is not selected. */
  readonly arrowEdge: Wash;
  /**
   * The strength the scrim's colour lies at over an age's painting on the time arrow, and the
   * strength the age's ground lies at over that.
   */
  readonly arrowWash: number;
  readonly arrowGround: number;
  /** The dark the time arrow's segment of an age not reached reads on. */
  readonly unknownAge: number;
  /** The shadow a band's word and a region's name of the launch screen fall on its painting. */
  readonly launchWordShadow: Shadow;
  /** The shadow an age's name falls on its segment of the time arrow. */
  readonly ageNameShadow: Shadow;
  /** The fainter ink a choice's word reads in on the launch screen's panel, over its value. */
  readonly choiceWordInk: number;
  readonly deckCounts: number;
  /** The strength a row of a civilization's deck reads its kind and its copies at, in the charcoal's ink. */
  readonly deckRowFaint: number;
  readonly scrollbarTrack: number;
  readonly scrollbarThumb: number;
  /** What a slider's track is filled in from its start to its handle's middle: how much the slider stands at. */
  readonly sliderFill: Wash;
  /** The line along the window's bottom edge while the game boots: how much of what the boot fetches has arrived. */
  readonly bootLine: number;
  /** The strength a stack of the collection stands at whose every copy the deck holds. */
  readonly whollyHeld: number;
  /** The edge around the city section's row of a deck. */
  readonly cityRowEdge: number;
  readonly cardEdge: number;
  /** Each front's colour: a card kind's on the frame of every card of that kind, and a terrain's face's. */
  readonly cardFront: Readonly<Record<FrontColour, KindColour>>;
  /** The ink a card's name reads in on its plate. */
  readonly cardNameInk: number;
  /** The ink a card's text reads in on its paper, and its kind label. */
  readonly cardTextInk: number;
  /** The strength a card's kind label stands at in its text's ink. */
  readonly cardKindLabel: number;
  /** What reads on a card's disc: its cost's, its influence's or its range's number and glyph, and the sign of a card nothing plays; and the number on a unit's card's badge. */
  readonly cardDiscInk: number;
  /** How far round, in degrees, a unit's card turns the hue of the pack's badge it reads each stat on. */
  readonly cardStatBadge: Readonly<Record<BadgeStat, number>>;
  /** The strength the line round a terrain marked at the foot of a card's window stands at, in the map's outline. */
  readonly cardTerrainOutline: number;
  /** The strength the glass of a card's window and the shadow at its rim stand at, against the pack's. */
  readonly cardGlass: number;
  /** The tint the ground in a card's art box is multiplied by. */
  readonly cardArtGround: number;
  /**
   * The red of a cost the player's city cannot pay: the tint its disc is multiplied by, and the ink of
   * its number in an answer's text.
   */
  readonly unaffordable: number;
  /** The tint the disc of a card nothing plays is multiplied by. */
  readonly playedByNothingDisc: number;
  /** The red a landed capstone glows in, in its row of the ledger and round the folded tab. */
  readonly capstone: number;
  /** How much larger than its own size a card lifted out of the hand's lane is drawn. */
  readonly liftedCard: number;
  /** The shadow under a card lifted out of the hand's lane, its numbers in units of the card at its own size. */
  readonly liftedShadow: Shadow;
  readonly aimSlab: number;
  readonly emptyEdge: number;
  /** The ink of what ending the turn would add to a reading of the resource bar, and of what it would take. */
  readonly gain: number;
  readonly loss: number;
  /** The same two on a button's gold. */
  readonly gainOnGold: number;
  readonly lossOnGold: number;
  /**
   * The pill a stock ending the turn takes past nothing reads on and the population it takes, the red
   * a population taken turns its city's badge, its building and its leaving glyph; and the pill's ink.
   */
  readonly takenPastNothing: number;
  readonly takenPastNothingInk: number;
  /** The strength an answer the player's city cannot pay for, or one refused, is darkened by, its panel, its words and its glyphs alike. */
  readonly refusedAnswer: number;
  /** The dark under a tile's yield glyphs, at its strength over its middle. */
  readonly yieldPatch: Wash;
  /** The strength every unit is drawn at while city mode is on. */
  readonly unitsInCityMode: number;
  /** The strength a dimmed unit of the player's is darkened by. */
  readonly unitDim: number;
  /** The disc a feature's icon stands on, and the rim around it. */
  readonly featureDisc: Wash;
  readonly featureDiscRim: Wash;
  /**
   * The strength the disc an improvement's icon stands on rests at, in the stone everything worked
   * is, and the strength of its rim, in the map's outline.
   */
  readonly improvementDisc: number;
  readonly improvementDiscRim: number;
  /** What a fertile plain's painting is re-painted under, and a flint hill's. */
  readonly fertileTint: Wash;
  readonly flintTint: Wash;
  /** The dark earth the monument's stages lie on, at its strength over its middle. */
  readonly monumentPatch: Wash;
  readonly scrim: Wash;
  /** The strength the wash over the main menu's picture rests at, in the scrim's colour. */
  readonly mainMenuWash: number;
  readonly consolePanel: Wash;
  readonly reading: Readonly<Record<Resource, number>>;
  /** The ground each age stands on in the technology tree, by the age's id. */
  readonly ground: Readonly<Record<string, number>>;
  /** The ground of the age after the last the technology tree holds, which the tree ends on. */
  readonly groundToCome: number;
  /** The strength the wash over the technology tree's paintings rests at, in the scrim's colour. */
  readonly treeWash: number;
  /** The strength the wash over the launch screen's painting rests at, in the scrim's colour. */
  readonly launchWash: number;
  /** The strength the wash over the marble rests at, in the scrim's colour. */
  readonly marbleWash: number;
  /** The shadow the map's disc falls on the marble round it, laid over itself that many times. */
  readonly discShadow: Shadow & { readonly laid: number };
  /**
   * The strength an age's colour rests at over the technology tree's wash across its ground's body,
   * and the strength two ages' colours rise to on their border.
   */
  readonly groundOverWash: number;
  readonly borderOverWash: number;
  /** A link of the technology tree out of a learned technology, and out of any other. */
  readonly learnedLink: number;
  readonly link: Wash;
  /**
   * The ink of what is not known yet: an unknown technology's round and its name's place, and the
   * launch screen's age and region not reached.
   */
  readonly unknownInk: number;
  /** The ink a learned technology's line reads its number and its signs in. */
  readonly learnedLineInk: number;
  /** The ink of the check mark stamped over a technology's round as it is learned on the tree. */
  readonly learnedStampInk: number;
  /** The shadow a technology's name falls on the tree under it. */
  readonly technologyNameShadow: Shadow;
};

// Roles that agree on a value today are still separate entries: one theme decision recolours one
// role, and a merge here would drag the others with it.
export const LOOK: Look = {
  cityMode: 0xd9a441,
  civilization: 0xd9a441,
  enemy: 0xb4453c,
  neutral: 0x2b4f7a,
  attack: 0xb4453c,
  underPointer: { colour: 0xf2f6ff, strength: 0.1 },
  emptyPileSign: 0.5,
  selected: 0xf2f6ff,
  selectionRim: 0.8,
  selectionLine: 0.9,
  selectedEdge: 0x0d1014,
  reachBand: 0.6,
  reachLine: 0.9,
  pathChevron: 0.9,
  pathEdge: 0.63,
  hexGridLine: 0.7,
  hexGridEdge: 0.7,
  logRing: { player: 0xf0b94e, enemy: 0xe8564a, neutral: 0x5b93d6 },
  logRingEdge: 0.8,
  warLight: 0xe8564a,
  builtLight: 0xf1ecdf,
  dust: 0xd9cdb2,
  pin: 0xf2f6ff,
  pinEdge: 0x0d1014,
  thresholdInk: 0xf2f6ff,
  civilizationCityBadgeInk: 0x0d1014,
  neutralCityBadgeInk: 0xd4d7db,
  unitBadgeInk: 0xf2f6ff,
  civilizationSignInk: 0x0d1014,
  neutralSignInk: 0xf2f6ff,
  enemySignInk: 0xf2f6ff,
  siteSignInk: 0xece2cc,
  health: 0x7fd14f,
  healthLost: 0x3a4049,
  heart: 0xef4739,
  skull: 0xf2f6ff,
  glyphOutline: 0x0d1014,
  thresholdNotMet: 0x3a4049,
  addedByTurn: 0.45,
  givenAlready: 0.45,
  settlePhase: 0xc3c7cd,
  panelFill: 0xd4d7db,
  panelEdge: 0x6f757d,
  ink: 0x0d1014,
  faintInk: 0x4a5058,
  charcoalInk: 0xf2f6ff,
  metalInk: 0x0d1014,
  tutorialArrowOutline: 0x0d1014,
  paleInk: 0xd4d7db,
  panelPalerInk: 0xd4d7db,
  reachedAchievementInk: 0x9aa1a9,
  logHeadingInk: 0x9aa1a9,
  turnsLeftInk: 0x9aa1a9,
  creditsHeadingInk: 0x9aa1a9,
  versionInk: 0x9aa1a9,
  rowRule: 0.18,
  answerInk: 0x9aa1a9,
  // `index.html`'s style reset holds this value too, for the page before the canvas covers it.
  page: 0x0d1117,
  mapOutline: 0x0d1014,
  fog: 0x4d4d4d,
  unassigned: 0x344d70,
  borderBand: 0.6,
  unitHalo: 0.9,
  workedStone: 0xcfc6b4,
  population: 0xf092b5,
  influence: 0xd9a441,
  greyedInk: 0x2a2e34,
  greyedButton: 0.45,
  greyedButtonInk: 0x9aa1a9,
  unpaidInk: 0x9aa1a9,
  unselected: 0.5,
  waitingUnder: 0.7,
  arrowEdge: { colour: 0x7b828b, strength: 0.7 },
  arrowWash: 0.3,
  arrowGround: 0.2,
  unknownAge: 0x171a20,
  launchWordShadow: { colour: 0x000000, strength: 0.9, blur: 3, fall: 0 },
  ageNameShadow: { colour: 0x000000, strength: 0.95, blur: 5, fall: 0 },
  choiceWordInk: 0x9aa1a9,
  deckCounts: 0x9aa1a9,
  deckRowFaint: 0.62,
  scrollbarTrack: 0x2c3340,
  scrollbarThumb: 0x9aa1a9,
  sliderFill: { colour: 0xd9a441, strength: 0.8 },
  bootLine: 0xd9a441,
  whollyHeld: 0.5,
  cityRowEdge: 0xd4d7db,
  cardEdge: 0x6f757d,
  cardFront: {
    settle: { hue: 210, saturation: 0.06, darkness: 0.72 },
    unit: { hue: 46, saturation: 0.85, darkness: 0.84 },
    building: { hue: 176, saturation: 0.5, darkness: 0.52 },
    improvement: { hue: 70, saturation: 0.45, darkness: 0.58 },
    action: { hue: 42, saturation: 0.14, darkness: 1.12 },
    instant: { hue: 42, saturation: 0.14, darkness: 1.12 },
    hazard: { hue: 356, saturation: 0.78, darkness: 0.6 },
    challenge: { hue: 344, saturation: 0.6, darkness: 0.38 },
    trophy: { hue: 38, saturation: 0.7, darkness: 0.78 },
    terrain: { hue: 24, saturation: 0.4, darkness: 0.42 },
  },
  cardNameInk: 0x34240f,
  cardTextInk: 0x2a2010,
  cardKindLabel: 0.72,
  cardDiscInk: 0xf2f6ff,
  cardStatBadge: { health: 15, damage: 260 },
  cardTerrainOutline: 0.85,
  cardGlass: 0.8,
  cardArtGround: 0x666666,
  unaffordable: 0xff6b66,
  playedByNothingDisc: 0xff6b66,
  capstone: 0xff6b66,
  liftedCard: 1.1,
  liftedShadow: { colour: 0x000000, strength: 0.5, blur: 9, fall: 5 },
  aimSlab: 0x232833,
  emptyEdge: 0x4a5058,
  gain: 0x5fd38a,
  loss: 0xff6b5c,
  gainOnGold: 0x14501f,
  lossOnGold: 0x7d1309,
  takenPastNothing: 0xc0392b,
  takenPastNothingInk: 0xffffff,
  refusedAnswer: 0.21,
  yieldPatch: { colour: 0x0d1014, strength: 0.7 },
  unitsInCityMode: 0.5,
  unitDim: 0.6,
  featureDisc: { colour: 0x0d1014, strength: 0.72 },
  featureDiscRim: { colour: 0xece2cc, strength: 0.55 },
  improvementDisc: 0.94,
  improvementDiscRim: 0.9,
  fertileTint: { colour: 0x3c9a3a, strength: 0.4 },
  flintTint: { colour: 0x5c6370, strength: 0.65 },
  monumentPatch: { colour: 0x302418, strength: 0.9 },
  scrim: { colour: 0x0d1014, strength: 0.82 },
  mainMenuWash: 0.55,
  consolePanel: { colour: 0x0d1014, strength: 0.9 },
  reading: {
    food: 0x9ac464,
    production: 0xd37b09,
    military: 0xb05252,
    money: 0xefd039,
    science: 0x5093d8,
    culture: 0x9a6fb8,
  },
  ground: {
    nomadic: 0x2a5a41,
    stone: 0x4b4f58,
  },
  groundToCome: 0x6b4a26,
  treeWash: 0.6,
  launchWash: 0.8,
  marbleWash: 0.75,
  discShadow: { colour: 0x000000, strength: 0.5, blur: 64, fall: 0, laid: 2 },
  groundOverWash: 0.1,
  borderOverWash: 0.6,
  learnedLink: 0xd9a441,
  link: { colour: 0x7b828b, strength: 0.9 },
  unknownInk: 0x7b828b,
  learnedLineInk: 0x9aa1a9,
  learnedStampInk: 0xeacd97,
  technologyNameShadow: { colour: 0x000000, strength: 0.85, blur: 4, fall: 1 },
};

/** A colour in the notation a text style takes it in. */
export function css(colour: number): string {
  return `#${colour.toString(16).padStart(6, '0')}`;
}

/** A colour at its strength in the notation a canvas takes it in. */
export function cssWash({ colour, strength }: Wash): string {
  return `rgba(${(colour >> 16) & 0xff}, ${(colour >> 8) & 0xff}, ${colour & 0xff}, ${strength})`;
}

/** A colour as it shows laid at this strength over another. */
export function colourOver(colour: number, under: number, strength: number): number {
  const channel = (shift: number): number => {
    const over = (colour >> shift) & 0xff;
    const beneath = (under >> shift) & 0xff;
    return Math.round(over * strength + beneath * (1 - strength));
  };
  return (channel(16) << 16) | (channel(8) << 8) | channel(0);
}

/** A colour as it shows laid at this strength over the page's own colour. */
export function overPage(colour: number, strength: number): number {
  return colourOver(colour, LOOK.page, strength);
}

/** A colour multiplied by a tint, channel by channel, as a tint is multiplied into a texture. */
export function multiplied(colour: number, tint: number): number {
  const channel = (shift: number): number =>
    Math.round((((colour >> shift) & 0xff) * ((tint >> shift) & 0xff)) / 0xff);
  return (channel(16) << 16) | (channel(8) << 8) | channel(0);
}

/** A colour with its colour taken out, as light as it was: a grey. */
export function drained(colour: number): number {
  const channel = (shift: number): number => (colour >> shift) & 0xff;
  const grey = Math.round(0.3 * channel(16) + 0.59 * channel(8) + 0.11 * channel(0));
  return (grey << 16) | (grey << 8) | grey;
}

/** The tint that darkens a painting by as much as a wash of that strength darkens what lies under it. */
export function darkeningOf(strength: number): number {
  const channel = Math.round(0xff * (1 - strength));
  return (channel << 16) | (channel << 8) | channel;
}

/** What a card's every colour goes through as it is drawn. */
export type Tone = (colour: number) => number;

/** A colour as it is drawn, through no tone. */
export function untoned(colour: number): number {
  return colour;
}

/** The tone multiplying every colour by a tint. */
export function tintedBy(tint: number): Tone {
  return (colour) => multiplied(colour, tint);
}

/**
 * The tone of a thing dimmed as one, every colour of it over the page at that strength: a container's
 * alpha fades each child alone, so what lies under a part would show through it.
 */
export function dimmedTo(strength: number): Tone {
  return (colour) => overPage(colour, strength);
}
