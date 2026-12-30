// The workshop. It takes the twelve letters the visitor has just copied, three at a time, and for each three somebody has to bring the link that belongs to them. The one who brings it is chosen by the letters alone:
// if a letter was copied wrong, the right carrier for the wrong word is let in, and the chain has a link in it that nobody meant.
const RNA = 'AUGC', PAIR = [1, 0, 3, 2], ORDER = 'UCAG', CODE = 'FFLLSSSSYY**CC*WLLLLPPPPHHQQRRRRIIIMTTTTNNKKSSRRVVVVAAAADDEEGGGG', R = Math.random;
const link = (w) => CODE[w.reduce((a, k) => a * 4 + ORDER.indexOf(RNA[k]), 0)], stop = (w) => link(w) === '*';
// what the twelve letters mean, and what they were meant to mean
export function reading(page) {
  if (!page) return null; const w = [0, 3, 6, 9].map((i) => { const meant = page.slice(i, i + 3).map((l) => l[0]), is = page.slice(i, i + 3).map((l) => PAIR[l[1]]); return { is, meant, bad: is.map((k, j) => k !== meant[j]), what: link(is), odd: link(is) !== link(meant), stop: stop(is) }; });
  const s = w.findIndex((x) => x.stop); return { words: s < 0 ? w : w.slice(0, s + 1), cut: s >= 0, odd: w.some((x, i) => x.odd && (s < 0 || i <= s)), wrong: w.some((x) => x.bad.some(Boolean)) };
}
const PLAIN = [[0, 1, 2], [2, 0, 0], [3, 1, 2], [2, 1, 3]].flat().map((k) => [k, PAIR[k]]);
export function createMaker({ S, sound, on }) {
  const o = S.maker = { n: 40, come: 0, out: 1, slip: 0, flags: new Float32Array(64) }; let playing = false, text = null, at = 0, phase = 'rest', t = 0, idle = 0, good = true, choices = [], free = 0;
  const flag = (g, v) => { o.flags[((g % 48) + 48) % 48] = v; }, letters = (w) => { for (let i = 0; i < 3; i++) o.flags[49 + i] = w?.bad[i] ? 1 : 0; };
  function next() { const w = text.words[at]; if (!w) { finish(false); return; } letters(w); phase = 'rest'; t = 0; if (w.stop) { phase = 'stop'; on.word(w, []); return; }
    const right = w.is.map((k) => PAIR[k]), set = [right]; while (set.length < 3) { const c = [...right]; const n = 1 + (R() < .5); for (let i = 0; i < n; i++) { const j = R() * 3 | 0; c[j] = (c[j] + 1 + (R() * 3 | 0)) % 4; } if (!set.some((s) => s.join() === c.join())) set.push(c); }
    choices = set.sort(() => R() - .5); on.word(w, choices.map((c) => c.map((k) => RNA[k]))); }
  function finish(cut) { playing = false; phase = 'rest'; letters(null); on.done(text, cut); }
  return {
    get playing() { return playing; }, get waiting() { return playing && phase === 'rest'; }, letters: (w) => w.is.map((k) => RNA[k]),
    start(page) { text = reading(page) || reading(PLAIN); at = 0; playing = true; free = 0; o.flags[48] = 0; o.n = Math.round(o.n); o.come = 0; for (let i = 0; i < 48; i++) o.flags[i] = 0; phase = 'wait'; t = 0; },
    rest() { playing = false; phase = 'rest'; letters(null); o.flags[48] = free = 0; },
    pick(i) { if (!playing || phase !== 'rest' || !choices[i]) return; const w = text.words[at]; good = choices[i].every((k, j) => k === PAIR[w.is[j]]); phase = 'come'; t = 0; o.come = .001; if (good) flag(Math.round(o.n) + 1, w.odd ? 1 : 0); sound(good ? 'spark' : 'slip'); if (!good) o.slip = 1; on.pick(good); },
    // left alone it does the same thing without a visitor, about as slowly as the eye can follow
    step(dt) { if (!dt) return; t += dt; o.slip = Math.max(0, o.slip - dt * 1.2); o.out = Math.min(1, o.out + dt * .8);
      if (free) { free = Math.min(1, free + dt * .5); o.flags[48] = free; }
      if (phase === 'wait' && t > .7) next();
      else if (phase === 'come') { const e = Math.min(1, t / .75); if (good) { o.come = 1 - (1 - e) ** 3; if (e >= 1 && t > .95) { phase = 'move'; t = 0; o.at = Math.round(o.n); sound('click'); } } else { o.come = .80 * Math.sin(Math.min(1, t / 1.0) * Math.PI) ** .8; if (t >= 1) { o.come = 0; phase = 'rest'; } } }
      else if (phase === 'move') { const e = Math.min(1, t / .8); o.n = o.at + Math.min(.9999, e * e * (3 - 2 * e)); if (e >= 1) { o.n = o.at + 1; o.come = 0; o.out = 0; phase = 'rest'; if (playing) { const w = text.words[at]; on.made(w, at); at++; phase = 'wait'; t = w.bad.some(Boolean) ? -1.4 : .25; letters(null); } } }
      else if (phase === 'stop' && t > 2.2) { free = .001; sound('close'); phase = 'gone'; t = 0; } else if (phase === 'gone' && t > 1.6) finish(true);
      else if (!playing && phase === 'rest') { idle += dt; if (idle > (S.on === 'build' && S.walk >= 0 ? .35 : 1.1)) { idle = 0; good = true; phase = 'come'; t = 0; o.come = .001; flag(Math.round(o.n) + 1, 0); if (free) { free = 0; o.flags[48] = 0; } } } if (o.n > 4800 && phase === 'rest') o.n -= 4800; },
  };
}
