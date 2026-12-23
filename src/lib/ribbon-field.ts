/**
 * The brand ribbon: strips of glass across a clear sky, at the 45° of the logo, with pink light on the lower edge
 * (Figma, Branding 79:134). Used by /studio/ribbon and by Ribbon.astro. Phase 0 is the Figma frame. The strips slide
 * across at different speeds and a glint runs down the edge; the angle never changes.
 *
 * All motion is a whole number of turns of one phase (0..1), so every loop closes without a cut.
 */
import { createShader } from './shader';

export const RIBBON_FRAME = { w: 2696, h: 1642 };
export const MAX_RIBBONS = 4;
export type RibbonParams = {
  /** how many strips, 1 to 4; 2 is Figma */
  count: number;
  /** multiplies the width of every strip */
  width: number;
  /** multiplies the distance between them */
  gap: number;
  /** strength of the pink light; 1 is Figma */
  pink: number;
  /** blur of the strips behind the first; 1 is Figma */
  blur: number;
  /** how far the strips slide; 1 is the default */
  travel: number;
  /** seconds for one full loop at speed 1 */
  loop: number;
  /** 1 is the default, 2 is twice as fast. The loop, and a video of it, gets shorter with it */
  speed: number;
  phase: number;
  /** strips moved by hand, in Figma px across, first strip first */
  slide: number[];
};
export const RIBBON: RibbonParams = { count: 2, width: 1, gap: 1, pink: 1, blur: 1, travel: 1, loop: 24, speed: 1, phase: 0, slide: [] };

/** distance across the diagonal, width, blur; then how it moves: how far, start, how much it widens, start */
const STRIPS = [
  [875.4, 230, 0, 150, 0.4, 22, 5],
  [1256.5, 109, 10, 115, 3.4, 12, 2],
  [1530, 70, 16, 95, 1.7, 9, 4],
  [1745, 48, 22, 80, 5.1, 6, 0.8],
];
/** the inner shadow in Figma: 67.8 blur, moved 75 across and 51 down, seen across and along the strip */
const SHADOW = { blur: 34, across: 17, along: 1126 };
export const GLASS = '#d3eafa';
export const EDGE = '#f9b6e0';

const past = (x: number) => 1 / (1 + Math.exp(-1.702 * x)); // close enough to the blur for the still picture

/** the still picture: opacity of the pink across a strip, lower edge first, as gradient stops */
export const pinkStops = (width: number) =>
  Array.from({ length: 13 }, (_, i) => {
    const d = (i / 12 - 0.5) * width - SHADOW.across;
    return { at: i / 12, pink: 1 - (past((d + width / 2) / SHADOW.blur) - past((d - width / 2) / SHADOW.blur)) };
  });
/** centre in the Figma frame, width and blur of the two strips in the still picture */
export const STILL_STRIPS = STRIPS.slice(0, 2).map(([d, width, blur]) => ({ x: d * Math.SQRT2 + 737, y: 737, width, blur }));

/** where each strip lies at the current phase */
function strips(p: RibbonParams) {
  const turn = Math.PI * 2 * p.phase;
  return STRIPS.slice(0, p.count).map(([d, width, blur, far, a, swell, b], i) => ({
    d: STRIPS[0][0] + (d - STRIPS[0][0]) * p.gap + (p.slide[i] ?? 0) + far * p.travel * (Math.sin(turn + a) - Math.sin(a)),
    width: width * p.width + swell * 2 * p.travel * p.width * (Math.sin(turn + b) - Math.sin(b)),
    blur: blur * p.blur,
  }));
}

const inFrame = (x: number, y: number, w: number, h: number) => {
  const k = Math.max(w / RIBBON_FRAME.w, h / RIBBON_FRAME.h);
  return { x: (x - w / 2) / k + RIBBON_FRAME.w / 2, y: (y - h / 2) / k + RIBBON_FRAME.h / 2 };
};
/** distance across the diagonal of a point in the box, in Figma px */
export const across = (x: number, y: number, w: number, h: number) => {
  const q = inFrame(x, y, w, h);
  return (q.x - q.y) * Math.SQRT1_2;
};
/** the strip under a point, or -1 */
export const stripAt = (p: RibbonParams, d: number, slack: number) => strips(p).findIndex((s) => Math.abs(d - s.d) < s.width / 2 + slack);

const FRAGMENT = `#version 300 es
precision highp float;
uniform vec2 uSize;
uniform vec3 uStrip[${MAX_RIBBONS}];
uniform int uCount;
uniform float uPhase, uPink;
out vec4 color;
float past(float x) {
  float t = 1. / (1. + .2316419 * abs(x));
  float p = .3989423 * exp(-x * x / 2.) * t * (.3193815 + t * (-.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
  return x > 0. ? 1. - p : p;
}
void main() {
  float k = max(uSize.x / ${RIBBON_FRAME.w}., uSize.y / ${RIBBON_FRAME.h}.);
  vec2 q = (vec2(gl_FragCoord.x, uSize.y - gl_FragCoord.y) - uSize / 2.) / k + vec2(${RIBBON_FRAME.w / 2}., ${RIBBON_FRAME.h / 2}.);
  // the sky fills the box from top to bottom, whatever its shape
  vec3 c = mix(vec3(.7255, .8706, .9725), vec3(.9333, .9686, .9922), 1. - gl_FragCoord.y / uSize.y);
  for (int i = uCount - 1; i >= 0; i--) {
    float d = (q.x - q.y) * .7071068 - uStrip[i].x;
    float a = (q.x + q.y) * .7071068 - uStrip[i].x - 1042.3;
    float half_ = uStrip[i].y / 2.;
    // the glint: the pink reaches further in where it passes
    float glint = clamp(1. + .55 * (sin(a * .0024 - 6.2831853 * uPhase + .6) - sin(a * .0024 + .6)), .45, 1.9);
    float blur = ${SHADOW.blur}. * glint;
    float pink = 1. - (past((d - ${SHADOW.across}. + half_) / blur) - past((d - ${SHADOW.across}. - half_) / blur)) * past((a + ${SHADOW.along}.) / ${SHADOW.blur}.);
    float edge = max(uStrip[i].z, .5 / k);
    c = mix(c, mix(vec3(.8275, .9176, .9804), vec3(.9765, .7137, .8784), clamp(pink * uPink, 0., 1.)),
            past((d + half_) / edge) - past((d - half_) / edge));
  }
  color = vec4(c, 1.);
}`;

export type Ribbon = { canvas: HTMLCanvasElement; render: (p: RibbonParams, w: number, h: number) => void };

export function createRibbon(): Ribbon {
  const { canvas, gl, at, size } = createShader(FRAGMENT);
  return {
    canvas,
    render(p, w, h) {
      size(w, h);
      const now = strips(p);
      gl.uniform2f(at('uSize'), w, h);
      gl.uniform1i(at('uCount'), now.length);
      gl.uniform3fv(at('uStrip'), now.flatMap((s) => [s.d, s.width, s.blur]));
      gl.uniform1f(at('uPhase'), p.phase);
      gl.uniform1f(at('uPink'), p.pink);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };
}
