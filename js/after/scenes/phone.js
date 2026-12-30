// A telephone: black glass, and behind it, once it lets go of itself, everything that was packed into eight millimetres. Every part is there, down to the screws.
import { S } from '../../life/body.js';
import { find, EARTH } from '../finds.js';
export default {
  id: 'phone', load: (gl) => find(gl, 'phone'), quiet: 1,
  cam(p, s) { const o = S(.30, .62, p), d = (s.tall ? 4.1 : 3.5) + 1.2 * (1 - S(0, .2, p)) + .55 * o, a = -.10 - .70 * o + .08 * Math.sin(s.t * .12) + s.mx * .28, b = .08 + .30 * o + s.my * .2, x = s.tall ? 0 : -.80, y = s.tall ? -.62 : 0, c = Math.cos(a), n = Math.sin(a); return { ro: [n * d + x * c, y + b * d, -c * d + x * n], ta: [x * c, y, x * n], f: 1.15, roll: 0 }; },
  look: () => ({ bloom: 1.1, echo: .14, expo: 1.15, warm: 0, vig: .5 }),
  knobs: (p, s) => [s.phone?.believed || 0, 1 - S(.02, .22, p), S(.28, .64, p), 0], more: (s) => ({ uLight: [s.px * .9, s.py * .9] }),
  dust: { a: 66, n: 1, size: 1.2, gain: .85, firm: 1 },
  frag: `${EARTH}
uniform vec2 uLight;
vec4 scene(vec3 ro,vec3 rd,vec2 uv){vec3 c=earth(ro,rd,uv,mix(vec3(.50,.58,.75),vec3(.62,.36,1.),uK.x),vec2(uRes.x>uRes.y?.22:0.,uRes.x>uRes.y?0.:.16));
  // the front pane: black, and it gives back what stands over it
  float z=-.055-1.05*uK.z,t=(z-ro.z)/rd.z;vec2 q=(ro+rd*t).xy;float d=box2(q,vec2(.36,.875))-.105;if(t>0.&&d<0.){vec3 r=reflect(rd,vec3(0.,0.,-1.));vec2 s=r.xy/max(.2,-r.z);vec2 l=s-uLight*.6-vec2(.1,.25);float g=exp(-dot(l,l)*5.);vec2 w=s*23.+q*5.+uT*.02,w0=floor(w),w1=fract(w)-.5-.5*(vec2(h2(w0),h2(w0+5.))-.5);vec3 e=vec3(.45,.60,1.)*(g*.05+.9*exp(-dot(l,l)*420.)+.4*step(.90,h2(w0+9.))*exp(-dot(w1,w1)*700.));
    // where fingers went over it, only when the light stands right
    float sm=0.;for(int i=0;i<5;i++){float a=float(i)*1.3;vec2 o=vec2(.22*sin(a*3.+1.),-.55+.24*float(i)),z=rot(.5+.5*sin(a*5.))*(q-o)/vec2(.095,.125);float r=length(z);sm+=smoothstep(1.,.55,r)*n2(z*3.+a)*(.4+.6*smoothstep(.2,.8,.5+.5*sin(r*24.+n2(z*2.)*7.)));}e+=vec3(.42,.62,1.)*sm*.16*exp(-dot(l,l)*2.2);float k=1.-.80*uK.z;c=mix(c,vec3(.003,.004,.008)+e,k*(1.-uK.y));c+=vec3(.55,.70,1.)*exp(d*90.)*.28*(1.-uK.y);if(k>.5)return vec4(c,t);}
  return vec4(c,60.);}
`,
};
