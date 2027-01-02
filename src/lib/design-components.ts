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
    what: 'Every call to action, in sentence case. Fully round. Primary is solid ink with a see-through ring, one per view. Secondary is a tint beside it. Quiet is underlined text, for a third action or inside cards.',
    api: [
      "variant: 'primary' | 'secondary' | 'quiet' | 'on-band' | 'on-band-outline' (default primary)",
      "size: 'sm' (40px) | 'lg' (44px, default)",
      'href: renders a link; without it a <button>',
    ],
    classes: ['pill', 'pill-ink', 'pill-outline', 'pill-quiet', 'pill-band', 'pill-band-outline', 'pill-sm', 'pill-lg'],
  },
  {
    name: 'Label',
    file: 'src/components/ui/Label.astro',
    what: 'Small text that names things. Write it in sentence case; caption is mono and CSS sets it in capitals.',
    api: ["variant: 'caption' (mono, above a heading) | 'meta' (text face, meta lines)", "as: 'span' | 'p' | 'h2' | 'h3' | 'div'"],
    classes: ['label', 'caption-sm'],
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
    what: 'A number that carries a point, or a few words on what changed for the client’s team. Only real numbers a buyer would repeat, always with a line that says what they are.',
    api: ['value; unit: small text after it', 'words: the value is a short phrase, at heading size', "size: 'lg' for a row of results | 'sm' inside a card or beside text", 'slot: one short line, links allowed'],
  },
  {
    name: 'List',
    file: 'src/components/ui/List.astro',
    what: 'What is in, and what is not. Short lines, one idea each, named by a Label above.',
    api: ['items: string[]', "kind: 'in' (tick) | 'out' (cross)", "size: 'md' | 'sm' inside cards"],
  },
  {
    name: 'Steps',
    file: 'src/components/ui/Steps.astro',
    what: 'Things that happen in order: how we work, how a project runs, a timeline. Not for things without an order.',
    api: ['items: { name, text?, when? }[]; when ("Week 1") replaces the number', "layout: 'row' (three to five short steps) | 'list' (longer text, narrow columns, timelines)", 'as: heading level of the names (default h3)'],
  },
  {
    name: 'Table',
    file: 'src/components/ui/Table.astro',
    what: 'Facts to compare. In a narrow column every row becomes a block, so it never scrolls sideways.',
    api: ["head: column names, the first may be ''", 'rows: string[][], HTML allowed; the first cell names the row', 'caption: what the table is'],
  },
  {
    name: 'Stage',
    file: 'src/components/ui/Stage.astro',
    what: 'A brand background with one thing on it: a code window, a screenshot, a phone. Never a paragraph.',
    api: ["ground: 'sky' (default) | 'ribbon' | 'bands' | 'tiles'; tone: 'light' | 'dark' (bands only)", "align: 'center' | 'bottom' (stands on the lower edge, cut off by it)", 'width: the widest the thing may get, in px', 'caption: one line below', 'slot: one Terminal, Media or image'],
  },
  {
    name: 'Media',
    file: 'src/components/ui/Media.astro',
    what: 'An image, a clip or a video, or the place where one will go. Placeholders never reach the live site.',
    api: ["kind: 'photo' | 'diagram' | 'screen' (silent loop with a pause button) | 'video' (the browser player)", 'src, alt, width, height; poster for clips; dark: the image for the dark theme', 'no src: a placeholder that shows note', "ratio: crops, e.g. '16 / 9'", 'caption: one line below', 'eager: only for the picture at the top of a page'],
  },
  {
    name: 'Terminal',
    file: 'src/components/ui/Terminal.astro',
    what: 'The dark window: three round lights, optional tabs and file name, a body in mono. For code and what a tool prints, nothing else.',
    api: ['src: file name on the right', 'tabsLabel: accessible name of the tab list', 'slot "tabs": buttons with class term-tab'],
    classes: ['term', 'term-bar', 'term-tabs', 'term-tab', 'term-src', 'term-body', 'term-cursor'],
  },
  {
    name: 'Tabs',
    file: 'src/components/ui/Tabs.astro',
    what: 'A row of tabs: the open one in ink with a line under it. Behaviour (selection, ← → Home End) from src/lib/tabs.ts, shared by every tab list including the dark windows.',
    api: ['label: accessible name of the tab list', 'fill: tabs share the row (a fixed set of steps)', 'children: <button role="tab" class="tab">, optional <span class="tab-k"> above the name', 'script: selectTab(tabs, i) and tabKeys(tabs, go) from src/lib/tabs.ts'],
    classes: ['tabs', 'tabs--fill', 'tab', 'tab-k'],
  },
  {
    name: 'Logo',
    file: 'src/components/ui/Logo.astro',
    what: 'The N mark, alone or with the name. Colour on light grounds, white on dark ones; auto follows the theme.',
    api: ["tone: 'auto' | 'color' | 'white' | 'white-tint' | 'auto-tint' (default auto); the tint ones keep the coloured corners on dark, for the header on a hero and the bar that follows it", 'name: adds Nicey beside the mark', 'size: mark height in px (default 40)', 'label: accessible name; leave it out when text next to it already says Nicey'],
  },
  {
    name: 'Light',
    file: 'src/components/ui/Light.astro',
    what: 'The brand light as a moving background. Fills its positioned parent, draws only on screen, holds still under reduced motion. Shape it in /tools/light.',
    api: ["tint: 'blue' | 'pink'", "tone: 'dark' (default) for white text | 'light', the white version, for navy text", 'seed, slide, angle, softness, waves, glow, speed, loop: as in the tool', 'at: { x, y } centre of the white glow', 'still: one frame'],
  },
  {
    name: 'Tiles',
    file: 'src/components/ui/Tiles.astro',
    what: 'The logo’s rounded squares as a background, turning near the mouse or a finger. Fills its positioned parent, holds still under reduced motion. Shape it in /tools/tiles.',
    api: ["mode: 'still' (default) | 'mouse' | 'loop'", 'turn, rest, reach, trail, size, gap, corner, speed, loop: as in the tool', 'removed: [column, row][] from the middle tile, tiles left out', 'at: [column, row], a spot the tiles stay turned around'],
  },
  {
    name: 'Bands',
    file: 'src/components/ui/Bands.astro',
    what: 'Upright columns of soft colour as a background. Still by default. Shape it in /tools/bands.',
    api: ["tone: 'light' for navy text | 'dark' for white text", 'moving: columns widen and narrow, colour climbs and sinks', 'seed, softness, travel, climb, grain, speed, loop, edges: as in the tool'],
  },
  {
    name: 'Ribbon',
    file: 'src/components/ui/Ribbon.astro',
    what: 'Strips of glass across the sky as a background, pink on the lower edge. Still by default. Shape it in /tools/ribbon.',
    api: ['moving: the strips slide, a glint runs down the edge', 'count, width, gap, pink, blur, travel, speed, loop, slide: as in the tool'],
  },
  {
    name: 'Ground',
    file: 'src/components/ui/Ground.astro',
    what: 'A still brand background by name. Fills its positioned parent. One per view, never under a paragraph. To make one move, use Tiles, Bands or Ribbon.',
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
