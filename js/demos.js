// The working pictures: bgraph's selection, bint's task loop, names, services, five lives on a wheel, two gates, and the stack map.
// Each one tells the world behind the page what it is doing.

import { line, ring, glow, sheet, paper } from './plays.js';
import { words } from './glass.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const NS = 'http://www.w3.org/2000/svg';
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };

// layout position inside root, unaffected by transforms
function box(node, root) {
  let x = 0, y = 0, n = node;
  while (n && n !== root) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; }
  return { l: x, r: x + node.offsetWidth, m: y + node.offsetHeight / 2, b: y + node.offsetHeight };
}

/* ---- bgraph ---- */
const SRC = ['auth.go', 'cart.go', 'mail.go', 'db.go', 'go.mod'];
const USES = { users: ['auth.go', 'db.go'], orders: ['cart.go', 'db.go'], notify: ['mail.go'], api: ['users', 'orders'] };
const TESTS = { auth_test: 'auth.go', cart_test: 'cart.go', mail_test: 'mail.go', db_test: 'db.go', users_test: 'users', orders_test: 'orders', notify_test: 'notify', api_test: 'api' };

export function select(file) {
  if (file === 'go.mod') return { full: true, mods: Object.keys(USES), tests: Object.keys(TESTS) };
  const hit = new Set([file]);
  for (let grew = true; grew;) {
    grew = false;
    for (const [m, deps] of Object.entries(USES)) if (!hit.has(m) && deps.some((d) => hit.has(d))) { hit.add(m); grew = true; }
  }
  return { full: false, mods: Object.keys(USES).filter((m) => hit.has(m)), tests: Object.keys(TESTS).filter((k) => hit.has(TESTS[k])) };
}

export function graph(t, isStill, world) {
  const root = $('#graph'), svg = $('.wires', root), say = $('.say', root), node = {};
  const add = (col, name, tag) => { const n = el(tag, 'node', name); $(col, root).append(n); node[name] = n; return n; };
  SRC.forEach((s) => { const b = add('.src', s, 'button'); b.type = 'button'; b.setAttribute('aria-pressed', 'false'); b.onclick = () => { touched = true; pick(s); }; });
  Object.keys(USES).forEach((m) => add('.mod', m, 'span'));
  Object.keys(TESTS).forEach((k) => { add('.tst', k, 'span').textContent = k.replace('_test', ''); });
  let current = 'mail.go', touched = false, gone = new Set(), strands = {}, armed = 0;
  const cut = (list, on) => list.forEach((n) => n.classList.toggle('gone', on));

  function draw() {
    const res = select(current), depth = {}, hot = new Set([...res.mods, ...res.tests]);
    svg.replaceChildren();
    strands = {};
    const P = Object.fromEntries(Object.entries(node).map(([k, n]) => [k, box(n, root)]));
    // a wire is a sheaf of threads. One that goes past the modules keeps to the gap between two of them
    const mods = Object.keys(USES).map((k) => P[k]), gaps = mods.slice(1).map((m, i) => (m.m + mods[i].m) / 2), mid = (Math.min(...mods.map((m) => m.l)) + Math.max(...mods.map((m) => m.r))) / 2;
    const link = (a, b, on, d) => {
      if (gone.has(b)) return;
      const A = P[a], B = P[b], f = (n) => n.toFixed(1), y0 = A.m, y1 = B.m;
      const way = (k) => {
        const o = k * 5;
        if (USES[a] && USES[b]) return `M${f(A.l)} ${f(y0)}C${f(A.l - 48 - o)} ${f(y0 + o)} ${f(A.l - 48 - o)} ${f(y1 - o)} ${f(B.l)} ${f(y1)}`;
        const x0 = A.r, x1 = B.l, leg = (x, y, u, v, p, q) => `C${f((x + u) / 2)} ${f(y + p)} ${f((x + u) / 2)} ${f(v + q)} ${f(u)} ${f(v)}`;
        if (USES[a] || USES[b]) return `M${f(x0)} ${f(y0)}${leg(x0, y0, x1, y1, o * 1.6, o)}`;
        const g = gaps.reduce((s, y) => (Math.abs(y - (y0 + y1) / 2) < Math.abs(s - (y0 + y1) / 2) ? y : s)) + o * .5;
        return `M${f(x0)} ${f(y0)}${leg(x0, y0, mid, g, o, 0)}${leg(mid, g, x1, y1, 0, o)}`;
      };
      const s = document.createElementNS(NS, 'g'); s.setAttribute('class', on ? 'hot' : ''); s.style.setProperty('--d', `${d}s`);
      for (const k of on ? [-2, -1, 1, 2, 0] : [-1, 0, 1]) { const p = document.createElementNS(NS, 'path'); p.setAttribute('d', way(k)); p.setAttribute('pathLength', '1'); if (on && !k) p.setAttribute('class', 'core'); s.append(p); }
      if (on) { const p = document.createElementNS(NS, 'path'); p.setAttribute('d', way(0)); p.setAttribute('pathLength', '1'); p.setAttribute('class', 'spark'); s.append(p); }
      svg.append(s); if (TESTS[b]) strands[b] = s;
    };
    const lit = (n) => n === current || (!res.full && hot.has(n));
    const edges = [];
    for (const [m, deps] of Object.entries(USES)) for (const d of deps) edges.push([d, m]);
    for (const [k, d] of Object.entries(TESTS)) edges.push([d, k]);
    for (const [, m] of edges) depth[m] = m === 'api' || TESTS[m] === 'api' ? .4 : TESTS[m] && USES[TESTS[m]] ? .3 : .1;
    edges.sort((a, b) => lit(a[0]) - lit(b[0]));
    for (const [a, b] of edges) link(a, b, lit(a) && hot.has(b), depth[b]);
    for (const [k, n] of Object.entries(node)) {
      if (SRC.includes(k)) n.setAttribute('aria-pressed', String(k === current));
      else { n.style.setProperty('--d', `${(depth[k] || 0) + .15}s`); n.classList.toggle('hot', hot.has(k)); }
    }
    say.textContent = res.full ? t('graph.full') : t('graph.some').replace('{f}', current).replace('{n}', res.tests.length).replace('{all}', Object.keys(TESTS).length);
  }
  // first the wires show what the change reaches, then everything else is cut away
  function arm() {
    clearTimeout(armed);
    armed = setTimeout(() => {
      const keep = select(current).tests, lose = Object.keys(TESTS).filter((k) => !keep.includes(k));
      cut(lose.map((k) => node[k]), true); gone = new Set(lose); lose.forEach((k) => strands[k]?.classList.add('off'));
    }, isStill() ? 0 : 950);
  }
  function pick(s) { current = s; world(); gone = new Set(); cut(Object.keys(TESTS).map((k) => node[k]), false); draw(); arm(); }
  let timer = 0;
  const loop = () => { timer = setTimeout(() => { if (!touched && !isStill()) pick(SRC[(SRC.indexOf(current) + 1) % SRC.length]); loop(); }, current === 'go.mod' ? 3800 : 5800); };
  draw();
  // coming back to it always starts the cut over
  return { draw, play() { if (!timer) { pick(current); loop(); } }, stop() { clearTimeout(timer); clearTimeout(armed); timer = 0; } };
}

/* ---- bint ---- */
const AGENTS = ['Claude Code', 'Codex', 'Antigravity', 'omp'];
export const STEPS = [
  { at: 0, log: 'run.l1' }, { at: 1, log: 'run.l2' }, { at: 2, log: 'run.l3', bad: 1 },
  { at: 1, log: 'run.l4', back: 1 }, { at: 2, log: 'run.l5', ok: 1 }, { at: 2, log: 'run.l6', ok: 1, done: 1 },
];
export function run(t, isStill, world) {
  const root = $('#run'), st = $$('.stand', root), now = $('.now', root), picks = $$('.pick', root), begin_ = sheet($('.orbit', root), 600, 320, 1.4);
  let i = -1, timer = 0, on = false, u = 0, beat = 0, last = 0, clock = 0; const tail = [];
  // three places to stand on one curve; work goes round the front, and what fails comes back by the other side
  const at = (q, back) => [96 + q * 204, 168 + Math.sin(q / 2 * Math.PI) * (back ? -46 : 40)], H = (n) => DICE[(n * 1013.7) & 65535]; let whole = .3, glad = 0;
  function paint() {
    const c = begin_(), s = STEPS[Math.max(0, i)], col = s.bad ? '#ff5f78' : s.done ? '#9fe8b8' : '#ffb27a';
    for (const [back, tint, al] of [[0, '#ff9a78', .5], [1, '#b06cff', .32]]) { c.fillStyle = tint; for (let k = 0; k < 1700 * paper.fine; k++) { const q = (H(k + back * 900) * 2 + clock * (back ? -.05 : .05) + 2) % 2, [x, y] = at(q, back), o = (H(k + 77) - .5) ** 3 * 170; c.globalAlpha = al * H(k + 5); c.fillRect(x, y + o, 1.3, 1.3); } }
    // where each one stands: a cloud of light, turning slowly, that takes fire when the work comes to it
    [0, 1, 2].forEach((n) => { const [x, y] = at(n), hot = Math.max(0, 1 - Math.abs(u - n) * 1.7), two = ['#ff7a5c', '#b06cff', '#4f8dff'][n]; glow(c, x, y, 96 + hot * 60, two, .16 + hot * .20); glow(c, x + 14, y - 8, 60, col, hot * .22);
      for (let k = 0; k < 2600 * paper.fine; k++) { const q = H(k + n * 51), arm = k % 3, r = 6 + 128 * q ** 1.5 * (.8 + hot * .3), a = arm * 2.094 + 5.2 * Math.sqrt(r / 128) + (H(k + 7) + H(k + 19) - 1) * (.55 + q) - clock * (.10 + .5 / (1 + r * .05)) * (n % 2 ? 1 : -1) + n, X = Math.cos(a) * r, Z = Math.sin(a) * r, puff = (H(k + 33) + H(k + 41) - 1) * (26 - 16 * q);
        c.fillStyle = q < .16 ? '#fff0dc' : k % 4 ? (hot > .3 && k % 2 ? col : two) : '#8a7bff'; c.globalAlpha = (.16 + .62 * hot) * (1 - q * .62) * (.3 + .7 * H(k + 3)); c.fillRect(x + X, y + Z * .52 + puff + X * (n - 1) * .16, 1.2, 1.2); } });
    // the work itself: a knot. An outline at first, tied while it is built, thrown apart when it fails, shining when it is proved
    const [x, y] = tail.at(-1) || at(0), ca = Math.cos(clock * .7), sa = Math.sin(clock * .7), loose = 1 - whole; glow(c, x, y, 104, col, .24 + glad * .14);
    for (let k = 0; k < 4200; k++) { const a = H(k) * 6.2832, b = H(k + 21) * 6.2832, w = 2 + Math.cos(3 * a), tb = .52, X = (w + tb * Math.cos(b)) * Math.cos(2 * a), Z = (w + tb * Math.cos(b)) * Math.sin(2 * a), Y = Math.sin(3 * a) * 1.15 + tb * Math.sin(b), rx = X * ca + Z * sa, rz = Z * ca - X * sa, ry = Y * .85 + rz * .42, d = .5 + (rz * .85 - Y * .42) / 6.4, f = loose * (6 + 74 * H(k + 31) ** 2), g = k * 2.4 + clock;
      c.fillStyle = d > .62 ? '#fff6e6' : k % 3 ? col : '#c08bff'; c.globalAlpha = Math.max(0, Math.min(1, (.12 + d * d * 1.05) * (.45 + whole * .6) * (1 - loose * .35))); c.fillRect(x + rx * 21 + Math.cos(g) * f, y + ry * 21 + Math.sin(g) * f, 1.5, 1.5); }
    tail.forEach((p, k) => glow(c, p[0], p[1], 4 + 14 * k / tail.length, col, (k / tail.length) ** 2 * .3));
  }
  const step = (n) => { beat = 0; const dt = Math.min(.05, (n - last) / 1000); last = n; clock += dt; const to = STEPS[Math.max(0, i)].at; u += (to - u) * (1 - Math.exp(-dt * 3)); const s_ = STEPS[Math.max(0, i)]; whole += ((s_.done || s_.ok ? 1 : s_.bad ? .12 : s_.at ? .86 : .5) - whole) * (1 - Math.exp(-dt * 1.8)); glad += ((s_.done ? 1 : 0) - glad) * (1 - Math.exp(-dt * 2)); tail.push(at(u, STEPS[Math.max(0, i)].back)); if (tail.length > 26) tail.shift(); paint(); if (on) beat = requestAnimationFrame(step); };
  function show(n) { i = n; const s = STEPS[n]; world([0, 1, .5][s.at]); root.classList.toggle('fail', !!s.bad); root.classList.toggle('done', !!s.done); st.forEach((e, k) => e.classList.toggle('at', k === s.at)); retext(); }
  const then = (ms, f) => { timer = setTimeout(f, ms); };
  function next() { if (!on) return; show((i + 1) % STEPS.length); then(i === STEPS.length - 1 ? 4600 : 2700, next); }
  function begin() { clearTimeout(timer); if (!on) return; if (isStill()) { show(STEPS.length - 1); u = 2; whole = glad = 1; tail.splice(0, 99, at(2)); paint(); return; } i = -1; next(); }
  function retext() { if (i >= 0) now.textContent = t(STEPS[i].log).replace('{a}', words(picks[STEPS[i].at]).textContent); }
  picks.forEach((b) => { b.onclick = () => { const w = words(b); w.textContent = AGENTS[(AGENTS.indexOf(w.textContent) + 1) % AGENTS.length]; retext(); }; });
  $('#replay').onclick = () => { on = true; begin(); };
  return { play() { if (on) return; on = true; begin(); if (!isStill()) { last = performance.now(); beat = requestAnimationFrame(step); } }, stop() { on = false; clearTimeout(timer); cancelAnimationFrame(beat); world(null); }, retext };
}

/* ---- names from katakana ---- */
const NAMES = [['タナカ', ['田中']], ['サトウ', ['佐藤']], ['ワタナベ', ['渡辺', '渡部', '渡邊']], ['スズキ', ['鈴木']]];
/* the sounds of a name come apart into grains and settle as the way it is written */
export function kana(t, isStill) {
  const root = $('#kana'), note = $('small', root), from = sheet($('canvas', root), 600, 120), N = 1500; let i = 0, timer = 0, beat = 0, t0 = 0, A = [], B = [];
  const pad = Object.assign(document.createElement('canvas'), { width: 600, height: 120 }), pc = pad.getContext('2d', { willReadFrequently: true });
  // where the ink of a word is, as N places
  function ink(s) { pc.clearRect(0, 0, 600, 120); pc.font = '700 84px Zen,sans-serif'; pc.textBaseline = 'middle'; pc.fillStyle = '#fff'; const k = Math.min(1, 590 / pc.measureText(s).width); pc.save(); pc.scale(k, k); pc.fillText(s, 4, 62 / k); pc.restore(); const D = pc.getImageData(0, 0, 600, 120).data, P = []; for (let y = 0; y < 120; y += 2) for (let x = 0; x < 600; x += 2) if (D[(y * 600 + x) * 4 + 3] > 120) P.push([x, y]); return P.length ? Array.from({ length: N }, (_, k) => P[Math.floor((k * .618034 % 1) * P.length)]) : []; }
  function draw(q) { const c = from(); for (let k = 0; k < Math.min(A.length, B.length); k++) { const d = (k * .7548 % 1) * .35, u = Math.min(1, Math.max(0, (q - d) / .65)), e = u * u * (3 - 2 * u), w = Math.sin(u * Math.PI) * 26, x = A[k][0] + (B[k][0] - A[k][0]) * e + Math.sin(k * 2.4 + u * 5) * w, y = A[k][1] + (B[k][1] - A[k][1]) * e + Math.cos(k * 1.7 + u * 4) * w; c.globalAlpha = .85; c.fillStyle = e > .5 ? '#8fe6d6' : '#fff3df'; c.fillRect(x, y, 2, 2); } }
  function show() { const [k, out] = NAMES[i]; A = ink(k); B = ink(out.join('　')); note.textContent = `${k} → ${out.join(', ')}: ${t(out.length > 1 ? 'id.many' : 'id.one')}`; draw(isStill() ? 1 : 0); }
  const step = (n) => { beat = 0; const s = (n - t0) / 1000; draw(Math.min(1, Math.max(0, (s - .9) / 1.5))); if (s > 4.6) { i = (i + 1) % NAMES.length; show(); t0 = n; } if (timer) beat = requestAnimationFrame(step); };
  document.fonts.load('700 84px Zen', NAMES.map(([a, b]) => a + b.join('')).join('')).then(show, show);
  return { show, play() { if (timer) return; if (isStill()) return show(); timer = 1; t0 = performance.now(); beat = requestAnimationFrame(step); }, stop() { timer = 0; cancelAnimationFrame(beat); } };
}

/* ---- the walk left by left and right, and beside it the walk the page had already drawn ---- */
export function trail(canvas) {
  const from = sheet(canvas, 800, 190), L = [];
  function draw() { const c = from(), n = L.length, K = Math.min(40, n), S = L.slice(-K); let y = 0; const Y = [0]; S.forEach((s) => Y.push(y += s.v ? 1 : -1)); const lo = Math.min(...Y), hi = Math.max(...Y), k = Math.min(26, 130 / Math.max(1, hi - lo)), P = Y.map((v, i) => [24 + i * Math.min(34, 740 / Math.max(1, K)), 95 - (v - (lo + hi) / 2) * k]);
    S.forEach((s, i) => { const g = [P[i + 1][0], P[i][1] - (s.g ? 1 : -1) * k]; line(c, [P[i], g], '#ff8fb0', 1, s.right ? .15 : .55); if (!s.right) line(c, ring(g[0], g[1], 4), '#ff8fb0', 1, .6, true); });
    line(c, P, '#86dcff', 1.8, .95); S.forEach((s, i) => { if (s.right) glow(c, P[i + 1][0], P[i + 1][1], 13, '#ff8fb0', .9); }); glow(c, ...P.at(-1), 20, '#fff', .9); }
  draw(); return { add(s) { L.push(s); draw(); }, draw };
}

/* ---- five moments of one life, on a wheel that comes round again ---- */
export function wheel(isStill) {
  const root = $('#reel'), figs = $$('figure', root), N = figs.length; let at = 0, to = 0, timer = 0, beat = 0, last = 0;
  function place() {
    figs.forEach((f, i) => { let d = ((i - at) % N + N) % N; if (d > N / 2) d -= N; const a = d / N * Math.PI * 2, z = (Math.cos(a) + 1) / 2, front = Math.abs(d) < .5;
      f.style.transform = `translate3d(${(Math.sin(a) * 62).toFixed(2)}%,${((1 - z) * -16).toFixed(2)}%,0) scale(${(.34 + .66 * z ** 1.4).toFixed(3)}) rotate(${(Math.sin(a) * 7).toFixed(2)}deg)`; f.style.opacity = Math.min(1, z * 1.9).toFixed(3); f.style.filter = `brightness(${(.46 + .54 * z ** 2.4).toFixed(3)}) saturate(${(.5 + .5 * z).toFixed(2)})`; f.style.zIndex = Math.round(z * 100); f.classList.toggle('front', front); f.setAttribute('aria-hidden', String(!front)); });
  }
  const step = (now) => { beat = 0; const dt = Math.min(.05, (now - last) / 1000); last = now; at += (to - at) * (1 - Math.exp(-dt * 4.5)); if (Math.abs(to - at) < .001) at = to; place(); if (at !== to) beat = requestAnimationFrame(step); };
  const go = (n) => { to = Math.round(to) + n; if (isStill()) { at = to; place(); } else if (!beat) { last = performance.now(); beat = requestAnimationFrame(step); } };
  const loop = () => { clearTimeout(timer); timer = setTimeout(() => { if (!isStill()) go(1); loop(); }, 5200); };
  figs.forEach((f, i) => { f.onclick = () => { let d = ((i - to) % N + N) % N; if (d > N / 2) d -= N; if (d) { go(d); if (timer) loop(); } }; });
  let x0 = null; root.addEventListener('pointerdown', (e) => { x0 = e.clientX; }); addEventListener('pointerup', (e) => { if (x0 != null && Math.abs(e.clientX - x0) > 40) { go(e.clientX < x0 ? 1 : -1); if (timer) loop(); } x0 = null; }); addEventListener('pointercancel', () => { x0 = null; });
  place();
  return { go(n) { go(n); if (timer) loop(); }, play() { if (!timer) loop(); }, stop() { clearTimeout(timer); timer = 0; } };
}

// chance, looked up instead of worked out: these drawings ask for it tens of thousands of times a frame
const DICE = Float32Array.from({ length: 65536 }, (_, n) => { const q = Math.sin(n * 127.1 + 3.7) * 43758.5453; return q - Math.floor(q); });
/* ---- a person approves: nothing gets past the line until the visitor says so ---- */
export function gate(root, t, isStill, world) {
  const job = root.dataset.kind === 'job', now = $('.now', root), btn = $('button', root), from = sheet($('canvas', root), 520, 230, innerWidth > 900 ? 1.5 : 1), EYE = 372, Y = 115;
  let due_ = -1, on = false, turn = 0, beat = 0, last = 0, clock = 0, say = '', passed = 0, x = 16, state = 'go', since = 0, open = 0, due = 0, knot = false; const posts = [];
  const tell = () => { const s = say ? t(say).replace('{n}', posts.filter((q) => !q.ok).length).replace('{m}', passed) : ''; if (now.textContent !== s) now.textContent = s; };
  const h = (n) => DICE[(n * 1013.7) & 65535];
  // where every line is laid by the processor: fewer of them, and only the main ones have a halo
  const slim = () => paper.fine < 1, few = (n, m) => (slim() ? m : n);
  const thin = (c, P, col, w, a) => { c.beginPath(); P.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.strokeStyle = col; c.lineWidth = w; c.globalAlpha = a; c.stroke(); };
  const lay = (c, P, col, w, a) => (slim() && w < 1.3 ? thin(c, P, col, w * 1.25, a) : line(c, P, col, w, a));
  const curve = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n));
  // everything on the sheet runs towards the eye, and out again on the other side
  function field(c) {
    const F = few(15, 9);
    for (let i = 0; i < F; i++) {
      const s = i / (F - 1) * 2 - 1, sway = Math.sin(clock * .35 + i * 1.7) * 5, near = 1 - Math.abs(s) * .6;
      lay(c, curve(few(26, 12), (u) => { const v = u * (EYE - 70), q = 1 - u; return [v, Y + s * (112 * q ** 1.3 + 5) + sway * q * Math.sin(u * 5 + i)]; }), i % 3 ? '#4a7fd0' : '#8a6cff', .7, .20 * near);
      lay(c, curve(few(18, 8), (u) => [EYE + 70 + u * 82, Y + s * (118 * u ** 1.2 + 5) + sway * u]), i % 3 ? '#ffb070' : '#ff7f9a', .7, (.12 + .5 * open) * near);
    }
  }
  // the eye: shut until someone says yes. Lids laid one over another, an iris cut in rays
  function eye(c) {
    const o = 5 + open * 44, w = 78, look = Math.sin(clock * .7) * 5 * open, lid = (a) => (1 - a * a) ** 1.25 * o;
    for (let k = 0; k < 9; k += few(1, 2)) for (const s of [-1, 1]) {
      const g = 1 + k * .055, up = k * (s < 0 ? 4.6 : 3.2) * (1 + .12 * Math.sin(clock * .9 + k));
      lay(c, curve(few(30, 18), (u) => { const a = u * 2 - 1; return [EYE + a * w * g, Y + s * (lid(a) + up * (1 - a * a) ** .8) + 2 * a * a * 4]; }), k ? (k % 3 === 2 ? '#ff8d6a' : '#ffc98a') : '#fff0d2', k ? .8 : 1.7, k ? .62 * (1 - k / 10) : 1);
    }
    for (let i = 0; i < 21; i++) { const a = i / 10 - 1, dir = open * 2 - 1, l = (15 + 9 * (1 - a * a)) * dir, x = EYE + a * w * .94, y = Y - lid(a * .94); lay(c, [[x, y], [x + a * 5, y - l * .55], [x + a * 13 + Math.sin(clock + i) * .8, y - l]], '#ffd9a4', .8, .5); }
    if (open < .04) return; glow(c, EYE + look, Y, 95 * open, '#ffb060', .5 * open);
    const x0 = EYE + look, inside = (x, y) => Math.abs(y) < lid(Math.max(-1, Math.min(1, (x + look) / w))) - 1.5;
    for (let i = 0; i < 72; i += few(1, 2)) { const a = i / 72 * 6.2832, r1 = 33 - 5 * h(i), P = []; for (let k = 0; k <= 6; k++) { const r = 10 + (r1 - 10) * k / 6, t_ = a + .10 * Math.sin(k * .9 + clock * .8 + i), x = Math.cos(t_) * r, y = Math.sin(t_) * r; if (inside(x, y)) P.push([x0 + x, Y + y]); } if (P.length > 1) lay(c, P, i % 4 ? '#ffb765' : '#fff1cf', .8, (.35 + .6 * h(i + 5)) * open); }
    for (const r of [9, 34, 37]) { let P = []; const put = () => { if (P.length > 1) lay(c, P, r < 10 ? '#fff6e0' : '#ff9a55', r < 10 ? 1.5 : 1, .9 * open); P = []; }; for (let i = 0; i <= 64; i++) { const a = i / 64 * 6.2832, x = Math.cos(a) * r, y = Math.sin(a) * r; if (inside(x, y)) P.push([x0 + x, Y + y]); else put(); } put(); }
  }
  // a long job: a current of grains wound round itself, with a few threads in it to hold it together
  function strand(c, a, b, cols, al, fray = 0) {
    const wind = (q, k) => { const f = fray * Math.max(0, 1 - (b - q) / 90) ** 2, z = q * .034 + k * .698 + clock * .7, w = 34 + 9 * Math.sin(q * .017 - clock * .5); return [q, Y + Math.sin(z) * w + f * (k - 4) * 15 + f * Math.sin(q * .16 + k * 2 + clock * 2) * 6, Math.cos(z)]; };
    for (let i = few(13000, 5000) * al * (b - a) / 520 | 0; i > 0; i--) {
      const q = a + (b - a) * ((h(i) + clock * .035 * (1 + h(i + 3))) % 1), k = i % 9 + (h(i + 11) + h(i + 23) - 1) * .42, [x_, y, z] = wind(q, k), n = .5 + .5 * z, o = (h(i + 41) - .5) ** 3 * 90, ends = Math.min(1, (q - a) / 40 + .1);
      c.fillStyle = n > .86 && i % 3 ? '#f2fbff' : cols[i % cols.length]; c.globalAlpha = al * ends * (.10 + .75 * n * n) * (.35 + .65 * h(i + 5)); c.fillRect(x_ + Math.sin(i) * 2, y + o, .85 + n * .4, .85 + n * .4);
    }
    if (al < .6) return;
    for (let k = 0; k < 9; k += 3) for (let q = a; q < b - 1; q += 20) { const e = Math.min(b, q + 20), P = curve(5, (u) => wind(q + (e - q) * u, k)), n = .5 + .5 * P[2][2]; thin(c, P, cols[k % cols.length], .6 + n * .7, al * .7 * n * n); }
  }
  // the machine dies: the place burns red and what was on its way flies off
  function wreck(c) {
    const s = since, f = Math.max(0, 1 - s / 1.6), up = Math.min(1, s * 5); glow(c, x, Y, 210, '#ff2f4a', .42 * f * up); glow(c, x, Y, 70, '#ffb08a', .8 * f * up);
    for (let i = 0; i < few(2600, 900); i++) { const an = h(i) * 6.2832, sp = 20 + 190 * h(i + 9) ** 2.2, r = sp * (1 - Math.exp(-s * 2.4)), X_ = x + Math.cos(an) * r * 1.25, Y_ = Y + Math.sin(an) * r * .8 + 26 * s * s * h(i + 2); c.fillStyle = i % 5 ? (i % 2 ? '#ff6f7f' : '#ff3d5c') : '#ffe9d0'; c.globalAlpha = f * (.25 + .75 * h(i + 4)); c.fillRect(X_, Y_, 1.2, 1.2); }
  }
  // a post: a sheet hung in the air, a view cut on it in lines, and a few words. Once out it is in several places, then everywhere
  function page(c, q) {
    const g = Math.max(0, (q.x - EYE) / 150), al = Math.min(1, (q.x + 10) / 50) * (1 - g); if (g >= 1) return;
    const HUE = (q.id * 67 + 190) % 360, warm = q.ok, ink = warm ? '#ffd59a' : '#dff0ff', pic = warm ? '#ffb765' : `hsl(${HUE} 85% 72%)`, pic2 = warm ? '#ff8d6a' : `hsl(${(HUE + 60) % 360} 85% 74%)`, sun = [h(q.id) * 34 - 17, -30 + h(q.id + 4) * 10];
    const copies = g > 0 ? few(5, 3) : 1;
    for (let n = 0; n < copies; n++) {
      const an = (n - (copies - 1) / 2) * .62, far = g * 95, yaw = .55 + .14 * Math.sin(clock * 1.1 + q.id) + n * .3 * g, cs = Math.cos(yaw), sn = Math.sin(yaw), z = 1 - g * .45, ox = copies > 1 ? Math.cos(an) * far * .5 : 0, oy = copies > 1 ? Math.sin(an) * far : 0;
      const to = (u, v) => { const s = z / (1 + u * sn * .007); return [q.x + ox + u * cs * s, Y + oy + v * s + Math.sin(clock * 1.3 + q.id) * 3]; }, draw = (P, col, w, a) => lay(c, P.map((p) => to(...p)), col, w, a * al);
      const wave = (u, v) => 2.6 * Math.sin(v * .06 + clock * 1.6 + q.id * 2) + 1.4 * Math.sin(u * .09 - clock * 1.1), at = (u, v) => to(u + wave(u, v) * .6, v + wave(v, u) * .5), hill = (x) => -8 - 15 * Math.abs(Math.sin(x * .055 + q.id * 2.1)) - 6 * Math.abs(Math.sin(x * .13 + q.id)) - 3 * h(Math.floor(x * .7) + q.id);
      // the picture is worked out once for every sheet, then only carried
      q.g ||= Array.from({ length: few(2300, 900) }, (_, k) => {
        const u = h(k + q.id * 7) * 76 - 38, v0 = h(k * 1.7 + q.id * 3 + 5), rim = k % 7 === 0, v = rim ? (k % 2 ? -56 : 56) * (k % 4 < 2 ? 1 : v0 * 2 - 1) : v0 * 58 - 54, U = rim && k % 4 > 1 ? (k % 8 < 4 ? -38 : 38) : u, land = v > hill(u), s = Math.hypot(u - sun[0], v - sun[1]);
        return [U + (rim ? (h(k + 3) - .5) * 2.4 : 0), v + (rim ? (h(k + 6) - .5) * 2.4 : 0), rim ? 0 : s < 7 ? 3 : land ? (k % 3 ? 1 : 0) : 2, rim ? .85 : land ? .28 + .8 * Math.max(0, 1 - (v - hill(u)) / 26) : .12 + Math.exp(-s * .13)];
      });
      const tone = [ink, pic, pic2, '#fff6e0'];
      for (let k = 0; k < q.g.length; k += copies) { const e = q.g[k], [X, Y_] = at(e[0], e[1]); c.fillStyle = tone[e[2]]; c.globalAlpha = al * e[3]; c.fillRect(X, Y_, 1.15, 1.15); }
      { const [gx, gy] = at(sun[0], sun[1]); glow(c, gx, gy, 24, pic2, .5 * al); }
      [60, 50, 58, 30].forEach((l, k) => { for (let w = 0; w < l * 5; w++) { const u = -32 + h(w + k * 90 + q.id) * l, o = (h(w + 7) - .5) * (k ? 1.6 : 3); if (Math.sin(u * .9 + k * 4 + q.id) < -.75) continue; const [X, Y_] = at(u, 15 + k * 9 + o); c.fillStyle = ink; c.globalAlpha = al * (k ? .45 : .85); c.fillRect(X, Y_, .95, .95); } });
    }
  }
  function paint() {
    const c = from(); field(c);
    if (job) { const dead = state === 'dead'; strand(c, 0, 520, ['#6d8fd0', '#7f74d8'], .30); strand(c, 0, Math.max(1, x), dead ? ['#ff8fb0', '#ff6f7f'] : ['#86dcff', '#b9f0ff', '#8fa0ff'], 1, dead ? 1 : 0); if (knot) for (const r of [0, 4, 8]) lay(c, ring(170, Y, 11 + r, 34 + r, 40), '#fff', 1.2 - r * .08, .85 - r * .08, true); if (dead) wreck(c); else { glow(c, x, Y, 90, '#7fc4ff', .5); glow(c, x, Y, 34, '#e8f8ff', 1); } }
    else for (const q of posts) page(c, q);
    eye(c);
  }
  function stepJob(dt) {
    since += dt;
    if (state === 'dead' && since > 1.6) { state = 'back'; knot = true; say = 'gate.back'; }
    if (state === 'go' || state === 'back' || (state === 'pass' && open > .6)) { x += dt * 78; if (state === 'go' && x >= 170) { x = 170; state = 'dead'; since = 0; say = 'gate.dead'; } if (state === 'back' && x >= EYE - 78) { x = EYE - 78; state = 'wait'; say = 'gate.wait'; } if (x >= 504) { x = 504; state = 'end'; since = 0; say = 'gate.done'; } }
    if (state === 'end' && since > 4.5) { x = 16; state = 'go'; knot = false; say = ''; }
    open += ((state === 'pass' || state === 'end' ? 1 : 0) - open) * (1 - Math.exp(-dt * 5));
  }
  let id = 0; const add = (px) => posts.push({ x: px, ok: false, id: id++ });
  function stepPosts(dt) {
    due -= dt; if (due <= 0 && posts.filter((q) => !q.ok).length < 5) { add(-8); due = 1.6; }
    const going = posts.some((q) => q.ok && q.x < EYE + 60); open += ((going ? 1 : 0) - open) * (1 - Math.exp(-dt * 6));
    let line_ = 0; for (const q of posts) { if (q.ok) { if (open > .5 || q.x > EYE - 40) q.x += dt * 130; } else q.x = Math.min(EYE - 128 - line_++ * 92, q.x + dt * 80); } while (posts[0]?.x > EYE + 152) posts.shift(); say = 'gate.q';
  }
  const ready = () => { btn.disabled = job ? state !== 'wait' : !posts.some((q) => !q.ok && q.x > EYE - 140); };
  const step = (n) => { beat = 0; const dt = Math.min(.05, (n - last) / 1000); last = n; clock += dt; (job ? stepJob : stepPosts)(dt); if (slim() ? !(turn = (turn + 1) % 3) : clock - due_ > .015) { due_ = clock; paint(); } ready(); tell(); if (on) beat = requestAnimationFrame(step); };
  btn.onclick = () => { if (job) { state = 'pass'; say = ''; } else { const q = posts.find((s) => !s.ok); if (!q) return; q.ok = true; passed++; } world(); if (isStill()) still(); else { ready(); tell(); } };
  // with motion off the picture stands at the eye, and one press takes it to the end
  function still() { knot = true; if (job) { const y = state === 'pass'; x = y ? 504 : EYE - 78; open = y ? 1 : 0; state = y ? 'end' : 'wait'; say = y ? 'gate.done' : 'gate.wait'; } else { posts.length = 0; [0, 1, 2].forEach((k) => add(EYE - 128 - k * 92)); say = 'gate.q'; } paint(); ready(); tell(); }
  ready();
  return { play() { if (on) return; if (isStill()) return still(); on = true; last = performance.now(); beat = requestAnimationFrame(step); }, stop() { on = false; cancelAnimationFrame(beat); }, retext: tell };
}

/* ---- stack map ---- */
export const USED = {
  Go: ['bgraph', 'bint', 'C’est la vie', 'qxprob', 'qxbao.dev', '@id', '@brand'],
  TypeScript: ['C’est la vie', 'InstaSnap', 'qldt-hanu-mcp', 'VirtualX', 'qxbao.dev'],
  Python: ['MMA AI', '@brand'],
  Rust: ['babayaga', '@engine', '@mkt'],
  React: ['C’est la vie', 'VirtualX', 'GA-Webapp', 'qxbao.dev', '@engine', '@mkt'],
  'Next.js': ['qxbao.dev', 'VirtualX', '@brand'],
  Angular: ['@id'],
  Vue: ['InstaSnap'],
  FastAPI: ['@brand'],
  Odoo: ['@erp'],
  Flutter: ['@erp'],
  PostgreSQL: ['C’est la vie', 'qxbao.dev', '@id', '@erp', '@engine'],
  MySQL: ['VirtualX'],
  SQLite: ['bint'],
  Redis: ['qxbao.dev'],
  Kafka: ['@id'],
  Docker: ['C’est la vie', 'qxbao.dev', '@id'],
  'GitHub Actions': ['bgraph', 'bint', 'C’est la vie', 'qxbao.dev'],
  Playwright: ['@id'],
  MCP: ['bgraph', 'bint', 'qldt-hanu-mcp'],
  LangChain: ['@brand'],
  'OAuth 2.0': ['@id', 'qxbao.dev'],
};
const PLACES = ['bgraph', 'bint', 'C’est la vie', 'qxbao.dev', '@id', '@erp', '@brand', '@engine', '@mkt', 'babayaga', 'InstaSnap', 'qxprob', 'qldt-hanu-mcp', 'MMA AI', 'VirtualX', 'GA-Webapp'];
/* what I am made of: the words wind down one strand, dust down the other; the chosen one comes round to the front and lets go of threads to where it was used */
export function map(t, world, isStill) {
  const root = $('#map'), cv = $('.strand', root), techs = $('.techs', root), uses = $('.uses', root), names = Object.keys(USED), N = names.length, TURN = .62;
  const B = names.map((k) => { const b = el('button', '', k); b.type = 'button'; b.onclick = b.onfocus = () => { touched = true; pick(k); }; techs.append(b); return b; }), L = Object.fromEntries(PLACES.map((p) => { const li = el('li'); uses.append(li); return [p, li]; }));
  let from = null, on = 'Go', touched = false, W = 0, H = 0, row = 31, R = 100, X = 0, rot = 0, want = 0, beat = 0, last = 0, clock = 4, since = 0, lead = 0, uy = 0, seen = [], hold = 0;
  const label = () => { for (const p of PLACES) L[p].textContent = p[0] === '@' ? t(`map.${p.slice(1)}`) : p; };
  const at = (i, off = 0) => { const a = i * TURN + rot + off, z = Math.sin(a); return [X + Math.cos(a) * R, (i + .5) * row, z]; };
  function pick(k) {
    on = k; since = 0; const i = names.indexOf(k); B.forEach((b, j) => b.setAttribute('aria-pressed', String(j === i))); seen = USED[k];
    let n = 0; for (const p of PLACES) { const hot = seen.includes(p); L[p].classList.toggle('hot', hot); L[p].style.setProperty('--d', `${.12 + n * .07}s`); if (hot) { uses.append(L[p]); n++; } }
    // the nearest turn that brings it to the front
    const a = Math.PI * .5 - i * TURN; want = a + Math.round((rot - a) / 6.2832) * 6.2832; hold = 1; if (W) world(); if (!beat) paint(0);
  }
  function size() {
    W = root.clientWidth; H = root.clientHeight; row = techs.clientHeight / N; const w = techs.clientWidth; R = Math.min(330, w * .40); X = w * .5; from = sheet(cv, W, H);
  }
  function paint(dt) {
    if (!W) return; clock += dt; since += dt; const still = isStill();
    if (still) { rot = want; lead = 1; } else { hold *= Math.exp(-dt * (touched ? .02 : .16)); rot += (want + .22 * Math.sin(clock * .5) - rot) * (1 - Math.exp(-dt * 3.2)); lead = 1 - Math.exp(-since * 2.4); }
    const c = from();
    // two strands of grains and the steps between them
    for (let i = 0; i < 7000 * paper.fine; i++) { const h = DICE[i], g = DICE[(i * 7 + 20011) & 65535], s = i % 5, q = ((h * N + clock * .10 * (s === 4 ? 0 : 1)) % N) - .5; let x, y, z;
      if (s === 4) { const k = Math.floor(h * N), a = at(k), b = at(k, Math.PI); x = a[0] + (b[0] - a[0]) * g; y = a[1]; z = a[2] + (b[2] - a[2]) * g; } else { [x, y, z] = at(q, s < 2 ? 0 : Math.PI); const w = (g - .5) ** 3 * 8; x += w * 22 * (1 + z * .4); y += Math.sin(i + clock) * 4 + w * 9; }
      const d = (z + 1) / 2, clear = s < 2 ? Math.min(1, Math.max(.06, (Math.abs(q - Math.round(q)) - .20) * 8)) : 1; c.globalAlpha = clear * (s === 4 ? .34 : .95) * (.14 + d * d); c.fillStyle = s < 2 ? '#ffc27a' : s === 4 ? '#ffd9b0' : i % 3 ? '#8f7bff' : '#ff6fae'; const k = .8 + d * 1.3; c.fillRect(x, y, k, k); }
    const i = names.indexOf(on), a = at(i), b = at(i, Math.PI); line(c, [a.slice(0, 2), b.slice(0, 2)], '#ffcf8a', 1.4, .8);
    B.forEach((e, j) => { const [x, y, z] = at(j), d = (z + 1) / 2, me = j === i; e.style.transform = `translate3d(${x.toFixed(1)}px,${(y - row / 2).toFixed(1)}px,0) translateX(-50%) scale(${(me ? 1.22 : .84 + d * .20).toFixed(3)})`; e.style.opacity = me ? 1 : (.58 + .42 * d * d).toFixed(3); e.style.zIndex = me ? 9 : Math.round(d * 8); });
    // the threads, and the list at the height of its word
    const uh = uses.offsetHeight, to = Math.max(0, Math.min(H - uh, a[1] - uh / 2)); uy = dt && !still ? uy + (to - uy) * (1 - Math.exp(-dt * 6)) : to; uses.style.transform = `translate3d(0,${uy.toFixed(1)}px,0)`;
    const x0 = a[0] + B[i].offsetWidth * .61, ul = uses.offsetLeft;
    seen.forEach((p, n) => { const e = L[p], y1 = uy + e.offsetTop + e.offsetHeight / 2, x1 = ul - 10, q = Math.min(1, Math.max(0, lead * 1.5 - n * .07)), P = [], mx = (x0 + x1) / 2; if (q <= 0) return; for (let k = 0; k <= 28; k++) { const u = k / 28 * q, v = 1 - u; P.push([v * v * v * x0 + 3 * v * v * u * mx + 3 * v * u * u * mx + u * u * u * x1, v * v * v * a[1] + 3 * v * v * u * a[1] + 3 * v * u * u * y1 + u * u * u * y1 + Math.sin(u * 9 + clock * 2 + n) * 3 * Math.sin(u * Math.PI)]); }
      line(c, P, '#ffb866', 1.2, .75); const f = P[Math.floor(((clock * .45 + n * .17) % 1) * (P.length - 1))]; glow(c, f[0], f[1], 9, '#fff2d8', .9); if (q >= 1) glow(c, x1, y1, 12, '#ffb866', .8); });
    glow(c, a[0], a[1], 90, '#ff9a4a', .20);
    // left alone, it goes on choosing
    if (dt && !touched && since > 3.6) pick(names[(i + 7) % N]);
  }
  const step = (n) => { beat = 0; const dt = Math.min(.05, (n - last) / 1000); last = n; paint(dt); if (live_) beat = requestAnimationFrame(step); }; let live_ = false;
  label(); pick(on); rot = want;
  return { draw() { size(); paint(0); }, label, play() { live_ = true; size(); if (isStill()) return paint(0); if (!beat) { last = performance.now(); beat = requestAnimationFrame(step); } }, stop() { live_ = false; cancelAnimationFrame(beat); beat = 0; } };
}
