/**
 * What we sell, in three steps (Goran, 1 Jan): a free audit, then a project with a fixed price, then Embedded partner
 * by the month: our team inside the client's, one price, and they decide what we work on. It needs nothing first. New work becomes another project, not another step. The ids are in public links, so they stay when a
 * name changes: 'ai-ready-sprint' is Build your design system.
 *
 * The projects: fixed scope, fixed price, fixed date (Goran, 21 Dec). Prices and scope live here only; /packages,
 * its Markdown twin, the homepage band and the JSON-LD all read this file.
 * Prices confirmed by Goran, 23 Dec 2026; the AI-built app fix on 1 Jan 2027. Proof comes from case-studies.ts only.
 */
import { links } from './links';

export interface Package {
  id: 'free-audit' | 'ai-built-app' | 'ai-ready-sprint' | 'ai-feature' | 'embedded-partner';
  name: string;
  step: 'start' | 'project' | 'partner';
  /** the problem in the client's words: the row on /packages opens with it */
  problem: string;
  /** the pages that say more about it */
  pages: { label: string; href: string }[];
  /** what the client has at the end, one line */
  outcome: string;
  for: string;
  /** shown big; `price` is the number for JSON-LD (USD), null when free */
  priceLabel: string;
  price: number | null;
  per?: 'month';
  time: string;
  payment: string;
  needsFirst: string;
  includes: string[];
  notIncluded: string[];
  timeline?: { when: string; what: string }[];
  /** links to the matching offers on the service pages */
  offers: { label: string; href: string }[];
  proof?: { value: string; caption: string; href: string; source: string };
  /** no proof yet: the asset we need */
  proofNeeded?: string;
  cta: { label: string; href: string; external?: boolean };
}

const call = { label: 'Book a call', href: links.bookCall, external: true };

export const packages: Package[] = [
  {
    id: 'free-audit',
    name: 'Free audit',
    step: 'start',
    problem: 'We don’t know what to fix first',
    pages: [{ label: 'What the audit checks', href: links.auditPage }],
    outcome: 'You know what drifted and what to fix first.',
    for: 'Any team with a Figma file.',
    priceLabel: 'Free',
    price: null,
    time: '1 week',
    payment: 'None',
    needsFirst: 'A Figma file',
    includes: ['A score per pillar', 'Top findings, with examples', 'What to fix first, plus a call'],
    notIncluded: ['Changes to your file. We only read it.'],
    offers: [{ label: 'What the audit checks', href: links.auditPage }],
    cta: { label: 'Get a free audit', href: links.startAudit, external: true },
  },
  {
    id: 'ai-built-app',
    name: 'Fix your AI-built app',
    step: 'project',
    problem: 'Our AI-built app looks generic',
    pages: [{ label: 'See what we fix', href: links.fixAppPage }],
    outcome: 'Your app looks like a real product, and the next screen your agent builds fits in.',
    for: 'Founders with a working app built with AI.',
    priceLabel: '$9,000',
    price: 9000,
    time: '4 weeks',
    payment: 'Two parts: at the start and at handover',
    needsFirst: 'The app and its code. No Figma file needed.',
    includes: [
      'A review of the whole app',
      'Color, type and spacing set up once, in code',
      'A small set of primitive components',
      'Your main screens redesigned and rebuilt',
      'Written rules for your coding agent',
    ],
    notIncluded: ['New features, backend or security work', 'A full design system (that is its own project)'],
    timeline: [
      { when: 'Week 1', what: 'Review the app. Agree the look and the main screens.' },
      { when: 'Week 2', what: 'Color, type, spacing and primitive components in your code.' },
      { when: 'Week 3', what: 'Main screens redesigned and rebuilt.' },
      { when: 'Week 4', what: 'Empty, loading and error states. Agent rules. Handover.' },
    ],
    offers: [{ label: 'See what we fix', href: links.fixAppPage }],
    proofNeeded: 'A before and after of one real AI-built app.',
    cta: call,
  },
  {
    id: 'ai-ready-sprint',
    name: 'Build your design system',
    step: 'project',
    problem: 'Every screen in our product looks different',
    pages: [{ label: 'For legacy products', href: links.legacyPage }],
    outcome: 'Your team and its coding agents build on one system, in Figma and in code.',
    for: 'SaaS teams with years of UI drift.',
    priceLabel: '$24,000',
    price: 24000,
    time: '6 weeks',
    payment: 'Two parts: at the start and at handover',
    needsFirst: 'The free audit',
    includes: [
      'Audit and consolidation',
      'Token architecture and theming',
      'Core components, Figma to code',
      'AI-ready docs and agent setup',
    ],
    notIncluded: ['A full product redesign', 'Support after handover (that is Embedded partner)'],
    timeline: [
      { when: 'Week 1', what: 'Drift map and full audit. Pick the pilot screen.' },
      { when: 'Week 2', what: 'Token model: light, dark and brand.' },
      { when: 'Weeks 3 to 4', what: 'Core components in Figma and in code.' },
      { when: 'Week 5', what: 'AI-ready docs, agent rules and checks.' },
      { when: 'Week 6', what: 'Pilot screen built on the system. Handover.' },
    ],
    offers: [
      { label: 'For legacy products', href: links.legacyPage },
      { label: 'Audit and consolidation', href: '/design-systems#audit-and-consolidation' },
      { label: 'Token architecture', href: '/design-systems#token-architecture-and-theming' },
      { label: 'Component library', href: '/design-systems#component-library-figma-to-code' },
      { label: 'AI-ready documentation', href: '/design-systems#ai-ready-documentation' },
    ],
    proof: { value: 'No stop in shipping', caption: 'The product kept shipping while its system was rebuilt.', href: '/work/qbench-design-system', source: 'QBench' },
    cta: call,
  },
  {
    id: 'ai-feature',
    name: 'Ship an AI feature',
    step: 'project',
    problem: 'We are adding AI to our product',
    pages: [{ label: 'How we design with AI', href: '/product-design#ai-workflows-in-delivery' }],
    outcome: 'One AI feature, designed and shipped in your code, with the controls people need to trust it.',
    for: 'Teams adding AI to their product.',
    priceLabel: '$15,000',
    price: 15000,
    time: '3 weeks',
    payment: 'Two parts: at the start and at handover',
    needsFirst: 'A design system',
    includes: ['Framing and flows', 'Design and prototype in code', 'Approvals, run history and review states'],
    notIncluded: ['Model or backend AI work', 'A design system build (that is its own project)'],
    timeline: [
      { when: 'Week 1', what: 'Frame the job and the limits. Map the flows.' },
      { when: 'Week 2', what: 'Design and prototype in code on real data.' },
      { when: 'Week 3', what: 'Build it with the review controls. Handover.' },
    ],
    offers: [
      { label: 'AI workflows in delivery', href: '/product-design#ai-workflows-in-delivery' },
      { label: 'Design engineering', href: '/product-design#design-engineering' },
    ],
    proofNeeded: 'An AI feature we shipped, with the approval step on screen.',
    cta: call,
  },
  {
    id: 'embedded-partner',
    name: 'Embedded partner',
    step: 'partner',
    problem: 'We need design help every month',
    pages: [
      { label: 'For design systems', href: '/design-systems#embedded-partner' },
      { label: 'For product design', href: '/product-design#embedded-partner' },
    ],
    outcome: 'Our team works inside yours. Design system, product design or both: you decide.',
    for: 'Teams that want design help every month.',
    priceLabel: '$6,000',
    price: 6000,
    per: 'month',
    time: 'Monthly',
    payment: 'Monthly, in advance',
    needsFirst: 'Nothing. You can start here.',
    includes: [
      'Our team, in your tools and your repo',
      'Design systems: components, tokens, docs and drift reviews',
      'Product design: flows, screens and prototypes in your code',
      'You set the priorities, and can change them as you go',
    ],
    notIncluded: ['A fixed scope with an end date (that is a project)'],
    offers: [{ label: 'Embedded partner for design systems', href: '/design-systems#embedded-partner' }],
    proofNeeded: 'A monthly drift review chart from a real client.',
    cta: call,
  },
];

/** not a package: the price depends on the workflow. It has a row on /packages, between the projects and the partner */
export const regulatedWork = {
  id: 'regulated-software',
  name: 'Regulated software design',
  step: 'project' as const,
  problem: 'Our workflows have approvals and signatures',
  outcome: 'People can sign, approve and finish their work, and every screen follows the same rules.',
  priceLabel: 'Fixed quote',
  time: 'After a call',
  pages: [{ label: 'For regulated software', href: links.regulatedPage }],
};

export const packageHref = (id: Package['id']) => `/packages#${id}`;

export const pricingRules = {
  heading: 'How fixed pricing works',
  answer: 'The price is set before work starts and does not change. If you want more, we price the change before we do it.',
  items: [
    'The scope is written down on day one, including what is not in it.',
    'Change requests get a price before any work on them.',
    'Every project is paid in two parts: at the start and at handover.',
    'Embedded partner is billed monthly, in advance.',
  ],
};

export const packageFaq = [
  { q: 'Why fixed prices and not a day rate?', a: 'You pay for the result, not the hours. You know the cost before you start, and the risk of it taking longer is ours.' },
  { q: 'What if our product is bigger than a package?', a: 'The free audit shows the real size. If it is bigger, we quote a fixed price for your scope before you commit.' },
  { q: 'We built our app with AI. Where do we start?', a: 'With Fix your AI-built app. We work from the live app and its code, so you do not need a Figma file or an audit first.' },
  { q: 'Can we use our existing library?', a: 'Yes, and we usually do. We keep what holds up and fold the rest into one system.' },
  { q: 'What happens after a project?', a: 'Your team runs it with the docs and routine we hand over. Or we stay on as your Embedded partner.' },
];
