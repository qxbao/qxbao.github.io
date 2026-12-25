// Sky and petals together, with their own clock. The page runs it as the last
// step of its own frame; on touch screens a worker runs it instead.
import { createSky } from './sky.js';
import { createPetals } from './petals.js';

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (v) => v * v * (3 - 2 * v);

export function createScene(skyCanvas, petalCanvas, makeCanvas, next = (f) => requestAnimationFrame(f)) {
  let dirty = true;
  const sky = createSky(skyCanvas, () => { dirty = true; wake(); });
  const petals = createPetals(petalCanvas, makeCanvas);
  let refit = false, m = null, y = 0, still = false, hidden = false, running = false, flow = 1;
  let last = 0, lastY = 0, clock = 6, skyAt = 0, rise = 0, quality = 1, beat = 99, late = 0, seen = 0;
  const ptr = { x: -999, y: -999, vx: 0, vy: 0, nx: .5, ny: .5 }, eased = { x: .5, y: .5 };

  function fitSky() {
    const cap = (m.vw < 760 ? 900000 : 2300000) * quality;
    const k = Math.min(m.dpr, 1.5, Math.sqrt(cap / (m.vw * m.vh)));
    skyCanvas.width = Math.round(m.vw * k);
    skyCanvas.height = Math.round(m.vh * k);
    dirty = true;
  }

  // Learn the screen's own rhythm, then give up sharpness of the sky before smoothness of the page.
  function pace(gap) {
    // the first seconds, while the page itself is still loading, say nothing about the screen
    if (gap > 60 || clock < 9.5) return;
    if (seen < 40) { seen++; beat = Math.min(beat, Math.max(gap, 5)); return; }
    late = late * .97 + (gap > Math.max(beat * 1.6, 12) ? .03 : 0);
    if (late > .35 && quality > .3) { quality *= .65; late = 0; fitSky(); }
  }

  function frame(now) {
    if (hidden || !m || (still && !dirty)) { running = false; return; }
    next(frame);
    const gap = now - last, dt = clamp(gap / 1000, .001, .05), dy = y - lastY;
    last = now; lastY = y;
    if (!still) { clock += dt * flow; if (flow > 0) pace(gap); }
    const k = 1 - Math.exp(-dt * 3.4);
    eased.x = still ? .5 : eased.x + (ptr.nx - eased.x) * k;
    eased.y = still ? .5 : eased.y + (ptr.ny - eased.y) * k;
    rise = still ? 1 : Math.min(1, rise + dt / 2.6);

    // the reel covers the whole screen for a while: nothing behind it needs drawing
    if (m.pinned && y > m.clvTop && y < m.clvTop + m.clvH - m.vh && !dirty) return;

    const s = y / m.vh, hero = ease(1 - clamp((s - .15) / .75));
    const dawn = ease(clamp((y + m.vh - m.dawnTop - m.vh * .25) / Math.min(m.dawnH, m.vh * 1.05)));
    // with neither moon nor sun in view and no scrolling, the stars need only half the frames
    const calm = hero < .01 && dawn < .01 && !dy;
    if (sky && (dirty || !calm || now - skyAt > 30)) {
      skyAt = now;
      sky.draw({ t: clock, mx: eased.x, my: eased.y, p: y / m.pageH, hero, dawn, moonX: m.moon.x, moonY: m.moon.y - (1 - rise) ** 3 * .42 + s * .55, moonR: m.moon.r });
    }
    if (!still) petals.step(dt * flow, dy, ptr);
    if (!still || dirty) petals.draw();
    const drag = Math.exp(-dt * 9);
    ptr.vx *= drag; ptr.vy *= drag;
    dirty = false;
  }
  function wake() {
    if (running || hidden || !m) return;
    running = true;
    next((now) => { last = now - 16; lastY = y; frame(now); });
  }

  return {
    set(msg) {
      if (msg.y !== undefined) { y = msg.y; if (still) dirty = true; }
      if (msg.ptr) Object.assign(ptr, msg.ptr);
      if (msg.burst) petals.burst(msg.burst[0], msg.burst[1]);
      if (msg.still !== undefined) { refit = true; still = msg.still; dirty = true; }
      if (msg.flow) flow = msg.flow;
      if (msg.hidden !== undefined) hidden = msg.hidden;
      if (msg.size) {
        const old = m;
        m = msg.size;
        if (msg.y === undefined) lastY = y;
        if (refit || !old || old.vw !== m.vw || old.vh !== m.vh) {
          refit = false;
          petals.resize(m.vw, m.vh, Math.min(m.dpr, 1.5), still ? 0 : m.vw < 760 ? 16 : 34);
          fitSky();
        }
        dirty = true;
      }
      wake();
    },
  };
}
