/**
 * The brand bands: upright columns of colour behind frosted glass (Figma, Branding 79:227 dark, 79:248 light).
 * Used by /studio/bands and by Bands.astro. Phase 0 is the Figma frame. Columns widen and narrow and the colour in them
 * climbs and sinks, but they never lean: leaning is what the light does.
 *
 * All motion is a whole number of turns of one phase (0..1), so every loop closes without a cut.
 */
import { mulberry32 } from './pixel-field';
import { GRAIN, createShader, rgb } from './shader';

export type Tone = 'light' | 'dark';
export type BandsParams = {
  tone: Tone;
  /** 0 is the Figma order; any other number is a new arrangement of the same colours */
  seed: number;
  /** multiplies the blur between columns; 1 is Figma */
  softness: number;
  /** how far the columns move sideways; 1 is the default */
  travel: number;
  /** how far the colour climbs and sinks; 1 is the default */
  climb: number;
  /** 1 is the grain of the Figma frames */
  grain: number;
  /** seconds for one full loop at speed 1 */
  loop: number;
  /** 1 is the default, 2 is twice as fast. The loop, and a video of it, gets shorter with it */
  speed: number;
  phase: number;
  /** where each inner edge stands, 0..1 across; empty keeps the arrangement as it is */
  edges: number[];
};

export const BANDS: BandsParams = { tone: 'light', seed: 0, softness: 1, travel: 1, climb: 1, grain: 1, loop: 28, speed: 1, phase: 0, edges: [] };

/** width in Figma px, top colour, bottom colour */
export type Band = [number, string, string];
export const FIGMA_BANDS: Record<Tone, Band[]> = {
  light: [
    [313, '#b9def8', '#eef7fd'], [141, '#e0f2ff', '#eef7fd'], [313, '#b9def8', '#eef7fd'], [313, '#e0f2ff', '#eef7fd'],
    [626, '#b9def8', '#eef7fd'], [313, '#ce56a1', '#eef7fd'], [112, '#ffdef3', '#fdb5e2'], [313, '#ddf1ff', '#8dbbdc'],
    [313, '#efefef', '#9cc9e9'], [626, '#b9def8', '#eef7fd'], [100, '#e3f3ff', '#eef7fd'], [313, '#b9def8', '#eef7fd'],
  ],
  dark: [
    [626, '#010305', '#081b30'], [313, '#430b2e', '#081b30'], [112, '#430b2e', '#fdb5e2'], [313, '#0e3551', '#8dbbdc'],
    [470, '#275271', '#081b30'], [763, '#081b30', '#010911'],
  ],
};
/** Figma's 100 px background blur, as a standard deviation */
export const BLUR = 50;
/** the lit columns, first and count: they stay together in every arrangement, so there is one lit spot */
const LIT: Record<Tone, [number, number]> = { light: [5, 4], dark: [1, 4] };
const SWAY = { light: { side: 105, climb: 0.28 }, dark: { side: 85, climb: 0.62 } };
/** sideways wave: waves per Figma px. Kept low enough that neighbours never cross */
const WAVE = 0.0036;
const MAX = 14;

export const frameWidth = (tone: Tone) => FIGMA_BANDS[tone].reduce((n, b) => n + b[0], 0);

/** the columns for a seed */
export function arrange(tone: Tone, seed: number): Band[] {
  const all = FIGMA_BANDS[tone];
  if (!seed) return all;
  const rand = mulberry32(seed);
  const [first, count] = LIT[tone];
  let lit = all.slice(first, first + count);
  const quiet = [...all.slice(0, first), ...all.slice(first + count)];
  if (rand() < 0.5) lit = [...lit].reverse();
  for (let i = quiet.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [quiet[i], quiet[j]] = [quiet[j], quiet[i]];
  }
  const spot = Math.floor(rand() * (quiet.length + 1));
  const bands = [...quiet.slice(0, spot), ...lit, ...quiet.slice(spot)].map(([w, a, b]): Band => [w * (0.7 + rand() * 0.6), a, b]);
  const k = frameWidth(tone) / bands.reduce((n, b) => n + b[0], 0);
  return bands.map(([w, a, b]) => [w * k, a, b]);
}

/** inner edges at rest, 0..1 across */
export function restEdges(p: BandsParams): number[] {
  const bands = arrange(p.tone, p.seed);
  if (p.edges.length === bands.length - 1) return p.edges;
  const width = frameWidth(p.tone);
  let x = 0;
  return bands.slice(0, -1).map((b) => (x += b[0]) / width);
}

/** inner edges at the current phase, in Figma px */
function edgesNow(p: BandsParams): number[] {
  const width = frameWidth(p.tone);
  const turn = Math.PI * 2 * p.phase;
  return restEdges(p).map((e) => {
    const x = e * width;
    return x + SWAY[p.tone].side * p.travel * (Math.sin(turn - WAVE * x) - Math.sin(-WAVE * x));
  });
}

const FRAGMENT = `#version 300 es
precision highp float;
precision highp int;
uniform vec2 uSize;
uniform int uCount, uFrame;
uniform float uEdge[${MAX}], uCurve[${MAX}], uBlur, uWidth, uGrain;
uniform vec3 uTop[${MAX}], uBottom[${MAX}];
out vec4 color;
${GRAIN}
// how much of a blurred edge is behind x: the exact shape of a gaussian blur
float past(float x) {
  float t = 1. / (1. + .2316419 * abs(x));
  float p = .3989423 * exp(-x * x / 2.) * t * (.3193815 + t * (-.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
  return x > 0. ? 1. - p : p;
}
void main() {
  float x = gl_FragCoord.x / uSize.x * uWidth;
  float y = 1. - gl_FragCoord.y / uSize.y;
  vec3 c = vec3(0.);
  float left = 1.;
  for (int i = 0; i < uCount; i++) {
    float right = i == uCount - 1 ? 0. : past((x - uEdge[i]) / uBlur);
    c += (left - right) * mix(uTop[i], uBottom[i], pow(y, uCurve[i]));
    left = right;
  }
  c += (hash(ivec2(gl_FragCoord.xy), uFrame) - .5) * .035 * uGrain;
  color = vec4(c, 1.);
}`;

export type Bands = { canvas: HTMLCanvasElement; render: (p: BandsParams, w: number, h: number, frame: number) => void };

export function createBands(): Bands {
  const { canvas, gl, at, size } = createShader(FRAGMENT);
  const pad = (v: number[], n: number) => [...v, ...new Array(n - v.length).fill(0)];
  return {
    canvas,
    render(p, w, h, frame) {
      size(w, h);
      const bands = arrange(p.tone, p.seed);
      const turn = Math.PI * 2 * p.phase;
      const climb = SWAY[p.tone].climb * p.climb;
      gl.uniform2f(at('uSize'), w, h);
      gl.uniform1i(at('uCount'), bands.length);
      gl.uniform1i(at('uFrame'), frame);
      gl.uniform1f(at('uBlur'), BLUR * p.softness);
      gl.uniform1f(at('uWidth'), frameWidth(p.tone));
      gl.uniform1f(at('uGrain'), p.grain);
      gl.uniform1fv(at('uEdge'), pad(edgesNow(p), MAX));
      gl.uniform1fv(at('uCurve'), pad(bands.map((_, i) => Math.exp(-climb * (Math.sin(turn + i * 0.9) - Math.sin(i * 0.9)))), MAX));
      gl.uniform3fv(at('uTop'), pad(bands.flatMap((b) => rgb(b[1])), MAX * 3));
      gl.uniform3fv(at('uBottom'), pad(bands.flatMap((b) => rgb(b[2])), MAX * 3));
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };
}
