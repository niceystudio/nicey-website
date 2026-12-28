/**
 * The production domain, in one place: astro.config.mjs sets `site` from it, and components fall back to it when they
 * render without Astro's config (the Markdown twins render them through the Astro container, where Astro.site is unset).
 */
export const SITE_URL = 'https://nicey.studio';
export const SITE = new URL(SITE_URL);
/** Google Tag Manager: it holds the Google Analytics tag. Loads with every page, see AnalyticsNotice.astro */
export const GTM_ID = 'GTM-TRJD9GKN';
