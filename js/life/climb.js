// The way back up: five sizes where something can be done, one place each. What the visitor does to a scene is worked out here; what it looks like is in js/life/scenes/.
import { LIPIDS } from './scenes/self.js';
import selfS from './scenes/self.js';
import virusS from './scenes/virus.js';
import herdS from './scenes/herd.js';
import breedS from './scenes/breed.js';
import rulesS, { FORMS } from './scenes/rules.js';
import eggS from './scenes/egg.js';
import { createEgg } from './egg.js';
import netS from './scenes/net.js';
import beatS from './scenes/beat.js';
import { createNet } from './net.js';
import { createBeat } from './beat.js';
import mendS from './scenes/mend.js';
import { createLanding } from './landing.js';
import { createHerd } from './herd.js';
import { createBreed } from './breed.js';
import { BOX } from './film.js';
export function createClimb({ grown, S, sound, say, ray, wake, still, letGo }) {
  const $ = (s) => document.querySelector(s), stage = { virus: $('#virus'), herd: $('#herd'), breed: $('#breed'), egg: $('#one'), net: $('#net'), mend: $('#mend'), beat: $('#beat') }, scene = { self: selfS, virus: virusS, herd: herdS, breed: breedS, egg: eggS, rules: rulesS, net: netS, mend: mendS, beat: beatS }, set = (id, v) => { stage[id].dataset.state = v; }, state = (id) => stage[id]?.dataset.state;
  let me = '', p = 0, busy = 0, hand = null, held = false; const ready = new Set();
  // where on the ground of the scene the hand is
  const on = (x, y) => { const [{ ro: o }, d] = ray(scene[me], x, y, p), t = -o[2] / d[2]; return [o[0] + d[0] * t, o[1] + d[1] * t]; };
  const told = (id, key, who, ms = 1500) => { say(id, key, who); setTimeout(() => { if (state(id) !== 'wait') set(id, 'told'); }, ms); };
  const click = (sel, f) => document.querySelectorAll(sel).forEach((b) => { b.onclick = () => { letGo(); f(b); wake(); }; });

  /* membrane */
  let film = null; const F = S.film = { stir: 0 };
  function run(yes) { if (!film && yes) { try { film = new Worker(new URL('./film-run.js', import.meta.url), { type: 'module' }); film.onmessage = ({ data }) => LIPIDS.put(data); } catch (e) { console.warn(e); film = { postMessage() {} }; } } film?.postMessage({ on: yes }); }
  click('#self-b', () => { film?.postMessage({ scatter: true }); F.stir = 1; busy = 20; sound('scatter'); });

  /* dust, or not */
  const landing = createLanding({ S, sound, on: { land: () => say('virus', 'virus.0', 'virus'), pour: () => say('virus', 'virus.1', 'virus'), burst: () => say('virus', 'virus.2', 'virus'), done: () => { if (state('virus') !== 'wait') set('virus', 'told'); } } });
  click('#virus .btn', () => { set('virus', 'play'); hand = null; landing.start(); sound('choose'); say('virus', null); if (still()) landing.help(); });

  /* neighbours */
  const herd = createHerd({ S, sound, on: { more: (k) => say('herd', k, k === 'herd.f0' || k === 'herd.1' ? 'herd' : 'herdb'), done: (r) => { if (r === 1) told('herd', 'herd.2', 'herd'); else told('herd', 'herd.3', 'herd'); } } });
  click('#herd .btn', (b) => { const r = b.hasAttribute('data-fibre') ? 2 : 1; stage.herd.dataset.round = r; set('herd', 'play'); herd.start(r); sound('choose'); say('herd', r === 2 ? 'herd.f0' : 'herd.0', 'herd'); if (still()) { herd.drop(0, .5); herd.drop(2, -.5); } });

  /* a thousand generations */
  const breed = createBreed({ S, sound, on: { pour: (n) => { if (n < 5) say('breed', `breed.p${n}`, 'breed'); }, back: (n) => say('breed', `breed.${n}`, 'breed'), done: () => told('breed', 'breed.5', 'breed', 900) } });
  click('#breed .btn', () => { set('breed', 'play'); breed.start(); sound('choose'); say('breed', 'breed.0', 'breed'); });

  /* one becomes many */
  const egg = createEgg({ S, sound, on: { eight: () => say('egg', 'egg.1', 'egg'), sides: () => say('egg', 'egg.2', 'egg'), done: () => { grown(); told('egg', 'egg.3', 'egg', 900); } } });
  click('#one .btn', () => { set('egg', 'play'); egg.start(); sound('choose'); say('egg', 'egg.0', 'egg'); if (still()) egg.help(); });

  /* two rules */
  const U = S.rules = { hue: 0, feed: new Float32Array(32), form: 'print', now: 0 }; let fresh = 1; const forms = [...document.querySelectorAll('[data-form]')];
  const form = (k) => { U.form = k; U.want = FORMS[k]; fresh = 2; busy = 12; forms.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.form === k))); }; form('print'); busy = 0;
  click('[data-form]', (b) => { form(b.dataset.form); sound('choose'); });

  /* nine nerve cells */
  const net = createNet({ S, sound, on: { one: () => say('net', 'net.1', 'net'), half: () => say('net', 'net.2', 'net'), done: () => told('net', 'net.3', 'net', 2200) } }); let poked = -1;
  click('#net .btn', () => { set('net', 'play'); net.start(); sound('choose'); say('net', 'net.0', 'net'); if (still()) net.help(); });
  // the cell body nearest to the hand
  function poke(a, b, far) { let k = -1, d = far; net.somas.forEach((s, i) => { const l = Math.hypot(s[0] / 200 - a, s[1] / 200 - b); if (l < d) { d = l; k = i; } }); if (k >= 0 && k !== poked) net.fire(k); poked = k; }

  /* heart cells */
  const beat = createBeat({ S, sound, on: { one: () => say('beat', 'beat.1', 'beat'), done: () => told('beat', 'beat.2', 'beat') } });
  click('#beat .btn', () => { set('beat', 'play'); hand = null; beat.start(); sound('choose'); say('beat', 'beat.0', 'beat'); if (still()) beat.help(); });

  /* the edges of the cut */
  const M = S.mend = { gap: new Float32Array(64), at: null, done: 0 }; let sewn = 0, crept = 0, halfway = false, parting = 0; const open_ = () => { parting = .7; M.done = 0; halfway = false; }; open_(); M.gap.fill(1);
  click('#mend .btn', () => { set('mend', 'play'); open_(); sound('choose'); say('mend', 'mend.0', 'mend'); if (still()) sewn = 1; });
  function mend(dt) { const g = M.gap, play = state('mend') === 'play'; M.at = play && hand ? hand : null; const w = S.on === 'mend' && state('mend') === 'wait' && !M.done ? S.walk : -1;
    if (parting > 0) { parting -= dt; for (let i = 0; i < 64; i++) g[i] += (1 - g[i]) * Math.min(1, dt * 9); return; }
    // those who are left alone set out as well, from one end, and do not get all the way
    if (w >= 0) { for (let i = 0; i < 64; i++) { const v = Math.min(1, Math.max(0, (w * .80 - i / 63 + .10) / .22)); g[i] += (1 - .96 * v * v * (3 - 2 * v) - g[i]) * Math.min(1, dt * 3); } return; } if (sewn) { sewn = Math.min(64, sewn + dt * 30); for (let i = 0; i < sewn; i++) g[i] = Math.max(0, g[i] - dt * 1.5); }
    if (play && hand && Math.abs(hand[1]) < 1.8) { const u = (hand[0] / 9 + .5) * 63; for (let i = 0; i < 64; i++) g[i] = Math.max(0, g[i] - dt * .95 * Math.exp(-((i - u) ** 2) / 26)); crept += dt; if (crept > .16) { crept = 0; sound('crawl'); } }
    // whoever is being pulled along drags the neighbours too
    for (let k = 0; k < 2; k++) for (let i = 1; i < 63; i++) g[i] += ((g[i - 1] + g[i + 1]) / 2 - g[i]) * Math.min(.4, dt * (play || M.done ? 2.2 : 0)); let sum = 0, n = 0; for (let i = 9; i < 55; i++) { sum += g[i]; n++; } sum /= n;
    if (play && !halfway && sum < .5) { halfway = true; say('mend', 'mend.1', 'mend'); } if (play && sum < .20 && !M.done) { M.done = .01; sewn = 0; sound('close'); told('mend', 'mend.2', 'mend'); } if (M.done) { for (let i = 0; i < 64; i++) g[i] = Math.max(0, g[i] - dt * .3); M.done = Math.min(1, M.done + dt * 1.6); } }

  return {
    has: (id) => id in scene, get busy() { return busy > 0 || herd.playing || landing.busy || egg.busy || net.busy || beat.busy || breed.playing || state('mend') === 'play' || (M.done > 0 && M.done < 1); }, herd, landing, egg, net, beat, breed, M, form,
    step(dt, ids, now, q, quiet) { if (me !== now) { for (const id in stage) if (id !== now && state(id) === 'play') { set(id, 'wait'); if (id === 'herd') herd.rest(); if (id === 'virus') landing.rest(); if (id === 'egg') egg.rest(); if (id === 'net') net.rest(); if (id === 'beat') beat.rest(); if (id === 'breed') breed.rest(); } if (now === 'rules' || now === 'egg' || now === 'beat' || now === 'self' || now === 'bottom') busy = Math.max(busy, 9); hand = null; } me = now; p = q; busy = Math.max(0, busy - dt); const go = !quiet || busy > 0;
      run((ids.includes('self') || now === 'bottom') && go && !document.hidden); F.stir = Math.max(0, F.stir - dt * .5); if (now === 'self' && S.walk > .10 && S.walk < .30) F.stir = Math.max(F.stir, .8);
      // with motion switched off there is still something to see
      if (quiet) { if (ids.includes('egg') && !ready.has('egg')) { ready.add('egg'); egg.step(.02); } if (ids.includes('beat') && !beat.busy) beat.step(.0001); if (ids.includes('herd') && !ready.has('herd')) { ready.add('herd'); for (let i = 0; i < 40; i++) herd.step(.03); } if (ids.includes('breed') && !ready.has('breed')) { ready.add('breed'); for (let i = 0; i < 70; i++) breed.step(.05); } }
      if (ids.includes('virus')) landing.step(quiet && !landing.busy ? 0 : dt, me === 'virus' ? hand : null);
      if (ids.includes('egg')) egg.step(quiet && !egg.busy ? 0 : dt);
      if (ids.includes('net')) net.step(quiet && !net.busy ? 0 : dt); if (ids.includes('beat')) beat.step(quiet && !beat.busy ? 0 : dt, me === 'beat' ? hand : null);
      if (ids.includes('herd')) herd.step(quiet && !herd.playing ? 0 : dt); if (ids.includes('breed')) breed.step(quiet && !breed.playing ? 0 : dt); if (ids.includes('mend')) mend(dt);
      if (ids.includes('rules')) { const f = U.feed; f[4] += (U.want[0] - f[4]) * (f[4] ? 1 : 1); f[5] = U.want[1]; f[6] = fresh > 0 ? 1 : 0; f[7] = (U.form.length * 7.3) % 50; if (fresh > 0) fresh--; U.hue += ((U.form === 'spots' ? 1 : U.form === 'maze' ? .45 : 0) - U.hue) * Math.min(1, dt * 1.5); U.now = quiet && busy > 0; if (!(hand && held)) f[3] = 0; } },
    point(x, y, down, first) { held = down; if (!(me in scene)) return; hand = on(x, y); const [a, b] = hand;
      if (me === 'self') film?.postMessage({ push: Math.abs(a) < BOX[0] / 2 && Math.abs(b) < BOX[1] / 2 ? [a + BOX[0] / 2, b + BOX[1] / 2, 1.2] : null });
      if (me === 'herd' && first && state('herd') === 'play') herd.drop(Math.max(-7, Math.min(7, a)), Math.max(-4.4, Math.min(4.4, b)));
      if (me === 'breed' && first && state('breed') === 'play' && !breed.pour(a, b) && breed.playing) say('breed', 'breed.wait', 'breed');
      if (me === 'egg' && state('egg') === 'play') egg.touch(a, b);
      if (me === 'net' && state('net') === 'play') { if (first) poked = -1; poke(a, b, first ? .8 : .45); }
      if (me === 'rules' && down) { S.rules.feed.set([a / 16 + .5, b / 10 + .5, .03, 1], 0); busy = Math.max(busy, 6); } wake(); },
    lift() { held = false; if ((me === 'mend' || me === 'beat') && matchMedia('(pointer: coarse)').matches) hand = null; if (me === 'self') film?.postMessage({ push: null }); },
  };
}
