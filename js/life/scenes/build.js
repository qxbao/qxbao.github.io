// The workshop: every three letters are traded for one link of a chain. The workshop, the carriers, the message and the way out for the chain are a human ribosome as it was measured at work
// (img/b/ribosome.body); what it is reading are the letters the visitor copied one scene earlier (js/life/maker.js).
import { points, S } from '../body.js';
import { round, SHEETS } from '../around.js';
const none = new Float32Array(64);
export default {
  id: 'build', quiet: 1, load: async (gl) => ({ uPts: await points(gl, 'ribosome.body', 128, 4, 1200) }),
  cam(p, s) { const w = s.tall; return round(p, s, [[0.05, 0.9, -1.6, 2.5], [.29, 0.52, -1.0, 1.0], [.45, 1, 0, 0], [.62, 1, 0.1, 0], [.80, 0.46, 1.2, -0.8]], { d: w ? 20 : 15.4, x: w ? -.4 : -4.0, y: w ? -4.3 : -.7, f: 1.1 }); },
  look: () => ({ bloom: .85, echo: .20, expo: 1.06, warm: 0, vig: .55 }),
  knobs: (p, s) => { const g = s.maker; return g ? [g.n, g.come, g.out, g.slip] : [40, 0, 1, 0]; },
  more: (s) => ({ 'uSeq[0]': s.maker?.flags || none }),
  dust: { a: 57, n: 1, size: 2.0, gain: 2.0, firm: 1 },
  frag: `
${SHEETS}
vec4 scene(vec3 ro,vec3 rd,vec2 uv){vec2 q=uv*1.4;float a=n2(q*1.2+uT*.02+7.),b=n2(q*3.1+a*2.-uT*.04);vec3 col=vec3(.62,.74,.90)*a*b*b*.03+around(ro,rd,1./min(uRes.x,uRes.y))*(.75-.62*exp(-dot(uv-((vec3(0.,.2,0.)-ro)*uCam).xy/max(((vec3(0.,.2,0.)-ro)*uCam).z,.1)*uF,uv-((vec3(0.,.2,0.)-ro)*uCam).xy/max(((vec3(0.,.2,0.)-ro)*uCam).z,.1)*uF)*3.2));
  vec3 g=(vec3(0.,.2,0.)-ro)*uCam;vec2 c=g.xy/max(g.z,.1)*uF;float r=length((uv-c)*vec2(1.3,.8));col+=vec3(.72,.84,1.)*exp(-r*r*22.)*.022;col+=vec3(1.,.42,.16)*exp(-r*r*30.)*.05*uK.w;
  col*=1.+.08*(h2(gl_FragCoord.xy+fract(uT)*91.)-.5);return vec4(col,60.);}
`,
};
