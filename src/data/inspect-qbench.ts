/**
 * What sits behind the QBench screen in the homepage hero. Read from Figma, 23 Dec 2026, not written by hand.
 * Where the parts are, and which share a token: the screen itself, file bGZgiGgcB8HYiVtdsmUm4a, frame 3061:47310
 * (1440 wide). That frame was drawn on the v1.0 library, so props, tokens and rules come from the same components in
 * the published "Design System v2.0" library; the colours are identical. Tokens are shown by their CSS name.
 * Badge is left out: on this frame it points straight at primitives, with no semantic token between.
 */
/** x, y, width, height in the frame, and the corner radius */
type Box = [number, number, number, number, number];

type Area = [number, number, number, number];

export interface Part {
  id: string;
  /** the component */
  name: string;
  /** the tab, when the component's name alone is taken */
  tab?: string;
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
  /** the part itself: it glows, so people see it can be opened */
  boxes: Box[];
  /** where pointing opens it: larger than the part, with its label or its whole row. x, y, width, height */
  areas: Area[];
  /** other parts that use the same token: outlined with it */
  also?: Box[];
  /** lines from the card (its top edge at x 1000, its right edge at y 758) to the part */
  lines: string[];
}

/** the parts that take their border from --border-default. Opening one outlines all the others */
const back: Box = [40, 96, 78, 32, 8];
const edit: Box = [1351, 396, 39, 24, 6];
const input: Box = [1146, 173, 244, 36, 8];
const select: Box = [1146, 581, 244, 36, 8];
const canvasTools: Box[] = [
  [334, 78, 44, 44, 8],
  [388, 78, 44, 44, 8],
  [442, 78, 44, 44, 8],
  [496, 78, 44, 44, 8],
];
const statusGroups: Box[] = [
  [40, 278, 264, 32, 6],
  [40, 446, 264, 32, 6],
  [40, 482, 264, 32, 6],
  [40, 518, 264, 32, 6],
];
const defaultBorder = {
  paints: 'border',
  token: '--border-default',
  alias: '--slate-200',
  hex: '#e2e8f0',
  usedBy: 'Input, Select, Back, Edit, canvas tools, status groups',
} as const;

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
    areas: [
      [964, 68, 164, 64],
      [1134, 734, 268, 72],
    ],
    lines: ['M1000 640V120', 'M1000 758H1142'],
  },
  {
    id: 'button-outline',
    name: 'Button',
    tab: 'Outline button',
    props: 'variant=outline tone=primary',
    ...defaultBorder,
    rule: 'Same Button, other props. One primary action per view.',
    boxes: [back, edit],
    areas: [
      [26, 80, 106, 64],
      [1134, 390, 268, 38],
    ],
    also: [input, select, ...canvasTools, ...statusGroups],
    lines: ['M380 758H319V138H79V132', 'M1000 640V436H1370V424'],
  },
  {
    id: 'input',
    name: 'Input',
    props: 'content=filled state=default',
    ...defaultBorder,
    rule: 'For text and numbers. To select an option, use Select.',
    boxes: [input],
    areas: [[1134, 136, 268, 82]],
    also: [select, back, edit, ...canvasTools, ...statusGroups],
    lines: ['M1000 640V191H1142'],
  },
  {
    id: 'select',
    name: 'Select',
    props: 'state=default showLabel=true',
    ...defaultBorder,
    rule: 'For one choice from a fixed list. For free text, use Input.',
    boxes: [select],
    areas: [[1134, 544, 268, 86]],
    also: [input, back, edit, ...canvasTools, ...statusGroups],
    lines: ['M1000 640V599H1142'],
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
    boxes: [[1358, 346, 32, 20, 10]],
    areas: [[1134, 328, 268, 62]],
    lines: ['M1000 640V335H1374V342'],
  },
];
