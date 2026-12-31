// The grains of the second page: where each wants to be, and its colour there. js/gl/dust.js moves them; numbers start at 40 so that no world here is mistaken for one on the first page.
import { TIP } from './print.js';
export const PLACE = `
${TIP}
uniform float uT,uP,uStir;uniform vec3 uRo,uFw,uLamp,uAim;uniform vec4 uK,uBody,uCell[12];uniform float uTall;uniform sampler2D uSheet,uBust,uPts,uDna,uPlate;uniform vec4 uFire[10],uSeq[16];
vec4 pt(int i,int w){return texelFetch(uPts,ivec2(i%w,i/w),0);}
vec3 ball(vec3 h){float a=h.x*6.28318,z=h.y*2.-1.;return vec3(sqrt(1.-z*z)*vec2(cos(a),sin(a)),z);}
vec2 turn(vec2 v,float a){float c=cos(a),s=sin(a);return vec2(v.x*c-v.y*s,v.x*s+v.y*c);}
vec3 near(vec4 h,vec3 b,vec3 drift){vec3 c=uRo+uFw*b.z*.82;vec3 q=h.xyz*b*2.+drift;return c+mod(q-c,b*2.)-b;}
// a phage, in its own upright: G is how far it has fired, how much it has given away, how firmly it stands (img/b/phage.body)
vec3 phage(vec4 h,vec4 G,vec3 look,out float lum){float s=G.x,rise=mix(.406,.164,s),top=.15+rise*23.;vec3 p,n;float w=h.w;lum=0.;
  if(w<.46){vec4 a=pt(int(h.x*16383.99),256);p=vec3(turn(a.xy,floor(h.y*4.999)*1.2566371),a.z);n=normalize(vec3(p.xy/4.2,(p.z-5.67)/5.6)*vec3(1.,1.,.8));float ri=1.-abs(dot(n,look)),f=step(dot(n,look),0.);p.z+=top-.45;lum=(.07+1.5*ri*ri*ri+.45*step(.5,a.w)*f)*(.5+.6*f);p+=ball(h.yzx)*.05;}
  else if(w<.68){int j=int(h.x*4095.99);float r=floor(h.y*22.999);vec3 a=mix(pt(16384+j,256).xyz,pt(20480+j,256).xyz,s);p=vec3(turn(a.xy,radians(mix(17.2,32.9,s))*r),a.z+.15+rise*r);n=vec3(normalize(p.xy),0.);float ri=1.-abs(dot(n,look));lum=(.10+1.15*ri*ri)*(.35+.65*step(dot(n,look),0.));}
  else if(w<.73){float r=floor(h.y*23.999);vec3 a=pt(49152+int(h.x*2047.99),256).xyz;p=vec3(turn(a.xy,.3002*r),a.z+top-.6-.406*r);n=vec3(normalize(p.xy),0.);float ri=1.-abs(dot(n,look));lum=.12+1.1*ri*ri;}
  else if(w<.87){int j=int(h.x*12287.99);vec4 a=pt(24576+j,256),b=pt(36864+j,256);p=mix(a.xyz,b.xyz,s);lum=.30+.5*pow(h.z,4.);if(a.w>1.5)lum*=1.-.6*s;}
  else if(w<.96){float k=floor(h.x*6.),a=k*1.0471976+.35,l=h.y*2.,g=G.z,wag=(1.-g)*(.8*sin(uT*.9+k*2.1)+.4*sin(uT*2.3+k*5.));vec3 e=vec3(cos(a),sin(a),0.),z=vec3(0.,0.,1.),A=e*1.7-z*.9,B=e*mix(5.0,6.2,g)+z*mix(4.6+.5*wag,3.2,g),C=e*mix(7.0+.6*wag,8.8,g)+z*mix(-1.2+wag,-2.9,g);C+=(1.-g)*.7*wag*vec3(-e.y,e.x,0.);p=l<1.?mix(A,B,l):mix(B,C,l-1.);vec3 o=ball(vec3(fract(h.x*77.),h.z,0.));p+=o*(.13+.05*pow(.5+.5*sin(l*24.),3.)+.12*exp(-abs(l-1.)*30.));float ri=1.-abs(dot(o,look));lum=(.22+1.3*ri*ri);}
  else{float r=(floor(h.x*8.)+.5)/8.*3.5,z=(floor(h.y*34.)+.5)/34.*2.-1.,a=h.z*6.28318;r*=sqrt(max(1.-z*z*.55,0.));p=vec3(cos(a)*r,sin(a)*r,z*4.3+.12*sin(a))+vec3(0.,0.,top+5.2);lum=(.34+.4*step(.8,fract(h.z*57.)))*step(G.y,fract(h.x*8.)*.98+.01);}
  return p;}
vec3 seat(vec4 h,vec2 id,out float lum){lum=1.;
  if(uShape==40){ // most lie along the ridges; some float above; some come out of the wound
    if(h.w<.80){float r=3.3*sqrt(h.x),a=h.y*6.28318;vec2 p=vec2(cos(a),sin(a))*r;vec4 s=textureLod(uSheet,p/SPAN*.5+.5,0.);float e=s.a*(1.-s.a)*4.;
      lum=(.05+.95*e*e*step(.35,h.z)+.5*step(.93,h.z)*s.a)*(1.-smoothstep(2.3,3.3,r))*(1.-smoothstep(.02,.10,s.r))*(1.-uK.z);return worn(p,.044*s.a+.004+.012*h.z*h.z);}
    if(uK.z>.01&&h.w<.90){vec3 q=near(h,vec3(38.,24.,38.),vec3(.5*uT,.3*sin(uT*.3+h.x*9.),.2*uT));lum=20.+(.4+1.6*step(.9,h.z))*uK.z;return q;}
    if(h.w<.97){vec3 q=near(h,vec3(1.6,1.0,1.6),vec3(.05*uT,.02*sin(uT*.3+h.x*9.),.02*uT));lum=20.+.5*step(.0,q.y+.1);return q;}
    vec2 p=(h.xy*2.-1.)*2.4;float dp=0.;for(int i=0;i<6;i++){vec2 q=(fract(h.xy*(3.7+float(i)*5.3)+float(i)*.31)*2.-1.)*2.4;float k=textureLod(uSheet,q/SPAN*.5+.5,0.).r;if(k>dp){dp=k;p=q;}}
    float l=fract(h.z*7.+uT*(.10+.16*h.x));lum=dp>.15?30.+(1.-l)*2.4:0.;return worn(p,-.03+l*.5)+.07*l*vec3(sin(l*7.+h.y*30.),0.,cos(l*6.+h.x*30.));}
  if(uShape==41){vec3 q=near(h,vec3(3.2,3.2,5.),vec3(.12*sin(uT*.25+h.w*19.),.12*cos(uT*.21+h.w*31.),-uT*.12));float D=uK.x;lum=.5+step(.9,h.w);lum+=D<.44?0.:D<.80?10.:20.;return q;}
  if(uShape==42){ // inside the hunter, grains of what it kills with; around it, what floats in blood
    if(h.w<.34){float a=h.x*6.28318+uT*(.10+.3*h.z)*(h.y-.5);float x=mod(a*7.6394373+96.,48.);int i=int(x),j=(i+1)%48;float R=mix(uCell[i>>2][i&3],uCell[j>>2][j&3],fract(x)),r=sqrt(h.y)*.90;lum=10.+.35+1.5*step(.86,h.z);
      vec2 p=vec2(cos(a),sin(a))*R*r;p+=.12*vec2(sin(uT*2.+h.z*40.),cos(uT*1.7+h.x*40.))+uBody.zw*.35*sin(uT*1.3+h.y*30.);return vec3(uBody.xy+p,-.2+.4*h.z);}
    vec3 q=near(h,vec3(24.,16.,14.),vec3(uT*.22+sin(uT*.3+h.w*30.)*.4,sin(uT*.24+h.x*30.)*.5,0.));lum=.42+.8*step(.95,h.z);return q;}
  if(uShape==44){ // along the fibres, thicker where the spark is
    if(h.w>.90){lum=20.+.10+.5*step(.93,h.z);return near(h,vec3(5.,4.,4.),vec3(.1*sin(uT*.2+h.x*30.),.12*uT,0.));}
    int ai=int(h.x*65535.)*2;vec4 a0=pt(ai,256),a1=pt(ai+1,256);vec2 en=step(vec2(a0.w,a1.w),vec2(0.));a0.w=abs(a0.w);a1.w=abs(a1.w);float u_=fract(h.w*317.7),tip=sqrt(clamp(mix(1.-en.x,1.-en.y,u_)+.0,0.,1.));vec4 a=mix(a0,a1,u_);float tr=floor(a.w*.01+.001),d=a.w-tr*100.,g=0.;for(int i=0;i<10;i++){vec4 f=uFire[i];if(f.w<=0.||abs(f.x-tr)>.5)continue;float e=d-f.y;g+=f.z*(e<0.?exp(e*5.):exp(-e*.95))*step(d,f.w+.3);}
    // a tube: grains only round it, bright on the side the surface is, with a thin sheath of loose ones
    vec3 ax=normalize(a1.xyz-a0.xyz+1e-5),e1=normalize(cross(ax,abs(ax.y)<.9?vec3(0.,1.,0.):vec3(1.,0.,0.))),e2=cross(ax,e1),lk=normalize(uRo-a.xyz);float an=h.y*6.28318;vec3 b=cos(an)*e1+sin(an)*e2;float loose=step(.88,h.z),sw=.5+.5*sin(d*6.+tr*3.+sin(d*2.3));
    float r=(.013+.014*smoothstep(3.4,0.,d)+.007*sw)*tip*(1.+loose*(.4+1.6*fract(h.z*57.)))+.10*g*fract(h.z*91.);float fa=dot(b,lk),ri=1.-abs(fa);lum=(.20+1.75*pow(max(dot(b,normalize(lk*.45+vec3(-.45,.8,0.))),0.),1.6)+.62*ri*ri)*step(-.15,fa)*(.75+.35*n3(a.xyz*vec3(26.)+b*1.5));lum=mix(lum,.22,loose);if(g>.02)lum=10.+min(g*3.2,8.9)*(.3+h.y);
    vec3 p=a.xyz+b*r;p.x+=.03*sin(p.y*1.1+uT*.5+tr);p.z+=.03*cos(p.y*.9+uT*.4+tr*2.);return p;}
  if(uShape==45){vec3 q=near(h,vec3(1.6,1.6,7.),vec3(.1*sin(uT*.5+h.w*20.),.1*cos(uT*.4+h.x*20.),uT*(1.1+.5*h.y)));vec2 w=vec2(.55*sin(q.z*.21)+.30*sin(q.z*.087),.42*cos(q.z*.17));float r=length(q.xy-w);lum=(.35+.9*step(.92,h.z))*step(r,1.25);return q;}
  if(uShape==46){vec3 q=near(h,vec3(2.6,1.9,2.6),vec3(.07*sin(uT*.6+h.w*40.),.07*cos(uT*.5+h.w*60.),.05*sin(uT*.4+h.x*30.)));lum=.25+.9*step(.94,h.z);return q;}
  if(uShape==47){
    if(h.w<.80){ // one spoke, eight times
      vec4 a=pt(int(h.x*65535.),256);float k=floor(h.y*7.999);vec3 p=a.xyz+ball(vec3(h.z,fract(h.y*91.),0.))*.022;p.xy=turn(p.xy,k*.7853982);p.z=-p.z;p.xy*=1.+.012*sin(uT*.6+k*2.+p.z*2.);float r=length(p.xy);vec3 w=a.xyz*2.3;float lump=smoothstep(.46,.66,n3(w+3.)*.65+n3(w*2.7)*.35);lum=(.05+1.7*lump*lump)*(.5+.9*pow(h.z,3.))*(1.+.9*smoothstep(3.2,1.7,r));return p;}
    if(h.w<.90){ // loose ends that fill the hole and never settle
      float k=floor(h.x*64.),a=k*.0981748,s=h.y;vec3 e=vec3(cos(a),sin(a),0.)*1.75+vec3(0.,0.,(h1(k)-.5)*1.7);vec3 p=e*(1.-s*(.55+.4*h1(k+9.)));for(int i=0;i<3;i++){float f=float(i)+1.;p+=.16/f*s*vec3(sin(s*9.*f+k*3.+uT*(1.1+.3*f)),sin(s*8.*f+k*5.+uT*1.3),sin(s*7.*f+k*7.-uT*1.2));}lum=.16+.5*step(.8,h.z);return p;}
    // what goes through: small things on their own, large ones carried
    float k=floor(h.x*26.),l=fract(h1(k*3.1)+uT*(.030+.05*h1(k+4.))),dir=h1(k*7.7)>.5?1.:-1.,z=(l*2.-1.)*9.*dir,big=.10+.22*h1(k*5.3),a=h1(k*9.1)*6.28+l*3.,r=mix(.55,2.6,smoothstep(1.2,7.,abs(z)))*h1(k*2.3+1.);vec3 c=vec3(cos(a)*r,sin(a)*r,z);lum=(.35+1.1*step(.75,h.z))*smoothstep(0.,.08,l)*smoothstep(1.,.92,l);vec3 e=ball(vec3(fract(h.y*57.),h.z,0.));return c+e*big*(.55+.9*n3(e*1.9+k*5.))*(.75+.25*fract(h.y*911.));}
  if(uShape==48){ // a helix that is being finished: two smooth strands, and between them the letters, atom by atom
    float n=uK.x;
    if(h.w<.70){float W=40.,B=floor(n)-25.,b=B+mod(floor(h.x*W)-B,W),i=b-n;int st=h.y<.5?1:0;float hz=fract(h.x*W);bool cord=h.w<.27;int si=int(mod(b,64.));float v=uSeq[si>>2][si&3],tm=mod(v,4.),nw=floor(v*.25);float need=tm<.5?1.:tm<1.5?0.:tm<2.5?3.:2.,ty=st==1?need:nw;
      vec4 a=texelFetch(uDna,ivec2(cord?0:int(hz*23.99),cord?st:int(ty)*2+st),0);bool wrong=nw!=need&&i<.5;vec3 p=a.xyz*.1,q=vec3(0);float back=step(1.5,a.w),u=cord?hz:0.,k=i+u;
      vec3 e=ball(vec3(h.z,fract(h.y*57.),0.));p+=e*(cord?.085:back>.5?.125:.07);
      if(wrong&&!cord)p.xy=p.xy*1.12+vec2(.05*sin(uT*9.+hz*30.),.10*(st==0?1.:-1.));
      float free=max(k,0.);if(st==1){p.xy*=1.+.05*free;p=vec3(turn(p.xy,.5986*k-.22*free),p.z+.338*k*(1.+.03*free));p.xy+=vec2(-.05,.085)*free*free*(1.-.025*free);q=vec3(turn(e.xy,.5986*k-.22*free),e.z);}
      else{if(i>.02)p+=vec3(2.2,-2.6,1.6)*free*free*free*1.5+.25*free*sin(uT*3.+vec3(0.,2.,4.));p=vec3(turn(p.xy,.5986*k),p.z+.338*k);q=vec3(turn(e.xy,.5986*k),e.z);}
      p=vec3(-p.z,p.y,-p.x);q=vec3(-q.z,q.y,-q.x);float ri=1.-abs(dot(q,normalize(p-uRo))),front=smoothstep(1.3,-1.3,dot(p,uFw)-dot(vec3(0),uFw));
      lum=(cord?.30+2.3*ri*ri:back>.5?.16+1.25*ri*ri:.10+.4*ri*ri)*(.28+.95*front)*smoothstep(-25.,-19.,i)*smoothstep(14.,9.,i);if(st==0)lum*=k>1.01?0.:1.;if(wrong)lum=20.+min(lum*2.2+.3,8.);else if(abs(i)<1.3)lum=min(lum*1.6,8.);return p;}
    if(h.w<.95){vec4 a=pt(int(h.x*6067.),128);vec3 e=ball(vec3(h.y,h.z,0.)),p=a.xyz*.1+e*.17;p+=.035*sin(uT*1.1+p.zxy*1.4)+uK.y*.10*vec3(0.,sin(p.z*1.3),0.);p=vec3(-p.z,p.y,-p.x);float hold_=length(p.xy-vec2(0.,.2)),edge=length(p-dot(p-uRo,uFw)*uFw-uRo);lum=10.+(.10+.55*pow(fract(h.z*31.),4.))*smoothstep(1.0,2.6,hold_);return p;}
    float k=floor(h.x*30.);vec3 c=near(vec4(h1(k),h1(k+3.),h1(k+7.),0.),vec3(7.,5.,4.),vec3(.22*sin(uT*.5+k),.22*cos(uT*.4+k*2.),0.));if(uTall<.5)c.x=abs(c.x)+.4;vec4 a=texelFetch(uDna,ivec2(int(h.y*23.99),int(h1(k*2.)*3.99)*2),0);vec3 p=a.xyz*.1-vec3(.45,.2,0.);p.xy=turn(p.xy,uT*.4+k);p.yz=turn(p.yz,uT*.3+k*2.);lum=.40*step(.3,h.z);return c+p+ball(vec3(h.z,fract(h.y*57.),0.))*.06;}
  if(uShape==49){ // a thread and the shape it falls into
    if(h.w>.93){lum=.12+.4*step(.95,h.z);return near(h,vec3(6.,4.5,5.),vec3(.3*sin(uT*.7+h.x*30.),.3*cos(uT*.6+h.y*30.),.3*sin(uT*.5+h.z*30.)));}
    float f=clamp(uK.x+.9*sin(uT*1.7+h1(3.))*uK.w,0.,95.),s=h.x*74.999;int r=int(s),a=int(f),b=min(a+1,95);float g=s-float(r),q=f-float(a);vec3 P[4];for(int i=0;i<4;i++){int c=clamp(r+i-1,0,75);P[i]=mix(texelFetch(uPts,ivec2(c,a),0).xyz,texelFetch(uPts,ivec2(c,b),0).xyz,q);}
    vec3 c=P[1]+.5*g*(P[2]-P[0]+g*(2.*P[0]-5.*P[1]+4.*P[2]-P[3]+g*(3.*(P[1]-P[2])+P[3]-P[0]))),tn=normalize(P[2]-P[0]+1e-4),bn=normalize(P[2]-2.*P[1]+P[0]+vec3(1e-3,2e-3,0.)),nn=normalize(cross(tn,bn));float id=float(r),w=h1(id*3.3);
    bool odd=uK.y>.5&&abs(id-44.)<1.5;vec3 o,look=normalize(c-uRo);float front=smoothstep(2.6,-2.2,dot(c,uFw));if(h.w<.42){float an=h.y*6.28318;vec3 e=cos(an)*bn+sin(an)*nn;o=e*.085;float ri=1.-abs(dot(e,look));lum=(.45+1.9*ri*ri)*(.25+.95*front);}else{vec3 e=ball(vec3(h.y,h.z,0.));o=-bn*(.30+.20*w)+e*(.22+.14*w);float ri=1.-abs(dot(e,look));lum=10.+(.05+1.15*ri*ri*ri)*(.2+.9*front);}
    if(odd)lum=20.+min(fract(lum*.1)*28.,7.)*(.8+.3*sin(uT*4.))+.5;o+=.03*sin(uT*(3.+4.*w)+vec3(id,id*2.,id*3.))*uK.z;return c+o;}
  if(uShape==50){ // water: three atoms to a molecule, a picosecond of them, over and over
    float f=abs(mod(uT*uK.x,238.)-119.);int m=int(h.x*215.999),k=h.w<.56?0:h.w<.78?1:2,a=int(f),b=min(a+1,119);vec3 p=mix(texelFetch(uPts,ivec2(m*3+k,a),0).xyz,texelFetch(uPts,ivec2(m*3+k,b),0).xyz,f-float(a));const float L=18.64;
    vec3 C=uRo+uFw*8.2,o=mix(texelFetch(uPts,ivec2(m*3,a),0).xyz,texelFetch(uPts,ivec2(m*3,b),0).xyz,f-float(a)),w=L*floor((o-C)/L+.5),u=abs(o-w-C)/L*2.;p-=w;vec3 e=ball(vec3(h.y,fract(h.z*57.),0.));float deep=dot(p-uRo,uFw),edge=smoothstep(1.,.8,max(u.x,max(u.y,u.z)));lum=(k==0?.42+.9*pow(fract(h.y*77.),3.):10.+.30+.5*fract(h.y*77.))-(1.-edge*exp(-max(deep-2.,0.)*.09))*(k==0?.42+.9*pow(fract(h.y*77.),3.):.30+.5*fract(h.y*77.));float ri=1.-abs(dot(e,normalize(p-uRo))),R=k==0?1.02:.68;{vec3 q=p+e*R;for(int j=0;j<3;j++){if(j==k)continue;vec3 z=mix(texelFetch(uPts,ivec2(m*3+j,a),0).xyz,texelFetch(uPts,ivec2(m*3+j,b),0).xyz,f-float(a))-w;vec3 g_=z-uRo,d_=normalize(q-uRo);if(length(g_-d_*dot(g_,d_))<(j==0?1.02:.68)*.97)lum=floor(lum*.1)*10.;}}lum=floor(lum*.1)*10.+fract(lum*.1)*10.*mix(.10+2.4*ri*ri*ri,k==0?1.05:.34,step(fract(h.x*7919.),.36))*exp(-max(deep-3.5,0.)*.16);return p+e*(k==0?1.02:.68)*mix(1.,pow(fract(h.z*717.),.4)*.8,step(fract(h.x*7919.),.36));}
  if(uShape==51){ // where the electron was, each time somebody looked
    if(h.w>.985){lum=20.+2.5;lum=20.+.30;return ball(vec3(h.x,h.y,0.))*.055*sqrt(h.z);}
    float T=.7+.9*h.z,c=floor(uT/T+h.x*7.),u=fract(uT/T+h.x*7.);vec3 r1=h33(vec3(h.xy*613.,mod(c,911.))),r2=h33(vec3(h.yz*517.+3.,mod(c,911.)+.5));float s=uK.x,w=step(r2.z,fract(s)),n=floor(s)+w;vec3 d;float r,g=-log(max(r1.x*r1.y*r1.z,1e-9));
    if(n<.5){d=ball(vec3(r2.xy,0.));r=g*.5*.98;}else if(n<1.5){float ct=pow(r2.x,1./3.)*(r2.y<.5?-1.:1.),a=fract(r2.y*2.)*6.28318;d=vec3(sqrt(1.-ct*ct)*vec2(cos(a),sin(a)),ct).xzy;r=(g-log(max(fract(r1.x*77.)*fract(r1.y*77.),1e-7)))*.50;}
    else{float ct=0.;for(int i=0;i<5;i++){float a=fract(r2.x*(7.+float(i)*13.)),b=fract(r2.y*(11.+float(i)*17.));ct=a*2.-1.;float q=(3.*ct*ct-1.)*.5;if(b<q*q)break;}float a=fract(r2.y*19.)*6.28318;d=vec3(sqrt(1.-ct*ct)*vec2(cos(a),sin(a)),ct).xzy;r=(g-log(max(fract(r1.x*77.)*fract(r1.y*77.)*fract(r1.z*77.)*fract(r1.x*991.),1e-9)))*.32;}
    float l=sin(3.14159*u);lum=(n<.5?.45:.55)*l*l*(.4+h.y);return d*r;}
  if(uShape==52){ // two-ended molecules: a round head and two tails that never lie still
    if(h.w>.96){lum=.10+.35*step(.95,h.z);return near(h,vec3(20.,13.,9.),vec3(.3*sin(uT*.5+h.x*30.),.3*cos(uT*.4+h.y*30.),0.));}
    vec4 a=pt(int(h.x*209.99),210);float id=floor(h.x*209.99),l=h.w<.80?0.:h.w<.88?1.:2.;vec2 A=a.xy,B=a.zw,d=B-A;vec3 off=vec3(.35*sin(id*7.+l*3.),.35*cos(id*5.+l*4.),l<.5?.9*sin(id*4.7):l<1.5?3.4:-2.6);vec3 e=ball(vec3(h.y,h.z,0.));float dim=l<.5?1.:l<1.5?.30:.42;
    if(fract(h.w*97.)<.56){float in_=step(fract(h.y*313.),.42);vec3 p=vec3(A,0.)+off+e*.52*mix(1.,pow(fract(h.z*717.),.4)*.9,in_),q=normalize(p-uRo);float ri=1.-abs(dot(e,q));lum=mix(.55+2.4*ri*ri,.62,in_)*dim;return p;}
    float s=h.y,sd=fract(h.z*31.)<.5?-1.:1.;vec2 n=normalize(vec2(-d.y,d.x)+1e-4);vec2 c=A+d*(.22+1.0*s)+n*sd*(.24+.05*sin(s*9.-uT*5.+id*3.+sd));lum=10.+(.62+1.2*pow(fract(h.z*53.),3.))*dim;return vec3(c,sd*.12)+off+e*.055;}
  if(uShape==53){
    if(h.w>.965){lum=20.+.12+.5*step(.94,h.z);return near(h,vec3(8.,5.5,5.),vec3(.2*sin(uT*.5+h.x*30.),.2*cos(uT*.4+h.y*30.),0.));}
    int i=int(h.x*127.99);vec4 a=pt(i,128),b=pt(i+128,128);if(a.w<.01){lum=0.;return vec3(0.,0.,40.);}
    vec3 d=vec3(cos(a.z),sin(a.z),.12*sin(a.z*3.+b.z*.05)),s=vec3(-d.y,d.x,0.),c=vec3(a.xy,b.x);float L=a.w*.5-.02,tone=10.*floor(b.y);bool fed=fract(b.y)>.2;
    if(h.w<.60){vec3 e=ball(vec3(h.y,h.z,0.));float x=dot(e,d);vec3 p=c+e*.17+d*L*sign(x)*step(.0,abs(x))*(abs(x)<.35?fract(h.y*71.):1.);float in_=step(fract(h.y*313.),.45);p-=e*.17*in_*(1.-pow(fract(h.z*717.),.4)*.9);float ri=mix(1.-abs(dot(e,normalize(p-uRo))),.42,in_),pinch=smoothstep(.75,1.1,a.w)*exp(-pow(dot(p-c,d)/.09,2.))*.55;p-=e*.17*pinch;lum=tone+(.24+1.8*ri*ri*ri+.9*b.w)*(fed?1.5:1.)*(.4+.6*fract(h.z*91.));return p;}
    if(h.w<.74){vec3 e=ball(vec3(h.y,h.z,0.));float k=a.w>.85?(h.z<.5?-1.:1.)*L*.62:0.;float u=h.y*2.-1.,q=h.x*127.99-floor(h.x*127.99);vec3 z=d*u*L*(a.w>.85?.42:.85)+s*.062*sin(u*13.+b.z*.05)*sqrt(1.-u*u)+vec3(0.,0.,.06)*cos(u*17.)*sqrt(1.-u*u);lum=30.+.16+.26*fract(h.z*77.);return c+d*k+z+ball(vec3(q,fract(h.z*31.),0.))*.016;}
    float t=h.y*1.55,ph=t*8.5-b.z,am=.085*smoothstep(0.,.35,t);float st=floor(h.z*3.);lum=tone+.34*(1.-t/1.7)+.14;return c-d*(L+.15+t*.8)+s*(am*sin(ph+st*.5)+(st-1.)*.05*t)+vec3(0.,0.,1.)*am*cos(ph+st*.5)+ball(vec3(fract(h.z*37.),fract(h.y*37.),0.))*.012;}
  if(uShape==54){vec2 u=h.xy;vec4 s=textureLod(uPlate,u,0.);float e=smoothstep(0.,.08,u.x)*smoothstep(1.,.92,u.x)*smoothstep(0.,.1,u.y)*smoothstep(1.,.9,u.y);lum=10.*min(floor(s.g*3.99),3.)+s.r*e*(.02+1.5*pow(h.z,14.));if(s.r<.2){lum=.25*s.b*h.z*e;return vec3((u-.5)*vec2(16.,10.),-.2-1.2*fract(h.w*9.+uT*.05));}return vec3((u-.5)*vec2(16.,10.),-.03-.10*h.w);}
  if(uShape==55){vec2 u=h.xy;float v=textureLod(uSheet,u,0.).g,e=smoothstep(0.,.08,u.x)*smoothstep(1.,.92,u.x)*smoothstep(0.,.1,u.y)*smoothstep(1.,.9,u.y);lum=smoothstep(.18,.34,v)*e*(.06+1.3*pow(h.z,8.));return vec3((u-.5)*vec2(16.,10.),-.02-.16*v-.05*h.w);}
  if(uShape==56){lum=(.18+.9*step(.93,h.z))+10.*step(.6,h.w);return near(h,vec3(6.,4.5,3.),vec3(.16*sin(uT*.5+h.w*40.),.16*cos(uT*.4+h.w*60.),.1*sin(uT*.4+h.x*30.)));}
  if(uShape==57){ // the workshop: its own thread as tubes, the carriers atom by atom, the message under them and the chain on its way out
    float n=uK.x,N=floor(n+1e-3),u=clamp(n-N,0.,1.),come=uK.y;const vec3 F=vec3(1.,1.,-1.);
    if(h.w<.46){float s=h.x*2047.99;int i=int(s)*4;float g=fract(s);vec4 b_=pt(i+1,128);vec3 z=pt(i,128).xyz,a=b_.xyz,b=pt(i+2,128).xyz,y=pt(i+3,128).xyz;
      vec3 c=(a+.5*g*(b-z+g*(2.*z-5.*a+4.*b-y+g*(3.*(a-b)+y-z))))*F,t=normalize(b-z+1e-4)*F,l=normalize(c-uRo),s_=normalize(cross(t,vec3(.3,.8,.5)));vec2 o2=turn(vec2(1.,0.),h.y*6.28318);vec3 o=o2.x*s_+o2.y*cross(t,s_);float ri=1.-abs(dot(o,l)),d=length((c.xy-vec2(.5,.2))*vec2(1.,.8)),keep=smoothstep(-1.2,.8,c.z+.4*max(d-4.6,0.));
      lum=10.+min((.06+3.2*ri*ri*ri)*keep*smoothstep(2.4,.6,c.z)*exp(-max(c.z,0.)*.20)*(.16+.84*smoothstep(1.6,5.2,d))*smoothstep(12.,7.,d),9.);return c+o*.17;}
    vec3 e=ball(vec3(h.y,h.z,0.)),c;
    if(h.w<.78){float w=(h.w-.46)/.32,s=h.x*74.999;int i=int(s);float g=fract(s);bool base=fract(h.z*7.)>.66;vec3 q[2];vec3 t2=vec3(0.),mid=vec3(0.);vec4 tag=pt(8192+i*2,128);
      if(base){int r=int(h.x*75.999);tag=pt(8192+r*2,128);for(int m=0;m<2;m++)q[m]=mix(pt(8192+m*152+r*2,128).xyz,pt(8193+m*152+r*2,128).xyz,h.y);vec3 a=pt(8192+r*2,128).xyz,b=pt(8193+r*2,128).xyz;t2=b-a;}
      else for(int m=0;m<2;m++){int o=8192+m*152;vec3 z=pt(o+max(i-1,0)*2,128).xyz,a=pt(o+i*2,128).xyz,b=pt(o+i*2+2,128).xyz,y=pt(o+min(i+2,75)*2,128).xyz;q[m]=a+.5*g*(b-z+g*(2.*z-5.*a+4.*b-y+g*(3.*(a-b)+y-z)));if(m==0)t2=b-z;}
      vec3 A=q[0]*F,P=q[1]*F;float dim=1.;vec3 t=normalize(t2+1e-4)*F;
      if(w<.40){c=mix(A,P,u);if(come<.001&&u<.001){lum=0.;return A;}float k=1.-come;vec3 m=vec3(1.0,0.,0.);c-=m;c.xz=turn(c.xz,k*1.5);c.xy=turn(c.xy,-k*.7);c+=m+vec3(7.5,1.8,-3.5)*k*sqrt(k);t.xz=turn(t.xz,k*1.5);t.xy=turn(t.xy,-k*.7);dim=smoothstep(0.,.25,come);}
      else if(w<.80)c=mix(P,2.*P-A,u);else{float o=uK.z;c=2.*P-A;c.xz=turn(c.xz,-o*1.2);c+=vec3(-7.,1.2,-4.)*o*o;dim=(1.-o)*(1.-o)*step(.001,o);}
      vec3 l=normalize(c-uRo),s_=normalize(cross(t,vec3(.31,.72,.6))),o=turn(vec2(1.,0.),h.z*43.982).x*s_+turn(vec2(1.,0.),h.z*43.982).y*cross(t,s_);float ri=1.-abs(dot(o,l)),f=smoothstep(1.8,-1.8,c.z);bool core=tag.w>2.5&&tag.w<3.5;lum=(base?.10+1.5*ri*ri:.62+7.0*ri*ri*ri)*(.34+.95*f)*dim;if(core&&base)lum=min(lum*3.+.5,9.);return c+o*(base?.11:.21);}
    if(h.w<.84){float r=floor(h.x*19.)-1.,g=fract(h.x*19.);int k=int(h.y*19.99);vec3 e2=ball(vec3(h.z,fract(h.y*91.),0.));vec3 q[2];for(int m=0;m<2;m++){float R=r+3.-float(m)*3.;vec3 of=vec3(0.);float b=R;if(R>16.){b=R-3.;of=pt(8504+16*20+k,128).xyz-pt(8504+13*20+k,128).xyz;}if(R<0.){b=R+3.;of=pt(8504+k,128).xyz-pt(8504+60+k,128).xyz;}q[m]=pt(8504+int(b)*20+k,128).xyz+of;}
      float kind=pt(8504+k,128).w,R=r+3.;c=mix(q[0],q[1],u)*F;float ri=1.-abs(dot(e2,normalize(c-uRo)));int L=int(R)-7;bool here_=L>=0&&L<3;lum=(kind<1.5?.20+1.7*ri*ri*ri:.16+1.3*ri*ri)*(here_?1.7:.8)*smoothstep(-1.,1.,R)*smoothstep(19.,15.,R);if(here_&&uSeq[12][L+1]>.5&&kind>1.5)lum=20.+min(lum*2.+.4,8.);return c+e2*(kind<1.5?.15:.13);}
    if(h.w<.94){float J=floor(h.x*30.),fr=uSeq[12].x,g=N+1.-J;int m=int(mod(g,48.));float bad=uSeq[m>>2][m&3];vec3 tA=vec3(.833,-.085,-.390),p0=pt(8844,128).xyz;if(J<.5){if(come<.001&&u<.001){lum=0.;return p0;}c=mix(p0+tA,p0,u)*F;float q=1.-come;vec3 mm=vec3(1.,0.,0.);c-=mm;c.xz=turn(c.xz,q*1.5);c.xy=turn(c.xy,-q*.7);c+=mm+vec3(7.5,1.8,-3.5)*q*sqrt(q);}
      else{float s=J-1.+u+fr*fr*30.;int a=int(min(s,42.));c=mix(pt(8844+a,128).xyz,pt(8845+a,128).xyz,fract(s))*F;c+=.05*sin(uT*2.+J*vec3(1.7,2.3,3.1));}
      float ri=1.-abs(dot(e,normalize(c-uRo))),fade=smoothstep(29.,18.,J);lum=(.30+2.6*ri*ri)*fade;if(bad>.5)lum=20.+min(lum*2.4+.6,8.5);return c+e*(bad>.5?.27:.21);}
    if(h.w<.975){float k=floor(h.x*7.);vec4 a=pt(8344+int(fract(h.x*7.)*75.99)*2,128);c=a.xyz;c.xy=turn(c.xy,uT*.13*(h1(k)-.5)*3.+k*2.);c.yz=turn(c.yz,uT*.11+k);vec3 o=near(vec4(h1(k+2.),h1(k+5.),h1(k+8.),0.),vec3(11.,8.,6.),vec3(.4*sin(uT*.21+k),.4*cos(uT*.17+k*2.),0.));if(uTall<.5)o.x=abs(o.x-uRo.x)+uRo.x+3.;o.z=min(o.z,-1.)-2.;float ri=1.-abs(dot(e,normalize(o+c-uRo)));lum=(.03+.42*ri*ri*ri)*smoothstep(3.,6.5,length(o.xy-vec2(.5,0.)));return o+c+e*.16;}
    lum=.12+.6*step(.95,h.z);return near(h,vec3(9.,6.,6.),vec3(.2*sin(uT*.5+h.x*30.),.2*cos(uT*.4+h.y*30.),0.));}
  if(uShape==58){ // a wall, what stands on it, and later what comes out of it
    vec4 B=uFire[0],G=uFire[1];float burst=G.w;vec3 look=normalize(vec3(B.x,B.y+4.,0.)-uRo);look=vec3(look.x,look.z,look.y);
    float own=burst>0.?.36:.60;if(h.w<own){vec4 g=vec4(h.xyz,h.w/own);vec2 l=turn(look.xy,-B.w);vec3 p=phage(g,G,vec3(l,look.z),lum);p=vec3(turn(p.xy,B.w),p.z).xzy;p.xy=turn(p.xy,B.z);if(G.y>.99)lum*=.75;return p+vec3(B.x,B.y,0.);}
    bool out_=burst>.0&&(h.w>.86||h.w<.66);if(out_){float k=floor(h.x*9.),q=smoothstep(0.,1.,burst*1.5-.5*h1(k*3.3)),z=mix(9.,38.,fract(k*.618+.2)),wide=.55*(z+30.);vec4 g=vec4(fract(h.x*9.),h.y,h.z,h.w>.86?(h.w-.86)/.44:.318+(h.w-.36)/.44);float yw=k*2.4+uT*.12*(h1(k)-.5),ti=(h1(k*5.7)-.5)*5.+uT*.10*(h1(k*2.)-.5)*3.;vec3 lk=normalize(vec3(look.x,look.y,look.z));vec3 p=phage(g,vec4(0.),vec3(turn(lk.xy,-yw),lk.z),lum);p.z-=5.;p=vec3(turn(p.xy,yw),p.z).xzy;p.xy=turn(p.xy,ti);
      lum*=2.6*exp(-z*.012)*smoothstep(0.,.10,q);float R=3.+4.*h1(k*9.);return p+vec3((fract(k*.382+.1)*2.-1.)*wide*mix(.35,1.,q),-9.+(10.+20.*fract(k*.271+.13))*q+.4*sin(uT*.4+k),z+R);}
    if(h.w<.86){float l=h.z;vec3 p=vec3((h.x*2.-1.)*40.,0.,h.y*h.y*64.-16.);float lay=l<.34?0.:l<.52?.42:l<.68?2.35:l<.80?2.75:-1.;if(lay<0.){float d=fract(l*37.);p.y=-3.6-9.*d*d;lum=.10+.55*step(.93,fract(l*91.));p+=.25*sin(uT*.6+h.xyz*40.);}
      else{p.xz=(floor(p.xz/.34)+.5)*.34;p.y=-lay+.10*sin(p.x*.6+uT*.5)*cos(p.z*.5+uT*.4);p+=ball(vec3(fract(h.x*997.),fract(h.y*997.),0.))*.12;float dd=length(p.xz-B.xy*vec2(1.,0.));p.y-=.35*G.x*exp(-dd*dd*.25);lum=(lay<1.?.42:.24)*(.55+.9*step(.80,fract(l*177.)));lum*=1.+2.*G.x*exp(-dd*.35)*(1.-G.y);}
      float y0=p.y;p.y-=(p.x*p.x+max(p.z,0.)*max(p.z,0.)*.4)*.006;lum*=exp(-max(p.z+4.,0.)*.035);if(burst>0.){float m=n3(vec3(p.xz*.16,2.)),g=smoothstep(m,m+.25,burst*1.25);p.y+=g*(4.+9.*fract(h.x*77.))*burst;p.x+=g*3.*sin(h.y*90.+uT*.3);lum*=1.-.85*g;}return p;}
    if(h.w<.92&&G.y>0.){float t=h.y*h.y;if(t>G.y){lum=0.;return vec3(B.x,-3.5,0.);}float a=t*44.+uT*.25;vec3 p=vec3(B.x,-3.3,0.)+vec3((5.*sin(a*.31)+1.2*sin(a*1.7))*sqrt(t),-3.6*sqrt(t)+1.3*(cos(a*1.7)-1.)*sqrt(t)+.8*sin(a*.47)*t,1.2*sin(a*.9)*t);if(t<.03)p=vec3(B.x+.2*sin(t*200.),-3.3-t*20.,0.);lum=(.34+.5*step(.7,h.z))*(1.-burst);return p+ball(h.zxy)*.06;}
    lum=.16+.8*step(.95,h.z);return near(h,vec3(26.,17.,18.),vec3(.8*sin(uT*.3+h.x*30.),.8*cos(uT*.25+h.y*30.),0.));}
  if(uShape==59){ // threads that send and threads that receive, and what runs along them
    if(h.w>.965){lum=.10+.5*step(.95,h.z);return near(h,vec3(8.,5.5,5.),vec3(.2*sin(uT*.4+h.x*30.),.2*cos(uT*.3+h.y*30.),0.));}
    if(h.w>.93){int k=int(h.x*8.999);vec4 c=uSeq[k];vec3 e=ball(vec3(h.y,h.z,0.)),s=vec3(0.);const vec3 SO[9]=vec3[9](vec3(-0.300,-1.650,0.000),vec3(2.100,-0.300,0.300),vec3(-2.150,1.250,-0.300),vec3(4.100,1.650,-0.200),vec3(0.600,1.650,-0.100),vec3(-1.650,-0.200,0.250),vec3(3.800,-2.100,0.000),vec3(-4.200,-1.250,0.150),vec3(-4.500,2.100,0.200));s=SO[k];
      s.y+=.02;float up=max(e.y,0.),fl=exp(-c.x*2.2);e.xz*=1.-.62*up;e*=.066;e.y*=1.5;float ri=1.-abs(dot(normalize(e),normalize(s-uRo)));lum=min(.8+2.2*ri*ri+max(c.z,0.)*2.+fl*7.,9.)+(k==4?20.:fl>.12||c.z>.35?10.:0.);return s+e*(1.+.25*fl);}
    int i=int(fract(h.x+h.y*.0137)*61438.);vec4 a=pt(i,256),b=pt(i+1,256);float w=floor(a.w*2000.+.5),ax=step(16384.,w);w-=ax*16384.;float k=floor(w/1024.),d=(w-k*1024.)*4.;vec4 c=uSeq[int(k)];vec3 p=distance(a.xyz,b.xyz)<.045?mix(a.xyz,b.xyz,fract(h.y*613.+h.z*7.)):a.xyz,e=ball(h.yzx);float sp=900.,g=0.;
    if(ax>.5){for(int j=0;j<2;j++){float x=c[j]*sp-d;g+=(x<0.?exp(x*.055):exp(-x*.0085))*step(0.,c[j]*sp);}p+=e*(.0035+.022*min(g,1.)*h.y*h.y);lum=(.20+.30*pow(h.z,3.)+.35*pow(.5+.5*sin(d*.13),8.))*(.7+.4*h.y);if(k==4.){lum=20.+min(lum+g*3.5,8.);}else if(g>.03)lum=10.+min(lum+g*6.,9.);}
    else{float t=exp(-d*.006);float fl=exp(-max(c.x-d/2600.,0.)*3.)*step(d/2600.,c.x);p+=e*(.005+.016*t*h.y);lum=(.22+.42*pow(h.z,3.)+.75*t)*(1.+.9*max(c.z,0.))+fl*(.8+1.4*t);if(fl>.25&&k!=4.)lum=10.+min(lum,8.);if(k==4.)lum=20.+min(lum,9.);}
    p+=.010*sin(uT*.5+p.yzx*2.2);return p;}
  if(uShape==60){ // the skin of a heart, patch by patch
    if(h.w>.97){lum=20.+.10+.5*step(.95,h.z);return near(h,vec3(7.,5.,4.),vec3(.2*sin(uT*.4+h.x*30.),.2*cos(uT*.3+h.y*30.),0.));}
    int i=int(fract(h.x+h.y*.0137)*65535.);vec4 a=pt(i,512),n=pt(i+65536,512),q=pt(i+131072,512);vec4 A=texelFetch(uDna,ivec2(int(q.x+.5),0),0),B=texelFetch(uDna,ivec2(int(q.y+.5),0),0);float s=smoothstep(.36,.50,q.z)*.5,act=mix(A.x,B.x,s),tie=min(A.y,mix(1.,B.y,.8)),v=smoothstep(.16,-.12,a.y+a.x*.25),mus=step(a.w,1.5);
    vec3 p=a.xyz,c=vec3(.02,-.10,.02),ax=normalize(vec3(.42,-.86,.28));p-=n.xyz*act*mix(.020,.012,uK.z)*mus;p+=n.xyz*.012*uK.y*(1.-mus);{vec3 r=p-c;float l=dot(r,ax);vec3 o=r-ax*l;float k=v*uK.y;r=ax*l*(1.-.10*k)+o*(1.-.19*k);float g=.30*k*(l+.2);vec3 e=cross(ax,r);p=c+r*cos(g)+e*sin(g)+ax*dot(ax,r)*(1.-cos(g));}
    vec3 N=n.xyz;p*=6.4;float ca=cos(uK.x),sa=sin(uK.x);p.xz=vec2(p.x*ca+p.z*sa,-p.x*sa+p.z*ca);N.xz=vec2(N.x*ca+N.z*sa,-N.x*sa+N.z*ca);p.z=-p.z;N.z=-N.z;vec3 l=normalize(p-uRo);float f=-dot(N,l),ri=1.-abs(f),front=smoothstep(-.10,.22,f),sh=smoothstep(.10,.80,n.w),fib=.55+.45*sin((a.y*1.1+a.x*.9+a.z*.4)*150.+6.*sin(a.x*11.+a.z*7.)),gap=1.-(1.-tie)*smoothstep(.40,.485,q.z);
    float cutoff=a.w>1.5?1.-smoothstep(.30,.50,abs(a.y)+.5*abs(a.x)*0.):1.;lum=(mus>.5?(.20+.80*pow(max(f,0.),1.3)*fib+1.6*ri*ri*ri)*sh*gap+act*(tie>.5?.55+.9*h.z:.9+2.2*h.z)*gap*mix(.55,1.,sh):(a.w>3.5?.55+.5*ri:.30+.7*ri*ri)*(.4+.6*sh))*mix(.10,1.,front)*cutoff;
    float hue=mus>.5?(tie>.5?0.:10.):a.w>3.5&&a.w<4.5?20.:a.w>4.5||(a.w>2.5&&a.w<3.5)?10.:0.;if(act>.35&&mus>.5&&tie>.5)hue=20.;lum=hue+min(lum,9.);{vec3 s=normalize(cross(N,vec3(.3,.8,.5))+1e-5);vec2 o=(h.yz-.5)*.085;p+=s*o.x+cross(N,s)*o.y;}return p+N*.02*h.z;}
  if(uShape==61){ // two feet, the track under them, the leash and the bag
    if(h.w>.965){lum=10.+.12+.5*step(.95,h.z);return near(h,vec3(9.,6.5,6.),vec3(.2*sin(uT*.6+h.x*30.),.2*cos(uT*.5+h.y*30.),0.));}
    float E=uK.y,L=24.,wv=sin(uT*.9),wu=sin(uT*.63+1.);vec3 J=vec3(.02,1.10,.02*wv),V=vec3(-1.15+.14*wv,4.35+.10*wu,.25*wu),K=V+normalize(J-V)*1.80,M=mix(J,K,.5)+vec3(.20,.05,.10*wv);
    if(h.w<.44){float u=fract(h.y*71.3+h.x),s=h.x*12.9999,j=floor(s),th=j*.4833219;vec4 a=pt(1781+int(fract(h.y*917.+h.z*3.1)*4004.99),128);vec3 q=a.xyz*.005;q.x+=floor(u*60.)*.4-uK.x-j*.6/13.;q.x=mod(q.x,L)-L*.5;q.yz=turn(q.yz,-th);vec3 n=vec3(0.,cos(th),-sin(th)),l=normalize(q-uRo);float f=-dot(n,l),ri=1.-abs(f),oc=mod(a.w,10.)*.1,al=step(a.w,19.99);lum=10.+((.42+1.9*pow(max(f,0.),1.3))*(1.-.86*oc)*(.55+.75*al)+3.4*ri*ri*ri)*mix(.16,1.,smoothstep(-.1,.2,f))*exp(-abs(q.x)*.12)*(.6+.7*h.z);lum=10.+min((lum-10.)*(1.35+.5*uTall),9.);return q+ball(h.yzx)*.010;}
    if(h.w<.52){bool B=fract(h.z*37.)<.5,mv=(B?1.:0.)==uK.z;vec4 a=pt(int(h.x*1780.99),128);vec3 q=a.xyz*.005,c=vec3(.05,.76,0.);float up=mv?uK.w:0.,x=mv?(2.*E-E-.5)*.4:(.5-E)*.4;q-=c;q.xy=turn(q.xy,-up*.7);q.xz=turn(q.xz,up*(B?1.2:-1.2));q+=c;q+=vec3(x,up*.17,up*(B?.26:-.26));vec3 n=normalize(q-c-vec3(x,up*.17,up*(B?.26:-.26))),l=normalize(q-uRo);float ri=1.-abs(dot(n,l)),oc=mod(a.w,10.)*.1;lum=(.10+.62*pow(1.-oc,1.6)+1.5*ri*ri*ri)*(.35+.65*step(dot(n,l),.1))*(mv?1.2:1.);return q+ball(h.yzx)*.009;}
    if(h.w<.55){float s=h.x,g=fract(h.y*2.)*6.28318;vec3 c;if(h.z<.22){float side=h.y<.5?1.:-1.;bool B=side>0.,mv=(B?1.:0.)==uK.z;vec3 a=vec3((mv?E-.5:.5-E)*.4-.02,.92+(mv?uK.w*.17:0.),(mv?uK.w*.26:0.)*side);c=mix(a,J,s);}else{c=mix(mix(J,M,s),mix(M,K,s),s);float w=s*52.;c+=.034*(h.y<.5?1.:-1.)*vec3(cos(w),0.,sin(w));}lum=.30+.7*pow(h.z,2.);return c+ball(vec3(g*.159,h.z,0.))*.024;}
    vec3 e=ball(vec3(h.x,h.y,0.));float wob=1.+.022*sin(e.x*4.+uT*.7)+.020*sin(e.y*5.-uT*.6)+.016*sin(e.z*6.+uT*.8);vec3 l=normalize(V+e*1.7-uRo);float d=dot(e,l),ri=1.-abs(d),fr=mix(.34,1.,smoothstep(.15,-.15,d));
    if(h.w<.86){float in_=h.z<.42?1.:0.,R=(1.80-.17*in_)*wob;float gr=.5+.5*sin(e.x*46.+e.y*23.)*sin(e.y*44.-e.z*31.);lum=10.*in_+(.085+.10*gr+2.3*pow(ri,4.)+.35*ri*ri)*fr*(.55+.8*fract(h.z*91.));return V+e*(R+.012*fract(h.z*57.));}
    if(h.w<.945){float k=floor(h.x*54.);vec3 a=ball(vec3(h1(k*1.7+2.),(k+.5)/54.,0.)),o=ball(vec3(h.y,h.z,0.));float big=.07+.10*h1(k*3.1);vec3 q=a*(1.80*wob+big*.75)+o*big*vec3(1.);l=normalize(V+q-uRo);float r2=1.-abs(dot(o,l));lum=(.16+1.9*r2*r2*r2)*mix(.30,1.,smoothstep(.2,-.2,dot(a,l)));return V+q;}
    float k=floor(h.x*70.);vec3 a=ball(vec3(h1(k*2.3),h1(k*1.3+5.),0.))*pow(h1(k*4.1+1.),.4)*1.35;a+=.12*sin(uT*.8+k*vec3(1.,2.,3.));lum=10.+.30+.5*h.z;return V+a+ball(vec3(h.y,h.z,0.))*.055;}
  if(uShape==62){ // cells of the first days, round and clear, with their nuclei
    if(h.w>.972){lum=30.+.12+.5*step(.95,h.z);return near(h,vec3(8.,5.5,5.),vec3(.2*sin(uT*.4+h.x*30.),.2*cos(uT*.3+h.y*30.),0.));}
    if(h.w>.86){vec3 e=ball(vec3(h.x,h.y,0.)),l=normalize(e*uK.y-uRo);float ri=1.-abs(dot(e,l));lum=30.+(.03+.9*pow(ri,5.))*(.4+.9*h.z);return e*(uK.y+.10+.44*fract(h.z*31.));}
    int i=int(pt(128+int(fract(h.x+h.y*.0137)*31.999),64).x);vec4 a=pt(i,64),b=pt(i+64,64); // a cell that splits gives half its grains away
   if(a.w<.01){lum=0.;return vec3(0.,0.,40.);}
    vec3 e=ball(vec3(fract(h.x*977.+h.z*.013),h.y,0.)),n=normalize(a.xyz+1e-3),s=vec3(1.);float flat_=b.w,rad=dot(e,n),tone=abs(b.x)>fract(h.z*53.+h.y)?(b.x>0.?10.:20.):0.;bool nuc=h.w<.10;
    vec3 q=e*a.w*(nuc?.34:1.);q*=1.+(nuc?0.:.018)*sin(e.yzx*5.+uT*.8+b.z*30.);if(flat_>0.){vec3 t=q-n*dot(q,n);float k=mix(1.,nuc?1.15:1.62,flat_),c=mix(1.,nuc?.62:.42,flat_);vec3 at=a.xyz+t*k;float R=length(a.xyz);at=mix(at,normalize(at)*R,flat_);q=at+n*dot(q,n)*c-a.xyz;}
    vec3 p=a.xyz+q,l=normalize(p-uRo),nn=normalize(mix(e,normalize(e*mix(1.,.6,flat_)+n*rad*flat_*1.6),flat_));float ri=1.-abs(dot(nn,l)),deep=mix(.42,1.,smoothstep(2.6,-2.2,dot(a.xyz,uFw)));if(flat_>0.&&tone>5.&&tone<15.)deep*=mix(1.35,.62,flat_*smoothstep(1.4,-1.2,dot(a.xyz,uFw))*step(.0,1.));
    if(nuc)lum=(.50+1.6*ri*ri)*(.5+.7*h.z);else{float in_=step(fract(h.z*313.),.34);if(in_>.5){p=a.xyz+q*pow(fract(h.z*717.),.4)*.93;lum=.10+.26*pow(h.y,3.);}else lum=.05+1.9*ri*ri*ri*(.6+.7*h.z);}
    if(tone>15.)deep*=1.+.6*flat_+.6*uK.z;lum=tone+min(lum*deep*(1.+2.2*b.y),9.);return p;}
  vec3 q=near(h,vec3(3.4,3.0,6.),vec3(.18*sin(uT*.6+h.w*40.),.18*cos(uT*.5+h.w*60.),.10*sin(uT*.4+h.x*30.)));lum=(.35+1.1*step(.9,h.z))+10.*floor(h.w*2.999);return q;}
`;
export const TONE = `
  if(uShape==40)c=tone<.5?mix(vec3(.16,.72,1.),vec3(.35,1.,.86),h.y):tone<1.5?mix(vec3(1.,.40,.22),vec3(1.,.74,.46),h.y):tone<2.5?vec3(.75,.85,1.)*.7:mix(vec3(1.,.20,.06),vec3(1.,.72,.32),h.y);
  else if(uShape==41)c=tone<.5?mix(vec3(1.,.66,.42),vec3(.95,.75,.90),h.y):tone<1.5?mix(vec3(.15,.95,.70),vec3(.35,.45,1.),h.y):mix(vec3(1.,.16,.10),vec3(.2,.9,.8),step(.55,h.y));
  else if(uShape==42)c=tone>.5?mix(vec3(.30,1.,.86),vec3(1.,.50,.86),step(.62,h.x)):mix(vec3(.50,.60,1.),vec3(1.,.42,.36),step(.6,h.y));
  else if(uShape==44)c=tone<.5?mix(vec3(.10,.85,.60),vec3(.16,.55,1.),h.y):tone<1.5?mix(vec3(1.,.46,.12),vec3(1.,.86,.55),h.y):vec3(.30,.40,.9);
  else if(uShape==45)c=mix(vec3(1.,.62,.36),vec3(.45,.60,1.),step(.6,h.x));
  else if(uShape==46)c=mix(vec3(.25,.55,1.),vec3(.20,1.,.80),h.x);
  else if(uShape==52)c=tone<.5?mix(vec3(.80,.92,1.),vec3(.25,.80,1.),uK.x):mix(vec3(.62,.72,.86),vec3(.80,.62,.55),uK.x);
  else if(uShape==53)c=tone<.5?vec3(.10,1.,.62):tone<1.5?vec3(.20,.62,1.):tone<2.5?vec3(.78,.40,1.):vec3(1.,.62,.25);
  else if(uShape==59)c=tone<.5?mix(vec3(.42,.46,1.),vec3(.74,.48,1.),h.y):tone<1.5?mix(vec3(1.,.66,.26),vec3(1.,.92,.72),h.y):mix(vec3(.10,.72,.86),vec3(.25,.95,.80),h.y);
  else if(uShape==60)c=tone<.5?mix(vec3(.92,.07,.05),vec3(1.,.26,.14),h.y):tone<1.5?mix(vec3(.30,.24,.95),vec3(.86,.24,.66),h.y):mix(vec3(1.,.30,.14),vec3(1.,.72,.56),h.y);
  else if(uShape==62)c=tone<.5?mix(vec3(1.,.72,.38),vec3(1.,.90,.66),h.y):tone<1.5?mix(vec3(.10,.55,1.),vec3(.20,.90,1.),h.y):tone<2.5?mix(vec3(1.,.18,.36),vec3(1.,.48,.40),h.y):vec3(.52,.50,.95);
  else if(uShape==54)c=tone<.5?vec3(.10,.90,.80):tone<1.5?vec3(.55,1.,.40):tone<2.5?vec3(1.,.72,.20):vec3(1.,.24,.20);
  else if(uShape==55)c=mix(mix(vec3(.20,.85,1.),vec3(1.,.62,.30),uK.x),vec3(1.,.85,.6),step(.9,h.x));
  else if(uShape==56)c=tone<.5?vec3(1.,.62,.32):vec3(.30,.85,.90);
  else if(uShape==58)c=mix(vec3(.80,.92,1.),vec3(.45,.70,1.),h.y*.6);
  else if((uShape>46&&uShape<52)||uShape==57||uShape==61)c=(tone<.5?vec3(.88,.95,1.):tone<1.5?vec3(.55,.68,.88):uShape==51?vec3(1.,.98,.92):vec3(1.,.42,.16));
  else{float k=tone<.5?uK.x:tone<1.5?uK.y:uK.z;c=(tone<.5?vec3(1.,.26,.10):tone<1.5?vec3(.10,1.,.46):vec3(.40,.26,1.))*k;float el=step(.5-s.y*.5,uK.w*1.08);c=mix(c,vec3(.80,.86,.92)*.34,el*step(.001,uK.w));}
`;
