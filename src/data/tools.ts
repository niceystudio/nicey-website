/** The studio tools, for the overview on /tools and the sidebar on every tools page. A new tool in src/pages/tools gets a line here. */
export const tools = [
  { id: 'light', name: 'Light', what: 'A moving curtain of light, dark or white, in blue or pink. For heroes, launch posts and covers with one short line.', hand: 'Drag the logo to move the light, drag the curtain to fold it.' },
  { id: 'bands', name: 'Bands', what: 'Upright columns of soft colour, light or dark. For wide covers, slides and quotes.', hand: 'Drag a column to move it or make it wider.' },
  { id: 'ribbon', name: 'Ribbon', what: 'Two strips of glass across a clear sky. For product shots, with room for a screen or the logo.', hand: 'Drag a strip to slide it across.' },
  { id: 'tiles', name: 'Tiles', what: 'The logo’s squares in a grid, turning near the mouse. For playful moments: events, hiring, the 404.', hand: 'Move the mouse to turn them, click one to take it out.' },
] as const;

/** the sidebar, group by group */
export const toolsNav: { label?: string; items: { name: string; href: string }[] }[] = [
  { items: [{ name: 'Overview', href: '/tools' }, ...tools.map((t) => ({ name: t.name, href: `/tools/${t.id}` }))] },
  {
    label: 'Also useful',
    items: [
      { name: 'Brand page', href: '/brand' },
      { name: 'Brand for agents', href: '/brand.md' },
      { name: 'Pixel field', href: '/tools/field' },
    ],
  },
];
