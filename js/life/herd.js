// Bacteria of two kinds: a run while things get better, a tumble when they stop getting better. That is all they know, and it is enough to find food.
// Both eat sugar, and the violet ones eat it faster. Fibre only the green ones can cut; the crumbs that fall while they do are sugar, for anybody.
import { HERD } from './scenes/herd.js';
const MAX = 128, FULL = 76, R = Math.random, A = 0, B = 2;
export function createHerd({ S, sound, on }) {
  const o = S.herd = { full: 0, food: new Float32Array(32), n: 0, a: 0, b: 0 }, data = new Float32Array(MAX * 8), food = []; let since = 0, all = [], playing = false, round = 1, told = 0, done = false, age = 0;
  const born = (x, y, z, a, k) => ({ x, y, z, a, to: a, len: .55 + R() * .3, was: 0, turn: 0, wag: R() * 9, kind: k, eat: 0, age: R() * 20, full: 3 + R() * 4 });
  const start = (n = S.tall ? 11 : 10) => { all = Array.from({ length: n * 2 }, (_, i) => born((R() - .5) * (S.tall ? 5 : 11), S.tall ? .8 + (R() - .5) * 6 : (R() - .5) * 6.4, (R() - .5) * 2.4, R() * 6.28, i % 2 ? A : B)); }; start();
  // what a kind can smell: sugar and crumbs, or, for whoever can cut it, fibre
  const sweet = (x, y, k) => { let s = 0; for (const f of food) { const g = f.fibre ? (k === A ? f.w : f.crumb) : f.w; if (g <= 0) continue; const d = (f.x - x) ** 2 + (f.y - y) ** 2; s += g * (Math.exp(-d / 3) + .35 * Math.exp(-d / 26)); } return s; };
  return {
    get playing() { return playing; }, get n() { return all.length; }, get count() { return [o.a, o.b]; }, get round() { return round; },
    start(r = 1) { round = r; playing = true; done = false; told = 0; age = 0; start(); food.length = 0; }, rest() { playing = false; },
    drop(x, y) { if (food.length >= 8) food.shift(); food.push({ x, y, z: (R() - .5) * 1.2, w: 1, fibre: round === 2, crumb: 0 }); sound('drop'); },
    step(dt) {
      if (!dt) return; const cap = done ? 80 : MAX; age += dt; const w = S.on === 'herd' && !playing && !done ? S.walk : -1; if (w > .12 && food.length < 1 + Math.floor(w * 2.6) && (since += dt) > .9) { since = 0; food.push({ x: S.tall ? (R() - .5) * 3 : -.5 + R() * 3.6, y: S.tall ? .5 + R() * 2.5 : -1.4 + R() * 2.8, z: (R() - .5), w: 1, fibre: false, crumb: 0 }); } let a = 0, b2 = 0;
      for (const f of food) { f.a = f.b = 0; f.crumb = Math.max(0, f.crumb - dt * .10); }
      for (const b of [...all]) { const s = sweet(b.x, b.y, b.kind), up = s - b.was; b.was = s; b.age += dt; b.turn -= dt; b.kind === A ? a++ : b2++;
        if (b.turn <= 0 && R() < dt * (up > 1e-5 ? .35 : s > .5 ? 2.4 : 1.5)) { b.to = b.a + (R() < .5 ? -1 : 1) * (.7 + R() * 1.7); b.turn = .35; }
        const cy = S.tall ? .8 : 0, out = S.tall ? Math.hypot(b.x / 3, (b.y - cy) / 3.8) : Math.hypot(b.x / 7.5, b.y / 4.8); if (out > 1) b.to = Math.atan2(cy - b.y, -b.x) + (R() - .5); let d = b.to - b.a; d = Math.atan2(Math.sin(d), Math.cos(d)); b.a += d * Math.min(1, dt * 6); const v = b.turn > 0 ? .35 : 1.75 - .7 * Math.min(1, s); b.x += Math.cos(b.a) * v * dt; b.y += Math.sin(b.a) * v * dt; b.wag += dt * (b.turn > 0 ? 9 : 26);
        let got = 0; for (const f of food) { if ((f.x - b.x) ** 2 + (f.y - b.y) ** 2 < .9) { let g = 0; if (!f.fibre) g = b.kind === B ? .19 : .055; else if (b.kind === A) { g = .15; f.crumb = Math.min(1, f.crumb + dt * .8); } else g = .19 * Math.min(1, f.crumb * 1.6); if (g) { f.w -= dt * (f.fibre ? (b.kind === A ? .020 : 0) : .024); got += g; } } }
        b.len += got * dt; if (got) { b.eat = 1; b.full = Math.min(9, b.full + dt * got * 22); } else b.full -= dt * (playing ? .55 : 0); b.eat = Math.max(0, b.eat - dt);
        if (b.full <= 0) b.len -= dt * .16;
        if (b.len > 1.1) { if (all.length < cap) { const c = Math.cos(b.a) * .28, s2 = Math.sin(b.a) * .28, k = born(b.x - c, b.y - s2, b.z, b.a + .25 * (R() - .5), b.kind); k.len = .55; k.full = b.full = Math.max(3.5, b.full); b.x += c; b.y += s2; b.len = .55; k.age = b.age = 0; all.push(k); if (playing) sound('split'); } else b.len = 1.1; } }
      for (let i = all.length - 1; i >= 0; i--) if (all[i].len < .24) all.splice(i, 1);
      for (let i = all.length - 1; i > 0; i--) { const b = all[i]; for (let j = 0; j < i; j++) { const c = all[j], dx = b.x - c.x, dy = b.y - c.y, d = dx * dx + dy * dy; if (d < .12 && Math.abs(b.z - c.z) < .5) { const k = (.12 - d) * 2 * dt * 8; b.x += dx * k; b.y += dy * k; c.x -= dx * k; c.y -= dy * k; } } }
      if (!playing && !done && all.length > 40 && R() < dt) all.splice(R() * all.length | 0, 1);
      for (let i = food.length - 1; i >= 0; i--) { food[i].w -= dt * .010; if (food[i].w <= .02) food.splice(i, 1); }
      o.food.fill(0); food.forEach((f, i) => o.food.set([f.x, f.y, f.fibre ? 20 + f.crumb : f.z, f.w], i * 4)); o.n = all.length; o.a = a; o.b = b2; o.full += (Math.min(1, all.length / FULL) - o.full) * Math.min(1, dt * 2);
      data.fill(0); all.forEach((b, i) => { data.set([b.x, b.y, b.a, b.len], i * 4); data.set([b.z, b.kind + .5 * Math.min(1, b.eat), b.wag, Math.max(0, 1 - b.age / .8)], (MAX + i) * 4); }); for (let i = all.length; i < MAX; i++) data[i * 4 + 3] = 0; HERD.put(data);
      if (playing && !done) { if (round === 1) { if (told < 1 && b2 > 22) { told = 1; on.more('herd.1'); } if (a <= 2 && b2 >= 24 || a + b2 >= FULL && a < b2 / 4 || age > 70 && a < b2) { done = true; playing = false; on.done(1); } }
        else { if (told < 1 && a > 11) { told = 1; on.more('herd.f1'); } else if (told < 2 && b2 > 16) { told = 2; on.more('herd.f2'); } if (a + b2 >= FULL && a > 18 && b2 > 18 || a + b2 >= 120) { done = true; playing = false; on.done(2); } }
        if (all.length < 4) { start(5); } } },
  };
}
