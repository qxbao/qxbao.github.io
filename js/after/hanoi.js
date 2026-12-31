// Hà Nội from above: 17,912 houses, the lakes, the river and the streets, 3 km each way round the old quarter. One unit is a hundred metres; x is east, z is north.
// Outlines from OpenStreetMap, heights from Google's Open Buildings (README.md). What the river, the trees and the years do to it is worked out here and in scenes/city.js.
import { breath, decoded } from '../gl/breath.js';
import { get } from '../life/body.js';
const coarse = matchMedia('(pointer: coarse)').matches, R = 15.36;
export const GROVE = 256;
// a year in which a house gives way, as a part of a thousand: wood and tiles first, then thin brick, then what is held up by steel, which rusts inside the concrete
const gives = (h, r) => (h < .07 ? .03 + .11 * r : h < .22 ? .07 + .24 * r * r : .13 + .32 * r);
function rnd(s) { return () => { s = (s * 48271) % 2147483647; return s / 2147483647; }; }

/* the trees: when each place is taken back, unless somebody plants there first */
export const grove = { gl: null, t: null, a: new Uint8Array(GROVE * GROVE * 4), first: null, dirty: false,
  // a seed: from here the wood spreads, faster over open ground than over roofs
  sow(x, z, now, r = 1) { const n = GROVE, i0 = (x / (2 * R) + .5) * n, j0 = (.5 - z / (2 * R)) * n, w = 34 * r | 0, A = this.a; for (let j = Math.max(0, j0 - w | 0); j < Math.min(n, j0 + w); j++) for (let i = Math.max(0, i0 - w | 0); i < Math.min(n, i0 + w); i++) { const k = (j * n + i) * 4; if (A[k + 3] > 140) continue; const d = Math.hypot(i + .5 - i0, j + .5 - j0) / r, v = now * 255 + (d * (.95 + 1.1 * A[k + 2] / 255 + .55 * ((i * 73 + j * 179) % 97) / 97)) ** 1.12; if (v < A[k]) A[k] = v; } this.dirty = true; },
  again() { if (this.first) { for (let i = 0; i < this.a.length; i += 4) this.a[i] = this.first[i >> 2]; this.dirty = true; } },
  // how much of the land is green when the clock of the wood says z
  share(z) { let n = 0, m = 0; for (let i = 0; i < this.a.length; i += 20) if (this.a[i + 3] < 140) { n++; if (this.a[i] / 255 + .07 < z * 1.15) m++; } return m / Math.max(1, n); },
  put() { if (!this.dirty || !this.t) return; this.dirty = false; const gl = this.gl; gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.t); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, GROVE, GROVE, gl.RGBA, gl.UNSIGNED_BYTE, this.a); } };

function sheet(gl, w, h, fmt, type, data, smooth) { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, fmt, w, h, 0, gl.RGBA, type, data); for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, smooth ? gl.LINEAR : gl.NEAREST); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE); return t; }
const board = (n) => { const c = Object.assign(document.createElement('canvas'), { width: n, height: n }); return c.getContext('2d', { willReadFrequently: true }); };

export async function hanoi(gl) {
  const [d, flow] = await Promise.all([get('hanoi.body'), (async () => { const i = new Image(); i.src = new URL('../../img/b/hanoi-flow.webp', import.meta.url); await decoded(i); return i; })()]);
  let o = 3; const [nb, nw, ns] = d, take = (n) => d.subarray(o, o += n), size = take(nb), high = take(nb); let nv = 0; for (const k of size) nv += k;
  const X = Float32Array.from(take(nv)), Z = Float32Array.from(take(nv)); for (let i = 1; i < nv; i++) { X[i] += X[i - 1]; Z[i] += Z[i - 1]; } for (let i = 0; i < nv; i++) { X[i] /= 500; Z[i] /= 500; }
  const wn = take(nw); let wv = 0; for (const k of wn) wv += k; const wp = take(wv * 2), sn = take(ns), sp = d.subarray(o), H = Float32Array.from(high, (h) => h / 1000), rand = rnd(7), G = Float32Array.from(H, (h) => gives(h, rand()));
  await breath();

  /* the ground plan as a picture: how high, when it falls, how much of a street, whether it is water */
  const n = coarse ? 1024 : 2048, a = board(n), b = board(n), u = (x) => (x / (2 * R) + .5) * n, v = (z) => (.5 - z / (2 * R)) * n, unit = n / (2 * R); a.fillStyle = b.fillStyle = '#000'; a.fillRect(0, 0, n, n); b.fillRect(0, 0, n, n);
  b.fillStyle = '#fff'; for (let i = 0, k = 0; k < nw; k++) { b.beginPath(); for (let j = 0; j < wn[k]; j++, i++) b.lineTo(u(wp[i * 2] / 500), v(wp[i * 2 + 1] / 500)); b.fill(); }
  const roads = []; a.lineJoin = a.lineCap = 'round'; for (let i = 0, k = 0; k < ns; k++) { const c = sn[k] / 1000 | 0, m = sn[k] % 1000, q = []; for (let j = 0; j < m; j++, i++) q.push(sp[i * 2] / 500, sp[i * 2 + 1] / 500); roads.push([c, q]); if (c > 4) continue; a.strokeStyle = `rgb(0,0,${[0, 255, 220, 175, 105][c]})`; a.lineWidth = unit * [0, .16, .13, .10, .055][c]; a.beginPath(); for (let j = 0; j < q.length; j += 2) a.lineTo(u(q[j]), v(q[j + 1])); a.stroke(); }
  await breath();
  for (let i = 0, k = 0; k < nb; k++) { a.fillStyle = `rgb(${Math.min(255, Math.max(2, H[k] * 255)) | 0},${G[k] * 255 | 0},0)`; a.beginPath(); for (let j = 0; j < size[k]; j++, i++) a.lineTo(u(X[i]), v(Z[i])); a.fill(); }
  await breath();
  const A = a.getImageData(0, 0, n, n).data; await breath(); const B = b.getImageData(0, 0, n, n).data; for (let i = 0; i < A.length; i += 4) A[i + 3] = B[i]; await breath();
  const uCity = sheet(gl, n, n, gl.RGBA8, gl.UNSIGNED_BYTE, new Uint8Array(A.buffer), true);

  /* the same, coarser, for what spreads: trees and the river */
  const m = GROVE, s = board(m), g = grove.a, roof = new Float32Array(m * m), step = n / m; for (let j = 0; j < m; j++) for (let i = 0; i < m; i++) { let k = 0, w = 0; for (let y = 0; y < step; y += 2) for (let x = 0; x < step; x += 2) { const q = ((j * step + y) * n + i * step + x) * 4; k += A[q] > 1 ? 1 : 0; w += A[q + 3] > 128 ? 1 : 0; } const c = (step / 2) ** 2; roof[j * m + i] = k / c; g[(j * m + i) * 4 + 3] = w / c * 255; }
  s.drawImage(flow, 0, 0, m, m); const F = s.getImageData(0, 0, m, m).data; for (let i = 0; i < m * m; i++) { let k = 0, c = 0; for (let y = -2; y < 3; y++) for (let x = -2; x < 3; x++) { const q = i + x + y * m; if (roof[q] >= 0) { k += roof[q]; c++; } } k /= c; const wob = .5 + .5 * Math.sin((i % m) * .21 + 3 * Math.sin((i / m | 0) * .13)) * Math.cos((i / m | 0) * .17 + 1.3); g[i * 4] = 255 * Math.min(.9, .10 + .20 * wob + .34 * k + .26 * roof[i] + .08 * rand()); g[i * 4 + 1] = F[i * 4]; g[i * 4 + 2] = 255 * k; }
  grove.first = Uint8Array.from({ length: m * m }, (_, i) => g[i * 4]); grove.gl = gl; grove.t = sheet(gl, m, m, gl.RGBA8, gl.UNSIGNED_BYTE, g, true); grove.dirty = false; await breath();

  /* every grain has a place in the town and a trade: 0 edge of a roof, 1 a lit window, 2 a street lamp, 3 somebody driving, 4 a tree, 5 water, 6 the bridge, 7 air, 8 a tree that is already there */
  const S = coarse ? 512 : 1024, P = new Float32Array(S * S * 4), at = (x, z) => ((Math.min(n - 1, Math.max(0, v(z))) | 0) * n + (Math.min(n - 1, Math.max(0, u(x))) | 0)) * 4;
  const run = new Float64Array(nv + 1), from = new Uint32Array(nv), to = new Uint32Array(nv), whose = new Uint32Array(nv); for (let i = 0, k = 0; k < nb; k++) { const f = i; for (let j = 0; j < size[k]; j++, i++) { from[i] = i; to[i] = j + 1 < size[k] ? i + 1 : f; whose[i] = k; run[i + 1] = run[i] + Math.hypot(X[to[i]] - X[i], Z[to[i]] - Z[i]) * (.4 + 2.2 * Math.min(.5, H[k])); } }
  const ways = [], long = [0]; for (const [c, q] of roads) if (c < 5) for (let j = 0; j + 3 < q.length; j += 2) { const l = Math.hypot(q[j + 2] - q[j], q[j + 3] - q[j + 1]); if (l < .02) continue; ways.push([q[j], q[j + 1], q[j + 2], q[j + 3], c, l]); long.push(long.at(-1) + l * [0, 2.6, 2, 1.5, .8][c]); }
  const find = (a, x) => { let lo = 0, hi = a.length - 1; while (hi - lo > 1) { const k = lo + hi >> 1; if (a[k] <= x) lo = k; else hi = k; } return lo; }, set = (i, x, y, z, k, f) => { P[i * 4] = x; P[i * 4 + 1] = y; P[i * 4 + 2] = z; P[i * 4 + 3] = k + .001 + .998 * Math.min(.9999, Math.max(0, f)); };
  /* Long Biên bridge, 1902: nineteen spans, steel lace on piers, highest over the piers in the middle of the river */
  const E = [-5.03, 5.53, 10.54, 12.13], L = Math.hypot(E[2] - E[0], E[3] - E[1]), ex = (E[2] - E[0]) / L, ez = (E[3] - E[1]) / L, piers = [0, .787]; for (let i = 0; i < 17; i++) piers.push(piers.at(-1) + (i % 2 ? 1.062 : .75)); piers.push(piers.at(-1) + .787); const fit = L / piers.at(-1);
  const tall = (s) => { const i = Math.max(0, Math.min(piers.length - 2, piers.findIndex((q) => q > s) - 1)), f = (s - piers[i]) / (piers[i + 1] - piers[i]); return i % 2 ? .07 + .10 * Math.abs(2 * f - 1) ** 1.6 : i === 0 || i === piers.length - 2 ? .07 + .10 * (i ? 1 - f : f) : .17 - .02 * Math.sin(Math.PI * f); };
  let t0 = performance.now();
  for (let i = 0; i < S * S; i++) {
    if (!(i & 2047) && performance.now() - t0 > 7) { await breath(); t0 = performance.now(); }
    const r = Math.random(), a = Math.random();
    if (r < .42) { const e = find(run, a * run[nv]), k = whose[e], f = Math.random(), x = X[e] + (X[to[e]] - X[e]) * f, z = Z[e] + (Z[to[e]] - Z[e]) * f, h = H[k], q = Math.random();
      if (q < .52) set(i, x, h, z, 0, G[k]); else if (q < .64) set(i, X[e], h * Math.random(), Z[e], 0, G[k]); else set(i, x, .018 + .033 * Math.floor(Math.random() * Math.max(1, h / .033)), z, 1, G[k]); }
    else if (r < .53) { const e = find(long, a * long.at(-1)), w = ways[Math.min(ways.length - 1, e)], f = Math.random(), dx = (w[2] - w[0]) / w[5], dz = (w[3] - w[1]) / w[5], side = Math.random() < .5 ? -1 : 1, wide = [0, .06, .05, .038, .018][w[4]];
      if (Math.random() < .5) { const k = Math.round(f * w[5] / .28) * .28; set(i, w[0] + dx * k - dz * side * wide, .075, w[1] + dz * k + dx * side * wide, 2, Math.random()); } else set(i, w[0] + dx * f * w[5] - dz * side * wide * .45, .012, w[1] + dz * f * w[5] + dx * side * wide * .45, 3, (Math.atan2(dz * side, dx * side) / 6.28318 + 1) % 1); }
    else if (r < .82) { let x, z, q = 0, k = 0; do { x = (Math.random() * 2 - 1) * R; z = (Math.random() * 2 - 1) * R; q = at(x, z); } while (A[q + 3] > 100 && k++ < 9); const now = A[q] < 2 && A[q + 2] < 40 && Math.random() < .30, w = .035 + .045 * Math.random(), c = Math.random() * 6.28318, e = Math.random(), y = .05 + .10 * Math.random(); set(i, x + Math.cos(c) * w * Math.sqrt(1 - e * e), y + w * e, z + Math.sin(c) * w * Math.sqrt(1 - e * e), now ? 8 : 4, Math.random()); }
    else if (r < .92) { let x, z, k = 0; do { x = (Math.random() * 2 - 1) * R; z = (Math.random() * 2 - 1) * R; } while (A[at(x, z) + 3] < 200 && k++ < 14); set(i, x, 0, z, 5, Math.random()); }
    else if (r < .975) { let s = a * piers.at(-1), h = tall(s), y = 0, side = (Math.random() < .5 ? -1 : 1) * .027; const q = Math.random(), k = Math.max(0, Math.min(piers.length - 2, piers.findIndex((c) => c > s) - 1)), bay = .09;
      if (q < .20) y = h; else if (q < .42) y = 0; else if (q < .60) { s = Math.round(s / bay) * bay; y = tall(s) * Math.random(); } else if (q < .84) { const j = Math.floor(s / bay), f = s / bay - j; y = tall(s) * (j % 2 ? f : 1 - f); } else if (q < .90) side *= Math.random() * 2 - 1; else { s = piers[k] + (Math.random() - .5) * .03; y = -.13 * Math.random(); side *= 1.2; }
      s *= fit; set(i, E[0] + ex * s - ez * side, .13 + y, E[1] + ez * s + ex * side, 6, y < -.0001 ? .97 : .10 + .22 * ((k * .618) % 1)); }
    else set(i, (Math.random() * 2 - 1) * R, .1 + 5 * Math.random() ** 2, (Math.random() * 2 - 1) * R, 7, Math.random());
  }
  return { uCity, uGrove: grove.t, uPts: sheet(gl, S, S, gl.RGBA32F, gl.FLOAT, P, false) };
}
