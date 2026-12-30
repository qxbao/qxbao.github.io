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
// the two halves of the workshop itself, behind what it is doing: hills of thread and protein, measured in outline only
float bulk(vec3 p){vec3 a=(p-vec3(.2,3.5,5.2))/vec3(7.0,4.7,3.7),b=(p-vec3(.4,-4.3,4.8))/vec3(5.7,2.7,3.1);float d=min((length(a)-1.)*3.7,(length(b)-1.)*2.7);vec3 q=p*.62;return d+.95*(n3(q)-.5)*1.5+.55*(n3(q*2.3+4.)-.5)*1.5+.26*(n3(q*5.1)-.5)*1.6;}
vec3 mass(vec3 ro,vec3 rd){float t=max(length(ro)-9.5,.5),d=0.;for(int i=0;i<44;i++){d=bulk(ro+rd*t);if(d<.02||t>34.)break;t+=d*.62;}if(t>34.||d>.2)return vec3(-1.);vec3 p=ro+rd*t;vec2 e=vec2(.10,0.);vec3 n=normalize(vec3(bulk(p+e.xyy)-d,bulk(p+e.yxy)-d,bulk(p+e.yyx)-d));
  float k=sat(dot(n,normalize(vec3(-.5,.75,-.6)))),ri=pow(1.-abs(dot(n,rd)),2.6),oc=ss(-.35,.25,bulk(p+n*.5)-.2),top=ss(-1.2,.4,p.y);vec3 w=mix(vec3(.46,.66,1.),vec3(.74,.86,1.),top);
  // the thread it is wound of
  float th=thr(abs(fract(n3(p*.8+2.)*7.)-.5),.10);return w*(.030+.52*k*k*oc+.36*ri+.17*th*(.35+k)*oc)*(.72+.5*n3(p*9.))*exp(-max(t-10.,0.)*.028);}
vec4 scene(vec3 ro,vec3 rd,vec2 uv){vec2 q=uv*1.4;float a=n2(q*1.2+uT*.02+7.),b=n2(q*3.1+a*2.-uT*.04);vec3 col=vec3(.62,.74,.90)*a*b*b*.03+around(ro,rd,1./min(uRes.x,uRes.y))*(.75-.62*exp(-dot(uv-((vec3(0.,.2,0.)-ro)*uCam).xy/max(((vec3(0.,.2,0.)-ro)*uCam).z,.1)*uF,uv-((vec3(0.,.2,0.)-ro)*uCam).xy/max(((vec3(0.,.2,0.)-ro)*uCam).z,.1)*uF)*3.2));
  vec3 g=(vec3(0.,.2,0.)-ro)*uCam;vec2 c=g.xy/max(g.z,.1)*uF;float r=length((uv-c)*vec2(1.3,.8));col+=vec3(.72,.84,1.)*exp(-r*r*22.)*.022;col+=vec3(1.,.42,.16)*exp(-r*r*30.)*.05*uK.w;
  {vec3 m=mass(ro,rd);if(m.x>=0.)col=m*(1.-.72*exp(-r*r*5.));}
  col*=1.+.08*(h2(gl_FragCoord.xy+fract(uT)*91.)-.5);return vec4(col,60.);}
`,
};
