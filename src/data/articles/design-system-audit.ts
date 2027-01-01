/**
 * /design-system-audit: the free audit on a page of its own (Goran, 1 Jan). Buyers search for help with "inconsistent UI"
 * and "messy libraries", so the page uses those words. Scope and time come from packages.ts, the pillars from
 * lib/ai-ready.ts, and the QBench figures from case-studies.ts.
 */
import type { Article } from '../article-types';
import { founder } from '../people';
import { packages, packageHref, type Package } from '../packages';

const pkg = (id: Package['id']) => packages.find((p) => p.id === id)!;
const audit = pkg('free-audit');
const sprint = pkg('ai-ready-sprint');
const partner = pkg('systems-partner');

export const auditPage = {
  slug: 'design-system-audit',
  name: 'Free design system audit',
  h1: 'Free design system audit',
  lede: `For inconsistent UI and messy libraries. Send your Figma file and in ${audit.time} you know what to fix first.`,
  metaTitle: 'Free Design System Audit for Messy or Inconsistent UI · Nicey',
  metaDescription: `Inconsistent UI or a messy Figma library? Get a free design system audit: a score, the top findings with examples and what to fix first, in ${audit.time}.`,
};

export const auditFaq = [
  { q: 'Is the audit really free?', a: 'Yes. There is nothing to pay, and the report is yours whether or not you work with us after.' },
  { q: 'What do you need from us?', a: 'Your Figma file. Repo access is optional. With it, we also check your tokens against the code.' },
  { q: 'Will you change anything in our file?', a: 'No. We only read it.' },
  { q: 'We have a library, but nobody trusts it. Is that a good fit?', a: 'Yes. The audit shows which parts hold up, which are duplicates and which to replace.' },
  { q: 'Can we fix the findings ourselves?', a: 'Yes. Every finding comes with an example, and the list is in the order we would fix it.' },
];

export const auditArticle: Article = {
  id: 'guide',
  caption: 'Guide',
  title: auditPage.h1,
  lede: auditPage.lede,
  updated: '2027-01-01',
  author: founder.name,
  about: ['Design system audit', 'UI consistency', 'Figma library cleanup', 'Design systems'],
  sections: [
    {
      id: 'do-you-need-an-audit',
      title: 'When do you need a design system audit?',
      answer: 'You need an audit when your product ships fast but the UI looks different from one feature to the next, and nobody can say which version is right.',
      blocks: [
        { p: 'The usual signs:' },
        {
          list: [
            'The same button or input exists in several versions.',
            'The Figma library is messy, so people copy from old screens instead.',
            'Figma and the live product do not match.',
            'Coding agents build screens that need cleanup every time.',
          ],
        },
      ],
    },
    {
      id: 'what-we-check',
      title: 'What does the audit check?',
      answer: 'We check five things, from how values are set in Figma to whether the code still matches. Each one gets a score, a count and examples from your own file.',
      blocks: [
        {
          table: {
            head: ['We check', 'What a mess looks like'],
            rows: [
              ['<strong>Figma inspect</strong>', 'Colors, spacing and shadows typed in by hand'],
              ['<strong>Agentic readiness</strong>', 'Components with no description, so people and agents guess'],
              ['<strong>Conventions</strong>', 'Variables with no code name, or two that share one'],
              ['<strong>Component API</strong>', 'Different names for the same size or state, and missing focus states'],
              ['<strong>Zero drift</strong>', 'Code that no longer matches Figma. Needs repo access'],
            ],
          },
        },
        { p: 'In the QBench library, components depended on 11 outside libraries through 1,071 references. After the cleanup there were none. <a href="/work/qbench-design-system">See the QBench case study</a>.' },
      ],
    },
    {
      id: 'after-the-audit',
      title: 'What happens after the audit?',
      answer: 'We go through the report with you on a call, and then you choose. You can fix it yourselves, or we can build the system with you.',
      blocks: [
        {
          list: [
            '<strong>Fix it yourselves.</strong> Start at the top of the list and work down.',
            `<strong>Build it with us.</strong> The <a href="${packageHref(sprint.id)}">${sprint.name}</a> is ${sprint.priceLabel} for ${sprint.time}. You get one system in Figma and in code.`,
            `<strong>Keep us on.</strong> <a href="${packageHref(partner.id)}">${partner.name}</a> is ${partner.priceLabel} per ${partner.per}, once the system is in place.`,
          ],
        },
      ],
    },
    {
      id: 'maintain-it-yourselves',
      title: 'Can our team maintain the system without an agency?',
      answer: 'Yes. A good design system is one your own team can run. We hand over the docs, the rules and a review routine, and monthly support is optional.',
      blocks: [
        { p: 'Before you hire anyone, ask who can add a component after they leave. If the answer is only them, keep looking. See <a href="/design-system-cost">what a design system costs</a> and what should be included.' },
      ],
    },
    {
      id: 'tool-or-audit',
      title: 'Should you use a tool or hire someone to audit?',
      answer: 'Use a tool to count problems. Ask a person to decide which ones matter and what to merge.',
      blocks: [
        { p: 'You can start with both for free. Run our <a href="/ai-ready.md">self-check</a> with your own coding agent, then send us the file if you want a second opinion.' },
      ],
    },
  ],
};
