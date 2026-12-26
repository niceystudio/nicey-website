/**
 * Conversion events for Google Tag Manager. Nothing is sent, or kept for later, unless the visitor said yes in
 * ConsentBar.astro. Each event needs a Custom Event trigger and a GA4 event tag in GTM.
 *
 *   call_booked       a booking confirmed on cal.com (src/pages/booked.astro)
 *   audit_requested   the same, when it started from "Get a free audit"
 *   prompt_copied     "Copy prompt for your agent" worked
 */
export function track(event: 'call_booked' | 'audit_requested' | 'prompt_copied', props?: Record<string, string>) {
  try {
    if (localStorage.getItem('nicey-consent') !== 'granted') return;
    const w = window as unknown as { dataLayer?: unknown[] };
    (w.dataLayer ??= []).push({ event, ...props });
  } catch {
    // no storage means no consent
  }
}
