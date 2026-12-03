import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { GAMES } from '../src/games/catalog.js';
import { routePath, sectionRoutes } from '../src/core/routes.js';
import site from '../site.config.js';

const template = await readFile('dist/index.html', 'utf8');
const base = process.env.BASE_PATH || site.base;
const routes = [
  { key: 'hall', title: site.name },
  ...GAMES.map(game => ({ key: game.id, title: `${game.name} · 放学别走` })),
  ...sectionRoutes.map(key => ({ key, title: `${key === 'records' ? '我的战绩' : '回忆图鉴'} · 放学别走` })),
];
const escape = value => value.replace(/[&<>"']/g, ch => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[ch]));
for (const route of routes) {
  const pathname = routePath(route.key, base);
  const folder = `dist/${pathname.slice(base.length)}`;
  const html = template.replace(/<title>.*?<\/title>/, `<title>${escape(route.title)}</title>`)
    .replace('</head>', `<link rel="canonical" href="${site.origin}${pathname}">\n</head>`);
  await mkdir(folder, { recursive: true });
  await writeFile(`${folder}/index.html`, html);
}
await writeFile('dist/404.html', `<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>找不到这个游戏 · 放学别走</title><body style="font:18px/1.8 system-ui;padding:12vh 8vw;background:#f2f0f5;color:#243350"><h1>这张卡带暂时找不到。</h1><p>游戏可能已经搬家，回大厅挑一款继续玩。</p><a href="${base}">回游戏大厅</a></body></html>`);
await writeFile('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${routes.filter(route => route.key !== 'records').map(route => `<url><loc>${site.origin}${routePath(route.key,base)}</loc></url>`).join('')}</urlset>\n`);
console.log(`Generated ${routes.length} static entry pages and a 404 page under ${base}`);
