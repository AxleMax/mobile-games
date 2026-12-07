const reserved = new Set(['hall', 'memories', 'records']);
const controlKinds = new Set(['directions', 'buttons', 'toggle', 'hint']);

/** Validate the project-owned game contract before exposing entries in the hall. */
export function defineCatalog(entries) {
  const seen = new Set();
  for (const game of entries) {
    const label = `Game ${game.id || '(missing id)'}`;
    if (!/^[a-z][a-z0-9-]*$/.test(game.id) || reserved.has(game.id) || seen.has(game.id)) {
      throw new Error(`${label}: invalid, reserved or duplicate id`);
    }
    seen.add(game.id);
    for (const field of ['name', 'category', 'tag', 'scene', 'description', 'duration', 'input', 'subtitle', 'symbol', 'touch', 'keyboard']) {
      if (typeof game[field] !== 'string' || !game[field].trim()) throw new Error(`${label}: missing ${field}`);
    }
    if (!['handheld', 'computer', 'arcade'].includes(game.category)) throw new Error(`${label}: unknown category`);
    if (!Array.isArray(game.rules) || !game.rules.length || game.rules.some(rule => typeof rule !== 'string')) throw new Error(`${label}: rules must be text entries`);
    if (!Array.isArray(game.details) || game.details.length !== 3 || game.details.some(detail => typeof detail !== 'string')) throw new Error(`${label}: exactly three difficulty descriptions required`);
    if (typeof game.createEngine !== 'function') throw new Error(`${label}: createEngine must be a factory`);
    if (!['tap', 'drag', 'swipe'].includes(game.pointer)) throw new Error(`${label}: unsupported pointer mode`);
    if (!controlKinds.has(game.controls?.kind)) throw new Error(`${label}: unsupported controls`);
    if (game.controls.kind === 'buttons' && (!Array.isArray(game.controls.buttons) || !game.controls.buttons.length || game.controls.buttons.some(button => !button.key || !button.label))) {
      throw new Error(`${label}: button controls require keys and labels`);
    }
    if (game.controls.kind === 'toggle' && ['key', 'label', 'activeLabel', 'hint', 'activeHint', 'icon', 'activeIcon'].some(field => typeof game.controls[field] !== 'string' || !game.controls[field])) throw new Error(`${label}: incomplete toggle controls`);
    if (game.controls.kind === 'hint' && typeof game.controls.text !== 'string') throw new Error(`${label}: hint text required`);
    if (game.repeatInputs && (!Array.isArray(game.repeatInputs) || game.repeatInputs.some(key => typeof key !== 'string'))) throw new Error(`${label}: repeatInputs must be action names`);
  }
  return Object.freeze([...entries]);
}
