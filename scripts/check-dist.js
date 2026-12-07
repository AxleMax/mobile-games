import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { GAMES } from '../src/games/catalog.js';
import { routePath, sectionRoutes } from '../src/core/routes.js';
import site from '../site.config.js';

const base = process.env.BASE_PATH || site.base;
const root = path.resolve('dist');
for (const key of ['hall', ...GAMES.map(game => game.id), ...sectionRoutes]) {
  const route = routePath(key,base);
  const html = await readFile(path.join(root,route.slice(base.length),'index.html'),'utf8');
  assert.ok(html.includes(`href="${site.origin}${route}"`), `${key}: canonical URL`);
  assert.equal((html.match(/data-cf-beacon=/g) || []).length, (process.env.CF_WEB_ANALYTICS_TOKEN ?? site.analytics.token) ? 1 : 0, `${key}: exactly one beacon when enabled`);
  for (const match of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
    const ref = match[1];
    if (/^(?:https?:|#|data:)/.test(ref)) continue;
    assert.ok(ref.startsWith(base), `${key}: asset outside deployment base: ${ref}`);
    const target = path.resolve(root,ref.slice(base.length));
    assert.ok(target.startsWith(root + path.sep), `Asset escapes dist: ${ref}`);
    assert.ok((await stat(target)).isFile(), `${key}: missing asset ${ref}`);
  }
}
await stat(path.join(root,'404.html'));
await stat(path.join(root,'.nojekyll'));
console.log(`Verified production assets, analytics and direct entry paths for ${GAMES.length} games.`);
