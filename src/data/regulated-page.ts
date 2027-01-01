/**
 * /regulated-software-design: product design for regulated software. Every claim comes from the QBench
 * status workflows case study. We design the steps a rule asks for and never claim to make a product compliant.
 * Clerky and Omnisafe are named the way the homepage names them; their case studies are not out yet.
 */
import { packageHref, packages, type Package } from './packages';
import { caseHref } from './case-studies';
import { links } from './links';

const pkg = (id: Package['id']) => packages.find((p) => p.id === id)!;
const price = (id: Package['id']) => `${pkg(id).priceLabel}, ${pkg(id).time}`;
const named = (id: Package['id'], href = packageHref(id)) => `<a href="${href}">${pkg(id).name}</a>`;

export const regulatedPage = {
  slug: 'regulated-software-design',
  name: 'Regulated software design',
  h1: 'Product design for regulated software.',
  lede: 'Signatures, approvals and required fields, designed so people can finish their work and every screen follows the same rules.',
  metaTitle: 'Product Design for Regulated Software, Like Lab SaaS · Nicey',
  metaDescription: 'Product design for regulated B2B software: e-signatures, approvals, required fields and change history that people can use. See our work on lab software.',
};

export const regulatedHero = {
  src: '/work/qbench/status/05-sign.webp',
  alt: 'QBench: the signature step, with the name, date, signature, comment and PIN in one place',
  width: 2160,
  height: 1350,
};

export const rules = {
  heading: 'Where the rules get in the way.',
  head: ['What goes wrong', 'How we design it'],
  rows: [
    ['Every screen handles signatures in its own way', 'One set of rules that every screen, import and automation follows'],
    ['People sign twice, or reach a step they cannot finish', 'Signature, PIN and comment in one step. If something is missing, a link to set it up'],
    ['A bulk change fails and nobody knows why', 'The screen says how many can move and how many cannot, and lets people go on with the rest'],
    ['An automation reaches a step that needs a person', 'It stops and says exactly why'],
    ['Nobody can tell who changed what', 'Every change is recorded in the history of the record'],
  ],
};

export const regulatedWork = {
  caption: 'QBench, lab software',
  heading: 'One workflow for every place a status can change.',
  figure: { value: '8 → 1', label: 'A test can change status in 8 places. They all follow one model.' },
  link: { href: caseHref('qbench-status-workflows'), label: 'Read the case study' },
  shots: [
    { src: '/work/qbench/status/01-draw-detail.webp', width: 1280, height: 960, alt: 'QBench workflow editor: two statuses joined by a move, and the rules of that move on the right', caption: 'An admin draws the workflow once and sets the rules for each move.' },
    { src: '/work/qbench/status/04-fields-detail.webp', width: 1300, height: 1240, alt: 'QBench: the required fields step, shown before the signature', caption: 'Lab staff fill the required fields first, then sign.' },
    { src: '/work/qbench/status/03-versions-detail.webp', width: 920, height: 690, alt: 'QBench workflow history: each version with its time, author and status', caption: 'Every version of the workflow shows who changed it and when.' },
  ],
};

export const starts = {
  heading: 'Where to start.',
  head: ['You need', 'Start with', 'Price'],
  rows: [
    ['A complex workflow, like approvals or signatures', `<a href="${links.bookCall}" target="_blank" rel="noopener">A call<span class="sr-only"> (opens in a new tab)</span></a>`, 'A fixed quote for your scope'],
    ['An AI feature that people can check and approve', named('ai-feature'), price('ai-feature')],
    ['Every screen to look and work the same', named('ai-ready-sprint'), price('ai-ready-sprint')],
    ['Design help every month', named('embedded-partner'), `${pkg('embedded-partner').priceLabel} per month`],
    ['To see what is inconsistent first', named('free-audit', links.auditPage), price('free-audit')],
  ],
};

export const regulatedFaq = [
  { q: 'Which regulated fields have you worked in?', a: 'Lab software with QBench, clinical trial data with Rivia, legal tech with Clerky and insurance with Omnisafe.' },
  { q: 'Will you make us compliant with rules like 21 CFR Part 11?', a: 'No. Your quality team decides what is compliant. We design the steps they need, such as signatures, required fields and history, so people can follow them.' },
  { q: 'Can AI features work in a regulated product?', a: 'Yes, when a person stays in control. We design approvals, run history and review states, so people can see what the AI did and sign off.' },
  { q: 'Do we need a design system first?', a: 'No. If you have one, we design on it. If not, we build the parts the workflow needs.' },
  { q: 'Who do you work with on our side?', a: 'Usually a product lead and developers. At QBench, technical account managers also gave feedback that shaped the design.' },
];
