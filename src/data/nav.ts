/** The site's menu: the header and the bar that takes over when you scroll (SectionBar) read the same list. */
import { links } from './links';

/** `home` is '' on the homepage, so its own section is an anchor, and the homepage's path everywhere else */
export const siteNav = (home: string) => [
  // Goran 27 Nov: the two service pages lead the menu, then the homepage sections
  { label: 'Design systems', href: links.exploreDesignSystems },
  { label: 'Product design', href: links.exploreProductDesign },
  // Goran 21 Dec: Packages joins the menu; How we work and FAQ anchors dropped to keep it short
  { label: 'Packages', href: '/packages' },
  { label: 'Work', href: `${home}#work` },
];
