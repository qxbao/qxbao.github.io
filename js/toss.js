// qxprob's coin: the side comes from the library's own formula, so a round replayed is the same round.
import { words } from './thread.js';
const $ = (s, r = document) => r.querySelector(s);
const SERVER = 'qxbao.github.io';

// The first number of entropy.NewProvablyFairSource(server, client, nonce), as eight bytes.
// Intn(2) of it is its last bit, since 2^64 splits evenly in two.
export async function draw(server, client, nonce) {
  const enc = new TextEncoder(), c = enc.encode(client), head = enc.encode('qxprob/entropy/v1\0');
  const msg = new Uint8Array(head.length + 8 + c.length + 16), view = new DataView(msg.buffer);
  msg.set(head);
  view.setBigUint64(head.length, BigInt(c.length));
  msg.set(c, head.length + 8);
  view.setBigUint64(head.length + 8 + c.length, BigInt(nonce));   // the block counter after it stays 0
  const key = await crypto.subtle.importKey('raw', enc.encode(server), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const bytes = new Uint8Array(await crypto.subtle.sign('HMAC', key, msg)).slice(0, 8);
  return { hex: [...bytes].map((b) => b.toString(16).padStart(2, '0')).join(''), side: bytes[7] & 1 };
}

/* The wheels behind the page are the coin. Every round has its own place on them, so a replay runs back and arrives at the same place. */
export function toss(t, isStill, sound, world) {
  const root = $('#toss'), out = $('output', root), seed = $('input', root), go = $('.go', root), again = $('.again', root);
  let nonce = 0, last = null, turn = 0, busy = false, was = -1;
  const ease = (x) => x * x * (3 - 2 * x);
  function tell() {
    if (!last) return;
    const bits = document.createElement('code'), line = document.createElement('b'), why = document.createElement('span');
    bits.append(last.hex.slice(0, -1), Object.assign(document.createElement('b'), { textContent: last.hex.at(-1) }));   // the last digit is the one that decides
    line.textContent = t(last.side ? 'toss.tails' : 'toss.heads').replace('{n}', last.n);
    why.append(...t(last.side ? 'toss.odd' : 'toss.even').split('{x}').flatMap((p, i) => (i ? [bits, p] : [p])));
    out.replaceChildren(line, why);
    words(again).textContent = t('toss.again').replace('{n}', last.n);
  }
  async function run(n) {
    if (busy) return;
    busy = true;
    try { last = { ...(await draw(SERVER, seed.value, n)), n }; } catch { busy = false; return; }   // no Web Crypto outside https
    nonce = n;
    const replay = n === was, to = n * 9 + parseInt(last.hex.slice(0, 4), 16) / 65536 * 6.283, from = turn, back = replay ? to - 9 : from; was = n;
    const done = () => { turn = to; busy = false; again.disabled = false; world({ turn: to, side: last.side, shown: 1 }); tell(); };
    if (isStill()) return done();
    sound('coin'); const t0 = performance.now(), T = replay ? [900, 1500] : [0, 1500];
    const step = (now) => { const q = now - t0; if (q >= T[0] + T[1]) return done();
      world(q < T[0] ? { turn: from + (back - from) * ease(q / T[0]), side: last.side, shown: 1 - ease(Math.min(1, q / 400)) } : { turn: back + (to - back) * ease((q - T[0]) / T[1]), side: last.side, shown: ease(Math.max(0, (q - T[0]) / T[1] * 2 - 1)) }); requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }
  go.onclick = () => run(nonce + 1);
  again.onclick = () => run(nonce);
  seed.oninput = () => { nonce = 0; was = -1; again.disabled = true; };
  seed.onkeydown = (e) => { if (e.key === 'Enter') run(nonce + 1); };
  again.disabled = true;
  return { play() { if (!last) run(1); }, stop() {}, retext: tell };
}
