// Turin, January 1889. An empty street ruled in evening light, and over it a cab horse as large as what he felt.
// It bows; a hand comes down and rests on it. Then the street, the horse and the hand let go of each other in sheets.
const S = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
export default {
  id: 'turin',
  solids: { uHorse: 'horse', uHand: 'hand' },
  cam(p, s) {
    const a = S(0, .40, p), b = S(.46, 1, p);
    return { ro: [s.mx * .7, 1.5 + b * 4.2 + s.my * .3, a * 5 + b * 14], ta: [s.mx * .3 + (s.tall ? -.4 : -2.6) * (1 - b), 5.6 - a * .4 - b * 1 + s.my * .3, 20 + b * 20], f: s.tall ? .74 : .98, roll: S(.5, .62, p) * .28 - S(.62, .8, p) * .5 };
  },
  look: (p) => ({ bloom: .85 + .3 * S(.5, .7, p), echo: .15 + .55 * S(.42, .6, p), expo: 1, warm: .05, trip: .1 + .8 * S(.44, .62, p), crack: S(.40, .50, p) * (1 - S(.86, .99, p)) }),
  // where its nose is, so that it can breathe
  knobs: (p) => { const b = S(.05, .36, p); return [-5.4 - b * .6, 6.9 - b * 3.2, 21, b]; },
  dust: { a: 8, n: .6, size: 1, gain: .9 },
  frag: `
uniform highp sampler3D uHorse,uHand;uniform float uHas;
// thin film: the colour depends only on how thick it is and where you stand
vec3 film(float t){vec3 c=.5+.5*cos(6.2832*(t*vec3(1.,1.18,1.42)+vec3(.02,.24,.50)));return c*c*vec3(1.15,.95,1.25);}
// what a sheet reflects: a low sun, a cold sky, and the long lit windows of the street
vec3 street(vec3 r,float who){float v=ss(.30,.0,abs(fract(r.x*1.6+r.z*.5+.1)-.5)-.12)*ss(-.35,.2,r.y)*ss(.95,.5,r.y);vec3 c=mix(vec3(.55,.16,.03),vec3(.03,.10,.24),ss(-.25,.5,r.y));
  c+=mix(vec3(1.5,.72,.26),vec3(.55,.95,1.5),who)*v*.8+vec3(2.6,1.9,1.3)*pow(sat(dot(r,normalize(vec3(-.55,.62,-.55)))),14.)+vec3(.9,.25,.55)*pow(sat(dot(r,normalize(vec3(.85,-.1,.1)))),5.);return c;}
// world to body, and how far it is to the skin there (in the body's own metres)
#define HS 37.
vec3 toHorse(vec3 p){vec3 q=(p-vec3(3.0,-3.6,22.))/HS;float bow=uK.w*.52+.02*sin(uT*.55);float a=bow*ss(.10,.30,q.y+q.x*-.35);vec2 c=vec2(.02,.17);q.xy=c+rot(-a)*(q.xy-c);q*=1.+.012*sin(uT*1.1);return q;}
float horse(vec3 q){vec3 b=vec3(q.z,q.x,q.y);vec3 u=(b-vec3(-.1210,-.2530,.0290))/(vec3(70,113,120)*.0034946);vec3 e=max(abs(u-.5)-.49,0.)*vec3(70,113,120)*.0034946;return texture(uHorse,clamp(u,.01,.99)).r*.075+length(e);}
#define AS 31.
// in the hand: x along the fingers, y to the thumb, z out of the palm
vec3 handAt(){float in_=ss(.08,.36,uP);return vec3(-3.7+(1.-in_)*7.,10.9+(1.-in_)*9.-uK.w*2.9,18.0);}
vec3 toHand(vec3 p){vec3 q=p-handAt();const vec3 F=normalize(vec3(-.78,-.60,.16));const vec3 N0=normalize(vec3(-.35,.15,1.));const vec3 T=normalize(cross(N0,F));const vec3 N=cross(F,T);return vec3(dot(q,F),dot(q,T),dot(q,N))/AS;}
float palm(vec3 q){vec3 b=vec3(-0.5158,-0.2422,1.0930)+mat3(-0.4318,-0.7693,-0.4708,0.4991,-0.6386,0.5857,0.7513,-0.0179,-0.6597)*q;vec3 n=vec3(80,120,97)*.0034260;vec3 u=(b-vec3(-.5884,-.3830,.9668))/n;vec3 e=max(abs(u-.5)-.49,0.)*n;return texture(uHand,clamp(u,.01,.99)).r*.075+length(e);}
// Nested sheets around and inside a body. Each one is seen at its edge and is nearly nothing face on
vec4 sheets(vec3 ro,vec3 rd,int who,float g){vec3 C=who==0?vec3(3.0,4.4,22.):handAt();float R=who==0?10.6:7.2,S_=who==0?HS:AS;
  vec3 oc=ro-C;float b=dot(oc,rd),c=dot(oc,oc)-R*R,h=b*b-c;if(h<0.)return vec4(0,0,0,1);h=sqrt(h);float t=max(-b-h,.1),end=-b+h;if(end<.1)return vec4(0,0,0,1);
  vec3 s=vec3(0);float left=1.,was=1e3,tw=t,core=0.;t+=dither()*.05;const float LV[6]=float[6](.026,.013,.0048,0.,-.007,-.018);
  for(int i=0;i<int(44.*uQ)+22;i++){vec3 p=ro+rd*t;vec3 q=who==0?toHorse(p):toHand(p);
    float lose=who==0?ss(.235,.125,q.y-q.x*.30)*1.3+ss(.05,.12,q.x)*.5:ss(-.10,-.24,q.x);vec3 w=q*vec3(34.,30.,38.)+vec3(uT*.25,-uT*.3,uT*.2);float nz=sin(w.x+1.6*sin(w.y*.7))*sin(w.y+1.3*sin(w.z*.8))*.5+.5*sin(w.z+w.x*.6);
    float d=(who==0?horse(q):palm(q))+nz*(.0007+.020*lose*lose+.040*g);
    for(int k=0;k<6;k++){float L=LV[k]*(1.+3.*g);if(was<1e2&&(was-L)*(d-L)<0.&&left>.02){float x=(was-L)/(was-d);vec3 pp=ro+rd*mix(tw,t,x);vec3 e=vec3(.10,0,0);
        #define DD(P_) (who==0?horse(toHorse(P_)):palm(toHand(P_)))
        float d0=DD(pp);vec3 n=normalize(vec3(DD(pp+e.xyy)-d0,DD(pp+e.yxy)-d0,DD(pp+e.yyx)-d0)+1e-6);float cs=abs(dot(n,rd)),fr=pow(1.-cs,2.6);bool skin=k==3;
        float wt=(k==0?.035:k==1?.08:k==2?.20:skin?1.:k==4?.30:.22)*sat(1.-lose)*sat(1.-lose*.5+nz*lose*.5);vec3 r=reflect(rd,n);float wh=float(who);
        float ph_=cs*.55+float(k)*.13+q.y*1.1+uT*.02;vec3 tint=who==0?mix(vec3(1.,.36,.16),vec3(.95,.30,.62),.5+.5*sin(ph_*6.28)):mix(vec3(.22,.50,1.),vec3(.45,.95,.95),.5+.5*sin(ph_*6.28));vec3 own=who==0?vec3(1.,.58,.28):vec3(.50,.78,1.);float sun=pow(sat(dot(n,normalize(who==0?vec3(-.5,-.10,.85):vec3(.2,.95,.2)))*.5+.5),3.);
        vec3 lt=street(r,wh)*mix(tint,own,.5)*(skin?.13:.10)+(own*1.9*sun+tint*vec3(.35,.45,1.)*.55)*fr*(skin?1.5:.9)+vec3(.02,.03,.10)*(1.-fr);   // dark in the middle: the night is in there
        float a=sat((skin?.42:.05)+.55*fr)*wt;s+=left*lt*(skin?1.:a*1.3)*sat(1.-lose);left*=1.-a*(skin?1.:.55);}}
    if(d<0.){float dt=(t-tw)*sat(1.-lose*.95);vec3 far=q*26.+vec3(0,uT*.08,0);float nb=n3(far)*n3(far*2.1+4.);{vec3 g_=q*95.;vec3 c_=floor(g_);float st_=step(.955,h3(c_))*thr(length(fract(g_)-.5),.10);s+=left*dt*st_*vec3(1.,.95,.85)*2.2*(.5+.5*sin(uT*2.+h3(c_+3.)*50.));}s+=left*dt*(who==0?mix(vec3(.10,.06,.42),vec3(1.,.34,.16),nb*1.8):mix(vec3(.05,.10,.55),vec3(.25,.75,1.),nb*1.6))*nb*nb*1.0;left*=exp(-dt*.30*(1.-g));}
    was=d;tw=t;float st=min(min(abs(d-.013),abs(d)),abs(d-.0048));t+=S_*clamp(d>.030?(d-.026)*.8:st*.45,.0024,.05);if(t>end||left<.02)break;}
  return vec4(s,left);}
float arch(vec2 p,float w,float h){return p.y>h?length(vec2(p.x,p.y-h))-w:abs(p.x)-w;}
// a row of arcades as a draughtsman would leave it: outlines, and ruling lines still showing
vec3 front(vec2 x,float w,float t,float g){vec3 c=vec3(0);float z=mod(x.x,3.2)-1.6,id=floor(x.x/3.2),y=x.y;if(y>9.8||y<0.)return c;
  float pu=pow(.5+.5*sin(id*1.3-uT*.9+y*.25),8.);vec3 e=mix(vec3(1.,.55,.18),hue(.45+id*.05+y*.03),.35+.5*g);
  float a=arch(vec2(z,y),1.12,2.7);if(y<4.4)c+=e*(thr(a,w)*(.30+2.2*pu)+thr(a+.14,w)*.35);
  float dw=abs(max(abs(z)-.42,abs(y-6.6)-.85));if(y>5.2&&y<8.2)c+=e*thr(dw,w)*.8;
  c+=e*(thr(y-4.75,w)+thr(y-4.95,w)*.5+thr(y-9.5,w)*1.2+thr(y-9.7,w)*.6);
  float hatch=thr(abs(fract((y*1.+x.x*.6)*3.5)-.5)/4.,w*.6);c+=mix(vec3(1.,.34,.08),vec3(.05,.35,1.),ss(1.,8.,y))*hatch*.16*step(0.,a)*ss(.0,.05,dw);return c;}
vec4 scene(vec3 ro,vec3 rd,vec2 uv){
  float g=ss(.50,.70,uP);vec3 col=vec3(0);vec3 r0=rd;
  rd.xy+=g*.07*vec2(sin(rd.y*9.+uT*.6),cos(rd.x*9.-uT*.5));rd=normalize(rd);
  // evening: one long gradient, and lines of it
  float h=rd.y;vec3 sk=mix(vec3(1.,.50,.12),vec3(.02,.24,.34),ss(-.02,.30,h))*exp(-max(h,0.)*2.2)*.34;float yy=h*26.+n2(vec2(rd.x*3.+uT*.04,h*9.))*.8;sk+=mix(vec3(1.,.66,.25),vec3(.1,.7,.8),ss(0.,.4,h))*thr(abs(fract(yy)-.5)/26.,.0009)*.20*ss(-.01,.05,h);sk*=ss(-.05,.03,h);col+=sk*(1.-g*.9);
  // the two fronts, and their echoes further back
  for(int i=0;i<4;i++){float f=float(i),sx=mod(f,2.)*2.-1.,X=-.2+sx*(5.2+floor(f*.5)*3.4);float t=(X-ro.x)/(abs(rd.x)<1e-4?1e-4:rd.x);if(t<.2||t>90.)continue;vec3 p=ro+rd*t;
    float in_=f<2.?1.:.28;col+=front(vec2(p.z,p.y),.006+.0012*t,t,g)*in_*exp(-t*.022)*(1.-g*.55);}
  // paving, and shadows much longer than what throws them
  if(rd.y<0.){float t=-ro.y/rd.y;vec3 p=ro+rd*t;if(t<90.){float w=.006+.0016*t;vec2 c=p.xz*vec2(.75,.55);c.x+=.5*mod(floor(c.y),2.);vec2 f=abs(fract(c)-.5);float ln=max(thr((.5-f.x)/.75,w),thr((.5-f.y)/.55,w));
      vec2 q=p.xz-vec2(-.2,16.);q.x+=q.y*.0;float sh=0.;if(abs(p.x+.2)<5.2){float z=mod(p.z-(p.x+.2)*.55,3.2)-1.6;sh=ss(1.1,1.2,abs(z));}
      vec3 warm=vec3(1.,.52,.16);col+=(warm*ln*.20*(1.-sh*.8)+vec3(.05,.22,.75)*ln*sh*.22+warm*(1.-sh)*(.006+.060*pow(n2(p.xz*vec2(5.,1.2)),2.)+.07*exp(-abs(t-26.)*.10)))*exp(-t*.025)*step(abs(p.x+.2),5.3)*(1.-g*.6);
      float R=length((p.xz-vec2(.9,16.))*vec2(.55,1.));col+=vec3(1.,.55,.25)*exp(-R*R*.25)*.16*(1.-g);
      if(g>0.){vec2 id=floor(p.xz*2.5);float ch=step(.80,h2(id+floor(uT*1.3+h2(id)*7.)));col+=hue(.60+h2(id)*.5)*ch*g*.40*exp(-t*.05);}}}
  // the horse, and the hand
  if(uHas>.5){float keep=1.-ss(.60,.74,uP);if(keep>0.){vec4 a=sheets(ro,rd,0,g);col=mix(col,col*a.w+a.rgb*1.25,keep);if(uP>.09){a=sheets(ro,rd,1,g);col=mix(col,col*a.w+a.rgb*1.25,keep);}}}
  // underneath: a lattice that is guessing, cell by cell, what you do next
  if(g>0.){float t=.4+dither()*.5;for(int i=0;i<int(30.*uQ)+14;i++){vec3 p=ro+rd*t;p.xy+=g*.5*vec2(sin(p.z*.3+uT*.4),cos(p.z*.27-uT*.3));vec3 c=p/3.,f=abs(fract(c)-.5)*3.;f=1.5-f;vec3 d=vec3(length(f.yz),length(f.xz),length(f.xy));vec3 id=floor(c);
      float w=.0007+.00016*t;vec3 u=vec3(fract(p.x*.33-uT*.5+h1(id.y+id.z*7.)),fract(p.y*.33-uT*.4+h1(id.x+id.z*5.)),fract(p.z*.33+uT*.6+h1(id.x+id.y*3.)));vec3 b=.22+3.6*exp(-u*12.);
      vec3 k=w/(d*d+w)*b;float s=.22+t*.02;float yes=step(.5,h3(id+floor(uT*.7)));col+=(mix(vec3(.10,.65,1.),vec3(1.,.20,.45),yes)*(k.x+k.y)+hue(.55+p.z*.01)*k.z)*s*exp(-t*.075)*g*4.2;t+=s;if(t>26.)break;}
    vec2 q=r0.xy/max(r0.z,.15);col+=klu(q*1.2,g)*g*.09*ss(.2,.8,length(q));}
  return vec4(col,60.);}
`,
};
