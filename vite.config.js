import { defineConfig } from 'vite';
import site from './site.config.js';

export default defineConfig(({ command, mode }) => {
  const base = process.env.BASE_PATH || (command === 'serve' && mode !== 'production' ? '/' : site.base);
  if (!/^\/(?:[a-zA-Z0-9_-]+\/)*$/.test(base)) throw new Error('BASE_PATH must be / or a slash-delimited path.');
  const token = process.env.CF_WEB_ANALYTICS_TOKEN ?? site.analytics.token;
  if (token && !/^[a-f0-9]{32}$/i.test(token)) throw new Error('Invalid public Cloudflare Web Analytics token.');
  return {
    base,
    server: { port: 4188, strictPort: true },
    preview: { port: 4188, strictPort: true },
    build: { target: 'es2022' },
    plugins: [{
      name: 'cloudflare-web-analytics',
      transformIndexHtml: {
        order: 'post',
        handler: () => command === 'build' && token ? [{
          tag: 'script',
          attrs: {
            defer: true,
            src: 'https://static.cloudflareinsights.com/beacon.min.js',
            'data-cf-beacon': JSON.stringify({ token }),
          },
          injectTo: 'body',
        }] : [],
      },
    }],
  };
});
