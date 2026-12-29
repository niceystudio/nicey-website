import type { APIRoute } from 'astro';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import CostBodyA from '../directions/a/CostBodyA.astro';
import { costPage } from '../data/articles/design-system-cost';
import { htmlToMarkdown } from '../lib/html-markdown';

/** /design-system-cost as Markdown, for agents: the same component as the page, so prices never drift. */
export const GET: APIRoute = async ({ site }) => {
  const container = await AstroContainer.create();
  const body = htmlToMarkdown(await container.renderToString(CostBodyA), site!);
  const md = ['---', `title: ${costPage.name} · Nicey`, 'studio: Nicey', `url: ${new URL(`/${costPage.slug}`, site!).href}`, '---', '', body, ''].join('\n');
  return new Response(md, { headers: { 'Content-Type': 'text/markdown; charset=utf-8' } });
};
