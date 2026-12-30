// What it sounds like when nobody is making any noise. Places and sounds in the shape js/audio.js expects.
const rnd = (a, b) => a + Math.random() * (b - a);
const every = (gap, fn) => { let next = 0; return (t0, t1, s) => { if (!next) next = t0 + gap(s) * Math.random(); while (next < t1) { fn(Math.max(next, t0), s); next += Math.max(.02, gap(s)); } }; };
const pad = (k, out, keep, v, type, ...f) => { const g = k.gain(v, out); f.forEach((x) => keep(k.osc(type, x, k.gain(.5, g)))); return g; };
const under = ({ k, out, keep }, notes) => { const g = k.gain(.22, out), f = k.filter('lowpass', 170, .8, g); keep(k.noise(k.brown, f)); const p = pad(k, out, keep, .022, 'felt', ...notes), grit = every(() => rnd(.4, 2.6), (t) => k.burst(out, t, { f: rnd(700, 2600), q: 3, d: rnd(.02, .09), v: rnd(.008, .03) })); return { wet: .75, tick: grit, move(s, to) { to(f.frequency, 170 + 260 * s.vel); to(p.gain, .016 + .014 * s.p); } }; };
export const beds = {
  // mains hum, and then not
  night({ k, out, keep }) { const h = k.gain(.05, out); [50, 100, 150.2, 200.1].forEach((x, i) => keep(k.osc('sawtooth', x, k.gain(.4 / (i + 1), k.filter('lowpass', 380, .5, h))))); const w = k.gain(.05, out), f = k.filter('lowpass', 500, .5, w); keep(k.noise(k.brown, f)); const p = pad(k, out, keep, .018, 'felt', 110, 164.8, 220); return { wet: .7, tick() {}, move(s, to) { to(h.gain, .05 * Math.max(0, 1 - Math.max(0, s.p - .2) * 1.6), .3); to(w.gain, .05 + .08 * s.p); to(p.gain, .012 + .014 * s.p); } }; },
  water({ k, out, keep }) { const g = k.gain(.20, out), f = k.filter('lowpass', 420, .7, g); keep(k.noise(k.brown, f)); pad(k, out, keep, .018, 'felt', 98, 146.8, 196); const d = every(() => rnd(.2, 1.1), (t) => { const x = rnd(300, 900); k.tone(out, t, { f: x, f2: x * 1.6, slide: .05, a: .003, d: .09, v: .018 }); }); return { wet: .6, tick: d, move(s, to) { to(f.frequency, 260 + 520 * s.p); to(g.gain, .10 + .22 * s.p); } }; },
  wood({ k, out, keep }) { const g = k.gain(.07, out), f = k.filter('bandpass', 900, .6, g); keep(k.noise(k.brown, f)); pad(k, out, keep, .020, 'felt', 110, 165, 247); const c = every(() => rnd(.05, .4), (t) => k.burst(out, t, { f: rnd(3600, 5200), q: 14, d: .03, v: rnd(.006, .018) })), b = every(() => rnd(2, 6), (t) => { const x = rnd(1400, 2600), n = 1 + Math.random() * 4 | 0; for (let i = 0; i < n; i++) k.tone(out, t + i * .13, { f: x, f2: x * rnd(.8, 1.25), slide: .08, a: .01, d: .10, v: .014 }); }); return { wet: .7, tick(a, z, s) { c(a, z, s); b(a, z, s); }, move(s, to) { to(f.frequency, 700 + 500 * s.p); } }; },
  fall({ k, out, keep }) { const g = k.gain(.16, out), f = k.filter('lowpass', 260, .7, g); keep(k.noise(k.brown, f)); pad(k, out, keep, .020, 'organ', 73.4, 110, 146.8); const c = every(() => rnd(1.2, 5), (t) => k.tone(out, t, { f: rnd(90, 210), f2: rnd(60, 90), slide: .5, a: .05, d: .9, v: .02 })); return { wet: .8, tick: c, move(s, to) { to(f.frequency, 240 + 200 * s.vel); } }; },
  scan({ k, out, keep }) { const p = pad(k, out, keep, .024, 'felt', 146.8, 220, 329.6, 440); const c = every(() => .42, (t, s) => { if (s.p > .16 && s.p < .7) k.tone(out, t, { type: 'felt', f: [880, 1318.5][Math.random() * 2 | 0], a: .002, d: .5, v: .016 }); }); return { wet: .9, tick: c, move(s, to) { to(p.gain, .014 + .02 * s.p); } }; },
  // wind over the bones; then feet, more and more of them; then none
  hen({ k, out, keep }) { const g = k.gain(.12, out), f = k.filter('bandpass', 420, .7, g); keep(k.noise(k.brown, f)); const p = pad(k, out, keep, .020, 'felt', 98, 146.8, 220, 293.7), low = pad(k, out, keep, 0, 'organ', 49, 73.4), hum = pad(k, out, keep, 0, 'sawtooth', 100, 150.3), hf = k.gain(.12, out), sea = k.filter('lowpass', 600, .5, k.gain(1, hf)); keep(k.noise(k.brown, sea));
    const alive = (s) => (s.hen?.rise || 0) * (1 - (s.hen?.dead || 0)), feet = every((s) => alive(s) > .02 ? rnd(.02, .30 - .22 * alive(s)) : 1.2, (t, s) => { const a = alive(s); if (a < .02) return; k.burst(out, t, { f: rnd(1200, 3600), q: 7, d: rnd(.01, .03), v: rnd(.01, .035) * (.4 + a) }); }),
      heart = every(() => 2.4, (t, s) => { const b = s.hen?.read?.[1] || 0; if (b > .3) { k.tone(out, t, { f: 92, f2: 48, slide: .12, a: .004, d: .7, v: .20 * b }); k.tone(out, t + .34, { f: 78, f2: 44, slide: .12, a: .004, d: .6, v: .12 * b }); } }), grit = every(() => rnd(.6, 3), (t) => k.burst(out, t, { f: rnd(700, 2400), q: 3, d: rnd(.02, .08), v: rnd(.006, .02) }));
    return { wet: .8, tick(a, b, s) { feet(a, b, s); heart(a, b, s); grit(a, b, s); }, move(s, to) { const h = s.hen || {}, r = h.read || [0, 0, 0], a = alive(s); to(f.frequency, 380 + 300 * s.vel + 240 * (h.dead || 0)); to(p.gain, .012 + .022 * a); to(low.gain, .05 * a * (r[1] ? 1 + r[1] : 1)); to(hum.gain, .010 * r[0]); to(hf.gain, .30 * r[2]); } }; },
  watch: (a) => under(a, [110, 164.8, 246.9]), phone: (a) => under(a, [87.3, 130.8, 207.7]),
};
export const hits = {
  seed(k, o, t) { k.tone(o, t, { type: 'felt', f: [440, 523.3, 659.3, 784][Math.random() * 4 | 0], a: .004, d: .5, v: .06 }); k.burst(o, t, { f: 2400, q: 4, d: .03, v: .05 }); },
  fall(k, o, t) { k.burst(o, t, { type: 'lowpass', f: rnd(240, 620), a: .02, d: rnd(.4, .9), v: .22 }); k.tone(o, t, { f: rnd(60, 90), f2: 36, slide: .3, a: .01, d: .5, v: .14 }); },
  bone(k, o, t) { const f = rnd(700, 1150); k.tone(o, t, { f, f2: f * .97, slide: .05, a: .001, d: .07, v: .10 }); k.burst(o, t, { f: 2900, q: 6, d: .018, v: .10 }); },
  wind(k, o, t) { k.burst(o, t, { f: 3400, q: 9, d: .014, v: .14 }); k.burst(o, t + .03, { f: 2500, q: 9, d: .012, v: .08 }); },
  tick(k, o, t) { k.burst(o, t, { f: 4600, q: 7, d: .012, v: .16 }); k.tone(o, t, { f: 2100, a: .001, d: .03, v: .03 }); },
  tock(k, o, t) { k.burst(o, t, { f: 3500, q: 7, d: .014, v: .15 }); k.tone(o, t, { f: 1600, a: .001, d: .03, v: .03 }); },
  // the first of them gets up, and the ground hears it
  rise(k, o, t) { k.tone(o, t, { f: 41, f2: 82, slide: 3, a: 1.6, d: 4.5, v: .26 }); for (let i = 0; i < 46; i++) { const u = Math.pow(Math.random(), .6) * 4.6; k.burst(o, t + u, { f: rnd(900, 3400), q: 6, d: .03, v: .02 + .06 * u / 4.6 }); } },
  // and then they all lie down
  drop(k, o, t) { for (let i = 0; i < 60; i++) { const u = Math.random() ** 1.6 * 2.6; k.burst(o, t + u, { f: rnd(500, 2200), q: 5, d: rnd(.02, .06), v: .11 * (1 - u / 3) }); } k.tone(o, t, { f: 82, f2: 36, slide: 1.6, a: .02, d: 3, v: .24 }); },
  close(k, o, t) { [146.8, 220, 293.7, 370].forEach((f, i) => k.tone(o, t + i * .09, { type: 'felt', f, a: .02, d: 1.8, v: .09 })); },
  know(k, o, t) { [196, 293.7, 392, 493.9, 587.3].forEach((f, i) => k.tone(o, t + i * .08, { type: 'felt', f, a: .02, d: 2.2, v: .07 })); },
  hush(k, o, t) { k.tone(o, t, { type: 'felt', f: 311.1, f2: 233.1, slide: .3, a: .02, d: .5, v: .05 }); },
  choose(k, o, t) { [146.8, 220, 440].forEach((f, i) => k.tone(o, t + i * .06, { type: 'felt', f, a: .01, d: 1.1, v: .06 })); },
};
