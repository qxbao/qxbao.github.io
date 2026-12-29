// Up to a million grains. Each has a place it wants to be, which the scene decides, and a body that takes time to get there.
import { HEAD, QUAD, NOISE } from './common.js';

const PLACE = `
uniform float uT,uP,uStir;uniform vec3 uRo,uFw,uLamp,uAim;uniform vec4 uK;uniform sampler2D uBust;
vec3 near(vec4 h,vec3 b,vec3 drift){vec3 c=uRo+uFw*b.z*.82;vec3 q=h.xyz*b*2.+drift;return c+mod(q-c,b*2.)-b;}
// a body made of bones; every grain is told which bone it belongs to and how far along. gN is which way its skin faces
vec3 gN=vec3(0,0,1);float gCoat=0.,gTrail=0.;
vec3 bone(vec3 a,vec3 b,float ra,float rb,float bu,vec4 h){vec3 d=b-a,n=normalize(vec3(-d.y,d.x,1e-4)),m=normalize(cross(normalize(d+1e-5),n));float y=h.y*1.16-.08,e=sqrt(max(1.-pow(max(abs(y-.5)-.42,0.)/.16,2.),0.));
  float r=(mix(ra,rb,clamp(y,0.,1.))+bu*sin(3.1416*clamp(y,0.,1.)))*e*(.93+.07*h.z),t=h.x*6.2832;gN=n*cos(t)+m*sin(t);return a+d*y+gN*r;}
vec3 ball(vec3 c,vec3 r,vec4 h){float z=h.y*2.-1.,t=h.x*6.2832,q=sqrt(1.-z*z);gN=vec3(q*cos(t),z,q*sin(t));return c+gN*r*(.94+.06*h.z);}
vec2 dirn(float a){return vec2(sin(a),-cos(a));}
// light catches a body at its edge, seen along v
float rim(vec3 v){float k=1.-abs(dot(normalize(gN),v));return .16+1.9*k*k*k;}
// some of whoever moves is left behind
vec3 leave(vec3 p,vec4 h,float A){gTrail=0.;float s=fract(h.w*211.7);if(s<.22){float l=fract(s*41.+uT*(.25+.3*h.z));gTrail=l;p+=vec3(-l*l*(.25+1.5*A),l*.16+.10*sin(l*7.+h.x*20.+uT),(h.z-.5)*.30*l+.08*l*sin(l*6.+h.y*20.));}return p;}
// one skin over all the bones: grains start on a bone and are pulled to the surface the bones make together
vec4 jA[20],jB[20];int jN=0;float jK=.05;
void add(vec3 a,float ra,vec3 b,float rb){jA[jN]=vec4(a,ra);jB[jN]=vec4(b,rb);jN++;}
float flesh(vec3 p){float d=9.;for(int i=0;i<jN;i++){vec3 q=p-jA[i].xyz,e=jB[i].xyz-jA[i].xyz;float t=clamp(dot(q,e)/dot(e,e),0.,1.);float g=length(q-e*t)-mix(jA[i].w,jB[i].w,t);float k=max(jK-abs(d-g),0.)/jK;d=min(d,g)-k*k*jK*.25;}return d;}
vec3 skin(vec4 h,float u){float s=0.;for(int i=0;i<jN;i++)s+=length(jB[i].xyz-jA[i].xyz)*(jA[i].w+jB[i].w)+.004;float w=u*s;int k=0;for(int i=0;i<jN;i++){w-=length(jB[i].xyz-jA[i].xyz)*(jA[i].w+jB[i].w)+.004;k=i;if(w<0.)break;}
  float z=h.x*2.-1.,t=h.z*6.2832,q=sqrt(1.-z*z);vec3 p=mix(jA[k].xyz,jB[k].xyz,h.y)+vec3(z,q*cos(t),q*sin(t))*mix(jA[k].w,jB[k].w,h.y);
  // four taps make a slope and three steps land on it, written as one loop so the driver only has to unfold flesh() once
  vec3 g=vec3(0);float m=0.;for(int i=0;i<12;i++){int j=i&3;vec3 e=j==0?vec3(1,-1,-1):j==1?vec3(-1,-1,1):j==2?vec3(-1,1,-1):vec3(1);float a=flesh(p+e*.004);g+=e*a;m+=a;if(j==3){gN=normalize(g+1e-9);p-=gN*m*.25;g=vec3(0);m=0.;}}
  return p-gN*.012*fract(h.w*91.3);}
// a person facing +x. ph: step, A: how fast, sit: seated, arm: arms held forward, kn_: down on the knees
float gKneel=0.;
vec3 man(vec4 h,float ph,float A,float sit,float arm){float u=fract(h.w*13.37);float ln=mix(.05+A*.24,.30,sit)+arm*.25;vec3 p;
  vec3 hip=vec3(0,mix(mix(.92+.05*A*abs(cos(ph)),.50,sit),.50,gKneel),0),sh=hip+vec3(sin(ln),cos(ln),0)*.47,hd=sh+vec3(.05+sit*.09+arm*.05,.27-sit*.05,0);
  if(u<.26&&gCoat>.5&&sit<.5){
    if(u<.04){float t=h.x*6.2832,r=.175*sqrt(h.y);gN=vec3(0,1,.25);p=hd+vec3(cos(t)*r-.01,.085-.02*r*r*30.*.5,sin(t)*r*.92);}
    else if(u<.065){p=bone(hd+vec3(-.01,.09,0),hd+vec3(-.02,.20,0),.093,.088,0.,h);}
    else{float y=sqrt(h.y),t=h.x*6.2832;vec3 c=hip+vec3(-y*y*A*.24,.12-y*.60*(1.-gKneel*.3),0);float r=mix(.140,.225+A*.05,y)+.016*sin(t*7.+ph+uT)*y;gN=vec3(cos(t),.1,sin(t));p=c+vec3(cos(t)*r*.86+sin(ph)*A*.10*y*y*sin(t),0,sin(t)*r);}
    return leave(p,h,A);}
  jN=0;jK=.055;add(hd+vec3(.004,.045,0),.088,hd+vec3(.022,-.045,0),.066);add(hd+vec3(-.01,-.05,0),.048,sh+vec3(0,.02,0),.055);
  for(int i=0;i<2;i++){float s=float(i)*2.-1.,f=ph+(s>0.?3.1416:0.);
    add(hip+vec3(0,.02,s*.055),.108,sh+vec3(-.01,-.07,s*.085),.100);
    float th=mix(mix(.10+A*.95*sin(f),1.42,sit),.22,gKneel),kn=mix(mix(.12+A*1.5*max(0.,cos(f)),1.40,sit),1.72,gKneel);vec3 a=hip+vec3(0,-.02,s*.078),k=a+vec3(dirn(th)*.44,0),t=k+vec3(dirn(th-kn)*.43,0);
    add(a,.090,k,.055);add(k,.053,mix(k,t,.35)-vec3(.012,0,0),.052);add(mix(k,t,.35)-vec3(.012,0,0),.050,t,.032);add(t+vec3(dirn(th-kn)*.03,0),.034,t+vec3(cos(th-kn),sin(th-kn),0)*.15+vec3(dirn(th-kn)*.035,0),.022);
    float at=mix(mix(-A*.95*sin(f),.62,sit),1.48+s*.10,arm),el=mix(mix(.30+A*1.1,.75,sit),.35,arm);vec3 q=sh+vec3(0,-.045,s*.150),e=q+vec3(dirn(at)*.275,-s*.06*arm),w=e+vec3(dirn(at+el)*.255,-s*.08*arm);
    add(q,.056,e,.039);add(e,.039,w,.025);add(w,.028,w+vec3(dirn(at+el+.15)*.10,0),.016);}
  return leave(skin(h,fract(h.w*571.3)),h,A);}
// a cab horse facing +x. fall: how far its legs have given way
vec3 horse(vec4 h,float ph,float A,float fall){float u=fract(h.w*13.37);float by=1.40-fall*.92+.05*A*sin(ph*2.),dip=fall*.35,br=1.+.035*sin(uT*(1.6+fall*2.4));vec3 p;
  vec3 r=vec3(-.66,by+.04,0),c=vec3(.50,by-dip*.10,0),nk=vec3(1.06,by+.66-dip*1.25-.05*sin(ph),0),mz=nk+vec3(.40,-.40-dip*.12,0),wi=c+vec3(-.10,.20,0);
  if(u<.07){vec3 m=mix(nk+vec3(.02,.12,0),wi+vec3(0,.15,0),h.y);m.x-=.10*sin(3.14*h.y);float l=h.z;gN=vec3(1,0,.2);return leave(m+vec3(-l*.24-.12*l*sin(uT*3.+h.y*7.),-l*.20+.07*sin(uT*2.3+l*6.+h.y*4.)*l,(h.x-.5)*.10),h,A);}
  if(u<.13){float l=h.y;gN=vec3(0,1,.2);p=vec3(-.98-l*.30,by+.16-l*l*.85+.07*l*sin(uT*2.-l*5.),(h.x-.5)*.20*l+.08*l*sin(uT*1.7));p.y=max(p.y,.04);return leave(p,h,A);}
  jN=0;jK=.16;for(int i=0;i<2;i++){float s=float(i)*2.-1.;add(r+vec3(0,0,s*.09),.250*br,vec3(-.10,by-.08,s*.10),.270*br);add(vec3(-.10,by-.08,s*.10),.270*br,c+vec3(.06,.0,s*.07),.265);}
  add(c+vec3(.08,.10,0),.235,mix(c,nk,.62)+vec3(.02,.06,0),.150);add(mix(c,nk,.62)+vec3(.02,.06,0),.150,nk+vec3(-.02,.02,0),.100);
  add(nk+vec3(.02,.0,0),.105,mix(nk,mz,.45),.082);add(mix(nk,mz,.45),.080,mz,.054);
  for(int i=0;i<2;i++){float s=float(i)*2.-1.;add(nk+vec3(-.03,.08,s*.045),.026,nk+vec3(-.04-fall*.05,.20-fall*.04,s*.06),.008);}
  for(int i=0;i<4;i++){float q=float(i),fr=step(2.,q),s=mod(q,2.)*2.-1.,f=ph+q*1.9+fr*1.2;vec3 a=(fr>.5?c+vec3(.02,-.14,0):r+vec3(-.02,-.08,0))+vec3(0,0,s*.13);
    float th=mix(.02+A*.55*sin(f),fr>.5?1.05:1.0,fall),kn=mix(.08+A*1.1*max(0.,cos(f)),fr>.5?2.60:2.45,fall)*(fr>.5?1.:-.55+fall*1.55);vec3 k=a+vec3(dirn(th)*.54,0),t=k+vec3(dirn(th-kn)*.56,0);
    add(a,fr>.5?.135:.180,k,.060);add(k,.058,t,.036);add(t,.040,t+vec3(dirn(th-kn+.45)*.10,0),.056);}
  p=leave(skin(h,fract(h.w*571.3)),h,A*.8);p.y=max(p.y,.02);return p;}
vec3 seat(vec4 h,vec2 id,out float lum){float a=h.x*6.28318;lum=1.;
  if(uShape==0)return near(h,vec3(5.,6.,9.),vec3(.1*sin(uT*.2+h.w*9.),-uT*.05,uT*.03)*(.5+h.w));
  if(uShape==1){float k=floor(h.y*7.);float r=2.6+k*.9;float w=.9/pow(r,1.5)*18.;float z=floor(h.z*16.)*3.+1.5;float th=a+uP*w*2.+z;float tr=exp(-fract(h.x*5.+uP*w)*3.);lum=.3+tr*1.8;
    vec3 p=vec3(cos(th)*r,sin(th)*r,0.);float tl=h.z*3.1+k;p.yz=mat2(cos(tl*.2),sin(tl*.2),-sin(tl*.2),cos(tl*.2))*p.yz;return p+vec3((h.w-.5)*.10,(fract(h.w*31.)-.5)*.10,z);}
  if(uShape==2){ // sparks, and a ship whose planks leave one by one while others arrive
    if(h.w<.12){float l=fract(h.w*8.3+uT*(.05+.07*h.y));lum=(1.-l)*2.;return vec3(0,-1.05,-8.)+vec3((h.x-.5)*1.3+sin(l*9.+h.z*20.)*.9*l,l*6.,(h.z-.5)*1.3+cos(l*8.+h.x*20.)*1.6*l);}
    vec4 g=vec4(h33(h.xyz*91.7),fract(h.w*37.7));vec3 p;float id;
    if(g.w<.72){float row=floor(g.x*9.),sd=step(.5,fract(g.x*9.*7.13))*2.-1.,sg=floor(g.y*7.),l=(sg+.03+.94*fract(g.y*7.))/7.,z=l*2.-1.,v=(row+.12+.76*g.z)/9.;id=h2(vec2(row+sd*20.,sg));
      float bow=.34*z*z+.5*pow(abs(z),5.),w=.95*sqrt(max(1.-z*z*z*z*.98,0.))*sqrt(v)*(1.-.25*z*z);p=vec3(w*sd,-.75+v*1.05+bow,z*2.45);
      float e=fract(g.z*7.7);lum=.5+1.6*step(.80,max(abs(g.z*2.-1.),0.))+1.2*step(.94,fract(g.y*7.)); }
    else if(g.w<.80){id=.5;p=vec3(0,-.6+g.y*3.,.1)+(g.xzx-.5)*.05;lum=1.4;}
    else if(g.w<.83){id=.5;p=vec3((g.x-.5)*2.5,2.1,.1)+(g.yzy-.5)*.05;lum=1.4;}
    else if(g.w<.86){id=.5;float s=step(.5,g.x)*2.-1.;p=mix(vec3(0,2.4,.1),vec3(0,.45,2.4*s),g.y);lum=1.;}
    else{id=2.;float y=g.y*1.45,x=(g.x-.5)*2.3;p=vec3(x,.62+y,.12+.45*(1.-x*x*.5)*sin(y*2.17)*(1.+.12*sin(uT*1.3+y*3.))+.03*sin(x*9.+uT*2.));lum=.45+1.3*step(.90,fract(g.y*7.))+step(.96,fract(g.x*5.));}
    float sw=(uK.x*1.12-.06-id)/.06;float nw=step(0.,sw);float o=exp(-sw*sw*1.6);if(id<1.5){vec3 n=normalize(vec3(p.x*1.4,.15+id*.5,(id-.5)));p+=n*o*(1.1+2.*id)+vec3(0,o*.5*sin(id*30.),0);lum=(lum+o*2.)+nw*10.;}
    float a_=.05*sin(uT*.5);p.xy=mat2(cos(a_),sin(a_),-sin(a_),cos(a_))*p.xy;p=p.zyx*vec3(1.,1.,-1.);p.y+=.25+.10*sin(uT*.6);return p*.78;}
  if(uShape==3){vec4 b=texelFetch(uBust,ivec2(id*1024.),0);lum=b.w;vec3 p=b.xyz;p=vec3(p.x*(1.+p.z*2.4/14.*1.),p.y,p.z*(1.+p.x*2.4/14.))*vec3(2.4,3.2,2.4)+vec3(0,3.5,0)+.012*sin(uT*.9+h.xyz*50.);
    if(uStir>0.){float r=1.+h.y*7.;float th=a+uT*(1.2/r)+uStir*5.;vec3 q=vec3(cos(th)*r,.05+.5*exp(-r*.35)*(3.+3.*h.z)*(1.-uStir*.6)+.12*sin(r*3.-uT*2.),sin(th)*r);float k=smoothstep(h.w*.55,h.w*.55+.4,uStir);p=mix(p,q,k);lum=mix(lum,.55,k);}
    return p;}
  if(uShape==4){ // the walker, and every earlier walker on the same road
    float k=floor(pow(h.w,1.5)*7.);vec4 g=vec4(h33(h.xyz*71.3+k),fract(h.w*41.3));k=mod(k-uP*2.+1.,7.)-1.;
    if(h.x>.82){float l=mod(g.y*7.-uP*2.+1.,7.)-1.,a_=l*6.2832-1.5708,r=4.05*exp(-.58*l);lum=.3+1.6*pow(.5+.5*sin(a_*5.-uT*1.5),8.);return vec3(cos(-a_-3.1416)*r,sin(-a_-3.1416)*r,6.)+(g.xzx-.5)*vec3(.10,.10,.3)*r*.35;}
    float al=.55+uT*.045,th=al-1.5708,R=4.05*exp(-.58*(k+mod(al,6.2832)/6.2832)),sc=R/4.05;gCoat=1.;vec3 m=man(g,uT*5.2,.42,0.,0.);lum=(rim(vec3(0,0,1))*1.5+.25)*(1.-gTrail);m*=.86*sc;float c=cos(al),s=sin(al);m.xy=mat2(c,s,-s,c)*m.xy;
    return vec3(cos(th)*R,sin(th)*R,6.)+m;}
  if(uShape==5){vec3 q=near(h,vec3(7.,4.,8.),vec3(uT*.05,uT*.03,sin(uT*.2+h.w*9.)*.3));float d=length(q-uLamp);lum=5./(.5+d*d);return q;}
  if(uShape==6){ // a ropewalker, and under the rope the thing that says thou shalt
    vec4 g=vec4(h33(h.xyz*53.1),fract(h.w*29.3));
    if(h.w<.30){vec3 m;float sway=.10*sin(uT*.9)+.05*sin(uT*2.1);if(g.w>.90){m=vec3(.18,1.12+.10*sin((g.x-.5)*3.)-pow(g.x*2.-1.,2.)*.22,(g.x-.5)*3.4)+(g.yzy-.5)*.03;lum=.35;}else{gCoat=1.;m=man(g,uT*2.1,.24,0.,.22);lum=rim(vec3(1,0,0))*1.5*(1.-gTrail)+.12;}
      m.yz=mat2(cos(sway),sin(sway),-sin(sway),cos(sway))*m.yz;return vec3(m.z*1.05,m.y*1.05-.42,uRo.z+5.4+m.x);}
    float l=(g.x-.04)*30.,z=uRo.z+l,zz=z;float th=zz*.30+uT*.16;vec3 c=vec3(cos(th)*3.7,sin(th)*2.7-1.7,z);vec3 tg=normalize(vec3(-sin(th)*3.7*.30,cos(th)*2.7*.30,1.));vec3 n=normalize(cross(tg,vec3(0,1,0))),b=cross(n,tg);
    float row=floor(g.y*26.),ph=row/26.*6.2832,cel=floor(zz*2.6+mod(row,2.)*.5),f=fract(zz*2.6+mod(row,2.)*.5);float br=1.+.07*sin(uT*1.1+zz*.5);float edge=abs(g.z*2.-1.);float a_=ph+(g.z-.5)*.24*sqrt(max(1.-f*f,0.))*2.;
    float r=.82*br+.07*f;lum=(.12+1.6*pow(f,6.)+.5*step(.90,edge))*(.35+1.8*pow(.5+.5*sin(zz*.7-uT*1.4),6.));lum=10.+min(lum*2.6,9.5);return c+(n*cos(a_)+b*sin(a_))*r;}
  if(uShape==7){ // the idol while it stands; then what was holding it up
    float up=1.-smoothstep(.46,.56,uP);vec4 b=texelFetch(uBust,ivec2(id*1024.),0);vec3 p=vec3(b.x*(1.+b.z*.17),b.y,b.z*(1.+b.x*.17))*vec3(2.4,3.2,2.4)+vec3(0,3.5,0);lum=b.w;
    vec3 hp=vec3(uK.z,uK.w,-1.);vec3 dv=p-hp;float R=length(dv);vec3 ch=floor(p*1.35+.3*sin(p.zxy*2.));float cr=h3(ch+7.);float br=smoothstep(cr*.62,cr*.62+.38,uK.x*1.05-.10-R*.05);
    p+=normalize(dv+.01)*uK.y*.35*sin(R*7.-uT*22.)*exp(-R*.7);
    vec3 fly=normalize(ch*.74-vec3(0,2.4,0)+.01);float a_=br*(cr*4.-2.);vec3 cc=(ch+.5)/1.35;vec3 q=p-cc;q.xz=mat2(cos(a_),sin(a_),-sin(a_),cos(a_))*q.xz;p=cc+q+fly*br*br*(1.4+cr*4.5)+vec3(0,-br*br*cr*1.6,0);lum+=br*.8*step(.86,h.x);lum+=10.*step(.02,br)*step(.75,h.y);
    vec3 m=near(h,vec3(6.,8.,6.),vec3(0,uT*.25*(h.w+.2),0));if(up<h.w){p=m;lum=.5*step(.93,h.y)+20.;}return p;}
  if(uShape==8){ // a horse gives way; a man reaches it
    vec4 g=vec4(h33(h.xyz*67.9),fract(h.w*31.7));float gr=smoothstep(.44,.60,uP);vec3 o=vec3(-.2,0,16.);float fall=smoothstep(.10,.24,uP);
    float go=smoothstep(.13,.27,uP),mv=4.*go*(1.-go);vec3 p;
    if(h.w<.62){p=horse(g,uT*3.4,(1.-fall)*.55,fall)*1.75;lum=(rim(vec3(0,0,1))*1.35+.05)*(1.-gTrail);}
    else if(h.w<.86){gCoat=1.;gKneel=smoothstep(.80,1.,go);p=man(g,uT*8.,mv*.95,0.,smoothstep(.75,1.,go))*vec3(-1.,1.,1.);lum=10.+min((rim(vec3(0,0,1))*2.+.25)*(1.-gTrail),4.);p=p*1.55+vec3(mix(9.5,2.75,go),0,-.42);}
    else{vec3 q=near(h,vec3(8.,5.,12.),vec3(uT*.12,0,0));lum=.35+20.;p=q-o;}
    p+=o;vec3 w=h.xyz-.5;vec3 q=p+normalize(w+.01)*gr*(2.+h.y*14.)+vec3(0,gr*3.,-gr*6.);vec3 s=floor(q*1.6+.5)/1.6;int ax=int(g.w*3.);s[ax]=q[ax];p=mix(p,mix(q,s,smoothstep(.3,1.,gr)),step(.001,gr));if(gr>.4)lum=mix(lum,20.6+step(.6,fract(g.w*17.+q[ax]*.3-uT*.4)),step(.4,gr));return p;}
  if(uShape==10){ // a name, held together only as long as nobody moves on
    vec4 b=texelFetch(uBust,ivec2(id*1024.),0);lum=b.w;vec3 p=b.xyz;
    if(h.y>.80){float l=fract(h.w*7.+uT*(.05+.06*h.z));float w=h.x*6.283+uT*.25;p+=vec3(sin(p.y*2.+l*5.+w)*.5*l,l*l*1.9,-cos(w+l*4.)*1.1*l)+vec3(0,0,l*l*7.);lum=(1.-l)*(1.-l)*.8;}   // some of it is always leaving
    else p+=.007*vec3(sin(uT*1.3+h.x*40.+p.x*3.),cos(uT*1.1+h.z*40.),sin(uT+h.w*40.)*3.);
    float e=smoothstep(h.w*.32,h.w*.32+.42,(uP-.16)*1.7);if(e>0.){float R=.6+h.y*5.*(1.-e*.3);float th=a+uT*.5/R+e*7.+length(p.xy);vec3 q=vec3(cos(th)*R,sin(th)*R*.8+1.2,p.z+e*30.*h.z+uP*8.);p=mix(p,q,e);lum=mix(lum,.7,e);}
    return p;}
  // an old man at a window; then a child who has a hoop and no plan
  vec4 g=vec4(h33(h.xyz*83.3),fract(h.w*27.1));float ch=smoothstep(.40,.50,uP);
  if(ch<.5+.4*(h.x-.5)){
    if(h.w<.55){vec3 m=man(g,.3,0.,1.,.0);m.y+=.010*sin(uT*.9)*m.y;lum=(rim(normalize(vec3(-.55,-.2,.8)))*1.15+.05)*(1.-gTrail);return vec3(m.x*2.1-1.3,m.y*2.1-1.9,8.+m.z*2.1);}
    if(h.w<.66){float u=g.w;vec3 q=u<.34?mix(vec3(-.2,.44,0),vec3(-.34,1.25,0),g.x):u<.6?mix(vec3(-.22,.42,0),vec3(.34,.42,0),g.x):mix(vec3(u<.8?-.22:.32,.42,0),vec3(u<.8?-.26:.36,0.,0),g.x);q.z+=(step(.5,g.y)-.5)*.42;lum=.5;return vec3(q.x*2.1-1.3,q.y*2.1-1.9,8.+q.z*2.1);}
    vec3 q=vec3(h.x*14.-7.,mod(h.y*8.-uT*.16*(.5+h.z),8.)-2.,9.+h.z*7.);q.x+=.4*sin(uT*.3+h.w*40.);lum=q.x>1.2&&q.x<4.6?.7:.06;return q;}
  float ph=uT*8.4;vec3 b=vec3(1.7+.25*sin(uT*.5),-1.55,8.);
  if(h.w<.44){vec3 m=man(g,ph,.92,0.,0.);m.y+=.10*abs(sin(ph));m*=1.55;lum=(rim(vec3(0,0,1))*1.8+.25)*(1.-gTrail);return b+vec3(m.x-1.35,m.y,m.z);}
  if(h.w<.62){float t=g.x*6.2832,r=.60+.012*(g.y-.5);float hop=.05*abs(sin(uT*3.1));lum=10.9+2.6*pow(.5+.5*cos(t+uT*7.),12.);return b+vec3(.55+cos(t)*r,r+hop+sin(t)*r,(g.z-.5)*.05);}
  if(h.w<.80){float l=g.x;lum=(1.-l)*(1.-l)*1.1+10.;return b+vec3(-.5-l*7.,.05+l*(g.y*1.1)*(.4+.3*sin(l*9.-uT*3.+g.z*6.)),(g.z-.5)*(.3+l*1.6));}
  vec3 q=near(h,vec3(9.,4.,10.),vec3(-uT*.7,.3*sin(uT*.4+h.w*9.),0));lum=.35;return q;}
`;
const SIM = (n) => `${HEAD}#define uShape ${n}
${NOISE}
in vec2 v;layout(location=0) out vec4 oP;layout(location=1) out vec4 oV;
uniform sampler2D uPos,uVel;uniform float uDt,uKeep,uPush,uFirm;
${PLACE}
void main(){vec4 p=textureLod(uPos,v,0.),w=textureLod(uVel,v,0.);
  vec4 h=vec4(h33(vec3(v*713.,1.)),h2(v*917.+3.));float l;vec3 g=seat(h,v,l);
  vec3 d=g-p.xyz;float D=length(d);bool firm=uFirm>.5;float far=firm?90.:7.;
  if(uKeep<.5||!(D<far)||p.w!=float(uShape+1)){oP=vec4(g,float(uShape+1));oV=vec4(0,0,0,l);return;}
  float k=firm?(uShape==3||uShape==10?26.:150.):14.;vec3 a=d*k-w.xyz*(firm?(uShape==3||uShape==10?7.:21.):6.);
  vec3 q=p.xyz*.55+uT*.12;vec3 c=vec3(n3(q)-n3(q+9.),n3(q+17.)-n3(q+31.),n3(q+43.)-n3(q+59.));a+=c*(firm?1.3+uStir*9.:4.);
  // the pointer is a finger pushed through them
  vec3 o_=p.xyz-uRo;vec3 r=o_-uAim*dot(o_,uAim);float R=length(r);float rad=firm?.8:1.5;vec3 b0=a;a+=r/(R+.05)*exp(-R*R/(rad*rad)*3.)*(firm?52.:26.);
  a+=cross(uAim,r)*exp(-R*R/(rad*rad)*2.)*18.;a=mix(b0,a,uPush);
  w.xyz+=a*uDt;w.xyz*=min(1.,22./(length(w.xyz)+1e-3));oP=vec4(p.xyz+w.xyz*uDt,p.w);oV=vec4(w.xyz,l);}`;
const DRAW_V = (n) => `${HEAD}#define uShape ${n}
${NOISE}
uniform sampler2D uPos,uVel,uDepth;uniform int uN;uniform vec3 uRo;uniform mat3 uCam;uniform float uF,uSize,uT,uP,uGain,uLoop,uStir,uFirm;uniform vec2 uRes;out vec3 vC;
void main(){ivec2 id=ivec2(gl_VertexID%uN,gl_VertexID/uN);vec4 P=texelFetch(uPos,id,0),V=texelFetch(uVel,id,0);vec2 v=(vec2(id)+.5)/float(uN);
  vec4 h=vec4(h33(vec3(v*713.,1.)),h2(v*917.+3.));vec3 e=(P.xyz-uRo)*uCam;float z=length(P.xyz-uRo);
  vec2 s=e.xy*uF*2.*min(uRes.x,uRes.y)/uRes/max(e.z,.01);gl_Position=vec4(s,0.,1.);
  float sc=texture(uDepth,s*.5+.5).a;if(e.z<.15||sc<z-.05||any(greaterThan(abs(s),vec2(1.05)))){gl_Position=vec4(9.,9.,9.,1.);gl_PointSize=1.;vC=vec3(0);return;}
  bool firm=uFirm>.5;float big=pow(fract(h.w*7.77),12.),px=min(uRes.x,uRes.y)*uF*uSize*(firm?.0062:.0042)*(1.+big*(firm?1.:1.6))/z;float fade=min(px*px,1.);gl_PointSize=clamp(px,1.,firm?5.:9.);
  float tone=floor(V.w*.1);float lm=V.w-tone*10.;vec3 c=vec3(1);float sp=min(length(V.xyz)*.12,1.);
  if(uShape==0)c=mix(vec3(1.,.80,.55),h33(vec3(floor(h.x*9.)))*1.4,.45)*.8;
  else if(uShape==1)c=mix(vec3(1.,.62,.22),vec3(.35,.95,.95),step(.7,h.y));
  else if(uShape==2)c=tone>.5?mix(vec3(.10,.85,.95),vec3(.55,1.,.85),h.y):mix(vec3(1.,.26,.04),vec3(1.,.70,.30),h.y);
  else if(uShape==3){c=mix(vec3(.34,.40,.62),vec3(1.,.90,.80),V.w);c=mix(c,vec3(1.,.13,.20),clamp(uStir*1.4+sp*.8,0.,1.));c*=.10+V.w*V.w*.9;}
  else if(uShape==4)c=mix(vec3(1.,.90,.74),vec3(1.,.66,.28),step(.82,h.x));
  else if(uShape==5)c=vec3(1.,.62,.28);
  else if(uShape==6)c=tone>.5?mix(vec3(1.,.55,.08),vec3(.10,.80,.62),smoothstep(.35,.8,h.x)*.8):vec3(1.,.93,.85);
  else if(uShape==7)c=tone>1.5?mix(vec3(.2,.9,.8),vec3(1.,.5,.2),h.x):tone>.5?vec3(1.,.34,.08)*2.4:mix(vec3(.45,.48,.62),vec3(1.,.94,.86),lm)*(.10+lm*lm);
  else if(uShape==8)c=tone>1.5?mix(vec3(.25,.75,1.),vec3(1.,.25,.5),step(.55,h.y)):tone>.5?vec3(.55,.78,1.):mix(vec3(1.,.45,.16),vec3(1.,.82,.55),h.y);
  else if(uShape==10){float q=P.x*.22+uT*.05+h.z*.10;c=.55+.5*cos(6.283*(vec3(.02,.42,.70)+q*.7));c=mix(vec3(1.25,1.05,.82),c,clamp(.10+sp*1.6+step(.80,h.y)*.6,0.,1.));c*=.6+big*5.;}
  else c=tone>.5?vec3(1.,.66,.22):mix(vec3(.72,.80,1.),vec3(1.,.88,.72),smoothstep(.42,.55,uP));
  float tw=.75+.25*sin(uT*(1.+h.z*3.)+h.x*60.);if(firm)tw=.85+.15*tw;
  float nearf=smoothstep(.15,1.1,z);vC=c*lm*fade*uGain*tw*nearf*(firm?1.:.62);}`;
const DRAW_F = `${HEAD}in vec3 vC;out vec4 o;void main(){vec2 d=gl_PointCoord-.5;o=vec4(vC*smoothstep(.5,.12,length(d)),0.);}`;

/* Two pictures, one set of grains. Every grain sits at a height where both have light, at an x drawn from the
   first picture's row and a z drawn from the second's. Seen along z it can only show one, along x only the other. */
async function weave(gl, imgA, imgB) {
  const w = 192, h = 256, N = 1024, read = (img) => {
    const c = Object.assign(document.createElement('canvas'), { width: w, height: h }), g = c.getContext('2d', { willReadFrequently: true });
    g.fillStyle = '#000'; g.fillRect(0, 0, w, h);
    const s = Math.min(w / img.naturalWidth, h / img.naturalHeight); g.drawImage(img, (w - img.naturalWidth * s) / 2, h - img.naturalHeight * s, img.naturalWidth * s, img.naturalHeight * s);
    const d = g.getImageData(0, 0, w, h).data, L = new Float32Array(w * h), C = new Float32Array(w * h), R = new Float32Array(h);
    for (let y = 0; y < h; y++) { let a = 0; for (let x = 0; x < w; x++) { const v = Math.max(0, d[(y * w + x) * 4] / 255 - .05); L[y * w + x] = v; a += v ** 1.15 + (v > .02 ? .012 : 0); C[y * w + x] = a; } R[y] = a; }
    return { L, C, R };
  };
  const A = read(imgA), B = read(imgB), rows = new Float32Array(h); let sum = 0;
  for (let y = 0; y < h; y++) { sum += Math.sqrt(A.R[y] * B.R[y]); rows[y] = sum; }
  const pick = (arr, from, n, v) => { let lo = 0, hi = n - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (arr[from + m] < v) lo = m + 1; else hi = m; } return lo; };
  const out = new Float32Array(N * N * 4);
  let t0 = performance.now();                                        // a million draws, a few milliseconds at a time
  for (let i = 0; i < N * N; i++) {
    if (!(i & 4095) && performance.now() - t0 > 4) { await new Promise((ok) => setTimeout(ok, 4)); t0 = performance.now(); }
    const y = pick(rows, 0, h, Math.random() * sum), xa = pick(A.C, y * w, w, Math.random() * A.R[y]), xb = pick(B.C, y * w, w, Math.random() * B.R[y]);
    out[i * 4] = ((xa + Math.random()) / w - .5) * 2; out[i * 4 + 1] = (.5 - (y + Math.random()) / h) * 2; out[i * 4 + 2] = -((xb + Math.random()) / w - .5) * 2;
    out[i * 4 + 3] = .25 + .75 * Math.sqrt(A.L[y * w + xa] * B.L[y * w + xb]);
  }
  const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA32F, N, N);
  for (let y = 0; y < N; y += 128) { await new Promise((ok) => setTimeout(ok, 4)); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, y, N, 128, gl.RGBA, gl.FLOAT, out, y * N * 4); }
  gl.bindTexture(gl.TEXTURE_2D, t);
  for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.NEAREST);
  return t;
}

/* The same trick for words: a million places inside the letters, denser along the edge so they read as cut light. */
async function spell(gl, lines, wide) {
  const N = 1024, w = 1100, h = Math.round(w * (lines.length > 1 ? .95 : .26)), c = Object.assign(document.createElement('canvas'), { width: w, height: h }), g = c.getContext('2d', { willReadFrequently: true });
  let px = h / lines.length * .86; g.font = `800 ${px}px Grenze`; const most = Math.max(...lines.map((x) => g.measureText(x).width)); px *= Math.min(1, w * .97 / most);
  g.font = `800 ${px}px Grenze`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; lines.forEach((x, i) => g.fillText(x, w / 2, h * (i + .55) / lines.length));
  const d = g.getImageData(0, 0, w, h).data, at = (x, y) => d[(y * w + x) * 4 + 3], pts = [];
  for (let y = 3; y < h - 3; y++) for (let x = 3; x < w - 3; x++) if (at(x, y) > 120) { const edge = Math.min(at(x - 3, y), at(x + 3, y), at(x, y - 3), at(x, y + 3)) < 120; pts.push(x, y, edge ? 1 : .55); if (edge) pts.push(x, y, 1, x, y, 1); }
  const out = new Float32Array(N * N * 4), n = pts.length / 3; let t0 = performance.now();
  for (let i = 0; i < N * N; i++) {
    if (!(i & 4095) && performance.now() - t0 > 6) { await new Promise((ok) => setTimeout(ok, 0)); t0 = performance.now(); }
    const k = (Math.random() * n | 0) * 3; out[i * 4] = ((pts[k] + Math.random()) / w - .5) * wide; out[i * 4 + 1] = (.5 - (pts[k + 1] + Math.random()) / h) * wide * h / w + (lines.length > 1 ? -.75 : .0); out[i * 4 + 2] = (Math.random() - .5) * .22; out[i * 4 + 3] = pts[k + 2];
  }
  const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, N, N, 0, gl.RGBA, gl.FLOAT, out);
  for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.NEAREST);
  return t;
}

export function createDust(gl, make) {
  const kinds = {}, kind = (n) => (kinds[n] ||= { sim: make(QUAD, SIM(n)), show: make(DRAW_V(n), DRAW_F) }), empty = gl.createVertexArray();
  let N = 0, set = [], k = 0, keep = 0, bust = null, weaving = null, word = null, tallWord = null, blank = null;
  const tex = (n, f) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, f, n, n); for (const q of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, q, gl.NEAREST); return t; };
  function size(n) {
    if (n === N) return;
    N = n; keep = 0; k = 0;
    set.forEach((s) => { gl.deleteTexture(s.p); gl.deleteTexture(s.v); gl.deleteFramebuffer(s.f); });
    set = [0, 1].map(() => { const p = tex(n, gl.RGBA32F), v = tex(n, gl.RGBA16F), f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, p, 0); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT1, gl.TEXTURE_2D, v, 0); gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]); return { p, v, f }; });
  }
  return {
    size, ready: (n) => { const { sim, show } = kind(n); return (sim.ready() || sim.bad) && (show.ready() || show.bad); },
    weave(a, b) { return weaving ||= weave(gl, a, b).then((x) => { bust = x; }); },
    async words(lines, wide, tall) { if (word && tallWord === tall) return; tallWord = tall; const x = await spell(gl, lines, wide); if (tallWord !== tall) { gl.deleteTexture(x); return; } if (word) gl.deleteTexture(word); word = x; },
    // rows: how many of them this scene needs
    draw(quad, target, u, share, res) {
      if (((u.uShape === 3 || u.uShape === 7) && !bust) || (u.uShape === 10 && !word)) return;
      const on = u.uShape === 3 || u.uShape === 7 ? bust : u.uShape === 10 ? word : (blank ||= tex(1, gl.RGBA32F)), rows = Math.max(1, Math.round(N * share));
      const { sim, show } = kind(u.uShape); if (!sim.ready() || !show.ready()) return;
      gl.enable(gl.SCISSOR_TEST); gl.scissor(0, 0, N, rows);
      gl.bindFramebuffer(gl.FRAMEBUFFER, set[1 - k].f); gl.viewport(0, 0, N, N);
      sim.use({ ...u, uPos: set[k].p, uVel: set[k].v, uBust: on, uKeep: keep }); quad();
      gl.disable(gl.SCISSOR_TEST);
      k = 1 - k; keep = 1;
      gl.bindFramebuffer(gl.FRAMEBUFFER, target); gl.viewport(0, 0, res[0], res[1]);
      show.use({ ...u, uPos: set[k].p, uVel: set[k].v, uN: N, uRes: res });
      gl.bindVertexArray(empty); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.drawArrays(gl.POINTS, 0, N * rows); gl.disable(gl.BLEND);
    },
  };
}
