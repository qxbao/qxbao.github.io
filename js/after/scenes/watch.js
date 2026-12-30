// A pocket watch, and inside it the part that says tick: a balance, its spring, the fork and the wheel that is let go one tooth at a time. It moves only if somebody winds it (js/after/digs.js).
import { S } from '../../life/body.js';
import { find, EARTH } from '../finds.js';
const rest = [0, 0, 0, 0];
export default {
  id: 'watch', load: (gl) => find(gl, 'watch', 'beat'), quiet: 1,
  cam(p, s) { const i = s.watch?.in || 0, d = (s.tall ? 3.5 : 2.6) + 1.2 * (1 - S(0, .22, p)) - (s.tall ? .9 : .62) * i - .4 * S(.88, 1, p), a = .16 * Math.sin(s.t * .13) + s.mx * .3, b = .16 + .08 * Math.sin(s.t * .1) + s.my * .2, x = s.tall ? 0 : -.56 + .06 * i, y = s.tall ? -.40 : .05 - .05 * i, c = Math.cos(a), n = Math.sin(a); return { ro: [n * d + x * c, y + b * d * .6, -c * d + x * n], ta: [x * c, y, x * n], f: 1.15, roll: 0 }; },
  look: () => ({ bloom: 1.15, echo: .16, expo: 1.15, warm: 0, vig: .5 }),
  knobs: (p, s) => [s.watch?.believed || 0, 1 - S(.02, .24, p), S(.12, .36, p), s.watch?.in || 0], more: (s) => ({ uGear: s.watch?.gear || rest, uTime: s.watch?.time || rest }),
  dust: { a: 65, n: 1, size: 1.05, gain: .9, firm: 1 },
  frag: `${EARTH}
vec4 scene(vec3 ro,vec3 rd,vec2 uv){vec3 c=earth(ro,rd,uv,mix(vec3(.55,.62,.75),vec3(1.,.66,.22),uK.x),vec2(uRes.x>uRes.y?.2:0.,uRes.x>uRes.y?0.:.14));return vec4(c*(1.-.45*uK.w),60.);}
`,
};
