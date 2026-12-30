// Water, as it is at the temperature of a body: 216 molecules, worked out for this page from the forces between them (img/b/water.body), one picosecond, slowed a million million times.
import { points, S } from '../body.js';
export default {
  id: 'chaos', load: async (gl) => ({ uPts: await points(gl, 'water.body', 648, 3, 1200) }),
  cam(p, s) { const z = 22 * p + s.t * .18; return { ro: [.6 * Math.sin(s.t * .07) + s.mx * .5, .5 * Math.cos(s.t * .06) + s.my * .4, z], ta: [.6 * Math.sin(s.t * .05) + s.mx * 1.2, s.my * .9, z + 4], f: s.tall ? .66 : .82, roll: .3 * p + s.t * .008 }; },
  look: (p) => ({ bloom: .8, echo: .16, expo: 1.04, warm: 0, vig: .56 }),
  knobs: (p) => [13 - 6 * S(.7, 1, p), 0, 0, 0],
  dust: { a: 50, n: 1, size: 5.2, gain: 1.1, firm: 1 },
  frag: `
vec4 scene(vec3 ro,vec3 rd,vec2 uv){float a=n2(uv*2.+uT*.2),b=n2(uv*5.-uT*.3+a*2.);vec3 col=vec3(.6,.72,.9)*a*b*b*.05;col*=1.+.08*(h2(gl_FragCoord.xy+fract(uT)*91.)-.5);return vec4(col,60.);}
`,
};
