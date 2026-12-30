// A film of bacteria and a drug. The drug kills every one it can, so the only ones left to have children are those it cannot. js/life/breed.js keeps the book: who lives where, and how much each can take.
import { slate, S } from '../body.js';
export const GW = 256, GH = 160, PLATE = slate(GW, GH, true), SIZE = [16, 10];
export default {
  id: 'breed', load: async (gl) => ({ uPlate: PLATE.make(gl) }),
  cam(p, s) { if (s.tall) { const d = 6.6 + 3 * (1 - S(0, .2, p)) - 1.6 * S(.86, 1, p); return { ro: [-2.2 + s.my * .4, s.mx * .5, -d], ta: [-.6, s.mx * .1, 0], f: 1.0, roll: -1.5708 + .02 * Math.sin(s.t * .1) }; }
    const d = (s.tall ? 9.6 : 7.4) + 4 * (1 - S(0, .2, p)) - 2 * S(.86, 1, p), x = s.tall ? 0 : -1.3; return { ro: [x + s.mx * .5, -3.4 + s.my * .4, -d], ta: [x + s.mx * .1, s.tall ? -1.3 : -.3, 0], f: 1.0, roll: .02 * Math.sin(s.t * .1) }; },
  look: () => ({ bloom: 1.05, echo: .16, expo: 1.06, warm: 0, vig: .5 }),
  knobs: (p, s) => [s.breed?.pour || 0, s.breed?.dose || 0, 0, 0],
  dust: { a: 54, n: .8, size: 1.25, gain: .85, firm: 1 },
  frag: `
uniform sampler2D uPlate;
const vec2 HS=vec2(8.,5.);
vec3 kin(float r){return r<.25?mix(vec3(.02,.62,.72),vec3(.10,.95,.46),r*4.):r<.5?mix(vec3(.10,.95,.46),vec3(.95,.86,.16),r*4.-1.):r<.75?mix(vec3(.95,.86,.16),vec3(1.,.42,.06),r*4.-2.):mix(vec3(1.,.42,.06),vec3(1.,.08,.22),r*4.-3.);}
vec4 one(vec2 p){return textureLod(uPlate,p/HS*.5+.5,0.);}
vec4 at(vec2 p){const float e=.045;return (one(p)*2.+one(p+vec2(e,e*.5))+one(p+vec2(-e*.5,e))+one(p-vec2(e,e*.5))+one(p-vec2(-e*.5,e)))/6.;}
vec4 scene(vec3 ro,vec3 rd,vec2 uv){float t=-ro.z/rd.z;if(t<0.)return vec4(0.,0.,0.,60.);vec2 P=(ro+rd*t).xy;vec2 w=P+.055*(vec2(n2(P*3.1),n2(P*3.1+9.))-.5)*2.+.022*(vec2(n2(P*11.),n2(P*11.+5.))-.5)*2.;vec2 b_=smoothstep(HS,HS-vec2(1.6,1.2),abs(P));float e_=b_.x*b_.y;
  vec4 c=at(w);float d=ss(.18,.75,c.r+.35*(n2(P*17.)-.5)),h=.07;vec2 g=vec2(at(w+vec2(h,0)).r-at(w-vec2(h,0)).r,at(w+vec2(0,h)).r-at(w-vec2(0,h)).r);
  // each patch keeps the direction it grew in
  vec2 dir=normalize(vec2(at(w+vec2(.3,0)).a-at(w-vec2(.3,0)).a,at(w+vec2(0,.3)).a-at(w-vec2(0,.3)).a)+vec2(.02,.01));vec2 q=vec2(dot(P,dir),dot(P,vec2(-dir.y,dir.x)));float gr=n2(vec2(q.x*3.,q.y*15.)+c.a*40.),gr2=n2(P*38.);
  vec3 k=kin(c.g);
  // a grown film is not flat: it wrinkles, and light from one side finds the folds
  vec2 qw=q+vec2(0.,.35*n2(P*1.3)+.12*n2(P*4.));float wr=n2(vec2(qw.x*.9,qw.y*3.4)+c.a*17.),wx=n2(vec2(qw.x*.9,qw.y*3.4+.22)+c.a*17.),fold=pow(1.-abs(2.*wr-1.),5.),lit=clamp(.5+(wr-wx)*3.2,0.,1.),deep=n2(P*.55+c.a*9.);
  vec3 col=mix(k,k*k*vec3(.8,.75,1.)+vec3(.02,0.,.05),.55)*d*(.025+.17*lit*lit*(.35+deep)+.07*gr*gr+.05*gr2*gr2)+(k+.12)*d*fold*lit*(.18+.42*deep)+k*ss(.10,.55,length(g))*(.35+.8*gr)*.9;
  // cells, where one is near enough to tell them apart
  vec2 u=rot(c.a*6.28)*P*vec2(9.,22.);vec2 i=floor(u),f=fract(u)-.5;float cell=ss(.46,.20,length(f*vec2(1.,1.15)))*(.4+.6*h2(i));col+=k*cell*d*.05*(.3+lit);
  // the drug
  float dr=c.b*(.55+.75*n2(P*1.7+vec2(uT*.05,-uT*.03)));vec3 V=mix(vec3(.34,.16,1.),vec3(.85,.20,1.),uK.y);col+=V*dr*(.10+.10*pow(.5*n3(vec3(rot(.6)*P*1.9+w,uT*.12))+.5*n3(vec3(rot(1.9)*P*4.3-w*1.7,uT*.17+4.)),2.)*1.5);float front=length(vec2(at(P+vec2(.12,0)).b-at(P-vec2(.12,0)).b,at(P+vec2(0,.12)).b-at(P-vec2(0,.12)).b));col+=V*min(front,.8)*.40;
  col=col*e_+vec3(.02,.05,.10)*(1.-e_)*.4*n2(P*2.);return vec4(col,t);}
`,
};
