// A real hand, kept as a field: how far every point round it is from its skin. Baked from the male figure in Blender Studio's Human Base Meshes (CC0).
// It is measured from the tip of its first finger, where the way in is; TURN takes that view to the hand's own: x across the palm, y out of it, z towards the fingers.
import { decoded } from '../gl/breath.js';
export const TURN = [[0.99477, -0.03592, 0.0956], [-0.00583, 0.91459, 0.40433], [-0.10196, -0.40278, 0.9096]];
const LO = [-35.7246, -20.6241, -65.7396], N = [208, 128, 324], STEP = 0.24;
export const turn = (v) => TURN.map((r) => r[0] * v[0] + r[1] * v[1] + r[2] * v[2]), back = (v) => [0, 1, 2].map((i) => TURN[0][i] * v[0] + TURN[1][i] * v[1] + TURN[2][i] * v[2]);
const v3 = (a) => `vec3(${a.map((x) => x.toFixed(4)).join()})`;
// the other fingertips: middle, ring, little, thumb. Where each is, which way it points, which way its pad looks
const ENDS = [[[-9.757, -5.781, 5.303], [-0.0056, -0.0481, 0.9988], [-0.0476, 0.9977, 0.0478]], [[-19.244, -3.294, 1.822], [-0.1015, 0.0832, 0.9913], [0.6222, 0.7829, -0.002]], [[-31.639, -1.79, -7.592], [-0.4604, -0.1251, 0.8788], [0.3493, 0.8846, 0.3089]], [[12.144, 12.385, -14.353], [0.4955, -0.0116, 0.8685], [-0.8683, 0.0181, 0.4957]]];
export const HAND = `
precision highp sampler3D;
uniform sampler3D uField;uniform sampler2D uSkin;uniform float uReal;
// the skin seen straight from above: folds, how light, how red. m is a place in the hand's own view
vec3 palm(vec2 m){return texture(uSkin,vec2((m.x+10.7646)/51.84+.5,.5-(m.y+26.8596)/77.76)).rgb;}

const mat3 TURN=mat3(${v3(TURN[0])},${v3(TURN[1])},${v3(TURN[2])});                  // use as p*TURN
const vec3 LO=${v3(LO)},BOX=${v3(N.map((n) => n * STEP))},UPW=${v3(TURN[1])};
const vec3 EC[4]=vec3[4](${ENDS.map((e) => v3(e[0]))}),EA[4]=vec3[4](${ENDS.map((e) => v3(e[1]))}),EN[4]=vec3[4](${ENDS.map((e) => v3(e[2]))});
float field(vec3 p){if(uReal<.5)return 9.;vec3 m=p*TURN-LO,b=abs(m-BOX*.5)-BOX*.5+.13;float o=max(b.x,max(b.y,b.z));if(o>0.)return length(max(b,0.))+1.2;return textureLod(uField,(m/${STEP}+.5)/vec3(${N.map((n) => n + '.').join()}),0.).r;}
`;
// a picture as a texture; until it is there, and if it never comes, one plain colour
export async function picture(gl, name, plain) {
  const t = gl.createTexture(), put = (...a) => { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, ...a); }, set = (k, v) => gl.texParameteri(gl.TEXTURE_2D, k, v);
  put(1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([...plain, 255])); set(gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  try { const i = new Image(); i.src = new URL('../../img/b/' + name, import.meta.url); await decoded(i); put(gl.RGBA, gl.UNSIGNED_BYTE, i); gl.generateMipmap(gl.TEXTURE_2D); set(gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); const an = gl.getExtension('EXT_texture_filter_anisotropic'); if (an) set(an.TEXTURE_MAX_ANISOTROPY_EXT, 4); } catch (e) { console.warn(name, e); }
  set(gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); set(gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t;
}
export async function load(gl) {
  try {
    const uSkin = picture(gl, 'palm.webp', [128, 128, 90]), r = await fetch(new URL('../../img/b/hand.body', import.meta.url)), b = new Uint8Array(await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()), [X, Y, Z] = N, n = X * Y * Z, a = new Int16Array(n), o = new Float32Array(n);
    // kept as differences of differences, low bytes first and then the high ones
    for (let z = 0, i = 0; z < Z; z++) { for (let y = 0; y < Y; y++) { let run = 0; for (let x = 0; x < X; x++, i++) { let d = (b[8 + i] | b[8 + n + i] << 8) << 16 >> 16; run += d; a[i] = run + (y ? a[i - X] : 0); o[i] = a[i] / 200; } } if (z % 40 === 39) await new Promise((k) => setTimeout(k)); }
    const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_3D, t); gl.texImage3D(gl.TEXTURE_3D, 0, gl.R16F, X, Y, Z, 0, gl.RED, gl.FLOAT, o);
    for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_3D, k, gl.LINEAR); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T, gl.TEXTURE_WRAP_R]) gl.texParameteri(gl.TEXTURE_3D, k, gl.CLAMP_TO_EDGE);
    return { uField: t, uSkin: await uSkin, uReal: 1 };
  } catch (e) { console.warn('hand', e); return { uReal: 0 }; }
}
