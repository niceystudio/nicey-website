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
const partner = pkg('embedded-partner');

export const auditPage = {
  slug: 'design-system-audit',
  name: 'Free design system audit',
  h1: 'Free design system audit',
  lede: `For inconsistent UI and messy libraries. Send your Figma file and in ${audit.time} you know what to fix first.`,
  metaTitle: 'Free Design System Audit for Messy or Inconsistent UI · Nicey',
  metaDescription: `Inconsistent UI or a messy Figma library? Get a free design system audit: a score, the top findings with examples and what to fix first, in ${audit.time}.`,
};

/** right under the headline, so people and AI tools get the answer before the example */
export const auditDefinition = {
  heading: 'What is a design system audit?',
  text: `A design system audit checks whether your components, tokens and docs still match what your team ships. You get a score, the problems with examples, and the order to fix them in. Ours is free, takes ${audit.time} and needs only your Figma file. With repo access, we also compare Figma with the code.`,
};

/** the five pillars of lib/ai-ready.ts in plain words, for people to tick off themselves */
export const auditChecklist = {
  heading: 'Design system audit checklist',
  text: 'Check your own system first. Copy the list into Notion, Linear or GitHub.',
  groups: [
    { name: 'Figma inspect', items: ['Colors, spacing and radius use variables or styles, not typed values', 'Shadows use shared styles', 'No detached components in your design files'] },
    { name: 'Agentic readiness', items: ['Each component says what it is for and when to use it', 'Components use tokens named by purpose, not by color', 'Icon and action slots are properties, not hidden layers'] },
    { name: 'Conventions', items: ['Each variable has a code name, and no two share one', 'Variables only show up where they can be used'] },
    { name: 'Component API', items: ['Sizes and states have the same names on every component', 'Buttons, inputs and tabs have focus and pressed states', 'No two components do the same job'] },
    { name: 'Zero drift', items: ['Tokens in code match the variables in Figma', 'No raw colors or one-off shadows in code', 'Screens in code use the shared components, not one-off versions'] },
  ],
};

export const auditChecklistMarkdown = [
  `# ${auditChecklist.heading}`,
  ...auditChecklist.groups.flatMap((g) => ['', `## ${g.name}`, '', ...g.items.map((i) => `- [ ] ${i}`)]),
  '',
].join('\n');

export const auditFaq = [
  { q: 'Is the audit really free?', a: 'Yes. There is nothing to pay, and the report is yours whether or not you work with us after.' },
  { q: 'Figma can audit my file. Why ask you?', a: 'Use it. It is good at finding raw values and detached components. We tell you which problems matter, what to merge and what to fix first. With repo access, we also check if the code still matches.' },
  { q: 'What do you need from us?', a: 'Your Figma file. Repo access is optional. With it, we also check your tokens against the code.' },
  { q: 'Will you change anything in our file?', a: 'No. We only read it.' },
  { q: 'We have a library, but nobody trusts it. Is that a good fit?', a: 'Yes. The audit shows which parts hold up, which are duplicates and which to replace.' },
  { q: 'How often should we audit?', a: 'Once before a big change, such as a redesign or a new product. After that, a short check every quarter is enough for most teams.' },
  { q: 'What is the difference from a UX audit?', a: 'A UX audit looks at whether people can use the product. A design system audit looks at the parts the product is built from.' },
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
        { p: 'In the QBench library, components depended on files outside the system, so a change in one could quietly break another. After the cleanup, everything lives in one library. <a href="/work/qbench-design-system">See the QBench case study</a>.' },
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
            `<strong>Build it with us.</strong> <a href="${packageHref(sprint.id)}">${sprint.name}</a> is a project: ${sprint.priceLabel}, ${sprint.time}. You get one system in Figma and in code.`,
            `<strong>Keep us on.</strong> <a href="${packageHref(partner.id)}">${partner.name}</a> is ${partner.priceLabel} per ${partner.per} and works on whatever you need next.`,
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
        { p: 'You can start for free. Use the <a href="#checklist">checklist below</a>, or run our <a href="/ai-ready.md">self-check</a> with your own coding agent, then send us the file if you want a second opinion.' },
      ],
    },
  ],
};
