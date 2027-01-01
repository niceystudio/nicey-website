/**
 * Every outbound or not-yet-built destination in one place.
 * Values of '#' are placeholders carried over from the canvas: fill them in here.
 * In-page anchors (#audit, #services, #work, #how) are real and live in the components.
 */
import { caseHref } from './case-studies';

export const links = {
  home: '/',
  /** the booking page the live site (nicey.studio) uses; opens in a new tab */
  bookCall: 'https://cal.com/nicey/intro',
  /** the self-check (/ai-ready.md) ends with this: the same booking page as bookCall */
  // `source` rides through the booking: cal.com forwards it to /booked, which reports it (src/pages/booked.astro)
  meeting: 'https://cal.com/nicey/intro?source=ai-ready',
  /** "Get a free audit" in the "It starts with a free audit" section: the audit starts with an intro call */
  startAudit: 'https://cal.com/nicey/intro?source=audit',
  /** the service pages (src/pages/design-systems.astro, product-design.astro) */
  /** the free audit's own page; on the homepage the buttons go to its #audit section instead */
  auditPage: '/design-system-audit',
  fixAppPage: '/fix-ai-built-app',
  legacyPage: '/modernize-legacy-ui',
  regulatedPage: '/regulated-software-design',
  exploreDesignSystems: '/design-systems',
  exploreProductDesign: '/product-design',
  /** site footer and structured data: contact and profiles */
  email: 'hi@nicey.studio',
  linkedin: 'https://www.linkedin.com/company/nicey-studio',
  github: 'https://github.com/niceystudio',
  /** the case study pages (src/pages/work/[slug].astro); Clerky, Omnisafe and FLYR are work in progress, so no page yet */
  work: {
    qbench: caseHref('qbench-design-system'),
    everbreed: caseHref('everbreed'),
  },
} as const;
