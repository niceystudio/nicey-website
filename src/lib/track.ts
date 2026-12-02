/**
 * Conversion events (SEO plan Phase 3), pushed to Google Tag Manager's dataLayer. Base.astro loads GTM only on
 * production; everywhere else nothing reads the dataLayer. In GTM each event needs a Custom Event trigger and a GA4
 * Event tag; mark the first two as key events in GA.
 *
 * Events:
 * - call_booked      a booking confirmed on cal.com (fired on /booked, where cal.com redirects after booking)
 * - audit_requested  the same, when the booking started from "Get a free audit" (source=audit)
 * - prompt_copied    "Copy prompt for your agent" put the prompt on the clipboard
 */
export function track(event: string, props?: Record<string, string>) {
  try {
    const w = window as unknown as { dataLayer?: unknown[] };
    (w.dataLayer = w.dataLayer || []).push({ event, ...props });
  } catch {
    // analytics must never break the page
  }
}
