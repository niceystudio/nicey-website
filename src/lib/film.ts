import { selectTab, tabKeys } from './tabs';

/**
 * The engine behind the case-study films (src/directions/a/Film*.astro): a chapter bar over one stage, scenes that
 * play one after another while the stage is on screen, a cursor that moves to elements and clicks.
 * Each scene gives `play` (the animation; it checks `ctx.live(id)` between steps so a newer run can take over),
 * `set` (jump to its start or finished state) and `dur` (seconds, for the chapter's fill bar — measured play length, keep in sync when a scene changes).
 * The button in the bar (FilmBar.astro) pauses everything where it is; a scene picked while paused shows finished.
 * Reduced motion: every scene shows its finished state, the chapters switch scenes, no cursor.
 */
export interface FilmCtx {
  sleep: (ms: number) => Promise<void>;
  /** where `to` would put the cursor tip, relative to the stage */
  point: (el: Element, dx?: number, dy?: number) => { x: number; y: number };
  /** move the cursor tip onto `el`; `carry` moves another element along with it (a dragged item), offset from the tip */
  to: (el: Element, dx?: number, dy?: number, carry?: { el: HTMLElement; ox: number; oy: number }) => Promise<void>;
  click: () => Promise<void>;
  hideCursor: () => void;
  live: (id: number) => boolean;
  name: (el: HTMLElement, text: string, flash?: boolean) => void;
}
export interface FilmScene {
  play: (ctx: FilmCtx, id: number) => Promise<void>;
  set: (done: boolean) => void;
  dur: number;
}

export function mountFilm(root: HTMLElement, scenesFor: (root: HTMLElement) => FilmScene[]) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const stage = root.querySelector<HTMLElement>('.cw-stage')!;
  const cursor = root.querySelector<SVGElement>('.cw-cursor')!;
  const chs = Array.from(root.querySelectorAll<HTMLElement>('[data-cw-ch]'));
  const panes = Array.from(root.querySelectorAll<HTMLElement>('[data-cw-scene]'));
  const scenes = scenesFor(root);
  let run = 0;
  let visible = false;
  let paused = false;
  let playing = false; // a run is under way (or paused half way), so Play goes on from there
  // ?scene=2 opens a film on its second scene (review links)
  let cur = Math.min(Math.max(Number(new URLSearchParams(location.search).get('scene')) - 1 || 0, 0), scenes.length - 1);

  // stands still while paused, and never wakes a run that a newer one replaced
  let waits: { id: number; left: number; from: number; timer: number; done: () => void }[] = [];
  const arm = (w: (typeof waits)[number]) => {
    w.from = performance.now();
    w.timer = window.setTimeout(() => {
      waits = waits.filter((x) => x !== w);
      if (w.id === run) w.done();
    }, w.left);
  };
  const sleep = (ms: number) =>
    new Promise<void>((done) => {
      const w = { id: run, left: ms, from: 0, timer: 0, done };
      waits.push(w);
      if (!paused) arm(w);
    });
  let frozen: Animation[] = []; // the transitions and animations that were moving when it was paused
  const stop = () => {
    run++;
    playing = false;
    waits.forEach((w) => clearTimeout(w.timer));
    waits = [];
    frozen.forEach((a) => a.cancel()); // each jumps to where it was going
    frozen = [];
  };
  let last = { x: 0, y: 0 };
  // ?trace=1: record where the cursor tip really is every 40 ms (review only)
  if (new URLSearchParams(location.search).has('trace')) {
    const pts: string[] = [];
    const t0 = performance.now();
    setInterval(() => {
      const s0 = stage.getBoundingClientRect();
      const r = cursor.getBoundingClientRect();
      const on = getComputedStyle(cursor).opacity;
      pts.push(`${Math.round(performance.now() - t0)},${Math.round(r.left - s0.left)},${Math.round(r.top - s0.top)},${on},${cur}`);
      root.dataset.trace = pts.join(';');
    }, 40);
  }
  const ctx: FilmCtx = {
    sleep,
    live: (id) => id === run,
    hideCursor: () => cursor.classList.remove('is-shown'),
    point: (el, dx = 0.5, dy = 0.55) => {
      const s = stage.getBoundingClientRect();
      const r = el.getBoundingClientRect();
      return { x: r.left - s.left + r.width * dx, y: r.top - s.top + r.height * dy };
    },
    to: async (el, dx = 0.5, dy = 0.55, carry) => {
      const { x, y } = ctx.point(el, dx, dy);
      // first move after the cursor was hidden: appear a short way off the target and glide in,
      // instead of flying in from the stage corner or from the last scene's spot
      if (!cursor.classList.contains('is-shown')) {
        cursor.style.transition = 'none';
        cursor.style.translate = `${x + 56}px ${y + 40}px`;
        last = { x: x + 56, y: y + 40 };
        cursor.getBoundingClientRect();
        cursor.style.transition = '';
        cursor.classList.add('is-shown');
      }
      // travel time grows with the distance (short hops quick, trips across the stage unhurried)
      const d = Math.hypot(x - last.x, y - last.y);
      const ms = Math.round(Math.min(1100, Math.max(420, 380 + d * 0.75)));
      stage.style.setProperty('--move', `${ms}ms`);
      cursor.style.translate = `${x}px ${y}px`;
      if (carry) carry.el.style.translate = `${x + carry.ox}px ${y + carry.oy}px`;
      last = { x, y };
      await sleep(ms + 60);
    },
    click: async () => {
      cursor.classList.remove('is-click');
      cursor.getBoundingClientRect();
      cursor.classList.add('is-click');
      await sleep(240);
    },
    name: (el, text, flash = true) => {
      el.textContent = text;
      if (!flash) return;
      el.classList.add('is-live');
      setTimeout(() => el.classList.remove('is-live'), 1200);
    },
  };

  const show = (i: number, done = false) => {
    cur = i;
    panes.forEach((p, k) => (p.hidden = k !== i));
    chs.forEach((c, k) => {
      c.style.setProperty('--dur', done ? '0s' : `${scenes[k].dur}s`);
      c.classList.toggle('is-start', !done);
    });
    selectTab(chs, i);
    if (!reduced && !done) requestAnimationFrame(() => requestAnimationFrame(() => chs[i].classList.remove('is-start')));
    ctx.hideCursor();
  };

  if (reduced) {
    scenes.forEach((s) => s.set(true));
    show(cur);
    chs.forEach((c, i) => c.addEventListener('click', () => show(i)));
    tabKeys(chs, (i) => show(i));
    return;
  }

  async function loop(start: number) {
    stop();
    const id = run;
    playing = true;
    let i = start;
    while (visible && id === run) {
      show(i);
      await scenes[i].play(ctx, id);
      if (id !== run) return;
      i = (i + 1) % scenes.length;
    }
  }
  const pick = (i: number) => {
    if (paused) {
      stop();
      show(i, true);
      scenes[i].set(true);
    } else if (visible) loop(i);
    else show(i);
  };
  chs.forEach((c, i) => c.addEventListener('click', () => pick(i)));
  tabKeys(chs, pick);

  const button = root.querySelector<HTMLButtonElement>('[data-cw-play]');
  if (button) button.hidden = false;
  button?.addEventListener('click', () => {
    paused = !paused;
    button.toggleAttribute('data-on', !paused);
    button.setAttribute('aria-label', paused ? 'Play film' : 'Pause film');
    if (paused) {
      waits.forEach((w) => {
        clearTimeout(w.timer);
        w.left = Math.max(0, w.left - (performance.now() - w.from));
      });
      frozen = root.getAnimations({ subtree: true }).filter((a) => a.playState === 'running');
      frozen.forEach((a) => a.pause());
    } else if (playing) {
      frozen.forEach((a) => a.play());
      frozen = [];
      waits.forEach(arm);
    } else if (visible) loop(cur);
  });
  new IntersectionObserver(
    (es) => {
      visible = es[0].isIntersecting;
      if (paused) return; // it waits where it was paused
      if (visible) loop(cur);
      else stop();
    },
    { threshold: 0.3 },
  ).observe(stage);
}
