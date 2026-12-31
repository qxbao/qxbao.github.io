// Where the grains of the first page want to be, world by world, and what colour they are there. js/gl/dust.js moves them.
export const PLACE = `
uniform float uT,uP,uStir;uniform vec3 uRo,uFw,uLamp,uAim;uniform vec4 uK,uWho,uMore[8];uniform vec2 uHand;uniform float uTall;uniform sampler2D uBust;
vec3 near(vec4 h,vec3 b,vec3 drift){vec3 c=uRo+uFw*b.z*.82;vec3 q=h.xyz*b*2.+drift;return c+mod(q-c,b*2.)-b;}
// people: every grain lives on one spot of their skin and goes where that spot goes. gN is which way the skin faces there, seen from inside
uniform sampler2D uFolk0,uTri0,uFolk1,uTri1;uniform vec2 uKeys;
#define PEOPLE
vec3 gN=vec3(0,0,1);float gTrail=0.,gBody=0.; // gBody: 1 skin that is seen, 2 skin that is turned away
vec3 corner(sampler2D s,ivec3 v,vec3 b,int y){return texelFetch(s,ivec2(v.x,y),0).xyz*b.x+texelFetch(s,ivec2(v.y,y),0).xyz*b.y+texelFetch(s,ivec2(v.z,y),0).xyz*b.z;}
// h.w alone has only some four thousand values, so the place is drawn from all of them, or a third of the skin stays bare
float gVeil=0.,gDim=1.;vec3 mid(sampler2D s,int o,int f0,int f1,float f){return vec3(mix(texelFetch(s,ivec2(o,f0),0).w,texelFetch(s,ivec2(o,f1),0).w,f),mix(texelFetch(s,ivec2(o+1,f0),0).w,texelFetch(s,ivec2(o+1,f1),0).w,f),mix(texelFetch(s,ivec2(o+2,f0),0).w,texelFetch(s,ivec2(o+2,f1),0).w,f));}
float gWho=0.; // whose body it is: no two are of one build, or wear their hair alike
vec3 who(sampler2D s,sampler2D tr,float k,vec4 h,float ph,float A){int i=(int(fract(fract(h.w*571.3)+fract(h.z*317.7)+h.x)*131072.)+int(fract(h.y*913.)*32.))&131071;ivec3 v=ivec3(texelFetch(tr,ivec2(i&511,i>>9),0).xyz);vec2 q=h.xy;if(q.x+q.y>1.)q=1.-q;vec3 b=vec3(1.-q.x-q.y,q);
  float f=min(fract(ph),.9999)*k;int f0=int(f),f1=int(mod(f+1.,k)),n=int(k);f=fract(f);vec3 p=mix(corner(s,v,b,f0),corner(s,v,b,f1),f);gN=normalize(mix(corner(s,v,b,f0+n),corner(s,v,b,f1+n),f)+1e-7);
  float e=fract(h.w*211.7),r1=h1(gWho*7.1+2.),r2=h1(gWho*4.3+8.),r3=h1(gWho*9.7+5.);vec3 p0=corner(s,v,b,0);float hair=dot(vec3(texelFetch(s,ivec2(v.x,0),0).w,texelFetch(s,ivec2(v.y,0),0).w,texelFetch(s,ivec2(v.z,0),0).w),b);
  // from the shoulders to the knees hangs a mantle of dust, in folds, a little behind whoever wears it
  gVeil=0.;gTrail=0.;if(e>mix(.90,.22,smoothstep(.45,.60,p0.y)*smoothstep(1.46,1.38,p0.y)*(1.-smoothstep(.17,.22,abs(p0.z))))){vec3 T=mid(s,0,f0+n,f1+n,f),H=mid(s,3,f0+n,f1+n,f);float t=pow(fract(h.w*83.7+h.y*5.),.85),a=6.2832*fract(h.y*17.+h.x),dn=smoothstep(.40,1.,t),lag=t*t*(.10+.42*A);
    float fo=sin(a*7.+t*2.2+gWho*3.+.7*sin(uT*.8+t*4.))+.5*sin(a*13.-t*3.1-uT*.5+gWho),ba=.5-.5*cos(a);vec2 r=mix(vec2(.085,.13),mix(vec2(.155,.225),vec2(.24,.27),t),smoothstep(0.,.10,t))*(1.+(.02+.13*t)*fo*.6);
    vec3 up=T-H,c=T+up*.22*(1.-smoothstep(0.,.12,t))+(t<.42?-up*t/.42:-up-vec3(0.,(t-.42)*.92,0.));p=c+vec3(cos(a)*r.x-lag*(.5+ba),0.,sin(a)*r.y);p.x+=.03*t*sin(uT*1.7-t*5.+gWho);
    gN=normalize(vec3(cos(a)/r.x+sin(a)*fo*2.2*t,.6,sin(a)/r.y-cos(a)*fo*2.2*t));float w=smoothstep(.62,1.,t+.35*(n3(vec3(a*3.,t*5.,gWho))-.5));if(h.z<w){float l=fract(h.x*7.+uT*(.15+.2*h.y));p+=vec3(-l*l*(.5+A),-.10*l+.05*sin(l*8.+h.z*30.),.12*l*sin(l*6.+h.y*20.));gTrail=max(l,1e-4);}
    gVeil=(.25+.75*smoothstep(-.9,1.2,fo))*(1.-.5*w)*smoothstep(0.,.05,t);if(gWho>.5){p.y*=.90+.15*r1;p.xz*=.86+.30*r2;}return p;}
  gDim=1.-.62*smoothstep(.40,.62,p0.y)*smoothstep(1.50,1.38,p0.y)*(1.-smoothstep(.17,.26,abs(p0.z)));
  // the back of them comes loose, in patches that stay where they are on the skin, and drifts off behind
  float loose=smoothstep(.18,1.05,gN.x*.72+(n3(p0*vec3(9.,6.,9.)+gWho*3.)-.5)*1.7+.10);
  if(hair>.02){float l=pow(fract(e*57.),.6),L=hair*(gWho<.5?.030:r3<.16?.004:.016+.040*r3*r3);p-=gN*L*l+vec3(-.55,-.30,0.)*L*l*l+.35*L*(vec3(n3(p0*60.),n3(p0*60.+9.),n3(p0*60.+20.))-.5);loose*=.35;}
  else p-=gN*.006*h.z;
  if(gWho>.5){p.y*=.90+.15*r1;p.xz*=.86+.30*r2*(1.-smoothstep(1.35,1.5,p0.y)*.6);}
  if(e<.06+.86*loose){float l=fract(e*31.+uT*(.12+.22*h.z));gTrail=max(l,1e-4);p-=gN*l*.07+vec3(-l*l*(.24+1.3*A),l*l*.20+.07*l*sin(l*7.+h.x*20.+uT),.10*l*sin(l*6.+h.y*20.));}return p;}
// a lamp from high on one side: it finds the muscles and the edge, and what it does not find stays dark. v: the way one looks
float rim(vec3 v){float f=dot(gN,v);if(gVeil>0.){if(gTrail<=0.)gBody=1.;float s_=dot(gN,normalize(cross(vec3(0.,1.,0.),v)))*(f<0.?-1.:1.);return (.02+gVeil*gVeil*(.30*pow(1.-abs(f),2.)+1.15*pow(max(s_*.75+abs(f)*.45,0.),3.)))*(1.-gTrail);}if(gTrail>0.)return (.07+1.2*pow(1.-abs(f),3.))*(1.-gTrail);gBody=f>-.04?1.:2.;f=max(f,0.);vec3 n=-gN;float side=-dot(n,normalize(cross(vec3(0.,1.,0.),v))),l=max(side*.70+n.y*.44+f*.44,0.),k=1.-f;l*=l;return gDim*(.012+1.75*l*l*sqrt(l))+.85*k*k*k*(.30+.70*max(-side,0.));}
vec3 hull(float v,float z,float sd){float b=.34*z*z+.5*pow(abs(z),5.),w=.95*sqrt(max(1.-pow(abs(z),4.)*.985,0.))*pow(max(v,0.),.42)*(1.-.22*z*z);return vec3(w*sd,-.75+v*1.05+b,z*2.45);}
vec3 seat(vec4 h,vec2 id,out float lum){float a=h.x*6.28318;lum=1.;
  if(uShape==0)return near(h,vec3(5.,6.,9.),vec3(.1*sin(uT*.2+h.w*9.),-uT*.05,uT*.03)*(.5+h.w));
  if(uShape==1){float k=floor(h.y*7.);float r=2.6+k*.9;float w=.9/pow(r,1.5)*18.;float z=floor(h.z*16.)*3.+1.5;float th=a+uP*w*2.+z;float tr=exp(-fract(h.x*5.+uP*w)*3.);lum=.3+tr*1.8;
    vec3 p=vec3(cos(th)*r,sin(th)*r,0.);float tl=h.z*3.1+k;p.yz=mat2(cos(tl*.2),sin(tl*.2),-sin(tl*.2),cos(tl*.2))*p.yz;return p+vec3((h.w-.5)*.10,(fract(h.w*31.)-.5)*.10,z);}
  if(uShape==2){ // sparks, and a ship whose planks leave one by one while others arrive
    if(h.w<.12){float l=fract(h.w*8.3+uT*(.05+.07*h.y));lum=(1.-l)*2.;return vec3(0,-1.05,-8.)+vec3((h.x-.5)*1.3+sin(l*9.+h.z*20.)*.9*l,l*6.,(h.z-.5)*1.3+cos(l*8.+h.x*20.)*1.6*l);}
    // built of oak: every strake laps over the one below it, every plank has its own colour, grain and nails
    vec4 g=vec4(h33(h.xyz*91.7),fract(h.w*37.7));vec3 p,n=vec3(0.,1.,0.);float id=.5,al=.5;
    if(g.w<.60){float row=floor(g.x*9.),sd=step(.5,fract(g.x*9.*7.13))*2.-1.,sg=floor(g.y*7.+.5*mod(row,2.)*.0),fz=fract(g.y*7.),z=(sg+fz)/7.*2.-1.,v=(row+g.z)/9.;id=h2(vec2(row+sd*20.,sg));p=hull(v,z,sd);vec3 du=hull(v+.01,z,sd)-p,dv=hull(v,z+.01,sd)-p;n=normalize(cross(du,dv));if(n.x*sd<0.)n=-n;
      p+=n*(.030*(1.-g.z)+.006*h2(vec2(id*91.,3.)));float gr=n3(vec3(z*9.+id*30.,g.z*5.+row*3.,id*40.)),gf=n3(vec3(z*34.,g.z*26.+id*60.,row));al=(.55+.45*id)*(.55+.45*gr+.35*gf)*smoothstep(0.,.07,g.z)*mix(.25,1.,smoothstep(0.,.022,min(fz,1.-fz)));float na=length(vec2(min(fz,1.-fz)-.055,(abs(g.z-.5)-.27)*.45));al=mix(al,2.2,smoothstep(.016,.008,na));}
    else if(g.w<.66){float k=floor(g.x*9.),z=(k+.5)/9.*1.7-.85,q=g.y*2.-1.;vec3 e=hull(.93,z,1.);id=h1(k*3.1);p=vec3(e.x*q,e.y-.10,e.z)+vec3(0.,(g.z-.5)*.05,(fract(g.z*7.)-.5)*.17);n=vec3(0.,1.,.1);al=.45+.4*n2(vec2(q*4.,k*7.+g.z*20.));}
    else if(g.w<.72){float z=(g.x*2.-1.)*1.13,o_=a,r=.055;vec3 e=vec3(0.,-.77+.34*z*z+.5*pow(abs(z),5.),z*2.45);if(abs(z)>.98){float k=(abs(z)-.98)/.15;e=vec3(0.,e.y+1.05*smoothstep(0.,.4,k)*.0+.95*k,sign(z)*(2.45*.98+.30*sin(k*2.2)));}id=.9*h1(floor(g.x*7.));n=vec3(cos(o_),sin(o_)*.6,sin(o_)*.4);p=e+n*r;al=.6+.5*n2(vec2(z*30.,o_*2.));}
    else if(g.w<.76){n=vec3(cos(a),0.,sin(a));p=vec3(0.,-.6+g.y*3.05,.1)+n*.045*(1.15-.4*g.y);al=.6+.5*n2(vec2(g.y*40.,a));}
    else if(g.w<.79){n=vec3(0.,cos(a),sin(a));p=vec3((g.x-.5)*2.6,2.12-.06*pow(g.x*2.-1.,2.),.1)+n*.034;al=.6+.4*n2(vec2(g.x*40.,a));}
    else if(g.w<.82){float s_=step(.5,g.x)*2.-1.,k=floor(fract(g.x*2.)*3.)-1.;p=k==0.?mix(vec3(0.,2.42,.1),vec3(0.,.55,2.35*s_),g.y):mix(vec3(0.,2.3,.1),hull(1.,-.18+.10*s_,k),g.y);p.y-=.05*sin(g.y*3.14);n=vec3(0.,1.,0.);al=.9;}
    else if(g.w<.90){float k=floor(g.x*7.),sd=step(.5,fract(g.x*7.*3.7))*2.-1.,z=(k+.5)/7.*1.3-.65,st=sin(uT*1.1-k*.12),l=g.y*2.1;vec3 e=hull(.90,z,sd);vec3 d=normalize(vec3(sd,-.52+.10*cos(uT*1.1-k*.12),.30*st));id=.95*h1(k*5.3+sd);float bl=smoothstep(1.62,1.72,l);n=vec3(cos(a)*.3,sin(a),cos(a));p=e+vec3(-.25*sd,.12,0.)+d*l+n*vec3(.018,mix(.018,.012,bl),mix(.018,.085,bl));al=.65+.4*g.z;}
    else{id=2.;float y=g.y*1.45,x=(g.x-.5)*2.3,w_=x/1.15,bu=.45*(1.-w_*w_*.75)*sin(y*2.17)*(1.+.12*sin(uT*1.3+y*3.));p=vec3(x*(1.-.06*sin(y*2.17)),.62+y,.12+bu+.03*sin(x*9.+uT*2.));n=normalize(vec3(.8*w_*sin(y*2.17)-.25*cos(x*9.+uT*2.),-.45*cos(y*2.17),1.));al=(.55+.35*step(.5,fract(g.x*4.5)))*(.75+.35*n2(vec2(g.x*160.,g.y*20.))+.2*n2(vec2(g.x*18.,g.y*150.)));if(n2(vec2(g.x*13.,g.y*9.))<.16*smoothstep(.55,.0,g.y)||g.y<.05*n2(vec2(g.x*21.,1.)))al=-1.;}
    float sw=(uK.x*1.12-.06-id)/.06,nw=step(0.,sw),o=exp(-sw*sw*1.6);if(id<1.5){vec3 q=normalize(vec3(p.x*1.4,.15+id*.5,(id-.5)));p+=q*o*(1.1+2.*id)+vec3(0,o*.5*sin(id*30.),0);}
    float a_=.05*sin(uT*.5);mat2 ro_=mat2(cos(a_),sin(a_),-sin(a_),cos(a_));p.xy=ro_*p.xy;n.xy=ro_*n.xy;p=p.zyx*vec3(1.,1.,-1.);n=n.zyx*vec3(1.,1.,-1.);p.y+=.25+.10*sin(uT*.6);p*=.78;p.y+=1.15*smoothstep(.84,.94,uP); // two people come to argue about it: it hangs over their heads
    vec3 vw=normalize(uRo-p),fi=vec3(0.,-.3,-8.)-p;if(dot(n,vw)<0.)n=-n;float fl=.85+.15*sin(uT*9.)*sin(uT*5.3),f_=max(dot(n,normalize(fi)),0.),day=max(dot(n,normalize(vec3(.5,.75,.5))),0.),ri=pow(1.-max(dot(n,vw),0.),3.);
    lum=al<0.?0.:al*(id>1.5?.35+1.5*pow(abs(dot(n,normalize(fi))),1.5)*fl:.10+2.9*f_*fl+1.15*day*day+.70*ri)+o*2.2;lum=min(lum,9.)+(id>1.5?20.:nw*10.);gBody=al<0.?0.:1.;return p;}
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
    vec3 hp=vec3(uK.z,uK.w,-1.);vec3 dv=p-hp;float R=length(dv);vec3 sp=vec3(p.xy*mat2(.92,.39,-.39,.92)*1.25+.30*sin(p.yx*2.3+1.)+.13*sin(p.yx*5.7)+.05*sin(p.xy*14.),.5+.2*p.z); // cut as one sees it from the front
    vec3 ch=floor(sp),fe=abs(fract(sp)-.5);float cr=h3(ch+7.),ed=max(fe.x,fe.y);float br=smoothstep(cr*.26+.60,cr*.26+.78,uK.x*1.04-R*.012);
    float ck=smoothstep(.0,.5,uK.x*1.6-R*.13)*smoothstep(.470,.492,ed)*(1.-br);
    p+=normalize(dv+.01)*uK.y*.35*sin(R*7.-uT*22.)*exp(-R*.7);
    vec3 fly=normalize(ch*.74-vec3(0,2.4,0)+.01);fly.z+=(cr-.5)*1.6;float a_=br*(cr*4.-2.);vec3 cc=p-(fract(sp)-.5)*.7;vec3 q=p-cc;q.xz=mat2(cos(a_),sin(a_),-sin(a_),cos(a_))*q.xz;p=cc+q+fly*br*br*(1.4+cr*4.5)+vec3(0,-br*br*cr*1.6,0);lum+=br*.8*step(.86,h.x);if(ck>.25)lum=10.+.5+1.2*ck;else lum=min(lum,9.)+10.*step(.02,br)*step(.86,h.y)*step(.40,ed);
    vec3 m=near(h,vec3(6.,8.,6.),vec3(0,uT*.25*(h.w+.2),0));
    // what broke off goes down with whoever is looking: the same pieces, sinking past the threads and turning
    if(up<h.w&&h.w<.62){float an=cr*40.+uT*(.10+.16*cr),rr=2.6+5.2*h3(ch+19.),yy=-mod(h3(ch+31.)*17.+uT*(.12+.20*cr),17.)+.6;vec3 o=vec3(fract(sp.xy)-.5,(fract(h.w*57.)-.5)*.35)*(.45+.75*h3(ch+3.));{float w3=atan(o.y,o.x);o.xy*=.62+.38*sin(w3*3.+cr*20.)*sin(w3*2.+cr*37.);o.y*=.55+.5*h3(ch+41.);}float ca=cos(an),sa=sin(an);o.xz=mat2(ca,sa,-sa,ca)*o.xz;o.xy=mat2(ca,-sa,sa,ca)*o.xy;float w=cr*6.283+uT*.05;p=vec3(cos(w)*rr,yy,sin(w)*rr)+o;lum=ed>.455?10.+.7*b.w:b.w*b.w*1.7;return p;}
    if(up<h.w){p=m;lum=.5*step(.93,h.y)+20.;}return p;}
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
  { // sparks out of the fire, dust in the light of five candles; and when everything has been taken away, what goes round whoever took it
    vec2 C=UP?vec2(0.,.27):vec2(.28,.03);float z=UP?.70:1.,left=(uMore[0].x+uMore[0].y+uMore[0].z+uMore[0].w+uMore[1].x+uMore[1].y)/6.,al=max(1.-left,0.);al=al*al*al;vec2 q;
    if(h.w<.34){float l=fract(h.x+uT*(.06+.09*g.x)),s=.06+.12*l;q=vec2((UP?.51:.605)+.05*(g.y-.5)*(1.-l*.4)-.10*l*g.z+s*.5*sin(l*9.+g.z*30.+uT*.6),(UP?-.34:-.385)+l*(.18+.50*g.w*g.w));lum=pow(1.-l,1.6)*(.08+1.3*pow(g.z,9.))*uMore[1].x;}
    else if(h.w<.60){q=vec2((g.x-.5)*.62-.12,(g.y-.5)*.75)+.02*sin(uT*vec2(.21,.17)+g.zw*30.);lum=(.05+.28*exp(-length(q-vec2(-.17,.02))*6.))*uMore[0].w*(.3+pow(g.z,5.)*3.)+10.*step(.35,q.x);}
    else{float R=.03+.62*pow(g.x,1.6),o=g.y*6.283+uT*.22/(R+.25)+log(R)*2.2;q=vec2(cos(o),sin(o))*R*(1.+.04*sin(uT+g.z*9.))/z;lum=(.15+1.6*pow(g.w,7.))*exp(-R*2.2)*al*(1.-step(abs(uWho.x-3.),.5)*uK.z);lum+=10.*step(.55,h.y);}
    lum=min(mod(lum,10.),9.)+10.*floor(lum/10.);return AT(C+q*z)+vec3(0.,0.,(g.z-.5)*.4);}
#elif uShape==12
  { // 1882: you, as three people see you. Red pushes thorns through the skin, gold hangs a wheel of light behind it, blue lets it run down
    vec2 C=UP?vec2(0.,-.06):vec2(.35,-.44);float sc=(UP?.42:.54)*8./1.8,sh=uWho.z,dr=uWho.w;vec3 W=uK.xyz;float A=W.x+W.y+W.z+1e-3,pick=h.z*A;float t=pick<W.x?1.:pick<W.x+W.y?2.:3.;
    vec3 m=who(uFolk0,uTri0,uKeys.x,g,uT*.10,0.);lum=(rim(vec3(0,0,1))*2.5+.05)*(UP?.8:1.);vec3 n0=gN;
    float th=pow(n3(m*vec3(13.,11.,13.)+7.),3.)*2.6;m+=n0*th*W.x*(.22+.10*sin(uT*3.+m.y*9.))*(.3+h.y);lum+=th*W.x*.35*h.y;
    if(h.y>.52){float l=fract(h.x*5.+uT*(.10+.12*g.z)),b=W.z*l;m.y-=b*l*1.5;m.x+=.05*sin(m.y*14.+uT)*b;if(m.y<0.){m.x*=1.-m.y*2.2;m.y*=.12;}lum*=1.-.75*b*l;if(b*l>.012)gBody=gBody>1.5?2.:0.;}
    if(h.x<.26*min(W.y*1.3,1.)){float r=.42+.10*floor(g.z*4.)+.012*g.x,a_=a*9.+uT*(.25-.12*floor(g.z*4.));m=vec3(cos(a_)*r,1.30+sin(a_)*r,.25);m.xy+=(m.xy-vec2(0.,1.30))*.10*sin(a_*2.+uT*.4+floor(g.z*4.)*2.);gBody=0.;lum=(.35+1.6*pow(.5+.5*cos(a_*12.),4.))*pow(smoothstep(.44,.80,n2(vec2(a_*.75+floor(g.z*4.)*9.,uT*.12+3.*floor(g.z*4.)))),1.5)*2.2;t=2.;}
    vec3 q=vec3(m.x*sc,m.y*sc,m.z*sc*.6);
    // with nobody looking there is no outline to keep
    float R=.3+g.x*3.6,a2=a+uT*.7/(.4+R*.5)+R*1.1,s2=smoothstep(h.y*.5,h.y*.5+.5,sh);vec3 w=vec3(cos(a2)*R,sc*.95+sin(a2)*R*.62+.10*sin(R*6.-uT*2.),sin(a2)*R*.4);q=mix(q,w,s2);if(s2>.3){gBody=0.;t=4.+floor(fract(h.z*7.+R*.3)*5.);lum=mix(lum,.75,s2);}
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
    if(at.x>4.)lum=0.;lum=min(lum*(h.z<.17?.62:more?.9:0.)*(1.-.85*e2),9.)+10.*tone;return AT(at)+q;}
#elif uShape==14
  { // 1888: a stone with fire in it, whoever is behind it, and what falls off
    float H=uK.x,e=uK.z,n=uWho.x,e1=e*step(abs(n-1.),.5),e2=e*step(abs(n-2.),.5),e3=e*step(abs(n-3.),.5),e4=e*step(abs(n-4.),.5),R=UP?.098:.140;
    vec2 A=UP?vec2(-.11,.20):vec2(.26,-.24),B=UP?vec2(.23,.44):vec2(.67,.07);
#define WAY(h) vec2(mix(A.x,B.x,h),mix(A.y,B.y,(h)*(.86+.14*max(h,0.))))
    vec2 tn=normalize(WAY(H+.02)-WAY(H-.02)),nr=vec2(-tn.y,tn.x),P=WAY(H)+nr*R*.96+uK.y*uK.y*.002*vec2(sin(uT*41.),cos(uT*37.)),O=UP?vec2(0.,.22):vec2(.30,0.),P0=P;
    P=mix(P,O+.24*vec2(cos(-uT*.5),sin(-uT*.5)),e3);P+=e4*e4*vec2(-.10,-.85);P=mix(P,O,e1);float R1=R*(1.+e1*.9);
    if(h.w<.46){vec3 b=normalize(h33(h.xyz*61.7)-.5+1e-4);float c=cos(uK.w),s=sin(uK.w);b.z=-abs(b.z);vec3 o_=b;o_.xy=mat2(c,s,-s,c)*o_.xy;
      float f=n3(o_*2.1+3.)*.65+n3(o_*5.+9.)*.25,cr=abs(n3(o_*2.7+20.)-.5)+.5*abs(n3(o_*6.+40.)-.5),hot=smoothstep(.120,.03,cr);float r=.80+.42*f-.06*hot;vec3 nn=normalize(b+(n3(o_*7.)-.5)*.9);
      lum=.14+1.6*pow(clamp(dot(nn,normalize(vec3(.75,.35,-.35))),0.,1.),1.6)+1.0*pow(1.-abs(b.z),4.);lum=min(lum,9.);if(hot>.35)lum=10.+hot*(1.8+1.6*uK.y+2.5*e1);else if(e1>.0)lum=mix(lum,1.6+2.2*f,e1)+20.*step(h.x,e1);
      if(g.w<.10){float l=fract(g.w*83.+uT*(.12+.2*g.x));b+=vec3(-l*.5+.4*sin(l*5.+g.y*20.)*l,l*l*1.1*(e1>.1?1.:-.35)+l*.7*g.z,0.);lum=10.+(1.-l)*(1.-l)*1.6;}return AT(P)+b*r*R1*8.;}
    if(h.w<.80){float S=R/.85,fall=uWho.z,off=(1.-fall)*(1.-e),dx=B.x-A.x,sl=tn.y/tn.x;vec3 m;vec2 q;
      // while it goes up: both hands flat on it, and every step as long as the way it has rolled. the pose was made for one slope and leans with this one
      if(h.y*.98+.01<off){m=who(uFolk0,uTri0,uKeys.x,g,uK.w*.909,.12*uK.y);lum=rim(vec3(0,0,1))*2.6+.10;m.x+=.012*uK.y*sin(uT*31.+m.y*4.);m.y+=m.x*(sl-.7265);q=WAY(H)+nr*.90*S-tn*R*.99+m.xy*S;}
      // when it is let go he is out of its way, and walks down behind it
      else{float up=mix(-.30,.30,smoothstep(.0,1.,fall)),X=min(H+(e>0.&&fall<.5?mix(-.36,-.50,e2)-(H+.02)*e2:up)*(UP?.9:1.),1.),dir=fall>.5||e2>.5?-1.:1.;m=who(uFolk1,uTri1,uKeys.y,g,fall>.5?-uK.w*.62:uT*(e3>0.?.52:.14),.2);lum=rim(vec3(0,0,1))*2.6+.10;m.x*=dir;vec2 F=WAY(X);float ln=.10*dir;m.xy=mat2(cos(ln),-sin(ln),sin(ln),cos(ln))*m.xy;q=F+m.xy*S*(1.-.25*e1)+vec2(0.,.004);
        if(e3>0.){float an=-uT*.5+1.1;vec2 u=vec2(cos(an),sin(an));vec2 z=O+.24*u+vec2(u.y,-u.x)*m.x*S-u*(m.y*S-.05);q=mix(q,z,e3);}}
      lum*=1.-e2*.35;lum=min(lum,9.)+(gBody<.5&&g.w<.22*uK.y?10.:30.);return vec3(q*8.,8.+m.z*S*8.);}
    if(h.w<.88){float l=fract(h.w*61.+uT*(.5+.5*g.x));vec2 F=P0-nr*R*.96;vec2 q=F+(-tn*l*(.25+.3*g.y)+nr*(l*.22*g.z-l*l*.20))*(.4+.6*uK.y)+(-tn*.1+vec2(0,-.05))*l*uWho.z;lum=10.+(1.-l)*(1.-l)*(uK.y*2.6+uWho.z*1.6)*(1.-e);return AT(q);}
    vec3 q=near(h,vec3(9.,6.,8.),vec3(uT*.35,.2*sin(uT*.3+h.w*9.),0.));q.y+=.5*sin(q.x*.5+uT*.4);lum=.22+20.*step(.5,g.x);return q;}
#elif uShape==15
  { // one thing broken into sixty-four, each already busy being something: a galaxy, a cell, a thread of what will be alive
    vec2 C=UP?vec2(0.,.24):vec2(.28,.02);float b=uK.x,gr=uK.y,id=floor(h.w*64.),c1=h1(id+2.),c2=h1(id+31.),c3=h1(id+77.),ty=mod(id,3.),e2=uK.z*step(abs(uWho.x-2.),.5);vec3 o=normalize(h33(h.xyz*51.7)-.5+1e-4),p;
    if(ty<.5){float rr=.05+g.x*g.x*1.1,w=log(rr)*2.3+floor(g.y*2.)*3.1416+(g.z-.5)*.7*(1.2-rr)+uT*(.2+.2*c1);p=vec3(cos(w)*rr,sin(w)*rr*(.35+.5*c3),sin(w)*rr*.6)+(h33(h.zxy*77.)-.5)*(.10+.42*rr);lum=.25+1.6*exp(-rr*3.6)+3.*step(.985,g.w);}
    else if(ty<1.5){float nu=step(g.x,.24);p=o*mix(1.,.30,nu)*(1.+.07*sin(o.y*7.+uT*1.1+id));p*=1.-.55*g.z*g.z*(1.-nu);lum=nu>.5?.7:.05+1.2*pow(1.-abs(o.z),3.)+.16*fbm(o*4.+id);}
    else{float y=g.x*2.-1.,w=y*13.+uT*.5,s=step(.5,g.y)*3.1416,k=1.;if(g.z<.34){k=g.w*2.-1.;y=(floor(g.x*52.)+.5)/26.-1.;w=y*13.+uT*.5;s=0.;}p=vec3(cos(w+s)*.16*k,y*2.6,sin(w+s)*.16*k);p.x+=.75*y*y*(c3-.5)*2.+.12*sin(y*4.+uT*.3+id);p+=(h33(h.zxy*77.)-.5)*(.03+.30*h.y*h.y*h.y);lum=(g.z<.34?.32:.75)*smoothstep(1.,.25,abs(y))*(1.-.6*h.y);}
    float tl=c2*6.28+uT*.08*(c1-.5);p.xy=mat2(cos(tl),sin(tl),-sin(tl),cos(tl))*p.xy;float R=.10+.92*sqrt(c1),w=c2*6.28+uT*.030*(1.3-R);vec2 at=vec2(cos(w),sin(w)*.60)*R*(UP?vec2(.50,1.05):vec2(1.));
    vec3 q=vec3(at,(c3-.5)*.5)+p*(ty>1.5?.055+.085*c1:.020+.20*pow(c3,5.));lum*=mix(1.,.38,pow(c3,3.));float t=smoothstep(h.y*.40,h.y*.40+.60,b);q=q*t+o*.0055*(1.-t);lum=mix(.9,lum,t);q.y+=e2*(.25*h.z*h.z+.06*sin(uT*.3+id));
    float tone=ty;if(gr>0.){float s=smoothstep(h.z*.55,h.z*.55+.45,gr),fm=uWho.y;vec3 f;float l2;
      if(fm<.5){float rr=.03+g.x*g.x,v=log(rr)*2.6+floor(g.y*3.)*2.0944+(g.z-.5)*.6*(1.1-rr)+uT*.35;f=vec3(cos(v)*rr,sin(v)*rr*.72+.10*(g.w-.5)*exp(-rr*3.),sin(v)*rr*.4)*.27+(h33(h.zxy*91.)-.5)*vec3(.03+.15*rr)*(.4+h.y);l2=(.10+.55*smoothstep(.02,.30,rr))*(1.-.35*rr)+3.*step(.990,h.y);tone=g.y<.33?0.:1.;}
      else if(fm<1.5){float k=floor(g.x*9.),sm=step(.5,k);vec3 ce=sm*vec3(cos(k*.785+uT*.1),sin(k*.785+uT*.1),.3*sin(k*2.))*.62;float R1=mix(.42,.30,sm)*(1.+.10*sin(atan(o.y,o.x)*3.+uT*.9+k*2.));f=(ce+o*R1*(1.-.75*g.y*g.y*g.y))*.21;l2=.05+.55*pow(1.-abs(o.z),2.6)+.30*fbm(o*5.+k);if(g.w<.10)f=(ce+o*.08)*.21;tone=1.;}
      else{f=who(uFolk0,uTri0,uKeys.x,g,uT*.25,.4);l2=rim(vec3(0,0,1))*1.6+.12;f=vec3(f.x,f.y-.92,f.z*.5)*.235;tone=0.;}
      vec3 z=vec3(uHand-C,0.)+f*(UP?.86:1.);q=mix(q,z,s);lum=mix(lum,l2,s);}
    lum=min(lum,9.)+10.*tone;return AT(C)+q*8.;}
#elif uShape==16
  { // ten people one could name, then thirty thousand
    vec2 C=UP?vec2(0.,.25):vec2(.30,.03);float x=uK.x,N=max(10.,floor(10.*pow(3000.,uWho.y)+.5)),i=floor(h.w*N),rad=sqrt((i+.5)/N)*(UP?.34:.47),an=i*2.39996+uT*.012*(1.+x*2.),s=min(.200,.50/sqrt(N)*(UP?.92:1.));vec4 g2=vec4(g.xyz,fract(h.w*N*7.31+h.x));float own=h1(i*3.7+2.);vec3 m=who(uFolk0,uTri0,uKeys.x,g2,uT*(.13+.17*own)+h1(i)*7.,.18+.30*own);m.x*=h1(i+9.)>.5?1.:-1.;m.xy*=.72+.50*own;{float l=smoothstep(.55,1.,h.y)*(1.-smoothstep(.05,.02,s))*fract(h.x*5.+uT*(.10+.1*own));m+=vec3(-.55*l+.10*sin(uT+h.z*9.)*l,.42*l*h.z,0.);}
    float e4=uK.z*step(abs(uWho.x-4.),.5),hb=h1(i+4.);vec2 at=vec2(cos(an),sin(an)*.92)*rad;at.y+=.006*sin(uT+i);vec3 q=vec3(at+m.xy*vec2(1.,1.)*s/1.78-vec2(0.,s*.52),m.z*s*.4);float dot_=smoothstep(.030,.016,s);vec3 o=normalize(h33(h.xyz*31.7)-.5+1e-4);q=mix(q,vec3(at,0.)+o*s*.34*g.x,dot_);
    lum=mix((rim(vec3(0,0,1))*1.9+.10)*(UP?.50:.85),1.1,dot_)*mix(1.,.40,x)*(.55+.6*hb);if(e4>0.){vec2 f=vec2(-.09,-.06);bool me=h.y<.10;if(me){m=who(uFolk0,uTri0,uKeys.x,g,uT*.15,.2);q=mix(q,vec3(f+m.xy*.13-vec2(0.,.12),0.),e4);lum=mix(lum,(rim(vec3(0,0,1))*1.8+.1)*1.6,e4);}else lum*=1.-.75*e4;}
    float warm=clamp(floor(uK.y*7.99),0.,7.);lum=min(lum,9.)+10.*(warm*3.+floor(hb*3.));return AT(C)+q*8.;}
#elif uShape==17
  { // somebody small, and what comes loose from each veil as it is taken down
    vec2 C=UP?vec2(0.,.26):vec2(.30,.02);float sc=UP?.80:1.;if(h.w<.30){vec3 m=who(uFolk0,uTri0,uKeys.x,g,uT*.16,.2+uK.x);lum=min((rim(vec3(0,0,1))*2.+.12),9.)+40.;float s=(UP?.135:.165)/1.78;return AT(C)+vec3(m.xy*s*8.-vec2(0.,(UP?.066:.082)*8.),m.z*s*8.);}
    float k=floor(h.z*4.),m=uMore[0][int(k)],R=(.47-.098*k)*sc;vec3 o=normalize(h33(h.xyz*61.7)-.5+1e-4);float l=clamp((1.-m)*1.9-h.y*.9,0.,1.);float w=uT*(.10+.05*k)*(mod(k,2.)*2.-1.);o.xz=mat2(cos(w),-sin(w),sin(w),cos(w))*o.xz;
    if(k<.5){float s=fbm(o*2.6+vec3(0,uT*.05,0));lum=.10+1.1*s*s+1.3*pow(1.-abs(o.z),3.);}else if(k<1.5){float a_=atan(o.x,o.z)*3.8197,b_=asin(clamp(o.y,-1.,1.))*5.7296;if(g.x<.6){if(g.y<.5)a_=floor(a_)+.5;else b_=floor(b_)+.5;float la=b_/5.7296,lo=a_/3.8197;o=vec3(sin(lo)*cos(la),sin(la),cos(lo)*cos(la));}lum=.35+1.0*pow(1.-abs(o.z),2.);}
    else if(k<2.5){float id=floor(o.y*11.),s=fract(atan(o.x,o.z)*.31831-uT*(.12+.25*h1(id+7.))*(h1(id)>.5?1.:-1.)+h1(id+3.));lum=.06+2.4*pow(s,7.);}else{float a_=atan(o.y,o.x);lum=.15+1.5*pow(.5+.5*cos(a_*8.+4.*o.z),6.)+.8*pow(1.-abs(o.z),3.);}
    float a2=l*(3.+3.*g.y);vec3 q=o*R*(1.+l*l*3.2);q.xy=mat2(cos(a2),sin(a2),-sin(a2),cos(a2))*q.xy;lum*=(1.-l)*(1.+2.5*l);return lum=min(lum,9.)+10.*k,AT(C)+vec3(q.xy,q.z*.6)*8.;}
#elif uShape==18
  { // twelve round a fire, and whoever it is this time
    vec2 C=UP?vec2(0.,.17):vec2(.31,-.13);float un=uK.x*(1.-uWho.z),k=floor(h.w*13.);if(k>11.5){float l=fract(g.x+uT*(.22+.25*g.y)),a_=g.z*6.28;vec3 q=vec3((g.y-.5)*.09*(1.-l)+.035*sin(l*9.+g.w*20.)*l+.10*un*l*sin(l*4.+g.z*30.),l*(.20+.25*un*g.w)+.0,cos(a_)*.05);float to=floor(g.w*12.),s=smoothstep(h.y*.6,h.y*.6+.4,uK.y);float b_=to/12.*6.28318+.13;vec2 t=vec2(cos(b_)*.42,sin(b_)*.135)*(UP?vec2(.92,.80):vec2(1.))+vec2(0.,UP?.075:.105);q=mix(q,vec3(t+(g.xy-.5)*vec2(.016,.024)+vec2(0.,l*.03),0.),s);lum=min((1.-l)*2.4,9.)+30.;return AT(C)+q*8.;}
    float a_=k/12.*6.28318+.13;vec2 at=vec2(cos(a_)*.42,sin(a_)*.135)*(UP?vec2(.92,.80):vec2(1.));float dz=1.-.30*sin(a_),on=uMore[int(k)/4][int(k)%4],it=step(abs(k-uWho.y),.5),s=(UP?.150:.215)*dz/1.78;float tx=cos(uWho.y/12.*6.28318+.13)*.42-at.x,sg=it>.5?0.:sign(tx);
    gWho=k+21.;vec3 m=who(uFolk0,uTri0,uKeys.x,g,uT*(.10+.30*un)*(it>.5?.15:1.)+k*.37,.2*un);float fc=at.x>0.?-1.:1.;if(uK.w>.3)fc=sg==0.?fc:sg;vec3 v=vec3(m.x*fc,m.y,m.z);v.x+=v.y*.16*sg*uK.w+.02*un*sin(uT*4.+k*3.+v.y*3.);
    // an arm goes out towards the one they mean
    if(it<.5&&uK.w>.01&&m.y>1.05&&m.y<1.42&&g.w<.30){float l=g.x;v=mix(v,vec3(sg*(.12+l*.62),1.32+.10*l,m.z*.4),uK.w);}
    lum=rim(normalize(vec3(-at.x,.1,.8)))*(1.5+.4*un)*(1.1-.3*sin(a_))+.08;float l=clamp((1.-on)*1.9-h.y*.9,0.,1.);v+=vec3(sin(h.x*40.+l*6.)*.9*l,l*l*3.4,0.);v.x+=l*sign(at.x+.01)*1.8*l;lum*=(1.-l)*(1.+1.5*l);
    float tone=it>.5&&uK.w>.05?2.:un>.45&&h.z<un*.8?1.:uWho.z>.3?3.:0.;lum=min(lum*(it>.5?1.+uK.w:1.),9.)+10.*tone;return AT(C)+vec3((at+v.xy*s)*8.,v.z*s*4.);}
#elif uShape==19
  { // dust in the light of a lamp; and further back, everyone the papers were about
    vec2 C=UP?vec2(0.,.22):vec2(.29,-.02);float R=uK.x;if(h.w<.12){vec3 q=vec3((g.x-.5)*.62,g.y*.55-.18,(g.z-.5)*.3)+.02*sin(uT*vec3(.3,.23,.27)+g.zxy*30.);float co=smoothstep(.55,.10,abs(q.x)/(.10+.95*(.36-q.y)));lum=co*.20*(1.-R);return AT(C)+q*8.;}
    float N=UP?33.:60.,i=floor(g.x*N),rw=floor(i/(UP?11.:20.)),co=mod(i,UP?11.:20.),pr=(1.-.22*rw),s=(UP?.125:.150)*pr/1.78;float hd=h1(i+3.),bk=step(h1(i+77.),uWho.z*1.02),gone=step(hd,uWho.y/8.*.86)*(1.-bk);vec4 g2=vec4(g.yzw,fract(h.w*913.7));gWho=i+41.;vec3 m=who(uFolk0,uTri0,uKeys.x,g2,uT*(.12+.05*hd)+hd,.3*gone);
    float X=((co+.5)/(UP?11.:20.)-.5+.02*(hd-.5))*(UP?.96:1.9)*(1.-.10*rw)-(UP?0.:C.x);vec2 at=vec2(X,(UP?-.30:-.44)+rw*.085-.7*(1.-smoothstep(.06,.34,R)));float l=gone*clamp(R*1.8-h.y*.7-.2,0.,1.)*.75;vec3 v=vec3(m.x*(hd>.5?1.:-1.),m.y,m.z);v.y-=l*l*1.1*(1.-v.y*.4);v.x+=.6*l*sin(h.x*30.+uT*.5);
    lum=(rim(vec3(0,0,1))*1.7+.10)*smoothstep(.30,.75,R)*(1.-.60*gone)*(1.-.18*rw);lum=min(lum,9.)+10.*(gone>.5?1.:bk>.5&&uWho.z>.01?2.:0.);return AT(C)+vec3((at+v.xy*s)*8.,v.z*s*4.);}
#elif uShape==21
  { // somebody wades across, and somebody a while before them; the water keeps the lower half for itself
    vec2 C=UP?vec2(0.,.46):vec2(.34,.07);float W=UP?.62:1.,k=step(.60,h.w),go=clamp((uP-.32)/.42,0.,1.),f=fract(uT*.020+go*.62+.5*k),X=mix(-.40,.40,f)*W,on=smoothstep(0.,.10,f)*smoothstep(1.,.90,f)*(k>.5?.34*(1.-uK.y):1.);
    gWho=k*7.;vec3 m=who(uFolk0,uTri0,uKeys.x,vec4(g.xyz,fract(h.w*37.3+h.x)),uT*.36+k*.4,.35);lum=(rim(vec3(0,0,1))*2.+.10)*on;float s=(UP?.27:.37)/1.78,wl=.50,y=m.y-wl;y+=.02*sin(uT*1.9+k);vec2 q=vec2(X+m.x*s,(UP?-.115:-.135)+y*s);
    if(y<0.||g.w>.70){float yy=abs(y);q.y=(UP?-.115:-.135)-yy*s*.92;q.x+=(.010+.030*yy)*sin(yy*17.-uT*2.4+k)+(h.x-.5)*.05*yy;lum*=.34*smoothstep(1.35,.1,yy)*(y<0.?0.:1.);gBody=gBody>1.5?2.:0.;}
    if(uK.y>0.&&k<.5){float l=clamp(uK.y*1.5-h.y,0.,1.)*fract(h.z*7.+uT*.25);q.x-=l*.55;q.y+=.06*l*sin(l*9.+h.x*20.);lum*=1.-.8*l;}
    lum=min(lum,9.)+10.*k;return AT(C)+vec3(q*8.,m.z*s*4.);}
#elif uShape==20
  { // what rises out of a cradle; the days that would come in at the window; and in the other room dust, which nobody has to wipe
    vec2 M=UP?vec2(0.,.53):vec2(.375,.075);float e=uK.z,e1=e*step(abs(uWho.x-1.),.5),e2=e*step(abs(uWho.x-2.),.5),Z=(UP?.84:.90)*(1.+.62*(e1+e2));vec2 of=vec2(.28,.0)*(e2-e1),q;float tone=0.;
    if(h.w>.62){float u=fract(h.x+uT*.012*(.4+g.x));q=vec2(.31+.10*(g.y-.5)-.10*u,.12-.42*u)+vec2(.10*(g.z-.5),.12*(g.w-.5))+.008*sin(uT*vec2(.4,.3)+g.zw*20.);lum=(.10+.9*pow(g.x,8.))*sin(u*3.1416)*(.3+uK.y+.5*e2)*(1.-e1);tone=3.;}
    else if(h.y<.45*uWho.z){float l=fract(g.z+uT*(.16+.16*g.x)),j=step(uWho.y,1.5);vec2 a_=vec2(-.23,.07)+.12*(g.xy-.5),b_=vec2(-.305,-.235)+vec2(.12,.02)*(g.wz-.5);q=mix(a_,b_,l)+vec2(.10*sin(l*3.1416)*(g.w-.3),.05*sin(l*3.1416));lum=sin(l*3.1416)*1.2;tone=j>.5?1.:2.;}
    else{float u=fract(h.x+uT*(.018+.02*g.x)),s_=.055+.10*u;q=vec2(-.305,-.235)+vec2(s_*(g.y-.5)*2.+.02*sin(u*9.+g.z*20.+uT*.3),u*.44);lum=(.12+.9*pow(g.w,6.))*smoothstep(0.,.1,u)*(1.-u)*(1.-u)*(.4+uK.x+.6*e1)*(1.-e2);}
    lum=min(lum,9.)+10.*tone;return AT((q-of)*Z+M)+vec3(0.,0.,(g.z-.5)*.2);}
#endif
#else
  // someone going out through a window, a grain at a time; then a child who has a hoop and no plan
  vec4 g=vec4(h33(h.xyz*83.3),fract(h.w*27.1));float ch=smoothstep(.40,.50,uP);
  if(ch<.5+.4*(h.x-.5)){bool up=uTall>.5;float D=up?11.1:8.7,yr=smoothstep(.0,.42,uP);vec2 W=up?vec2(.235,.40):vec2(.60*uK.w,.10),H=up?vec2(.135,.235):vec2(.185,.285),F=up?vec2(-.13,.40):vec2(.125*uK.w,.07),S=up?vec2(.17,.24):vec2(.23,.34);
    if(h.w<.62){float l=fract(h.x*7.+uT*(.045+.05*h.z)),e=l*l*(3.-2.*l),a=g.x*6.2832;vec2 q=mix(F+vec2(cos(a),sin(a))*S*(.55+.45*g.y),W+(g.yz-.5)*H*1.5,e);q+=vec2(.05*sin(l*7.+g.z*20.+uT*.3),.10*sin(l*3.14)*(g.z*1.6-.5)+.03*sin(l*11.+g.x*9.))*sin(l*3.14);
      lum=sin(l*3.14)*(.35+1.5*pow(g.w,5.))*step(g.w*.75+.1,.30+.8*yr)+(h.y<.30?20.:10.*step(.62,h.y));return vec3(q*D,8.);}
    vec3 q=vec3(h.x*2.-1.,h.y*1.3-.55,0.);q.xy+=.03*vec2(sin(uT*.3+h.w*40.),cos(uT*.23+h.z*30.));float r=length(q.xy-W);lum=(.05+.8*exp(-r*5.))*(.4+.6*sin(uT*.5+h.w*90.)*sin(uT*.31+h.x*50.));lum=max(lum,.0);return vec3(q.xy*D,8.+h.z*3.);}
  float ph=uT*8.4;vec3 b=vec3(1.7+.25*sin(uT*.5),-1.55,8.);
  if(h.w<.44){vec3 m=who(uFolk0,uTri0,uKeys.x,g,uT*1.35,.9);m.y+=.09*abs(sin(uT*8.48));m*=1.40;lum=rim(vec3(0,0,1))*2.4+.12*(1.-gTrail);return b+vec3(m.x-1.25,m.y,m.z);}
  if(h.w<.62){float t=g.x*6.2832,r=.60+.012*(g.y-.5);float hop=.05*abs(sin(uT*3.1));lum=10.9+2.6*pow(.5+.5*cos(t+uT*7.),12.);return b+vec3(.55+cos(t)*r,r+hop+sin(t)*r,(g.z-.5)*.05);}
  if(h.w<.80){float l=g.x;lum=(1.-l)*(1.-l)*1.1+10.;return b+vec3(-.5-l*7.,.05+l*(g.y*1.1)*(.4+.3*sin(l*9.-uT*3.+g.z*6.)),(g.z-.5)*(.3+l*1.6));}
  vec3 q=near(h,vec3(9.,4.,10.),vec3(-uT*.7,.3*sin(uT*.4+h.w*9.),0));lum=.35;return q;
#endif
}
`;
export const TONE = `  if(uShape==0)c=mix(vec3(1.,.80,.55),h33(vec3(floor(h.x*9.)))*1.4,.45)*.8;
  else if(uShape==1)c=mix(vec3(1.,.62,.22),vec3(.35,.95,.95),step(.7,h.y));
  else if(uShape==2)c=V.w<0.?tone>1.5?mix(vec3(.62,.12,.05),vec3(1.,.72,.40),clamp(lm*.75,0.,1.)):tone>.5?mix(vec3(.05,.24,.28),vec3(.72,1.,.90),clamp(lm*.62,0.,1.)):mix(vec3(.26,.10,.06),vec3(1.,.70,.40),clamp(lm*.62,0.,1.)):mix(vec3(1.,.26,.04),vec3(1.,.70,.30),h.y);
  else if(uShape==3){c=mix(vec3(.34,.40,.62),vec3(1.,.90,.80),V.w);c=mix(c,vec3(1.,.13,.20),clamp(uStir*1.4,0.,1.));c*=.10+V.w*V.w*.9;}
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
  else if(uShape==15)c=tone<.5?mix(vec3(1.,.93,.84),vec3(1.,.72,.42),h.x):tone<1.5?mix(vec3(.42,.80,1.),vec3(.95,.60,1.),h.y):mix(vec3(1.,.38,.56),vec3(1.,.82,.50),h.x);
  else if(uShape==16){float w=floor(tone/3.)/7.,k=mod(tone,3.);c=mix(mix(vec3(.45,.56,.90),vec3(.70,.80,1.),h.y),k<.5?vec3(1.,.62,.34):k<1.5?vec3(1.,.42,.46):vec3(1.,.86,.52),w);c=mix(c,vec3(1.,.95,.88),.35*w*h.x);}
  else if(uShape==17)c=tone<.5?mix(vec3(.30,.40,1.),vec3(.70,.78,1.),h.y):tone<1.5?vec3(1.,.74,.36):tone<2.5?.55+.5*cos(6.283*(vec3(.0,.33,.62)+h.x*.8+uT*.02)):tone<3.5?mix(vec3(1.,.30,.52),vec3(1.,.78,.46),h.x):mix(vec3(1.,.94,.86),vec3(1.,.72,.44),step(.72,h.x));
  else if(uShape==18)c=tone<.5?mix(vec3(1.,.84,.66),vec3(1.,.56,.30),h.y):tone<1.5?vec3(1.,.16,.07):tone<2.5?mix(vec3(1.,.97,.90),vec3(1.,.84,.56),h.x):h.w>.923?mix(vec3(1.,.36,.08),vec3(1.,.82,.42),h.y):vec3(.55,.74,1.);
  else if(uShape==19)c=tone<.5?mix(vec3(1.,.90,.74),vec3(.60,.74,1.),h.z):tone<1.5?mix(vec3(1.,.14,.10),vec3(.55,.10,.14),h.y):vec3(1.,.80,.46);
  else if(uShape==21)c=tone<.5?mix(vec3(1.,.80,.58),vec3(1.,.50,.24),step(.66,h.x)):mix(vec3(.35,.80,1.),vec3(.60,.50,1.),h.x);
  else if(uShape==20)c=tone<.5?mix(vec3(1.,.90,.80),vec3(1.,.56,.44),step(.62,h.x)):tone<1.5?mix(vec3(1.,.66,.26),vec3(1.,.92,.68),h.x):tone<2.5?mix(vec3(.24,.44,1.),vec3(.66,.82,1.),h.x):mix(vec3(.60,.74,1.),vec3(.95,.97,1.),h.x);
  else c=tone>1.5?.55+.5*cos(6.283*(vec3(.02,.36,.66)+h.y*2.+uT*.03)):tone>.5?vec3(1.,.66,.22):mix(vec3(.72,.80,1.),vec3(1.,.88,.72),smoothstep(.42,.55,uP));`;
