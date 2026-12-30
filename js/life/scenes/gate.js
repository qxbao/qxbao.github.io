// The door of the nucleus: about a thousand proteins in an eightfold ring, set where the two skins of the nucleus join. The ring is a measured one (img/b/pore.body, one spoke, turned eight times).
// From here on nothing has a colour.
import { points, S } from '../body.js';
export default {
  id: 'gate', load: async (gl) => ({ uPts: await points(gl, 'pore.body', 256, 3, 25 * 150) }),
  cam(p, s) { const z = -11.5 + 5.2 * S(0, .45, p) + 13.5 * Math.pow(S(.40, 1, p), 1.25), o = 1 - S(.30, .66, p), x = (s.tall ? 0 : -2.5) * o * (1 - .3 * p); return { ro: [x + 3.4 * o + .25 * Math.sin(s.t * .13) + s.mx * .5, 2.6 * o + .2 * Math.cos(s.t * .11) + s.my * .4 - (s.tall ? 1.2 : .9) * o, z], ta: [x + s.mx * .3, (s.tall ? -1.2 : -.9) * o + s.my * .2, z + 6 + 4 * (1 - o) - 1.2 * o], f: s.tall ? .74 : .92, roll: .5 * p + .02 * s.t * .3 }; },
  look: (p) => ({ bloom: .85, echo: .22 + .25 * S(.55, .8, p), expo: 1.06, warm: 0, vig: .55 }),
  knobs: (p) => [S(.45, .8, p), 0, 0, 0],
  dust: { a: 47, n: 1, size: 2.3, gain: 1.25, firm: 1 },
  frag: `
vec4 scene(vec3 ro,vec3 rd,vec2 uv){float t=.2+.35*h2(gl_FragCoord.xy+fract(uT)*9.),g=0.;
  // two sheets that are one: they turn over into each other round the hole
  for(int i=0;i<56;i++){vec3 p=ro+rd*t;p.z+=.16*sin(p.x*.5+uT*.1)+.13*cos(p.y*.6);float r=length(p.xy),H=1.05,R=3.05,m=r>R+H?abs(abs(p.z)-H):abs(length(vec2(r-R-H,p.z))-H);float s=clamp(m*.7,.045,1.2),q=.0036/(m*m+.0036),l=.55+.45*sin(p.x*34.)*sin(p.y*34.);g+=q*s*(.35+.65*l*exp(-t*.10))*exp(-t*.085)*(.55+.9*n3(p*1.7));
    // chromatin beyond it
    if(p.z>1.6){vec3 w=p*.62+.25*n3(p*.5);float c=n3(w+3.)-.5,k=n3(w+vec3(41.,17.,9.))-.5,b=n3(p*6.);g+=ss(1.6,3.4,p.z)*exp(-(c*c+k*k)*1500.)*(.4+1.4*b)*.42*min(s,.5)*exp(-t*.075);}t+=s*(.75+.5*h2(gl_FragCoord.xy+float(i)*3.7));if(t>26.)break;}
  vec3 col=mix(vec3(.30,.50,1.),vec3(1.,.98,.94),sat(g*1.1))*g*1.0;float r=length(uv);col+=vec3(.8,.88,1.)*(exp(-r*r*7.)*.10+exp(-r*2.2)*.05)*uK.x;col*=1.+.05*(h2(gl_FragCoord.xy+fract(uT)*91.)-.5);
  return vec4(col,60.);}
`,
};
