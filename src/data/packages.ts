/**
 * The packages: fixed scope, fixed time, fixed price (Goran, 19 Dec). Prices and scope live here and nowhere else.
 * Rendered by src/directions/a/PackagesBodyA.astro on /packages (and its Markdown twin), the homepage band
 * (PackagesBandA) and the links from the service pages.
 *
 * `includes` points at offers in src/data/service-pages.ts, so a package reuses that offer's "You get" lines instead
 * of rewriting them (`pick` keeps only some lines, by index). `extra` holds scope lines from the brief that no offer
 * covers yet. Proof comes from src/data/case-studies.ts; a package with no proof yet shows a MediaSlot that names the
 * asset we need. Nothing here is invented: open facts stay as [bracketed gaps].
 *
 * This file imports nothing from service-pages.ts (that file imports the names and links from here).
 */
import type { MediaSpec } from './article-types';

export type PackageId = 'free-audit' | 'agent-ready-sprint' | 'ai-feature' | 'systems-partner';

export interface Price {
  /** whole US dollars; 0 is free */
  amount: number;
  currency: 'USD';
  /** "From $24,000": the floor, fixed per client before work starts */
  from?: boolean;
  per?: 'month';
}

export interface Package {
  id: PackageId;
  /** the one name used everywhere */
  name: string;
  /** who it's for */
  forWho: string;
  /** what the client has at the end, in one line */
  outcome: string;
  /** the answer that opens the package's H2: stands on its own when quoted */
  answer: string;
  /** e.g. '6 weeks', 'Monthly' */
  time: string;
  price: Price;
  /** offers from service-pages.ts this package delivers; `pick` = indexes of their youGet lines to keep */
  includes: { page: 'design-systems' | 'product-design'; offer: string; pick?: number[] }[];
  /** scope lines from the brief that no offer covers */
  extra?: string[];
  notIncluded: string[];
  timeline: { when: string; what: string }[];
  proof: { value: string; caption: string; href: string; source: string }[];
  /** what to make when a package has no proof yet (MediaSlot: dev and preview only) */
  proofNeeded?: MediaSpec;
  cta: { href: 'bookCall' | 'startAudit'; label: string };
}

const usd = (n: number) => `$${n.toLocaleString('en-US')}`;

/** "Free", "From $24,000", "From $6,000 / month" */
export function priceLabel(p: Price): string {
  if (p.amount === 0) return 'Free';
  return `${p.from ? 'From ' : ''}${usd(p.amount)}${p.per ? ` / ${p.per}` : ''}`;
}

export const packageHref = (id: PackageId) => `/packages#${id}`;

export const packages: Package[] = [
  {
    id: 'free-audit',
    name: 'Free audit',
    forWho: 'Anyone with a Figma file who wants to know where their system stands.',
    outcome: 'You know where your system drifts, and what to fix first.',
    answer: 'The Free audit takes one week and costs nothing. You send your Figma file and get a score per pillar, the top findings and what to fix first.',
    time: '1 week',
    price: { amount: 0, currency: 'USD' },
    includes: [{ page: 'design-systems', offer: 'free-audit-to-start' }],
    notIncluded: [
      'Changes to your file. The audit is read-only.',
      'Fixing what it finds. That is the Agent ready sprint.',
    ],
    timeline: [
      { when: 'Week 1', what: 'Share your Figma file' },
      { when: 'Week 1', what: 'Get the report' },
      { when: 'Week 1', what: 'Talk it through on a call' },
    ],
    proof: [
      { value: '53', caption: 'tokens drifted between the Figma file and the repo.', href: '/work/everbreed', source: 'Everbreed' },
    ],
    cta: { href: 'startAudit', label: 'Get a free audit' },
  },
  {
    id: 'agent-ready-sprint',
    name: 'Agent ready sprint',
    forWho: 'SaaS teams with years of UI drift that want coding agents to build on the system.',
    outcome: 'Your coding agents ship UI that passes review on the first try.',
    answer: 'The Agent ready sprint takes six weeks and starts at $24,000. You end with one design system in Figma and code, docs your agents read, and agents set up to build on it.',
    time: '6 weeks',
    price: { amount: 24000, currency: 'USD', from: true },
    includes: [
      { page: 'design-systems', offer: 'audit-and-consolidation' },
      { page: 'design-systems', offer: 'token-architecture-and-theming' },
      { page: 'design-systems', offer: 'component-library-figma-to-code' },
      { page: 'design-systems', offer: 'ai-ready-documentation' },
    ],
    extra: ['An agent setup: Claude Code skills, MCP and rules'],
    notIncluded: [
      'New product screens beyond the pilot surface. That is product design.',
      'Upkeep after week 6. That is the Systems partner package.',
    ],
    timeline: [
      { when: 'Week 1', what: 'Drift map and audit: a score per pillar and the plan' },
      { when: 'Week 2', what: 'Token architecture: one model for light, dark and brand' },
      { when: 'Weeks 3–4', what: 'Core components, built in Figma and in code' },
      { when: 'Week 5', what: 'AI-ready docs and the agent setup' },
      { when: 'Week 6', what: 'Proof: a real surface built through the system, and the before and after report' },
    ],
    proof: [
      { value: '1,071 → 0', caption: 'references to outside libraries, repointed to the system.', href: '/work/qbench-design-system', source: 'QBench' },
      { value: '243', caption: 'components the agent may use, all from the published library.', href: '/work/qbench-design-system', source: 'QBench' },
      { value: '0 issues', caption: 'on the test screen, Log Grooming 01, at the first check.', href: '/work/everbreed', source: 'Everbreed' },
    ],
    proofNeeded: {
      kind: 'screen',
      ratio: '16 / 9',
      note: 'Clerky before and after: the same screen asked of a coding agent without the system, then with it. Agent output side by side, with the review result under each.',
    },
    cta: { href: 'bookCall', label: 'Book a call' },
  },
  {
    id: 'ai-feature',
    name: 'AI feature, designed and shipped',
    forWho: 'Founders and product teams adding an AI feature.',
    outcome: 'One AI feature live in your product, with the controls people need to trust it.',
    answer: 'AI feature, designed and shipped takes three weeks and starts at $15,000. We frame, design and build one AI feature in code on your system, with the oversight UI around it.',
    time: '3 weeks',
    price: { amount: 15000, currency: 'USD', from: true },
    includes: [
      { page: 'product-design', offer: 'design-engineering' },
      { page: 'product-design', offer: 'ai-workflows-in-delivery', pick: [2] },
    ],
    extra: ['Oversight UI: approvals, run history and review states'],
    notIncluded: [
      'More than one feature. Each feature is its own package.',
      'The model, prompts and backend. We design and build the UI on your existing AI service.',
      'A full design system. If you need one, start with the Agent ready sprint.',
    ],
    timeline: [
      { when: 'Week 1', what: 'Frame the job and explore directions with real components' },
      { when: 'Week 2', what: 'Prototype on real data and test with users' },
      { when: 'Week 3', what: 'Build in your stack, oversight UI included, and hand over' },
    ],
    proof: [],
    proofNeeded: {
      kind: 'screen',
      ratio: '16 / 10',
      note: 'A shipped AI feature with its oversight UI: a run waiting for approval, the run history, and a review state. From a client project we can name, or our own product.',
    },
    cta: { href: 'bookCall', label: 'Book a call' },
  },
  {
    id: 'systems-partner',
    name: 'Systems partner',
    forWho: 'Teams after a sprint that want the system kept current.',
    outcome: 'Your system stays on track every month, without hiring a systems team.',
    answer: 'Systems partner is a monthly retainer from $6,000 a month. You get a fixed output each month, named up front, not hours.',
    time: 'Monthly',
    price: { amount: 6000, currency: 'USD', from: true, per: 'month' },
    includes: [{ page: 'design-systems', offer: 'systems-partner-monthly' }],
    extra: ['[Number] new components or patterns a month'],
    notIncluded: ['A new system from scratch. That is the Agent ready sprint.'],
    timeline: [
      { when: 'Start of the month', what: 'Drift review with the audit numbers' },
      { when: 'During the month', what: 'New components and patterns, through one contribution path' },
      { when: 'End of the month', what: 'Release notes and updated context files for your agents' },
    ],
    proof: [],
    proofNeeded: {
      kind: 'diagram',
      ratio: '16 / 9',
      note: 'A partner client’s drift numbers month by month: the audit score over several months, with what shipped each month.',
    },
    cta: { href: 'bookCall', label: 'Book a call' },
  },
];

export const getPackage = (id: PackageId): Package => packages.find((p) => p.id === id)!;

/** /packages: the page's own copy (hero, compare, pricing, FAQ) */
export const packagesPage = {
  metaTitle: 'Design system packages: fixed scope and price · Nicey',
  metaDescription:
    'Fixed design system packages with a set scope, timeline and price: a free audit, a 6-week Agent ready sprint, an AI feature in 3 weeks, and a monthly Systems partner.',
  caption: 'Packages',
  h1: ['Fixed scope.', 'Fixed price.', 'Fixed date.'],
  lede: 'Four packages, each with a set scope, timeline and price. We price the outcome, not the hours. Most teams start with the free audit.',
  list: {
    caption: 'Choose',
    heading: 'Four packages.',
    answer: 'Start with the free audit. Then pick a six-week sprint, a three-week AI feature or a monthly partnership. Each one has a set scope, timeline and price.',
  },
  compare: {
    caption: 'Compare',
    heading: 'Side by side.',
    answer: 'The audit is free and shows what to fix. The sprint fixes it, the AI feature package ships one feature on top, and the partnership keeps it current.',
  },
  pricing: {
    caption: 'Pricing',
    heading: 'How fixed pricing works.',
    answer: 'You get one price for one scope, agreed before we start. It does not change unless you change the scope.',
    points: [
      { name: 'Fixed scope', text: 'The scope is written down before we start. The price covers that scope and the date it ships.' },
      { name: 'Change requests, priced up front', text: 'If you want something new mid-project, we price it before we do it. You decide, then we start.' },
      { name: 'Paid in two parts', text: 'One part at the start, one at handover. Systems partner is billed monthly.' },
    ],
  },
  faq: {
    heading: 'Questions about packages',
    answer: 'Short answers on prices, scope and what happens after a package ends.',
    items: [
      {
        q: 'Why fixed prices and not hours?',
        a: 'Coding agents are part of how we deliver, so our cost per project keeps dropping. Billing hours would punish speed. We price the outcome, so you know the cost before we start.',
      },
      {
        q: 'What does “from” mean?',
        a: 'It is the starting price. The free audit shows the size of your system, and we fix the price for your scope before any work starts.',
      },
      {
        q: 'Do we have to start with the free audit?',
        a: 'No, but most teams do. It is read-only, takes a week, and tells us both which package fits.',
      },
      {
        q: 'What happens if we need something outside the scope?',
        a: 'We write it up as a change request with its own price. Nothing extra is built or billed until you say yes.',
      },
      {
        q: 'What happens after the Agent ready sprint?',
        a: 'Your team owns the system, with the docs and the agent setup we leave behind. Or we stay on as your Systems partner.',
      },
    ],
  },
};
