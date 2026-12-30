// The neighbours. They swim the way real ones do: straight on while it gets sweeter, a tumble when it does not (js/life/herd.js). They eat, grow long and split.
import { slate, S } from '../body.js';
export const HERD = slate(128, 2); const none = new Float32Array(32);
export default {
  id: 'herd', load: async (gl) => ({ uPts: HERD.make(gl) }),
  cam(p, s) { const d = (s.tall ? 7.2 : 7.0) + 5 * (1 - S(0, .2, p)) - 3 * S(.86, 1, p), x = s.tall ? 0 : -1.1; return { ro: [x + s.mx * .7 + .5 * Math.sin(s.t * .09), -1.8 + s.my * .5, -d], ta: [x + s.mx * .2, s.tall ? -1.5 : -.35, 0], f: 1.0, roll: .03 * Math.sin(s.t * .08) }; },
  look: () => ({ bloom: 1.15, echo: .30, expo: 1.08, warm: 0, vig: .5 }),
  knobs: (p, s) => [s.herd?.full || 0, 0, 0, 0], more: (s) => ({ 'uFood[0]': s.herd?.food || none }),
  dust: { a: 53, n: 1, size: 1.75, gain: .95, firm: 1 },
  frag: `
uniform vec4 uFood[8];
vec4 scene(vec3 ro,vec3 rd,vec2 uv){vec3 col=vec3(0);
  // slime: sheets of it, one behind the other, drawn into threads
  for(int i=0;i<5;i++){float z=3.4-float(i)*1.25,t=(z-ro.z)/rd.z;if(t<.3)continue;vec3 P=ro+rd*t;vec2 q=P.xy*.42+float(i)*5.3;q+=.9*vec2(n2(q*.8+uT*.02),n2(q*.8+9.-uT*.017));float a=n2(q),b=n2(q*2.1+7.),e=abs(a-b)*1.6;float th=exp(-e*e*160.);col+=mix(vec3(.04,.20,.50),vec3(.26,.08,.50),n2(q*.5+3.))*(th*.24+.05*a)*exp(-abs(t-8.)*.13);}
  for(int i=0;i<8;i++){vec4 f=uFood[i];if(f.w<=0.)continue;vec3 P=ro+rd*((f.z-ro.z)/rd.z);vec2 q=P.xy-f.xy;float r=length(q),s=.6*n3(vec3(q*7.,f.x*9.+uT*.1))+.5*n3(vec3(q*17.,f.y*9.));col+=(vec3(1.,.72,.30)*exp(-r*r*7./(f.w*.6+.2))*(.35+1.5*s*s)*f.w+vec3(1.,.40,.10)*exp(-r*1.15)*.16*f.w);}
  return vec4(col,60.);}
`,
};
