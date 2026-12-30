// The first thing on the way back up that looks as if somebody had meant it. Nobody did: js/life/film.js only shakes the molecules, and the ends that dislike water hide behind each other.
import { slate, S } from '../body.js';
import { round } from '../around.js';
export const LIPIDS = slate(210, 1);
export default {
  id: 'self', load: async (gl) => ({ uPts: LIPIDS.make(gl) }),
  cam(p, s) { const w = s.tall; return round(p, s, [[0.05, 0.9, -1.2, 8], [.29, 0.5, -1.0, 5], [.46, 1, -0.2, 2], [.62, 1, 0.1, 2], [.80, 0.45, 1.0, 0.5]], { d: w ? 27 : 18, x: w ? 0 : -4.2, y: w ? -5.5 : -1.6, f: 1.0, sway: .2, roll: .02 * Math.sin(s.t * .1) }); },
  look: () => ({ bloom: .9, echo: .22, expo: 1.06, warm: 0, vig: .55 }),
  knobs: (p, s) => [S(.55, 1, p), s.film?.stir || 0, 0, 0],
  dust: { a: 52, n: 1, size: 5.0, gain: 1.9, firm: 1 },
  frag: `
vec4 scene(vec3 ro,vec3 rd,vec2 uv){vec2 q=uv*1.6;float a=n2(q*1.2+uT*.03),b=n2(q*3.3+a*2.-uT*.06);vec3 col=mix(vec3(.60,.74,.92),vec3(.25,.55,1.),uK.x)*a*b*b*(.05+.10*uK.y);for(int i=0;i<4;i++){float f=float(i),t=(8.+9.*f-ro.z)/rd.z;vec2 u=(ro+rd*t).xy*(.16+.02*f)+f*7.3;u+=.6*vec2(n2(u*1.3+uT*.10),n2(u*1.3+9.-uT*.08));float c=n2(u*1.6)+.5*n2(u*3.4-uT*.05)-.74;col+=mix(vec3(.34,.52,.95),vec3(.10,.70,1.),uK.x)*(thr(c,.012+.006*f)*.20+exp(-abs(c)*14.)*.045)*exp(-f*.34);}
  vec3 P=ro+rd*(-ro.z/rd.z);vec2 h=((uM*uRes/min(uRes.x,uRes.y)*.5)-uv);col+=vec3(.6,.8,1.)*exp(-dot(h,h)*60.)*.05*step(.001,length(uM));col*=1.+.08*(h2(gl_FragCoord.xy+fract(uT)*91.)-.5);return vec4(col,60.);}
`,
};
