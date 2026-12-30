// A heart, scanned from a real one (img/b/heart.body, the same as on the first page), about as long as it was in the third month before birth. Every patch of it keeps its own time until it can feel the one beside it (js/life/beat.js).
import { bones } from '../../gl/body.js';
import { slate, S } from '../body.js';
import { round, CHEST } from '../around.js';
export const NODES = 192, PATCH = slate(NODES, 1), HEART = { at: null, near: null };
const W = 512, G = 65536, H = G / W;
async function lay(gl) {
  const o = new Float32Array(W * H * 3 * 4); try { const { gP, gN } = await bones('heart'), at = new Float32Array(NODES * 3), far = new Float32Array(8192).fill(1e9); let pick = 0;
    // patches as far from each other as they can be; every grain then belongs to the nearest two
    for (let n = 0; n < NODES; n++) { const x = gP[pick * 4], y = gP[pick * 4 + 1], z = gP[pick * 4 + 2]; at.set([x, y, z], n * 3); let best = -1; for (let i = 0; i < 8192; i++) { if (gP[i * 4 + 3] > 1.5) { far[i] = -1; continue; } const d = (gP[i * 4] - x) ** 2 + (gP[i * 4 + 1] - y) ** 2 + (gP[i * 4 + 2] - z) ** 2; if (d < far[i]) far[i] = d; if (far[i] > best) { best = far[i]; pick = i; } } if (n % 48 === 47) await new Promise((k) => setTimeout(k)); }
    for (let i = 0; i < G; i++) { let a = 9, b = 9, p = 0, q = 0; for (let n = 0; n < NODES; n++) { const d = (gP[i * 4] - at[n * 3]) ** 2 + (gP[i * 4 + 1] - at[n * 3 + 1]) ** 2 + (gP[i * 4 + 2] - at[n * 3 + 2]) ** 2; if (d < a) { b = a; q = p; a = d; p = n; } else if (d < b) { b = d; q = n; } } a = Math.sqrt(a); b = Math.sqrt(b);
      for (let k = 0; k < 4; k++) { o[i * 4 + k] = gP[i * 4 + k]; o[(G + i) * 4 + k] = gN[i * 4 + k] / 127; } o.set([p, q, a / (a + b + 1e-6), 0], (2 * G + i) * 4); if (i % 8192 === 8191) await new Promise((k) => setTimeout(k)); }
    HEART.at = at; HEART.near = Array.from({ length: NODES }, (_, i) => Array.from({ length: NODES }, (_, j) => [(at[i * 3] - at[j * 3]) ** 2 + (at[i * 3 + 1] - at[j * 3 + 1]) ** 2 + (at[i * 3 + 2] - at[j * 3 + 2]) ** 2, j]).sort((x, y) => x[0] - y[0]).slice(1, 7).map((x) => x[1]));
  } catch (e) { console.warn(e); }
  const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, W, H * 3, 0, gl.RGBA, gl.FLOAT, o); for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.NEAREST); return t;
}
export const SIZE = 6.4, turn = (s) => .25 + .30 * Math.sin(s.t * .11);
export default {
  id: 'beat', load: async (gl) => ({ uPts: await lay(gl), uDna: PATCH.make(gl) }),
  cam(p, s) { const w = s.tall; return round(p, s, [[0.05, 0.9, -1.0, 2], [.29, 0.5, -0.85, 1.3], [.45, 1, 0, -0.3], [.63, 1, 0, -0.3], [.80, 0.52, 0.95, 0.8]], { d: w ? 9.4 : 8.6, x: w ? 0 : -2.85, y: w ? -2.3 : -.1, sway: 0 }); },
  look: (p, s) => ({ bloom: 1.0 + .35 * (s.beat?.pump || 0), echo: .18, expo: 1.06, warm: 0, vig: .5 }),
  knobs: (p, s) => [turn(s), s.beat?.pump || 0, s.beat?.one || 0, 0],
  dust: { a: 60, n: 1, size: 1.35, gain: 3.6, firm: 1 },
  frag: `
${CHEST}
vec4 scene(vec3 ro,vec3 rd,vec2 uv){float t=-ro.z/rd.z;vec3 P=ro+rd*t;float r=length(P.xy*vec2(1.,.85)-vec2(0.,.1)),n=n2(P.xy*.7+uT*.03);vec3 col=around(ro,rd,0.)+mix(vec3(.10,.10,.42),vec3(.62,.05,.06),uK.z)*exp(-r*.42)*(.05+.10*uK.y*uK.z)*(.5+n);
  float w=abs(r-2.6-3.*fract(uT*.25));col+=vec3(.5,.10,.08)*uK.z*exp(-r*.5)*uK.y*.06;return vec4(col,60.);}
`,
};
