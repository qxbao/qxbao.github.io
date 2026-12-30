// Three billion letters, copied one at a time. The helix is built from a measured one, letter by letter, and the enzyme on it is measured too, caught with its hand on the next letter
// (img/b/dna.body, img/b/enzyme.body). js/life/scribe.js keeps the text and the mistakes.
import { points, S } from '../body.js';
import { round, SPOOLS, RODS } from '../around.js';
const none = new Float32Array(64);
export default {
  id: 'copy', quiet: 1, load: async (gl) => { const [uPts, uDna] = await Promise.all([points(gl, 'enzyme.body', 128, 4, 200), points(gl, 'dna.body', 24, 4, 500)]); return { uPts, uDna }; },
  cam(p, s) { const w = s.tall; return round(p, s, [[0.05, 1.5, 1.4, 1.6], [.29, 0.5, 1.0, 0.7], [.45, 1, 0, 0], [.62, 1, 0, 0], [.80, 0.46, -1.0, 0.6]], { d: w ? 9.4 : 6.8, x: w ? .3 : -.9, y: w ? -1.9 : -.55, f: 1.1, roll: -.10 + .03 * Math.sin(s.t * .08) }); },
  look: (p, s) => ({ bloom: .85, echo: .20, expo: 1.06, warm: 0, vig: .55, flash: 0 }),
  knobs: (p, s) => { const g = s.scribe; return g ? [g.n, g.in, g.slip, 0] : [30, 0, 0, 0]; },
  more: (s) => ({ 'uSeq[0]': s.scribe?.seq || none }),
  dust: { a: 48, n: 1, size: 2.1, gain: 1.15, firm: 1 },
  frag: `
${SPOOLS}${RODS}
uniform highp sampler2D uDna;uniform vec4 uSeq[16];
vec2 tn(vec2 v,float a){float c=cos(a),s=sin(a);return vec2(v.x*c-v.y*s,v.x*s+v.y*c);}
// a point of the helix k letters from where the copying is; the old strand loosens once it has nobody opposite
vec3 at(vec3 p,float k,float old){float f=max(k,0.)*old;p.xy=tn(p.xy*(1.+.05*f),.5986*k-.22*f)+vec2(-.05,.085)*f*f*(1.-.025*f);p.z+=.338*k*(1.+.03*f);return vec3(-p.z,p.y,-p.x);}
// both strands and the steps between them: white where it is A with T, steel blue where it is G with C (where the steps begin and meet is read off img/b/dna.body)
void ladder(vec3 ro,vec3 rd,inout Hit H){float n=uK.x,N=floor(n);vec3 P0=texelFetch(uDna,ivec2(0,0),0).xyz*.1,P1=texelFetch(uDna,ivec2(0,1),0).xyz*.1,a0=vec3(0.),a1=vec3(0.);
  for(int j=0;j<30;j++){float b=N-19.+float(j),i=b-n;int si=int(mod(b,64.));float v=uSeq[si>>2][si&3],gc=step(1.5,mod(v,4.));bool two=i<.02;vec3 c0=at(P0,i,0.),c1=at(P1,i,1.);if(j>0){if(two)rod(ro,rd,a0,c0,.105,3.,H);rod(ro,rd,a1,c1,.105,2.,H);}
    vec3 e1=at(vec3(-.45,.28,.02),i,1.);rod(ro,rd,c1,e1,.045,2.,H);rod(ro,rd,e1,at(vec3(.02,.05,.01),i,1.),.085,gc,H);if(two){vec3 e0=at(vec3(.56,.28,-.02),i,0.);rod(ro,rd,c0,e0,.045,3.,H);rod(ro,rd,e0,at(vec3(.10,.05,.01),i,0.),.085,gc,H);}a0=c0;a1=c1;}}
vec4 scene(vec3 ro,vec3 rd,vec2 uv){Hit H=Hit(60.,vec3(0.),0.);ladder(ro,rd,H);if(H.t<59.){float i=-(ro+rd*H.t).x/.338;vec3 col=worn(H,ro,rd,H.id<.5?vec3(1.15,1.10,1.02):H.id<1.5?vec3(.32,.56,1.):H.id<2.5?vec3(.55,.72,1.):vec3(.95,.97,1.))*ss(-18.,-12.,i)*ss(10.5,7.,i)*1.1;return vec4(col,H.t);}vec3 col=around(ro,rd,1./min(uRes.x,uRes.y))*.62;vec2 q=uv*1.5+vec2(uT*.012,0.);float a=n2(q*1.3+3.),b=n2(q*3.1-a*2.+uT*.03);col+=vec3(.60,.72,.88)*a*b*b*.050;
  // the place where it happens
  vec2 c=((vec3(0.,0.,0.)-ro)*uCam).xy/max(((vec3(0.)-ro)*uCam).z,.1)*uF;float r=length(uv-c);col+=vec3(.75,.86,1.)*(exp(-r*r*30.)*.03+exp(-r*4.)*.028)*(1.+2.5*uK.z);
  col*=1.+.08*(h2(gl_FragCoord.xy+fract(uT)*91.)-.5);return vec4(col,60.);}
`,
};
