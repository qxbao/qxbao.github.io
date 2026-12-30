// 1883, off the rope: six arguments that nobody can stand inside for long, each of them a place.
// uK: how far the first answer has taken hold, how far the second, seconds since, and which way the subject leans on a wide screen.
import { put } from './relics.js';
import { sheet } from './night.js';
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

/* ---- a river with somebody wading in it, under the same river overhead ---- */
const river = place('river', 1, {}, `
// the river overhead: the same one, told in threads
vec3 above(vec2 uv,float hz){float y=uv.y-hz-.06;if(y<.002)return vec3(0);float t=.30/y,z=t+uT*.55+GO*5.,own=1.-uK.x,drift=own*(3.+uK.y*uT*.35);vec2 q=vec2((uv.x-MID.x)*t*1.35,z);vec3 c=vec3(0);
  q.x+=.9*sin(q.y*.32+drift)+.45*sin(q.y*.83-uT*.2+drift*2.);float w=fbm2(q*vec2(.55,.24)+drift);
  for(int i=0;i<2;i++){float k=float(i),f=q.x*(2.2+k*1.7)+w*(4.2-k)+k*.37+.25*sin(q.y*2.2-uT*1.4+q.x*3.),id=floor(f),h=h1(id+k*31.),e=abs(fract(f)-.5),wd=.028+.010*t;
    float pu=.16+1.5*pow(.5+.5*sin(q.y*(1.1+h)-uT*(1.2+h)+h*40.),7.);c+=mix(hue(.62+.10*h+w*.18),hue(h+uT*.05+k*.4),uK.y)*thr(e,wd)*pu*(1.-.45*k)*ss(0.,.10,y);}
  return c*exp(-t*.055)*(.35+.65*ss(9.,1.,t));}
// the sky over it, which is also what the water has to say
vec3 sky(vec2 u,float hz){vec2 s=vec2(MID.x+.02,hz+mix(.20,-.015,GO));float y=max(u.y-hz,0.),r=length(u-s),R=.105;vec3 low=mix(vec3(1.,.42,.12),vec3(1.,.16,.14),GO),gold=mix(vec3(1.,.74,.36),vec3(1.,.36,.13),GO);low=mix(low,hue(uT*.04+u.x*.4),uK.y*.7);gold=mix(gold,hue(uT*.05+u.y*2.),uK.y*.6);
  vec3 c=mix(low*.34,vec3(.030,.022,.10),ss(-.02,.34,y))+low*.16*exp(-y*9.)*exp(-abs(u.x-s.x)*1.1);c+=gold*(.0065/(r*r+.012)+.30*exp(-r*5.));
  vec2 q=vec2(u.x*1.5+uT*.008,y*7.);float n=fbm2(q+vec2(0.,1.3*fbm2(q*.7+4.))),cl=ss(.44,.74,n)*ss(.02,.10,y)*ss(.62,.16,y);c=mix(c,c*.30+gold*.10,cl*.8);c+=gold*pow(1.-abs(n*2.-1.),9.)*.55*exp(-r*2.2)*ss(.02,.08,y);
  float d=ss(R,R-.004,r);c=mix(c,gold*(1.25+.9*ss(R,0.,r))*(.86+.14*n2(u*26.+uT*.1)),d*(1.-.55*cl));
  float hill=.018+.040*fbm2(vec2(u.x*3.2+7.,1.))+.010*n2(vec2(u.x*46.,3.))*n2(vec2(u.x*9.,5.));c=mix(c,vec3(.018,.010,.030)+low*.03,ss(.0015,-.0015,y-hill));return c;}
float wave(vec2 q){return fbm2(q*vec2(1.6,.62)+vec2(0.,uT*.22))+.42*fbm2(q*vec2(4.1,1.7)+vec2(uT*.10,uT*.42)+2.)+.10*n2(q*vec2(17.,7.)+vec2(0.,uT*1.7));}
vec4 scene(vec3 ro,vec3 rd,vec2 uv){bool up=uRes.y>uRes.x;float hz=up?.46:.07;uv.x+=.006*sin(uT*.4);uv+=uM*.02;vec3 c;
  if(uv.y>hz){c=sky(uv,hz);c+=above(uv,hz)*mix(.42,.95,uK.x);return vec4(c,60.);}
  float y=hz-uv.y+.0015,t=.30/y;vec2 q=vec2((uv.x-MID.x)*t*1.35,t+uT*.35+GO*4.);float e=.020+.010*t,h=wave(q);vec2 g=vec2(wave(q+vec2(e,0.))-h,wave(q+vec2(0.,e))-h)/e;
  // round whoever is in it the water opens, and closes again behind
  float fy=hz-(up?.115:.135),ft=.30/(hz-fy);for(int i=0;i<2;i++){float k=float(i),f=fract(uT*.020+GO*.62+.5*k),X=MID.x+mix(-.40,.40,f)*(up?.62:1.);vec2 d=vec2(uv.x-X,(uv.y-fy)*3.1);float r=length(d),on=ss(0.,.10,f)*ss(1.,.90,f)*(k>.5?.5*(1.-uK.y):1.);
    float w=sin(r*150.-uT*6.)*exp(-r*11.)*on;g+=normalize(d+1e-4)*w*.75;float tail=exp(-abs(d.y+.10*d.x)*34.)*ss(.0,-.05,d.x)*exp(d.x*6.);g.x+=tail*sin(d.y*160.+uT*5.)*.6*on;}
  float am=.055/(1.+t*.22);vec2 m=vec2(uv.x+g.x*am*1.1,hz+y*.86+.010+abs(g.y)*am*1.5);vec3 rf=sky(m,hz);float fr=mix(1.,.46,ss(.02,.50,y));c=rf*fr+above(m,hz)*mix(.16,.75,uK.x);
  // the body of the water, green where the light goes through a crest
  c+=mix(vec3(.0,.055,.075),vec3(.02,.20,.20),ss(.55,1.05,h))*(.35+.65*ss(0.,.3,y));float cr=ss(.10,.9,g.y)*ss(.60,.95,h);c+=mix(vec3(1.,.58,.26),hue(uT*.05+h),uK.y*.8)*cr*.55*exp(-abs(uv.x-MID.x)*2.4);
  // what it carries: threads of the same colours, bent by the same waves
  {vec2 z=q;z.x+=.9*sin(z.y*.32)+.45*sin(z.y*.83-uT*.2)+g.x*.10;float w=fbm2(z*vec2(.55,.24)),f=z.x*2.4+w*4.2,id=floor(f),j=h1(id),pu=.05+1.5*pow(.5+.5*sin(z.y*(1.1+j)-uT*(1.2+j)+j*40.),9.);c+=mix(hue(.72+.10*j+w*.18),hue(j+uT*.05),uK.y)*thr(abs(fract(f)-.5),.026+.010*t)*pu*.8*exp(-t*.10);}
  // a glitter that is never in the same place twice
  {vec2 z=q*vec2(26.,15.);vec2 i=floor(z);float k=h2(i+floor(uT*3.+h2(i)*9.));c+=vec3(1.,.84,.6)*step(.965,k)*ss(.5,.1,length(fract(z)-.5))*ss(.7,2.4,t)*exp(-abs(uv.x-MID.x)*4.5)*1.8*ss(.01,.08,y);}
  return vec4(c,60.);}
`, { folk: ['walk'], dust: { a: 21, firm: 1, n: 1, size: .6, gain: 5 } });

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

/* ---- a room whose far wall opens on the same room. The walls are covered with real Chinese (img/b/hanzi.webp): eight questions and answers, which whoever is inside can copy and cannot read ---- */
const room = place('room', -1, { trip: .2, echo: .15 }, `
uniform sampler2D uZi;
// how far from the nearest stroke, in widths of a character; q: 0 to 1 inside it, from its lower left corner
float zi(vec2 q,float col,float line){vec2 e=clamp(q,.02,.98);return (128./255.-texture(uZi,(vec2(mod(col,8.),mod(line,8.))+vec2(e.x,1.-e.y))/8.).r)*.398;}
vec4 scene(vec3 ro,vec3 rd,vec2 uv){vec2 p=uv-MID;p=rot(.05*sin(uT*.13)+.25*uK.x*sin(uT*.3))*p;const float L=2.3,sc=.40;float zs=L/(1.-sc),f=fract(uT*.055+GO*1.7),d=(zs-.15)*pow(sc,f);
  vec3 o_=vec3(uM*.12,zs-d),dr=normalize(vec3(p*1.15-uM*.03,1.)),c=vec3(0);float dim=1.,lvl=0.,z0=0.,wide=1.45;
  if(o_.z>L){o_=(o_-vec3(0.,0.,L))/sc;lvl=1.;}
  float cyc=floor(uT*.055+GO*1.7);
  for(int k=0;k<6;k++){vec3 B=vec3(wide,1.,L);vec3 t3=vec3((dr.x>0.?B.x-o_.x:-B.x-o_.x)/dr.x,(dr.y>0.?B.y-o_.y:-B.y-o_.y)/dr.y,(B.z-o_.z)/dr.z);float t=min(t3.x,min(t3.y,t3.z));vec3 h=o_+dr*t;z0+=t*pow(sc,lvl);
    bool back=t==t3.z,side=t==t3.x;if(back&&max(abs(h.x)/wide,abs(h.y))<sc){// through the opening
      o_=vec3(h.xy/sc,0.);dim*=.93;lvl+=1.;continue;}
    float n=lvl+cyc,D=length(h-vec3(0.,0.,L));vec2 w=back?h.xy*vec2(1.,1.)+7.:side?vec2(-sign(h.x)*h.z,h.y)+vec2(0.,h.x*3.):vec2(h.z,h.x*sign(h.y))+vec2(0.,h.y*5.);
    float row=side||back?floor(w.y*5.5):floor(w.y*5.5);vec2 g=vec2(w.x*5.5+uT*(.25+.6*h1(row+n))*(h1(row*3.)<.5?-1.:1.)*(back?.4:1.),w.y*5.5);vec2 id=vec2(floor(g.x),row),e=fract(g);
    float ch=h2(id+n*13.),fl=floor(uT*(.35+ch)+ch*9.);float dd=zi((e-.5)*1.06+.5,id.x,row*3.+n),wv=pow(.5+.5*sin(D*2.6-uT*2.4+lvl*2.),5.);
    vec3 q=side?(h.x<0.?vec3(1.,.55,.20):vec3(.25,.72,1.)):back?vec3(.95,.85,.70):vec3(.42,.36,.85);q=mix(q,hue(D*.16-uT*.09+lvl*.17)*1.5,uK.x*.95);q=mix(q,vec3(.34,.40,.50),uK.y*.9);
    float on=(.35+.65*ss(.30,.60,n2(vec2(id.x*.16,row*1.7+n))))*(.30+1.0*wv*(1.-.8*uK.y)+.9*step(.965,h2(id+fl+uT*.0))*(1.-uK.y));
    c+=q*(ss(.012+.008*t,-.012-.004*t,dd)*on*1.25+.07*ss(.20,.0,dd)*on)*ss(.05,.7,t)*dim*exp(-t*.16)*(side||back?1.:.5);
    // the edges of the room, and the frame of the opening
    vec3 a=abs(h)/B;float ed=side?min(1.-a.y,abs(h.z)/L):back?min(1.-a.x,1.-a.y):min(1.-a.x,abs(h.z)/L);c+=q*thr(ed,.006+.003*t)*.30*dim;if(back)c+=mix(vec3(1.,.8,.5),q,.4)*thr(max(abs(h.x)/wide,abs(h.y))-sc,.007+.003*t)*1.5*dim*ss(.05,.8,t);break;}
  // slips of paper: a question goes in, an answer comes out
  float zc=zs-d;for(int i=0;i<6;i++){float k=float(i),in_=mod(k,2.),a=fract(uT*.060+k/6.),v=in_>.5?a:1.-a,n=floor(uT*.060+k/6.),D=d*exp(-(.10+v*3.4));if(d-D<.02)continue;vec3 e=vec3(uM*.12,0.)+dr*((d-D)/dr.z);float an=k*2.4+n*1.9;vec2 q=(e.xy/D-.17*vec2(cos(an)*1.35,sin(an)))/.105;q=rot(.35*sin(uT*.5+k*2.)+.2*(k-2.5)/2.5)*q;q.x/=.80+.20*sin(uT*.7+k*3.);q.y+=.10*sin(q.x*2.+uT*1.3+k);
    vec2 b=abs(q)-vec2(1.70,.56);float m=max(b.x,b.y),lit=ss(3.4,2.6,v*3.4)*ss(.0,.10,v)*(1.-.75*uK.y);if(m>.5)continue;float px=.004/(D/max(d-D,.05)*.105);vec2 g=vec2(q.x*2.5+4.,q.y*2.5+.5);
    vec3 pa=(in_>.5?vec3(.62,.86,1.):vec3(1.,.80,.50))*(.62+.30*n2(q*3.+k)+.14*q.y)*mix(vec3(1.),hue(k*.17+uT*.1)*1.6,uK.x*.6);float w=ss(px*2.5,-px*2.5,(abs(q.y)<.22&&abs(q.x)<1.6)?zi(fract(g),floor(g.x),k+n*3.)*1.:1.);pa*=1.-.92*w;c=mix(c,pa*.82,ss(px,-px,m)*lit);c+=pa*exp(-max(m,0.)*9.)*.10*lit;}
  float r=length(p-uM*.02);c+=(uSun*uK.x*(.014/(r*r+.004))*(.8+.2*sin(uT*3.))+vec3(1.,.8,.55)*.0022/(r*r+.003)*(1.-uK.y));c*=1.-uK.y*.95*ss(.20,.02,r);if(uK.w!=0.)c*=1.-.62*ss(.02,.16,uv.x)*ss(1.05,.85,uv.x);
  return vec4(c,60.);}
`, { load: sheet('hanzi') });

/* ---- an arm going up, as a plate that was left open too long ---- */
const arm = place('arm', 1, { echo: .10, trip: .25 }, `
float cap(vec2 p,vec2 a,vec2 b,float ra,float rb){vec2 q=p-a,d=b-a;float h=sat(dot(q,d)/(dot(d,d)+1e-5));return length(q-d*h)-mix(ra,rb,h);}
float up_(float u){float s=.5-.5*cos(u);return -1.35+2.95*s;}
vec4 scene(vec3 ro,vec3 rd,vec2 uv){vec2 p=uv-MID;bool tall=uRes.y>uRes.x;p/=tall?.86:.74;vec3 c=vec3(0);int N=int(12.+14.*uQ);vec2 last=vec2(0);
  // the black wall Marey stood his people against, ruled for measuring
  // the clock from Libet's room: a spot goes round it, and one is asked where it was when one decided
  {vec2 s=vec2(tall?-.25:-.20,tall?-.24:-.12),q=p-s;float r=length(q),a=atan(q.x,q.y)/6.28318+.5,R=.90,m=a*60.,e=abs(fract(m)-.5),five=step(abs(mod(floor(m)+.5,5.)-2.5),.6),L=five>.5?.075:.035;vec3 k=mix(vec3(.30,.44,1.),vec3(1.,.74,.42),five);
    float tick=ss(five>.5?.16:.09,.02,abs(e-.0))*ss(R-.002,R+.004,r)*ss(R+L,R+L-.006,r);c+=k*tick*(five>.5?.9:.45);c+=vec3(.30,.44,1.)*(thr(r-R,.0024)*.55+thr(r-R-.10,.0020)*.35+exp(-abs(r-R-.05)*20.)*.05);
    float w=uT*1.02;vec2 b=vec2(sin(w),cos(w))*(R+.05);float db=dot(q-b,q-b),be=fract(.5-a+.5+w/6.28318);c+=vec3(1.,.36,.10)*(.0011/(db+.0004)+.0036/(db+.02));c+=vec3(1.,.30,.08)*exp(-fract(w/6.28318+.5-a)*7.)*exp(-abs(r-R-.05)*46.)*.75;
    c+=mix(vec3(.05,.06,.20),vec3(.12,.04,.16),ss(-.8,.8,q.x))*(.55+.45*fbm2(q*2.4+uT*.03))*ss(R,R-.5,r)*.75;}
  {vec2 g=uv*22.;vec2 e=abs(fract(g)-.5);float r=length(p);c+=vec3(.22,.34,.75)*(thr(length(e),.05)*.5+(thr(e.x,.012)+thr(e.y,.012))*.05)*ss(1.1,.1,r)*(.4+.8*pow(.5+.5*sin(r*9.-uT*1.4),6.));}
  for(int i=0;i<N;i++){float k=float(i)/float(N),fi=float(i)*26./float(N);float u=1.9+(GO-.5)*3.3+.55*sin(uT*.36)-fi*.118*(1.-.45*uK.x)*(1.+.35*uK.y),th=up_(u);vec2 s=vec2(tall?-.25:-.20,tall?-.24:-.12);
    s+=uK.y*(vec2(.030*fi,.012*fi)*sin(uT*.21)+.10*vec2(n2(vec2(fi*.7,uT*.12))-.5,n2(vec2(fi*.7+9.,uT*.12))-.5)*sqrt(fi));
    float fo=th+.62*sin(u-.7)+.12,hd=fo+.45*sin(u-1.4);vec2 e=s+.30*vec2(cos(th),sin(th)),w=e+.27*vec2(cos(fo),sin(fo)),m=w+.07*vec2(cos(hd),sin(hd));
    float d=cap(p,s,e,.060,.040);d=smin(d,cap(p,e,w,.040,.024),.03);d=smin(d,cap(p,w,m,.024,.030),.02);
    for(int j=0;j<5;j++){float b=hd+(float(j)-1.8)*.20*(1.+.35*sin(u));vec2 dv=vec2(cos(b),sin(b));float ln=j==0?.055:.085-.008*abs(float(j)-2.);d=smin(d,cap(p,m+dv*.018,m+dv*ln+dv*.02,.0085,.0055),.010);}
    float fade=pow(1.-k,.75);vec3 h=mix(vec3(1.,.90,.74),hue(.98-k*.62+uT*.02),ss(0.,.22,k));h=mix(h,hue(.62+.05*sin(fi)),uK.y*.75);h=mix(h,mix(uSun,vec3(1.),.35),uK.x*.55*(1.-k));
    float ln=i==0?.0030:.0017;c+=h*thr(d,ln)*fade*(i==0?1.25:.62);
    // the first one has a body: lines that go round it, as on the heads
    if(d<0.&&i>0)c+=h*.050*fade*(.4+.6*ss(-.03,0.,d));if(i==0&&d<0.){float b=sat(-d/.036),z=sqrt(1.-(1.-b)*(1.-b));vec3 sk=mix(vec3(.16,.10,.34),vec3(1.,.80,.60),pow(z,2.2))*(.22+.75*z);c=mix(c,sk+vec3(.35,.55,1.)*pow(1.-z,3.)*.8,.92*ss(0.,-.004,d));}if(d<0.){float dp=sat(-d/.05),v=ss(.34,.08,abs(fract((p.x*cos(th+1.2)+p.y*sin(th+1.2))*46.+dp*2.2)-.5)-.16*dp);c=mix(c,c*.35,i==0?.0:.12);c+=h*v*(i==0?.60:.045)*fade*(.25+dp);}
    if(i>0){c+=h*thr(cap(p,m,last,0.,0.),.0016)*fade*.8+h*thr(length(p-e),.004)*fade*.8;}last=m;
    if(i==0){float r=length(p-s);c+=uSun*uK.x*(.012/(r*r+.004));for(int j=0;j<3;j++){float q=fract(uT*.5+float(j)/3.);c+=uSun*uK.x*(thr(r-q*.75,.003)*(1.-q)*.9);}c+=vec3(1.,.9,.8)*.0016/(dot(p-m,p-m)+.002)*(1.-uK.y*.6);}}
  return vec4(c,60.);}
`, { // it is somebody's arm. They look at it as if they, too, had to wait and see
  cast(p, s) { const k = s.picks?.arm || [0, 0, 0], g = Math.min(1, Math.max(0, (p - .32) / .42)), u = -.5 * Math.cos(1.9 + (g - .5) * 3.3 + .55 * Math.sin(s.t * .36)); return [put(s, null, s.tall ? -.31 : .055, s.tall ? .38 : .085, s.tall ? .30 : .40, { id: 'libet', here: .96 - .4 * k[1], turn: [.55 + .1 * Math.sin(s.t * .3), -.30 * u, 0], blink: Math.max(0, Math.sin(s.t * .8)) ** 40, eyes: .4 + .8 * k[0], gain: .85, seed: 5 })]; } });

/* ---- two cells and one wall, cut open. Neither can see the other; both can hear somebody knocking ---- */
const prison = place('prison', -1, { trip: .12, echo: .14 }, `
uniform sampler2D uZi;
// somebody walking, cut out of a real walk (img/b/shade.webp). z: from the feet up, in heights; k: which moment of the step
float man(vec2 z,float k){k=fract(k)*8.;float i=floor(k);vec2 u=vec2(clamp(.5+z.x*1.844,.02,.98),1.-clamp(.039+z.y*.922,.005,.995));float a=texture(uZi,vec2((i+u.x)/8.,u.y)).r,b=texture(uZi,vec2((mod(i+1.,8.)+u.x)/8.,u.y)).r;return (128./255.-mix(a,b,k-i))*.1286+max(abs(z.x)-.26,0.)+max(max(-z.y-.03,z.y-1.03),0.);}
#define CX (uRes.y>uRes.x?.225:.222)
// one cell. q from the middle of its open side, g: which one, on: how bright its lamp is
vec3 cell(vec2 q,float g,vec3 L,float on,vec2 g2){vec3 B=vec3(CX-.018,.335,.62);vec3 o_=vec3(-g*.16,.02,-1.15)+vec3(uM*.05,0.),d=normalize(vec3(q,0.)-o_);float t0=-o_.z/d.z;vec3 a=o_+d*t0;
  vec3 t3=vec3(((d.x>0.?B.x:-B.x)-a.x)/d.x,((d.y>0.?B.y:-B.y)-a.y)/d.y,(B.z-a.z)/d.z);float t=min(t3.x,min(t3.y,t3.z));vec3 h=a+d*t;bool bk=t==t3.z,sd=!bk&&t==t3.x;vec3 n=bk?vec3(0.,0.,-1.):sd?vec3(-sign(d.x),0.,0.):vec3(0.,-sign(d.y),0.);
  vec3 lp=vec3(.030*sin(uT*1.1+g*2.),.235,.30),v=lp-h;float r2=dot(v,v),nl=sat(dot(n,v)/sqrt(r2));
  // plaster over stone, and what they have scratched in it
  vec2 w=bk?h.xy:sd?h.zy:h.xz;w+=g*3.;vec2 b=vec2(w.x*9.,w.y*15.);b.x+=.5*mod(floor(b.y),2.);vec2 e=abs(fract(b)-.5);float mor=max(ss(.40,.49,e.x),ss(.36,.48,e.y)),st=fbm2(w*13.),rough=.34+.95*st*st+.30*thr(abs(fract(st*7.+w.y*3.)-.5),.07)-.10*mor*st;
  float k=nl/(r2*9.+.12)*1.15+.05;vec3 c=L*rough*k*on;
  if(bk){vec2 u=h.xy-vec2(0.,.165);float wn=max(abs(u.x)-.034,abs(u.y)-.070),in_=ss(.002,-.002,wn),bar=ss(.007,.004,abs(fract(u.x*28.)-.5)/28.);c=mix(c,mix(vec3(.10,.16,.42),vec3(.42,.52,.95),ss(-.05,.06,u.y))*(1.-bar)*.8*(.6+.4*n2(u*20.+uT*.05)),in_);c+=vec3(.30,.42,1.)*exp(-max(wn,0.)*26.)*.16*(1.-in_);
    // the others: only somebody going up and down
    if(g2.x<8.){float sp=.035+.03*g2.y,T=uT*sp+g2.y*9.,tr=abs(fract(T)*2.-1.),dr=fract(T)<.5?-1.:1.;vec2 z=vec2((h.x-(tr-.5)*.22)*-dr,h.y+.335)/.40;float m=man(z,uT*.36+g2.y*5.);c*=1.-.93*ss(.012,-.006,m);}}
  // five and five and five: the days
  if(sd){vec2 z=vec2(h.z*22.,h.y*11.+2.);vec2 i=floor(z),f=fract(z);float s=h2(i+g*7.),dn=step(s,mix(.50,.95,uK.y))*step(-3.,i.y)*step(i.y,2.);float x=abs(fract(f.x*5.)-.5);c+=L*dn*(thr(x,.10)*step(f.x,.8)*step(.15,f.y)*step(f.y,.85)+thr(f.x*.75+.12-f.y,.05))*.32*on*exp(-r2*3.);}
  // moonlight from the window with the shadow of its bars, lying on the floor
  if(!bk&&!sd&&h.y<0.){float s=(B.z-h.z);vec2 u=vec2(h.x-g*.10*s,s-.20);float m=ss(.075,.055,abs(u.x))*ss(.19,.16,abs(u.y)),bar=ss(.25,.40,abs(fract(u.x*28.)-.5));c+=vec3(.30,.42,1.)*m*(.35+.65*bar)*.75*(1.-.6*uK.x);}
  // the air, and the lamp in it
  {vec3 z=lp-a;float s=dot(z,d),pd=length(z-d*s);if(s<t){c+=L*on*(.0010/(pd*pd+.00045)+.0085/(pd*pd+.05));}float cn=0.;for(int i=0;i<5;i++){vec3 p_=a+d*t*(float(i)+dither())/5.-lp;float y=-p_.y;cn+=ss(.04+.75*y,.0,length(p_.xz))*step(0.,y)/(1.+16.*y*y);}c+=L*on*cn*.048;
    float wx=lp.x*(1.-ss(.235,.335,a.y+d.y*s));vec3 y=a+d*s;c+=L*thr(abs(y.x-wx*.6),.0022)*step(.235,y.y)*.35*on;}
  return c;}
vec4 scene(vec3 ro,vec3 rd,vec2 uv){vec2 p=uv-MID+vec2(-.06*uK.w,0.);float open=uK.x,both=uK.y,W=CX;vec3 c=vec3(0),A=mix(vec3(1.,.55,.18),vec3(1.,.12,.08),both),B=mix(vec3(.26,.50,1.),vec3(1.,.08,.14),both);A=mix(A,vec3(1.,.76,.44),open*.7);B=mix(B,vec3(1.,.80,.52),open*.8);
  // one is asked, then the other. Round them, in every direction, the same cell again
  float la=mix(1.,.34,ss(.34,.62,GO))*(.93+.07*sin(uT*17.)*step(.93,n2(vec2(uT*1.3,1.)))),lb=mix(.34,1.,ss(.38,.66,GO))*(.94+.06*sin(uT*13.));la=mix(la,1.,max(open,both));lb=mix(lb,1.,max(open,both));
  float ix=floor(p.x/(2.*W)),iy=floor(p.y/.76+.5);bool me=iy==0.&&(ix==0.||ix==-1.);float g=mod(ix,2.)==0.?1.:-1.;vec2 q=vec2(p.x-(ix+.5)*2.*W,p.y-iy*.76);float bx=max(abs(q.x)-(W-.018),abs(q.y)-.335),in_=ss(.0015,-.0015,bx),hh=h2(vec2(ix*3.1,iy*7.7)+5.);vec3 L=g<0.?A:B;float on=g<0.?la:lb;
  if(!me){float nt=ss(.35,.55,n2(vec2(uT*.09+hh*40.,hh*9.)));on=(.30+1.15*nt*hh)*(1.-.5*max(open,both));L=mix(L,mix(vec3(1.,.62,.28),vec3(.35,.52,1.),step(.62,hh)),.7);}
  // the stone all this is cut out of
  {float st=fbm2(p*7.+3.),l2=n2(p*vec2(42.,60.));vec3 z=vec3(.060,.056,.090)*(.35+st*.9+.25*l2)*exp(-max(bx,0.)*3.2);z+=L*on*exp(-max(bx,0.)*30.)*.30*(.5+st);float ld=abs(q.y+.352)-.006;z+=mix(L,vec3(1.),.3)*on*thr(ld,.004)*.18;c=z;}
  if(bx<.004)c=mix(c,cell(q,g,L,on,me?vec2(9.,0.):vec2(1.,hh)),in_);c+=L*on*thr(bx,.0016)*.22;if(!me)c*=exp(-length(vec2(max(abs(p.x)-2.*W,0.),iy*.62))*.55)*.80;
  // a knock goes through the wall, and is heard on the other side
  {float s=floor(uT*.42),f=fract(uT*.42),who_=GO<.5?-1.:1.;for(int i=0;i<3;i++){float a=f-float(i)*.10;if(a>0.){vec2 k=vec2(p.x,p.y+.10+.05*(h1(s)-.5));float r=length(k*vec2(1.,.8));c+=mix(who_<0.?A:B,vec3(1.),.35)*thr(r-a*.62,.0032)*exp(-a*4.2)*ss(-.02,.05,-who_*p.x+.02+a*.3)*(1.-both)*1.1;}}}
  // silence, kept by both, lets a door into the wall
  if(open>.01){float h=max(abs(p.x)-.055*open,abs(p.y+.12)-.215);c=mix(c,vec3(1.,.82,.55)*(.55+.6*exp(-abs(p.x)*20.)),ss(.004,-.004,h)*open);c+=vec3(1.,.78,.46)*exp(-max(h,0.)*9.)*.42*open;}
  // if both talk, bars come down in front of both
  if(both>.01){float x=p.x*17.,i=floor(x),e=(fract(x)-.5)/17.,dn=.38-1.0*ss(h1(i)*.7,h1(i)*.7+1.1,uK.z);float b=step(dn,p.y)*step(abs(p.x),2.*W+.01)*step(abs(p.y),.345),z=sqrt(max(1.-pow(e/.0085,2.),0.));c=mix(c,vec3(.05,.012,.016)+vec3(1.,.22,.16)*pow(z,5.)*.35+vec3(1.,.5,.4)*pow(sat(z-.55-e*40.),2.),ss(.0088,.0078,abs(e))*b*both);}
  if(uK.w!=0.)c*=1.-.80*ss(-.02,.10,uv.x)*ss(1.10,.92,uv.x);
  return vec4(c,60.);}
`, { load: sheet('shade'), // the two of them. Each looks at the wall the other is behind
  cast(p, s) { const k = s.picks?.prison || [0, 0, 0], t = s.t, g = Math.min(1, Math.max(0, (p - .32) / .42)), W = s.tall ? .225 : .222, X = s.tall ? 0 : -.40, Y = (s.tall ? .44 : 0) - .115, a = 1 - S(.34, .62, g), all = Math.max(k[0], k[1]);
    return [['hobbes', -1, a], ['hume', 1, 1 - a]].map(([id, d, on], i) => put(s, null, X + d * W * (1.02 - .10 * k[0]), Y, .40, { id, here: .97 - .35 * k[1], gain: .45 + .55 * Math.max(on, all), turn: [-d * (.42 + .22 * k[0] - .85 * k[1]) + .07 * Math.sin(t * .37 + i * 2), .06 + .10 * (1 - on) + .02 * Math.sin(t * .5 + i)], say: on > .6 && all < .3 ? Math.max(0, Math.sin(t * 5.1) * Math.sin(t * 1.3)) * .7 : 0, blink: Math.max(0, Math.sin(t * .8 + i * 1.7)) ** 40, eyes: .35 + .5 * on, seed: 3 + i * 4 })); } });

/* ---- a glass egg with the best of lives in it; step back, and count them ---- */
const machine = place('machine', 1, { trip: .26 }, `
uniform sampler2D uZi;
// somebody walking, cut out of a real walk (img/b/shade.webp). z: from the feet up, in heights; k: which moment of the step
float man(vec2 z,float k){k=fract(k)*8.;float i=floor(k);vec2 u=vec2(clamp(.5+z.x*1.844,.02,.98),1.-clamp(.039+z.y*.922,.005,.995));float a=texture(uZi,vec2((i+u.x)/8.,u.y)).r,b=texture(uZi,vec2((mod(i+1.,8.)+u.x)/8.,u.y)).r;return (128./255.-mix(a,b,k-i))*.1286+max(abs(z.x)-.26,0.)+max(max(-z.y-.03,z.y-1.03),0.);}
float egg(vec2 q){return length(q*vec2(1.38-.22*q.y,1.))-.42;}
vec4 scene(vec3 ro,vec3 rd,vec2 uv){vec2 p=uv-MID*(1.-.9*uK.x);vec3 c=vec3(0);float out_=uK.y,in_=uK.x,sc=exp(mix(0.,-2.15,out_)+1.35*in_);bool tall=uRes.y>uRes.x;if(tall)sc*=.92;
  // a hall of them: row behind row, each with somebody in it, as far as the light goes
  if(out_<.99&&in_<.99){vec3 hl=vec3(0);vec2 v=(p+uM*.02)/sc-vec2(tall?0.:-.10,.10);for(int i=7;i>=1;i--){float f=float(i),z=1.+.62*f,fog=exp(-f*.30);vec2 q=v*z+vec2(mod(f,2.)*.62+.0,-.10);float n=floor(q.x/1.24+.5);q.x-=n*1.24;float h=h2(vec2(n,f)*3.7),e=egg(q),I=ss(.006*z,-.006*z,e);vec3 k=mix(vec3(.20,.85,.80),hue(h*.7+.45),.45);
      float y=-.46-q.y;if(y>0.)hl=mix(hl,vec3(.006,.012,.016),.35)+k*exp(-abs(q.x)*3.6-y*3.2)*.20*fog*(.6+.4*n2(vec2(q.x*30.,y*6.+h*9.)));
      float hd=man((q+vec2(.008*sin(uT*.5+h*9.),.335+.012*sin(uT*.7+h*20.)))*vec2(h>.5?1.:-1.,1.)/.66,floor(h*8.)/8.)*.66,br=.6+.4*sin(uT*.9+h*40.);vec3 in2=k*(.10+.62*exp(-length(q-vec2(0.,.02))*3.4)*br);in2+=klu(q*1.6+h*5.,.5+.5*sin(uT*.07+h*6.))*.10;in2*=1.-.90*ss(.010,-.010,hd);in2+=k*pow(sat(1.+e/.10),3.)*.55+vec3(1.)*thr(length((q-vec2(-.15,.20))*vec2(2.2,.6))-.04,.012)*.22;
      hl=mix(hl,in2*fog,I);hl+=k*exp(-max(e,0.)*14.)*(1.-I)*.05*fog;for(int j=0;j<3;j++){float x=q.x-(float(j)-1.)*.05*(1.+(q.y-.4)*.8)-.012*sin(q.y*7.+h*9.);hl+=k*thr(x,.004)*step(.40,q.y)*(.18+.9*pow(.5+.5*sin(q.y*11.+uT*3.+h*20.),10.))*fog*.6;}}
    c+=hl*(1.-out_)*(1.-in_)*.95;}
  int LY=out_>.01?3:1;
  for(int k=LY-1;k>=0;k--){float K=float(k),ds=sc*(1.-.34*K);vec2 q=(p+uM*.02*(1.+K))/ds+K*vec2(.61,.83)+vec2(0.,uT*.02*out_*K);vec2 cell=vec2(1.02,1.42),id=vec2(0);if(out_>.01||k>0){id.y=floor(q.y/cell.y+.5);q.x+=mod(id.y,2.)*cell.x*.5;id.x=floor(q.x/cell.x+.5);q-=id*cell;}
    float self=(k==0&&id==vec2(0))?1.:max(out_,k>0?.0:0.);if(self<.01)continue;float h=h2(id+K*7.),dm=self*(1.-.36*K);q.y+=.012*sin(uT*.8+h*9.);q.x+=.006*sin(q.y*9.+uT+h*5.);
    float e=egg(q),r=length(q),I=ss(.004,-.02,e);if(k<LY-1||LY==1)c*=1.-.86*I*self;
    // inside: everything you would have asked for
    if(I>0.){vec2 g=q*(1.+.9*r*r);vec3 b=klu(g*(1.5-.4*in_)+.05*vec2(sin(uT*.2+h*6.),cos(uT*.17)),.5+.5*sin(uT*.07+h*6.));float fl=0.,a=atan(q.y,q.x);vec3 fc=vec3(0);for(int i=0;i<4;i++){float f=fract(uT*.07+float(i)*.25+h),R=f*.62,pe=6.+2.*float(i);float d=r-R*(.72+.28*abs(cos(a*pe*.5+f*3.+float(i))));fc+=hue(h+f*.8+float(i)*.21)*thr(d,.0045)*sin(f*PI);}
      float alive=mix(1.,.35+.2*sin(uT+h*30.),out_*(1.-step(.5,self*float(id==vec2(0)&&k==0))));float hd=ss(.10,.24,length((q-vec2(0.,.02))*vec2(1.25,1.)));float calm=(1.-out_)*(1.-in_);vec3 x=(b*mix(.60,1.05,calm)+fc*mix(1.15,.16,calm))*ss(-.0,-.22,e)*(1.-.35*out_)+fc*.4*(1.-calm)+calm*(vec3(.02,.10,.11)*(1.2-q.y*1.6)+vec3(.35,1.,.92)*pow(sat(1.+e/.13),3.)*.38);c+=x*I*dm*alive*(1.+.7*in_)*mix(1.,.16+.84*hd,(1.-out_)*(1.-in_)*self);
      // whoever is dreaming it: a seed of light that keeps time
      float bt=exp(-6.*fract(uT*.95+h));c+=mix(vec3(1.),uSun,.4)*(.0016+.0016*bt)/(r*r+.0014)*I*dm*mix(.25,1.,max(out_,in_));
      vec2 u=vec2(q.x*13.,q.y*9.-uT*.7);vec2 ui=floor(u),ue=fract(u)-.5;float uh=h2(ui+h);c+=vec3(.6,1.,.95)*step(.80,uh)*thr(length(ue+.2*vec2(sin(uh*40.),0.))-.16*uh,.03)*I*.30*dm;}
    // the glass
    float ax=q.x/.30;vec3 gl=mix(vec3(.35,1.,.90),hue(ax*.12+q.y*.5+uT*.03+h),.45);c+=gl*(thr(e,.0028/max(sc,.25)*.5+.0012)*mix(1.1,.35,(1.-out_)*(1.-in_))+thr(e+.028,.0022)*.20+.16*exp(-abs(e+.02)*38.)*I)*dm;c+=vec3(1.)*thr(length((q-vec2(-.13,.22))*vec2(1.6,.55))-.05,.010)*I*.25*dm;
    // light on the curve of it, and the ring it stands in
    c+=mix(gl,vec3(1.,.95,.9),.5)*(ss(.0,-.05,e)*ss(-.13,-.05,e)*ss(.1,.9,dot(normalize(q+1e-4),normalize(vec2(-.7,.75))))*.42+exp(-max(e,0.)*13.)*(1.-I)*.10)*dm*(1.-.6*out_);
    if(k==0&&out_<.99){vec2 b=q-vec2(0.,-.455);for(int i=0;i<4;i++){float f=float(i),a=length(b*vec2(1.,3.6))-(.12+f*.075);c+=mix(vec3(.2,.9,.9),hue(.7+f*.12),f*.3)*thr(a,.004)*(.20-.04*f)*(.55+.45*sin(uT*1.6-f*1.5))*(1.-out_)*ss(.02,-.01,b.y-.02*f)*(1.-I);}{float cu=max(abs(b.y-.006)-.052,abs(b.x)-.15+.5*(b.y-.03)),nz=sqrt(max(1.-pow(b.x/.19,2.),0.));c=mix(c,vec3(.030,.045,.055)*(.4+1.4*nz)+vec3(.5,.9,.95)*(pow(nz,9.)*.10+0.),ss(.003,-.003,cu)*(1.-out_)*(1.-I));}c+=vec3(.25,.75,.9)*exp(-length(b*vec2(1.6,6.))*5.)*.20*(1.-out_)*(1.-I);}
    // what feeds it
    if(q.y>.30)for(int i=0;i<5;i++){float f=float(i)-2.;float x=q.x-f*.032-f*.05*(q.y-.40)-.014*sin(q.y*9.+uT*1.3+f*2.);float pu=pow(.5+.5*sin(q.y*16.+uT*4.+f*2.+h*9.),8.);c+=gl*thr(x,.0022)*(.25+1.6*pu)*step(0.,e)*dm*.7;}}
  c*=1.-.25*out_;return vec4(c,60.);}
`, { load: sheet('shade'), // whoever it is, they are asleep, and very happy
  cast(p, s) { const k = s.picks?.machine || [0, 0, 0], h = 1 - Math.min(1, 1.6 * Math.max(k[0], k[1])), t = s.t; if (h < .01) return []; return [put(s, null, s.tall ? 0 : .34, (s.tall ? .44 : 0) + .012 * Math.sin(t * .8), s.tall ? .40 : .46, { id: 'plato', here: h * .97, blink: 1, eyes: 0, turn: [.16 * Math.sin(t * .23), .10 + .03 * Math.sin(t * .4), .05 * Math.sin(t * .31)], gain: .95, seed: 8 })]; } });
export default [river, donkey, room, arm, prison, machine];
