/**
 * /fix-ai-built-app: the page for the "Fix your AI-built app" package (Goran, 1 Jan: a package page, not an article).
 * Scope, price and weeks come from packages.ts. There is no client example yet, so the before and after is labelled an example.
 */
import { packages } from './packages';

export const fixAppPackage = packages.find((p) => p.id === 'ai-built-app')!;
const fix = fixAppPackage;
const sprint = packages.find((p) => p.id === 'ai-ready-sprint')!;

export const fixAppPage = {
  slug: 'fix-ai-built-app',
  name: fix.name,
  h1: fix.name,
  lede: `It works, but it looks generic and no two screens match. We fix the main screens in your code in ${fix.time}, for a fixed ${fix.priceLabel}.`,
  metaTitle: 'Fix Your AI-Built App: Generic, Inconsistent UI · Nicey',
  metaDescription: `Your AI-built app works, but the UI looks generic and inconsistent? We redesign and rebuild the main screens in your code. ${fix.priceLabel} fixed, ${fix.time}.`,
};

export const fixes = {
  heading: 'What we fix.',
  head: ['What you see now', 'What you get'],
  rows: [
    ['Every screen has its own buttons, cards and spacing', 'One set of primitive components, used on every main screen'],
    ['It looks like every other AI-built app', 'Color, type and layout that fit your product'],
    ['Nothing stands out, so people do not know what to do next', 'One clear main action per screen'],
    ['Empty, loading and error states are missing', 'Each state designed and built'],
    ['Every new prompt brings a new style', 'Written rules your coding agent follows'],
  ],
};

export const fixOrSprint = {
  heading: 'The fix or a design system?',
  head: ['', fix.name, sprint.name],
  rows: [
    ['Pick it when', 'You have one young app and a small team', 'You have a product with years of UI drift and a team building on it'],
    ['You get', 'Main screens fixed, and a small set of components in code', 'A full design system, in Figma and in code'],
    ['Price', `${fix.priceLabel}, ${fix.time}`, `${sprint.priceLabel}, ${sprint.time}`],
  ],
};

export const fixAppFaq = [
  { q: 'Do we need a Figma file?', a: 'No. We work from the live app and its code.' },
  { q: 'We used Lovable, v0, Bolt, Cursor or Claude Code. Does it matter?', a: 'No. We need the code in a repo that we can open and run.' },
  { q: 'Will you rebuild the app from scratch?', a: 'No. We keep what works and change the interface. If a screen is better rebuilt, you hear it in week 1.' },
  { q: 'Which screens are included?', a: 'The ones your users need most. We agree the list with you before you commit. If your app needs more, we quote a fixed price first.' },
  { q: 'Can we keep building with AI after?', a: 'Yes. Your agent gets the components and written rules, so new screens match the ones we fixed.' },
  { q: 'Do you check security too?', a: 'No. We fix the interface. Ask an engineer to review security and data before you launch.' },
];
