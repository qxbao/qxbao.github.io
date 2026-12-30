// The renderer as the third page needs it.
// To add a world: write one file in scenes/, put it here, give it a way in (cuts.js) and its grains (grains.js).
import { createEngine as create } from '../gl/engine.js';
import * as grains from './grains.js';
import { person } from '../gl/body.js';
import { CUT as cuts, cut } from './cuts.js';
import { night, water, wood, fall, scan } from './scenes/city.js';
import hen from './scenes/hen.js';
import watch from './scenes/watch.js';
import phone from './scenes/phone.js';
const scenes = Object.fromEntries([night, water, wood, fall, scan, hen, watch, phone].map((s) => [s.id, s]));
export const createEngine = (canvas, o) => create(canvas, { ...o, scenes, cuts, cut, grains, person });
