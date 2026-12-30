// Nine nerve cells. Each adds up what it is told, forgets it again within a second, and calls out only if enough came at once. One of them says no instead of yes: whoever it reaches is quieter for a while.
import { WIRES, SOMAS } from './wires.js';
const N = SOMAS.length, NO = 4, SPEED = 900, REST = .9;
export function createNet({ S, sound, on }) {
  const o = S.net = { cells: new Float32Array(64), level: 0, all: 0 }, c = SOMAS.map(() => ({ v: 0, a: 9, b: 9, last: 9 })), mail = []; let playing = false, told = 0, done = false, idle = 0, auto = 0, next = 0, tail = 0;
  for (let k = 0; k < N; k++) o.cells.set([9, 9, 0, 0], k * 4);
  function fire(k) { const n = c[k]; if (n.a < REST) return false; n.b = n.a; n.a = 0; n.last = 0; n.v = 0; if (playing || done || Math.random() < .3) sound(k === NO ? 'hush' : 'spark'); for (const [i, j, d, m] of WIRES) if (i === k) mail.push({ t: d / SPEED, to: j, w: k === NO ? -.5 : .30 + .20 * m }); return true; }
  const go = () => (S.on === 'net' && !playing ? Math.max(0, S.walk) : 0);
  const awake = () => c.reduce((s, n, k) => s + (k !== NO && n.last < 3.4 ? 1 : 0), 0) / (N - 1);
  return {
    get playing() { return playing; }, get busy() { return playing || tail > 0; }, somas: SOMAS, fire(k) { idle = 0; return fire(k); }, get awake() { return awake(); },
    start() { playing = true; done = false; told = 0; mail.length = 0; c.forEach((n) => { n.v = 0; n.last = 9; }); }, rest() { playing = false; auto = 0; }, help() { auto = 9; },
    step(dt) { if (!dt) return; idle += dt; tail = Math.max(0, tail - dt);
      if (auto > 0) { auto -= dt; if (Math.random() < dt * 3) fire(Math.random() * N | 0); } else if (!playing && (next -= dt) < 0) { next = (1.6 + Math.random() * 2.2) * (1 - .88 * go()); fire(Math.random() * N | 0); }
      for (const n of c) { n.a += dt; n.b += dt; n.last += dt; n.v += (0 - n.v) * (1 - Math.exp(-dt * .8)); }
      for (let i = mail.length - 1; i >= 0; i--) { const m = mail[i]; if ((m.t -= dt) > 0) continue; mail.splice(i, 1); const n = c[m.to]; n.v = Math.max(-.8, n.v + m.w * (playing || done ? 1 : .55 + .45 * go())); if (n.v >= 1) fire(m.to); }
      const w = awake(); o.level += (w - o.level) * Math.min(1, dt * 3); o.all = Math.max(0, o.all - dt * .4);
      if (playing) { if (told < 1 && w > .2) { told = 1; on.one(); } else if (told < 2 && w > .6) { told = 2; on.half(); } if (w > .85 && !done) { done = true; o.all = 1; tail = 5; sound('close'); on.done(); setTimeout(() => { playing = false; }, 300); } }
      if (done && tail > 0 && Math.random() < dt * 5) fire(Math.random() * N | 0);
      c.forEach((n, k) => o.cells.set([n.a, n.b, n.v, n.last], k * 4)); },
  };
}
