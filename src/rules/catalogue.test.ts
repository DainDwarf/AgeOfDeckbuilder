import { expect, test } from 'vitest';
import { builds, enters, entersInside, entersOn, placesImprovement } from './cards';
import {
  type Age,
  type Answer,
  achievementOf,
  ageOf,
  ageUnlockedBy,
  type Camp,
  type Card,
  type Catalogue,
  capstoneOf,
  cardAge,
  cardOf,
  catalogued,
  entered,
  FIRST_STEPS,
  merged,
  type Neutral,
  type NeutralWorkers,
  neutralOf,
  type Region,
  type Slice,
  type Technology,
  technologyOf,
  type UnitEntryTable,
  type Wave,
} from './catalogue';
import { apply, beginChronicle, launched } from './chronicle';
import {
  AGE,
  achieved,
  aged,
  CAMP,
  CATALOGUE,
  CENSUS,
  CITY,
  CIVILIZATION,
  CLEARING,
  camping,
  changed,
  cityOf,
  FEAST,
  field,
  GRANARY,
  HOARD,
  NEUTRAL,
  NO_DEALS,
  QUIET,
  REGION,
  regionsUnlocked,
  rescheduled,
  SHRINE,
  SITE,
  SITES,
  SLICES,
  SLOW_SLINGER,
  victoryOf,
  WELL,
  WORKER_SCRIPT,
} from './fixtures';
import { discTiles, generateMap, tileKey } from './map';
import { buildingKind, type LayerKind } from './map-kinds';
import { seedRng } from './rng';
import { timelineOf } from './schedule';
import { unchanged } from './stages';
import { LEAST_STATS } from './units';

/** The fixture's first age's regions. */
const AGE_REGIONS = ageOf(CATALOGUE, AGE).regions;

/** The fixture's content with its first age's camp changed as the test lays it over. */
function encamped(camp: Partial<Camp>): Catalogue {
  return aged({ camp: { ...CAMP, ...camp } });
}

/** The fixture's content with its first age's sites replaced by the ones the test names. */
function sited(sites: Age['sites']): Catalogue {
  return aged({ sites });
}

/** The fixture's content with its first age's regions replaced by the ones the test names. */
function regioned(regions: Readonly<Record<string, Region>>): Partial<Catalogue> {
  return { ages: { ...CATALOGUE.ages, [AGE]: { ...ageOf(CATALOGUE, AGE), regions } } };
}

/** The fixture's content with its technologies laid over as the test lays them. */
function withTechnologies(technologies: Catalogue['technologies']): Catalogue {
  return changed({ technologies: { ...CATALOGUE.technologies, ...technologies } });
}

const HOARD_DECLARED = achievementOf(CATALOGUE, AGE, HOARD);

const GRANARY_DECLARED = technologyOf(CATALOGUE, GRANARY);

test('a catalogue whose achievement or one of its subgoals needs a count that is not a whole number of at least one, whose achievement pays influence below nought, or whose achievement declares subgoals holding none, is refused', () => {
  const subgoal = (need: number) => ({ PH_Stocked: { count: () => 0, need } });
  for (const off of [
    { need: 0 },
    { need: 1.5 },
    { influence: -1 },
    { subgoals: subgoal(0) },
    { subgoals: subgoal(1.5) },
    { subgoals: {} },
  ]) {
    expect(() => catalogued(achieved({ [HOARD]: { ...HOARD_DECLARED, ...off } }))).toThrow(
      /^fixture: /,
    );
  }
  expect(() =>
    catalogued(achieved({ [HOARD]: { ...HOARD_DECLARED, subgoals: subgoal(1) } })),
  ).not.toThrow();
  expect(() =>
    catalogued(achieved({ [HOARD]: { ...HOARD_DECLARED, influence: 0 } })),
  ).not.toThrow();
});

test('a catalogue whose capstone needs a count that is not a whole number of at least one is refused', () => {
  const tillage = capstoneOf(CATALOGUE, 'PH_Tillage');
  const needing = (need: number) =>
    changed({ capstones: { ...CATALOGUE.capstones, PH_Tillage: { ...tillage, need } } });
  for (const need of [0, 1.5]) {
    expect(() => catalogued(needing(need))).toThrow(
      `fixture: the capstone PH_Tillage needs a count of ${need}`,
    );
  }
  expect(() => catalogued(needing(1))).not.toThrow();
});

test('a catalogue whose age sets a base price that is not a whole number of at least one is refused', () => {
  for (const basePrice of [0, -1, 1.5]) {
    expect(() => catalogued(aged({ basePrice }))).toThrow(
      `fixture: the age ${AGE} sets a base price of ${basePrice}`,
    );
  }
  expect(() => catalogued(aged({ basePrice: 1 }))).not.toThrow();
});

test('a catalogue whose achievement earns a technology it does not hold is refused', () => {
  const content = achieved({ [HOARD]: { ...HOARD_DECLARED, technology: 'PH_Unheld' } });

  expect(() => catalogued(content)).toThrow('fixture: no technology is named PH_Unheld');
});

test('a catalogue where two ages own one achievement is refused', () => {
  const quiet = ageOf(CATALOGUE, QUIET);
  const content = changed({
    ages: {
      ...CATALOGUE.ages,
      [QUIET]: { ...quiet, achievements: { ...quiet.achievements, [HOARD]: HOARD_DECLARED } },
    },
  });

  expect(() => catalogued(content)).toThrow(
    `fixture: the ages ${AGE} and ${QUIET} both own ${HOARD}`,
  );
});

test('a catalogue whose technology is earned by no achievement, or by two, is refused', () => {
  const unearned = withTechnologies({ PH_Unearned: { needs: [], unlocks: { cards: {} } } });
  const twice = achieved({ PH_Twice: HOARD_DECLARED });

  expect(() => catalogued(unearned)).toThrow(
    'fixture: the technology PH_Unearned is earned by no achievement',
  );
  expect(() => catalogued(twice)).toThrow(
    `fixture: the technology ${GRANARY} is earned by both ${HOARD} and PH_Twice`,
  );
});

test('a catalogue whose technology needs one it does not hold, or needs itself through the others, is refused', () => {
  const needing = (needs: readonly string[]): Catalogue =>
    withTechnologies({ [GRANARY]: { ...GRANARY_DECLARED, needs } });

  expect(technologyOf(CATALOGUE, CENSUS).needs).toEqual([GRANARY]);
  expect(() => catalogued(needing(['PH_Unheld']))).toThrow(
    'fixture: no technology is named PH_Unheld',
  );
  expect(() => catalogued(needing([GRANARY]))).toThrow(
    `fixture: the technology ${GRANARY} needs itself: ${GRANARY} needs ${GRANARY}`,
  );
  expect(() => catalogued(needing([CENSUS]))).toThrow(
    `fixture: the technology ${GRANARY} needs itself: ${GRANARY} needs ${CENSUS} needs ${GRANARY}`,
  );
});

test('a catalogue whose technology unlocks a card it does not hold, or a card by fewer than one copy, is refused', () => {
  const unlocking: Technology['unlocks'][] = [
    { cards: { PH_Scout: 2 } },
    { cards: { PH_Harvest: 0 } },
  ];
  for (const unlocks of unlocking) {
    const content = withTechnologies({ [GRANARY]: { ...GRANARY_DECLARED, unlocks } });

    expect(() => catalogued(content)).toThrow(/^fixture: /);
  }
});

test('a catalogue whose technology unlocks a hazard, a trophy or a challenge is refused', () => {
  const unlocking = (card: string): Catalogue =>
    withTechnologies({
      [GRANARY]: {
        ...GRANARY_DECLARED,
        unlocks: { ...GRANARY_DECLARED.unlocks, cards: { [card]: 1 } },
      },
    });

  for (const [card, kind] of [
    ['PH_Hunger', 'hazard'],
    ['PH_Cache', 'trophy'],
    ['PH_Ordeal', 'challenge'],
  ] as const) {
    expect(cardOf(CATALOGUE, card).kind).toBe(kind);
    expect(() => catalogued(unlocking(card))).toThrow(
      `fixture: the technology ${GRANARY} unlocks the ${kind} ${card}`,
    );
  }
});

test('a catalogue whose trophy or challenge gains influence that is not a whole number of nought or more is refused', () => {
  for (const card of ['PH_Cache', 'PH_Ordeal']) {
    const declared = cardOf(CATALOGUE, card);
    const gaining = (influence: number): Catalogue =>
      changed({ cards: { ...CATALOGUE.cards, [card]: { ...declared, influence } as Card } });

    for (const influence of [-1, 1.5]) {
      expect(() => catalogued(gaining(influence))).toThrow(
        `fixture: the ${declared.kind} ${card} gains ${influence} influence`,
      );
    }
    expect(() => catalogued(gaining(0))).not.toThrow();
  }
});

test('a catalogue whose age names a victory it does not own is refused, and one naming any achievement of its own is not', () => {
  for (const victory of [victoryOf(QUIET), 'PH_Unheld']) {
    expect(() => catalogued(aged({ victory }))).toThrow(
      `fixture: the age ${AGE} names the victory ${victory}, which it does not own`,
    );
  }
  expect(() => catalogued(aged({ victory: FEAST }))).not.toThrow();
});

test('a technology unlocks the age after the one whose victory earns it, and no other technology unlocks an age, the last age’s victory’s among them', () => {
  const ages = Object.keys(CATALOGUE.ages);
  const last = ages[ages.length - 1];
  const past = achievementOf(CATALOGUE, AGE, victoryOf(AGE)).technology;
  const feasting = catalogued(aged({ victory: FEAST }));
  const { technology: feast } = achievementOf(CATALOGUE, AGE, FEAST);

  expect(ageUnlockedBy(CATALOGUE, past)).toBe(QUIET);
  expect(ageUnlockedBy(CATALOGUE, feast)).toBeUndefined();
  expect(ageUnlockedBy(feasting, feast)).toBe(QUIET);
  expect(ageUnlockedBy(feasting, past)).toBeUndefined();
  expect(
    ageUnlockedBy(CATALOGUE, achievementOf(CATALOGUE, last, victoryOf(last)).technology),
  ).toBeUndefined();
  expect(() => ageUnlockedBy(CATALOGUE, 'PH_Unheld')).toThrow(
    'fixture: no technology is named PH_Unheld',
  );
});

test('a catalogue whose technology needs the technology of its own age’s victory is refused, and one needing an earlier age’s victory’s is not', () => {
  const past = achievementOf(CATALOGUE, AGE, victoryOf(AGE)).technology;
  const later = achievementOf(CATALOGUE, QUIET, victoryOf(QUIET)).technology;

  expect(() =>
    catalogued(withTechnologies({ [GRANARY]: { ...GRANARY_DECLARED, needs: [past] } })),
  ).toThrow(
    `fixture: the technology ${GRANARY} of the age ${AGE} needs ${past}, the technology of its age's victory`,
  );
  expect(() =>
    catalogued(withTechnologies({ [later]: { ...technologyOf(CATALOGUE, later), needs: [past] } })),
  ).not.toThrow();
});

test('a catalogue whose technology unlocks a region no age holds, whose region is unlocked by two technologies, or whose age holds no region reached from the first chronicle, is refused', () => {
  expect(() => regionsUnlocked({ [GRANARY]: 'PH_Unheld' })).toThrow(
    `fixture: the technology ${GRANARY} unlocks the region PH_Unheld, which no age holds`,
  );
  expect(() => regionsUnlocked({ [GRANARY]: REGION, [CENSUS]: REGION })).toThrow(
    `fixture: the region ${REGION} is unlocked by both ${GRANARY} and ${CENSUS}`,
  );
  expect(() => regionsUnlocked({ [GRANARY]: REGION, [CENSUS]: CLEARING })).toThrow(
    `fixture: the age ${AGE} holds no region reached from the first chronicle`,
  );
  expect(() => regionsUnlocked({ [GRANARY]: REGION })).not.toThrow();
});

test('a catalogue whose technology unlocks a city’s building it does not hold, or in place of one it does not hold, or one naming the features, or whose city’s building is unlocked by two technologies, is refused', () => {
  const { building } = CIVILIZATION.city;
  const unlocking = (
    technology: string,
    city: NonNullable<Technology['unlocks']['city']>,
  ): Catalogue['technologies'] => {
    const declared = technologyOf(CATALOGUE, technology);
    return { [technology]: { ...declared, unlocks: { ...declared.unlocks, city } } };
  };
  const camp = { building: 'PH_Camp', replaces: building };

  expect(() =>
    catalogued(withTechnologies(unlocking(GRANARY, { building: 'PH_Fort', replaces: building }))),
  ).toThrow('fixture: no building is named PH_Fort');
  expect(() =>
    catalogued(withTechnologies(unlocking(GRANARY, { ...camp, replaces: 'PH_Fort' }))),
  ).toThrow('fixture: no building is named PH_Fort');
  expect(() =>
    catalogued(withTechnologies(unlocking(GRANARY, { building: 'PH_Lodge', replaces: building }))),
  ).toThrow(
    `fixture: the technology ${GRANARY} unlocks the city's building PH_Lodge, which names the features PH_Game`,
  );
  expect(() =>
    catalogued(withTechnologies({ ...unlocking(GRANARY, camp), ...unlocking(CENSUS, camp) })),
  ).toThrow(`fixture: the city's building PH_Camp is unlocked by both ${GRANARY} and ${CENSUS}`);
  expect(() => catalogued(withTechnologies(unlocking(GRANARY, camp)))).not.toThrow();
});

test('a catalogue whose technology needs one earned in a later age is refused, and one needing a technology of an earlier age is not', () => {
  const { technology: later } = achievementOf(CATALOGUE, QUIET, victoryOf(QUIET));
  const past = technologyOf(CATALOGUE, later);

  expect(() =>
    catalogued(withTechnologies({ [GRANARY]: { ...GRANARY_DECLARED, needs: [later] } })),
  ).toThrow(
    `fixture: the technology ${GRANARY} of the age ${AGE} needs ${later} of the later age ${QUIET}`,
  );
  expect(() =>
    catalogued(withTechnologies({ [later]: { ...past, needs: [GRANARY] } })),
  ).not.toThrow();
});

test('a catalogue whose camp’s opening or roll holds no row, a row of a kind or a script it does not hold, a row of a kind that stands on the water alone, or a row at a weight not above nought is refused', () => {
  const [row] = CAMP.roll;
  const refusals = (owner: string): [UnitEntryTable, string][] => [
    [[], `${owner} holds no row`],
    [[row, { ...row, kind: 'PH_Scout' }], 'no unit kind is named PH_Scout'],
    [
      [row, { ...row, kind: 'PH_Skiff' }],
      `${owner} enters PH_Skiff, which stands on the water alone`,
    ],
    [[row, { ...row, script: 'retreat' }], 'no unit script is named retreat'],
    [[row, { ...row, weight: 0 }], `${owner} enters ${row.kind} as ${row.script} at a weight of 0`],
    [
      [row, { ...row, weight: -1 }],
      `${owner} enters ${row.kind} as ${row.script} at a weight of -1`,
    ],
  ];

  for (const table of ['opening', 'roll'] as const) {
    for (const [rows, refusal] of refusals(`the age ${AGE}'s camp's ${table}`)) {
      expect(() => catalogued(encamped({ [table]: rows }))).toThrow(`fixture: ${refusal}`);
    }
    expect(() => catalogued(encamped({ [table]: [row, { ...row, weight: 0.5 }] }))).not.toThrow();
  }
});

test('a catalogue whose camp names a guard’s or a raider’s script it does not hold is refused', () => {
  const { scripts } = CAMP;
  const guard = encamped({ scripts: { ...scripts, guard: 'retreat' } });
  const raider = encamped({ scripts: { ...scripts, raider: 'retreat' } });

  expect(() => catalogued(guard)).toThrow(/^fixture: /);
  expect(() => catalogued(raider)).toThrow(/^fixture: /);
});

test('a catalogue whose camp rolls at odds below nought or above one is refused', () => {
  const below = encamped({ odds: -0.1 });
  const above = encamped({ odds: 1.1 });

  expect(() => catalogued(below)).toThrow(/^fixture: /);
  expect(() => catalogued(above)).toThrow(/^fixture: /);
});

test('a catalogue whose camp waits below nought or a part of a turn is refused', () => {
  const below = encamped({ wait: -1 });
  const part = encamped({ wait: 1.5 });

  expect(() => catalogued(below)).toThrow(`fixture: the age ${AGE}'s camp waits -1 turns`);
  expect(() => catalogued(part)).toThrow(`fixture: the age ${AGE}'s camp waits 1.5 turns`);
});

test('a catalogue whose raids enter through a camp at odds below nought or above one is refused', () => {
  const below = encamped({ raidCampOdds: -0.1 });
  const above = encamped({ raidCampOdds: 1.1 });

  expect(() => catalogued(below)).toThrow(/^fixture: /);
  expect(() => catalogued(above)).toThrow(/^fixture: /);
});

test('a catalogue whose camp is dealt across the water and names no embarked move, or names one below one, is refused', () => {
  const ashore = encamped({ acrossWater: true });
  const stuck = encamped({ acrossWater: true, embarkedMove: 0 });

  expect(() => catalogued(ashore)).toThrow(/^fixture: /);
  expect(() => catalogued(stuck)).toThrow(/^fixture: /);
  expect(() => catalogued(encamped({ acrossWater: true, embarkedMove: 1 }))).not.toThrow();
});

test('a catalogue whose camp’s wave names a count gathered or sent below one, or more sent than gathered, is refused', () => {
  const wave: Wave = { gathered: 3, sent: 2 };
  const waving = (laid: Partial<Wave>): Catalogue => encamped({ wave: { ...wave, ...laid } });
  const refusals: [Catalogue, string][] = [
    [waving({ gathered: 0, sent: 0 }), 'sends a wave once 0 have gathered'],
    [waving({ sent: 0 }), 'sends 0 of 3 gathered'],
    [waving({ sent: 4 }), 'sends 4 of 3 gathered'],
  ];

  for (const [content, refusal] of refusals) {
    expect(() => catalogued(content)).toThrow(`fixture: the age ${AGE}'s camp ${refusal}`);
  }
  expect(() => catalogued(waving({ sent: 3 }))).not.toThrow();
});

test('a catalogue whose camp lies on a terrain none of its opening’s kinds stands on is refused, and one that one of them stands on is not, whatever its roll’s kinds', () => {
  const [row] = CAMP.opening;
  const slinger = { ...row, kind: 'PH_Slinger' };
  expect(buildingKind(CATALOGUE, CAMP.building).terrains).toContain('forest');
  expect(() => camping({ opening: [slinger], roll: [row] }, SLOW_SLINGER)).toThrow(
    `fixture: none of the kinds of the age ${AGE}'s camp's opening stands on forest`,
  );
  expect(() => camping({ opening: [row, slinger], roll: [slinger] }, SLOW_SLINGER)).not.toThrow();
});

test('a catalogue whose unit kind names itself by another key is refused', () => {
  const content = changed({
    units: { ...CATALOGUE.units, PH_Guard: CATALOGUE.units.PH_Warrior },
  });

  expect(() => catalogued(content)).toThrow(/^fixture: /);
});

test.each(Object.entries(LEAST_STATS))(
  'a catalogue whose unit kind has a %s below %i is refused',
  (stat, least) => {
    const kind = { ...CATALOGUE.units.PH_Warrior, [stat]: least - 1 };
    const content = changed({ units: { ...CATALOGUE.units, PH_Warrior: kind } });

    expect(() => catalogued(content)).toThrow(
      `fixture: the unit kind PH_Warrior has a ${stat} of ${least - 1}`,
    );
  },
);

test('a catalogue whose unit kind has a stat that is not a whole number is refused', () => {
  const kind = { ...CATALOGUE.units.PH_Warrior, damage: 1.5 };
  const content = changed({ units: { ...CATALOGUE.units, PH_Warrior: kind } });

  expect(() => catalogued(content)).toThrow(
    'fixture: the unit kind PH_Warrior has a damage of 1.5',
  );
});

test('a catalogue whose unit kind carries a bonus below one, or one that is not a whole number, is refused', () => {
  for (const bonus of [0, 1.5]) {
    const kind = { ...CATALOGUE.units.PH_Warrior, bonus };
    const content = changed({ units: { ...CATALOGUE.units, PH_Warrior: kind } });

    expect(() => catalogued(content)).toThrow(
      `fixture: the unit kind PH_Warrior carries a bonus of ${bonus}`,
    );
  }
});

test('a catalogue whose biome names a terrain it does not hold is refused', () => {
  const { sea } = CATALOGUE.biomes;
  const content = changed({ biomes: { ...CATALOGUE.biomes, sea: { ...sea, rim: { shoal: 1 } } } });

  expect(() => catalogued(content)).toThrow(/^fixture: /);
});

test('a catalogue whose biome grows at a growth weight of nought or to a size of nought is refused', () => {
  const { sea, clearing } = CATALOGUE.biomes;
  for (const biome of [
    { ...sea, growth: { kind: 'weight', weight: 0 } } as const,
    { ...clearing, growth: { kind: 'size', size: 0 } } as const,
  ]) {
    const content = changed({ biomes: { ...CATALOGUE.biomes, sea: biome } });

    expect(() => catalogued(content)).toThrow(/^fixture: /);
  }
});

test('a catalogue whose region deals sized biomes, its centre’s and those by share, as large as its disc together is refused', () => {
  const { clearing } = CATALOGUE.biomes;
  const disc = AGE_REGIONS[CLEARING];
  const sized = (size: number): Catalogue =>
    changed({
      version: 'sized',
      biomes: { ...CATALOGUE.biomes, clearing: { ...clearing, growth: { kind: 'size', size } } },
      ...regioned({
        [CLEARING]: {
          ...disc,
          biomeShares: [
            { biome: 'sea', share: 0.2 },
            { biome: 'mountain', share: 0.2 },
            { biome: 'land', share: 0.2 },
            { biome: 'clearing', share: 0.4 },
          ],
        },
      }),
    });
  const tiles = discTiles(disc.radius);

  expect(() => catalogued(sized(Math.ceil(tiles / 3)))).toThrow(/^sized: /);
  expect(catalogued(sized(Math.floor((tiles - 1) / 3))).version).toBe('sized');
});

test('a catalogue whose region leaves biomes over its shares to a centre kind dealt to a size is refused', () => {
  const disc = AGE_REGIONS[CLEARING];
  const landing = (share: number): Catalogue =>
    changed({
      version: 'landing',
      ...regioned({
        [CLEARING]: {
          ...disc,
          biomeShares: [
            { biome: 'sea', share: 0.2 },
            { biome: 'mountain', share: 0.2 },
            { biome: 'land', share },
          ],
        },
      }),
    });

  expect(() => catalogued(landing(0.4))).toThrow(/^landing: /);
  expect(catalogued(landing(0.6)).version).toBe('landing');
});

test('a catalogue whose region deals a share of a biome that rounds to no biome is refused', () => {
  const disc = AGE_REGIONS[REGION];
  const content = changed(
    regioned({
      [REGION]: {
        ...disc,
        biomeShares: [
          { biome: 'sea', share: 0.3 },
          { biome: 'mountain', share: 0.01 },
        ],
      },
    }),
  );

  expect(() => catalogued(content)).toThrow(/^fixture: /);
});

test('a catalogue whose feature lies on a terrain it does not hold is refused', () => {
  const content = changed({ features: { PH_Fertile: { terrain: 'marsh', yields: {} } } });

  expect(() => catalogued(content)).toThrow(/^fixture: /);
});

test('a catalogue whose building gives to a terrain it does not hold is refused', () => {
  const well = CATALOGUE.buildings[WELL];
  const content = changed({
    buildings: {
      ...CATALOGUE.buildings,
      [WELL]: { ...well, givesBeside: { terrain: 'marsh', yields: {} } },
    },
  });

  expect(() => catalogued(content)).toThrow('fixture: no terrain is named marsh');
});

test('a catalogue whose building takes an upkeep of nought or less of a resource is refused', () => {
  const shrine = CATALOGUE.buildings[SHRINE];
  for (const production of [0, -1]) {
    const content = changed({
      buildings: { ...CATALOGUE.buildings, [SHRINE]: { ...shrine, upkeep: { production } } },
    });

    expect(() => catalogued(content)).toThrow(/^fixture: the building PH_Shrine takes an upkeep/);
  }
});

test('a catalogue whose region names a biome or a feature it does not hold is refused', () => {
  const disc = AGE_REGIONS[REGION];
  const tundra = changed(regioned({ [REGION]: { ...disc, centreBiome: 'tundra' } }));
  const ruins = changed(
    regioned({ [REGION]: { ...disc, featureShares: [{ feature: 'PH_Ruins', share: 1 }] } }),
  );
  const kept = changed(
    regioned({
      [REGION]: {
        ...disc,
        biomeShares: [{ biome: 'sea', share: 0.3, keepsAwayFrom: ['tundra'] }],
      },
    }),
  );

  expect(() => catalogued(tundra)).toThrow(/^fixture: /);
  expect(() => catalogued(ruins)).toThrow(/^fixture: /);
  expect(() => catalogued(kept)).toThrow(/^fixture: /);
});

test('a catalogue whose region keeps a biome away from its own kind is refused', () => {
  const disc = AGE_REGIONS[REGION];
  const keeping = (kind: string): Catalogue =>
    changed({
      version: 'keeping',
      ...regioned({
        [REGION]: {
          ...disc,
          biomeShares: [
            { biome: 'sea', share: 0.3, keepsAwayFrom: [kind] },
            { biome: 'mountain', share: 0.1 },
          ],
        },
      }),
    });

  expect(() => catalogued(keeping('sea'))).toThrow(/^keeping: /);
  expect(catalogued(keeping('mountain')).version).toBe('keeping');
});

test('a catalogue whose terrain names a movement cost of zero, ashore or embarked, is refused', () => {
  const { terrains } = CATALOGUE;
  const ashore = changed({
    terrains: { ...terrains, plain: { ...terrains.plain, movementCost: 0 } },
  });
  const embarked = changed({
    terrains: { ...terrains, coast: { ...terrains.coast, embarkedMovementCost: 0 } },
  });

  expect(() => catalogued(ashore)).toThrow(/^fixture: /);
  expect(() => catalogued(embarked)).toThrow(/^fixture: /);
});

test('a catalogue whose layer names no terrain, or a feature list holding none, is refused', () => {
  const { improvements, buildings } = CATALOGUE;
  for (const content of [
    changed({
      improvements: { ...improvements, PH_Mine: { ...improvements.PH_Mine, terrains: [] } },
    }),
    changed({ buildings: { ...buildings, PH_Farm: { ...buildings.PH_Farm, terrains: [] } } }),
  ]) {
    expect(() => catalogued(content)).toThrow(/^fixture: .* names no terrain$/);
  }
  for (const content of [
    changed({
      improvements: { ...improvements, PH_Snare: { ...improvements.PH_Snare, features: [] } },
    }),
    changed({ buildings: { ...buildings, PH_Lodge: { ...buildings.PH_Lodge, features: [] } } }),
  ]) {
    expect(() => catalogued(content)).toThrow(/^fixture: .* names a feature list holding none$/);
  }
});

test('a catalogue whose layer names a feature it does not hold, or one lying on a terrain the layer does not name, is refused', () => {
  const snare = CATALOGUE.improvements.PH_Snare;
  const lodge = CATALOGUE.buildings.PH_Lodge;
  for (const content of [
    changed({
      improvements: { ...CATALOGUE.improvements, PH_Snare: { ...snare, features: ['PH_Ruins'] } },
    }),
    changed({
      improvements: { ...CATALOGUE.improvements, PH_Snare: { ...snare, terrains: ['plain'] } },
    }),
    changed({
      buildings: { ...CATALOGUE.buildings, PH_Lodge: { ...lodge, features: ['PH_Ruins'] } },
    }),
    changed({ buildings: { ...CATALOGUE.buildings, PH_Lodge: { ...lodge, terrains: ['plain'] } } }),
    changed({
      buildings: {
        ...CATALOGUE.buildings,
        PH_Lodge: { ...lodge, features: ['PH_Game', 'PH_Fertile'] },
      },
    }),
  ]) {
    expect(() => catalogued(content)).toThrow(/^fixture: /);
  }
});

test('a catalogue whose civilization’s city or whose camp is a building naming a feature or the river is refused, and the same building naming neither is not', () => {
  const { features, ...unnamed } = {
    ...CATALOGUE.buildings.PH_Lodge,
    terrains: CATALOGUE.buildings[NEUTRAL].terrains,
  };
  const named: LayerKind[] = [
    { ...unnamed, features },
    { ...unnamed, river: true },
  ];
  for (const lodge of [unnamed, ...named]) {
    const buildings = { ...CATALOGUE.buildings, PH_Lodge: lodge };
    const city = changed({
      buildings,
      civilizations: {
        civilization: { ...CIVILIZATION, city: { ...CIVILIZATION.city, building: 'PH_Lodge' } },
      },
    });
    const camp = changed({ ...encamped({ building: 'PH_Lodge' }), buildings });

    for (const content of [city, camp]) {
      if (lodge === unnamed) expect(catalogued(content).version).toBe('fixture');
      else expect(() => catalogued(content)).toThrow(/^fixture: /);
    }
  }
});

test('a catalogue whose camp is a building it does not hold is refused', () => {
  const content = encamped({ building: 'PH_Fort' });

  expect(() => catalogued(content)).toThrow(/^fixture: /);
});

test('a catalogue whose site is a building it does not hold, or one naming a feature or the river, is refused, and the same building naming neither is not', () => {
  const { features, ...unnamed } = CATALOGUE.buildings.PH_Lodge;
  const lodged = (lodge: LayerKind): Catalogue =>
    changed({
      ...sited({ [SITE]: { ...SITES[SITE], building: 'PH_Lodge' } }),
      buildings: { ...CATALOGUE.buildings, PH_Lodge: lodge },
    });

  expect(() => catalogued(sited({ [SITE]: { ...SITES[SITE], building: 'PH_Fort' } }))).toThrow(
    'fixture: no building is named PH_Fort',
  );
  expect(() => catalogued(lodged({ ...unnamed, features }))).toThrow(
    `fixture: the age ${AGE}'s site ${SITE} PH_Lodge names the features ${features?.join(', ')}`,
  );
  expect(() => catalogued(lodged({ ...unnamed, river: true }))).toThrow(
    `fixture: the age ${AGE}'s site ${SITE} PH_Lodge names the river`,
  );
  expect(catalogued(lodged(unnamed)).version).toBe('fixture');
});

test('a catalogue whose site is its camp’s building or another site’s is refused', () => {
  const site = SITES[SITE];

  expect(() => catalogued(sited({ [SITE]: { ...site, building: CAMP.building } }))).toThrow(
    `fixture: the age ${AGE}'s camp and site ${SITE} are both the building ${CAMP.building}`,
  );
  expect(() => catalogued(sited({ ...SITES, PH_Twin: site }))).toThrow(
    `fixture: the age ${AGE}'s site ${SITE} and site PH_Twin are both the building ${site.building}`,
  );
});

/** The fixture age's neutral, its city the building named. */
function neutralOn(building: string): Pick<Age, 'neutral'> {
  return { neutral: { ...neutralOf(CATALOGUE, AGE), building } };
}

test('a catalogue whose neutral’s city is a building it does not hold, one naming a feature or the river, or its camp’s or a site’s building, is refused, and the same building naming neither is not', () => {
  const { features, ...unnamed } = CATALOGUE.buildings.PH_Lodge;
  const lodged = (lodge: LayerKind): Catalogue =>
    changed({
      ...aged(neutralOn('PH_Lodge')),
      buildings: { ...CATALOGUE.buildings, PH_Lodge: lodge },
    });

  expect(() => catalogued(aged(neutralOn('PH_Fort')))).toThrow(
    'fixture: no building is named PH_Fort',
  );
  expect(() => catalogued(lodged({ ...unnamed, features }))).toThrow(
    `fixture: the age ${AGE}'s neutral's city PH_Lodge names the features ${features?.join(', ')}`,
  );
  expect(() => catalogued(lodged({ ...unnamed, river: true }))).toThrow(
    `fixture: the age ${AGE}'s neutral's city PH_Lodge names the river`,
  );
  expect(catalogued(lodged(unnamed)).version).toBe('fixture');
  expect(() => catalogued(aged(neutralOn(CAMP.building)))).toThrow(
    `fixture: the age ${AGE}'s camp and neutral's city are both the building ${CAMP.building}`,
  );
  expect(() => catalogued(aged(neutralOn(SITES[SITE].building)))).toThrow(
    `fixture: the age ${AGE}'s neutral's city and site ${SITE} are both the building ${SITES[SITE].building}`,
  );
});

test('a catalogue whose camp does not stand on every terrain its neutral’s city stands on is refused, and one whose camp stands on more is not', () => {
  const { buildings } = CATALOGUE;
  const standingOn = (camp: string[], village: string[]): Catalogue =>
    changed({
      buildings: {
        ...buildings,
        [CAMP.building]: { ...buildings[CAMP.building], terrains: camp },
        [NEUTRAL]: { ...buildings[NEUTRAL], terrains: village },
      },
    });

  expect(() => catalogued(standingOn(['plain', 'forest'], ['plain', 'hills']))).toThrow(
    `fixture: the age ${AGE}'s camp ${CAMP.building} does not stand on hills`,
  );
  expect(catalogued(standingOn(['plain', 'forest'], ['forest'])).version).toBe('fixture');
});

/** The fixture's content, its first age's neutral naming these over its own. */
function neutralWith(laid: Partial<Neutral>): Catalogue {
  return aged({ neutral: { ...neutralOf(CATALOGUE, AGE), ...laid } });
}

test('a catalogue whose neutral names a guard’s or a wave’s script it does not hold, a wave gathering or sending below one or sending more than it gathers, a ratio holding no row, a ratio naming a card no unit card, a unit card aimed at a tile, as one whose unit stands on the water alone is, a kind it does not hold or a share not a whole number above nought, or a reward it does not hold, in copies below one or none at all, is refused, and one naming no wave is not', () => {
  const { scripts, ratio } = neutralOf(CATALOGUE, AGE);
  const [row] = ratio;
  const refusals: [Catalogue, string][] = [
    [neutralWith({ scripts: { ...scripts, guard: 'retreat' } }), 'no unit script is named retreat'],
    [neutralWith({ scripts: { ...scripts, wave: 'retreat' } }), 'no unit script is named retreat'],
    [
      neutralWith({ wave: { gathered: 0, sent: 0 } }),
      `the age ${AGE}'s neutral sends a wave once 0 have gathered`,
    ],
    [
      neutralWith({ wave: { gathered: 3, sent: 0 } }),
      `the age ${AGE}'s neutral sends 0 of 3 gathered`,
    ],
    [
      neutralWith({ wave: { gathered: 3, sent: 4 } }),
      `the age ${AGE}'s neutral sends 4 of 3 gathered`,
    ],
    [neutralWith({ ratio: [] }), `the age ${AGE}'s neutral's ratio holds no row`],
    [neutralWith({ ratio: [{ ...row, card: 'PH_Farm' }] }), 'the card PH_Farm is no unit card'],
    [
      neutralWith({ ratio: [{ ...row, card: 'PH_Skiff' }] }),
      'the unit card PH_Skiff is aimed at a tile',
    ],
    [neutralWith({ ratio: [{ ...row, card: 'PH_Loot' }] }), 'no card is named PH_Loot'],
    [neutralWith({ ratio: [{ ...row, kind: 'PH_Giant' }] }), 'no unit kind is named PH_Giant'],
    [
      neutralWith({ ratio: [{ ...row, share: 0 }] }),
      `the age ${AGE}'s neutral keeps ${row.kind} at a share of 0`,
    ],
    [
      neutralWith({ ratio: [{ ...row, share: 1.5 }] }),
      `the age ${AGE}'s neutral keeps ${row.kind} at a share of 1.5`,
    ],
    [neutralWith({ rewards: { PH_Loot: 1 } }), 'no card is named PH_Loot'],
    [
      neutralWith({ rewards: { PH_Cache: 0 } }),
      `the age ${AGE}'s neutral deals 0 copies of PH_Cache`,
    ],
    [neutralWith({ rewards: {} }), `the age ${AGE}'s neutral deals no reward`],
  ];

  for (const [content, refusal] of refusals) {
    expect(() => catalogued(content)).toThrow(`fixture: ${refusal}`);
  }
  expect(catalogued(neutralWith({ wave: undefined })).version).toBe('fixture');
});

test('a catalogue whose neutral keeps a worker kind and names no workers, names workers and keeps no worker kind, or names a workers’ script it does not hold, no card, a card no worker’s action goes to or one placing neither a building nor an improvement, is refused, and one naming workers beside a worker kind is not', () => {
  const { ratio } = neutralOf(CATALOGUE, AGE);
  const working = [...ratio, { card: 'PH_Worker', kind: 'PH_Worker', share: 1 }];
  const workers = (laid: Partial<NeutralWorkers>) =>
    neutralWith({
      ratio: working,
      workers: { script: WORKER_SCRIPT, cards: ['PH_Farm'], ...laid },
    });
  const refusals: [Catalogue, string][] = [
    [
      neutralWith({ ratio: working }),
      `the age ${AGE}'s neutral keeps the worker kind PH_Worker and names no workers`,
    ],
    [
      neutralWith({ workers: { script: WORKER_SCRIPT, cards: [] } }),
      `the age ${AGE}'s neutral names workers and keeps no worker kind`,
    ],
    [workers({ script: 'retreat' }), 'no unit script is named retreat'],
    [workers({ cards: ['PH_Loot'] }), 'no card is named PH_Loot'],
    [
      workers({ cards: ['PH_Harvest'] }),
      `the age ${AGE}'s neutral's workers play PH_Harvest, which no worker's action goes to`,
    ],
    [
      workers({ cards: ['PH_Hunt'] }),
      `the age ${AGE}'s neutral's workers play PH_Hunt, which places neither a building nor an improvement`,
    ],
    [workers({ cards: [] }), `the age ${AGE}'s neutral's workers play no card`],
  ];

  for (const [content, refusal] of refusals) {
    expect(() => catalogued(content)).toThrow(`fixture: ${refusal}`);
  }
  expect(catalogued(workers({})).version).toBe('fixture');
});

test('a catalogue whose neutral opens with a kind it does not hold, with a kind that stands on the water alone, with a worker kind and names no workers, or first with a kind that does not stand on every terrain its city stands on is refused, and one whose first kind stands on them all is not', () => {
  const slow = (opening: string[]): Catalogue => ({
    ...neutralWith({ opening }),
    units: SLOW_SLINGER.units,
  });
  expect(buildingKind(CATALOGUE, NEUTRAL).terrains).toContain('forest');
  const refusals: [Catalogue, string][] = [
    [neutralWith({ opening: ['PH_Giant'] }), 'no unit kind is named PH_Giant'],
    [
      neutralWith({ opening: ['PH_Warrior', 'PH_Skiff'] }),
      `the age ${AGE}'s neutral opens with PH_Skiff, which stands on the water alone`,
    ],
    [neutralWith({ opening: ['PH_Worker'] }), 'the neutral enters PH_Worker and names no workers'],
    [
      slow(['PH_Slinger', 'PH_Warrior']),
      `the age ${AGE}'s neutral opens with PH_Slinger, which does not stand on forest`,
    ],
  ];

  for (const [content, refusal] of refusals) {
    expect(() => catalogued(content)).toThrow(`fixture: ${refusal}`);
  }
  expect(catalogued(slow(['PH_Warrior', 'PH_Slinger'])).version).toBe('fixture');
});

test('a catalogue whose region keeps the neutral’s city nearer the centre than the first steps’ edge, keeps it to less than it keeps it from, or deals it in an age naming no neutral, is refused, and one keeping it from that edge on is not', () => {
  const disc = AGE_REGIONS[CLEARING];
  const reach = disc.centre + FIRST_STEPS;
  const banded = (least: number, most: number): Catalogue =>
    changed(regioned({ [CLEARING]: { ...disc, neutralFromCentre: { least, most } } }));

  expect(() => catalogued(banded(reach - 1, reach + 1))).toThrow(
    `fixture: the region ${CLEARING} keeps the neutral's city ${reach - 1} from the centre, nearer than the first steps' edge at ${reach}`,
  );
  expect(() => catalogued(banded(reach + 1, reach))).toThrow(
    `fixture: the region ${CLEARING} keeps the neutral's city from ${reach + 1} to ${reach} of the centre`,
  );
  expect(catalogued(banded(reach, reach)).version).toBe('fixture');
  expect(() => catalogued(aged({ neutral: undefined }))).toThrow(
    `fixture: the age ${AGE}, whose region ${CLEARING} deals the neutral's city, names no neutral`,
  );
});

test('a catalogue whose site deals a reward it does not hold, a reward in copies below one, or no reward at all, is refused', () => {
  const site = SITES[SITE];

  expect(() =>
    catalogued(sited({ [SITE]: { ...site, rewards: { ...site.rewards, PH_Loot: 1 } } })),
  ).toThrow('fixture: no card is named PH_Loot');
  for (const copies of [0, 1.5]) {
    expect(() => catalogued(sited({ [SITE]: { ...site, rewards: { PH_Idol: copies } } }))).toThrow(
      `fixture: the age ${AGE}'s site ${SITE} deals ${copies} copies of PH_Idol`,
    );
  }
  expect(() => catalogued(sited({ [SITE]: { ...site, rewards: {} } }))).toThrow(
    `fixture: the age ${AGE}'s site ${SITE} deals no reward`,
  );
});

test('a catalogue whose region deals a site its age does not own is refused', () => {
  const disc = AGE_REGIONS[REGION];
  const content = changed(regioned({ [REGION]: { ...disc, sites: [...disc.sites, 'PH_Barrow'] } }));

  expect(() => catalogued(content)).toThrow(
    `fixture: no site of the age ${AGE} is named PH_Barrow`,
  );
});

test('a catalogue whose region deals one site twice is refused', () => {
  const disc = AGE_REGIONS[REGION];
  const content = changed(regioned({ [REGION]: { ...disc, sites: [SITE, SITE] } }));

  expect(() => catalogued(content)).toThrow(
    `fixture: the region ${REGION} deals the site ${SITE} twice`,
  );
});

test('a catalogue whose deck holds a site’s reward, or whose technology unlocks one, is refused', () => {
  const [reward] = Object.keys(SITES[SITE].rewards);
  const decked = changed({
    civilizations: { civilization: { ...CIVILIZATION, cards: [...CIVILIZATION.cards, reward] } },
  });
  const unlocked = withTechnologies({
    [GRANARY]: { ...GRANARY_DECLARED, unlocks: { cards: { [reward]: 1 } } },
  });

  expect(() => catalogued(decked)).toThrow(
    `fixture: the civilization civilization holds the age ${AGE}'s site ${SITE}'s reward ${reward}`,
  );
  expect(() => catalogued(unlocked)).toThrow(
    `fixture: the technology ${GRANARY} unlocks the age ${AGE}'s site ${SITE}'s reward ${reward}`,
  );
});

test('a catalogue whose civilization’s city section names a building it does not hold, or a city that sees or opens with idle population below nought, is refused', () => {
  for (const off of [{ building: 'PH_Fort' }, { sight: -1 }, { idle: -1 }]) {
    const content = changed({
      civilizations: { civilization: { ...CIVILIZATION, city: { ...CIVILIZATION.city, ...off } } },
    });

    expect(() => catalogued(content)).toThrow(/^fixture: /);
  }
});

test('a catalogue whose civilization’s city section holds a card of another kind than settle is refused', () => {
  const content = changed({
    civilizations: {
      civilization: { ...CIVILIZATION, city: { ...CIVILIZATION.city, card: 'PH_Harvest' } },
    },
  });

  expect(() => catalogued(content)).toThrow(/^fixture: /);
});

test('a catalogue whose deck names a card it does not hold is refused', () => {
  const content = changed({
    civilizations: {
      civilization: { ...CIVILIZATION, cards: [...CIVILIZATION.cards, 'PH_Scout'] },
    },
  });

  expect(() => catalogued(content)).toThrow(/^fixture: /);
});

test('a catalogue whose deck holds a hazard, a trophy or a challenge in either section is refused', () => {
  for (const card of ['PH_Hunger', 'PH_Cache', 'PH_Ordeal']) {
    const { kind } = cardOf(CATALOGUE, card);
    const cards = changed({
      civilizations: { civilization: { ...CIVILIZATION, cards: [...CIVILIZATION.cards, card] } },
    });
    const settle = changed({
      civilizations: { civilization: { ...CIVILIZATION, settle: [...CIVILIZATION.settle, card] } },
    });

    expect(() => catalogued(cards)).toThrow(
      `fixture: the civilization civilization holds the ${kind} ${card}`,
    );
    expect(() => catalogued(settle)).toThrow(
      `fixture: the civilization civilization holds the ${kind} ${card}`,
    );
  }
});

test('a catalogue whose deck holds any of the camp’s rewards in either section is refused', () => {
  for (const reward of Object.keys(CAMP.rewards)) {
    const cards = changed({
      civilizations: { civilization: { ...CIVILIZATION, cards: [...CIVILIZATION.cards, reward] } },
    });
    const settle = changed({
      civilizations: {
        civilization: { ...CIVILIZATION, settle: [...CIVILIZATION.settle, reward] },
      },
    });

    expect(() => catalogued(cards)).toThrow(/^fixture: /);
    expect(() => catalogued(settle)).toThrow(/^fixture: /);
  }
});

test('a catalogue whose card no deck holds carries exhaust is refused, and one carrying banish is not', () => {
  const [reward] = Object.keys(CAMP.rewards);
  const carrying = (keyword: { exhaust: true } | { banish: true }): Catalogue =>
    changed({
      cards: {
        ...CATALOGUE.cards,
        [reward]: {
          kind: 'instant',
          cost: {},
          ...keyword,
          aim: 'none',
          effect: (_c, paid) => unchanged(paid),
        },
      },
    });

  expect(() => catalogued(carrying({ exhaust: true }))).toThrow(
    `fixture: the age ${AGE}'s camp's reward ${reward} carries exhaust`,
  );
  expect(() => catalogued(carrying({ banish: true }))).not.toThrow();
});

test('a catalogue whose card becomes one it does not hold is refused', () => {
  const content = changed({
    cards: {
      ...CATALOGUE.cards,
      PH_Flood: { ...cardOf(CATALOGUE, 'PH_Flood'), becomes: 'PH_Unheld' },
    },
  });

  expect(() => catalogued(content)).toThrow('fixture: no card is named PH_Unheld');
});

test('a catalogue whose card places a unit kind, a building or an improvement it does not hold, or builds over a building it does not hold, is refused', () => {
  const unheld: Readonly<Record<string, [Card, string]>> = {
    PH_Recruit: [{ kind: 'unit', cost: {}, ...enters('PH_Unheld') }, 'unit kind'],
    PH_Landing: [{ kind: 'settle', cost: {}, ...entersOn('PH_Unheld') }, 'unit kind'],
    PH_Raise: [{ kind: 'building', cost: {}, ...builds('PH_Unheld') }, 'building'],
    PH_Raze: [{ kind: 'action', cost: {}, ...builds('PH_Farm', 'PH_Unheld') }, 'building'],
    PH_Dig: [{ kind: 'improvement', cost: {}, ...placesImprovement('PH_Unheld') }, 'improvement'],
  };
  for (const [id, [card, noun]] of Object.entries(unheld)) {
    const content = changed({
      cards: { ...CATALOGUE.cards, [id]: card },
      cardAges: { ...CATALOGUE.cardAges, [id]: AGE },
    });

    expect(() => catalogued(content)).toThrow(`fixture: no ${noun} is named PH_Unheld`);
  }
});

test('a catalogue whose unit card enters a kind that stands on the water alone on its city’s tile, or is aimed at a tile and enters a kind that does not, is refused', () => {
  const misfits: Readonly<Record<string, [Card, string]>> = {
    PH_Moored: [
      { kind: 'unit', cost: {}, ...enters('PH_Skiff') },
      "enters PH_Skiff, which stands on the water alone, on its city's tile",
    ],
    PH_Ferried: [
      { kind: 'unit', cost: {}, ...entersInside('PH_Warrior') },
      'is aimed at a tile and enters PH_Warrior, which does not stand on the water alone',
    ],
  };
  for (const [id, [card, misfit]] of Object.entries(misfits)) {
    const content = changed({
      cards: { ...CATALOGUE.cards, [id]: card },
      cardAges: { ...CATALOGUE.cardAges, [id]: AGE },
    });

    expect(() => catalogued(content)).toThrow(`fixture: the unit card ${id} ${misfit}`);
  }
});

test('a catalogue whose action no unit’s action goes to or places an improvement, whose improvement places none or no worker’s action goes to, or whose instant a worker’s action goes to, is refused', () => {
  const misfits: Readonly<Record<string, Card>> = {
    PH_Idle: { kind: 'action', cost: {}, aim: 'none', effect: (_c, paid) => unchanged(paid) },
    PH_Quarried: { kind: 'action', cost: {}, ...placesImprovement('PH_Mine') },
    PH_Raised: { kind: 'improvement', cost: {}, ...builds('PH_Farm') },
    PH_Unworked: {
      kind: 'improvement',
      cost: {},
      ...placesImprovement('PH_Mine'),
      worker: undefined,
    },
    PH_Dug: { kind: 'instant', cost: {}, ...placesImprovement('PH_Mine') },
  };
  for (const [id, card] of Object.entries(misfits)) {
    const content = changed({
      cards: { ...CATALOGUE.cards, [id]: card },
      cardAges: { ...CATALOGUE.cardAges, [id]: AGE },
    });

    expect(() => catalogued(content)).toThrow(new RegExp(`^fixture: the card ${id} is an `));
  }
});

test('a catalogue whose deck’s settle section holds a card of another kind is refused', () => {
  for (const settle of [['PH_Harvest'], ['PH_Settle', 'PH_Harvest'], ['PH_Settle', 'PH_Worker']]) {
    const content = changed({ civilizations: { civilization: { ...CIVILIZATION, settle } } });

    expect(() => catalogued(content)).toThrow(/^fixture: /);
  }
});

test('a catalogue whose deck’s settle section is empty is built', () => {
  const content = changed({ civilizations: { civilization: { ...CIVILIZATION, settle: [] } } });

  expect(() => catalogued(content)).not.toThrow();
});

test('a catalogue whose deck holds a settle card among its cards is refused', () => {
  const content = changed({
    civilizations: {
      civilization: { ...CIVILIZATION, cards: [...CIVILIZATION.cards, 'PH_Settle'] },
    },
  });

  expect(() => catalogued(content)).toThrow(/^fixture: /);
});

test('a catalogue whose region’s camps keep within the centre part’s reach plus the first steps is refused, whatever the city sees', () => {
  const disc = AGE_REGIONS[REGION];
  const reach = disc.centre + FIRST_STEPS;
  const near = changed(regioned({ [REGION]: { ...disc, campFromCentre: reach } }));
  const far = changed({
    version: 'far',
    ...regioned({ [REGION]: { ...disc, campFromCentre: reach + 1 } }),
  });
  const sight = disc.campFromCentre - disc.centre;
  const seeing = changed({
    version: 'seeing',
    civilizations: { civilization: { ...CIVILIZATION, city: { ...CIVILIZATION.city, sight } } },
  });

  expect(() => catalogued(near)).toThrow(/^fixture: /);
  expect(catalogued(far)).toBe(far);
  expect(catalogued(seeing)).toBe(seeing);
});

test('a catalogue whose region keeps its camps, its sites or the neutral’s city, at either end of its band, further from the centre than the disc’s radius is refused, and one keeping them at the radius is not', () => {
  const disc = AGE_REGIONS[REGION];
  const clearing = AGE_REGIONS[CLEARING];
  const placed = (region: Partial<Region>): Catalogue =>
    changed(regioned({ [REGION]: { ...disc, ...region } }));
  const banded = (least: number, most: number): Catalogue =>
    changed(regioned({ [CLEARING]: { ...clearing, neutralFromCentre: { least, most } } }));
  const { radius } = disc;
  const edge = clearing.radius;

  expect(() => catalogued(placed({ campFromCentre: radius + 1 }))).toThrow(
    `fixture: the region ${REGION} keeps its camps ${radius + 1} from the centre, past the disc's radius of ${radius}`,
  );
  expect(() => catalogued(placed({ siteFromCentre: radius + 1 }))).toThrow(
    `fixture: the region ${REGION} keeps its sites ${radius + 1} from the centre, past the disc's radius of ${radius}`,
  );
  for (const [least, most] of [
    [edge + 1, edge + 1],
    [edge, edge + 1],
  ]) {
    expect(() => catalogued(banded(least, most))).toThrow(
      `fixture: the region ${CLEARING} keeps the neutral's city from ${least} to ${most} of the centre, past the disc's radius of ${edge}`,
    );
  }
  expect(catalogued(placed({ campFromCentre: radius })).version).toBe('fixture');
  expect(catalogued(placed({ siteFromCentre: radius })).version).toBe('fixture');
  expect(catalogued(banded(edge, edge)).version).toBe('fixture');
});

test('a catalogue whose camp deals a reward it does not hold, a reward in copies below one, or no reward at all, is refused', () => {
  const loot = encamped({ rewards: { ...CAMP.rewards, PH_Loot: 1 } });
  const none = encamped({ rewards: {} });

  expect(() => catalogued(loot)).toThrow(/^fixture: /);
  expect(() => catalogued(encamped({ rewards: { ...CAMP.rewards, PH_Cache: 0 } }))).toThrow(
    `fixture: the age ${AGE}'s camp deals 0 copies of PH_Cache`,
  );
  expect(() => catalogued(none)).toThrow(/^fixture: /);
});

test('a catalogue whose schedule deals an event of fewer than two answers is refused', () => {
  const { PH_Hardship } = CATALOGUE.events;
  const { PH_Raid } = PH_Hardship.answers;
  const content = changed({
    events: { ...CATALOGUE.events, PH_Hardship: { ...PH_Hardship, answers: { PH_Raid } } },
  });

  expect(() => catalogued(content)).toThrow(/^fixture: /);
});

test('a catalogue whose two events deal the same answer is refused', () => {
  const { PH_Blight, PH_Hardship } = CATALOGUE.events;
  const content = changed({
    events: {
      ...CATALOGUE.events,
      PH_Blight: {
        ...PH_Blight,
        answers: { ...PH_Blight.answers, PH_Raid: PH_Hardship.answers.PH_Raid },
      },
    },
  });

  expect(() => catalogued(content)).toThrow(/^fixture: /);
});

test('a catalogue whose event deals no answer costing no stock and blocked by nothing is refused, an answer costing nought of a stock costing none, and one whose cost reads the chronicle or that names what blocks it never counting', () => {
  const { PH_Blight } = CATALOGUE.events;
  const { PH_Endure, PH_Explosion } = PH_Blight.answers;
  const blighted = (endure: Answer['cost'], blocked?: Answer['blocked']): Catalogue =>
    changed({
      version: 'blighted',
      events: {
        ...CATALOGUE.events,
        PH_Blight: {
          ...PH_Blight,
          answers: { PH_Endure: { ...PH_Endure, cost: endure, blocked }, PH_Explosion },
        },
      },
    });

  expect(() => catalogued(blighted({ food: 1 }))).toThrow(/^blighted: /);
  expect(() => catalogued(blighted({ food: 0, money: 2 }))).toThrow(/^blighted: /);
  expect(catalogued(blighted({ food: 0, money: 0 })).version).toBe('blighted');
  expect(catalogued(blighted({})).version).toBe('blighted');
  expect(() => catalogued(blighted(() => ({})))).toThrow(/^blighted: /);
  expect(() => catalogued(blighted({}, () => []))).toThrow(/^blighted: /);
});

test('a catalogue whose answer declares no case, or one case twice, is refused', () => {
  const { PH_Exodus } = CATALOGUE.events;
  const { PH_Stay } = PH_Exodus.answers;
  const declaring = (declared: readonly string[]): Catalogue => {
    if (PH_Stay.cases === undefined) throw new Error('the fixture’s stay declares no case');
    const stay = { ...PH_Stay, cases: { ...PH_Stay.cases, declared } };
    return changed({
      events: {
        ...CATALOGUE.events,
        PH_Exodus: { ...PH_Exodus, answers: { ...PH_Exodus.answers, PH_Stay: stay } },
      },
    });
  };

  expect(() => catalogued(declaring([]))).toThrow('fixture: the answer PH_Stay declares no case');
  expect(() => catalogued(declaring(['PH_Fed', 'PH_Starved', 'PH_Fed']))).toThrow(
    'fixture: the answer PH_Stay declares the case PH_Fed twice',
  );
});

test('a catalogue whose region’s schedule deals an event it does not hold is refused', () => {
  const { entries } = AGE_REGIONS[REGION].schedule;

  expect(() => catalogued(rescheduled({ entries: { ...entries, PH_Plague: 1 } }))).toThrow(
    /^fixture: /,
  );
});

test('a catalogue whose region’s schedule deals no event is refused', () => {
  expect(() => catalogued(rescheduled({ entries: {} }))).toThrow(/^fixture: /);
});

test('a catalogue whose region’s schedule weighs an event at nought or below is refused', () => {
  const { entries } = AGE_REGIONS[REGION].schedule;

  for (const weight of [0, -1]) {
    expect(() => catalogued(rescheduled({ entries: { ...entries, PH_Hardship: weight } }))).toThrow(
      `fixture: the region ${REGION}'s schedule deals PH_Hardship at a weight of ${weight}`,
    );
  }
  expect(() =>
    catalogued(rescheduled({ entries: { ...entries, PH_Hardship: 0.5 } })),
  ).not.toThrow();
});

test('a catalogue whose region’s schedule names a capstone it does not hold is refused', () => {
  const { capstones } = AGE_REGIONS[REGION].schedule;
  const flood = rescheduled({ capstones: [...capstones, 'PH_Flood'] });
  const event = rescheduled({ capstones: ['PH_Hardship'] });

  expect(() => catalogued(flood)).toThrow(/^fixture: /);
  expect(() => catalogued(event)).toThrow(/^fixture: /);
});

test('a catalogue whose region’s schedule names no capstone, or one capstone twice, is refused', () => {
  expect(() => catalogued(rescheduled({ capstones: [] }))).toThrow(
    `fixture: the region ${REGION}'s schedule names no capstone`,
  );
  expect(() => catalogued(rescheduled({ capstones: ['PH_Tillage', 'PH_Tillage'] }))).toThrow(
    `fixture: the region ${REGION}'s schedule names the capstone PH_Tillage twice`,
  );
});

test('a catalogue whose region’s schedule rolls a span from below one, or to less than its least, is refused', () => {
  expect(() => catalogued(rescheduled({ spacing: [0, 7] }))).toThrow(/^fixture: /);
  expect(() => catalogued(rescheduled({ window: [33, 27] }))).toThrow(/^fixture: /);
});

test('a timeline of an age the catalogue does not hold, or of a region its age does not hold, is refused', () => {
  expect(() => timelineOf(CATALOGUE, 'seasons', REGION, seedRng(1))).toThrow(/^fixture: /);
  expect(() => timelineOf(CATALOGUE, AGE, 'tundra', seedRng(1))).toThrow(/^fixture: /);
});

test('a catalogue that holds together builds', () => {
  const content = changed({ version: 'coherent' });

  expect(catalogued(content)).toBe(content);
});

test('a catalogue holding no age is refused', () => {
  expect(() => catalogued(changed({ ages: {} }))).toThrow(/^fixture: /);
});

test('a catalogue whose age holds no region is refused', () => {
  expect(() => catalogued(changed(regioned({})))).toThrow(/^fixture: /);
});

test('the merge refuses an id two ages bring to one table and an age two slices name, and holds the ages in the slices’ order', () => {
  const later: Slice = {
    id: 'PH_Later',
    owns: ageOf(CATALOGUE, AGE),
    brings: { cards: { PH_Harvest: cardOf(CATALOGUE, 'PH_Harvest') } },
  };
  const { version } = CATALOGUE;

  expect(() => merged(version, [...SLICES, later])).toThrow(/^fixture: /);
  expect(() => merged(version, [...SLICES, { ...later, id: AGE, brings: {} }])).toThrow(
    /^fixture: /,
  );
  expect(Object.keys(merged(version, SLICES).ages)).toEqual(SLICES.map(({ id }) => id));
});

test('a card is of the age whose slice brings it, a catalogue holding a card of no age it holds is refused when it is built, and a card it does not hold is refused its age', () => {
  const harvest = cardOf(CATALOGUE, 'PH_Harvest');
  const later = merged(
    CATALOGUE.version,
    SLICES.map((slice) =>
      slice.id === QUIET ? { ...slice, brings: { cards: { PH_Novel: harvest } } } : slice,
    ),
  );
  const unaged = changed({ cards: { ...CATALOGUE.cards, PH_Novel: harvest } });
  const unheld = changed({ cardAges: { ...CATALOGUE.cardAges, PH_Harvest: 'PH_Unheld' } });
  const stray = changed({ cardAges: { ...CATALOGUE.cardAges, PH_Novel: AGE } });

  expect(cardAge(later, 'PH_Harvest')).toBe(AGE);
  expect(cardAge(later, 'PH_Novel')).toBe(QUIET);
  expect(() => catalogued(unaged)).toThrow('fixture: the card PH_Novel is of no age');
  expect(() => catalogued(unheld)).toThrow('fixture: no age is named PH_Unheld');
  expect(() => catalogued(stray)).toThrow('fixture: no card is named PH_Novel');
  expect(() => cardAge(CATALOGUE, 'PH_Scout')).toThrow('fixture: no card is named PH_Scout');
});

test('a map of a region the age does not hold is refused', () => {
  expect(() => generateMap(CATALOGUE, ageOf(CATALOGUE, AGE), 'tundra', seedRng(1))).toThrow(
    /^fixture: /,
  );
});

test('the opening on a map whose centre part names a tile the map does not hold is refused', () => {
  const holed = field(2).filter((tile) => tileKey(tile) !== tileKey(CITY));
  const map = { tiles: holed, rivers: [], centre: [CITY] };

  expect(() => beginChronicle(CATALOGUE, AGE, REGION, 1, CIVILIZATION, map, NO_DEALS, [])).toThrow(
    /^fixture: /,
  );
});

test('a catalogue whose region’s rivers rise in a biome it does not hold is refused', () => {
  const disc = AGE_REGIONS[REGION];
  const content = changed(
    regioned({ [REGION]: { ...disc, rivers: { ...disc.rivers, source: 'glacier' } } }),
  );

  expect(() => catalogued(content)).toThrow(/^fixture: /);
});

test('a chronicle begun on another version of the content is refused by apply', () => {
  const other = catalogued(changed({ version: 'other' }));
  const begun = launched(other, AGE, REGION, 1234, CIVILIZATION, []).chronicle;

  expect(() => apply(CATALOGUE, begun, { type: 'end-turn' })).toThrow(/^fixture: /);
  expect(apply(other, begun, { type: 'end-turn' }).length).toBeGreaterThan(0);
});

test('a unit entering as a kind the catalogue does not hold is refused', () => {
  const city = cityOf(['urban']);

  expect(() =>
    entered(CATALOGUE, city, { type: 'PH_Scout', tile: { q: 0, r: 0 }, faction: 'player' }),
  ).toThrow(/^fixture: /);
});
