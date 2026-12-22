/**
 * The Nicey light: a slow curtain of light, drawn live. Used by /studio/light.
 *
 * The look comes from two frames in Figma (Branding, 186:13 blue and 186:26 pink). Both are one still image with a
 * colour laid over it and a blurred white circle behind the logo. FOLDS is that image described as five soft folds,
 * fitted to it (about 1% off in brightness), so phase 0 is the Figma frame and everything after it is motion.
 *
 * All motion is a whole number of turns of one phase (0..1), so every loop closes without a cut.
 */
import { mulberry32 } from './pixel-field';

export type Tint = 'blue' | 'pink';
export type Pull = { x: number; y: number; dx: number; dy: number };

export type LightParams = {
  tint: Tint;
  w: number;
  h: number;
  /** 0 is the Figma pose; any other number is a new arrangement of the same folds */
  seed: number;
  /** degrees added to the folds' own diagonal */
  angle: number;
  /** multiplies the width of every fold; 1 is the Figma image */
  softness: number;
  /** slides the curtain up; the two Figma frames crop the same image at different heights */
  slide: number;
  /** strength of the white glow behind the logo; 1 is Figma */
  glow: number;
  /** 1 is the grain measured in the Figma image */
  grain: number;
  /** seconds for one full loop */
  loop: number;
  /** where in the loop the picture is, 0..1 */
  phase: number;
  /** centre of the logo, as a fraction of the canvas */
  logo: { x: number; y: number };
  /** the glow's centre, measured from the logo's, in canvas units */
  glowOffset: { x: number; y: number };
  logoOn: boolean;
  taglineOn: boolean;
  /** curtain drags, oldest first */
  pulls: Pull[];
};

const FRAME = { w: 2400, h: 1280 };
/** one canvas unit: the square root of the area, so the logo keeps its weight in any format */
const UNIT = Math.sqrt(FRAME.w * FRAME.h);
const ASPECT = FRAME.w / FRAME.h;
export const MAX_PULLS = 8;

export const BLUE_FRAME: LightParams = {
  tint: 'blue',
  ...FRAME,
  seed: 0,
  angle: 0,
  softness: 1,
  slide: 0,
  glow: 1,
  grain: 1,
  loop: 20,
  phase: 0,
  logo: { x: 1946 / FRAME.w, y: 973 / FRAME.h },
  glowOffset: { x: -99.3 / UNIT, y: 486 / UNIT },
  logoOn: true,
  taglineOn: true,
  pulls: [],
};

export const PINK_FRAME: LightParams = {
  ...BLUE_FRAME,
  tint: 'pink',
  slide: 0.163,
  logo: { x: 2074 / FRAME.w, y: 964 / FRAME.h },
  glowOffset: { x: -227.5 / UNIT, y: 316 / UNIT },
};

/** brightness to colour, 17 even steps from black to white, sampled from the tinted Figma image */
export const RAMPS: Record<Tint, string[]> = {
  blue: '#00070c #001421 #022742 #0f3956 #1e4968 #2d5979 #3c6a8a #4b7a9b #5b8aac #6a9abc #7caacc #8cbada #9dc9e9 #b0d9f6 #c9e6fa #e6f3fd #f3fafe'.split(' '),
  pink: '#0e0109 #260219 #480730 #5c1542 #6e2453 #7f3363 #914374 #a25284 #b36195 #c371a5 #d382b5 #e193c4 #efa4d3 #fcb6e2 #fecdec #ffe8f6 #fff4fb'.split(' '),
};

/** offset, slope across, slope down: dark at the top, light at the bottom */
const BASE = [-3.0189, 0.4379, 4.3391];
/** x, y, angle, bend, width below, width above, strength, length */
const FOLDS = [
  [1.0605, 1.2795, 0.4046, 0.0004, 1.2, 0.1604, -2.2395, 1.4203],
  [0.3379, 0.0382, 0.623, -0.0358, 0.3359, 0.1876, -4.3182, 0.982],
  [1.0547, 0.434, 0.5566, 0.2088, 1.2, 0.1748, 2.5417, 0.9717],
  [1.2536, 0.3578, 0.4914, 0.3445, 0.2182, 1.2, -1.6612, 1.1617],
  [-0.2621, 0.0671, -0.4586, -0.5761, 0.486, 0.2337, 3.2482, 1.175],
];

const VERTEX = `#version 300 es
in vec2 a; void main() { gl_Position = vec4(a, 0., 1.); }`;

const FRAGMENT = `#version 300 es
precision highp float;
precision highp int;
uniform vec2 uSize;
uniform vec3 uBase;
uniform vec4 uA[${FOLDS.length}], uB[${FOLDS.length}], uWave[${FOLDS.length}];
uniform vec4 uPull[${MAX_PULLS}];
uniform int uPulls, uFrame;
uniform vec3 uRamp[17];
uniform vec2 uGlow;
uniform float uPhase, uAngle, uSlide, uGlowOn, uGrain;
out vec4 color;
const float TAU = 6.2831853;

float hash(ivec2 p, int f) {
  uvec3 v = uvec3(p.x, p.y, f) * uvec3(1597334677u, 3812015801u, 2798796415u);
  uint n = (v.x ^ v.y ^ v.z) * 1597334677u;
  n ^= n >> 15; n *= 2246822519u; n ^= n >> 13;
  return float(n >> 8) / 16777215.;
}
float grain(vec2 p, int f) {
  ivec2 i = ivec2(floor(p)); vec2 u = fract(p);
  return mix(mix(hash(i, f), hash(i + ivec2(1, 0), f), u.x),
             mix(hash(i + ivec2(0, 1), f), hash(i + ivec2(1, 1), f), u.x), u.y) - .5;
}

void main() {
  vec2 px = vec2(gl_FragCoord.x, uSize.y - gl_FragCoord.y);
  float unit = sqrt(uSize.x * uSize.y);
  vec2 q = px / uSize * vec2(${ASPECT}, 1.);

  // undo the drags, newest first
  for (int i = uPulls - 1; i >= 0; i--) {
    vec2 r = (q - uPull[i].xy) / .45;
    q -= uPull[i].zw * exp(-dot(r, r));
  }
  vec2 mid = vec2(${ASPECT / 2}, .5);
  q -= mid;
  q = mat2(cos(uAngle), -sin(uAngle), sin(uAngle), cos(uAngle)) * q + mid;
  q.y += uSlide;

  float s = uBase.x + uBase.y * q.x + uBase.z * q.y;
  for (int i = 0; i < ${FOLDS.length}; i++) {
    vec4 a = uA[i], b = uB[i], w = uWave[i];
    float turn = TAU * (w.x * uPhase + w.y), rest = TAU * w.y;
    vec2 p = q - a.xy;
    float t = a.z + .035 * (sin(turn) - sin(rest));
    vec2 dir = vec2(cos(t), sin(t));
    float along = dot(p, dir);
    float d = dot(p, vec2(-dir.y, dir.x)) + a.w * along * along;
    d += .045 * (cos(turn) - cos(rest));                                     // the fold drifts
    d += .03 * (sin(along * w.z - turn) - sin(along * w.z - rest));          // and ripples along its length
    float across = d / (d > 0. ? b.x : b.y);
    float len = along / b.w;
    s += b.z * (1. + .18 * (sin(turn + 1.) - sin(rest + 1.))) * exp(-across * across - len * len);
  }
  // the sweep: one broad band of light crossing the diagonal per loop
  float diag = (q.x + q.y) * 2.;
  s += .45 * (cos(diag - TAU * uPhase) - cos(diag));

  float l = 1. / (1. + exp(-s));
  // the blurred white circle behind the logo. It lifts the brightness first, so over a dark fold it glows in colour
  // instead of turning grey, and only its core goes white
  float glow = uGlowOn * (1. - smoothstep(.08, .62, distance(px, uGlow) / unit));
  l = 1. - (1. - l) * (1. - glow);
  float k = clamp(l, 0., 1.) * 16.;
  int i = min(int(k), 15);
  vec3 c = mix(uRamp[i], uRamp[i + 1], k - float(i));

  c = mix(c, vec3(1.), glow * glow);

  float g = grain(px / max(1., 2.2 * unit / ${UNIT.toFixed(2)}), uFrame);
  c += g * uGrain * .046 * (1. - .45 * l);
  color = vec4(c, 1.);
}`;

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);

/** the folds for a seed: position, angle, strength and the way each one moves */
function arrange(seed: number) {
  const rand = mulberry32(seed || 1);
  const jitter = (n: number) => (seed ? (rand() - 0.5) * 2 * n : 0);
  return FOLDS.map(([x, y, angle, bend, below, above, strength, length], i) => ({
    a: [x + jitter(0.35), y + jitter(0.22), angle + jitter(0.22), bend + jitter(0.12)],
    b: [below * (1 + jitter(0.3)), above * (1 + jitter(0.3)), strength * (1 + jitter(0.35)), length * (1 + jitter(0.2))],
    // whole turns per loop, start, ripple
    wave: [i % 3 === 2 ? 2 : 1, rand(), 2 + rand() * 2.5],
  }));
}

export type Light = { canvas: HTMLCanvasElement; render: (p: LightParams, w: number, h: number, frame: number) => void };

export function createLight(): Light {
  const canvas = document.createElement('canvas');
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: false });
  if (!gl) throw new Error('This tool needs WebGL 2, which this browser has turned off.');

  const program = gl.createProgram()!;
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader) ?? 'Shader error');
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, 'a');
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

  const names = new Map<string, WebGLUniformLocation | null>();
  const at = (n: string) => {
    if (!names.has(n)) names.set(n, gl.getUniformLocation(program, n));
    return names.get(n)!;
  };

  return {
    canvas,
    render(p, w, h, frame) {
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      if (gl.isContextLost()) throw new Error('The browser dropped the graphics context. Reload the page.');
      // browsers quietly shrink a buffer they can't allocate, which would export a cropped picture
      if (gl.drawingBufferWidth !== w || gl.drawingBufferHeight !== h) throw new Error('This size is too big for this graphics card.');
      gl.viewport(0, 0, w, h);
      const folds = arrange(p.seed);
      const soft = p.softness;
      gl.uniform2f(at('uSize'), w, h);
      gl.uniform3fv(at('uBase'), BASE);
      gl.uniform4fv(at('uA'), folds.flatMap((f) => f.a));
      gl.uniform4fv(at('uB'), folds.flatMap((f) => [f.b[0] * soft, f.b[1] * soft, f.b[2], f.b[3]]));
      gl.uniform4fv(at('uWave'), folds.flatMap((f) => [...f.wave, 0]));
      const pulls = p.pulls.slice(-MAX_PULLS);
      gl.uniform1i(at('uPulls'), pulls.length);
      if (pulls.length) gl.uniform4fv(at('uPull'), pulls.flatMap((u) => [u.x, u.y, u.dx, u.dy]));
      gl.uniform3fv(at('uRamp'), RAMPS[p.tint].flatMap(rgb));
      const unit = Math.sqrt(w * h);
      gl.uniform2f(at('uGlow'), p.logo.x * w + p.glowOffset.x * unit, p.logo.y * h + p.glowOffset.y * unit);
      gl.uniform1f(at('uPhase'), p.phase);
      gl.uniform1f(at('uAngle'), (p.angle * Math.PI) / 180);
      gl.uniform1f(at('uSlide'), p.slide);
      gl.uniform1f(at('uGlowOn'), p.glow);
      gl.uniform1f(at('uGrain'), p.grain);
      gl.uniform1i(at('uFrame'), frame);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };
}

/** true when the tagline would sit on light at some point in the loop, where white type disappears */
export function taglineLost(light: Light, p: LightParams): boolean {
  const w = 120;
  const h = Math.round((w * p.h) / p.w);
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d', { alpha: false, willReadFrequently: true })!;
  const x = Math.round(w * 0.5);
  const y = Math.round(h * 0.15);
  const boxW = Math.round(w * 0.42);
  const boxH = Math.max(1, Math.round(h * 0.09));
  for (let phase = 0; phase < 1; phase += 0.125) {
    light.render({ ...p, phase, grain: 0 }, w, h, 0);
    ctx.drawImage(light.canvas, 0, 0);
    const { data } = ctx.getImageData(x, y, boxW, boxH);
    // the lightest tenth of the box decides, not the average: one lost word is enough
    const l: number[] = [];
    for (let i = 0; i < data.length; i += 4) l.push((0.3 * data[i] + 0.59 * data[i + 1] + 0.11 * data[i + 2]) / 255);
    l.sort((a, b) => a - b);
    if (l[Math.floor(l.length * 0.9)] > 0.5) return true;
  }
  return false;
}

/** canvas fraction to curtain space, where drags live */
export const toCurtain = (x: number, y: number) => ({ x: x * ASPECT, y });

/** a drag longer than this would fold the curtain over itself */
export const MAX_PULL = 0.45;

// ---- the logo, from Figma (186:18), drawn as paths so it is sharp at any size ----
export const LOGO_BOX = 198.078;
export const LOGO = {
  bar: 'M198.117 154.099V165.654C198.128 169.913 197.298 174.133 195.676 178.071C194.053 182.009 191.67 185.588 188.662 188.604C185.654 191.619 182.081 194.012 178.147 195.644C174.213 197.276 169.996 198.117 165.737 198.117H163.481C153.946 198.111 144.804 194.321 138.061 187.58L39.0219 88.5413C37.8726 87.3363 36.3857 86.5072 34.7564 86.1629C33.1272 85.8186 31.432 85.9752 29.8934 86.612C28.3548 87.2489 27.0448 88.3363 26.1356 89.7313C25.2264 91.1264 24.7604 92.7638 24.7989 94.4286V99.0779L21.4976 95.7766C7.78111 82.0563 0.0644174 63.4571 0.0391677 44.0563L0.0391677 32.5018C0.0283117 28.2426 0.857839 24.0232 2.48023 20.0851C4.10263 16.147 6.48602 12.5677 9.49388 9.55216C12.5017 6.53664 16.075 4.14415 20.0089 2.51173C23.9428 0.879314 28.1602 0.0390487 32.4194 0.0390625L34.6752 0.0390625C44.2099 0.0448326 53.3524 3.83445 60.0952 10.5757L159.134 109.615C160.283 110.819 161.77 111.649 163.4 111.993C165.029 112.337 166.724 112.181 168.263 111.544C169.801 110.907 171.111 109.82 172.02 108.424C172.93 107.029 173.396 105.392 173.357 103.727V99.0779L176.658 102.379C190.375 116.1 198.092 134.699 198.117 154.099Z',
  shadeRight: 'M173.316 99.0391V103.688C173.326 105.276 172.877 106.833 172.023 108.173L176.618 113.235C189.846 128.163 197.437 147.248 198.076 167.183C198.076 166.688 198.076 166.193 198.076 165.698V154.061C198.051 134.66 190.334 116.061 176.618 102.34L173.316 99.0391Z',
  shadeLeft: 'M24.7968 99.1826L24.7968 94.5333C24.7874 92.9453 25.2364 91.3883 26.0898 90.049L21.4955 84.9871C8.26732 70.0587 0.676324 50.9742 0.0371206 31.0384C0.0371206 31.5336 0.0371207 32.0288 0.0371207 32.524L0.0371217 44.1611C0.0623729 63.5618 7.77907 82.161 21.4955 95.8813L24.7968 99.1826Z',
  blue: 'M91.2258 198.078H35.0763C25.7735 198.078 16.8517 194.382 10.2736 187.804C3.69552 181.226 0 172.305 0 163.002L0 44.0176C0.0252497 63.4183 7.74194 82.0175 21.4584 95.7378L100.772 175.051C102.663 176.937 103.951 179.341 104.474 181.96C104.996 184.579 104.729 187.294 103.707 189.76C102.684 192.227 100.952 194.334 98.7299 195.815C96.5079 197.296 93.896 198.084 91.2258 198.078Z',
  pink: 'M198.078 35.0763V154.06C198.053 134.66 190.336 116.06 176.62 102.34L97.3063 23.0266C95.4153 21.1412 94.1268 18.7367 93.6043 16.118C93.0818 13.4993 93.3488 10.7845 94.3715 8.31775C95.3941 5.85103 97.1263 3.74361 99.3484 2.26276C101.57 0.781917 104.182 0 106.853 0L163.002 0C172.305 0 181.227 3.69555 187.805 10.2736C194.383 16.8517 198.078 25.7735 198.078 35.0763Z',
};
let logoPaths: Record<keyof typeof LOGO, Path2D> | undefined;

export const logoSize = (w: number, h: number) => (LOGO_BOX / UNIT) * Math.sqrt(w * h);

function drawLogo(ctx: CanvasRenderingContext2D, p: LightParams, w: number, h: number) {
  logoPaths ??= Object.fromEntries(Object.entries(LOGO).map(([k, d]) => [k, new Path2D(d)])) as Record<keyof typeof LOGO, Path2D>;
  const paths = logoPaths;
  const size = logoSize(w, h);
  const fill = (k: keyof typeof LOGO, color: string) => {
    ctx.fillStyle = color;
    ctx.fill(paths[k]);
  };
  ctx.save();
  ctx.translate(p.logo.x * w - size / 2, p.logo.y * h - size / 2);
  ctx.scale(size / LOGO_BOX, size / LOGO_BOX);
  fill('bar', '#090E30');
  ctx.globalCompositeOperation = 'multiply';
  ctx.globalAlpha = 0.29;
  fill('shadeRight', '#231F20');
  fill('shadeLeft', '#231F20');
  ctx.globalCompositeOperation = 'source-over';
  ctx.globalAlpha = 1;
  fill('blue', '#99C0EC');
  fill('pink', '#F9B6E0');
  // the blue frame cools the pink corner a little
  if (p.tint === 'blue') {
    ctx.globalAlpha = 0.17;
    fill('pink', '#99C0EC');
  }
  ctx.restore();
}

export const TAGLINE_FONTS = ["400 84px 'Stack Sans Headline'", "italic 400 90px 'PT Serif'"];

function drawTagline(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const k = Math.sqrt(w * h) / UNIT;
  const run = (text: string, font: string, spacing: number) => ({ text, font, spacing: `${spacing * k}px` });
  const runs = [
    run('Design. Strategy. ', `400 ${83.686 * k}px 'Stack Sans Headline', sans-serif`, 0),
    run('Impact.', `italic 400 ${89.69 * k}px 'PT Serif', serif`, -0.03 * 89.69),
  ];
  ctx.save();
  ctx.fillStyle = '#ffffff';
  ctx.textBaseline = 'alphabetic';
  const widths = runs.map((r) => {
    ctx.font = r.font;
    ctx.letterSpacing = r.spacing;
    return ctx.measureText(r.text).width;
  });
  const total = widths[0] + widths[1];
  // starts where Figma starts it; in narrow formats it moves left to keep Figma's right margin
  let x = Math.max(w * 0.04, Math.min((1235.2 / FRAME.w) * w, w * (2173 / FRAME.w) - total));
  runs.forEach((r, i) => {
    ctx.font = r.font;
    ctx.letterSpacing = r.spacing;
    ctx.fillText(r.text, x, (282 / FRAME.h) * h);
    x += widths[i];
  });
  ctx.restore();
}

/** the whole picture: light, then tagline, then logo */
export function compose(light: Light, ctx: CanvasRenderingContext2D, p: LightParams, frame: number) {
  const { width: w, height: h } = ctx.canvas;
  light.render(p, w, h, frame);
  ctx.drawImage(light.canvas, 0, 0);
  if (p.taglineOn) drawTagline(ctx, w, h);
  if (p.logoOn) drawLogo(ctx, p, w, h);
}

// ---- video: every frame drawn and encoded in turn, so a slow computer takes longer instead of dropping frames ----
const FPS = 30;

const bytes = (...parts: (number[] | Uint8Array)[]) => {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let at = 0;
  for (const p of parts) {
    out.set(p, at);
    at += p.length;
  }
  return out;
};
const u16 = (...v: number[]) => v.flatMap((n) => [(n >>> 8) & 255, n & 255]);
const u32 = (...v: number[]) => v.flatMap((n) => [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255]);
const text = (s: string) => [...s].map((c) => c.charCodeAt(0));
const box = (type: string, ...parts: (number[] | Uint8Array)[]) => {
  const body = bytes(...parts);
  return bytes(u32(body.length + 8), text(type), body);
};

/** the smallest MP4 that holds one silent H.264 track at a fixed frame rate */
function mp4(w: number, h: number, avcC: Uint8Array, colr: number[], samples: { data: Uint8Array; key: boolean }[]): Blob {
  const n = samples.length;
  const matrix = u32(0x10000, 0, 0, 0, 0x10000, 0, 0, 0, 0x40000000);
  const zeros = (k: number) => new Array(k).fill(0);
  const ftyp = box('ftyp', text('isom'), u32(512), text('isomiso2avc1mp41'));
  const moov = (offset: number) =>
    box('moov',
      box('mvhd', u32(0, 0, 0, FPS, n, 0x10000), u16(0x100), zeros(10), matrix, zeros(24), u32(2)),
      box('trak',
        box('tkhd', u32(3, 0, 0, 1, 0, n), zeros(16), matrix, u32(w * 65536, h * 65536)),
        box('mdia',
          box('mdhd', u32(0, 0, 0, FPS, n), u16(0x55c4, 0)),
          box('hdlr', u32(0, 0), text('vide'), zeros(12), text('Light'), [0]),
          box('minf',
            box('vmhd', u32(1), zeros(8)),
            box('dinf', box('dref', u32(0, 1), box('url ', u32(1)))),
            box('stbl',
              box('stsd', u32(0, 1),
                box('avc1', zeros(6), u16(1), zeros(16), u16(w, h), u32(0x480000, 0x480000, 0), u16(1), zeros(32), u16(24, 0xffff),
                  box('avcC', avcC), box('colr', text('nclx'), u16(...colr.slice(0, 3)), [colr[3]]))),
              box('stts', u32(0, 1, n, 1)),
              box('stss', u32(0, samples.filter((s) => s.key).length, ...samples.flatMap((s, i) => (s.key ? [i + 1] : [])))),
              box('stsc', u32(0, 1, 1, n, 1)),
              box('stsz', u32(0, 0, n, ...samples.map((s) => s.data.length))),
              box('stco', u32(0, 1, offset)))))));
  const head = ftyp.length + moov(0).length + 8;
  const size = samples.reduce((s, x) => s + x.data.length, 0);
  const parts = [ftyp, moov(head), bytes(u32(size + 8), text('mdat')), ...samples.map((s) => s.data)];
  return new Blob(parts as BlobPart[], { type: 'video/mp4' });
}

/** one closed loop as an MP4. Returns null when `signal` cancels it. */
export async function loopVideo(light: Light, p: LightParams, signal: AbortSignal, onProgress: (done: number) => void): Promise<Blob | null> {
  if (!('VideoEncoder' in window)) throw new Error('This browser cannot make video. Use a current Chrome, Edge or Safari.');
  const { w: width, h: height } = p;
  const config: VideoEncoderConfig = {
    codec: 'avc1.640033',
    width,
    height,
    framerate: FPS,
    bitrate: Math.round(width * height * FPS * 0.25), // high, or the grain turns to mush
    avc: { format: 'avc' },
  };
  if (!(await VideoEncoder.isConfigSupported(config)).supported) throw new Error('This browser cannot make a video in this size. Try a smaller format.');

  const samples: { data: Uint8Array; key: boolean }[] = [];
  let decoder: VideoDecoderConfig | undefined;
  let failure: Error | undefined;
  let last = -1;
  const encoder = new VideoEncoder({
    output(chunk, meta) {
      decoder ??= meta?.decoderConfig;
      if (chunk.timestamp <= last) failure ??= new Error('The encoder returned frames out of order.');
      last = chunk.timestamp;
      const data = new Uint8Array(chunk.byteLength);
      chunk.copyTo(data);
      samples.push({ data, key: chunk.type === 'key' });
    },
    error: (e) => (failure ??= e),
  });
  try {
    encoder.configure(config);
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d', { alpha: false })!;
    const total = Math.round(p.loop * FPS);
    for (let i = 0; i < total; i++) {
      // a new grain every third frame, as on screen
      compose(light, ctx, { ...p, phase: (p.phase + i / total) % 1 }, Math.floor(i / 3) + 1);
      const frame = new VideoFrame(canvas, { timestamp: Math.round((i * 1e6) / FPS), duration: Math.round(1e6 / FPS) });
      encoder.encode(frame, { keyFrame: i % (FPS * 2) === 0 });
      frame.close();
      onProgress((i + 1) / total);
      do await new Promise((next) => setTimeout(next));
      while (encoder.encodeQueueSize > 4 && !failure && !signal.aborted);
      if (failure) throw failure;
      if (signal.aborted) return null;
    }
    await encoder.flush();
    if (failure) throw failure;
    if (samples.length !== total || !decoder?.description) throw new Error('The encoder dropped frames. Try a smaller format.');
  } finally {
    if (encoder.state !== 'closed') encoder.close();
  }
  const d = decoder.description;
  const avcC = new Uint8Array(ArrayBuffer.isView(d) ? d.buffer.slice(d.byteOffset, d.byteOffset + d.byteLength) : d.slice(0));
  // say which blue is meant, so players don't shift the colours
  const c = decoder.colorSpace;
  const code = (v: string | null | undefined) =>
    ({ rgb: 0, bt709: 1, bt470bg: 5, smpte170m: 6, 'iec61966-2-1': 13 })[v ?? 'bt709'] ?? 1;
  return mp4(width, height, avcC, [code(c?.primaries), code(c?.transfer), code(c?.matrix), c?.fullRange ? 0x80 : 0], samples);
}
