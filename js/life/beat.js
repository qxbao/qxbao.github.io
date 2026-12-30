// Heart cells, each with a time of its own. Where a hand has passed, a patch can feel the ones beside it, and two that feel each other pull at each other's time until it is the same (after Winfree and Kuramoto).
import { NODES, PATCH, HEART, SIZE, turn } from './scenes/beat.js';
const TWO = Math.PI * 2, R = Math.random, ease = (v) => v * v * (3 - 2 * v);
export function createBeat({ S, sound, on }) {
  const o = S.beat = { pump: 0, one: 0, joined: 0 }, th = new Float32Array(NODES), own = new Float32Array(NODES), tie = new Float32Array(NODES), data = new Float32Array(NODES * 4); let rank = null, playing = false, told = 0, done = false, was = 0, tail = 0, all = 0;
  const loose = () => { for (let i = 0; i < NODES; i++) { th[i] = R(); own[i] = .45 + R() * .85; tie[i] = 0; } done = false; told = 0; o.one = 0; all = 0; }; loose();
  // up fast, down slowly
  const lit = (x) => x < .10 ? ease(x / .10) : Math.exp(-(x - .10) * 5.2);
  return {
    get playing() { return playing; }, get busy() { return playing || done; }, start() { loose(); playing = true; }, rest() { playing = false; loose(); }, help() { all = 1; },
    step(dt, hand) { if (!dt) return; const at = HEART.at, near = HEART.near; let x = 0, y = 0, sum = 0;
      if (at) { const a = turn(S), c = Math.cos(a), s = Math.sin(a);
        if (playing && hand && !done) for (let i = 0; i < NODES; i++) { const u = (at[i * 3] * c + at[i * 3 + 2] * s) * SIZE, v = at[i * 3 + 1] * SIZE, d = (u - hand[0]) ** 2 + (v - hand[1]) ** 2; if (d < 1.1) tie[i] = Math.min(1, tie[i] + dt * 2.6 * Math.exp(-d * 1.4)); }
        { const w = S.on === 'beat' && !playing && !done ? S.walk : -1; if (w >= 0) { if (!rank) { let a = 9, b = -9; for (let i = 0; i < NODES; i++) { const v = at[i * 3 + 1]; a = Math.min(a, v); b = Math.max(b, v); } rank = Float32Array.from({ length: NODES }, (_, i) => (at[i * 3 + 1] - a) / (b - a)); } for (let i = 0; i < NODES; i++) tie[i] += ((w * 1.35 - .1 > rank[i] ? 1 : 0) - tie[i]) * Math.min(1, dt * 2.4); } }
        if (all) for (let i = 0; i < NODES; i++) tie[i] = Math.min(1, tie[i] + dt * .5 * R());
        // whoever is surrounded by joined ones is joined as well
        for (let i = 0; i < NODES; i++) { let k = 0, m = 0; for (const j of near[i]) { m += tie[j]; k += tie[j] * Math.sin((th[j] - th[i]) * TWO); } if (playing && m > 3.4) tie[i] = Math.min(1, tie[i] + dt * .8); const w = tie[i]; th[i] += dt * (own[i] + (.92 - own[i]) * w + w * k * .55 + (done || o.joined > .5 ? w * o.joined * .5 * Math.sin((o.beat - th[i]) * TWO) : 0)); th[i] -= Math.floor(th[i]); }
      }
      for (let i = 0; i < NODES; i++) { x += Math.cos(th[i] * TWO); y += Math.sin(th[i] * TWO); sum += tie[i]; } o.joined = sum / NODES; const r = Math.hypot(x, y) / NODES, m = (Math.atan2(y, x) / TWO + 1) % 1; o.beat = m; o.one += ((o.joined > .9 ? r : r * o.joined) - o.one) * Math.min(1, dt * 2.5); o.pump = lit(m) * o.one;
      if (was > .7 && m < .3 && o.one > .35) sound('thump'); was = m;
      for (let i = 0; i < NODES; i++) { const lag = at ? (.42 - at[i * 3 + 1]) * .13 * o.one : 0, q = (th[i] - lag + 1) % 1; data.set([lit(q), tie[i], q, 0], i * 4); } PATCH.put(data);
      if (playing) { if (told < 1 && o.joined > .12) { told = 1; on.one(); } if (o.joined > .93 && r > .93 && !done) { done = true; tail = 0; } if (done && (tail += dt) > 1.8) { playing = false; on.done(); } } },
  };
}
