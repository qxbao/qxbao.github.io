// The order of the walk. To add a world: write one file like the others, put it here,
// and give the page a <section class="scene" data-scene="its id">.
import rocken from './rocken.js';
import clockwork from './clockwork.js';
import cave from './cave.js';
import tragedy from './tragedy.js';
import sils from './sils.js';
import vacuum from './void.js';
import rope from './rope.js';
import hammer from './hammer.js';
import turin from './turin.js';
import white from './white.js';
export const SCENES = Object.fromEntries([rocken, clockwork, cave, tragedy, sils, vacuum, rope, hammer, turin, white].map((s) => [s.id, s]));
