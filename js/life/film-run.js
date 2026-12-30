// The membrane is worked out beside the page, so that the page never waits for it.
import { createFilm } from './film.js';
import start from './film-start.js';
const film = createFilm(); film.begin(start); postMessage(film.at.slice()); let on = false, fast = 1; onmessage = ({ data: d }) => { if (d.scatter) film.scatter(); if ('push' in d) film.touch(d.push); if ('on' in d && d.on !== on) { on = d.on; if (on) run(); } if (d.fast) fast = d.fast; };
function run() { if (!on) return; const t = performance.now(); while (performance.now() - t < 11 * fast) for (let i = 0; i < 4; i++) film.step(); postMessage(film.at.slice()); setTimeout(run, 5); }
