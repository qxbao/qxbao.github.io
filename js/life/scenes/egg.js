// The first cell, and what becomes of it in five days. Inside its shell it is cut up, not grown: each time twice as many, each half as large (js/life/egg.js).
import { slate, S } from '../body.js';
import { round, FOLDS } from '../around.js';
export const EGG = slate(64, 3);
export default {
  id: 'egg', load: async (gl) => ({ uPts: EGG.make(gl) }),
  cam(p, s) { const w = s.tall; return round(p, s, [[0.05, 2.0, -0.6, 1.5], [.29, 0.48, -0.62, 0.9], [.45, 1, 0, 0], [.62, 1, 0, 0], [.80, 0.52, 0.62, -0.8]], { d: w ? 10.2 : 9.2, x: w ? 0 : -2.7, y: w ? -3.6 : -.05 }); },
  look: () => ({ bloom: 1.05, echo: .24, expo: 1.06, warm: 0, vig: .5 }),
  knobs: (p, s) => [s.egg?.n || 1, s.egg?.wide || 2.9, s.egg?.open || 0, 0],
  dust: { a: 62, n: 1, size: 1.6, gain: 1.0, firm: 1 },
  frag: `
${FOLDS}
vec4 scene(vec3 ro,vec3 rd,vec2 uv){float t=-ro.z/rd.z;vec3 P=ro+rd*t;float r=length(P.xy),R=uK.y;vec3 col=around(ro,rd,0.)+mix(vec3(.10,.07,.26),vec3(.05,.16,.34),uK.z)*exp(-r*r*.07)*.20;
  // the shell: a thick clear coat, seen from the side
  float e=(r-R-.32)/.26;col+=vec3(.52,.50,.92)*exp(-e*e*1.4)*(.10+.05*sin(atan(P.y,P.x)*140.+r*30.))*(.75+.5*n2(P.xy*2.));
  // whoever looked after the egg before it left: soft cells, out of focus
  for(int i=0;i<9;i++){float f=float(i),a=f*.698+.2+uT*.006,q=R+2.1+.8*h1(f+3.);vec2 c=vec2(cos(a),sin(a))*q;float d=length(P.xy-c),w=.75+.35*h1(f);col+=mix(vec3(.55,.24,.50),vec3(.20,.30,.62),h1(f+7.))*(smoothstep(w,w-.45,d)*.035+exp(-pow((d-w+.1)/.16,2.))*.030);}
  return vec4(col,60.);}
`,
};
