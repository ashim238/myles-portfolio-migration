// Field geometry from standalone-pages/home-field.js (Julius, October 2026).
import type { FieldDot, HomeFieldCore } from "./scene";
const FIELD = { W: 1440, H: 836, N: 13500, SEED: 41, TWIST: 4.075, MUR: 0.35, PERIOD: 24000, FEATHER: 90 };
function fieldRandom(seed: number) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; }
function makeDots(n = FIELD.N, seed = FIELD.SEED) {
  const r = fieldRandom(seed);
  const gauss = () => { let u = 0, v = 0; while (!u) u = r(); while (!v) v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(6.283 * v); };
  const dots = [];
  for (let i = 0; i < n; i++) dots.push({ u: r(), v: r() * 2 - 1, a: r(), b: r(), c: r(), o: gauss() });
  return dots;
}
const smoothstep = (x: number) => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);
// About every 24s the ribbon eases into a looser, clumping phase: 12s calm, 3s in, 5s hold, 4s out.
function murmurAt(t: number, offset = 0) {
  const ph = (((t - offset) % FIELD.PERIOD) + FIELD.PERIOD) % FIELD.PERIOD;
  if (ph < 12000) return 0;
  if (ph < 15000) return smoothstep((ph - 12000) / 3000);
  if (ph < 20000) return 1;
  return smoothstep(1 - (ph - 20000) / 4000);
}
// A dot's place along the ribbon: 0 is the head, off the top right, and 1 the tail, off the bottom left.
const uAt = (p: FieldDot, t: number) => (p.u + t * (0.0000085 + 0.000014 * p.b)) % 1;
// The ribbon's center line at a place q along it, in the 1440x836 design space.
const spineAt = (q: number, t: number) => [1870 - 1500 * q - 170 * Math.sin(Math.PI * q) + 34 * Math.sin(q * 3.6 + t * 0.0002),
  -226 + 1260 * q + 90 * Math.sin(Math.PI * q * 1.1 + t * 0.00016) + 18 * Math.sin(q * 5 - t * 0.00026)];
const NARROW = { BELOW: 861, AT_X: 0.5, AT_Y: 0.82 };
// narrow is the window's width test (the page's own media query), not the canvas's: a classic scrollbar makes the canvas
// narrower than the window, so a desktop window just over 860px would otherwise get the phone crop (the code review).
function cropShift(W: number, H: number, scale: number, narrow = W < NARROW.BELOW): [number, number] {
  if (!narrow) return [0, 0];
  const [mx, my] = spineAt(0.5, 0);
  return [W * NARROW.AT_X - (W - (FIELD.W - mx) * scale), H * NARROW.AT_Y - my * scale];
}
function dotAt(p: FieldDot, t: number, M: number, du = 0): [number, number, number] {
  const MU = FIELD.MUR + (1 - FIELD.MUR) * 0.85 * M;
  let u = uAt(p, t) + du;
  u += 0.03 * M * Math.sin(u * 6 + t * 0.0006 + p.c * 0.6);
  const [x0, y0] = spineAt(u, t), [x1, y1] = spineAt(u + 0.002, t);
  let tx = x1 - x0, ty = y1 - y0;
  const len = Math.hypot(tx, ty) || 1; tx /= len; ty /= len;
  const psi = u * FIELD.TWIST + t * 0.00036;
  const W = 190 * (1 + 0.35 * M * Math.sin(u * 4 - t * 0.0005));
  const rho = Math.min(1, 0.12 + Math.abs(p.o) * 0.45);
  const phi = p.a * 6.283 + t * (0.00025 + 0.0009 * p.c) * (p.b < 0.3 ? -1 : 1);
  const lx = W * rho * Math.cos(phi), lz = W * 0.4 * rho * Math.sin(phi);
  const inPlane = lx * Math.cos(psi) - lz * Math.sin(psi), depth = lx * Math.sin(psi) + lz * Math.cos(psi);
  const wave = 11 * Math.sin(u * 34 - t * 0.0026);
  const dn = MU * 0.6 * (14 * Math.sin(u * 20 + t * 0.0007 + rho * 1.5) + 8 * Math.sin(u * 33 - t * 0.0011 + rho * 2.7)) + M * 40 * Math.sin(u * 9 + t * 0.0008 + rho * 2);
  const along = M * 26 * Math.cos(u * 7 + t * 0.0005 - rho * 2.4);
  const wx = 5 * Math.sin(t * (0.0006 + 0.0008 * p.b) + p.c * 40), wy = 5 * Math.cos(t * (0.0005 + 0.0009 * p.a) + p.b * 40);
  const off = inPlane + wave + dn;
  const dens = 0.4 + 0.38 * (1 - Math.min(1, Math.abs(p.o) / 2.4));
  const shade = 0.72 + 0.28 * (W * rho > 1 ? depth / (W * rho) : 0);
  return [x0 - ty * off + tx * along + depth * 0.3 + wx, y0 + tx * off + ty * along - depth * 0.12 + wy, dens * shade * (1 + 0.15 * M * Math.sin(u * 12 - t * 0.0012))];
}
export const fieldCore: HomeFieldCore = { makeDots, dotAt, murmurAt, cropShift, fieldRandom };
