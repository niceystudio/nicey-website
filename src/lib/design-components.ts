/**
 * The component inventory. Usage is counted from the source at build time (every .astro file that imports the
 * component), so the /brand page and /brand.md always say where a change will land.
 */
const sources = import.meta.glob('/src/**/*.astro', { query: '?raw', import: 'default', eager: true }) as Record<
  string,
  string
>;

export interface Component {
  name: string;
  /** path from the repo root */
  file: string;
  what: string;
  /** props an agent needs to know */
  api: string[];
  /** global classes it renders (so hand-written markup can be found and migrated) */
  classes?: string[];
}

export const components: Component[] = [
  {
    name: 'Button',
    file: 'src/components/ui/Button.astro',
    what: 'Every call to action, in sentence case. Primary is solid ink, one per view. Secondary is an outline beside it. Quiet is underlined text, for a third action or inside cards.',
    api: [
      "variant: 'primary' | 'secondary' | 'quiet' | 'on-band' | 'on-band-outline' (default primary)",
      "size: 'sm' (44px) | 'lg' (52px, default)",
      'href: renders a link; without it a <button>',
    ],
    classes: ['pill', 'pill-ink', 'pill-outline', 'pill-quiet', 'pill-sm', 'pill-lg'],
  },
  {
    name: 'Label',
    file: 'src/components/ui/Label.astro',
    what: 'Small text that names things, in sentence case.',
    api: ["variant: 'caption' | 'meta' (one step smaller)", "as: 'span' | 'p' | 'h2' | 'h3' | 'div'"],
    classes: ['caption', 'caption-sm'],
  },
  {
    name: 'SectionHead',
    file: 'src/components/SectionHead.astro',
    what: 'The opener every section shares: the h2, with a small label above when it adds something.',
    api: ['id: the h2 id', 'caption: the label, optional. Leave it out when it repeats the heading', 'headingClass: e.g. a max width'],
  },
  {
    name: 'Card',
    file: 'src/components/ui/Card.astro',
    what: 'One thing to pick from a few: a case study, a service, a package. Cards in a grid stretch to one height.',
    api: ['title, as: the heading and its level (default h3)', 'label: small text above the title', 'href: makes the whole card one link; go: the words at the bottom that say where it leads', 'image: { src, alt, width, height }, cropped to 16:10', "tone: 'plain' | 'accent' (one card to notice in a row)", 'slot: text, a Figure, a List; slot "action": a Button, for a card with its own action instead of href'],
  },
  {
    name: 'Figure',
    file: 'src/components/ui/Figure.astro',
    what: 'A number that carries a point: a result, a count, a price. Only real numbers, always with a line that says what they are.',
    api: ['value; unit: small text after it', "size: 'lg' for a row of results | 'sm' inside a card or beside text", 'slot: one short line, links allowed'],
  },
  {
    name: 'List',
    file: 'src/components/ui/List.astro',
    what: 'What is in, and what is not. Short lines, one idea each, named by a Label above.',
    api: ['items: string[]', "kind: 'in' (tick) | 'out' (cross)", "size: 'md' | 'sm' inside cards"],
  },
  {
    name: 'Terminal',
    file: 'src/components/ui/Terminal.astro',
    what: 'The dark window: three pixel lights, optional tabs and file name, a body in mono.',
    api: ['src: file name on the right', 'tabsLabel: accessible name of the tab list', 'slot "tabs": buttons with class term-tab'],
    classes: ['term', 'term-bar', 'term-tabs', 'term-tab', 'term-src', 'term-body', 'term-cursor'],
  },
  {
    name: 'Tabs',
    file: 'src/components/ui/Tabs.astro',
    what: 'A row of tabs: the open tab on the surface with an accent line on top. Behaviour (selection, ← → Home End) from src/lib/tabs.ts, shared by every tab list including the dark windows.',
    api: ['label: accessible name of the tab list', 'fill: tabs share the row (a fixed set of steps)', 'children: <button role="tab" class="tab">, optional <span class="tab-k"> above the name', 'script: selectTab(tabs, i) and tabKeys(tabs, go) from src/lib/tabs.ts'],
    classes: ['tabs', 'tabs--fill', 'tab', 'tab-k'],
  },
  {
    name: 'Logo',
    file: 'src/components/ui/Logo.astro',
    what: 'The N mark, alone or with the name. Colour on light grounds, white on dark ones; auto follows the theme.',
    api: ["tone: 'auto' | 'color' | 'white' (default auto)", 'name: adds Nicey beside the mark', 'size: mark height in px (default 40)', 'label: accessible name; leave it out when text next to it already says Nicey'],
  },
  {
    name: 'Light',
    file: 'src/components/ui/Light.astro',
    what: 'The brand light as a moving background. Fills its positioned parent, draws only on screen, holds still under reduced motion. Shape it in /studio/light.',
    api: ["tint: 'blue' | 'pink'", 'seed, slide, angle, softness, glow, loop: as in the tool', 'at: { x, y } centre of the white glow', 'still: one frame'],
  },
  {
    name: 'Ground',
    file: 'src/components/ui/Ground.astro',
    what: 'The still backgrounds from the Branding file. Fills its positioned parent. One per view, never under a paragraph.',
    api: ["kind: 'sky' behind windows and screenshots | 'ribbon' behind product shots | 'bands' for wide panels and covers | 'tiles' for playful moments", "tone: 'light' | 'dark' (bands only)"],
  },
  {
    name: 'Faq',
    file: 'src/components/Faq.astro',
    what: 'Questions as an accordion, with a section opener.',
    api: ['items, caption, heading, id'],
  },
];

/** files that import the component (excluding itself and the brand page) */
export function usedIn(c: Component): string[] {
  const base = c.file.split('/').pop()!;
  return Object.entries(sources)
    .filter(([path, src]) => !path.endsWith(c.file) && !path.endsWith('/pages/brand.astro') && src.includes(`/${base}'`))
    .map(([path]) => path.replace(/^\//, ''))
    .sort();
}
