import assert from 'node:assert/strict';
import { test } from 'node:test';
import { GAMES } from '../src/games/catalog.js';
import { defineCatalog } from '../src/core/catalog.js';
import { routePath, resolveRoute } from '../src/core/routes.js';
import { rope, hop, field, marble } from '../src/experimental/outdoor-games.js';

test('Registered game factories implement the complete shell lifecycle at every level', () => {
  const ctx = new Proxy({}, { get: () => () => {} });
  for (const game of GAMES) for (const level of [0, 1, 2]) {
    const host = { canvas: { getContext: () => ctx }, report() {}, end() {}, sound() {}, announce() {} };
    const engine = game.createEngine(host,level);
    for (const method of ['update','input','pointer','draw','dispose']) assert.equal(typeof engine[method],'function',`${game.id}.${method}`);
    engine.draw(); engine.update(16); engine.dispose();
  }
});

test('Catalog validates structure rather than a fixed list of game names', () => {
  const extension = { ...GAMES[0], id: 'new-puzzle', name: '新游戏' };
  assert.equal(defineCatalog([extension])[0].id, 'new-puzzle');
  assert.throws(() => defineCatalog([extension, extension]), /duplicate/);
  assert.throws(() => defineCatalog([{...extension,id:'records'}]), /reserved/);
  assert.throws(() => defineCatalog([{...extension,createEngine:null}]), /createEngine/);
  assert.throws(() => defineCatalog([{...extension,details:[]}]), /difficulty/);
  assert.throws(() => defineCatalog([{...extension,controls:{kind:'unknown'}}]), /controls/);
});

test('Root and GitHub project base paths resolve direct entries and legacy shares', () => {
  const ids = GAMES.map(game => game.id);
  for (const base of ['/', '/mobile-games/', '/a-different-repo/']) {
    for (const key of ['hall', 'records', 'memories', ...ids]) {
      const pathname = routePath(key, base);
      assert.equal(resolveRoute({ pathname, hash:'' }, ids, base), key);
      assert.equal(resolveRoute({ pathname:pathname+'index.html', hash:'' },ids,base),key);
      assert.equal(resolveRoute({ pathname:base, hash:`#${key}` }, ids, base), key);
    }
    assert.equal(resolveRoute({pathname:base+'games/unknown/',hash:''},ids,base),'hall');
    assert.equal(resolveRoute({pathname:base,hash:'#unknown'},ids,base),'hall');
  }
  assert.throws(() => routePath('../escape'), /Invalid game route/);
});

test('Preserved outdoor prototypes initialize without mutating the released catalog', () => {
  const count = GAMES.length;
  const ctx = new Proxy({}, { get: () => () => {} });
  for (const createEngine of [rope,hop,field,marble]) for (const level of [0,1,2]) {
    const engine = createEngine({canvas:{getContext:()=>ctx},report(){},end(){},sound(){},announce(){}},level);
    engine.draw(); engine.update(16); engine.dispose();
  }
  assert.equal(GAMES.length,count);
});
