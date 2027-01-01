import type { APIRoute } from 'astro';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import FixAppBodyA from '../directions/a/FixAppBodyA.astro';
import { fixAppPage } from '../data/fix-app-page';
import { htmlToMarkdown } from '../lib/html-markdown';

/** /fix-ai-built-app as Markdown, for agents: the same component as the page, so they never drift. */
export const GET: APIRoute = async ({ site }) => {
  const container = await AstroContainer.create();
  const body = htmlToMarkdown(await container.renderToString(FixAppBodyA), site!);
  const md = ['---', `title: ${fixAppPage.name} · Nicey`, 'studio: Nicey', `url: ${new URL(`/${fixAppPage.slug}`, site!).href}`, '---', '', body, ''].join('\n');
  return new Response(md, { headers: { 'Content-Type': 'text/markdown; charset=utf-8' } });
};
