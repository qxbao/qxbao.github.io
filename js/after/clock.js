// Inside the watch: a hall behind a dial of glass, with the moon on the other side of it. The wheels stand between the moon and whoever is in here, so when they turn the light turns.
// uPart[0]: afraid, led, in debt, how far everything has stopped. uPart[1]: how far the wheels have turned, how alive it is, where the visitor is on the way in, the hand of the clock
import { WEAR } from '../gl/mantle.js';
export const GATE = -9, GLASS = 13;
export const WHEELS = `
const int NG=8;
// where, how deep, how wide; teeth, how fast against the first, spokes, where it begins
vec4 gA(int i){return i==0?vec4(-5.4,4.9,-2.3,2.1):i==1?vec4(6.3,-4.4,-2.0,2.7):i==2?vec4(3.5,3.5,2.6,2.7):i==3?vec4(-2.7,2.8,3.9,3.1):i==4?vec4(7.4,-1.2,5.2,3.3):i==5?vec4(.4,-1.9,6.6,2.7):i==6?vec4(-7.6,-.6,8.0,4.1):vec4(2.6,7.2,9.4,4.2);}
vec4 gB(int i){return i==0?vec4(30.,1.3,4.,.2):i==1?vec4(36.,-1.,5.,.7):i==2?vec4(48.,1.,5.,.1):i==3?vec4(56.,-.87,6.,.5):i==4?vec4(60.,-.8,5.,1.1):i==5?vec4(44.,1.1,4.,.3):i==6?vec4(72.,.55,7.,.9):vec4(76.,-.6,8.,.4);}
// how far a point is from the metal of a wheel: below nothing it is metal
float cog(vec2 q,float R,vec4 b,float turn){float r=length(q);if(r>R*1.08)return r-R*1.05;float a=atan(q.y,q.x)+b.w+turn*b.y,w=6.28318*R/b.x,tooth=R-w*.35+w*.42*smoothstep(-.35,.35,sin(a*b.x)),d=max(r-tooth,R*.82-r),s=mod(a,6.28318/b.z)-3.14159/b.z;d=min(d,max(abs(sin(s))*r-R*(.028+.022*r/R),r-R*.84));d=min(d,r-R*.17);return max(d,R*.045-r);}
// the figures on the dial, cut as strokes: 1 to 12, four written with four
float bar(vec2 q,vec2 a,vec2 b,float w){vec2 d=b-a,e=q-a;return length(e-d*sat_(dot(e,d)/dot(d,d)))-w;}
float glyph(vec2 q,int g){if(g==1)return min(max(abs(q.x)-.10,abs(q.y)-.5),max(abs(q.x)-.20,abs(abs(q.y)-.5)-.035));if(g==5)return min(bar(q,vec2(-.30,.5),vec2(0.,-.5),.085),bar(q,vec2(.30,.5),vec2(0.,-.5),.035));return min(bar(q,vec2(-.30,.5),vec2(.30,-.5),.085),bar(q,vec2(.30,.5),vec2(-.30,-.5),.035));}
float roman(vec2 q,int n){int a=n<5?1:n==9?1:n<9?5:10,b=n==9?10:1,m=n<5?n:n<9?n-4:n==9?2:n-9;float W=0.,d=9.;for(int j=0;j<m;j++){int g=j==0?a:b;W+=g==1?.46:.82;}float x=-W*.5;for(int j=0;j<m;j++){int g=j==0?a:b;float w=g==1?.46:.82;d=min(d,glyph(q-vec2(x+w*.5,0.),g));x+=w;}return d;}
// the whole face, a disc of size one: rings, minutes, figures standing with their feet to the middle. >0 where the light is stopped
float face(vec2 q){float r=length(q);if(r>1.)return 1.;float a=atan(q.x,q.y),h=floor(a/.5235988+.5);int n=int(mod(h+11.5,12.))+1;float b=a-h*.5235988;vec2 k=vec2(sin(b)*r,cos(b)*r-.76)/.21;float d=abs(k.y)<.8?roman(k,n)*.21:1.;float m=a/.1047198;m=abs(m-floor(m+.5))*.1047198*r;d=min(d,max(m-.0035,abs(r-.935)-.022));d=min(d,min(abs(r-.965)-.004,abs(r-.905)-.004));d=min(d,min(abs(r-.60)-.003,.985-r));return smoothstep(.004,-.003,d);}
float hands(vec2 q,float t){vec2 a=vec2(sin(t),cos(t)),b=vec2(sin(t/12.+2.1),cos(t/12.+2.1));float x=dot(q,a),y=abs(dot(q,vec2(a.y,-a.x))),u=dot(q,b),v=abs(dot(q,vec2(b.y,-b.x)));float d=max(y-.016*(1.-x*.55),max(-x-.14,x-.88)),e=max(v-.024*(1.-u*.7),max(-u-.12,u-.56));e=min(e,abs(length(q-b*.44)-.045)-.012);return smoothstep(.006,-.004,min(min(d,e),length(q)-.045));}
`;
export const WORKS = `
// the four things in the cloud, one under the other: the watch, the part that beats, a heart, the ribs round it
vec4 pick(int s,vec2 u,out vec3 n){ivec2 z=textureSize(uPts,0);int H=z.y/4;ivec2 i=ivec2(u*vec2(z.x,H)*.9999)+ivec2(0,s*H);vec4 a=texelFetch(uPts,i,0);n=normalize(texelFetch(uNor,i,0).xyz+1e-5);a.w-=20.*float(s);return a;}
vec3 cr(sampler2D F,ivec3 v,vec3 b,int y){return texelFetch(F,ivec2(v.x,y),0).xyz*b.x+texelFetch(F,ivec2(v.y,y),0).xyz*b.y+texelFetch(F,ivec2(v.z,y),0).xyz*b.z;}
uniform sampler2D uFolk1,uTri1;
${WEAR}
vec3 one(sampler2D F,sampler2D T,float k,vec4 h,float ph,float who,out vec3 nn){int i=(int(fract(fract(h.w*571.3)+fract(h.z*317.7)+h.x)*131072.)+int(fract(h.y*913.)*32.))&131071;ivec3 v=ivec3(texelFetch(T,ivec2(i&511,i>>9),0).xyz);vec2 q=h.xy;if(q.x+q.y>1.)q=1.-q;vec3 b=vec3(1.-q.x-q.y,q);float f=min(fract(ph),.9999)*k;int f0=int(f),f1=int(mod(f+1.,k)),n=int(k);f=fract(f);nn=normalize(mix(cr(F,v,b,f0+n),cr(F,v,b,f1+n),f)+1e-7);vec3 p=mix(cr(F,v,b,f0),cr(F,v,b,f1),f);tuft(F,v,b,h,who,p,nn);wear(F,f0+n,f1+n,f,h,cr(F,v,b,0),who,p,nn);return p;}
float throb(float t){t=fract(t);return exp(-pow((t-.10)/.07,2.))+.55*exp(-pow((t-.32)/.08,2.));}
vec3 works(vec4 h,vec2 gid,out float lum){
  vec4 R=uPart[0],M=uPart[1];float in_=M.z,far=max(R.y,R.z);vec4 g=vec4(h33(vec3(gid*1733.,5.)),h2(gid*1291.+7.));vec3 n,p;float inside=smoothstep(.55,.95,in_),live=M.y*(1.-R.w);vec3 L=normalize(vec3(.1,.5,1.));
  if(in_<.97&&h.w<.72){ // the watch, seen from outside, hanging in the dark: its face is a way in
    vec4 a=pick(0,g.xy,n);int k=int(a.w+.5);p=a.xyz;if(k==2||k==3){float an=k==3?-M.w:-M.w/12.;p.xy=trn(p.xy,an);}p=p*5.2+vec3(0.,0.,${GATE.toFixed(1)});vec3 v=normalize(uRo-p);float nv=abs(dot(n,v)),ri=pow(1.-nv,2.);float up=sat_(dot(n,normalize(vec3(-.5,.8,-.6))));
    lum=k==1?0.:k==2||k==3?20.+.15:(ri>.35&&g.z<.6?10.+.6+1.6*ri:.10+.95*up+.25*sat_(dot(n,-v)));if(k==6&&length(a.xy)<.44)lum=0.;if(k==7)lum=.06+.3*up;lum*=1.;return p;}
  if(h.w<.50&&far<.99){ // the part that says tick
    vec4 a=pick(1,g.xy,n);int k=int(a.w+.5);p=a.xyz;vec2 b=vec2(-.3556,.3),f=vec2(.0809,-.0651),w=vec2(.3934,-.3296);
    if(k==3){p.xy=b+trn(p.xy-b,uGear.x);n.xy=trn(n.xy,uGear.x);}else if(k==4){float r=length(p.xy-b)/.46;p.xy=b+trn(p.xy-b,uGear.x*(1.-r*r))*(1.-.05*uGear.x*r*(1.-r));}else if(k==2){p.xy=f+trn(p.xy-f,uGear.y);n.xy=trn(n.xy,uGear.y);}else if(k==1){p.xy=w+trn(p.xy-w,uGear.z);n.xy=trn(n.xy,uGear.z);}
    p.xy-=b;float sc=mix(2.35,.62,R.x);p*=sc;p+=mix(vec3(0.),vec3(-.95,-1.0,-3.6),R.x);vec3 v=normalize(uRo-p);float nv=abs(dot(n,v)),ri=pow(1.-nv,1.7),fr=sat_(dot(n,normalize(vec3(-.4,.6,-.8))));
    float gone=smoothstep(g.z*.6,g.z*.6+.4,far);p+=gone*(g.xyz-.5)*vec3(9.,7.,6.);
    lum=k==4?30.+.35+1.1*step(.7,g.w)*(.4+live):(g.w<.10+.75*ri?10.+(.5+1.5*ri)*(.35+.65*live):.16+(1.25*fr+.15)*(.45+.65*live));if(gone>.98)lum=0.;return p;}
  if(R.x>.01&&h.w<.97){ // held against somebody: ribs, and what is behind them
    float on=smoothstep(g.z*.6,g.z*.6+.35,R.x);bool he=h.w<.60;vec4 a=pick(he?2:3,g.xy,n);p=a.xyz;float t=M.w*0.+uT*1.05,b=throb(t)*(1.-R.w);
    vec3 H=vec3(.35,.75,-3.4);if(he){p*=2.3*(1.+.055*b);p+=H;}else{p.xz=-p.xz;n.xz=-n.xz;p*=vec3(12.6,10.,13.)*(1.+.014*sin(uT*.8)*(1.-R.w));p+=vec3(-.4,.3,-3.0);if(int(a.w+.5)==1)on=0.;}
    vec3 v=normalize(uRo-p),hl=normalize(H-p),hv=H-uRo;float beh=he?0.:smoothstep(1.12,.82,length(hv+v*dot(hv,-v)))*step(dot(hv,hv),dot(p-uRo,p-uRo));float nv=abs(dot(n,v)),ri=pow(1.-nv,1.8),gl=sat_(dot(n,hl))/(1.+.035*dot(p-H,p-H));
    lum=he?90.+(.10+.75*sat_(dot(n,normalize(vec3(-.5,.6,-.7))))+1.3*ri)*(.55+.8*b)*(1.-.75*R.w):50.+.05+.42*ri+gl*(1.5+1.7*b)*(1.-R.w);lum=on<.02||beh>g.w?0.:floor(lum*.1)*10.+fract(lum*.1)*10.*on;return p;}
  if(R.y>.01&&h.w<.92){ // they go where the hand goes
    float j=fract(h.w*97.7),N=84.,i=floor(j*N),on=smoothstep(h1(i)*.6,h1(i)*.6+.35,R.y),u=h1(i*1.7+.3),rr=3.2+7.4*sqrt(h1(i*2.9+4.)),a=-M.w+1.5708+.10+u*2.3,ph=uT*.42+h1(i*5.1);if(live<.05)ph=h1(i*5.1);
    vec3 q=one(uFolk0,uTri0,uKeys.x,vec4(h33(vec3(gid*977.,3.)),h2(gid*1511.+2.)),ph,i+1.,n);vec2 hd=vec2(sin(a),-cos(a));float sc=.92,s1=h1(i*7.1+2.),s2=h1(i*4.3+8.);sc*=mix(1.,.62,step(.85,h1(i*9.7)));q*=vec3(.88+.36*s1,.86+.26*s2,.88+.42*s1);q.x+=(.18*s2-.05)*max(q.y-.8,0.);q*=sc*on;p=vec3(rr*cos(a),-2.8,3.+rr*sin(a))+vec3(hd.x*q.x-hd.y*q.z,q.y,hd.y*q.x+hd.x*q.z);n=vec3(hd.x*n.x-hd.y*n.z,n.y,hd.y*n.x+hd.x*n.z);
    // and what stands in the light of the hand throws a shadow away from it
    if(g.w<.24){float y=p.y+2.8;p.x+=cos(a+1.45)*y*1.5;p.z+=sin(a+1.45)*y*1.5;p.y=-2.79;lum=on<.05?0.:60.+.06;return p;}
    vec3 v=normalize(uRo-p),hl=normalize(vec3(rr*cos(a-.6),-1.5,3.+rr*sin(a-.6))-p);float ri=pow(1.-abs(dot(n,v)),1.6);float e=sat_(dot(n,hl))*exp(-u*2.2)*live;lum=g.z<.22+.5*e?10.+.3+1.5*e+.5*ri:60.+.25+.5*sat_(n.y);if(on<.05)lum=0.;return p;}
  if(R.z>.01&&h.w<.92){ // they run, and the floor runs the other way
    float j=fract(h.w*97.7),N=30.,i=floor(j*N),s=h1(i*3.7+.2),on=smoothstep(h1(i)*.6,h1(i)*.6+.35,R.z),t=fract(uT*(.035+.02*s)+s*7.),lost=step(.72,s),a=lost>.5?mix(.75,-2.35,t*t):(h1(i*1.3)-.5)*1.25+.10*sin(uT*.35+i),Rw=7.35;if(live<.05)a=lost>.5?-.5:a;
    vec3 q=one(uFolk1,uTri1,uKeys.y,vec4(h33(vec3(gid*977.,3.)),h2(gid*1511.+2.)),uPart[1].w*7.8/2.4+h1(i*5.),i+1.,n);float fall=lost*smoothstep(-1.1,-1.9,a);q.xy=trn(q.xy-vec2(0.,.8),fall*3.)+vec2(0.,.8);q*=vec3(.90+.26*h1(i*7.1),.88+.24*h1(i*4.3),.88+.36*h1(i*7.1))*mix(1.55,1.05,step(.86,h1(i*9.7)))*on;vec2 up=vec2(-sin(a),cos(a)),fw=vec2(cos(a),sin(a));
    p=vec3(vec2(0.,4.3)-up*Rw+fw*q.x+up*(q.y+fall*2.2),-.6+3.9*h1(i*2.3+1.)+q.z);n=vec3(fw*n.x+up*n.y,n.z);vec3 v=normalize(uRo-p);float ri=pow(1.-abs(dot(n,v)),1.6)*sat_(.5+dot(n,normalize(vec3(.2,.6,.8))));lum=g.z<ri*1.1?70.+.7+1.4*ri:60.+.25;if(on<.05||(lost>.5&&t>.97))lum=0.;return p;}
  // what hangs in the moonlight
  p=vec3(h.x*2.-1.,h.y*2.-1.,h.z)*vec3(9.,6.,16.)+vec3(0.,1.,-5.);p.y=mod(p.y+5.-uT*(.05+.12*g.x+.5*R.w*g.y),12.)-5.;p.x+=.3*sin(uT*.15+g.y*40.);lum=80.+(.10+.55*step(.93,g.z))*inside*(1.-.5*R.x);return p;}
`;
