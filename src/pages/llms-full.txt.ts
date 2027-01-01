/**
 * /llms-full.txt: the whole site in one file, for agents and AI search (llmstxt.org). The index from /llms.txt, then
 * every page's Markdown twin, built from the same functions as /index.md, /design-systems.md and the rest, so the text
 * never drifts from the pages.
 */
import type { APIRoute } from 'astro';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { siteMarkdown } from '../lib/site-markdown';
import { homeMarkdown } from '../lib/home-markdown';
import { serviceMarkdown } from '../lib/service-markdown';
import { caseMarkdown } from '../lib/case-markdown';
import { htmlToMarkdown } from '../lib/html-markdown';
import { designSystemsPage, productDesignPage } from '../data/service-pages';
import { publishedCaseStudies, caseHref } from '../data/case-studies';
import PackagesBodyA from '../directions/a/PackagesBodyA.astro';
import FixAppBodyA from '../directions/a/FixAppBodyA.astro';
import LegacyBodyA from '../directions/a/LegacyBodyA.astro';
import RegulatedBodyA from '../directions/a/RegulatedBodyA.astro';
import AuditBodyA from '../directions/a/AuditBodyA.astro';
import CostBodyA from '../directions/a/CostBodyA.astro';

export const GET: APIRoute = async ({ site }) => {
  const base = site!;
  const container = await AstroContainer.create();
  const packages = htmlToMarkdown(await container.renderToString(PackagesBodyA), base);
  const fixApp = htmlToMarkdown(await container.renderToString(FixAppBodyA), base);
  const legacy = htmlToMarkdown(await container.renderToString(LegacyBodyA), base);
  const regulated = htmlToMarkdown(await container.renderToString(RegulatedBodyA), base);
  const audit = htmlToMarkdown(await container.renderToString(AuditBodyA), base);
  const cost = htmlToMarkdown(await container.renderToString(CostBodyA), base);
  const page = (url: string, md: string) => [`<!-- ${url} -->`, '', md.trim()].join('\n');
  const parts = [
    siteMarkdown(base).trim(),
    page(new URL('/', base).href, await homeMarkdown(base)),
    page(new URL('/design-systems', base).href, await serviceMarkdown(designSystemsPage, base)),
    page(new URL('/product-design', base).href, await serviceMarkdown(productDesignPage, base)),
    page(new URL('/packages', base).href, `# Packages\n\n${packages}`),
    page(new URL('/fix-ai-built-app', base).href, fixApp),
    page(new URL('/modernize-legacy-ui', base).href, legacy),
    page(new URL('/regulated-software-design', base).href, regulated),
    page(new URL('/design-system-audit', base).href, audit),
    page(new URL('/design-system-cost', base).href, cost),
    ...publishedCaseStudies.map((c) => {
      const url = new URL(caseHref(c.slug), base).href;
      return page(url, caseMarkdown(c, url));
    }),
  ];
  return new Response(parts.join('\n\n---\n\n') + '\n', { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
