// The hunt. A white cell has no eyes and no legs: it pours itself towards a smell. The hand gives it a direction; what it does with it depends on
// its own weight, on what is in the way, and on something alive that would rather not be eaten. js/life/scenes/hunt.js draws what is worked out here.
import { RED, BUG, ROOM, NODES as N } from './scenes/hunt.js';
const TAU = Math.PI * 2, R0 = 2.45, WALL = ROOM - 5.5, LINKS = 6;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), near = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-dt * k)), rnd = (a, b) => a + Math.random() * (b - a);

export function createChase({ S, sound, on }) {
  const cell = { x: 0, y: 0, vx: 0, vy: 0, r: new Float32Array(N).fill(R0), a: new Float32Array(N), q: new Float32Array(N), dir: 0, go: 0 };
  const red = Array.from({ length: RED }, (_, i) => { const a = i * 2.39996, r = 4.6 + 14.5 * Math.sqrt((i + .5) / RED); return { x: Math.cos(a) * r, y: Math.sin(a) * r, vx: 0, vy: 0, t: .42 + .58 * ((i * 7) % 11) / 10, w: i * 1.7, s: rnd(-.12, .12) }; });
  const bugs = [0, 1, 2].map((i) => ({ i, head: 0, turn: 2, tired: 0, eaten: 0, at: 0, hold: [0, 0], links: Array.from({ length: LINKS }, () => ({ x: 0, y: 0, in: 0, ox: 0, oy: 0, z: 1 })) }));
  const lobes = Array.from({ length: 4 }, (_, i) => ({ x: Math.cos(i * 1.7) * .7, y: Math.sin(i * 1.7) * .7, vx: 0, vy: 0 }));
  const out = S.hunt = { eye: [0, 0], cell: new Float32Array(48), body: [0, 0, 1, 0], red: new Float32Array(RED * 4), bug: new Float32Array(BUG * 4), lobe: new Float32Array(16), smell: new Float32Array(32), gulp: 0, still: 0 };
  let playing = false, left = 3, time = 0, close = false, keys = [0, 0], since = 0;

  function place() {
    const base = Math.random() * TAU; bugs.forEach((b, i) => { const a = base + i * TAU / 3 + rnd(-.3, .3), r = playing ? 11 + i * 2.8 : 7 + i * 3.5; b.head = a + 1.6; b.eaten = 0; b.at = 0; b.tired = 0; b.links.forEach((l, k) => { l.x = cell.x * .3 + Math.cos(a) * r - Math.cos(b.head) * k * .52; l.y = cell.y * .3 + Math.sin(a) * r - Math.sin(b.head) * k * .52; l.in = 0; l.z = 1; }); });
    left = 3; time = since = 0; close = false; out.still = 0;
  }
  place();
  const scent = (x, y) => bugs.reduce((s, b) => (b.eaten ? s : s + 1 / (1 + Math.hypot(b.links[2].x - x, b.links[2].y - y))), 0);

  function steer(dt, aim) {
    // when nobody leads it, it follows its nose, slowly
    let dx = 0, dy = 0; if (keys[0] || keys[1]) { dx = keys[0]; dy = keys[1]; } else if (aim) { dx = (aim[0] - cell.x) / 5; dy = (aim[1] - cell.y) / 5; }
    else { let best = null, m = 99; for (const b of bugs) if (!b.eaten) { const d = Math.hypot(b.links[2].x - cell.x, b.links[2].y - cell.y); if (d < m) { m = d; best = b; } } if (best) { const w = Math.sin(time * .5) * .8, c = Math.cos(w), s = Math.sin(w), ux = (best.links[2].x - cell.x) / m, uy = (best.links[2].y - cell.y) / m; const k = playing ? .0 : m > 6 ? .75 : .30; dx = (ux * c - uy * s) * k; dy = (ux * s + uy * c) * k; } else { dx = .16 * Math.cos(time * .21); dy = .16 * Math.sin(time * .21); } }
    let l = Math.hypot(dx, dy); if (l > 1) { dx /= l; dy /= l; l = 1; } cell.go = near(cell.go, l, 4, dt); if (l > .04) { const d = Math.atan2(dy, dx); cell.dir += Math.atan2(Math.sin(d - cell.dir), Math.cos(d - cell.dir)) * (1 - Math.exp(-dt * 3.4)); }
    // it moves by its front, so it cannot turn on the spot
    const v = 5.0 * cell.go, k = 1 - Math.exp(-dt * 2.6); cell.vx += (Math.cos(cell.dir) * v - cell.vx) * k; cell.vy += (Math.sin(cell.dir) * v - cell.vy) * k;
  }
  function shape(dt) {
    const { r, a, q } = cell; q.fill(0);
    // whoever is in the way is pushed aside, and leaves a dent
    for (const o of red) {
      const dx = o.x - cell.x, dy = o.y - cell.y, d = Math.hypot(dx, dy) || 1, th = Math.atan2(dy, dx), i = ((Math.round(th / TAU * N) % N) + N) % N, rr = 1.55 * (.62 + .38 * o.t), over = r[i] + rr - d;
      if (over > 0) { const f = over * 16 * dt; o.vx += dx / d * f * 1.5; o.vy += dy / d * f * 1.5; cell.vx -= dx / d * f * .34; cell.vy -= dy / d * f * .34; for (let j = -5; j <= 5; j++) { const n = (i + j + N) % N; q[n] = Math.max(q[n], over * .9 * Math.exp(-j * j * .09)); } }
    }
    // and whatever it is about to eat, it closes round
    let hug = null; for (const b of bugs) if (!b.eaten) for (const l of b.links) { const d = Math.hypot(l.x - cell.x, l.y - cell.y); if (d < 4.4 && (!hug || d < hug.d)) hug = { d, th: Math.atan2(l.y - cell.y, l.x - cell.x) }; }
    let area = 0; for (let i = 0; i < N; i++) {
      const th = i / N * TAU, c = Math.cos(th - cell.dir), front = Math.max(0, c);
      const wave = Math.sin(th * 5 + time * 2.1) * Math.sin(th * 3 - time * 1.4), want = cell.go * front * front * (.85 + .55 * wave) + .16 * wave;
      a[i] = near(a[i], want, 3.2, dt);
      let goal = R0 * (1 + .50 * a[i] - .16 * cell.go * (1 - Math.abs(c)) - .10 * cell.go * Math.max(0, -c)) - q[i];
      if (hug && playing) { const e = Math.atan2(Math.sin(th - hug.th), Math.cos(th - hug.th)), k = Math.max(0, 1 - (hug.d - 2) / 2.4); goal += k * (1.05 * Math.exp(-((Math.abs(e) - .52) ** 2) * 14) - .35 * Math.exp(-e * e * 16)); }
      r[i] = near(r[i], Math.max(.9, goal), 7, dt); area += r[i] * r[i];
    }
    const k = Math.sqrt(R0 * R0 / (area / N)), m = near(1, k, 6, dt); q.set(r); for (let i = 0; i < N; i++) r[i] = (q[i] * .72 + (q[(i + 1) % N] + q[(i + N - 1) % N]) * .14) * m;
    cell.x += cell.vx * dt; cell.y += cell.vy * dt; const d = Math.hypot(cell.x, cell.y); if (d > WALL) { const f = (d - WALL) * dt * 9; cell.vx -= cell.x / d * f * 6; cell.vy -= cell.y / d * f * 6; cell.x *= 1 - f / d; cell.y *= 1 - f / d; }
  }
  function others(dt) {
    for (let i = 0; i < RED; i++) { const o = red[i]; for (let j = i + 1; j < RED; j++) { const p = red[j], dx = p.x - o.x, dy = p.y - o.y, d2 = dx * dx + dy * dy, m = 1.75 * (.8 + .1 * (o.t + p.t)) * 2; if (d2 < m * m && d2 > 1e-4) { const d = Math.sqrt(d2), f = (m - d) * 7 * dt; o.vx -= dx / d * f; o.vy -= dy / d * f; p.vx += dx / d * f; p.vy += dy / d * f; } }
      o.vx += Math.sin(time * .3 + i * 2) * .10 * dt; o.vy += Math.cos(time * .27 + i * 3) * .10 * dt; const f = Math.exp(-dt * 1.5); o.vx *= f; o.vy *= f; o.x += o.vx * dt; o.y += o.vy * dt; o.w += (o.s + (o.vx - o.vy) * .10) * dt; const d = Math.hypot(o.x, o.y); if (d > ROOM - 3) { o.vx -= o.x / d * dt * 5; o.vy -= o.y / d * dt * 5; } }
  }
  function prey(dt) {
    for (const b of bugs) {
      const h = b.links[0];
      if (!b.eaten) {
        // run a little, tumble a little; and run harder with something breathing down its neck
        const dx = h.x - cell.x, dy = h.y - cell.y, d = Math.hypot(dx, dy), fear = clamp((6.5 - d) / 4, 0, 1) * (playing ? 1 : .3); b.turn -= dt; if (b.turn < 0) { b.turn = rnd(.7, 2.1); b.head += rnd(-1.3, 1.3); }
        const away = Math.atan2(dy, dx), e = Math.atan2(Math.sin(away - b.head), Math.cos(away - b.head)); b.head += e * fear * dt * 2.6; const D = Math.hypot(h.x, h.y); if (D > WALL - 1.5) { const in_ = Math.atan2(-h.y, -h.x); b.head += Math.atan2(Math.sin(in_ - b.head), Math.cos(in_ - b.head)) * dt * 5; }
        b.tired = clamp(b.tired + (fear > .2 ? dt * .085 : -dt * .05) + (since > 18 ? dt * .03 : 0), 0, 1); const v = .75 + fear * 3.9 * (1 - .70 * b.tired); h.x += Math.cos(b.head) * v * dt; h.y += Math.sin(b.head) * v * dt;
        for (const o of red) { const x = h.x - o.x, y = h.y - o.y, l = Math.hypot(x, y); if (l < 2.1 && l > .01) { h.x += x / l * (2.1 - l) * dt * 7; h.y += y / l * (2.1 - l) * dt * 7; } }
        for (let k = 1; k < LINKS; k++) { const p = b.links[k - 1], l = b.links[k], x = l.x - p.x, y = l.y - p.y, m = Math.hypot(x, y) || 1; l.x = p.x + x / m * .52; l.y = p.y + y / m * .52; }
        const caught = b.links.filter((l) => { const x = l.x - cell.x, y = l.y - cell.y, i = ((Math.round(Math.atan2(y, x) / TAU * N) % N) + N) % N; return Math.hypot(x, y) < cell.r[i] * .93; }).length;
        if (playing && caught) { b.hold[0] += dt * (.35 + caught * .22); b.tired = 1; } else b.hold[0] = Math.max(0, b.hold[0] - dt);
        if (b.hold[0] > .42) { b.eaten = 1; b.at = 0; b.hold[0] = 0; b.links.forEach((l) => { l.ox = l.x - cell.x; l.oy = l.y - cell.y; }); left--; since = 0; out.gulp = 1; sound('gulp'); on.caught(3 - left); if (!left) setTimeout(() => { if (playing && !left) { playing = false; on.done(); } }, 2600); }
        if (playing && !close && d < 6) { close = true; on.close(); }
      } else {
        b.at += dt; const th = b.i * 2.1 + time * .16; b.links.forEach((l, k) => { const a = th + k * 1.05, w = .42; l.ox = near(l.ox, Math.cos(b.i * 2.1 + .8) * .95 + Math.cos(a) * w, 2.2, dt); l.oy = near(l.oy, Math.sin(b.i * 2.1 + .8) * .95 + Math.sin(a) * w, 2.2, dt); l.x = cell.x + l.ox; l.y = cell.y + l.oy; l.in = clamp(b.at / 9, .02, 1); l.z = 1 - .55 * l.in; });
      }
    }
  }
  function core(dt) {
    lobes.forEach((l, i) => { const back = .55, a = (i - 1.5) * 1.22 + 2.3 + time * .05 + Math.sin(time * .23 + i) * .2, tx = -Math.cos(cell.dir) * back * cell.go * 1.3 + Math.cos(a) * (.84 + .12 * (i % 2)), ty = -Math.sin(cell.dir) * back * cell.go * 1.3 + Math.sin(a) * (.84 + .12 * (i % 2)); l.vx += ((tx - l.x) * 16 - l.vx * 5.5 - cell.vx * .10) * dt; l.vy += ((ty - l.y) * 16 - l.vy * 5.5 - cell.vy * .10) * dt; l.x += l.vx * dt; l.y += l.vy * dt; });
  }
  function write() {
    out.cell.set(cell.r); out.body[0] = cell.x; out.body[1] = cell.y; out.body[2] = Math.cos(cell.dir) * Math.min(1, .25 + cell.go); out.body[3] = Math.sin(cell.dir) * Math.min(1, .25 + cell.go);
    red.forEach((o, i) => out.red.set([o.x, o.y, o.t, o.w], i * 4)); bugs.forEach((b, i) => { b.links.forEach((l, k) => out.bug.set([l.x, l.y, l.in >= 1 ? 0 : l.z, l.in], (i * LINKS + k) * 4)); const h = b.links[2]; out.smell.set([h.x, h.y, b.eaten ? 0 : 2.3, 0], i * 4); });
    lobes.forEach((l, i) => out.lobe.set([l.x, l.y, [5.4, 4.4, 6.2, 4.9][i], 0], i * 4));
  }
  write();
  return {
    get playing() { return playing; }, get left() { return left; }, keys: (x, y) => { keys = [x, y]; },
    start() { playing = true; place(); (S.fresh ||= {}).hunt = true; }, rest() { playing = false; place(); (S.fresh ||= {}).hunt = true; },
    // aim: where the hand is, in the drop's own measure, or null
    step(dt, aim, lead) {
      if (!dt) return; let n = Math.ceil(dt / .017); const h = dt / n; while (n--) { time += h; since += h; steer(h, aim); shape(h); others(h); prey(h); core(h); }
      out.gulp = Math.max(0, out.gulp - dt * .9); out.still = near(out.still, !playing && !left ? 1 : 0, .8, dt);
      const ex = cell.x + cell.vx * .34 + lead[0], ey = cell.y + cell.vy * .34 + lead[1]; out.eye[0] = near(out.eye[0], ex, 2.6, dt); out.eye[1] = near(out.eye[1], ey, 2.6, dt); write();
    },
    where: cell, bugs, scent,
  };
}
