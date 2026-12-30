// Nine places where a thought could pass. The cells are people's own, traced branch by branch (img/b/cortex.body); how they are set out here is ours, and who can hear whom follows from where they touch (js/life/wires.js).
import { points, S } from '../body.js';
import { round } from '../around.js';
const none = new Float32Array(64);
export default {
  id: 'net', quiet: 1, load: async (gl) => ({ uPts: await points(gl, 'cortex.body', 256, 4, 2000) }),
  cam(p, s) { const w = s.tall; return round(p, s, [[0.05, 0.9, -1.1, 1.5], [.29, 0.4, -0.9, 0.9], [.45, .76, -.25, 0], [.63, .76, .25, 0], [.80, 0.4, 1.0, -0.7]], { d: w ? 11.2 : 8.6, x: w ? .1 : -2.0, y: w ? -2.0 : -.25, sway: .16, roll: .02 * Math.sin(s.t * .09) }); },
  look: (p, s) => ({ bloom: 1.05 + .35 * (s.net?.level || 0), echo: .26, expo: 1.08, warm: 0, vig: .5 }),
  knobs: (p, s) => [s.net?.level || 0, s.net?.all || 0, 0, 0],
  more: (s) => ({ 'uSeq[0]': s.net?.cells || none }),
  dust: { a: 59, n: 1, size: 1.25, gain: 1.1, firm: 1 },
  frag: `
vec4 scene(vec3 ro,vec3 rd,vec2 uv){vec3 col=vec3(0);
  // the rest of them, too many to draw: bodies behind bodies
  for(int i=0;i<5;i++){float z=5.5-float(i)*1.3,t=(z-ro.z)/rd.z;if(t<.3)continue;vec3 P=ro+rd*t;vec2 q=P.xy*.95+float(i)*5.7,g=floor(q),f=fract(q);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 n=vec2(x,y),h=vec2(h2(g+n),h2(g+n+17.3));if(h2(g+n+5.)<.45)continue;vec2 r=n+.2+.6*h-f;r.y+=r.y>0.?-r.y*.35:0.;float l=length(r),tw=.5+.5*sin(uT*(.5+h.x)+h.y*40.);col+=mix(vec3(.16,.22,.62),vec3(.42,.20,.62),h.x)*(smoothstep(.085,.05,l)*.10+exp(-l*9.)*.035*(.6+uK.x*tw*2.))*exp(-abs(t-9.)*.12);}}
  float a=n2(uv*2.3+uT*.02);col+=vec3(.10,.12,.34)*a*a*.10+vec3(1.,.62,.28)*uK.y*exp(-dot(uv,uv)*1.6)*.05;return vec4(col,60.);}
`,
};
