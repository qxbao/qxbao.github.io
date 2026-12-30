// Molecules with one end that likes water and one that does not, shaken by the warmth. Nothing else is said to them. Three beads each, in a thin slice of water;
// only the tails attract each other, and only when close (after Cooke, Kremer and Deserno, 2005). That is enough for a membrane.
export const N = 210, BOX = [60, 34];
export function createFilm(seed = Math.random, set = {}) {
  const n = N * 3, x = new Float32Array(n), y = new Float32Array(n), fx = new Float32Array(n), fy = new Float32Array(n), [W, H] = BOX, list = new Int32Array(n * 40), out = new Float32Array(N * 4), ox = new Float32Array(n), oy = new Float32Array(n);
  const DT = .009, KT = set.kt || .42, WC = set.wc || 1.6, RC = 1.1225, noise = Math.sqrt(2 * KT * DT), far = (RC + WC + .7) ** 2, G = new Float32Array(8192); let push = null, m = 0, old = 1e9, r_ = 0;
  for (let i = 0; i < G.length; i++) G[i] = Math.sqrt(-2 * Math.log(seed() + 1e-9)) * Math.cos(6.28318 * seed());
  function scatter() { for (let i = 0; i < N; i++) { const a = seed() * 6.28318, X = seed() * W, Y = seed() * H; for (let k = 0; k < 3; k++) { x[i * 3 + k] = X + Math.cos(a) * k * .95; y[i * 3 + k] = Y + Math.sin(a) * k * .95; } } old = 1e9; }
  // who is near enough to matter: asked again only once somebody has moved
  function near() { m = 0; for (let i = 0; i < n; i++) { ox[i] = x[i]; oy[i] = y[i]; const e = (i / 3 | 0) * 3 + 3; for (let j = e; j < n; j++) { let dy = y[i] - y[j]; dy -= H * Math.round(dy / H); if (dy > 3.5 || dy < -3.5) continue; let dx = x[i] - x[j]; dx -= W * Math.round(dx / W); if (dx * dx + dy * dy < far && m < list.length - 2) { list[m++] = i; list[m++] = j; } } } old = 0; }
  const bond = (a, b, k, L) => { const dx = x[b] - x[a], dy = y[b] - y[a], r = Math.sqrt(dx * dx + dy * dy) + 1e-6, f = k * (r - L) / r; fx[a] += f * dx; fy[a] += f * dy; fx[b] -= f * dx; fy[b] -= f * dy; };
  function step() {
    if (old++ > 9) { let q = 0; for (let i = 0; i < n; i++) q = Math.max(q, (x[i] - ox[i]) ** 2 + (y[i] - oy[i]) ** 2); if (q > .1 || old > 900) near(); else old = 0; }
    fx.fill(0); fy.fill(0);
    for (let k = 0; k < m; k += 2) { const i = list[k], j = list[k + 1]; let dx = x[i] - x[j], dy = y[i] - y[j]; if (dx > 30 || dx < -30) dx -= W * Math.round(dx / W); if (dy > 17 || dy < -17) dy -= H * Math.round(dy / H); const r2 = dx * dx + dy * dy; if (r2 > 7.45) continue; const h = i % 3 === 0 || j % 3 === 0, b2 = h ? .9025 : 1; let f = 0;
      if (r2 < 1.26 * b2) { const v = r2 < .5 ? .5 : r2, q = b2 / v, s = q * q * q; f = 24 * (2 * s * s - s) / v; if (f > 60) f = 60; } else if (!h) { const r = Math.sqrt(r2), u = (r - RC) / WC; if (u < 1) f = -(Math.PI / 2 / WC) * Math.sin(Math.PI * u) / r; } else continue;
      dx *= f; dy *= f; fx[i] += dx; fy[i] += dy; fx[j] -= dx; fy[j] -= dy; }
    for (let i = 0; i < n; i += 3) { bond(i, i + 1, 60, .95); bond(i + 1, i + 2, 60, .95); bond(i, i + 2, 12, 3.2); }
    if (push) for (let i = 0; i < n; i++) { let dx = x[i] - push[0], dy = y[i] - push[1]; dx -= W * Math.round(dx / W); dy -= H * Math.round(dy / H); const r2 = dx * dx + dy * dy; if (r2 < 30) { const q = Math.exp(-r2 / 7) * push[2] * 9; fx[i] += dx * q; fy[i] += dy * q; } }
    r_ = seed() * 8192 | 0; for (let i = 0; i < n; i++) { const a = fx[i] * DT, b = fy[i] * DT; x[i] += (a > .12 ? .12 : a < -.12 ? -.12 : a) + noise * G[(r_ + i * 5) & 8191]; y[i] += (b > .12 ? .12 : b < -.12 ? -.12 : b) + noise * G[(r_ + i * 5 + 2777) & 8191]; }
  }
  scatter();
  return { step, scatter, x, y, begin(a) { for (let i = 0; i < n; i++) { x[i] = a[i * 2] / 100; y[i] = a[i * 2 + 1] / 100; } old = 1e9; }, touch(p) { push = p; }, get at() { for (let i = 0; i < N; i++) { const a = i * 3, X = ((x[a + 1] % W) + W) % W, Y = ((y[a + 1] % H) + H) % H; out[i * 4] = X + x[a] - x[a + 1] - W / 2; out[i * 4 + 1] = Y + y[a] - y[a + 1] - H / 2; out[i * 4 + 2] = X + x[a + 2] - x[a + 1] - W / 2; out[i * 4 + 3] = Y + y[a + 2] - y[a + 1] - H / 2; } return out; } };
}
