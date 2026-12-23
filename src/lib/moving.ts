/** What every moving background on the site does: draw only on screen, 30 frames a second, still under reduced motion. */

const FRAME = 1000 / 30;
export const reduced = () => matchMedia('(prefers-reduced-motion: reduce)');

/** starts each box after the page has painted: a background is decoration, the text comes first */
export function eachBackground(selector: string, start: (box: HTMLElement) => void) {
  const later = window.requestIdleCallback ?? ((f: () => void) => setTimeout(f, 200));
  document.querySelectorAll<HTMLElement>(selector).forEach((box) => later(() => start(box)));
}

/**
 * Draws into `box` while it is on screen and moves `p.phase` on. `make` runs when the box is first seen, so a background
 * nobody reaches costs nothing. While the drawing shows, the box carries `data-live`; without it, its own CSS stands in.
 */
export function moveInView(
  box: HTMLElement,
  p: { phase: number; loop: number; speed: number },
  still: boolean,
  make: () => { canvas: HTMLCanvasElement; render: (w: number, h: number, frame: number) => void },
) {
  const calm = reduced();
  let art: ReturnType<typeof make> | undefined;
  let visible = false;
  let queued = 0;
  let last = 0;
  const moving = () => visible && !calm.matches && !still;

  function draw() {
    // soft light needs few pixels: 1400 across is plenty on any screen
    const scale = Math.min(1, 1400 / (box.clientWidth || 1));
    const w = Math.max(2, Math.round(box.clientWidth * scale));
    const h = Math.max(2, Math.round(box.clientHeight * scale));
    try {
      art ??= make();
      art.render(w, h, moving() ? Math.floor(last / 83) % 97 : 0);
    } catch {
      art?.canvas.remove(); // back to the stand-in
      delete box.dataset.live;
      observer.disconnect();
      resize.disconnect();
      visible = false;
      return;
    }
    if (box.dataset.live === undefined) {
      box.append(art.canvas);
      box.dataset.live = '';
    }
  }
  function tick(now: number) {
    queued = 0;
    if (!moving()) return;
    if (now - last >= FRAME - 2) {
      p.phase = (p.phase + (Math.min(now - last, 100) / 1000) * (p.speed / p.loop)) % 1;
      last = now;
      draw();
    }
    queued = requestAnimationFrame(tick);
  }
  const wake = () => {
    if (moving() && !queued) queued = requestAnimationFrame(tick);
  };
  const observer = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible) draw();
    wake();
  });
  const resize = new ResizeObserver(() => visible && draw());
  observer.observe(box);
  resize.observe(box);
  calm.addEventListener('change', wake);
}
