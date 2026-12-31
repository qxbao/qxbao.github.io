// Six that argue with the page itself. A god that broke into everything there is (Mainländer), the largest possible sum of happiness (Parfit), four veils over a mind (Zapffe),
// a village that needs somebody to blame (Girard), a desk where everything is in order (Arendt), and somebody who has not been asked (Benatar). Their worlds are in js/scenes/depths.js.
// `faced` counts how many of them a visitor has sat through; the demon at the end knows the number.
import { SHARD_AT } from './scenes/depths.js';
export const DEEP = ['shards', 'sums', 'veil', 'village', 'desk', 'unborn'];
export const faced = (mine) => DEEP.filter((k) => mine[k]).length + (mine.luck ? 1 : 0);
const lang = () => document.documentElement.lang || 'en', num = (n) => n.toLocaleString(lang(), { maximumFractionDigits: 1 });

export function addDeep({ table, say_, near, clamp, ss, mix, ptr, mine, sound, isStill, wake, S }) {
  const go = (a, b, r, dt) => (isStill() ? b : near(a, b, r, dt)), end = (G, dt, s = 3) => { if (G.state === 'told') G.g.k[2] = isStill() ? 1 : Math.min(1, G.g.k[2] + dt / s); };
  const line = (cls, text) => Object.assign(document.createElement('p'), { className: cls, textContent: text });

  /* ============ the god that broke: hold the pieces together, three times, and see what you get ============ */
  table('shards', { k: [0, 0, 0, 0], who: [0, 0, 0, 0], hand: [.28, .02] }, {
    rest(G) { Object.assign(G, { broke: 0, pull: 0, form: 0, made: 0, full: false, auto: false, byHand: false }); G.g.k = [0, 0, 0, 0]; G.g.who = [0, 0, 0, 0]; },
    start(G) { this.rest(G); G.say(say_('shards.o'), null); G.ask([[say_('shards.wait'), G.tap(() => { G.broke = 1; sound('fall'); G.say(say_('shards.broke'), null); G.ask([[say_('shards.try'), G.tap(() => this.ways(G))]]); })]]); },
    ways(G) { G.say(say_(`shards.g${G.made}`), null); G.ask([[say_('shards.hold'), G.tap(() => { G.auto = true; if (isStill()) { G.g.k[1] = 1; this.got(G); } })]]); },
    hold(G, e) { if (e.target.closest('.table') || !G.broke || G.full || G.made > 2 || G.line?.f == null) return; G.byHand = true; G.ask([]); },
    got(G) {
      G.full = true; G.auto = G.byHand = false; G.made++; sound('sun'); G.say(say_(`shards.m${G.made}`), null);
      const loose = (then) => G.tap(() => { G.full = false; sound('glass'); then(); });
      if (G.made < 3) return G.ask([[say_('shards.loose'), loose(() => { G.next = G.made; G.say(say_(`shards.l${G.made}`), null); G.ask([[say_('shards.more'), G.tap(() => this.ways(G))]]); })]]);
      G.ask([[say_('shards.keep'), G.tap(() => this.done(G, '1'))], [say_('shards.let'), G.tap(() => this.done(G, '2'))], [say_('shards.again'), G.tap(() => this.done(G, '3'))]]);
    },
    done(G, c) { G.full = c !== '2'; G.auto = false; G.g.who[0] = +c; sound(c === '1' ? 'sun' : 'glass'); G.end(c); if (isStill()) G.g.k[2] = 1; },
    step(G, dt, W, H) {
      const g = G.g, k = g.k, tall = H > W, C = SHARD_AT(tall), m = Math.min(W, H), on = G.state === 'play' && G.broke && !G.full && (G.auto || (G.byHand && ptr.down)); if (G.byHand && !ptr.down && !G.full) { G.byHand = false; if (G.state === 'play' && k[1] < 1 && G.made < 3) this.ways(G); }
      k[0] = go(k[0], G.state === 'wait' ? 0 : G.broke, .9, dt); if (on) { k[1] = Math.min(1, k[1] + dt / 2.6); if (k[1] >= 1) this.got(G); } else if (!G.full) { k[1] = isStill() ? 0 : Math.max(0, k[1] - dt / 1.3); if (k[1] < .02 && g.who[1] !== Math.min(2, G.made)) g.who[1] = Math.min(2, G.made); }
      // it follows the finger, but never as far as the words
      const t = G.t = (G.t || 0) + dt, to = on && G.byHand ? [clamp(ptr.x * W / 2 / m, C[0] - .16, C[0] + .24), clamp(ptr.y * H / 2 / m, C[1] - (tall ? .08 : .2), C[1] + .2)] : [C[0] + .03 * Math.sin(t * .5), C[1] + .025 * Math.sin(t * .37)]; g.hand[0] = go(g.hand[0], to[0], 5, dt); g.hand[1] = go(g.hand[1], to[1], 5, dt);
      // whoever will not stop trying: one shape after another, and none of them the first
      if (G.state === 'told' && G.code === '3' && !isStill()) { const u = (G.c = (G.c || 0) + dt) % 5; k[1] = ss(0, 1.6, u) * (1 - ss(3.8, 4.8, u)); if (u < .1) g.who[1] = Math.floor(G.c / 5) % 3; }
      end(G, dt);
    },
    film: (G) => { const k = G.g.k, c = G.code; if (G.state === 'told' && c !== '3') return (c === '1' ? .755 : .88) + .10 * k[2]; if (k[1] > .02) return .345 + .13 * G.g.who[1] + .07 * k[1]; return k[0] < .02 ? .05 : .12 + .18 * k[0]; },
  });

  /* ============ the sum: more people, a little less each, and the number goes up every time ============ */
  const STEPS = [[10, 100], [40, 27], [300, 4], [3000, .5], [30000, .1]];
  table('sums', { k: [0, 1, 0, 0], who: [0, 0, 0, 0] }, {
    rest(G) { Object.assign(G, { i: 0, asked: 0, who: 0 }); G.g.k = [0, 1, 0, 0]; G.g.who = [0, 0, 0, 0]; },
    start(G) { this.rest(G); G.who = Math.floor(Math.random() * 3); this.board(G); G.say(say_('sums.o'), 'system'); this.ways(G); },
    board(G) { const [n, h] = STEPS[G.i], p = line('tally', ''); p.append(...[[num(n), 'sums.people'], [num(h), 'sums.each'], [num(n * h), 'sums.total']].flatMap(([v, key], i) => { const s = document.createElement('span'), b = document.createElement('b'); b.textContent = v; s.append(b, ' ', say_(key)()); if (i === 2) s.className = 'sum'; return [s]; })); G.tool.replaceChildren(p); },
    ways(G) {
      const l = []; if (G.i < 4) l.push([say_('sums.add'), G.tap(() => { G.i++; sound(G.i > 2 ? 'glass' : 'key'); this.board(G); G.say(say_(`sums.s${G.i}`), 'system'); this.ways(G); }), 'btn']); else l.push([say_('sums.finish'), G.tap(() => this.last(G, '3')), 'btn']);
      if (G.asked <= G.i && G.asked < 5) l.push([say_('sums.see'), G.tap(() => { G.asked++; sound('tick'); G.say(say_(`sums.p${G.i}`, { x: say_(`sums.n${G.who}`) }), null); this.ways(G); })]); if (G.asked > 1) l.push([say_('sums.one', { x: say_(`sums.n${G.who}`) }), G.tap(() => this.last(G, '4'))]); l.push([say_('sums.stop'), G.tap(() => this.last(G, G.i ? '2' : '1'))]); G.ask(l);
    },
    last(G, c) { G.tool.replaceChildren(); G.say(say_('sums.q'), null); G.ask([['happy', c], ['number', c]].map(([k]) => [say_(`sums.${k}`), G.tap(() => { mine.sumsQ = k[0]; mine.sumsN = STEPS[G.i][0]; this.done(G, c); })])); },
    done(G, c) { if (c === '1') G.i = 0; G.g.who[0] = +c; sound(c === '3' ? 'fall' : 'sun'); G.end(c); if (isStill()) G.g.k[2] = 1; },
    retext(G) { if (G.state === 'play' && G.tool.firstChild) this.board(G); },
    step(G, dt) { const k = G.g.k, [n, h] = STEPS[G.i]; k[0] = go(k[0], Math.log(n / 10) / Math.log(3000), 1.3, dt); k[1] = go(k[1], (h / 100) ** .6, 1.3, dt); G.g.who[1] = Math.log(n / 10) / Math.log(3000); end(G, dt); },
    film: (G) => { const k = G.g.k; return G.state === 'told' && G.code !== '2' && G.code !== '4' ? (G.code === '1' ? .755 : .88) + .10 * k[2] : .02 + .70 * k[0]; },
  });

  /* ============ four veils: any of them comes down, any of them goes up again ============ */
  const VEILS = ['off', 'hold', 'busy', 'make'];
  table('veil', { k: [0, 0, 0, 0], who: [0, 0, 0, 0], more: Object.assign(new Float32Array(32), [1, 1, 1, 1]) }, {
    rest(G) { Object.assign(G, { up: [1, 1, 1, 1], seen: {}, bare: false }); G.g.k = [0, 0, 0, 0]; G.g.who = [0, 0, 0, 0]; for (let i = 0; i < 4; i++) G.g.more[i] = 1; },
    start(G) { this.rest(G); G.say(say_('veil.o'), null); this.ways(G); },
    ways(G) {
      const list = document.createElement('div'); list.className = 'veils'; list.setAttribute('role', 'group'); list.append(...VEILS.map((k, i) => { const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-pressed', !!G.up[i]); b.textContent = say_(`veil.${k}`)(); b.onclick = () => this.flip(G, i); return b; })); const at = [...(G.tool.firstChild?.children || [])].indexOf(document.activeElement); G.tool.replaceChildren(list); if (at >= 0) list.children[at].focus({ preventScroll: true });
      const n = G.up.reduce((a, b) => a + b), l = []; if (G.bare) { l.push(n ? [say_(n < 4 ? 'veil.some' : 'veil.all'), G.tap(() => this.done(G, n === 4 ? '1' : G.up[3] && n === 1 ? '3' : '4'))] : [say_('veil.stay'), G.tap(() => this.done(G, '2'))]); if (!n) l.push([say_('veil.art'), G.tap(() => { G.up[3] = 1; this.done(G, '3'); })]); } else if (n < 4) l.push([say_('veil.enough'), G.tap(() => this.done(G, '4'))]); G.ask(l);
    },
    flip(G, i) { G.up[i] = G.up[i] ? 0 : 1; const n = G.up.reduce((a, b) => a + b); sound(G.up[i] ? 'key' : 'glass'); if (!n && !G.bare) { G.bare = true; G.say(say_('veil.bare'), null); } else G.say(say_(`veil.${VEILS[i]}.${G.up[i] ? 'up' : 'down'}`), null); this.ways(G); wake(); },
    done(G, c) { G.tool.replaceChildren(); if (c === '3') G.up = [0, 0, 0, 1]; G.g.who[0] = +c; sound(c === '2' ? 'fall' : 'sun'); G.end(c); if (isStill()) G.g.k[2] = 1; },
    retext(G) { if (G.state === 'play') this.ways(G); },
    step(G, dt) { const g = G.g; let s = 0; for (let i = 0; i < 4; i++) { g.more[i] = go(g.more[i], G.up[i], G.up[i] ? 1.4 : .95, dt); s += g.more[i]; } g.k[0] = 1 - s / 4; end(G, dt); },
    film: (G) => (G.state === 'told' && (G.code === '2' || G.code === '3') ? (G.code === '2' ? .755 : .88) + .10 * G.g.k[2] : .005 + .60 * G.g.k[0]),
  });

  /* ============ the village: one light, twelve people, and a name ============ */
  const NAMES = [9, 5, 1];
  table('village', { k: [.35, 0, 0, 0], who: [0, 9, 0, 0], more: Object.assign(new Float32Array(32), Array(12).fill(1)) }, {
    rest(G) { Object.assign(G, { n: 0, out: Array(12).fill(1), un: .35, point: 0, calm: 0, share: 0, know: false, me: false }); G.g.k = [.35, 0, 0, 0]; G.g.who = [0, NAMES[0], 0, 0]; for (let i = 0; i < 12; i++) G.g.more[i] = 1; },
    start(G) { this.rest(G); G.un = .6; G.say(say_('village.o'), null); G.ask([[say_('village.listen'), G.tap(() => this.name(G))]]); },
    name(G) { G.calm = 0; G.un = 1; G.point = 1; G.know = false; G.me = false; G.g.who[1] = NAMES[G.n]; sound('hammer'); G.say(say_(`village.c${G.n}`), 'crowd', .3); this.ways(G); },
    ways(G) {
      const l = [[say_('village.join'), G.tap(() => this.cast(G))]]; if (!G.me) l.push([say_('village.stand'), G.tap(() => { G.me = true; G.g.who[1] = 10; sound('plank'); G.say(say_('village.turned'), 'crowd'); G.ask([[say_('village.keep'), G.tap(() => this.done(G, '2'))], [say_('village.back'), G.tap(() => { G.g.who[1] = NAMES[G.n]; this.cast(G, true); })], ...(G.know ? [[say_('village.share'), G.tap(() => this.give(G))]] : [])]); })]);
      if (!G.know) l.push([say_('village.proof'), G.tap(() => { G.know = true; G.un = .72; sound('tick'); G.say(say_(`village.p${G.n}`), 'crowd'); this.ways(G); })]); else l.push([say_('village.share'), G.tap(() => this.give(G))]); G.ask(l);
    },
    cast(G, meek) { G.out[NAMES[G.n]] = 0; G.point = 0; G.calm = 1; G.un = 0; G.n++; sound('fall'); G.say(say_(meek ? 'village.meek' : `village.gone${G.n}`), null, .8); G.ask([[say_(G.n < 3 ? 'village.later' : 'village.look'), G.tap(() => { if (G.n >= 3) return this.done(G, '1'); G.calm = 0; G.un = .55; G.say(say_(`village.again${G.n}`), null); G.ask([[say_('village.listen'), G.tap(() => this.name(G))]]); })]]); },
    give(G) { G.point = 0; G.un = .12; G.share = 1; sound('sun'); this.done(G, G.n ? '4' : '3'); },
    done(G, c) { if (c === '1') { G.un = .1; G.calm = .6; } if (c === '2') { G.point = .8; G.un = .7; } mine.villageN = G.n; G.g.who[0] = c === '4' ? 3 : +c; if (c !== '3' && c !== '4') sound(c === '1' ? 'fall' : 'sun'); G.end(c); if (isStill()) G.g.k[2] = 1; },
    step(G, dt) { const g = G.g, k = g.k; k[0] = go(k[0], G.un, 1.1, dt); k[1] = go(k[1], G.share, .8, dt); k[3] = go(k[3], G.point, 1.6, dt); g.who[2] = go(g.who[2], G.calm, 1, dt); for (let i = 0; i < 12; i++) g.more[i] = go(g.more[i], G.out[i], .9, dt); end(G, dt); },
    film: (G) => { const g = G.g; if (G.state === 'told' && G.code !== '2') return (G.code === '1' ? .755 : .88) + .10 * g.k[2]; const n = Math.min(2, G.calm ? G.n - 1 : G.n); return n * .23 + .23 * (G.calm ? .80 + .14 * g.who[2] : .08 + .44 * Math.max(0, (g.k[0] - .35) / .65)); },
  });

  /* ============ the desk: eight files, one stamp, and no villain anywhere ============ */
  table('desk', { k: [0, 1, 0, 0], who: [0, 0, 0, 0] }, {
    rest(G) { Object.assign(G, { i: 0, signed: 0, open: 0, away: 0, back: 0, quit: false, t0: 0, looked: false, first: false }); G.g.k = [0, 1, 0, 0]; G.g.who = [0, 0, 0, 0]; },
    start(G) { this.rest(G); G.say(say_('desk.o'), 'system'); G.ask([[say_('desk.begin'), G.tap(() => { G.t0 = performance.now(); this.file(G); })]]); },
    file(G) { G.looked = false; G.say(say_(`desk.f${G.i}`), 'system'); this.ways(G); },
    ways(G) {
      const l = [[say_(G.i === 1 ? 'desk.sort' : G.i === 4 ? 'desk.merge' : 'desk.sign'), G.tap(() => { G.g.k[3] = 1; if (!G.i) G.first = true; G.signed++; sound('hammer'); this.next(G); }), 'btn']]; if (!G.looked) l.push([say_('desk.open'), G.tap(() => { G.looked = true; G.open++; sound('tick'); G.say(say_(`desk.w${G.i}${G.i === 6 && !G.first ? 'b' : ''}`), null); this.ways(G); })]); else l.push([say_('desk.leave'), G.tap(() => { sound('key'); this.next(G); })]);
      if (G.i === 2 || G.i === 5) l.push([say_('desk.why'), G.tap(() => { sound('tick'); G.say(say_(`desk.y${G.i}`), 'system'); this.ways(G); })]); if (G.i > 2) l.push([say_('desk.no'), G.tap(() => { G.quit = true; this.away(G); })]); G.ask(l);
    },
    next(G) { G.i++; if (G.i === 4) { const s = (performance.now() - G.t0) / 4000; G.say(say_(G.open ? 'desk.read' : 'desk.fast', { n: () => num(G.open), s: () => num(Math.max(.5, s)) }), 'system'); return G.ask([[say_('desk.go'), G.tap(() => this.file(G))]]); } if (G.i > 7) { G.say(say_(G.signed ? 'desk.praise' : 'desk.slow'), 'system'); return G.ask([[say_('desk.home'), G.tap(() => this.away(G))]]); } this.file(G); },
    away(G) { G.away = 1; sound('fall'); G.say(say_(G.signed ? 'desk.far' : 'desk.far0', { n: () => num(G.signed) }), null, 1.4); G.ask([[say_('desk.look'), G.tap(() => { G.say(say_('desk.q'), null); const l = []; if (!G.quit) l.push([say_('desk.rule'), G.tap(() => this.done(G, '1'))]); if (G.signed) l.push([say_('desk.reopen'), G.tap(() => this.done(G, '2'))]); l.push([say_('desk.rise'), G.tap(() => this.done(G, G.signed ? '3' : '4'))]); G.ask(l); })]]); },
    done(G, c) { mine.deskN = G.signed; if (c === '2') G.back = 1; G.g.who[0] = c === '4' ? 3 : +c; sound(c === '1' ? 'hammer' : 'sun'); G.end(c); if (isStill()) G.g.k[2] = 1; },
    step(G, dt) { const g = G.g, k = g.k; k[0] = go(k[0], G.away, .55, dt); if (k[0] > .995) k[0] = 1; k[3] = isStill() ? 0 : Math.max(0, k[3] - dt / 1.1); g.who[1] = go(g.who[1], Math.min(8, G.signed), 5, dt); g.who[3] = go(g.who[3], Math.min(7, G.i), 5, dt); g.who[2] = go(g.who[2], G.back, .6, dt); end(G, dt); },
    film: (G) => { const g = G.g; if (G.state === 'told' && +G.code < 3) return (G.code === '1' ? .755 : .88) + .10 * g.k[2]; return g.k[0] > .02 ? .46 + .25 * g.k[0] : .05 * g.who[1]; },
  });

  /* ============ the one who has not been asked: two worlds, four days, three steps of an argument ============ */
  table('unborn', { k: [.5, .5, 0, 0], who: [0, 0, 0, 0] }, {
    rest(G) { Object.assign(G, { d: 0, p: 0, yes: 0, day: 0, a: .5, b: .5, lit: 0 }); G.g.k = [.5, .5, 0, 0]; G.g.who = [0, 0, 0, 0]; },
    start(G) { this.rest(G); G.say(say_('unborn.o'), null); G.ask([[say_('unborn.see'), G.tap(() => this.look(G))]]); },
    look(G) { const good = G.d % 2 === 0; G.a = 1; G.b = .25; G.day = good ? 1 : 2; G.lit = 1; sound(good ? 'sun' : 'plank'); G.say(say_(`unborn.d${G.d}`), null); G.d++; G.ask([[say_(G.d < 4 ? 'unborn.next' : 'unborn.other'), G.tap(() => (G.d < 4 ? this.look(G) : this.over(G)))]]); },
    over(G) { G.a = .25; G.b = 1; G.lit = 0; sound('glass'); G.say(say_('unborn.calm'), null); G.ask([[say_('unborn.argue'), G.tap(() => this.step_(G))]]); },
    step_(G) { G.a = G.b = .7; G.say(say_(`unborn.s${G.p}`), null); G.ask(['yes', 'no'].map((k) => [say_(`unborn.${k}`), G.tap(() => { if (k === 'yes') G.yes++; sound('key'); G.say(say_(`unborn.${k}${G.p}`), null); G.p++; G.ask([[say_(G.p < 3 ? 'unborn.on' : 'unborn.sum'), G.tap(() => (G.p < 3 ? this.step_(G) : this.ask(G)))]]); })])); },
    ask(G) { G.say(say_(G.yes === 3 ? 'unborn.all' : 'unborn.part'), null); G.ask([['bring', '1'], ['leave', '2'], ['cannot', '3']].map(([k, c]) => [say_(`unborn.${k}`), G.tap(() => this.done(G, c))])); },
    done(G, c) { G.lit = 0; G.a = G.b = .6; G.g.who[0] = +c; sound(c === '1' ? 'sun' : 'glass'); G.end(c); if (isStill()) G.g.k[2] = 1; },
    step(G, dt) { const g = G.g, k = g.k; k[0] = go(k[0], G.a, 1.3, dt); k[1] = go(k[1], G.b, 1.3, dt); g.who[2] = go(g.who[2], G.lit && g.who[1] === G.day ? 1 : 0, 1.5, dt); if (g.who[1] !== G.day && (g.who[2] < .06 || isStill())) g.who[1] = G.day; end(G, dt); },
    film: (G) => { const g = G.g; if (G.state === 'told' && G.code !== '3') return (G.code === '1' ? .755 : .88) + .10 * g.k[2]; if (G.d && G.lit) return ((G.d - 1) + .08 + .42 * g.who[2]) * .125; return G.d ? .60 : .51; },
  });
}
