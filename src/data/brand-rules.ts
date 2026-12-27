/** The brand rules, once. /brand shows them to people, /brand.md gives them to agents. */
export const RULES: { title: string; items: string[] }[] = [
  {
    title: 'Type',
    items: [
      'Headlines in Stack Sans Headline Regular, sentence case, tracking 0. Never bold, never all capitals.',
      'Text in Hanken Grotesk. Slightly lighter for the sentence under a headline, Regular for the rest, Medium for buttons. Never in headlines.',
      'PT Serif italic for one word, once per page at most. It is the brand line’s voice, not a decoration.',
      'Mono only inside the terminal and windows that show raw code. Token names, file names, labels and numbers in text use the text font.',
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
