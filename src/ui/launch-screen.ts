import Phaser from 'phaser';
import { CATALOGUE } from '../content/catalogue';
import {
  agesReached,
  type Campaign,
  type Choices,
  openingChoices,
  regionsReached,
  tutorialSeen,
} from '../rules/campaign';
import { ageOf, type Catalogue } from '../rules/catalogue';
import { NO_REFUSAL } from '../rules/state';
import { paintingOf } from './age-paintings';
import { balancedWrap } from './balanced-wrap';
import { standBrowse } from './browse';
import { CARD_HEIGHT, createCardFace, createFootBubble } from './card-face';
import { CARD_WIDTH } from './card-frames';
import {
  createChromePanel,
  createPictureRound,
  createUnknownRound,
  PANEL_RIMS,
  showInRound,
  standChromePanel,
} from './chrome';
import { openChronicle } from './chronicle-scene';
import { createPile, type Pile, RING_REACH, selectionRing } from './civilization-pile';
import { countsOf } from './collection-layout';
import { offerEntries } from './debug-console';
import {
  addText,
  type Box,
  holdDesignSpace,
  inked,
  onResize,
  ownBoxOf,
  type SizedStyle,
  screenSize,
  shadowedBy,
  UI_FONT,
} from './design-space';
import { faintRule } from './drawn-lines';
import { cardFaceAtStart, type Face, UNSIGNED } from './face';
import {
  BANDS,
  boxRound,
  CHOICES,
  PANEL_BOX,
  PANEL_PICTURE,
  paintingLaid,
  pileAt,
  ROUND_GROWTH,
  ROUND_SIZE,
  roundAt,
  segmentOf,
  withAge,
} from './launch-layout';
import { css, cssWash, dimmedTo, LOOK } from './look';
import { backLeavesForMainMenu, createGroundPicture } from './main-menu';
import { groundColourOf } from './marks';
import { BUTTON_HEIGHT, createButton } from './menu';
import { resetMenu, warnOfLaunch } from './menu-scene';
import { groundBox, groundLayer, wearNavbar } from './navbar';
import { overlayOf } from './overlay-scene';
import { abandonPayoutOf } from './payout';
import { awayUnder, CLICKS, COVERED, NO_REACTION, onClick, RESTS, reactsTo } from './pointer';
import { REGION_PIXELS, REGION_SHEET_KEY, ROUND_PIXELS, regionFramesOf } from './region-pictures';
import { campaignHeld, keepCampaign, type Opening, savedOpening } from './save-entry';
import { type Made, mipmappedSide, paintMade, type Sheet } from './sheet';
import { inspectedThrough, type Laying, layingOf, reactionsAround } from './stack';
import { ageName, civilizationName, regionName, type TextKey, text } from './text';
import { launchTutorialShown, raiseTutorial } from './tutorial';
import { shownAbout } from './tutorial-layout';

/** The key of the texture the time arrow's segments are painted into, and how many pixels a unit of it is. */
const ARROW_KEY = 'launch-arrow';
const ARROW_PIXELS = 2;

/** How wide a segment's edge is stroked. */
const EDGE = 2;

/** How a segment of the time arrow stands: an age not selected, the selected one grown, an age not reached. */
type SegmentLook = 'shown' | 'grown' | 'unknown';

const SEGMENT_LOOKS: readonly SegmentLook[] = ['shown', 'grown', 'unknown'];

/** The tint everything not selected is darkened by as one. */
const UNSELECTED_TINT = dimmedTo(LOOK.unselected)(0xffffff);

const WORD_STYLE: SizedStyle = {
  fontFamily: UI_FONT,
  fontSize: '18px',
  fontStyle: 'bold',
  color: css(LOOK.panelPalerInk),
};
const CHOICE_WORD_STYLE: SizedStyle = {
  fontFamily: UI_FONT,
  fontSize: '14px',
  color: css(LOOK.choiceWordInk),
};
const CHOICE_STYLE: SizedStyle = {
  fontFamily: UI_FONT,
  fontSize: '16px',
  fontStyle: 'bold',
  color: css(LOOK.charcoalInk),
};
const COUNTS_STYLE: SizedStyle = {
  fontFamily: UI_FONT,
  fontSize: '14px',
  color: css(LOOK.deckCounts),
};

/** How wide the colony's sentence wraps. */
const SENTENCE_WIDTH = 344;

/**
 * How far under the panel's picture its card stands, right of the card its words, under the card the
 * rule, under the rule the sentence's top, and over the panel's foot Launch.
 */
const CARD_UNDER_PICTURE = 14;
const WORDS_RIGHT_OF_CARD = 18;
const RULE_UNDER_CARD = 18;
const SENTENCE_UNDER_RULE = 12;
const LAUNCH_OVER_FOOT = 22;

/** How far under the card's top the first choice's word stands, its value under it, and the next word under that. */
const FIRST_WORD = 16;
const WORD_TO_VALUE = 21;
const VALUE_TO_WORD = 30;

/** How far a rule stands inside the panel's sides. */
const RULE_IN = 3;

/** The time arrow's segment of the age at that place among `count`, standing so, painted onto the arrow's texture. */
function segmentMade(
  textures: Phaser.Textures.TextureManager,
  age: string,
  at: number,
  count: number,
  look: SegmentLook,
): Made {
  const corners = segmentOf(at, count, look === 'grown');
  const area = boxRound(corners);
  const pad = EDGE / 2;
  return {
    frame: `${age}-${look}`,
    width: Math.ceil((area.width + 2 * pad) * ARROW_PIXELS),
    height: Math.ceil((area.height + 2 * pad) * ARROW_PIXELS),
    paint(context) {
      context.save();
      context.scale(ARROW_PIXELS, ARROW_PIXELS);
      context.translate(pad - area.x, pad - area.y);
      const outline = (): void => {
        context.beginPath();
        for (const { x, y } of corners) context.lineTo(x, y);
        context.closePath();
      };
      outline();
      if (look === 'unknown') {
        context.fillStyle = css(LOOK.unknownAge);
        context.fill();
      } else {
        context.save();
        context.clip();
        const painting = paintingOf(age);
        const laid = paintingLaid(painting, area);
        context.imageSmoothingQuality = 'high';
        context.drawImage(
          textures.get(painting.key).getSourceImage() as CanvasImageSource,
          laid.x,
          laid.y,
          laid.width,
          laid.height,
        );
        context.fillStyle = cssWash({ colour: LOOK.scrim.colour, strength: LOOK.arrowWash });
        context.fillRect(area.x, area.y, area.width, area.height);
        context.fillStyle = cssWash({ colour: groundColourOf(age), strength: LOOK.arrowGround });
        context.fillRect(area.x, area.y, area.width, area.height);
        context.restore();
      }
      outline();
      context.lineJoin = 'miter';
      context.lineWidth = EDGE;
      context.strokeStyle = look === 'grown' ? css(LOOK.selected) : cssWash(LOOK.arrowEdge);
      context.stroke();
      context.restore();
    },
  };
}

/**
 * The texture every segment of the time arrow stands in, each age's in every look, painted off the
 * ages' paintings the first time a launch screen asks for it and kept for the game.
 */
function arrowTexture(textures: Phaser.Textures.TextureManager, ages: readonly string[]): void {
  if (textures.exists(ARROW_KEY)) return;
  const made = ages.flatMap((age, at) =>
    SEGMENT_LOOKS.map((look) => segmentMade(textures, age, at, ages.length, look)),
  );
  const widest = Math.max(...made.map(({ width }) => width));
  const tallest = made.reduce((sum, { height }) => sum + height + 4, 0);
  const sheet: Sheet = {
    key: ARROW_KEY,
    files: [],
    side: mipmappedSide(Math.max(widest, tallest)),
    rowGap: 4,
    columnGap: 4,
  };
  const texture = textures.createCanvas(ARROW_KEY, sheet.side, sheet.side);
  if (texture === null) throw new Error(`a texture stands under ${ARROW_KEY} already`);
  for (const one of made) paintMade(textures, sheet, texture, one);
  texture.refresh();
}

/** The box a segment's frame stands in: its box, the edge's room round it. */
function segmentBox(at: number, count: number, grown: boolean): Box {
  const area = boxRound(segmentOf(at, count, grown));
  return {
    x: area.x - EDGE / 2,
    y: area.y - EDGE / 2,
    width: area.width + EDGE,
    height: area.height + EDGE,
  };
}

/** An age's segment of the time arrow: what stands it as selected or not. */
type AgeSegment = { readonly root: Phaser.GameObjects.Container; stand(selected: boolean): void };

/** The segment of the age at that place on the time arrow, an age not reached reading ??? alone and reacting to no press. */
function segmentOn(
  scene: Phaser.Scene,
  age: string,
  at: number,
  count: number,
  known: boolean,
  select: () => void,
): AgeSegment {
  const shown = segmentOf(at, count, false);
  const area = boxRound(shown);
  const framed = segmentBox(at, count, false);
  const image = scene.add
    .image(framed.x, framed.y, ARROW_KEY, `${age}-${known ? 'shown' : 'unknown'}`)
    .setOrigin(0, 0)
    .setScale(1 / ARROW_PIXELS);
  const middle = { x: area.x + area.width / 2, y: area.y + area.height / 2 };
  const name = shadowedBy(
    addText(scene, middle.x, middle.y, known ? ageName(age) : text('launch.unknown-age'), {
      ...WORD_STYLE,
      color: css(known ? LOOK.panelPalerInk : LOOK.unknownInk),
    }).setOrigin(0.5),
    LOOK.ageNameShadow,
  );
  const root = scene.add
    .container(0, 0, [image, name])
    .setName(`launch-age-${age}`)
    .setData('selected', false);
  if (!known) return { root, stand() {} };
  const press = scene.add
    .zone(area.x, area.y, area.width, area.height)
    .setOrigin(0, 0)
    .setInteractive(
      new Phaser.Geom.Polygon(
        shown.map(({ x, y }) => new Phaser.Math.Vector2(x - area.x, y - area.y)),
      ),
      Phaser.Geom.Polygon.Contains,
    );
  reactsTo(press, () => CLICKS);
  onClick(press, select);
  root.add(press);
  return {
    root,
    stand(selected) {
      const look = selected ? 'grown' : 'shown';
      const placed = segmentBox(at, count, selected);
      image.setFrame(`${age}-${look}`).setPosition(placed.x, placed.y);
      inked(name, selected ? LOOK.charcoalInk : LOOK.panelPalerInk);
      for (const part of [image, name]) {
        if (selected) part.clearTint();
        else part.setTint(UNSELECTED_TINT);
      }
      root.setData('selected', selected);
    },
  };
}

/** A place of the regions' row, dressed as whichever region of the selected age stands there. */
type RegionSlot = {
  readonly root: Phaser.GameObjects.Container;
  /** The region standing here, whether the campaign has reached it and whether it is selected; or nothing. */
  dress(region: { id: string; reached: boolean; selected: boolean } | undefined): void;
  /** The boxes of its round, the selected one's ring round it, and of its name; none where no region stands here. */
  boxes(): Box[];
};

/** The place of the regions' row at that place: a round over a name, a press on either selecting its region. */
function regionSlotOn(
  scene: Phaser.Scene,
  at: number,
  firstFrame: string,
  select: (region: string) => void,
): RegionSlot {
  const id = `launch-round-${at}`;
  let standing: { id: string; reached: boolean; selected: boolean } | undefined;
  const live = (): boolean => standing?.reached === true && !standing.selected;
  const rounded = createPictureRound(
    scene,
    ROUND_SIZE,
    { round: id, picture: `${id}-picture`, veil: `${id}-veil`, press: `${id}-press` },
    { key: REGION_SHEET_KEY, frame: firstFrame, pixels: ROUND_PIXELS },
    live,
  );
  rounded.place(0, 0);
  const unknown = createUnknownRound(scene, ROUND_SIZE, {
    round: `${id}-unknown-round`,
    mark: `${id}-unknown`,
  });
  unknown.place(0, 0);
  const holder = scene.add.container(0, BANDS.roundMiddle, [
    unknown.round,
    unknown.mark,
    rounded.round,
    rounded.picture,
    rounded.veil,
    rounded.press,
  ]);
  const grownRadius = (ROUND_SIZE * ROUND_GROWTH) / 2;
  const ring = selectionRing(scene, (drawn, standoff) => {
    drawn.strokeCircle(0, 0, grownRadius + standoff);
  }).setY(BANDS.roundMiddle);
  const name = shadowedBy(
    addText(scene, 0, BANDS.regionName, '', WORD_STYLE).setOrigin(0.5).setName(`${id}-name`),
    LOOK.launchWordShadow,
  ).setInteractive();
  for (const pressed of [rounded.press, name]) {
    reactsTo(pressed, () => (standing?.reached === true ? CLICKS : NO_REACTION));
    onClick(pressed, () => {
      if (standing?.reached === true) select(standing.id);
    });
  }
  const root = scene.add.container(roundAt(at), 0, [ring, holder, name]);
  return {
    root,
    dress(region) {
      standing = region;
      if (region === undefined) {
        root.setVisible(false).setName('').setData('selected', false);
        rounded.press.disableInteractive();
        name.disableInteractive();
        return;
      }
      const { reached, selected } = region;
      root.setVisible(true).setName(`launch-region-${region.id}`).setData('selected', selected);
      holder.setScale(selected ? ROUND_GROWTH : 1);
      ring.setVisible(selected);
      for (const part of [rounded.round, rounded.picture]) part.setVisible(reached);
      for (const part of [unknown.round, unknown.mark]) part.setVisible(!reached);
      if (reached) {
        showInRound(rounded.picture, ROUND_SIZE, {
          key: REGION_SHEET_KEY,
          frame: regionFramesOf(region.id).round,
          pixels: ROUND_PIXELS,
        });
        rounded.press.setInteractive();
        name.setInteractive();
      } else {
        rounded.press.disableInteractive();
        name.disableInteractive();
      }
      name.setText(reached ? regionName(region.id) : text('launch.unknown-region'));
      inked(name, !reached ? LOOK.unknownInk : selected ? LOOK.charcoalInk : LOOK.panelPalerInk);
      for (const part of [rounded.round, rounded.picture, name]) {
        if (!reached || selected) part.clearTint();
        else part.setTint(UNSELECTED_TINT);
      }
      rounded.light();
    },
    boxes() {
      if (standing === undefined) return [];
      const reach = standing.selected ? grownRadius + RING_REACH : ROUND_SIZE / 2;
      const named = ownBoxOf(name);
      return [
        { x: root.x - reach, y: BANDS.roundMiddle - reach, width: 2 * reach, height: 2 * reach },
        { ...named, x: root.x + named.x },
      ];
    },
  };
}

/**
 * The panel at the room's right reading what is launched, read again by `read` as the choices move,
 * and the box Launch stands in.
 */
type LaunchPanel = {
  readonly root: Phaser.GameObjects.Container;
  read(choices: Choices): void;
  readonly launch: Box;
};

/**
 * The panel on its kit's panel: the selected region's picture, the city section's card beside the
 * choices in words and the counts, the colony's sentence under a rule, and Launch, which runs `press`.
 */
function panelOn(
  { scene, catalogue, inspecting }: Laying,
  campaign: Campaign,
  choices: Choices,
  press: () => void,
): LaunchPanel {
  const paper = standChromePanel(createChromePanel(scene, PANEL_RIMS.strip), PANEL_BOX).setName(
    'launch-panel',
  );
  const picture = scene.add
    .image(PANEL_PICTURE.x, PANEL_PICTURE.y, REGION_SHEET_KEY, regionFramesOf(choices.region).panel)
    .setOrigin(0, 0)
    .setScale(1 / REGION_PIXELS)
    .setName('launch-panel-picture');

  const cityOf = (civilization: string): Face => {
    const { card, building } = campaign.civilizations[civilization].city;
    return cardFaceAtStart(catalogue, card.id, building);
  };
  let shown = cityOf(choices.civilization);
  const cardTop = PANEL_PICTURE.y + PANEL_PICTURE.height + CARD_UNDER_PICTURE;
  const cardLeft = PANEL_PICTURE.x;
  const card = createCardFace(scene, shown, NO_REFUSAL);
  card.root.setPosition(cardLeft + CARD_WIDTH / 2, cardTop + CARD_HEIGHT).setName('launch-card');
  const reactions = reactionsAround(card, inspecting, () => {
    inspecting.large.show(shown);
  });
  const cardPress = inspectedThrough(
    scene,
    {
      box: { x: cardLeft, y: cardTop, width: CARD_WIDTH, height: CARD_HEIGHT },
      liesUnder: card.cardAt,
      reactions,
    },
    inspecting.on,
  );
  reactsTo(cardPress, (pointer) =>
    reactions.rests(inspecting.on.at(pointer.x, pointer.y)) ? RESTS : NO_REACTION,
  );

  const wordsX = cardLeft + CARD_WIDTH + WORDS_RIGHT_OF_CARD;
  const choiceWords: readonly TextKey[] = ['launch.age', 'launch.region', 'launch.civilization'];
  const values = choiceWords.map((word, at) => {
    const y = cardTop + FIRST_WORD + at * (WORD_TO_VALUE + VALUE_TO_WORD);
    const shownWord = addText(scene, wordsX, y, text(word), CHOICE_WORD_STYLE).setOrigin(0, 0.5);
    const value = addText(scene, wordsX, y + WORD_TO_VALUE, '', CHOICE_STYLE)
      .setOrigin(0, 0.5)
      .setName(`launch-panel-${word.slice('launch.'.length)}`);
    return { word: shownWord, value };
  });
  const counts = addText(
    scene,
    wordsX,
    cardTop + FIRST_WORD + choiceWords.length * (WORD_TO_VALUE + VALUE_TO_WORD),
    '',
    COUNTS_STYLE,
  )
    .setOrigin(0, 0.5)
    .setName('launch-panel-counts');

  const ruleY = cardTop + CARD_HEIGHT + RULE_UNDER_CARD;
  const rule = faintRule(scene, PANEL_BOX.x + RULE_IN, ruleY, PANEL_BOX.width - 2 * RULE_IN);
  const middle = PANEL_BOX.x + PANEL_BOX.width / 2;
  const sentence = addText(scene, middle, ruleY + SENTENCE_UNDER_RULE, text('launch.colony'), {
    fontFamily: UI_FONT,
    fontSize: '16px',
    color: css(LOOK.panelPalerInk),
    align: 'center',
    wordWrap: balancedWrap(SENTENCE_WIDTH),
  })
    .setOrigin(0.5, 0)
    .setName('launch-colony');
  const launch = createButton(
    scene,
    'gold',
    middle,
    PANEL_BOX.y + PANEL_BOX.height - LAUNCH_OVER_FOOT - BUTTON_HEIGHT / 2,
    'launch-button',
    text('launch.button'),
    press,
  );

  const root = scene.add.container(0, 0, [
    paper,
    picture,
    card.root,
    cardPress,
    ...values.flatMap(({ word, value }) => [word, value]),
    counts,
    rule,
    sentence,
    launch.face,
    launch.label,
  ]);

  let city = choices.civilization;
  const read = (now: Choices): void => {
    const frame = regionFramesOf(now.region).panel;
    if (picture.frame.name !== frame) picture.setFrame(frame);
    if (now.civilization !== city) {
      city = now.civilization;
      shown = cityOf(city);
      card.read(shown, NO_REFUSAL);
    }
    const [age, region, civilization] = values;
    age.value.setText(ageName(now.age));
    region.value.setText(regionName(now.region));
    civilization.value.setText(civilizationName(now.civilization));
    counts.setText(text('launch.counts', countsOf(campaign.civilizations[now.civilization])));
  };
  read(choices);
  return { root, read, launch: launch.box };
}

/** The regions of an age in its row, each with whether the campaign has reached it. */
function regionsOfAge(
  catalogue: Catalogue,
  campaign: Campaign,
  age: string,
): { id: string; reached: boolean }[] {
  const reached = regionsReached(catalogue, campaign, age);
  return Object.keys(ageOf(catalogue, age).regions).map((id) => ({
    id,
    reached: reached.includes(id),
  }));
}

/**
 * The launch screen: on the selected age's painting, the three choices in bands under their words at
 * the left and the panel reading what is launched at the right, every part made once and stood again
 * as a choice is selected.
 */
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
    const {
      large,
      open: browse,
      tutor,
    } = standBrowse(overlay, CATALOGUE, (up) => {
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
    const ages = Object.keys(CATALOGUE.ages);
    let chosen: Choices = openingChoices(CATALOGUE, campaign);

    const open = (opening: Opening): void => {
      openChronicle(this.game, opening);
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

    const select = (next: Choices): void => {
      laying.inspecting.small.down();
      chosen = next;
      show();
    };

    const painting = createGroundPicture(
      this,
      paintingOf(chosen.age).key,
      LOOK.launchWash,
      'launch',
    );
    groundLayer(this).add([painting.picture, painting.wash]);
    const layGround = (): void => {
      const shown = paintingOf(chosen.age);
      painting.lay(shown.key, paintingLaid(shown, groundBox(this.game)));
    };
    onResize(this, layGround);

    arrowTexture(this.textures, ages);
    const word = (key: TextKey, y: number): Phaser.GameObjects.Text =>
      shadowedBy(
        addText(this, CHOICES.left, y, text(key), WORD_STYLE)
          .setOrigin(0, 0.5)
          .setName(`launch-word-${key.slice('launch.'.length)}`),
        LOOK.launchWordShadow,
      );
    const arrow = this.add.container(0, 0);
    const segments = ages.map((age, at) => {
      const segment = segmentOn(this, age, at, ages.length, reached.includes(age), () => {
        select(withAge(CATALOGUE, campaign, chosen, age));
      });
      arrow.add(segment.root);
      return { age, segment };
    });

    const slotCount = Math.max(
      ...ages.map((age) => Object.keys(ageOf(CATALOGUE, age).regions).length),
    );
    const firstFrame = regionFramesOf(chosen.region).round;
    const slots = Array.from({ length: slotCount }, (_, at) =>
      regionSlotOn(this, at, firstFrame, (region) => {
        select({ ...chosen, region });
      }),
    );

    const piles = Object.entries(campaign.civilizations).map(([id, owned], at) => {
      const name = `launch-civilization-${id}`;
      const pile: Pile = createPile(
        this,
        id,
        owned,
        { left: pileAt(at), top: BANDS.pileTop, stands: 'unselected' },
        name,
        () => {
          browse(campaignHeld(), id);
        },
      );
      const press = inspectedThrough(this, pile, laying.inspecting.on);
      reactsTo(press, () => CLICKS);
      onClick(press, () => {
        select({ ...chosen, civilization: id });
      });
      const root = this.add.container(0, 0, [...pile.parts, press]).setName(name);
      return { id, pile, root };
    });

    const panel = panelOn(laying, campaign, chosen, () => {
      const held = savedOpening();
      if (held === undefined) {
        open(chosen);
        return;
      }
      warnOfLaunch(this, abandonPayoutOf(CATALOGUE, campaignHeld(), held.resumed), () =>
        open(chosen),
      );
    });

    content.add([
      word('launch.age', BANDS.ageWord),
      arrow,
      word('launch.region', BANDS.regionWord),
      ...slots.map(({ root }) => root),
      word('launch.civilization', BANDS.civilizationWord),
      ...piles.map(({ root }) => root),
      panel.root,
    ]);

    const show = (): void => {
      layGround();
      for (const { age, segment } of segments) {
        const selected = age === chosen.age;
        segment.stand(selected);
        if (selected) arrow.bringToTop(segment.root);
      }
      const regions = regionsOfAge(CATALOGUE, campaign, chosen.age);
      slots.forEach((slot, at) => {
        const region = regions[at];
        slot.dress(
          region === undefined ? undefined : { ...region, selected: region.id === chosen.region },
        );
      });
      for (const { id, pile, root } of piles) {
        const selected = id === chosen.civilization;
        pile.stand(selected ? 'selected' : 'unselected');
        root.setData('selected', selected);
      }
      panel.read(chosen);
    };
    show();

    if (campaign.tutorialsSeen.includes('launch')) return;
    const shown = launchTutorialShown({
      timeArrow: () =>
        shownAbout(
          ages.map((age, at) => segmentBox(at, ages.length, age === chosen.age)),
          screenSize(),
        ),
      regions: () =>
        shownAbout(
          slots.flatMap((slot) => slot.boxes()),
          screenSize(),
        ),
      civilizations: () =>
        shownAbout(
          piles.map(({ pile }) => pile.box),
          screenSize(),
        ),
      launch: () => panel.launch,
    });
    tutor(
      (browser, closed) => raiseTutorial(browser, shown, 'screen', closed),
      () => {
        keepCampaign(tutorialSeen(campaignHeld(), 'launch'));
      },
    );
  }
}
