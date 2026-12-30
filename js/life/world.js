// The renderer as the second page needs it: nobody appears in person here, so it carries no faces and no bones.
// To add a world: write one file in scenes/, put it here, give it a way in (cuts.js) and its grains (grains.js).
import { createEngine as create } from '../gl/engine.js';
import * as grains from './grains.js';
import { CUT as cuts, cut } from './cuts.js';
import scratch from './scenes/scratch.js';
import dead from './scenes/dead.js';
import hunt from './scenes/hunt.js';
import colour from './scenes/colour.js';
import nerve from './scenes/nerve.js';
import blood from './scenes/blood.js';
import mito from './scenes/mito.js';
import gate from './scenes/gate.js';
import copy from './scenes/copy.js';
import build from './scenes/build.js';
import fold from './scenes/fold.js';
import chaos from './scenes/chaos.js';
import bottom from './scenes/bottom.js';
import self from './scenes/self.js';
import virus from './scenes/virus.js';
import herd from './scenes/herd.js';
import breed from './scenes/breed.js';
import rules from './scenes/rules.js';
import net from './scenes/net.js';
import mend from './scenes/mend.js';
import beat from './scenes/beat.js';
import hand from './scenes/hand.js';
const scenes = Object.fromEntries([scratch, dead, nerve, blood, hunt, mito, colour, gate, copy, build, fold, chaos, bottom, self, virus, herd, breed, rules, net, mend, beat, hand].map((s) => [s.id, s]));
export const createEngine = (canvas, o) => create(canvas, { ...o, scenes, cuts, cut, grains });
