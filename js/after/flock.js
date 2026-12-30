// The bone field: one hen the visitor puts together, some thousands that get up after it, and those who once stood round them.
// Every grain knows which bone it lies on, so what walks here walks on joints: knee, hock and toe, measured on the scan.
export const FLOOR = -.95, CELL = [2.7, 3.1];
// uPart[7]: how far the wave of getting up has come, the step, how hard they walk, how far they have walked. uPart[8]: servants, worshippers, friends, how far the wave of falling has come. uPart[9]: how high the sun stands, night
export const FLOCK = `
vec2 trn(vec2 v,float a){float c=cos(a),s=sin(a);return vec2(v.x*c-v.y*s,v.x*s+v.y*c);}
const float FL=${FLOOR.toFixed(3)};const vec2 CE=vec2(${CELL.map((x) => x.toFixed(2)).join(',')});
vec2 nest(vec2 i){return (i+.5+.62*(vec2(h2(i+3.),h2(i+11.))-.5))*CE;}
float up_(vec2 c){float d=length(c)+3.*h2(c*7.);return smoothstep(d,d+7.,uPart[7].x)*(1.-smoothstep(d,d+5.,uPart[8].w));}
`;
export const BIRD = `
void leg(inout vec2 p,inout vec2 n,vec2 K,vec2 H,vec2 T,float ph,float go,bool foot){float u=fract(ph),s=sat_((u-.6)/.4),x=u<.6?mix(.30,-.26,u/.6):mix(-.26,.30,s*s*(3.-2.*s));
  vec2 t=mix(T,vec2(x,-.93+.26*sin(3.14159*s)),go),k=K+go*vec2(.05*cos(ph*6.28318),0.),d=t-k;float L1=length(H-K),L2=length(T-H),D=min(length(d),(L1+L2)*.998);d=normalize(d)*D;float a=(L1*L1-L2*L2+D*D)/(2.*D),b=sqrt(max(L1*L1-a*a,0.));
  vec2 h=k+d/D*a+vec2(d.y,-d.x)/D*b;float a1=atan(h.y-k.y,h.x-k.x)-atan(H.y-K.y,H.x-K.x),a2=atan(k.y+d.y-h.y,k.x+d.x-h.x)-atan(T.y-H.y,T.x-H.x);if(foot){p=h+trn(p-H,a2);n=trn(n,a2);}else{p=k+trn(p-K,a1);n=trn(n,a1);}}
// one hen, walking (go) or looking for something on the ground (peck)
void bird(inout vec3 p,inout vec3 n,int k,float ph,float go,float peck){
  if(k==3||k==5)leg(p.xy,n.xy,vec2(.063,-.147),vec2(-.115,-.585),vec2(.078,-.924),ph,go,k==5);
  else if(k==4||k==6)leg(p.xy,n.xy,vec2(-.038,-.178),vec2(-.394,-.583),vec2(-.241,-.940),ph+.5,go,k==6);
  else{float w=fract(ph*2.),of=w<.7?mix(.075,-.075,w/.7):mix(-.075,.075,(w-.7)/.3),y=k==1?1.:k==2?smoothstep(.31,.88,p.y):0.;p.x+=of*y*go;
    if(k==1||k==2){float a=-1.5*peck*(k==1?1.:y);vec2 c=vec2(.30,.33);p.xy=c+trn(p.xy-c,a);n.xy=trn(n.xy,a);}float a=-.55*peck;vec2 c=vec2(-.05,-.16);p.xy=c+trn(p.xy-c,a);n.xy=trn(n.xy,a);p.y+=.022*cos(ph*12.566)*go;}}
// bones as they lie: out of place, turned over, half in the sand
void lie(inout vec3 p,inout vec3 n,int k,float r,float id){float q=1.-r;if(q<.001)return;float e=q*q*(3.-2.*q);vec3 g=vec3(h1(id+float(k)*3.1),h1(id+float(k)*5.7+1.),h1(id+float(k)*7.3+2.))-.5;float a=(k==0?.5:4.)*g.x*e;p.xy=trn(p.xy+vec2(0.,.2),a)-vec2(0.,.2);n.xy=trn(n.xy,a);
  float s=h1(id+9.)>.5?1.:-1.,b=s*(1.35+.5*g.y)*e;p.yz=trn(p.yz-vec2(-.2,0.),b)+vec2(-.2,0.);n.yz=trn(n.yz,b);p+=vec3(1.5*g.x,-.84-.14*g.y,1.3*g.z)*vec3(k==0?.2:1.,1.,k==0?.2:1.)*e;p.y+=.9*q*r*sin(id+float(k));}
vec2 lightOf(vec3 p,vec3 n,vec3 sun){vec3 v=normalize(uRo-p);float nv=abs(dot(n,v)),ri=pow(1.-nv,2.2)*sat_(dot(n,sun)*.7+.5),fi=.10+.34*sat_(dot(n,normalize(vec3(-.55,.55,-.65))))+.10*sat_(n.y);return vec2(fi,ri);}
// people, as the visitor pictures them: a shape walking, with nothing known of its face
uniform sampler2D uFolk0,uTri0;uniform vec2 uKeys;vec3 gN=vec3(0.,0.,1.);
vec3 cor(ivec3 v,vec3 b,int y){return texelFetch(uFolk0,ivec2(v.x,y),0).xyz*b.x+texelFetch(uFolk0,ivec2(v.y,y),0).xyz*b.y+texelFetch(uFolk0,ivec2(v.z,y),0).xyz*b.z;}
vec3 who(vec4 h,float ph){int i=int(fract(h.w*571.3)*16384.);ivec3 v=ivec3(texelFetch(uTri0,ivec2(i&127,i>>7),0).xyz);vec2 q=h.xy;if(q.x+q.y>1.)q=1.-q;vec3 b=vec3(1.-q.x-q.y,q);float k=uKeys.x,f=min(fract(ph),.9999)*k;int f0=int(f),f1=int(mod(f+1.,k)),n=int(k);f=fract(f);gN=normalize(mix(cor(v,b,f0+n),cor(v,b,f1+n),f)+1e-7);return mix(cor(v,b,f0),cor(v,b,f1),f);}
vec3 field(vec4 h,vec2 gid,out float lum){
  vec4 A=uPart[7],R=uPart[8];vec3 sun=normalize(vec3(.30,uPart[9].x,1.));float night=uPart[9].y,ph=A.y;vec4 g=vec4(h33(vec3(gid*1733.,5.)),h2(gid*1291.+7.));ivec2 sz=textureSize(uPts,0);float full=max(R.x,max(R.y,R.z));
  if(h.w<.72){bool me=h.w<.21;vec2 c=vec2(0.);float id=0.,r=1.,sc=1.;
    if(!me){float z=exp(mix(log(5.),log(130.),h.x))-4.,x=(h.y*2.-1.)*(z+9.)*(uTall>.5?.55:1.02);vec2 i=floor(vec2(x,z)/CE);c=nest(i);if(length(c)<2.6||c.y<.4)c=nest(i+vec2(3.,2.));id=h2(floor(c*9.))*97.;r=up_(c);sc=.86+.30*h1(id);}
    else r=1.-smoothstep(0.,5.,R.w);
    ivec2 i=ivec2(g.xy*vec2(sz)*.99999);vec4 a=texelFetch(uPts,i,0);vec3 p=a.xyz,n=normalize(texelFetch(uNor,i,0).xyz+1e-5);int k=int(a.w+.5);float my=me?ph:ph*(.94+.0*id)+h1(id+4.),go=A.z*r;
    if(me){vec4 w=uPart[k];vec3 q=k==0?vec3(-.139,-.137,.04):k==1?vec3(.46,.881,-.055):k==2?vec3(.304,.594,.002):k==3?vec3(-.03,-.349,-.17):k==4?vec3(-.2,-.365,.149):k==5?vec3(.062,-.767,-.137):vec3(-.23,-.776,.053);bool there=dot(w.xyz,w.xyz)<1e-4;if(!there){p-=q;p.xy=trn(p.xy,w.w);n.xy=trn(n.xy,w.w);p+=q+w.xyz;}}
    // feathers: what the visitor adds by believing
    float fe=full*step(.16,g.z)*(k<3?1.:k<5?.75:.12),bk=smoothstep(-.15,-.60,a.x);float long_=k==0?.15+.10*bk:k==2?mix(.17,.07,smoothstep(.35,.85,a.y)):k==1?.045:k<5?.10*smoothstep(-.60,-.10,a.y):.01;if(k==0&&fe>.5)p.xy+=bk*g.w*vec2(-.30,.46*(.4+.6*g.x))*full;if(k==1&&a.y>.90&&fe>.5&&abs(a.z+.055)<.035){float cx=sat_((a.x-.34)/.20);p.z=mix(p.z,-.055,.8);p.y+=.115*g.w*full*sin(3.14159*sqrt(cx))*(.74+.26*abs(sin(cx*12.)));}if(k==1&&a.y<.86&&a.x>.46&&fe>.5)p.y-=.07*g.w*full;float pk=me?0.:smoothstep(.45,.8,sin(uT*(.5+.5*h1(id+2.))+id))*(1.-A.z)*r;
    p+=n*fe*long_*g.w+vec3(-.16*fe*long_*2.*g.w,0.,0.);if(k==1||k==2)p.y-=full*(.0+.22*smoothstep(.35,1.,a.y));bird(p,n,k,my,go,pk);
    lie(p,n,k,r,id);p*=sc;p.y=FL-(-.95)*sc+p.y+(me?.0:.0);if(me&&R.y>.001)p.y+=2.1*R.y;
    if(!me){float yaw=.5*(h1(id+6.)-.5)+(1.-A.z)*r*2.*(h1(id+7.)-.5);p.xz=trn(p.xz,yaw);n.xz=trn(n.xz,yaw);p.xz+=c;p.x+=.8*sin(uT*.13+id)*A.z*r;}
    vec2 l=lightOf(p,n,sun);float edge=step(g.z*.85,l.y);bool fea=fe>.5&&g.w>.12;float d=length(p-uRo);
    lum=edge>.5?10.+(.9+1.5*l.y)*(1.-.85*night):fea?(k==1&&a.y>.90?90.:k==2||k==1?80.:k==0&&a.x<-.40?70.:20.)+l.x*2.3*(1.-.7*night):(l.x*(me?2.1-1.5*R.y:1.6)+.03)*(1.-.25*night);
    // before it gets up it is only bones, paler where the wind has cleaned them
    if(!me)lum=mod(lum,10.)*mix(1.25,.85,r)+floor(lum*.1)*10.;if(me&&g.x<R.y*1.4-.36)lum=100.2+l.x*.6;return p;}
  if(h.w<(R.x>.01?.86:.95)){ // whoever came with them
    float j=fract((h.w-.72)/.14*97.7),N,i;vec3 p,o=vec3(0);float sc=4.35,face=1.,B=0.,yaw=0.,w=full,ph2=uT*.09;vec4 e=vec4(h33(vec3(gid*977.,3.)),h2(gid*1511.+2.));
    if(R.y>=max(R.x,R.z)){N=12.;i=floor(j*N);float an=(i+.5)/N;an=an<.42?.08+an*2.36:1.62+(an-.42)*2.5;o=vec3(cos(an)*13.,0.,sin(an)*11.+1.);yaw=an+3.14159;B=1.35*smoothstep(-.35,.5,sin(uT*.55-abs(an-1.57)*.9));ph2=.12;}
    else if(R.z>=R.x){N=17.;i=floor(j*N);float zz=4.5+pow(i/N,1.5)*62.;o=vec3((h1(i*3.3+1.)*2.-1.)*(zz+6.)*.95,0.,zz);if(abs(o.x)<3.&&zz<9.)o.x+=6.;ph2=A.w*.10+h1(i);}
    else{N=13.;i=floor(j*N);float zz=5.+i*7.;o=vec3((mod(i,2.)<.5?-1.:1.)*(5.2+2.*h1(i)),0.,zz);yaw=mod(i,2.)<.5?0.:3.14159;B=.55+.5*sin(uT*.4+i*2.1);ph2=.1+.02*sin(uT*.6+i);}
    p=who(e,ph2);vec3 n=gN;{float s1=h1(i*7.1+2.),s2=h1(i*4.3+8.),kid=step(.82,h1(i*9.7+1.));p*=vec3(.90+.34*s1,.86+.24*s2,.88+.42*s1)*mix(1.,.62,kid);p.x+=(.16*s2-.05)*max(p.y-.9,0.)*.8;}if(p.y>.95&&B!=0.){vec2 c=vec2(0.,.95);float b=-B*smoothstep(.90,1.12,p.y);p.xy=c+trn(p.xy-c,b);n.xy=trn(n.xy,b);}p.xz=trn(p.xz,yaw);n.xz=trn(n.xz,yaw);p=p*sc+o+vec3(0.,FL,0.);p+=vec3(-.5,.25,0.)*pow(fract(g.w*7.+uT*.06),3.)*step(.93,g.z)*1.6;
    float in_=smoothstep(h.z*.6,h.z*.6+.35,w)*(1.-smoothstep(0.,60.,R.w));p.y=mix(FL-.2,p.y,in_);vec2 l=lightOf(p,n,sun);float edge=step(g.w*.9+.12,l.y);lum=in_<.02?0.:edge>.5?10.+1.6:40.+l.x*.7+.02;return p;}
  if(h.w<.95&&R.x>.01){ // the long house: ribs of light over all of them, down to where one can't see any more
    float in_=smoothstep(h.z*.7,h.z*.7+.3,R.x)*(1.-smoothstep(0.,50.,R.w)),j=fract((h.w-.86)/.09*53.3),z=2.+7.*floor(pow(h.x,1.6)*19.);vec3 p;if(j<.68){float s=h.y*2.-1.,q=abs(s);p=q<.42?vec3(12.5*sign(s),q/.42*5.,z):vec3(sign(s)*12.5*(1.-(q-.42)/.58),5.+3.6*(q-.42)/.58,z);lum=50.+.55+.6*step(.9,g.x);}
    else{float ln=floor(h.y*4.);z=2.+pow(h.x,1.8)*130.;z=floor(z/2.2)*2.2;p=vec3((ln-1.5)*5.2,6.3+.08*sin(z),z)+.13*pow(g.x,.33)*normalize(h33(vec3(gid*633.,9.))-.5);lum=50.+2.2;}
    p.y=FL+p.y*in_+(1.-in_)*(-1.);lum*=1.;if(in_<.05)lum=0.;return p+.03*(g.xyz-.5);}
  // sand on the wind, low over the ground, and dust hanging in the light
  float hi=step(.5,fract(h.w*431.)),z=exp(mix(log(2.),log(60.),h.x))-3.6,x=(h.y*2.-1.)*(z+7.);float v=(1.2+1.4*g.x)*uT+A.w*.6;x=mod(x-v*mix(1.,.25,hi)+(z+7.),2.*(z+7.))-(z+7.);vec3 p=vec3(x,FL+mix(.03+.30*g.y*g.y*g.y,.2+5.*g.y,hi)+.06*sin(x*2.+z+uT),z);lum=(hi>.5?60.+.35+1.2*step(.93,g.z):30.+.25+.5*g.z)*(1.-.0*night);if(night>.5&&hi>.5)lum=60.15;return p;}
`;
