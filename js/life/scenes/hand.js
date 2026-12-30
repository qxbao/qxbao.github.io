// The same hand, over the same lamp, and we leave it the way we came. The scratch is not there any more.
import scratch from './scratch.js';
import { S } from '../body.js';
const whole = (s) => ({ ...s, cut: { at: [.1, 0], k: 0 } }), back = (p) => .60 * (1 - S(0, .55, p));
export default { ...scratch, id: 'hand', cam: (p, s) => scratch.cam(back(p), whole(s)), look: (p, s) => scratch.look(back(p), s), knobs: (p, s) => scratch.knobs(back(p), whole(s)), sheet: { ...scratch.sheet, feed: () => ({ feed: new Float32Array(32) }) } };
