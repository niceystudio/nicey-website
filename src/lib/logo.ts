/** Which logo a page gets. The colours are in logo-corners.ts. */
import { links } from '../data/links';
import type { LOGO_CORNERS } from './logo-corners';

export type LogoTint = keyof typeof LOGO_CORNERS;

/** the logo of the page at this path */
export function logoTint(pathname: string): LogoTint {
  const path = pathname.replace(/\.html$/, '').replace(/\/$/, '');
  if (path === links.exploreDesignSystems) return 'blue';
  if (path === links.exploreProductDesign) return 'pink';
  return 'both';
}
export const faviconFor = (tint: LogoTint) => (tint === 'both' ? '/favicon.svg' : `/favicon-${tint}.svg`);
