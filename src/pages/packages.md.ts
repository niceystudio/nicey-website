import type { APIRoute } from 'astro';
import { packagesMarkdown } from '../lib/packages-markdown';

/** /packages as Markdown, for agents. */
export const GET: APIRoute = async ({ site }) =>
  new Response(await packagesMarkdown(site!), {
    headers: { 'Content-Type': 'text/markdown; charset=utf-8' },
  });
