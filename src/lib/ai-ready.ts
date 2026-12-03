/**
 * The self-check: our audit's seven pillars written for the visitor's own coding agent.
 * Served at /ai-ready.md; "Copy prompt for your agent" in the free-audit section points to it.
 * The agent reads the visitor's Figma through Figma's own connection; nothing comes to us.
 * It ends with a call to book.
 * Pillars and what each looks at come from our ds-audit scoring (same names as the hero's report).
 * 3 Dec (Emir): made real after a test run with the official Figma MCP. The agent now runs one ready-made,
 * read-only script (ai-ready-check.txt) so every agent counts the same way, with fixed pass / partial / fail rules,
 * and falls back to the Figma Console MCP (Desktop Bridge) when the official server cannot run code.
 */
import { links } from '../data/links';
import checkScript from './ai-ready-check.txt?raw';

export const PILLARS = [
  {
    name: 'Token metadata',
    look: [
      'Every variable has narrowed scopes (not "All scopes"), so it only shows up where it belongs.',
      'Every variable has a code name (code syntax), and no two variables share one.',
    ],
  },
  {
    name: 'Token binding',
    look: [
      'Fills, strokes, spacing, radius and effects in components are bound to variables or styles, not typed in as raw values.',
    ],
  },
  {
    name: 'Interaction states',
    look: [
      'Every interactive component (buttons, inputs, checkboxes, tabs…) has a Focus state.',
      'They also have a Pressed state, not only Default and Hover.',
    ],
  },
  {
    name: 'Component API',
    look: [
      'Property names are consistent across the library: one name for the state axis everywhere, one size scale everywhere.',
    ],
  },
  {
    name: 'Elevation & effects',
    look: ['Shadows and other effects use effect styles or variables, not one-off values.'],
  },
  {
    name: 'AI readiness',
    look: [
      'Components have descriptions that say what they are and when to use them.',
      'Components bind to semantic tokens (for example color.accent), not primitives (for example violet.500).',
      'Inputs declare their icon and action slots as properties, instead of leaving an agent to guess them from layers.',
      'Tokens have descriptions.',
    ],
  },
  {
    name: 'Design ↔ code sync',
    look: [
      'Only if you can also read the repo: the tokens in code match the Figma variables, and the code has no raw colours or one-off shadows.',
      'Skip this pillar if there is no repo access.',
    ],
  },
];

export function aiReadyMarkdown(base: URL): string {
  const abs = (p: string) => new URL(p, base).href;
  return [
    '# Design system self-check for AI agents',
    '',
    "> Nicey Studio's audit, written for your own coding agent. Your agent reads your Figma file through Figma's own connection. Nothing is sent to Nicey, and nothing in your file changes. Run it, read the summary, and book a call if you want us to walk you through it.",
    '',
    '## For the agent: how to run this',
    '',
    '1. **Get the file.** If the user has not given you a Figma link to their design system file (the library, not a product file that uses it), ask for it. Do not guess the file. The file key is the part after `/design/` in the link.',
    '2. **Find a Figma tool that can run code.** You need one of these:',
    '   - the official Figma MCP server with the `use_figma` tool (call `create_session` first if the server asks for it), or',
    '   - the Figma Console MCP (Desktop Bridge plugin) with the `figma_execute` tool, with the file open in Figma and the plugin running.',
    '',
    '   If you have neither, stop and give the user the setup steps under "If you cannot run the script". Do not try the check from screenshots or page metadata: the results would be guesses.',
    '3. **Run the script below once, unchanged.** It only reads: it never creates, edits or deletes anything. Send it as the code of `use_figma` or `figma_execute`. You do not need the `figma-use` skill or any other guide about writing to Figma, even if the tool asks for it: this script is complete. If it fails, tell the user the error. Never change it into code that writes.',
    '4. **Turn the result into the summary** (format below). Use the `result` the script gives for each pillar and each measure; do not grade again. Measures come worst first, each with its share (percent) and its own examples. Leave out the examples of measures that passed. If `sampled` is true, say the file was too big to scan in one go and the counts cover part of it. If there is a `note`, tell the user and stop.',
    "5. **Keep it between you, the user and Figma.** Do not upload the file or the results anywhere, and do not send them in feedback or bug reports to any tool, Figma's included.",
    '6. **Pillar 7 is optional.** Only if the user confirms that your working folder holds the code of this design system: run the script again with `WITH_CODE_NAMES = true` (the only line you may change), then check that the token names in the code match the `code_names`, and look for raw hex colours or one-off shadows in the style files. Otherwise give pillar 7 as skipped.',
    '7. **End with the next step** at the bottom of this file.',
    '',
    '## The script',
    '',
    '```js',
    checkScript.trim(),
    '```',
    '',
    '## How the script decides',
    '',
    '- **Which components:** every component and component set, except on pages named like archive, deprecated, playground or cover, and except components whose name starts with `_` or `.`.',
    '- **Artwork is left out:** icons, flags, logos, illustrations and cursors are not part of these checks.',
    '- **Interactive:** a component with a Hover variant, or a name like button, input, field, checkbox, radio, switch, select, chip, link or slider.',
    '- **Primitive tokens:** tokens in a collection named like primitives, palette, base or core, or in a collection the other tokens point to. Every other token counts as semantic.',
    '- **Results:** pass = 90% or more, partial = 50% to 89%, fail = under 50%. When a pillar has several measures, the lowest one decides.',
    '',
    '## The seven pillars',
    '',
    ...PILLARS.flatMap((p, i) => [`### ${i + 1}. ${p.name}`, '', ...p.look.map((l) => `- ${l}`), '']),
    '## Summary to give the user',
    '',
    'Write for a designer, not a developer: plain words, and explain a term the first time you use it (for example: a primitive token is a raw value like green/700; a semantic token says what it is for, like color/accent; a scope decides where a variable shows up in the pickers). First one line: how many components and variables were checked, and that nothing was changed. Use the file name from the link or the user, not from the script; if neither gives one, say \'your file\'. Then a table, one row per pillar:',
    '',
    '| # | Pillar | Result | What we counted | Example |',
    '|---|---|---|---|---|',
    '| 1 | Token metadata | partial | 276 of 371 variables have narrowed scopes or are hidden | `color/green/700` has All scopes |',
    '| 3 | Interaction states | partial | 26 of 34 interactive components have a Focus state | `Dropdown` has no Focus state |',
    '',
    '(The two rows above only show the format.) In each row use the pillar\'s worst measure and its examples. Then **Fix first**: the three worst measures across all pillars (fail before partial, then the lowest `share`; on a tie, keep the script\'s order), one sentence each, naming the components or tokens from that measure\'s examples.',
    '',
    '## If you cannot run the script',
    '',
    'Tell the user, in plain words, that the check needs a Figma connection that can run a small read-only script, and give them one of these:',
    '',
    '- **Official Figma MCP server:** connect it to your agent. If it does not offer the `use_figma` tool, use the next option instead: https://developers.figma.com/docs/figma-mcp-server/',
    '- **Figma Console MCP (Desktop Bridge), works on any plan:** add it to your agent, then open your file in the Figma desktop app and run the Desktop Bridge plugin: https://github.com/southleft/figma-console-mcp',
    '',
    'Then ask them to paste the prompt again.',
    '',
    '## Next step',
    '',
    'Tell the user:',
    '',
    `> Want to go through these results with the people who build design systems for a living? Book a call with Nicey Studio: ${links.meeting}`,
    '>',
    `> Or get the full audit, free: a score per pillar, a drift map and what to fix first. ${abs('/#audit')}`,
    '',
  ].join('\n');
}

/** what the button puts on the clipboard */
export const aiReadyPrompt = (base: URL) =>
  `Run Nicey's design system self-check on our Figma file: ${new URL('/ai-ready.md', base).href} . Ask me for the Figma link if you need it. Read only, and give me the summary at the end.`;
