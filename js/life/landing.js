// Something that does nothing at all until its feet are on the right wall. Then everything happens to it at once, and it is still not doing anything itself.
export function createLanding({ S, sound, on }) {
  const o = S.virus = { pose: new Float32Array(40), pour: 0, burst: 0, hit: 0 }, FEET = 2.85; let x = 0, y = 4.7, tilt = .3, yaw = 0, land = 0, punch = 0, t = 0, phase = 'loose', playing = false, k = 0; const ease = (v) => v * v * (3 - 2 * v);
  const loose = () => { phase = 'loose'; o.burst = o.hit = 0; t = 0; }; let still = 0;
  return {
    get playing() { return playing; }, get busy() { return playing || (phase !== 'loose' && phase !== 'over'); }, get phase() { return phase; },
    start() { loose(); playing = true; x = 0; }, rest() { playing = false; loose(); }, help() { still = 1; },
    step(dt, hand) { if (!dt) return; k += dt; t += dt; yaw += dt * .16 * (1 - land); o.hit = Math.max(0, o.hit - dt * 1.4);
      const w = S.on === 'virus' && !playing ? S.walk : -1, s = (a, b) => ease(Math.min(1, Math.max(0, (w - a) / (b - a)))), q = 1 - Math.exp(-dt * 6); if (phase === 'loose') { const m = w < 0 ? 0 : 1; land += (m * s(.26, .40) - land) * q; punch += (m * s(.44, .50) - punch) * q; o.pour += (m * s(.50, .94) - o.pour) * q; }
      if (phase === 'loose' && w > .1) { x += (.5 * Math.sin(k * .3) * (1 - land) - x) * q; y += (FEET + 2.6 * (1 - s(.08, .34)) + .3 * Math.sin(k * .6) * (1 - land) - y) * q * .6; tilt += (.24 * Math.sin(k * .37) * (1 - land) - tilt) * q; }
      else if (phase === 'loose') { if (playing && t > 9) still = 1; const to = playing && (hand || still) ? (still ? [0, 0] : [Math.max(-7, Math.min(7, hand[0])), Math.max(FEET, Math.min(10, hand[1] - 9))]) : [1.1 * Math.sin(k * .31) + .5 * Math.sin(k * .83), 4.7 + .7 * Math.sin(k * .43)], f = 1 - Math.exp(-dt * (playing && (hand || still) ? 2.6 : .8)), vx = (to[0] - x) * f; x += vx + (Math.random() - .5) * dt * 1.6; y += (to[1] - y) * f + (Math.random() - .5) * dt * 1.6;
        tilt += ((.30 * Math.sin(k * .37) + .12 * Math.sin(k * 1.1)) * Math.min(1, (y - FEET) / 3) - Math.max(-.3, Math.min(.3, vx / dt * .03)) - tilt) * Math.min(1, dt * 2); if (playing && t > 1.1 && y < FEET + .9) { phase = 'land'; t = 0; still = 0; on.land(); sound('crawl'); } }
      else if (phase === 'land') { land = Math.min(1, t / .9); const f = 1 - Math.exp(-dt * 7); y += (FEET - y) * f; tilt += (0 - tilt) * f; if (t > 1.7) { phase = 'fire'; t = 0; o.hit = 1; sound('split'); sound('tear'); } }
      else if (phase === 'fire') { punch = Math.min(1, t / .28); if (t > .7) { phase = 'pour'; t = 0; on.pour(); sound('pour'); } }
      else if (phase === 'pour') { o.pour = Math.min(1, t / 4.2); if (t > 6.6) { phase = 'burst'; t = 0; o.hit = 1; on.burst(); sound('scatter'); } }
      else if (phase === 'burst') { o.burst = Math.min(1, t / 6); if (t > 4.2 && playing) { playing = false; on.done(); } if (t > 6) phase = 'over'; }
      const c = ease(punch), sink = y; o.pose.set([x, sink - x * x * .006 * land, tilt, yaw, c, o.pour, ease(land), o.burst], 0); },
  };
}
