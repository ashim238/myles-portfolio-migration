// The canvas tier of the fluid study: Home A's 2D field (its ribbon, from home-field.js) carried into the gather and
// the box on the CPU, painted as round dots in batches the way Home A's makePainter does. Tuned for depth: three sizes,
// a few bright, many dim, and perspective on the circle so nearer dots draw larger and brighter.
import { DEPTH, FIELD_W, boxOpacity, copyFade, fillAt, fillRadius, dotColors, perspective, progress, spherePoint, type Clock, type HomeFieldCore, type Layout, type Particles, type Push } from './scene';

const LEVELS = 8, SIZES = 2; // eight brightness steps, and a far and a near size per depth tier
export type CanvasTier = {
  /** hide: one dot left out, which a label draws in its place (-1 for none). */
  draw(L: Layout, clock: Clock, seq: number, fieldT: number, n: number, hide?: number, push?: Push): void;
  /** Empties the canvas, over another tier's field (the job labels then draw on it). */
  clear(): void; resize(L: Layout, dpr: number): void; destroy(): void; /** Dots painted in the last frame. */ readonly painted: number };

export function createCanvasTier(canvas: HTMLCanvasElement, P: Particles, core: HomeFieldCore): CanvasTier | null {
  const g = canvas.getContext('2d');
  if (!g) return null;
  const N = P.n, pos = new Float32Array(N * 2), alpha = new Float32Array(N), near = new Uint8Array(N);
  const BUCKETS = DEPTH.length * SIZES * LEVELS, bucketOf = new Uint8Array(N), order = new Uint32Array(N), starts = new Int32Array(BUCKETS + 1);
  const sp = new Float32Array(3);
  let colors = dotColors(canvas), dpr = 1, painted = 0;

  function resize(L: Layout, d: number) {
    dpr = d;
    canvas.width = Math.round(L.W * dpr); canvas.height = Math.round(L.H * dpr);
    colors = dotColors(canvas);
  }

  // push: the reveal's clearing around a hover label (center, push in px, radius): nearby field dots ease outward.
  function draw(L: Layout, clock: Clock, seq: number, fieldT: number, n: number, hide = -1, push?: Push) {
    const M = core.murmurAt(fieldT), fade = 1 - boxOpacity(clock, seq), fill = fillAt(clock, seq);
    for (let i = 0; i < n; i++) {
      const [pg, pb] = progress(clock, seq, P.delay[i]);
      let x = 0, y = 0, a = 0, s = 1;
      if (pg < 1) {
        const q = core.dotAt(P.dots[i], fieldT, M);
        x = L.W - (FIELD_W - q[0]) * L.scale + L.ox; y = q[1] * L.scale + L.oy;
        a = Math.min(1, q[2]) * copyFade(L, x, y);
        if (push && push.k > 0) { const dx = x - push.x, dy = y - push.y; if (Math.abs(dx) < push.r && Math.abs(dy) < push.r) { const d = Math.hypot(dx, dy); if (d > 0 && d < push.r) { const f = (1 - d / push.r) ** 2 * push.k / d; x += dx * f; y += dy * f; } } }
      }
      if (pg > 0) {
        spherePoint(L, P.sphere[i * 4], P.sphere[i * 4 + 1], P.sphere[i * 4 + 2], seq, sp);
        const ps = perspective(L, sp[2]);
        let tx = L.cx + (sp[0] - L.cx) * ps, ty = L.cy + (sp[1] - L.cy) * ps;
        // Far dots dim and the five knots stay brighter than the shell, so depth and the knots both read.
        const ta = (0.22 + 0.78 * Math.min(1, Math.max(0, (sp[2] / L.R + 1) / 2)) * ps) * (P.sphere[i * 4 + 3] >= 0 ? 1 : 0.62);
        if (pb > 0) {
          // The circle flattens: each dot settles to its even place across the disc.
          tx += (L.cx + P.boxAt[i * 2] * L.R - tx) * pb; ty += (L.cy + P.boxAt[i * 2 + 1] * L.R - ty) * pb;
          s = ps + (1 - ps) * pb;
        } else s = 1 + (ps - 1) * pg;
        // In flight, a dot also turns about the circle's center, so the gather draws in as a spiral, not a straight pull.
        const th = 0.9 * Math.sin(Math.PI * pg) * (P.delay[i] < 0.5 ? 1 : 0.7);
        const mx = x + (tx - x) * pg - L.cx, my = y + (ty - y) * pg - L.cy, c = Math.cos(th), si = Math.sin(th);
        x = L.cx + mx * c - my * si; y = L.cy + mx * si + my * c;
        a = a + (ta - a) * pg;
        a += (1 - a) * fill;
      }
      pos[2 * i] = x; pos[2 * i + 1] = y;
      alpha[i] = (x < -2 || x > L.W + 2 || y < -2 || y > L.H + 2) ? 0 : a * fade;
      near[i] = s > 1.08 ? 1 : 0;
    }
    if (hide >= 0 && hide < n) alpha[hide] = 0;
    paint(n, fillRadius(L, n), fill);
  }

  // Over the fluid tier only the job labels draw on this canvas, so it starts each frame empty.
  function clear() { g!.setTransform(dpr, 0, 0, dpr, 0, 0); g!.clearRect(0, 0, canvas.width, canvas.height); }

  // Every dot of one depth tier, one size and one of eight brightness steps goes into a single path with one fill.
  function paint(n: number, fillR: number, solid: number) {
    g!.setTransform(dpr, 0, 0, dpr, 0, 0);
    g!.clearRect(0, 0, canvas.width, canvas.height);
    starts.fill(0);
    for (let i = 0; i < n; i++) {
      const t = P.tier[i], da = alpha[i] * (DEPTH[t].a + (1 - DEPTH[t].a) * solid);
      if (da <= 0.004) { bucketOf[i] = 255; continue; }
      const b = (t * SIZES + near[i]) * LEVELS + Math.min(LEVELS - 1, Math.floor(da * LEVELS));
      bucketOf[i] = b; starts[b + 1]++;
    }
    for (let b = 0; b < BUCKETS; b++) starts[b + 1] += starts[b];
    painted = starts[BUCKETS];
    const fill = starts.slice(0, BUCKETS);
    for (let i = 0; i < n; i++) if (bucketOf[i] !== 255) order[fill[bucketOf[i]]++] = i;
    for (let b = 0; b < BUCKETS; b++) {
      if (starts[b] === starts[b + 1]) continue;
      const lvl = b % LEVELS, size = Math.floor(b / LEVELS) % SIZES, t = Math.floor(b / LEVELS / SIZES), r0 = DEPTH[t].r * (size ? 1.3 : 1), r = r0 + (fillR - r0) * solid * solid;
      g!.fillStyle = solid > 0.5 ? colors.solid : t === 2 ? colors.bright : colors.dim;
      g!.globalAlpha = (lvl + 0.5) / LEVELS;
      g!.beginPath();
      for (let j = starts[b]; j < starts[b + 1]; j++) { const i = order[j], x = pos[2 * i], y = pos[2 * i + 1]; g!.moveTo(x + r, y); g!.arc(x, y, r, 0, 6.2832); }
      g!.fill();
    }
    g!.globalAlpha = 1;
  }

  return { draw, clear, resize, destroy() { g.clearRect(0, 0, canvas.width, canvas.height); }, get painted() { return painted; } };
}
