// Ravens going home in the evening. Each looks only at its nearest neighbours: not too close, the same way, not alone. When something falls they all go up at once.
const N = 62, h1 = (n) => { const x = Math.sin(n) * 43758.5453; return x - Math.floor(x); }, clamp = (x, a, b) => Math.min(b, Math.max(a, x));
let c0 = [8, 6.5, 4]; const heart = (t) => [c0[0] + 7 * Math.sin(t * .16), c0[1] + 1.4 * Math.sin(t * .23), c0[2] + 4.5 * Math.cos(t * .16)];
const B = Array.from({ length: N }, (_, i) => { const c = heart(0); return { x: c[0] + (h1(i * 1.7) - .5) * 14, y: c[1] + (h1(i * 2.9) - .5) * 5, z: c[2] + (h1(i * 4.3) - .5) * 9, u: 2.4, v: 0, w: -.6, lean: 0, ph: h1(i * 7.7), go: 1, big: .62 + .30 * h1(i * 5.1), rate: 2.5 + 1.1 * h1(i * 3.7), rest: h1(i * 9.3) * 5 }; });
let last = null;
function step(dt, t, fright) {
  const c = heart(t);
  for (let i = 0; i < N; i++) {
    const b = B[i]; let ax = 0, ay = 0, az = 0, n = 0, mx = 0, my = 0, mz = 0, U = 0, V = 0, W = 0;
    for (let j = 0; j < N; j++) { if (j === i) continue; const o = B[j], x = o.x - b.x, y = o.y - b.y, z = o.z - b.z, d = x * x + y * y + z * z; if (d > 12) continue; n++; mx += x; my += y; mz += z; U += o.u; V += o.v; W += o.w; if (d < 2.4) { const f = (2.4 - d) * 2.4 / (Math.sqrt(d) + .1); ax -= x * f; ay -= y * f; az -= z * f; } }
    if (n) { ax += mx / n * .35 + (U / n - b.u) * .7; ay += my / n * .30 + (V / n - b.v) * .7; az += mz / n * .35 + (W / n - b.w) * .7; }
    ax += (c[0] - b.x) * .16; ay += (c[1] - b.y) * .22; az += (c[2] - b.z) * .16;
    for (const f of fright) { const x = b.x - f[0], y = b.y - f[1], z = b.z - f[2], d = Math.hypot(x, y, z) || 1, k = 26 * Math.exp(-d * .16) * f[3]; ax += x / d * k; ay += (y / d * .5 + .5) * k; az += z / d * k; }
    if (b.y < 2.2) ay += (2.2 - b.y) * 5;
    b.u += ax * dt; b.v += ay * dt; b.w += az * dt; const s = Math.hypot(b.u, b.v, b.w), k = clamp(s, 2.0, 4.6) / s; b.u *= k; b.v = clamp(b.v * k, -1.5, 2.2); b.w *= k; b.x += b.u * dt; b.y += b.v * dt; b.z += b.w * dt;
    // into the turn, as far as the turn is tight
    const side = (ax * b.w - az * b.u) / (Math.hypot(b.u, b.w) || 1); b.lean += (clamp(side * .22, -1, 1) - b.lean) * Math.min(1, dt * 3);
    // beats when it climbs or hurries, otherwise some beats and then a glide with the wings held out
    const hold = b.v < .5 && s < 4 && (t + b.rest) % 5 > 3.1, was = b.ph; if (!(hold && b.still)) { b.ph += dt * b.rate * (b.v > .7 ? 1.25 : 1); b.still = hold && was % 1 < .26 && b.ph % 1 >= .26; } else b.still = hold;
  }
}
export function flock(t, fright, by) {
  c0 = by;
  if (last === null) { for (let i = 0; i < 90; i++) step(.05, t - 4.5 + i * .05, []); last = t; }
  let d = clamp(t - last, 0, .12); last = t; while (d > 1e-4) { const q = Math.min(d, .034); step(q, t, fright); d -= q; } return B;
}
