// Real things, kept as numbers: where the atoms of a protein are, how a nerve runs through somebody's skin, what a microscope saw. Each file says where it came from in README.md.
// A file is 16-bit whole numbers, low bytes first and then the high ones, zipped. A shader reads it as a sheet of points.
import { decoded } from '../gl/breath.js';
export const get = async (name) => { const r = await fetch(new URL('../../img/b/' + name, import.meta.url)); if (!r.ok) throw new Error(name); const b = new Uint8Array(await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()), n = b.length >> 1, o = new Int16Array(n); for (let i = 0; i < n; i++) o[i] = b[i] | b[n + i] << 8; return o; };
// width: points to a row; of: numbers to a point (a fifth is the number of the fibre, kept in the hundreds of the fourth); scale: what one unit was multiplied by
export async function points(gl, name, width, of, scale) {
  let a, n; try { a = await get(name); n = a.length / of; } catch (e) { console.warn(name, e); a = new Int16Array(of * width); n = width; }
  const h = Math.ceil(n / width), o = new Float32Array(width * h * 4); for (let i = 0; i < n; i++) for (let k = 0; k < of; k++) if (k < 4) o[i * 4 + k] = a[i * of + k] / scale; else o[i * 4 + 3] += 100 * Math.round(a[i * of + 4] / 100);
  const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, width, h, 0, gl.RGBA, gl.FLOAT, o); for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.NEAREST); return t;
}
// a block of pictures, one behind the other, as a solid: brightness, and how deep inside the thing each place is
export async function solid(gl, name, [X, Y, Z], cols) {
  const t = gl.createTexture(), rows = Math.ceil(Z / cols), d = new Uint8Array(X * Y * Z * 2); let ok = 1;
  try { const i = new Image(); i.src = new URL('../../img/b/' + name, import.meta.url); await decoded(i); const c = Object.assign(document.createElement('canvas'), { width: X * cols, height: Y }), g = c.getContext('2d', { willReadFrequently: true });
    for (let half = 0; half < 2; half++) for (let r = 0; r < rows; r++) { g.drawImage(i, 0, -(half * rows + r) * Y); const p = g.getImageData(0, 0, X * cols, Y).data; for (let q = 0; q < cols; q++) { const z = r * cols + q; if (z >= Z) break; for (let y = 0; y < Y; y++) for (let x = 0; x < X; x++) d[(((z * Y) + y) * X + x) * 2 + half] = p[(y * X * cols + q * X + x) * 4]; } if (r % 3 === 2) await new Promise((k) => setTimeout(k)); }
  } catch (e) { console.warn(name, e); ok = 0; }
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_3D, t); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage3D(gl.TEXTURE_3D, 0, gl.RG8, X, Y, Z, 0, gl.RG, gl.UNSIGNED_BYTE, d); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
  for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_3D, k, gl.LINEAR); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T, gl.TEXTURE_WRAP_R]) gl.texParameteri(gl.TEXTURE_3D, k, gl.CLAMP_TO_EDGE); return { t, ok };
}
export const S = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
// a sheet of numbers that somebody keeps changing: made with the scene, filled by put(). soft: read smoothly, a byte to a number
export function slate(w, h, soft) { let gl, t = null, last = soft ? new Uint8Array(w * h * 4) : new Float32Array(w * h * 4); const k = () => (soft ? [gl.RGBA8, gl.UNSIGNED_BYTE] : [gl.RGBA32F, gl.FLOAT]);
  return { w, h, make(g) { gl = g; t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, k()[0], w, h, 0, gl.RGBA, k()[1], last); for (const x of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, x, soft ? gl.LINEAR : gl.NEAREST); for (const x of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, x, gl.CLAMP_TO_EDGE); return t; }, put(a) { last.set(a); if (!t) return; gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, w, h, gl.RGBA, k()[1], last); } }; }
