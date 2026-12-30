// The order of the walk. To add a world: write one file like the others, put it here,
// and give the page a <section class="scene" data-scene="its id">.
import rocken from './rocken.js';
import clockwork from './clockwork.js';
import cave from './cave.js';
import tragedy from './tragedy.js';
import sils from './sils.js';
import god from './god.js';
import vacuum from './void.js';
import rope from './rope.js';
import absurd from './absurd.js';
import abyss from './abyss.js';
import hammer from './hammer.js';
import turin from './turin.js';
import white from './white.js';
import night from './night.js';
import dusk from './dusk.js';
import deep from './depths.js';
import lethe from './lethe.js';
import { walked } from './walks.js';
export const SCENES = Object.fromEntries([rocken, clockwork, dusk.doubt, cave, tragedy, night.shadow, sils, god, vacuum, deep.shards, dusk.others, rope, ...absurd.slice(0, 3), night.snake, ...absurd.slice(3), deep.sums, dusk.dream, abyss, deep.veil, hammer, deep.village, night.trial, dusk.stone, deep.desk, turin, night.letters, white, night.why, deep.unborn, night.demon, lethe].map((s) => [s.id, walked(s)]));
