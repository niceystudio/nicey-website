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
    what: 'Every call to action. Mono, uppercase. Primary is the accent, secondary an outline.',
    api: [
      "variant: 'primary' | 'secondary' | 'on-band' | 'on-band-outline' (default primary)",
      "size: 'sm' | 'lg' (default lg)",
      'href: renders a link; without it a <button>',
    ],
    classes: ['pill', 'pill-ink', 'pill-outline', 'pill-sm', 'pill-lg'],
  },
  {
    name: 'Label',
    file: 'src/components/ui/Label.astro',
    what: 'Small text that names things: section captions, kickers, meta lines, control names.',
    api: ["variant: 'section' | 'caption' | 'meta' | 'mono'", "as: 'span' | 'p' | 'h2' | 'h3' | 'div'"],
    classes: ['caption', 'caption-sm', 'label-mono', 'a-path'],
  },
  {
    name: 'SectionHead',
    file: 'src/components/SectionHead.astro',
    what: 'The opener every section shares: a // caption and the h2.',
    api: ['id: the h2 id', 'caption: the label text', 'headingClass: e.g. a max width'],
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
    what: 'A row of file tabs: mono, the open tab on the surface with an accent line on top. Behaviour (selection, ← → Home End) from src/lib/tabs.ts, shared by every tab list including the dark windows.',
    api: ['label: accessible name of the tab list', 'fill: tabs share the row (a fixed set of steps)', 'children: <button role="tab" class="tab">, optional <span class="tab-k"> above the name', 'script: selectTab(tabs, i) and tabKeys(tabs, go) from src/lib/tabs.ts'],
    classes: ['tabs', 'tabs--fill', 'tab', 'tab-k'],
  },
  {
    name: 'Logo',
    file: 'src/components/ui/Logo.astro',
    what: 'The N mark. Colour on light grounds, white on dark ones.',
    api: ["tone: 'color' | 'white' (default color)", 'size: px (default 40)', 'label: accessible name; leave it out when text next to it already says Nicey'],
  },
  {
    name: 'Light',
    file: 'src/components/ui/Light.astro',
    what: 'The brand light as a moving background. Fills its positioned parent, draws only on screen, holds still under reduced motion. Shape it in /studio/light.',
    api: ["tint: 'blue' | 'pink'", 'seed, slide, angle, softness, glow, loop: as in the tool', 'at: { x, y } centre of the white glow', 'still: one frame'],
  },
  {
    name: 'PixelFieldA',
    file: 'src/directions/a/PixelFieldA.astro',
    what: 'The brand pattern: soft pastel cells that move slowly (drift, rippling rings, a breathing drop); a click sends a ripple through it. Still, with no ripples, under reduced motion.',
    api: ["mode: 'drift' | 'rings' | 'drop'", "fade: 'left' | 'edges' | 'none'", 'still: one frame, no motion', 'seed, cx, cy, cell'],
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
