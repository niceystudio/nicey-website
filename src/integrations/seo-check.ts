/**
 * Build check for the SEO basics (SEO plan, Phase 1). After `astro build` it reads every page in dist/ and fails the
 * build when an indexable page:
 * - has no canonical, or more than one
 * - is missing from sitemap.xml
 * - has no share image, or names one that does not exist
 * - links to "#" (a placeholder link)
 * - mentions the old vercel.app address
 * - uses an offer name we no longer sell (RETIRED below). The Markdown copies and llms.txt are read for these too
 * - still carries a media placeholder (Media.astro without a src) in a production build
 */
import type { AstroIntegration } from 'astro';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

/** Offer names we dropped. Renaming or removing an offer in packages.ts? Add the old name here, and the build finds what is left. */
const RETIRED = ['AI-ready sprint', 'AI feature on your system', 'Systems partner'];

const filesIn = (dir: string, ends: RegExp): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? filesIn(join(dir, e.name), ends) : ends.test(e.name) ? [join(dir, e.name)] : [],
  );

export default function seoCheck(): AstroIntegration {
  return {
    name: 'nicey-seo-check',
    hooks: {
      'astro:build:done': ({ dir, logger }) => {
        const root = fileURLToPath(dir);
        const sitemap = readFileSync(join(root, 'sitemap.xml'), 'utf8');
        const problems: string[] = [];
        for (const file of filesIn(root, /\.html$/)) {
          const html = readFileSync(file, 'utf8');
          const page = '/' + relative(root, file).split(sep).join('/').replace(/(^|\/)index\.html$/, '').replace(/\.html$/, '');
          if (/<meta name="robots" content="noindex"/.test(html)) continue;
          const canonicals = html.match(/<link rel="canonical" href="([^"]+)"/g) ?? [];
          if (canonicals.length !== 1) problems.push(`${page}: ${canonicals.length} canonical tags`);
          const href = /<link rel="canonical" href="([^"]+)"/.exec(html)?.[1];
          if (href && !sitemap.includes(`<loc>${href}</loc>`)) problems.push(`${page}: ${href} is not in sitemap.xml`);
          const share = /<meta property="og:image" content="([^"]+)"/.exec(html)?.[1];
          if (!share || !existsSync(join(root, new URL(share).pathname))) problems.push(`${page}: no share image (${share ?? 'none set'})`);
          if (/href="#"/.test(html)) problems.push(`${page}: a link to "#"`);
          if (/vercel\.app/.test(html)) problems.push(`${page}: mentions vercel.app`);
          if (/data-media-slot/.test(html) && process.env.VERCEL_ENV !== 'preview')
            problems.push(`${page}: a media placeholder (Media without a src) is still on the page`);
        }
        for (const file of filesIn(root, /\.(html|md|txt)$/)) {
          const text = readFileSync(file, 'utf8').toLowerCase();
          for (const name of RETIRED) if (text.includes(name.toLowerCase())) problems.push(`${relative(root, file)}: still says "${name}"`);
        }
        if (problems.length) {
          problems.forEach((p) => logger.error(p));
          throw new Error(`SEO check failed: ${problems.length} problem(s), listed above.`);
        }
        logger.info('SEO check passed');
      },
    },
  };
}
