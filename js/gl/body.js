// Bodies with real anatomy, kept small: two solids stored as "how far from the skin", and people stored as corners that move.
// (not called .bin: download managers take those away from the page and leave it nothing)
const got = {}, get = (id) => got[id] ||= fetch(`img/b/${id}.body`).then((r) => new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
const breath = () => new Promise((r) => setTimeout(r));                                                        // long sums are cut up, so no frame waits for them
export const SOLID = { horse: [70, 113, 120], hand: [80, 120, 97] };

export async function solid(gl, id) {
  const [w, h, d] = SOLID[id], q = new Uint8Array(await get(id)), f = new Float32Array(q.length);
  for (let i = 0; i < q.length; i++) { const v = (q[i] - 128) / 127; f[i] = v * Math.abs(v); }                    // finest next to the skin
  const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_3D, t); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  gl.texImage3D(gl.TEXTURE_3D, 0, gl.R16F, w, h, d, 0, gl.RED, gl.FLOAT, f);
  for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_3D, k, gl.LINEAR);
  for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T, gl.TEXTURE_WRAP_R]) gl.texParameteri(gl.TEXTURE_3D, k, gl.CLAMP_TO_EDGE);
  return t;
}

/* the same people for the small drawings on the page: spots spread evenly over the skin, each with the way it faces */
const small = {};
export const spots = (id, want = 2600) => small[id] ||= (async () => {
  const { n, k, P, T } = await unpack(id), at = new Float32Array(want * k * 6); let r = 7; const rnd = () => (r = (r * 48271) % 2147483647) / 2147483647;
  for (let i = 0; i < want; i++) { const t = Math.floor((i + .5) / want * 16384) * 4; let a = rnd(), b = rnd(); if (a + b > 1) { a = 1 - a; b = 1 - b; } const w = [1 - a - b, a, b];
    for (let f = 0; f < k; f++) { const o = (f * want + i) * 6; for (let c = 0; c < 3; c++) for (let q = 0; q < 3; q++) { const v = (f * n + T[t + c]) * 4 + q; at[o + q] += P[v] * w[c]; at[o + 3 + q] += P[v + n * k * 4] * w[c]; }
      const l = Math.hypot(at[o + 3], at[o + 4], at[o + 5]) || 1; at[o + 3] /= l; at[o + 4] /= l; at[o + 5] /= l; } }
  return { n: want, k, at };
})();

/* A person: one row of corners per moment, their facing in the rows after, and triangles listed as often as they are large. */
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
  const area = new Float32Array(m); let sum = 0;
  for (let j = 0; j < m; j++) { const c = [0, 1, 2].map((q) => tri[j + q * m] * 4), u = [0, 1, 2].map((q) => P[c[1] + q] - P[c[0] + q]), v = [0, 1, 2].map((q) => P[c[2] + q] - P[c[0] + q]); sum += Math.hypot(u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]); area[j] = sum; }
  const T = new Float32Array(16384 * 4); for (let i = 0, j = 0; i < 16384; i++) { while (j < m - 1 && area[j] < (i + .5) / 16384 * sum) j++; T.set([tri[j], tri[j + m], tri[j + 2 * m], 0], i * 4); }
  return { n, k, P, T };
}
export async function person(gl, id) {
  const { n, k, P, T } = await unpack(id);
  const tex = (w, h, x) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, w, h, 0, gl.RGBA, gl.FLOAT, x); for (const q of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, q, gl.NEAREST); return t; };
  return { at: tex(n, k * 2, P), tri: tex(128, 128, T), k };
}
