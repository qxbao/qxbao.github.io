// qxprob's coin: the side comes from the library's own formula, the samurai only throws it.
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

/* a scarf in the wind: the picture is cut into thin columns, and each rides the same wave a little later */
export function scarf(canvas, src, flip) {
  const img = new Image(), c = canvas.getContext('2d');
  let ready = false, done;
  const loaded = new Promise((r) => { done = r; });
  const paint = (t) => {
    if (!ready) return;
    const w = img.width, h = img.height, pad = (canvas.height - h) / 2;
    c.clearRect(0, 0, w, canvas.height);
    for (let x = 0; x < w; x += 2) {
      const u = (flip ? w - x : x) / w;      // 0 where it is tied, 1 at the loose end
      const y = h * u ** 1.5 * (.055 * Math.sin(t * 4.2 - u * 5) + .03 * Math.sin(t * 7.1 - u * 9));
      c.drawImage(img, x, 0, 2, h, x, pad + y, 2, h);
    }
  };
  img.onload = () => { canvas.width = img.width; canvas.height = Math.round(img.height * 1.24); ready = true; paint(0); done(); };
  img.onerror = done;
  paint.loaded = loaded;
  img.src = src;
  return paint;
}

/* an Edo-period coin: four characters on one side, waves on the other */
const RING = 'M50 1a49 49 0 1 0 0 98a49 49 0 1 0 0-98zM39 39h22v22h-22z';
const face = (cls, art) => `<svg class="${cls}" viewBox="0 0 100 100"><path d="${RING}" fill="url(#gold)" fill-rule="evenodd"/><circle cx="50" cy="50" r="44" class="ln-c"/><path d="M35 35h30v30h-30z" class="ln-c"/>${art}</svg>`;
const waves = () => {
  let d = '';
  for (let r = 0; r < 9; r++) for (let k = 0; k < 7; k++) for (const s of [8, 4.5]) d += `M${k * 16 - 6 + (r % 2) * 8 - s} ${12 + r * 10}a${s} ${s} 0 0 1 ${s * 2} 0`;
  return `<path d="${d}" class="ln-c" mask="url(#rim)"/>`;
};
const COIN = `<svg width="0" height="0" style="position:absolute"><linearGradient id="gold" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fff0b8"/><stop offset=".45" stop-color="#f0c765"/><stop offset="1" stop-color="#b9822f"/></linearGradient><mask id="rim"><circle cx="50" cy="50" r="43" fill="#fff"/><path d="M34 34h32v32h-32z"/></mask></svg>
<div class="spin">${[-3, -2, -1, 0, 1, 2, 3].map((z) => `<svg class="edge" viewBox="0 0 100 100" style="transform:translateZ(${z}px)"><path d="${RING}" fill="#8a5a1f" fill-rule="evenodd"/></svg>`).join('')}
${face('heads', '<text x="50" y="29">寛</text><text x="50" y="87">永</text><text x="79" y="58">通</text><text x="21" y="58">宝</text>')}${face('tails', waves())}</div>`;

export function toss(t, isStill, burst) {
  const root = $('#toss'), scene = $('.scene', root), coin = $('.coin', root), fig = $('.fig', root), ring = $('.ring', root);
  const out = $('output', root), seed = $('input', root), go = $('.go', root), again = $('.again', root);
  coin.innerHTML = COIN;
  const spin = $('.spin', coin), wave = scarf($('.scarf', fig), 'img/flick-scarf.webp', true);
  let nonce = 0, last = null, mode = 'rest', at = 0, turn = 0, tilt = 0, raf = 0, on = false, begun = false, W = 0, H = 0;

  const mix = (a, b, k) => a + (b - a) * k;
  const place = (x, y, s, rx, rz) => {
    coin.style.transform = `translate3d(${(x * W).toFixed(1)}px,${(y * H).toFixed(1)}px,0) scale(${s.toFixed(3)})`;
    spin.style.transform = `rotateZ(${rz.toFixed(1)}deg) rotateX(${rx.toFixed(1)}deg) rotateY(${tilt.toFixed(1)}deg)`;
  };
  const size = () => { W = scene.clientWidth; H = scene.clientHeight; };
  const hand = () => [(fig.offsetLeft + fig.offsetWidth * .945) / W, (fig.offsetTop + fig.offsetHeight * .475) / H];
  const END = [.8, .32], SMALL = .3;
  const pose = (up) => root.classList.toggle('up', up);
  const settle = () => { mode = 'show'; at = 0; go.disabled = again.disabled = false; tell(); };

  function step(now) {
    raf = 0;
    if (!on) return;
    const s = now / 1000, dt = Math.min(.05, s - (step.s ?? s));
    step.s = s;
    at += dt;
    if (isStill()) { if (mode === 'fly' || mode === 'back') { pose(true); settle(); } tilt = 0; place(...END, 1, turn, 0); return; }
    wave(s);
    const [hx, hy] = hand();
    if (mode === 'rest') { tilt = 0; place(hx, hy, SMALL, 78, 0); }
    if (mode === 'back') {                         // drops to the thumb, then a short breath before the flick
      const k = Math.min(1, at / .34), e = k * k;
      tilt = 0;
      place(mix(END[0], hx, e), mix(END[1], hy, e), mix(1, SMALL, e), mix(turn, turn - 282, e), 0);
      if (k === 1) pose(false);
      const dip = Math.max(0, Math.min(1, (at - .34) / .3));
      fig.style.transform = `translateY(${(dip * 1.6).toFixed(2)}%)`;
      if (at > .72) { mode = 'fly'; at = 0; turn = last.side * 180; pose(true); }
    }
    if (mode === 'fly') {
      const k = Math.min(1, at / 1.55), e = 1 - (1 - k) ** 2.6, q = 1 - e;
      // up out of the frame and back down into the light
      const x = q * q * hx + 2 * q * e * .7 + e * e * END[0], y = q * q * hy + 2 * q * e * -.62 + e * e * END[1];
      place(x, y, mix(SMALL, 1, e), turn + 1800 * q, 14 * Math.sin(k * 3.14));
      fig.style.transform = `translateY(${(-1.8 * Math.exp(-at * 5) * Math.cos(at * 16)).toFixed(2)}%)`;
      if (k === 1) {
        fig.style.transform = '';
        ring.classList.remove('hit'); void ring.offsetWidth; ring.classList.add('hit');
        const b = scene.getBoundingClientRect();
        burst(b.left + END[0] * W, b.top + END[1] * H);
        settle();
      }
    }
    if (mode === 'show') { tilt = 16 * Math.sin(at * 1.5) * Math.min(1, at); place(END[0], END[1] + .008 * Math.sin(at * 2.1), 1, turn, 0); }
    raf = requestAnimationFrame(step);
  }
  const wake = () => { if (!raf) { step.s = undefined; raf = requestAnimationFrame(step); } };

  function tell() {
    if (!last) return;
    const bits = $('code', out) || document.createElement('code');
    bits.textContent = last.hex;
    const line = document.createElement('b');
    line.textContent = t(last.side ? 'toss.tails' : 'toss.heads').replace('{n}', last.n);
    const why = document.createElement('span');
    why.append(...t(last.side ? 'toss.odd' : 'toss.even').split('{x}').flatMap((p, i) => (i ? [bits, p] : [p])));
    out.replaceChildren(line, why);
    again.textContent = t('toss.again').replace('{n}', last.n);
  }
  async function run(n) {
    if (mode === 'back' || mode === 'fly' || go.disabled) return;
    go.disabled = again.disabled = true;
    try { last = { ...(await draw(SERVER, seed.value, n)), n }; } catch { go.disabled = false; return; }  // no Web Crypto outside https
    nonce = n;
    begun = true;
    ring.classList.remove('hit');
    if (isStill()) { turn = last.side * 180; pose(true); settle(); size(); place(...END, 1, turn, 0); return; }
    at = mode === 'rest' ? .34 : 0;
    mode = 'back';
    wake();
  }
  go.onclick = () => run(nonce + 1);
  again.onclick = () => run(nonce);
  seed.oninput = () => { nonce = 0; again.disabled = true; };
  seed.onkeydown = (e) => { if (e.key === 'Enter') run(nonce + 1); };
  again.disabled = true;
  new ResizeObserver(() => { size(); if (mode === 'show' && isStill()) place(...END, 1, turn, 0); wake(); }).observe(scene);
  size();
  // coming back to it tosses the same round again, and the same side comes up
  function play() {
    if (on) return;
    on = true;
    if (!isStill()) { mode = 'rest'; at = 0; pose(false); fig.style.transform = ''; ring.classList.remove('hit'); go.disabled = again.disabled = false; }
    wake();
    if (!begun || !isStill()) run(nonce || 1);
  }
  return { play, stop() { on = false; }, retext: tell };
}
