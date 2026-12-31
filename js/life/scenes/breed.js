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
  // at this size every one of them can be told apart, the way an electron beam shows them: a skin that is wrinkled and dull, brightest where it turns away, hairs, a waist where one is becoming two
  float top=-1.,in_=0.,sh=0.,ed=0.;vec3 rod=vec3(0.);vec2 g0=floor(P/.40);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 i=g0+vec2(x,y),h=vec2(h2(i+3.1),h2(i+47.7));vec2 o=(i+.5+(h-.5)*.62)*.40;vec4 s=one(o);float up=h2(i+91.3),big=ss(.16,.62,s.r),dr_=s.b;bool husk=big<.35&&dr_>.12&&h2(i+5.3)>.35;if(big<.05&&!husk)continue;if(husk)big=1.;
    float a=3.6*n2(o*.42+3.)+1.3*n2(o*1.3+11.)+(h.x-.5)*.9+.03*sin(uT*.7+h.y*40.);vec2 q=rot(a)*(P-o);float L=(.15+.13*h.y)*big,R=.104*(.55+.45*big)*(husk?.92:1.),split=husk?0.:step(.66,h.y);q.y+=(h.x-.5)*.9*q.x*q.x*2.2;float wa=n2(vec2(q.x*26.+h.x*50.,q.y*9.))-.5;q.y*=1.+.75*split*exp(-pow(q.x/.040,2.));float e=length(vec2(max(abs(q.x)-L,0.),q.y))-R+wa*(husk?.034:.010);
    // its shadow on whatever is lower
    vec2 qs=rot(a)*(P-o-vec2(.035,-.045));qs.y+=(h.x-.5)*.9*qs.x*qs.x*2.2;float es=length(vec2(max(abs(qs.x)-L,0.),qs.y))-R;if(up>top)sh=max(sh,ss(.07,-.03,es)*(husk?.4:1.));
    // hairs, and at one end the thing it swims with
    if(!husk&&e>0.&&up>top-.3){vec2 ax=vec2(clamp(q.x,-L,L),0.),d=q-ax;float an=atan(d.y,d.x),lon=q.x*70.+an*7.,hr=ss(.30,.06,abs(fract(lon+3.*n2(vec2(lon*.3,e*40.)))-.5))*ss(.065*h2(vec2(floor(lon),h.x*99.)),.0,e);ed=max(ed,hr*.50);float fx=-q.x-L-R;if(fx>-.02&&h.x>.35){float fy=q.y-.030*sin(fx*38.-uT*7.+h.y*30.)*ss(.0,.05,fx);ed=max(ed,ss(.0055,.0015,abs(fy))*ss(.24,.05,fx)*.85);}}
    if(e>.012||up<top)continue;float z=sqrt(max(1.-pow(max(e+R,0.)/R,2.),0.)),in2=ss(.006,-.004,e);vec3 kk=kin(one(o).g);
    vec2 ax=vec2(clamp(q.x,-L,L),0.),nq=(q-ax)/R;nq=nq*rot(a);
    // folds that run round it, and pits
    vec2 w2=vec2(q.x*30.,q.y*17.)+h*50.;float b0=fbm2(w2),bx=fbm2(w2+vec2(.35,0.))-b0,by=fbm2(w2+vec2(0.,.35))-b0;vec2 bn=vec2(bx,by)*rot(a);vec3 N=normalize(vec3(nq-bn*(husk?5.0:1.7),.22+z*(husk?.55:1.)));
    float df=sat(dot(N,normalize(vec3(-.50,.62,.55)))),rim=pow(1.-sat(N.z),1.7),g=h2(floor(P*330.));vec3 k=mix(vec3(dot(kk,vec3(.33))),kk,.62);
    vec3 v=k*(.06+.90*df*df+.14*df)+mix(k,vec3(.95,1.,1.),.45)*rim*(.20+.55*df)+k*.10*b0;v*=(.70+.55*h2(i+7.7))*(.80+.40*g)*mix(1.,.62,ss(.02,-.35,q.y/R)*.6);if(split>.5)v*=1.-.55*exp(-pow(q.x/.018,2.));
    if(husk){float hole=ss(.52,.66,fbm2(w2*.35+9.));v=mix(v*vec3(.62,.50,.80)*.50,vec3(.006,.004,.014),hole*.9);}
    rod=mix(rod,v,in2);in_=max(in_*(1.-in2),in2);if(e<0.){top=up;ed*=.0;}}
  // the ground: slime that has dried into threads and sheets
  {vec2 u=P*1.6;vec2 w3=vec2(fbm2(u+3.),fbm2(u+9.));float f=fbm2(u*1.3+2.2*w3),t1=pow(1.-abs(f*2.-1.),9.),f2=fbm2(u*4.2+3.*w3.yx),t2=pow(1.-abs(f2*2.-1.),10.),gx=fbm2(u*4.2+3.*w3.yx+vec2(.12,-.1))-f2;vec3 gd=mix(vec3(.010,.022,.034),vec3(.040,.075,.090),f);col+=gd*(.55+3.2*max(gx,0.)*4.)+vec3(.16,.27,.30)*(t1*.55+t2*.30)*(.5+.7*n2(P*3.));}
  col*=1.-.80*sh;col=mix(col,vec3(.55,.80,.82)*.55,ed*(1.-in_)*.8);col=mix(col,rod,in_)*(.80+.40*n2(P*.5+c.a*3.));
  // the drug
  float dr=c.b*(.55+.75*n2(P*1.7+vec2(uT*.05,-uT*.03)));vec3 V=mix(vec3(.34,.16,1.),vec3(.85,.20,1.),uK.y);col+=V*dr*(.20+.24*pow(.5*n3(vec3(rot(.6)*P*1.9+w,uT*.12))+.5*n3(vec3(rot(1.9)*P*4.3-w*1.7,uT*.17+4.)),2.)*1.5);float front=length(vec2(at(P+vec2(.12,0)).b-at(P-vec2(.12,0)).b,at(P+vec2(0,.12)).b-at(P-vec2(0,.12)).b));float wisp=n3(vec3(rot(.8)*P*5.,uT*.25))*.6+n3(vec3(P*17.,uT*.4))*.4;col+=V*ss(.05,.9,front)*wisp*wisp*1.5*(.5+.9*step(.80,h2(floor(P*90.))));
  col=col*e_+vec3(.02,.05,.10)*(1.-e_)*.4*n2(P*2.);return vec4(col,t);}
`,
};
