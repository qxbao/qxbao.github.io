// The second page: one way down. The scroll says how small we are, the ruler at the edge says it back, and whoever lives at that size gets a word in.
import { glide } from '../glide.js';
import { createShell } from '../shell.js';
import { filmed, power, setPower } from '../power.js';
import { membrane } from './membrane.js';
import { button, panes } from '../glass.js';
import { createChase } from './chase.js';
import hunt from './scenes/hunt.js';
import copyS from './scenes/copy.js';
import buildS from './scenes/build.js';
import nerve from './scenes/nerve.js';
import { createPain } from './pain.js';
import { createScribe } from './scribe.js';
import { createMaker, reading as decode } from './maker.js';
import { createClimb } from './climb.js';
import scratch, { SPAN, NEAR } from './scenes/scratch.js';
import { flat, gap } from './print.js';
import { GONE, BEAM } from './scenes/colour.js';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ease = (v) => v * v * (3 - 2 * v);
const store = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch { /* private window */ } } };
const isStill = () => root.classList.contains('still'), coarse = matchMedia('(pointer: coarse)').matches;
const S = { loose: 1, walk: -1, on: '', t: 6, mx: 0, my: 0, px: 0, py: 0, act: 0, strike: 0, tall: false, fresh: {} };
let audio = null; const sound = (k) => audio?.hit(k);
$$('.opts button').forEach(button);

/* ---------- words: English lives in the page and here, Vietnamese in vi.js ---------- */
const EN = {
  'title': document.title, 'who.scale': 'A dead skin cell', 'dead.1': 'I died about two weeks ago. I am still covering you.', 'dead.2': 'One of these days I will fall off and be the dust on your desk.', 'who.base': 'A living skin cell', 'dead.3': 'I am alive. I divide in two, and push my child up there to do the dying for you.',
  'who.white': 'White blood cell', 'hunt.0': 'I can’t see anything. Which way does it smell stronger?', 'hunt.near': 'Very close now.', 'hunt.1': 'One. I don’t hate it. I don’t know what hating is.', 'hunt.2': 'Two. I walk by pouring myself forward.', 'hunt.3': 'Three. I was born in the marrow of your bones. If I am lucky I get a few days.', 'hunt.4': 'I just saved you. I don’t know who you are.',
  'who.light': 'Light', 'colour.0': 'I have been with you since the skin. Down here I am getting too big.', 'colour.r': 'This is where red stops.', 'colour.g': 'Now green.', 'colour.b': 'Violet is the last of me. You go on alone.', 'who.beam': 'Electron beam', 'colour.e': 'I will take it from here. I see everything sharply, but I don’t know what a colour is.',
  'who.nerve': 'Nerve ending', 'nerve.0': 'I can’t feel pain. I pass things on.', 'nerve.1': 'One. Nobody has noticed.', 'nerve.2': 'Closer together now. Keep going.', 'nerve.3': 'There. Up in the dark somebody just said a word.',
  'who.red': 'Red blood cell', 'blood.0': 'I threw out my nucleus, to make room for what I carry.', 'blood.1': 'Once round you takes me about a minute. I will do that for four months.', 'who.mito': 'Mitochondrion', 'mito.0': 'I still have my own DNA. I never handed it in.', 'mito.1': 'Your warmth is what I spill while I work.',
  'who.gate': 'Pore', 'gate.0': 'I don’t ask what you are. I ask how big.', 'who.scribe': 'The enzyme', 'copy.0': 'I copy. I don’t read.', 'copy.bad': 'Wrong. It has gone past now.', 'copy.half': 'Halfway.', 'copy.9': 'I have never seen what any of it is for.',
  'copy.e0': 'Not one mistake.', 'copy.e1': 'One mistake.', 'copy.en': '{n} mistakes.', 'copy.f0': 'It is usually like this. That is the strange part.', 'copy.f1': 'It stays in the DNA now. Mostly that does no harm. Sometimes an illness starts there.', 'copy.fn': 'They stay in the DNA now. Mostly that does no harm. Sometimes an illness starts there.',
  'who.build': 'Ribosome', 'build.0': 'Hand me the letters. I join.', 'build.no': 'That doesn’t fit. I won’t take it.', 'build.odd': 'It fits, so I join it. Whether it is right I couldn’t say.', 'build.stop': 'These three mean the end. I let go here.', 'build.9': 'Done. Where it goes from here is its own affair.',
  'build.e0': 'All four links, as they were meant.', 'build.f0': 'Nearly every cell of yours does this millions of times a second.', 'build.e1': 'A wrong letter, and the right link all the same.', 'build.f1': 'Several words of three letters mean the same link. This time your mistake does no harm.', 'build.e2': 'You chose right every time, and it is still wrong.', 'build.f2': 'The letter you miscopied asks for another link. From now on every protein made from this copy is wrong in the same place.', 'build.e3': 'It breaks off half way.', 'build.f3': 'The letter you miscopied turned these three into a full stop. The protein is left unfinished, and mostly that means useless.',
  'who.fold': 'Protein', 'fold.short': 'This. Because of a wrong letter, a piece of me is missing.', 'fold.0': 'No. No. No.', 'fold.1': 'This.', 'fold.bad': 'This. One link of me is the wrong one.',
  'who.virus': 'Virus', 'virus.0': 'This is the place.', 'virus.1': 'I carry one thread of DNA. It says how to make me.', 'virus.2': 'It read, and then it made. Now there are many of us.',
  'who.herd': 'The green ones', 'herd.0': 'Is there anything sweet around here?', 'herd.1': 'They eat so fast.', 'herd.2': 'There is not much left for us.', 'herd.3': 'We are about as many as you are. You just take up more room.',
  'who.breed': 'Bacteria', 'breed.0': 'There is plenty of room here.', 'breed.p1': 'It burns.', 'breed.p2': 'That one we don’t know yet.', 'breed.p3': 'Nearly all of us.', 'breed.p4': 'A few are enough.', 'breed.1': 'Those who are left have children too.', 'breed.2': 'You kill the weak. Thank you.', 'breed.3': 'None of us decided to be like this.', 'breed.4': 'What else have you got?', 'breed.5': 'Nothing left? We are staying, then.', 'breed.wait': 'Wait. There are too few of us.',
  'who.carry': 'The carrier', 'carry.0': 'I never ask what is in the bag. I only see to it that I go the right way.', 'carry.1': 'It takes us days to reach your toes. If all of us stop, the nerve dies there first.',
  'who.egg': 'A cell', 'egg.0': 'So far I am all there is of you.', 'egg.1': 'The eight of us are alike. Any of us could still become you.', 'egg.2': 'One side of me touches nothing. Then I am to be the placenta.', 'egg.3': 'I was stuck in the middle. Then I am to be you.', 'egg.end2': 'Of thirty-two cells, {n} ended up in the middle, and they are the ones that become you. The outer ones go to make the placenta. They feed you until the day you are born, and on that day they are thrown away.',
  'who.herdb': 'The violet ones', 'herd.f0': 'This is tough. We are the only ones who can cut it.', 'herd.f1': 'Something is falling off it.', 'herd.f2': 'Without them we would be starving.',
  'who.net': 'Nerve cell', 'net.0': 'Call loud enough and I’ll pass it on.', 'net.1': 'Only one of you? I’ll have forgotten in a second.', 'net.2': 'They are calling from every side.', 'net.3': 'Everybody is calling everybody. What it is about, you would have to tell me.',
  'who.beat': 'Heart cell', 'beat.0': 'I beat when I feel like it.', 'beat.1': 'Somebody next to me is beating too. I’ll try to follow.', 'beat.2': 'I can’t tell any more which beat is mine.',
  'who.mend': 'A skin cell', 'mend.0': 'I can’t feel anybody next to me. I will go and look.', 'mend.1': 'I can feel somebody over there.', 'mend.2': 'There you are. I’ll stop here.',
  'born': 'Life starts here?', 'born.y': 'Marked. Move it here?', 'born.at': 'Marked: life starts here',
  'mark.self': 'You put the start of life at {m}, where a skin closes by itself. Nothing in it eats yet, or grows, or has children.', 'mark.virus': 'You put the start of life at {m}, at the virus. It multiplies, but only with somebody else’s machinery. This is the very place scientists argue about.', 'mark.herd': 'You put the start of life at {m}, with the first thing that looks for food and splits in two. Many biologists would nod.', 'mark.breed': 'You put the start of life at {m}, where some die and those who come after are different for it. But a mule can hardly ever have young, and it is alive.', 'mark.rules': 'You put the start of life at {m}, where patterns draw themselves. It moves, and there is nothing it needs.', 'mark.egg': 'You put the start of life at {m}, where one cell sets out to become you. But before that the egg was already a living cell of your mother’s.', 'mark.net': 'You put the start of life at {m}, where calls run through a crowd of nerve cells. Whatever thinks is alive, certainly. But the tree outside has never had a thought, and it is alive as well.', 'mark.beat': 'You put the start of life at {m}, where cells find a beat in common. Many people take the heartbeat as the mark, for the beginning and for the end.', 'mark.mend': 'You put the start of life at {m}, where cells look for each other. Each of them was alive already.', 'mark.none': 'You never marked where life starts. Nobody has yet found a place that everyone agrees on.',
  'wrong.1': 'The letter you got wrong is still in there somewhere.', 'wrong.n': 'The {n} letters you got wrong are still in there somewhere.',
  'ui.pause': 'Pause motion', 'ui.sound': 'Sound', 'nogl': 'This machine can’t draw the pictures, so for now there are only words here.',
};
$$('[data-t]').forEach((e) => { EN[e.dataset.t] = e.textContent; });
let words = EN; const t = (k) => words[k] ?? EN[k] ?? k;
function split(e) { e.replaceChildren(...e.textContent.split(' ').flatMap((w, i) => { const s = document.createElement('span'); s.className = 'wd'; s.textContent = w; s.style.cssText = `--i:${i};--dx:${((i * 37) % 60) - 30}px;--dr:${((i * 53) % 14) - 7}deg`; return i ? [' ', s] : [s]; })); }
async function setLang(lang) {
  words = lang === 'vi' ? { ...EN, ...(await import('./vi.js')).default } : EN; root.lang = lang; document.title = t('title');
  $$('[data-t]').forEach((e) => { e.textContent = t(e.dataset.t); }); $$('[data-ta]').forEach((e) => e.setAttribute('aria-label', t(e.dataset.ta))); $$('.ask h2').forEach(split);
  $('#lang').setAttribute('aria-label', lang === 'vi' ? 'Switch to English' : 'Đổi sang tiếng Việt'); says.forEach((v) => v.retext()); copied(); built(); grown(); recall(); ruler(); measure();
}
$('#lang').onclick = () => { const l = root.lang === 'vi' ? 'en' : 'vi'; store.set('lang', l); setLang(l); };

/* ---------- sizes, said the way a person would ---------- */
const UNIT = [[1e-2, 'cm'], [1e-3, 'mm'], [1e-6, 'µm'], [1e-9, 'nm']];
function said(m) { const [u, n] = UNIT.find(([k]) => m >= k * .0999 * (k === 1e-2 ? 9.99 : k === 1e-9 ? .01 : 9.99)) || UNIT[3], v = m / u; const s = v >= 100 ? Math.round(v / 10) * 10 : v >= 10 ? Math.round(v) : v.toFixed(1).replace(/\.0$/, ''); return `${String(s).replace('.', root.lang === 'vi' ? ',' : '.')} ${n}`; }
let chosen_ = null; const dot = document.createElement('i'); dot.className = 'life'; dot.hidden = true;
const TOP = -1, LOW = -10, scale = $('#scale'), needle = document.createElement('i'), reading = document.createElement('b'); let along = () => 0, marks = [];
function ruler() {
  const h = innerHeight, a = 96, b = h - 40; along = (m) => a + (Math.log10(m) - TOP) / (LOW - TOP) * (b - a);
  let s = ''; for (let d = TOP; d >= LOW; d--) { const y = along(10 ** d); s += `<line class="t T" x1="100%" x2="100%" y1="${y}" y2="${y}" transform="translate(-26 0)" style="--l:26px"/>`; }
  const W = scale.clientWidth || 92, line = (y, l, c) => `<line class="t ${c}" x1="${W - l}" x2="${W}" y1="${y.toFixed(1)}" y2="${y.toFixed(1)}"/>`; s = '';
  for (let d = TOP; d >= LOW; d--) { const y = along(10 ** d); s += line(y, 22, 'T') + `<text x="${W - 30}" y="${(y + 5).toFixed(1)}">${said(10 ** d)}</text>`; if (d > LOW) for (let k = 2; k < 10; k++) s += line(along(k * 10 ** (d - 1)), k === 5 ? 13 : 8, ''); }
  scale.innerHTML = `<svg>${s}</svg>`; scale.append(needle, reading, dot); if (chosen_) dot.style.top = `${along(chosen_.m)}px`; marks = [...scale.querySelectorAll('text')].map((e) => [e, +e.getAttribute('y') - 5, 1]);
}

/* ---------- where every scene begins and ends ---------- */
const scenes = $$('.scene').map((el) => ({ el, id: el.dataset.scene, size: el.dataset.size.split(',').map((k) => { const [q, m] = k.split(':'); return [+q, Math.log10(+m)]; }), a: 0, b: 1 }));
const asks = $$('.ask').map((el) => ({ el, top: 0, h: 1 })), hushed = $$('[data-calm]').map((el) => ({ el, k: +el.dataset.calm || 1, on: 0 }));
const bar = $('.bar'), lvh = $('#tall'), HALF = .65; let vw = 0, vh = 0, held = [];
const top = (e) => e.getBoundingClientRect().top + scrollY;
function measure() {
  for (const e of held) e.style.cssText = ''; held = []; vw = root.clientWidth; vh = lvh.offsetHeight || innerHeight; S.tall = vh > vw * 1.05;
  scenes.forEach((s, i) => { const y = top(s.el); s.top = y; s.a = i ? y - vh : 0; if (i) scenes[i - 1].b = s.a; s.last = $('.run', s.el); }); scenes.at(-1).b = Math.max(1, root.scrollHeight - vh);
  asks.forEach((a) => { const p = a.el.parentElement; a.top = top(p); a.h = p.offsetHeight; }); ruler(); wake();
}
// the last scene is over when its words are; what follows it is only a floor to stand on
const within = (s, y) => clamp((y - s.a) / Math.max(1, (s === scenes.at(-1) ? s.top + s.last.offsetHeight - vh * .6 : s.b) - s.a));
const sizeOf = (s, q) => { const k = s.size; let i = 1; while (i < k.length - 1 && q > k[i][0]) i++; const [a, x] = k[i - 1], [b, y] = k[i]; return x + (y - x) * clamp((q - a) / (b - a)); };

/* ---------- whoever lives here ---------- */
const says = $$('.say').map((el, seed) => {
  const name = $('.name', el), said_ = $('.said', el), all = document.createElement('span'), a = document.createElement('span'), b = document.createElement('span'); all.className = 'hear'; b.className = 'unsaid'; a.ariaHidden = b.ariaHidden = 'true'; said_.append(all, a, b); el.querySelector('.said').setAttribute('role', 'status');
  const breathe = membrane(el, seed * 2.1); let age = 0;
  let line = null, n = 0, wait = 0; const paint = () => { const s = t(line[0]); a.textContent = s.slice(0, Math.floor(n)); b.textContent = s.slice(Math.floor(n)); };
  const v = { el, id: el.dataset.at, say(key, who) { if (line?.[0] === key) return; line = key ? [key, who] : null; el.classList.toggle('on', !!key); if (!key) return; name.textContent = t(`who.${who}`); all.textContent = t(key); n = isStill() ? 999 : t(key).indexOf(' ') + 1; wait = .22; paint(); wake(); },
    step(dt) { if (!line) return; if (dt) breathe(age += dt); const s = t(line[0]); if (n >= s.length || !dt) return; wait -= dt; if (wait > 0) return; n = Math.min(s.length, n + dt * 44); if (/[.?!,]/.test(s[Math.floor(n) - 1] || '')) wait = .16; paint(); },
    retext() { if (!line) return; name.textContent = t(`who.${line[1]}`); all.textContent = t(line[0]); n = 999; paint(); } };
  return v;
}), voice = Object.fromEntries(says.map((v) => [v.id, v]));
// what is said depends on how far down we are, except in the hunt, where it depends on the hunt
const LINES = { blood: [[.24, null], [.48, 'blood.0', 'red'], [.80, 'blood.1', 'red'], [2, null]], mito: [[.30, null], [.52, 'mito.0', 'mito'], [.74, 'mito.1', 'mito'], [2, null]], carry: [[.24, null], [.50, 'carry.0', 'carry'], [.82, 'carry.1', 'carry'], [2, null]], gate: [[.26, null], [.52, 'gate.0', 'gate'], [2, null]], fold: [[.24, null], [.62, 'fold.0', 'fold'], [.74, null], [.94, 'fold.1', 'fold'], [2, null]],
  dead: [[.20, null], [.34, 'dead.1', 'scale'], [.46, 'dead.2', 'scale'], [.52, null], [.76, 'dead.3', 'base'], [2, null]], colour: [[.13, null], [GONE.r[0] + .02, 'colour.0', 'light'], [GONE.g[0] + .02, 'colour.r', 'light'], [GONE.b[0] - .01, 'colour.g', 'light'], [BEAM[0], 'colour.b', 'light'], [.70, null], [.95, 'colour.e', 'beam'], [2, null]] };

/* ---------- the scratch ---------- */
const cut = S.cut = { at: [.1, 0], k: 0, len: 0, feed: new Float32Array(32), auto: 0 }, stageA = $('#scratch'); let last_ = null, tore = 0;
const sub = (a, b) => a.map((x, i) => x - b[i]), cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = (a) => { const l = Math.hypot(...a) || 1; return a.map((x) => x / l); };
const lens = (sc, p) => { const c = sc.cam(p, S), f = unit(sub(c.ta, c.ro)), r = unit(cross(c.up || [0, 1, 0], f)), u = cross(f, r), cs = Math.cos(c.roll), sn = Math.sin(c.roll); return { c, f, R: r.map((v, i) => v * cs + u[i] * sn), U: u.map((v, i) => v * cs - r[i] * sn) }; };
function ray(sc, x, y, p) { const { c, f, R, U } = lens(sc, p), m = Math.min(vw, vh), a = (x - .5) * vw / m, b = (y - .5) * vh / m; return [c, R.map((v, i) => v * a + U[i] * b + f[i] * c.f)]; }
function touch(x, y, p) { // from the screen to the skin
  const [c, d] = ray(scratch, x, y, p);
  const e = unit(d); let k = 0, g = 1, q = c.ro; for (let i = 0; i < 60 && g > .004 && k < 40; i++) { q = c.ro.map((v, j) => v + e[j] * k); g = gap(q); k += g; } if (g > .02) return null; q = flat(q); return Math.max(Math.abs(q[0]), Math.abs(q[1])) < SPAN * .9 ? q : null;
}
let queue = [];
function drag(q, hard = .95, wide = 1) { // it starts as a hair and opens as the hand goes on
  if (last_ && q) { const l = Math.hypot(q[0] - last_[0], q[1] - last_[1]); if (l < .006) return; { const w = .25 + .75 * Math.min(1, cut.len / .26); queue.push([...last_, ...q, hard * (.4 + .6 * w), .027 * w * wide]); } cut.len += l; cut.path = [...(cut.path || []), q]; if (now_ - tore > 90) { tore = now_; sound('tear'); } }
  last_ = q; if (cut.len > .55 && stageA.dataset.state === 'wait') { stageA.dataset.state = 'told'; const m = cut.path[cut.path.length >> 1]; cut.at = [m[0], m[1]]; }
}
const LINE = (k) => [-1.02 + 1.95 * k, -.88 + 1.42 * k + .025 * Math.sin(k * 7)];
function autoCut() { if (cut.auto || cut.len > .55) return; cut.auto = .001; last_ = null; if (isStill()) { for (let i = 0; i <= 24; i++) drag(LINE(i / 24)); cut.auto = 2; } wake(); }
$('#scratch .btn').onclick = () => { sound('choose'); autoCut(); };
function bleed(dt, p) {
  if (cut.auto > 0 && cut.auto < 1) { cut.auto = Math.min(1, cut.auto + dt / 1.5); { const e = ease(cut.auto), w = clamp((1 - e) / .28); drag(LINE(e), .45 + .5 * w, .2 + .8 * w); } if (cut.auto >= 1) last_ = null; }
  stageA.classList.toggle('near', p > NEAR[0] - .05); stageA.classList.toggle('far', p < .05); if (p > NEAR[1] && cut.len < .55) autoCut();                                                    // whoever just scrolls gets a scratch all the same
  cut.k += ((cut.len > .55 ? 1 : 0) - cut.k) * (1 - Math.exp(-dt * 2)); const f = cut.feed; const q = queue.shift(); while (queue.length > 40) queue.shift(); f[4] = 0; f[6] = 1; if (q) { f.set(q.slice(0, 4), 0); f[4] = q[4]; f[5] = q[5]; }
}

/* ---------- the hunt ---------- */
const stageB = $('#hunt'); let said4 = 0; const chase = createChase({ S, sound, on: { close: () => voice.hunt.say('hunt.near', 'white'), caught: (n) => voice.hunt.say(`hunt.${n}`, 'white'), done: () => { stageB.dataset.state = 'told'; voice.hunt.say('hunt.4', 'white'); } } });
const lead = () => { stageB.dataset.state = 'play'; chase.start(); letGo(); sound('choose'); voice.hunt.say('hunt.0', 'white'); wake(); };
$$('#hunt .btn').forEach((b) => { b.onclick = lead; });
const here = (id) => scenes[current]?.id === id;

/* ---------- the nerves ---------- */
const stageN = $('#nerve'), pain = createPain({ S, sound, on: { first: () => voice.nerve.say('nerve.1', 'nerve'), half: () => voice.nerve.say('nerve.2', 'nerve'), done: () => { voice.nerve.say('nerve.3', 'nerve'); setTimeout(() => { stageN.dataset.state = 'told'; }, 1500); } } }); let brushed = -1;
$$('#nerve .btn').forEach((b) => { b.onclick = () => { const by = stageN.dataset.state === 'wait'; stageN.dataset.state = 'play'; pain.start(); letGo(); sound('choose'); voice.nerve.say('nerve.0', 'nerve'); if (isStill()) pain.help(); else if (by && !coarse) brushed = -1; wake(); }; });
// the ending nearest to the hand, if there is one within reach
function brush(x, y, far) {
  const { c, f, R, U } = lens(nerve, within(scenes[current], sy)), m = Math.min(vw, vh), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; let best = -1, d = far; const close = [];
  pain.ends.forEach((e, i) => { const q = sub([e[1], e[2], e[3]], c.ro), z = dot(q, f); if (z < .6) return; const l = Math.hypot(vw / 2 + dot(q, R) / z * c.f * m - x * vw, vh / 2 + dot(q, U) / z * c.f * m - y * vh); if (l < 190) close.push([l, e]); if (l < d) { d = l; best = i; } });
  S.pain.near.fill(0); close.sort((a, b) => a[0] - b[0]).slice(0, 6).forEach(([l, e], i) => S.pain.near.set([e[1], e[2], e[3], (1 - l / 190) ** .7], i * 4));
  if (best >= 0 && best !== brushed) { brushed = best; pain.fire(best); } else if (best < 0) brushed = -1; wake();
}

/* ---------- the copying ---------- */
const stageC = $('#copy'), pick = $('#copy .pick'), letter = $('#letter'); let lost = null;
const scribe = createScribe({ S, sound, on: { next: () => { S.scribe.odd = S.scribe.short = false; letter.textContent = scribe.asks; letter.classList.remove('new'); void letter.offsetWidth; letter.classList.add('new'); }, done: (n) => { lost = n; const r = decode(S.scribe.page); S.scribe.odd = r.odd; S.scribe.short = r.cut; copied(); recall(); setTimeout(() => { if (stageC.dataset.state === 'play') { stageC.dataset.state = 'told'; voice.copy.say('copy.9', 'scribe'); } }, 700); } } });
function copied() { if (lost == null) return; const k = lost > 1 ? 'n' : lost; $('#copied').textContent = t(`copy.e${k}`).replace('{n}', lost); $('#copied2').textContent = t(`copy.f${k}`); }
$$('#copy .btn').forEach((b) => { b.onclick = () => { stageC.dataset.state = 'play'; scribe.start(); letGo(); sound('choose'); voice.copy.say('copy.0', 'scribe'); wake(); }; });
const take = (k) => { const w = scribe.wrong, l = scribe.left; scribe.pick(k); if (scribe.wrong > w) voice.copy.say('copy.bad', 'scribe'); else if (l !== scribe.left && scribe.left === 6) voice.copy.say('copy.half', 'scribe'); wake(); };
$$('#copy .four button').forEach((b) => { b.onclick = () => { if (!scribe.playing) return; fly(b); take(b.dataset.k); }; });
// the chosen letter goes to its place on the strand
function fly(b) { if (isStill()) return; const r = b.getBoundingClientRect(), g = document.createElement('span'), to = letter.getBoundingClientRect(); g.className = 'fly'; g.textContent = b.dataset.k; g.style.cssText = `left:${r.left + r.width / 2}px;top:${r.top + r.height / 2}px`; document.body.append(g); g.animate([{ transform: 'translate(-50%,-50%)', opacity: 1 }, { transform: `translate(calc(-50% + ${to.left + to.width / 2 - r.left - r.width / 2}px),calc(-50% + ${to.top + to.height * 1.0 - r.top - r.height / 2}px)) scale(1.5)`, opacity: 0 }], { duration: 420, easing: 'cubic-bezier(.3,0,.2,1)' }).onfinish = () => g.remove(); } addEventListener('keydown', (e) => { const k = e.key.toUpperCase(); if (scribe.playing && here('copy') && !e.ctrlKey && !e.metaKey && !e.altKey && /^[ATGC]$/.test(k)) { e.preventDefault(); take(k); } });
/* ---------- the workshop ---------- */
const stageW = $('#build'), pickW = $('#build .pick'), trio = $$('#build .now b'), carry = $('#build .four'), carriers = $$('button', carry); let built_ = null;
const maker = createMaker({ S, sound, on: {
  word(w, choices) { trio.forEach((b, i) => { b.textContent = maker.letters(w)[i]; b.classList.toggle('bad', w.bad[i]); b.classList.remove('new'); void b.offsetWidth; b.classList.add('new'); }); carriers.forEach((b, i) => { b.hidden = !choices.length; b.classList.remove('no'); b.replaceChildren(...(choices[i] || []).map((c) => { const s = document.createElement('span'); s.textContent = c; return s; })); b.ariaLabel = (choices[i] || []).join(' '); }); delete carry.dataset.off; if (w.stop) voice.build.say('build.stop', 'build'); },
  pick(ok) { if (ok) carry.dataset.off = ''; else voice.build.say('build.no', 'build'); }, made(w) { voice.build.say(w.odd ? 'build.odd' : null, 'build'); trio.forEach((b) => { b.textContent = ''; }); },
  done(text, cut) { built_ = cut ? 3 : text.odd ? 2 : text.wrong ? 1 : 0; built(); voice.build.say('build.9', 'build'); setTimeout(() => { if (stageW.dataset.state === 'play') stageW.dataset.state = 'told'; }, 900); } } });
function built() { if (built_ == null) return; $('#built').textContent = t(`build.e${built_}`); $('#built2').textContent = t(`build.f${built_}`); }
$$('#build .opts .btn').forEach((b) => { b.onclick = () => { stageW.dataset.state = 'play'; trio.forEach((l) => { l.textContent = ''; }); carriers.forEach((l) => { l.hidden = true; }); maker.start(S.scribe.page?.length === 12 ? S.scribe.page : null); letGo(); sound('choose'); voice.build.say('build.0', 'build'); wake(); }; });
const hire = (i) => { maker.pick(i); if (!carry.dataset.off && 'off' in carry.dataset === false) carriers[i].classList.add('no'); wake(); }; carriers.forEach((b, i) => { b.onclick = () => hire(i); }); addEventListener('keydown', (e) => { if (maker.waiting && here('build') && /^[123]$/.test(e.key) && !e.ctrlKey && !e.metaKey && !e.altKey) hire(+e.key - 1); });
// where on the screen a place in a scene is
function pin(el, sc, at, q) { const { c, f, R, U } = lens(sc, q), v = sub(at, c.ro), d3 = (a) => v[0] * a[0] + v[1] * a[1] + v[2] * a[2], z = d3(f), m = Math.min(vw, vh); el.style.setProperty('--x', `${(vw / 2 + d3(R) / z * c.f * m).toFixed(1)}px`); el.style.setProperty('--y', `${(vh / 2 - d3(U) / z * c.f * m).toFixed(1)}px`); }
/* ---------- the way up, and the mark on the ruler ---------- */
function grown() { $('#egg-end2').textContent = t('egg.end2').replace('{n}', S.egg?.inside || 9); }
const climb = createClimb({ grown, S, sound, ray, wake: () => wake(), still: isStill, letGo: () => letGo(), say: (id, key, who) => voice[id].say(key, who) }), born = $('#born'); let size_ = 0;
born.onclick = () => { chosen_ = { m: size_, id: scenes[current].id }; dot.hidden = false; dot.style.top = `${along(size_)}px`; sound('mark'); recall(); wake(); };
function recall() { $('#mark-is').textContent = t(`mark.${chosen_?.id || 'none'}`).replace('{m}', chosen_ ? said(chosen_.m) : ''); const w = $('#wrong-is'); w.hidden = !lost; if (lost) w.textContent = t(lost > 1 ? 'wrong.n' : 'wrong.1').replace('{n}', lost); }
function birth(id, ny, m) { const on = climb.has(id), k = !chosen_ ? 'born' : Math.abs(Math.log10(chosen_.m / m)) < .06 ? 'born.at' : 'born.y'; size_ = m; if (born.hidden === on) born.hidden = !on; if (!on) return; const s = born.firstChild; if (s.textContent !== t(k)) s.textContent = t(k); born.style.transform = `translate3d(0,${(ny + 12).toFixed(1)}px,0)`; }
const held_ = new Set(); for (const k of ['keydown', 'keyup']) addEventListener(k, (e) => { if (!/^Arrow/.test(e.key) || !chase.playing || !here('hunt')) { if (held_.size) { held_.clear(); chase.keys(0, 0); } return; } e.preventDefault(); held_[k === 'keydown' ? 'add' : 'delete'](e.key); chase.keys(held_.has('ArrowRight') - held_.has('ArrowLeft'), held_.has('ArrowUp') - held_.has('ArrowDown')); });

/* ---------- the passage between two sizes: the words are flown through, and the ruler counts down ---------- */
function hold(e, move, k, at, o) { const s = e.style; if (!held.includes(e)) { held.push(e); s.willChange = 'transform,opacity'; } s.transformOrigin = `50% ${at.toFixed(1)}px`; s.transform = `translate3d(0,${move.toFixed(1)}px,0) scale(${k.toFixed(4)})`; s.opacity = o.toFixed(3); s.visibility = o < .01 ? 'hidden' : ''; }
function pass(n, y, still) {
  const now = new Set(), in_ = scenes[n];
  if (!still) for (const [s, coming] of [[in_, true], [scenes[n - 1], false], [scenes[n + 1], true], [in_, false]]) {
    if (!s) continue; const e = s.last;
    if (coming) { const d = (s.top - y) / vh; if (s === scenes[0] || d <= 0 || d > 1) continue; now.add(e); hold(e, -d * vh, 1 - .16 * ease(clamp(d * 1.8)), vh * .5, 1 - ease(clamp(d * 2))); }
    else { const h = s.el.offsetHeight, d = (y - (s.top + h - vh)) / vh; if (s === scenes.at(-1) || d <= 0 || d > 1.8) continue; now.add(e); const q = clamp(d / .6); hold(e, Math.min(d, .75) * vh, 1 + .5 * q * q, e.offsetHeight - vh * .5, 1 - ease(clamp(q * 1.15))); }
  }
  held = held.filter((e) => { if (now.has(e)) return true; e.style.cssText = ''; return false; });
}

/* ---------- one clock ---------- */
const canvas = $('#world'), calm = new Float32Array(16), hush = new Float32Array(4), ptr = { x: 0, y: 0, lx: null, ly: null, down: false };
let was_ = null, reel = null, engine = null, tint, beat = 0, glideStep = null, last = 0, now_ = 0, sy = scrollY, vel = 0, current = null, joined = false, dead = false;
const wake = () => { if (!beat) beat = requestAnimationFrame(tick); }, ask = (f) => { glideStep = f; wake(); };
function tick(now) {
  beat = 0; const gap = now - last, dt = clamp(gap / 1000, .001, .05); last = now_ = now; const g = glideStep; glideStep = null; g?.(now);
  const y = scrollY, still = isStill(), jump = Math.abs(y - sy) > vh * 2.5 || still, before = sy; sy = jump ? y : sy + (y - sy) * (1 - Math.exp(-dt * (joined ? 5.5 : 13))); if (Math.abs(sy - y) < .3) sy = y;
  vel += ((jump ? 0 : clamp(Math.abs(sy - before) / dt / (vh * 5))) - vel) * (1 - Math.exp(-dt * 9));
  for (const a of asks) { if (y < a.top - vh || y > a.top + a.h) continue; const q = (y - a.top) / Math.max(1, a.h - vh); a.el.classList.toggle('in', q > .04 && q < .97); a.el.style.setProperty('--o', clamp((1 - q) * 6).toFixed(3)); }
  let i = scenes.findIndex((s) => sy < s.b); if (i < 0) i = scenes.length - 1; const half = vh * HALF; let a = scenes[i], b = null, x = 0;
  if (i < scenes.length - 1 && sy > a.b - half) { b = scenes[i + 1]; x = .5 + (sy - a.b) / half * .5; } else if (i > 0 && sy < a.a + half) { b = a; a = scenes[i - 1]; x = .5 + (sy - b.a) / half * .5; }
  joined = !!b; const X = b ? ease(clamp(x)) : 0, me = scenes[i], pa = within(a, sy), pb = b ? within(b, sy) : 0, p = b === me ? pb : pa;
  pass(b ? scenes.indexOf(b) : i, y, still);
  const size = 10 ** (b ? sizeOf(a, pa) * (1 - X) + sizeOf(b, pb) * X : sizeOf(a, pa)), text = said(size); reading.textContent = text; const ny = along(size); for (const m of marks) { const o = Math.abs(m[1] - ny) < 24 ? 0 : 1; if (o !== m[2]) { m[2] = o; m[0].style.opacity = o; } } /* one number at a time */ needle.style.transform = `translate3d(0,${ny.toFixed(1)}px,0)`; reading.style.transform = `translate3d(0,${(innerWidth < 821 || S.tall ? ny - reading.offsetHeight / 2 : ny - 13).toFixed(1)}px,0)`;
  birth(me.id, ny, size);
  if (current !== i) { current = i; ahead(i); const lit = getComputedStyle(me.el).getPropertyValue('--lit').trim(), w = getComputedStyle(me.el).getPropertyValue('--w'); document.body.style.setProperty('--lit', lit); scale.style.setProperty('--w', w); tint = [1, 3, 5].map((k) => (parseInt(lit.slice(k, k + 2), 16) / 255) ** 2.2); }
  S.act *= Math.exp(-dt * 1.6); const k = 1 - Math.exp(-dt * 3.6), f = 1 - Math.exp(-dt * 9);
  if (!still) { S.t += dt; S.mx += (ptr.x - S.mx) * k; S.my += (ptr.y - S.my) * k; S.px += (ptr.x - S.px) * f; S.py += (ptr.y - S.py) * f; } else S.mx = S.my = 0;
  // until somebody plays, the walk itself makes things happen: how far along it is, and how free the eye is to wander
  { const st = me.el.querySelector('[data-state]')?.dataset.state, free = !st || st === 'wait'; S.on = me.id; S.walk = free && !still ? clamp((p - .26) / .50) : -1; S.loose += ((free ? 1 : 0) - S.loose) * (still ? 1 : k); }
  if (i < 2) bleed(dt, i ? 1 : p);
  if (a.id === 'hunt' || b?.id === 'hunt') { const c = hunt.cam(a.id === 'hunt' ? pa : pb, S), D = -c.ro[2], m = Math.min(vw, vh), waits = stageB.dataset.state !== 'play', out = p > .84 && me.id === 'hunt'; const aim = chase.playing && (ptr.seen && (!coarse || ptr.down)) ? [c.ro[0] + ptr.x * .5 * vw / m * D, c.ro[1] + ptr.y * .5 * vh / m * D] : null;
    chase.step(still && !chase.playing ? 0 : dt, aim, out ? [0, 0] : S.tall ? [0, -.14 * D] : [waits ? -.24 * D * Math.min(1.4, vw / m - .6) : -.06 * D, 0]); if (chase.playing && me.id !== 'hunt') { chase.rest(); stageB.dataset.state = 'wait'; } }
  if (a.id === 'nerve' || b?.id === 'nerve') { pain.step(still && !pain.playing ? 0 : dt); if (me.id !== 'nerve' && stageN.dataset.state === 'play') { pain.rest(); stageN.dataset.state = 'wait'; } }
  if (a.id === 'copy' || b?.id === 'copy') { const w = scribe.wrong; scribe.step(still && !scribe.playing ? 0 : dt); if (me.id === 'copy') pin(pick, copyS, [0, 0, 0], within(me, sy)); if (scribe.playing && scribe.wrong > w) voice.copy.say('copy.bad', 'scribe'); letter.parentElement.style.setProperty('--left', scribe.time.toFixed(3)); if (me.id !== 'copy' && stageC.dataset.state === 'play') { scribe.rest(); stageC.dataset.state = 'wait'; } }
  if (a.id === 'build' || b?.id === 'build') { maker.step(still && !maker.playing ? 0 : dt); if (me.id === 'build') pin(pickW, buildS, [.8, -4.3, 0], within(me, sy)); else if (stageW.dataset.state === 'play') { maker.rest(); stageW.dataset.state = 'wait'; } }
  if ([a.id, b?.id, me.id].some((k) => climb.has(k) || k === 'bottom') || climb.has(was_)) { climb.step(dt, [a.id, b?.id], me.id, p, still); was_ = me.id; }
  for (const v of says) { const L = LINES[v.id]; if (me.id !== v.id || (b && Math.abs(x - .5) < .3)) v.say(null); else if (L) { const l = L.find((z) => p < z[0]); v.say(l[1] === 'fold.1' ? (S.scribe.short ? 'fold.short' : S.scribe.odd ? 'fold.bad' : l[1]) : l[1], l[2]); } v.step(still ? 0 : dt); }
  if (audio?.on) audio.set({ scene: me.id, p, vel, trans: b ? .6 * (1 - Math.abs(x - .5) * 2) : 0 });
  const glass = panes(vw, vh, still ? 0 : dt); glass.ptr = [(ptr.x + 1) / 2, ptr.seen ? (ptr.y + 1) / 2 : 2];
  let q = 0; hush.fill(0); for (const c of hushed) { const r = c.el.getBoundingClientRect(); if (r.bottom < -vh * .15 || r.top > vh * 1.15 || !r.width) { c.on = 0; continue; } c.on += ((c.el.checkVisibility?.({ opacityProperty: true, visibilityProperty: true }) !== false ? 1 : 0) - c.on) * (still ? 1 : 1 - Math.exp(-dt * 5)); if (c.on < .02 || q > 3) continue; calm.set([r.left / vw, 1 - r.bottom / vh, r.right / vw, 1 - r.top / vh], q * 4); hush[q++] = c.k * c.on * (b ? clamp(Math.abs(x - .5) * 3 - .5) : 1); }
  let drawn = true; if (engine) { drawn = engine.frame({ a: a.id, b: b?.id, x: X, pa, pb, s: S, dt: still ? 0 : dt, gap, vel: still ? 0 : vel, css: [vw, vh], dpr: devicePixelRatio || 1, calm, hush, glass, tint, people: null, plain: still }); canvas.classList.toggle('blind', !drawn); if (taking && drawn) { createImageBitmap(canvas).then(taking, () => {}); taking = null; } if (engine.stats.tired) { engine = null; plain(); } } else if (reel) { reel.draw(a.id, pa, b?.id, pb, X, S.t, still); drawn = !reel.busy; }
  if (!document.hidden && (!still || !drawn || sy !== y || glideStep || chase.playing || pain.playing || scribe.playing || maker.playing || climb.busy || pain.level > .01 || queue.length || says.some((v) => v.el.classList.contains('on')))) wake();
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) { last = performance.now(); wake(); } }); addEventListener('scroll', wake, { passive: true });
async function ahead(i) { if (reel) for (const j of [i, i + 1, i - 1]) if (scenes[j]) reel.load(scenes[j].id); if (!engine) return; for (const j of [i + 1, i]) if (scenes[j]) engine.joint(scenes[j].id); for (const j of [i, i + 1, i - 1]) if (scenes[j]) { await engine.warm(scenes[j].id); wake(); if (current !== i || !engine) return; } }

/* ---------- hands ---------- */
const letGo = glide(isStill, ask), at = (e) => [clamp(e.clientX / vw), clamp(1 - e.clientY / vh)];
addEventListener('pointermove', (e) => {
  ptr.seen = true; const [x, y] = at(e); ptr.x = x * 2 - 1; ptr.y = y * 2 - 1;
  if (ptr.lx != null && e.pointerType !== 'touch' && !isStill()) { const dx = clamp((e.clientX - ptr.lx) / vw, -.08, .08), dy = clamp((ptr.ly - e.clientY) / vh, -.08, .08); S.act = Math.min(1, S.act + (Math.abs(dx) + Math.abs(dy)) * 9); if (engine && current !== 0 && Math.abs(dx) + Math.abs(dy) > .0008) engine.stroke(x, y, dx * 3, dy * 3); }
  ptr.lx = e.clientX; ptr.ly = e.clientY; if (pain.playing && here('nerve')) brush(x, y, 36); climb.point(x, y, ptr.down, false); if (ptr.cut) { drag(touch(x, y, within(scenes[0], sy))); e.preventDefault(); } wake();
});
addEventListener('pointerdown', (e) => { if (e.button || e.target.closest?.('a,button')) return; const [x, y] = at(e); ptr.seen = ptr.down = true; ptr.x = x * 2 - 1; ptr.y = y * 2 - 1; getSelection()?.removeAllRanges(); climb.point(x, y, true, true); if (pain.playing && here('nerve')) { brushed = -1; brush(x, y, coarse ? 64 : 44); } if (current === 0 && within(scenes[0], sy) > NEAR[0] - .05 && within(scenes[0], sy) < NEAR[1] + .04) { ptr.cut = true; last_ = touch(x, y, within(scenes[0], sy)); } wake(); });
for (const k of ['pointerup', 'pointercancel']) addEventListener(k, () => { ptr.down = ptr.cut = false; climb.lift(); last_ = cut.auto > 0 && cut.auto < 1 ? last_ : null; });
addEventListener('dragstart', (e) => e.preventDefault());
let mark = scrollY; addEventListener('scroll', () => { const y = scrollY; if (Math.abs(y - mark) > 12) { bar.classList.toggle('away', y > mark && y > vh * .8); mark = y; } }, { passive: true });
// the way on: the picture of the hand is taken as it stands, and falls apart
let taking = null; $('#on').onclick = async () => { letGo(); sound('choose'); if (isStill() || !engine) { shell.leave('after/'); return; } shell.ready('after/'); root.classList.add('parting'); try { const [{ dust }, pic] = await Promise.all([import('./dust.js'), new Promise((r) => { setTimeout(() => { taking = r; wake(); }, 700); setTimeout(() => r(null), 2500); })]); if (pic) await dust(pic); } catch { /* then without a farewell */ } shell.leave('after/'); };
addEventListener('pageshow', (e) => { if (e.persisted) { $('.going')?.remove(); root.classList.remove('parting'); } });
$('#up').onclick = () => { letGo(); scrollTo({ top: 0, behavior: 'instant' }); };
$('#sound').onclick = async (e) => { const b = e.currentTarget; if (!audio) { const [{ createAudio }, own] = await Promise.all([import('../audio.js'), import('./sounds.js')]); audio = createAudio(own); } if (audio.on) audio.stop(); else audio.start(); b.setAttribute('aria-pressed', String(audio.on)); wake(); };
const shell = createShell({ engine: () => engine, wake: () => wake(), letGo: () => letGo() }), motion = $('#motion'), setStill = (on, keep) => { root.classList.toggle('still', on); motion.setAttribute('aria-pressed', String(on)); if (keep) store.set('still', on ? '1' : '0'); letGo(); measure(); };
motion.onclick = () => setStill(!isStill(), true); matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', (e) => setStill(e.matches));

/* ---------- start ---------- */
motion.setAttribute('aria-pressed', String(isStill()));
function plain() { root.classList.add('dull'); root.classList.remove('lit', 'optic'); const n = document.createElement('p'); n.className = 'notice'; n.dataset.t = 'nogl'; n.textContent = t('nogl'); if (power() !== 'film') document.body.append(n); import('./reel.js').then(({ createReel }) => { reel = createReel(canvas, wake, () => n.remove()); wake(); }); stageA.dataset.state = 'told'; $$('#hunt .btn,#nerve .btn,#copy .btn,#build .btn,#virus .btn,#herd .btn,#breed .btn,#one .btn,#net .btn,#mend .btn,#beat .btn,#self-b,.forms .btn').forEach((b) => { b.hidden = true; }); wake(); }
async function world() {
  const { createEngine } = await import('./world.js'); engine = filmed() ? null : createEngine(canvas, { wake }); if (!engine) return plain();
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); if (engine?.rash) setPower('auto'); if (!dead) { dead = true; engine = null; plain(); } }); root.classList.add('lit'); if (!coarse) root.classList.add('optic');
  await engine.warm(scenes[Math.max(0, scenes.findIndex((s) => scrollY < s.b))].id);
}
const chosen = store.get('lang') || (navigator.languages || [navigator.language]).map((l) => l.slice(0, 2).toLowerCase()).find((l) => l === 'vi' || l === 'en');
$$('.ask h2').forEach(split); measure();
const pieces = [document.fonts.load('400 80px Head', 'Life').catch(() => {}), world().catch((e) => { console.error(e); engine = null; plain(); }), chosen === 'vi' ? setLang('vi') : null];
let arrived = 0; pieces.forEach((p) => Promise.resolve(p).catch(() => {}).then(() => $('.load')?.style.setProperty('--p', (++arrived / pieces.length).toFixed(2))));
Promise.race([Promise.allSettled(pieces), new Promise((r) => setTimeout(r, 8000))]).then(() => { root.classList.remove('loading'); current = null; wake(); shell.up(); setTimeout(() => $('.load')?.remove(), 1400); });
window.__up = true; new ResizeObserver(measure).observe(document.body); addEventListener('resize', measure); document.fonts?.ready.then(measure);
if (/[?&]stats/.test(location.search)) window.__life = { get stats() { return engine?.stats; }, get engine() { return engine; }, S, chase, pain, scribe, maker, brush, climb, scenes, within, cut };
