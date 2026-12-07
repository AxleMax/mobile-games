export const sectionRoutes = ['memories', 'records'];

export function routePath(key, base = '/') {
  if (key === 'hall') return base;
  if (sectionRoutes.includes(key)) return `${base}${key}/`;
  if (!/^[a-z][a-z0-9-]*$/.test(key)) throw new Error(`Invalid game route: ${key}`);
  return `${base}games/${key}/`;
}

export function resolveRoute(location, gameIds, base = '/') {
  const valid = new Set(['hall', ...sectionRoutes, ...gameIds]);
  const hash = location.hash?.slice(1);
  if (hash && valid.has(hash)) return hash;
  if (!location.pathname.startsWith(base)) return 'hall';
  const relative = location.pathname.slice(base.length).replace(/index\.html$/, '').replace(/\/$/, '');
  const key = relative.startsWith('games/') ? relative.slice(6) : relative || 'hall';
  return valid.has(key) ? key : 'hall';
}
