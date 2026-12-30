// The workshop: every three letters are traded for one link of a chain. The workshop, the carriers, the message and the way out for the chain are a human ribosome as it was measured at work
// (img/b/ribosome.body); what it is reading are the letters the visitor copied one scene earlier (js/life/maker.js).
import { points, S } from '../body.js';
const none = new Float32Array(64);
export default {
  id: 'build', quiet: 1, load: async (gl) => ({ uPts: await points(gl, 'ribosome.body', 128, 4, 1200) }),
  cam(p, s) { const w = s.tall, a = .12 * Math.sin(s.t * .09) + s.mx * .20 - .5 * (1 - S(0, .22, p)), d = (w ? 20 : 16.6) + 7 * (1 - S(0, .22, p)) - 4.5 * S(.86, 1, p), x = w ? -.4 : -4.3; return { ro: [x + Math.sin(a) * d, .0 + s.my * .8, -Math.cos(a) * d], ta: [x + s.mx * .2, w ? -4.3 : -.7, 0], f: 1.1, roll: .02 * Math.sin(s.t * .08) }; },
  look: () => ({ bloom: .85, echo: .20, expo: 1.06, warm: 0, vig: .55 }),
  knobs: (p, s) => { const g = s.maker; return g ? [g.n, g.come, g.out, g.slip] : [40, 0, 1, 0]; },
  more: (s) => ({ 'uSeq[0]': s.maker?.flags || none }),
  dust: { a: 57, n: 1, size: 2.0, gain: .90, firm: 1 },
  frag: `
vec4 scene(vec3 ro,vec3 rd,vec2 uv){vec2 q=uv*1.4;float a=n2(q*1.2+uT*.02+7.),b=n2(q*3.1+a*2.-uT*.04);vec3 col=vec3(.62,.74,.90)*a*b*b*.045;
  vec3 g=(vec3(0.,.2,0.)-ro)*uCam;vec2 c=g.xy/max(g.z,.1)*uF;float r=length((uv-c)*vec2(1.3,.8));col+=vec3(.72,.84,1.)*exp(-r*r*22.)*.022;col+=vec3(1.,.42,.16)*exp(-r*r*30.)*.05*uK.w;
  col*=1.+.08*(h2(gl_FragCoord.xy+fract(uT)*91.)-.5);return vec4(col,60.);}
`,
};
