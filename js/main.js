import { glide } from './glide.js';
import { createShell } from './shell.js';
import { filmed, power, setPower } from './power.js';
import { pulse } from './scenes/relics.js';
import { graph, run, kana, map, wheel, gate, trail } from './demos.js';
import { play, hull, paper } from './plays.js';
import { button, pane, panes, words as label } from './glass.js';
import { toss } from './toss.js';
import { load, save, createOracle } from './choices.js';
import { createActs, createWatch } from './acts.js';
import { ECHO } from './games-more.js';
import { createGames } from './games.js';
import { EN as PLAYED } from './lines-play.js';
import { EN as DEEPER } from './lines-deep.js';
import { EN as THREAD } from './lines-thread.js';
import { DEEP } from './games-deep.js';
import { talk, clashes, EN as TALK, TREES, ENDS } from './talk.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (v) => v * v * (3 - 2 * v);
const store = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch { /* private window */ } } };
const coarse = matchMedia('(pointer: coarse)').matches;
const isStill = () => root.classList.contains('still');
let round = +(store.get('round') || 0) || 0;

$$('.opts button,.btn,.ctl button,.act button,.keys button,.reel-nav button,#replay,#copy,#quick,.x').forEach(button);

/* ---------- words: English lives in the page, Vietnamese in vi.js ---------- */
const EN = {
  'graph.some': 'Change {f}: run {n} of {all} tests.', 'graph.full': 'A change to go.mod can touch anything, so all 8 tests run.',
  'run.l1': '{a}: scope is 2 folders, 3 checks', 'run.l2': '{a}: written in its own worktree', 'run.l3': '{a}: 4 affected tests, 1 failed',
  'run.l4': '{a}: fixed from the review', 'run.l5': '{a}: 4 tests pass, evidence saved', 'run.l6': 'Done and committed',
  'id.one': 'one common spelling', 'id.many': 'several spellings, so rules decide',
  'toss.heads': 'Toss {n}: heads', 'toss.tails': 'Toss {n}: tails', 'toss.again': 'Replay toss {n}',
  'toss.even': 'The HMAC gives {x}, an even number.', 'toss.odd': 'The HMAC gives {x}, an odd number.',
  'map.id': 'IDaaS platform', 'map.erp': 'ERP on Odoo', 'map.brand': 'Brand protection', 'map.engine': 'AI workflow platform', 'map.mkt': 'AI marketing platform',
  'gate.wait': 'Waiting for you. It goes no further until you say so.', 'gate.dead': 'A machine just died.', 'gate.back': 'Picked up where it stopped.', 'gate.done': 'You approved it. Done.', 'gate.q': '{n} waiting for you, {m} published.',
  'dev.below': 'There is one more stone, at the foot of the mountain.', 'cave.under3': 'No old plank is left. The work is still by the same person.', 'ward.wait': 'Then they wait. Until you nod, they stay exactly where they are.',
  'end.copied': 'Copied', 'ui.menu': 'Menu', 'ui.pause': 'Pause motion', 'rail.age': '{y}, age {a}',
  'or.hit': 'It guessed you. {h} of {n} so far, {p}%.', 'or.miss': 'You got away. It has guessed {h} of {n}, {p}%.',
  'last.kept': 'Kept. It will be waiting by the window.', 'hero.kept': 'Last time, asked what living is for, you wrote: “{x}”', 'hero.again': 'You have been here {n} times before.', 'hero.once': 'You have been here once before.',
  'back.free.a': 'You said you could have stopped scrolling at any time. You didn’t.', 'back.free.b': 'You said you never could have stopped scrolling. So this sentence isn’t your fault either.',
  'back.ship.a': 'You kept the ship and gave up the planks.', 'back.ship.b': 'You said a new ship. Your own body swaps most of its cells too, and you still answer to your name.',
  'back.god.a': 'You saw the calm god. The other one was made of the same dust.', 'back.god.b': 'You saw the drunk god. The other one was made of the same dust.', 'back.god.c': 'You refused to pick a god.',
  'back.again.a': 'You would live it all again. He would have liked you.', 'back.again.b': 'Once was enough. The wheel below doesn’t mind.',
  'back.mean.a': 'With nothing given, you chose to make a meaning.', 'back.mean.b': 'With nothing given, you went on anyway.',
  'back.donkey': 'You saved a donkey by being unreasonable.', 'back.machine.a': 'You plugged into the machine. This page is one, a little.', 'back.machine.b': 'You stayed out of the machine, and then kept looking at this one.',
  'back.prison.a': 'You stayed silent for a stranger.', 'back.prison.b': 'You talked. So did the other one.',
  'back.hits': 'You struck the idol {n} times.', 'back.hit': 'You struck the idol once.', 'back.or': 'Trying to be unpredictable, you were guessed {p}% of the time.',
  'back.none': 'You answered nothing. That is also an answer, and an old one.',
  'idol.gather': 'Hold to gather the ash',
  'idol.o0': 'You need me more than I need you.', 'idol.o0b': 'You killed me last time. And yet here I am.', 'idol.o1': 'Without me, who tells you what is right and what is wrong?', 'idol.o2': 'Without me, when you suffer, what is it for?', 'idol.o3': 'You will have to answer for all of it yourself.', 'idol.o4': 'Very well.', 'idol.back': 'I thought so.',
  'idol.dead': 'God is dead. And it was you who killed Him.', 'idol.past': 'You never struck Him. You only walked past. That was enough.', 'idol.dark': 'It is dark now. Move your hand, gather the ash, and make another sun.',
  'idol.sun0': 'A red sun, made slowly. It is yours, so you will have to keep it burning.', 'idol.sun1': 'A golden sun, made without hurry. It is yours, so you will have to keep it burning.', 'idol.sun2': 'A white sun, made by a restless hand. It is yours, so you will have to keep it burning.', 'idol.sun3': 'A blue sun. The hottest ones burn out first. It is yours now.',
  'eye.sec': '{n} seconds', 'eye.min': '{n} minutes', 'eye.time': 'You have been here for {a}.', 'eye.rest': 'You stayed longest {a}: {b}.', 'eye.slow': 'At “{a}” you hesitated for {b}.', 'eye.changed': 'Times you changed your answer: {a}. You thought nobody saw.', 'eye.away': 'Times you left this page: {a}. It waited.', 'eye.backs': 'Times you turned back to look for something: {a}.', 'eye.moved': 'Your hand has travelled {a} metres to get here.', 'eye.idol.a': 'You killed a god with {a} of holding on.', 'eye.idol.b': 'You walked past a god, and He died of it.', 'eye.clash': 'You have contradicted yourself. You know where.', 'eye.now': 'And now you are sitting quite still.',
  'eye.blink1': 'You moved. It blinked.', 'eye.blink2': 'Again. It has more patience than you.', 'eye.blink3': 'It can wait. It has nothing else to do.',
  'eye.v.aaa': 'The child|You believe you are free, you make your own meaning, and you would live it all again. Nietzsche had the same word for this person: a child. Children don’t pay rent yet.', 'eye.v.aab': 'The maker|You are free, you make your own meaning, and once is enough. You will leave something useful behind, and be correcting it on the last evening.', 'eye.v.aba': 'The walker|You ask for no meaning and still want the same road again. Camus would like to know where you bought the shoes.', 'eye.v.abb': 'The guest|Free, no meaning required, and once will do. You came, looked closely and went home. Very polite, as far as the universe is concerned.',
  'eye.v.baa': 'The one who loves fate|You never could have stopped, you still make a meaning, and you want all of it back. He called that amor fati. It is easier to write than to live.', 'eye.v.bab': 'The storyteller|Everything was settled beforehand, and you tell it as your own story anyway, once. Nobody listening needs to know the ending came first.', 'eye.v.bba': 'The clock keeper|No freedom, no meaning, and one more time, please. You are slightly more frightening than this abyss.', 'eye.v.bbb': 'The abyss|No freedom, no meaning, and once is enough. It looked at you and took you for a mirror. And still you scrolled this far.', 'eye.v.x': 'The stranger|You left at least one of the three big questions unanswered: freedom, meaning, living it again. So the eye at the bottom doesn’t know what to call you yet.',
  'place.rocken': 'in the church', 'place.clockwork': 'inside the clockwork', 'place.cave': 'in the cave', 'place.tragedy': 'at the temple', 'place.sils': 'on the road that returns', 'place.god': 'before the god', 'place.void': 'in the dark, with a lantern', 'place.rope': 'on the rope', 'place.river': 'by the river', 'place.donkey': 'with the donkey', 'place.room': 'in the sealed room', 'place.arm': 'with the arm', 'place.prison': 'between two prisoners', 'place.machine': 'in front of the machine', 'place.hammer': 'by the idol', 'place.turin': 'in Turin', 'place.white': 'by the window',
  'known.gone': 'Erased',
  'back.idol.a': 'You killed a god, and then had to make your own sun.', 'back.idol.b': 'You killed a god by walking past.', 'back.eye.x': 'You held the gaze of the abyss. It still has no name for you.', 'back.eye.y': 'You held the gaze of the abyss. It called you: {x}.',
  ...TALK, ...PLAYED, ...DEEPER, ...THREAD,
};
$$('[data-t]').forEach((e) => { EN[e.dataset.t] = e.textContent || EN[e.dataset.t]; });
$$('[data-ta]').forEach((e) => { EN[e.dataset.ta] ??= e.getAttribute(e.tagName === 'IMG' ? 'alt' : 'aria-label'); });
let words = EN;
const t = (k) => words[k] ?? EN[k] ?? k;

/* ---------- sound: built only when someone asks for it ---------- */
let audio = null;
const sound = (k) => audio?.on && audio.hit(k);
pulse.heard = (loud, bpm) => audio?.on && audio.beat(loud, bpm);
const soundBtn = $('#sound');
soundBtn.onclick = async () => {
  audio ||= (await import('./audio.js')).createAudio();
  if (audio.on) await audio.stop(); else await audio.start();
  const on = soundBtn.getAttribute('aria-pressed') !== 'true';
  soundBtn.setAttribute('aria-pressed', String(on));
};

/* ---------- what the visitor answers ---------- */
const mine = load();
const PARA = ['river', 'donkey', 'room', 'arm', 'prison', 'machine'];                    // the absurd arguments: each answer changes the world it was given in
const watch = createWatch(), S = { picks: Object.fromEntries(PARA.map((k) => [k, [0, 0, 0]])), t: 6, mx: 0, my: 0, px: 0, py: 0, tall: false, strike: 0, planks: undefined, hits: 0, hit: null };
function paintChoices() { $$('[data-c]').forEach((g) => $$('button', g).forEach((b) => b.setAttribute('aria-pressed', String(mine[g.dataset.c] === b.dataset.v)))); $$('[data-r]').forEach((p) => { const v = mine[p.dataset.r]; p.hidden = !v; p.textContent = v ? t(`${p.dataset.r}.r${v}`) : ''; }); }
$$('[data-c]').forEach((g) => { g.onclick = (e) => { const b = e.target.closest('button'); if (!b) return; watch.answer(g.dataset.c, mine[g.dataset.c], b.dataset.v); mine[g.dataset.c] = b.dataset.v; save(mine); paintChoices(); readBack(); sound('choose'); wake(); }; });
/* some of the work is not lying in the open: it is under the planks, behind a door that wants a yes, or at the foot of the mountain */
const hidden = $$('[data-when]'); let whisper = '';
function settle(shut) {
  for (const e of hidden) {
    const [k, n] = e.dataset.when.split(':'), on = +(mine[k] || 0) >= +n; if (on ? !e.hidden : e.hidden || !shut) continue;
    e.hidden = !on; if (on && shut !== true) { e.classList.add('arrive'); if (k === 'stone') whisper = 'dev.below'; wake(); }
  }
  $('.ward .opts').hidden = !!mine.let;
  $('#under').textContent = t(mine.under > 2 ? 'cave.under3' : 'cave.under');
}
settle(true);
const dig = (v) => { const n = v > 85 ? 3 : v > 52 ? 2 : v > 18 ? 1 : 0; if (n > (mine.under || 0)) { mine.under = n; save(mine); settle(); sound('glass'); } };
$('#let').onclick = () => { mine.let = 1; save(mine); $('.ward .said').textContent = ''; settle(); sound('sun'); nudge(1); $('.lead').scrollIntoView({ block: 'start', behavior: isStill() ? 'instant' : 'smooth' }); };
$('#wait').onclick = () => { $('.ward .said').textContent = t('ward.wait'); sound('tick'); };
function readBack() {
  const out = [], n = mine.hits || 0;
  for (const k of ['free', 'ship', 'god', 'again', 'mean']) if (mine[k]) out.push(t(`back.${k}.${mine[k][0]}`));
  if (mine.idol) out.push(t(`back.idol.${mine.idol}`));
  if (mine.eye) out.push(mine.eye === 'x' ? t('back.eye.x') : t('back.eye.y').replace('{x}', t(`eye.v.${mine.eye}`).split('|')[0].toLowerCase()));
  if (mine.donkey) out.push(t('back.donkey'));
  if (mine.prison) out.push(t(`back.prison.${mine.prison}`));
  if (mine.machine) out.push(t(`back.machine.${mine.machine}`));
  for (const k of ['doubt', 'others', 'dream', 'stone', 'shadow', 'snake']) if (mine[k]) out.push(t(`back.${k}.${mine[k]}`).replace('{x}', t(`who.${mine.othersX}`)));
  for (const k of DEEP) if (mine[k]) out.push(t(`back.${k}.${mine[k]}`).replace('{n}', mine.deskN));
  if (mine.luck) out.push(t(`back.luck.${mine.luck}`));
  if (mine.trial) out.push(t('back.trial').replace('{n}', mine.trialN));
  if (mine.why) out.push(t('back.why').replace('{x}', t(`why.n.${mine.whyX}`)).replace('{n}', mine.whyN));
  if (mine.letters) out.push(mine.letters.length === 2 ? t('back.letters').replace('{x}', t(`letters.e.${mine.letters}`).split('|')[0]) : t(`back.letters.${mine.letters}`));
  if (n) out.push(t(n === 1 ? 'back.hit' : 'back.hits').replace('{n}', n));
  if (mine.orN >= 8) out.push(t('back.or').replace('{p}', Math.round(mine.orH / mine.orN * 100)));
  $('#back').replaceChildren(...(out.length ? out : [t('back.none')]).map((x) => Object.assign(document.createElement('li'), { textContent: x })));
  // two answers that cannot both be kept, and how much of the arguments is still unwalked
  const roads = Object.values(mine.seen || {}).join(' ').split(' ').filter(Boolean).length, odd = clashes(mine), box = $('#clash');
  box.hidden = Object.keys(TREES).filter((k) => mine[k]).length < 2;
  $('ul', box).replaceChildren(...(odd.length ? odd : ['clash.none']).map((k) => Object.assign(document.createElement('li'), { textContent: t(k) })));
  $('.count', box).textContent = t('clash.roads').replace('{n}', roads).replace('{m}', ENDS);
  const kept = $('#kept'), said = mine.answer ? t('hero.kept').replace('{x}', mine.answer) : round > 1 ? t('hero.again').replace('{n}', round) : round === 1 ? t('hero.once') : '';
  kept.textContent = said; kept.hidden = !said;
}
const planks = $('#planks');
const row = hull(planks), bird = { el: $('.egg .who'), on: false, here: 0 };
planks.oninput = () => { S.planks = planks.value / 100; dig(+planks.value); planks.style.setProperty('--v', `${planks.value}%`); if (Math.abs((planks.at || 0) - planks.value) > 9) { planks.at = +planks.value; sound('plank'); } wake(); };

const oracle = createOracle(), score = $('.score'), tape = trail($('.tape')); let lastSay = null;
const tell = () => { if (lastSay) score.textContent = t(lastSay.right ? 'or.hit' : 'or.miss').replace('{h}', lastSay.hits).replace('{n}', lastSay.n).replace('{p}', Math.round(lastSay.hits / lastSay.n * 100)); };
function press(v) { engine?.stroke(v ? .8 : .2, .5, v ? .5 : -.5, 0, .01); nudge(.4); lastSay = oracle.press(v); mine.orH = lastSay.hits; mine.orN = lastSay.n; if (lastSay.n >= 8 && !mine.ward) { mine.ward = 1; settle(); sound('glass'); } save(mine); tell(); readBack(); sound('key'); tape.add({ v, right: lastSay.right, g: lastSay.right ? v : 1 - v }); }
$$('.keys button').forEach((b) => { b.onclick = () => press(+b.dataset.k); });
$('.keys').onkeydown = (e) => { const v = { ArrowLeft: 0, ArrowRight: 1 }[e.key]; if (v != null) { e.preventDefault(); press(v); } };

$('#answer').value = mine.answer || '';
// whoever made this page answers too, but only after the visitor has
const own = $('.own > div'); own.hidden = !mine.answer;
$('#last').onsubmit = (e) => { e.preventDefault(); mine.answer = $('#answer').value.trim(); save(mine); if (own.hidden === !!mine.answer) own.hidden = !mine.answer; if (mine.answer) own.scrollIntoView({ block: 'nearest', behavior: isStill() ? 'instant' : 'smooth' }); readBack(); const b = label($('#last button')); b.textContent = t('last.kept'); sound('choose'); setTimeout(() => { b.textContent = t('last.keep'); }, 3200); };

/* ---------- demos ---------- */
const nudge = (v) => { S.act = Math.min(1, (S.act || 0) + v); wake(); };
// while the statue is being argued about, it faces the way of the god that was chosen
let arguing = false; const godly = () => (arguing && mine.god ? { a: 0, b: 1, c: .5 }[mine.god[0]] : null);
const demos = {
  graph: graph(t, isStill, () => { S.strike = Math.max(S.strike, .5); S.hit = null; nudge(.3); }),
  run: run(t, isStill, (v) => { S.stand = v ?? godly(); wake(); }),
  kana: kana(t, isStill), map: map(t, () => nudge(.5), () => isStill()), toss: toss(t, isStill, sound, (w) => { Object.assign(S, w); wake(); }), reel: wheel(isStill),
  flow: gate($('#flow'), t, isStill, () => { sound('choose'); nudge(1); }), posts: gate($('#posts'), t, isStill, () => { sound('key'); nudge(.7); }),
};
const plays = $$('.play').map((c) => { const k = c.dataset.play, p = play(c); return { ...p, k, on: false }; });

const was = Object.fromEntries(Object.keys(TREES).map((k) => [k, mine[k] || '']));
// an argument can move the world it stands in: a god turns the statue, a cause strikes it
const talks = $$('[data-tree]').map((el) => talk(el, { t, mine, isStill, keep: () => { save(mine); readBack(); }, onStep(k, p) {
  watch.answer(k, was[k], p); was[k] = p || was[k];
  sound(p.length === 2 ? 'glass' : 'choose'); nudge(p.length === 2 ? 1 : .6);
  if (k === 'god') { arguing = true; S.stand = godly(); }
  if (k === 'cause' && p) { S.strike = 1; S.hit = null; }
} }));

/* the two scenes that wait for the visitor */
const acts = createActs({ t, mine, keep: () => { save(mine); paintChoices(); readBack(); }, isStill, sound, S, watch, wake: () => wake(), clashes });

/* the ten that are played; the demon at the end winds the whole page back */
const games = createGames({ t, mine, keep: (all) => { save(mine); paintChoices(); readBack(); settle(); if (all) talks.forEach((d) => d.sync()); }, isStill, sound, S, wake: () => wake(), clashes, turn: (back) => (back ? rewind() : again()) });

/* the display face draws capitals as blackletter; a run of them, as in IDaaS or AI, is set in the reading face instead */
const ACRO = /(?<![\p{L}\d])(?:[A-Z]{2,}[a-z]?[A-Z]*|[A-Z]+[a-z]+[A-Z]{1,2})(?![\p{L}\d])/gu;
function acronyms() { $$('h2,h3,h4,.bridge,.planks span,.q').forEach((e) => { const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT), n = []; while (w.nextNode()) if (!w.currentNode.parentElement.classList.contains('ac')) n.push(w.currentNode); for (const x of n) { const p = x.data.split(ACRO), m = x.data.match(ACRO); if (m) x.replaceWith(...p.flatMap((s, i) => (i < m.length ? [s, Object.assign(document.createElement('span'), { className: 'ac', textContent: m[i] })] : [s]))); } }); }

/* questions arrive a word at a time */
function split(e) {
  const text = e.textContent;
  e.replaceChildren(...text.split(' ').flatMap((w, i) => { const s = document.createElement('span'); s.className = 'wd'; s.textContent = w; s.style.cssText = `--i:${i};--dx:${((i * 37) % 60) - 30}px;--dr:${((i * 53) % 14) - 7}deg`; return i ? [' ', s] : [s]; }));
}
async function setLang(lang) {
  words = lang === 'vi' ? { ...EN, ...(await import('./vi.js')).default } : EN;
  root.lang = lang;
  $$('[data-t]').forEach((e) => { e.textContent = t(e.dataset.t); });
  $$('.ask h2').forEach(split); acronyms();
  $$('[data-ta]').forEach((e) => e.setAttribute(e.tagName === 'IMG' ? 'alt' : 'aria-label', t(e.dataset.ta)));
  $('#lang').setAttribute('aria-label', lang === 'vi' ? 'Switch to English' : 'Đổi sang tiếng Việt');
  $('#motion').setAttribute('aria-label', t('ui.pause'));
  demos.map.label(); demos.kana.show(); demos.run.retext(); demos.toss.retext(); demos.flow.retext(); demos.posts.retext(); settle(); if ($('.ward .said').textContent) $('.ward .said').textContent = t('ward.wait'); talks.forEach((d) => d.retext()); acts.retext(); games.retext(); paintChoices(); tell(); readBack(); measure();
}
$('#lang').onclick = () => { const l = root.lang === 'vi' ? 'en' : 'vi'; store.set('lang', l); setLang(l); };

/* ---------- where every scene begins and ends, measured only when the layout changes ---------- */
const scenes = $$('.scene').map((el) => ({ el, id: el.dataset.scene, at: +el.dataset.at || 0, year: el.dataset.year, age: el.dataset.age, a: 0, b: 1, knee: 1 }));
const asks = $$('.ask').map((el) => ({ el, top: 0, h: 1 })), hushed = $$('[data-calm]').map((el) => ({ el, k: +el.dataset.calm || 1, end: !!el.closest('[data-scene=white],[data-scene=why]'), stage: el.closest('.act-stage,.para-stage'), on: 0, x: 0, y: 0, w: 0, h: 0 }));
const bar = $('.bar'), rail = $('.slider'), thumb = $('i', rail), tag = $('b', rail);
const lvh = $('#tall'); let vw = 0, vh = 0, pageH = 1, grip = 60;
const top = (e) => e.getBoundingClientRect().top + scrollY;
const HALF = .65; let held = [];
function measure() {
  for (const e of held) e.style.cssText = ''; held = [];
  // the tallest the screen gets: a phone's address bar may come and go without anything being measured or drawn again
  vw = S.vw = root.clientWidth; vh = S.vh = lvh.offsetHeight || innerHeight;
  S.tall = vh > vw * 1.05;
  pageH = Math.max(1, root.scrollHeight - vh);
  scenes.forEach((s, i) => { const y = top(s.el); s.top = y; s.a = i ? y - vh : 0; if (i) scenes[i - 1].b = s.a; s.last = [...s.el.children].findLast((e) => !e.hidden); const r = $('.run', s.el); s.knee = r ? top(r) + r.offsetHeight - vh * .6 : 0; });
  scenes.at(-1).b = pageH;
  asks.forEach((a) => { const p = a.el.parentElement; a.top = top(p); a.h = p.offsetHeight; });
  hushed.forEach((c) => { const r = c.el.getBoundingClientRect(); c.x = r.left; c.y = r.top + scrollY; c.w = r.width; c.h = r.height; });
  grip = Math.max(40, vh * vh / root.scrollHeight); thumb.style.height = `${grip}px`;
  demos.graph.draw(); demos.map.draw(); wake();
}
/* the spectacle takes the first stretch of a scene; from the knee on the camera only drifts, so there is something calm to read over */
const within = (s, y) => { const q = (y - s.a) / Math.max(1, s.b - s.a); if (!s.at) return q; const k = clamp((s.knee - s.a) / (s.b - s.a), .1, .95); return q < k ? q / k * s.at : s.at + (q - k) / (1 - k) * (1 - s.at); };

/* ---------- the passage between two ages: the words do not scroll away, the camera goes through them; and the year is counted over ---------- */
/* ---------- what the scenes remember of one another: one line on the way in, and a mark on the picture for as long as the scene lasts ---------- */
const hint = Object.assign(document.createElement('p'), { className: 'hint' }), scar = { k: [0, 0, 0, 0], at: [.5, .5] }; hint.setAttribute('role', 'status'); document.body.append(hint);
let lift = 0, hinted = '', hintEnds = 0;
function echo(me, b, y, dt, still) {
  const e = S.over ? null : ECHO.find((r) => r[0] === me.id && r[1](mine)), g = still ? 1 : 1 - Math.exp(-dt * .9);
  for (let i = 0; i < 4; i++) scar.k[i] += ((e && e[3] === i && !b ? 1 : 0) - scar.k[i]) * g;
  const f = still ? 1 : 1 - Math.exp(-dt * 1.5); scar.at[0] += ((S.mx + 1) / 2 - scar.at[0]) * f; scar.at[1] += ((S.my + 1) / 2 - scar.at[1]) * f;
  const now = performance.now(), key = e ? `${me.id}/${e[2]}` : ''; if (e && !b && hinted !== key && y > me.top + vh * .15 && y < me.top + vh * 1.6) { hinted = key; hint.textContent = t(`echo.${e[2]}`); hint.classList.add('on'); hintEnds = now + 6500; }
  if (whisper && !b && me.id === 'stone') { hint.textContent = t(whisper); whisper = ''; hinted = 'low'; hint.classList.add('on'); hintEnds = now + 7000; }
  if (hintEnds && (now > hintEnds || (!e && hinted !== 'low') || b)) { hintEnds = 0; hint.classList.remove('on'); }
  if (!e && !b && !hintEnds) hinted = '';
}
// the same marks, for films
function marks(c, W, H, lit) {
  const [p, q, s, d] = scar.k, m = Math.min(W, H); c.save(); c.globalCompositeOperation = 'source-over';
  if (p > .02) for (let i = -9; i < 10; i++) { c.globalAlpha = p * .8; c.fillStyle = '#050308'; c.fillRect(W / 2 + (i + .1 * Math.sin(S.t * .2)) * m / 5.2, 0, m * .03, H); c.globalAlpha = p * .25; c.fillStyle = lit; c.fillRect(W / 2 + (i + .1 * Math.sin(S.t * .2)) * m / 5.2 + m * .03, 0, 1, H); }
  if (q > .02) {
    const x = W - m * .29, y = H / 2 - m * .24, w = m * .27, o = q * (.25 + .75 * clamp((Math.sin(S.t * .42) + .2) / .7)), lid = (h, s) => { c.beginPath(); c.moveTo(x - w, y); c.quadraticCurveTo(x, y - h * s, x + w, y); }; c.strokeStyle = lit;
    for (let i = 1; i < 8; i++) for (const s of [-1, 1]) { c.globalAlpha = q * .32 * (1 - i / 8); lid(m * (.34 * o + i * .035), s); c.stroke(); }
    c.globalAlpha = q * .92; c.beginPath(); c.moveTo(x - w, y); c.quadraticCurveTo(x, y - m * .34 * o, x + w, y); c.quadraticCurveTo(x, y + m * .34 * o, x - w, y); c.fillStyle = '#050308'; c.fill(); c.clip(); for (let i = 1; i < 9; i++) for (const s of [-1, 1]) { c.globalAlpha = q * .22 * (i / 9); lid(m * .30 * o * i / 9, s); c.stroke(); }
    for (let i = 0; i < 150; i++) { const a = i * 2.39996, r = m * (.055 + .012 * Math.sin(i * 7)), R = m * (.115 + .03 * Math.sin(i * 3.3 + S.t * .5)); c.globalAlpha = q * (.25 + .4 * Math.abs(Math.sin(i * 5.1))); c.strokeStyle = i % 3 ? lit : '#f0407e'; c.beginPath(); c.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r); c.lineTo(x + Math.cos(a + .05) * R, y + Math.sin(a + .05) * R); c.stroke(); }
  }
  c.restore(); c.save(); const X = scar.at[0] * W, Y = (1 - scar.at[1]) * H;
  if (s > .02) { const g = c.createRadialGradient(X, Y, m * .02, X, Y, m * .15); g.addColorStop(0, 'rgba(3,2,6,.92)'); g.addColorStop(.6, 'rgba(3,2,6,.8)'); g.addColorStop(1, 'transparent'); c.globalAlpha = s; c.fillStyle = g; c.fillRect(X - m * .2, Y - m * .2, m * .4, m * .4); }
  if (d > .02) { const g = c.createRadialGradient(X, Y, m * .15, X, Y, m * .8); g.addColorStop(0, 'transparent'); g.addColorStop(1, 'rgba(4,5,14,.72)'); c.globalAlpha = d; c.fillStyle = g; c.fillRect(0, 0, W, H); }
  c.restore();
}
let joined = false; const card = document.createElement('div'); card.className = 'years'; card.setAttribute('aria-hidden', 'true'); card.append(document.createElement('b'), document.createElement('span')); document.body.append(card);
function hold(e, move, size, o) {
  const s = e.style; if (!held.includes(e)) { held.push(e); s.willChange = 'transform,opacity'; }
  // it grows from the middle of the screen, wherever that is on it just now
  s.transformOrigin = `50% ${size.at.toFixed(1)}px`; s.transform = `translate3d(0,${move.toFixed(1)}px,0) ${engine ? `scale(${size.k.toFixed(4)})` : ''}`; s.opacity = o.toFixed(3); s.visibility = o < .01 ? 'hidden' : '';
}
function pass(n, y, x, on, still) {
  const now = new Set(), in_ = scenes[n], out = scenes[n - 1];
  if (!still && !root.classList.contains('rewinding')) for (const [s, coming] of [[in_, true], [out, false], [scenes[n + 1], true], [in_, false]]) {
    if (!s) continue; const e = coming ? s.el.firstElementChild : s.last;
    if (coming) { const d = (s.top - y) / vh; if (s === scenes[0] || d <= 0 || d > 1) continue; now.add(e); hold(e, -d * vh, { k: 1 - .16 * ease(clamp(d * 1.8)), at: vh * .5 }, 1 - ease(clamp(d * 2))); }
    else { const h = s.el.offsetHeight, d = (y - (s.top + h - vh)) / vh; if (s === scenes.at(-1) || d <= 0 || d > 1.8) continue; now.add(e); const q = clamp(d / .6); hold(e, Math.min(d, .75) * vh, { k: 1 + .5 * q * q, at: e.offsetHeight - vh * .5 }, 1 - ease(clamp(q * 1.15))); }
  }
  held = held.filter((e) => { if (now.has(e)) return true; e.style.cssText = ''; return false; });
  // 1849 … 1865; and at the very end all the way back
  const go = on && !still && !root.classList.contains('rewinding') && out && out.year !== in_.year && out.id !== 'snake' && in_.id !== 'snake', o = go ? ease(clamp((x - .18) / .2)) * ease(clamp((.86 - x) / .2)) : 0; card.style.opacity = o.toFixed(3); card.style.visibility = o > .01 ? 'visible' : 'hidden';
  if (o > .01) { const k = ease(clamp((x - .28) / .40)), v = (p) => Math.round(+out[p] + (in_[p] - out[p]) * k); card.firstChild.textContent = v('year'); card.lastChild.textContent = t('rail.age').split(', ')[1].replace('{a}', v('age')); card.style.transform = `translate(-50%,-50%) ${engine ? `scale(${(.90 + .22 * x).toFixed(4)})` : ''}`; }
}

/* ---------- one clock: the glide, then the page, then the world behind it ---------- */
const canvasEl = $('#world'), BED = { doubt: 'clockwork', others: 'void', dream: 'sils', stone: 'hammer', shadow: 'sils', snake: 'abyss', trial: 'hammer', letters: 'turin', why: 'sils', demon: 'void', shards: 'void', sums: 'sils', veil: 'abyss', village: 'hammer', desk: 'clockwork', unborn: 'white' };
// where the film of an argument stands: not answered, or how long ago which answer was given
const told = (id) => { const q = S.picks[id]; return !q ? null : !q.v ? .15 : q.v === 'a' ? .33 + Math.min(.26, q[2] * .045) : .65 + Math.min(.30, q[2] * .05); };
const calm = new Float32Array(16), hush = new Float32Array(4);
let engine = null, film = null, tint, beat = 0, glideStep = null, last = 0, sy = scrollY, vel = 0, tagged = '', running = false, clock = 6, current = null, asleep = false, asked = '';
const ask = (f) => { glideStep = f; wake(); };
const wake = () => { if (!beat) beat = requestAnimationFrame(tick); };
const ptr = { x: 0, y: 0, lx: null, ly: null };
function tick(now) {
  beat = 0;
  const gap = now - last, dt = clamp(gap / 1000, .001, .05); last = now;
  const g = glideStep; glideStep = null; g?.(now);
  const y = scrollY, still = isStill();
  const jump = Math.abs(y - sy) > vh * 2.5 || still; const before = sy;
  // between two worlds the camera has weight: a flick of the wheel still gets the whole move
  sy = jump ? y : sy + (y - sy) * (1 - Math.exp(-dt * (joined ? 5.5 : 13))); if (Math.abs(sy - y) < .3) sy = y;
  vel += ((jump ? 0 : clamp(Math.abs(sy - before) / dt / (vh * 5))) - vel) * (1 - Math.exp(-dt * 9));

  // the page itself
  const far = Math.max(1, root.scrollHeight - innerHeight); lift += ((S.roll == null || still ? 0 : S.roll) - lift) * (1 - Math.exp(-dt * 12)); const ty = clamp(y / far - lift * .30) * (innerHeight - grip);
  thumb.style.transform = `translate3d(0,${ty.toFixed(1)}px,0)`; tag.style.transform = `translate3d(0,${clamp(ty + grip / 2 - 50, 84, innerHeight - 120).toFixed(1)}px,0)`;
  for (const a of asks) { if (y < a.top - vh || y > a.top + a.h) continue; const q = (y - a.top) / Math.max(1, a.h - vh); a.el.classList.toggle('in', q > .06 && q < .97); a.el.style.setProperty('--o', clamp((1 - q) * 6).toFixed(3)); }
  if (!still) { clock += dt; for (const p of plays) if (p.on) p.draw(clock); }

  // which world, or which two
  let i = scenes.findIndex((s) => sy < s.b); if (i < 0) i = scenes.length - 1;
  const half = vh * HALF; let a = scenes[i], b = null, x = 0;
  if (i < scenes.length - 1 && sy > a.b - half) { b = scenes[i + 1]; x = .5 + (sy - a.b) / half * .5; } else if (i > 0 && sy < a.a + half) { b = a; a = scenes[i - 1]; x = .5 + (sy - b.a) / half * .5; }
  joined = !!b; pass(b ? scenes.indexOf(b) : i, y, b ? ease(clamp(x)) : 0, !!b, still);
  if (engine && i === scenes.length - 1) engine.warm('lethe');
  echo(scenes[i], b, y, dt, still);
  const over = S.over; if (over) { over.step(dt, vw, vh); b = null; card.style.visibility = 'hidden'; }
  const me = scenes[i], label = t('rail.age').replace('{y}', me.year).replace('{a}', me.age);
  if (label !== tagged) { tagged = label; tag.textContent = label; root.style.setProperty('--lit', ''); const lit = getComputedStyle(me.el).getPropertyValue('--lit').trim(); document.body.style.setProperty('--lit', lit); tint = [1, 3, 5].map((i) => (parseInt(lit.slice(i, i + 2), 16) / 255) ** 2.2); }
  if (current !== i) { current = i; ahead(i); }
  S.act = (S.act || 0) * Math.exp(-dt * 1.6); S.strike *= Math.exp(-dt * 7); if (S.strike < .002) S.strike = 0;
  const k = 1 - Math.exp(-dt * 3.6), f = 1 - Math.exp(-dt * 9);
  if (!still) { S.t += dt; S.mx += (ptr.x - S.mx) * k; S.my += (ptr.y - S.my) * k; S.px += (ptr.x - S.px) * f; S.py += (ptr.y - S.py) * f; }
  else { S.mx = S.my = 0; }
  watch.at(me.id, dt); watch.road(y, vh); acts.step(still ? 0 : dt, vw, vh, me.id); games.step(still ? 0 : dt, vw, vh, me.id);
  for (const k of PARA) { const q = S.picks[k], v = mine[k], g = still ? 1 : 1 - Math.exp(-dt * 1.5); if (q.v !== v) { q.v = v; q[2] = 0; } if (v) q[2] = still ? 6 : Math.min(60, q[2] + dt); q[0] += ((v === 'a' ? 1 : 0) - q[0]) * g; q[1] += ((v === 'b' ? 1 : 0) - q[1]) * g; }
  if (S.picks[me.id] && asked !== me.id) watch.ask(me.id); asked = me.id;
  if (audio?.on) audio.set({ scene: S.picks[me.id] ? 'rope' : BED[me.id] || me.id, p: clamp(within(me, sy)), vel, trans: b ? 1 - Math.abs(x - .5) * 2 : 0, white: me.id === 'white' ? clamp(within(me, sy) * 2) : 0 });
  // whoever is demonstrating decides where the camera stands, and lets go of it slowly
  const w = 1 - Math.exp(-dt * 3.4); if (still) { S.godw = S.stand == null ? 0 : 1; S.god = S.stand ?? S.god; } else { S.godw = (S.godw || 0) + ((S.stand == null ? 0 : 1) - (S.godw || 0)) * w; if (S.stand != null) S.god = (S.god || 0) + (S.stand - (S.god || 0)) * w; }
  // whoever is talking, and every piece of glass on the screen
  const people = []; for (const d of talks) if (d.on) people.push(...d.step(still ? 0 : dt, vw, vh, S.mx, S.my));
  if (bird.on) { const r = bird.el.getBoundingClientRect(), out = !$('#egg').hidden; bird.here += (1 - bird.here) * (still ? 1 : 1 - Math.exp(-dt * 1.7)); if (bird.here > .01) people.push({ id: 'chicken', x: (r.left + r.width / 2) / vw, y: 1 - (r.top + r.height * .5) / vh + .012 * Math.abs(Math.sin(clock * 2.6)), h: Math.min(r.height, r.width * 1.34) / vh, here: bird.here, say: 0, blink: 0, turn: [S.mx * .35 + .16 * Math.sin(clock * .8), .03 * Math.sin(clock * 2.6)], gain: 1, seed: 3 }); }
  S.guest = Math.max(0, ...people.map((p) => p.here * Math.min(1, p.gain * 2)));                                     // a world makes room for whoever comes to talk
  if (planks.on) row(clock, document.body.style.getPropertyValue('--lit') || '#7fe0d0');
  // whoever was speaking stays behind in their own time
  if (b) for (const p of people) p.here *= x < .5 ? 1 - ease(clamp(x * 3.4)) : ease(clamp((x - .74) * 4));
  if (over) people.splice(0, 9, ...over.people);
  const glass = panes(vw, vh, still ? 0 : dt); glass.ptr = [(ptr.x + 1) / 2, ptr.seen ? (ptr.y + 1) / 2 : 2];
  // where the words are now, for the world to go quiet there
  let q = 0; hush.fill(0); for (const c of hushed) { if (c.stage) { const r = c.stage.getBoundingClientRect(); if (r.bottom < 0 || r.top > vh) { c.on = 0; continue; } const e = c.el.getBoundingClientRect(); c.x = e.left; c.y = e.top + y; c.w = e.width; c.h = e.height; c.on += ((c.el.checkVisibility?.({ opacityProperty: true }) !== false && c.el.textContent.trim() ? 1 : 0) - c.on) * (1 - Math.exp(-dt * 5)); if (c.on < .02) continue; } const a_ = c.y - y; if (q > 3 || a_ > vh * 1.15 || a_ + c.h < -vh * .15 || !c.w) continue; calm.set([c.x / vw, 1 - (a_ + c.h) / vh, (c.x + c.w) / vw, 1 - a_ / vh], q * 4); hush[q++] = S.tall && c.end ? c.k * (c.el.id === 'back' || c.el.querySelector?.('#back') ? .55 : .86) : c.stage ? c.k * c.on : c.k; }
  if (over) { hush.fill(0); const r = over.calm(); if (r) { calm.set([r.left / vw, 1 - r.bottom / vh, r.right / vw, 1 - r.top / vh], 0); hush[0] = .7; } }
  let drawn = true; if (b) { const k = clamp(Math.abs(x - .5) * 3 - .5); for (let n = 0; n < 4; n++) hush[n] *= k; }
  if (engine) drawn = engine.frame({ a: over ? 'lethe' : a.id, b: b?.id, x: b ? ease(clamp(x)) : 0, pa: clamp(within(a, sy), 0, 1), pb: b ? clamp(within(b, sy), 0, 1) : 0, s: S, dt: still ? 0 : dt, gap, vel: still ? 0 : vel, css: [vw, vh], dpr: devicePixelRatio || 1, calm, hush, glass, tint, people, plain: still || root.classList.contains('rewinding'), scar, scar });
  const at_ = (z, s) => acts.film(z.id) ?? games.film(z.id) ?? told(z.id) ?? clamp(within(s, sy)); if (film && !over) people.push(...games.folk(b && x > .5 ? b.id : a.id));
  if (film) film.draw({ a: over ? 'lethe' : a.id, b: b?.id, x: b ? ease(clamp(x)) : 0, pa: over ? over.film : at_(a, a), pb: b ? at_(b, b) : 0, t: S.t, sun: b || over ? null : a.id === 'god' ? S.idol : a.id === 'shadow' ? games.lamp() : null, heat: a.id === 'shadow' ? [1, .5, .16] : S.sun, mx: S.mx, my: S.my, people, lit: document.body.style.getPropertyValue('--lit') || '#ffd27a', still, plain: still || root.classList.contains('rewinding'), paint: over ? null : (c, W, H, lit) => { games.paint(b && x > .5 ? b.id : a.id, c, W, H, lit); marks(c, W, H, lit); } });
  if (engine?.stats.tired) { engine = null; plain(); }
  if (engine) canvasEl.classList.toggle('blind', !drawn);
  running = !document.hidden && (!still || over || !drawn || sy !== y || glideStep || people.some((f) => f.here > .02 && f.here < .98));
  if (running) wake();
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) { last = performance.now(); wake(); } });
addEventListener('scroll', wake, { passive: true });

/* the next world is built while this one is being looked at, never in the middle of a scroll */
async function ahead(i) {
  if (!engine) return;
  for (const j of [i + 1, i]) if (scenes[j]) engine.joint(scenes[j].id);
  for (const j of [i, i + 1, i - 1]) if (scenes[j]) { await engine.warm(scenes[j].id); wake(); if (current !== i) return; }
}

/* ---------- hands ---------- */
const letGo = glide(() => isStill() || bar.classList.contains('open') || $('#brief').open, ask);
addEventListener('pointermove', (e) => {
  ptr.seen = true;
  if (isStill()) return;
  ptr.x = clamp(e.clientX / vw * 2 - 1, -1, 1); ptr.y = clamp(1 - e.clientY / vh * 2, -1, 1);
  if (engine && ptr.lx != null && e.pointerType !== 'touch') { const dx = clamp((e.clientX - ptr.lx) / vw, -.08, .08), dy = clamp((ptr.ly - e.clientY) / vh, -.08, .08); S.act = Math.min(1, (S.act || 0) + (Math.abs(dx) + Math.abs(dy)) * 12); if (Math.abs(dx) + Math.abs(dy) > .0008) engine.stroke(e.clientX / vw, 1 - e.clientY / vh, dx * 5, dy * 5); }
  ptr.lx = e.clientX; ptr.ly = e.clientY;
}, { passive: true });
const quiet = 'a,button,input,textarea,label,.slider,.reel,dialog,.bar';
addEventListener('pointerdown', (e) => {
  if (e.pointerType === 'touch') { ptr.x = clamp(e.clientX / vw * 2 - 1, -1, 1); ptr.y = clamp(1 - e.clientY / vh * 2, -1, 1); }
  if (e.button || e.target.closest(quiet)) return;
  const me = scenes[current ?? 0], x = e.clientX / vw, y = 1 - e.clientY / vh;
  if (me.id === 'hammer' && within(me, sy) < .5) { S.strike = 1; S.hits++; S.hit = [(x - .5) * 7, 2.7 + (y - .5) * 5.5]; mine.hits = (mine.hits || 0) + 1; save(mine); readBack(); sound('hammer'); }
  else if (me.id === 'turin') sound('horse'); else if (me.id === 'rocken') sound('glass');
  if (engine && !isStill()) for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283; engine.stroke(x + Math.cos(a) * .035, y + Math.sin(a) * .05, Math.cos(a) * .55, Math.sin(a) * .55, .004); }
  wake();
}, { passive: true });

/* the window can be broken by hand; scrolling would have done it anyway */
$('#break').onclick = () => {
  sound('glass'); letGo();
  const from = scrollY, to = scenes[0].knee * .57;
  if (isStill()) return scrollTo({ top: to, behavior: 'instant' });
  const t0 = performance.now(); let off = false; const stop = () => { off = true; }; addEventListener('wheel', stop, { once: true, passive: true }); addEventListener('touchstart', stop, { once: true, passive: true });
  const step = (n) => { if (off) return; const q = clamp((n - t0) / 3200); scrollTo({ top: from + (to - from) * ease(q), behavior: 'instant' }); if (q < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
};

/* ---------- the wheel: past the last line the walk starts over, a little changed ---------- */
function again() {
  round++; store.set('round', String(round)); letGo(); push = 0;
  engine?.again(round); readBack();
  acts.reset(); games.reset(); S.hits = 0; S.planks = undefined; planks.value = 0; planks.style.setProperty('--v', '0%');
  scrollTo({ top: 0, behavior: 'instant' }); sy = 0;
}
$('#turn').onclick = () => rewind();
/* the way to the second page: what light there is draws together into the ridges of a fingertip */
$('#down').onclick = async () => { letGo(); sound('choose'); if (isStill()) { shell.leave('life/'); return; } shell.ready('life/'); try { await (await import('./life/going.js')).going(tint); } catch { /* then without a farewell */ } shell.leave('life/'); };
$('#stay').onclick = () => { sound('choose'); letGo(); $('.turn').scrollIntoView({ behavior: isStill() ? 'instant' : 'smooth', block: 'center' }); };
addEventListener('pageshow', (e) => { if (e.persisted) $('.going')?.remove(); });
// what the page can truthfully say it knows; and the only keys it ever wrote, because other pages may keep things at this address too
let leaving = null; const came = new Date();
$('#lethe').onclick = async () => {
  letGo(); sound('choose'); const { createForget } = await import('./forget.js');
  leaving ||= createForget({ t, S, sound, isStill, wake, warm: () => { engine?.warm('lethe'); engine?.meet('nietzsche'); }, wipe() { for (const k of Object.keys(mine)) delete mine[k]; settle(true); round = 0; try { for (const k of ['answers', 'round', 'lang', 'still', 'power']) localStorage.removeItem(k); } catch { /* private window: there was nothing */ } },
    facts() { const l = Object.keys(mine).length ? $$('#back li').map((x) => x.textContent.split(/(?<=[.?!])\s/)[0]) : [], w = mine.answer ? [t('forget.f.answer').replace('{x}', mine.answer.length > 60 ? `${mine.answer.slice(0, 58)}…` : mine.answer)] : []; return [...w, ...l.slice(0, 5 - w.length), t('forget.f.time').replace('{x}', came.toTimeString().slice(0, 5)), t('forget.f.lang')]; } });
  leaving.start();
};
// every world again, last one first, slowly enough that none of them flashes
function rewind() {
  letGo(); if (isStill() || !engine) return again();
  const from = scrollY, t0 = performance.now(), span = 1000 * Math.max(9, scenes.length * .42); let off = false; const stop = () => { off = true; }; for (const k of ['wheel', 'touchstart', 'keydown', 'pointerdown']) addEventListener(k, stop, { once: true, passive: true });
  sound('fall'); root.classList.add('rewinding'); const done = () => { root.classList.remove('rewinding'); for (const k of ['wheel', 'touchstart', 'keydown', 'pointerdown']) removeEventListener(k, stop); };
  // each world gets the same time, however long its part of the page is
  const step = (n) => { if (off) return done(); const q = clamp((n - t0) / span), z = (1 - q * q * (3 - 2 * q) * .35 - q * .65) * scenes.length, i = Math.min(scenes.length - 1, Math.floor(z)), s = scenes[i]; scrollTo({ top: Math.min(from, s.a + (Math.min(s.b, from) - s.a) * clamp(z - i)), behavior: 'instant' }); if (q < 1) requestAnimationFrame(step); else { done(); again(); } };
  requestAnimationFrame(step);
}
// only for someone who keeps going after the page has already ended
let push = 0, pushed = 0;
addEventListener('wheel', (e) => {
  if (scrollY < root.scrollHeight - innerHeight - 4 || e.deltaY <= 0 || isStill() || $('#brief').open) { push = 0; return; }
  const n = performance.now(); if (n - pushed > 1500) push = 0; pushed = n; push += Math.min(140, Math.abs(e.deltaY) * (e.deltaMode ? 34 : 1)); if (push > 900) again();
}, { passive: true });

/* ---------- the page's own scrollbar: with a live canvas behind the page, Chrome on Windows can freeze while repainting the native one ---------- */
rail.addEventListener('pointerdown', (e) => {
  if (e.button) return;
  e.preventDefault(); letGo();
  const box = thumb.getBoundingClientRect(), far = root.scrollHeight - innerHeight;
  if (e.clientY < box.top || e.clientY > box.bottom) { scrollBy({ top: (e.clientY < box.top ? -1 : 1) * innerHeight * .9, behavior: isStill() ? 'auto' : 'smooth' }); return; }
  const hold = e.clientY - box.top, move = (v) => scrollTo({ top: (v.clientY - hold) / (innerHeight - grip) * far, behavior: 'instant' });
  rail.setPointerCapture(e.pointerId); rail.classList.add('held'); rail.addEventListener('pointermove', move);
  rail.addEventListener('lostpointercapture', () => { rail.removeEventListener('pointermove', move); rail.classList.remove('held'); }, { once: true });
});

/* ---------- header, quick read ---------- */
let mark = scrollY;
addEventListener('scroll', () => { const y = scrollY; bar.classList.toggle('over', y > vh * .5); if (y < vh * 1.2) { const o = Math.max(0, 1 - y / (vh * .11)); for (const e of $$('.hero > :not(h1)')) { e.style.opacity = o; e.style.visibility = o ? '' : 'hidden'; } } if (Math.abs(y - mark) > 12) { bar.classList.toggle('away', y > mark && y > vh * .8 && !bar.classList.contains('open')); mark = y; } }, { passive: true });
const menu = (open) => { bar.classList.toggle('open', open); $('#menu').setAttribute('aria-expanded', String(open)); document.body.style.overflow = open ? 'hidden' : ''; };
$('#menu').onclick = () => menu(!bar.classList.contains('open'));
// a link goes to what the scene is about, past its spectacle
const target = (id) => ({ job: '.job', work: '.piece', stack: '.piece', contact: '.hello' }[id] ? $(`#${id} ${{ job: '.job', work: '.piece', stack: '.piece', contact: '.hello' }[id]}`) : null);
$('#nav').onclick = (e) => { const a = e.target.closest('a'); if (!a) return; e.preventDefault(); menu(false); letGo(); const el = target(a.hash.slice(1)); history.replaceState(null, '', a.hash); scrollTo({ top: top(el) - 90, behavior: 'instant' }); };
$('.mark').onclick = (e) => { e.preventDefault(); letGo(); scrollTo({ top: 0, behavior: 'instant' }); };
addEventListener('keydown', (e) => { if (e.key === 'Escape' && bar.classList.contains('open')) { menu(false); $('#menu').focus(); } });
pane($('#egg'), 20); bird.el.onclick = () => $('.egg button').click(); $('.egg button').onclick = (e) => { const b = e.currentTarget, on = b.getAttribute('aria-expanded') !== 'true'; b.setAttribute('aria-expanded', String(on)); $('#egg').hidden = !on; if (on) sound('key'); wake(); };
const brief = $('#brief');
[$('#quick'), ...$$('[data-quick]')].forEach((b) => { b.onclick = () => { letGo(); brief.showModal(); brief.scrollTop = 0; }; });
$('.x', brief).onclick = () => brief.close(); brief.onclick = (e) => { if (e.target === brief) brief.close(); };

/* ---------- motion on or off ---------- */
const motion = $('#motion'), shell = createShell({ engine: () => engine, wake: () => wake(), letGo: () => letGo() });
function setStill(on, keep) { root.classList.toggle('still', on); motion.setAttribute('aria-pressed', String(on)); if (keep) store.set('still', on ? '1' : '0'); letGo(); measure();  onStage.forEach((d) => { d.stop(); d.play(); }); plays.forEach((p) => p.on && p.draw(on ? 8.2 : clock)); }
motion.onclick = () => setStill(!isStill(), true);
matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', (e) => setStill(e.matches));

/* ---------- demos run only while they are seen ---------- */
const onStage = new Set();
document.addEventListener('visibilitychange', () => onStage.forEach((d) => (document.hidden ? d.stop() : d.play())));
const live = new IntersectionObserver((es) => es.forEach((e) => { if (e.target === planks) { planks.on = e.isIntersecting; return; } if (e.target === bird.el) { bird.on = e.isIntersecting; if (bird.on) engine?.meet('chicken'); return; } const d = demos[e.target.id] || talks.find((x) => x.root === e.target); if (e.isIntersecting && d?.ids) { watch.ask(d.k); d.ids.forEach((id) => engine?.meet(id)); engine?.meet('skull'); } if (e.target.dataset.tree === 'god') { arguing = e.isIntersecting; S.stand = godly(); wake(); } if (d) { onStage[e.isIntersecting ? 'add' : 'delete'](d); if (e.isIntersecting && !document.hidden) d.play(); else d.stop(); } else if (e.target.dataset.play) { const p = plays.find((x) => x.canvas === e.target); p.on = e.isIntersecting; if (p.on) { watch.ask(p.k); if (isStill()) p.draw(8.2); } wake(); } else if (e.isIntersecting) e.target.classList.add('in'); }), { threshold: .2 });
['graph', 'run', 'toss', 'kana', 'reel', 'flow', 'posts', 'map'].forEach((id) => live.observe($(`#${id}`))); plays.forEach((p) => live.observe(p.canvas)); talks.forEach((d) => live.observe(d.root)); live.observe(planks); live.observe(bird.el);
const reel = $('.reel'), go = (d) => demos.reel.go(d);
$$('.reel-nav button').forEach((b) => { b.onclick = () => go(+b.dataset.d); });
reel.addEventListener('keydown', (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); go(d); } });
$('#copy').onclick = async (e) => { const b = label(e.currentTarget); try { await navigator.clipboard.writeText('dquanbao@gmail.com'); } catch { return getSelection().selectAllChildren($('.mail a')); } b.textContent = t('end.copied'); setTimeout(() => { b.textContent = t('end.copy'); }, 1800); };

/* selected words are never carried off by a drag, and playing lets go of whatever was selected */
const HANDS = 'button,label,.act-stage,.talk,.ward,.para,.planks,.reel,.map,.run-demo,.graph,.gate,.keys,.lethe', over_ = (e) => (e.target.nodeType === 1 ? e.target : e.target.parentElement), typing = (n) => n?.closest('input:not([type=range]),textarea,[contenteditable]');
addEventListener('dragstart', (e) => { if (!typing(over_(e))) e.preventDefault(); });
addEventListener('pointerdown', (e) => { const n = over_(e); if (n?.closest(HANDS) && !typing(n)) getSelection()?.removeAllRanges(); }, true);

/* ---------- start: the light in the keyhole rises as things arrive ---------- */
motion.setAttribute('aria-pressed', String(isStill()));
const chosen = store.get('lang') || (navigator.languages || [navigator.language]).map((l) => l.slice(0, 2).toLowerCase()).find((l) => l === 'vi' || l === 'en');
$$('.ask h2').forEach(split); acronyms(); paintChoices(); readBack(); acts.known(); measure(); 
const fonts = Promise.all([document.fonts.load('800 80px Head', 'Bao'), document.fonts.load('800 80px Head', 'ươảâ')]).catch(() => {});
/* no graphics card, or one that cannot keep up: the same worlds as films, wound by the scroll */
async function plain() {
  root.classList.add('dull'); root.classList.remove('lit', 'optic'); paper.fine = .62; if (film) return;
  const { createFilm } = await import('./film.js'); film = createFilm($('#world'), scenes.map((s) => s.id), wake); wake();
}
async function world() {
  await fonts;                                                     // the name is painted into the glass with this face
  const { createEngine } = await import('./gl/walk.js');
  const canvas = $('#world'); engine = filmed() ? null : createEngine(canvas, { round, wake });
  if (!engine) return plain();
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); if (engine?.rash) setPower('auto'); engine = null; plain(); });
  root.classList.add('lit'); if (!coarse) root.classList.add('optic');
  const i = Math.max(0, scenes.findIndex((s) => scrollY < s.b)); await engine.warm(scenes[i].id);
  if (engine.bad(scenes[i].id) && i === 0) root.classList.remove('lit');
}
const pieces = [fonts, world().catch((e) => { console.error(e); engine = null; return plain(); }), chosen === 'vi' ? setLang('vi') : null];
let arrived = 0; pieces.forEach((p) => Promise.resolve(p).catch(() => {}).then(() => $('.load').style.setProperty('--p', (++arrived / pieces.length).toFixed(2))));
Promise.race([Promise.allSettled(pieces), new Promise((r) => setTimeout(r, 8000))]).then(() => { root.classList.remove('loading'); current = null; wake(); shell.up(); setTimeout(() => $('.load')?.remove(), 1300); });
// once the first world stands, the others are built quietly in walking order, so the menu never lands on an empty stage
setTimeout(async () => { if (navigator.connection?.saveData) return; if (document.prerendering) await new Promise((r) => document.addEventListener('prerenderingchange', r, { once: true })); for (const s of scenes) { if (!engine) return; await engine.warm(s.id); await new Promise((r) => setTimeout(r, 250)); } }, 5000);
window.__up = true;
new ResizeObserver(measure).observe(document.body);
addEventListener('resize', measure);
document.fonts?.ready.then(measure);
if (/[?&]stats/.test(location.search)) window.__world = () => engine?.stats;
