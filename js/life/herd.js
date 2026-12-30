// Bacteria: a run while things get better, a tumble when they stop getting better. That is all they know, and it is enough to find food.
import { HERD } from './scenes/herd.js';
const MAX = 128, FULL = 72, R = Math.random;
export function createHerd({ S, sound, on }) {
  const o = S.herd = { full: 0, food: new Float32Array(32), n: 0 }, data = new Float32Array(MAX * 8), food = []; let all = [], playing = false, told = 0, done = false;
  const born = (x, y, z, a, k) => ({ x, y, z, a, to: a, len: .55, was: 0, turn: 0, wag: R() * 9, kind: k, eat: 0, age: R() * 20 });
  const start = () => { all = Array.from({ length: 14 }, (_, i) => born((R() - .5) * 10, (R() - .5) * 6, (R() - .5) * 2.4, R() * 6.28, i % 3)); }; start();
  const sweet = (x, y) => { let s = 0; for (const f of food) { const d = (f.x - x) ** 2 + (f.y - y) ** 2; s += f.w * (Math.exp(-d / 3) + .35 * Math.exp(-d / 26)); } return s; };
  return {
    get playing() { return playing; }, get n() { return all.length; },
    start() { playing = true; done = false; told = 0; start(); food.length = 0; }, rest() { playing = false; },
    drop(x, y) { if (food.length >= 8) food.shift(); food.push({ x, y, z: (R() - .5) * 1.2, w: 1 }); sound('drop'); },
    step(dt) {
      if (!dt) return; const cap = done ? 60 : MAX;
      for (const b of [...all]) { const s = sweet(b.x, b.y), up = s - b.was; b.was = s; b.age += dt; b.turn -= dt;
        if (b.turn <= 0 && R() < dt * (up > 1e-5 ? .35 : s > .5 ? 2.4 : 1.5)) { b.to = b.a + (R() < .5 ? -1 : 1) * (.7 + R() * 1.7); b.turn = .35; }
        const out = Math.hypot(b.x / 7.5, b.y / 4.8); if (out > 1) b.to = Math.atan2(-b.y, -b.x) + (R() - .5); let d = b.to - b.a; d = Math.atan2(Math.sin(d), Math.cos(d)); b.a += d * Math.min(1, dt * 6); const v = b.turn > 0 ? .35 : 1.75 - .7 * Math.min(1, s); b.x += Math.cos(b.a) * v * dt; b.y += Math.sin(b.a) * v * dt; b.wag += dt * (b.turn > 0 ? 9 : 26);
        for (const f of food) { if ((f.x - b.x) ** 2 + (f.y - b.y) ** 2 < .9) { f.w -= dt * .022; b.len += dt * .16; b.eat = 1; } } b.eat = Math.max(0, b.eat - dt);
        if (b.len > 1.1) { if (all.length < cap) { const c = Math.cos(b.a) * .28, s2 = Math.sin(b.a) * .28, k = born(b.x - c, b.y - s2, b.z, b.a + .25 * (R() - .5), b.kind); b.x += c; b.y += s2; b.len = .55; k.age = b.age = 0; all.push(k); if (playing) sound('split'); } else b.len = 1.1; } }
      for (let i = all.length - 1; i > 0; i--) { const b = all[i]; for (let j = 0; j < i; j++) { const c = all[j], dx = b.x - c.x, dy = b.y - c.y, d = dx * dx + dy * dy; if (d < .12 && Math.abs(b.z - c.z) < .5) { const k = (.12 - d) * 2 * dt * 8; b.x += dx * k; b.y += dy * k; c.x -= dx * k; c.y -= dy * k; } } }
      if (done && all.length > 60 && R() < dt * 4) all.splice(R() * all.length | 0, 1); if (!playing && all.length > 40 && R() < dt) all.splice(R() * all.length | 0, 1);
      for (let i = food.length - 1; i >= 0; i--) { food[i].w -= dt * .012; if (food[i].w <= .02) food.splice(i, 1); }
      o.food.fill(0); food.forEach((f, i) => o.food.set([f.x, f.y, f.z, f.w], i * 4)); o.n = all.length; o.full += (Math.min(1, all.length / FULL) - o.full) * Math.min(1, dt * 2);
      data.fill(0); all.forEach((b, i) => { data.set([b.x, b.y, b.a, b.len], i * 4); data.set([b.z, b.kind + .5 * Math.min(1, b.eat), b.wag, Math.max(0, 1 - b.age / .8)], (MAX + i) * 4); }); for (let i = all.length; i < MAX; i++) data[i * 4 + 3] = 0; HERD.put(data);
      if (playing && !done) { if (told < 1 && all.length > 17) { told = 1; on.more(1); } else if (told < 2 && all.length > 38) { told = 2; on.more(2); } if (all.length >= FULL) { done = true; playing = false; on.done(); } }
    },
  };
}
