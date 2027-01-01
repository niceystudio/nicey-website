/**
 * /design-system-cost: what a design system costs (Goran, 29 Dec). It answers the question buyers type into search and
 * AI tools. Nicey's own prices only, no other sellers (Goran, 29 Dec), and they come from packages.ts so they never drift.
 * The project (sprint below) covers primitive and core components; the exact number is not decided, so the page says it is agreed after the audit.
 */
import type { Article } from '../article-types';
import { founder } from '../people';
import { packages, packageHref, type Package } from '../packages';

const pkg = (id: Package['id']) => packages.find((p) => p.id === id)!;
const audit = pkg('free-audit');
const sprint = pkg('ai-ready-sprint');
const partner = pkg('embedded-partner');
const row = (p: Package, get: string) => [
  `<a href="${packageHref(p.id)}">${p.name}</a>`,
  p.per ? `${p.priceLabel} per ${p.per}` : `${p.priceLabel}, ${p.time}`,
  get,
];

export const costPage = {
  slug: 'design-system-cost',
  name: 'Design system cost',
  h1: 'What a design system costs',
  lede: `Our price is fixed: ${sprint.priceLabel} for ${sprint.time}. The audit before it is free.`,
  metaTitle: 'How much does a design system cost? · Nicey Studio',
  metaDescription: `A design system for one product costs ${sprint.priceLabel} with Nicey, fixed, in ${sprint.time}. See what is included, what changes the price and when to wait.`,
};

export const costFaq = [
  { q: 'Can we keep our existing library?', a: 'Yes, and we usually do. We keep what holds up and fold the rest into one system.' },
  { q: 'Which components are included?', a: 'The primitive and core components your product is built from. We agree the exact list after the free audit, before you commit.' },
  { q: 'What does it cost to maintain?', a: `Your team can run it with the docs and routine we hand over. If you want us to stay on, Embedded partner is ${partner.priceLabel} per month.` },
  { q: 'Do we have to stop shipping?', a: 'No. We move the product over in slices, so your team keeps shipping.' },
];

export const costArticle: Article = {
  id: 'guide',
  caption: 'Guide',
  title: costPage.h1,
  lede: costPage.lede,
  updated: '2026-12-29',
  author: founder.name,
  about: ['Design system cost', 'Design system pricing', 'Design systems', 'AI-ready design systems'],
  sections: [
    {
      id: 'how-much-does-a-design-system-cost',
      title: 'How much does a design system cost?',
      answer: `With Nicey, a design system for one product costs ${sprint.priceLabel} and takes ${sprint.time}. The price is fixed before work starts. The audit that comes first is free, and ${partner.name}, our team inside yours, is ${partner.priceLabel} per month if you want us to stay.`,
      blocks: [
        {
          table: {
            head: ['Package', 'Price and time', 'What you get'],
            rows: [
              row(audit, 'A score per pillar, the top findings and what to fix first'),
              row(sprint, 'Tokens, primitive and core components in Figma and in code, docs and agent rules'),
              row(partner, 'Our team inside yours: the system, product design or both'),
            ],
          },
        },
        { p: 'The project is paid in two parts, at the start and at handover. See <a href="/packages">what each package includes</a>, and what it does not.' },
      ],
    },
    {
      id: 'what-changes-the-price',
      title: 'What makes a design system cost more?',
      answer: 'The price follows two things: how far the product has drifted, and how many places the system has to work.',
      blocks: [
        {
          list: [
            '<strong>Figma only, or Figma and code.</strong> A system that also lives in code takes more work. It is also the part your engineers use.',
            '<strong>Number of components.</strong> A product full of tables, forms and workflows needs more than a simple app.',
            '<strong>Themes and brands.</strong> Dark mode, a second brand or a white label adds decisions to the whole token model.',
            '<strong>Platforms.</strong> Web and mobile share the same decisions, but the components are built for each.',
            '<strong>A live product.</strong> Old screens have to move over while the team keeps shipping.',
            '<strong>Coding agents.</strong> Agents need written rules, clear descriptions and checks, not only components.',
          ],
        },
      ],
    },
    {
      id: 'what-should-be-included',
      title: 'What should you get for the money?',
      answer: 'You should get a system your team can use on the day it is handed over, in Figma and in code.',
      blocks: [
        { p: 'Whoever you hire, check that the quote includes:' },
        {
          ordered: true,
          list: [
            'Tokens with names your engineers can type.',
            'Components in Figma and in code, with every state.',
            'Docs that say when to use each part, and when not to.',
            'One real screen of your product, built with the system.',
            'A plan for who looks after it next.',
          ],
        },
        { callout: 'If the quote only covers a Figma file, plan a second budget for code.' },
      ],
    },
    {
      id: 'when-to-wait',
      title: 'When is a design system not worth it yet?',
      answer: 'Wait if you are still finding out whether people want the product. A few tokens and a ready-made component library are enough while the main screens still change every week.',
      blocks: [
        { p: 'It starts to pay off when:' },
        {
          list: [
            'several people build screens at the same time',
            'the same button exists in many versions',
            'your coding agents keep producing UI that needs cleanup',
          ],
        },
      ],
    },
    {
      id: 'how-to-get-an-exact-price',
      title: 'How do you get an exact price?',
      answer: `Start with an audit. It shows how far the product has drifted, what can stay and what to fix first. Ours is free, takes ${audit.time} and only needs your Figma file.`,
      blocks: [
        { p: 'If your product is bigger than the project, we quote a fixed price for your scope before you commit. You can also <a href="/ai-ready.md">run the self-check</a> with your own coding agent first.' },
      ],
    },
  ],
};
