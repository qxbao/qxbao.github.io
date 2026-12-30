// The renderer as the first page needs it: its worlds, its cuts, its grains, and everybody who appears there.
import { createEngine as create } from './engine.js';
import * as grains from './places.js';
import { createFaces as faces } from './face.js';
import { createIdol as idol } from './idol.js';
import { createRelics as relics } from './relic.js';
import { person } from './body.js';
import { CUT as cuts, cut } from './cuts.js';
import { SCENES as scenes } from '../scenes/index.js';
export const createEngine = (canvas, o) => create(canvas, { ...o, scenes, cuts, cut, grains, faces, idol, relics, person });
