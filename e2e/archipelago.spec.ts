import { expect } from '@playwright/test';
import { CATALOGUE } from '../src/content/catalogue';
import { available, openingChoices } from '../src/rules/campaign';
import { earningOf, technologyOf } from '../src/rules/catalogue';
import { freshCampaign } from '../src/rules/save';
import { achievementGoal, regionName, technologyName, text } from '../src/ui/text';
import { learnedWithNeeds } from '../tools/learned-with-needs';
import {
  chronicleOf,
  click,
  fromNavbar,
  launchedAs,
  launchedFromScreen,
  medallionReads,
  openCampaign,
  optionsSelected,
  readsOf,
  rested,
  unlocksRead,
  watch,
} from './chronicle-screen';
import { test } from './shared-page';

/** The technology this spec learns, and the region it unlocks. */
const RAFT = 'raft';
const ARCHIPELAGO = (() => {
  const { region } = technologyOf(CATALOGUE, RAFT).unlocks;
  if (region === undefined) throw new Error(`${RAFT} unlocks no region`);
  return region;
})();

/** The age that holds the region. */
const AGE = Object.keys(CATALOGUE.ages).find((age) =>
  Object.hasOwn(CATALOGUE.ages[age].regions, ARCHIPELAGO),
);

const OPTION = `launch-region-${ARCHIPELAGO}`;

/** What Raft's medallion stands as, its name and its reading read. */
function raftReads(state: 'available' | 'learned') {
  const { id, achievement } = earningOf(CATALOGUE, RAFT);
  const name =
    state === 'learned'
      ? text('medallion.learned', { technology: technologyName(RAFT) })
      : technologyName(RAFT);
  return {
    state,
    name,
    reading: { name, goal: achievementGoal(id, achievement.need), unlocks: unlocksRead(RAFT) },
  };
}

test('on a campaign Raft stands available to, its reading reads the region it unlocks, and that region stands on the launch row reading ???, a press on it leaving the region selected where it was', async ({
  page,
}) => {
  const problems = watch(page);
  const campaign = learnedWithNeeds(
    CATALOGUE,
    freshCampaign(CATALOGUE),
    technologyOf(CATALOGUE, RAFT).needs,
  );
  expect(available(CATALOGUE, RAFT, campaign.technologies)).toBe(true);
  const { age, region } = openingChoices(CATALOGUE, campaign);
  expect(age).toBe(AGE);

  await openCampaign(page, campaign);
  expect(await medallionReads(page, RAFT)).toMatchObject(raftReads('available'));

  await fromNavbar(page, 'launch');
  const options = [`launch-region-${region}`, OPTION];
  expect(await readsOf(page, [OPTION])).toEqual([[text('launch.unknown-region')]]);
  expect(await optionsSelected(page, options)).toEqual([true, false]);

  await click(page, OPTION);
  await rested(page);
  expect(await optionsSelected(page, options)).toEqual([true, false]);

  expect(problems).toEqual([]);
});

test('on a campaign that has learned Raft, its medallion stands learned, its reading reading the region; a press on that region on the launch row selects it, and Launch opens the chronicle the rules launch on that region', async ({
  page,
}) => {
  const problems = watch(page);
  const campaign = learnedWithNeeds(CATALOGUE, freshCampaign(CATALOGUE), [RAFT]);
  expect(campaign.technologies).toContain(RAFT);
  const { age, region, civilization } = openingChoices(CATALOGUE, campaign);
  expect(age).toBe(AGE);

  await openCampaign(page, campaign);
  expect(await medallionReads(page, RAFT)).toMatchObject(raftReads('learned'));

  await fromNavbar(page, 'launch');
  const options = [`launch-region-${region}`, OPTION];
  expect(await readsOf(page, [OPTION])).toEqual([[regionName(ARCHIPELAGO)]]);
  expect(await optionsSelected(page, options)).toEqual([true, false]);

  await click(page, OPTION);
  await expect.poll(() => optionsSelected(page, options)).toEqual([false, true]);

  await launchedFromScreen(page);
  const chronicle = await chronicleOf(page);
  expect(chronicle).toEqual(
    launchedAs(chronicle.seed, campaign, { age, region: ARCHIPELAGO, civilization }),
  );

  expect(problems).toEqual([]);
});
