import { type Chronicle, type MadeCard, onSettlePhase } from '../rules/state';
import type { Reference } from './text-run';

// A `rules.`, `face.`, `goal.`, `subgoal.`, `capstone-`, `medallion.cards` or `medallion.building`
// entry, and an answer's or a capstone's text (`event-text.ts`), may mark a glyph `[<CastSymbol>]`
// and a name `[<kind>:<id>]` of a `REFERENCE_KINDS` kind, which only a run (`text-run.ts`) draws: elsewhere it shows.
/**
 * Every player-facing sentence but the lore (`lore.ts`) and the events' (`event-text.ts`), one entry
 * each. English is the only language.
 */
const TEXT = {
  'label.food': 'Food {count}/{over}',
  'label.production': 'Production',
  'label.military': 'Military',
  'label.money': 'Money',
  'label.science': 'Science',
  'label.culture': 'Culture {count}/{over}',
  'label.idle': 'Idle population',
  'label.assigned': 'Assigned population',
  'label.units': 'Units',
  'label.turns-left': 'Turns left',
  'label.health': 'Health',
  'label.damage': 'Damage',
  'label.range': 'Range',
  'label.move': 'Move',
  'label.action': 'Action',
  'label.sight': 'Sight',
  'reading.over': '{count}/{over}',
  'reading.plus': '+{count}',
  'reading.minus': '−{count}',
  'reading.never': '∞',
  'threshold.culture': '−{culture}',
  'tooltip.food': 'Grows your population if you reach the threshold', // glossary exception: reach
  'tooltip.production': 'Build, place, and terraform',
  'tooltip.military': 'Defend and attack',
  'tooltip.money': 'Trade it for other goods',
  'tooltip.science': 'Manipulate your cards',
  'tooltip.culture': 'Claims more tiles for your city',
  'tooltip.idle': 'Assign to tile or turn into units',
  'tooltip.assigned': "Gives its tile's yield at income",
  'tooltip.units': 'Population turned into units on the map',
  'tooltip.turns-left': "Until the threshold, at this turn's income",
  'tooltip.health': 'Unit is killed when it reaches 0',
  'tooltip.damage': "The health this unit's attack removes",
  'tooltip.range': 'The distance this unit attacks over',
  'tooltip.move': 'How much this unit can move',
  'tooltip.action': 'How many actions this unit can do each turn',
  'tooltip.sight': 'The distance this unit sees over',
  'label.movement-cost': 'Movement cost',
  'tooltip.movement-cost': 'The move points a unit spends to enter this tile',
  'tooltip.draw-pile': 'Draw pile',
  'tooltip.discard-pile': 'Discard pile',
  'tooltip.exhaust-pile': 'Exhaust pile',
  'terrain.plain': 'Plain',
  'terrain.forest': 'Forest',
  'terrain.hills': 'Hills',
  'terrain.mountain': 'Mountain',
  'terrain.coast': 'Coast',
  'terrain.ocean': 'Ocean',
  'terrain.desert': 'Desert',
  'feature.fertile': 'Fertile',
  'feature.deer': 'Deer',
  'feature.cattle': 'Cattle',
  'feature.flint': 'Flint',
  'feature.oasis': 'Oasis',
  'river.river': 'River',
  'improvement.trapping': 'Trapping',
  'improvement.irrigation': 'Irrigation',
  'improvement.pasture': 'Pasture',
  'improvement.clay-pit': 'Clay pit',
  'building.hearth': 'Hearth',
  'building.village': 'Village',
  'building.camp': 'Camp',
  'building.stone-camp': 'Camp',
  'building.neutral-village': 'Village',
  'building.shelter': 'Shelter',
  'building.painted-cave': 'Painted cave',
  'building.stone-painted-cave': 'Painted cave',
  'building.old-cairn': 'Old cairn',
  'building.stone-old-cairn': 'Old cairn',
  'building.beast-bones': 'Beast bones',
  'building.stone-beast-bones': 'Beast bones',
  'building.farm': 'Farm',
  'building.tannery': 'Tannery',
  'building.fishery': 'Fishery',
  'building.megalith': 'Megalith',
  'building.foundations': 'Foundations',
  'building.great-stones': 'Great stones',
  'building.monument': 'Monument',
  'button.end-turn': 'End turn',
  'settle-panel.name': 'Settle phase',
  'settle-panel.banished': 'A card left in hand is banished when it ends',
  'button.end-settle-phase': 'End settle phase',
  'button.deal-waiting': 'A choice is waiting',
  'button.units-to-act': 'Units that can still act',
  'button.close': 'Close',
  'city-panel.name': '{civilization} {building}',
  'button.icons': 'Icons',
  'button.faction-signs': 'Faction signs',
  'button.hex-grid': 'Hex grid', // glossary exception: hex, grid
  'button.yield-overlay': 'Yield overlay',
  'button.pinned-achievements': 'Goals',
  'button.log': 'Log',
  'button.minimize': 'Minimize',
  'tutorial.place': '{at}/{of}',
  'tutorial.next': 'Next',
  'tutorial.got-it': 'Got it',
  'tutorial.settle-phase.opens': 'A chronicle opens on the settle phase, before its first turn.',
  'tutorial.settle-phase.hand':
    'The hand holds settle cards, including one to settle your city. Those cards are played on this phase alone.',
  'tutorial.settle-phase.end':
    'You can only end the phase once the city is settled. Any card left in hand is banished.',
  'tutorial.city-mode.name': 'City mode',
  'tutorial.city-mode.panel':
    'In city mode you act on your city. The panel reads its food, its culture and its population.',
  'tutorial.city-mode.tile':
    'Each population is assigned to one tile inside the border, and only an assigned tile yields at income. A click on a tile assigns an idle population to it, or unassigns the one standing there.', // glossary exception: standing
  'tutorial.city-mode.food':
    'When the food stock reaches the growth threshold, your city grows one population. Each population and unit raises the threshold.',
  'tutorial.claim.name': 'Claim',
  'tutorial.claim.culture':
    'Culture claims tiles. The culture threshold is what the next claim costs, and each tile your city holds raises it.',
  'tutorial.claim.tiles': 'A claim takes a tile beside your border, spending culture for it.',
  'tutorial.stock.name': 'Stock',
  'tutorial.stock.pill':
    "This stock would end the turn below nothing: the upkeep and the hand's strikes ask more of it than it holds.",
  'tutorial.stock.idle':
    'A stock never stands below nothing. Your city pays one population instead, for each stock left below nothing.',
  'tutorial.tile.name': 'Tile',
  'tutorial.tile.selected':
    'A tile is of one terrain, and may carry a feature, improvements and a single building.',
  'tutorial.tile.summary':
    'The summary reads what the tile yields at income. Only a tile your city holds, with a population assigned to it, yields resources.',
  'tutorial.tile.readings':
    'A press on a resource shows what every tile yields of it, across the map.',
  'tutorial.fog.name': 'Fog',
  'tutorial.fog.city':
    'Your city and your units see the tiles within their sight. Forests, hills and mountains hide what lies behind them, except from higher ground.',
  'tutorial.fog.tile': 'A tile out of sight is in fog: it shows what stood there when last seen.',
  'tutorial.unit.name': 'Unit',
  'tutorial.unit.selected':
    'The lit tiles are where the unit can go this turn. A click on one moves the unit there.',
  'tutorial.unit.move':
    "Each tile has its own movement cost. A unit's move points are refreshed at the start of each turn.", // glossary exception: start
  'tutorial.unit.action':
    'A military unit can spend its action on an attack. Attacking also spends the move points it has left.',
  'tutorial.unit-card.name': 'Unit card',
  'tutorial.unit-card.card':
    "A unit card turns one idle population of your city into a unit. The unit enters the map on your city's tile.",
  'tutorial.unit-card.idle': 'A unit card is refused when your city has no idle population.',
  'tutorial.unit-card.exhausted':
    'A card that places something on the map, a unit, a building or an improvement, is exhausted once played. It goes to the exhaust pile instead of the discard pile.',
  'tutorial.worker-action.name': 'Worker action',
  'tutorial.worker-action.card':
    "A worker action is played through a worker, and spends the worker's action.",
  'tutorial.worker-action.worker':
    'A worker cannot attack: its action goes only to the cards played through it.',
  'tutorial.camp.name': 'Camp',
  'tutorial.camp.camp':
    'Enemies enter the map from camps. If your units kill them and capture the camp, it leaves the map and you choose one reward.',
  'tutorial.enemy.name': 'Enemy',
  'tutorial.enemy.enemy':
    'Enemies attack your units, and may pillage your buildings or even capture your city.',
  'tutorial.site.name': 'Site',
  'tutorial.site.site':
    'A site pays once. A unit of yours standing on it through the end of turn captures it, and the site leaves the map.', // glossary exception: standing
  'tutorial.prepare.name': 'Prepare',
  'tutorial.prepare.enemy':
    "This enemy prepares on its tile. Unless it is killed before the next end of turn, it pillages everything built there, or, on your city's tile, captures your city and the chronicle ends in defeat.",
  'tutorial.trophy.name': 'Trophy',
  'tutorial.trophy.rewards':
    'A capture deals rewards, and you take one of them: its copies are added to your discard pile, for this chronicle only.',
  'tutorial.trophy.trophy':
    'A trophy is banished once played. A later trophy can gain influence, and you only gain that influence if you choose not to play the trophy and keep it to the ending.',
  'tutorial.event.name': 'Event',
  'tutorial.event.title':
    'Random events sometimes happen during your chronicle, and you need to resolve them before playing your turn.',
  'tutorial.event.answers':
    'You choose one of its answers, paying its cost. A darkened answer cannot be chosen.',
  'tutorial.event.minimize': 'Minimize lowers the window so you can read the map.',
  'tutorial.challenge.name': 'Challenge',
  'tutorial.challenge.answer':
    'A challenge cannot be played, and nothing banishes it: it strikes at the end of every turn it is in your hand. You gain its influence only if the chronicle ends in victory.',
  'tutorial.hazard.name': 'Hazard',
  'tutorial.hazard.card':
    'A hazard strikes at the end of every turn it is still in your hand. Playing it pays its cost and banishes it.',
  'tutorial.hazard.readings':
    'The small number after each stock already counts what a strike will take.',
  'tutorial.capstone.panel':
    "The capstone is the age's final trial, and it has now landed. Passing it wins the age.",
  'tutorial.ending.name': 'Ending',
  'tutorial.ending.payout':
    'Whether the chronicle ends in defeat or victory, each achievement reached learns its technology for the campaign and pays its influence.',
  'tutorial.ending.end-chronicle':
    'This chronicle is over. The next one is a new colony, where you can use what new technologies unlocked. New cards unlocked are not added to your deck, you need to edit it on the collection screen.',
  'tutorial.launch.age':
    'Each chronicle is played in one age. Later ages have more advanced enemies and events.',
  'tutorial.launch.region':
    'Each region determines the composition of the land of your next chronicle.',
  'tutorial.launch.civilization':
    'A civilization is the city you settle and the deck you draw from.',
  'tutorial.launch.launch':
    'Launch opens a new chronicle on these choices. Each chronicle is a new colony. Whether it stands or falls, the campaign keeps what it reaches.',
  'tutorial.campaign.tree':
    "This is your campaign's technology tree, age by age. A technology is learned when a chronicle of its age reaches its achievement.",
  'tutorial.campaign.available':
    'An available technology can be learned now, by one of your chronicles reaching its achievement. Its reading tells that achievement, what it unlocks and the influence it pays.',
  'tutorial.campaign.pin':
    "You choose which technologies are pinned. A pinned technology's achievement is shown on the chronicle screen.",
  'tutorial.collection.collection': 'This is your collection: every card you own.',
  'tutorial.collection.price': 'You can spend influence to buy more copies of a card.',
  'tutorial.collection.civilizations':
    "New cards are not added to your decks by themselves. Each civilization's deck is edited here.",
  'tutorial.deck.civilization':
    "Here you edit the civilization's deck for your next chronicle. A chronicle in progress keeps the cards it was dealt.",
  'tutorial.deck.collection':
    'A card of the collection is added to the deck up to the copies you own. One copy can stand in several decks at once.',
  'kind.settle': 'Settle',
  'kind.unit': 'Unit',
  'kind.building': 'Building',
  'kind.improvement': 'Improvement',
  'kind.worker-action': 'Worker action',
  'kind.instant': 'Instant',
  'kind.hazard': 'Hazard',
  'kind.trophy': 'Trophy',
  'kind.challenge': 'Challenge',
  'kind.terrain': 'Terrain',
  'kind.feature': 'Feature',
  'kind-tooltip.settle': 'Played on the settle phase only',
  'kind-tooltip.unit': 'Played once: one idle population becomes the unit',
  'kind-tooltip.building': 'Built once by a worker on a tile inside your border',
  'kind-tooltip.improvement': 'Placed once by a worker, spending its action',
  'kind-tooltip.worker-action': 'Played through a worker, spending its action',
  'kind-tooltip.instant': 'An immediate effect, needing no unit',
  'kind-tooltip.hazard': 'Strikes each turn it stays in your hand',
  'kind-tooltip.trophy': 'Played, it is banished. Kept to the ending, it gains its influence',
  'kind-tooltip.challenge':
    'Cannot be played. Strikes each turn it stays in your hand. Gains its influence if you win the age',
  'kind-tooltip.terrain': 'What it yields and what crossing it costs',
  'kind-tooltip.feature': "An extra on a tile, its yield added to the terrain's",
  'unit.worker': 'Worker',
  'unit.warrior': 'Warrior',
  'unit.scout': 'Scout',
  'unit.archer': 'Archer',
  'unit.leader': 'Leader',
  'unit.raft': 'Raft',
  'card.settle': 'Settlement', // glossary exception: settlement
  'rules.settle': 'Settle your city',
  'card.first-worker': 'Worker',
  'rules.first-worker': '',
  'card.first-scout': 'Scout',
  'rules.first-scout': '',
  'card.worker': 'Worker',
  'rules.worker': '',
  'card.warrior': 'Warrior',
  'rules.warrior': '',
  'card.scout': 'Scout',
  'rules.scout': '',
  'card.gather': 'Gather',
  'rules.gather': "Gain the tile's yield",
  'card.hunt': 'Hunt',
  'rules.hunt': 'Remove [feature:deer] or [feature:cattle]\nGain 6[food]',
  'card.march': 'March',
  'rules.march': "Refresh a unit's move points",
  'card.shelter': 'Shelter',
  'rules.shelter': 'Win the Nomadic Age',
  'card.hunger': 'Hunger',
  'rules.hunger': 'Takes {food}[food]',
  'card.stores': 'Pillage',
  'rules.stores': 'Gain 4[food] 4[production]',
  'card.band-joins': 'Capture',
  'rules.band-joins': 'Gain 1[population]',
  'card.cave-paintings': 'Cave paintings',
  'rules.cave-paintings': 'Gain 2[culture]',
  'card.honour-the-dead': 'Honour the dead', // glossary exception: dead
  'rules.honour-the-dead': 'Gain 2[culture]',
  'card.bone-carvings': 'Bone carvings',
  'rules.bone-carvings': 'Gain 2[culture]',
  'card.farm': 'Farm',
  'rules.farm': '',
  'card.trapping': 'Trapping',
  'rules.trapping': '',
  'card.irrigation': 'Irrigation',
  'rules.irrigation': '',
  'card.pasture': 'Pasture',
  'rules.pasture': '',
  'card.archer': 'Archer',
  'rules.archer': '',
  'card.clay-pit': 'Clay pit',
  'rules.clay-pit': '',
  'card.calendar': 'Calendar', // glossary exception: calendar
  'rules.calendar': 'Draw 1 of the top 3 cards', // glossary exception: calendar
  'card.bread': 'Bread',
  'rules.bread': 'Gain 2[culture]',
  'card.tannery': 'Tannery',
  'rules.tannery': '',
  'card.fire': 'Fire',
  'rules.fire': 'Discard another card\nGain 1[science]',
  'card.storytelling': 'Storytelling',
  'rules.storytelling': 'Exhaust. Put 1 exhausted card on the draw pile',
  'card.heal': 'Heal',
  'rules.heal': 'Heal a unit inside your border',
  'card.raft': 'Raft',
  'rules.raft': 'Carries 1 unit',
  'card.food-trade': 'Food trade',
  'rules.food-trade': 'Gain 3[food]',
  'card.goods-trade': 'Goods trade',
  'rules.goods-trade': 'Gain 3[production]',
  'card.fishery': 'Fishery',
  'rules.fishery': '',
  'card.stone-cave-paintings': 'Cave paintings',
  'rules.stone-cave-paintings': 'Gain 4[culture]',
  'card.old-stories': 'Old stories',
  'rules.old-stories': 'Gain 1[culture]',
  'card.stone-honour-the-dead': 'Honour the dead', // glossary exception: dead
  'rules.stone-honour-the-dead': 'Gain 4[culture]',
  'card.dig-the-graves': 'Dig the graves',
  'rules.dig-the-graves': 'Gain 4[money]',
  'card.stone-bone-carvings': 'Bone carvings',
  'rules.stone-bone-carvings': 'Gain 4[culture]',
  'card.bone-tools': 'Bone tools',
  'rules.bone-tools': 'Gain 2[production]',
  'card.stone-stores': 'Pillage',
  'rules.stone-stores': 'Gain 4[food] 4[production]',
  'card.stone-band-joins': 'Capture',
  'rules.stone-band-joins': 'Gain 1[population]',
  'card.their-land': 'Their land',
  'rules.their-land': 'Claim a tile for nothing',
  'card.their-stores': 'Their stores',
  'rules.their-stores': 'Gain 2[food] 2[production] 2[military] 2[money] 2[science]',
  'card.megalith': 'Megalith',
  'rules.megalith': '',
  'card.floodplain': 'Floodplain',
  'rules.floodplain': 'Removes one improvement or building',
  'card.sickness': 'Sickness',
  'rules.sickness': 'Kills 1[population]',
  'card.misunderstandings': 'Misunderstandings',
  'rules.misunderstandings': 'Takes 3[culture]',
  'card.wolves': 'Wolves',
  'rules.wolves': 'Kills 1[population]',
  'card.rain-dance': 'Rain dance',
  'rules.rain-dance':
    'Dries one [terrain:plain] or [terrain:forest] near your city into [terrain:desert]',
  'card.embers': 'Embers',
  'rules.embers': 'Burns one [terrain:forest] near your city into [terrain:plain]',
  'card.tribute': 'Tribute',
  'rules.tribute': 'Takes {food}[food] {production}[production], more each time',
  'card.cold-night': 'Cold night',
  'rules.cold-night': 'Kills 1[population]',
  'card.foundations': 'Foundations',
  'rules.foundations': 'Add [card:great-stones] to the discard pile',
  'card.great-stones': 'Great stones',
  'rules.great-stones': 'Add [card:ornaments] to the discard pile',
  'card.ornaments': 'Ornaments',
  'rules.ornaments': 'Win the Stone Age',
  'card.unrest': 'Unrest',
  'rules.unrest': 'Takes 2[culture]',
  'card.thieves': 'Thieves',
  'rules.thieves': 'Takes 2[money]',
  'card.weary-builders': 'Weary builders',
  'rules.weary-builders': 'Takes 2[production]',
  'capstone.word': 'Capstone',
  'deal.card': 'Choose one',
  'aim.tile': 'Play {card} at a tile',
  'aim.unit': 'Play {card} at a unit',
  'aim.hand': 'Play {card} at a card of the hand',
  'aim.yield': '+',
  'rise.population-taken': '−',
  'face.gives': '+',
  'face.takes': '−',
  'face.in-range': '{gives} on [terrain:{terrain}] in range',
  'face.in-range-taking': '{gives} on [terrain:{terrain}] in range, {takes}',
  'face.site': 'Deals a reward when captured',
  'face.camp': 'Enemies enter from it',
  'face.neutral-city': 'A neutral city',
  'face.bonus': '+{count} damage beside',
  'face.hostile': '[hostile] Hostile',
  'face.impassable': 'Impassable',
  'face.river': 'Crossing it ends the move',
  'face.no-movement-cost': '—',
  'refusal.food': 'Costs {cost} food',
  'refusal.production': 'Costs {cost} production',
  'refusal.military': 'Costs {cost} military',
  'refusal.money': 'Costs {cost} money',
  'refusal.science': 'Costs {cost} science',
  'refusal.culture': 'Costs {cost} culture',
  'refusal.population': 'Your city keeps its last population',
  'refusal.idle': 'No idle population',
  'refusal.city': 'A unit already stands on your city',
  'refusal.tile-uncharted': 'Uncharted',
  'refusal.no-worker': 'Needs a worker',
  'refusal.worker-spent': 'The worker has no action left',
  'refusal.no-river': 'Needs a river',
  'refusal.outside-border': 'Outside your city border',
  'refusal.inside-border': 'Inside your city border',
  'refusal.wrong-terrain': 'Wrong terrain',
  'refusal.wrong-feature': 'Wrong feature',
  'refusal.slot-filled': 'A building already stands here',
  'refusal.wrong-building': 'Wrong building',
  'refusal.other-faction': 'That tile belongs to another faction',
  'refusal.improvement-placed': 'That improvement is already here',
  'refusal.no-unit': 'No unit stands here',
  'refusal.unit-standing': 'A unit already stands here',
  'refusal.move-full': 'Unit move points are full',
  'refusal.health-full': 'Unit health is full',
  'refusal.hand': 'No other card in the hand',
  'refusal.no-card': 'No card to draw',
  'refusal.no-exhausted-card': 'No exhausted card',
  'refusal.played-by-nothing': 'Cannot be played',
  'refusal.no-camp-tile': 'No tile takes a camp',
  'refusal.no-claim': 'Your city cannot claim that tile',
  'browse.draw-pile': 'Draw pile — {count}',
  'browse.discard-pile': 'Discard pile — {count}',
  'browse.exhaust-pile': 'Exhaust pile — {count}',
  'browse.civilization': '{civilization} — {count}',
  'menu.menu': 'Menu',
  'menu.settings': 'Settings',
  'menu.controls': 'Controls',
  'menu.graphics': 'Graphics',
  'menu.sound': 'Sound',
  'menu.gameplay': 'Gameplay',
  'menu.main-menu': 'Main menu',
  'menu.manage-save': 'Manage Save',
  'menu.credits': 'Credits',
  'menu.abandon': 'Abandon chronicle',
  'abandon.warning': 'Abandoning ends the chronicle as a defeat. This cannot be undone.',
  'abandon.pays': 'What it pays:',
  'credits.licences': 'Licences',
  'credits.game': 'A game by',
  'credits.maker': 'Adrien Panhaleux (DainDwarf)',
  'credits.engine': 'Engine',
  'credits.phaser': 'Phaser, Phaser Studio',
  'link.itch-io': 'itch.io',
  'link.github': 'GitHub',
  'link.discord': 'Discord',
  'manage-save.line': 'The game saves by itself. This is for a copy to keep or to send.',
  'manage-save.export': 'Export save',
  'manage-save.import': 'Import save',
  'manage-save.clear': 'Clear save',
  'manage-save.import-warning':
    'Importing replaces the campaign and the chronicle in progress. This cannot be undone.',
  'manage-save.dropped':
    'Part of this save file is not compatible with this version of the game and will be left out.',
  'manage-save.clear-warning':
    'Clearing erases the campaign and the chronicle in progress. This cannot be undone.',
  'manage-save.refused': 'This file is not a save of this game.',
  'control.pan-up': 'Pan up',
  'control.pan-left': 'Pan left',
  'control.pan-down': 'Pan down',
  'control.pan-right': 'Pan right',
  'control.zoom-in': 'Zoom in',
  'control.zoom-out': 'Zoom out',
  'control.city': 'City mode',
  'control.yields': 'Yield overlay',
  'control.icons': 'Icons',
  'control.inspect': 'Inspect',
  'control.next-unit': 'Next unit',
  'control.back': 'Back',
  'controls.press': 'Press a key',
  'controls.default': 'Default',
  'wheel.zoom': 'Wheel zoom',
  'wheel.scroll': 'Wheel scroll',
  'wheel.up-zooms-in': 'Up zooms in',
  'wheel.up-zooms-out': 'Up zooms out',
  'wheel.up-scrolls-up': 'Up scrolls up',
  'wheel.up-scrolls-down': 'Up scrolls down',
  'graphics.animation-speed': 'Animation speed', // glossary exception: speed
  'graphics.speed': '×{speed}', // glossary exception: speed
  'graphics.fullscreen': 'Fullscreen',
  'graphics.interface-size': 'Interface size',
  'graphics.size': '{size}%',
  'graphics.largest': 'Largest',
  'graphics.ambient-animation': 'Ambient animation',
  'graphics.on': 'On',
  'graphics.off': 'Off',
  'sound.music': 'Music',
  'sound.sound-effects': 'Sound effects',
  'sound.mute-in-background': 'Mute in background',
  'sound.streamer-mode': 'Streamer mode',
  'sound.loudness': '{loudness}%',
  'gameplay.skip-tutorials': 'Skip tutorials',
  'gameplay.reset-tutorials': 'Reset tutorials', // glossary exception: reset
  'key.arrow-up': '↑',
  'key.arrow-left': '←',
  'key.arrow-down': '↓',
  'key.arrow-right': '→',
  'key.space': 'Space',
  'key.mouse-1': 'Middle click',
  'key.mouse-3': 'Mouse 4',
  'key.mouse-4': 'Mouse 5',
  'defeat.title': 'Defeat',
  'defeat.capture': 'Your city was captured on turn {turn}.',
  'defeat.population': "Your city's population reached zero on turn {turn}.",
  'defeat.removal': 'Your city was removed on turn {turn}.',
  'defeat.abandon': 'Your city was abandoned on turn {turn}.',
  'defeat.abandon-settle-phase': 'The chronicle was abandoned in the settle phase.',
  'defeat.monument': 'The monument was thrown down on turn {turn}.',
  'victory.title': 'Victory',
  'victory.first-shelter': 'The shelter was built. Nomadic Age is over.',
  'victory.long-winter': 'The fires held and the thaw came. Stone Age is over.',
  'victory.monument': 'The monument stands. Stone Age is over.',
  'victory.siege': 'The leader fell and the raid broke. Stone Age is over.',
  'ending.end-chronicle': 'End chronicle',
  'main-menu.title': 'Age of Deckbuilder',
  'navbar.campaign': 'Campaign',
  'navbar.chronicle': 'Chronicle',
  'navbar.collection': 'Collection',
  'label.influence': 'Influence',
  'tooltip.influence': 'Spend it on copies of your cards',
  'age.nomadic': 'Nomadic Age',
  'age.stone': 'Stone Age',
  'technology.settlement': 'Settlement', // glossary exception: settlement
  'technology.agriculture': 'Agriculture',
  'technology.trapping': 'Trapping',
  'technology.fire': 'Fire',
  'technology.herbalism': 'Herbalism',
  'technology.irrigation': 'Irrigation',
  'technology.domestication': 'Domestication',
  'technology.bow-and-arrow': 'Bow and arrow',
  'technology.pottery': 'Pottery',
  'technology.calendar': 'Calendar', // glossary exception: calendar
  'technology.bread': 'Bread',
  'technology.tanning': 'Tanning',
  'technology.raft': 'Raft',
  'technology.megalith': 'Megalith',
  'technology.bartering': 'Bartering',
  'technology.fishing': 'Fishing',
  'technology.metalworking': 'Metalworking',
  'goal.first-shelter': 'Build [card:shelter]',
  'goal.agriculture': 'Have {need} [terrain:plain] inside your border',
  'goal.trapping': 'Play [card:hunt] {need} times',
  'goal.fire': 'Play 5 cards in a single turn, {need} times',
  'goal.herbalism': 'Play [card:gather] on {need} different terrains',
  'goal.irrigation': 'Build [card:farm] along a river {need} times',
  'goal.domestication': 'Play [card:gather] on [feature:cattle] {need} times',
  'goal.bow-and-arrow': 'Kill {need} units with a [player:scout]',
  'goal.pottery': 'Gain {need}[production] from [terrain:hills]',
  'goal.calendar': 'Empty the draw pile {need} times', // glossary exception: calendar
  'goal.bread': 'Have {need}[population]',
  'goal.tanning': 'Place {need} [improvement:pasture] or [improvement:trapping] inside your border',
  'goal.raft': 'Chart {need} [terrain:coast]',
  'goal.megalith': 'Claim a tile {need} tiles from your city',
  'goal.bartering': 'Have {need}[money]',
  'goal.fishing': 'Gain {need}[food] from [terrain:coast]',
  'goal.metalworking': 'Pass the capstone',
  'subgoal.bullet': '•',
  'subgoal.first-shelter.site-captured': 'Capture a site',
  'subgoal.first-shelter.tile-claimed': 'Claim a tile',
  'subgoal.first-shelter.production-stocked': 'Have {need}[production]',
  'capstone-passes.long-winter': 'Pay every [card:cold-night]',
  'capstone-passes.monument': 'Build the [building:monument]',
  'capstone-passes.siege': 'Kill the [enemy:leader]',
  'capstone-lays.long-winter': 'Terrain and features give no food',
  'capstone-lays.monument': 'Each turn, add a hazard to the discard pile',
  'achievement.reached': '✓ {achievement}',
  'achievement.count': '{count}/{need}',
  'achievement.tally': '{reached}/{pinned}',
  'log.attack': '{attacker} attacks {target}: {damage} damage',
  'log.kill': '{attacker} kills {target}',
  'log.attacked': '{target} is attacked: {damage} damage',
  'log.killed': '{target} is killed',
  'log.attacks': '{attacker} attacks',
  'log.enters': '{unit} enters',
  'log.prepares-to-capture-your-city': '{unit} prepares to capture your city',
  'log.prepares-to-capture': '{unit} prepares to capture {building}',
  'log.prepares-to-pillage': '{unit} prepares to pillage',
  'log.pillages': '{unit} pillages {removed}',
  'log.captures': '{unit} captures {captured}',
  'log.income': 'Income',
  'log.strikes': '{card} strikes',
  'log.grows': 'Your city grows',
  'medallion.learned': '✓ {technology}',
  'medallion.cards': '{copies} [card:{card}]',
  'medallion.region': '{region} region',
  'medallion.age': 'The {age}',
  'medallion.building': '[building:{building}]',
  'medallion.unknown': '???',
  'medallion.unknown-round': '?',
  'region.temperate': 'Temperate',
  'region.archipelago': 'Archipelago',
  'civilization.nomadic': 'Nomadic',
  'launch.age': 'Age',
  'launch.unknown-age': '???',
  'launch.region': 'Region',
  'launch.unknown-region': '???',
  'launch.civilization': 'Civilization',
  'launch.button': 'Launch',
  'launch.counts': 'Cards: {cards} · Settle: {settle}',
  'launch.colony':
    'Each chronicle is a new colony. Whether it stands or falls, the campaign keeps what it reaches',
  'launch.continue': 'Continue',
  'launch.start-game': 'Start game',
  'chronicle.turn': 'Turn {turn}',
  'chronicle.war-declared': 'War declared',
  'launch.settle-phase': 'Settle phase',
  'launch.warning': 'Launching ends the chronicle in progress as a defeat. This cannot be undone.',
  'declare-war.title': 'Declare War',
  'declare-war.warning':
    'Are you sure you want to declare war? Their band will answer in kind: its warriors will hunt yours and come for your city, and there will be no peace again.',
  'declare-war.move': 'Move',
  'declare-war.attack': 'Attack',
  'pile.counts': 'Cards: {cards}\nSettle: {settle}',
  'collection.collection': 'Collection',
  'collection.civilizations': 'Civilizations',
  'collection.copies': 'Copies {copies}',
  'collection.in-deck': 'In deck {held}/{copies}',
  'collection.held-of-owned': '{held}/{copies}',
  'collection.price': '{price}',
  'collection.remove-copy': '−',
  'collection.add-copy': '+',
  'collection.to-collection': 'Collection »',
  'collection.to-civilization': '« Civilization',
  'collection.settle': 'Settle',
  'collection.deck': 'Deck',
  'collection.cards': 'Cards: {cards}',
  'collection.row-copies': '×{copies}',
  'collection.empty-deck': 'The deck holds no card',
  'collection.civilization-title': '{civilization} Civilization',
  'boot.failed': 'The game could not start', // glossary exception: start
  'refused-save.title': 'The game cannot save',
  'refused-save.line':
    'This browser refuses the save: what is played from here is lost when the page closes', // glossary exception: lost
  'console.line': '> {line}',
  'console.no-entry': 'no such entry: {line}',
  'console.seed': 'seed: {seed}',
  'console.no-chronicle': 'no chronicle',
  'console.not-a-seed': 'not a seed: {typed}',
  'console.uncharted-veil-on': 'uncharted veil: on',
  'console.uncharted-veil-off': 'uncharted veil: off',
  'console.fog-veil-on': 'fog veil: on',
  'console.fog-veil-off': 'fog veil: off',
  'console.unit-takes': 'unit: <kind> [<script>]',
  'console.ended': 'the chronicle has ended',
  'console.no-tile-selected': 'no tile selected',
  'console.no-unit-kind': 'no such unit kind: {kind}',
  'console.no-script': 'no such script: {script}',
  'console.entered': 'entered: {kind}',
  'console.entered-enemy': 'entered: {kind} ({script})',
} as const;

export type TextKey = keyof typeof TEXT;

/** The entry a key names, each `{name}` filled with its value; a placeholder handed no value is refused. */
export function text(key: TextKey, values: Record<string, string | number> = {}): string {
  return withValues(TEXT[key], values, key);
}

/** A part of an entry cut at its slots: its words, or a slot something other than words stands in. */
export type Around = string | { readonly slot: string };

/**
 * The entry a key names cut at the placeholders `slots` names, in the order they stand, every other
 * `{name}` filled with its value; a placeholder neither a slot nor handed a value is refused.
 */
export function textAround(
  key: TextKey,
  slots: readonly string[],
  values: Record<string, string | number> = {},
): Around[] {
  const cut: Around[] = [];
  for (const part of TEXT[key].split(/(\{\w+\})/)) {
    const slot = /^\{(\w+)\}$/.exec(part)?.[1];
    if (slot !== undefined && slots.includes(slot)) {
      cut.push({ slot });
      continue;
    }
    const words = withValues(part, values, key);
    const last = cut[cut.length - 1];
    if (typeof last === 'string') cut[cut.length - 1] = last + words;
    else if (words !== '') cut.push(words);
  }
  return cut;
}

/** An entry held under that key, each `{name}` filled with its value; a placeholder handed no value is refused. */
export function withValues(
  entry: string,
  values: Record<string, string | number>,
  key: string,
): string {
  return entry.replace(/\{(\w+)\}/g, (_, name: string) => {
    const value = values[name];
    if (value === undefined) throw new Error(`no value fills {${name}} in ${key}`);
    return String(value);
  });
}

/** What a unit kind is named on the screen; a kind no entry names is refused. */
export function unitName(type: string): string {
  return named('unit', type, 'the unit kind');
}

/** What a terrain is named on the screen; a terrain no entry names is refused. */
export function terrainName(terrain: string): string {
  return named('terrain', terrain, 'the terrain');
}

/** What a building is named on the screen; a building no entry names is refused. */
export function buildingName(building: string): string {
  return named('building', building, 'the building');
}

/** What a feature is named on the screen; a feature no entry names is refused. */
export function featureName(feature: string): string {
  return named('feature', feature, 'the feature');
}

/** What the river is named on the screen; a river no entry names is refused. */
export function riverName(river: string): string {
  return named('river', river, 'the river');
}

/** What an improvement is named on the screen; an improvement no entry names is refused. */
export function improvementName(improvement: string): string {
  return named('improvement', improvement, 'the improvement');
}

/** What a card is named on the screen; a card no entry names is refused. */
export function cardName(card: string): string {
  return named('card', card, 'the card');
}

/** What the thing a name names is named on the screen, by its kind's entry; one no entry names is refused. */
export function referenceName(reference: Reference): string {
  switch (reference.kind) {
    case 'card':
      return cardName(reference.id);
    case 'terrain':
      return terrainName(reference.id);
    case 'feature':
      return featureName(reference.id);
    case 'river':
      return riverName(reference.id);
    case 'improvement':
      return improvementName(reference.id);
    case 'building':
      return buildingName(reference.id);
    case 'player':
    case 'enemy':
      return unitName(reference.id);
  }
}

/**
 * What a card's rules entry reads on the screen, filled with the counters the card carries; a card no
 * entry names is refused.
 */
export function cardRules(card: MadeCard): string {
  return named('rules', card.id, 'the card', card.counters);
}

/** The line the victory screen reads for passing a capstone; a capstone no entry names is refused. */
export function victoryLine(capstone: string): string {
  return named('victory', capstone, 'the capstone');
}

/**
 * The line the defeat screen reads for failing a capstone on that turn; a capstone no entry names is
 * refused.
 */
export function defeatLine(capstone: string, turn: number): string {
  return named('defeat', capstone, 'the capstone', { turn });
}

/** Where a chronicle stands, as a Continue reads it under its word: the settle phase, or its turn. */
export function whereChronicleStands(chronicle: Chronicle): string {
  return onSettlePhase(chronicle)
    ? text('launch.settle-phase')
    : text('chronicle.turn', { turn: chronicle.turn });
}

/** What an age is named on the screen; an age no entry names is refused. */
export function ageName(age: string): string {
  return named('age', age, 'the age');
}

/** What a region is named on the screen; a region no entry names is refused. */
export function regionName(region: string): string {
  return named('region', region, 'the region');
}

/** What a civilization is named on the screen; a civilization no entry names is refused. */
export function civilizationName(civilization: string): string {
  return named('civilization', civilization, 'the civilization');
}

/** What a technology is named on the screen; a technology no entry names is refused. */
export function technologyName(technology: string): string {
  return named('technology', technology, 'the technology');
}

/** A name read after a check mark: the line, and the check mark it reads before the name. */
type Checked = { readonly line: string; readonly check: string };

function checkedOf(line: string, name: string): Checked {
  return { line, check: line.slice(0, line.indexOf(name)).trimEnd() };
}

/** An achievement of that name reached as its row reads it, and the check mark the row reads before the name. */
export function achievementReached(achievement: string): Checked {
  return checkedOf(text('achievement.reached', { achievement }), achievement);
}

/** A learned technology's name as its medallion reads it, and the check mark it reads before the name. */
export function medallionLearned(technology: string): Checked {
  const name = technologyName(technology);
  return checkedOf(text('medallion.learned', { technology: name }), name);
}

/** An achievement's condition in words, with the need it counts toward; an achievement no entry names is refused. */
export function achievementGoal(achievement: string, need: number): string {
  return named('goal', achievement, 'the achievement', { need });
}

/** A subgoal of an achievement in words, with the need it counts toward; a subgoal no entry names is refused. */
export function subgoalText(achievement: string, subgoal: string, need: number): string {
  return named('subgoal', `${achievement}.${subgoal}`, 'the subgoal', { need });
}

/**
 * The entry reading what passes each capstone, and the one reading what it lays on every turn from its
 * landing on, where it lays something.
 */
const CAPSTONE_READS: Readonly<
  Record<string, { readonly passes: TextKey; readonly lays?: TextKey }>
> = {
  'first-shelter': { passes: 'goal.first-shelter' },
  'long-winter': { passes: 'capstone-passes.long-winter', lays: 'capstone-lays.long-winter' },
  monument: { passes: 'capstone-passes.monument', lays: 'capstone-lays.monument' },
  siege: { passes: 'capstone-passes.siege' },
};

/** The entries reading a capstone; a capstone none reads is refused. */
function capstoneReads(capstone: string): { readonly passes: TextKey; readonly lays?: TextKey } {
  if (!Object.hasOwn(CAPSTONE_READS, capstone)) {
    throw new Error(`no entry reads what passes the capstone ${capstone}`);
  }
  return CAPSTONE_READS[capstone];
}

/** What passes a capstone in words, with the need it counts toward; a capstone no entry reads is refused. */
export function capstonePasses(capstone: string, need: number): string {
  return text(capstoneReads(capstone).passes, { need });
}

/**
 * What a capstone lays on every turn from its landing on in words, and nothing for one that lays
 * nothing; a capstone no entry reads is refused.
 */
export function capstoneLays(capstone: string): string | undefined {
  const { lays } = capstoneReads(capstone);
  return lays === undefined ? undefined : text(lays);
}

/** The entry a content id names under its prefix; an id no entry names is refused. */
function named(
  prefix: string,
  id: string,
  noun: string,
  values: Record<string, string | number> = {},
): string {
  const key = `${prefix}.${id}`;
  if (!Object.hasOwn(TEXT, key)) throw new Error(`no entry names ${noun} ${id}`);
  return text(key as TextKey, values);
}
