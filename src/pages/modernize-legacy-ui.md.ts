import type { APIRoute } from 'astro';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import LegacyBodyA from '../directions/a/LegacyBodyA.astro';
import { legacyPage } from '../data/legacy-ui-page';
import { htmlToMarkdown } from '../lib/html-markdown';

/** /modernize-legacy-ui as Markdown, for agents: the same component as the page, so they never drift. */
export const GET: APIRoute = async ({ site }) => {
  const container = await AstroContainer.create();
  const body = htmlToMarkdown(await container.renderToString(LegacyBodyA), site!);
  const md = ['---', `title: ${legacyPage.name} · Nicey`, 'studio: Nicey', `url: ${new URL(`/${legacyPage.slug}`, site!).href}`, '---', '', body, ''].join('\n');
  return new Response(md, { headers: { 'Content-Type': 'text/markdown; charset=utf-8' } });
};
