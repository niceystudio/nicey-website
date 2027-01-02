/**
 * The two service pages: /design-systems and /product-design (Goran, 26 Nov). Each takes the homepage card's
 * included/ tree and gives every line its own section, then work, steps, FAQ, the call band and the article.
 * Rendered by src/directions/a/ServiceBodyA.astro; the Markdown twins render the same component.
 *
 * Pictures are real screens from the case studies; most parts have none on purpose. Figures come from the case studies
 * in src/data/case-studies.ts; nothing here is invented.
 */
import type { Article } from './article-types';
import { designSystemsArticle } from './articles/design-systems';
import { productDesignArticle } from './articles/product-design';
import type { Tint } from '../lib/light-field';
import { steps as zeroDriftSteps } from './zero-drift';

export interface Picture {
  src: string;
  alt: string;
  width: number;
  height: number;
  /** first frame, when src is a phone clip */
  poster?: string;
}

export interface Offer {
  id: string;
  /** the line from the homepage card's included/ tree */
  name: string;
  headline: string;
  lede: string;
  /** removed 21 Dec (Goran): one line per offer, the depth lives in the article */
  body?: string[];
  youGet: string[];
  picture?: Picture;
  /** what it changes for the team, and where we did it */
  proof?: { value: string; caption: string; href?: string; source?: string };
  cta?: { href: string; label: string };
}

export interface ServicePage {
  slug: 'design-systems' | 'product-design';
  metaTitle: string;
  metaDescription: string;
  caption: string;
  /** hero lines; the last one prints on the accent */
  h1: string[];
  lede: string;
  /** the light at the top and at the end */
  tint: Tint;
  heroImage: Picture;
  index: { caption: string; heading: string; intro: string };
  offers: Offer[];
  /** what changes for the client's team, in words (Goran, 2 Jan: benefits, not counts of tokens), with a link to the work */
  numbers?: { caption: string; heading: string; items: { value: string; label: string }[]; link: { href: string; label: string } };
  /** case studies to point at (published slugs) */
  work: { caption: string; heading: string; slugs: string[] };
  steps: { caption: string; heading: string; items: { num: string; name: string; text: string }[] };
  faq: { heading: string; items: { q: string; a: string }[] };
  article: Article;
}

export const designSystemsPage: ServicePage = {
  slug: 'design-systems',
  // ~60 characters with the query first, so Google shows it whole (SEO plan, Phase 1)
  metaTitle: 'Design Systems: Audit, Tokens & AI-Ready Docs · Nicey',
  metaDescription:
    'Fix inconsistent UI and messy Figma libraries with one design system, in Figma and in code, that your team can maintain. Start with a free audit.',
  caption: 'Design systems',
  h1: ['Design systems', 'people and agents', 'read the same way.'],
  lede: 'For products with years of drift. We rebuild your system in Figma and code, and write it down so nobody guesses.',
  tint: 'blue',
  heroImage: {
    src: '/work/qbench/doc-examples-1.webp',
    alt: 'QBench design system: the examples page for Input, with the component inside a real dialog',
    width: 2978,
    height: 1860,
  },
  index: {
    caption: 'What’s included',
    heading: 'Six parts, one system.',
    intro: 'Pick the parts you need, or get them all in one six week project. Most teams start with the free audit.',
  },
  offers: [
    {
      id: 'audit-and-consolidation',
      name: 'Audit and consolidation',
      headline: 'Find the drift, then fold it into one system.',
      lede: 'We list every value and component your product really uses, then merge them into one library.',
      youGet: ['A map of where design and code disagree', 'A score per pillar, with examples', 'One library instead of several'],
      cta: { href: '/packages#ai-ready-sprint', label: 'See the package' },
    },
    {
      id: 'token-architecture-and-theming',
      name: 'Token architecture and theming',
      headline: 'Three layers of tokens. Every theme from one model.',
      lede: 'Light, dark and brand modes come from one source. Components never change.',
      youGet: ['Primitive, semantic and component tokens', 'Light, dark and brand modes', 'A tokens.json export, built into code'],
      picture: { src: '/work/qbench/vars-semantic.webp', alt: 'QBench variables in Figma: semantic tokens, each pointing at a primitive', width: 1556, height: 1126 },
    },
    {
      id: 'component-library-figma-to-code',
      name: 'Component library, Figma to code',
      headline: 'Every component built once, in Figma and in code.',
      lede: 'Every state drawn, one API across the library, and a map between Figma and code.',
      youGet: ['A Figma library with every state', 'Matching components in your stack', 'A doc page per component'],
      picture: { src: '/work/everbreed/pedigree-cover.webp', alt: 'Everbreed component library: the pedigree card in every size and for each sex', width: 1600, height: 1000 },
      proof: { value: 'Learn it once', caption: 'Components show keyboard focus the same way.', href: '/work/qbench-design-system', source: 'QBench' },
    },
    {
      id: 'ai-ready-documentation',
      name: 'AI-ready documentation',
      headline: 'Written for the reader that never asks.',
      lede: 'Your designers, engineers and coding agents read the same words.',
      youGet: ['A description on every token and component', 'An agent rules file and allowed components', 'CI checks that catch off-system code'],
      proof: { value: 'Approved parts only', caption: 'Agents build with the components the team published.', href: '/work/qbench-design-system', source: 'QBench' },
    },
    {
      id: 'embedded-partner',
      name: 'Embedded partner, monthly',
      headline: 'Our team inside yours, every month.',
      lede: 'We build the system with you or keep it current. Need product design too? Same team, same price.',
      youGet: ['A monthly drift review with the numbers', 'New components as the roadmap needs them', 'Office hours for your team'],
      cta: { href: '/packages#embedded-partner', label: 'See how it works' },
    },
    {
      id: 'free-audit-to-start',
      name: 'Free audit to start',
      headline: 'Start with the free audit.',
      lede: 'Send your Figma file. Free and read-only, we never edit it.',
      youGet: ['A score per pillar', 'Top findings, with examples', 'What to fix first, plus a call'],
      cta: { href: '/design-system-audit', label: 'Get a free audit' },
    },
  ],
  numbers: {
    caption: 'What changes for your team',
    heading: 'What a finished system looks like.',
    items: [
      { value: 'Change one thing safely', label: 'Nothing breaks because a file somewhere else changed.' },
      { value: 'Review the feature', label: 'Color and spacing are already decided.' },
      { value: 'Change it once', label: 'Every component that uses it follows.' },
    ],
    link: { href: '/work/qbench-design-system', label: 'Read the QBench case study' },
  },
  work: { caption: 'Work', heading: 'Systems in production.', slugs: ['qbench-design-system', 'everbreed'] },
  steps: {
    caption: 'How we work',
    heading: 'From drift to a system that holds.',
    items: zeroDriftSteps.map((s) => ({ num: s.num, name: s.name, text: s.youGet })),
  },
  faq: {
    heading: 'Questions about design systems',
    items: [
      { q: 'Can you work with the library we already have?', a: 'Yes, and we usually do. We keep what holds up and fold in the rest. Nothing gets renamed before it is safe.' },
      { q: 'Do you build in code, or only in Figma?', a: 'Both. Figma stays the source of truth, and we build matching components in your stack, mapped together.' },
      { q: 'Can the system handle dark mode and several brands?', a: 'Yes. Light, dark and each brand are modes of one token model. Components never change between them.' },
      { q: 'What does “AI-ready” actually mean?', a: 'Components and tokens have descriptions, components use semantic tokens, and inputs declare their slots. Your agents get a rules file too.' },
      { q: 'What does Embedded partner include?', a: 'Our team working inside yours. For a design system that means drift reviews, new components, updated agent context and office hours. You can also use the time for product design.' },
    ],
  },
  article: designSystemsArticle,
};

export const productDesignPage: ServicePage = {
  slug: 'product-design',
  metaTitle: 'Product design agency: UX, design engineering, AI · Nicey',
  metaDescription:
    'Product and UX design for complex workflows, built on your design system with AI in the loop: design engineering in your stack and on-system screens from day one.',
  caption: 'Product design',
  h1: ['Product design', 'on the system,', 'with AI in the loop.'],
  lede: 'Complex workflows, designed on your system and prototyped in real code. New screens ship consistent from day one.',
  tint: 'pink',
  heroImage: {
    src: '/work/everbreed/desktop-care-top.webp',
    alt: 'Everbreed student app on desktop: the care and health section of a rabbit project book',
    width: 2160,
    height: 1350,
  },
  index: {
    caption: 'What’s included',
    heading: 'Four ways we design products.',
    intro: 'Each runs on a design system: yours, or the one we build with you.',
  },
  offers: [
    {
      id: 'product-and-ux-design',
      name: 'Product and UX design',
      headline: 'Complex workflows, designed on the system.',
      lede: 'Dense data, roles and approvals. Every state designed on your system.',
      youGet: ['Flows and journey maps', 'Screens with every state', 'Prototypes tested with real users'],
      picture: { src: '/work/qbench/status/05-sign.webp', alt: 'QBench: the signature step that completes the required actions before a status change', width: 2160, height: 1350 },
      cta: { href: '/regulated-software-design', label: 'For regulated software' },
    },
    {
      id: 'design-engineering',
      name: 'Design engineering',
      headline: 'Designed in the medium it ships in.',
      lede: 'We prototype and build in your stack, so users get what was designed.',
      youGet: ['Components in your stack, every state tested', 'Interaction and motion, built not described', 'Pairing with your engineers'],
      picture: { src: '/work/everbreed/mobile-logweight.webm', alt: 'Everbreed student app: logging a rabbit’s weight', width: 786, height: 1704, poster: '/work/everbreed/mobile-logweight.webp' },
      cta: { href: '/packages#ai-feature', label: 'See the package' },
    },
    {
      id: 'ai-workflows-in-delivery',
      name: 'AI workflows in delivery',
      headline: 'Your agents, building on the system.',
      lede: 'Agents connected to Figma and your repo, with a review gate that keeps their work on-system.',
      youGet: ['Agents set up with MCP and context', 'Brief templates and a review gate', 'AI feature patterns as components'],
      cta: { href: '/packages#ai-feature', label: 'See the package' },
    },
    {
      id: 'embedded-partner',
      name: 'Embedded partner, monthly',
      headline: 'Our team inside yours, every month.',
      lede: 'We work in your tools and your repo, on what you need next. Need a design system too? Same team, same price.',
      youGet: ['Flows and screens with every state', 'Prototypes in your code', 'Pairing with your engineers'],
      cta: { href: '/packages#embedded-partner', label: 'See how it works' },
    },
  ],
  work: { caption: 'Work', heading: 'Products designed on the system.', slugs: ['everbreed', 'qbench-status-workflows'] },
  steps: {
    caption: 'How a project runs',
    heading: 'From brief to shipped, on the system.',
    items: [
      { num: '01', name: 'Frame', text: 'The job the user is doing, what success looks like, and what is out of scope.' },
      { num: '02', name: 'Explore', text: 'Several directions for the flow, generated and sketched with real components.' },
      { num: '03', name: 'Prototype', text: 'Working code on real data, so the test is about behaviour, not mockups.' },
      { num: '04', name: 'Test', text: 'Short sessions with real users; we watch what people do, not what they say.' },
      { num: '05', name: 'Build', text: 'Your team and its agents build it through the system, gated on defects.' },
    ],
  },
  faq: {
    heading: 'Questions about product design',
    items: [
      { q: 'Do you only design, or also build?', a: 'Both. We prototype in your stack, build the system’s components and pair with your engineers. The code stays in your repo.' },
      { q: 'Do we need a design system before you start?', a: 'No. If you have one, we design on it. If not, we build the parts the workflow needs as we go.' },
      { q: 'How do you use AI in the design process?', a: 'For research, exploring options, prototypes and first builds. A person is accountable for every result.' },
      { q: 'Can you design the AI features in our product?', a: 'Yes. Visible progress, sources people can check, undo, and a human sign-off where mistakes are costly. They become system components.' },
      { q: 'Who on our team do you work with?', a: 'Usually a product manager, a lead engineer and whoever owns design. We work in your tools and your repo.' },
    ],
  },
  article: productDesignArticle,
};

export const servicePages = [designSystemsPage, productDesignPage];
