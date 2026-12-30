// Three billion letters, copied one at a time. The helix is built from a measured one, letter by letter, and the enzyme on it is measured too, caught with its hand on the next letter
// (img/b/dna.body, img/b/enzyme.body). js/life/scribe.js keeps the text and the mistakes.
import { points, S } from '../body.js';
const none = new Float32Array(64);
export default {
  id: 'copy', quiet: 1, load: async (gl) => { const [uPts, uDna] = await Promise.all([points(gl, 'enzyme.body', 128, 4, 200), points(gl, 'dna.body', 24, 4, 500)]); return { uPts, uDna }; },
  cam(p, s) { const w = s.tall, a = .10 * Math.sin(s.t * .10) + s.mx * .22 + .5 * (1 - S(0, .2, p)), d = (w ? 13.5 : 10.2) + 6 * (1 - S(0, .2, p)) - 5 * S(.84, 1, p), x = w ? .4 : -1.9; return { ro: [x + Math.sin(a) * d, .5 + s.my * .8, -Math.cos(a) * d], ta: [x + s.mx * .2, w ? -2.6 : -.1, 0], f: 1.1, roll: -.10 + .03 * Math.sin(s.t * .08) }; },
  look: (p, s) => ({ bloom: .85, echo: .20, expo: 1.06, warm: 0, vig: .55, flash: 0 }),
  knobs: (p, s) => { const g = s.scribe; return g ? [g.n, g.in, g.slip, 0] : [30, 0, 0, 0]; },
  more: (s) => ({ 'uSeq[0]': s.scribe?.seq || none }),
  dust: { a: 48, n: 1, size: 2.1, gain: .72, firm: 1 },
  frag: `
vec4 scene(vec3 ro,vec3 rd,vec2 uv){vec3 col=vec3(0);vec2 q=uv*1.5+vec2(uT*.012,0.);float a=n2(q*1.3+3.),b=n2(q*3.1-a*2.+uT*.03);col+=vec3(.60,.72,.88)*a*b*b*.050;
  // the place where it happens
  vec2 c=((vec3(0.,0.,0.)-ro)*uCam).xy/max(((vec3(0.)-ro)*uCam).z,.1)*uF;float r=length(uv-c);col+=vec3(.75,.86,1.)*(exp(-r*r*30.)*.05+exp(-r*4.)*.028)*(1.+2.5*uK.z);
  col*=1.+.08*(h2(gl_FragCoord.xy+fract(uT)*91.)-.5);return vec4(col,60.);}
`,
};
