// For machines that cannot draw the worlds: the same worlds, filmed beforehand (img/v), wound forwards and back by the scroll.
// And the same people, drawn thinner on a plain canvas: bands of a face that breathe apart, a second face behind it, smoke.
import { MARKS } from './faces.js';
import { CUT } from './gl/cuts.js';
import { outline, edge } from './cutouts.js';
const { sin, cos, min, max, floor, PI } = Math, clamp = (x, a = 0, b = 1) => min(b, max(a, x));


export function createFilm(before, order, wake) {
  const box = document.createElement('div'), veil = document.createElement('canvas'), c = veil.getContext('2d'), reels = new Map(); box.className = 'film'; box.setAttribute('aria-hidden', 'true'); veil.className = 'spirits'; veil.setAttribute('aria-hidden', 'true'); before.after(box, veil);
  const reel = (id) => {
    if (reels.has(id)) return reels.get(id);
    const v = document.createElement('video'), r = { v, ok: false }, up = innerHeight > innerWidth ? '-tall' : ''; v.muted = v.playsInline = true; v.preload = 'auto'; v.tabIndex = -1; v.style.opacity = 0; box.append(v); reels.set(id, r);
    // the whole film first: winding back and forth over a network is slow
    fetch(`img/v/${id}${up}.webm`).then((x) => x.ok ? x.blob() : Promise.reject()).then((b) => { v.src = URL.createObjectURL(b); v.onloadeddata = () => { r.ok = true; wake(); if (id === order[0]) document.documentElement.classList.add('filmed'); }; }, () => { reels.delete(id); v.remove(); });
    return r;
  };
  const wind = (r, p, t, still) => { if (!r.ok || r.v.seeking) return; const d = r.v.duration - .08, to = clamp(p * d + (still ? 0 : .30 * sin(t * .55)), 0, d); if (Math.abs(to - r.v.currentTime) > .035) r.v.currentTime = to; };

  /* ---- people ---- */
  const faces = {}, load = (id, whole = false) => { if (faces[id]) return faces[id]; const f = faces[id] = { a: null, b: null }, img = new Image(); img.onload = () => {
    const w = whole ? img.width : floor(img.width * 2 / 3), h = img.height, one = document.createElement('canvas'); one.width = w; one.height = h; const g = one.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0); const d = g.getImageData(0, 0, w, h), two = g.createImageData(w, h);
    for (let i = 0, s = 7; i < d.data.length; i += 4) { s = (s * 48271) % 2147483647; const L = d.data[i] / 255, grain = .35 + .65 * (s / 2147483647), k = clamp((L - .06) * 1.5); d.data[i] = 150 + 105 * k; d.data[i + 1] = 165 + 75 * k; d.data[i + 2] = 215 + 2 * k; d.data[i + 3] = 255 * clamp(L * 1.15 * grain); two.data[i] = two.data[i + 1] = two.data[i + 2] = 255; two.data[i + 3] = 190 * L * grain; }
    g.putImageData(d, 0, 0); const back = document.createElement('canvas'); back.width = w; back.height = h; back.getContext('2d').putImageData(two, 0, 0); f.a = one; f.b = back; f.tinted = ''; wake(); }; img.src = `img/f/${id}.webp`; return f; };
  function spirits(list, t, lit) {
    const k = .52, W = floor(innerWidth * k), H = floor((box.offsetHeight || innerHeight) * k); if (veil.width !== W || veil.height !== H) { veil.width = W; veil.height = H; } c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; c.clearRect(0, 0, W, H);
    for (const p of list) {
      const f = load(p.id); if (!f.a || p.here < .01) continue; const h = p.h * H, w = h * f.a.width / f.a.height, x = p.x * W, y = (1 - p.y) * H, N = 64, sh = f.a.height / N, top = y - h / 2, amp = .42 + .58 * p.gain, gone = 1 - p.here, m = MARKS[p.id]?.m[1] ?? 9, jaw = (q) => p.say * .032 * clamp((q - m + .008) / .02) * clamp((m + .16 - q) / .12);
      if (f.tinted !== lit) { const g = f.b.getContext('2d'); g.globalCompositeOperation = 'source-in'; g.fillStyle = lit; g.fillRect(0, 0, f.b.width, f.b.height); g.globalCompositeOperation = 'source-over'; f.tinted = lit; }
      c.globalCompositeOperation = 'source-over'; const dark = c.createRadialGradient(x, y, h * .1, x, y, h * .62); dark.addColorStop(0, `rgba(3,2,6,${.94 * p.here})`); dark.addColorStop(.52, `rgba(3,2,6,${.80 * p.here})`); dark.addColorStop(1, 'transparent'); c.fillStyle = dark; c.globalAlpha = 1; c.fillRect(x - h * .62, y - h * .62, h * 1.24, h * 1.24);
      c.globalCompositeOperation = 'lighter'; const gx = sin(t * .31 + p.seed) * h * .06, gk = 1.09 + .04 * sin(t * .43) + p.say * .05; c.globalAlpha = (.30 + p.say * .25) * p.here * p.gain; c.drawImage(f.b, x + gx - w * gk / 2, y - h * gk / 2 - h * .02, w * gk, h * gk);
      const face = (to) => { for (let i = 0; i < N; i++) { const u = i / N, br = Math.exp(-(((u - ((t * .085 + p.seed * .137) % 1) * 1.9 + .35) * 17) ** 2)), ox = (sin(u * 21 + t * .9) * .004 + br * .014 + p.turn[0] * .05 * sin(u * PI) + gone * gone * .5 * sin(i * 12.9 + t)) * h; to.globalAlpha = amp * p.here * (1 - gone * .5 * (1 + sin(i * 7.7))); const lay = (q) => Math.round(top + (q + jaw(q) - gone * .15 * q) * h), y0 = lay(u); to.drawImage(f.a, 0, i * sh, f.a.width, sh, x - w / 2 + ox, y0, w, max(1, lay((i + 1) / N) - y0)); } }; if (p.bone > .02) bone(p, x, y, w, h, t, lit, face); else face(c);
      c.fillStyle = '#ffe9d2'; for (let i = 0; i < 150; i++) { const a = (sin(i * 91.7) * 43758.5) % 1, l = (Math.abs(a) * 7 + t * (.05 + .06 * Math.abs(a))) % 1, q = i * 2.4; c.globalAlpha = p.gain * p.here * (1 - l) * (1 - l) * .8; c.fillRect(x + cos(q) * w * .36 * (1 + l * .3) + sin(l * 9 + i) * h * .02, y + sin(q) * h * .34 - l * h * .30, 1.3, 1.3); }
    }
  }
  /* the skull under a face, for a plain canvas: its picture, seen through a mask that eats the face away. The same places go as on a stronger machine */
  const h2 = (x, y) => { const v = sin(x * 127.1 + y * 311.7) * 43758.5453; return v - floor(v); }, soft = (x, y) => { const i = floor(x), j = floor(y), f = x - i, g = y - j, a = f * f * (3 - 2 * f), b = g * g * (3 - 2 * g); return (h2(i, j) * (1 - a) + h2(i + 1, j) * a) * (1 - b) + (h2(i, j + 1) * (1 - a) + h2(i + 1, j + 1) * a) * b; };
  const bare = (u, v, k, t, s) => { const q = s * 3.1, n = .62 * soft(u * 4.2 + q + .35 * sin(t * .23 + v * 11), v * 5.6 + q + t * .06) + .24 * soft(u * 9.7 + q, v * 12.9 + q) + .14 * soft(u * 26 + q, v * 34), d = .5 + ((u - .5) * cos(s * 1.7 + .6) + (v - .5) * sin(s * 1.7 + .6)) * 1.5; return (k * 1.24 - .12 - (n * .58 + d * .42)) * 7; };
  const MW = 60, MH = 80, canvas = (w, h) => { const e = document.createElement('canvas'); e.width = w; e.height = h; return e; }; let eaten = null, layer = null, glow = null;
  function bone(p, x, y, w, h, t, lit, face) {
    const m = MARKS[p.id], s = load('skull', true); if (!m || !s.a) return face(c); eaten ||= canvas(MW, MH); glow ||= canvas(MW, MH); layer ||= canvas(2, 2);
    const g = eaten.getContext('2d'), a = g.createImageData(MW, MH), r = g.createImageData(MW, MH), col = [1, 3, 5].map((i) => parseInt(lit.trim().slice(i, i + 2), 16) || 200); for (let i = 0; i < MW * MH; i++) { const b = bare((i % MW + .5) / MW, (floor(i / MW) + .5) / MH, p.bone, t, p.seed); a.data[i * 4 + 3] = 255 * clamp(b * 1.6 + .5); r.data.set([col[0], col[1] * .8, col[2] * .6, 200 * Math.exp(-((b * 2.6) ** 2))], i * 4); }
    g.putImageData(a, 0, 0); glow.getContext('2d').putImageData(r, 0, 0);
    const W = Math.ceil(w * 1.25), H = Math.ceil(h * 1.1), X = x - W / 2, Y = y - H / 2; if (layer.width < W || layer.height < H) { layer.width = W; layer.height = H; } const l = layer.getContext('2d'); l.imageSmoothingQuality = 'high';
    const wipe = (how) => { l.globalCompositeOperation = how; l.globalAlpha = 1; l.drawImage(eaten, x - w / 2 - X, y - h / 2 - Y, w, h); l.globalCompositeOperation = 'source-over'; };
    l.setTransform(1, 0, 0, 1, 0, 0); l.globalCompositeOperation = 'source-over'; l.clearRect(0, 0, layer.width, layer.height); l.translate(-X, -Y); face(l); l.setTransform(1, 0, 0, 1, 0, 0); wipe('destination-out'); c.globalAlpha = 1; c.drawImage(layer, X, Y);
    const ex = (m.er[0] - m.el[0]) * .375 / .147 * 1.04 * h, ey = (m.ch - m.el[1]) / .535, sh = ey * 1.04 * h, oy = (.5 - m.el[1] - .035 * ey) * h; l.clearRect(0, 0, layer.width, layer.height); l.globalAlpha = p.here * p.gain; l.drawImage(s.a, x - ex / 2 + p.turn[0] * .05 * h - X, y - oy - sh / 2 - Y, ex, sh); wipe('destination-in'); c.drawImage(layer, X, Y);
    c.globalAlpha = .16 * p.here * p.gain; c.drawImage(glow, x - w * .34, y - h * .40, w * .68, h * .62);
  }
  let turns = 0;
  return {
    load, draw({ a, b, x, pa, pb, t, mx, my, people, lit, still, sun, heat, plain, paint }) {
      const A = reel(a), B = b ? reel(b) : null; turns++; if (!B || still || turns % 2) wind(A, pa, t, still); if (B && (still || turns % 2 === 0)) wind(B, pb, t, still); const i = order.indexOf(b && x > .5 ? b : a); for (const n of [order[i + 1]]) if (n) reel(n);
      for (const [, r] of reels) { const o = r === A ? 1 : r === B ? x : 0; r.v.style.opacity = r.ok ? o : 0; r.v.style.zIndex = r === B ? 1 : 0; r.v.style.visibility = o ? 'visible' : 'hidden'; }
      // cut one film out of the other
      const kind = b && !plain && B.ok && x > 0 && x < 1 ? CUT[b] : null, bw = box.offsetWidth || innerWidth, bh = box.offsetHeight || innerHeight, m = min(bw, bh), cutting = kind && kind !== 'smoke' ? outline(kind, x, t, bw / 2 / m, bh / 2 / m) : null, zoom = 1.07 + (still ? 0 : .012 * sin(t * .4));
      for (const [, r] of reels) if (r.cut && !(cutting && (r === A || r === B))) { r.cut = false; r.v.style.clipPath = r.v.style.transform = ''; }
      box.style.background = cutting ? '#06040a' : '';
      if (cutting) {
        const hole = kind === 'sink', { of, L } = cutting, turn = hole ? cutting.turn : 0, z = hole ? cutting.zoom : 1, path = (k) => `path('${L.map((p) => `M${p.map(([X, Y]) => `${(bw / 2 + X * m / k).toFixed(1)} ${(bh / 2 + Y * m / k).toFixed(1)}`).join('L')}Z`).join('')}')`, k = of === 'a' ? z : 1;
        A.cut = B.cut = true; A.v.style.transform = hole ? `rotate(${turn.toFixed(1)}deg) scale(${z.toFixed(4)})` : ''; B.v.style.opacity = kind === 'iris' && of === 'a' ? 0 : 1; A.v.style.opacity = kind === 'iris' && of === 'b' ? 0 : A.ok ? 1 : 0;
        A.v.style.zIndex = of === 'a' ? 2 : 0; A.v.style.clipPath = of === 'a' ? path(k) : ''; B.v.style.clipPath = of === 'b' ? path(k) : '';
        // nothing cut out yet is not the same as nothing to cut
        if (!L.length) { (of === 'b' ? B : A).v.style.opacity = 0; (of === 'b' ? B : A).v.style.clipPath = ''; }
        // a white world is dimmed on the way out
        if (kind === 'fall') A.v.style.opacity = A.ok ? 1 - .74 * sin(PI * x) : 0;
      }
      box.style.transform = `translate3d(${(-mx * 1.6).toFixed(2)}%,${(my * 1.2).toFixed(2)}%,0) scale(${zoom.toFixed(4)})`; spirits(people, t, lit);
      if (cutting) { const s = veil.width / bw; edge(c, cutting.L, x, ([X, Y]) => [(bw / 2 + X * m * zoom - mx * .016 * bw) * s, (bh / 2 + Y * m * zoom + my * .012 * bh) * s], lit, s * 1.6, kind); }
      if (paint) { c.globalAlpha = 1; paint(c, veil.width, veil.height, lit); }
      // the visitor's own sun goes where the hand goes, even in a film
      if (sun && sun.gather > .02) { const W = veil.width, H = veil.height, x_ = (sun.hand[0] + 1) / 2 * W, y_ = (1 - sun.hand[1]) / 2 * H, col = (heat || [1, .5, .14]).map((v) => floor(255 * Math.sqrt(min(1, v)))), R = H * (.10 + .16 * sun.lit), g = c.createRadialGradient(x_, y_, 0, x_, y_, R * 2); c.globalCompositeOperation = 'lighter'; c.globalAlpha = sun.gather * (.6 + .4 * sun.lit); g.addColorStop(0, `rgb(${col.map((v) => floor(v * .45 + 140))})`); g.addColorStop(.16, `rgb(${col})`); g.addColorStop(.42, `rgba(${col},.22)`); g.addColorStop(1, 'transparent'); c.fillStyle = g; c.fillRect(x_ - R * 2, y_ - R * 2, R * 4, R * 4); for (let i = 0; i < 260; i++) { const a = i * 2.4, r = H * (.04 + .30 * ((i * .618) % 1) ** 1.6), w = a + t * .9 / (.3 + r / H * 6); c.fillStyle = `rgb(${col})`; c.globalAlpha = sun.gather * .7; c.fillRect(x_ + cos(w) * r, y_ + sin(w) * r * .6, 1.5, 1.5); } }
    },
  };
}
