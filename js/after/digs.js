// What the visitor's hands do here: seeds, years, bones, a spring. What it looks like is in js/after/scenes/.
import { HOME, LOST } from './scenes/hen.js';
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), TAU = Math.PI * 2;

/* the wall: every touch leaves a seed in it, and from each a root goes down. Whoever only scrolls past sees the birds do it */
const BIRDS = [[-.2, 8.3], [2.6, 7.6], [-1.6, 5.2], [3.4, 5.4], [1.1, 8.9], [.6, 5.9]];
export function createSower({ S, sound, on }) {
  const part = new Float32Array(48), o = S.wood = { k: 0, on: 0, z: 0, part }; let playing = false, n = 0, idle = 0, half = false, own = true; const put = (i, x, y, w) => part.set([x, y, 0, w], 12 + i * 4);
  return { get playing() { return playing; }, get alive() { return playing || (!own && o.on < .999); }, get seeds() { return n; },
    start() { part.fill(0); o.k = o.on = o.z = 0; n = idle = 0; half = own = false; playing = true; }, rest() { playing = false; own = true; part.fill(0); },
    sow(x, y) { if (!playing || n >= 6 || Math.abs(x) > 9 || y < 1 || y > 11) return false; put(n, clamp(x, -3, 5.5), clamp(y, 3.4, 9.1), .02); n++; idle = 0; sound('seed'); on.seed(n); return true; },
    step(dt, p) { if (own) { const q = clamp((p - .3) / .42); o.k = Math.min(1, q * 1.5); o.on = clamp(q * 1.6 - .6); o.z = 0; BIRDS.forEach(([x, y], i) => put(i, x, y, clamp(q * 1.9 - i * .15))); return; }
      idle += dt; if (playing && n < 6 && idle > (n ? 3 : 9)) this.sow(...BIRDS[n]);
      let all = 0; for (let i = 0; i < n; i++) { const j = 15 + i * 4; part[j] = Math.min(1, part[j] + dt * .22); all += part[j]; } o.k = Math.min(1, all / 4); o.z = o.k * .8; if (!half && o.k > .5) { half = true; on.half(); } if (o.k >= 1) o.on = Math.min(1, o.on + dt * .28); if (playing && o.on > .35) { playing = false; on.done(n); } } };
}

/* the years, pulled back and forth by the hand */
export function createYears({ S, sound, on }) {
  const o = S.fall = { at: 0, mix: 0, on: false }; let to = 0, far = 0, was = 0, idle = 0;
  return { get playing() { return o.on; }, start() { o.on = true; to = o.at; far = 0; idle = 0; }, rest() { o.on = false; }, hand(x) { if (!o.on) return; to = clamp((x - .1) / .8); idle = 0; },
    step(dt) { o.mix += ((o.on ? 1 : 0) - o.mix) * Math.min(1, dt * 4); if (!o.on) { return; } idle += dt; if (idle > 6 && far < .95) to = Math.min(1, to + dt * .12); o.at += (to - o.at) * Math.min(1, dt * 2.4); if (Math.abs(o.at - was) > .035) { was = o.at; sound('fall'); } if (o.at > .22 && far <= .22) on.bridge(); far = Math.max(far, o.at); if (far > .93 && !o.told) { o.told = true; on.done(); } } };
}

/* seven pieces of a skeleton: whatever is let go near its own place stays there */
export function createBones({ S, sound, on }) {
  const part = new Float32Array(48), o = S.hen = { part, whole: 0, believed: 0, rise: 0, go: 0, step: 0, far: 0, read: [0, 0, 0], dead: 0, choice: 0 }, q = LOST.map((l) => ({ x: l[0], y: l[1], a: l[3], in: 0 })); let held = -1, dx = 0, dy = 0, playing = false, t = 0, auto = 0, helped = false; q[0].in = 1;
  const put = (i) => { q[i].in = 1; if (held === i) held = -1; sound('bone'); const left = q.filter((b) => !b.in).length; if (left === 3) on.half(); if (!left) { playing = false; on.done(); } };
  return { get playing() { return playing; }, get held() { return held; }, get left() { return q.filter((b) => !b.in).length; }, q,
    start() { playing = true; helped = false; t = 0; held = -1; o.choice = 0; q.forEach((b, i) => { if (i) { b.in = 0; b.x = LOST[i][0]; b.y = LOST[i][1]; b.a = LOST[i][3]; } }); }, rest() { playing = false; held = -1; q.forEach((b, i) => { if (i) { b.in = 0; } }); }, help() { helped = true; },
    grab(x, y) { if (!playing) return false; let d = .5; held = -1; q.forEach((b, i) => { if (b.in) return; const l = Math.hypot(HOME[i][0] + b.x - x, HOME[i][1] + b.y - y); if (l < d) { d = l; held = i; } }); if (held < 0) return false; dx = q[held].x - x; dy = q[held].y - y; sound('bone'); return true; },
    drag(x, y) { if (held < 0) return; const b = q[held]; b.x = clamp(x + dx, -1.9, 1.9); b.y = clamp(y + dy, -1.9, 1.9); if (Math.hypot(b.x, b.y) < .13) put(held); }, drop() { if (held >= 0 && Math.hypot(q[held].x, q[held].y) < .30) put(held); held = -1; },
    step(dt, p) { t += dt; const all = q.every((b) => b.in); if (helped && playing && dt) { helped = t < 90; const i = q.findIndex((b) => !b.in); if (i > 0) { q[i].x *= 1 - Math.min(1, dt * 3); q[i].y *= 1 - Math.min(1, dt * 3); if (Math.hypot(q[i].x, q[i].y) < .1) put(i); } }
      auto = all ? 0 : playing ? 0 : clamp((p - .48) / .09); const e = auto * auto * (3 - 2 * auto);
      q.forEach((b, i) => { if (!i) return; const k = 1 - Math.exp(-dt * 9); if (b.in) { b.x -= b.x * k; b.y -= b.y * k; } else if (!playing) { b.x += (LOST[i][0] - b.x) * k; b.y += (LOST[i][1] - b.y) * k; } const far = clamp(Math.hypot(b.x, b.y) / 1.1); b.a += (LOST[i][3] * far - b.a) * k; const wob = (1 - e) * far * .02; part.set([(b.x + wob * Math.sin(t * .7 + i * 2)) * (1 - e), (b.y + wob * Math.cos(t * .6 + i)) * (1 - e), LOST[i][2] * far * (1 - e), b.a * (1 - e)], i * 4); });
      const here = all || e > .98; o.whole += ((here ? 1 : 0) - o.whole) * Math.min(1, dt * 1.6);
      // it gets up, and then all the others do; and when the scroll has gone far enough, none of them is standing any more
      const was = o.rise, stood = o.dead < .05;
      o.rise = clamp(o.rise + (here && o.whole > .6 ? dt / 9 : -dt / 2)); o.dead = o.rise > .3 ? clamp((p - .79) / .11) : 0; if (was < .05 && o.rise >= .05) sound('rise'); if (stood && o.dead >= .05) sound('drop'); for (let i = 0; i < 3; i++) o.read[i] += ((o.choice === i + 1 && !o.dead ? 1 : 0) - o.read[i]) * Math.min(1, dt * (o.dead ? 2.6 : 1.1));
      const go = here && o.rise > .06 && o.dead < .04 && o.choice !== 1 && o.choice !== 2 ? 1 : 0; o.go += (go - o.go) * Math.min(1, dt * 1.5); const st = dt * .92 * o.go; o.step += st; o.far += st * .95; } };
}

/* a spring: turned by the hand, given back tooth by tooth. The angles are those of the model's own animation */
export function createSpring({ S, sound, on }) {
  const o = S.watch = { gear: [-.513, 0, -.17, 0], time: [0, 0, 0, 0], in: 0, believed: 0, part: new Float32Array(48), read: [0, 0, 0], choice: 0, dead: 0, turn: 0, live: 0, hand: .6, p: 0 }; let to = 0; let e = 0, playing = false, last = null, click = 0, ph = 0, n = 0, up = true, woke = false, t = 0, hour = 0, idle = 0, helped = false;
  return { get playing() { return playing; }, get energy() { return e; }, get alive() { return e > .02; },
    start() { playing = true; woke = false; e = 0; o.choice = 0; last = null; idle = 0; helped = false; }, rest() { playing = false; e = 0; }, help() { helped = true; },
    // a hand going round: only the turning counts
    hand(x, y, open) { if (!open && !playing) return; const a = Math.atan2(y, x), r = Math.hypot(x, y); if (last != null && r > .12) { let d = a - last; d -= TAU * Math.round(d / TAU); if (Math.abs(d) < 1.2) { e = Math.min(1, e + Math.abs(d) * .024); click += Math.abs(d); if (click > .42) { click = 0; sound('wind'); } to -= d * .22; idle = 0; } } last = a; }, lift() { last = null; },
    step(dt, p = 0) { t += dt; idle += dt; o.p = p;
      // the wheels answer the hand at once; what is left in the spring keeps them going; and past a certain point nothing does
      const was = o.dead > .05; o.dead = o.live > .02 || o.dead > 0 ? clamp((p - .79) / .09) : 0; if (!was && o.dead > .05) sound('stop'); const going = woke && e > .02 && o.dead < .5; o.live += ((going ? 1 : 0) - o.live) * Math.min(1, dt * (going ? 1.2 : 2)); o.turn += (to - o.turn) * Math.min(1, dt * 9); if (o.live > .02) o.hand += dt * .16 * o.live * (1 + (o.choice === 3 ? 1.4 : 0));
      for (let i = 0; i < 3; i++) o.read[i] += ((o.choice === i + 1 && p < .97 ? 1 : 0) - o.read[i]) * Math.min(1, dt * 1.1); if (o.choice && o.dead < .5) e = Math.max(e, .5);
      if (!woke && !playing && p > .5 && !o.dead) { woke = true; e = .6; } if ((helped || idle > 12) && playing && !woke) { e = Math.min(1, e + dt * .22); click += dt; if (click > .2) { click = 0; sound('wind'); } }
      if (playing && !woke && e > .22) { woke = true; on.wake(); } if (woke && playing && e > .72) { playing = false; e = 1; on.done(); }
      const run = woke && e > .02 && o.dead < .5; o.in += ((woke ? 1 : 0) - o.in) * Math.min(1, dt * 1.1); if (!run) { if (woke && o.was) { o.was = false; on.stop(); } o.gear[0] += (-.513 - o.gear[0]) * Math.min(1, dt * 2); return; } o.was = true;
      if (!playing) e = Math.max(0, e - dt / 34); const A = 2.15 * Math.min(1, .25 + e * 1.6); ph += dt * TAU * 1.05; const s = Math.sin(ph); o.gear[0] = -.513 + A * s; const now = s > 0; if (now !== up) { up = now; n++; to += .075; sound(up ? 'tick' : 'tock'); hour += .012; }
      const k = Math.min(1, dt * 26), f = .183 + (up ? .18 : -.18), w = -(.17 + (Math.floor(n / 2) * 24 + (n % 2) * 15) / 57.2958); o.gear[1] += (f - o.gear[1]) * k; o.gear[2] += (w - o.gear[2]) * k; o.time[0] = -hour; o.time[1] = -hour / 12; o.time[2] = -n * .105; } };
}
