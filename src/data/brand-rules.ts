/** The brand rules, once. /brand shows them to people, /brand.md gives them to agents. */
export const RULES: { title: string; items: string[] }[] = [
  {
    title: 'Type',
    items: [
      'Headlines in Inter Display Medium, sentence case, tracking -1% to -3% from the token. Never bold, never all capitals.',
      'Text in Inter: Regular, and Medium for buttons, navigation and small headings (h4). Two weights on the whole site, 400 and 500.',
      'Happy Times, the serif, for a pull quote in an article, or one word in a headline. Once per view at most.',
      'IBM Plex Mono for the small label above a heading (in capitals, set by CSS), step numbers, token and file names, and code. Never for sentences.',
      'Sizes are fixed px and change at two widths: 1079px and below, 809px and below. Interface text (16, 14, 12) is the same on every screen. No clamp() for text.',
      'A small label above a heading only when it adds something the heading does not say.',
    ],
  },
  {
    title: 'Colour',
    items: [
      'White pages, navy text. Ice and pink are grounds and marks: on white they are too light for text or controls.',
      'Navy text on ice, pink and pale light. White text on navy and dark light.',
      'Blue leads. Pink light belongs to product design and packages; anywhere else pink is an edge or a corner.',
    ],
  },
  {
    title: 'Light and backgrounds',
    items: [
      'One moving thing per view. The moving light is for the hero and the closing section, the tiles turn near the mouse on the 404. Next to a demo or a clip the background stands still.',
      'One background per view, and never under a paragraph.',
      'Headlines on the dark light sit in its dark part in white, or in its pale part in navy. Never across the edge. On the white light text is always navy.',
    ],
  },
  {
    title: 'Layout and motion',
    items: [
      'Corners come from the logo: 24 for panels, 16 for windows and media, 10 for small controls. Buttons, the theme switch and the menu button are fully round.',
      'Text does not animate in. The background moves; the words hold still.',
      'No pixel patterns, no blocks behind headings, no terminal styling outside real code.',
    ],
  },
];
