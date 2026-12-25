import { createScene } from './scene.js';
import { glide } from './glide.js';
import { graph, run, kana, hub, map } from './demos.js';
import { toss, scarf } from './toss.js';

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
  'toss.heads': 'Toss {n}: heads', 'toss.tails': 'Toss {n}: tails', 'toss.again': 'Replay toss {n}',
  'toss.even': 'The HMAC gives {x}, an even number.', 'toss.odd': 'The HMAC gives {x}, an odd number.',
  'map.id': 'IDaaS platform', 'map.erp': 'ERP on Odoo', 'map.brand': 'Brand protection', 'map.engine': 'AI workflow platform', 'map.mkt': 'AI marketing platform',
  'end.copied': 'Copied', 'ui.menu': 'Menu', 'ui.pause': 'Pause motion',
};
$$('[data-t]').forEach((e) => { EN[e.dataset.t] = e.textContent; });
$$('[data-ta]').forEach((e) => { EN[e.dataset.ta] = e.getAttribute(e.tagName === 'IMG' ? 'alt' : 'aria-label'); });
let words = EN;
const t = (k) => words[k] ?? EN[k] ?? k;

const demos = { graph: graph(t, isStill), run: run(t, isStill), kana: kana(t, isStill), map: map(t), toss: toss(t, isStill, (x, y) => send({ burst: [x, y] })) };
const wind = scarf($('.ronin .scarf'), 'img/ronin-scarf.webp');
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
  demos.toss.retext();
  measure();
}
$('#lang').onclick = () => { const l = root.lang === 'vi' ? 'en' : 'vi'; store.set('lang', l); setLang(l); };

/* ---------- one clock for everything that moves: the glide, then the page, then the scene behind it ---------- */
const slots = [null, null, null];
let beat = 0;
const ask = (i) => (f) => { slots[i] = f; if (!beat) beat = requestAnimationFrame(tick); };
function tick(now) {
  beat = 0;
  for (let i = 0; i < 3; i++) {
    const f = slots[i];
    slots[i] = null;
    // the scene is drawn for where the page is in this very frame, never the one before
    if (f && i === 2) scene?.set({ y: scrollY });
    f?.(now);
  }
}

/* ---------- the scene: in step with the page beside a mouse, off the page's thread on touch screens ---------- */
const skyCanvas = $('#sky'), petalCanvas = $('#petals');
let scene = null;
const send = (msg) => scene?.set(msg);
function startScene() {
  const ready = (s) => { scene = s; send({ still: isStill(), size: metrics, y: scrollY, hidden: document.hidden }); };
  const here = () => ready(createScene(skyCanvas, petalCanvas, (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h }), ask(2)));
  if (!matchMedia('(pointer: coarse)').matches) return here();
  try {
    const probe = new OffscreenCanvas(1, 1).getContext('webgl');
    if (!probe || !skyCanvas.transferControlToOffscreen) return here();
    probe.getExtension('WEBGL_lose_context')?.loseContext();
    const w = new Worker(new URL('./worker.js', import.meta.url), { type: 'module' });
    let settled = false;
    const giveUp = () => { if (!settled) { settled = true; w.terminate(); here(); } };
    const timer = setTimeout(giveUp, 4000);
    w.onerror = giveUp;
    w.onmessage = () => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      const sky = skyCanvas.transferControlToOffscreen(), petals = petalCanvas.transferControlToOffscreen();
      w.postMessage({ sky, petals }, [sky, petals]);
      ready({ set: (msg) => w.postMessage(msg) });
    };
  } catch { here(); }
}

/* ---------- layout, measured once and only again when it changes ---------- */
const art = $('.art'), beast = $('.beast'), dawn = $('.dawn'), clv = $('.clv'), reel = $('.reel'), year = $('#year'), bar = $('.bar'), orbit = $('.orbit');
const rail = Object.assign(document.createElement('div'), { className: 'slider', innerHTML: '<i></i>' }), thumb = rail.firstChild;
rail.setAttribute('aria-hidden', 'true');
document.body.append(rail);
const fine = matchMedia('(hover: hover) and (pointer: fine)');
// where CSS can tie movement to the scroll itself, the browser keeps both in step without any script
const tied = CSS.supports('animation-timeline: view()');
let grip = 0, vw = 0, vh = 0, metrics = null, dawnTop = 0, dawnH = 1, clvTop = 0, clvH = 1, reelMax = 0, pageH = 1;
const ptr = { x: -999, y: -999, nx: .5, ny: .5 }, eased = { x: .5, y: .5 };

function measure() {
  const w = root.clientWidth, h = innerHeight;
  // phone address bars change the height on every flick: ignore those small steps
  if (w !== vw || Math.abs(h - vh) > 140) { vw = w; vh = h; }
  // the moon hangs behind the samurai, wherever the cliff has landed
  const ah = art.offsetHeight;
  const moon = { x: (art.offsetLeft + art.offsetWidth * .29) / vw, y: 1 - (art.offsetTop + ah * .488) / vh, r: ah * .253 / vh };
  const pin = vw >= 900 && vh >= 640 && !isStill();
  clv.classList.toggle('pinned', pin);
  if (!pin) { reel.style.transform = ''; year.textContent = '1850'; }
  const y = scrollY, top = (e) => e.getBoundingClientRect().top + y;
  dawnTop = top(dawn); dawnH = dawn.offsetHeight;
  clvTop = top(clv); clvH = clv.offsetHeight;
  reelMax = pin ? Math.max(0, reel.scrollWidth - vw) : 0;
  reel.style.setProperty('--pull', `${reelMax}px`);
  pageH = Math.max(1, root.scrollHeight - vh);
  grip = Math.max(48, innerHeight * innerHeight / root.scrollHeight);
  thumb.style.height = `${grip}px`;
  demos.graph.draw();
  demos.map.draw();
  metrics = { vw, vh, dpr: devicePixelRatio || 1, moon, dawnTop, dawnH, clvTop, clvH, pinned: reelMax > 0, pageH };
  send({ size: metrics });
  kick();
}

/* the page's own frames: only while something here has to move */
let last = 0, clock = 6, seenHub = false;
const kick = () => ask(1)(frame);
function frame(now) {
  const dt = Math.min(.05, Math.max(.001, (now - last) / 1000)), y = scrollY, still = isStill();
  last = now;
  let more = false;
  thumb.style.transform = `translate3d(0,${(clamp(y / (root.scrollHeight - innerHeight)) * (innerHeight - grip)).toFixed(1)}px,0)`;

  if (reelMax && y > clvTop - vh && y < clvTop + clvH) {
    const q = clamp((clamp((y - clvTop) / (clvH - vh)) - .04) / .9), yr = String(Math.round(1850 + q * 300));
    if (year.textContent !== yr) year.textContent = yr;
    if (!tied) reel.style.transform = `translate3d(${(-q * reelMax).toFixed(1)}px,0,0)`;
  }
  if (!tied) {
    const d = ease(clamp((y + vh - dawnTop - vh * .25) / (vh * .83)));
    orbit.style.transform = `scaleX(${(y / pageH).toFixed(4)})`;
    art.style.transform = still ? '' : `translate3d(0,${(Math.min(y, vh * 1.1) * .14).toFixed(1)}px,0)`;
    beast.style.transform = still ? '' : `translate3d(${((d - 1) * vw * .16).toFixed(1)}px,${((1 - d) * 60).toFixed(1)}px,0)`;
  }

  // tree and phoenix lean with the pointer, on whichever screen shows them
  const lean = y < vh * 1.1 ? art : y + vh > dawnTop ? beast : null;
  if (still) {
    eased.x = eased.y = ptr.nx = ptr.ny = .5;
    art.style.translate = beast.style.translate = '';
  } else if (lean) {
    const k = 1 - Math.exp(-dt * 3.4);
    eased.x += (ptr.nx - eased.x) * k;
    eased.y += (ptr.ny - eased.y) * k;
    lean.style.translate = `${((.5 - eased.x) * 18).toFixed(2)}px ${lean === art ? ((.5 - eased.y) * 8).toFixed(2) : 0}px`;
    more = Math.abs(ptr.nx - eased.x) + Math.abs(ptr.ny - eased.y) > .002;
  }

  if (!still && y < vh) { wind(now / 1000); more = true; }
  if (seenHub && !still) { clock += dt; ring.draw(clock); more = true; }
  if (more) kick();
}

addEventListener('scroll', () => { send({ y: scrollY }); kick(); }, { passive: true });
addEventListener('pointermove', (e) => {
  if (!fine.matches || e.pointerType === 'touch' || isStill()) return;
  const far = ptr.x < -900;
  const vx = far ? 0 : clamp(e.clientX - ptr.x, -60, 60) * 9, vy = far ? 0 : clamp(e.clientY - ptr.y, -60, 60) * 9;
  ptr.x = e.clientX; ptr.y = e.clientY; ptr.nx = e.clientX / vw; ptr.ny = e.clientY / vh;
  send({ ptr: { x: ptr.x, y: ptr.y, nx: ptr.nx, ny: ptr.ny, vx, vy } });
  kick();
}, { passive: true });
addEventListener('pointerdown', (e) => { if (!isStill() && !e.target.closest('a,button,.stage,.pin,.slider')) send({ burst: [e.clientX, e.clientY] }); }, { passive: true });
document.addEventListener('visibilitychange', () => send({ hidden: document.hidden }));
let locked = false;
const letGo = glide(() => locked || isStill() || bar.classList.contains('open'), ask(0));

/* ---------- the page's own scrollbar ----------
   With a live canvas behind the page, Chrome on Windows can freeze everything for a quarter of a second
   each time it has to repaint the native one. This one is only ever moved. */
rail.addEventListener('pointerdown', (e) => {
  if (e.button) return;
  e.preventDefault();
  letGo();
  const box = thumb.getBoundingClientRect(), far = root.scrollHeight - innerHeight;
  if (e.clientY < box.top || e.clientY > box.bottom) { scrollBy({ top: (e.clientY < box.top ? -1 : 1) * innerHeight * .9, behavior: isStill() ? 'auto' : 'smooth' }); return; }
  const hold = e.clientY - box.top;
  const move = (v) => scrollTo({ top: (v.clientY - hold) / (innerHeight - grip) * far, behavior: 'instant' });
  rail.setPointerCapture(e.pointerId);
  rail.classList.add('held');
  rail.addEventListener('pointermove', move);
  rail.addEventListener('lostpointercapture', () => { rail.removeEventListener('pointermove', move); rail.classList.remove('held'); }, { once: true });
});

/* ---------- header ---------- */
let mark = scrollY;
addEventListener('scroll', () => {
  const y = scrollY;
  bar.style.setProperty('--dark', clamp(y / 220).toFixed(3));   // darkens from the very first scroll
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
  letGo();
  send({ still: on });
  measure();
  ring.draw(clock);
}
motion.onclick = () => setStill(!isStill(), true);
matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', (e) => setStill(e.matches));

/* ---------- entrances and demos start when they come into view ---------- */
$$('.copy>*,.stage,.list li,.gigs article,.role>*,.pair article,.hello>*:not(h2),.also,.edu,.techs,.uses').forEach((e) => {
  e.classList.add('fade');
  e.style.setProperty('--w8', `${Math.min(5, [...e.parentElement.children].indexOf(e)) * .045}s`);
});
const seen = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); seen.unobserve(e.target); } }), { rootMargin: '0px 0px -2% 0px' });
$$('.fade,.rise,.feat,.bars').forEach((e) => seen.observe(e));
// each block gets its own layer a screen ahead, so nothing has to be painted in the middle of a scroll
const near = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { near.unobserve(e.target); if (!e.target.classList.contains('in')) e.target.classList.add('near'); } }), { rootMargin: '80% 0px' });
$$('.fade').forEach((e) => {
  near.observe(e);
  e.addEventListener('transitionend', (v) => { if (v.target === e && v.propertyName === 'transform') e.classList.remove('near'); });
});
// what leaves the screen, or the tab, stops there and starts over when it is seen again
const onStage = new Set();
document.addEventListener('visibilitychange', () => onStage.forEach((d) => (document.hidden ? d.stop() : d.play())));
const live = new IntersectionObserver((es) => es.forEach((e) => {
  const d = demos[e.target.id];
  if (d) { onStage[e.isIntersecting ? 'add' : 'delete'](d); e.isIntersecting && !document.hidden ? d.play() : d.stop(); }
  if (e.target.id === 'hub') { seenHub = e.isIntersecting; kick(); }
  else if (!d) e.target.classList.toggle('live', e.isIntersecting);
}), { threshold: .2 });
['graph', 'run', 'toss', 'kana', 'hub'].forEach((id) => live.observe($(`#${id}`)));
$$('.pair article').forEach((e) => live.observe(e));

/* ---------- small touches ---------- */
$$('.btn').forEach((b) => b.addEventListener('pointerenter', (e) => { const r = b.getBoundingClientRect(); b.style.setProperty('--bx', `${e.clientX - r.left}px`); b.style.setProperty('--by', `${e.clientY - r.top}px`); }));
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

// the samurai does not like to be poked
const poke = $('.poke');
const stage = () => import('./duel.js');
['pointerenter', 'focus', 'touchstart'].forEach((n) => poke.addEventListener(n, () => stage().then((d) => d.prepare()), { once: true, passive: true }));
poke.onclick = async () => {
  letGo();
  (await stage()).duel($('.ronin'), { isStill, scene: send, onLock: (on) => { locked = on; if (!on) kick(); } });
};

/* ---------- start ---------- */
motion.setAttribute('aria-pressed', String(isStill()));
measure();
startScene();
ring.draw(clock);
new ResizeObserver(measure).observe(document.body);
addEventListener('resize', measure);
document.fonts?.ready.then(measure);
// Chrome paints a moving picture again from its file every so often, and the whole page waits a quarter of a second for it.
// As a ready-made texture the art is only ever moved, never painted again.
async function toTexture(img) {
  try {
    if (!window.ImageBitmapRenderingContext) return;
    img.loading = 'eager';
    await img.decode();
    const bmp = await createImageBitmap(img), c = document.createElement('canvas');
    c.width = bmp.width; c.height = bmp.height;
    c.className = img.className;
    c.getContext('bitmaprenderer').transferFromImageBitmap(bmp);
    img.replaceWith(c);
  } catch { /* the picture itself stays */ }
}
// The first screen is shown once it is whole: a moon waxes with each piece that has arrived.
const chosen = store.get('lang') || (navigator.languages || [navigator.language]).map((l) => l.slice(0, 2).toLowerCase()).find((l) => l === 'vi' || l === 'en');
const face = (f, s) => document.fonts?.load(f, s);
const pieces = [
  ...$$('.art img').map(toTexture), wind.loaded,
  face('800 80px Shoulders', 'Bao'), face('800 80px Shoulders', 'ươảâ'), face('700 80px Zen', '楊君寶'),
  chosen === 'vi' ? setLang('vi') : null,
];
const veil = $('.load');
let arrived = 0;
pieces.forEach((p) => Promise.resolve(p).catch(() => {}).then(() => veil.style.setProperty('--p', (++arrived / pieces.length).toFixed(2))));
const start = () => {
  root.classList.remove('loading');
  $('.hero').classList.add('up');
  setTimeout(() => veil.remove(), 900);
};
// never held up by one slow file, nor when the visitor lands further down the page
Promise.race([Promise.allSettled(pieces), new Promise((r) => setTimeout(r, scrollY > innerHeight ? 600 : 5000))]).then(start);
window.__up = true;
addEventListener('load', () => $$('.beast img, .fig img').forEach(toTexture));
// bring pictures in and unpack them while nothing is happening, not in the middle of a scroll
addEventListener('load', async () => {
  const idle = () => new Promise((r) => (window.requestIdleCallback ? requestIdleCallback(r, { timeout: 1500 }) : setTimeout(r, 200)));
  for (const img of $$('img[loading=lazy]')) { await idle(); img.loading = 'eager'; await img.decode().catch(() => {}); }
});
