import type { APIRoute } from 'astro';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import AuditBodyA from '../directions/a/AuditBodyA.astro';
import { auditPage } from '../data/articles/design-system-audit';
import { htmlToMarkdown } from '../lib/html-markdown';

/** /design-system-audit as Markdown, for agents: the same component as the page, so they never drift. */
export const GET: APIRoute = async ({ site }) => {
  const container = await AstroContainer.create();
  const body = htmlToMarkdown(await container.renderToString(AuditBodyA), site!);
  const md = ['---', `title: ${auditPage.name} · Nicey`, 'studio: Nicey', `url: ${new URL(`/${auditPage.slug}`, site!).href}`, '---', '', body, ''].join('\n');
  return new Response(md, { headers: { 'Content-Type': 'text/markdown; charset=utf-8' } });
};
