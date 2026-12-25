// The three working pictures: bgraph's selection, bint's task loop, and the stack map.
import { slash } from './slash.js';
import { clones } from './clones.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const NS = 'http://www.w3.org/2000/svg';
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };

function wire(svg, from, to, hot, delay = 0, lead = `M${from[0].toFixed(1)} ${from[1].toFixed(1)}`) {
  const p = document.createElementNS(NS, 'path');
  const mx = (from[0] + to[0]) / 2;
  p.setAttribute('d', `${lead}C${mx.toFixed(1)} ${from[1].toFixed(1)} ${mx.toFixed(1)} ${to[1].toFixed(1)} ${to[0].toFixed(1)} ${to[1].toFixed(1)}`);
  p.setAttribute('pathLength', '1');
  if (hot) { p.setAttribute('class', 'hot'); p.style.setProperty('--d', `${delay}s`); }
  svg.append(p);
  return p;
}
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

export function graph(t, isStill) {
  const root = $('#graph'), svg = $('.wires', root), say = $('.say', root), node = {};
  const add = (col, name, tag) => { const n = el(tag, 'node', name); $(col, root).append(n); node[name] = n; return n; };
  SRC.forEach((s) => { const b = add('.src', s, 'button'); b.type = 'button'; b.setAttribute('aria-pressed', 'false'); b.onclick = () => { touched = true; pick(s); }; });
  Object.keys(USES).forEach((m) => add('.mod', m, 'span'));
  Object.keys(TESTS).forEach((k) => { add('.tst', k, 'span').textContent = k.replace('_test', ''); });
  let current = 'mail.go', touched = false, gone = new Set(), strands = {}, armed = 0;
  const blade = slash(root, $('.tst', root), isStill);

  function draw() {
    const res = select(current), depth = {}, hot = new Set([...res.mods, ...res.tests]);
    svg.replaceChildren();
    strands = {};
    const P = Object.fromEntries(Object.entries(node).map(([k, n]) => [k, box(n, root)]));
    const link = (a, b, on, d) => {
      // two modules sit in one column, so that wire loops out to the left
      if (USES[a] && USES[b]) {
        const p = document.createElementNS(NS, 'path'), x = P[a].l;
        p.setAttribute('d', `M${x} ${P[a].m}C${x - 26} ${P[a].m} ${x - 26} ${P[b].m} ${x} ${P[b].m}`);
        p.setAttribute('pathLength', '1');
        if (on) { p.setAttribute('class', 'hot'); p.style.setProperty('--d', `${d}s`); }
        svg.append(p);
      } else if (!gone.has(b)) { const p = wire(svg, [P[a].r, P[a].m], [P[b].l, P[b].m], on, d); if (TESTS[b]) strands[b] = p; }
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
      blade.go(lose.map((k) => node[k]), () => { gone = new Set(lose); lose.forEach((k) => strands[k]?.classList.add('off')); });
    }, isStill() ? 0 : 950);
  }
  function pick(s) { current = s; gone = new Set(); blade.reset(); draw(); arm(); }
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
export function run(t, isStill) {
  const root = $('#run'), st = $$('.stations li', root), log = $('.log', root), picks = $$('.pick', root), troupe = clones(root, isStill);
  let i = -1, timer = 0, on = false;
  const line = (s) => { const li = el('li', s.bad ? 'no' : s.ok ? 'ok' : '', t(s.log).replace('{a}', picks[s.at].textContent)); return li; };
  function show(n) {
    i = n;
    const s = STEPS[n];
    root.style.setProperty('--at', s.at);
    root.classList.toggle('fail', !!s.bad);
    root.classList.toggle('done', !!s.done);
    st.forEach((e, k) => { e.classList.toggle('at', k === s.at); e.classList.toggle('bad', k === s.at && !!s.bad); });
    if (n === 0) log.replaceChildren();
    log.append(line(s));
    troupe.act(s);
  }
  function all() { troupe.clear(); log.replaceChildren(); STEPS.forEach((_, n) => { if (n) show(n); else show(0); }); }
  const then = (ms, f) => { timer = setTimeout(f, ms); };
  function begin() {
    clearTimeout(timer);
    if (!on) return;
    if (isStill()) { all(); return; }
    i = -1;
    log.replaceChildren();
    root.classList.remove('fail', 'done');
    root.style.setProperty('--at', 0);
    st.forEach((e) => e.classList.remove('at', 'bad'));
    troupe.gather();
    then(1100, () => { if (isStill()) return all(); troupe.split(); then(750, next); });
  }
  function next() {
    if (!on) return;
    if (isStill()) { all(); return; }
    if (i === STEPS.length - 1) { troupe.merge(); then(430, begin); return; }
    show(i + 1);
    then(i === STEPS.length - 1 ? 4000 : 1600, next);
  }
  picks.forEach((b, k) => troupe.paint(k, b.textContent));
  picks.forEach((b, k) => { b.onclick = () => { b.textContent = AGENTS[(AGENTS.indexOf(b.textContent) + 1) % AGENTS.length]; troupe.swap(k, b.textContent); retext(); }; });
  function retext() { [...log.children].forEach((li, n) => { li.textContent = t(STEPS[n].log).replace('{a}', picks[STEPS[n].at].textContent); }); }
  $('#replay').onclick = () => { on = true; begin(); };
  return { play() { if (!on) { on = true; begin(); } }, stop() { on = false; clearTimeout(timer); }, retext };
}

/* ---- names from katakana ---- */
const NAMES = [['タナカ', ['田中']], ['サトウ', ['佐藤']], ['ワタナベ', ['渡辺', '渡部', '渡邊']], ['スズキ', ['鈴木']]];
export function kana(t, isStill) {
  const root = $('#kana'), from = $('.from', root), to = $('.to', root), note = $('small', root);
  let i = 0, timer = 0;
  from.lang = to.lang = 'ja';
  function show() {
    const [k, out] = NAMES[i];
    from.textContent = k;
    to.replaceChildren(...[...out.join('・')].map((ch, n) => { const s = el('span', '', ch); s.style.setProperty('--i', n); return s; }));
    note.textContent = t(out.length > 1 ? 'id.many' : 'id.one');
  }
  const tick = () => { timer = setTimeout(() => { if (!isStill()) { i = (i + 1) % NAMES.length; show(); } tick(); }, 2600); };
  show();
  return { show, play() { if (!timer) tick(); }, stop() { clearTimeout(timer); timer = 0; } };
}

/* ---- 120 services around one directory ---- */
export function hub(canvas) {
  const c = canvas.getContext('2d'), N = 120, S = canvas.width, R = S / 2;
  const cols = ['#3cf0c5', '#4cc9f0', '#c08bff', '#ff6cc0'];
  return {
    draw(time) {
      c.clearRect(0, 0, S, S);
      for (let i = 0; i < N; i++) {
        const a = (i / N) * Math.PI * 2, ring = i % 3, r = R * (.70 + ring * .125);
        const ph = (time * .32 + ((i * 37) % N) / N) % 1;           // each service gets its own pulse
        const x = R + Math.cos(a) * r, y = R + Math.sin(a) * r, r0 = R * .40;
        const hit = Math.max(0, 1 - Math.abs(ph - .62) * 9);
        c.strokeStyle = cols[i % 4];
        c.globalAlpha = .13;
        c.lineWidth = 1.4;
        c.beginPath(); c.moveTo(R + Math.cos(a) * r0, R + Math.sin(a) * r0); c.lineTo(x, y); c.stroke();
        c.fillStyle = cols[i % 4];
        if (ph < .6) {
          const q = r0 + (r - r0) * (1 - (1 - ph / .6) ** 2);
          c.globalAlpha = .9;
          c.beginPath(); c.arc(R + Math.cos(a) * q, R + Math.sin(a) * q, 2.6, 0, 7); c.fill();
        }
        c.globalAlpha = .55 + hit * .45;
        c.beginPath(); c.arc(x, y, 5 + hit * 5, 0, 7); c.fill();
      }
      c.globalAlpha = 1;
    },
  };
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
export function map(t) {
  const root = $('#map'), svg = $('.wires', root), techs = $('.techs', root), uses = $('.uses', root);
  const B = {}, P = {};
  let on = 'Go';
  for (const k of Object.keys(USED)) { const b = el('button', '', k); b.type = 'button'; techs.append(b); B[k] = b; b.onclick = b.onfocus = b.onpointerenter = () => pick(k); }
  for (const p of PLACES) { const li = el('li'); uses.append(li); P[p] = li; }
  const label = () => { for (const p of PLACES) P[p].textContent = p[0] === '@' ? t(`map.${p.slice(1)}`) : p; };
  function pick(k) { if (k !== on) { on = k; draw(); } }
  function draw() {
    svg.replaceChildren();
    for (const [k, b] of Object.entries(B)) b.setAttribute('aria-pressed', String(k === on));
    for (const [p, li] of Object.entries(P)) li.classList.toggle('hot', USED[on].includes(p));
    if (getComputedStyle(svg).display === 'none') return;
    // never behind another button: along the gap under the row, past the last button, and only then out to the projects
    const a = box(B[on], root), all = Object.values(B).map((b) => box(b, root));
    const edge = Math.max(...all.map((b) => b.r)) + 10, last = !all.some((b) => b.m === a.m && b.l > a.l);
    const y = last ? a.m : a.b + 5, x = (a.l + a.r) / 2;
    const lead = last ? `M${a.r} ${y}H${edge}` : `M${x} ${a.b}q0 5 5 5H${edge}`;
    USED[on].forEach((p, n) => { const q = box(P[p], root); wire(svg, [edge, y], [q.l + 4, q.m], true, n * .05, lead); });
  }
  label();
  return { draw, label };
}
