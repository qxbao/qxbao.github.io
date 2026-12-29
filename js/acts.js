// Two scenes that wait for the visitor. In one you hold your hand down until a god breaks, and make a sun out of what is left.
// In the other something looks back at you, and opens only while you keep still. Everything it knows was noticed on this page and stays in this browser.
import { button, pane, words as label } from './glass.js';
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), VOWEL = /[aeiouyà-ỹ]/i;

/* ---------- what the page noticed while it was being read ---------- */
export function createWatch() {
  const w = { t0: performance.now(), rest: {}, slow: {}, backs: 0, away: 0, moved: 0, changed: 0 }, seen = {}; let peak = 0, low = 0;
  document.addEventListener('visibilitychange', () => { if (document.hidden) w.away++; });
  return Object.assign(w, {
    at(id, dt) { if (!document.hidden) w.rest[id] = (w.rest[id] || 0) + dt; },
    hand(px) { w.moved += px; },
    // going back counts once each time someone turns round and climbs most of a screen
    road(y, vh) { if (y > peak || y > low + vh * .7) { peak = y; low = y; } else if (y < low) { if (peak - y > vh * .7 && peak - low <= vh * .7) w.backs++; low = y; } },
    ask(k) { seen[k] ||= performance.now(); },
    answer(k, before, now) { if (before && now && before[0] !== now[0]) w.changed++; if (!before && now && seen[k]) w.slow[k] ||= (performance.now() - seen[k]) / 1000; },
    clear() { w.t0 = performance.now(); w.rest = {}; w.slow = {}; w.backs = w.away = w.moved = w.changed = 0; },
    secs: () => (performance.now() - w.t0) / 1000,
  });
}

/* how fast the ash was stirred decides what kind of sun it becomes */
const HEAT = [[1, .20, .05], [1, .46, .11], [1, .74, .36], [.42, .66, 1]];
const heat = (v) => { const x = clamp(v) * 2.999, i = Math.floor(x), f = x - i; return HEAT[i].map((c, j) => c + (HEAT[Math.min(3, i + 1)][j] - c) * f); };

export function createActs({ t, mine, keep, isStill, sound, S, watch, wake, clashes }) {
  const $ = (s, r = document) => r.querySelector(s), quiet = 'a,input,textarea,.bar,.slider,dialog';
  const ptr = { x: 0, y: 0, down: false }, trail = new Float32Array(24);

  /* ============ the face ============ */
  const A = { box: $('#idol'), run: $('#idol').closest('.run'), btn: $('#strike'), chat: $('#idol .chat'), say: $('#idol .they'), name: $('#idol .name'), state: 'alive' };
  button(A.btn); pane(A.chat, 20); A.tx = label(A.btn);
  const f = S.idol = { x: .67, y: .53, h: 1.2, here: 0, say: 0, blink: 0, blow: 0, dead: 0, gather: 0, lit: 0, trail, hand: [0, 0], turn: [0, 0], hit: [.45, .42], flare: 9 };
  let line = null, wink = 3, mouth = 0, held = 0, step_ = -1, stirred = 0, spent = 0, bends = 0, dir = null, hold = false, tick = 0;
  // the pane is as large as the whole sentence from the start; the words only become visible
  const said = () => { const n = Math.floor(line.n), a = document.createElement('span'), b = document.createElement('span'); a.textContent = line.s.slice(0, n); b.textContent = line.s.slice(n); b.className = 'unsaid'; A.say.replaceChildren(a, b); };
  // a line, or one half of the thread: 'gist.idol#1'
  const words_ = (k) => { const [a, i] = k.split('#'); return i ? t(a).split('|')[i] : t(a); };
  const speak = (k, who = true) => { const s = words_(k); line = { k, s, n: isStill() ? s.length : 0, wait: .25, who }; said(); A.name.hidden = !who; A.chat.classList.toggle('mute', !who && !k.includes('#')); };
  const state = (s) => { A.state = s; A.box.dataset.state = s; A.tx.textContent = t(s === 'dark' ? 'idol.gather' : s === 'lit' ? 'gist.ask' : 'idol.hold'); A.half = 0; };
  function die(by) {
    if (f.dead) return; f.blow = 1; f.dead = .001; hold = false; mine.idol = by; if (by === 'a') mine.idolS = Math.max(1, Math.round(held)); keep(); sound('fall'); state('dying'); line = null; A.say.textContent = ''; wake();
    if (isStill()) { f.dead = 12; S.sun = heat(.5); mine.sun = .5; f.gather = f.lit = 1; state('lit'); speak(by === 'a' ? 'idol.dead' : 'idol.past', false); }
  }
  function light() { const v = clamp((stirred / Math.max(.4, spent) - .25) / 2.2); f.flare = 5 + Math.min(9, bends); mine.sun = +v.toFixed(2); mine.flare = f.flare; S.sun = heat(v); keep(); state('lit'); sound('sun'); speak(`idol.sun${Math.floor(v * 2.999) + (v > .97 ? 1 : 0)}`, false); }
  const down = (e) => { if (A.state === 'alive' || A.state === 'dark') { hold = true; if (e?.clientX != null && A.state === 'alive') f.hit = [clamp((e.clientX / innerWidth - f.x) * innerWidth / (S.vh || innerHeight) / f.h / .75 + .5, .2, .8), clamp((e.clientY / (S.vh || innerHeight) - (1 - f.y)) / f.h + .5, .15, .85)]; if (e?.currentTarget === A.btn) f.hit = [.42, .42]; if (isStill()) die('a'); wake(); } };
  A.box.addEventListener('pointerdown', (e) => { if (!e.button && !e.target.closest(quiet)) down(e); });
  A.btn.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); if (!e.repeat) down(); } });
  // once there is a sun again, the same button explains
  A.btn.addEventListener('click', () => { if (A.state !== 'lit' || A.half > 1) return; speak(`gist.idol#${A.half++}`, false); A.box.dataset.state = A.half > 1 ? 'over' : 'lit'; A.tx.textContent = t('gist.dark'); sound('choose'); wake(); });
  A.btn.addEventListener('keyup', () => { hold = false; }); A.btn.addEventListener('blur', () => { hold = false; }); A.btn.addEventListener('contextmenu', (e) => e.preventDefault());
  for (const k of ['pointerup', 'pointercancel', 'blur']) addEventListener(k, () => { hold = false; });

  function idol(dt, W, H, me) {
    const r = A.run.getBoundingClientRect(), q = clamp(-r.top / Math.max(1, r.height - H)), on = r.top < H * .75 && r.bottom > H * .3, still = isStill(); if (!on && me !== 'god') { f.here *= .9; return; }
    const tall = S.tall; f.x = tall ? .5 : .68; f.y = tall ? .70 : .52; f.h = tall ? .62 : 1.24; const k = (v) => 1 - Math.exp(-dt * v);
    f.here += ((on ? 1 : 0) - f.here) * (still ? 1 : k(1.6)); f.turn = [S.mx * .30, -S.my * .12 + .02 * Math.sin(S.t * .7)];
    wink -= dt; if (wink < -.18) wink = 2 + Math.random() * 4; f.blink = wink < 0 ? Math.sin(-wink / .18 * Math.PI) : 0;
    // where the hand has been, a little while back
    const to = [ptr.x || (tall ? 0 : .24), ptr.y || .1]; if (hold && A.state === 'dark') { to[0] += .22 * Math.cos(S.t * 3.2); to[1] += .26 * Math.sin(S.t * 3.2); }
    const px = f.hand[0], py = f.hand[1]; f.hand[0] += (to[0] - px) * k(7); f.hand[1] += (to[1] - py) * k(7); tick += dt; if (tick > .055) { tick = 0; trail.copyWithin(2, 0, 22); } trail[0] = f.hand[0]; trail[1] = f.hand[1];
    // someone is speaking
    let want = 0; if (line) { line.wait -= dt; if (line.wait <= 0 && line.n < line.s.length) { line.n = Math.min(line.s.length, line.n + dt * 40); const c = line.s[Math.floor(line.n) - 1] || ''; if (/[.?!,]/.test(c)) line.wait = .22; want = VOWEL.test(c) ? .9 : .25; said(); } } mouth += ((line?.who ? want : 0) - mouth) * k(20); f.say = mouth;
    if (A.state === 'alive') {
      if (step_ < 0 && f.here > .6 && q > .02) { step_ = 0; speak(mine.idol ? 'idol.o0b' : 'idol.o0'); }
      if (hold) { held += dt; f.blow = Math.min(1, f.blow + dt / 4.6); const s = f.blow > .80 ? 4 : f.blow > .52 ? 3 : f.blow > .28 ? 2 : f.blow > .04 ? 1 : 0; if (s > step_) { step_ = s; speak(`idol.o${s}`); sound('hammer'); } if (f.blow >= 1) die('a'); }
      else { if (f.blow > .05 && step_ > 0 && step_ < 9) { speak('idol.back'); step_ = 9; } f.blow = Math.max(0, f.blow - dt * .22); if (f.blow < .02 && step_ === 9) step_ = 0; }
      if (q > .84) die('b');
    } else {
      f.dead += dt;
      if (A.state === 'dying') { f.hand[0] = to[0]; f.hand[1] = to[1]; if (f.dead > 2.1 && !line) speak(mine.idol === 'a' ? 'idol.dead' : 'idol.past', false); if (f.dead > 6.4) { state('dark'); speak('idol.dark', false); } }
      if (A.state === 'dark') { const v = Math.hypot((f.hand[0] - px) * W / H * .5, (f.hand[1] - py) * .5); if (v > .0006) { stirred += v; spent += dt; const a = Math.atan2(f.hand[1] - py, f.hand[0] - px); if (dir != null && Math.abs(Math.atan2(Math.sin(a - dir), Math.cos(a - dir))) > 1.1) { bends++; dir = a; } dir ??= a; } f.gather = clamp(stirred / (2.4 * Math.min(1, W / H * 1.1))); S.sun = heat(clamp((stirred / Math.max(.4, spent) - .25) / 2.2)); if (f.gather >= 1) light(); }
      if (A.state === 'lit') { f.lit = Math.min(1, f.lit + dt / 2.2); }
    }
    A.btn.style.setProperty('--hold', A.state === 'dark' ? f.gather : f.blow);
  }

  /* ============ the eye ============ */
  const B = { box: $('#eye'), run: $('#eye').closest('.run'), line: $('#eye .gaze'), told: $('#eye .told'), again: $('#eye .again'), known: $('#known') };
  button(B.again); const e = S.eye = { open: 0, stare: 0, fall: 0, look: [0, 0] }; S.who = [0, 0, 0, 0];
  let quietFor = 0, last = performance.now(), i = -1, list = [], lid = 9, blinks = 0, done = false, falling = false, near = false, wantB = 0, stirredB = 0;
  const show = (s) => { if (B.line.textContent === s) return; B.line.textContent = s; B.line.classList.remove('on'); void B.line.offsetWidth; B.line.classList.toggle('on', !!s); };
  const n1 = (x) => x.toLocaleString(document.documentElement.lang, { maximumFractionDigits: x < 10 ? 1 : 0 });
  const span = (s) => (s < 90 ? t('eye.sec').replace('{n}', Math.max(1, Math.round(s))) : t('eye.min').replace('{n}', Math.round(s / 60)));
  function facts() {
    const top = Object.entries(watch.rest).filter(([k]) => k !== 'abyss').sort((a, b) => b[1] - a[1])[0], slow = Object.entries(watch.slow).sort((a, b) => b[1] - a[1])[0], out = [];
    out.push(['time', span(watch.secs())]);
    if (top && top[1] > 8) out.push(['rest', t(`place.${top[0]}`), span(top[1])]);
    if (slow && slow[1] > 3) out.push(['slow', t(`${slow[0]}.${slow[0] in PLAY ? 'h' : 'q'}`), span(slow[1])]);
    if (watch.changed) out.push(['changed', n1(watch.changed)]);
    if (watch.away) out.push(['away', n1(watch.away)]);
    if (watch.backs) out.push(['backs', n1(watch.backs)]);
    if (watch.moved > 9e3) out.push(['moved', n1(watch.moved * .0254 / 96)]);
    if (mine.idol) out.push([`idol.${mine.idol}`, span(mine.idolS || 1)]);
    return out;
  }
  const say = (x) => t(`eye.${x[0]}`).replace('{a}', x[1] || '').replace('{b}', x[2] || '');
  function lines() { const all = facts(), rank = ['idol.a', 'idol.b', 'changed', 'slow', 'away', 'backs', 'moved', 'rest']; const best = all.slice(1).sort((a, b) => rank.indexOf(a[0]) - rank.indexOf(b[0])).slice(0, 3).map(say); const odd = clashes(mine)[0]; if (odd) best[2] = t('eye.clash'); return [say(all[0]), ...best, t('eye.now')]; }
  function code() { const v = ['free', 'mean', 'again'].map((k) => (mine[k] || '')[0] || ''); return v.every(Boolean) ? v.join('') : 'x'; }
  function verdict() { const c = code(), [h, p] = t(`eye.v.${c}`).split('|'); $('h3', B.told).textContent = h; $('p', B.told).textContent = p; }
  function who() { const c = code(); S.who = c === 'x' ? [.5, 0, .5, 0] : [c[0] === 'b' ? 1 : 0, c[1] === 'a' ? 1 : 0, c[2] === 'a' ? 1 : 0, 1]; }
  function end() { done = true; falling = false; e.fall = 1; verdict(); show(''); B.box.dataset.state = 'told'; mine.eye = code(); mine.blinks = blinks; keep(); known(); wake(); }
  function known() { B.known.replaceChildren(...facts().map((x) => Object.assign(document.createElement('li'), { textContent: say(x) }))); }
  const PLAY = { river: 1, donkey: 1, room: 1, arm: 1, prison: 1, machine: 1 };
  B.again.onclick = () => { done = falling = false; e.fall = e.stare = 0; quietFor = 0; i = -1; blinks = 0; B.box.dataset.state = 'wait'; last = performance.now(); if (isStill()) end(); wake(); };
  // any sign of life
  const twitch = (hard) => { const n = performance.now(); if (falling || done || !near) { last = n; return; } if (quietFor > 1.6 && hard) { lid = 0; blinks++; show(t(blinks === 1 ? 'eye.blink1' : blinks === 2 ? 'eye.blink2' : 'eye.blink3')); i = -1; B.box.dataset.state = 'wait'; sound('blink'); wantB = 2.4; } last = n; quietFor = 0; };
  addEventListener('scroll', () => twitch(true), { passive: true }); addEventListener('keydown', () => twitch(true)); addEventListener('pointerdown', () => twitch(true));

  let fresh = 0;
  function eye(dt, W, H, me) {
    if (me === 'abyss' && (fresh += dt) > 1) { fresh = 0; known(); }
    const r = B.run.getBoundingClientRect(), q = clamp(-r.top / Math.max(1, r.height - H)); near = r.top < H * .12 && r.bottom > H * .9; if (me !== 'abyss' && !near) { e.open *= .92; return; }
    const still = isStill(), k = (v) => 1 - Math.exp(-dt * v), g = Math.min(1, 1 - e.stare * .5); lid += dt; stirredB *= Math.exp(-dt * 5); who();
    // closes quickly, waits, opens slowly
    const shut = lid < .13 ? lid / .13 : lid < .24 ? 1 : lid < .75 ? 1 - (lid - .24) / .51 : 0, want = r.top < H * .55 ? 1 : 0; e.lid = (e.lid || 0) + (want - (e.lid || 0)) * (still ? 1 : k(1.5)); e.open = e.lid * (1 - shut);
    e.look = [e.look[0] + (S.mx * (S.tall ? .06 : .17) * g + .006 * Math.sin(S.t * .9) - e.look[0]) * k(5), e.look[1] + (S.my * .07 * g + .005 * Math.sin(S.t * 1.3) - e.look[1]) * k(5)];
    if (still) { if (near && !done) end(); return; }
    if (falling) { e.fall = Math.min(1, e.fall + dt / 11.5); if (e.fall > .93) B.box.dataset.state = 'told'; if (e.fall >= 1) end(); return; }
    if (done) return;
    wantB -= dt;
    if (near && performance.now() - last > 260 && wantB < 0) quietFor += dt;
    if (quietFor > 1.5) { const EACH = 3.5, j = Math.floor((quietFor - 1.5) / EACH); if (i < 0) { list = lines(); B.box.dataset.state = 'look'; } if (j !== i && j < list.length) { i = j; show(list[j]); sound('tick'); } if (j >= list.length) { falling = true; show(''); B.box.dataset.state = 'fall'; verdict(); sound('fall'); return; }
      e.stare += (clamp((quietFor - 1) / (EACH * list.length)) * .55 + .45 - e.stare) * k(1.6);
    } else { e.stare += (0 - e.stare) * k(3); if (wantB < 0) show(''); }
  }

  /* ---------- the hand, for both ---------- */
  addEventListener('pointermove', (ev) => {
    const x = ev.clientX / innerWidth * 2 - 1, y = 1 - ev.clientY / (S.vh || innerHeight) * 2, d = Math.hypot((x - ptr.x) * innerWidth, (y - ptr.y) * (S.vh || innerHeight)) / 2; ptr.x = x; ptr.y = y; watch.hand(Math.min(d, 400));
    stirredB += d; if (stirredB > 7) { stirredB = 0; twitch(true); }
  }, { passive: true });
  if (mine.sun != null) { S.sun = heat(mine.sun); f.flare = mine.flare || 9; }
  state('alive'); B.box.dataset.state = 'wait';
  $('#forget').onclick = () => { for (const k of Object.keys(mine)) delete mine[k]; watch.clear(); S.sun = null; keep(); known(); const b = label($('#forget')); b.textContent = t('known.gone'); setTimeout(() => { b.textContent = t('known.clear'); }, 2600); };
  return {
    step(dt, W, H, me) { idol(dt, W, H, me); eye(dt, W, H, me); },
    // still running something of its own, even when nobody scrolls
    get busy() { return hold; },
    // the act laid on a line from 0 to 1, for the film
    film(id) { if (id === 'god') return A.state === 'alive' ? .02 + .26 * f.blow : A.state === 'dying' ? .30 + .32 * clamp(f.dead / 6.4) : A.state === 'dark' ? .62 + .22 * f.gather : .84 + .15 * f.lit; if (id === 'abyss') return falling || done ? .45 + .55 * e.fall : .03 + .11 * e.open + .30 * e.stare; return null; },
    reset() { Object.assign(f, { blow: 0, dead: 0, gather: 0, lit: 0 }); state('alive'); step_ = -1; held = stirred = spent = bends = 0; dir = null; line = null; A.say.textContent = ''; B.again.onclick(); },
    retext() { state(A.state); if (line) { line.s = words_(line.k); line.n = line.s.length; said(); } if (done) verdict(); known(); B.line.textContent = ''; },
    known,
  };
}
