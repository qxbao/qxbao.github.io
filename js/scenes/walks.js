// The walks: for every place that waits to be played, how the eye goes through it and what happens there meanwhile (see tale.js).
// path: [when, how near, right, up, roll]
import { telling, full, S } from './tale.js';
const { sin, cos, PI } = Math, C = [[.30, .02], [0, .25]], mid = [[.34, 0], [0, .44]];
const bump = (a, b, c, d, x) => S(a, b, x) * (1 - S(c, d, x));
const pick = (id) => (s) => { const k = s.picks?.[id]; return k ? 1 - Math.min(1, Math.max(k[0], k[1])) : 1; };
const W = {
  // everything that can be doubted goes, one thing after another, and what is left is a light
  doubt: { at: [[.28, .03], [0, .27]], path: [[0, 2.4, -.05, -.16, -.03], [.30, 1.02, 0, 0, 0], [.70, 1.22, .06, .05, .05], [1, 1, 0, 0, 0]],
    // one thing after another goes; then all of it is believed again, and is there
    tale: (q) => { const back = S(.83, .97, q), off = (a, b) => Math.max(back, 1 - S(a, b, q)); return { more: full(off(.52, .66), off(.40, .54), off(.33, .44), off(.32, .42), off(.46, .62), 1, (.45 + .4 * bump(.1, .4, .7, 1, q)) * (1 - back)) }; } },
  shadow: { at: [[.16, .06], [.02, .14]], path: [[0, 1.30, -.02, -.06, .03], [.35, 1.03, 0, 0, 0], [1, .94, .02, .01, -.02]],
    tale: (q, s) => { return { k: [.05 + .9 * S(.1, .9, q), .5 * S(.6, 1, q), 0, 0], hand: s.tall ? [.10 + .06 * q, .1] : [.36 + .07 * sin(q * 5), .0] }; } },
  // it looks in, comes over the teeth, is face to face for a moment, and goes by; then the jaw makes up its mind
  snake: { at: [[.30, .05], [0, .34]], path: [[0, 1.30, 0, .03, -.05], [.30, 1.04, 0, 0, 0], [.72, 1.02, 0, 0, .02], [1, 1.22, 0, -.02, .07]],
    tale: (q) => ({ k: [q < .74 ? 1.3 : (q - .74) * 4.6, .02 + .10 * S(.55, .7, q) + .62 * bump(.80, .90, .95, 1.02, q), .05 + .45 * S(.6, 1, q), .8 * bump(.84, .90, .93, 1, q)], who: [0, 0, 0, .98 - .53 * S(.10, .40, q) - .45 * S(.50, .74, q)] }) },
  // one light; then all there is, flying apart; then a little of it held
  shards: { at: [[.28, .02], [0, .24]], path: [[0, 2.3, 0, 0, 0], [.25, 1.25, 0, 0, .06], [.55, .95, 0, 0, .2], [1, .55, 0, 0, .6]],
    tale: (q, s) => ({ k: [S(.12, .62, q), .85 * bump(.68, .86, .98, 1.1, q), 0, 0], who: [0, 1], hand: s.tall ? [0, .24] : [.28, .02] }) },
  // each of them looks in turn, and each time somebody else is standing there
  others: { at: [[.35, .02], [0, .30]], path: [[0, 1.55, .14, -.05, .03], [.34, 1.06, .05, 0, 0], [.67, 1.06, -.05, 0, 0], [1, 1.45, -.10, -.03, -.03]],
    tale: (q) => { const w = [0, 1, 2].map((i) => .10 + .9 * Math.exp(-(((q - .16 - i * .32) / .15) ** 2))); return { k: [...w, 0] }; } },
  // from ten to more than anybody can count
  sums: { at: [[.30, .03], [0, .25]], path: [[0, 1.8, 0, 0, -.2], [.3, 1.05, 0, 0, 0], [1, .86, 0, 0, .35]],
    tale: (q) => { const x = .04 + .92 * S(.08, .95, q); return { k: [x, 1 - .9 * x, 0, .4], who: [0, x] }; } },
  // the dream turns inside out once, and is back before one can be sure
  dream: { at: [[.13, .13], [-.03, .30]], path: [[0, 2.7, -.02, -.03, .10], [.24, 1.15, 0, .02, 0], [.46, 1, 0, -.02, 0], [.75, 1, 0, 0, 0], [1, 1.35, .02, .02, -.08]],
    tale: (q, s) => ({ k: [s.t * 5, bump(.46, .72, .86, 1.0, q), 0, S(.1, .5, q)] }) },
  veil: { at: [[.30, .02], [0, .26]], path: [[0, .82, 0, 0, 0], [.35, 1, 0, 0, .05], [.75, 1.18, .05, 0, .10], [1, 1.5, .09, 0, .2]],
    tale: (q) => { const m = [.12, .32, .52, .72].map((a, i) => 1 - (i < 3 ? 1 : .75) * S(a, a + .18, q)); return { k: [1 - m.reduce((a, b) => a + b) / 4, 0, 0, 0], more: full(...m) }; } },
  // the light goes red, the fingers come out, and there is one fewer
  village: { at: [[.31, -.06], [0, .22]], path: [[0, 1.7, 0, .05, 0], [.32, 1.02, .02, 0, 0], [.68, 1.05, -.03, 0, 0], [1, 1.55, -.03, .02, 0]],
    tale: (q) => { const m = Array(12).fill(1), n = q < .5 ? 0 : 1, who = [9, 5]; for (let i = 0; i < n; i++) m[who[i]] = 0; const u = q < .5 ? q / .5 : (q - .5) / .5; m[who[n]] = 1 - S(.74, .95, u); return { k: [.25 + .75 * S(.15, .6, u) * (1 - .8 * S(.78, .97, u)), 0, 0, bump(.32, .52, .74, .9, u)], who: [0, who[n], .8 * bump(.80, .92, .97, 1.05, u)], more: full(...m) }; }, hold: [0, 1] },
  // sixteen votes, one at a time
  trial: { at: [[.335, .02], [0, .40]], path: [[0, 1.7, .34, .02, -.05], [.35, 1, 0, 0, 0], [.75, 1, 0, 0, .02], [1, 1.3, .16, 0, .12]],
    tale: (q) => { let t = 0; const m = Array.from({ length: 16 }, (_, i) => { const j = i * 7 % 16, v = (i % 3 ? -1 : 1) * (j > 9 ? -1 : 1) * S(.12 + j * .042, .20 + j * .042, q); t += v; return v; }); return { k: [0, Math.max(-.6, Math.min(.6, t * .09)), 0, 0], more: full(...m) }; } },
  // up, nearly there, and down again; the mountain keeps a line for every time
  stone: { at: [[.44, -.06], [.06, .30]], path: [[0, 1.45, .22, .10, .05], [.55, 1.0, 0, 0, 0], [.72, 1.12, -.10, -.05, -.02], [1, 1.35, .10, .08, .03]],
    tale: (q, s) => { const up = S(0, .66, q) * .97, dn = q > .68 ? ((q - .68) / .26) ** 2 : 0, h = Math.max(0, up - dn); return { k: [h, .25 + .6 * h * (q < .68 ? 1 : 0), 0, h * (s.tall ? 4.25 : 3.8)], who: [0, 1 + Math.floor(q * 3.2), q > .68 && h > 0 ? 1 : 0] }; }, hold: [0, 1, 2] },
  // file after file is signed. Only at the end does one see how many desks there are
  desk: { at: [[.29, -.02], [0, .22]], path: [[0, 2.1, -.04, .07, .08], [.22, 1.75, .07, -.09, -.05], [.46, 1.22, .06, -.03, .03], [.68, .98, 0, .02, 0], [1, 1, 0, 0, -.03]],
    tale: (q) => { const n = Math.min(8, S(.04, .74, q) * 8); return { k: [.60 * S(.66, 1, q), 1, 0, n < 8 ? Math.max(0, 1 - n % 1 * 1.6) * S(.05, .12, q) : 0], who: [0, Math.floor(n), 0, Math.min(7, Math.floor(n))] }; }, hold: [0, 1, 3] },
  // down the arcade towards a candle that is burning out
  letters: { at: [[.30, .02], [0, .30]], path: [[0, .86, 0, 0, 0], [.4, 1.25, 0, 0, .03], [1, 2.5, 0, .01, -.10]],
    tale: (q) => ({ k: [.06 + .62 * S(.1, .95, q), 1 - .72 * S(.25, 1, q), 0, 0] }) },
  unborn: { at: [[.38, .06], [.0, .50]], path: [[0, 1.6, .16, -.03, .05], [.42, 1.06, .04, 0, 0], [.6, 1.04, .0, 0, 0], [1, 1.35, -.02, .01, -.05]],
    tale: (q) => { const a = .5 + .5 * cos(q * PI); return { k: [a, 1 - a, 0, 0], who: [0, q < .3 ? 1 : 2, Math.abs(sin(q / .3 * PI)) * (q < .6 ? .9 : 0)] }; }, hold: [0, 1] },
  // down the well, tighter and tighter, and he is nearer each time
  demon: { seen: [.17, .66], at: [[.29, .02], [0, .30]], path: [[0, .85, 0, 0, -.3], [.5, 1.05, 0, 0, 0], [1, 1.5, 0, 0, .5]], hold: [],
    tale: (q, s) => ({ k: [(s.game.demon.k[0] || 0) + q * 9, .12 + .75 * S(.1, .9, q), 0, 0], who: [.02 + .62 * S(.05, .95, q)] }) },
  // he fills the sky, and the nearer one comes the less there is behind him
  god: { seen: [.24, .80], at: [[.36, .04], [0, .24]], path: [[0, 1.5, .03, -.12, .03], [.3, 1.0, 0, 0, 0], [.7, .92, .02, 0, -.02], [1, 1.12, 0, 0, 0]], calm: (s) => (!s.idol || s.idol.dead > 0 ? 0 : 1 - Math.min(1, s.idol.blow * 1.5)) },
  river: { seen: [.32, .74], at: [[.34, .10], [0, .52]], path: [[0, 1.6, 0, -.02, .05], [.4, 1, 0, 0, 0], [1, .84, .02, .14, -.07]] },
  donkey: { seen: [.32, .74], at: mid, path: [[0, 1.45, .16, 0, .04], [.33, 1.02, .07, 0, 0], [.66, 1.02, -.07, 0, 0], [1, 1.45, -.12, 0, -.04]] },
  room: { seen: [.32, .74], at: [[-.34, 0], [0, .44]], path: [[0, 1, 0, 0, -.10], [1, 1.12, 0, 0, .16]] },
  arm: { seen: [.32, .74], at: mid, path: [[0, 1.5, -.02, .06, .10], [.4, 1.02, 0, 0, 0], [1, .92, 0, 0, -.12]] },
  prison: { seen: [.32, .74], at: [[-.34, 0], [0, .44]], path: [[0, .26, 0, 0, .05], [.40, .74, 0, 0, 0], [.78, .80, 0, 0, 0], [1, .46, 0, 0, -.05]] },
  machine: { seen: [.26, .60], at: mid, path: [[0, 3.4, 0, 0, .7], [.45, 1.15, 0, 0, .15], [1, .92, 0, 0, 0]] },
  // it grows out of the heart, it is as large as it will ever be, and then the years go through it and it is stone
  why: { at: [[.30, -.02], [0, .22]], path: [[0, 1.25, .02, .02, -.04], [.45, 1, 0, 0, 0], [1, .94, 0, 0, .03]],
    tale: (q) => ({ k: [0, .22 + .78 * S(0, .58, q), .92 * S(.66, .97, q), 0] }) },
  // the longer one looks the nearer it is
  abyss: { seen: [.20, .60], at: [[0, 0], [0, .12]], path: [[0, .80, 0, 0, 0], [.6, 1.12, 0, 0, .03], [1, 1.75, 0, 0, .10]], loose: true, aside: (s) => .32 * (1 - S(.02, .45, s.eye?.fall || 0)) },
};
export const walked = (scene) => { const w = W[scene.id]; if (!w) return scene; return telling(scene, { ...w, free: w.calm ? w.calm : w.loose ? () => 1 : w.tale ? null : pick(scene.id) }); };
