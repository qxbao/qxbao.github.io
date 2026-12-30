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
  nerve({ k, out, keep }) {
    const g = k.gain(.12, out), f = k.filter('lowpass', 320, .8, g); keep(k.noise(k.brown, f)); const h = heart(k, out, 72, .20), pad = k.gain(.016, out); [82.4, 123.5, 164.8].forEach((x) => keep(k.osc('felt', x, pad))); const tick = every(() => rnd(.5, 2.2), (t) => k.burst(out, t, { f: rnd(2400, 5200), q: 8, d: .02, v: .03 }));
    return { wet: .6, tick(a, b, s) { h(a, b, s); tick(a, b, s); }, move(s, to) { to(f.frequency, 320 + 300 * s.vel); } };
  },
  blood({ k, out, keep }) {
    const g = k.gain(.42, out), f = k.filter('lowpass', 210, 1.4, g); keep(k.noise(k.brown, f)); const h = heart(k, out, 74, .42), rush = every(() => 60 / 74, (t) => k.burst(out, t + .06, { type: 'lowpass', f: 520, a: .09, d: .34, v: .16 }));
    return { wet: .4, tick(a, b, s) { h(a, b, s); rush(a, b, s); }, move(s, to) { to(f.frequency, 210 + 200 * s.vel); } };
  },
  mito({ k, out, keep }) {
    const g = k.gain(.07, out), f = k.filter('bandpass', 420, 3, g); keep(k.noise(k.brown, f)); const pad = k.gain(.03, out); [65.4, 98, 130.8, 196.4, 261.9].forEach((x) => keep(k.osc('organ', x, k.gain(.5, pad)))); const spin = every(() => .13, (t) => k.tone(out, t, { type: 'felt', f: [523, 587, 659, 784][Math.random() * 4 | 0], a: .004, d: .10, v: .010 }));
    return { wet: .7, tick: spin, move(s, to) { to(f.frequency, 420 + 500 * s.p); to(pad.gain, .022 + .02 * s.p); } };
  },
  gate({ k, out, keep }) {
    const pad = k.gain(.030, out); [55, 55.6, 110.3, 164.6].forEach((x) => keep(k.osc('organ', x, k.gain(.6, pad)))); const by = every(() => rnd(.12, .5), (t) => { const p = rnd(300, 900); k.tone(out, t, { f: p, f2: p * rnd(.6, 1.5), slide: .2, a: .05, d: .22, v: .012 }); });
    return { wet: .9, tick: by, move(s, to) { to(pad.gain, .020 + .035 * Math.sin(Math.PI * s.p)); } };
  },
  copy({ k, out, keep }) { const g = k.gain(.05, out), f = k.filter('bandpass', 1400, 1.2, g); keep(k.noise(k.brown, f)); const pad = k.gain(.018, out); [73.4, 110.2].forEach((x) => keep(k.osc('organ', x, pad))); return { wet: .6, tick() {}, move(s, to) { to(f.frequency, 1000 + 900 * s.p); } }; },
  fold({ k, out, keep }) { const pad = k.gain(.012, out); [98, 147.3].forEach((x) => keep(k.osc('felt', x, pad))); const jerk = every((s) => rnd(.05, .22) * (1 + 7 * s.p * s.p), (t, s) => k.tone(out, t, { type: 'felt', f: 220 * 2 ** ((Math.random() * 24 | 0) / 12 * (1 - s.p)), a: .003, d: .09, v: .020 })); return { wet: .7, tick: jerk, move(s, to) { to(pad.gain, .010 + .03 * s.p); } }; },
  chaos({ k, out, keep }) { const g = k.gain(.13, out), f = k.filter('highpass', 1900, .4, g); keep(k.noise(k.white || k.brown, f)); return { wet: .3, tick() {}, move(s, to) { to(f.frequency, 1500 + 2600 * s.p); } }; },
  carry({ k, out, keep }) { const g = k.gain(.05, out), f = k.filter('lowpass', 340, .8, g); keep(k.noise(k.brown, f)); let i = 0; return { wet: .55, tick: every(() => 1.61, (t) => { i++; k.tone(out, t + .7, { type: 'felt', f: i % 2 ? 123.5 : 110, a: .006, d: .5, v: .05 }); k.burst(out, t + .7, { type: 'lowpass', f: 500, d: .05, v: .06 }); }), move() {} }; },
  egg({ k, out, keep }) { const pad = k.gain(.022, out); [130.8, 196, 246.9, 293.7].forEach((x) => keep(k.osc('felt', x, pad))); return { wet: .85, tick: every(() => rnd(.5, 1.8), (t) => k.tone(out, t, { type: 'felt', f: [523.3, 587.3, 784, 987.8][Math.random() * 4 | 0], a: .02, d: 1.1, v: .012 })), move() {} }; },
  build({ k, out, keep }) { const g = k.gain(.05, out), f = k.filter('bandpass', 260, 1.6, g); keep(k.noise(k.brown, f)); let i = 0; return { wet: .6, tick: every(() => .36, (t) => { i++; k.burst(out, t, { f: i % 3 ? 900 : 1500, q: 8, d: .02, v: i % 3 ? .03 : .055 }); if (i % 3 === 0) k.tone(out, t, { type: 'felt', f: 146.8, a: .004, d: .3, v: .022 }); }), move() {} }; },
  virus({ k, out, keep }) { const pad = k.gain(.020, out); [65.4, 98, 98.4].forEach((x) => keep(k.osc('organ', x, pad))); const g = k.gain(.05, out), f = k.filter('lowpass', 300, .8, g); keep(k.noise(k.brown, f)); return { wet: .8, tick: every(() => rnd(.6, 2.2), (t) => k.tone(out, t, { type: 'felt', f: rnd(700, 1300), a: .004, d: .5, v: .010 })), move(s, to) { to(pad.gain, .014 + .014 * s.p); } }; },
  // almost nothing
  bottom({ k, out, keep }) { const pad = k.gain(.022, out); [48.99, 49.21].forEach((x) => keep(k.osc('organ', x, pad))); return { wet: .9, tick: every(() => rnd(2.5, 6), (t) => k.tone(out, t, { type: 'felt', f: 1174.7, a: .01, d: 2.4, v: .010 })), move() {} }; },
  self({ k, out, keep }) { const pad = k.gain(.020, out); [110, 164.8, 220].forEach((x) => keep(k.osc('felt', x, pad))); return { wet: .8, tick: every(() => rnd(.1, .5), (t) => k.tone(out, t, { type: 'felt', f: [440, 493.9, 587.3, 659.3][Math.random() * 4 | 0], a: .01, d: .35, v: .012 })), move(s, to) { to(pad.gain, .014 + .02 * s.p); } }; },
  herd({ k, out, keep }) { const g = k.gain(.12, out), f = k.filter('lowpass', 420, .8, g); keep(k.noise(k.brown, f)); return { wet: .5, tick: every(() => rnd(.04, .22), (t) => { const p = rnd(240, 640); k.tone(out, t, { f: p, f2: p * rnd(1.1, 1.8), slide: .06, a: .003, d: .06, v: .016 }); }), move(s, to) { to(f.frequency, 420 + 400 * s.vel); } }; },
  breed({ k, out, keep }) { const g = k.gain(.09, out), f = k.filter('bandpass', 700, 1.4, g); keep(k.noise(k.brown, f)); const pad = k.gain(.022, out); [82.4, 98, 123.5].forEach((x) => keep(k.osc('organ', x, pad))); return { wet: .6, tick: every(() => rnd(.03, .16), (t) => k.burst(out, t, { f: rnd(1800, 5200), q: 9, d: .012, v: .022 })), move() {} }; },
  rules({ k, out, keep }) { const pad = k.gain(.024, out); [98, 146.8, 196, 246.9].forEach((x) => keep(k.osc('felt', x, pad))); let i = 0; return { wet: .8, tick: every(() => .42, (t) => { i++; const n = [0, 4, 7, 11, 7, 4][i % 6] + (i % 5 === 0 ? 12 : 0); k.tone(out, t, { type: 'felt', f: 196 * 2 ** (n / 12), a: .02, d: .9, v: .020 }); }), move() {} }; },
  net({ k, out, keep }) { const pad = k.gain(.020, out); [110, 164.8, 207.7, 329.6].forEach((x) => keep(k.osc('felt', x, pad))); return { wet: .85, tick: every(() => rnd(.15, .9), (t) => k.tone(out, t, { type: 'felt', f: [659.3, 830.6, 987.8, 1318.5][Math.random() * 4 | 0], a: .004, d: .6, v: .010 })), move() {} }; },
  beat({ k, out, keep }) { const pad = k.gain(.022, out); [73.4, 110, 146.8].forEach((x) => keep(k.osc('organ', x, k.gain(.5, pad)))); return { wet: .7, tick: every(() => rnd(.05, .3), (t) => k.tone(out, t, { f: rnd(58, 92), f2: 44, slide: .08, a: .004, d: .10, v: .035 })), move(s, to) { to(pad.gain, .014 + .02 * s.p); } }; },
  mend({ k, out, keep }) { const h = heart(k, out, 66, .24), pad = k.gain(.024, out); [73.4, 110, 146.8, 185].forEach((x) => keep(k.osc('organ', x, k.gain(.5, pad)))); return { wet: .7, tick: h, move(s, to) { to(pad.gain, .018 + .02 * s.p); } }; },
  hand({ k, out, keep }) { const h = heart(k, out, 62, .30), pad = k.gain(.026, out); [73.4, 110, 146.8, 185, 220].forEach((x) => keep(k.osc('organ', x, k.gain(.5, pad)))); return { wet: .8, tick: h, move(s, to) { to(pad.gain, .018 + .026 * s.p); } }; },
  // a chord that loses its notes from the bottom of the rainbow up, and then only the machine
  colour({ k, out, keep }) {
    const lane = [[146.8, 220], [293.7, 370], [587.3, 880.6]].map((n) => { const g = k.gain(.03, out); n.forEach((x) => keep(k.osc('felt', x, g))); return g; }), hum = k.gain(0, out); [50, 100.1, 150.2].forEach((x, i) => keep(k.osc('sawtooth', x, k.gain(.5 / (i + 1), k.filter('lowpass', 420, .5, hum))))); const line = every(() => .11, (t, s) => { if (s.p > .64) k.burst(out, t, { type: 'highpass', f: 6200, d: .012, v: .022 }); });
    return { wet: .7, tick: line, move(s, to) { [.32, .44, .56].forEach((x, i) => to(lane[i].gain, s.p < x ? .032 : 0, .5)); to(hum.gain, s.p > .64 ? .05 : 0, .2); } };
  },
};
export const hits = {
  scatter(k, o, t) { k.burst(o, t, { type: 'lowpass', f: 1400, a: .02, d: .7, v: .20 }); },
  drop(k, o, t) { k.tone(o, t, { f: 880, f2: 420, slide: .14, a: .003, d: .3, v: .10 }); },
  split(k, o, t) { k.tone(o, t, { type: 'felt', f: rnd(500, 760), a: .003, d: .12, v: .03 }); },
  pour(k, o, t) { k.burst(o, t, { type: 'lowpass', f: 900, a: .08, d: 1.1, v: .22 }); k.tone(o, t, { type: 'organ', f: 116.5, f2: 103.8, slide: 1, a: .05, d: 1.4, v: .07 }); },
  crawl(k, o, t) { k.burst(o, t, { f: rnd(500, 900), q: 3, a: .02, d: .12, v: .05 }); },
  close(k, o, t) { [146.8, 220, 293.7, 370].forEach((f, i) => k.tone(o, t + i * .09, { type: 'felt', f, a: .02, d: 1.8, v: .09 })); },
  mark(k, o, t) { [293.7, 440].forEach((f, i) => k.tone(o, t + i * .11, { type: 'felt', f, a: .005, d: 1.1, v: .11 })); },
  hush(k, o, t) { k.tone(o, t, { type: 'felt', f: 311.1, f2: 233.1, slide: .3, a: .02, d: .5, v: .05 }); },
  thump(k, o, t) { k.tone(o, t, { f: 70, f2: 42, slide: .10, a: .006, d: .22, v: .34 }); k.tone(o, t + .27, { f: 84, f2: 52, slide: .08, a: .006, d: .15, v: .20 }); },
  spark(k, o, t) { k.tone(o, t, { f: rnd(900, 1500), f2: 260, slide: .12, a: .002, d: .13, v: .07 }); k.burst(o, t, { f: 4200, q: 5, d: .02, v: .06 }); },
  hurt(k, o, t) { [110, 116.5, 233.1, 246.9].forEach((f) => k.tone(o, t, { type: 'organ', f, f2: f * .97, slide: .8, a: .01, d: 1.5, v: .09 })); k.burst(o, t, { type: 'lowpass', f: 900, a: .005, d: .4, v: .25 }); },
  click(k, o, t) { k.burst(o, t, { f: 2600, q: 7, d: .025, v: .16 }); k.tone(o, t, { type: 'felt', f: [392, 440, 523.3, 587.3][Math.random() * 4 | 0], a: .004, d: .25, v: .06 }); },
  slip(k, o, t) { k.tone(o, t, { f: 185, f2: 174, slide: .3, a: .004, d: .6, v: .16 }); k.tone(o, t, { f: 196, a: .004, d: .5, v: .12 }); },
  tear(k, o, t) { k.burst(o, t, { f: rnd(1600, 3200), q: 1.4, a: .01, d: .10, v: .11 }); },
  gulp(k, o, t) { k.tone(o, t, { f: 210, f2: 62, slide: .22, a: .02, d: .5, v: .30 }); k.tone(o, t + .16, { f: 120, f2: 260, slide: .12, a: .02, d: .24, v: .12 }); k.burst(o, t, { type: 'lowpass', f: 600, a: .03, d: .2, v: .2 }); },
  choose(k, o, t) { [146.8, 220, 440].forEach((f, i) => k.tone(o, t + i * .06, { type: 'felt', f, a: .01, d: 1.1, v: .06 })); },
};
