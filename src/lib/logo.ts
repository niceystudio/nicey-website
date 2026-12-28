/**
 * The colours of the logo's two corners (Figma Branding). The shape and the navy bar are the same in all three.
 *   both   blue and pink: the logo (264:210)
 *   blue   only on the design systems page (125:18)
 *   pink   only on the product design page (42:100)
 * The browser tab icons public/favicon.svg, favicon-blue.svg and favicon-pink.svg carry the same colours.
 */
import { links } from '../data/links';

const ICE = '#abdcff';
const PINK = '#f9b6e0';
const NAVY_2 = '#172f4a';

export const LOGO_CORNERS = {
  both: { left: ICE, right: PINK },
  blue: { left: ICE, right: NAVY_2 },
  pink: { left: NAVY_2, right: PINK },
} as const;
export type LogoTint = keyof typeof LOGO_CORNERS;

/** the logo of the page at this path */
export function logoTint(pathname: string): LogoTint {
  const path = pathname.replace(/\.html$/, '').replace(/\/$/, '');
  if (path === links.exploreDesignSystems) return 'blue';
  if (path === links.exploreProductDesign) return 'pink';
  return 'both';
}
export const faviconFor = (tint: LogoTint) => (tint === 'both' ? '/favicon.svg' : `/favicon-${tint}.svg`);
