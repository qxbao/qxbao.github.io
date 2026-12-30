// Six of the ten scenes that are played (the other four are in games-more.js): walking with a shadow, biting a snake in time, standing before sixteen judges, holding a letter together with two hands, digging at the last question, and saying "again" to a demon.
// Each writes what its world needs into S.game[id] (see js/scenes/night.js) and keeps how it ended in the visitor's own browser.
import { button, words as label } from './glass.js';
import { addGames } from './games-more.js';
import { addDeep, faced } from './games-deep.js';
import { BENCH, WHY_AGE, WHY_STONE, WHY_AT } from './scenes/night.js';
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ss = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const VOWEL = /[aeiouyà-ỹ]/i, mix = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

export function createGames({ t, mine, keep, isStill, sound, S, wake, clashes, turn }) {
  const $ = (s, r = document) => r.querySelector(s), world = S.game = {}, ptr = { x: 0, y: 0, down: false, seen: false }, all = [];
  const say_ = (k, o = {}) => () => Object.entries(o).reduce((s, [a, b]) => s.replaceAll(`{${a}}`, typeof b === 'function' ? b() : b), t(k));

  /* ---------- what they share: a line that is spoken, answers under it, an ending ---------- */
  function table(id, g0, rules) {
    const box = $(`#${id}`), run = box.closest('.run'), T = $('.table', box), who = $('.name', T), said = $('.said', T), tool = $('.tool', T), opts = $('.opts', T), end = $('h3', T), first = $('.act-text .btn', box);
    const G = { id, box, run, tool, g: world[id] = g0, state: 'wait', on: false, mouth: 0, line: null, choices: null, wink: 2 };
    const part = (c) => Object.assign(document.createElement('span'), { className: c }), all_ = part('hear'), a = part(''), b = part('unsaid'); a.ariaHidden = b.ariaHidden = 'true'; said.append(all_, a, b);
    const paint = () => { const n = Math.floor(G.line.n), s = G.line.s; if (all_.textContent !== s) all_.textContent = s; a.textContent = s.slice(0, n); b.textContent = s.slice(n); };
    G.set = (s) => { box.classList.remove('plain'); G.state = s; box.dataset.state = s; if (s !== 'told') end.textContent = ''; wake(); };
    G.say = (f, name, slow = 0) => { const s = f(); G.line = { f, name, s, n: isStill() ? s.length : 0, wait: .15 + slow }; who.textContent = name ? t(`who.${name}`) : ''; who.hidden = !name; paint(); wake(); };
    G.ask = (list) => { G.choices = list; opts.replaceChildren(...list.map(([f, go, cls]) => { const b = document.createElement('button'); b.type = 'button'; if (cls) b.className = cls; b.textContent = f(); button(b); go(b); return b; })); opts.hidden = !list.length; };
    G.tap = (f) => (b) => { b.onclick = () => { sound('choose'); f(b); wake(); }; };
    // the thread: what this was about in plain words, then its dark side, then whatever could be done before
    G.thread = (rest) => { const part = (i) => () => t(`gist.${id}`).split('|')[i], tell = (i, next) => (b) => { b.onclick = () => { sound('choose'); G.box.classList.add('plain'); G.say(part(i), null); G.ask(next); wake(); }; }; return [say_('gist.ask'), tell(0, [[say_('gist.dark'), tell(1, rest)], ...rest]), 'lead']; };
    // the last word is large, and there is always a way to try again
    G.end = (code, extra = []) => { mine[id] = code; keep(); G.code = code; G.set('told'); const head = () => t(`${id}.e.${code}`).split('|')[0].replace('{x}', () => t(`who.${G.top}`)); end.textContent = head(); G.say(() => t(`${id}.e.${code}`).split('|')[1] + (rules.tail?.(code) || ''), null, .6); G.titled = () => { end.textContent = head(); }; { const rest = [...extra, [say_('act.again'), G.tap(() => begin())]]; G.ask([G.thread(rest), ...rest]); } };
    G.far = () => { G.line = null; all_.textContent = a.textContent = b.textContent = ''; who.hidden = true; tool.replaceChildren(); G.ask([]); };
    const begin = () => { G.far(); G.set('play'); rules.start(G); };
    first.onclick = () => { sound('choose'); begin(); };
    G.reset = () => { G.far(); G.set('wait'); rules.rest(G); };
    G.retext = () => { if (G.line) { G.line.s = G.line.f(); G.line.n = G.line.s.length; if (G.line.name) who.textContent = t(`who.${G.line.name}`); paint(); } if (G.choices) G.ask(G.choices); if (G.state === 'told') G.titled(); rules.retext?.(G); };
    G.step = (dt, W, H, me) => {
      const r = run.getBoundingClientRect(); { const w = G.state === 'wait' ? 1 : 0; G.g.free = G.g.free === undefined ? w : G.g.free + (w - G.g.free) * (isStill() ? 1 : 1 - Math.exp(-dt * 4.5)); } G.on = r.top < H * .7 && r.bottom > H * .3; G.near = r.top < H * .35 && r.bottom > H * .65; if (!G.on && me !== id) return;
      let want = 0; const l = G.line; if (l && dt) { l.wait -= dt; if (l.wait <= 0 && l.n < l.s.length) { l.n = Math.min(l.s.length, l.n + dt * 46); const c = l.s[Math.floor(l.n) - 1] || ''; if (/[.?!,:]/.test(c)) l.wait = .2; want = VOWEL.test(c) ? .9 : .25; paint(); } }
      G.mouth += ((l?.name ? want : 0) - G.mouth) * (1 - Math.exp(-dt * 20)); G.wink -= dt; if (G.wink < -.18) G.wink = 2 + Math.random() * 4; const g = G.g; g.say = G.mouth; g.blink = G.wink < 0 ? Math.sin(-G.wink / .18 * Math.PI) : 0;
      rules.step(G, dt, W, H);
    };
    G.hold = rules.hold && ((g, e) => rules.hold(g, e)); G.film = () => rules.film(G); G.paint = rules.paint; rules.rest(G); G.ask([]); box.dataset.state = 'wait'; all.push(G); return G;
  }
  const near = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-dt * k));

  /* ============ the shadow: it goes where you went, a little later ============ */
  const PULL = { stay: 1, burn: 2, walk: 3, run: 4 };
  table('shadow', { k: [.12, 0, 0, 0], who: [.12, .1, 0, 0], hand: [.3, -.04], more: new Float32Array(32) }, {
    rest(G) { Object.assign(G, { t: 0, path: [], got: { stay: 0, burn: 0, walk: 0, run: 0 }, told: {}, auto: null, v: 0, talk: false }); G.g.who[2] = 0; G.g.k = [.12, 0, 0, 0]; G.g.more.fill(0); G.foot = 0; },
    start(G) {
      this.rest(G); G.talk = true; const k = ['free', 'mean', 'again'].find((x) => mine[x]);
      G.say(say_(k ? `shadow.o.${k}.${mine[k][0]}` : 'shadow.o'), 'shadow');
      const reply = (x) => G.tap(() => { G.say(say_(`shadow.r${x}`), 'shadow'); G.talk = false; this.ways(G); });
      G.ask(['a', 'b', 'c'].map((x) => [say_(`shadow.${x}`), reply(x)]));
    },
    ways(G) { G.ask(['stay', 'walk', 'burn', 'run'].map((x) => [say_(`shadow.do.${x}`), G.tap(() => { G.auto = x; G.a0 = G.t; if (isStill()) this.done(G, x); })])); if (!isStill()) setTimeout(() => { if (G.state === 'play' && !G.auto && !Object.keys(G.told).length) G.say(say_('shadow.how'), null); }, 7000); },
    done(G, x) { G.g.who[2] = PULL[x]; G.ended = x; sound(x === 'burn' ? 'fall' : x === 'run' ? 'glass' : 'sun'); G.end(String(PULL[x])); if (isStill()) G.g.k[2] = 1; },
    step(G, dt, W, H) {
      const g = G.g, m = Math.min(W, H), tall = H > W, w = g.who, h = g.hand; G.t += dt;
      let to = [ptr.x * W / 2 / m, ptr.y * H / 2 / m], hold = ptr.down && (!ptr.touch || G.v < .06) && G.state === 'play' && !G.talk && G.near; if (!ptr.seen) to = tall ? [.05 + .06 * Math.sin(G.t * .5), .20] : [.16 + .05 * Math.sin(G.t * .5), .1];
      if (tall && !ptr.down && G.state !== 'play') to = [.10 * Math.sin(G.t * .4), .22 + .05 * Math.sin(G.t * .63)];
      if (G.auto) { const a = (G.t - G.a0) * (G.auto === 'run' ? 5.2 : 1.1), R = G.auto === 'run' ? .42 : .20, c = tall ? [0, .24] : [.26, .04]; hold = G.auto === 'burn'; to = G.auto === 'walk' || G.auto === 'run' ? [c[0] + R * Math.sin(a), c[1] + R * .55 * Math.sin(a * 1.7)] : c; }
      const over = G.state === 'told'; if (over) to = tall ? [.05 * Math.sin(G.t * .3), .24] : [.26 + .04 * Math.sin(G.t * .3), .05];
      const px = w[0], py = w[1]; w[0] = near(w[0], to[0], G.auto === 'run' ? 9 : 5, dt); w[1] = near(w[1], to[1], G.auto === 'run' ? 9 : 5, dt); const v = dt ? Math.hypot(w[0] - px, w[1] - py) / dt : 0; G.v = near(G.v, v, 5, dt);
      // it walks the same way, a second and a half behind; stand still and it comes nearer
      G.path.push([G.t, w[0], w[1]]); while (G.path.length > 2 && G.path[1][0] < G.t - 1.5) G.path.shift(); let [, x, y] = G.path[0]; const calm = G.v < .035 && !hold, d = Math.hypot(x - w[0], y - w[1]), gap = over || (calm && G.state === 'play' && !G.talk) ? .012 : .13; if (d < gap) { const a = d > .004 ? Math.atan2(y - w[1], x - w[0]) : Math.atan2(h[1] - w[1], h[0] - w[0]) || -1; x = w[0] + gap * Math.cos(a); y = w[1] + gap * Math.sin(a); } h[0] = near(h[0], x, calm ? .8 : 4, dt); h[1] = near(h[1], y, calm ? .8 : 4, dt);
      G.step_ = (G.step_ || 0) + v * dt; if (G.step_ > .13) { G.step_ = 0; const i = G.foot++ % 8 * 4; g.more[i] = h[0]; g.more[i + 1] = h[1]; g.more[i + 2] = 1; } for (let i = 2; i < 32; i += 4) g.more[i] = Math.max(0, g.more[i] - dt * .30);
      if (over) { g.k[2] = Math.min(1, g.k[2] + dt / 2.6); g.k[1] = near(g.k[1], G.ended === 'walk' ? 1 : 0, 2, dt); return; }
      g.k[1] = near(g.k[1], hold ? 1 : 0, 6, dt); g.k[0] = near(g.k[0], .12 + G.got.burn * .88, 4, dt); if (G.state !== 'play' || G.talk || !dt || !G.near) return;
      const q = G.got, now = hold ? 'burn' : calm ? 'stay' : G.v > (G.auto === 'run' ? .4 : 1.5) ? 'run' : G.v < .9 ? 'walk' : null, need = { stay: 5.5, burn: 5, walk: 13, run: 3.6 };
      for (const k in q) q[k] = clamp(q[k] + (k === now ? dt / need[k] : -dt * .10));
      if (now) { for (const n of [1, 2]) if (q[now] > n * .33 && !G.told[now + n]) { G.told[now + n] = 1; G.say(say_(`shadow.${now}.${n}`), 'shadow'); sound('tick'); } if (q[now] >= 1) this.done(G, now); }
    },
    film: (G) => (G.state === 'told' ? .2 * PULL[G.ended] + .04 + .115 * G.g.k[2] : .02 + .16 * clamp(G.got.burn + G.t * .01)),
  });

  /* ============ the snake: shut your teeth when the pale ring crosses the mark ============ */
  const FULL = 5;
  table('snake', { k: [1.3, .12, .15, 0], who: [0, 0, 0, 0] }, {
    rest(G) { Object.assign(G, { x: -.4, speed: .55, mood: 0, bites: 0, idle: 0, jaw: 9, stop: true, asked: false, hush: 0, deep: 0 }); G.g.k = [1.3, .12, .15, 0]; G.g.who = [0, 0, 0, 0]; },
    start(G) {
      this.rest(G); G.say(say_('snake.go'), null);
      if (isStill()) return G.ask([['snake.bite', '1'], ['snake.eat', '2'], ['snake.wait', '4']].map(([k, c]) => [say_(k), G.tap(() => this.done(G, c))]));
      G.stop = false; const p = document.createElement('p'); p.className = 'pulse'; p.setAttribute('aria-hidden', 'true'); p.append(document.createElement('i'), document.createElement('b')); G.tool.replaceChildren(p); G.dot = p.lastChild; this.teeth(G);
    },
    teeth(G) { G.ask([[say_('snake.bite'), (b) => { b.addEventListener('pointerdown', (e) => { if (!e.button) this.bite(G); }); b.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); this.bite(G); } }); }, 'btn']]); },
    hold(G, e) { if (e.target.closest('.table')) return; this.bite(G); },
    bite(G) {
      if (G.stop || G.jaw < .35 || G.state !== 'play') return; G.jaw = 0; G.idle = 0; const off = Math.abs(G.x - 1), g = G.g;
      if (off < .115) { G.bites++; g.who[2] = G.bites / FULL; g.k[2] = Math.max(.12, g.k[2] - .07); sound('hammer'); G.dot?.parentElement.style.setProperty('--n', G.bites / FULL); if (G.bites >= FULL) return this.done(G, '1'); if (G.bites === 3) return this.offer(G); G.say(say_(`snake.hit${G.bites > 3 ? 4 : G.bites}`), null); this.next(G); }
      else { g.k[3] = 1; g.k[2] += .16; sound('blink'); G.say(say_(G.x < 1 ? 'snake.early' : 'snake.late'), null); this.next(G); }
    },
    // no two waves are alike: some hurry, some wait before the mark, and later some turn back
    next(G) { G.x = -.25 - Math.random() * .5; G.speed = .55 + .07 * G.bites + Math.random() * .16; G.mood = Math.floor(Math.random() * (G.bites > 2 ? 4 : G.bites ? 3 : 1)); G.back = false; },
    offer(G) { G.dot.style.opacity = 0; G.stop = true; G.say(say_('snake.offer'), 'snake'); G.ask([[say_('snake.no'), G.tap(() => { G.stop = false; this.next(G); G.say(say_('snake.more'), null); this.teeth(G); })], [say_('snake.eat'), G.tap(() => this.done(G, '2'))], [say_('snake.ask'), G.tap(() => { G.say(say_('snake.name'), 'snake'); G.ask([[say_('snake.no'), G.tap(() => { G.stop = false; this.next(G); this.teeth(G); G.say(say_('snake.more'), null); })], [say_('snake.eat'), G.tap(() => this.done(G, '2'))]]); })]]); },
    done(G, c) { G.stop = true; G.tool.replaceChildren(); G.dot = null; G.g.who[0] = +c; sound(c === '1' ? 'sun' : c === '3' ? 'fall' : 'glass'); G.end(c); if (isStill()) G.g.who[1] = 1; },
    step(G, dt) {
      const g = G.g, k = g.k; G.t = (G.t || 0) + dt; G.jaw += dt; const shut = G.jaw < .07 ? G.jaw / .07 : G.jaw < .16 ? 1 : 1 - ss(.16, .62, G.jaw); k[1] = .10 + .05 * Math.sin(G.t * .9) + .86 * shut; k[3] *= Math.exp(-dt * 2.6);
      if (G.state === 'told') { g.who[1] = Math.min(1, g.who[1] + dt / 3); k[0] = 1.3; return; }
      if (G.stop || !G.near) { k[0] = 1.3; return; }
      G.idle += dt; k[2] += dt * .011; let v = G.speed; const x = G.x; if (G.mood === 1) v *= .55 + 1.1 * clamp(x); if (G.mood === 2 && x > .62 && x < .80) v *= .28; if (G.mood === 3 && x > .80 && !G.back) { G.back = true; } if (G.mood === 3 && G.back && !G.gone) { v = -.5; if (x < .52) G.gone = true; } G.x += v * dt; if (G.x > 1.24) { this.next(G); G.gone = false; }
      k[0] = Math.max(-.2, G.x); if (G.dot) { G.dot.style.transform = `translateX(${(clamp(G.x, 0, 1.24) / 1.24 * 100).toFixed(1)}%)`; G.dot.style.opacity = G.x > 0 && G.x < 1.2 ? 1 : 0; }
      if (k[2] > .6 && !G.deep) { G.deep = 1; G.say(say_('snake.deep'), null); } if (k[2] >= 1) return this.done(G, '3');
      if (!G.bites && G.idle > 11 && G.hush < 1) { G.hush = 1; G.say(say_('snake.calm'), null); } if (G.idle > 21) this.done(G, '4');
    },
    film: (G) => (G.state === 'told' ? .4 + .15 * (+G.code - 1) + .04 + .07 * G.g.who[1] : .02 + .34 * clamp((G.g.k[2] - .15) / .8)),
  });

  /* ============ the trial: your own answers read out, a defence built of three wheels, sixteen votes ============ */
  // how far each of them leans towards a free, a meaningful and an honest answer, and how mild they are to begin with
  const LEAN = { leibniz: [.2, .9, .1, -.1], camus: [.5, -.7, .6, .1], hobbes: [-.8, .1, -.2, .1], pyrrho: [-.2, -.6, .4, .1], plato: [.1, .7, .7, -.4], hume: [-.5, -.2, .5, .1], schopenhauer: [-.8, -.7, .3, -.1], strawson: [.3, .5, .3, .1], socrates: [.1, .1, 1, -.4], descartes: [.8, .3, .4, -.2], bergson: [.9, .3, .0, .0], eubulides: [-.3, -.4, -.6, .1], reid: [.8, .5, .2, -.1], libet: [-.9, .0, .3, .1], nietzsche: [.6, .4, -.5, -.1], demon: [.2, -.5, -.3, .1] };
  const WORDS = [[[.8, 0, -.1], [-.8, 0, .1], [0, -.2, .5]], [[.1, .2, .6], [0, .8, 0], [.1, -.9, .2]], [[.4, .4, -.2], [-.2, .2, .7], [-.4, -.2, 0]]], PLEA = { yes: [.1, .1, .28], no: [.05, .1, -.30], back: [.18, -.08, -.04] };
  const CHARGES = () => { const m = mine, f = (k) => (m[k] || '')[0], l = []; const add = (c, k, who) => c && l.push([k, who]);
    add(m.idol === 'a', 'god', 'leibniz'); add(m.idol === 'b', 'pass', 'plato'); add(f('free') === 'a', 'free.a', 'libet'); add(f('free') === 'b', 'free.b', 'strawson'); add(f('mean') === 'a', 'mean.a', 'pyrrho'); add(f('mean') === 'b', 'mean.b', 'descartes'); add(m.prison === 'b', 'tell', 'hobbes'); add(f('again') === 'a', 'again.a', 'schopenhauer'); add(f('again') === 'b', 'again.b', 'nietzsche'); add(m.machine === 'a', 'tank', 'reid'); add(m.shadow === '2', 'burn', 'socrates'); add(m.doubt === '4', 'nobody', 'descartes'); add(m.others === '3', 'none', 'hobbes'); add(m.dream === '2', 'moth', 'reid');
    const some = mix(l).slice(0, 3); for (const x of mix([['quiet', 'socrates'], ['skim', 'eubulides'], ['here', 'schopenhauer']])) if (some.length < 3) some.push(x); return some; };
  table('trial', { k: [0, 0, 0, 0], who: [0, 0, 0, 0], more: new Float32Array(32), up: -1 }, {
    rest(G) { Object.assign(G, { v: [0, 0, 0], n: 0, pick: [0, 0, 0], votes: null, i: 0, wait: 0, want: 0, next_: -1, tilt: 0 }); G.g.k = [0, 0, 0, 0]; G.g.who = [0, 0, 0, 0]; G.g.more.fill(0); G.g.up = -1; },
    start(G) { this.rest(G); const m = mine, s = (k) => ({ a: .3, b: -.3 }[(m[k] || '')[0]] || 0); G.v = [s('free'), s('mean'), .1 - .12 * Math.min(3, clashes(mine).length)]; G.list = CHARGES(); this.charge(G); },
    // one comes down into the middle; the one before goes back first
    call(G, who) { G.next_ = who == null ? -1 : BENCH.indexOf(who); if (isStill()) { G.g.up = G.next_; G.g.k[0] = G.next_ < 0 ? 0 : 1; } },
    charge(G) { const [k, who] = G.list[G.n]; this.call(G, who); G.say(say_(`trial.c.${k}`), who, .5); G.ask(['yes', 'no', 'back'].map((p) => [say_(`trial.${p}`), G.tap(() => { PLEA[p].forEach((x, i) => { G.v[i] += x; }); G.say(say_(`trial.${p}.r${G.n}`), who); sound('hammer'); G.n++; G.ask([[say_(G.n < 3 ? 'trial.next' : 'trial.case'), G.tap(() => (G.n < 3 ? this.charge(G) : this.luck(G)))]]); })])); },
    // two people, the same two seconds, and only one of them unlucky: for once it is the visitor who judges
    luck(G) {
      this.call(G, null); G.g.who[1] = isStill() ? 1 : .001; G.say(say_('trial.k0'), 'strawson', .4);
      G.ask(['a', 'b'].map((x) => [say_(`trial.k.${x}`), G.tap(() => { mine.luck = x; keep(); G.v[2] += x === 'b' ? .12 : -.06; G.g.who[2] = x === 'a' ? 1 : 2; sound('hammer'); G.say(say_(`trial.k0.${x}`), 'strawson'); G.ask([[say_('trial.k.on'), G.tap(() => {
        const f = (mine.free || '')[0]; G.say(say_(f === 'a' || f === 'b' ? `trial.k1.f${f}` : 'trial.k1'), 'libet'); G.ask([['c', [.12, 0, 0]], ['d', [-.16, 0, .06]], ['e', [.04, .12, .06]]].map(([y, w]) => [say_(`trial.k.${y}`), G.tap(() => { w.forEach((z, i) => { G.v[i] += z; }); sound('hammer'); G.say(say_(`trial.k1.${y}`), 'libet'); G.ask([[say_('trial.stand'), G.tap(() => { G.g.who[3] = 1; this.plead(G); })]]); })]));
      })]]); })]));
    },
    plead(G) { this.call(G, null); G.say(say_('trial.words'), null); this.wheels(G); G.ask([[say_('trial.speak'), G.tap(() => this.vote(G)), 'btn']]); },
    wheels(G) { G.tool.replaceChildren(Object.assign(document.createElement('p'), { className: 'wheels' })); G.tool.firstChild.append(...G.pick.map((n, r) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t(`trial.w${r}${n}`); b.setAttribute('aria-label', t(`trial.w${r}${n}`)); b.onclick = () => { G.pick[r] = (G.pick[r] + 1) % 3; b.textContent = t(`trial.w${r}${G.pick[r]}`); b.setAttribute('aria-label', b.textContent); b.classList.remove('roll'); void b.offsetWidth; b.classList.add('roll'); sound('key'); }; return b; })); },
    vote(G) {
      G.pick.forEach((n, r) => WORDS[r][n].forEach((x, i) => { G.v[i] += x; })); G.tool.replaceChildren(); G.ask([]); G.plea = [...G.pick]; G.say(() => G.plea.map((n, r) => t(`trial.w${r}${n}`)).join(' '), null);
      G.votes = BENCH.map((id) => { const l = LEAN[id]; return G.v.reduce((s, x, i) => s + clamp(x, -1.2, 1.2) * l[i], l[3]); }); G.i = 0; G.wait = 2.6; if (isStill()) { G.votes.forEach((v, i) => { G.g.more[i] = v > 0 ? 1 : -1; }); G.i = 16; this.done(G); }
    },
    done(G) { const n = G.votes.filter((v) => v > 0).length, c = n >= 11 ? '1' : n === 8 ? '3' : n > 8 ? '4' : n > 6 ? '5' : '2'; G.g.who[0] = n === 8 ? 3 : n > 8 ? 1 : 2; mine.trialN = n; G.heard = [...G.votes.keys()].sort((a, b) => Math.abs(G.votes[b]) - Math.abs(G.votes[a])); G.h = 0; sound(n > 8 ? 'sun' : n < 8 ? 'fall' : 'glass'); G.end(c, [[say_('trial.hear'), G.tap(() => this.hear(G))]]); if (isStill()) { G.g.k[2] = 1; G.g.k[1] = (n - 8) / 16; } },
    hear(G) { const i = G.heard[G.h++ % 16], id = BENCH[i]; this.call(G, id); G.box.dataset.state = 'heard'; G.say(say_(`trial.${id}.${G.votes[i] > 0 ? 'a' : 'b'}`), id, .4); },
    step(G, dt) {
      const g = G.g, k = g.k; if (dt) { if (g.up !== G.next_) { k[0] -= dt * 1.7; if (k[0] <= 0) { k[0] = 0; g.up = G.next_; } } else if (g.up >= 0) k[0] = Math.min(1, k[0] + dt * 1.25); }
      if (g.who[1] > 0) g.who[1] = g.who[3] ? Math.max(0, g.who[1] - dt / .9) : Math.min(1, g.who[1] + dt / 1.6);
      if (G.state === 'told') k[2] = Math.min(1, k[2] + dt / 2.4);
      if (G.votes) { for (let i = 0; i < G.i; i++) g.more[i] = near(g.more[i], G.votes[i] > 0 ? 1 : -1, 6, dt); let s = 0; for (let i = 0; i < 16; i++) s += g.more[i]; k[1] = near(k[1], s / 16, 3, dt); if (G.i < 16 && G.near) { G.wait -= dt; if (G.wait < 0) { G.wait = G.i > 12 ? .75 : .38; G.i++; sound(G.votes[G.i - 1] > 0 ? 'key' : 'plank'); if (G.i === 16) { G.wait = 1.2; } } } else if (G.state === 'play' && G.i === 16) { G.wait -= dt; if (G.wait < 0) this.done(G); } }
      else k[1] = near(k[1], .10 * Math.sin((G.t = (G.t || 0) + dt) * .8) + (G.v[2] + G.v[0]) * .12, 2, dt);
    },
    retext(G) { if ($('.wheels', G.tool)) this.wheels(G); },
    film: (G) => (G.g.k[2] > 0 ? .4 + .2 * (G.g.who[0] - 1) + .04 + .115 * G.g.k[2] : .05 + .3 * clamp((G.n + G.i / 8) / 5)),
  });

  /* ============ the letter: four lines that will not stay as they are, and two hands ============ */
  const BURN = 36, GRIP = 7.5;
  table('letters', { k: [.10, 1, 0, 0], who: [0, 0, 0, 0] }, {
    rest(G) { Object.assign(G, { t: 0, lines: [], over: 0 }); G.g.k = [.10, 1, 0, 0]; G.g.who = [0, 0, 0, 0]; },
    start(G) {
      this.rest(G); G.say(say_('letters.go'), null); const p = document.createElement('div'); p.className = 'letter';
      G.lines = [0, 1, 2, 3].map((r) => { const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-pressed', 'false'); const l = { r, b, n: 0, held: 0, next: 5 + r * 1.3 + Math.random() * 2, from: '', to: t(`letters.${r}0`), m: 1 }; b.textContent = l.to; b.onclick = () => this.grab(G, l); return l; });
      p.append(...G.lines.map((l) => l.b)); G.tool.replaceChildren(p); G.ask([[say_('letters.sign'), G.tap(() => this.out(G))]]);
    },
    // a third line always costs one of the other two
    grab(G, l) { if (G.state !== 'play' || G.over) return; const h = G.lines.filter((x) => x.held > 0 && x !== l).sort((a, b) => a.held - b.held); if (h.length > 1) { h[0].held = 0; this.mark(h[0]); } l.held = GRIP; l.m = 1; l.b.textContent = l.to; this.mark(l); sound('key'); wake(); },
    mark(l) { l.b.setAttribute('aria-pressed', String(l.held > 0)); },
    out(G) { if (G.over) return; G.over = .001; G.code2 = G.lines.filter((l) => l.held > 0).map((l) => l.r).join(''); for (const l of G.lines) if (l.held <= 0) { l.n = 3; this.melt(l); } G.ask([]); sound('fall'); if (isStill()) { G.g.k = [.9, 0, 1, 0]; this.done(G); } },
    done(G) {
      const c = G.code2.length === 2 ? G.code2 : G.code2.length ? 'one' : 'none', body = document.createElement('p'); body.className = 'sent'; G.keepLines = G.lines.map((l) => [l.r, l.n]); body.append(...G.lines.map((l) => Object.assign(document.createElement('span'), { textContent: t(`letters.${l.r}${l.n}`) }))); G.g.who[0] = 1; G.lines = [];
      const go = (x) => [say_(`letters.${x}`), G.tap(() => { mine.letterTo = x; keep(); G.box.dataset.state = 'heard'; G.say(say_(`letters.${x}.r`), null); sound(x === 'burn' ? 'fall' : 'glass'); G.g.k[1] = x === 'burn' ? 1 : 0; const more = [[say_('act.again'), G.tap(() => { G.far(); G.set('play'); this.start(G); })]]; G.ask([G.thread(more), ...more]); })];
      G.end(c, ['send', 'burn', 'keep'].map(go)); G.tool.replaceChildren(body); G.ask(G.choices.slice(1, 4));
    },
    melt(l) { l.from = l.b.textContent; l.to = t(`letters.${l.r}${l.n}`); l.m = 0; if (isStill()) { l.m = 1; l.b.textContent = l.to; } },
    step(G, dt) {
      const k = G.g.k; if (G.state === 'told') { k[2] = Math.min(1, k[2] + dt / 3); return; } if (G.state !== 'play' || (!G.near && !G.over)) return;
      if (!G.over) { G.t += dt; k[1] = 1 - .93 * clamp(G.t / BURN); k[0] = .10 + .85 * clamp(G.t / BURN); if (G.t > BURN) this.out(G); } else { G.over += dt; k[1] = near(k[1], 0, 2, dt); if (G.over > 2.2) return this.done(G); }
      for (const l of G.lines) {
        if (l.held > 0 && !G.over) { l.held -= dt; l.b.style.setProperty('--grip', clamp(l.held / GRIP).toFixed(3)); if (l.held <= 0) { this.mark(l); l.next = 1.2; sound('tick'); } } else if (!G.over) { l.next -= dt; if (l.next < 0 && l.n < 3) { l.n++; l.next = 6.5 + Math.random() * 4; this.melt(l); } }
        // letters give way to other letters from wherever the ink is thinnest
        if (l.m < 1) { l.m = Math.min(1, l.m + dt / 1.5); const n = Math.round(l.from.length + (l.to.length - l.from.length) * l.m); let s = ''; for (let i = 0; i < n; i++) { const h = (i * .618 + l.r * .31) % 1, a = l.from[i] ?? ' ', b = l.to[i] ?? ' '; s += l.m > h * .8 + .2 ? b : l.m > h * .8 ? (b === ' ' ? ' ' : 'aeoiunmhl'[Math.floor(i * 7 + l.m * 14) % 9]) : a; } l.b.textContent = l.m >= 1 ? l.to : s; }
      }
    },
    retext(G) { for (const l of G.lines) { l.to = t(`letters.${l.r}${l.n}`); l.m = 1; l.b.textContent = l.to; } const s = $('.sent', G.tool); if (s) [...s.children].forEach((e, i) => { e.textContent = t(`letters.${G.keepLines[i].join('')}`); }); },
    film: (G) => (G.state === 'told' ? .8 + .18 * G.g.k[2] : .02 + .73 * clamp((G.g.k[0] - .10) / .85)),
  });

  /* ============ the last question, dug at: what for, for how long, says who, and then the question itself ============ */
  // where each answer leads. A word that has come up before closes the circle; "self" and "blank" are the only floors there are
  const DIG = { people: ['people2', 'joy', 'blank'], work: ['self', 'people', 'memory'], joy: ['self', 'forget', 'loop'], know: ['people', 'self', 'loop'], none: ['blank', 'people', 'know'], memory: ['joy', 'blank'], forget: ['loop', 'blank'], people2: ['loop', 'self', 'blank'] };
  const AGES = 5, PART = ['die', 'goal', 'we', 'mark'];
  table('why', { k: [0, .7, 0, 0], who: [0, 0, 0, 0], more: new Float32Array(32) }, {
    rest(G) { Object.assign(G, { path: [], z: 0, age: 2, want: 2, beam: 0, open: 0, show: null, sheet: 0, stage: 0 }); G.g.k = [0, .7, 0, 0]; G.g.who = [0, 0, 0, 0]; G.g.more.fill(0); },
    // anything drawn in the tool is kept as a function, so that it can be said again in the other language
    put(G, f) { G.show = f; G.tool.replaceChildren(...(f ? [f()] : [])); },
    start(G) { this.rest(G); G.stage = 1; G.say(say_('why.first'), 'question', .5); G.ask(['people', 'work', 'joy', 'know', 'none'].map((x) => [say_(`why.${x}`), G.tap(() => this.dig(G, x, `why.${x}`))])); },
    chain(G) { const p = document.createElement('ol'); p.className = 'dug'; p.append(...G.path.map(([, k]) => Object.assign(document.createElement('li'), { textContent: t(k) }))); return p; },
    dig(G, x, key) {
      const seen = G.path.some(([y]) => y === x); G.path.push([x, key]); G.z += 2.1; sound('plank'); if (isStill()) G.g.k[0] = G.z; this.put(G, () => this.chain(G));
      if (seen || x === 'loop' || x === 'self' || x === 'blank') { G.floor = seen ? 'loop' : x; G.say(say_(`why.f.${G.floor}`), 'question', .7); return G.ask([[say_('why.up'), G.tap(() => this.time(G))]]); }
      const to = DIG[x]; G.say(say_(`why.q.${x}`), 'question', .7); G.ask(to.map((y, i) => [say_(`why.${x}.${i}`), G.tap(() => this.dig(G, y, `why.${x}.${i}`))]));
    },
    // how long would you like, and does it survive that?
    time(G) {
      G.stage = 2; G.z = 0; G.age = G.want = 2; G.had = new Set(); sound('glass'); const x = G.path[0][0]; G.say(say_('why.time', { x: () => t(`why.n.${x}`) }), 'question', .7);
      this.put(G, () => { const l = document.createElement('label'), i = document.createElement('input'), o = document.createElement('b'); l.className = 'span'; Object.assign(i, { type: 'range', min: 0, max: AGES - 1, step: 1, value: G.want }); const name = () => { o.textContent = t(`why.age${G.want}`); i.setAttribute('aria-valuetext', o.textContent); i.style.setProperty('--v', G.want / (AGES - 1)); }; i.setAttribute('aria-label', t('why.span')); i.oninput = () => { G.want = +i.value; name(); if (isStill()) G.age = G.want; sound('tick'); G.say(say_(`why.at${G.want}`), 'question'); wake(); }; name(); l.append(o, i); return l; });
      G.ask([[say_('why.stay'), G.tap(() => { G.kept = G.want; this.put(G, null); G.say(say_(`why.r${G.kept}`), 'question'); G.ask([[say_('why.next'), G.tap(() => this.sent(G))]]); }), 'btn']]);
    },
    // somebody has already settled it, and here is the envelope
    sent(G) {
      G.stage = 3; G.want = 2; G.beam = 1; sound('sun'); G.say(say_('why.sent'), 'question', .7); const after = (k) => G.tap(() => { G.note = k; this.put(G, null); G.beam = k === 'take' ? 1 : 0; G.say(say_(`why.${k}.r`), 'question'); sound(k === 'take' ? 'key' : 'fall'); G.ask([[say_('why.next'), G.tap(() => this.words(G))]]); });
      G.ask([[say_('why.open'), G.tap(() => { G.sheet = Math.floor(Math.random() * 4); G.open = 1; sound('key'); this.put(G, () => Object.assign(document.createElement('p'), { className: 'sent', textContent: t(`why.s${G.sheet}`) })); G.say(say_('why.opened'), 'question'); G.ask(['take', 'back', 'mine'].map((k) => [say_(`why.${k}`), after(k)])); })], [say_('why.shut'), after('shut')]]);
    },
    // and now the question itself: take one part of it away
    words(G) {
      G.stage = 4; G.beam = 0; G.say(say_('why.words'), 'question', .5); G.ask([]);
      this.put(G, () => { const p = document.createElement('p'); p.className = 'whole'; for (const s of t('why.parts').split('|')) { const m = /^(\w+)=(.*)$/.exec(s); if (!m) { p.append(s); continue; } const b = Object.assign(document.createElement('button'), { type: 'button', textContent: m[2] }); b.setAttribute('aria-label', `${t('why.cut')}: ${m[2]}`); b.onclick = () => this.cut(G, m[1], b); p.append(b); } return p; });
    },
    cut(G, x, b) { if (G.gone) return; G.gone = x; b.classList.add('cut'); sound('fall'); const go = () => { G.gone = null; this.done(G, String(PART.indexOf(x) + 1), x); }; if (isStill()) go(); else setTimeout(() => { if (G.state === 'play') go(); else G.gone = null; }, 1100); },
    done(G, c, x) {
      G.g.who[0] = +c; G.part = x; Object.assign(mine, { whyX: G.path[0][0], whyN: G.path.length, whyF: G.floor, whyAge: G.kept }); G.end(c, [[say_('why.write'), G.tap(() => { const f = $('#last'); f.scrollIntoView({ block: 'center', behavior: isStill() ? 'instant' : 'smooth' }); $('#answer').focus({ preventScroll: true }); }), 'btn']]); sound('sun');
      this.put(G, () => { const p = document.createElement('div'); p.className = 'left'; p.append(Object.assign(document.createElement('p'), { className: 'whole', textContent: t(`why.left.${x}`) }), Object.assign(document.createElement('p'), { className: 'trace', textContent: t(`why.trace.${G.floor}`).replace('{x}', t(`why.n.${G.path[0][0]}`)).replace('{n}', G.path.length).replace('{a}', t(`why.age${G.kept}`)) })); return p; }); if (isStill()) G.g.who[1] = 1;
    },
    step(G, dt, W, H) {
      // with motion off everything is simply where it is going
      const g = G.g, k = g.k, w = g.who, m = g.more, go = (a, b, r) => (isStill() ? b : near(a, b, r, dt)), sky = G.stage === 2 || G.stage === 3, on = [G.stage === 2 ? 1 : 0, G.stage === 3 ? G.beam : 0, G.stage === 3 ? G.open : 0];
      w[2] = go(w[2], G.stage ? 1 : 0, 1.6); w[3] = G.mouth; m[0] = G.age; for (let i = 0; i < 3; i++) m[i + 1] = go(m[i + 1], on[i], i ? 1.7 : 2.4); if (!m[6]) m.set(WHY_AT.mid(H > W), 4); WHY_AT[sky ? 'sky' : 'mid'](H > W).forEach((x, i) => { m[4 + i] = go(m[4 + i], x, 1.8); });
      k[0] = Math.max(0, go(k[0], G.z, G.z ? 1.5 : 2.2)); if (!G.z && k[0] < .002) k[0] = 0; if (G.stage === 1 && G.near && k[0] > .5) { G.z += dt * .02; } G.age = go(G.age, G.want, 2.4); const at = G.stage ? G.age : 1.5 + .4 * Math.sin((G.t = (G.t || 0) + dt) * .3); k[1] = WHY_AGE(at); k[2] = WHY_STONE(at); k[3] = go(k[3], G.beam, 2.4);
      if (G.state === 'told') w[1] = Math.min(1, w[1] + dt / 3.2);
    },
    retext(G) { if (G.show) this.put(G, G.show); },
    film: (G) => (G.state === 'told' ? .68 + .08 * (+G.code - 1) + .010 + .062 * G.g.who[1] : G.stage === 1 ? Math.min(.31, .05 + Math.max(0, G.g.k[0] - 1) / 26) : G.stage === 2 ? .33 + .22 * G.age / 4 : G.stage === 3 ? .567 + .045 * G.g.more[3] : G.stage === 4 ? .65 : .005),
  });

  /* ============ the demon: every answer again, and each "no" winds it tighter ============ */
  const ASKED = ['free', 'mean', 'ship', 'god', 'again', 'prison', 'machine', 'donkey', 'cause', 'self'], PARA = { prison: 1, machine: 1, donkey: 1 };
  table('demon', { k: [0, .15, 0, 0], who: [.1, 0, 0, 0] }, {
    rest(G) { Object.assign(G, { queue: [], fly: 0, tight: .15, near_: .1, no: 0, swap: 0, idle: 0, held: 0, down: false, tries: {}, e: 0 }); G.g.k = [G.g.k[0] % 97, .15, 0, 0]; G.g.who = [.1, 0, 0, 0]; },
    start(G) {
      this.rest(G); const q = ASKED.filter((k) => mine[k]).slice(0, 5).map((k) => ({ k })); if (mine.idol === 'a') q.splice(2, 0, { s: 'idol' }); if (mine.snake) q.push({ s: `snake${mine.snake}` }); if (q.length < 3) q.push({ s: 'quiet' }); if (mine.stone) q.push({ s: 'stone' }); for (const s of mix(['shards', 'sums', 'veil', 'village', 'desk', 'unborn'].filter((x) => mine[x])).slice(0, 2)) q.push({ s }); if (mine.why) q.push({ s: 'why' }); if (faced(mine) > 2) q.push({ s: 'faced' }); q.push({ s: 'page' }, { s: 'night' }); G.queue = q; G.near_ = .35; G.say(say_('demon.go'), 'demon'); G.ask([[say_('demon.listen'), G.tap(() => this.next(G))]]);
    },
    next(G) {
      const q = G.queue[0]; G.idle = 0; if (!q) return this.done(G, G.swap ? '3' : G.no ? '2' : '1'); const n = G.tries[q.k || q.s] || 0;
      G.say(q.k ? say_(n ? 'demon.re' : 'demon.q', { q: () => t(`${q.k}.${PARA[q.k] ? 'h' : 'q'}`), a: () => t(`${q.k}.${mine[q.k][0]}`) }) : say_(`demon.${q.s}`, { n: q.s === 'faced' ? faced(mine) : mine.whyN }), 'demon');
      const list = [[say_('demon.yes'), (b) => this.yes(G, b), 'btn'], [say_('demon.no'), G.tap(() => this.not(G))]]; if (n && q.k) list.push([say_('demon.swap'), G.tap(() => this.swap(G, q))]); G.ask(list);
    },
    // "again" has to be held down: a yes that is let go of too early is not one
    yes(G, b) {
      G.btn = b; const on = () => { if (G.state !== 'play') return; G.down = true; G.idle = 0; sound('tick'); if (isStill()) this.ok(G); wake(); }, off = () => { if (!G.down) return; G.down = false; if (G.held > .02 && G.held < 1) G.say(say_('demon.half'), 'demon'); };
      b.addEventListener('pointerdown', (e) => { if (!e.button) on(); }); b.addEventListener('contextmenu', (e) => e.preventDefault()); b.addEventListener('keydown', (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (!e.repeat) on(); } }); for (const k of ['keyup', 'pointerup', 'pointerleave', 'pointercancel', 'blur']) b.addEventListener(k, off);
    },
    ok(G) { G.down = false; G.held = 0; G.fly += 1.6; G.tight = Math.max(.15, G.tight - .10); G.queue.shift(); sound('sun'); this.next(G); },
    not(G) { G.no++; G.tight = Math.min(1.25, G.tight + .24); G.near_ = Math.min(.9, G.near_ + .13); const q = G.queue.shift(), key = q.k || q.s; G.tries[key] = (G.tries[key] || 0) + 1; G.queue.splice(Math.min(2, G.queue.length), 0, q); sound('plank'); if (G.no >= 6) return this.done(G, '4'); G.say(say_(`demon.n${Math.min(3, (G.no - 1) % 4)}`), 'demon'); G.ask([[say_('demon.on'), G.tap(() => this.next(G))]]); },
    swap(G, q) { const old = mine[q.k][0]; mine[q.k] = old === 'a' ? 'b' : 'a'; G.swap++; keep(true); G.queue.shift(); G.fly += .8; G.say(say_('demon.swapped', { a: () => t(`${q.k}.${old}`), b: () => t(`${q.k}.${old === 'a' ? 'b' : 'a'}`) }), 'demon'); sound('glass'); G.ask([[say_('demon.on'), G.tap(() => this.next(G))]]); },
    // a yes weighs more after everyone who said no
    tail: (c) => (c !== '4' && faced(mine) > 2 ? ` ${t('demon.tail').replace('{n}', faced(mine))}` : ''),
    done(G, c) { G.near_ = c === '4' ? .95 : .1; sound(c === '4' ? 'fall' : 'sun'); G.end(c, [[say_(c === '4' ? 'demon.turn4' : 'demon.turn'), (b) => { b.onclick = () => turn(c !== '4'); }, 'btn']]); if (isStill()) G.e = c === '4' ? 0 : 1; },
    step(G, dt) {
      const g = G.g, k = g.k; if (G.down) { G.held = Math.min(1, G.held + dt / 1.15); G.fly += dt * 1.3 * G.held; if (G.held >= 1) this.ok(G); } else G.held = Math.max(0, G.held - dt * 2.5); G.btn?.style.setProperty('--hold', G.held.toFixed(3));
      const d = G.fly * (1 - Math.exp(-dt * 2.2)); G.fly -= d; k[0] += d + dt * (.07 + .10 * k[1] + (k[3] ? .9 : 0)); k[2] = near(k[2], G.held, 6, dt); const over = G.state === 'told'; k[1] = near(k[1], over && G.code !== '4' ? .1 : G.tight, 1.4, dt); g.who[0] = near(g.who[0], G.near_, 1.1, dt); if (over && G.code !== '4') G.e = Math.min(1, (G.e || 0) + dt / 3);
      // and on the last screen it has gone whether it was answered or not
      const last = $('.turn').getBoundingClientRect(); k[3] = Math.max(G.e || 0, ss(.75, .15, last.top / innerHeight));
      if (G.state === 'play' && G.queue.length && G.near && dt && !G.down) { G.idle += dt; if (G.idle > 26) { G.idle = 0; G.say(say_('demon.silence'), 'demon'); G.queue.shift(); G.fly += 1; setTimeout(() => G.state === 'play' && this.next(G), 3600); } }
    },
    film: (G) => (G.g.k[3] ? .76 + .22 * G.g.k[3] : .05 + .62 * clamp((G.g.k[1] - .15) / .9)),
  });

  addGames({ table, say_, near, clamp, ss, mix, ptr, mine, t, sound, isStill, wake, S });
  addDeep({ table, say_, near, clamp, ss, mix, ptr, mine, sound, isStill, wake, S });

  /* ---------- the hand ---------- */
  const quiet = 'a,button,input,textarea,.bar,.slider,dialog', set = (e) => { ptr.x = e.clientX / innerWidth * 2 - 1; ptr.y = 1 - e.clientY / (S.vh || innerHeight) * 2; ptr.seen = true; ptr.touch = e.pointerType === 'touch'; };
  addEventListener('pointermove', set, { passive: true });
  addEventListener('pointerdown', (e) => { set(e); if (e.button || e.target.closest(quiet)) return; for (const G of all) if (G.box.contains(e.target) && G.state === 'play') { ptr.down = true; if (G.auto) G.auto = null; G.hold?.(G, e); } wake(); }, { passive: true });
  for (const k of ['pointerup', 'pointercancel', 'blur']) addEventListener(k, () => { ptr.down = false; });

  return {
    step(dt, W, H, me) { for (const G of all) G.step(dt, W, H, me); },
    film(id) { return all.find((G) => G.id === id)?.film() ?? null; },
    paint(id, c, W, H, lit) { all.find((x) => x.id === id)?.paint?.(c, W, H, lit); },
    // no graphics card: whoever has the floor is drawn over the film
    folk(id) { const w = world[id]; if ((id === 'doubt' || id === 'stone') && w.here > .02) { const d = id === 'doubt', T = S.tall, k = innerWidth / (S.vh || innerHeight), a = T ? 1 : 1 / k, b = T ? k : 1; return [{ id: d ? w.face : 'camus', x: .5 + (d ? (T ? .30 : .60) : T ? -.30 : .0) * a, y: .5 + (d ? (T ? .07 : -.20) : T ? .46 : .23) * b, h: (d ? (T ? .30 : .46) : T ? .29 : .56) * b, here: w.here * (d ? 1 : .8), say: w.say || 0, blink: w.blink || 0, turn: [0, 0], gain: 1, seed: 4 }]; } if (id !== 'trial') return []; const G = all.find((x) => x.id === id); return G.g.up >= 0 && G.g.k[0] > .02 ? [{ id: BENCH[G.g.up], x: S.tall ? .5 : .69, y: S.tall ? .70 : .52, h: S.tall ? .36 : .56, here: G.g.k[0], say: G.mouth, blink: 0, turn: [S.mx * .2, 0], gain: 1, seed: G.g.up }] : []; },
    // the lamp goes with the hand even when the world is a film
    lamp() { const g = world.shadow, m = Math.min(innerWidth, S.vh || innerHeight); return g.who[2] ? null : { hand: [g.who[0] * 2 * m / innerWidth, g.who[1] * 2 * m / (S.vh || innerHeight)], gather: .34 + .5 * g.k[1], lit: g.k[1] * .4 }; },
    reset() { all.forEach((G) => G.reset()); }, retext() { all.forEach((G) => G.retext()); },
  };
}
