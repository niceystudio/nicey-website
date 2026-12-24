/** The WebGL part every soft background shares: one triangle over the whole canvas, coloured by a fragment shader. */

/** GLSL: a random number 0..1 for a pixel and a frame */
export const GRAIN = `float hash(ivec2 p, int f) {
  uvec3 v = uvec3(p.x, p.y, f) * uvec3(1597334677u, 3812015801u, 2798796415u);
  uint n = (v.x ^ v.y ^ v.z) * 1597334677u;
  n ^= n >> 15; n *= 2246822519u; n ^= n >> 13;
  return float(n >> 8) / 16777215.;
}`;

export const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);

const VERTEX = `#version 300 es
in vec2 a; void main() { gl_Position = vec4(a, 0., 1.); }`;

export type Shader = {
  canvas: HTMLCanvasElement;
  gl: WebGL2RenderingContext;
  /** a uniform by name */
  at: (name: string) => WebGLUniformLocation | null;
  /** call before setting uniforms: sizes the canvas and checks the browser really gave us that size */
  size: (w: number, h: number) => void;
};

export function createShader(fragment: string): Shader {
  const canvas = document.createElement('canvas');
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: false });
  if (!gl) throw new Error('This needs WebGL 2, which this browser has turned off.');

  const program = gl.createProgram()!;
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, fragment]] as const) {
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
  return {
    canvas,
    gl,
    at(n) {
      if (!names.has(n)) names.set(n, gl.getUniformLocation(program, n));
      return names.get(n)!;
    },
    size(w, h) {
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      if (gl.isContextLost()) throw new Error('The browser dropped the graphics context. Reload the page.');
      // browsers quietly shrink a buffer they can't allocate, which would export a cropped picture
      if (gl.drawingBufferWidth !== w || gl.drawingBufferHeight !== h) throw new Error('This size is too big for this graphics card.');
      gl.viewport(0, 0, w, h);
    },
  };
}
