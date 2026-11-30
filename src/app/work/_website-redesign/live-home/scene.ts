// The combined homepage opening, shared by every tier of the fluid study (/preview/home-fluid-study/): the field, the
// gather into one circle of nodes, and the circle becoming the slider-sized box. Each tier draws the same targets on the
// same clock, so the end frames match and only the engine differs. Positions are stage pixels: x right, y down, z toward
// the viewer.

// Home A's field core (site/public/js/home-field.js). Its function declarations are globals once the script loads; the
// study reuses them so the field is Home A's own ribbon, not a copy.
export type FieldDot = { u: number; v: number; a: number; b: number; c: number; o: number };
export type HomeFieldCore = {
  makeDots(n: number, seed?: number): FieldDot[];
  dotAt(p: FieldDot, t: number, M: number, du?: number): [number, number, number];
  murmurAt(t: number): number;
  cropShift(W: number, H: number, scale: number, narrow?: boolean): [number, number];
  fieldRandom(seed: number): () => number;
};

// Home A's design space: the ribbon is drawn in 1440 by 836 and anchored at the top right.
export const FIELD_W = 1440;

// The clock, in milliseconds from the start of the sequence. Desktop: the field runs, the dots gather into the circle,
// the circle holds a breath, then flattens into the box. Each dot starts its move after its own small delay (0 to 1,
// scaled by STAGGER), so the gather reads as a flow rather than a jump.
export const DESKTOP = { gatherAt: 2600, gatherMs: 2200, stagger: 700, boxAt: 6200, boxMs: 1700, boxStagger: 250, end: 8300 };
// The phone gather (decided): the field is still, one gather of about four seconds plays once, then the end frame rests.
export const PHONE = { gatherAt: 300, gatherMs: 1700, stagger: 500, boxAt: 2600, boxMs: 1300, boxStagger: 150, end: 4000 };
export type Clock = typeof DESKTOP;

export const easeInOut = (x: number) => x <= 0 ? 0 : x >= 1 ? 1 : x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
const clamp01 = (x: number) => x < 0 ? 0 : x > 1 ? 1 : x;
/** One dot's gather and box progress (eased, 0 to 1) at sequence time seq. */
export function progress(clock: Clock, seq: number, delay: number): [number, number] {
  const g = clamp01((seq - clock.gatherAt - delay * clock.stagger) / clock.gatherMs);
  // The settle across the disc takes the first third of the box phase, so it is done before the dots grow.
  const b = clamp01((seq - clock.boxAt - delay * clock.boxStagger) / (clock.boxMs * 0.35));
  return [easeInOut(g), easeInOut(b)];
}
/**
 * The circle becomes the card in three moves, so the white surface is made of the dots rather than laid over them:
 * 1. Fill (fillAt): the circle stops turning and flattens, every dot settles evenly across it, then grows and brightens
 *    until the dots touch and read as one solid disc.
 * 2. The white disc takes over under the merged dots (boxOpacity), and the dots let go.
 * 3. The disc opens out into the card (morphAt, drawn by cardClip).
 */
// The dots settle first, then grow, so the disc fills evenly instead of in lumps around the knots.
export const fillAt = (clock: Clock, seq: number) => easeInOut(clamp01((seq - clock.boxAt - clock.boxMs * 0.36) / (clock.boxMs * 0.22)));
export const boxOpacity = (clock: Clock, seq: number) => clamp01((seq - clock.boxAt - clock.boxMs * 0.56) / (clock.boxMs * 0.06));
// The opening eases in and out on a quadratic, softer than the cubic elsewhere: Apple's default curve for its scrubbed
// sequences (easeInOutQuad, the most used curve on apple.com/iphone-18-pro/ and /airpods-pro/, measured October 30).
const easeInOutQuad = (x: number) => x <= 0 ? 0 : x >= 1 ? 1 : x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
export const morphAt = (clock: Clock, seq: number) => easeInOutQuad(clamp01((seq - clock.boxAt - clock.boxMs * 0.62) / (clock.boxMs * 0.38)));
/**
 * The one size every dot reaches at the end of the fill: twice the even spacing of n dots over the disc, so randomly
 * placed dots cover about 98% of it (1 - e^-4) and merge into a smooth disc rather than lumps, at any dot count.
 */
export const fillRadius = (L: Layout, n: number) => 2 * L.R / Math.sqrt(n);
/** The card's clip at morph m: a rounded square exactly over the circle (so, a circle) at 0, the whole card at 1. */
export function cardClip(L: Layout, m: number, radius: number) {
  const { l, t, w, h } = L.box, R = L.R;
  const top = Math.max(0, L.cy - R - t), left = Math.max(0, L.cx - R - l), right = Math.max(0, l + w - L.cx - R), bottom = Math.max(0, t + h - L.cy - R);
  const k = 1 - m, f = (v: number) => `${(v * k).toFixed(1)}px`;
  return `inset(${f(top)} ${f(right)} ${f(bottom)} ${f(left)} round ${(R + (radius - R) * m).toFixed(1)}px)`;
}

// Depth: three sizes, most small and dim, a few larger and brighter (the bright ones in the lighter Mint step).
// Radii are CSS pixels, as in Home A's DEPTH.
export const DEPTH = [{ r: 0.6, a: 0.42, share: 0.6 }, { r: 0.9, a: 0.72, share: 0.32 }, { r: 1.35, a: 1, share: 0.08 }];
// How far the camera sits from the circle, in circle radii: nearer dots draw larger and brighter.
export const FOCAL = 3.4;
// Five knots inside the circle, so the slider's split into five titles looks like it was already there.
export const KNOTS = 5, KNOT_SHARE = 0.42;

export type Layout = {
  W: number; H: number;
  // Home A's mapping of its design space into the stage.
  scale: number; ox: number; oy: number;
  // The circle, centered where the slider's official box sits.
  cx: number; cy: number; R: number;
  box: { l: number; t: number; w: number; h: number };
  // The hero copy the field dims under, in stage pixels.
  copy: { l: number; t: number; r: number; b: number } | null;
  narrow: boolean;
  // Optional: where the field fades out toward the bottom of its hero (the combined homepage draws one canvas over the
  // hero and the slider, so the hero's CSS mask moves into the dots' strength). Stage pixels, full strength above t.
  fade?: { t: number; b: number };
};
export function measure(stage: HTMLElement, boxEl: HTMLElement, copyEl: HTMLElement | null, core: HomeFieldCore): Layout {
  const s = stage.getBoundingClientRect(), b = boxEl.getBoundingClientRect();
  const W = s.width, H = s.height, scale = Math.max(W / FIELD_W, H / 836), narrow = W < 520;
  const [sourceX, sourceY] = core.cropShift(W, H, scale, narrow);
  // Art-direct the desktop ribbon for the wider, shallower portfolio plate.
  const ox = narrow ? sourceX : sourceX - W * 0.095;
  const oy = narrow ? sourceY : sourceY - H * 0.15;
  const box = { l: b.left - s.left, t: b.top - s.top, w: b.width, h: b.height };
  let copy = null;
  // The copy is the box around its own lines (headline, lead, buttons), not its container: a container set on the page's
  // column spans the whole width and would dim nearly all of the field.
  if (copyEl) {
    const rs = [...copyEl.children].map(e => e.getBoundingClientRect()).filter(r => r.width && r.height);
    if (!rs.length) rs.push(copyEl.getBoundingClientRect());
    copy = { l: Math.min(...rs.map(r => r.left)) - s.left, t: Math.min(...rs.map(r => r.top)) - s.top, r: Math.max(...rs.map(r => r.right)) - s.left, b: Math.max(...rs.map(r => r.bottom)) - s.top };
  }
  return { W, H, scale, ox, oy, cx: box.l + box.w / 2, cy: box.t + box.h / 2, R: Math.min(box.w, box.h) * 0.42, box, copy, narrow };
}

// Dots under the copy keep 22% of their strength, as on Home A, so the headline stays readable.
export function copyFade(L: Layout, x: number, y: number) {
  const f = L.fade, v = !f || y <= f.t ? 1 : y >= f.b ? 0 : (f.b - y) / (f.b - f.t), c = L.copy;
  if (!c) return v;
  const F = 90 * L.scale, dx = Math.max(c.l - x, 0, x - c.r), dy = Math.max(c.t - y, 0, y - c.b), d = Math.hypot(dx, dy);
  return v * (d > F ? 1 : 0.22 + 0.78 * (d / F));
}

/**
 * Every dot's own constants, shared by the canvas and fluid tiers: its Home A field parameters, its depth size, its
 * place in the circle (unit sphere, with a knot index or -1), its place in the box (0 to 1 each way) and its delay.
 */
/** The job reveal's clearing around a hover label, in stage pixels: center, push (px, eased) and radius. k 0: none. */
export type Push = { x: number; y: number; k: number; r: number };
export type Particles = {
  n: number; dots: FieldDot[]; tier: Uint8Array; delay: Float32Array;
  sphere: Float32Array; // x, y, z on the unit sphere, then the knot index (or -1)
  boxAt: Float32Array;  // x, y in the unit disc, spread evenly, where the dot settles as the circle fills
};
export function makeParticles(n: number, core: HomeFieldCore): Particles {
  const dots = core.makeDots(n), r = core.fieldRandom(97), tier = new Uint8Array(n), delay = new Float32Array(n);
  const sphere = new Float32Array(n * 4), boxAt = new Float32Array(n * 2);
  const gauss = () => { let u = 0, v = 0; while (!u) u = r(); while (!v) v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(6.283 * v); };
  // Knot centers: a ring of five at half the radius, tilted so some sit nearer the viewer than others.
  const knots = Array.from({ length: KNOTS }, (_, k) => {
    const a = -Math.PI / 2 + k * 2 * Math.PI / KNOTS;
    return [0.5 * Math.cos(a), 0.5 * Math.sin(a) * 0.82, 0.5 * Math.sin(a) * 0.45 + (k % 2 ? 0.18 : -0.18)];
  });
  for (let i = 0; i < n; i++) {
    const q = r();
    tier[i] = q < DEPTH[0].share ? 0 : q < DEPTH[0].share + DEPTH[1].share ? 1 : 2;
    let x, y, z, k = -1;
    if (r() < KNOT_SHARE) {
      k = i % KNOTS;
      const [kx, ky, kz] = knots[k];
      x = kx + gauss() * 0.11; y = ky + gauss() * 0.11; z = kz + gauss() * 0.11;
    } else {
      // A shell with some thickness: most dots near the surface, so the circle reads round with a soft inside.
      const th = r() * 2 * Math.PI, cz = r() * 2 - 1, s = Math.sqrt(1 - cz * cz), rad = 0.72 + 0.28 * Math.pow(r(), 0.5);
      x = rad * s * Math.cos(th); y = rad * s * Math.sin(th); z = rad * cz;
    }
    sphere.set([x, y, z, k], i * 4);
    // Where the dot settles when the circle fills: evenly over the disc (square root of a uniform radius), on the same
    // side of the center as its place on the sphere, so the settle is short.
    const ang = Math.atan2(y, x) + (r() - 0.5) * 0.8, rr = Math.sqrt(r()) * 0.97;
    boxAt.set([rr * Math.cos(ang), rr * Math.sin(ang)], i * 2);
    delay[i] = r();
  }
  return { n, dots, tier, delay, sphere, boxAt };
}

/** The circle's slow turn and breath at sequence time seq (radians, scale). */
export const turnAt = (seq: number) => seq * 0.00018;
export const breathAt = (seq: number) => 1 + 0.025 * Math.sin(seq * 0.0021);

/** A point on the unit sphere, turned and placed in the stage: x, y, z, and its perspective scale. */
export function spherePoint(L: Layout, sx: number, sy: number, sz: number, seq: number, out: Float32Array) {
  const a = turnAt(seq), ca = Math.cos(a), sa = Math.sin(a), R = L.R * breathAt(seq);
  const x = sx * ca + sz * sa, z = -sx * sa + sz * ca;
  out[0] = L.cx + x * R; out[1] = L.cy + sy * R; out[2] = z * R;
}
/** Perspective about the circle's center: nearer (positive z) draws larger and further out. */
export function perspective(L: Layout, z: number) { const f = FOCAL * L.R; return f / Math.max(f * 0.3, f - z); }

// The colors the dots draw in, read from the site's field names (site.css) so no hex lives here and each theme sets its
// own. On dark: most dots in the palest Mint step (--field-dim), the few bright ones in Slate 100 (--field-bright), the
// gather in white (--field-solid). Read from the canvas itself so a nested theme zone also works; a canvas not yet in the
// page has no computed style, so it falls back to the root.
export function dotColors(el: Element = document.documentElement) {
  const cs = getComputedStyle(el.isConnected ? el : document.documentElement);
  return { dim: cs.getPropertyValue('--field-dim').trim(), bright: cs.getPropertyValue('--field-bright').trim(), solid: cs.getPropertyValue('--field-solid').trim() };
}
