// The bottom. One hydrogen atom, exactly as the equation has it: every grain is a place where the electron might be found, and between two looks there is nothing in between.
import { S } from '../body.js';
import { round } from '../around.js';
export default {
  id: 'bottom',
  cam(p, s) { return round(p, s, [[.05, 1.5, -1.2, 2], [.29, .34, -.9, .5], [.42, 1, 0, .4], [.54, 1, .3, .4], [.66, 1.15, .8, 1.6], [.82, .5, 1.6, .2]], { d: s.tall ? 9.5 : 7.4, x: s.tall ? 0 : -1.5, y: s.tall ? -1.5 : 0, f: 1.1, sway: .3 }); },
  was(p, s) { const a = s.t * .07 + s.mx * .4, d = (s.tall ? 9.5 : 7.4) + 5 * (1 - S(0, .28, p)), x = s.tall ? 0 : -1.5, c = Math.cos(a), n = Math.sin(a); return { ro: [n * d + x * c, .9 + s.my * .8, -c * d + x * n], ta: [x * c, s.tall ? -1.5 : 0, x * n], f: 1.1, roll: 0 }; },
  look: () => ({ bloom: .9, echo: .34, expo: 1.05, warm: 0, vig: .6 }),
  knobs: (p) => [S(.34, .52, p) + S(.62, .80, p), 0, 0, 0],
  dust: { a: 51, n: 1, size: 1.7, gain: 1.25, firm: 1 },
  frag: `
vec4 scene(vec3 ro,vec3 rd,vec2 uv){vec3 col=vec3(.5,.6,.8)*.0035;
  // the equation itself, cut through the middle: lines of equal chance, and a mist of it behind
  float n=uK.x,l0=max(1.-n,0.),l2=max(n-1.,0.),l1=1.-l0-l2;vec3 N=normalize(vec3(ro.x,0.,ro.z));
  float sum=0.;for(int i=-9;i<=9;i++){float z=float(i)*.42,t=(dot(ro,N)-z)/max(-dot(rd,N),.1);if(t<.1)continue;vec3 P=ro+rd*t;float r=length(P)+1e-3,c=P.y/r;float q=l0*exp(-2.*r)*2.2+l1*r*r*c*c*exp(-2.*r)*5.+l2*r*r*r*r*pow(3.*c*c-1.,2.)*exp(-r*3.1)*5.;sum+=q;
    if(i==0){float v=log(q+1e-7)*.62,e=fwidth(v);col+=vec3(.62,.76,1.)*thr(abs(fract(v+uT*.06)-.5),max(e*.9,.012))*ss(-6.5,-1.5,v)*.55*exp(-r*.10);}}
  col+=mix(vec3(.10,.20,.55),vec3(.75,.86,1.),sat(sum*.35))*sum*.13;
  col*=1.+.1*(h2(gl_FragCoord.xy+fract(uT)*91.)-.5);return vec4(col,60.);}
`,
};
