// Everything you hear, made in the browser: ten quiet places, a few short sounds,
// and one hymn that Nietzsche wrote. Nothing plays, or is even built, until start().

export const SOURCE = {
  title: 'Hymnus an das Leben',
  year: 1887,
  from: 'https://archive.org/details/imslp-an-das-leben-nietzsche-friedrich',
};

/* The first choral phrase, all four voices, read from the printed vocal score (C. F. W. Siegel, Leipzig):
   an upbeat and nine bars of 4/4 in D major. note:beats, "-" is a rest.
   One reading: in bar 3 the soprano's F sharp is printed as a quarter after a dotted G; an eighth is what fits the bar. */
const HYMN = [
  'A4:1 D5:2 C#5:2 B4:3 A4:1 G4:1.5 F#4:.5 D4:1 F#4:1 A4:3 -:1 G4:2 B4:1 G5:1 F#5:2 F#5:2 E5:1 D5:1 C#5:1 B4:1 G4:4 F#4:2 -:2',
  'A4:1 F#4:2 F#4:2 F#4:1 E4:2 E4:1 D4:3 F#4:1 E4:2 D#4:1 F#4:2 E4:1 G4:1 B4:1 B4:2 A4:2 F#4:1 F#4:1 F#4:1 F#4:1 D4:4 C#4:2 -:2',
  'A3:1 A3:3 A3:1 D4:2 C#4:2 B3:2 A3:1 D4:1 D4:1 C4:1 B3:1 -:1 B3:1.5 D4:.5 C#4:1 C#4:1 C#4:2 C#4:2 B3:1 B3:1 B3:1 B3:1 B3:3 A#3:1 A#3:2 -:2',
  'A3:1 D3:2 F#3:2 G3:2 A3:2 B3:2 F#3:1 D3:1 A3:1.5 G3:.5 F#3:1 -:1 E3:2 E3:1 C#3:1 F#3:2 A3:2 B3:1 B2:.5 C#3:.5 D3:1 C#3:.5 D3:.5 E3:4 F#3:2 -:2',
];
const STEP = { C: 0, 'C#': 1, D: 2, 'D#': 3, E: 4, F: 5, 'F#': 6, G: 7, 'G#': 8, A: 9, 'A#': 10, B: 11 };
const hz = (midi) => 440 * 2 ** ((midi - 69) / 12);
const LOOP = 36;   // the closing rest leaves room for the upbeat, so the end runs into the beginning
export const THEME = HYMN.flatMap((line, voice) => {
  let at = 0;
  return line.split(' ').flatMap((w) => {
    const [n, d] = w.split(':'), beats = +d, from = at; at += beats;
    return n === '-' ? [] : [{ at: from, beats, voice, midi: STEP[n.slice(0, -1)] + 12 * (+n.slice(-1) + 1) }];
  });
}).sort((a, b) => a.at - b.at);

const clamp = (x) => Math.min(1, Math.max(0, +x || 0));
const mix = (a, b, x) => a + (b - a) * x;
const rnd = (a, b) => a + Math.random() * (b - a);

/* Shared parts: noise, room, and the few instruments every place borrows. */
function makeKit(ctx) {
  const rate = ctx.sampleRate;
  const buf = (sec, fn, ch = 1) => {
    const b = ctx.createBuffer(ch, Math.ceil(sec * rate), rate);
    for (let c = 0; c < ch; c++) { const d = b.getChannelData(c); for (let i = 0; i < d.length; i++) d[i] = fn(i / rate, i, c); }
    return b;
  };
  const white = buf(3, () => Math.random() * 2 - 1);
  let low = 0;
  const brown = buf(5, () => { low = (low + (Math.random() * 2 - 1) * .02) / 1.02; return low * 3.2; });
  const seam = brown.getChannelData(0), n = seam.length, cut = Math.floor(rate * .2);
  for (let i = 0; i < cut; i++) { const k = i / cut; seam[n - cut + i] = seam[n - cut + i] * (1 - k) + seam[i] * k; }   // loop without a click
  // a stone room: noise that dies away, its treble first
  let soft = [0, 0];
  const room = buf(3.4, (t, i, c) => {
    const k = .75 * Math.exp(-t * 1.6) + .03;
    soft[c] += ((Math.random() * 2 - 1) - soft[c]) * k;
    return soft[c] * Math.exp(-t * 1.9) * Math.min(1, t * 60);
  }, 2);
  const wave = (h) => ctx.createPeriodicWave(new Float32Array(h.length + 1), new Float32Array([0, ...h]));
  const waves = {
    organ: wave([1, .55, .28, .32, .05, .12, .02, .1]),
    felt: wave([1, .32, .1, .05, .02]),
    box: wave([1, 0, .06, .22, 0, 0, .05]),
  };
  const gain = (v, to) => { const g = ctx.createGain(); g.gain.value = v; if (to) g.connect(to); return g; };
  const filter = (type, f, q, to) => { const b = ctx.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; if (to) b.connect(to); return b; };
  const osc = (type, f, to) => {
    const o = ctx.createOscillator();
    if (waves[type]) o.setPeriodicWave(waves[type]); else o.type = type;
    o.frequency.value = f; if (to) o.connect(to); return o;
  };
  const noise = (b, to) => { const s = ctx.createBufferSource(); s.buffer = b; s.loop = true; s.connect(to); s.start(0, Math.random() * 2); return s; };
  // attack, then a decay that ends in true silence
  const env = (g, t, a, peak, d) => {
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(peak, t + a);
    g.gain.exponentialRampToValueAtTime(peak * .001, t + a + d); g.gain.linearRampToValueAtTime(0, t + a + d + .02);
    return t + a + d + .03;
  };
  const tone = (to, t, { type = 'sine', f, f2, slide = .1, a = .003, d = .3, v = .1, cents = 0 }) => {
    const g = gain(0, to), o = osc(type, f, g), end = env(g, t, a, v, d);
    o.detune.value = cents;
    if (f2) { o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f2, t + slide); }
    o.start(t); o.stop(end); o.onended = () => g.disconnect();
  };
  const burst = (to, t, { type = 'bandpass', f = 2000, q = 1, a = .001, d = .05, v = .1 }) => {
    const g = gain(0, to), b = filter(type, f, q, g), s = ctx.createBufferSource(), end = env(g, t, a, v, d);
    s.buffer = white; s.loop = true; s.connect(b); s.start(t, Math.random() * 2.5); s.stop(end); s.onended = () => g.disconnect();
  };
  const felt = (to, t, f, long, v, cents = 0) => {
    tone(to, t, { type: 'felt', f, a: .012, d: Math.min(4.5, long + 1.4), v, cents });
    burst(to, t, { type: 'lowpass', f: 420, q: .5, d: .035, v: v * .5 });
  };
  const box = (to, t, f, v, cents) => tone(to, t, { type: 'box', f, a: .002, d: 1.5, v, cents });
  const metal = (to, t, f, v, d) => [1, 2.76, 5.4, 8.93].forEach((r, i) => tone(to, t, { f: f * r, a: .002, d: d / (1 + i * .8), v: v / (1 + i * 1.3) }));
  return { ctx, white, brown, room, gain, filter, osc, noise, tone, burst, felt, box, metal };
}

/* Plays the hymn against the clock. how(): { bpm, play(note, time, seconds) } */
function player(bpm, play, fragments) {
  let origin = 0, i = 0, stopAt = Infinity;
  const begin = (t) => {
    origin = t; i = 0; stopAt = Infinity;
    if (fragments) {   // one thought from somewhere in the phrase, then a long silence
      const from = 1 + 4 * Math.floor(Math.random() * 7);
      i = THEME.findIndex((n) => n.at >= from); origin = t - from * 60 / bpm; stopAt = from + 8;
    }
  };
  return (t0, t1) => {
    if (!origin) begin(t0 + .8);
    for (;;) {
      const n = THEME[i];
      if (!n || n.at >= stopAt) {
        if (fragments) { begin(t0 + rnd(6, 11)); return; }
        origin += LOOP * 60 / bpm; i = 0; continue;
      }
      const t = origin + n.at * 60 / bpm;
      if (t >= t1) return;
      if (t >= t0 - .05) play(n, Math.max(t, t0), n.beats * 60 / bpm);
      i++;
    }
  };
}
const every = (gap, fn) => {   // chance events, spaced by gap() seconds
  let next = 0;
  return (t0, t1, s) => { if (!next) next = t0 + gap(s) * Math.random(); while (next < t1) { fn(Math.max(next, t0), s); next += Math.max(.02, gap(s)); } };
};
const LEAD = [1, .5, .45, .6];   // the melody stands a little in front

/* Each place: ({ k, out, keep }) => ({ wet, tick(t0, t1, state), move(state, param) }).
   keep() registers sources to stop when the place falls silent. */
const BEDS = {
  rocken({ k, out, keep }) {
    const f = k.filter('lowpass', 500, .3, out), g = k.gain(.05, f);
    [38, 45, 50, 57].forEach((m, i) => keep(k.osc('organ', hz(m) * (1 + i * .0007), g)));
    const breath = k.gain(.008, g.gain); keep(k.osc('sine', .13, breath));
    return {
      wet: .75, tick: player(63, (n, t, d) => k.felt(out, t, hz(n.midi), d, .1 * LEAD[n.voice])),
      move(s, to) { to(f.frequency, 420 + 900 * s.p); },
    };
  },
  clockwork({ k, out, keep }) {
    const f = k.filter('lowpass', 260, 4, out), g = k.gain(.035, f);
    [38, 45, 50.03].forEach((m) => keep(k.osc('sawtooth', hz(m), g)));
    const cycle = 2.4, wheels = [[3, 1450, .05], [4, 2100, .04], [5, 3150, .028], [7, 4300, .014]], next = wheels.map(() => -1);
    let zero = 0;
    return {
      wet: .3,
      tick(t0, t1, s) {
        zero ||= t0 + .1;
        wheels.forEach(([n, pitch, v], i) => {
          const gap = cycle / n; if (next[i] < 0) next[i] = 0;
          for (;;) {
            const t = zero + next[i] * gap; if (t >= t1) break;
            if (t >= t0 && (i < 3 || s.p > .35)) {
              const one = next[i] % n === 0;
              k.burst(out, t, { f: pitch, q: 9, d: .028, v: v * (one ? 5 : 3) });
              if (one && i === 0) k.metal(out, t, 146.8, .03, 1.8);
            }
            next[i]++;
          }
        });
      },
      move(s, to) { to(f.frequency, 220 + 500 * s.p + 300 * s.vel); },
    };
  },
  cave({ k, out, keep }) {
    const g = k.gain(.22, out), f = k.filter('lowpass', 190, .4, g); keep(k.noise(k.brown, f));
    const crackle = every((s) => rnd(.03, .24) * (1 + s.p), (t) => k.burst(out, t, { f: rnd(1400, 6000), q: rnd(1, 5), d: rnd(.004, .025), v: rnd(.03, .16) }));
    const drip = every((s) => rnd(2.5, 6) * (1.4 - .6 * s.p), (t) => { const p = rnd(340, 620); k.tone(out, t, { f: p, f2: p * 1.7, slide: .06, d: .13, v: .05 }); });
    return { wet: .6, tick(a, b, s) { crackle(a, b, s); drip(a, b, s); }, move(s, to) { to(f.frequency, 220 - 90 * s.p); } };
  },
  tragedy({ k, out, keep }) {
    const f = k.filter('lowpass', 500, .8, out), g = k.gain(.032, f);
    const calm = [1, 1.5, 2, 2.5, 3], mad = [1, 1.414, 2.13, 2.67, 3.39];
    const v = calm.map((r) => keep(k.osc('sawtooth', 73.4 * r, g)));
    const lfo = keep(k.osc('sine', 4.6)), deep = k.gain(3); lfo.connect(deep); v.forEach((o) => deep.connect(o.detune));
    const bow = keep(k.osc('triangle', 5)), shake = k.gain(0, g.gain); bow.connect(shake);
    return {
      wet: .5,
      move(s, to) {
        const x = s.p * s.p * (3 - 2 * s.p);
        v.forEach((o, i) => to(o.frequency, 73.4 * mix(calm[i], mad[i], x), .3));
        to(deep.gain, 3 + 42 * x); to(lfo.frequency, 4.6 + 3 * x); to(bow.frequency, 5 + 7 * x); to(shake.gain, .016 * x);
        to(f.frequency, 420 + 1500 * x + 500 * s.vel); to(g.gain, .034 - .012 * x);
      },
    };
  },
  sils({ k, out, keep }) {
    const w = k.gain(.12, out), f = k.filter('bandpass', 420, .8, w); keep(k.noise(k.brown, f));
    const gust = k.gain(170, f.frequency); keep(k.osc('sine', .07, gust));
    [38, 45, 52, 59].forEach((m, i) => {
      const g = k.gain(.022 / (1 + i * .3), out); keep(k.osc('triangle', hz(m), g));
      const swell = k.gain(.012 / (1 + i * .3), g.gain); keep(k.osc('sine', .031 + i * .017, swell));
    });
    return {
      wet: .7, tick: player(56, (n, t, d) => { if (n.voice === 0 || n.voice === 3) k.felt(out, t, hz(n.midi), d, .075 * LEAD[n.voice]); }, true),
      move(s, to) { to(w.gain, .7 + .5 * s.vel); to(f.frequency, 380 + 260 * s.p); },
    };
  },
  void({ k, out, keep }) {
    const g = k.gain(.1, out); keep(k.osc('sine', 38, g)); keep(k.osc('sine', 38.4, g));
    const beat = every((s) => 1.05 + .55 * s.p, (t, s) => {
      const v = .34 * (1 - .45 * s.p);
      k.tone(out, t, { f: 62, f2: 40, d: .16, v }); k.tone(out, t + .27, { f: 54, f2: 36, d: .2, v: v * .65 });
    });
    return { wet: .25, tick: beat, move(s, to) { to(g.gain, .1 - .05 * s.p); } };
  },
  rope({ k, out, keep }) {
    const w = k.gain(.6, out), f = k.filter('bandpass', 620, 1.3, w); keep(k.noise(k.brown, f));
    const gust = k.gain(260, f.frequency); keep(k.osc('sine', .11, gust));
    // a tone that falls forever: six octaves, each fading in at the top and out at the bottom
    const N = 6, v = Array.from({ length: N }, () => { const g = k.gain(0, out); return { g, o: keep(k.osc('sine', 55, g)) }; });
    let at = 0, was = 0;
    const creak = every(() => rnd(2.2, 5.5), (t, s) => {
      const p = rnd(48, 80); for (let i = 0, u = t; i < 7; i++, u += rnd(.02, .055)) k.burst(out, u, { f: p * rnd(9, 13), q: 12, d: .03, v: rnd(.1, .3) * (.6 + .6 * s.vel) });
    });
    return {
      wet: .45,
      tick(t0, t1, s) {
        creak(t0, t1, s);
        at += Math.min(.3, was ? t0 - was : 0) * (.035 + .1 * s.vel); was = t0;
        v.forEach(({ g, o }, i) => {
          const x = 1 - ((i / N + at / N) % 1), top = x > .97 || x < .03, fr = 45 * 2 ** (x * N);
          if (top) o.frequency.setValueAtTime(fr, t0); else o.frequency.setTargetAtTime(fr, t0, .08);
          g.gain.setTargetAtTime(top ? 0 : .034 * Math.sin(Math.PI * x) ** 2, t0, .05);
        });
      },
      move(s, to) { to(w.gain, .75 + .6 * s.vel); },
    };
  },
  hammer({ k, out, keep }) {
    const f = k.filter('lowpass', 700, .6, out), g = k.gain(.05, f);
    [55, 55.6, 91.3, 148.2, 233.7].forEach((h) => keep(k.osc('sine', h, g)));
    const slow = k.gain(.018, g.gain); keep(k.osc('sine', .09, slow));
    const strike = every((s) => rnd(3.5, 8) * (1.3 - .7 * s.p), (t, s) => k.metal(f, t, rnd(70, 130), .07 + .06 * s.p, 3.6));
    return { wet: .65, tick: strike, move(s, to) { to(f.frequency, 520 + 1100 * s.p); } };
  },
  turin({ k, out, keep }) {
    const g = k.gain(.3, out), f = k.filter('lowpass', 320, .5, g); keep(k.noise(k.brown, f));
    const far = k.filter('lowpass', 1500, .4, out);
    const hoof = every(() => rnd(3, 7), (t, s) => {
      const gap = rnd(.24, .3); for (let i = 0; i < 6; i++) k.burst(far, t + i * gap + rnd(0, .02), { f: i % 2 ? 720 : 560, q: 7, d: .05, v: .16 * (1 - .8 * s.p) });
    });
    let now = { p: 0 };
    const song = player(80, (n, t) => { if (n.voice < 2) k.box(out, t + rnd(0, .16) * now.p, hz(n.midi + 12), .055 * LEAD[n.voice], (n.voice ? -1 : 1) * 55 * now.p + rnd(-90, 90) * now.p ** 2); });
    return { wet: .5, tick(a, b, s) { now = s; hoof(a, b, s); song(a, b); }, move(s, to) { to(f.frequency, 360 - 200 * s.p); } };
  },
  white({ k, out, keep }) {
    const g = k.gain(.006, out), f = k.filter('highpass', 3000, .3, g); keep(k.noise(k.white, f));
    return {
      wet: .55, tick: player(44, (n, t, d) => k.felt(out, t, hz(n.midi), d, .085 * LEAD[n.voice])),
      move(s, to) { to(g.gain, .006 * (1 - s.white)); },
    };
  },
  // any place this file has not heard of yet
  god({ k, out, keep }) {   // an organ that has held one chord since before anyone came in
    const f = k.filter('lowpass', 700, .3, out), g = k.gain(.05, f); [38, 45, 50, 57, 62, 69].forEach((m, i) => { const o = keep(k.osc('organ', hz(m), g)); o.detune.value = (i % 2 ? 4 : -4); });
    return { wet: .8, move(s, to) { to(f.frequency, 500 + 900 * s.p); } };
  },
  abyss({ k, out, keep }) {
    const g = k.gain(.12, out); keep(k.osc('sine', 41, g)); keep(k.osc('sine', 41.6, g)); const f = k.filter('bandpass', 240, 2, k.gain(.25, out)); keep(k.noise(k.brown, f)); const w = k.gain(90, f.frequency); keep(k.osc('sine', .07, w));
    return { wet: .7 };
  },
  other({ k, out, keep }) {
    const f = k.filter('lowpass', 480, .3, out), g = k.gain(.05, f);
    [38, 45, 52].forEach((m) => keep(k.osc('triangle', hz(m), g)));
    return { wet: .6, move(s, to) { to(f.frequency, 400 + 500 * s.p); } };
  },
};

const HITS = {
  fall(k, o, t) { k.tone(o, t, { f: 98, f2: 24, slide: 3, a: .01, d: 3.6, v: .4 }); k.burst(o, t, { type: 'lowpass', f: 500, d: 1.6, v: .5 }); for (let i = 0; i < 14; i++) k.metal(o, t + .1 + rnd(0, 1.6), rnd(140, 900), rnd(.01, .05), rnd(.6, 2)); },
  sun(k, o, t) { [38, 50, 57, 62, 66, 69, 74].forEach((m, i) => k.tone(o, t + i * .16, { type: 'organ', f: hz(m), a: .5, d: 3.4, v: .035 })); },
  blink(k, o, t) { k.burst(o, t, { type: 'lowpass', f: 260, d: .10, v: .6 }); k.tone(o, t, { f: 58, f2: 36, d: .35, v: .35 }); },
  glass(k, o, t) { k.burst(o, t, { type: 'highpass', f: 3500, d: .12, v: .22 }); for (let i = 0; i < 9; i++) k.tone(o, t + rnd(0, .32), { f: rnd(1900, 6400), d: rnd(.12, .5), v: rnd(.012, .04) }); },
  tick(k, o, t) { k.burst(o, t, { f: 2600, q: 8, d: .025, v: .2 }); },
  plank(k, o, t) { k.tone(o, t, { f: 190, f2: 120, d: .12, v: .24 }); k.burst(o, t, { f: 850, q: 3, d: .06, v: .25 }); },
  hammer(k, o, t) { k.metal(o, t, 118, .16, 2.4); k.burst(o, t, { type: 'lowpass', f: 900, d: .07, v: .4 }); k.tone(o, t, { f: 90, f2: 42, d: .3, v: .3 }); },
  coin(k, o, t) { k.tone(o, t, { f: 2093, d: .5, v: .05 }); k.tone(o, t, { f: 5270, d: .35, v: .03 }); k.tone(o, t + .07, { f: 2794, d: .7, v: .05 }); },
  key(k, o, t) { k.burst(o, t, { f: 1700, q: 2, d: .02, v: .3 }); k.burst(o, t + .035, { f: 700, q: 3, d: .03, v: .24 }); k.tone(o, t, { f: 240, f2: 150, d: .05, v: .08 }); },
  choose(k, o, t) { [62, 69, 76].forEach((m, i) => k.tone(o, t + i * .07, { type: 'felt', f: hz(m), a: .01, d: 1.1, v: .06 })); },
  horse(k, o, t) {   // a breath through the nose, close by
    const g = k.gain(0, o), b = k.filter('bandpass', 700, 1.1, g), s = k.ctx.createBufferSource(), flutter = k.osc('triangle', 24), deep = k.gain(.1, g.gain);
    s.buffer = k.white; s.loop = true; s.connect(b); flutter.connect(deep);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.2, t + .07); g.gain.setTargetAtTime(0, t + .3, .16);
    deep.gain.setTargetAtTime(0, t + .3, .14);
    b.frequency.setValueAtTime(900, t); b.frequency.exponentialRampToValueAtTime(330, t + 1);
    s.start(t); flutter.start(t); s.stop(t + 1.4); flutter.stop(t + 1.4); s.onended = () => { g.disconnect(); deep.disconnect(); };
  },
};

/* another page may bring places and sounds of its own */
export function createAudio(own = {}) {
  const beds = { ...BEDS, ...own.beds }, hits = { ...HITS, ...own.hits };
  let ctx, k, main, dry, send, tame, ring, timer = 0, off = 0, on = false, applied = null;
  const live = new Map(), lastHit = {};
  const state = { scene: '', p: 0, vel: 0, trans: 0, white: 0 };
  const AHEAD = .3, STEPS = 90;

  function build() {
    ctx = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'playback' });
    k = makeKit(ctx);
    // the last stage can bend, but it cannot go past full scale
    const wall = ctx.createWaveShaper(), curve = new Float32Array(1025);
    for (let i = 0; i < 1025; i++) { const x = i / 512 - 1; curve[i] = Math.tanh(x * 1.2) * .9; }
    wall.curve = curve; wall.connect(ctx.destination);
    const limit = ctx.createDynamicsCompressor();
    limit.threshold.value = -9; limit.knee.value = 6; limit.ratio.value = 14; limit.attack.value = .003; limit.release.value = .2;
    limit.connect(wall);
    main = k.gain(0, limit);
    tame = k.filter('lowpass', 16000, .3, main);
    dry = k.gain(.8, tame);
    const room = ctx.createConvolver(); room.buffer = k.room; room.connect(tame);
    send = k.gain(1, room);
    ring = k.gain(0, main); k.osc('sine', 5200, ring).start();   // the ear's own noise, when the world goes dull
  }

  function open(id) {
    const out = k.gain(0), wet = k.gain(.5, send), keepers = []; out.connect(dry); out.connect(wet);
    const bed = (Object.hasOwn(beds, id) ? beds[id] : beds.other)({ k, out, keep: (n) => { keepers.push(n); return n; } });
    wet.gain.value = bed.wet;
    for (const n of keepers) if (n instanceof OscillatorNode) n.start();
    live.set(id, { bed, out, wet, keepers, quietAt: 0 });
  }
  function close(id) {
    const b = live.get(id); live.delete(id);
    for (const n of b.keepers) { n.stop(); n.disconnect(); }
    b.out.disconnect(); b.wet.disconnect();
  }

  function step() {
    if (!ctx || ctx.state !== 'running') return;
    const t = ctx.currentTime, s = state, to = (param, v, tc = .15) => param.setTargetAtTime(v, t, tc);
    if (s.scene && !live.has(s.scene)) open(s.scene);
    for (const [id, b] of live) {
      const here = id === s.scene;
      if (here) b.quietAt = 0; else b.quietAt ||= t + 5;
      if (b.here !== here) { b.here = here; b.out.gain.cancelScheduledValues(t); to(b.out.gain, here ? 1 : 0, here ? .9 : .8); }
      if (b.quietAt && t > b.quietAt) { close(id); continue; }
      if (here) { b.bed.move?.(s, to); b.bed.tick?.(b.done > t ? b.done : t, t + AHEAD, s); b.done = t + AHEAD; }
    }
    const key = s.trans.toFixed(2) + s.white.toFixed(2) + s.scene;
    if (key !== applied) {
      applied = key;
      to(tame.frequency, 16000 * (.028 ** s.trans)); to(ring.gain, .0035 * s.trans);
      to(dry.gain, .8 * (s.scene === 'white' ? 1 : 1 - .8 * s.white)); to(send.gain, s.scene === 'white' ? 1 : 1 - .8 * s.white);
    }
  }
  const fade = (v) => { const t = ctx.currentTime, g = main.gain; g.cancelScheduledValues(t); g.setTargetAtTime(v, t, .3); };

  function start() {
    if (on) return;
    on = true; clearTimeout(off);
    if (!ctx) build();
    ctx.resume().then(() => { if (on) { fade(.8); step(); } }).catch(() => {});
    clearInterval(timer); timer = setInterval(step, STEPS);
  }
  function stop() {
    if (!on) return;
    on = false; fade(0);
    off = setTimeout(() => { clearInterval(timer); ctx.suspend(); }, 1300);
  }
  document.addEventListener('visibilitychange', () => {
    if (!ctx || !on) return;
    if (document.hidden) ctx.suspend(); else ctx.resume().catch(() => {});
  });

  return {
    start, stop,
    set(s) {
      if (s.scene !== undefined) state.scene = String(s.scene || '');
      for (const n of ['p', 'vel', 'trans', 'white']) if (s[n] !== undefined) state[n] = clamp(s[n]);
    },
    hit(kind) {
      if (!on || !ctx || ctx.state !== 'running' || !Object.hasOwn(hits, kind)) return;
      const t = ctx.currentTime; if (t - (lastHit[kind] ?? -1) < .035) return; lastHit[kind] = t;
      const out = k.gain(.7, dry), wet = k.gain(.35, send); out.connect(wet);
      hits[kind](k, out, t + .005);
      setTimeout(() => { out.disconnect(); wet.disconnect(); }, 4000);
    },
    // lub, and dub. Low enough to be felt more than heard
    beat(loud, bpm) {
      if (!on || !ctx || ctx.state !== 'running') return; const t = ctx.currentTime + .01, out = k.gain(.9 * clamp(loud), dry), gap = .30 * 60 / bpm;
      k.tone(out, t, { f: 74, f2: 38, slide: .09, a: .004, d: .20, v: .42 }); k.burst(out, t, { type: 'lowpass', f: 190, q: .6, a: .004, d: .07, v: .22 });
      k.tone(out, t + gap, { f: 92, f2: 50, slide: .06, a: .003, d: .13, v: .26 }); k.burst(out, t + gap, { type: 'lowpass', f: 260, q: .6, a: .003, d: .045, v: .14 }); setTimeout(() => out.disconnect(), 1500);
    },
    get on() { return on; },
  };
}
