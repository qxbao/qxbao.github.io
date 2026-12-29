// "Forget me": down a tunnel to the river of forgetting, where whatever is touched grows clearer and only what is left alone goes away.
// Nothing is deleted until the last note is torn; and then everything this page keeps in the browser is.
import { button } from './glass.js';
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ss = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); }, VOWEL = /[aeiouyà-ỹ]/i, el = (n, c, s) => Object.assign(document.createElement(n), { className: c || '', textContent: s || '' });
const FALL = 13;

export function createForget({ t, S, facts, wipe, sound, isStill, wake, warm }) {
  const box = el('dialog', 'lethe'), sea = el('div', 'sea'), talk = el('div', 'table'), end = el('h3'), who = el('p', 'name'), said = el('p', 'said'), opts = el('div', 'opts'), all_ = el('span', 'hear'), a = el('span'), b = el('span', 'unsaid');
  a.ariaHidden = b.ariaHidden = 'true'; said.setAttribute('role', 'status'); said.append(all_, a, b); talk.append(end, who, said, opts); box.append(sea, talk); document.body.append(box);
  const g = S.game.lethe = { k: [0, 0, 0, 0], who: [0, 0, 0, 0], more: new Float32Array(32) }, near = (x, y, k, dt) => x + (y - x) * (1 - Math.exp(-dt * k));
  let stage = '', time = 0, line = null, mouth = 0, wink = 2, here = 0, stir = 0, rest = 0, touched = 0, list = [], note = 0, torn = 0, lx = null, ly = null, idle = 0;

  const say = (s, name) => { all_.textContent = s; line = { s, n: isStill() ? s.length : 0, wait: .2, name }; who.textContent = name ? t(`who.${name}`) : ''; who.hidden = !name; paint(); };
  const paint = () => { const n = Math.floor(line.n); a.textContent = line.s.slice(0, n); b.textContent = line.s.slice(n); };
  const ask = (...L) => { opts.replaceChildren(...L.map(([k, go, cls]) => { const x = el('button', cls, t(k)); x.type = 'button'; button(x); x.onclick = () => { sound('choose'); go(); wake(); }; return x; })); };
  const keep = ['forget.keep', () => leave()], fast = ['forget.fast', () => gone()];

  function start() {
    S.over = api; document.documentElement.classList.add('leaving'); box.showModal(); warm(); end.textContent = ''; sea.replaceChildren(); list = []; note = torn = here = touched = rest = stir = time = 0; g.k = [0, 0, 0, 0]; g.who = [0, 0, 0, 0]; g.more.fill(0);
    if (isStill()) return river(); stage = 'fall'; sound('fall'); say(t('forget.fall'), null); ask(fast, keep); wake();
  }
  function river() {
    stage = 'river'; time = 0; g.k[0] = 1; sound('sun'); say(t('forget.river'), 'nietzsche'); ask(fast, keep);
    const tall = innerHeight > innerWidth * 1.05, F = facts().slice(0, 7), n = F.length;
    list = F.map((s, i) => { const x = el('button', 'fact'); x.type = 'button'; x.setAttribute('aria-label', s); for (const c of s) x.append(el('i', '', c)); const col = tall ? 0 : i % 2; x.style.left = `${tall ? 6 + (i * 37 % 13) : 7 + col * 29 + (i * 53 % 7)}%`; x.style.top = `${tall ? 24 + i * (36 / n) : 9 + Math.floor(i / 2) * (44 / Math.ceil(n / 2)) + col * 5 + (i * 31 % 4)}%`; const m = { x, s: isStill() ? .8 : 0, on: true, i, order: [...s].map((_, j) => (Math.sin((j + 1) * 91.7 + i) * 43758.5 % 1 + 1) % 1) }; x.onclick = () => touch(m); return m; });
    sea.replaceChildren(...list.map((m) => m.x));
  }
  // to rub it out you have to think of it, and thinking of it is remembering it
  function touch(m) { if (!m.on || stage !== 'river') return; m.s = 1.9; stir = 1; rest = 0; idle = 0; touched++; sound('key'); m.x.classList.remove('hit'); void m.x.offsetWidth; m.x.classList.add('hit'); if (touched <= 3) say(t(`forget.touch${touched}`), 'nietzsche'); wake(); }
  function empty() { stage = 'empty'; sea.replaceChildren(); say(t(touched ? 'forget.empty' : 'forget.still'), 'nietzsche'); ask(['forget.on', () => { stage = 'note'; sound('plank'); say(t('forget.note'), 'nietzsche'); ask(['forget.tear', () => gone(), 'btn'], keep); }], keep); }
  function gone() { wipe(); sea.replaceChildren(); list = []; stage = 'gone'; g.k[0] = 1; if (!note) note = .01; sound('glass'); say('', null); ask(); setTimeout(() => { const [h, p] = t('forget.end').split('|'); end.textContent = h; say(p, null); ask(['forget.enter', () => { wipe(); scrollTo({ top: 0, behavior: 'instant' }); history.scrollRestoration = 'manual'; location.replace(location.pathname + location.search); }, 'btn']); opts.firstChild.focus({ preventScroll: true }); sound('sun'); wake(); }, isStill() ? 0 : 2600); }
  function leave() { stage = ''; S.over = null; document.documentElement.classList.remove('leaving'); box.close(); document.querySelector('#lethe').focus({ preventScroll: true }); wake(); }
  // once it is done there is nothing to go back to; the key itself is taken, because a browser closes a dialog at the second Escape whatever it is told
  box.addEventListener('keydown', (e) => { if (e.key !== 'Escape') return; e.preventDefault(); if (stage !== 'gone') leave(); });
  box.addEventListener('cancel', (e) => { e.preventDefault(); if (stage !== 'gone') leave(); });
  box.addEventListener('pointermove', (e) => { if (lx != null) stir = Math.min(1, stir + Math.hypot(e.clientX - lx, e.clientY - ly) / innerWidth * 5); lx = e.clientX; ly = e.clientY; if (stir > .25) rest = 0; }, { passive: true });

  const api = {
    id: 'lethe', start, get people() { const tall = innerHeight > innerWidth * 1.05; return here > .01 ? [{ id: 'nietzsche', x: tall ? .5 : .80, y: tall ? .87 : .56, h: tall ? .22 : .60, here, say: mouth, blink: wink < 0 ? Math.sin(-wink / .18 * Math.PI) : 0, turn: [S.mx * .3 - (tall ? 0 : .12), -S.my * .1], gain: 1, seed: 2 }] : []; },
    get film() { return stage === 'fall' ? .49 * g.k[0] : g.who[1] > .01 ? .84 + .15 * g.who[1] : g.who[0] > .01 ? .72 + .08 * g.who[0] : .56 + .07 * stir; },
    calm: () => { const r = talk.getBoundingClientRect(); return stage === 'fall' ? null : r; },
    step(dt, W, H) {
      time += dt; const m = Math.min(W, H), k = g.k, still = isStill(), go = (x, y, r) => (still ? y : near(x, y, r, dt)); let want = 0;
      if (line) { line.wait -= dt; if (line.wait <= 0 && line.n < line.s.length) { line.n = Math.min(line.s.length, line.n + dt * 46); const c = line.s[Math.floor(line.n) - 1] || ''; if (/[.?!,:]/.test(c)) line.wait = .2; want = VOWEL.test(c) ? .9 : .25; paint(); } }
      mouth += ((line?.name ? want : 0) - mouth) * (1 - Math.exp(-dt * 20)); wink -= dt; if (wink < -.18) wink = 2 + Math.random() * 4;
      if (stage === 'fall') { k[0] = Math.min(1, time / FALL); talk.style.opacity = (1 - ss(.70, .90, k[0]) * .999).toFixed(3); if (k[0] >= 1) { talk.style.opacity = ''; river(); } } else talk.style.opacity = '';
      k[1] = stage === 'fall' ? .55 * ss(.92, 1, k[0]) : go(k[1], 1, 1.3); here = go(here, stage === 'river' || stage === 'empty' || stage === 'note' ? 1 : 0, 1.6);
      stir *= Math.exp(-dt * 1.1); k[2] = go(k[2], stir, 4); note = go(note, stage === 'note' || stage === 'gone' ? 1 : 0, stage === 'gone' ? 5 : 1.6); if (stage === 'gone') torn = still ? 1 : Math.min(1, torn + dt / 2.8); g.who[0] = note; g.who[1] = torn; k[3] = stage === 'gone' ? go(k[3], torn > .5 ? 1 : 0, .8) : 0;
      if (stage === 'river') {
        const told = line && line.n >= line.s.length; if (stir < .14) rest += dt; else rest = 0; idle += dt; const quiet = rest > 1.1 && told && time > 4; let one = true;
        for (const q of list) { if (!q.on) continue; const up = q.s < .8 ? .8 : q.s; if (quiet && one && q.s <= 1.02) { one = false; q.s -= dt / 1.5; if (q.s <= 0) { q.on = false; q.s = 0; q.x.disabled = true; q.x.style.visibility = 'hidden'; sound('tick'); } } else if (q.s > 1) q.s = Math.max(1, q.s - dt * .32); else if (!quiet) q.s = near(q.s, up, 1.4, dt); }
        if (list.length && list.every((q) => !q.on)) empty();
      }
      g.more.fill(0); for (const q of list) { if (!q.on) continue; const r = q.x.getBoundingClientRect(), i = q.i * 4; g.more[i] = (r.left - 22 - W / 2) / m; g.more[i + 1] = (H / 2 - (r.top + r.height / 2)) / m; g.more[i + 2] = q.s; g.more[i + 3] = q.i * .137; q.x.style.setProperty('--s', q.s.toFixed(3)); const s = clamp(q.s / .8), c = q.x.children; for (let j = 0; j < c.length; j++) c[j].style.opacity = clamp((s - q.order[j] * .8) * 6 + .02).toFixed(2); }
    },
  };
  return api;
}
