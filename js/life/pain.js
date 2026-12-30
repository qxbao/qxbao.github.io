// Pain is counted, not carried. An ending that is touched sends a spark; a spark reaches the bottom and is added up; what is added up leaks away.
import { FIRES } from './scenes/nerve.js';
import { ENDS } from './ends.js';
const RUN = 5.2, FULL = 1;
export function createPain({ S, sound, on }) {
  const o = S.pain = { level: 0, hurt: 0, near: new Float32Array(24), fires: new Float32Array(FIRES * 4) }, live = []; let playing = false, told = 0, count = 0, idle = 0, auto = 0, done = false;
  function fire(i) { const e = ENDS[i]; if (!e || live.some((f) => f.i === i && f.gone < .45)) return false; if (live.length >= FIRES) live.shift(); live.push({ i, tree: e[0], from: e[4], gone: 0, in: false }); if (playing || Math.random() < .3) sound('spark'); idle = 0; return true; }
  const go = () => (S.on === 'nerve' && !playing ? Math.max(0, S.walk) : 0);
  return {
    get playing() { return playing; }, get level() { return o.level; }, fire, ends: ENDS,
    start() { playing = true; done = false; told = count = 0; o.level = 0; live.length = 0; }, rest() { playing = false; auto = 0; }, help() { auto = 7; },
    step(dt) {
      if (!dt) return; idle += dt; o.hurt = Math.max(0, o.hurt - dt * .8);
      if (auto > 0) { auto -= dt; if (Math.random() < dt * 7) fire(Math.random() * ENDS.length | 0); } else if (!playing && Math.random() < dt * (1.2 + 11 * Math.min(1, go() * 3))) fire(Math.random() * ENDS.length | 0);
      o.fires.fill(0); live.forEach((f, k) => { f.gone += dt * RUN; const left = f.from - f.gone; o.fires.set([f.tree, left, Math.max(0, 1 - Math.max(0, -left) / 1.2), f.from], k * 4);
        if (left < 0 && !f.in) { f.in = true; count++; if (go()) o.level = Math.min(.8, o.level + .05); if (playing && !done) { o.level = Math.min(1.1, o.level + .155); if (count === 1) on.first(); else if (o.level > .5 && told < 1) { told = 1; on.half(); } if (o.level >= FULL) { done = true; o.hurt = 1; sound('hurt'); on.done(); setTimeout(() => { playing = false; }, 400); } } } });
      for (let k = live.length - 1; k >= 0; k--) if (live[k].gone > live[k].from + 1.2) live.splice(k, 1);
      if (!done) o.level = Math.max(0, o.level - dt * (.06 + .16 * o.level)); else o.level = Math.max(0, o.level - dt * .12);
    },
  };
}
