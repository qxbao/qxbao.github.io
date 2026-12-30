// The way from one age to the next. Each join has a cut of its own, taken from what happens there: a window breaks, a shutter turns, a curtain parts.
// Every cut is driven by the scroll, forwards and back, and is exactly the old world at 0 and exactly the new one at 1.
import { HEAD, NOISE } from './common.js';

// keyed by the world that is being entered
export const CUT = { clockwork: 'glass', doubt: 'lid', cave: 'iris', tragedy: 'fall', shadow: 'curtain', sils: 'lid', god: 'burn', void: 'sink', others: 'door', rope: 'tear', river: 'water', donkey: 'fold', room: 'door', snake: 'twist', arm: 'water', prison: 'bars', machine: 'cells', dream: 'water', abyss: 'fall', hammer: 'lid', trial: 'glass', stone: 'tear', turin: 'drip', letters: 'burn', white: 'smoke', why: 'ink', demon: 'twist', shards: 'glass', sums: 'cells', veil: 'iris', village: 'burn', desk: 'lid', unborn: 'water' };

const PRE = `${HEAD}in vec2 v;out vec4 o;${NOISE}
uniform sampler2D uA,uB;uniform vec2 uRes;uniform float uX,uT;uniform vec3 uL;
#define PI 3.14159265
#define sat(x) clamp(x,0.,1.)
#define ss sst
vec2 S;float M;
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
vec3 hue(float h){return .5+.5*cos(6.28318*(h+vec3(0.,.33,.67)));}
// past its edge a picture goes on in a mirror
vec2 mir(vec2 p){vec2 q=p/S+.5;return 1.-abs(mod(q,2.)-1.);}
vec3 one(sampler2D t,vec2 p){return min(textureLod(t,mir(p),0.).rgb,vec3(12.));}
vec3 A(vec2 p,float k){return k<.0005?one(uA,p):vec3(one(uA,p*(1.+k)).r,one(uA,p).g,one(uA,p*(1.-k)).b);}
vec3 B(vec2 p,float k){return k<.0005?one(uB,p):vec3(one(uB,p*(1.+k)).r,one(uB,p).g,one(uB,p*(1.-k)).b);}
float ln(float d,float w){return ss(w*1.7,w*.2,abs(d));}
`;
const END = `
void main(){S=uRes/min(uRes.x,uRes.y);M=.5*length(S);vec2 p=(v-.5)*S;float m=0.;vec3 c=cut(p,length(p)+1e-4,atan(p.y,p.x),uX,sin(PI*uX),m);o=vec4(max(c,0.),mix(textureLod(uA,v,0.).a,textureLod(uB,v,0.).a,m));}`;

const BODY = {
  // the picture was a pane all along
  glass: `vec3 cut(vec2 p,float r,float a,float x,float be,out float m){float K=3.1;vec2 g=p*K+7.3,i=floor(g),f=g-i,id=vec2(0),ct=vec2(0);float d1=9.,d2=9.;
    for(int y=-1;y<=1;y++)for(int q=-1;q<=1;q++){vec2 n=vec2(q,y),h=vec2(h2(i+n),h2(i+n+31.7))*.84+.08,w=n+h-f;float l=length(w);if(l<d1){d2=d1;d1=l;id=i+n;ct=i+n+h;}else d2=min(d2,l);}
    ct=(ct-7.3)/K;float h=h2(id+5.),e=(d2-d1)*.5/K,t=sat(x*1.78-length(ct-vec2(.12,.04))*.55-h*.24),op=t*t*.34;vec2 q=p-ct;q=rot(t*(h-.5)*2.4)*q*(1.+t*.7);q+=ct+vec2((h-.5)*.2*t,t*t*.55);
    m=ss(-.002,.002,op-e);vec2 tl=vec2(h-.5,h2(id+9.)-.5);vec3 s=A(q,.012*t)*(1.+t*dot(tl,normalize(p-ct+1e-4))*2.2);vec3 c=mix(s,B(p*(1.+.22*(1.-x)),.01*be),m);
    float on=ss(0.,.10,x-length(ct)*.05)*(1.-ss(.80,1.,x)),w=.0016+.002*t;c+=(vec3(.75,.88,1.)*ln(e-op,w)*(.45+1.5*h)+hue(h+e*9.+x)*ln(e-op-.012,w*.7)*.5+hue(h+.4)*ln(e-op-.026,w*.5)*.3)*on*step(.0,e-op+w);return c;}`,
  // nine blades close on one time and open on another
  iris: `vec3 cut(vec2 p,float r,float a,float x,float be,out float m){float u=x<.5?1.-ss(0.,.5,x):ss(.5,1.,x),R=u*M*1.12,N=9.,sg=6.28318/N,an=a+x*2.6;float k=mod(an,sg)-sg*.5,d=r*cos(k)-R;m=step(.5,x);
    vec3 pic=x<.5?A(p*(1.-.32*ss(0.,.5,x)),.02*(1.-u)):B(p*(1.+.35*(1.-ss(.5,1.,x))),.02*(1.-u));float D=max(d,0.),bl=(an-D*1.9)/sg,id=floor(bl),fb=fract(bl);
    vec3 st=mix(hue(.08+id*.05+D*.4),uL,.55);vec3 b=st*(ln(abs(fract(D*30.+fb*1.6)-.5),.09)*.20+ln(abs(fract(fb*7.)-.5),.07)*.12)*(.35+.65*fb);b+=st*ln((fb-.5+.5*sign(fb-.5)*-1.)*sg*(R+D+.03),.0022)*1.1;b+=st*exp(-fb*7.)*.10;
    vec3 c=mix(pic,b,ss(-.001,.002,d));c+=uL*(ln(d,.0022)*1.3+ln(d-.010,.0012)*.6+exp(-abs(d)*26.)*.20)*sat(be*3.);return c;}`,
  // straight down
  fall: `vec3 cut(vec2 p,float r,float a,float x,float be,out float m){float R=mix(-.10,M*1.35,pow(x,1.7));R+=be*(.05*sin(a*5.+uT*.5+log(r)*3.)+.10*(n2(p/r*2.4+uT*.12)-.5));float z=exp(-1.7*x);vec3 s=vec3(0);
    for(int i=0;i<6;i++){float f=float(i)/6.;s+=A(rot(x*.9+be*.05*f)*p*z*(1.-f*.26*be),.02*be);}s/=6.;s/=1.+4.2*sat(be*1.6)*ss(.25,1.,dot(s,vec3(.3,.5,.2)))*dot(s,vec3(.3,.5,.2));vec3 n=B(rot(-(1.-x)*1.3)*p*exp(1.5*(1.-x)),.02*(1.-x));float d=r-R;m=ss(.012,-.012,d);
    vec3 c=mix(s*(1.-.75*be*exp(-max(d,0.)*4.)),n*(1.-.5*be*exp(max(-R,-abs(d))*5.)),m);float l=log(r),tw=a*3./PI;
    for(int j=0;j<3;j++){float f=float(j);c+=mix(uL,mix(vec3(.30,.25,1.),vec3(1.,.25,.55),.5+.5*sin(l*2.+f*2.)),.7)*ln(abs(fract(l*(2.2+f)-x*(5.+f*2.)+tw*(f-1.)*.5)-.5),.030)*be*.42*ss(.0,.5,r);}
    c+=uL*(ln(d,.003)*1.4+exp(-abs(d)*20.)*.28)*sat(be*3.);for(int j=1;j<5;j++){float f=float(j);c+=hue(.05+f*.09)*ln(d-.017*f*f*.5,.0014)*be*.5;}return c;}`,
  // the house goes dark and the cloth parts
  curtain: `vec3 cut(vec2 p,float r,float a,float x,float be,out float m){float H=S.x*.5+.01,sx=p.x<0.?-1.:1.,u=abs(p.x),e=ss(.12,1.,x)*(H+.16);e+=be*(.030*sin(p.y*4.+uT*.6+sx)+.05*p.y);e=max(e,0.);float q=(u-e)/max(H-e,.02)*H;m=1.-step(e,u);
    float ph=q*30.+.9*sin(p.y*2.+sx*2.+uT*.3)*be,fo=sin(ph),cl=ss(0.,.22,x);vec3 s=A(vec2(sx*(q+.012*cl*cos(ph)),p.y+.02*fo*cl),.012*be);s*=mix(1.,.20+.55*pow(.5+.5*fo,1.6),cl);
    vec3 cc=mix(vec3(1.,.16,.22),uL,.25+.3*fo);s+=cc*cl*(ln(abs(fract(ph/6.28318*3.+n2(vec2(q*9.,p.y*3.))*.7)-.5),.075)*.34*(.4+.6*fo)+ln(cos(ph)*.03,.0016)*step(0.,fo)*.6)*(1.-ss(.9,1.,x));
    vec3 c=mix(s,B(p*(1.+.30*(1.-x)),.012*be)*(.35+.65*ss(.2,.8,x)),m);float d=u-e;for(int j=0;j<4;j++){float f=float(j);c+=mix(uL,vec3(1.,.3,.3),f*.22)*ln(d-f*.009-.003*sin(p.y*60.+f*2.),.0014)*sat(be*3.)*ss(0.,.05,e)*(1.-f*.2);}c+=uL*exp(-abs(d)*16.)*.22*be*ss(0.,.1,e);return c;}`,
  // an eye that had been shut
  lid: `vec3 cut(vec2 p,float r,float a,float x,float be,out float m){float h=mix(-.04,1.45*max(S.y,1.),pow(x,2.1)),W=mix(.75,4.2,x)*max(S.x*.56,.6),y=p.y+.05*be*cos(p.x*2.6);float d=abs(y)-h*(1.-p.x*p.x/(W*W));m=ss(.003,-.003,d);
    float sh=ss(0.,.55,x)*(1.-ss(.8,1.,x));vec3 s=A(p*(1.-.12*x)+vec2(0.,-sign(y)*h*.35*be*.4),.014*be)*mix(1.,.16+ss(0.,.6,d),ss(0.,.3,x));
    vec3 n=B(p*(1.+.45*(1.-x)),.018*(1.-x))*ss(0.,.35,x);vec3 c=mix(s,n,m);float D=max(d,0.);
    for(int j=0;j<3;j++){float f=float(j);c+=mix(uL,vec3(1.),.3-.1*f)*ln(d-.010*f*(1.+f)-.004*n2(vec2(p.x*7.+f,uT*.2)),.0016-.0003*f)*sh*(1.-f*.3);}
    // lashes: each one bends away from the middle and thins out
    for(int j=0;j<2;j++){float f=float(j),lx=p.x-sign(p.x)*D*D*(1.1+.5*f)-p.x*D*1.5,g=lx*(19.+f*8.)+f*.4,i=floor(g),hh=h1(i+f*17.),len=.10+.13*hh,la=(fract(g)-.5+(hh-.5)*.5)/(19.+f*8.);c+=mix(uL,hue(.9+hh*.25),.35)*ln(la,.0022*(1.-D/len))*step(D,len)*step(0.,d)*sh*(.95-.4*f);}
c+=uL*exp(-abs(d)*18.)*.22*sh;return c;}`,
  // paper
  burn: `vec3 cut(vec2 p,float r,float a,float x,float be,out float m){float n=fbm2(p*2.1+vec2(3.,uT*.02))*.75+.16*n2(p*17.)+.05*n2(p*61.),f=sat((n-.12)/.80)*.62+.38*sat(length(p-vec2(-.1,-.25))/(M*1.25)),d=f-mix(-.10,1.12,x);m=ss(.004,-.004,d);
    float D=max(d,0.),ch=ss(.12,.015,D)*sat(be*4.);vec2 cu=vec2(n2(p*6.)-.5,n2(p*6.+9.)-.5)*ch*.05;vec3 s=A(p+cu,.0)*(1.-.94*ch);s+=vec3(1.,.42,.14)*ch*ln(abs(fract(d*62.+n2(p*30.)*.6)-.5),.10)*.30;vec3 n_=B(p*(1.+.12*(1.-x)),.008*be);
    vec3 c=mix(s,n_*(1.-.55*be*exp(d*22.)),m);float fl=.7+.3*n2(p*9.+vec2(0.,-uT*1.1));c+=(vec3(2.1,1.15,.42)*ln(d-.003,.0035)+vec3(1.4,.42,.10)*exp(-abs(d-.004)*85.)*.75+vec3(.8,.12,.05)*exp(-abs(d)*20.)*.28)*fl*sat(be*4.);
    vec2 g=p*vec2(16.,11.)+vec2(sin(p.y*7.+uT*.5)*.5,-uT*.8-x*6.),i=floor(g),q=fract(g)-.5;float h=h2(i);q+=vec2(h-.5,h2(i+3.)-.5)*.6;c+=vec3(1.8,.75,.2)*ss(.055,.0,length(q))*step(.62,h)*ss(-.30,-.02,d)*ss(.10,-.02,d)*be;return c;}`,
  // everything that stood there goes down one hole
  sink: `vec3 cut(vec2 p,float r,float a,float x,float be,out float m){float R0=M*1.2,R=R0*pow(1.-x,1.35),k=R/R0,q=r/max(R,1e-3);float d=r-R;m=ss(-.004,.004,d);vec2 u=rot(-(5.*x*(1.-.55*q)))*p/max(k,.002);u*=1.+.6*x*q*q*-.4;vec3 s=A(u,.02*be)*(1.-.55*x*q);
    vec2 w=p*(1.-.55*be*R*R/(r*r+.02));vec3 n=B(rot(be*.5*exp(-max(d,0.)*5.))*w,.02*be);n*=1.-.85*be*exp(-max(d,0.)*3.2);vec3 c=mix(s,n,m);float on=sat(be*3.);
    for(int j=0;j<7;j++){float f=float(j),e=d-.011*f*(1.+.25*f)-.012*be*sin(a*2.+f*1.1-uT*(1.1-.1*f)+x*9.);c+=mix(uL,hue(.02+f*.07),.4)*ln(e,.0016)*on*(1.-f*.12)*(.45+.55*sin(a+uT*.7+f*.8));}
    c+=uL*(exp(-abs(d)*30.)*.55+ln(d,.003))*on;c+=uL*.0012/(r*r+.0012)*ss(.55,.9,x)*(1.-ss(.92,1.,x));return c;}`,
  // along the rope
  tear: `vec3 cut(vec2 p,float r,float a,float x,float be,out float m){vec2 n=normalize(vec2(-.22,1.)),t=vec2(n.y,-n.x);float s=dot(p,t),y=dot(p,n)+.03,j=.10*(n2(vec2(s*3.1,2.))-.5)+.035*(n2(vec2(s*14.,5.))-.5)+.012*(n2(vec2(s*60.,8.))-.5);y+=j;
    float w=pow(x,1.9)*(M*1.25),lead=ss(0.,.22,x-.10*abs(s));w*=lead;float sg=y<0.?-1.:1.,d=abs(y)-w;m=ss(.002,-.002,d);vec2 q=p-n*sg*w;q=rot(sg*.16*x*lead)*q;vec3 c=mix(A(q,.012*be)*(1.-.55*be*exp(-max(d,0.)*9.)),B(p*(1.+.35*(1.-x)),.014*be)*(1.-.6*be*exp(-max(-d,0.)*6.)),m);
    float on=lead*sat(be*4.);for(int i=0;i<6;i++){float f=float(i),e=d+.004-.007*f-.010*(n2(vec2(s*(22.+f*9.),f*3.+uT*.1))-.5);c+=mix(vec3(1.,.92,.78),uL,f*.17)*ln(e,.0013)*on*(1.-f*.13);}
    // threads that have not let go yet
    float th=abs(fract(s*13.)-.5),hh=h1(floor(s*13.)),hold=ss(.05+.42*hh,.0+.42*hh,w);c+=uL*ln((th-.5+.46)*.08+.004*sin(y*60.+hh*9.),.0011)*m*hold*on*.9;c+=uL*exp(-abs(d)*24.)*.18*on;return c;}`,
  water: `vec3 cut(vec2 p,float r,float a,float x,float be,out float m){vec2 o_=vec2(.06,-.08),q=p-o_;r=length(q)+1e-4;float R=mix(-.25,M*1.45,x),wb=.10*(n2(q/r*2.+uT*.15)-.5)+.03*sin(a*4.+uT*.6),d=r-R+wb*be,env=exp(-abs(d)*3.6)*sat(be*3.),wv=sin(d*46.);vec2 k=q/r*wv*env*.050;m=ss(.10,-.10,d);
    vec3 c=mix(A(p+k,.05*env),B(p-k*1.2+q*.25*(1.-x)*ss(1.,0.,x),.05*env),m);c*=1.+wv*env*.35;float l=abs(fract(d*46./6.28318+.1*n2(p*8.))-.5);c+=hue(.55+d*1.4+.05*sin(a*3.))*ln(l,.060)*env*env*.75;c+=uL*ln(l-.12,.03)*env*env*.45;
    c+=vec3(.8,.95,1.)*pow(max(wv,0.),14.)*env*(.2+.8*pow(.5+.5*sin(a*3.+uT*.4),3.))*.55;return c;}`,
  fold: `vec3 cut(vec2 p,float r,float a,float x,float be,out float m){float N=5.,sg=6.28318/N,k=ss(0.,.42,x)*(1.-ss(.58,1.,x)),aa=a+x*2.4+uT*.05,z=abs(mod(aa,sg)-sg*.5);vec2 f=r*vec2(cos(z),sin(z));for(int i=0;i<2;i++){f=abs(f-vec2(.26,.10)*(1.+.2*sin(uT*.2)))-.03;f=rot(.7+x*1.2)*f;}vec2 q=mix(p,f*1.35,k);
    float pe=r*(1.+.30*cos(aa*N)*be)-mix(-.15,M*1.4,x);m=ss(.02,-.02,pe);vec3 c=mix(A(q,.02*be),B(q,.02*be),m);c+=hue(z*.9+r*.7+x)*(ln(z*r,.0016)+ln((z-sg*.5)*r,.0016))*k*.7;for(int j=0;j<5;j++){float g=float(j);c+=mix(uL,hue(.1*g+.7),.5)*ln(pe-.020*g*(1.+.3*g),.0017)*sat(be*3.)*(1.-.17*g);}return c;}`,
  // somebody left a door in the picture
  door: `vec3 cut(vec2 p,float r,float a,float x,float be,out float m){float z=exp(-2.35*max(S.x,S.y*.55)/1.78*x*x-x*.25*0.);z=min(z,mix(1.,.10,x*x));vec2 q=p*z,H=vec2(.155,.30),b=abs(q-vec2(0.,-.02))-H;float d=max(b.x,b.y),fi=ss(.10,.72,x)*1.5,hx=H.x-abs(q.x),cw=cos(fi),lw=H.x*cw,on=ss(0.,.10,x)*(1.-ss(.9,1.,x));
    vec3 c=A(q,.010*be);c*=1.-.45*be*exp(-max(d,0.)*3.);m=0.;vec3 li=mix(uL,vec3(1.,.95,.85),.3);
    if(d<0.){if(hx<lw){float u=hx/max(cw,.02),sx=q.x<0.?-1.:1.;float yy=(q.y+.02)*(1.+.55*sin(fi)*(u/H.x));vec2 w=vec2(sx*(H.x-u),yy-.02);c=A(w,0.)*(1.-.75*sin(fi));vec2 pn=abs(vec2(u-H.x*.5,abs(yy)-.145))-vec2(.052,.105);float pd=max(pn.x,pn.y);c+=li*on*(ln(pd,.0012)*.7+ln(pd-.007,.0008)*.4)*(.5+.5*cw)+li*on*ln(abs(yy)-.30,.0012)*.8;}
      else{m=1.;c=B(p*mix(1.7,1.,ss(0.,1.,x)),.012*be)*(.6+.4*x)+li*.10*be;}c+=li*ln(hx-lw,.0018)*on*1.2;}
    c+=li*on*(ln(d,.0016)*1.3+ln(d-.014,.0010)*.7+ln(d-.024,.0008)*.4)*step(-.003,d);float gl=exp(-max(d,0.)*7.)*step(0.,d)*sin(fi);c+=li*gl*.30*on;
    // the light it lets out lies on the ground
    float fy=-.32-q.y;if(fy>0.){float fw=abs(q.x)-H.x-fy*.9;c+=li*ss(.02,-.03,fw)*exp(-fy*4.)*sin(fi)*on*(.10+.5*ln(abs(fract(fy*26.)-.5),.09));}return c;}`,
  twist: `vec3 cut(vec2 p,float r,float a,float x,float be,out float m){float w=be*3.4*exp(-r*1.5);vec2 q=rot(w)*p;float f=abs(fract((a-w)*2./6.28318+log(r+.05)*.75+x*.5)-.5)*2.,d=(f-mix(-.10,1.10,x))*min(r,.6)*.9;m=ss(.006,-.006,d);
    vec3 c=mix(A(q*(1.-.25*x),.02*be)*(1.-.5*be*exp(-max(d,0.)*12.)),B(q*(1.+.4*(1.-x)),.02*be)*(1.-.5*be*exp(-max(-d,0.)*12.)),m);float on=sat(be*3.);for(int j=0;j<6;j++){float g=float(j);c+=mix(uL,hue(.94+g*.07+r*.3),.45)*ln(d-.010*g*(1.+.2*g)*(.4+r),.0015)*on*(1.-.15*g);}
    // scales, going the way the body goes
    vec2 g=vec2((a-w)*2./6.28318*9.+log(r+.05)*6.75,log(r+.05)*9.-x*8.);vec2 gi=fract(g)-.5;c+=hue(.95+r*.3)*ln(length(gi)-.42,.045)*be*.16*ss(.05,.4,r)*exp(-abs(d)*9.);return c;}`,
  bars: `vec3 cut(vec2 p,float r,float a,float x,float be,out float m){float W=.118,g=p.x/W+.5,i=floor(g),h=h1(i+3.),e=(.5-abs(fract(g)-.5))*W,dr=mod(i,2.)<.5?1.:-1.,t=sat(x*1.75-abs(i)*.045-h*.22);t=t*t*(3.-2.*t);float tip=.16+.22*h1(i+17.),y=p.y-dr*t*(S.y*1.02+tip),on=ss(0.,.10,x)*(1.-ss(.80,.97,x)),ed=abs(y+dr*tip*ss(0.,.15,t)*pow(e/(W*.5),1.6))-S.y*.5;m=t<=0.?0.:ss(-.002,.002,ed);
    vec3 s=A(vec2(p.x,y),.0)*(1.-.45*be*ss(.03,.0,e));vec3 n=B(p*(1.+.25*(1.-x)),.014*be)*(1.-.6*be*ss(.05,.0,e));vec3 c=mix(s*(1.-.6*be*ss(.14,0.,-ed)),n,m);
    // iron, cut in lines
    float bw=(.007+.016*h1(i+floor(fract(g)+.5)+31.))*on*(.8+.4*n2(vec2(p.y*5.,i))),ir=step(e,bw);c=mix(c,vec3(0.),ir*.94);c+=uL*ir*ln(abs(fract(p.y*42.+e*50.+i*.3)-.5),.10)*.30*(1.-e/max(bw,1e-3))+uL*ln(e-bw,.0011)*on*(.25+.6*n2(vec2(p.y*3.-uT*.4,i*3.)));return c;}`,
  // a compound eye: the facets are small in the middle and grow outwards
  cells: `vec3 cut(vec2 p,float r,float a,float x,float be,out float m){float N=19.,w=6.28318/N,lr=log(r+.02),tw=.42;vec2 q=vec2((a+tw*lr)/w,lr/w),s=vec2(1.,1.7320508),g=mod(q,s)-s*.5,h=mod(q-s*.5,s)-s*.5,c0=dot(g,g)<dot(h,h)?g:h,id=q-c0;vec2 ab=abs(c0);float hd=max(ab.x,dot(ab,vec2(.5,.8660254))),rr=exp(id.y*w)-.02,aa=id.x*w-tw*id.y*w,rn=h2(vec2(floor(mod(id.x+.01,N)*2.+.5),floor(id.y*2.+.5))+50.);vec2 ct=max(rr,0.)*vec2(cos(aa),sin(aa));
    float t=sat(x*2.15-rr*.72-rn*.34),op=t*t*(3.-2.*t)*.60,d=hd-op;m=ss(.012,-.012,d)*step(.001,t);
    vec3 c=mix(A(ct+(p-ct)*(1.-.6*t),.02*t)*(1.-.65*t),B(p+(p-ct)*1.1*(1.-t),.015*be),m);float fr=1.-t;c+=mix(uL,hue(.4+rn*.3),.4)*(ln(d,.026)*step(.001,t)*fr*fr*1.3+exp(-max(d,0.)*16.)*(1.-m)*step(.001,t)*fr*t*.5)*ss(0.,.10,x);return c;}`,
  drip: `vec3 cut(vec2 p,float r,float a,float x,float be,out float m){float n=sat((n2(vec2(p.x*6.5,3.))*.7+.3*n2(vec2(p.x*19.,9.))-.15)/.70),yt=S.y*.5-p.y,of=S.y*1.08*pow(x,mix(.75,2.8,n)),d=yt-of;m=ss(.003,-.003,d);float D=max(d,0.);float sq=of*exp(-D*1.1)*.0+of;vec3 s=A(vec2(p.x+.010*be*sin(p.y*20.+uT*.6),p.y+sq),.010*be);s*=1.+.25*be*sin(D*30.)*exp(-D*4.);
    vec3 b=B(p+vec2(0.,.10*(1.-x)),.010*be)*(1.-.55*be*exp(d*7.));vec3 c=mix(s,b,m);float on=sat(be*4.);for(int j=0;j<6;j++){float f=float(j);c+=mix(uL,hue(.52+f*.06),.5)*ln((d-.016*f*(1.+.3*f))*.55,.0015)*on*(1.-.15*f);}
    float cl=abs(fract(p.x*60.+.4*n2(vec2(p.x*20.,p.y*2.)))-.5);c+=uL*ln(cl,.09)*exp(d*3.)*m*be*.22;c+=uL*exp(-abs(d)*22.)*.20*on;return c;}`,
  smoke: `vec3 cut(vec2 p,float r,float a,float x,float be,out float m){vec2 q=p*1.5+vec2(0.,-uT*.03),w=vec2(fbm2(q),fbm2(q+7.7))-.47;float n=sat((fbm2(p*1.3+w*1.9+vec2(0.,-uT*.025))-.18)/.60);m=ss(0.,.36,x*1.36-n);vec3 c=mix(A(p+w*x*.95+vec2(0.,-.12*x*x),.03*x)*(1.-.35*be),B(p-w*(1.-x)*.95,.03*(1.-x)),m);
    float l=abs(fract(n*11.-x*2.)-.5),k=be*(1.-abs(m*2.-1.)*.75);c+=mix(uL,vec3(.85,.9,1.),.5+.4*sin(n*20.))*ln(l,.055)*k*.42;c+=vec3(.7,.75,.85)*k*.05;return c;}`,
  // a drop in water, and the drop has a coastline
  ink: `vec3 cut(vec2 p,float r,float a,float x,float be,out float m){vec2 q=p*2.;vec2 w=vec2(fbm2(q+uT*.02),fbm2(q+5.2-uT*.02))-.47;float n=sat((fbm2(p*2.4+w*2.6)-.15)/.65),f=n*.55+.45*sat(r/(M*1.02)),d=f-mix(-.08,1.08,x);m=ss(.006,-.006,d);vec3 c=mix(A(p+w*.10*be,.010*be)*(1.-.6*be*exp(-max(d,0.)*9.)),B(p*(1.+.35*(1.-x))-w*.16*be,.014*be)*(1.-.45*be*exp(-max(-d,0.)*10.)),m);
    float on=sat(be*3.5);for(int j=0;j<8;j++){float g=float(j);c+=mix(uL,hue(.58+g*.06),.55)*ln((d-.014*g*(1.+.16*g))*.5,.0011)*on*(1.-.11*g);}for(int j=1;j<4;j++){float g=float(j);c+=uL*ln((d+.018*g)*.5,.0009)*on*(.45-.1*g);}return c;}`,
};
export const wrap = (body) => PRE + body + END;
export const cut = (k) => wrap(BODY[k]);
