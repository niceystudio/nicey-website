/**
 * /packages as an agent reads it: PackagesBodyA rendered and turned into Markdown, so the twin holds the same
 * packages and prices as the page. Served at /packages.md.
 */
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import PackagesBodyA from '../directions/a/PackagesBodyA.astro';
import { packagesPage } from '../data/packages';
import { htmlToMarkdown } from './html-markdown';

export async function packagesMarkdown(base: URL): Promise<string> {
  const container = await AstroContainer.create();
  const body = htmlToMarkdown(await container.renderToString(PackagesBodyA), base);
  return [
    '---',
    `title: ${packagesPage.metaTitle}`,
    'studio: Nicey',
    `url: ${new URL('/packages', base).href}`,
    '---',
    '',
    body,
    '',
  ].join('\n');
}
