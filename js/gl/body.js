// Bodies with real anatomy, kept small: two solids stored as "how far from the skin", and people stored as corners that move.
// (not called .bin: download managers take those away from the page and leave it nothing)
const get = async (id) => new Response((await fetch(`img/b/${id}.body`)).body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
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

/* A person: one row of corners per moment, their facing in the rows after, and triangles listed as often as they are large. */
export async function person(gl, id) {
  const b = await get(id), [n, k, m] = new Uint16Array(b, 0, 4), d = new Int16Array(b, 8, n * k * 3), tri = new Uint16Array(b, 8 + n * k * 6, m * 3), P = new Float32Array(n * k * 2 * 4);
  for (let a = 0; a < 3; a++) for (let f = 0; f < k; f++) for (let i = 0; i < n; i++) { const at = (f * n + i) * 4 + a, v = d[(f * 3 + a) * n + i] / 2000; P[at] = v + (f ? P[at - n * 4] : i ? P[at - 4] : 0); }
  for (let f = 0; f < k; f++) for (let j = 0; j < m; j++) {
    const c = [0, 1, 2].map((q) => (f * n + tri[j + q * m]) * 4), u = [0, 1, 2].map((q) => P[c[1] + q] - P[c[0] + q]), v = [0, 1, 2].map((q) => P[c[2] + q] - P[c[0] + q]);
    const x = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; for (const q of c) for (let a = 0; a < 3; a++) P[q + n * k * 4 + a] += x[a];
  }
  const area = new Float32Array(m); let sum = 0;
  for (let j = 0; j < m; j++) { const c = [0, 1, 2].map((q) => tri[j + q * m] * 4), u = [0, 1, 2].map((q) => P[c[1] + q] - P[c[0] + q]), v = [0, 1, 2].map((q) => P[c[2] + q] - P[c[0] + q]); sum += Math.hypot(u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]); area[j] = sum; }
  const T = new Float32Array(16384 * 4); for (let i = 0, j = 0; i < 16384; i++) { while (j < m - 1 && area[j] < (i + .5) / 16384 * sum) j++; T.set([tri[j], tri[j + m], tri[j + 2 * m], 0], i * 4); }
  const tex = (w, h, x) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, w, h, 0, gl.RGBA, gl.FLOAT, x); for (const q of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, q, gl.NEAREST); return t; };
  return { at: tex(n, k * 2, P), tri: tex(128, 128, T), k };
}
