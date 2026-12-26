import { readFile, readdir, writeFile } from 'node:fs/promises';
import type { AstroIntegration } from 'astro';

/**
 * Lists every file a page's scripts import in its <head>, so the browser fetches them together. Without this it finds
 * them one after another (Light, then light-field, then shader), and the moving light starts late on a slow phone.
 */
export default function preloadScripts(): AstroIntegration {
  return {
    name: 'nicey-preload-scripts',
    hooks: {
      'astro:build:done': async ({ dir, logger }) => {
        const assets = new URL('_astro/', dir);
        const imports = new Map<string, string[]>();
        for (const file of (await readdir(assets)).filter((f) => f.endsWith('.js'))) {
          const code = await readFile(new URL(file, assets), 'utf8');
          imports.set(file, [...code.matchAll(/(?:from|import)\s*["'`]\.\/([\w.-]+\.js)["'`]/g)].map((m) => m[1]));
        }

        let pages = 0;
        for (const page of (await readdir(dir, { recursive: true })).filter((f) => f.endsWith('.html'))) {
          const url = new URL(page.replaceAll('\\', '/'), dir);
          const html = await readFile(url, 'utf8');
          const scripts = [...html.matchAll(/<script type="module" src="\/_astro\/([^"]+)"/g)].map((m) => m[1]);
          const needed = new Set<string>();
          const queue = scripts.flatMap((s) => imports.get(s) ?? []);
          for (const file of queue) {
            if (needed.has(file)) continue;
            needed.add(file);
            queue.push(...(imports.get(file) ?? []));
          }
          if (!needed.size) continue;
          const links = [...needed].map((f) => `<link rel="modulepreload" href="/_astro/${f}">`).join('');
          await writeFile(url, html.replace('</head>', () => `${links}</head>`));
          pages++;
        }
        logger.info(`Scripts preloaded on ${pages} pages`);
      },
    },
  };
}
