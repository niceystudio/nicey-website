/** One closed loop of any background as an MP4. Used by every tool in /studio that moves. */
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
export async function loopVideo(
  p: { w: number; h: number; loop: number; speed: number; phase: number },
  signal: AbortSignal,
  onProgress: (done: number) => void,
  draw: (ctx: CanvasRenderingContext2D, phase: number, frame: number) => void,
): Promise<Blob | null> {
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
    const total = Math.round((p.loop / p.speed) * FPS);
    for (let i = 0; i < total; i++) {
      // a new grain every third frame, as on screen
      draw(ctx, (p.phase + i / total) % 1, Math.floor(i / 3) + 1);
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
