import type { PreparedAs } from '../rules/enemies';
import type { Resource } from '../rules/resources';
import type { Faction } from '../rules/units';

/** The chronicle screen's three piles, each a symbol of the cast. */
export type PileKind = 'draw-pile' | 'discard-pile' | 'exhaust-pile';

/** The buttons that wear a sign and no word, each a symbol of the cast. */
export type ButtonSign =
  | 'end-turn-button'
  | 'end-settle-phase-button'
  | 'deal-waiting-button'
  | 'menu-button'
  | 'icons-button'
  | 'faction-signs-button'
  | 'hex-grid-button'
  | 'minimize-button'
  | 'fold-tab';

/** The menu's links, each wearing its site's mark, a symbol of the cast. */
export type LinkSign = 'itch-io-link' | 'github-link' | 'discord-link';

/** What a glyph of the cast is drawn for: a symbol the screens read, or a sign. */
export type CastSymbol =
  | Resource
  | 'population'
  | 'sleep'
  | 'units'
  | 'turns-left'
  | 'influence'
  | 'health'
  | 'range'
  | 'move'
  | 'action'
  | 'sight'
  | 'damage'
  | 'killed'
  | PreparedAs
  | 'hostile'
  | Faction
  | 'site'
  | 'played-by-nothing'
  | 'hazard'
  | 'capstone'
  | 'unlocked-card'
  | 'campaign-screen'
  | PileKind
  | ButtonSign
  | LinkSign;

/** The file each symbol's glyph is drawn from, white for a tint to colour, under the assets folder. */
const GLYPH_FILES: Readonly<Record<CastSymbol, string>> = {
  food: 'store/material-design-icons/food-apple.svg',
  production: 'store/material-design-icons/hammer.svg',
  military: 'store/material-design-icons/sword-cross.svg',
  money: 'store/game-icons/two-coins.svg',
  science: 'store/material-design-icons/lightbulb-on.svg',
  culture: 'store/material-design-icons/music.svg',
  population: 'store/material-design-icons/account.svg',
  sleep: 'store/material-design-icons/sleep.svg',
  units: 'store/material-design-icons/shield-account.svg',
  'turns-left': 'store/game-icons/hourglass.svg',
  influence: 'store/material-design-icons/star.svg',
  health: 'store/material-design-icons/heart.svg',
  range: 'store/material-design-icons/target.svg',
  move: 'store/material-design-icons/arrow-all.svg',
  action: 'store/game-icons/fist.svg',
  sight: 'store/material-design-icons/eye.svg',
  damage: 'store/material-design-icons/sword.svg',
  killed: 'store/game-icons/death-skull.svg',
  pillage: 'store/game-icons/fire.svg',
  capture: 'store/material-design-icons/flag-variant.svg',
  hostile: 'store/game-icons/crossed-axes.svg',
  player: 'store/material-design-icons/crown.svg',
  neutral: 'store/material-design-icons/scale-balance.svg',
  enemy: 'store/material-design-icons/axe-battle.svg',
  site: 'store/material-design-icons/star-four-points.svg',
  'played-by-nothing': 'store/material-design-icons/block-helper.svg',
  hazard: 'store/material-design-icons/alert.svg',
  capstone: 'store/game-icons/laurel-crown.svg',
  'unlocked-card': 'store/material-design-icons/cards.svg',
  'campaign-screen': 'store/material-design-icons/map-marker-path.svg',
  'draw-pile': 'store/game-icons/stack.svg',
  'discard-pile': 'store/game-icons/card-discard.svg',
  'exhaust-pile': 'store/material-design-icons/archive.svg',
  'end-turn-button': 'store/game-icons/hourglass.svg',
  'end-settle-phase-button': 'store/game-icons/village.svg',
  'deal-waiting-button': 'store/material-design-icons/message-question.svg',
  'menu-button': 'store/game-icons/hamburger-menu.svg',
  'icons-button': 'store/material-design-icons/map-marker.svg',
  'faction-signs-button': 'store/material-design-icons/shield-crown.svg',
  'hex-grid-button': 'store/material-design-icons/hexagon-multiple-outline.svg',
  'minimize-button': 'store/material-design-icons/eye-off.svg',
  'fold-tab': 'store/material-design-icons/menu-left.svg',
  'itch-io-link': 'store/simple-icons/itchdotio.svg',
  'github-link': 'store/simple-icons/github.svg',
  'discord-link': 'store/simple-icons/discord.svg',
};

/** The file a symbol's glyph is drawn from, and the frame of the glyphs sheet it stands in. */
export function glyphFileOf(symbol: CastSymbol): string {
  return GLYPH_FILES[symbol];
}

/** Every symbol's glyph file, once however many symbols are drawn from it. */
export const EVERY_GLYPH_FILE: readonly string[] = [...new Set(Object.values(GLYPH_FILES))];

/** Whether a key names a symbol of the cast. */
export function isCastSymbol(key: string): key is CastSymbol {
  return Object.hasOwn(GLYPH_FILES, key);
}
