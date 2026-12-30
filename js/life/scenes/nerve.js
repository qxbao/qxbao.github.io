// The nerve endings of one person's skin, traced through a microscope (img/b/nerve.body). They are drawn in grains (js/life/grains.js); what is here is the tissue they stand in.
// Touch an ending and a spark runs down it. Every spark is the same size: what hurts is how many arrive together. js/life/pain.js keeps count.
import { points, S } from '../body.js';
import { stroll } from '../around.js';
export const FIRES = 10;
const none = new Float32Array(FIRES * 4);
export default {
  id: 'nerve', quiet: 1,
  load: async (gl) => ({ uPts: await points(gl, 'nerve.body', 256, 5, 1000) }),
  cam(p, s) { return stroll(this.from(p, s), p, [[.05, 1, 0, 0], [.28, .42, 1.6, 1.3], [.46, 1, 0, 0], [.62, 1, 0, 0], [.80, .62, -1.5, -1.0]], s); },
  from(p, s) { const a = -.34 + .60 * p + .05 * Math.sin(s.t * .13) + s.mx * .10, d = (s.tall ? 8.6 : 7.2) - 2.6 * S(0, .22, p) - 2.6 * S(.84, 1, p), x = s.tall ? 0 : -.9, k = s.pain?.level || 0, j = k * k * .03; return { ro: [x + Math.sin(a) * d + j * Math.sin(s.t * 41), .3 + s.my * .3 + j * Math.sin(s.t * 53), -Math.cos(a) * d], ta: [x + s.mx * .12, (s.tall ? -.9 : .1) - .5 * S(.84, 1, p), 0], f: 1.05, roll: .03 * Math.sin(s.t * .09) }; },
  look: (p, s) => ({ bloom: 1.05 + .5 * (s.pain?.level || 0), echo: .22, expo: 1.08, warm: 0, vig: .5, flash: 0 }),
  knobs: (p, s) => [s.pain?.level || 0, s.pain?.hurt || 0, S(.8, 1, p), 0],
  more: (s) => ({ 'uFire[0]': s.pain?.fires || none, 'uEnd[0]': s.pain?.near || none }),
  dust: { a: 44, n: 1, size: 1.35, gain: 1.15, firm: 1 },
  frag: `
uniform vec4 uEnd[6];
vec4 scene(vec3 ro,vec3 rd,vec2 uv){vec3 col=vec3(0);vec2 hand=uM*uRes/min(uRes.x,uRes.y)*.5;
  // the cells the nerves have grown between, floor behind floor, only their outlines
  for(int i=0;i<7;i++){float z=2.6-float(i)*.86,t=(z-ro.z)/rd.z;if(t<.3)continue;vec3 P=ro+rd*t;float k=float(i),up=ss(-3.,3.6,P.y);vec2 q=P.xy*vec2(1.6,1.6+1.5*up)+k*7.3+.12*sin(P.yx*2.+k);vec2 g=floor(q),f=fract(q);float a=9.,b=9.;vec2 id=g,c_=vec2(0);
    for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 n=vec2(x,y),h=vec2(h2(g+n),h2(g+n+17.3))*.72+.14,r=n+h-f;float l=dot(r,r);if(l<a){b=a;a=l;c_=n;}else if(l<b)b=l;}
    id=g+c_;float e=(sqrt(b)-sqrt(a))*.5,h=h2(id+k),fog=exp(-abs(t-6.)*.22)*ss(.3,1.4,t),w=.010+.0035*t;
    vec3 wall=mix(vec3(.03,.34,.58),vec3(.24,.10,.50),up);float nu=ss(.24,.10,sqrt(a)*(1.+.6*up))*(1.-up*.75);
    col+=(wall*(thr(e,w)*.42+.040*ss(.2,.0,e))+vec3(.10,.10,.62)*nu*(.12+.26*n2(q*9.)))*fog*(.35+.65*h);
    // what the skin feels lights the cells from below
    col+=vec3(1.,.26,.06)*pow(uK.x,1.4)*exp(-max(P.y+2.6-2.2*uK.x,0.)*.75)*(.04+.17*thr(e,w*1.8))*fog;}
  for(int i=0;i<6;i++){vec4 e=uEnd[i];if(e.w<=0.)continue;vec3 q=(e.xyz-ro)*uCam;if(q.z<.3)continue;vec2 c=q.xy/q.z*uF-uv;float r=length(c);col+=(vec3(1.,.55,.22)*exp(-r*r*2600.)*1.3+vec3(1.,.36,.12)*(thr(abs(r-.024-.004*sin(uT*4.+float(i))),.0016)*.55+exp(-r*20.)*.16))*e.w;}
  float low=-.34+.04*sin(uv.x*3.+uT*.2);col+=vec3(.75,.20,.07)*exp(-abs(uv.y-low+.25)*4.)*(.035+.32*uK.x*uK.x);
  col+=vec3(1.,.55,.28)*uK.y*exp(-dot(uv,uv)*1.4)*.55;
  return vec4(col,60.);}
`,
};
