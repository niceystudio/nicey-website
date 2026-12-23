import type { APIRoute } from 'astro';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import PackagesBodyA from '../directions/a/PackagesBodyA.astro';
import { htmlToMarkdown } from '../lib/html-markdown';

/** /packages as Markdown, for agents: the same component as the page, so prices never drift. */
export const GET: APIRoute = async ({ site }) => {
  const container = await AstroContainer.create();
  const body = htmlToMarkdown(await container.renderToString(PackagesBodyA), site!);
  const md = ['---', 'title: Packages · Nicey', 'studio: Nicey', `url: ${new URL('/packages', site!).href}`, '---', '', body, ''].join('\n');
  return new Response(md, { headers: { 'Content-Type': 'text/markdown; charset=utf-8' } });
};
