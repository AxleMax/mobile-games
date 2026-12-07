import snake from './snake/index.js';
import blocks from './blocks/index.js';
import mines from './mines/index.js';
import breakout from './breakout/index.js';
import mole from './mole/index.js';
import memory from './memory/index.js';
import { defineCatalog } from '../core/catalog.js';

export const GAMES = defineCatalog([snake, blocks, mines, breakout, mole, memory]);
export const byId = Object.fromEntries(GAMES.map(game => [game.id, game]));
