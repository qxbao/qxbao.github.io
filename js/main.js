import { createSky } from './sky.js';
import { createPetals } from './petals.js';
import { graph, run, kana, hub, map } from './demos.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (v) => v * v * (3 - 2 * v);
const store = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch { /* private window */ } } };
const isStill = () => root.classList.contains('still');

/* ---------- words: English lives in the page, Vietnamese in vi.js ---------- */
const EN = {
  'graph.some': 'Change {f}: run {n} of {all} tests.', 'graph.full': 'A change to go.mod can touch anything, so all 8 tests run.',
  'run.l1': '{a}: scope is 2 folders, 3 checks', 'run.l2': '{a}: written in its own worktree', 'run.l3': '{a}: 4 affected tests, 1 failed',
  'run.l4': '{a}: fixed from the review', 'run.l5': '{a}: 4 tests pass, evidence saved', 'run.l6': 'Done and committed',
  'id.one': 'one common spelling', 'id.many': 'several spellings, so rules decide',
  'map.id': 'Identity platform', 'map.erp': 'ERP on Odoo', 'map.brand': 'Brand protection', 'map.engine': 'AI workflow platform', 'map.mkt': 'AI marketing platform',
  'end.copied': 'Copied', 'ui.menu': 'Menu', 'ui.pause': 'Pause motion',
};
$$('[data-t]').forEach((e) => { EN[e.dataset.t] = e.textContent; });
$$('[data-ta]').forEach((e) => { EN[e.dataset.ta] = e.getAttribute(e.tagName === 'IMG' ? 'alt' : 'aria-label'); });
let words = EN;
const t = (k) => words[k] ?? EN[k] ?? k;

const demos = { graph: graph(t, isStill), run: run(t, isStill), kana: kana(t, isStill), map: map(t) };
const ring = hub($('#hub'));

async function setLang(lang) {
  words = lang === 'vi' ? { ...EN, ...(await import('./vi.js')).default } : EN;
  root.lang = lang;
  $$('[data-t]').forEach((e) => { e.textContent = t(e.dataset.t); });
  $$('[data-ta]').forEach((e) => e.setAttribute(e.tagName === 'IMG' ? 'alt' : 'aria-label', t(e.dataset.ta)));
  $('#lang').setAttribute('aria-label', lang === 'vi' ? 'Switch to English' : 'Đổi sang tiếng Việt');
  $('#motion').setAttribute('aria-label', t('ui.pause'));
  demos.map.label();
  demos.kana.show();
  demos.run.retext();
  measure();
}
$('#lang').onclick = () => { const l = root.lang === 'vi' ? 'en' : 'vi'; store.set('lang', l); setLang(l); };

/* ---------- the scene ---------- */
const skyCanvas = $('#sky');
const sky = createSky(skyCanvas, () => { dirty = true; });
const petals = createPetals($('#petals'));
const art = $('.art'), beast = $('.beast'), dawn = $('.dawn'), clv = $('.clv'), reel = $('.reel'), year = $('#year'), bar = $('.bar');
const fine = matchMedia('(hover: hover) and (pointer: fine)');
let vw = 0, vh = 0, quality = 1, moon = { x: .66, y: .6, r: .25 }, dawnTop = 0, dawnH = 1, clvTop = 0, clvH = 1, reelMax = 0, pageH = 1;
const ptr = { x: -999, y: -999, vx: 0, vy: 0, nx: .5, ny: .5 };
const eased = { mx: .5, my: .5 };

function sizeSky() {
  const cap = (vw < 760 ? 420000 : 1100000) * quality;
  const k = Math.min(Math.min(devicePixelRatio || 1, 1.5), Math.sqrt(cap / (vw * vh)));
  skyCanvas.width = Math.round(vw * k);
  skyCanvas.height = Math.round(vh * k);
}
function measure() {
  const w = root.clientWidth, h = innerHeight;
  // phone address bars change the height on every flick: ignore those small steps
  const real = w !== vw || Math.abs(h - vh) > 140;
  if (real) {
    vw = w; vh = h;
    petals.resize(vw, vh, Math.min(devicePixelRatio || 1, 2), isStill() ? 0 : vw < 760 ? 16 : 34);
    sizeSky();
  }
  const y = scrollY, a = art.offsetParent ? { l: art.offsetLeft, t: art.offsetTop, w: art.offsetWidth, h: art.offsetHeight } : null;
  if (a) {
    // the moon hangs behind the branches, wherever the tree has landed
    const small = vw < 760;
    moon = { x: (a.l + a.w * .40) / vw, y: 1 - (a.t + a.h * (small ? .2 : .335)) / vh, r: a.h * (small ? .33 : .295) / vh };
  }
  const pin = vw >= 900 && vh >= 640 && !isStill();
  clv.classList.toggle('pinned', pin);
  if (!pin) { reel.style.transform = ''; year.textContent = '1850'; }
  const top = (e) => e.getBoundingClientRect().top + y;
  dawnTop = top(dawn); dawnH = dawn.offsetHeight;
  clvTop = top(clv); clvH = clv.offsetHeight;
  reelMax = pin ? Math.max(0, reel.scrollWidth - vw) : 0;
  pageH = Math.max(1, root.scrollHeight - vh);
  demos.graph.draw();
  demos.map.draw();
  dirty = true;
}

/* one loop drives everything that moves with scroll, pointer or time */
let last = 0, lastY = scrollY, clock = 6, dirty = true, skyAt = 0, seenHub = false, slow = 0, rise = isStill() ? 1 : 0, raf = 0;
function frame(now) {
  raf = requestAnimationFrame(frame);
  const dt = Math.min(.05, (now - last) / 1000 || .016);
  last = now;
  const y = scrollY, dy = y - lastY, still = isStill();
  lastY = y;
  const moving = dy !== 0;
  if (still && !moving && !dirty) return;
  if (!still) clock += dt;

  eased.mx += (ptr.nx - eased.mx) * Math.min(1, dt * 3);
  eased.my += (ptr.ny - eased.my) * Math.min(1, dt * 3);
  if (still) eased.mx = eased.my = .5;
  if (rise < 1) rise = Math.min(1, rise + dt / 2.6);

  const s = y / vh, hero = ease(1 - clamp((s - .15) / .75));
  const d = ease(clamp((y + vh - dawnTop - vh * .25) / Math.min(dawnH, vh * 1.05)));
  root.style.setProperty('--p', (y / pageH).toFixed(4));

  if (s < 1.1) art.style.transform = still ? '' : `translate3d(${((.5 - eased.mx) * 18).toFixed(1)}px,${(y * .14 + (.5 - eased.my) * 8).toFixed(1)}px,0)`;
  if (d > 0 || moving) beast.style.transform = still ? '' : `translate3d(${((d - 1) * vw * .16 + (.5 - eased.mx) * 14).toFixed(1)}px,${((1 - d) * 60).toFixed(1)}px,0)`;

  if (reelMax) {
    const p = clamp((y - clvTop) / (clvH - vh)), q = clamp((p - .04) / .9);
    reel.style.transform = `translate3d(${(-q * reelMax).toFixed(1)}px,0,0)`;
    const yr = String(Math.round(1850 + q * 300));
    if (year.textContent !== yr) year.textContent = yr;
  }

  // in the quiet middle of the page the sky only needs a few frames a second
  const calm = hero < .01 && d < .01, covered = reelMax > 0 && y > clvTop && y < clvTop + clvH - vh;
  const need = dirty || moving || now - skyAt > (calm ? 90 : 30);
  if (sky && need && !covered) {
    skyAt = now;
    const up = 1 - (1 - rise) ** 3;
    sky.draw({ t: clock, mx: eased.mx, my: eased.my, p: y / pageH, hero, dawn: d, moonX: moon.x, moonY: moon.y - (1 - up) * .42 + s * .55, moonR: moon.r });
  }
  dirty = false;
  if (!still) {
    petals.step(dt, dy, ptr);
    petals.draw();
    if (seenHub) ring.draw(clock);
    ptr.vx *= .86; ptr.vy *= .86;
    // slow graphics: give up sharpness of the sky before smoothness of the page
    slow = slow * .95 + (dt > .024 ? 1 : 0) * .05;
    if (slow > .6 && quality > .5) { quality *= .7; slow = 0; sizeSky(); dirty = true; }
  }
}

addEventListener('pointermove', (e) => {
  if (!fine.matches || e.pointerType === 'touch') return;
  ptr.vx = clamp(e.clientX - ptr.x, -60, 60) * 9; ptr.vy = clamp(e.clientY - ptr.y, -60, 60) * 9;
  if (ptr.x < -900) ptr.vx = ptr.vy = 0;
  ptr.x = e.clientX; ptr.y = e.clientY; ptr.nx = e.clientX / vw; ptr.ny = e.clientY / vh;
}, { passive: true });
addEventListener('pointerdown', (e) => { if (!isStill() && !e.target.closest('a,button,.stage,.pin')) petals.burst(e.clientX, e.clientY); }, { passive: true });
document.addEventListener('visibilitychange', () => { cancelAnimationFrame(raf); if (!document.hidden) { last = performance.now(); raf = requestAnimationFrame(frame); } });

/* ---------- header ---------- */
let mark = scrollY;
addEventListener('scroll', () => {
  const y = scrollY;
  bar.classList.toggle('solid', y > vh * .6);
  if (Math.abs(y - mark) > 12) { bar.classList.toggle('away', y > mark && y > vh * .8 && !bar.classList.contains('open')); mark = y; }
}, { passive: true });
const menu = (open) => { bar.classList.toggle('open', open); $('#menu').setAttribute('aria-expanded', String(open)); document.body.style.overflow = open ? 'hidden' : ''; };
$('#menu').onclick = () => menu(!bar.classList.contains('open'));
$('#nav').onclick = (e) => { if (e.target.closest('a')) menu(false); };
addEventListener('keydown', (e) => { if (e.key === 'Escape' && bar.classList.contains('open')) { menu(false); $('#menu').focus(); } });
const here = new IntersectionObserver((es) => es.forEach((e) => { const a = $(`nav a[href="#${e.target.id}"]`); a?.classList.toggle('on', e.isIntersecting); }), { rootMargin: '-45% 0px -50%' });
$$('section[id]').forEach((s) => here.observe(s));

/* ---------- motion on or off ---------- */
const motion = $('#motion');
function setStill(on, save) {
  root.classList.toggle('still', on);
  motion.setAttribute('aria-pressed', String(on));
  if (save) store.set('still', on ? '1' : '0');
  vw = 0;
  measure();
  petals.draw();
  ring.draw(clock);
}
motion.onclick = () => setStill(!isStill(), true);
matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', (e) => setStill(e.matches));

/* ---------- entrances and demos start when they come into view ---------- */
$$('.copy>*,.stage,.list li,.gigs article,.role>*,.pair article,.hello>*:not(h2),.also,.edu,.techs,.uses').forEach((e) => {
  e.classList.add('fade');
  e.style.setProperty('--w8', `${Math.min(5, [...e.parentElement.children].indexOf(e)) * .07}s`);
});
const seen = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); seen.unobserve(e.target); } }), { threshold: .12, rootMargin: '0px 0px -6% 0px' });
$$('.fade,.rise,.feat,.bars').forEach((e) => seen.observe(e));
const live = new IntersectionObserver((es) => es.forEach((e) => {
  const d = demos[e.target.id];
  if (d) e.isIntersecting ? d.play() : d.stop();
  if (e.target.id === 'hub') seenHub = e.isIntersecting;
}), { threshold: .2 });
['graph', 'run', 'kana', 'hub'].forEach((id) => live.observe($(`#${id}`)));

/* ---------- small touches ---------- */
$$('.btn').forEach((b) => b.addEventListener('pointerenter', (e) => { const r = b.getBoundingClientRect(); b.style.setProperty('--bx', `${e.clientX - r.left}px`); b.style.setProperty('--by', `${e.clientY - r.top}px`); }));
const office = $('#office');
office.addEventListener('pointermove', (e) => {
  if (!fine.matches || isStill()) return;
  const r = office.getBoundingClientRect();
  office.style.setProperty('--ry', `${((e.clientX - r.left) / r.width - .5) * 7}deg`);
  office.style.setProperty('--rx', `${(.5 - (e.clientY - r.top) / r.height) * 5}deg`);
});
office.addEventListener('pointerleave', () => { office.style.removeProperty('--rx'); office.style.removeProperty('--ry'); });
const go = (d) => { const f = $('.reel figure').offsetWidth + 24; reel.scrollBy({ left: d * f, behavior: isStill() ? 'auto' : 'smooth' }); };
$$('.reel-nav button').forEach((b) => { b.onclick = () => go(+b.dataset.d); });
reel.addEventListener('keydown', (e) => {
  const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
  if (!d) return;
  e.preventDefault();
  if (reelMax) scrollBy({ top: d * (clvH - vh) / 5, behavior: 'smooth' }); else go(d);
});
$('#copy').onclick = async (e) => {
  try { await navigator.clipboard.writeText('dquanbao@gmail.com'); } catch { return getSelection().selectAllChildren($('.mail a')); }
  e.target.textContent = t('end.copied');
  setTimeout(() => { e.target.textContent = t('end.copy'); }, 1800);
};

/* ---------- start ---------- */
motion.setAttribute('aria-pressed', String(isStill()));
measure();
ring.draw(clock);
new ResizeObserver(measure).observe(document.body);
addEventListener('resize', measure);
document.fonts?.ready.then(measure);
const start = () => { $('.hero').classList.add('up'); window.__up = true; };
if (store.get('lang') === 'vi') setLang('vi').finally(start);
// the name should never appear half in a fallback face
else Promise.race([Promise.all([document.fonts?.load('80px Dela', 'Bao'), document.fonts?.load('80px Dela', 'ươảâ')]), new Promise((r) => setTimeout(r, 1200))]).then(start, start);
last = performance.now();
raf = requestAnimationFrame(frame);
