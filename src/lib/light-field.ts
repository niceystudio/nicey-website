/**
 * The Nicey light: a slow curtain of light, drawn live. Used by /tools/light.
 *
 * The look comes from two frames in Figma (Branding, 186:13 blue and 186:26 pink). Both are one still image with a
 * colour laid over it and a blurred white circle behind the logo. FOLDS is that image described as five soft folds,
 * fitted to it (about 1% off in brightness), so phase 0 is the Figma frame and everything after it is motion.
 *
 * All motion is a whole number of turns of one phase (0..1), so every loop closes without a cut.
 */
import { mulberry32 } from './pixel-field';
import { loopVideo as recordLoop } from './loop-video';
import { GRAIN, createShader, rgb } from './shader';

export type Tint = 'blue' | 'pink';
export type LightTone = 'dark' | 'light';
export type Pull = { x: number; y: number; dx: number; dy: number };

export type LightParams = {
  tint: Tint;
  /** dark is the Figma frame, for white text. light is white with the folds in soft colour, for navy text */
  tone: LightTone;
  w: number;
  h: number;
  /** 0 is the Figma pose; any other number is a new arrangement of the same folds */
  seed: number;
  /** degrees added to the folds' own diagonal */
  angle: number;
  /** multiplies the width of every fold; 1 is the Figma image */
  softness: number;
  /** how much the folds wave along their length, standing and moving; 1 is the Figma image */
  waves: number;
  /** slides the curtain up; the two Figma frames crop the same image at different heights */
  slide: number;
  /** strength of the white glow behind the logo; 1 is Figma */
  glow: number;
  /** 1 is the grain measured in the Figma image */
  grain: number;
  /** seconds for one full loop at speed 1 */
  loop: number;
  /** 1 is the default, 2 is twice as fast. The loop, and a video of it, gets shorter with it */
  speed: number;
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
  tone: 'dark',
  ...FRAME,
  seed: 0,
  angle: 0,
  softness: 1,
  waves: 1,
  slide: 0,
  glow: 1,
  grain: 1,
  loop: 20,
  speed: 1,
  phase: 0,
  logo: { x: 1946 / FRAME.w, y: 973 / FRAME.h },
  glowOffset: { x: -99.3 / UNIT, y: 486 / UNIT },
  logoOn: true,
  taglineOn: true,
  pulls: [],
};

/** the light as the site uses it, blue or pink: Goran's settings from /tools/light */
export const SITE_LIGHT = { seed: 0, angle: 0, slide: 0, softness: 0.69, waves: 1, glow: 0, grain: 1.7, loop: 20, speed: 2 };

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

/** the dark a light fades into at the end of a page: the brand navy, and the same depth in the pink light's colour */
export const BANDS: Record<Tint, string> = { blue: 'var(--color-navy)', pink: RAMPS.pink[1] };

/** the white version: white in the light and in the depth of the folds, colour only where one turns into the other */
const WHITE_RAMPS: Record<Tint, string[]> = {
  blue: '#ffffff #f0f8fe #e1f1fc #d2eafa #c3e3f9 #b7ddf7 #abd6f4 #9fd0f2 #acd6f4 #b9ddf6 #c6e4f8 #d4eaf9 #e1f0fb #eef7fd #f4fafe #f9fcfe #ffffff'.split(' '),
  pink: '#ffffff #fff5fb #ffeaf7 #ffe0f3 #ffd6ef #fecceb #fcc3e6 #fbb9e2 #fcc2e6 #fcccea #fdd5ee #fedef2 #fee8f6 #fff1fa #fff6fc #fffafd #ffffff'.split(' '),
};
export const rampOf = (p: { tint: Tint; tone: LightTone }) => (p.tone === 'light' ? WHITE_RAMPS : RAMPS)[p.tint];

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
uniform float uPhase, uWaves, uAngle, uSlide, uGlowOn, uGrain;
out vec4 color;
const float TAU = 6.2831853;

${GRAIN}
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
    // more waves: the same ripple, taller, and a finer one that is there from the first frame
    float more = uWaves - 1.;
    d += more * (.03 * (sin(along * w.z - turn) - sin(along * w.z - rest)) + .028 * sin(along * w.z * 2.3 - turn + rest));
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
  const { canvas, gl, at, size } = createShader(FRAGMENT);

  return {
    canvas,
    render(p, w, h, frame) {
      size(w, h);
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
      gl.uniform3fv(at('uRamp'), rampOf(p).flatMap(rgb));
      const unit = Math.sqrt(w * h);
      gl.uniform2f(at('uGlow'), p.logo.x * w + p.glowOffset.x * unit, p.logo.y * h + p.glowOffset.y * unit);
      gl.uniform1f(at('uPhase'), p.phase);
      gl.uniform1f(at('uWaves'), p.waves);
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
  if (p.tone === 'light') return false; // navy type reads on every step of the white ramp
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
// the one-colour bar is cut where the corners tuck under it, so the fold still shows without a second colour
export const CUT_BAR =
  'M735.597 540.961C745.131 540.967 754.275 544.756 761.018 551.497L860.056 650.536C861.205 651.741 862.692 652.571 864.321 652.915C865.95 653.26 867.646 653.103 869.185 652.466C870.723 651.829 872.033 650.742 872.942 649.347C873.207 648.941 873.433 648.513 873.621 648.071L877.58 652.433C890.808 667.361 898.399 686.446 899.038 706.381V694.892C899.038 694.935 899.039 694.979 899.039 695.022V706.576C899.05 710.835 898.22 715.055 896.598 718.992C894.975 722.93 892.592 726.51 889.584 729.526C886.576 732.541 883.003 734.933 879.069 736.566C875.135 738.198 870.917 739.038 866.658 739.038H864.402C854.868 739.033 845.725 735.243 838.982 728.502L739.944 629.463C738.795 628.258 737.308 627.43 735.679 627.085C734.05 626.741 732.354 626.898 730.815 627.534C729.277 628.171 727.967 629.259 727.058 630.654C726.467 631.559 726.064 632.567 725.864 633.618L723.27 630.76C709.714 615.462 701.843 595.973 700.961 575.573V573.424C700.95 569.165 701.78 564.945 703.402 561.007C705.025 557.069 707.408 553.489 710.416 550.474C713.424 547.459 716.997 545.066 720.931 543.434C724.864 541.801 729.082 540.961 733.341 540.961H735.597Z';
// the name, and its place beside the mark, in units of a 134.27 mark (Figma 79:138)
export const NAME = "M45.0972 83.122L12.0183 18.4521V83.122H0V3H17.8558L51.0492 67.6699V3H63.0675V83.122H45.0972ZM75.7904 0H88.1521V11.3556H75.7904V0ZM75.7904 19.0244H88.1521V83.122H75.7904V19.0244ZM160.348 56.2239C160.119 61.718 158.745 66.6398 156.227 70.9892C153.785 75.3387 150.352 78.7725 145.926 81.2906C141.5 83.7325 136.273 84.9534 130.245 84.9534C123.606 84.9534 117.807 83.5417 112.847 80.7183C107.963 77.8187 104.186 73.8126 101.515 68.7C98.8446 63.5875 97.5092 57.75 97.5092 51.1877C97.5092 44.549 98.8446 38.6734 101.515 33.5608C104.186 28.4483 107.963 24.4422 112.847 21.5425C117.807 18.6429 123.606 17.193 130.245 17.193C136.044 17.193 141.118 18.4903 145.468 21.0847C149.894 23.6028 153.366 26.9221 155.884 31.0427C158.478 35.087 159.89 39.4746 160.119 44.2056H147.07C146.918 41.6112 146.193 39.1312 144.896 36.7657C143.675 34.3239 141.843 32.3399 139.402 30.8138C137.036 29.2876 133.984 28.5246 130.245 28.5246C125.743 28.5246 122.004 29.5166 119.028 31.5005C116.052 33.4082 113.839 36.0789 112.389 39.5127C110.939 42.9465 110.214 46.8382 110.214 51.1877C110.214 57.6737 111.855 63.0533 115.136 67.3265C118.417 71.5234 123.453 73.6218 130.245 73.6218C134.213 73.6218 137.418 72.8206 139.859 71.2182C142.378 69.5394 144.247 67.3647 145.468 64.6939C146.689 62.0232 147.376 59.1999 147.528 56.2239H160.348ZM199.1 84.9534C192.461 84.9534 186.662 83.5417 181.702 80.7183C176.818 77.8187 173.041 73.8126 170.37 68.7C167.699 63.5875 166.364 57.75 166.364 51.1877C166.364 44.549 167.699 38.6734 170.37 33.5608C173.041 28.4483 176.818 24.4422 181.702 21.5425C186.662 18.6429 192.461 17.193 199.1 17.193C204.899 17.193 210.164 18.681 214.895 21.657C219.626 24.6329 223.251 28.9824 225.769 34.7054C228.287 40.3521 229.126 47.1816 228.287 55.1938H179.298C179.908 60.6878 181.854 65.1518 185.135 68.5856C188.417 72.0194 193.071 73.7363 199.1 73.7363C203.525 73.7363 207.035 72.7061 209.63 70.6459C212.301 68.5093 214.17 65.8767 215.238 62.7481H228.287C226.761 69.3868 223.441 74.7664 218.329 78.887C213.293 82.9312 206.883 84.9534 199.1 84.9534ZM199.1 28.4101C193.453 28.4101 189.027 29.9363 185.822 32.9885C182.617 36.0408 180.557 39.9706 179.641 44.7779H216.154C215.696 40.1995 214.018 36.346 211.118 33.2174C208.295 30.0126 204.288 28.4101 199.1 28.4101ZM251.779 83.122L231.176 19.0244H244.453L260.134 71.676L276.273 19.0244H289.551L268.948 83.122C267.269 88.3872 265.514 92.6985 263.683 96.056C261.928 99.4135 259.562 101.893 256.586 103.496C253.687 105.175 249.68 106.014 244.568 106.014H237.014V95.4837H244.453C247.201 95.4837 249.299 94.9114 250.749 93.7668C252.199 92.6985 253.343 91.2105 254.183 89.3028C255.022 87.4715 255.823 85.4112 256.586 83.122H251.779Z";
/** where the name starts, right of the mark, in the same units */
export const LOGO_NAME_AT = [194.27, 25.86] as const;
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

function drawTagline(ctx: CanvasRenderingContext2D, w: number, h: number, color: string) {
  const k = Math.sqrt(w * h) / UNIT;
  const run = (text: string, font: string, spacing: number) => ({ text, font, spacing: `${spacing * k}px` });
  const runs = [
    run('Design. Strategy. ', `400 ${83.686 * k}px 'Stack Sans Headline', sans-serif`, 0),
    run('Impact.', `italic 400 ${89.69 * k}px 'PT Serif', serif`, -0.03 * 89.69),
  ];
  ctx.save();
  ctx.fillStyle = color;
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
  if (p.taglineOn) drawTagline(ctx, w, h, p.tone === 'light' ? '#081b30' : '#ffffff');
  if (p.logoOn) drawLogo(ctx, p, w, h);
}

/** one closed loop as an MP4. Returns null when `signal` cancels it. */
export const loopVideo = (light: Light, p: LightParams, signal: AbortSignal, onProgress: (done: number) => void) =>
  recordLoop(p, signal, onProgress, (ctx, phase, frame) => compose(light, ctx, { ...p, phase }, frame));
