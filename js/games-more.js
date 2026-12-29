// Four more that are played: something that lies about everything, three people who each know who you are, a butterfly, and a stone.
// And what the scenes remember of one another (ECHO): a choice made in one of them is still there, a little, in a later one.
const S1 = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };

// the outline of half a butterfly, as in dream() in js/scenes/dusk.js
const EDGE = (a) => Math.max(S1(1.22, .86, a) * (.5 + .5 * S1(-.2, .8, a)) * (a > -.16 ? 1 : 0) * S1(-.22, -.08, a), S1(-1.52, -1.12, a) * (.55 + .05 * Math.sin(a * 19) + .3 * Math.exp(-(((a + 1.08) / .085) ** 2))) * S1(.2, -.12, a));
/* one wing and one flower, each made of grains once and then only turned and folded: for machines that show films instead of worlds */
const sheets = {}, page = (k, n, f) => (sheets[k] ||= (() => { const v = document.createElement('canvas'); v.width = v.height = n; const c = v.getContext('2d'); c.globalCompositeOperation = 'lighter'; f(c, n); return v; })()), rnd = (i) => { const x = Math.sin(i * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
const half = () => page('wing', 420, (c, n) => {
  for (let i = 0; i < 42000; i++) {
    const w = -1.52 + 2.74 * rnd(i), u = Math.sqrt(rnd(i + .37)), r = u * EDGE(w), x = Math.cos(w) * r, y = Math.sin(w) * r, v = Math.abs((((w * (w > -.1 ? 6 : 4.67) + .22 * Math.sin(r * 5)) % 1) + 1) % 1 - .5), vein = v < .05 ? 1 : 0, hem = S1(.80, .97, u), eye = Math.abs(Math.hypot(x - .36, y - .24) - .10) < .02 ? 1 : 0, q = r * .8 + rnd(i + .7) * .12;
    c.fillStyle = vein || eye ? '#fff0dc' : hem > .5 ? '#ffc98a' : q < .26 ? '#3f5cff' : q < .5 ? '#9a4dff' : '#ff6fae'; c.globalAlpha = .10 + .16 * u * u + .42 * vein + .38 * hem + .4 * eye; c.fillRect((x + .06) / 1.26 * n, (1 - y) / 2 * n, 1.5, 1.5);
  }
  for (let i = 0; i < 1600; i++) { const y = -.42 + .62 * rnd(i); c.globalAlpha = .5; c.fillStyle = '#ffe2b8'; c.fillRect((.028 * Math.abs(Math.sin(y * 5 + 2)) * rnd(i + .5) + .06) / 1.26 * n, (1 - y) / 2 * n, 1.6, 1.6); const k = rnd(i + .2); c.globalAlpha = .22; c.fillRect((.02 + .24 * k ** 1.6 + .06) / 1.26 * n, (1 - .2 - k * .52) / 2 * n, 1.4, 1.4); }
});
const bloom = (u) => page(`f${u.toFixed(2)}`, 220, (c, n) => {
  const h = n / 2, N = 5 + Math.round(u * 10) % 2; for (let j = 0; j < 4; j++) for (let i = 0; i < 5200; i++) { const a = rnd(i + j) * 6.283, p = Math.abs((a / 6.283 * N) % 1 - .5) * 2, L = (.34 + .20 * j) * (.4 + .6 * (1 - p * p) ** .62), k = Math.sqrt(rnd(i + j + .4)), r = L * k * h, w = a + j * .63; c.fillStyle = `hsl(${(245 + u * 150 + j * 16) % 360} 92% ${58 + 22 * (1 - k)}%)`; c.globalAlpha = .05 + .10 * k ** 6 * 5 + .06 * (1 - k); c.fillRect(h + Math.cos(w) * r, h + Math.sin(w) * r, 1.3, 1.3); }
  const q = c.createRadialGradient(h, h, 0, h, h, h * .34); q.addColorStop(0, 'rgba(255,236,200,.9)'); q.addColorStop(.25, 'rgba(255,205,140,.35)'); q.addColorStop(1, 'transparent'); c.globalAlpha = 1; c.fillStyle = q; c.fillRect(0, 0, n, n);
});
/* where, if what, and which mark it leaves on the picture: 0 bars, 1 an eye, 2 a shadow at your hand, 3 the light that is missing */
export const ECHO = [
  ['cave', (m) => m.doubt === '3', 'cave.trust'], ['cave', (m) => m.doubt === '4', 'cave.nobody'],
  ['sils', (m) => m.shadow === '1' || m.shadow === '3', 'sils.with', 2], ['sils', (m) => m.shadow === '2' || m.shadow === '4', 'sils.without'],
  ['void', (m) => m.idol === 'a', 'void.hand', 3], ['void', (m) => m.idol === 'b', 'void.past', 3],
  ['rope', (m) => m.others && m.others !== '5', 'rope.eyes'], ['rope', (m) => m.others === '5', 'rope.door'],
  ['machine', (m) => m.prison === 'b', 'machine.cell', 0], ['machine', (m) => m.prison === 'a', 'machine.silent'],
  ['abyss', (m) => m.machine === 'a', 'abyss.tank'], ['abyss', (m) => m.dream === '2' || m.dream === '3', 'abyss.wing'],
  ['hammer', (m) => m.eye, 'hammer.eye', 1],
  ['others', (m) => m.shards, 'others.shards'], ['dream', (m) => m.sums, 'dream.sums'], ['hammer', (m) => m.veil && m.veil !== '1', 'hammer.veil'], ['trial', (m) => m.village, 'trial.village'], ['turin', (m) => m.desk, 'turin.desk'],
  ['turin', (m) => m.stone === '1', 'turin.stone'], ['turin', (m) => m.snake && m.snake !== '1', 'turin.snake'],
  ['white', (m) => m.donkey, 'white.donkey'], ['white', (m) => m.shadow === '2', 'white.shadow', 2],
];

export function addGames({ table, say_, near, clamp, ss, mix, ptr, mine, t, sound, isStill, wake, S }) {
  const first = (k) => (mine[k] || '')[0];

  /* ============ the one who lies: six things change while you look elsewhere, and a seventh never does ============ */
  const THINGS = ['sky', 'ground', 'moon', 'sum', 'past', 'eyes'], LAYER = { sky: 0, ground: 1, moon: 2, sum: 3, past: 4, eyes: 5 };
  table('doubt', { k: [0, 0, 0, 0], who: [0, 0, 0, 0], hand: [.3, .05], more: Object.assign(new Float32Array(32), [1, 1, 1, 1, 1, 1, .35]), face: 'descartes', here: 0 }, {
    rest(G) { Object.assign(G, { list: [], gone: 0, lie: .35, want: 'descartes', up: 0, fooled: false, asked: 0, claim: null }); for (let i = 0; i < 6; i++) G.g.more[i] = 1; G.g.k = [0, 0, 0, 0]; G.g.who = [0, 0, 0, 0]; },
    voice(G, k, who, o) { G.want = who; G.up = 1; G.say(say_(k, o), who); },
    start(G) { this.rest(G); G.lie = .8; this.voice(G, 'doubt.o', 'descartes'); G.ask([[say_('doubt.go'), G.tap(() => { this.voice(G, 'doubt.how', 'descartes'); this.deal(G); })]]); },
    // each keeps the room its longest disguise needs, so the lines never move while the words do
    word(l) { const w = document.createElement('span'); l.w = document.createElement('em'); l.w.textContent = l.to; w.append(l.w); l.b.replaceChildren(w, ...(l.k === 'who' ? [0] : [0, 1, 2]).map((n) => { const i = document.createElement('i'); i.textContent = t(`doubt.w.${l.k}${n}`); return i; })); },
    deal(G) {
      G.list = mix([...THINGS, 'who']).map((k, i) => { const b = document.createElement('button'); b.type = 'button'; const l = { k, b, n: 0, next: 1.4 + i * .5 + Math.random() * 2, m: 1, from: '', to: t(`doubt.w.${k}0`), over: false }; this.word(l); b.onpointerenter = () => { l.over = true; }; b.onpointerleave = () => { l.over = false; }; b.onclick = () => this.cross(G, l); return l; });
      const p = document.createElement('div'); p.className = 'sure'; p.append(...G.list.map((l) => l.b)); G.tool.replaceChildren(p); this.out(G);
    },
    out(G) { G.ask([[say_('doubt.trust'), G.tap(() => this.done(G, '3'))]]); },
    cross(G, l) {
      if (G.state !== 'play' || G.claim) return; wake();
      if (l.k === 'who') { G.asked++; sound('glass'); l.b.classList.remove('struck'); void l.b.offsetWidth; l.b.classList.add('struck'); if (G.asked > 2) return this.done(G, '4'); return this.voice(G, `doubt.who${G.asked}`, G.asked > 1 ? 'demon' : 'descartes'); }
      l.b.disabled = true; l.out = true; l.m = 1; l.w.textContent = l.to; G.gone++; G.lie = Math.min(1.3, G.lie + .09); sound('plank'); this.voice(G, `doubt.x.${l.k}`, G.gone % 2 ? 'demon' : 'descartes');
      if (G.gone === 3) return this.lied(G); if (G.gone === 6) this.done(G, G.fooled ? '2' : '1');
    },
    // it says you said the opposite of what you said
    lied(G) {
      const k = ['free', 'ship'].find((x) => first(x)), was = k && first(k), not = was === 'a' ? 'b' : 'a'; G.claim = true; G.tool.firstChild.classList.add('dim');
      setTimeout(() => { if (G.state !== 'play') return; G.want = 'demon'; G.say(k ? say_('doubt.claim', { q: () => t(`${k}.q`), a: () => t(`${k}.${not}`) }) : say_('doubt.claim0'), 'demon');
        const on = (x) => G.tap(() => { G.claim = null; G.fooled = x; G.tool.firstChild.classList.remove('dim'); this.voice(G, x ? 'doubt.fooled' : 'doubt.held', x ? 'demon' : 'descartes'); this.out(G); }); G.ask([[say_('doubt.never'), on(false)], [say_('doubt.maybe'), on(true)]]); wake(); }, isStill() ? 0 : 3400); G.ask([]);
    },
    done(G, c) { G.tool.replaceChildren(); G.list = []; G.lie = 0; G.g.who[0] = +c; if (c === '1' || c === '2') for (let i = 0; i < 6; i++) G.g.more[i] = 0; if (c === '3') for (let i = 0; i < 6; i++) G.g.more[i] = 1; G.gone = c === '3' ? 0 : G.gone; G.want = c === '3' ? 'demon' : 'descartes'; G.up = c === '4' ? 0 : 1; sound(c === '4' ? 'fall' : c === '3' ? 'glass' : 'sun'); G.end(c); if (isStill()) { G.g.k[2] = 1; if (c === '4') for (let i = 0; i < 6; i++) G.g.more[i] = 0; } },
    step(G, dt, W, H) {
      const g = G.g, m = Math.min(W, H); if (ptr.seen) g.hand = [near(g.hand[0], ptr.x * W / 2 / m, 6, dt), near(g.hand[1], ptr.y * H / 2 / m, 6, dt)];
      if (isStill()) { g.face = G.want; g.here = G.up; for (const l of G.list) if (l.out) g.more[LAYER[l.k]] = 0; return; }
      if (g.face !== G.want) { g.here -= dt * 2; if (g.here <= 0) { g.here = 0; g.face = G.want; } } else g.here = near(g.here, G.up, 2.2, dt);
      g.more[6] = near(g.more[6], G.lie, 1.5, dt); if (G.state === 'told') { g.k[2] = Math.min(1, g.k[2] + dt / 3); if (G.code === '4') for (let i = 0; i < 6; i++) g.more[i] = near(g.more[i], 0, 1.4, dt); return; }
      for (const l of G.list) {
        if (l.out) { g.more[LAYER[l.k]] = Math.max(0, g.more[LAYER[l.k]] - dt / 1.6); continue; } if (l.k === 'who') continue;
        // a word keeps still while it is watched
        l.next -= dt * (l.over ? 0 : 1); if (l.next < 0 && l.m >= 1) { l.n = (l.n + 1) % 3; l.from = l.w.textContent; l.to = t(`doubt.w.${l.k}${l.n}`); l.m = 0; l.next = 2.4 + Math.random() * 3; }
        if (l.m < 1) { l.m = Math.min(1, l.m + dt / .9); const n = Math.round(l.from.length + (l.to.length - l.from.length) * l.m); let s = ''; for (let i = 0; i < n; i++) s += l.m > ((i * .618) % 1) * .8 + .15 ? l.to[i] ?? '' : l.from[i] ?? ' '; l.w.textContent = l.m >= 1 ? l.to : s; }
      }
    },
    retext(G) { for (const l of G.list) { l.to = t(`doubt.w.${l.k}${l.n}`); l.m = 1; this.word(l); } },
    film: (G) => (G.state === 'told' ? (G.code === '3' ? .77 + .2 * G.g.k[2] : .52 + .21 * G.g.k[2]) : .5 * G.gone / 6),
  });

  /* ============ the three: whoever's eyes you look into tells you who you are ============ */
  const EYES = ['hobbes', 'reid', 'schopenhauer'];
  const ABOUT = () => { const l = []; for (const k of ['free', 'again']) if (first(k)) l.push(`${k}.${first(k)}`); if (mine.idol === 'a') l.push('idol'); if (mine.shadow) l.push('shadow'); if (mine.doubt) l.push('doubt'); for (const k of ['page', 'quiet', 'here']) if (l.length < 3) l.push(k); return mix(l).slice(0, 3); };
  table('others', { k: [.33, .33, .33, 0], who: [0, -1, 0, 0] }, {
    rest(G) { Object.assign(G, { w: [.33, .33, .33], got: [0, 0, 0], n: 0, no: 0, seen: [], shut: 0, door: 0, i: -1 }); G.g.k = [.33, .33, .33, 0]; G.g.who = [0, -1, 0, 0]; },
    start(G) { this.rest(G); G.list = ABOUT(); G.say(say_('others.o'), null); G.ask([[say_('others.go'), G.tap(() => this.round(G))]]); },
    round(G) { G.seen = []; G.i = -1; G.say(say_(`others.t.${G.list[G.n]}`), null); this.look(G); },
    look(G) { const l = EYES.map((id, i) => [say_('others.look', { x: () => t(`who.${id}`) }), G.tap(() => this.hear(G, i))]).filter((_, i) => !G.seen.includes(i)); G.ask(l); },
    hear(G, i) { G.i = i; G.seen.push(i); G.w = [0, 1, 2].map((j) => (j === i ? 1 : .12)); sound('tick'); G.say(say_(`others.${G.list[G.n]}.${EYES[i]}`), EYES[i]);
      const l = [[say_('others.yes'), G.tap(() => { G.got[i]++; this.next(G, `others.took.${EYES[i]}`, i); })]]; if (G.seen.length < 3) l.push([say_('others.else'), G.tap(() => { G.i = -1; G.w = [.33, .33, .33]; this.look(G); })]); l.push([say_('others.no'), G.tap(() => { G.no++; this.next(G, `others.not${Math.min(3, G.no)}`, (i + 1) % 3); })]); G.ask(l); },
    next(G, k, who) { G.i = who; G.say(say_(k), EYES[who]); G.n++; sound('choose'); G.ask([[say_(G.n < 3 ? 'others.on' : 'others.last'), G.tap(() => (G.n < 3 ? this.round(G) : this.close(G)))]]); },
    close(G) { G.i = -1; const s = Math.max(1, ...G.got); G.w = G.got.map((x) => .15 + .85 * x / s); G.say(say_('others.end'), null); G.ask([[say_('others.who'), G.tap(() => this.done(G, G.no === 3 ? '3' : Math.max(...G.got) > 1 ? '1' : '2'))], [say_('others.shut'), G.tap(() => { G.shut = 1; sound('blink'); G.say(say_('others.dark'), null); G.ask([]); setTimeout(() => { if (G.state !== 'play') return; G.door = 1; sound('sun'); G.say(say_('others.door'), null); G.ask([[say_('others.stay'), G.tap(() => this.done(G, '4'))], [say_('others.leave'), G.tap(() => this.done(G, '5'))]]); wake(); }, isStill() ? 0 : 5200); })]]); },
    done(G, c) { G.i = -1; G.top = EYES[G.got.indexOf(Math.max(...G.got))]; if (c === '1') { mine.othersX = G.top; G.w = EYES.map((x) => (x === G.top ? 1.2 : .05)); } if (c === '4') { G.shut = 0; G.door = .35; } G.g.who[0] = +c; sound(c === '5' ? 'sun' : 'glass'); G.end(c); if (isStill()) G.g.k[3] = 1; },
    step(G, dt) { const g = G.g, go = (a, b, r) => (isStill() ? b : near(a, b, r, dt)); for (let i = 0; i < 3; i++) g.k[i] = go(g.k[i], G.state === 'wait' ? .33 + .22 * Math.sin((S.t || 0) * .5 + i * 2.1) : G.w[i], 2.4); g.who[1] = G.i; g.who[2] = go(g.who[2], G.shut, 1.1); g.who[3] = go(g.who[3], G.door, 1.1); if (G.state === 'told') g.k[3] = Math.min(1, g.k[3] + dt / 3); },
    film: (G) => (G.g.who[3] > .02 ? .79 + .2 * G.g.who[3] : G.g.who[2] > .02 ? .61 + .15 * G.g.who[2] : Math.max(0, G.i) * .2 + (G.i < 0 ? 0 : .13)),
  });

  /* ============ the butterfly: you steer it, and after a while the thread pulls the other way ============ */
  const BED = (tall) => (tall ? [[-.13, .16], [.12, .22], [-.06, .36], [.15, .38], [.02, .10]] : [[.06, .20], [.44, .16], [.24, .28], [.55, -.02], [.15, -.05]]);
  table('dream', { k: [0, 0, 0, 0], who: [.02, .14, 0, 0], hand: [.02, .14], more: new Float32Array(32) }, {
    rest(G) { Object.assign(G, { t: 0, lit: [0, 0, 0, 0, 0], n: 0, swap: 0, turn: 0, auto: -1, still_: 0, vx: 0, vy: 0, fought: 0, asked: false }); G.g.k = [G.g.k[0], 0, 0, 0]; G.g.who[2] = 0; },
    start(G) { this.rest(G); G.say(say_('dream.o'), null); if (isStill()) { G.swap = 1; G.lit = [1, 1, 1, 1, 1]; return this.ask(G); } this.fly(G); },
    fly(G) { G.ask([[say_('dream.fly'), G.tap(() => { G.auto = G.lit.findIndex((x) => x < 1); })]]); },
    ask(G) { G.asked = true; G.say(say_('dream.ask'), 'butterfly'); G.ask(['me', 'it', 'both', 'let'].map((k, i) => [say_(`dream.${k}`), G.tap(() => this.done(G, String(i + 1)))])); },
    done(G, c) { G.g.who[2] = +c; sound(c === '1' ? 'sun' : c === '2' ? 'fall' : 'glass'); G.swap = c === '1' ? 0 : c === '2' ? 1 : G.swap; G.end(c); if (isStill()) { G.g.k[2] = 1; G.g.k[1] = G.swap; } },
    step(G, dt, W, H) {
      const g = G.g, h = g.hand, y = g.who, m = Math.min(W, H), tall = H > W, bed = BED(tall), over = G.state === 'told'; G.t += dt; const play = G.state === 'play';
      if (isStill()) { g.k[1] = G.swap; g.k[3] = 1; bed.forEach(([a, b], i) => g.more.set([a, b, G.lit[i], .12 + i * .17], i * 4)); return; }
      const me = ptr.seen && play && (tall ? ptr.y * H / 2 / m > -.12 : ptr.x * W / 2 / m > -.16) ? [ptr.x * W / 2 / m, ptr.y * H / 2 / m] : [(tall ? 0 : .27) + .16 * Math.sin(G.t * .43), (tall ? .24 : .06) + .11 * Math.sin(G.t * .71)];
      // who is pulling whom
      const mv = Math.hypot(me[0] - (G.lx ?? me[0]), me[1] - (G.ly ?? me[1])) / Math.max(dt, .001); G.lx = me[0]; G.ly = me[1]; let to = me;
      if (G.auto >= 0) { to = bed[G.auto]; if (G.lit[G.auto] >= 1) G.auto = -1; }
      if (G.turn || over) { const i = G.lit.findIndex((x) => x < 1), b = i < 0 || over ? [(tall ? 0 : .30) + .20 * Math.sin(G.t * .5), (tall ? .24 : .08) + .13 * Math.sin(G.t * .83)] : bed[i]; to = b; if (play) { if (mv > .5) G.fought += dt; else G.still_ += dt; } }
      const sway = .035; to = [to[0] + sway * Math.sin(G.t * 3.1), to[1] + sway * Math.sin(G.t * 4.3 + 1)]; const pull = G.turn ? 1.3 : 2.6; G.vx += ((to[0] - h[0]) * pull * 3 - G.vx * 3.2) * dt; G.vy += ((to[1] - h[1]) * pull * 3 - G.vy * 3.2) * dt; h[0] += G.vx * dt; h[1] += G.vy * dt; const sp = Math.hypot(G.vx, G.vy); g.k[0] += dt * (5 + 16 * Math.min(.6, sp)); y[3] = near(y[3], clamp(-G.vx * 1.6, -.9, .9), 4, dt);
      // the ring is you; afterwards it is led on the thread
      const lead = G.turn && !over ? [h[0] - .10 * Math.cos(G.t * .6), h[1] - .09] : me; y[0] = near(y[0], over ? h[0] - .1 : lead[0], G.turn ? 2.2 : 14, dt); y[1] = near(y[1], over ? h[1] - .09 : lead[1], G.turn ? 2.2 : 14, dt);
      bed.forEach(([a, b], i) => { if (play && Math.hypot(h[0] - a, h[1] - b) < .062 && G.lit[i] < 1) { G.lit[i] = Math.min(1, G.lit[i] + dt / .8); if (G.lit[i] >= 1) { G.n++; sound('sun'); if (G.n === 1) G.say(say_('dream.one'), null); if (G.n === 2) G.say(say_('dream.two'), null); if (G.n === 3) { G.turn = 1; G.swap = 1; G.auto = -1; G.say(say_('dream.turn'), 'butterfly'); G.ask([]); } if (G.n === 5) setTimeout(() => { if (G.state === 'play' && !G.asked) this.ask(G); }, 1800); } } g.more.set([a, b, G.lit[i], .12 + i * .17], i * 4); });
      if (G.turn && play && !G.told_ && G.fought > 2.2) { G.told_ = 1; G.say(say_('dream.fight'), 'butterfly'); }
      if (!G.asked && G.turn && G.t > 60) this.ask(G);
      g.k[1] = near(g.k[1], G.swap, .8, dt); g.k[3] = near(g.k[3], G.n / 5, 2, dt); if (over) g.k[2] = Math.min(1, g.k[2] + dt / 3.4);
    },
    film: (G) => .22 + .40 * clamp(G.g.k[1]),
    // with no graphics card the world is a film, and the butterfly is drawn over it
    paint(c, W, H, lit) {
      const g = this.g, m = Math.min(W, H), X = (x) => W / 2 + x * m, Y = (y) => H / 2 - y * m, e = g.k[2]; c.save(); c.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 5; i++) { const [a, b, o, u] = g.more.slice(i * 4, i * 4 + 4); if (!a && !b) continue; const z = (.075 + .085 * o) * m; for (let j = 0; j < 2; j++) { c.save(); c.translate(X(a), Y(b)); c.rotate((j ? -1 : 1) * (S.t || 0) * .06 + i + j * .5); c.globalAlpha = (.42 + .5 * o) * (j ? .5 : 1); c.drawImage(bloom(u), -z * (1 - j * .4), -z * (1 - j * .4), z * 2 * (1 - j * .4), z * 2 * (1 - j * .4)); c.restore(); } }
      const wing = (x, y, z, al, o = 0) => { c.save(); c.translate(X(x), Y(y)); c.rotate(-g.who[3] * .7 - .42); c.globalAlpha = al; const k = z * m * 1.3; for (const s of [-1, 1]) { const fold = Math.max(.14, Math.abs(Math.cos(1.03 * Math.sin(g.k[0] + o) - .15 + s * .16))) * (1 - .10 * s); c.save(); c.scale(s * fold, 1); c.drawImage(half(), -k * .06, -k, k * 1.26, k * 2); c.restore(); } c.restore(); };
      const c2 = g.who[2] === 2 ? e * e : 0; wing(g.hand[0], g.hand[1], .155 + .03 * g.k[1] + c2 * 1.1, 1 - .5 * c2); if (g.who[2] === 4) for (let i = 0; i < 18; i++) wing(Math.sin(i * 2.4 + g.k[0] * .02) * .8, Math.cos(i * 1.7 + g.k[0] * .015) * .42, .03 + .022 * (i % 3), e * .8, i);
      const [x, y] = g.who; c.strokeStyle = lit; c.globalAlpha = .7; c.beginPath(); c.arc(X(x), Y(y), .016 * m, 0, 7); c.stroke(); c.globalAlpha = .4; c.beginPath(); c.moveTo(X(x), Y(y)); c.quadraticCurveTo(X((x + g.hand[0]) / 2) + 14, Y((y + g.hand[1]) / 2), X(g.hand[0]), Y(g.hand[1])); c.stroke(); c.restore();
    },
  });

  /* ============ the stone: it always comes down, and what you do then is the only thing that is yours ============ */
  const roll = () => innerHeight > innerWidth ? 4.25 : 3.8;                                                      // it turns as far as it travels
  table('stone', { k: [0, 0, 0, 0], who: [0, 0, 0, 0], here: 0 }, {
    rest(G) { Object.assign(G, { h: 0, v: 0, st: 0, falls: 0, walks: 0, push: false, down: false, slow: false, up: 0, chose: true, roll: 0 }); G.g.k = [0, 0, 0, 0]; G.g.who = [0, 0, 0, 0]; S.roll = null; },
    start(G) { this.rest(G); G.up = 1; G.say(say_(first('again') === 'a' ? 'stone.o.a' : first('again') === 'b' ? 'stone.o.b' : 'stone.o'), 'camus'); if (isStill()) return G.ask([['walk', '1'], ['leave', '2'], ['more', '3'], ['drop', '4']].map(([k, c]) => [say_(`stone.${k}`), G.tap(() => this.done(G, c))])); this.ways(G); },
    ways(G) {
      const l = [[say_('stone.push'), (b) => this.held(G, b), 'btn']]; if (G.falls && G.h < .5) l.push([say_('stone.leave'), G.tap(() => this.done(G, '2'))]); if (G.falls && G.h >= .5) l.push([say_('stone.drop'), G.tap(() => this.done(G, '4'))]); G.high = G.h >= .5; G.ask(l);
    },
    held(G, b) { const on = () => { G.push = true; wake(); }, off = () => { G.push = false; }; b.addEventListener('pointerdown', (e) => { if (!e.button) { on(); try { b.setPointerCapture(e.pointerId); } catch { /* it has already been let go */ } } }); b.addEventListener('contextmenu', (e) => e.preventDefault()); b.addEventListener('keydown', (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); on(); } }); for (const k of ['keyup', 'pointerup', 'pointercancel', 'lostpointercapture', 'blur']) b.addEventListener(k, off); },
    hold(G, e) { if (e.target.closest('.table')) return; G.byHand = true; },
    fall(G) { G.down = true; G.push = false; G.byHand = false; G.slow = false; G.v = 0; G.falls++; sound('fall'); G.say(say_(`stone.fall${Math.min(4, G.falls)}`), 'camus'); G.ask([[say_('stone.walk'), G.tap(() => { G.slow = true; G.walks++; G.say(say_(`stone.walk${Math.min(3, G.walks)}`), 'camus'); G.ask([]); })], [say_('stone.run'), G.tap(() => { G.v = -.6; G.ask([]); })]]); },
    landed(G) { G.down = false; G.h = 0; G.v = 0; sound('hammer'); if (G.walks >= 2) return this.done(G, '1'); if (G.falls >= 4) return this.done(G, '3'); if (!G.slow) G.say(say_(`stone.again${Math.min(2, G.falls)}`), 'camus'); this.ways(G); },
    done(G, c) { G.push = G.byHand = false; S.roll = null; G.g.who[0] = +c; mine.stoneN = G.falls; G.up = c === '1' || c === '4' ? .0 : .8; sound(c === '1' ? 'sun' : c === '4' ? 'fall' : 'glass'); G.end(c); if (isStill()) G.g.k[2] = 1; },
    step(G, dt) {
      const g = G.g, k = g.k; g.here = isStill() ? G.up : near(g.here, G.up, 1.6, dt); g.who[1] = G.falls; if (G.state === 'told') { k[1] = near(k[1], 0, 3, dt); k[2] = Math.min(1, k[2] + dt / 3.2); k[3] += dt * (G.code === '3' ? .8 : .12); return; }
      if (G.state !== 'play') { k[0] = .20 + .06 * Math.sin((G.w = (G.w || 0) + dt) * .45); k[3] = k[0] * roll(); return; }
      const on = !G.down && G.near && (G.push || (G.byHand && ptr.down)), h0 = G.h;
      if (G.down) { G.v -= dt * (G.slow ? .02 : .5); G.v = Math.max(G.v, G.slow ? -.17 : -1.4); G.h += G.v * dt; if (G.h <= 0) return this.landed(G); }
      else { G.st = clamp(G.st + dt * (on ? .20 + .30 * G.h : -.55), 0, 1.05); G.h = clamp(G.h + dt * (on ? .21 * (1 - .45 * G.h) * (1 - .6 * ss(.8, 1, G.st)) : G.h > 0 ? -.035 - .10 * G.h : 0), 0, 1); if (G.h > .95) this.fall(G); else if (G.st >= 1 && on) { G.push = false; G.byHand = false; G.v = -.1; G.h -= .02; sound('plank'); G.st = .5; } if (G.falls && !G.down && G.high !== G.h >= .5 && !on) this.ways(G); }
      k[0] = G.h; k[1] = near(k[1], on ? .25 + .75 * G.st : 0, 8, dt); k[3] += (G.h - h0) * roll(); S.roll = G.near ? G.h : null; g.who[2] = near(g.who[2], G.down ? 1 : 0, 4, dt);
    },
    film: (G) => (G.state === 'told' ? (G.code === '1' || G.code === '3' ? .47 + .23 * G.g.k[2] : .74 + .23 * G.g.k[2]) : .44 * clamp(G.g.k[0])),
  });
}
