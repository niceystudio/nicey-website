/**
 * The brand tiles: a grid of the logo's rounded squares that turn near the mouse (Figma, Branding 138:64).
 * Used by /studio/tiles and by Tiles.astro. Plain canvas: every tile keeps its own angle, so it can trail behind.
 *
 * Tiles are counted from the middle one, [0, 0], so a removed tile stays where it is when the size changes.
 */
export type Cell = [number, number];
export type TilesMode = 'mouse' | 'loop' | 'still';

export type TilesParams = {
  /** mouse: turns near the pointer. loop: a ripple from the middle, on its own. still: nothing moves */
  mode: TilesMode;
  /** degrees at the pointer, fading out with `reach` */
  turn: number;
  /** degrees every tile is turned at rest */
  rest: number;
  /** how many tiles away the turning is felt */
  reach: number;
  /** seconds a tile takes to settle, at speed 1 */
  trail: number;
  /** tile and gap in Figma px, in a frame of 4456 × 2088 */
  size: number;
  gap: number;
  /** corner radius, percent of the tile */
  corner: number;
  /** tiles left out */
  removed: Cell[];
  /** the spot the tiles stay turned around while no mouse is there */
  at: Cell | null;
  /** seconds for one full loop at speed 1 */
  loop: number;
  /** 1 is the default, 2 is twice as fast. The loop, and a video of it, gets shorter with it, and the
      tiles follow the mouse faster */
  speed: number;
  phase: number;
};

export const TILES_FRAME = { w: 4456, h: 2088 };
export const TILES: TilesParams = {
  mode: 'mouse',
  turn: 30,
  rest: 0,
  reach: 3,
  trail: 0.6,
  size: 280,
  gap: 16,
  corner: 21,
  removed: [],
  at: null,
  loop: 20,
  speed: 1,
  phase: 0,
};
/** the tiles missing in the Figma frame: the middle nine and one lower right */
export const FIGMA_GAPS: Cell[] = [...[-1, 0, 1].flatMap((y) => [-1, 0, 1].map((x): Cell => [x, y])), [6, 2]];
export const TILE_COLOR = '#b0d6ff';
export const SKY = ['#b9def8', '#eef7fd'] as const;

/** canvas px per Figma px: the frame covers the box, as object-fit: cover does */
export const tilesScale = (w: number, h: number) => Math.max(w / TILES_FRAME.w, h / TILES_FRAME.h);

/** a point in the box to a place in the grid; round both for the tile under it */
export function toCell(p: TilesParams, x: number, y: number, w: number, h: number): Cell {
  const step = tilesScale(w, h) * (p.size + p.gap);
  return [(x - w / 2) / step, (y - h / 2) / step];
}

/** every tile that shows in the box, row by row */
export function eachTile(p: TilesParams, w: number, h: number, visit: (x: number, y: number) => void) {
  const step = tilesScale(w, h) * (p.size + p.gap);
  const across = Math.ceil(w / 2 / step);
  const down = Math.ceil(h / 2 / step);
  for (let y = -down; y <= down; y++) for (let x = -across; x <= across; x++) visit(x, y);
}

/** the angle a tile is heading for, without `rest` */
export function aim(p: TilesParams, x: number, y: number, pointer: Cell | null): number {
  if (p.mode === 'loop') {
    const d = Math.hypot(x, y);
    return p.turn * Math.exp(-d / (p.reach * 1.6)) * (0.5 - 0.5 * Math.cos(Math.PI * 2 * p.phase - d * 0.9));
  }
  const from = (p.mode === 'mouse' && pointer) || p.at;
  if (!from) return 0;
  const near = Math.max(0, 1 - Math.hypot(x - from[0], y - from[1]) / (p.reach + 0.5));
  return p.turn * near * near * (3 - 2 * near);
}

/** fine grain for a 2D canvas, the strength measured in the Figma frames */
function makeGrain(): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const ctx = c.getContext('2d')!;
  const d = ctx.createImageData(256, 256);
  for (let i = 0; i < d.data.length; i += 4) {
    const n = Math.random() - 0.5;
    d.data[i] = d.data[i + 1] = d.data[i + 2] = n > 0 ? 255 : 0;
    d.data[i + 3] = Math.abs(n) * 14;
  }
  ctx.putImageData(d, 0, 0);
  return c;
}

export type Tiles = {
  /** draws one frame and says if any tile is still on its way. `dt` in seconds; Infinity jumps to the end */
  draw: (ctx: CanvasRenderingContext2D, p: TilesParams, dt: number, pointer: Cell | null, hover?: Cell | null) => boolean;
};

export function createTiles(): Tiles {
  const angles = new Map<string, number>();
  let grain: HTMLCanvasElement | undefined;
  return {
    draw(ctx, p, dt, pointer, hover = null) {
      const { width: w, height: h } = ctx.canvas;
      const scale = tilesScale(w, h);
      const step = (p.size + p.gap) * scale;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      const sky = ctx.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, SKY[0]);
      sky.addColorStop(1, SKY[1]);
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = ctx.createPattern((grain ??= makeGrain()), 'repeat')!;
      ctx.fillRect(0, 0, w, h);

      const tile = new Path2D();
      tile.roundRect(-p.size / 2, -p.size / 2, p.size, p.size, (p.size * p.corner) / 100);
      const gone = new Set(p.removed.map(String));
      const hovered = hover && String(hover);
      let moving = false;
      eachTile(p, w, h, (x, y) => {
        const key = `${x},${y}`;
        const to = aim(p, x, y, pointer);
        let a = angles.get(key) ?? 0;
        // quick to turn, slow to settle: that is the trail
        const time = p.mode === 'loop' ? 0.15 : Math.abs(to) < Math.abs(a) ? p.trail : 0.12;
        a += (to - a) * (1 - Math.exp((-dt * p.speed) / time));
        if (Math.abs(to - a) < 0.03) a = to;
        else moving = true;
        angles.set(key, a);
        const out = gone.has(key);
        if (out && key !== hovered) return;
        const r = ((p.rest + a) * Math.PI) / 180;
        const c = Math.cos(r) * scale;
        const s = Math.sin(r) * scale;
        ctx.setTransform(c, s, -s, c, w / 2 + x * step, h / 2 + y * step);
        if (out) {
          // only in the tool: where a click puts the tile back
          ctx.strokeStyle = 'rgb(8 27 48 / 0.4)';
          ctx.lineWidth = 6;
          ctx.setLineDash([24, 18]);
          ctx.stroke(tile);
          ctx.setLineDash([]);
        } else {
          ctx.fillStyle = TILE_COLOR;
          ctx.fill(tile);
        }
      });
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      return moving;
    },
  };
}
