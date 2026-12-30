// A patch of ground, a few tens of thousands of places. Somebody lives there or not, and can take so much of the drug. A child is like its parent, except once in a while.
import { GW, GH, PLATE, SIZE } from './scenes/breed.js';
const N = GW * GH, LAST = 5, R = Math.random;
export function createBreed({ S, sound, on }) {
  const o = S.breed = { pour: 0, dose: 0 }, live = new Uint8Array(N), can = new Uint8Array(N), drug = new Float32Array(N), kin = new Float32Array(N), out = new Uint8Array(N * 4); let dose = 0, playing = false, share = 0, wait = 0, tick = 0, fell = false, done = false;
  const seed = () => { live.fill(0); can.fill(0); drug.fill(0); for (let k = 0; k < 46; k++) { const x = R() * GW | 0, y = R() * GH | 0, h = R(), r = 3 + R() * 7; for (let j = -10; j <= 10; j++) for (let i = -10; i <= 10; i++) { const X = x + i, Y = y + j; if (X < 0 || Y < 0 || X >= GW || Y >= GH || i * i + j * j > r * r) continue; const a = X + Y * GW; live[a] = 255; kin[a] = h; } } }; seed();
  function grow(speed) { const n = N * speed | 0; for (let k = 0; k < n; k++) { const a = R() * N | 0; if (!live[a]) continue; if (drug[a] > can[a] + .05) { if (R() < .5) live[a] = 0; continue; } const d = R() * 8 | 0, x = a % GW + [1, -1, 0, 0, 1, 1, -1, -1][d], y = (a / GW | 0) + [0, 0, 1, -1, 1, -1, 1, -1][d]; if (x < 0 || y < 0 || x >= GW || y >= GH) continue; const b = x + y * GW; if (live[b]) continue; const c = R() < .0007 && can[a] < LAST ? can[a] + 1 : can[a]; if (drug[b] > c + .05) continue; live[b] = 255; can[b] = c; kin[b] = c !== can[a] ? R() : Math.min(1, Math.max(0, kin[a] + (R() - .5) * .012)); } }
  function spill(x, y) { dose++; const cx = (x / SIZE[0] + .5) * GW, cy = (y / SIZE[1] + .5) * GH, r = 74; let few = 0;
      for (let k = 0; k < 4000 && few < 9; k++) { const a = R() * N | 0, dx = a % GW - cx, dy = (a / GW | 0) - cy; if (live[a] && dx * dx + dy * dy < r * r * .8) { can[a] = Math.max(can[a], dose); kin[a] = R(); few++; } }
      for (let a = 0; a < N; a++) { const dx = a % GW - cx, dy = (a / GW | 0) - cy, d = Math.sqrt(dx * dx + dy * dy); if (d < r + 9 * Math.sin(Math.atan2(dy, dx) * 5 + dose)) drug[a] = dose; }
      o.pour = 1; }
  return {
    get playing() { return playing; }, get share() { return share; }, get dose() { return dose; }, get ready() { return playing && wait === dose && dose < LAST && share > .62; },
    start() { playing = true; done = false; dose = 0; seed(); wait = 0; }, rest() { playing = false; },
    pour(x, y) { // every pour is stronger than the last. somewhere there are always a few that can take it already, and nobody made them so
      if (!playing || wait !== dose || dose >= LAST || share < .5 || done) return false; spill(x, y); fell = true; sound('pour'); on.pour(dose); return true; },
    step(dt) { if (!dt) return; const w = S.on === 'breed' && !playing && !done ? S.walk : -1; if (w >= 0) { if (w < .06 && dose) { dose = wait = 0; seed(); } if (wait === dose && share > .5 && dose < (w > .68 ? 2 : w > .30 ? 1 : 0)) spill(S.tall ? 0 : dose ? 3.2 : .6, dose ? -.6 : .8); if (wait !== dose && share > .93) { wait = dose; drug.fill(0); } }
      tick += dt; o.pour = Math.max(0, o.pour - dt * .7); o.dose += (dose / LAST - o.dose) * Math.min(1, dt * 3); grow(Math.min(1.5, dt * (playing ? 16 : 7)));
      let n = 0; for (let a = 0; a < N; a++) { if (live[a]) n++; const i = a * 4; out[i] += (live[a] - out[i]) * .3; out[i + 1] += (can[a] * 51 - out[i + 1]) * .35; out[i + 2] += (drug[a] * 51 * (drug[a] ? 1 : 1) + (drug[a] ? 40 : 0) - out[i + 2]) * .12; out[i + 3] = kin[a] * 255; } share = n / N; PLATE.put(out);
      if (fell && share < .75) fell = false; if (playing && dose && !fell && share > .88) { if (dose >= LAST && !done) { done = true; playing = false; drug.fill(0); on.done(); } else if (wait !== dose) { wait = dose; for (let a = 0; a < N; a++) drug[a] = 0; on.back(dose); } }
      if (!playing && !done && share > .97 && w < .2) seed(); },
  };
}
