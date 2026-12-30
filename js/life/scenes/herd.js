// The neighbours. They swim the way real ones do: straight on while it gets sweeter, a tumble when it does not (js/life/herd.js). They eat, grow long and split.
import { slate, S } from '../body.js';
import { stroll } from '../around.js';
export const HERD = slate(128, 2); const none = new Float32Array(32);
export default {
  id: 'herd', load: async (gl) => ({ uPts: HERD.make(gl) }),
  cam(p, s) { return stroll(this.from(p, s), p, [[0.05, 1, 0, 0], [.29, 0.5, 2.2, 1.6], [.45, 1, 0, 0], [.63, 1, 0, 0], [.80, 0.8, -2.6, 2.2]], s); },
  from(p, s) { const d = (s.tall ? 5.6 : 5.9) + 5 * (1 - S(0, .2, p)) - 3 * S(.86, 1, p), x = s.tall ? 0 : -1.1; return { ro: [x + s.mx * .7 + .5 * Math.sin(s.t * .09), -1.8 + s.my * .5, -d], ta: [x + s.mx * .2, s.tall ? -1.2 : -.3, 0], f: 1.0, roll: .03 * Math.sin(s.t * .08) }; },
  look: () => ({ bloom: 1.15, echo: .30, expo: 1.08, warm: 0, vig: .5 }),
  knobs: (p, s) => [s.herd?.full || 0, 0, 0, 0], more: (s) => ({ 'uFood[0]': s.herd?.food || none }),
  dust: { a: 53, n: 1, size: 1.8, gain: 2.6, firm: 1 },
  frag: `
uniform vec4 uFood[8];
vec4 scene(vec3 ro,vec3 rd,vec2 uv){vec3 col=vec3(0);
  // slime: sheets of it, one behind the other, drawn into threads
  for(int i=0;i<5;i++){float z=3.4-float(i)*1.25,t=(z-ro.z)/rd.z;if(t<.3)continue;vec3 P=ro+rd*t;vec2 q=P.xy*.42+float(i)*5.3;q+=.9*vec2(n2(q*.8+uT*.02),n2(q*.8+9.-uT*.017));float a=n2(q),b=n2(q*2.1+7.),e=abs(a-b)*1.6;float th=exp(-e*e*160.);col+=mix(vec3(.04,.20,.50),vec3(.26,.08,.50),n2(q*.5+3.))*(th*.42+exp(-e*e*3000.)*.55+.05*a)*exp(-abs(t-8.)*.13);}
  for(int i=0;i<8;i++){vec4 f=uFood[i];if(f.w<=0.)continue;bool fib=f.z>10.;float cr=fib?f.z-20.:0.;if(fib)f.z=0.;vec3 P=ro+rd*((f.z-ro.z)/rd.z);if(fib){vec2 q=P.xy-f.xy;float r=length(q),g=0.;for(int k=0;k<4;k++){float a=float(k)*.8+f.x*3.;vec2 w=rot(a)*q*vec2(.9,1.);w+=.55*(vec2(n2(w*1.7+f.xy+float(k)*9.),n2(w*1.7+f.yx+float(k)*5.+30.))-.5)*2.;float v=abs(n2(w*vec2(.8,3.4)+float(k)*17.+f.x)-.5)/2.6;g+=thr(v,.012)*(.25+1.1*n2(w*vec2(4.,2.)+f.y));}float ed=exp(-pow(r/(.42+.52*f.w),4.));col+=vec3(.42,1.,.62)*g*ed*.17+vec3(.20,.75,.45)*ed*.05;for(int k=0;k<2;k++){vec2 w=q*(5.5+3.*float(k))+vec2(sin(uT*.3+float(k)),uT*.22),c=floor(w),v=fract(w)-.5;float h=h2(c+f.x*7.),s=h2(c+3.7);v-=.80*(vec2(h2(c+9.),h2(c+21.))-.5);float z=.03+.07*s;col+=vec3(1.,.72,.34)*cr*step(h,.40)*exp(-r*r*.85)*(smoothstep(z,z*.4,length(v))*.75+exp(-length(v)*9.)*.14);}col+=vec3(1.,.55,.2)*cr*exp(-r*1.3)*.07;continue;}vec2 q=P.xy-f.xy;float r=length(q),s=.6*n3(vec3(q*7.,f.x*9.+uT*.1))+.5*n3(vec3(q*17.,f.y*9.));col+=(vec3(1.,.72,.30)*exp(-r*r*7./(f.w*.6+.2))*(.35+1.5*s*s)*f.w+vec3(1.,.40,.10)*exp(-r*1.15)*.16*f.w);}
  return vec4(col,60.);}
`,
};
