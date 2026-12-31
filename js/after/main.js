// The third page: first the years without us, one after another, and then down into the ground, where somebody who never met us tries to understand what they find.
// The scroll is time, the ruler counts it, and from the arrival on every thought on the page belongs to the visitor.
import { glide } from '../glide.js';
import { createShell } from '../shell.js';
import { filmed, power, setPower } from '../power.js';
import { button, panes } from '../glass.js';
import { husk } from './husk.js';
import { createSower, createYears, createBones, createSpring } from './digs.js';
import { createHand } from './hand.js';
import woodS from './scenes/wood.js';
import keyS from './scenes/key.js';
import { wipe } from './scenes/letter.js';
import henS from './scenes/hen.js';
import watchS from './scenes/watch.js';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ease = (v) => v * v * (3 - 2 * v);
const store = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch { /* private window */ } } };
const isStill = () => root.classList.contains('still'), coarse = matchMedia('(pointer: coarse)').matches;
const S = { t: 6, mx: 0, my: 0, px: 0, py: 0, act: 0, tall: false, fresh: {} };
let audio = null; const sound = (k) => audio?.hit(k);
$$('.opts button').forEach(button);

/* ---------- words: English lives in the page and here, Vietnamese in vi.js ---------- */
const EN = {
  'title': document.title, 'ui.pause': 'Pause motion', 'ui.sound': 'Sound', 'nogl': 'This machine can’t draw the pictures, so for now there are only words here.',
  'who.lamp': 'A street lamp', 'night.0': 'I came on in time. The street is very empty today.', 'night.1': 'The far side of the lake has just gone out.', 'night.2': 'A power station needs somebody to watch it. It will be my turn soon.', 'who.sun': 'A solar lamp', 'night.3': 'Only me now. I manage by myself. It will be a few years before I break.',
  'who.river': 'The Red River', 'water.0': 'Before there was a dyke, this was mine.', 'water.1': 'Roads as straight as these make for quick travelling.', 'water.2': 'I will go back in time. I leave a layer of mud, and anything will grow on it.',
  'who.fig': 'A fig tree', 'wood.0': 'One crack is all I need.', 'wood.1': 'These bricks hold water nicely.', 'wood.2': 'If it weren’t for my roots, this wall would have come down long ago.',
  'who.bridge': 'Long Biên bridge', 'fall.0': 'Every few years somebody comes to paint me. They are late this time.', 'fall.1': 'My middle has just gone into the river. The piers are still standing.',
  'who.me': 'You', 'scan.0': 'Forest again.', 'scan.1': 'Wait. These lines are too straight. Rivers don’t run like that.', 'scan.2': 'Somebody used to be here. I am going down to look.',
  'hen.0': 'So light. It is hollow inside.', 'hen.1': 'A beak, claws, even wings. But it can’t have flown far on wings as short as these.', 'hen.2': 'Magnificent.',
  'hen.3': 'Wait. The others are getting up too.',
  'hen.t1': 'That would explain it. They built very long houses for it, kept them warm day and night, and brought its food to it. This whole city came into being to wait on it.', 'hen.t2': 'I thought so. Where there had been a great feast, I find it lying whole, right in the middle, with their places set all around. They must have sat with their heads bowed. It was a ceremony.', 'hen.t3': 'Then I understand why its bones are wherever they went, even across oceans it could never have flown over. These two kinds never left each other’s side.',
  'watch.0': 'Something inside has just tightened.', 'watch.1': 'It is alive again. Look, its heart is beating.', 'watch.2': 'It has gone still again. It will only live, I think, if somebody stays with it.',
  'watch.t1': 'I tried it. If nobody touches it, it faints within about a day. So they must have kept it against their chest, and wound it every day so that it would go on living. I have never met a kind that loved its animal so much.', 'watch.t2': 'Then they must have looked at it before eating, and looked at it before sleeping, even when they were not yet hungry or tired. An animal this small, and it led a whole kind.', 'watch.t3': 'I can almost see it. They glance at it, start, and run. Every day the same. The debt must have been a large one, because I have found no sign that they ever finished paying it.',
  'phone.0': 'So thin, and there is a whole city inside.',
  'phone.t1': 'Their necks are all bent the same way. They must have bowed to it from waking until sleep, some of them even as they walked. No god has ever been worshipped so faithfully. I don’t know whether it answered.', 'phone.t2': 'So whoever they missed was kept in here, made small enough to lie in a palm. I find them sitting side by side, each with a pane of their own. They must have been missing somebody else.', 'phone.t3': 'When it goes dark, I can see myself in it. So could they. Perhaps they didn’t like what they saw, because going by the finger marks they were always in a hurry to make it light up again.',
  'gems.0': 'There are thrones too. White, light, and they stack.', 'gems.1': 'Every house has a few. So every one of them was a king.', 'gems.2': 'One thing is strange. Most of these jewels look new. I think they used them once and threw them away.',
  'key.0': 'Something in there is giving way.', 'key.t1': 'They lived so close that they must have heard one another through the wall, and still they locked the door. A kind that needed each other, and feared each other as well.', 'key.t2': 'But behind the doors I find only broken toys, chipped cups, a ring too small for anybody. Things nobody would bother to take. They guarded them like treasure.', 'key.t3': 'Among tens of thousands of doors that all look alike, this one opens exactly one. Whoever carried it knew, however far they went, where they belonged.',
  'toy.0': 'It floats. However I push it, it floats.', 'toy.t1': 'There is not one of them left, and it is still here, still smiling. What outlives its own maker by that many years, you may as well call a god.', 'toy.t2': 'I have found them on shores with a whole ocean between them. They go with the water and are never lost. I think people watched where they went, and learned from them which way the sea flows.', 'toy.t3': 'It is just the size of a very small hand. I think somebody grown put it in first, so that the child could see that the water was kind.',
  'letter.0': 'Nothing but small strokes. I can’t read it.',
  'music.0': 'It makes a sound.',
  'statue.0': 'A nose, two ears. Such a serious face.',
  'server.0': 'There are people in here.', 'server.1': 'They left their faces here, their voices, even the things they wished they hadn’t said.', 'server.2': 'Everything could be kept, as long as there was somebody to look after it.',
  'graves.0': 'Between the two numbers there is a short stroke.', 'graves.1': 'Ah. The story is in that stroke.', 'graves.2': 'There is a place for incense in front of each. So people used to come back and read them again.',
  'vault.t1': 'They were telling the truth. Inside is the ash of what they burned to have light, and it is dangerous to this day. They had warned me before I was born.', 'vault.t2': 'I closed the way in and went round. Three thousand years ago some people sat down together and thought about how to keep a stranger like me from being hurt. Nobody had ever worried about me like that.',
  'cave.0': 'The rock is cold.',
  'voyager.0': 'It carried a golden plate. That one had a groove going round and round too.', 'voyager.1': 'So there was music on it.', 'voyager.2': 'They sent it off without knowing whether anybody would ever hear.',
  'verdict.v0': 'I haven’t understood them all the way. I have a feeling they hadn’t either.', 'verdict.v1': 'They made things to serve them, and then spent their lives serving the things.', 'verdict.v2': 'They needed something to look up to. When there was nothing, they made it themselves.', 'verdict.v3': 'They could love anything at all. Even things that had no way of loving them back.', 'verdict.v4': 'They were afraid of so much. Of each other, of being late, of their own faces. And still they got up every morning.', 'verdict.last': 'If I have got it wrong, there is nobody left to correct me.',
  'reel.0': 'Film like this is made to last about a thousand years. It has done three.', 'reel.1': 'There are small pictures on it. A cell, a hand. And here is that master of the city.', 'reel.2': 'Wait. Somebody is passing over a city with nobody in it, holding a light. That is me.',
};
$$('[data-t]').forEach((e) => { EN[e.dataset.t] = e.textContent; });
let words = EN; const t = (k) => words[k] ?? EN[k] ?? k;
function split(e) { e.replaceChildren(...e.textContent.split(' ').flatMap((w, i) => { const s = document.createElement('span'); s.className = 'wd'; s.textContent = w; s.style.cssText = `--i:${i};--dx:${((i * 37) % 60) - 30}px;--dr:${((i * 53) % 14) - 7}deg`; return i ? [' ', s] : [s]; })); }
async function setLang(lang) {
  words = lang === 'vi' ? { ...EN, ...(await import('./vi.js')).default } : EN; root.lang = lang; document.title = t('title');
  $$('[data-t]').forEach((e) => { e.textContent = t(e.dataset.t); }); $$('[data-ta]').forEach((e) => e.setAttribute('aria-label', t(e.dataset.ta))); $$('.ask :is(h1,h2)').forEach(split);
  $('#lang').setAttribute('aria-label', lang === 'vi' ? 'Switch to English' : 'Đổi sang tiếng Việt'); says.forEach((v) => v.retext()); retold(); ruler(); measure();
}
$('#lang').onclick = () => { const l = root.lang === 'vi' ? 'en' : 'vi'; store.set('lang', l); setLang(l); };

/* ---------- time, said the way a person would: an hour at the top, three thousand years at the bottom ---------- */
const UNITS = { en: [['hour', 'hours'], ['day', 'days'], ['month', 'months'], ['year', 'years']], vi: [['giờ', 'giờ'], ['ngày', 'ngày'], ['tháng', 'tháng'], ['năm', 'năm']] };
function said(y) { const k = y < 1 / 366 * 1.9 ? 0 : y < .16 ? 1 : y < .98 ? 2 : 3, v = y * [8766, 365.25, 12, 1][k], n = Math.max(1, v >= 1000 ? Math.round(v / 100) * 100 : v >= 100 ? Math.round(v / 10) * 10 : Math.round(v)), L = root.lang === 'vi' ? 'vi' : 'en'; return `${n.toLocaleString(L === 'vi' ? 'vi-VN' : 'en-GB')} ${UNITS[L][k][n === 1 ? 0 : 1]}`; }
const FROM = -4.05, TO = Math.log10(3000), scale = $('#scale'), needle = document.createElement('i'), reading = document.createElement('b'); let along = () => 0, marks = [];
function ruler() {
  const h = innerHeight, a = 96, b = h - 40, W = scale.clientWidth || 92; along = (y) => a + (Math.log10(y) - FROM) / (TO - FROM) * (b - a); const line = (y, l, c) => `<line class="t ${c}" x1="${W - l}" x2="${W}" y1="${y.toFixed(1)}" y2="${y.toFixed(1)}"/>`; let s = '';
  for (const [y, big] of [[1 / 8766, 1], ...[2, 3, 4, 6, 8, 12, 18].map((k) => [k / 8766]), [1 / 365.25, 1], ...[2, 3, 4, 5, 6, 8, 11, 15, 20, 25].map((k) => [k / 365.25]), [1 / 12, 1], ...[2, 3, 4, 6, 8, 10].map((k) => [k / 12]), [1, 1], ...[2, 3, 4, 5, 6, 7, 8, 9].map((k) => [k]), [10, 1], ...[2, 3, 4, 5, 6, 7, 8, 9].map((k) => [k * 10]), [100, 1], ...[2, 3, 4, 5, 6, 7, 8, 9].map((k) => [k * 100]), [1000, 1], [2000], [3000, 1]]) { const q = along(y); s += line(q, big ? 22 : 8, big ? 'T' : ''); if (big) s += `<text x="${W - 30}" y="${(q + 5).toFixed(1)}">${said(y)}</text>`; }
  scale.innerHTML = `<svg>${s}</svg>`; scale.append(needle, reading); marks = [...scale.querySelectorAll('text')].map((e) => [e, +e.getAttribute('y') - 5, 1]);
}

/* ---------- where every scene begins and ends ---------- */
const scenes = $$('.scene').map((el) => ({ el, id: el.dataset.scene, size: el.dataset.size.split(',').map((k) => { const [q, m] = k.split(':'); return [+q, Math.log10(+m)]; }), a: 0, b: 1 }));
const asks = $$('.ask').map((el) => ({ el, top: 0, h: 1 })), hushed = $$('[data-calm]').map((el) => ({ el, k: +el.dataset.calm || 1, on: 0 }));
const bar = $('.bar'), lvh = $('#tall'), HALF = .5; let vw = 0, vh = 0, held = [];
const top = (e) => e.getBoundingClientRect().top + scrollY;
function measure() {
  for (const e of held) e.style.cssText = ''; held = []; vw = root.clientWidth; vh = lvh.offsetHeight || innerHeight; S.tall = vh > vw * 1.05;
  scenes.forEach((s, i) => { const y = top(s.el); s.top = y; s.a = i ? y - vh : 0; if (i) scenes[i - 1].b = s.a; s.last = $('.run', s.el); }); scenes.at(-1).b = Math.max(1, root.scrollHeight - vh);
  asks.forEach((a) => { const p = a.el.parentElement; a.top = top(p); a.h = p.offsetHeight; }); ruler(); wake();
}
const within = (s, y) => clamp((y - s.a) / Math.max(1, (s === scenes.at(-1) ? s.top + s.last.offsetHeight - vh * .6 : s.b) - s.a));
const yearOf = (s, q) => { const k = s.size; let i = 1; while (i < k.length - 1 && q > k[i][0]) i++; const [a, x] = k[i - 1], [b, y] = k[i], v = x + (y - x) * clamp((q - a) / (b - a)); return s.id === 'wood' ? v + (Math.log10(30) - v) * clamp(S.wood.z / .8) : s.id === 'fall' ? Math.log10(10 ** v + (30 + 970 * S.fall.at - 10 ** v) * S.fall.mix) : v; };

/* ---------- whoever is left, and whoever comes after ---------- */
const says = $$('.say').map((el, seed) => {
  const name = $('.name', el), said_ = $('.said', el), all = document.createElement('span'), a = document.createElement('span'), b = document.createElement('span'); all.className = 'hear'; b.className = 'unsaid'; a.ariaHidden = b.ariaHidden = 'true'; said_.append(all, a, b); said_.setAttribute('role', 'status');
  const breathe = husk(el, seed * 2.1); let age = 0, line = null, n = 0, wait = 0; const paint = () => { const s = t(line[0]); a.textContent = s.slice(0, Math.floor(n)); b.textContent = s.slice(Math.floor(n)); };
  const v = { el, id: el.dataset.at, say(key, who) { if (line?.[0] === key) return; line = key ? [key, who] : null; el.classList.toggle('on', !!key); if (!key) return; name.textContent = t(`who.${who}`); all.textContent = t(key); n = isStill() ? 999 : t(key).indexOf(' ') + 1; wait = .22; paint(); wake(); },
    step(dt) { if (!line) return; if (dt) breathe(age += dt); const s = t(line[0]); if (n >= s.length || !dt) return; wait -= dt; if (wait > 0) return; n = Math.min(s.length, n + dt * 44); if (/[.?!,]/.test(s[Math.floor(n) - 1] || '')) wait = .16; paint(); },
    retext() { if (!line) return; name.textContent = t(`who.${line[1]}`); all.textContent = t(line[0]); n = 999; paint(); } };
  return v;
}), voice = Object.fromEntries(says.map((v) => [v.id, v]));
const LINES = { night: [[.20, null], [.34, 'night.0', 'lamp'], [.52, 'night.1', 'lamp'], [.70, 'night.2', 'lamp'], [.77, null], [.96, 'night.3', 'sun'], [2, null]], water: [[.22, null], [.42, 'water.0', 'river'], [.62, 'water.1', 'river'], [.88, 'water.2', 'river'], [2, null]], scan: [[.17, null], [.30, 'scan.0', 'me'], [.62, 'scan.1', 'me'], [.94, 'scan.2', 'me'], [2, null]],
  gems: [[.30, null], [.48, 'gems.0', 'me'], [.68, 'gems.1', 'me'], [.94, 'gems.2', 'me'], [2, null]], server: [[.30, null], [.48, 'server.0', 'me'], [.74, 'server.1', 'me'], [.97, 'server.2', 'me'], [2, null]], graves: [[.37, null], [.50, 'graves.0', 'me'], [.70, 'graves.1', 'me'], [.94, 'graves.2', 'me'], [2, null]],
  voyager: [[.32, null], [.50, 'voyager.0', 'me'], [.68, 'voyager.1', 'me'], [.94, 'voyager.2', 'me'], [2, null]], verdict: [[.40, null], [.68, 'verdict.v', 'me'], [.96, 'verdict.last', 'me'], [2, null]], reel: [[.24, null], [.44, 'reel.0', 'me'], [.68, 'reel.1', 'me'], [.94, 'reel.2', 'me'], [2, null]] };
// what the five answers come to: they served, they worshipped, they loved, they were afraid
const MEANT = { hen: [1, 2, 3], watch: [3, 1, 4], phone: [2, 3, 4], key: [4, 3, 3], toy: [2, 1, 3] }, verdict = () => { const n = [0, 0, 0, 0, 0]; for (const id in MEANT) if (thought[id]) n[MEANT[id][thought[id] - 1]]++; const top = Math.max(...n); return top ? [3, 4, 2, 1].find((k) => n[k] === top) : 0; };

/* ---------- the hands ---------- */
const letGo = glide(isStill, (f) => ask(f)), here = (id) => scenes[current]?.id === id, stage = Object.fromEntries(['wood', 'fall', 'hen', 'watch', 'phone', 'key', 'toy', 'letter', 'music', 'statue', 'vault', 'cave'].map((k) => [k, $(`#${k}`)])), state = (id, v) => { if (v) stage[id].dataset.state = v; return stage[id].dataset.state; };
const told = (id, ms = 900) => setTimeout(() => { if (state(id) === 'play') state(id, 'told'); }, ms), click = (sel, f) => $$(sel).forEach((b) => { b.onclick = () => { letGo(); f(b); wake(); }; });
const sower = createSower({ S, sound, on: { seed: (n) => { if (n === 1) voice.wood.say('wood.0', 'fig'); }, half: () => voice.wood.say('wood.1', 'fig'), done: () => { voice.wood.say('wood.2', 'fig'); told('wood', 1200); } } });
click('#wood .btn', () => { state('wood', 'play'); sower.start(); sound('choose'); voice.wood.say(null); if (isStill()) for (const [x, y] of [[0, 8], [2, 7], [-1, 5], [3, 5], [1, 9]]) sower.sow(x, y); });
const years = createYears({ S, sound, on: { bridge: () => voice.fall.say('fall.1', 'bridge'), done: () => told('fall', 700) } });
click('#fall .btn', () => { state('fall', 'play'); S.fall.told = false; S.fall.at = 0; years.start(); sound('choose'); voice.fall.say('fall.0', 'bridge'); if (isStill()) years.hand(1); });
const bones = createBones({ S, sound, on: { half: () => voice.hen.say('hen.1', 'me'), done: () => { voice.hen.say('hen.2', 'me'); sound('close'); const say = (k, ms) => setTimeout(() => { if (here('hen') && state('hen') === 'play') voice.hen.say(k, 'me'); }, ms); say('hen.3', 2600); say(null, 6300); told('hen', 6800); } } });
click('#hen .act-text .btn', () => { state('hen', 'play'); bones.start(); sound('choose'); voice.hen.say('hen.0', 'me'); if (isStill()) bones.help(); });
const spring = createSpring({ S, sound, on: { wake: () => voice.watch.say('watch.1', 'me'), done: () => told('watch', 1600), stop: () => { if (state('watch') === 'told') voice.watch.say('watch.2', 'me'); } } });
click('#watch .act-text .btn', () => { state('watch', 'play'); spring.start(); sound('choose'); voice.watch.say('watch.0', 'me'); if (isStill()) spring.help(); });

// the finds that share one kind of game: how the hand moves, how much of it is needed, and how far in the visitor says something about it
const GAMES = { phone: ['tap', 5, 'pane', 1], key: ['turn', 11, 'wind', .45], toy: ['tap', 5, 'duck', .2], letter: ['rub', 7, 'wipe', .5], music: ['play', 14, '', .07], statue: ['rub', 7, 'snow', .6], cave: ['hold', 3.4, '', .1] }, hands = {};
for (const id in GAMES) { const [how, need, hits, at] = GAMES[id], h = hands[id] = createHand({ id, S, sound, how, need, hits, mask: id === 'letter' ? wipe : undefined, on: { done: () => { sound('close'); told(id, id === 'phone' ? 3400 : 2200); setTimeout(() => { if (state(id) === 'told') voice[id].say(null); }, id === 'phone' ? 3500 : 2300); }, end: () => { if (here(id) && FINDS.includes(id)) sound('hush'); } } }); h.at = at; }
hands.vault = createHand({ id: 'vault', S, sound, how: 'none', need: 1 });
for (const id in GAMES) click(`#${id} .act-text .btn,#${id} .table > .opts .btn`, () => { state(id, 'play'); hands[id].start(); sound('choose'); voice[id].say(null); if (isStill()) hands[id].help(); });

/* ---------- what the visitor decides that it was. Whoever decides sees it in colour ---------- */
const thought = {}; function retold() { for (const id in thought) if (thought[id]) $('.now', stage[id]).textContent = t(`${id}.t${thought[id]}`); }
click('.find [data-think]', (b) => { const el = b.closest('.find'), id = el.id, k = +b.dataset.think; thought[id] = k; if (S[id]) S[id].choice = k; store.set('after.thoughts', JSON.stringify(thought)); if (k) { el.dataset.known = k; retold(); sound('know'); voice[id].say(null); } else { delete el.dataset.known; sound('hush'); } });
const FINDS = ['hen', 'watch', 'phone', 'key', 'toy', 'vault'], believe = (dt, still) => { for (const id of FINDS) { const o = S[id], to = thought[id] ? 1 : state(id) === 'told' ? .22 : 0; o.believed += (to - o.believed) * (still ? 1 : 1 - Math.exp(-dt * 1.3)); } };

/* ---------- from the screen into a scene ---------- */
const sub = (a, b) => a.map((x, i) => x - b[i]), cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = (a) => { const l = Math.hypot(...a) || 1; return a.map((x) => x / l); };
function ray(sc, x, y, p) { const c = sc.cam(p, S), f = unit(sub(c.ta, c.ro)), r = unit(cross([0, 1, 0], f)), u = cross(f, r), cs = Math.cos(c.roll), sn = Math.sin(c.roll), R = r.map((v, i) => v * cs + u[i] * sn), U = u.map((v, i) => v * cs - r[i] * sn), m = Math.min(vw, vh), a = (x - .5) * vw / m, b = (y - .5) * vh / m; return [c.ro, R.map((v, i) => v * a + U[i] * b + f[i] * c.f)]; }
// and from a scene on to the screen
const seen = (sc, q, p) => { const c = sc.cam(p, S), f = unit(sub(c.ta, c.ro)), r = unit(cross([0, 1, 0], f)), u = cross(f, r), d = sub(q, c.ro), dot = (a, b) => a.reduce((v, x, i) => v + x * b[i], 0), z = dot(d, f), m = Math.min(vw, vh); return [.5 + dot(d, r) / z * c.f * m / vw, .5 + dot(d, u) / z * c.f * m / vh]; };
const hit = (sc, x, y, p, axis) => { const [o, d] = ray(sc, x, y, p), k = -o[axis] / d[axis]; return k > 0 ? o.map((v, i) => v + d[i] * k) : null; };
function hand(x, y, first, down) {
  const p = within(scenes[current], sy);
  if (here('wood') && state('wood') === 'play' && (first || (down && now_ - sown > 260))) { const q = hit(woodS, x, y, p, 2); if (q && sower.sow(q[0], q[1])) sown = now_; }
  if (here('fall') && state('fall') === 'play') years.hand(x);
  const h = hands[scenes[current]?.id]; if (h && (h.playing || first || h.o.done)) { let cx = .5, cy = .5; if (here('key')) [cx, cy] = seen(keyS, [0, 2.5, -1.9], p); const m = Math.min(vw, vh), w = here('letter'); h.hand((x - cx) * 2 * (w ? 16 / 9 : vw / m), (y - cy) * 2 * (w ? 1 : vh / m), first, down, !coarse || down, x); }
  if (here('hen') && bones.playing) { const q = hit(henS, x, y, p, 2); if (q) { if (first && down) bones.grab(q[0], q[1]); else if (down) bones.drag(q[0], q[1]); stage.hen.classList.toggle('held', bones.held > 0); } }
  if (here('watch') && state('watch') !== 'wait' && (!coarse || down)) { const q = hit(watchS, x, y, p, 2); if (q) { if (first && coarse) spring.lift(); spring.hand(q[0], q[1], state('watch') === 'told'); } }
}
let sown = 0;

/* ---------- the passage: the words are flown through, and the ruler counts on ---------- */
function hold(e, move, k, at, o) { const s = e.style; if (!held.includes(e)) { held.push(e); s.willChange = 'transform,opacity'; } s.transformOrigin = `50% ${at.toFixed(1)}px`; s.transform = `translate3d(0,${move.toFixed(1)}px,0) scale(${k.toFixed(4)})`; s.opacity = o.toFixed(3); s.visibility = o < .01 ? 'hidden' : ''; }
function pass(n, y, still) {
  const now = new Set(), in_ = scenes[n];
  if (!still) for (const [s, coming] of [[in_, true], [scenes[n - 1], false], [scenes[n + 1], true], [in_, false]]) {
    if (!s) continue; const e = s.last;
    if (coming) { const d = (s.top - y) / vh; if (s === scenes[0] || d <= 0 || d > 1) continue; now.add(e); hold(e, -d * vh, 1 - .05 * ease(clamp(d * 1.8)), vh * .5, 1 - ease(clamp(d * 2))); }
    else { const h = s.el.offsetHeight, d = (y - (s.top + h - vh)) / vh; if (s === scenes.at(-1) || d <= 0 || d > 1.8) continue; now.add(e); const q = clamp(d / .6); hold(e, Math.min(d, .75) * vh, 1 + .06 * q * q, e.offsetHeight - vh * .5, 1 - ease(clamp(q * 1.15))); }
  }
  held = held.filter((e) => { if (now.has(e)) return true; e.style.cssText = ''; return false; });
}

/* ---------- one clock ---------- */
const canvas = $('#world'), calm = new Float32Array(16), hush = new Float32Array(4), ptr = { x: 0, y: 0, lx: null, ly: null, down: false };
let reel = null, engine = null, tint, beat = 0, glideStep = null, last = 0, now_ = 0, sy = scrollY, vel = 0, current = null, joined = false, dead = false;
const wake = () => { if (!beat) beat = requestAnimationFrame(tick); }, ask = (f) => { glideStep = f; wake(); };
function tick(now) {
  beat = 0; const gap = now - last, dt = clamp(gap / 1000, .001, .05); last = now_ = now; const g = glideStep; glideStep = null; g?.(now);
  const y = scrollY, still = isStill(), jump = Math.abs(y - sy) > vh * 2.5 || still, before = sy; sy = jump ? y : sy + (y - sy) * (1 - Math.exp(-dt * (joined ? 5.5 : 13))); if (Math.abs(sy - y) < .3) sy = y;
  vel += ((jump ? 0 : clamp(Math.abs(sy - before) / dt / (vh * 5))) - vel) * (1 - Math.exp(-dt * 9));
  for (const a of asks) { if (y < a.top - vh || y > a.top + a.h) continue; const q = (y - a.top) / Math.max(1, a.h - vh); a.el.classList.toggle('in', q > .04 && q < .97 || a.el.classList.contains('first') && q < .97); a.el.style.setProperty('--o', clamp((1 - q) * 6).toFixed(3)); }
  let i = scenes.findIndex((s) => sy < s.b); if (i < 0) i = scenes.length - 1; const half = vh * HALF; let a = scenes[i], b = null, x = 0;
  if (i < scenes.length - 1 && sy > a.b - half) { b = scenes[i + 1]; x = .5 + (sy - a.b) / half * .5; } else if (i > 0 && sy < a.a + half) { b = a; a = scenes[i - 1]; x = .5 + (sy - b.a) / half * .5; }
  joined = !!b; const X = b ? ease(clamp(x)) : 0, me = scenes[i], pa = within(a, sy), pb = b ? within(b, sy) : 0, p = b === me ? pb : pa, ids = [a.id, b?.id];
  pass(b ? scenes.indexOf(b) : i, y, still);
  const year = 10 ** (b ? yearOf(a, pa) * (1 - X) + yearOf(b, pb) * X : yearOf(a, pa)), text = said(year); if (reading.textContent !== text) reading.textContent = text; const ny = along(year); for (const m of marks) { const o = Math.abs(m[1] - ny) < 24 ? 0 : 1; if (o !== m[2]) { m[2] = o; m[0].style.opacity = o; } } needle.style.transform = `translate3d(0,${ny.toFixed(1)}px,0)`; reading.style.transform = `translate3d(0,${(innerWidth < 821 || S.tall ? Math.min(vh - reading.offsetHeight - 14, ny - reading.offsetHeight / 2) : ny - 13).toFixed(1)}px,0)`;
  if (current !== i) { current = i; ahead(i); const c = getComputedStyle(me.el), lit = c.getPropertyValue('--lit').trim(); document.body.style.setProperty('--lit', lit); scale.style.setProperty('--w', c.getPropertyValue('--w')); tint = [1, 3, 5].map((k) => (parseInt(lit.slice(k, k + 2), 16) / 255) ** 2.2); }
  S.act *= Math.exp(-dt * 1.6); const k = 1 - Math.exp(-dt * 3.6), f = 1 - Math.exp(-dt * 9);
  if (!still) { S.t += dt; S.mx += (ptr.x - S.mx) * k; S.my += (ptr.y - S.my) * k; S.px += (ptr.x - S.px) * f; S.py += (ptr.y - S.py) * f; } else S.mx = S.my = 0;
  // whoever walks out of a game leaves it as it was found
  for (const id of ['wood', 'fall', 'hen', 'watch']) if (me.id !== id && state(id) === 'play') { state(id, 'wait'); voice[id].say(null); ({ wood: sower, fall: years, hen: bones, watch: spring })[id].rest(); }
  for (const id in GAMES) if (me.id !== id && state(id) === 'play') { state(id, 'wait'); voice[id].say(null); hands[id].rest(); }
  if (S.fall.on && (me.id !== 'fall' || p > .90)) { years.rest(); } if (me.id !== 'fall' && state('fall') === 'told' && !ids.includes('fall')) state('fall', 'wait');
  if (ids.includes('wood')) sower.step(dt, a.id === 'wood' ? pa : pb); for (const id in hands) if (ids.includes(id)) { const h = hands[id]; h.step(dt, a.id === id ? pa : pb); if (h.playing && h.at != null && h.o.k >= h.at || h.at === 1 && state(id) === 'play' && h.o.done) voice[id].say(`${id}.0`, 'me'); } if (ids.includes('fall')) years.step(dt); if (ids.includes('hen')) bones.step(dt, a.id === 'hen' ? pa : pb); if (ids.includes('watch')) spring.step(dt, a.id === 'watch' ? pa : pb);
  if (GAMES[me.id] && !FINDS.includes(me.id)) { if (state(me.id) === 'wait' && p > .64) state(me.id, 'told'); }
  if (FINDS.includes(me.id) && me.id !== 'vault') { const s = state(me.id), el = stage[me.id]; if (s === 'wait' && p > .64) state(me.id, 'told'); el.toggleAttribute('data-fall', p > .785); el.toggleAttribute('data-end', p > .845); }
  if (me.id === 'vault') { const s = state('vault'); if (s === 'wait' && p > .44) state('vault', 'told'); else if (s === 'told' && p < .36 && !thought.vault) state('vault', 'wait'); } believe(dt, still);
  for (const v of says) { const L = LINES[v.id]; if (me.id !== v.id || (b && Math.abs(x - .5) < .3)) v.say(null); else if (L) { const l = L.find((z) => p < z[0]); v.say(l[1] === 'verdict.v' ? l[1] + verdict() : l[1], l[2]); } v.step(still ? 0 : dt); }
  if (audio?.on) audio.set({ scene: me.id, p, vel, trans: b ? .6 * (1 - Math.abs(x - .5) * 2) : 0 });
  const glass = panes(vw, vh, still ? 0 : dt); glass.ptr = [(ptr.x + 1) / 2, ptr.seen ? (ptr.y + 1) / 2 : 2];
  let q = 0; hush.fill(0); for (const c of hushed) { const r = c.el.getBoundingClientRect(); if (r.bottom < -vh * .15 || r.top > vh * 1.15 || !r.width) { c.on = 0; continue; } c.on += ((c.el.checkVisibility?.({ opacityProperty: true, visibilityProperty: true }) !== false ? 1 : 0) - c.on) * (still ? 1 : 1 - Math.exp(-dt * 5)); if (c.on < .02 || q > 3) continue; calm.set([r.left / vw, 1 - r.bottom / vh, r.right / vw, 1 - r.top / vh], q * 4); hush[q++] = c.k * c.on * (b ? clamp(Math.abs(x - .5) * 3 - .5) : 1); }
  let drawn = true; const find = FINDS.includes(me.id); if (engine) { const act = S.act; if (find) S.act *= .16; drawn = engine.frame({ a: a.id, b: b?.id, x: X, pa, pb, s: S, dt: still ? 0 : dt, gap, vel: still ? 0 : vel, css: [vw, vh], dpr: devicePixelRatio || 1, calm, hush, glass, tint, people: null, plain: still }); S.act = act; canvas.classList.toggle('blind', !drawn); if (engine.stats.tired) { engine = null; plain(); } } else if (reel) { reel.draw(a.id, pa, b?.id, pb, X, S.t, still); drawn = !reel.busy; }
  const busy = sower.alive || (hands[me.id]?.alive) || (S.fall.on || S.fall.mix > .01) || state('hen') === 'play' || (here('hen') && S.hen.whole > .01) || state('watch') === 'play' || (here('watch') && spring.alive) || says.some((v) => v.el.classList.contains('on')) || FINDS.some((id) => Math.abs((thought[id] ? 1 : 0) - S[id].believed) > .01 && here(id));
  if (!document.hidden && (!still || !drawn || sy !== y || glideStep || busy)) wake();
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) { last = performance.now(); wake(); } }); addEventListener('scroll', wake, { passive: true });
async function ahead(i) { if (reel) for (const j of [i, i + 1, i - 1]) if (scenes[j]) reel.load(scenes[j].id); if (!engine) return; for (const j of [i + 1, i]) if (scenes[j]) engine.joint(scenes[j].id); for (const j of [i, i + 1, i + 2, i + 3, i - 1]) if (scenes[j]) { await engine.warm(scenes[j].id); wake(); if (current !== i || !engine) return; } }

/* ---------- pointer ---------- */
const at = (e) => [clamp(e.clientX / vw), clamp(1 - e.clientY / vh)];
addEventListener('pointermove', (e) => {
  ptr.seen = true; const [x, y] = at(e); ptr.x = x * 2 - 1; ptr.y = y * 2 - 1;
  if (ptr.lx != null && e.pointerType !== 'touch' && !isStill()) { const dx = clamp((e.clientX - ptr.lx) / vw, -.08, .08), dy = clamp((ptr.ly - e.clientY) / vh, -.08, .08); S.act = Math.min(1, S.act + (Math.abs(dx) + Math.abs(dy)) * 9); }
  ptr.lx = e.clientX; ptr.ly = e.clientY; hand(x, y, false, ptr.down); wake();
});
addEventListener('pointerdown', (e) => { if (e.button || e.target.closest?.('a,button')) return; const [x, y] = at(e); ptr.seen = ptr.down = true; ptr.x = x * 2 - 1; ptr.y = y * 2 - 1; getSelection()?.removeAllRanges(); hand(x, y, true, true); wake(); });
for (const k of ['pointerup', 'pointercancel']) addEventListener(k, () => { ptr.down = false; bones.drop(); hands.cave.drop(); for (const id in hands) if (coarse) hands[id].lift(); stage.hen.classList.remove('held'); if (coarse) spring.lift(); wake(); });
// the same things from the keyboard
addEventListener('keydown', (e) => { if (e.ctrlKey || e.metaKey || e.altKey) return; const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d && here('fall') && state('fall') === 'play') { e.preventDefault(); years.hand(clamp(.1 + .8 * S.fall.at + d * .12)); wake(); } if (e.key === ' ' && document.activeElement === document.body) { if (here('hen') && bones.playing) { e.preventDefault(); bones.help(); wake(); } if (here('watch') && spring.playing) { e.preventDefault(); spring.help(); wake(); } const h = hands[scenes[current]?.id]; if (h?.playing) { e.preventDefault(); h.help(); wake(); } } });
// a finger that holds something moves that thing; any other finger moves the page
addEventListener('touchstart', (e) => { let mine = bones.held > 0; if (here('watch') && state('watch') !== 'wait' && !e.target.closest('a,button')) { const f = e.touches[0], q = hit(watchS, f.clientX / vw, 1 - f.clientY / vh, within(scenes[current], sy), 2); mine = q && Math.hypot(q[0], q[1]) < 2.2; } const h = hands[scenes[current]?.id]; if (h?.playing && !here('toy') && !here('phone') && !e.target.closest('a,button')) { const y = e.touches[0].clientY / vh; mine = y > .10 && y < .70; } if (mine && e.cancelable) e.preventDefault(); }, { passive: false });
addEventListener('dragstart', (e) => e.preventDefault());
let mark = scrollY; addEventListener('scroll', () => { const y = scrollY; if (Math.abs(y - mark) > 12) { bar.classList.toggle('away', y > mark && y > vh * .8); mark = y; } }, { passive: true });
$('#up').onclick = () => { letGo(); scrollTo({ top: 0, behavior: 'instant' }); };
$('#sound').onclick = async (e) => { const b = e.currentTarget; if (!audio) { const [{ createAudio }, own] = await Promise.all([import('../audio.js'), import('./sounds.js')]); audio = createAudio(own); } if (audio.on) audio.stop(); else audio.start(); b.setAttribute('aria-pressed', String(audio.on)); wake(); };
const shell = createShell({ engine: () => engine, wake: () => wake(), letGo: () => letGo() }), motion = $('#motion'), setStill = (on, keep) => { root.classList.toggle('still', on); motion.setAttribute('aria-pressed', String(on)); if (keep) store.set('still', on ? '1' : '0'); letGo(); measure(); };
motion.onclick = () => setStill(!isStill(), true); matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', (e) => setStill(e.matches));

/* ---------- start ---------- */
motion.setAttribute('aria-pressed', String(isStill()));
function plain() { root.classList.add('dull'); root.classList.remove('lit', 'optic'); const n = document.createElement('p'); n.className = 'notice'; n.dataset.t = 'nogl'; n.textContent = t('nogl'); if (power() !== 'film') document.body.append(n); import('../life/reel.js').then(({ createReel }) => { reel = createReel(canvas, wake, () => n.remove(), 'after'); wake(); }); $$('#wood .btn,#fall .btn,.act-text .btn,.table > .opts .btn').forEach((b) => { b.hidden = true; }); for (const id of FINDS) state(id, 'told'); wake(); }
async function world() {
  const { createEngine } = await import('./world.js'); engine = filmed() ? null : createEngine(canvas, { wake }); if (!engine) return plain();
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); if (engine?.rash) setPower('auto'); if (!dead) { dead = true; engine = null; plain(); } }); root.classList.add('lit'); if (!coarse) root.classList.add('optic');
  await engine.warm(scenes[Math.max(0, scenes.findIndex((s) => scrollY < s.b))].id);
}
const chosen = store.get('lang') || (navigator.languages || [navigator.language]).map((l) => l.slice(0, 2).toLowerCase()).find((l) => l === 'vi' || l === 'en');
$$('.ask :is(h1,h2)').forEach(split); measure();
const pieces = [document.fonts.load('400 80px Head', 'Hà Nội').catch(() => {}), world().catch((e) => { console.error(e); engine = null; plain(); }), chosen === 'vi' ? setLang('vi') : null];
let arrived = 0; pieces.forEach((p) => Promise.resolve(p).catch(() => {}).then(() => $('.load')?.style.setProperty('--p', (++arrived / pieces.length).toFixed(2))));
Promise.race([Promise.allSettled(pieces), new Promise((r) => setTimeout(r, 9000))]).then(() => { root.classList.remove('loading'); current = null; wake(); shell.up(); setTimeout(() => $('.load')?.remove(), 1400); });
window.__up = true; new ResizeObserver(measure).observe(document.body); addEventListener('resize', measure); document.fonts?.ready.then(measure);
if (/[?&]stats/.test(location.search)) window.__after = { get stats() { return engine?.stats; }, get engine() { return engine; }, S, scenes, within, spot: (sc, q) => { const c = sc.cam(within(scenes[current], sy), S), f = unit(sub(c.ta, c.ro)), r = unit(cross([0, 1, 0], f)), u = cross(f, r), d = sub(q, c.ro), dot = (a, b) => a.reduce((v, x, i) => v + x * b[i], 0), z = dot(d, f), m = Math.min(vw, vh); return [.5 + dot(d, r) / z * c.f * m / vw, .5 - dot(d, u) / z * c.f * m / vh]; }, henS, watchS, keyS, woodS, hands, verdict, sower, years, bones, spring, thought };
