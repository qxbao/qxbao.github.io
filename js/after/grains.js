// The grains of the third page: where each wants to be, and its colour there. js/gl/dust.js moves them; numbers start at 63 so that no world here is mistaken for one on the other two.
import { LAND } from './scenes/city.js';
import { FLOCK, BIRD } from './flock.js';
import { WORKS } from './clock.js';
import { BASE } from './kit.js';
// a world may bring its own grains: { seat, tone } under its number
const own = {};
export const learn = (scene) => { if (scene.grain) own[scene.dust.a] = scene.grain; return scene; };
export const PLACE = (n) => (own[n] ? BASE + own[n].seat + '\nvec3 seat(vec4 h,vec2 id,out float lum){lum=1.;return mine(h,id,lum);}' : OLD);
export const TONE = (n) => (own[n] ? own[n].tone : HUES);
const OLD = `
uniform float uT,uP,uStir;uniform vec3 uRo,uFw,uLamp,uAim;uniform vec4 uK;uniform float uTall;uniform sampler2D uSheet,uBust,uPts;
uniform sampler2D uNor;uniform vec4 uPart[12],uGear,uTime;
${LAND}
float sat_(float x){return clamp(x,0.,1.);}
vec2 turn(vec2 v,float a){float c=cos(a),s=sin(a);return vec2(v.x*c-v.y*s,v.x*s+v.y*c);}
vec3 ball(vec3 h){float a=h.x*6.28318,z=h.y*2.-1.;return vec3(sqrt(1.-z*z)*vec2(cos(a),sin(a)),z);}
vec3 near(vec4 h,vec3 b,vec3 drift){vec3 c=uRo+uFw*b.z*.82;vec3 q=h.xyz*b*2.+drift;return c+mod(q-c,b*2.)-b;}
${FLOCK}${BIRD}${WORKS}
vec3 seat(vec4 h,vec2 id,out float lum){lum=1.;if(uShape==64)return field(h,id,lum);if(uShape==65)return works(h,id,lum);
  if(uShape==63){ivec2 n=textureSize(uPts,0);vec4 a=texelFetch(uPts,ivec2(h.xy*vec2(n)*.99999),0);float k=floor(a.w),f=fract(a.w);vec3 p=a.xyz;vec2 q=p.xz;float sw=swept(q),far=smoothstep(15.2,12.,max(abs(q.x),abs(q.y)));
    if(k<1.5){float s=fell(f);float on=power(q),g=wood(q)*(1.-sw);
      // it falls: first straight down, then the dust of it hangs in the air for a while
      float y=p.y*mix(1.,.09,s);p.y=y+.004;float air=s*(1.-smoothstep(f+.03,f+.09,uK.w));p+=air*vec3(.5*(h.z-.5),.10+.35*h.w*h.w,.5*(fract(h.z*31.)-.5));
      if(k<.5){lum=(.20+.05*(1.-uK.x)+.25*step(.9,h.z))*(1.-.75*g*step(p.y,.16));lum*=mix(1.,.28,smoothstep(1.,3.,uK.w));lum+=s*(1.-s)*2.;if(air>.05)lum=50.+.5*air;else if(uK.w>.03)lum+=s>.5?50.:0.;if(uK.w>=3.)lum=sw>.02?40.+(.30+.5*step(.8,h.z))*sw:0.;}
      else{lum=on>.5&&s<.1?10.+(.55+1.6*step(.75,h.z))*step(.35,h.w):0.;}}
    else if(k<2.5){lum=power(q)>.5?10.+1.5+1.5*step(.9,h.z):0.;}
    else if(k<3.5){float a_=f*6.28318,v=(.05+.09*h.z)*uT;p.xz+=vec2(cos(a_),sin(a_))*(mod(v+h.w*.5,.5)-.25);float go=step(h.w,1.-uK.x*1.35);lum=go>0.?(h.z>.5?70.:60.)+1.4:0.;}
    else if(k<4.5||k>7.5){float now=k>5.?1.:0.,g=max(wood(q),now*(1.-.0*uK.x))*(1.-sw);p.y*=mix(.25,1.,g);p.y+=sw*(1.-smoothstep(.5,1.6,(uK.w-3.)*46.-(q.y*.86+q.x*.5+21.)))*step(3.,uK.w)*(.4+1.5*h.z);p.xz+=.006*sin(uT*.7+h.zw*40.);
      lum=g>.02?20.+(.12+.42*h.z*h.z+.8*step(.965,h.w))*g*mix(.35,1.,smoothstep(.0,.3,uK.z)):0.;if(h.w>.985&&uK.z>.2){p+=vec3(sin(uT*.31+h.x*50.),.5+.5*sin(uT*.23+h.y*70.),cos(uT*.27+h.z*50.))*.22;lum=10.+1.6*pow(.5+.5*sin(uT*(.7+h.z)+h.x*90.),6.)*g;}}
    else if(k<5.5){float r=pow(.5+.5*sin(uT*(.4+h.z)+h.w*60.),8.);p.y=.012+.02*uK.y;p.xz+=vec2(.10,-.28)*(fract(uT*.03+h.z)-.5);lum=30.+(.10+.9*r)*(.35+.65*uK.x);if(h.w<.35){ // it comes in through the streets
        vec2 e=(vec2(h.z,fract(h.w*97.))*2.-1.)*14.5;float fl=flood(e),w=textureLod(uCity,cu(e),0.).r;p=vec3(e.x,.014+.03*fl*uK.y,e.y);p.xz+=.05*sin(uT*.6+h.xy*40.);lum=w<.004?30.+(.12+1.1*r)*fl:0.;}}
    else if(k<6.5){float s=f>.9?0.:fell(f);p.y=mix(p.y,.01+.02*h.z,s);p.xz+=s*.12*(h.zw-.5);lum=(.55+.6*step(.85,h.z))*(1.-.6*s);if(uK.w>.02)lum+=50.;else if(power(q)>.5&&h.z>.9)lum=11.6;if(uK.w>1.)lum=f>.9?(uK.w>=3.?40.+.8*sw:50.4):0.;}
    else{p.xz+=vec2(.15*sin(uT*.1+h.z*20.),.05*uT);p.xz=mod(p.xz+15.,30.)-15.;lum=(.10+.35*step(.93,h.z))*(1.-.5*uK.x)+(uK.z>.3?20.:0.);}
    lum=floor(lum*.1)*10.+(lum-floor(lum*.1)*10.)*far;return p;}
  if(uShape>=64){ // something out of the ground: a third of the grains are the ground
    float dirt=uK.y,wide=uShape==65?.75:1.;
    if(h.w<.16){vec3 q=vec3((h.xy*2.-1.)*vec2(2.6,1.9),(h.z*2.-1.)*1.5);float a=fract(h.w*97.),cover=step(a,.75);float rr=sqrt(-2.*log(h.x+1e-4)),an_=h.y*6.28318;vec2 ga=rr*vec2(cos(an_),sin(an_));vec3 on=vec3(ga.x*.46*wide,ga.y*.52*wide,-.42+.30*h.z);
      // while it is covered it lies under them; uncovered, they slide off and settle
      float go=smoothstep(a*.6+.02,a*.6+.36,1.-dirt);// what slid off lies in a heap, highest under the thing itself
      vec2 b=vec2(ga.x*.62*wide+.15*(h.z-.5),ga.y*.42);float hp=.30*exp(-dot(b,b)*2.2)+.10*n2(b*3.+5.)+.03*n2(b*17.),dp_=fract(h.z*43.);vec3 low=vec3(b.x,(uShape==65?-.98:-1.28)+hp*(1.-.5*dp_*dp_*dp_),b.y);vec3 p=mix(on,low,go*go);if(cover<.5){p=q;p.y=mod(p.y-uT*.02*(.4+h.z)+1.9,3.8)-1.9;p.x+=.05*sin(uT*.2+h.z*30.);}
      lum=cover<.5?30.+.10+.35*step(.9,h.z):30.+(.35+.9*step(.85,h.z))*mix(1.,.20+.9*pow(n2(p.xz*7.+3.),2.),go)*exp(-dot(p.xz,p.xz)*.45*go);return p;}
    ivec2 n=textureSize(uPts,0),i=ivec2(h.xy*vec2(n)*.99999);vec4 a=texelFetch(uPts,i,0);vec3 nn=normalize(texelFetch(uNor,i,0).xyz+1e-5),p=a.xyz;int k=int(a.w+.5);float tone=0.,mul=1.,see=1.;
    if(uShape==64){vec4 w=uPart[k];vec3 c=k==0?vec3(-.139,-.137,.04):k==1?vec3(.46,.881,-.055):k==2?vec3(.304,.594,.002):k==3?vec3(-.03,-.349,-.17):k==4?vec3(-.2,-.365,.149):k==5?vec3(.062,-.767,-.137):vec3(-.23,-.776,.053);p-=c;p.xy=turn(p.xy,w.w);nn.xy=turn(nn.xy,w.w);p+=c+w.xyz;tone=k==1?1.:0.;}
    if(uShape==66){float o=uK.z;float d=k==0?-1.05:k==1?-.70:k==4?-.36:k==3?-.18:k==5?-.26:k==8?-.02:k==10?.06:k==2?.24:k==6?.52:k==7?.84:mix(-.55,.7,fract(sin(floor(p.x*40.)*12.9+floor(p.y*40.)*78.2)*437.5));p.z+=d*o;if(k==9)p.xy*=1.+.12*o;tone=k==0||k==7?0.:k==4||k==5?1.:k==3||k==6?2.:0.;mul=k==9?2.4:k==0?1.3:.8;if(k!=0&&k!=2)mul*=smoothstep(.0,.25,o);}
    vec3 v=normalize(uRo-p),l=normalize(vec3(-.5,.8,-.7));float nv=dot(nn,v),ri=1.-abs(nv),fr=smoothstep(-.15,.25,nv);lum=(.05+1.15*ri*ri*ri+.50*fr*sat_(dot(nn,l))+.5*step(.985,h.z)*fr)*(.28+.72*fr)*mul;
    // what is still covered shows only here and there
    lum*=mix(1.,step(.72,fract(h.z*57.))*.6,dirt);lum*=uShape==64?mix(.62,.34,uK.x):uShape==66?.62:.9;lum=tone*10.+min(lum,9.);return p+.004*(h.zxy-.5);}
  return vec3(0);}
`;
const HUES = `
  if(uShape==64){float a=h.y*h.y;ink=tone>4.5&&tone<6.5?0.:tone>2.5&&tone<3.5?.6:tone>3.5&&tone<4.5?4.8:tone<1.5?1.35:tone>9.5?1.3:2.3;thin=tone>3.5&&tone<4.5?.34:ink>2.?.55:1.;
    c=tone<.5?mix(vec3(.62,.60,.66),vec3(.95,.84,.70),h.y):tone<1.5?mix(vec3(1.7,.72,.22),vec3(2.,1.25,.60),a):tone<2.5?mix(vec3(.62,.15,.05),vec3(1.05,.40,.14),a):tone<3.5?mix(vec3(.75,.36,.16),vec3(1.2,.66,.30),h.y):tone<4.5?mix(vec3(.16,.10,.14),vec3(.34,.18,.16),h.y):tone<5.5?vec3(1.,.72,.40)*2.2:tone<6.5?vec3(1.,.66,.34):tone<7.5?mix(vec3(.04,.07,.08),vec3(.10,.26,.24),a):tone<8.5?mix(vec3(1.,.42,.10),vec3(1.4,.86,.30),a):tone<9.5?vec3(1.3,.10,.05):vec3(.30,.13,.08);c*=mix(vec3(1.),vec3(.62,.78,1.15),uK.w);}
  else if(uShape==65){float a=h.y*h.y;ink=tone>7.5&&tone<8.5?0.:tone>8.5?1.7:tone>5.5&&tone<6.5?2.6:tone>4.5&&tone<5.5?2.4:tone<1.5?1.7:1.;thin=tone>5.5&&tone<6.5?.6:tone>4.5&&tone<5.5?.7:1.;
    c=tone<.5?mix(vec3(.30,.20,.11),vec3(.78,.56,.30),h.y):tone<1.5?mix(vec3(1.4,.80,.30),vec3(1.9,1.45,.80),a):tone<2.5?vec3(.02,.03,.06):tone<3.5?mix(vec3(.35,.60,1.),vec3(.80,.95,1.3),a):tone<4.5?mix(vec3(1.,.10,.05),vec3(1.,.38,.16),a):tone<5.5?mix(vec3(.60,.34,.26),vec3(1.05,.78,.58),h.y):tone<6.5?vec3(.030,.022,.034):tone<7.5?mix(vec3(1.6,.40,.12),vec3(1.9,.95,.35),a):tone<8.5?vec3(.50,.72,1.):mix(vec3(.75,.045,.040),vec3(1.25,.26,.13),a);}
  else if(uShape>=64){vec3 g=mix(vec3(.46,.54,.68),vec3(.74,.80,.90),h.y),w=uShape==64?(tone<.5?mix(vec3(1.,.70,.44),vec3(1.,.26,.12),h.y*h.y):mix(vec3(1.,.22,.10),vec3(1.,.70,.30),h.y)):uShape==65?(tone<.5?mix(vec3(1.,.56,.14),vec3(1.,.82,.46),h.y):tone<1.5?mix(vec3(1.,.84,.52),vec3(1.,.95,.82),h.y):mix(vec3(.25,.75,1.),vec3(.55,.95,1.),h.y)):(tone<.5?mix(vec3(.46,.42,1.),vec3(.74,.62,1.),h.y):tone<1.5?mix(vec3(.12,.95,.62),vec3(.95,.80,.30),step(.55,h.y)):mix(vec3(1.,.36,.70),vec3(.70,.42,1.),h.y));
    // understood from the middle outwards, grain by grain
    c=tone>2.5?mix(vec3(.62,.38,.20),vec3(.90,.62,.38),h.y)*.8:mix(g,w,smoothstep(h.x*.7,h.x*.7+.3,uK.x));}
  else if(uShape==63)c=tone<.5?mix(vec3(.28,.50,1.),vec3(.62,.80,1.),h.y):tone<1.5?mix(vec3(1.,.52,.16),vec3(1.,.80,.46),h.y):tone<2.5?mix(vec3(.10,.90,.36),vec3(.55,1.,.28),h.y*h.y):tone<3.5?mix(vec3(.10,.55,.95),vec3(.30,1.,.95),h.y):tone<4.5?mix(vec3(.45,.95,1.),vec3(.95,1.,1.),h.y):tone<5.5?mix(vec3(1.,.36,.12),vec3(1.,.70,.40),h.y):tone<6.5?vec3(1.,.16,.08):vec3(1.,.93,.80);
`;
