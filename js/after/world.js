// The renderer as the third page needs it.
// To add a world: write one file in scenes/, put it here, give it a way in (cuts.js) and its grains (grains.js).
import { createEngine as create } from '../gl/engine.js';
import * as grains from './grains.js';
import { person } from '../gl/body.js';
import { createSolids } from '../gl/solid.js';
import { CUT as cuts, cut } from './cuts.js';
import { night, scan } from './scenes/city.js';
import wood from './scenes/wood.js';
import fall from './scenes/fall.js';
import water from './scenes/water.js';
import hen from './scenes/hen.js';
import watch from './scenes/watch.js';
import gems from './scenes/gems.js';
import key from './scenes/key.js';
import toy from './scenes/toy.js';
import letter from './scenes/letter.js';
import music from './scenes/music.js';
import statue from './scenes/statue.js';
import server from './scenes/server.js';
import graves from './scenes/graves.js';
import vault from './scenes/vault.js';
import cave from './scenes/cave.js';
import voyager from './scenes/voyager.js';
import verdict from './scenes/verdict.js';
import reel from './scenes/reel.js';
import phone from './scenes/phone.js';
const scenes = Object.fromEntries([night, water, wood, fall, scan, gems, hen, watch, phone, key, toy, letter, music, statue, server, graves, vault, cave, voyager, verdict, reel].map((s) => [s.id, grains.learn(s)]));
export const createEngine = (canvas, o) => create(canvas, { ...o, scenes, cuts, cut, grains, person, solids: createSolids });
