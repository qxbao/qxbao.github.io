// One cell and those that come of it. Each split makes two of half the size. They hold on to each other inside a shell; once there are thirty-two, whoever touches the outside becomes one thing, and whoever does not becomes another. Nobody tells them which: they can only feel whether they have an outer side.
import { EGG } from './scenes/egg.js';
const R = Math.random, ONE = 2.35, HALF = .5 ** (1 / 3), SHELL = 2.95, FULL = 32;
export function createEgg({ S, sound, on }) {
  const o = S.egg = { n: 1, wide: 2.9, open: 0, inside: 0 }, data = new Float32Array(64 * 12); let all = [], playing = false, done = false, told = 0, wait = 0, since = 0, auto = 0, pole = [-.35, .55, .1];
  const cell = (x, y, z, g) => ({ x, y, z, g, r: ONE * HALF ** g, vx: 0, vy: 0, vz: 0, age: 0, fate: 0, side: 0, seed: R() });
  const fresh = () => { all = [cell(0, 0, 0, 0)]; all[0].age = 9; all[0].from = 0; all[0].span = 32; done = false; told = 0; wait = 0; o.open = 0; o.wide = 2.9; o.inside = 0; since = 0; }; fresh();
  function split(c) { if (c.age < .7 || all.length >= FULL || c.g > 4) return false; const a = R() * 6.28, z = R() * 2 - 1, q = Math.sqrt(1 - z * z), n = [Math.cos(a) * q, Math.sin(a) * q, z * .8], k = c.r * .32; c.g++; const d = cell(c.x + n[0] * k, c.y + n[1] * k, c.z + n[2] * k, c.g); c.span /= 2; d.span = c.span; d.from = c.from + c.span; d.r = c.r * .9; c.r *= .9; c.x -= n[0] * k; c.y -= n[1] * k; c.z -= n[2] * k; c.age = d.age = 0; all.push(d); since = 0; if (playing) sound('split'); return true; }
  // who has an outer side: whoever nobody stands in front of, seen from the middle
  function sides() { let mx = 0, my = 0, mz = 0; for (const c of all) { mx += c.x; my += c.y; mz += c.z; } mx /= all.length; my /= all.length; mz /= all.length; for (const c of all) { const x = c.x - mx, y = c.y - my, z = c.z - mz, l = Math.hypot(x, y, z) + 1e-4; let cover = 0; for (const b of all) { if (b === c) continue; const u = b.x - c.x, v = b.y - c.y, w = b.z - c.z, d = Math.hypot(u, v, w); if (d < (b.r + c.r) * 1.35) cover += Math.max(0, (u * x + v * y + w * z) / (d * l)); } c.side = l < .3 * c.r ? -1 : cover > 1.15 ? -1 : 1; } }
  return {
    get playing() { return playing; }, get busy() { return playing || (done && o.open < 1); }, get cells() { return all; },
    start() { fresh(); playing = true; }, rest() { playing = false; fresh(); }, help() { auto = 1; },
    touch(x, y) { let k = null, d = 1e9; for (const c of all) { const l = Math.hypot(c.x - x, c.y - y); if (l < c.r * 1.05 && l - c.z * .0 + c.z * .25 + (c.age < .7 || c.g > 4 ? 9 : 0) < d) { d = l + c.z * .25 + (c.age < .7 || c.g > 4 ? 9 : 0); k = c; } } return k ? split(k) : false; },
    step(dt) { if (!dt) return; since += dt; if (auto && playing) { const c = all[R() * all.length | 0]; if (R() < dt * 14) split(c); }
      const B = o.open, e = B * B * (3 - 2 * B); for (const c of all) { c.age += dt; const want = ONE * HALF ** c.g; c.r += (want - c.r) * Math.min(1, dt * 5); }
      for (let i = 0; i < all.length; i++) { const a = all[i]; for (let j = 0; j < i; j++) { const b = all[j], x = a.x - b.x, y = a.y - b.y, z = a.z - b.z, d = Math.hypot(x, y, z) + 1e-4, ia = done && a.fate < 0, ib = done && b.fate < 0; let near = (a.r + b.r) * .90; if (done && ia !== ib) near *= 1 - .35 * e; else if (done && !ia) near *= 1 + .50 * e; let f = d < near ? (near - d) * 26 : d < near * 1.35 && !(done && ia !== ib) ? (near - d) * 3.2 * (done && !ia ? 1 - e : 1) : 0; f /= d; a.vx += x * f * dt * 6; a.vy += y * f * dt * 6; a.vz += z * f * dt * 6; b.vx -= x * f * dt * 6; b.vy -= y * f * dt * 6; b.vz -= z * f * dt * 6; } }
      for (const c of all) { const l = Math.hypot(c.x, c.y, c.z) + 1e-4; let f;
        if (done && c.fate > 0) f = ((o.wide - .22) - l) * 30 * e - Math.max(0, l + c.r - SHELL) * 30 * (1 - e);
        else if (done) { const t = o.wide - .5 - 1.15, px = pole[0] / .66 * t, py = pole[1] / .66 * t, pz = pole[2] / .66 * t; c.vx += (px - c.x) * 16 * e * dt; c.vy += (py - c.y) * 16 * e * dt; c.vz += (pz - c.z) * 16 * e * dt; f = -Math.max(0, l + c.r * .9 - (o.wide - .42)) * 60; }
        else f = -Math.max(0, l + c.r - SHELL) * 60 - l * 1.1;
        c.vx += c.x / l * f * dt; c.vy += c.y / l * f * dt; c.vz += c.z / l * f * dt; const k = Math.exp(-dt * 7); c.vx *= k; c.vy *= k; c.vz *= k; c.x += c.vx * dt; c.y += c.vy * dt; c.z += c.vz * dt; }
      if (all.length > 11 && !done) { sides(); for (const c of all) c.fate += (c.side * .42 - c.fate) * Math.min(1, dt * 1.6); }
      if (playing && !done) { if (told < 1 && all.length >= 8) { told = 1; on.eight(); } if (all.length >= FULL && since > 2.0) { sides(); done = true; let mx = 0, my = 0; o.inside = 0; for (const c of all) { c.final = c.side; if (c.side < 0) o.inside++; c.fate = c.side * .45; } sound('close'); on.sides(); } }
      if (done) { for (const c of all) c.fate += (c.final - c.fate) * Math.min(1, dt * 1.1); o.open = Math.min(1, o.open + dt * .20); o.wide = 2.9 + .45 * e; if (o.open >= 1 && playing) { playing = false; on.done(o.inside); } }
      o.n = all.length; data.fill(0); all.forEach((c, i) => { data.set([c.x, c.y, c.z, c.r], i * 4); data.set([c.fate, Math.max(0, 1 - c.age / .7), c.seed, done && c.fate > 0 ? e : 0], (64 + i) * 4); for (let k = 0; k < c.span; k++) data[(128 + c.from + k) * 4] = i; }); EGG.put(data); },
  };
}
