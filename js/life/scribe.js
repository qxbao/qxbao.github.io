// The copying. Letters: A 0, T 1, G 2, C 3; A goes with T and G with C. Whatever is chosen is written, right or wrong, and nobody down here goes back over it.
export const NEED = [1, 0, 3, 2], ROUND = 12;
const NAME = 'ATGC';
export function createScribe({ S, sound, on }) {
  const text = new Uint8Array(64), made = new Uint8Array(64), o = S.scribe = { n: 30, in: 0, slip: 0, seq: new Float32Array(64), wrong: 0, left: 0, page: null }; let b = 30, playing = false, wait = 0, limit = 3.4, drift = 0;
  const write = () => { for (let i = 0; i < 64; i++) o.seq[i] = text[i] + 4 * made[i]; };
  const fresh = (i) => { text[i & 63] = Math.random() * 4 | 0; made[i & 63] = NEED[text[i & 63]]; }; for (let i = 0; i < 64; i++) fresh(i); write();
  // b: the letter that is waiting; everything before it has been copied
  function put(x) { const i = b & 63, bad = x !== NEED[text[i]]; made[i] = x; fresh(b + 20); write(); b++; o.in = 1; if (playing) { o.page.push([text[i], x]); o.left--; if (bad) { o.wrong++; o.slip = 1; } sound(bad ? 'slip' : 'click'); if (!o.left) { playing = false; on.done(o.wrong); } else { wait = 0; limit = Math.max(1.5, limit - .16); on.next(text[b & 63], bad); } } return bad; }
  return {
    get playing() { return playing; }, get asks() { return NAME[text[b & 63]]; }, get wrong() { return o.wrong; }, get left() { return o.left; }, get time() { return playing ? 1 - wait / limit : 0; },
    start() { playing = true; o.page = []; for (let k = 0; k < ROUND; k += 3) { const [x, y, z] = [0, 1, 2].map((j) => text[(b + k + j) & 63]); if (x === 1 && ((y === 0 && (z === 0 || z === 2)) || (y === 2 && z === 0))) { text[(b + k) & 63] = 3; made[(b + k) & 63] = 2; } } write(); /* no three letters here mean "stop", unless somebody makes a mistake */ o.wrong = 0; o.left = ROUND; wait = -1.2; limit = 3.4; on.next(text[b & 63], false); }, rest() { playing = false; },
    pick(k) { if (playing && Math.abs(o.n - b) < .6) put(typeof k === 'string' ? NAME.indexOf(k) : k); },
    // left alone, the enzyme takes whatever drifts in, and that is not always the right one
    step(dt) { if (!dt) return; o.n += (b - o.n) * (1 - Math.exp(-dt * 7)); o.in = Math.max(0, o.in - dt * 2.2); o.slip = Math.max(0, o.slip - dt * .9);
      if (playing) { wait += dt; if (wait > limit) put(Math.random() < .5 ? NEED[text[b & 63]] : Math.random() * 4 | 0); } else { drift += dt; if (drift > (S.on === 'copy' && S.walk >= 0 ? .55 : 1.15)) { drift = 0; put(NEED[text[b & 63]]); } } if (b > 6400 && !playing) { b -= 6400; o.n -= 6400; } },
  };
}
