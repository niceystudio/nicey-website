/**
 * The two service pages: /design-systems and /product-design (Goran, 26 Nov). Each takes the homepage card's
 * included/ tree and gives every line its own section, then work, steps, FAQ, the call band and the article.
 * Rendered by src/directions/a/ServiceBodyA.astro; the Markdown twins render the same component.
 *
 * Media are placeholders (MediaSlot) with the asset we suggest for each spot; swap them for real files as they
 * are made. Figures come from the case studies in src/data/case-studies.ts; nothing here is invented.
 */
import type { Article, MediaSpec } from './article-types';
import { designSystemsArticle } from './articles/design-systems';
import { productDesignArticle } from './articles/product-design';
import { steps as zeroDriftSteps } from './zero-drift';

export interface Offer {
  id: string;
  /** the line from the homepage card's included/ tree */
  name: string;
  headline: string;
  lede: string;
  /** removed 21 Dec (Goran): one line per offer, the depth lives in the article */
  body?: string[];
  youGet: string[];
  media: MediaSpec[];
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
  heroMedia: MediaSpec;
  index: { caption: string; heading: string; intro: string };
  offers: Offer[];
  /** big figures with a link to where they were measured */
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
  metaTitle: 'Design system agency: audit, tokens, AI-ready docs · Nicey',
  metaDescription:
    'Design systems people and coding agents read the same way: audit, tokens, components from Figma to code and AI-ready docs. Start with a free audit.',
  caption: 'Design systems',
  h1: ['Design systems', 'people and agents', 'read the same way.'],
  lede: 'For products with years of drift. We rebuild your system in Figma and code, and write it down so nobody guesses.',
  heroMedia: {
    kind: 'video',
    ratio: '21 / 9',
    note: 'Hero loop, 12–15 s, no text: a drifted screen (several blues, mixed radii) resolves into the system version as tokens snap into place, then the theme flips light → dark → brand. Pixel-field palette, no UI chrome.',
  },
  index: {
    caption: 'What’s included',
    heading: 'Six parts, one system.',
    intro: 'Pick the parts you need, or get them all in the six week AI-ready sprint. Most teams start with the free audit.',
  },
  offers: [
    {
      id: 'audit-and-consolidation',
      name: 'Audit and consolidation',
      headline: 'Find the drift, then fold it into one system.',
      lede: 'We list every value and component your product really uses, then merge them into one library.',
      youGet: ['A map of where design and code disagree', 'A score per pillar, with examples', 'One library instead of several'],
      cta: { href: '/packages#ai-ready-sprint', label: 'See the package' },
      media: [
        {
          kind: 'screen',
          ratio: '16 / 10',
          note: 'The audit report running in the terminal window (same look as the homepage ReportA): pillars filling in one by one with pass / partial / fail and counts. 10 s.',
        },
      ],
      proof: { value: '1,071 → 0', caption: 'references to outside libraries, repointed to the system.', href: '/work/qbench-design-system', source: 'QBench' },
    },
    {
      id: 'token-architecture-and-theming',
      name: 'Token architecture and theming',
      headline: 'Three layers of tokens. Every theme from one model.',
      lede: 'Light, dark and brand modes come from one source. Components never change.',
      youGet: ['Primitive, semantic and component tokens', 'Light, dark and brand modes', 'A tokens.json export, built into code'],
      media: [
        {
          kind: 'video',
          ratio: '16 / 9',
          note: 'One component (a primary button and a text field) shown while the mode switches light → dark → a second brand. Beside it, the alias chain lights up: primitive → semantic → component token.',
        },
        {
          kind: 'photo',
          ratio: '16 / 9',
          note: 'Use the existing Figma variables screenshots (/work/qbench/vars-semantic.webp or /work/everbreed/vars-primitives.webp), cropped to the collection list and one mode column.',
        },
      ],
      proof: { value: '99.5%', caption: 'of values bound to a token, across 1,610 component variants.', href: '/work/qbench-design-system', source: 'QBench' },
    },
    {
      id: 'component-library-figma-to-code',
      name: 'Component library, Figma to code',
      headline: 'Every component built once, in Figma and in code.',
      lede: 'Every state drawn, one API across the library, and a map between Figma and code.',
      youGet: ['A Figma library with every state', 'Matching components in your stack', 'A doc page per component'],
      media: [
        {
          kind: 'screen',
          ratio: '16 / 10',
          note: 'Side by side: an Input in Figma cycling its states, and the same Input in the browser cycling the same states from code. Same timing on both sides.',
        },
        {
          kind: 'photo',
          ratio: '16 / 9',
          note: 'Use the existing QBench documentation sheet (/work/qbench/doc-sheet-1.webp): the Input page with use for / not for and the state grid.',
        },
      ],
      proof: { value: '28', caption: 'components focus with the same ring style.', href: '/work/qbench-design-system', source: 'QBench' },
    },
    {
      id: 'ai-ready-documentation',
      name: 'AI-ready documentation',
      headline: 'Written for the reader that never asks.',
      lede: 'Your designers, engineers and coding agents read the same words.',
      youGet: ['A description on every token and component', 'An agent rules file and allowed components', 'CI checks that catch off-system code'],
      media: [
        {
          kind: 'video',
          ratio: '16 / 9',
          note: 'Screen recording: a coding agent is asked for a settings screen, reads the component context files, builds it only from library parts, and the on-system check passes with 0 issues. 25 s, waits sped up.',
        },
      ],
      proof: { value: '243', caption: 'components the agent may use, all from the published library.', href: '/work/qbench-design-system', source: 'QBench' },
    },
    {
      id: 'systems-partner-monthly',
      name: 'Systems partner, monthly',
      headline: 'A systems team, without hiring one yet.',
      lede: 'We stay on monthly to keep the system current.',
      youGet: ['A monthly drift review with the numbers', 'New components as the roadmap needs them', 'Office hours for your team'],
      cta: { href: '/packages#systems-partner', label: 'See the package' },
      media: [
        {
          kind: 'photo',
          ratio: '3 / 2',
          note: 'A monthly review call: the drift numbers chart on a shared screen, the team on the call in small tiles. Warm, real working light; no posed handshake.',
        },
      ],
    },
    {
      id: 'free-audit-to-start',
      name: 'Free audit to start',
      headline: 'Start with the free audit.',
      lede: 'Send your Figma file. Free and read-only, we never edit it.',
      youGet: ['A score per pillar', 'Top findings, with examples', 'What to fix first, plus a call'],
      media: [
        {
          kind: 'screen',
          ratio: '4 / 3',
          note: 'The finished audit report: the summary table (pillar, result, count, one example) and the three things to fix first. Real layout, anonymised file name.',
        },
      ],
      cta: { href: '/#audit', label: 'Get a free audit' },
    },
  ],
  numbers: {
    caption: 'Measured, not described',
    heading: 'What a finished system looks like.',
    items: [
      { value: '1,071 → 0', label: 'references to outside libraries, repointed to the system' },
      { value: '99.5%', label: 'of values bound to a token, across 1,610 component variants' },
      { value: '2 files → 1', label: 'for tokens and components, so a token change reaches every component' },
      { value: '716', label: 'layers fade with one opacity token when disabled' },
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
      { q: 'What does the monthly partnership include?', a: 'A monthly drift review with the numbers, new components as you need them, updated agent context and office hours.' },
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
  heroMedia: {
    kind: 'video',
    ratio: '21 / 9',
    note: 'Hero loop, 15 s: three phone screens from the Everbreed student app (care log, weight saved, milestone) slide in on the pixel field, then a desktop QBench status screen. Use the existing /work/everbreed/*.webm clips; no text overlays.',
  },
  index: {
    caption: 'What’s included',
    heading: 'Three ways we design products.',
    intro: 'Each runs on a design system: yours, or the one we build with you.',
  },
  offers: [
    {
      id: 'product-and-ux-design',
      name: 'Product and UX design',
      headline: 'Complex workflows, designed on the system.',
      lede: 'Dense data, roles and approvals. Every state designed on your system.',
      youGet: ['Flows and journey maps', 'Screens with every state', 'Prototypes tested with real users'],
      media: [
        {
          kind: 'video',
          ratio: '9 / 16',
          note: 'Use the existing Everbreed clip /work/everbreed/mobile-dailycare.webm in a phone frame: the daily care flow end to end.',
        },
        {
          kind: 'photo',
          ratio: '3 / 2',
          note: 'A usability session: a participant using the prototype on a laptop, the designer taking notes beside them, the flow map on the wall behind. Faces optional; hands and screen are enough.',
        },
      ],
    },
    {
      id: 'design-engineering',
      name: 'Design engineering',
      headline: 'Designed in the medium it ships in.',
      lede: 'We prototype and build in your stack, so users get what was designed.',
      youGet: ['Components in your stack, every state tested', 'Interaction and motion, built not described', 'Pairing with your engineers'],
      cta: { href: '/packages#ai-feature', label: 'See the package' },
      media: [
        {
          kind: 'screen',
          ratio: '16 / 10',
          note: 'Close-up screen recording of an interaction detail built in code: a status change on a QBench record, the row updating, the toast, and undo. Slow enough to read, 10 s.',
        },
        {
          kind: 'photo',
          ratio: '16 / 9',
          note: 'Figma and the code editor side by side on one monitor, the same component open in both. Over-the-shoulder, the browser preview visible.',
        },
      ],
    },
    {
      id: 'ai-workflows-in-delivery',
      name: 'AI workflows in delivery',
      headline: 'Your agents, building on the system.',
      lede: 'Agents connected to Figma and your repo, with a review gate that keeps their work on-system.',
      youGet: ['Agents set up with MCP and context', 'Brief templates and a review gate', 'AI feature patterns as components'],
      cta: { href: '/packages#ai-feature', label: 'See the package' },
      media: [
        {
          kind: 'diagram',
          ratio: '16 / 9',
          note: 'The delivery loop as a pixel diagram: brief → agent builds from the design system → on-system check → designer review → ship, with the “fix the model, not the screen” arrow back into the system.',
        },
        {
          kind: 'screen',
          ratio: '4 / 3',
          note: 'An AI feature built on the system: a draft streaming into a side panel, citation chips linking to source records, an Approve / Edit bar. Mock data from a lab workflow.',
        },
      ],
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
