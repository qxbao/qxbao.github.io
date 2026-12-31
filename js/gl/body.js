// People with real anatomy, kept small: stored as corners that move.
// (not called .bin: download managers take those away from the page and leave it nothing)
const got = {}, get = (id) => got[id] ||= fetch(new URL(`../../img/b/${id}.body`, import.meta.url)).then((r) => new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
const breath = () => new Promise((r) => setTimeout(r));                                                        // long sums are cut up, so no frame waits for them

/* A person: one row of corners per moment, their facing in the rows after, and triangles listed as often as they are large. */
// on the grown ones: tip of the nose, nape, crown, breastbone, the back behind it, belly, the small of the back
const MARKS = { walk: [4998, 4900, 5588, 3974, 3972, 2624, 2586], rope: [4998, 4900, 5588, 3946, 3938, 1976, 1967], push: [3554, 5004, 5095, 2510, 2692, 1925, 1970], sprint: [4880, 5054, 5587, 3885, 4002, 2275, 2297] };
const flat = {}, unpack = (id) => flat[id] ||= unroll(id);
async function unroll(id) {
  const b = await get(id);
  const [n, k, m] = new Uint16Array(b, 0, 4), d = new Int16Array(b, 8, n * k * 3), tri = new Uint16Array(b, 8 + n * k * 6, m * 3), P = new Float32Array(n * k * 2 * 4);
  for (let a = 0; a < 3; a++) for (let f = 0; f < k; f++) for (let i = 0; i < n; i++) { const at = (f * n + i) * 4 + a, v = d[(f * 3 + a) * n + i] / 2000; P[at] = v + (f ? P[at - n * 4] : i ? P[at - 4] : 0); }
  for (let f = 0; f < k; f++) {
    for (let j = 0; j < m; j++) {
      const a = (f * n + tri[j]) * 4, o = (f * n + tri[j + m]) * 4, q = (f * n + tri[j + 2 * m]) * 4, ux = P[o] - P[a], uy = P[o + 1] - P[a + 1], uz = P[o + 2] - P[a + 2], vx = P[q] - P[a], vy = P[q + 1] - P[a + 1], vz = P[q + 2] - P[a + 2], N = n * k * 4;
      const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; P[a + N] += x; P[a + N + 1] += y; P[a + N + 2] += z; P[o + N] += x; P[o + N + 1] += y; P[o + N + 2] += z; P[q + N] += x; P[q + N + 1] += y; P[q + N + 2] += z;
    }
    if (f % 6 === 5) await breath();
  }
  // where the hair grows, kept beside every corner; and in the rows of facings the middle of the chest and of the hips at that moment, one number each in the first six
  const mark = MARKS[id]; if (mark) {
    const at = (i) => [P[i * 4], P[i * 4 + 1], P[i * 4 + 2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], unit = (a) => a.map((v) => v / Math.hypot(...a)), nose = at(mark[0]), nape = at(mark[1]), C = nose.map((v, i) => (v + nape[i]) / 2), F = unit(nose.map((v, i) => v - nape[i])), up = at(mark[2]).map((v, i) => v - C[i]), U = unit(up.map((v, i) => v - F[i] * dot(up, F))), step = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
    for (let i = 0; i < n; i++) { const d = at(i).map((v, q) => v - C[q]), f = dot(d, F), u = dot(d, U), s = Math.sqrt(Math.max(0, dot(d, d) - f * f - u * u)); if (Math.hypot(f, u, s) > .17 || u < -.085) continue; const w = step(0, .022, u - 1.1 * f - .018) * (s > .082 && u < .035 ? 0 : 1); for (let j = 0; j < k; j++) P[(j * n + i) * 4 + 3] = w; }
    for (let j = 0; j < k; j++) for (let q = 0; q < 6; q++) { const c = q < 3 ? 3 : 5, o = (i) => P[(j * n + mark[i]) * 4 + q % 3]; P[((k + j) * n + q) * 4 + 3] = (o(c) + o(c + 1)) / 2; }
  }
  const area = new Float32Array(m); let sum = 0;
  for (let j = 0; j < m; j++) { const c = [0, 1, 2].map((q) => tri[j + q * m] * 4), u = [0, 1, 2].map((q) => P[c[1] + q] - P[c[0] + q]), v = [0, 1, 2].map((q) => P[c[2] + q] - P[c[0] + q]); sum += Math.hypot(u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]); area[j] = sum; }
  const T = new Float32Array(131072 * 4); for (let i = 0, j = 0; i < 131072; i++) { while (j < m - 1 && area[j] < (i + .5) / 131072 * sum) j++; T.set([tri[j], tri[j + m], tri[j + 2 * m], 0], i * 4); }
  const I = new Uint16Array(m * 3); for (let j = 0; j < m; j++) for (let q = 0; q < 3; q++) I[j * 3 + q] = tri[j + q * m];
  return { n, k, P, T, I, worn: !!mark };
}
export const corners = (id) => unpack(id);
export async function person(gl, id) {
  const { n, k, P, T } = await unpack(id);
  const tex = (w, h, x) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, w, h, 0, gl.RGBA, gl.FLOAT, x); for (const q of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, q, gl.NEAREST); return t; };
  return { at: tex(n, k * 2, P), tri: tex(512, 256, T), k };
}

/* Something that is not a person: corners, which way they face, how much sky they see, which part they belong to; and a crowd of grains scattered evenly over it */
const kept = {};
export const bones = (id) => kept[id] ||= (async () => {
  const b = new Uint8Array(await get(id)), [n, m] = new Uint32Array(b.buffer, 0, 2), wide = (at, k) => { const o = new Int16Array(k); for (let i = 0; i < k; i++) o[i] = b[at + i] | b[at + k + i] << 8; return o; };
  const d = wide(8, n * 3), nn = new Int8Array(b.buffer, 8 + n * 6, n * 3), ao = 8 + n * 9, kind = ao + n, q = wide(kind + n, m * 3), P = new Float32Array(n * 4), N = new Int8Array(n * 4), T = new Uint16Array(m * 3);
  for (let a = 0; a < 3; a++) for (let i = 0, v = 0; i < n; i++) { v = (v + d[a * n + i]) << 16 >> 16; P[i * 4 + a] = v / 16000; N[i * 4 + a] = nn[a * n + i]; }
  for (let i = 0; i < n; i++) { P[i * 4 + 3] = b[kind + i]; N[i * 4 + 3] = b[ao + i] >> 1; }
  for (let j = 0, a = 0; j < m; j++) { a += q[j]; T[j * 3] = a; T[j * 3 + 1] = a + q[j + m]; T[j * 3 + 2] = a + q[j + 2 * m]; }
  await breath();
  const sum = new Float64Array(m + 1); for (let j = 0; j < m; j++) { const [a, o, c] = [T[j * 3] * 4, T[j * 3 + 1] * 4, T[j * 3 + 2] * 4], x = P[o] - P[a], y = P[o + 1] - P[a + 1], z = P[o + 2] - P[a + 2], X = P[c] - P[a], Y = P[c + 1] - P[a + 1], Z = P[c + 2] - P[a + 2]; sum[j + 1] = sum[j] + Math.hypot(y * Z - z * Y, z * X - x * Z, x * Y - y * X) * (P[a + 3] > 3 ? 1.6 : 1); }
  // every grain takes its place by a step that never repeats, so the first few thousand of them already cover all of it
  const G = matchMedia('(pointer: coarse)').matches ? 180000 : 460000, gP = new Float32Array(G * 4), gN = new Int8Array(G * 4), all = sum[m];
  for (let g = 0; g < G; g++) {
    const at = (g * .6180339887498949 % 1) * all; let lo = 0, hi = m; while (hi - lo > 1) { const k = lo + hi >> 1; if (sum[k] <= at) lo = k; else hi = k; }
    let u = Math.random(), v = Math.random(); if (u + v > 1) { u = 1 - u; v = 1 - v; } const w = 1 - u - v, a = T[lo * 3] * 4, o = T[lo * 3 + 1] * 4, c = T[lo * 3 + 2] * 4;
    for (let k = 0; k < 3; k++) { gP[g * 4 + k] = P[a + k] * w + P[o + k] * u + P[c + k] * v; } for (let k = 0; k < 4; k++) gN[g * 4 + k] = N[a + k] * w + N[o + k] * u + N[c + k] * v; gP[g * 4 + 3] = P[a + 3];
    if (g % 40000 === 39999) await breath();
  }
  return { P, N, T, gP, gN };
})();
