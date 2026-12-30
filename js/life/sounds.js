// What it sounds like down there. Places and sounds in the shape js/audio.js expects.
const rnd = (a, b) => a + Math.random() * (b - a);
const every = (gap, fn) => { let next = 0; return (t0, t1, s) => { if (!next) next = t0 + gap(s) * Math.random(); while (next < t1) { fn(Math.max(next, t0), s); next += Math.max(.02, gap(s)); } }; };
// your own heart, from a little further inside each time
const heart = (k, out, bpm, v) => every(() => 60 / bpm, (t) => { k.tone(out, t, { f: 62, f2: 34, slide: .1, a: .008, d: .24, v }); k.tone(out, t + .28, { f: 78, f2: 44, slide: .07, a: .006, d: .16, v: v * .6 }); });
export const beds = {
  scratch({ k, out, keep }) {
    const g = k.gain(.10, out), f = k.filter('lowpass', 240, .5, g); keep(k.noise(k.brown, f)); const h = heart(k, out, 58, .10), pad = k.gain(.018, out); [55, 82.5, 123.6].forEach((x) => keep(k.osc('organ', x, pad)));
    return { wet: .7, tick: h, move(s, to) { to(f.frequency, 200 + 900 * s.p); to(pad.gain, .018 + .02 * s.p); } };
  },
  dead({ k, out, keep }) {
    const g = k.gain(.16, out), f = k.filter('bandpass', 900, .6, g); keep(k.noise(k.brown, f)); const dry = every((s) => rnd(.03, .16) * (1 + 5 * s.p), (t) => k.burst(out, t, { f: rnd(1800, 7000), q: rnd(1, 6), d: rnd(.006, .05), v: rnd(.02, .07) })), h = heart(k, out, 60, .20);
    const pad = k.gain(0, out); [73.4, 110, 146.8, 220.5].forEach((x) => keep(k.osc('felt', x, pad)));
    return { wet: .6, tick(a, b, s) { dry(a, b, s); h(a, b, s); }, move(s, to) { to(f.frequency, 1100 - 900 * s.p); to(pad.gain, .045 * Math.max(0, s.p - .35)); } };
  },
  hunt({ k, out, keep }) {
    const g = k.gain(.34, out), f = k.filter('lowpass', 150, 1.2, g); keep(k.noise(k.brown, f)); const h = heart(k, out, 74, .34), drip = every(() => rnd(.4, 1.6), (t) => { const p = rnd(120, 340); k.tone(out, t, { f: p, f2: p * rnd(1.3, 1.9), slide: .09, a: .01, d: .16, v: .035 }); });
    const pad = k.gain(.016, out); [49, 73.5, 98.3].forEach((x) => keep(k.osc('organ', x, pad)));
    return { wet: .45, tick(a, b, s) { h(a, b, s); drip(a, b, s); }, move(s, to) { to(f.frequency, 150 + 160 * s.vel); } };
  },
  // a chord that loses its notes from the bottom of the rainbow up, and then only the machine
  colour({ k, out, keep }) {
    const lane = [[146.8, 220], [293.7, 370], [587.3, 880.6]].map((n) => { const g = k.gain(.03, out); n.forEach((x) => keep(k.osc('felt', x, g))); return g; }), hum = k.gain(0, out); [50, 100.1, 150.2].forEach((x, i) => keep(k.osc('sawtooth', x, k.gain(.5 / (i + 1), k.filter('lowpass', 420, .5, hum))))); const line = every(() => .11, (t, s) => { if (s.p > .64) k.burst(out, t, { type: 'highpass', f: 6200, d: .012, v: .022 }); });
    return { wet: .7, tick: line, move(s, to) { [.32, .44, .56].forEach((x, i) => to(lane[i].gain, s.p < x ? .032 : 0, .5)); to(hum.gain, s.p > .64 ? .05 : 0, .2); } };
  },
};
export const hits = {
  tear(k, o, t) { k.burst(o, t, { f: rnd(1600, 3200), q: 1.4, a: .01, d: .10, v: .11 }); },
  gulp(k, o, t) { k.tone(o, t, { f: 210, f2: 62, slide: .22, a: .02, d: .5, v: .30 }); k.tone(o, t + .16, { f: 120, f2: 260, slide: .12, a: .02, d: .24, v: .12 }); k.burst(o, t, { type: 'lowpass', f: 600, a: .03, d: .2, v: .2 }); },
  choose(k, o, t) { [146.8, 220, 440].forEach((f, i) => k.tone(o, t + i * .06, { type: 'felt', f, a: .01, d: 1.1, v: .06 })); },
};
