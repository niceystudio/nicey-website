/**
 * What the tools in /studio have in common: settings bound to the form, undo, playing, PNG, MP4, copy and load.
 * A control's `name` is the setting it changes. The page itself only draws and handles the pointer.
 */
import { CUT_BAR, LOGO, LOGO_BOX, LOGO_NAME_AT, NAME } from './light-field';
import { loopVideo } from './loop-video';

export type Marks = {
  w: number;
  h: number;
  logoOn: boolean;
  logoX: number;
  logoY: number;
  headline: string;
  headlineSize: number;
  loop: number;
  speed: number;
  phase: number;
};
export const MARKS = { w: 2400, h: 1280, logoOn: true, logoX: 0.12, logoY: 0.87, headline: '', headlineSize: 0.08 };

type Setup<P extends Marks> = {
  /** file names, the storage key and the component: tiles becomes <Tiles /> */
  name: string;
  defaults: P;
  /** checks the settings that have no control, from storage or a paste */
  clean?: (raw: Record<string, unknown>, p: P) => void;
  /** draws the background. `dt` is seconds since the last one, Infinity in a video; true asks for another frame */
  draw: (ctx: CanvasRenderingContext2D, p: P, frame: number, dt: number, exporting: boolean) => boolean | void;
  dark?: (p: P) => boolean;
  /** false hides nothing but stops the clock: the tiles only have one when they turn on their own */
  hasLoop?: (p: P) => boolean;
  /** why there is no video right now */
  noVideo?: string;
  /** after every change */
  changed?: (p: P) => void;
  /** settings that belong to the picture, not to the component */
  props?: (p: P) => Record<string, unknown>;
};

const clone = <T,>(v: T): T => JSON.parse(JSON.stringify(v));
export const limit = (v: unknown, lo: number, hi: number, or: number) =>
  typeof v === 'number' && Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : or;

/** how long one loop takes, and what the speed slider says */
export const seconds = (p: { loop: number; speed: number }) => Math.round((p.loop / p.speed) * 10) / 10;
export const speedText = (p: { loop: number; speed: number }) => `${p.speed}× · ${seconds(p)} s loop`;

const HEADLINE = "'Stack Sans Headline', sans-serif";
let paths: Record<string, Path2D> | undefined;
function drawMarks(ctx: CanvasRenderingContext2D, p: Marks, white: boolean) {
  const { width: w, height: h } = ctx.canvas;
  const unit = Math.sqrt(w * h);
  paths ??= Object.fromEntries(Object.entries({ ...LOGO, cut: CUT_BAR, name: NAME }).map(([k, d]) => [k, new Path2D(d)]));
  const at = paths;
  if (p.logoOn) {
    // the mark and the name, centred on the point; sizes from Figma 79:138
    const k = (0.066 * unit) / 134.271;
    ctx.save();
    // whole in every format: never closer to an edge than half the mark
    const inside = (v: number, size: number, half: number) => Math.min(size - half - 67 * k, Math.max(half + 67 * k, v));
    ctx.translate(inside(p.logoX * w, w, 242 * k) - 242 * k, inside(p.logoY * h, h, 67 * k) - 67 * k);
    ctx.scale(k, k);
    const fill = (path: Path2D, color: string) => {
      ctx.fillStyle = color;
      ctx.fill(path);
    };
    ctx.save();
    ctx.scale(134.271 / LOGO_BOX, 134.271 / LOGO_BOX);
    if (white) {
      fill(at.blue, '#ffffff');
      fill(at.pink, '#ffffff');
      ctx.translate(-700.961, -540.961);
      fill(at.cut, '#ffffff');
    } else {
      fill(at.bar, '#081b30');
      ctx.globalCompositeOperation = 'multiply';
      ctx.globalAlpha = 0.29;
      fill(at.shadeRight, '#231f20');
      fill(at.shadeLeft, '#231f20');
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
      fill(at.blue, '#172f4a');
      fill(at.pink, '#f9b6e0');
    }
    ctx.restore();
    ctx.translate(...LOGO_NAME_AT);
    fill(at.name, white ? '#ffffff' : '#081b30');
    ctx.restore();
  }
  const box = headlineBox(ctx, p);
  if (box) {
    ctx.save();
    ctx.font = `400 ${box.size}px ${HEADLINE}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = white ? '#ffffff' : '#081b30';
    box.lines.forEach((t, i) => ctx.fillText(t, w / 2, h / 2 + (i - (box.lines.length - 1) / 2) * box.size * 1.08));
    ctx.restore();
  }
}
/** the headline fits the width whatever the size says */
export function headlineBox(ctx: CanvasRenderingContext2D, p: Marks) {
  const lines = p.headline.split('\n').map((t) => t.trim());
  while (lines.length && !lines.at(-1)) lines.pop();
  if (!lines.length) return null;
  const { width: w, height: h } = ctx.canvas;
  let size = p.headlineSize * Math.sqrt(w * h);
  ctx.save();
  ctx.font = `400 ${size}px ${HEADLINE}`;
  const wide = Math.max(...lines.map((t) => ctx.measureText(t).width));
  ctx.restore();
  const fit = Math.min(1, (w * 0.9) / wide, (h * 0.9) / (lines.length * size * 1.08));
  size *= fit;
  return { lines, size, w: wide * fit, h: lines.length * size * 1.08 };
}

export type Studio<P> = {
  p: P;
  canvas: HTMLCanvasElement;
  /** changes settings as one undo step */
  change: (f: () => void) => void;
  /** opens an undo step for a drag; call `update` while it goes on */
  begin: () => void;
  update: () => void;
  redraw: () => void;
  play: (on: boolean) => void;
  busy: () => boolean;
  say: (text: string) => void;
  /** a pointer as a fraction of the picture */
  point: (e: PointerEvent | MouseEvent) => { x: number; y: number };
};

export function openStudio<P extends Marks>(o: Setup<P>): Studio<P> {
  const KEY = `nicey-${o.name}:last`;
  const root = document.getElementById('tool')!;
  const canvas = document.getElementById('stage') as HTMLCanvasElement;
  const form = document.getElementById('controls') as HTMLFormElement;
  const note = document.getElementById('note')!;
  const byId = (id: string) => document.getElementById(id) as HTMLButtonElement;
  const ctx = canvas.getContext('2d', { alpha: false })!;
  const say = (text: string) => (note.textContent = text);
  const controls = [...form.querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>('[name]')];
  const get = (p: P, k: string) => (p as unknown as Record<string, unknown>)[k];
  const set = (p: P, k: string, v: unknown) => ((p as unknown as Record<string, unknown>)[k] = v);

  // ---- settings: anything pasted or stored is checked against the controls' own limits ----
  function clean(raw: any): P {
    const p = clone(o.defaults);
    if (!raw || typeof raw !== 'object') return p;
    for (const c of controls) {
      const v = raw[c.name];
      if (c.name === 'format') {
        if ([...(c as HTMLSelectElement).options].some((x) => x.value === `${raw.w}x${raw.h}`)) [p.w, p.h] = [raw.w, raw.h];
      } else if (c.type === 'range' || c.type === 'number') {
        const i = c as HTMLInputElement;
        set(p, c.name, limit(v, Number(i.min), Number(i.max), get(p, c.name) as number));
      } else if (c.type === 'checkbox') {
        if (typeof v === 'boolean') set(p, c.name, v);
      } else if (c.type === 'radio') {
        if ((c as HTMLInputElement).value === v) set(p, c.name, v);
      } else if (typeof v === 'string') set(p, c.name, v.slice(0, 160));
    }
    p.phase = limit(raw.phase, 0, 1, 0);
    p.loop = limit(raw.loop, 6, 60, p.loop); // settings from before there was a speed
    o.clean?.(raw, p);
    return p;
  }

  const p = clone(o.defaults);
  const replace = (next: P) => Object.assign(p, clone(next));
  try {
    const last = localStorage.getItem(KEY);
    if (last) replace(clean(JSON.parse(last)));
  } catch {}
  const save = () => {
    try {
      localStorage.setItem(KEY, JSON.stringify(p));
    } catch {}
  };

  // ---- drawing ----
  let playing = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  let recording = false;
  let failed = false;
  let clock = 0;
  let queued = false;
  const loops = () => o.hasLoop?.(p) ?? true;
  const paint = (to: CanvasRenderingContext2D, q: P, frame: number, dt: number, exporting: boolean) => {
    const more = o.draw(to, q, frame, dt, exporting);
    drawMarks(to, q, o.dark?.(q) ?? false);
    return !!more;
  };
  function resize() {
    root.style.setProperty('--ratio', String(p.w / p.h));
    const w = Math.max(2, Math.round(Math.min(canvas.clientWidth * devicePixelRatio, 1800, p.w)));
    const h = Math.round((w * p.h) / p.w);
    if (canvas.width !== w || canvas.height !== h) [canvas.width, canvas.height] = [w, h];
  }
  function tick(now: number) {
    queued = false;
    if (recording || failed) return;
    const dt = Math.min(now - clock, 100) / 1000;
    clock = now;
    const running = playing && loops();
    // a tab coming back from the background carries on, it doesn't jump
    if (running) p.phase = (p.phase + (dt * p.speed) / p.loop) % 1;
    try {
      const more = paint(ctx, p, running ? Math.floor(now / 83) % 97 : 0, dt, false);
      if (running || more) redraw();
    } catch (e) {
      failed = true;
      say((e as Error).message);
    }
  }
  function redraw() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(tick);
  }

  // ---- controls ----
  const past: P[] = [];
  const begin = () => {
    past.push(clone(p));
    if (past.length > 80) past.shift();
  };
  function sync() {
    for (const c of controls) {
      const v = c.name === 'format' ? `${p.w}x${p.h}` : get(p, c.name);
      if (c.type === 'checkbox') (c as HTMLInputElement).checked = !!v;
      else if (c.type === 'radio') (c as HTMLInputElement).checked = (c as HTMLInputElement).value === v;
      else if (c.value !== String(v)) c.value = String(v);
    }
    update();
  }
  function update() {
    for (const r of form.querySelectorAll<HTMLInputElement>('input[type=range]'))
      r.closest('label')!.querySelector('output')!.textContent = String(Math.round(Number(r.value) * 1000) / 1000) + (r.dataset.unit ?? '');
    const speed = form.querySelector('[name=speed]')!.closest('label')!.querySelector('output')!;
    speed.textContent = loops() ? speedText(p) : `${p.speed}×`;
    root.dataset.tone = o.dark?.(p) ? 'dark' : 'light';
    byId('play').textContent = playing ? 'Pause' : 'Play';
    byId('play').disabled = recording || !loops();
    byId('undo').disabled = recording || !past.length;
    resize();
    save();
    o.changed?.(p);
    redraw();
  }
  form.addEventListener('submit', (e) => e.preventDefault());
  let editing: EventTarget | null = null; // one drag of a slider is one undo step
  form.addEventListener('input', (e) => {
    const c = e.target as HTMLInputElement;
    if (!c.name) return;
    if (editing !== c) begin();
    editing = c;
    if (c.name === 'format') [p.w, p.h] = c.value.split('x').map(Number);
    else if (c.type === 'checkbox') set(p, c.name, c.checked);
    else if (c.type === 'range' || c.type === 'number') set(p, c.name, limit(c.valueAsNumber, Number(c.min), Number(c.max), get(p, c.name) as number));
    else set(p, c.name, c.value);
    update();
  });
  form.addEventListener('change', () => (editing = null));
  const change = (f: () => void) => {
    begin();
    f();
    sync();
  };
  byId('undo').onclick = () => {
    const before = past.pop();
    if (before) replace({ ...before, phase: p.phase });
    sync();
  };
  byId('reset').onclick = () => {
    change(() => replace({ ...o.defaults, w: p.w, h: p.h }));
    say('Back to the start. Undo brings your version back.');
  };
  const play = (on: boolean) => {
    playing = on;
    update();
  };
  byId('play').onclick = () => {
    say('');
    play(!playing);
  };

  // ---- export ----
  const fileName = (w: number, h: number, ext: string) => `nicey-${o.name}-${w}x${h}.${ext}`;
  function download(blob: Blob, name: string) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 10_000);
  }
  const fontReady = document.fonts.load(`400 84px ${HEADLINE}`).catch(() => {});

  async function png(scale: number) {
    const out = document.createElement('canvas');
    [out.width, out.height] = [p.w * scale, p.h * scale];
    const shot = clone(p);
    say('Drawing the PNG…');
    await fontReady;
    try {
      paint(out.getContext('2d', { alpha: false })!, shot, 0, 0, true);
      const blob = await new Promise<Blob | null>((done) => out.toBlob(done, 'image/png'));
      if (!blob) throw new Error('The browser could not make a PNG this big. Try 1×.');
      download(blob, fileName(out.width, out.height, 'png'));
      say(`Saved a ${out.width}×${out.height} PNG.`);
    } catch (e) {
      say((e as Error).message);
    }
    redraw();
  }
  byId('png1').onclick = () => png(1);
  byId('png2').onclick = () => png(2);

  let job: AbortController | null = null;
  byId('video').onclick = async () => {
    if (job) return job.abort();
    if (!loops()) return say(o.noVideo ?? 'There is no loop to record.');
    job = new AbortController();
    const shot = clone(p);
    const locked = [...form.querySelectorAll<HTMLInputElement>('input, select, textarea, button')].filter((el) => el.id !== 'video');
    recording = true;
    locked.forEach((el) => (el.disabled = true));
    byId('video').textContent = 'Cancel video';
    try {
      await fontReady;
      const blob = await loopVideo(shot, job.signal, (done) => say(`Making the video, ${Math.floor(done * 100)}%`), (to, phase, frame) => {
        paint(to, { ...shot, phase }, frame, Infinity, true);
      });
      if (blob) {
        download(blob, fileName(shot.w, shot.h, 'mp4'));
        say(`Saved a ${seconds(shot)} second loop as MP4.`);
      } else say('Video cancelled.');
    } catch (e) {
      say((e as Error).message);
    }
    job = null;
    recording = false;
    locked.forEach((el) => (el.disabled = false));
    byId('video').textContent = 'Video, one loop';
    update();
  };

  const toClipboard = async (text: string, done: string) => {
    try {
      await navigator.clipboard.writeText(text);
      say(done);
    } catch {
      say('The browser blocked the clipboard.');
    }
  };
  byId('copy').onclick = () => toClipboard(JSON.stringify(p, null, 2), 'Settings copied.');
  byId('props').onclick = () => {
    const mine = { ...clone(p), ...o.props?.(p) } as Record<string, unknown>;
    const skip = new Set(Object.keys(MARKS));
    const start = o.defaults as unknown as Record<string, unknown>;
    const props = Object.entries(mine)
      .filter(([k, v]) => !skip.has(k) && k !== 'phase' && v !== undefined && (o.props?.(p)[k] !== undefined || JSON.stringify(v) !== JSON.stringify(start[k])))
      .map(([k, v]) => (v === true ? k : typeof v === 'string' ? `${k}="${v}"` : `${k}={${JSON.stringify(v)}}`));
    const tag = o.name[0].toUpperCase() + o.name.slice(1);
    void toClipboard(`<${[tag, ...props].join(' ')} />`, `Copied for the site, as <${tag} />.`);
  };
  byId('load').onclick = () => {
    const raw = prompt('Paste settings:');
    if (!raw) return;
    try {
      const next = clean(JSON.parse(raw));
      change(() => replace(next));
      say('Settings loaded.');
    } catch {
      say('Those are not settings from this tool.');
    }
  };

  new ResizeObserver(() => {
    resize();
    redraw();
  }).observe(canvas);
  addEventListener('pagehide', save);
  void fontReady.then(redraw);
  queueMicrotask(sync); // after the page has its tool
  return {
    p,
    canvas,
    change,
    begin,
    update,
    redraw,
    play,
    busy: () => recording,
    say,
    point(e) {
      const r = canvas.getBoundingClientRect();
      return { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height };
    },
  };
}
