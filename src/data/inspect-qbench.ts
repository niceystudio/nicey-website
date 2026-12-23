/**
 * What sits behind the QBench screen in the homepage hero. Read from Figma, 23 Dec 2026, not written by hand.
 * Where the parts are, and which share a token: the screen itself, file bGZgiGgcB8HYiVtdsmUm4a, frame 3061:47310
 * (1440 wide). That frame was drawn on the v1.0 library, so props, tokens and rules come from the same components in
 * the published "Design System v2.0" library; the colours are identical. Tokens are shown by their CSS name.
 * Badge is left out: on this frame it points straight at primitives, with no semantic token between.
 */
/** x, y, width, height in the frame, and the corner radius */
type Box = [number, number, number, number, number];

export interface Part {
  id: string;
  name: string;
  /** variant properties, as the library spells them */
  props: string;
  /** what the token paints */
  paints: 'background' | 'border';
  token: string;
  /** the primitive it points at */
  alias: string;
  hex: string;
  usedBy: string;
  rule: string;
  /** the part itself: point at it to open its card */
  boxes: Box[];
  /** other parts that use the same token: outlined with it */
  also?: Box[];
  /** lines from the card (its top edge at x 1000, its right edge at y 758) to the part */
  lines: string[];
}

export const parts: Part[] = [
  {
    id: 'button',
    name: 'Button',
    props: 'variant=solid tone=primary',
    paints: 'background',
    token: '--component-button-surface-solid-primary-default',
    alias: '--primary-800',
    hex: '#244d9e',
    usedBy: 'Publish Workflow, Save',
    rule: 'For actions. To navigate, use TextLink.',
    boxes: [
      [978, 84, 138, 32, 8],
      [1146, 750, 244, 40, 8],
    ],
    lines: ['M1000 640V120', 'M1000 758H1142'],
  },
  {
    id: 'input',
    name: 'Input',
    props: 'content=filled state=default',
    paints: 'border',
    token: '--border-default',
    alias: '--slate-200',
    hex: '#e2e8f0',
    usedBy: 'Select, Back, Edit, canvas tools, status groups',
    rule: 'For text and numbers. To select an option, use Select.',
    boxes: [[1146, 173, 244, 36, 8]],
    also: [
      [1146, 581, 244, 36, 8],
      [1351, 396, 39, 24, 6],
      [40, 96, 78, 32, 8],
      [334, 78, 44, 44, 8],
      [388, 78, 44, 44, 8],
      [442, 78, 44, 44, 8],
      [496, 78, 44, 44, 8],
      [40, 278, 264, 32, 6],
      [40, 446, 264, 32, 6],
      [40, 482, 264, 32, 6],
      [40, 518, 264, 32, 6],
    ],
    lines: ['M1000 640V191H1142'],
  },
  {
    id: 'switch',
    name: 'Switch',
    props: 'on=true state=default',
    paints: 'background',
    token: '--component-switch-surface-track-checked-default',
    alias: '--primary-600',
    hex: '#4074c7',
    usedBy: 'Require Fields',
    rule: 'For immediate settings. For one choice, use RadioButton.',
    boxes: [
      [1358, 346, 32, 20, 10],
    ],
    lines: ['M1000 640V335H1374V342'],
  },
];
