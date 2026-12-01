import { expect, test } from '@playwright/test';
import { CATALOGUE } from '../src/content/catalogue';
import { openingChoices } from '../src/rules/campaign';
import { ageOf, ageUnlockedBy, firstAge, victoryTechnologyOf } from '../src/rules/catalogue';
import { freshCampaign } from '../src/rules/save';
import { paintingOf } from '../src/ui/age-paintings';
import { browseOf, countsOf } from '../src/ui/collection-layout';
import { cardFaceAtStart, kindTooltip } from '../src/ui/face';
import { regionFramesOf } from '../src/ui/region-pictures';
import { ageName, cardName, civilizationName, regionName, text } from '../src/ui/text';
import type { Reference } from '../src/ui/text-run';
import {
  cardOnFace,
  chronicleOf,
  click,
  DESIGN_WINDOW,
  launchedAs,
  launchedFromScreen,
  onScreen,
  openLaunch,
  optionsSelected,
  plantCampaign,
  type Reading,
  reading,
  readings,
  readOrder,
  readsOf,
  resizedTo,
  rested,
  standing,
  standsFor,
  titleOf,
  tooltipText,
  tooltipUp,
  watch,
  wonCampaign,
} from './chronicle-screen';

/** A new campaign, as the bare address with no save opens on. */
const CAMPAIGN = freshCampaign(CATALOGUE);

/** The civilization a new campaign owns first, and its pile. */
const [[CIVILIZATION, OWNED]] = Object.entries(CAMPAIGN.civilizations);
const PILE = `launch-civilization-${CIVILIZATION}`;

/** The city section's card on the panel. */
const CITY_CARD = 'launch-card';

const BROWSE = 'civilization-browse';

/** The first age, the technology its victory earns, and the age that technology unlocks. */
const FIRST = firstAge(CATALOGUE);
const { technology: UNLOCKER, age: UNLOCKED } = (() => {
  const technology = victoryTechnologyOf(CATALOGUE, FIRST);
  const age = ageUnlockedBy(CATALOGUE, technology);
  if (age === undefined) throw new Error(`the victory of the age ${FIRST} unlocks no age`);
  return { technology, age };
})();

/** The segments of the two ages on the time arrow. */
const FIRST_AGE = `launch-age-${FIRST}`;
const UNLOCKED_AGE = `launch-age-${UNLOCKED}`;

/** The civilization's browse: the count of its cards, and its stacks in the order the browse stands them in. */
const { count: CARDS, stacks: STACKS } = browseOf(CATALOGUE, CAMPAIGN, CIVILIZATION, cardName);

/** What the panel reads of the choices: the age's, the region's and the civilization's names, then the counts. */
const PANEL_READS = [
  'launch-panel-age',
  'launch-panel-region',
  'launch-panel-civilization',
  'launch-panel-counts',
];

/** What the first name a face draws names; a face standing nowhere, or drawing none, throws. */
function firstNamed(face: Reading): Reference {
  const [first] = face.standing ? face.references : [];
  if (first === undefined) throw new Error('the face draws no name');
  return first;
}

test('on a new campaign the launch screen stands on the first age’s painting, the pile face down under the civilization’s name, raised and ringed, and the panel reads what is launched: the region’s picture, the city section’s card, the age’s, the region’s and the civilization’s names and the counts, and the colony’s sentence', async ({
  page,
}) => {
  const problems = watch(page);
  await openLaunch(page);
  const { age, region } = openingChoices(CATALOGUE, CAMPAIGN);
  const seen = await readings(page, [
    'launch-picture',
    'launch-panel-picture',
    CITY_CARD,
    ...PANEL_READS,
    'launch-colony',
    PILE,
    `${PILE}-card`,
    `${PILE}-name`,
    `${PILE}-counts`,
  ]);

  expect(seen('launch-picture').texture).toBe(paintingOf(age).key);
  expect(seen('launch-panel-picture').frame).toBe(regionFramesOf(region).panel);
  expect(seen(CITY_CARD).card).toBe(OWNED.city.card.id);
  expect(PANEL_READS.map((name) => seen(name).text)).toEqual([
    ageName(age),
    regionName(region),
    civilizationName(CIVILIZATION),
    text('launch.counts', countsOf(OWNED)),
  ]);
  expect(seen('launch-colony').text).toBe(text('launch.colony'));
  expect(seen(PILE).selected).toBe(true);
  expect(seen(`${PILE}-card`).card).toBeUndefined();
  expect(seen(`${PILE}-card`).ringed).toBe(true);
  expect(seen(`${PILE}-name`).text).toBe(civilizationName(CIVILIZATION));
  expect(seen(`${PILE}-counts`).text).toBe(text('pile.counts', countsOf(OWNED)));

  expect(problems).toEqual([]);
});

test('on the launch screen the kind label on the panel’s card raises what the kind is, and a right click there shows the card large; a right click on the pile’s name raises its browse, the civilization’s name and count over a stack per card it holds, the city section’s card first, each reading its copies; a right click on a stack shows its card large, the back key takes it down onto the browse, then closes the browse and raises no menu; a right click on a name on the panel’s card shows the named thing large and raises no browse', async ({
  page,
}) => {
  const problems = watch(page);
  await openLaunch(page);
  const opened = await reading(page, CITY_CARD);

  const label = opened.kindLabelOnScreen;
  await page.mouse.move(label.x, label.y);
  await expect.poll(() => tooltipUp(page, 'tooltip-launch')).toBe(true);
  expect(await tooltipText(page, 'tooltip-launch')).toBe(
    kindTooltip(cardFaceAtStart(CATALOGUE, OWNED.city.card.id, OWNED.city.building).kind),
  );

  await page.mouse.click(label.x, label.y, { button: 'right' });
  await expect.poll(() => cardOnFace(page, 'inspection')).toBe(OWNED.city.card.id);
  await rested(page);
  await page.keyboard.press('Escape');
  await expect.poll(() => standing(page, 'inspection')).toBe(false);
  await rested(page);

  const pileName = await onScreen(page, `${PILE}-name`);
  await page.mouse.click(pileName.x, pileName.y, { button: 'right' });
  await expect.poll(() => standing(page, BROWSE)).toBe(true);
  await rested(page);
  const seen = await readings(page, [
    'inspection',
    ...STACKS.flatMap((_, at) => [`${BROWSE}-card-${at}`, `${BROWSE}-card-${at}-copies`]),
    `${BROWSE}-card-${STACKS.length}`,
  ]);
  expect(seen('inspection').standing).toBe(false);
  expect(await titleOf(page, BROWSE)).toBe(
    text('browse.civilization', { civilization: civilizationName(CIVILIZATION), count: CARDS }),
  );
  for (const [at, { id, copies }] of STACKS.entries()) {
    expect(seen(`${BROWSE}-card-${at}`).card).toBe(id);
    expect(seen(`${BROWSE}-card-${at}-copies`).text).toBe(
      text('collection.row-copies', { copies }),
    );
  }
  expect(seen(`${BROWSE}-card-${STACKS.length}`).standing).toBe(false);
  const indices = STACKS.map((_, index) => index);
  expect(readOrder(indices, (index) => seen(`${BROWSE}-card-${index}`).place)).toEqual(indices);

  const first = seen(`${BROWSE}-card-0`).kindLabelOnScreen;
  await page.mouse.click(first.x, first.y, { button: 'right' });
  await expect.poll(() => cardOnFace(page, 'inspection')).toBe(OWNED.city.card.id);
  await rested(page);

  await page.keyboard.press('Escape');
  await expect.poll(() => standing(page, 'inspection')).toBe(false);
  await rested(page);
  expect(await standing(page, BROWSE)).toBe(true);

  await page.keyboard.press('Escape');
  await expect.poll(() => standing(page, BROWSE)).toBe(false);
  await rested(page);
  const closed = await readings(page, ['menu', CITY_CARD]);
  expect(closed('menu').standing).toBe(false);

  const named = firstNamed(closed(CITY_CARD));
  const name = closed(CITY_CARD).nameOnScreen;
  await page.mouse.click(name.x, name.y, { button: 'right' });
  await expect.poll(() => cardOnFace(page, 'inspection')).toBe(standsFor(named));
  await rested(page);
  expect(await standing(page, BROWSE)).toBe(false);

  expect(problems).toEqual([]);
});

test('on the launch screen the pointer resting on a name on the panel’s card raises the named thing small, and a left click there selects nothing and shows nothing large, the civilization’s pile standing raised and ringed', async ({
  page,
}) => {
  const problems = watch(page);
  await openLaunch(page);
  const opened = await reading(page, CITY_CARD);
  const named = firstNamed(opened);

  const name = opened.nameOnScreen;
  await page.mouse.move(name.x, name.y);
  await expect.poll(() => cardOnFace(page, 'small-card-0')).toBe(standsFor(named));

  await page.mouse.click(name.x, name.y);
  await rested(page);
  const clicked = await readings(page, [PILE, `${PILE}-card`, 'inspection', BROWSE]);
  expect(clicked(PILE).selected).toBe(true);
  expect(clicked(`${PILE}-card`).ringed).toBe(true);
  expect(clicked('inspection').standing).toBe(false);
  expect(clicked(BROWSE).standing).toBe(false);

  expect(problems).toEqual([]);
});

test('on a new campaign the age the first age’s technology unlocks stands on the time arrow reading ??? alone, and a press on it leaves the first age selected', async ({
  page,
}) => {
  const problems = watch(page);
  await openLaunch(page);
  expect(await readsOf(page, [FIRST_AGE, UNLOCKED_AGE])).toEqual([
    [ageName(FIRST)],
    [text('launch.unknown-age')],
  ]);

  await click(page, UNLOCKED_AGE);
  await rested(page);
  expect(await optionsSelected(page, [FIRST_AGE, UNLOCKED_AGE])).toEqual([true, false]);

  expect(problems).toEqual([]);
});

test('on a campaign that has learned the first age’s technology the launch screen opens on the age it unlocks, standing on its painting, and the first region of that age the campaign has reached; a press on the first age selects it, keeps the region and stands the screen on its painting, a press on the unlocked age selects it again, and Launch opens the chronicle the rules launch on that age, that region, the campaign’s civilization and the seed drawn, with the campaign’s technologies learned', async ({
  page,
}) => {
  const problems = watch(page);
  const campaign = wonCampaign();
  expect(campaign.technologies).toContain(UNLOCKER);
  const { region } = openingChoices(CATALOGUE, campaign);
  expect(Object.keys(ageOf(CATALOGUE, FIRST).regions)).toContain(region);
  const [civilization] = Object.keys(campaign.civilizations);

  /** Which options stand selected, the painting the screen stands on and the age the panel reads. */
  const standsOn = async (): Promise<[boolean[], string, string | undefined]> => {
    const options = [FIRST_AGE, UNLOCKED_AGE, `launch-region-${region}`];
    const seen = await readings(page, [...options, 'launch-picture', 'launch-panel-age']);
    return [
      options.map((option) => seen(option).selected === true),
      seen('launch-picture').texture,
      seen('launch-panel-age').text,
    ];
  };

  await plantCampaign(page, campaign);
  await openLaunch(page);
  expect(await standsOn()).toEqual([
    [false, true, true],
    paintingOf(UNLOCKED).key,
    ageName(UNLOCKED),
  ]);

  await click(page, FIRST_AGE);
  await expect.poll(standsOn).toEqual([[true, false, true], paintingOf(FIRST).key, ageName(FIRST)]);
  await rested(page);

  await click(page, UNLOCKED_AGE);
  await expect
    .poll(standsOn)
    .toEqual([[false, true, true], paintingOf(UNLOCKED).key, ageName(UNLOCKED)]);

  await launchedFromScreen(page);
  const chronicle = await chronicleOf(page);
  expect(chronicle).toEqual(
    launchedAs(chronicle.seed, campaign, { age: UNLOCKED, region, civilization }),
  );

  expect(problems).toEqual([]);
});

test('on a window wider or taller than the design the navbar reaches the window’s top and sides, and the launch screen’s painting and its wash reach them under it, down to the window’s foot', async ({
  page,
}) => {
  const problems = watch(page);
  await page.setViewportSize(DESIGN_WINDOW);
  await openLaunch(page);

  for (const window of [
    { width: 1720, height: DESIGN_WINDOW.height },
    { width: DESIGN_WINDOW.width, height: 800 },
  ]) {
    await resizedTo(page, window);
    const seen = await readings(page, ['launch-picture', 'launch-wash', 'navbar']);
    const navbar = seen('navbar').boundsOnScreen;
    expect(navbar.x).toBeLessThanOrEqual(0);
    expect(navbar.y).toBeLessThanOrEqual(0);
    expect(navbar.x + navbar.width).toBeGreaterThanOrEqual(window.width);
    for (const ground of ['launch-picture', 'launch-wash']) {
      const { x, y, width, height } = seen(ground).boundsOnScreen;
      expect(x).toBeLessThanOrEqual(0);
      expect(y).toBeLessThanOrEqual(navbar.y + navbar.height);
      expect(x + width).toBeGreaterThanOrEqual(window.width);
      expect(y + height).toBeGreaterThanOrEqual(window.height);
    }
  }

  expect(problems).toEqual([]);
});
