import type { APIRoute } from 'astro';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import RegulatedBodyA from '../directions/a/RegulatedBodyA.astro';
import { regulatedPage } from '../data/regulated-page';
import { htmlToMarkdown } from '../lib/html-markdown';

/** /regulated-software-design as Markdown, for agents: the same component as the page, so they never drift. */
export const GET: APIRoute = async ({ site }) => {
  const container = await AstroContainer.create();
  const body = htmlToMarkdown(await container.renderToString(RegulatedBodyA), site!);
  const md = ['---', `title: ${regulatedPage.name} · Nicey`, 'studio: Nicey', `url: ${new URL(`/${regulatedPage.slug}`, site!).href}`, '---', '', body, ''].join('\n');
  return new Response(md, { headers: { 'Content-Type': 'text/markdown; charset=utf-8' } });
};
