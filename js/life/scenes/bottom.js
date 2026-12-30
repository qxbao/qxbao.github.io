// The bottom. One hydrogen atom, exactly as the equation has it: every grain is a place where the electron might be found, and between two looks there is nothing in between.
import { S } from '../body.js';
export default {
  id: 'bottom',
  cam(p, s) { const a = s.t * .07 + s.mx * .4, d = (s.tall ? 9.5 : 7.4) + 5 * (1 - S(0, .28, p)), x = s.tall ? 0 : -1.5, c = Math.cos(a), n = Math.sin(a); return { ro: [n * d + x * c, .9 + s.my * .8, -c * d + x * n], ta: [x * c, s.tall ? -1.5 : 0, x * n], f: 1.1, roll: 0 }; },
  look: () => ({ bloom: .9, echo: .34, expo: 1.05, warm: 0, vig: .6 }),
  knobs: (p) => [S(.34, .52, p) + S(.62, .80, p), 0, 0, 0],
  dust: { a: 51, n: 1, size: 1.7, gain: 1.25, firm: 1 },
  frag: `
vec4 scene(vec3 ro,vec3 rd,vec2 uv){vec3 col=vec3(.5,.6,.8)*.0035;col*=1.+.4*(h2(gl_FragCoord.xy+fract(uT)*91.)-.5);return vec4(col,60.);}
`,
};
