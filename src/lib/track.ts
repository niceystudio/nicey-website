/**
 * Conversion events for Google Tag Manager. Sent for everyone, except visitors who said no when the
 * site still asked (AnalyticsNotice.astro). Each event needs a Custom Event trigger and a GA4 event tag in GTM.
 *
 *   call_booked       a booking confirmed on cal.com (src/pages/booked.astro)
 *   audit_requested   the same, when it started from "Get a free audit"
 *   prompt_copied     "Copy prompt for your agent" worked
 *   checklist_copied  "Copy the checklist" on /design-system-audit worked
 */
export function track(event: 'call_booked' | 'audit_requested' | 'prompt_copied' | 'checklist_copied', props?: Record<string, string>) {
  try {
    if (localStorage.getItem('nicey-consent') === 'denied') return;
  } catch {
    // storage blocked: there is no earlier no to respect
  }
  const w = window as unknown as { dataLayer?: unknown[] };
  (w.dataLayer ??= []).push({ event, ...props });
}
