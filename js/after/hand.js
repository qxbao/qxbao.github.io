// What the hand does in the worlds that share one kind of game: it rubs, turns, taps or presses until something gives. Whoever doesn't want to only scrolls on, and it happens by itself.
// what it plays by itself, on five notes
const TUNE = [4, 5, 7, 5, 4, 2, 3, 4, 2, 0, 2, 3, 5, 4];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), TAU = Math.PI * 2;
export function createHand({ id, S, sound, on = {}, how, need, idle: wait = 14, hits = 'choose', mask, from = .46, to = .58, end = [.79, .90] }) {
  const o = S[id] = { believed: 0, part: new Float32Array(48), read: [0, 0, 0], choice: 0, dead: 0, k: 0, v: 0, on: 0, p: 0, x: 0, y: 0, n: 0, done: false }; let cell = -1, row = 0, playing = false, helped = false, last = null, idle = 0, t = 0, step = 0;
  const finish = () => { if (o.done) return; o.done = true; o.k = 1; if (playing) { playing = false; on.done?.(); } };
  const note = (f) => { o.part.set([f, clamp(f + .08 * Math.sin(row * 2.1)), .001, 0], 12 + row * 4); row = (row + 1) % 9; o.v = 1; o.n++; if (playing) o.k = clamp(o.n / need); sound('n' + Math.min(9, Math.floor(f * 10))); };
  return { o, get playing() { return playing; }, get alive() { return playing || o.v > .01 || (o.done && o.on < .999); },
    start() { playing = true; helped = false; o.k = 0; o.n = 0; o.done = false; o.on = 0; o.choice = 0; idle = 0; mask?.clear(); }, rest() { playing = false; last = null; }, help() { helped = true; }, lift() { last = null; },
    // x, y: over the screen, -1 to 1 across the shorter side
    hand(x, y, first, down, dragged, fx = .5) { o.x = x; o.y = y; if (how === 'play' && (playing || o.done && !o.auto)) { const c = Math.floor(fx * 14); if (first || c !== cell) { cell = c; note(fx); idle = 0; } if (o.k >= 1) finish(); return; } if (!playing) { if (first && down) o.v = Math.min(1, o.v + .5); last = [x, y]; return; } idle = 0; const l = last && !first ? Math.hypot(x - last[0], y - last[1]) : 0;
      if (how === 'tap') { if (first && down) { o.n++; o.v = 1; o.k = clamp(o.n / need); sound(hits); on.tap?.(o.n); } }
      else if (how === 'rub') { if (dragged) { mask?.rub(x, y); o.k = clamp(o.k + l / need); o.v = Math.min(1, o.v + l * 2); step += l; if (step > .35) { step = 0; sound(hits); } } }
      else if (how === 'turn') { if (last && l < .5) { const r = Math.hypot(x, y), a = Math.atan2(y, x) - Math.atan2(last[1], last[0]), d = Math.abs(a - TAU * Math.round(a / TAU)) * Math.min(1, r * 3); o.k = clamp(o.k + (d < 1.2 ? d : 0) / need); o.v = Math.min(1, o.v + d * .6); step += d; if (step > .5) { step = 0; sound(hits); } } }
      else if (how === 'hold') { if (first && down) o.held = true; }
      last = [x, y]; if (o.k >= 1) finish(); }, drop() { o.held = false; },
    step(dt, p) { t += dt; idle += dt; o.p = p; o.v *= Math.exp(-dt * 2.4);
      if (playing) { if (how === 'hold') { if (o.held) { o.k = clamp(o.k + dt / need); o.v = Math.min(1, o.v + dt * 4); } if (o.k >= 1) finish(); } if (helped || idle > wait) { if (how === 'play') { step += dt; if (step > .42) { step = 0; note(TUNE[o.n % TUNE.length] / 10 + .05); } } else if (how === 'tap') { step += dt; if (step > .7) { step = 0; o.n++; o.v = 1; sound(hits); on.tap?.(o.n); } o.k = clamp(o.n / need); } else { o.k = clamp(o.k + dt / 5); o.held = false; o.v = Math.min(1, o.v + dt * 2); mask?.rub(1.3 * Math.sin(t * 3.1), .8 * Math.sin(t * 2.3)); } if (o.k >= 1) finish(); } }
      else if (!o.done || o.auto) { const q = clamp((p - from) / (to - from)); o.auto = true; o.k = q; o.done = q >= 1; if (mask) mask.all(q); if (how === 'tap') o.n = Math.round(q * need); }
      if (playing) o.auto = false;
      if (how === 'play') { for (let i = 14; i < 48; i += 4) if (o.part[i] > 0) o.part[i] = Math.min(1, o.part[i] + dt / 2.6); if (o.auto && p > from && p < .96) { step += dt; if (step > .55) { step = 0; note(TUNE[o.n % TUNE.length] / 10 + .05); } } }
      o.on += ((o.done ? 1 : 0) - o.on) * Math.min(1, dt * .9); if (o.done && o.on > .998) o.on = 1;
      const was = o.dead > .02; o.dead = clamp((p - end[0]) / (end[1] - end[0])); if (!was && o.dead > .02) on.end?.();
      for (let i = 0; i < 3; i++) o.read[i] += ((o.choice === i + 1 && p < .97 ? 1 : 0) - o.read[i]) * Math.min(1, dt * 1.1);
      o.part.set([...o.read, o.dead, o.k, o.v, o.on, p, o.x, o.y, o.n, playing ? 1 : 0]); } };
}
/* where the dust has been wiped off: a small sheet, one number to a place */
export function createMask(slate, w = 96, h = 54, r = .11) {
  const s = slate(w, h, true), a = new Uint8Array(w * h * 4), wide = w / h; let dirty = true;
  // where dust goes first when nobody wipes it: in drifts, not in rows
  const when = Float32Array.from({ length: w * h }, (_, i) => { const x = i % w * 96 / w, y = (i / w | 0) * 54 / h; return .5 + .22 * Math.sin(x * .13 + 2 * Math.sin(y * .11)) + .16 * Math.sin(y * .23 - x * .07 + 1.7 * Math.sin(x * .19)) + .12 * Math.sin(x * .41 + y * .37 + 2 * Math.sin(y * .29 + 1)); }); const put = () => { if (dirty) { s.put(a); dirty = false; } };
  return { make: (gl) => s.make(gl), put, clear() { a.fill(0); dirty = true; }, all(q) { for (let i = 0; i < w * h; i++) a[i * 4] = Math.max(0, Math.min(255, (q * 1.6 - .6 * when[i]) * 255)); dirty = true; },
    rub(x, y) { const cx = (x / wide * .5 + .5) * w, cy = (y * .5 + .5) * h, R = r * h * 1.9; for (let j = Math.max(0, cy - R | 0); j < Math.min(h, cy + R); j++) for (let i = Math.max(0, cx - R | 0); i < Math.min(w, cx + R); i++) { const d = Math.hypot(i + .5 - cx, j + .5 - cy) / R, k = (j * w + i) * 4; if (d < 1) a[k] = Math.min(255, a[k] + 150 * (1 - d * d)); } dirty = true; } };
}
