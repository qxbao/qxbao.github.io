// Whoever carries things about: two feet of protein on a track of protein, a bag many times their size behind them. The feet and the track are measured atom by atom (img/b/kinesin.body); the leash and the bag are drawn to the same scale.
// One unit is twenty nanometres. A step is eight nanometres; in life there are about a hundred of them a second.
import { points, S } from '../body.js';
export const step = (t) => t * .62;
export default {
  id: 'carry', load: async (gl) => ({ uPts: await points(gl, 'kinesin.body', 128, 4, 100) }),
  cam(p, s) { const w = s.tall, a = -.42 + .34 * p + .06 * Math.sin(s.t * .1) + s.mx * .18, d = (w ? 15.4 : 10.2) + 4 * (1 - S(0, .2, p)) - 4.4 * S(.80, 1, p), x = w ? .1 : -2.5, y = (w ? 1.75 : 2.35) - 1.2 * S(.80, 1, p); return { ro: [x + Math.sin(a) * d, y + .9 + s.my * .6, -Math.cos(a) * d], ta: [x + s.mx * .2, y, 0], f: 1.08, roll: .015 * Math.sin(s.t * .12) }; },
  look: () => ({ bloom: .85, echo: .16, expo: 1.06, warm: 0, vig: .55 }),
  knobs: (p, s) => { const t = step(s.t), k = Math.floor(t), f = t - k, e = Math.min(1, f / .46), E = e * e * (3 - 2 * e), odd = k % 2; return [((k - .5 + E) * .4) % 24, E, odd, Math.sin(Math.PI * e)]; },
  dust: { a: 61, n: 1, size: 1.75, gain: .85, firm: 1 },
  frag: `
vec4 scene(vec3 ro,vec3 rd,vec2 uv){vec3 col=vec3(0);
  // other roads, further off, and what floats between them
  for(int i=0;i<4;i++){float f=float(i),z=9.+f*4.5,t=(z-ro.z)/rd.z;vec3 P=ro+rd*t;vec2 q=rot(-.5+f*.37)*(P.xy-vec2(1.5*f-2.,1.+2.1*sin(f*2.4)));float d=abs(q.y+.25*sin(q.x*.16+f)),w=.62;float e=smoothstep(w,w*.55,d)*(.25+.75*pow(d/w,2.));float b=.6+.4*sin(q.x*15.7-uK.x*0.+floor(q.y*7.)*1.3);col+=vec3(.50,.64,.86)*e*b*.085*exp(-f*.35);}
  vec2 q=uv*2.;float a=n2(q*1.1+uT*.03),b=n2(q*3.3+a*2.-uT*.05);col+=vec3(.55,.68,.88)*a*b*b*.05;
  col*=1.+.08*(h2(gl_FragCoord.xy+fract(uT)*91.)-.5);return vec4(col,60.);}
`,
};
