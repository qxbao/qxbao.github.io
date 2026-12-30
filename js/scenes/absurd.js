// 1883, off the rope: six arguments that nobody can stand inside for long, each of them a place.
// uK: how far the first answer has taken hold, how far the second, seconds since, and which way the subject leans on a wide screen.
const S = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
const place = (id, side, look, frag, more = {}) => ({
  id, side, quiet: true,
  cam: (p, s) => ({ ro: [0, 0, 0], ta: [0, 0, 8], f: 1, roll: 0 }),
  // for the film: not answered, then the first answer, then the second
  pose: (q) => ({ picks: { [id]: q < .32 ? [0, 0, 0] : q < .64 ? [S(.32, .44, q), 0, (q - .32) * 22] : [0, S(.64, .76, q), (q - .64) * 22] } }),
  knobs: (p, s) => { const k = s.picks?.[id] || [0, 0, 0]; return [k[0], k[1], k[2], s.tall ? 0 : side]; },
  look: (p, s) => { const k = s.picks?.[id] || [0, 0, 0], w = Math.max(k[0], k[1]) * Math.exp(-k[2] * .25); return { bloom: .85, echo: .22 + .4 * w, expo: 1, warm: 0, trip: .30 + .55 * w, vig: .42, ...look }; },
  dust: { a: 5, n: .3, size: .8, gain: .05 }, frag: `
#define GO clamp((uP-.32)/.42,0.,1.)
#define MID (uRes.y>uRes.x?vec2(0.,.44):vec2(uK.w*.34,0.))
${frag}`, ...more,
});

/* ---- a river, and the same river overhead ---- */
const river = place('river', 1, {}, `
vec3 water(vec2 uv,float hz,float s,float hue0,out float far){float y=(uv.y-hz)*s;vec3 c=vec3(0);far=0.;if(y<.002)return c;float t=.30/y,z=t+uT*.55+GO*5.;far=t;
  float own=s<0.?1.:1.-uK.x;vec2 q=vec2((uv.x-MID.x)*t*1.35,z);float drift=s>0.?own*(3.+uK.y*uT*.35):0.;
  q.x+=.9*sin(q.y*.32+drift)+.45*sin(q.y*.83-uT*.2+drift*2.);float w=fbm2(q*vec2(.55,.24)+drift);
  for(int i=0;i<2;i++){float k=float(i),f=q.x*(2.2+k*1.7)+w*(4.2-k)+k*.37+.25*sin(q.y*2.2-uT*1.4+q.x*3.),id=floor(f),h=h1(id+k*31.);float e=abs(fract(f)-.5),wd=.028+.010*t;
    float pu=.22+2.1*pow(.5+.5*sin(q.y*(1.1+h)-uT*(1.2+h)+h*40.),7.);vec3 a=hue(hue0+.10*h+w*.18),b=hue(h+uT*.05+k*.4);c+=mix(a,b,uK.y)*thr(e,wd)*pu*(1.-.45*k)*ss(0.,.06,y);}
  // somebody walks here: every step leaves rings, and the current takes them away
  if(s<0.){float st=uT*.85;for(int i=0;i<7;i++){float n=floor(st)-float(i),ag=st-n;vec2 at=vec2((mod(n,8.)-3.5)*.42+.10*mod(n,2.),1.55+.2*mod(n,2.)-ag*.10);vec2 d=vec2((uv.x-MID.x)*t*1.35,t)-at;d.y*=.9;float r=length(d);
      vec3 rc=mix(uSun*1.3,hue(h1(n)),uK.y);for(int j=0;j<3;j++){float R=ag*.34-float(j)*.11;if(R>0.)c+=rc*thr(abs(r-R),.010+.004*t)*exp(-ag*.75)*(1.6-.4*float(j));}c+=rc*exp(-r*r*70.)*exp(-ag*2.5)*2.;}}
  return c*exp(-t*.055)*(.35+.65*ss(9.,1.,t));}
vec4 scene(vec3 ro,vec3 rd,vec2 uv){bool up=uRes.y>uRes.x;float hz=up?.52:.10;uv.x+=.012*sin(uT*.4);uv+=uM*.02;float t1,t2;
  vec3 c=water(uv,hz,-1.,.70,t1)+water(uv,hz,1.,.62,t2)*mix(.62,1.,uK.x);
  // what they both come from
  vec2 p=uv-vec2(MID.x,hz);float r=length(p),R=.155+.004*sin(uT);float sl=abs(fract(p.y*46.+.5*sin(p.x*22.+uT*1.5)*ss(.0,.12,abs(p.y)))-.5);vec3 sun=mix(uSun,hue(uT*.05+p.y*2.),uK.y*.8);
  float in_=ss(R,R-.008,r);c*=1.-in_;c+=sun*in_*(.25+1.5*ss(.42,.18,sl)*(.45+.55*ss(-R,R,p.y*(1.-uK.x)+R*uK.x)))+sun*thr(r-R,.0022)*1.2+sun*.010/(r*r+.03)+sun*thr(p.y,.0016)*exp(-abs(p.x)*1.6)*.9;
  return vec4(c,60.);}
`);

/* ---- two bales, and everything in the world pulled equally by both ---- */
const donkey = place('donkey', 1, { trip: .22 }, `
float straw(vec2 p,float s){float a=atan(p.y,p.x),r=length(p);float v=r*34.-a/6.2832*2.+uT*.35+1.3*n2(vec2(a*5.,r*20.+s));float l=ss(.40,.05,abs(fract(v)-.5));return l*(.35+.9*n2(vec2(a*36.+floor(v)*7.,r*8.)));}
vec4 scene(vec3 ro,vec3 rd,vec2 uv){bool up=uRes.y>uRes.x;vec2 p=uv-MID*(up?1.:1.);float a=up?.36:.50,pick=uK.y-uK.x,g=abs(pick),w1=1.+uK.x*1.0-uK.y*.8,w2=1.+uK.y*1.0-uK.x*.8;vec3 c=vec3(0),gold=vec3(1.,.62,.20);
  p.y+=.05;p+=.006*vec2(sin(p.y*9.+uT),cos(p.x*8.-uT*.8))*(1.+3.*g);
  vec2 l=p+vec2(a,0.),r=p-vec2(a,0.);float r1=length(l)+1e-3,r2=length(r)+1e-3;
  // lines of pull: where the two are equal there is a point that nothing moves
  float psi=atan(l.y,l.x)*w1-atan(r.y,-r.x)*w2,phi=log(r1)*w1+log(r2)*w2;
  for(int i=0;i<3;i++){float k=float(i),N=i==0?22.:i==1?34.:13.,f=psi*N/6.2832+k*.31,id=floor(f),h=h1(abs(id+.5)+k*17.);float e=abs(fract(f)-.5);float wd=.030+.02*k;
    float pu=.10+1.9*pow(.5+.5*sin(phi*(6.+3.*k)+uT*(2.2+k)+h*6.28),9.);vec3 h_=mix(gold,hue(.55+.1*h+.12*k+phi*.05),.35+.2*k);c+=h_*thr(e,wd)*pu*(.75-.18*k)*ss(.12,.24,min(r1,r2))*ss(1.6,.5,length(p));}
  // the bales, wound like suns
  for(int s=0;s<2;s++){vec2 q=s==0?l:vec2(-r.x,r.y);float mine_=s==0?uK.x:uK.y,not_=s==0?uK.y:uK.x,R=.155*(1.+.35*mine_)*(1.-.35*not_);float d=length(q);float th=uT*.05+mine_*exp(-d*6.)*2.5;q=rot(th)*q;
    float body=straw(q,3.)*ss(R,R*.82,d);c+=mix(gold*1.25,vec3(1.,.9,.6),mine_)*body*(1.-.85*not_)*(.8+.5*sin(uT*.8)*mine_+.4*ss(R,0.,d));
    for(int j=0;j<2;j++){float a_=atan(q.y,q.x),n=26.+float(j)*18.,id=floor(a_/6.2832*n),h=h1(mod(id,n)+float(j)*9.);vec2 e=vec2(fract(a_/6.2832*n)-.5,d-R);float len=.03+.07*h+.02*sin(uT*2.+h*20.);c+=gold*thr(e.x+e.y*6.*(h-.5),.07)*ss(len,0.,e.y)*step(-.02,e.y)*.7*(1.-.8*not_);}
    c+=gold*.004/(d*d+.012)*(1.+mine_-.8*not_);}
  return vec4(c,60.);}
`, { cast: (p, s) => { const k = s.picks?.donkey || [0, 0, 0], g = k[1] - k[0], t = s.t, h = g ? g * 1.0 : Math.sin(t * .55) * .55, e = Math.max(k[0], k[1]); return [{ id: 'donkey', x: s.tall ? .5 : .67, y: s.tall ? .70 : .52, h: s.tall ? .42 : .74, here: 1, say: e > .6 ? Math.max(0, Math.sin(t * 6)) * .8 : 0, blink: Math.max(0, Math.sin(t * .9)) ** 40, turn: [h, Math.abs(h) * .08], gain: .95, seed: 4 }]; } });

/* ---- a room whose far wall opens on the same room ---- */
const room = place('room', -1, { trip: .2, echo: .15 }, `
float sg(vec2 p,vec2 a,vec2 b){vec2 q=p-a,d=b-a;return length(q-d*sat(dot(q,d)/(dot(d,d)+1e-5)));}
// a letter of no language: a few strokes hung on a grid of nine
float sign_(vec2 q,float s){float d=9.;for(int i=0;i<5;i++){float k=float(i);vec2 a=floor(vec2(h1(s+k*3.1),h1(s+k*7.7+2.))*2.99),b=a+(h1(s+k*5.3)<.45?vec2(1.+floor(h1(s+k)*1.9),0.):h1(s+k*2.9)<.7?vec2(0.,1.+floor(h1(s+k*4.)*1.9)):vec2(1.,-1.));b=clamp(b,0.,2.);d=min(d,sg(q,.22+a*.28,.22+b*.28));}return d;}
vec4 scene(vec3 ro,vec3 rd,vec2 uv){vec2 p=uv-MID;p=rot(.05*sin(uT*.13)+.25*uK.x*sin(uT*.3))*p;const float L=2.3,sc=.40;float zs=L/(1.-sc),f=fract(uT*.055+GO*1.7),d=(zs-.15)*pow(sc,f);
  vec3 o_=vec3(uM*.12,zs-d),dr=normalize(vec3(p*1.15-uM*.03,1.)),c=vec3(0);float dim=1.,lvl=0.,z0=0.,wide=1.45;
  if(o_.z>L){o_=(o_-vec3(0.,0.,L))/sc;lvl=1.;}
  float cyc=floor(uT*.055+GO*1.7);
  for(int k=0;k<6;k++){vec3 B=vec3(wide,1.,L);vec3 t3=vec3((dr.x>0.?B.x-o_.x:-B.x-o_.x)/dr.x,(dr.y>0.?B.y-o_.y:-B.y-o_.y)/dr.y,(B.z-o_.z)/dr.z);float t=min(t3.x,min(t3.y,t3.z));vec3 h=o_+dr*t;z0+=t*pow(sc,lvl);
    bool back=t==t3.z,side=t==t3.x;if(back&&max(abs(h.x)/wide,abs(h.y))<sc){// through the opening
      o_=vec3(h.xy/sc,0.);dim*=.93;lvl+=1.;continue;}
    float n=lvl+cyc,D=length(h-vec3(0.,0.,L));vec2 w=back?h.xy*vec2(1.,1.)+7.:side?vec2(h.z,h.y)+vec2(0.,h.x*3.):vec2(h.z,h.x)+vec2(0.,h.y*5.);
    float row=side||back?floor(w.y*5.5):floor(w.y*5.5);vec2 g=vec2(w.x*5.5+uT*(.25+.6*h1(row+n))*(h1(row*3.)<.5?-1.:1.)*(back?.4:1.),w.y*5.5);vec2 id=vec2(floor(g.x),row),e=fract(g);
    float ch=h2(id+n*13.),fl=floor(uT*(.35+ch)+ch*9.);float s=h2(id+vec2(n*3.,fl))*90.+1.;float dd=sign_(e,s),wv=pow(.5+.5*sin(D*2.6-uT*2.4+lvl*2.),5.);
    vec3 q=side?(h.x<0.?vec3(1.,.55,.20):vec3(.25,.72,1.)):back?vec3(.95,.85,.70):vec3(.42,.36,.85);q=mix(q,hue(D*.16-uT*.09+lvl*.17)*1.5,uK.x*.95);q=mix(q,vec3(.34,.40,.50),uK.y*.9);
    float on=(.12+.88*step(.35,h2(id+n)))*(.30+1.0*wv*(1.-.8*uK.y)+.9*step(.965,h2(id+fl+uT*.0))*(1.-uK.y));
    c+=q*(thr(dd,.018+.012*t)*on*1.15+.05*ss(.25,.0,dd)*on)*ss(.05,.7,t)*dim*exp(-t*.16)*(side||back?1.:.5);
    // the edges of the room, and the frame of the opening
    vec3 a=abs(h)/B;float ed=side?min(1.-a.y,abs(h.z)/L):back?min(1.-a.x,1.-a.y):min(1.-a.x,abs(h.z)/L);c+=q*thr(ed,.006+.003*t)*.30*dim;if(back)c+=mix(vec3(1.,.8,.5),q,.4)*thr(max(abs(h.x)/wide,abs(h.y))-sc,.007+.003*t)*1.5*dim*ss(.05,.8,t);break;}
  float r=length(p-uM*.02);c+=(uSun*uK.x*(.014/(r*r+.004))*(.8+.2*sin(uT*3.))+vec3(1.,.8,.55)*.0022/(r*r+.003)*(1.-uK.y));c*=1.-uK.y*.95*ss(.20,.02,r);
  return vec4(c,60.);}
`);

/* ---- an arm going up, as a plate that was left open too long ---- */
const arm = place('arm', 1, { echo: .10, trip: .25 }, `
float cap(vec2 p,vec2 a,vec2 b,float ra,float rb){vec2 q=p-a,d=b-a;float h=sat(dot(q,d)/(dot(d,d)+1e-5));return length(q-d*h)-mix(ra,rb,h);}
float up_(float u){float s=.5-.5*cos(u);return -.95+2.35*s;}
vec4 scene(vec3 ro,vec3 rd,vec2 uv){vec2 p=uv-MID;bool tall=uRes.y>uRes.x;p/=tall?.86:.74;vec3 c=vec3(0);int N=int(12.+14.*uQ);vec2 last=vec2(0);
  // the black wall Marey stood his people against, ruled for measuring
  {vec2 g=uv*22.;vec2 e=abs(fract(g)-.5);float r=length(p);c+=vec3(.22,.34,.75)*(thr(length(e),.05)*.5+(thr(e.x,.012)+thr(e.y,.012))*.05)*ss(1.1,.1,r)*(.4+.8*pow(.5+.5*sin(r*9.-uT*1.4),6.));}
  for(int i=0;i<N;i++){float k=float(i)/float(N),fi=float(i)*26./float(N);float u=1.9+(GO-.5)*2.4+1.15*sin(uT*.36)-fi*.118*(1.-.45*uK.x)*(1.+.35*uK.y),th=up_(u);vec2 s=vec2(tall?-.25:-.34,tall?-.24:-.12);
    s+=uK.y*(vec2(.030*fi,.012*fi)*sin(uT*.21)+.10*vec2(n2(vec2(fi*.7,uT*.12))-.5,n2(vec2(fi*.7+9.,uT*.12))-.5)*sqrt(fi));
    float fo=th+.62*sin(u-.7)+.12,hd=fo+.45*sin(u-1.4);vec2 e=s+.30*vec2(cos(th),sin(th)),w=e+.27*vec2(cos(fo),sin(fo)),m=w+.07*vec2(cos(hd),sin(hd));
    float d=cap(p,s,e,.060,.040);d=smin(d,cap(p,e,w,.040,.024),.03);d=smin(d,cap(p,w,m,.024,.030),.02);
    for(int j=0;j<5;j++){float b=hd+(float(j)-1.8)*.20*(1.+.35*sin(u));vec2 dv=vec2(cos(b),sin(b));float ln=j==0?.055:.085-.008*abs(float(j)-2.);d=smin(d,cap(p,m+dv*.018,m+dv*ln+dv*.02,.0085,.0055),.010);}
    float fade=pow(1.-k,.75);vec3 h=mix(vec3(1.,.90,.74),hue(.98-k*.62+uT*.02),ss(0.,.22,k));h=mix(h,hue(.62+.05*sin(fi)),uK.y*.75);h=mix(h,mix(uSun,vec3(1.),.35),uK.x*.55*(1.-k));
    float ln=i==0?.0030:.0017;c+=h*thr(d,ln)*fade*(i==0?1.25:.62);
    // the first one has a body: lines that go round it, as on the heads
    if(d<0.){float dp=sat(-d/.05),v=ss(.34,.08,abs(fract((p.x*cos(th+1.2)+p.y*sin(th+1.2))*46.+dp*2.2)-.5)-.16*dp);c=mix(c,c*.35,i==0?.9:.12);c+=h*v*(i==0?.60:.045)*fade*(.25+dp);}
    if(i>0){c+=h*thr(cap(p,m,last,0.,0.),.0016)*fade*.8+h*thr(length(p-e),.004)*fade*.8;}last=m;
    if(i==0){float r=length(p-s);c+=uSun*uK.x*(.012/(r*r+.004));for(int j=0;j<3;j++){float q=fract(uT*.5+float(j)/3.);c+=uSun*uK.x*(thr(r-q*.75,.003)*(1.-q)*.9);}c+=vec3(1.,.9,.8)*.0016/(dot(p-m,p-m)+.002)*(1.-uK.y*.6);}}
  return vec4(c,60.);}
`);

/* ---- a corridor between two cells: neither lamp can see the other ---- */
const prison = place('prison', -1, { trip: .16, echo: .2 }, `
vec4 scene(vec3 ro,vec3 rd,vec2 uv){vec2 p=uv-MID;p=rot(.03*sin(uT*.2))*p;vec3 o_=vec3(uM.x*.18+.05*sin(uT*.31),-.05+uM.y*.1,uT*.10+GO*5.),d=normalize(vec3(p*1.25,1.)),c=vec3(0);float gap=mix(.34,.17,uK.y),open=uK.x;
  vec3 A=mix(vec3(1.,.50,.14),vec3(1.,.10,.10),uK.y),B=mix(vec3(.16,.42,1.),vec3(.95,.06,.16),uK.y);A=mix(A,vec3(1.,.72,.38),open*.6);B=mix(B,vec3(1.,.80,.55),open*.6);
  {float t=(GO-.5)*.85;d.xz=mat2(cos(t),-sin(t),sin(t),cos(t))*d.xz;}float X=.92,zl=o_.z+3.0;float ba=.75+.25*sin(uT*1.7)*sin(uT*.6),bb=.75+.25*sin(uT*1.3+2.)*sin(uT*.8+1.);float te=min(X/max(abs(d.x),1e-3),1.05/max(abs(d.y),1e-3));te=min(te,14.);
  // light that has come through bars, standing in the air
  float n=26.+26.*uQ,st=te/n,t=st*dither();for(int i=0;i<int(n);i++){vec3 q=o_+d*t;for(int s=0;s<2;s++){float g=s==0?-1.:1.;vec3 L=vec3(g*1.75,.10+.05*sin(uT+g),zl);vec3 v=q-L;float k=(g*X-L.x)/(v.x+g*1e-4);float zc=L.z+v.z*k,yc=L.y+v.y*k;
      float sh=ss(.13,.24,abs(fract(zc/gap)-.5)*mix(1.,.8,uK.y));sh=mix(sh,1.,open*.8);sh*=ss(.0,.05,abs(yc-.55))*ss(0.,.05,abs(yc+.55));float r2=dot(v,v);c+=(s==0?A*ba:B*bb)*sh*st/(r2*r2*.55+.10)*.34*(1.-.72*open);}
    t+=st;}
  // the walls of bars themselves
  vec3 h=o_+d*te;float fog=exp(-te*.22);if(abs(h.x)>X-.01){float g=sign(h.x);vec3 L=vec3(g*1.75,.1,zl);float near=1./(1.+.55*dot(h-L,h-L));float e=abs(fract(h.z/gap)-.5)*gap,b=ss(.030,.020,.5*gap-e+.0);float br=ss(.024+.002*te,.016,abs((fract(h.z/gap)-.5)*gap));
      float rim=thr(abs((fract(h.z/gap)-.5)*gap)-.018,.0035+.0016*te);float rl=thr(abs(abs(h.y)-.55)-.020,.004+.002*te);vec3 k=g<0.?A*ba:B*bb;c*=1.-.8*br*(1.-open*.7);c+=k*(rim*1.6+rl*1.3)*near*fog*(1.-.75*open)*1.5;
      // past the bars, the lamp: a coal with a halo
      float tl=(L.x-o_.x)/d.x;vec3 q=o_+d*tl-L;float r=length(q.yz);c+=k*(1.-br)*(.020/(r*r+.012)+1.6*ss(.075,.05,r)*(.5+.6*n2(q.yz*50.+uT)))*exp(-tl*.10);}
  else{vec2 f=h.xz;float near=0.;vec3 k=vec3(0);for(int s=0;s<2;s++){float g=s==0?-1.:1.;vec3 L=vec3(g*1.75,.1,zl);vec3 v=h-L;float kk=(g*X-L.x)/(v.x+g*1e-4),zc=L.z+v.z*kk;float sh=ss(.12,.24,abs(fract(zc/gap)-.5));sh=mix(sh,1.,open*.8);k+=(s==0?A*ba:B*bb)*sh/(dot(v,v)*.8+.3);}
    float wet=.55+.6*n2(f*vec2(9.,3.));c+=k*wet*fog*.62;
    // years, scratched where they walk
    if(h.y<0.){vec2 q=vec2(f.x*9.,f.y*3.);vec2 id=floor(q),e=fract(q)-.5;float on=step(h2(id),mix(mix(.34,.10,open),.95,uK.y));c+=mix(vec3(1.,.8,.6),vec3(1.,.2,.2),uK.y)*on*thr(max(abs(e.x+e.y*.10*(h2(id+3.)-.5)),abs(e.y)-.34),.03+.012*te)*fog*.55;}}
  // the end of the corridor
  float r=length(p);c+=mix(vec3(.10,.10,.24)*.02,vec3(1.,.70,.36)*.030,open)/(r*r+.02);
  // if both talk there is one more row of bars, on your side of them
  if(uK.y>.01){float x=p.x*7.,e=abs(fract(x)-.5),dr=ss(1.2,-1.2,(p.y+1.)-2.4*ss(0.,2.2,uK.z+h1(floor(x))*.8)+.0);float b=ss(.12,.10,.5-e);float drop=step(1.3-3.*ss(h1(floor(x))*.8,h1(floor(x))*.8+1.2,uK.z),p.y);c=mix(c,vec3(.012,.0,.004),b*drop*uK.y);c+=vec3(1.,.12,.14)*thr(.5-e-.11,.010)*drop*uK.y*.8;}
  return vec4(c,60.);}
`);

/* ---- a glass egg with the best of lives in it; step back, and count them ---- */
const machine = place('machine', 1, { trip: .35 }, `
float egg(vec2 q){return length(q*vec2(1.38-.22*q.y,1.))-.42;}
vec4 scene(vec3 ro,vec3 rd,vec2 uv){vec2 p=uv-MID*(1.-.9*uK.x);vec3 c=vec3(0);float out_=uK.y,in_=uK.x,sc=exp(mix(0.,-2.15,out_)+1.35*in_);bool tall=uRes.y>uRes.x;if(tall)sc*=.92;
  int LY=out_>.01?3:1;
  for(int k=LY-1;k>=0;k--){float K=float(k),ds=sc*(1.-.34*K);vec2 q=(p+uM*.02*(1.+K))/ds+K*vec2(.61,.83)+vec2(0.,uT*.02*out_*K);vec2 cell=vec2(1.02,1.42),id=vec2(0);if(out_>.01||k>0){id.y=floor(q.y/cell.y+.5);q.x+=mod(id.y,2.)*cell.x*.5;id.x=floor(q.x/cell.x+.5);q-=id*cell;}
    float self=(k==0&&id==vec2(0))?1.:out_;if(self<.01)continue;float h=h2(id+K*7.),dm=self*(1.-.36*K);q.y+=.012*sin(uT*.8+h*9.);q.x+=.006*sin(q.y*9.+uT+h*5.);
    float e=egg(q),r=length(q),I=ss(.004,-.02,e);if(k<LY-1||LY==1)c*=1.-.86*I*self;
    // inside: everything you would have asked for
    if(I>0.){vec2 g=q*(1.+.9*r*r);vec3 b=klu(g*(1.5-.4*in_)+.05*vec2(sin(uT*.2+h*6.),cos(uT*.17)),.5+.5*sin(uT*.07+h*6.));float fl=0.,a=atan(q.y,q.x);vec3 fc=vec3(0);for(int i=0;i<4;i++){float f=fract(uT*.07+float(i)*.25+h),R=f*.62,pe=6.+2.*float(i);float d=r-R*(.72+.28*abs(cos(a*pe*.5+f*3.+float(i))));fc+=hue(h+f*.8+float(i)*.21)*thr(d,.0045)*sin(f*PI);}
      float alive=mix(1.,.35+.2*sin(uT+h*30.),out_*(1.-step(.5,self*float(id==vec2(0)&&k==0))));vec3 x=(b*.60+fc*1.15)*ss(-.0,-.22,e)*(1.-.35*out_)+fc*.4;c+=x*I*dm*alive*(1.+.7*in_);
      // whoever is dreaming it: a seed of light that keeps time
      float bt=exp(-6.*fract(uT*.95+h));c+=mix(vec3(1.),uSun,.4)*(.0016+.0016*bt)/(r*r+.0014)*I*dm;
      vec2 u=vec2(q.x*13.,q.y*9.-uT*.7);vec2 ui=floor(u),ue=fract(u)-.5;float uh=h2(ui+h);c+=vec3(.6,1.,.95)*step(.80,uh)*thr(length(ue+.2*vec2(sin(uh*40.),0.))-.16*uh,.03)*I*.30*dm;}
    // the glass
    float ax=q.x/.30;vec3 gl=mix(vec3(.35,1.,.90),hue(ax*.12+q.y*.5+uT*.03+h),.45);c+=gl*(thr(e,.0028/max(sc,.25)*.5+.0012)*1.1+thr(e+.028,.0022)*.35+.16*exp(-abs(e+.02)*38.)*I)*dm;c+=vec3(1.)*thr(length((q-vec2(-.13,.22))*vec2(1.6,.55))-.05,.010)*I*.25*dm;
    // what feeds it
    if(q.y>.30)for(int i=0;i<5;i++){float f=float(i)-2.;float x=q.x-f*.032-f*.05*(q.y-.40)-.014*sin(q.y*9.+uT*1.3+f*2.);float pu=pow(.5+.5*sin(q.y*16.+uT*4.+f*2.+h*9.),8.);c+=gl*thr(x,.0022)*(.25+1.6*pu)*step(0.,e)*dm*.7;}}
  c*=1.-.25*out_;return vec4(c,60.);}
`);
export default [river, donkey, room, arm, prison, machine];
