// Small drawings that run: the parts of the work that are easier seen than read, in the same grains and lines as the world behind them.

const W = 520, TAU = Math.PI * 2, { sin, cos, abs, min, max, floor, exp } = Math;
const hash = (n) => { const x = sin(n * 127.1) * 43758.5453; return x - floor(x); };

/* A sheet to draw light on, w by h in its own units. Grains and glows are added up in an array and laid down in one go when the drawing is done, since asking a
   canvas for thousands of small squares is far too slow without a graphics card. Everything on it is added light, so the order never matters. */
export const paper = { fine: 1 };                                      // how fine the sheets are: less on a machine that has to draw by hand
const inks = new Map(), drop = document.createElement('canvas').getContext('2d', { willReadFrequently: true }); drop.canvas.width = drop.canvas.height = 1;
const ink = (s) => { let v = inks.get(s); if (!v) { drop.fillStyle = s; drop.fillRect(0, 0, 1, 1); v = [...drop.getImageData(0, 0, 1, 1).data.slice(0, 3)]; if (inks.size > 600) inks.clear(); inks.set(s, v); } return v; };
export function sheet(canvas, w, h, k = 1) {
  const g = canvas.getContext('2d'), pad = document.createElement('canvas'), pg = pad.getContext('2d'); let d = 0, A = null, img = null, X = 0, Y = 0, R = 0, G = 0, B = 0, name = '', due = false;
  function lay() {
    due = false; const D = img.data;
    for (let i = 0, j = 0; i < A.length; i += 3, j += 4) { const r = A[i], v = A[i + 1], b = A[i + 2], m = r > v ? (r > b ? r : b) : v > b ? v : b; if (m < 1) { D[j + 3] = 0; continue; } const f = m > 255 ? 1 : 255 / m; D[j] = r * f; D[j + 1] = v * f; D[j + 2] = b * f; D[j + 3] = m; }
    pg.putImageData(img, 0, 0); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.drawImage(pad, 0, 0);
  }
  const c = {
    globalAlpha: 1, lineWidth: 1, strokeStyle: '#fff', get fillStyle() { return name; }, set fillStyle(s) { if (s !== name) { name = s; [R, G, B] = ink(s); } },
    beginPath() { g.beginPath(); }, closePath() { g.closePath(); }, moveTo(x, y) { g.moveTo(x, y); }, lineTo(x, y) { g.lineTo(x, y); }, quadraticCurveTo(a, b, x, y) { g.quadraticCurveTo(a, b, x, y); },
    stroke() { g.strokeStyle = c.strokeStyle; g.lineWidth = c.lineWidth; g.globalAlpha = min(1, max(0, c.globalAlpha)); g.stroke(); },
    fillRect(x, y, a, b) {
      const o = min(1, c.globalAlpha); if (!(o > .004)) return; const x0 = x * d, y0 = y * d, x1 = x0 + max(1, a * d), y1 = y0 + max(1, b * d); if (x0 < 0 || y0 < 0 || x1 >= X || y1 >= Y) return;
      for (let v = y0 | 0; v < y1; v++) { const e = (min(v + 1, y1) - max(v, y0)) * o; for (let u = x0 | 0, q = (v * X + u) * 3; u < x1; u++, q += 3) { const f = e * (min(u + 1, x1) - max(u, x0)); A[q] += R * f; A[q + 1] += G * f; A[q + 2] += B * f; } }
    },
    glow(x, y, r, col, o) {
      if (!(o > .004)) return; o = min(1, o); const [r_, g_, b_] = ink(col), cx = x * d, cy = y * d, l = r * d, u0 = max(0, floor(cx - l)), u1 = min(X, cx + l), v1 = min(Y, cy + l);
      for (let v = max(0, floor(cy - l)); v < v1; v++) for (let u = u0, q = (v * X + u) * 3; u < u1; u++, q += 3) { const s = 1 - Math.sqrt((u - cx) ** 2 + (v - cy) ** 2) / l; if (s > 0) { const f = s * s * o * (1.6 - .6 * s); A[q] += r_ * f; A[q + 1] += g_ * f; A[q + 2] += b_ * f; } }
    },
  };
  return () => {
    const n = min(min(2, devicePixelRatio || 1) * k, Math.sqrt(1.3e6 / (w * h))) * paper.fine; if (n !== d) { d = n; X = canvas.width = pad.width = max(1, Math.round(w * d)); Y = canvas.height = pad.height = max(1, Math.round(h * d)); A = new Float32Array(X * Y * 3); img = pg.createImageData(X, Y); } else A.fill(0);
    g.setTransform(d, 0, 0, d, 0, 0); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, w, h); g.globalCompositeOperation = 'lighter'; g.lineJoin = g.lineCap = 'round';
    if (!due) { due = true; queueMicrotask(lay); } return c;
  };
}

/* a line of light: a wide faint stroke under a thin bright one */
export function line(c, pts, col, w = 1.4, a = 1, shut = false) {
  c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); if (shut) c.closePath();
  c.strokeStyle = col;
  c.globalAlpha = a * .16; c.lineWidth = w * 6; c.stroke(); c.globalAlpha = a; c.lineWidth = w; c.stroke();
}
export const ring = (x, y, rx, ry = rx, n = 60, f = 0) => Array.from({ length: n }, (_, i) => { const a = i / n * TAU + f; return [x + cos(a) * rx, y + sin(a) * ry]; });
export const glow = (c, x, y, r, col, a = 1) => c.glow(x, y, r, col, a);

const PLAYS = {
  /* ---- one person, and everywhere that person has an account: the lines of one finger run on into all of them ---- */
  one: { draw(c, t) {
    const X = 260, Y = 260, TIP = (a, k) => { const s = sin(a), r = (6 + k * 7.6); return [X + cos(a) * r * .80 + sin(a * 2 + k * .5) * 1.8, Y + 6 + s * r * (s < 0 ? 1.02 : 1.18) + (s > 0 ? cos(a * 3 + k) * 2.4 : 0)]; };
    glow(c, X, Y, 170, '#2f8f9a', .20 + .05 * sin(t * 1.1));
    // the ridges, broken and joined as real ones are, with a light going round each
    for (let i = 0; i < 6400; i++) {
      const k = floor(hash(i) * 14), a = hash(i + 7) * TAU, gap = sin(a * (3 + k % 4) + k * 2.1) + .5 * sin(a * 11 + k * 5); if (gap < -.86) continue;
      const [x, y] = TIP(a, k + (hash(i + 13) - .5) * .42), run = max(0, 1 - abs(((a / TAU + t * .05 * (k % 2 ? 1 : -1) + k * .19) % 1 + 1) % 1 - .5) * 5);
      c.globalAlpha = min(1, (.20 + .8 * run) * (.5 + .5 * hash(i + 3)) * (k > 11 ? .7 : 1)); c.fillStyle = run > .6 ? '#f2fffb' : k % 5 === 3 ? '#ffc27d' : '#8fe6d6'; c.fillRect(x, y, 1.5, 1.5);
    }
    for (let i = 0; i < 120; i++) {
      const a = i / 120 * TAU, q = [184, 212, 240][i % 3], b = a + .62 + .05 * sin(t * .5 + i), S = TIP(a, 13.4), E = [X + cos(b) * q, Y + sin(b) * q], M = [X + cos(a + .16) * q * .86, Y + sin(a + .16) * q * .86], ph = (t * .16 + hash(i)) % 1, hit = max(0, 1 - abs(ph - .8) * 6), col = ['#8fe6d6', '#ffc27d', '#a9b4ff'][i % 3];
      c.strokeStyle = col; c.lineWidth = .9; c.globalAlpha = .20 + hit * .5; c.beginPath(); c.moveTo(...S); c.quadraticCurveTo(...M, ...E); c.stroke();
      if (ph < .8) for (let j = 0; j < 7; j++) { const u = max(0, ph / .8 - j * .018), v = 1 - u; c.globalAlpha = 1 - j / 7; c.fillStyle = j ? col : '#fff'; c.fillRect(v * v * S[0] + 2 * v * u * M[0] + u * u * E[0] - 1, v * v * S[1] + 2 * v * u * M[1] + u * u * E[1] - 1, 2, 2); }
      // the account: the same print, very small
      glow(c, ...E, 9 + hit * 13, col, .25 + hit * .6); c.fillStyle = col; for (let j = 0; j < 20; j++) { const w = j * 2.4, r = 1 + j * .24; c.globalAlpha = .45 + hit * .55; c.fillRect(E[0] + cos(w) * r - .5, E[1] + sin(w) * r * 1.2 - .5, 1.1, 1.1); }
    }
  } },
  /* ---- one road for both builds, from the rim down into the hole: the new one has already stopped after two minutes, the old one goes on falling ---- */
  race: { draw(c, t) {
    const X = 260, Y = 262, now = (t * 1.5) % 19, m = min(15, now), won = now >= 2, beat = won ? .75 + .25 * sin(t * 2.4) : 1;
    const R = (q) => 226 * (1 - q / 15.6) ** .86, A = (q) => -2.5 + q / 15 * TAU * 3.4, at = (q, o = 0) => { const r = R(q) + o * (4 + R(q) * .19), a = A(q); return [X + cos(a) * r, Y + sin(a) * r * .93]; };
    for (let i = 0; i < 15000; i++) {
      const q = 15 * hash(i) ** 1.25, first = q <= 2, o = (hash(i + 5) - .5) * 2, s = o * abs(o) ** .2, d = q <= m, near = d ? exp(-(m - q) * 1.6) : 0, wave = .55 + .45 * sin(q * 9 - t * 3 + o * 3), [x, y] = at(q, s);
      c.fillStyle = first ? (hash(i + 9) > .7 ? '#eafaff' : '#5fd0ff') : q < 7 ? '#c08bff' : q < 11 ? '#ff7fa8' : '#ff9a5a';
      c.globalAlpha = min(1, (first ? (d ? .95 * beat : .3) : (d ? .52 + near : .26)) * wave * (1 - abs(o) ** 3)); const z = first ? 2 : 1.5; c.fillRect(x, y, z, z);
    }
    line(c, [at(2, -1.15), at(2, 1.15)], '#fff', 2.4, 1);
    if (won) { glow(c, ...at(2), 60, '#86dcff', .75 * beat); glow(c, ...at(1), 90, '#3aa8ff', .22 * beat); }
    glow(c, ...at(m), 12 + R(m) * .12, '#fff', 1);
  } },
};
/* the planks of the ship, as the visitor changes them: old wood in embers, new in light, and the one being changed is between the two */
export function hull(input) {
  const cv = document.createElement('canvas'), W_ = 520, H = 120, N = 14; cv.setAttribute('aria-hidden', 'true'); input.before(cv); const from = sheet(cv, W_, H);
  return (t, lit) => {
    const c = from(), v = input.value / 100 * N;
    for (let j = 0; j < N; j++) {
      const w = W_ / N, sag = (x) => { const u = x / W_ * 2 - 1; return 40 + (1 - u * u) * 26; }, u = min(1, max(0, v - j)), go = u > 0 && u < 1 ? sin(u * Math.PI) : 0;
      for (let i = 0; i < 330; i++) {
        const a = hash(i + j * 401), b = hash(i * 3 + j * 97 + 5), now = hash(i + 900) < u, x0 = (j + .06 + a * .86) * w, grain = .45 + .55 * abs(sin(b * 26 + sin(a * 5 + j) * 1.6)), rim = max(exp(-b * 14), exp(-(1 - b) * 9));
        const lift = go * (now ? 1 - u : u) * (16 + 46 * hash(i + 77)) * (now ? 1 : -1), x = x0 + lift * .35 * sin(i + t), y = sag(x0) + (b - .5) * 34 + lift + sin(t * 1.1 + x0 * .02) * 2;
        c.fillStyle = now ? lit : i % 4 ? '#c46a34' : '#ffb27a'; c.globalAlpha = (now ? .95 : .62) * (grain * .6 + rim * .7) * (1 - abs(lift) / 74); c.fillRect(x, y, 1.6, 1.6);
      }
    }
    const x = 15 + input.value / 100 * (W_ - 30); glow(c, x, 60, 52, lit, .55);
  };
}


export function play(canvas) {
  const k = PLAYS[canvas.dataset.play], from = sheet(canvas, W, W);
  return { canvas, draw(t) { k.draw(from(), t); } };
}
