/** The site index for agents, served at /llms.txt. (The homepage's machine view shows /index.md.) */
import { links } from '../data/links';
import { publishedCaseStudies, caseHref } from '../data/case-studies';

export function siteMarkdown(base: URL): string {
  const abs = (p: string) => new URL(p, base).href;
  return [
    '# Nicey Studio',
    '',
    '> An AI design systems agency for B2B products. We build design systems that people and AI agents read the same way. You can start with a free, read-only audit of your Figma file.',
    '',
    `Everything below in one file: [llms-full.txt](${abs('/llms-full.txt')})`,
    '',
    '## Case studies',
    '',
    ...publishedCaseStudies.map((c) => `- [${c.linkName}](${abs(`${caseHref(c.slug)}.md`)}): ${c.statement}`),
    '',
    '## Studio',
    '',
    `- [Home](${abs('/index.md')}): the homepage as Markdown: services, how we work, work, FAQ, and a guide to working with a design systems agency`,
    `- [Design systems](${abs('/design-systems.md')}): audit and consolidation, token architecture and theming, component library from Figma to code, AI-ready documentation, Embedded partner by the month; with a field guide to design systems for people and agents`,
    `- [Product design](${abs('/product-design.md')}): product and UX design, design engineering, AI workflows in delivery, Embedded partner by the month; with a guide to product design with AI in the loop`,
    `- [Packages](${abs('/packages.md')}): a free audit, then projects with a fixed scope, price and timeline (Fix your AI-built app, Build your design system, Ship an AI feature), then Embedded partner by the month`,
    `- [Fix your AI-built app](${abs('/fix-ai-built-app.md')}): for apps built with AI that work but look generic or inconsistent; main screens, primitive components and agent rules in your code, fixed price`,
    `- [Modernize your legacy UI](${abs('/modernize-legacy-ui.md')}): for legacy products whose teams now ship with AI; one design system under old and new screens, without a full rewrite`,
    `- [Regulated software design](${abs('/regulated-software-design.md')}): product design for regulated B2B software such as lab systems; e-signatures, approvals, required fields and change history`,
    `- [Design system cost](${abs('/design-system-cost.md')}): what a design system costs, what changes the price, what a quote should include and when to wait`,
    `- [Free audit](${abs('/design-system-audit.md')}): share your Figma file; get a score per pillar, the top findings, and what to fix first`,
    `- [Book a call](${links.bookCall}), or write to ${links.email}`,
    '',
    '## Design system',
    '',
    `- [Design system](${abs('/brand.md')}): rules, components and every token the site is built from`,
    `- [Tokens](${abs('/tokens.json')}): the tokens as W3C design-tokens JSON`,
    '',
  ].join('\n');
}
