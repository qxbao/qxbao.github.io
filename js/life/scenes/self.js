// The first thing on the way back up that looks as if somebody had meant it. Nobody did: js/life/film.js only shakes the molecules, and the ends that dislike water hide behind each other.
import { slate, S } from '../body.js';
export const LIPIDS = slate(210, 1);
export default {
  id: 'self', load: async (gl) => ({ uPts: LIPIDS.make(gl) }),
  cam(p, s) { const d = (s.tall ? 27 : 22) + 6 * (1 - S(0, .2, p)) - 7 * S(.86, 1, p), a = -.30 + .22 * Math.sin(s.t * .07) + s.mx * .12, x = s.tall ? 0 : -4.2; return { ro: [x + Math.sin(a) * d, 2.2 + s.my * 1.2, -Math.cos(a) * d], ta: [x, s.tall ? -5.5 : -1.6, 0], f: 1.0, roll: .02 * Math.sin(s.t * .1) }; },
  look: () => ({ bloom: .9, echo: .22, expo: 1.06, warm: 0, vig: .55 }),
  knobs: (p, s) => [S(.55, 1, p), s.film?.stir || 0, 0, 0],
  dust: { a: 52, n: 1, size: 5.4, gain: 1.05, firm: 1 },
  frag: `
vec4 scene(vec3 ro,vec3 rd,vec2 uv){vec2 q=uv*1.6;float a=n2(q*1.2+uT*.03),b=n2(q*3.3+a*2.-uT*.06);vec3 col=mix(vec3(.60,.74,.92),vec3(.25,.55,1.),uK.x)*a*b*b*(.05+.10*uK.y);
  vec3 P=ro+rd*(-ro.z/rd.z);vec2 h=((uM*uRes/min(uRes.x,uRes.y)*.5)-uv);col+=vec3(.6,.8,1.)*exp(-dot(h,h)*60.)*.05*step(.001,length(uM));col*=1.+.08*(h2(gl_FragCoord.xy+fract(uT)*91.)-.5);return vec4(col,60.);}
`,
};
