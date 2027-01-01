/** Copy that carries a Markdown link, `[words](https://…)`, as HTML. The Markdown twin prints the same string as it is. */
const escape = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export const inlineLinks = (text: string) =>
  escape(text).replace(
    /\[([^\]]+)\]\((https:\/\/[^)\s]+)\)/g,
    '<a href="$2" class="cp-client" target="_blank" rel="noopener">$1<span class="sr-only"> (opens in a new tab)</span></a>',
  );
