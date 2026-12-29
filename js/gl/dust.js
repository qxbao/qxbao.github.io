// Up to a million grains. Each has a place it wants to be, which the scene decides, and a body that takes time to get there.
import { HEAD, QUAD, NOISE } from './common.js';

const PLACE = `
uniform float uT,uP,uStir;uniform vec3 uRo,uFw,uLamp,uAim;uniform vec4 uK,uWho,uMore[8];uniform vec2 uHand;uniform float uTall;uniform sampler2D uBust;
vec3 near(vec4 h,vec3 b,vec3 drift){vec3 c=uRo+uFw*b.z*.82;vec3 q=h.xyz*b*2.+drift;return c+mod(q-c,b*2.)-b;}
// people: every grain lives on one spot of their skin and goes where that spot goes. gN is which way the skin faces there
uniform sampler2D uFolk0,uTri0,uFolk1,uTri1;uniform vec2 uKeys;
vec3 gN=vec3(0,0,1);float gTrail=0.;
vec3 corner(sampler2D s,ivec3 v,vec3 b,int y){return texelFetch(s,ivec2(v.x,y),0).xyz*b.x+texelFetch(s,ivec2(v.y,y),0).xyz*b.y+texelFetch(s,ivec2(v.z,y),0).xyz*b.z;}
vec3 who(sampler2D s,sampler2D tr,float k,vec4 h,float ph,float A){int i=int(fract(h.w*571.3)*16384.);ivec3 v=ivec3(texelFetch(tr,ivec2(i&127,i>>7),0).xyz);vec2 q=h.xy;if(q.x+q.y>1.)q=1.-q;vec3 b=vec3(1.-q.x-q.y,q);
  float f=fract(ph)*k;int f0=int(f),f1=int(mod(f+1.,k)),n=int(k);f=fract(f);vec3 p=mix(corner(s,v,b,f0),corner(s,v,b,f1),f);gN=normalize(mix(corner(s,v,b,f0+n),corner(s,v,b,f1+n),f)+1e-7);
  gTrail=0.;float e=fract(h.w*211.7);p-=gN*.006*h.z;                                    // some of whoever moves is left behind
  if(e<.30){float l=fract(e*31.+uT*(.18+.25*h.z));gTrail=l;p+=gN*l*.10+vec3(-l*l*(.30+1.5*A),l*l*.22+.07*l*sin(l*7.+h.x*20.+uT),.10*l*sin(l*6.+h.y*20.));}return p;}
// light catches a body at its edge, seen along v, and a little on the side the light is
float rim(vec3 v){float k=1.-abs(dot(gN,v));return (.05+1.9*k*k*k+.30*max(dot(gN,normalize(vec3(.5,.8,-.3))),0.))*(1.-gTrail);}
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
    float al=.55+uT*.045,th=al-1.5708,R=4.05*exp(-.58*(k+mod(al,6.2832)/6.2832)),sc=R/4.05;vec3 m=who(uFolk0,uTri0,uKeys.x,g,uT*.80,.4);lum=rim(vec3(0,0,1))*2.2;m*=.86*sc;float c=cos(al),s=sin(al);m.xy=mat2(c,s,-s,c)*m.xy;
    return vec3(cos(th)*R,sin(th)*R,6.)+m;}
  if(uShape==5){vec3 q=near(h,vec3(7.,4.,8.),vec3(uT*.05,uT*.03,sin(uT*.2+h.w*9.)*.3));float d=length(q-uLamp);lum=5./(.5+d*d);return q;}
  if(uShape==6){ // a ropewalker, and under the rope the thing that says thou shalt
    vec4 g=vec4(h33(h.xyz*53.1),fract(h.w*29.3));
    if(h.w<.30){vec3 m;float sway=.10*sin(uT*.9)+.05*sin(uT*2.1);if(g.w>.90){m=vec3(.40,1.16+.08*sin((g.x-.5)*3.)-pow(g.x*2.-1.,2.)*.20,(g.x-.5)*3.6)+(g.yzy-.5)*.022;lum=.30;}else{m=who(uFolk0,uTri0,uKeys.x,g,uT*.42,.1);lum=rim(vec3(1,0,0))*2.2;}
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
  if(uShape==8){ // breath in a cold street; later, the guesses
    float gr=smoothstep(.44,.60,uP);vec3 n=vec3(uK.x,uK.y,uK.z);float l=fract(h.w*7.3+uT*(.05+.05*h.y));float ex=pow(.5+.5*sin(uT*1.1-l*5.),3.);
    if(h.w<.55){vec3 q=n+vec3(-l*4.2*(.6+h.x*.5),-l*2.6-.3*l*l*4.,(h.z-.5)*l*3.)+l*vec3(sin(l*8.+h.y*20.),cos(l*7.+h.x*20.),sin(l*6.+h.z*20.))*.8;lum=(1.-l)*l*4.*ex*(1.-gr)*.8;if(gr<h.x)return q;}
    vec3 q=near(h,vec3(9.,6.,13.),vec3(uT*.12,uT*.10,-uT*.2)*(1.+gr*4.));lum=20.25+gr*step(.6,fract(h.w*17.+q.z*.3-uT*.4));return q;}
  if(uShape==10){ // a name, held together only as long as nobody moves on
    vec4 b=texelFetch(uBust,ivec2(id*1024.),0);lum=b.w;vec3 p=b.xyz;
    if(h.y>.80){float l=fract(h.w*7.+uT*(.05+.06*h.z));float w=h.x*6.283+uT*.25;p+=vec3(sin(p.y*2.+l*5.+w)*.5*l,l*l*1.9,-cos(w+l*4.)*1.1*l)+vec3(0,0,l*l*7.);lum=(1.-l)*(1.-l)*.8;}   // some of it is always leaving
    else p+=.007*vec3(sin(uT*1.3+h.x*40.+p.x*3.),cos(uT*1.1+h.z*40.),sin(uT+h.w*40.)*3.);
    float e=smoothstep(h.w*.32,h.w*.32+.42,(uP-.16)*1.7);if(e>0.){float R=.6+h.y*5.*(1.-e*.3);float th=a+uT*.5/R+e*7.+length(p.xy);vec3 q=vec3(cos(th)*R,sin(th)*R*.8+1.2,p.z+e*30.*h.z+uP*8.);p=mix(p,q,e);lum=mix(lum,.7,e);}
    return p;}
  // the four played by js/games-more.js. They are laid out flat, eight steps away: at(x, y) is a place on the screen
#if uShape>10
#define AT(q) vec3((q)*8.,8.)
  vec4 g=vec4(h33(h.xyz*83.3),fract(h.w*27.1));bool UP=uTall>.5;
#if uShape==11
  { // 1866: everybody who was here yesterday, walking away over the water, each with a reflection
    vec2 C=UP?vec2(0.,.27):vec2(.28,.03);float hz=C.y-.085,k=floor(h.w*9.),z=5.+mod(k*2.6+uT*.42,23.4),on=clamp(uMore[1].x,0.,1.);vec3 m=who(uFolk0,uTri0,uKeys.x,g,uT*.62+k*.37,.3);lum=rim(vec3(1,0,0))*2.6*smoothstep(28.,19.,z)*smoothstep(5.,6.6,z);
    float X=(h1(k+3.)-.5)*5.2+.4*sin(z*.4+k);vec3 q=vec3(m.z*1.1+X,m.y*1.15,z+m.x);if(g.w>.72){q.y=-q.y*.9;q.x+=.10*sin(q.y*9.+uT*1.7+k);lum*=.35;lum+=10.;}
    float go=1.-on,l=clamp(go*1.7-h.y*.7,0.,1.);q+=vec3(sin(h.x*40.+l*5.)*2.4,2.6*h.z+1.4,cos(h.z*30.+l*4.)*2.)*l*l;lum*=1.-l;return vec3(C.x*q.z+q.x-.2,hz*q.z-1.05+q.y,q.z);}
#elif uShape==12
  { // 1882: you, as three people see you. Red pushes thorns through the skin, gold hangs a wheel of light behind it, blue lets it run down
    vec2 C=UP?vec2(0.,-.06):vec2(.35,-.44);float sc=(UP?.42:.54)*8./1.8,sh=uWho.z,dr=uWho.w;vec3 W=uK.xyz;float A=W.x+W.y+W.z+1e-3,pick=h.z*A;float t=pick<W.x?1.:pick<W.x+W.y?2.:3.;
    vec3 m=who(uFolk0,uTri0,uKeys.x,g,uT*.10,0.);lum=(rim(vec3(0,0,1))*1.15+.05)*(UP?.5:1.);vec3 n0=gN;
    float th=pow(n3(m*vec3(13.,11.,13.)+7.),3.)*2.6;m+=n0*th*W.x*(.22+.10*sin(uT*3.+m.y*9.))*(.3+h.y);lum+=th*W.x*.35*h.y;
    if(h.y>.52){float l=fract(h.x*5.+uT*(.10+.12*g.z)),b=W.z*l;m.y-=b*l*1.5;m.x+=.05*sin(m.y*14.+uT)*b;if(m.y<0.){m.x*=1.-m.y*2.2;m.y*=.12;}lum*=1.-.75*b*l;}
    if(h.x<.26*min(W.y*1.3,1.)){float r=.42+.10*floor(g.z*4.)+.012*g.x,a_=a*9.+uT*(.25-.12*floor(g.z*4.));m=vec3(cos(a_)*r,1.30+sin(a_)*r,.25);lum=.5+1.6*pow(.5+.5*cos(a_*12.),4.);t=2.;}
    vec3 q=vec3(m.x*sc,m.y*sc,m.z*sc*.6);
    // with nobody looking there is no outline to keep
    float R=.3+g.x*3.6,a2=a+uT*.7/(.4+R*.5)+R*1.1,s2=smoothstep(h.y*.5,h.y*.5+.5,sh);vec3 w=vec3(cos(a2)*R,sc*.95+sin(a2)*R*.62+.10*sin(R*6.-uT*2.),sin(a2)*R*.4);q=mix(q,w,s2);if(s2>.3){t=4.+floor(fract(h.z*7.+R*.3)*5.);lum=mix(lum,.75,s2);}
    float s3=smoothstep(h.z*.6,h.z*.6+.4,dr);float l=fract(h.w*9.+uT*.22);vec3 o_=vec3((g.x-.5)*.55*(1.+l*2.),sc*.62+(g.y-.5)*1.5*(1.+l*1.5),-l*3.4);q=mix(q,o_,s3);if(s3>.4){t=2.;lum=(1.-l)*l*4.;}
    lum=min(lum,9.)+10.*t;return AT(C)+q;}
#elif uShape==13
  { // 1885: a butterfly made of its own scales, some of which are always coming off
    float s=h.x<.5?-1.:1.,w=-1.52+2.74*fract(h.x*2.),e=max(smoothstep(1.22,.86,w)*(.5+.5*smoothstep(-.2,.8,w))*step(-.16,w)*smoothstep(-.22,-.08,w),smoothstep(-1.52,-1.12,w)*(.55+.05*sin(w*19.)+.3*exp(-pow((w+1.08)/.085,2.)))*smoothstep(.2,-.12,w));
    float n=uWho.z,en=uK.z,e4=en*step(abs(n-4.),.5),e2=en*step(abs(n-2.),.5),u=sqrt(h.y),r=u*e,sz=(UP?1.30:1.95)*(1.+.25*uK.y),bt=uK.x;vec2 at=uHand;
    // letting go of the question: there were always more of you
    float id=floor(h.w*46.);bool more=e4>h.z*.8&&id>5.;if(more){float o=h1(id)*6.28+uT*(.12+.12*h1(id+4.)),R=.12+.72*h1(id+9.);at=vec2(UP?0.:.16,UP?.18:.02)+vec2(cos(o)*R*(UP?.6:1.15),sin(o*1.3+id)*R*.62);sz*=.16+.30*h1(id+2.);bt=uK.x*(.6+.5*h1(id+7.))+id;}
    float fl=1.15*sin(bt)*.9-.15,cs=cos(fl),sn=sin(fl);vec3 q=vec3(s*cos(w)*r*cs,sin(w)*r,-cos(w)*r*sn);q.y+=.06*cos(bt);
    float v=abs(fract(w*(w>-.1?6.:4.67)+.22*sin(r*5.))-.5),hem=smoothstep(.80,.97,u),dots=smoothstep(.26,.12,length(vec2(fract(w*6.)-.5,(u-.90)*4.2)));lum=.10+.30*u*u*(.6+.4*sin(r*40.+w*3.))+1.7*smoothstep(.07,.0,v)+1.1*hem*(1.-dots)+3.2*dots+1.3*smoothstep(.07,.03,abs(length(q.xy*vec2(1./max(cs,.2),1.)*vec2(s,1.)-vec2(.36,.24))-.10));
    float tone=floor(fract(.50+r*.42+w*.10+.10*sin(fl)+(more?h1(id+3.):0.))*8.);
    if(h.z>.93){float y=g.x;q=vec3((g.y-.5)*.055*sin(y*3.),-.42+y*.62,(g.z-.5)*.06);lum=.6+1.4*step(.6,fract(y*13.));tone=8.;if(g.w>.80){float k=g.x;q=vec3(s*(.02+.24*pow(k,1.6)),.20+k*.52,-.1*k);lum=1.6+2.*step(.93,k);}}
    float ca=.91,sa=.41;q.xy=mat2(ca,-sa,sa,ca)*q.xy;float tl=uWho.w*.7;q.xy=mat2(cos(tl),sin(tl),-sin(tl),cos(tl))*q.xy;q.yz=mat2(.92,.39,-.39,.92)*q.yz;q*=sz;
    if(h.z<.17){float l=fract(h.z*41.+uT*(.13+.10*g.x));q+=vec3(uWho.w*l*2.6+.5*sin(l*6.+g.y*9.)*l,-l*l*2.1+.25*l,.6*l*sin(l*5.+g.z*8.));lum*=(1.-l)*(1.-l)*.8;}
    if(at.x>4.)lum=0.;lum=min(lum*.62*(1.-.85*e2)*(more?2.4:1.),9.)+10.*tone;return AT(at)+q;}
#else
  { // 1888: a stone with fire in it, whoever is behind it, and what falls off
    float H=uK.x,e=uK.z,n=uWho.x,e1=e*step(abs(n-1.),.5),e2=e*step(abs(n-2.),.5),e3=e*step(abs(n-3.),.5),e4=e*step(abs(n-4.),.5),R=UP?.098:.140;
    vec2 A=UP?vec2(-.17,.035):vec2(.07,-.30),B=UP?vec2(.13,.375):vec2(.55,.22);
#define WAY(h) vec2(mix(A.x,B.x,h),mix(A.y,B.y,(h)*.72+.28*(h)*(h)))
    vec2 tn=normalize(WAY(H+.02)-WAY(H-.02)),nr=vec2(-tn.y,tn.x),P=WAY(H)+nr*R*.96+uK.y*uK.y*.002*vec2(sin(uT*41.),cos(uT*37.)),O=UP?vec2(0.,.22):vec2(.30,0.),P0=P;
    P=mix(P,O+.24*vec2(cos(-uT*.5),sin(-uT*.5)),e3);P+=e4*e4*vec2(-.10,-.85);P=mix(P,O,e1);float R1=R*(1.+e1*.9);
    if(h.w<.46){vec3 b=normalize(h33(h.xyz*61.7)-.5+1e-4);float c=cos(uK.w),s=sin(uK.w);b.z=-abs(b.z);vec3 o_=b;o_.xy=mat2(c,s,-s,c)*o_.xy;
      float f=n3(o_*2.1+3.)*.65+n3(o_*5.+9.)*.25,cr=abs(n3(o_*2.7+20.)-.5)+.5*abs(n3(o_*6.+40.)-.5),hot=smoothstep(.120,.03,cr);float r=.80+.42*f-.06*hot;vec3 nn=normalize(b+(n3(o_*7.)-.5)*.9);
      lum=.14+1.6*pow(clamp(dot(nn,normalize(vec3(.75,.35,-.35))),0.,1.),1.6)+1.0*pow(1.-abs(b.z),4.);lum=min(lum,9.);if(hot>.35)lum=10.+hot*(1.8+1.6*uK.y+2.5*e1);else if(e1>.0)lum=mix(lum,1.6+2.2*f,e1)+20.*step(h.x,e1);
      if(g.w<.10){float l=fract(g.w*83.+uT*(.12+.2*g.x));b+=vec3(-l*.5+.4*sin(l*5.+g.y*20.)*l,l*l*1.1*(e1>.1?1.:-.35)+l*.7*g.z,0.);lum=10.+(1.-l)*(1.-l)*1.6;}return AT(P)+b*r*R1*8.;}
    if(h.w<.80){float fall=uWho.z,sz=(UP?.185:.285)*8./1.78*(1.-.25*e1);float bk=(UP?.205:.300)*(1.+.35*fall);vec2 F=WAY(H-bk/(B.x-A.x)*.92);if(H-bk/(B.x-A.x)*.92<0.){float o=H-bk/(B.x-A.x)*.92;F=A+vec2(o*(B.x-A.x),o*(B.y-A.y)*.30);}
      float dir=mix(1.,-1.,e2);F.x-=e2*.55;F.y=mix(F.y,A.y-.02,e2);float ph=e2>.01||e3>.01?uT*.8:uK.w*.42;vec3 m=who(uFolk0,uTri0,uKeys.x,g,ph,.35*uK.y);lum=(rim(vec3(0,0,1))*2.6+.10);
      m.x*=dir;float push=(1.-fall)*(1.-e)*(.35+.65*uK.y),ln=.18+.42*push;
      // arms and shoulders go into it
      if(m.y>.95&&m.y<1.5)m.x+=push*.34*smoothstep(.95,1.3,m.y)*smoothstep(1.55,1.35,m.y)*step(.0,m.x+.12);m.xy=mat2(cos(ln),-sin(ln),sin(ln),cos(ln))*m.xy;
      vec2 q=F+m.xy*sz/8.+vec2(0.,.004);if(e3>0.){float an=-uT*.5+1.1;vec2 u=vec2(cos(an),sin(an));vec2 z=O+.24*u*1.0+vec2(u.y,-u.x)*m.x*sz/8.-u*(m.y*sz/8.-.05);q=mix(q,z,e3);}
      lum*=(1.-e4*.0)*(1.-e2*.35);lum=min(lum,9.)+(g.w<.22*uK.y?10.:30.);return vec3(q*8.,8.+m.z*sz);}
    if(h.w<.88){float l=fract(h.w*61.+uT*(.5+.5*g.x));vec2 F=P0-nr*R*.96;vec2 q=F+(-tn*l*(.25+.3*g.y)+nr*(l*.22*g.z-l*l*.20))*(.4+.6*uK.y)+(-tn*.1+vec2(0,-.05))*l*uWho.z;lum=10.+(1.-l)*(1.-l)*(uK.y*2.6+uWho.z*1.6)*(1.-e);return AT(q);}
    vec3 q=near(h,vec3(9.,6.,8.),vec3(uT*.35,.2*sin(uT*.3+h.w*9.),0.));q.y+=.5*sin(q.x*.5+uT*.4);lum=.22+20.*step(.5,g.x);return q;}
#endif
#else
  // an old man at a window; then a child who has a hoop and no plan
  vec4 g=vec4(h33(h.xyz*83.3),fract(h.w*27.1));float ch=smoothstep(.40,.50,uP);
  if(ch<.5+.4*(h.x-.5)){
    if(h.w<.55){vec3 m=who(uFolk0,uTri0,uKeys.x,g,uT*.11,.0);lum=rim(normalize(vec3(-.35,-.2,.9)))*1.3+.5*max(dot(gN,normalize(vec3(.8,.35,.3))),0.)*(1.-gTrail);return vec3(m.x*2.1-1.3,m.y*2.1-1.93,8.+m.z*2.1);}
    if(h.w<.66){float u=g.w;vec3 q=u<.34?mix(vec3(-.2,.44,0),vec3(-.34,1.25,0),g.x):u<.6?mix(vec3(-.22,.42,0),vec3(.34,.42,0),g.x):mix(vec3(u<.8?-.22:.32,.42,0),vec3(u<.8?-.26:.36,0.,0),g.x);q.z+=(step(.5,g.y)-.5)*.42;lum=.5;return vec3(q.x*2.1-1.3,q.y*2.1-1.9,8.+q.z*2.1);}
    vec3 q=vec3(h.x*14.-7.,mod(h.y*8.-uT*.16*(.5+h.z),8.)-2.,9.+h.z*7.);q.x+=.4*sin(uT*.3+h.w*40.);lum=q.x>1.2&&q.x<4.6?.7:.06;return q;}
  float ph=uT*8.4;vec3 b=vec3(1.7+.25*sin(uT*.5),-1.55,8.);
  if(h.w<.44){vec3 m=who(uFolk1,uTri1,uKeys.y,g,uT*1.35,.9);m.y+=.09*abs(sin(uT*8.48));m*=1.75;lum=rim(vec3(0,0,1))*2.4+.12*(1.-gTrail);return b+vec3(m.x-1.25,m.y,m.z);}
  if(h.w<.62){float t=g.x*6.2832,r=.60+.012*(g.y-.5);float hop=.05*abs(sin(uT*3.1));lum=10.9+2.6*pow(.5+.5*cos(t+uT*7.),12.);return b+vec3(.55+cos(t)*r,r+hop+sin(t)*r,(g.z-.5)*.05);}
  if(h.w<.80){float l=g.x;lum=(1.-l)*(1.-l)*1.1+10.;return b+vec3(-.5-l*7.,.05+l*(g.y*1.1)*(.4+.3*sin(l*9.-uT*3.+g.z*6.)),(g.z-.5)*(.3+l*1.6));}
  vec3 q=near(h,vec3(9.,4.,10.),vec3(-uT*.7,.3*sin(uT*.4+h.w*9.),0));lum=.35;return q;
#endif
}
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
  else if(uShape==11)c=tone>.5?mix(vec3(1.,.40,.62),vec3(.35,.60,1.),h.y):mix(vec3(1.,.90,.80),vec3(1.,.62,.42),step(.7,h.x));
  else if(uShape==12)c=tone<.5?vec3(1.):tone<1.5?mix(vec3(1.,.16,.08),vec3(1.,.62,.42),h.y*h.y):tone<2.5?mix(vec3(1.,.66,.22),vec3(1.,.94,.80),h.y):tone<3.5?mix(vec3(.22,.36,1.),vec3(.72,.86,1.),h.y):.55+.5*cos(6.283*(vec3(.02,.36,.66)+tone*.19+uT*.03));
  else if(uShape==13)c=tone>7.5?vec3(1.,.86,.62):mix(mix(mix(vec3(.10,.22,1.),vec3(.62,.20,1.),clamp(tone*.25,0.,1.)),mix(vec3(1.,.28,.62),vec3(1.,.70,.28),clamp(tone*.3-1.2,0.,1.)),smoothstep(2.,5.5,tone+.8*sin(uT*.5))),vec3(1.,.93,.84),clamp(lm*.30-.30,0.,.85));
  else if(uShape==14)c=tone<.5?mix(vec3(.60,.70,1.),vec3(1.,.90,.80),h.x):tone<1.5?mix(vec3(1.,.28,.05),vec3(1.,.74,.32),h.y):tone<2.5?vec3(1.,.72,.34):mix(vec3(1.,.92,.84),vec3(1.,.70,.40),step(.72,h.x));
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
    const k = (Math.random() * n | 0) * 3; out[i * 4] = ((pts[k] + Math.random()) / w - .5) * wide; out[i * 4 + 1] = (.5 - (pts[k + 1] + Math.random()) / h) * wide * h / w + (lines.length > 1 ? -.35 : .62); out[i * 4 + 2] = (Math.random() - .5) * .22; out[i * 4 + 3] = pts[k + 2];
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
    draw(quad, target, u, share, res, folk) {
      if (folk === null || ((u.uShape === 3 || u.uShape === 7) && !bust) || (u.uShape === 10 && !word)) return;
      const on = u.uShape === 3 || u.uShape === 7 ? bust : u.uShape === 10 ? word : (blank ||= tex(1, gl.RGBA32F)), rows = Math.max(1, Math.round(N * share));
      const { sim, show } = kind(u.uShape); if (!sim.ready() || !show.ready()) return;
      gl.enable(gl.SCISSOR_TEST); gl.scissor(0, 0, N, rows);
      gl.bindFramebuffer(gl.FRAMEBUFFER, set[1 - k].f); gl.viewport(0, 0, N, N);
      sim.use({ ...u, ...folk, uPos: set[k].p, uVel: set[k].v, uBust: on, uKeep: keep }); quad();
      gl.disable(gl.SCISSOR_TEST);
      k = 1 - k; keep = 1;
      gl.bindFramebuffer(gl.FRAMEBUFFER, target); gl.viewport(0, 0, res[0], res[1]);
      show.use({ ...u, uPos: set[k].p, uVel: set[k].v, uN: N, uRes: res });
      gl.bindVertexArray(empty); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.drawArrays(gl.POINTS, 0, N * rows); gl.disable(gl.BLEND);
    },
  };
}
