// The renderer as the second page needs it: nobody appears in person here, so it carries no faces and no bones.
// To add a world: write one file in scenes/, put it here, give it a way in (cuts.js) and its grains (grains.js).
import { createEngine as create } from '../gl/engine.js';
import * as grains from './grains.js';
import { CUT as cuts, cut } from './cuts.js';
import scratch from './scenes/scratch.js';
import dead from './scenes/dead.js';
import hunt from './scenes/hunt.js';
import colour from './scenes/colour.js';
const scenes = Object.fromEntries([scratch, dead, hunt, colour].map((s) => [s.id, s]));
export const createEngine = (canvas, o) => create(canvas, { ...o, scenes, cuts, cut, grains });
