/**
 * The moving tab icon, on the pages with the two-colour logo: the top right corner is pink, then the bottom left one is blue.
 * Browsers don't play animation inside an SVG icon, so this redraws the icon frame by frame.
 * Without it (no script, reduced motion) the tab keeps the still public/favicon.svg.
 */
import { CUT_BAR, LOGO, LOGO_BOX } from './light-field';
import { LOGO_CORNERS } from './logo-corners';

const HOLD = 4000;
const FADE = 900;
const FRAMES = 12;

const { left: BLUE, right: PINK } = LOGO_CORNERS.both;
// a corner without its colour: navy in a light browser, white in a dark one
const OFF = { light: LOGO_CORNERS.blue.right, dark: '#ffffff' };

const channels = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
function mix(from: string, to: string, t: number) {
  const b = channels(to);
  return `rgb(${channels(from).map((a, i) => Math.round(a + (b[i] - a) * t)).join(' ')})`;
}

/** the icon with this much blue (bottom left) and pink (top right), 0 to 1 */
function draw(dark: boolean, blue: number, pink: number) {
  const off = dark ? OFF.dark : OFF.light;
  const bar = dark
    ? `<path d="${CUT_BAR}" transform="translate(-700.961 -540.961)" fill="#ffffff"/>`
    : `<path d="${LOGO.bar}" fill="#081b30"/><g fill="#231f20" opacity=".29" style="mix-blend-mode:multiply"><path d="${LOGO.shadeRight}"/><path d="${LOGO.shadeLeft}"/></g>`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${LOGO_BOX} ${LOGO_BOX}">${bar}<path d="${LOGO.blue}" fill="${mix(off, BLUE, blue)}"/><path d="${LOGO.pink}" fill="${mix(off, PINK, pink)}"/></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

export function animateFavicon(link: HTMLLinkElement) {
  const still = link.href;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  // the browser's theme, not the site's: the icon sits on the browser's own bar
  const night = matchMedia('(prefers-color-scheme: dark)');
  let timer = 0;
  // the still icon has both colours, so the first fade only takes the blue away
  let from = { blue: 1, pink: 1 };
  let to = { blue: 0, pink: 1 };
  let frame = 0;

  const show = () => {
    const t = frame / FRAMES;
    const k = t * t * (3 - 2 * t);
    link.href = draw(night.matches, from.blue + (to.blue - from.blue) * k, from.pink + (to.pink - from.pink) * k);
  };
  const tick = () => {
    frame += 1;
    show();
    if (frame < FRAMES) {
      timer = window.setTimeout(tick, FADE / FRAMES);
      return;
    }
    from = to;
    to = { blue: from.pink, pink: from.blue };
    frame = 0;
    timer = window.setTimeout(tick, HOLD);
  };
  const run = () => {
    clearTimeout(timer);
    if (reduced.matches) {
      link.href = still;
      return;
    }
    show();
    if (!document.hidden) timer = window.setTimeout(tick, frame ? FADE / FRAMES : HOLD);
  };

  document.addEventListener('visibilitychange', run);
  reduced.addEventListener('change', run);
  night.addEventListener('change', run);
  run();
}
