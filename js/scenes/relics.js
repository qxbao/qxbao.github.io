// Bone and heart, and where they stand in a world. Each is there for a reason: a face that has said its last word goes back to the skull under it,
// and a heart is wherever somebody is still on the way.
const S = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
/* uv, as the shaders have it, to where the grains are laid */
export const put = (s, relic, X, Y, h, o = {}) => { const a = (s.vw || 16) / (s.vh || 9), kx = a > 1 ? 1 / a : 1, ky = a > 1 ? 1 : a; return { relic, x: .5 + X * kx, y: .5 + Y * ky, h: h * ky, here: 1, gain: 1, say: 0, blink: 0, turn: [0, 0, 0], seed: 1, ...o }; };
/* A heart keeps its own time: it can be hurried or slowed without missing a beat. heard: told each time it closes */
const rate = {}; export const pulse = { heard: null };
export function beat(id, t, bpm, loud = 0) {
  const m = rate[id] ||= { t, p: .4 }, d = t - m.t, was = m.p; m.t = t; if (d > 0 && d < .25) m.p += d * bpm / 60; else if (d) m.p = t * bpm / 60;
  if (loud > .05 && d > 0 && d < .25 && Math.floor(m.p - .12) !== Math.floor(was - .12)) pulse.heard?.(loud, bpm); return m.p - Math.floor(m.p);
}
export { S as ease };
