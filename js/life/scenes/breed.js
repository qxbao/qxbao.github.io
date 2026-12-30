// A film of bacteria and a drug. The drug kills every one it can, so the only ones left to have children are those it cannot. js/life/breed.js keeps the book: who lives where, and how much each can take.
import { slate, S } from '../body.js';
import { stroll } from '../around.js';
export const GW = 256, GH = 160, PLATE = slate(GW, GH, true), SIZE = [16, 10];
export default {
  id: 'breed', load: async (gl) => ({ uPlate: PLATE.make(gl) }),
  cam(p, s) { return stroll(this.from(p, s), p, [[0.05, 1, 0, 0], [.29, 0.42, 2.4, -0.6], [.45, .74, .3, 0], [.63, .74, .3, 0], [.80, 0.50, -2.2, -1.6]], s); },
  from(p, s) { if (s.tall) { const d = 6.6 + 3 * (1 - S(0, .2, p)) - 1.6 * S(.86, 1, p); return { ro: [-2.2 + s.my * .4, s.mx * .5, -d], ta: [-.6, s.mx * .1, 0], f: 1.0, roll: -1.5708 + .02 * Math.sin(s.t * .1) }; }
    const d = (s.tall ? 9.6 : 7.4) + 4 * (1 - S(0, .2, p)) - 2 * S(.86, 1, p), x = s.tall ? 0 : -1.3; return { ro: [x + s.mx * .5, -3.4 + s.my * .4, -d], ta: [x + s.mx * .1, s.tall ? -1.3 : -.3, 0], f: 1.0, roll: .02 * Math.sin(s.t * .1) }; },
  look: () => ({ bloom: 1.05, echo: .16, expo: 1.06, warm: 0, vig: .5 }),
  knobs: (p, s) => [s.breed?.pour || 0, s.breed?.dose || 0, 0, 0],
  dust: { a: 54, n: .8, size: 1.1, gain: .45, firm: 1 },
  frag: `
uniform sampler2D uPlate;
const vec2 HS=vec2(8.,5.);
vec3 kin(float r){return r<.25?mix(vec3(.02,.62,.72),vec3(.10,.95,.46),r*4.):r<.5?mix(vec3(.10,.95,.46),vec3(.95,.86,.16),r*4.-1.):r<.75?mix(vec3(.95,.86,.16),vec3(1.,.42,.06),r*4.-2.):mix(vec3(1.,.42,.06),vec3(1.,.08,.22),r*4.-3.);}
vec4 one(vec2 p){return textureLod(uPlate,p/HS*.5+.5,0.);}
vec4 at(vec2 p){const float e=.045;return (one(p)*2.+one(p+vec2(e,e*.5))+one(p+vec2(-e*.5,e))+one(p-vec2(e,e*.5))+one(p-vec2(-e*.5,e)))/6.;}
vec4 scene(vec3 ro,vec3 rd,vec2 uv){float t=-ro.z/rd.z;if(t<0.)return vec4(0.,0.,0.,60.);vec2 P=(ro+rd*t).xy;vec2 w=P+.055*(vec2(n2(P*3.1),n2(P*3.1+9.))-.5)*2.+.022*(vec2(n2(P*11.),n2(P*11.+5.))-.5)*2.;vec2 b_=smoothstep(HS,HS-vec2(1.6,1.2),abs(P));float e_=b_.x*b_.y*ss(1.14,.50,length(P/HS));
  vec4 c=at(w);float d=ss(.18,.75,c.r);vec3 k=kin(c.g),col=k*d*d*.030;
  // at this size every one of them can be told apart: rods, lying the way their neighbours lie, some about to split
  float top=-1.;vec3 rod=vec3(0.);float in_=0.;vec2 g0=floor(P/.40);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 i=g0+vec2(x,y),h=vec2(h2(i+3.1),h2(i+47.7));vec2 o=(i+.5+(h-.5)*.55)*.40;vec4 s=one(o);float up=h2(i+91.3),big=ss(.16,.62,s.r);if(big<.05||up<top)continue;
    float a=3.6*n2(o*.42+3.)+1.3*n2(o*1.3+11.)+(h.x-.5)*.7+.05*sin(uT*.7+h.y*40.);vec2 q=rot(a)*(P-o);float L=(.17+.12*h.y)*big,R=.118*(.5+.5*big),split=step(.72,h.y);q.y*=1.+.55*split*exp(-pow(q.x/.055,2.));float e=length(vec2(max(abs(q.x)-L,0.),q.y))-R;if(e>.03)continue;
    float z=sqrt(max(1.-pow(max(e+R,0.)/R,2.),0.)),dna=exp(-pow(q.y/.034,2.)*1.2)*ss(L+.02,L-.09,abs(q.x))*(.75+.25*sin(q.x*26.+h.x*20.))*(1.-split*exp(-pow(q.x/.06,2.)));vec3 kk=kin(one(o).g);top=e<0.?up:top;
    // a skin with light on it, and something clear inside
    vec2 ax=vec2(clamp(q.x,-L,L),0.),nq=(q-ax)/R;nq=nq*rot(a);float hd=h2(i+7.7);vec3 N=normalize(vec3(nq,.15+z));float df=pow(sat(dot(N,normalize(vec3(-.45,.60,.66)))),1.7),sp=pow(sat(dot(N,normalize(vec3(-.32,.42,.85)))),46.);
    vec3 v=(kk*(.05+.50*df)*(.75+.5*n2(q*vec2(22.,40.)+h*9.))*mix(.65,1.25,hd)+mix(kk,vec3(1.),.6)*sp*.75+mix(kk,vec3(.55,.75,1.),.5)*pow(1.-z,2.5)*.30)*ss(.0,-.012,e);v+=kk*(exp(-pow((e+.012)/.013,2.))*.45*(.40+.50*ss(-.1,.1,q.y))*(.55+.75*h2(i+23.))+(.055+.14*(1.-z)*(1.-z)+.10*n2(q*55.+h*9.)*z)*ss(.0,-.02,e))+mix(kk,vec3(1.,.9,.7),.45)*dna*.16;rod=mix(rod,v,ss(.012,-.004,e))+v*ss(-.004,.012,e)*(1.-in_);if(e<0.)in_=1.;}
  // the jelly they live on
  {float j=fbm2(P*.55+vec2(uT*.01,3.)),j2=fbm2(P*2.3+j*3.);col+=mix(vec3(.010,.030,.050),vec3(.035,.065,.085),j)*(.5+.9*j2)+vec3(.05,.14,.17)*pow(1.-abs(j2*2.-1.),8.)*.35;}
  col=mix(col,col*.25,in_)+rod*(.80+.45*n2(P*.5+c.a*3.));
  // the drug
  float dr=c.b*(.55+.75*n2(P*1.7+vec2(uT*.05,-uT*.03)));vec3 V=mix(vec3(.34,.16,1.),vec3(.85,.20,1.),uK.y);col+=V*dr*(.20+.24*pow(.5*n3(vec3(rot(.6)*P*1.9+w,uT*.12))+.5*n3(vec3(rot(1.9)*P*4.3-w*1.7,uT*.17+4.)),2.)*1.5);float front=length(vec2(at(P+vec2(.12,0)).b-at(P-vec2(.12,0)).b,at(P+vec2(0,.12)).b-at(P-vec2(0,.12)).b));float wisp=n3(vec3(rot(.8)*P*5.,uT*.25))*.6+n3(vec3(P*17.,uT*.4))*.4;col+=V*ss(.05,.9,front)*wisp*wisp*1.5*(.5+.9*step(.80,h2(floor(P*90.))));
  col=col*e_+vec3(.02,.05,.10)*(1.-e_)*.4*n2(P*2.);return vec4(col,t);}
`,
};
