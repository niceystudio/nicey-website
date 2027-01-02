/**
 * /modernize-legacy-ui: for teams with a legacy product that now ship faster with AI. Scope and prices come from packages.ts, QBench facts from case-studies.ts.
 * The whole product is possible, but its price and time are only promised after the audit: products differ too much in size.
 * QBench is ongoing work since 2025, not a six week project: keep the two apart.
 */
import { packages, type Package } from './packages';
import { links } from './links';

const pkg = (id: Package['id']) => packages.find((p) => p.id === id)!;
const audit = pkg('free-audit');
const partner = pkg('embedded-partner');
export const sprintPackage = pkg('ai-ready-sprint');
const sprint = sprintPackage;

export const legacyPage = {
  slug: 'modernize-legacy-ui',
  name: 'Modernize your legacy UI',
  h1: 'Ship faster with AI, without the UI falling apart.',
  lede: 'For products with years of old screens and a team now building with AI. One design system under both, and no full rewrite.',
  metaTitle: 'Modernize a Legacy UI Without a Full Rewrite · Nicey',
  metaDescription: `Your team ships faster with AI, but every screen looks different? We put one design system under your legacy product. ${sprint.priceLabel} fixed, ${sprint.time}.`,
};

export const causes = {
  heading: 'Why every new screen looks different.',
  head: ['What you see', 'Why it happens', 'What we put in place'],
  rows: [
    ['Each new screen has its own version of the same table or button', 'The agent copies whichever old screen it finds first', 'One component for each job, and a list of what agents may use'],
    ['Old and new screens look like two products', 'Nobody decided which version is right', 'One set of tokens and components for both'],
    ['Review takes longer than building', 'People check style by eye, and there is more to check', 'A check that stops off-system code before review'],
    ['Nobody wants to touch the old screens', 'It is not clear what a change will break', 'A map of what drifted, and one pilot screen first'],
  ],
};

export const example = { kicker: 'Example', heading: 'The same AI change, without and with a system.' };

export const legacyProof = {
  caption: 'QBench, since 2025',
  heading: 'Lab software that kept shipping while the system changed.',
  text: 'QBench grew for years without a designer. We rebuilt its design system as one library that designers, developers and AI agents read the same way.',
  items: [
    { value: 'Change it once', label: 'One change reaches every component that uses it.' },
    { value: 'One area at a time', label: 'Engineers checked it on real screens before it rolled out.' },
    { value: 'Approved parts only', label: 'Agents build with the components the team published.' },
  ],
  link: { href: links.work.qbench, label: 'Read the QBench case study' },
};

export const legacySteps = {
  heading: 'The whole product, one area at a time.',
  items: [
    { name: audit.name, text: `${audit.time}. Send your Figma file and see what drifted and what to fix first.` },
    { name: `${sprint.name}, ${sprint.priceLabel}`, text: `${sprint.time}. Tokens, core components, agent rules and the first real screen built on them.` },
    { name: 'The rest of the product', text: 'The audit shows how big it is. You get a plan and a fixed price before you commit, or your team moves the screens over itself.' },
  ],
};

export const legacyFaq = [
  { q: 'Can we modernize a legacy UI without a full rewrite?', a: 'Yes. Tokens and core components come first, then one real screen. The other screens follow area by area, while the product stays live.' },
  { q: 'Do we have to stop shipping?', a: 'No. At QBench, the system and the redesign ran in parallel while the team kept shipping.' },
  { q: 'Will you fix the whole product?', a: 'Yes, if you want us to. The first project builds the system and the first screen. The rest gets its own plan and fixed price, and you decide then.' },
  { q: 'Why is there no price here for the whole product?', a: 'Because one product has twenty screens and another has hundreds. The free audit shows the real size, so we do not guess before it.' },
  { q: 'Does it work with Claude Code and Cursor?', a: 'Yes. The rules are files in your repo that any coding agent can read. The check runs even when an agent skips them.' },
  { q: 'Will you change our backend?', a: 'No. We work on the interface: tokens, components, screens and the rules for building them.' },
  { q: 'Can our team run it without you?', a: `Yes. We hand over the docs, the rules and the checks. Staying on with us is optional, and costs ${partner.priceLabel} a ${partner.per}.` },
];
