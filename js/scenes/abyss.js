// 1886. The rope is behind you and you look down after all. What is down there has an eye the size of the screen,
// and it opens only as wide as you are still. Long enough, and you are inside it: a world made of what you answered.
import { put, beat, ease as SS } from './relics.js';
export default {
  id: 'abyss', relics: ['skull'], eye: true,
  cam: (p, s) => ({ ro: [0, 0, 0], ta: [0, 0, 8], f: 1, roll: 0 }),
  // for the film of it, the whole look and the whole fall are laid on one line
  pose: (q) => ({ open: Math.min(1, q * 7), stare: Math.min(1, Math.max(0, (q - .12) / .33)), fall: Math.max(0, (q - .45) / .55), look: [0, 0] }),
  knobs: (p, s) => { const e = s.eye; return e ? [e.open, e.stare, e.fall, 0] : [.6, 0, 0, 0]; },
  look: (p, s) => { const e = s.eye || { stare: 0, fall: 0 }, d = Math.sin(Math.min(1, e.fall * 1.05) * Math.PI); return { bloom: .85, echo: .12 + .25 * e.stare + .35 * d, expo: 1, warm: 0, trip: .10 + .45 * e.stare + .7 * d, vig: .5 }; },
  // at the bottom of the pupil somebody got here first. The way on is through the mouth
  cast(p, s) { const f = s.eye?.fall || 0; if (f < .02 || f > .56) return []; const h = .10 * Math.exp(f * 7.4); return [put(s, 'skull', 0, .02 - .10 * h * SS(.2, .5, f), h, { here: SS(.02, .10, f) * (1 - SS(.40, .52, f)), turn: [.25 * Math.sin(s.t * .4) * (1 - SS(.2, .4, f)), -.12 * SS(.2, .45, f), .25 * Math.sin(f * 9)], open: SS(.12, .36, f), eyes: 1.6, gain: .78, seed: 2 })]; },
  dust: { a: 5, n: .3, size: .8, gain: .08 },
  frag: `
// uK: how far the lids are open, how wide the pupil, how far the fall. uWho: fated, made, again, and how sure of it. uHand: where it looks
float fib(vec2 d,float F,float rr,float s){vec2 q=d*F*(1.+.16*rr)+s;q+=(vec2(n2(d*F*.35+rr*2.+s),n2(d*F*.35-rr*2.+s+9.))-.5)*1.5;return pow(1.-abs(n2(q)*2.-1.),9.);}
// an iris between two circles: threads hung at three depths, each sliding under the one before it as the eye turns
vec3 iris(vec2 p,vec2 g,float rp,float R,float hu,float own){vec3 c=vec3(0);
  for(int i=0;i<5;i++){float k=float(i);vec2 q=p-g*(1.-.08*k);float r=length(q),rr=(r-rp)/(R-rp);if(rr<-.06||rr>1.05)continue;vec2 d=q/(r+1e-4);float a=atan(q.y,q.x);
    float f=fib(d,15.+k*7.,rr+k,k*17.+uT*.012)*ss(-.05,.06,rr)*ss(1.04,.80,rr);float wv=.35+.95*pow(.5+.5*sin(rr*9.-uT*.7+k*1.7+a*2.),3.);
    vec3 h=mix(hue(hu+rr*.38+k*.09),uSun*1.2,own+(1.-own)*.75*ss(.42,.0,rr));c+=h*f*wv*(1.35-.22*k);}
  float r=length(p-g),a=atan(p.y-g.y,p.x-g.x),rr=(r-rp)/(R-rp);float z=.24+.05*sin(a*11.+uT*.2)+.05*n2(vec2(cos(a),sin(a))*9.);
  c+=uSun*.5*pow(max(1.-abs(rr-z)*7.,0.),2.)*(.5+n2(vec2(a*20.,rr*9.)))+uSun*thr(r-rp,.0016)*.45;c+=mix(hue(hu+.1),uSun,own)*.10*ss(1.,.2,rr)*ss(-.02,.05,rr)*step(rr,1.);c*=ss(1.04,.86,rr);return c;}
// what is under the pupil. Answers decide its rules: a lattice or a tangle, a sun or a hole, a circle or a way out
vec3 under(vec2 q,float f){float r=length(q)+1e-4,a=atan(q.y,q.x),z=-log(r)*1.15+f*13.+uT*.12;float A=uWho.x,B=uWho.y,C=uWho.z;vec3 c=vec3(0);
  a+=C*z*.42*sin(f*3.)+(1.-A)*.55*(n2(vec2(z*.9,3.))-.5)*2.;float N=A>.75?14.:A<.25?7.:10.;
  for(int i=0;i<3;i++){float k=float(i),x=a/6.2832*N+k*.33,y=z*(1.1+k*.35)+k*.5;vec2 id=vec2(floor(x),floor(y)),e=vec2(fract(x),fract(y))-.5;float h=h2(vec2(mod(id.x,N),id.y)+k*9.);
    float lat=min(abs(max(abs(e.x),abs(e.y))-.40),abs(length(e)-.16-.05*sin(uT+h*6.)));e+=.32*vec2(sin(y*3.1+uT*.4+h),sin(a*5.-uT*.3));float tan_=min(abs(e.x+.25*sin(e.y*6.)),abs(e.y+.22*sin(e.x*7.+h*6.)));
    float d=mix(tan_,lat,A);c+=mix(hue(h*.35+id.y*.09+k*.2),uSun,.20)*thr(d,.022+.012*k)*(.35+.9*h)*(1.-.25*k);}
  c+=uSun*thr(abs(fract(z*.5)-.5),.012)*mix(.25,1.4,C);c*=ss(.03,.45,r)*1.05;
  c+=B*uSun*(.012/(r*r+.012)+.35*exp(-r*7.));c*=mix(ss(.10,.17,r),1.,B);c+=(1.-B)*vec3(1.1,1.,.92)*thr(r-.165,.0024);return c;}
vec4 scene(vec3 ro,vec3 rd,vec2 uv){vec3 col=vec3(0);float fall=uK.z,in_=ss(.10,.24,fall),bot=ss(.80,.97,fall);bool up=uRes.y>uRes.x;float wide=up?.66:.5*uRes.x/uRes.y*1.10;
  if(in_<1.){vec2 p=uv/exp(ss(0.,.26,fall)*2.6),g=uHand;float R=up?.40:.43,hip=.010*sin(uT*1.3)+.006*sin(uT*2.9),rp=R*(mix(.22,.70,uK.y)+hip);float r=length(p-g);
    float x=p.x/wide,ar=sqrt(max(1.-x*x,0.));ar=mix(ar,1.-x*x,.6);float up_=(up?.60:.56)*uK.x*ar,lo=-(up?.52:.46)*uK.x*ar,in2=min(up_-p.y,p.y-lo);float vis=ss(-.002,.012,in2);
    vec3 e=iris(p,g,rp,R,.86+.04*sin(uT*.05),0.);
    // the ball of it, cut like the heads are: lines that go round and swell where there is light
    {vec2 w=p*vec2(1.,1.25);float sph=sqrt(max(1.-dot(w,w)*.55/(wide*wide+.12),0.));float n=p.y*46.*(1.+.55*x*x)+sph*9.+.6*n2(p*6.+uT*.03),L=ss(-.1,.9,sph)*(.30+.55*ss(.5,-.25,abs(x-.12*sin(uT*.11))))*ss(R*.92,R+.16,r);
      float cut=ss(.02,.30,L*1.1-abs(fract(n)-.5)*1.15+.10);e+=mix(vec3(.20,.22,.60),vec3(1.,.93,.86),L)*cut*L*.80;float v=fbm2(p*vec2(5.,9.)+uT*.015);e+=vec3(.75,.10,.16)*thr(abs(fract(v*5.)-.5),.022)*ss(R,R+.10,r)*ss(.25,1.,abs(x))*.30;}
    e*=1.-.75*ss(R*1.10,R*.94,r)*ss(R*.90,R*1.02,r);
    // a light held up to it
    {vec2 w=p-g*.55-vec2(-.15,.17);w.x*=1.25;float rw=length(w);e+=vec3(.9,.95,1.)*(ss(.050,.030,rw)*.75+.0012/(rw*rw+.004))*(.75+.25*n2(w*60.+uT));}
    // down the pupil: rings that go on
    float zz=-log(r+1e-3)*2.2+uT*.35;e+=uSun*thr(abs(fract(zz)-.5),.03)*.16*ss(rp,rp*.75,r)*ss(rp*.30,rp*.85,r)*uK.y;
    e*=.55+.45*ss(.0,.16,in2);col+=e*vis;
    // lids and skin: the same engraving, following the opening outwards into the dark
    float o=max(-in2,0.),sk=ss(0.,.03,o);vec2 fo=vec2(p.x*2.2,o*3.+step(0.,p.y)*7.);float n=o*64.+1.6*n2(fo*1.5)+p.x*x*3.,L=(.10+.42*exp(-pow((o-.060)*19.,2.))+.30*exp(-pow((o-.20)*9.,2.))+.30*(n2(fo*2.+uT*.03)-.3))*exp(-o*2.2)*ss(1.5,.5,abs(x))*(.45+.55*step(0.,p.y));
    float cut=ss(.0,.16,L*.92-abs(fract(n)-.5)+.02);col+=mix(vec3(.18,.20,.55),vec3(1.,.90,.80),L)*cut*(.25+L*1.3)*sk*(.4+.6*uK.x);
    // lashes
    {float s_=x*46.+4.*n2(vec2(x*9.,2.)),ls=abs(fract(s_-o*18.*x)-.5)*2.,ll=(p.y>0.?.105:.05)*(.55+.45*h1(floor(s_)))*ss(1.05,.75,abs(x));col+=vec3(.95,.80,.66)*ss(.30*(1.-o/ll),0.,ls)*step(o,ll)*sk*.0;col*=1.-.85*ss(.34*(1.-o/max(ll,.01)),0.,ls)*step(o,ll)*ss(0.,.004,o);}
    col*=1.-in_;}
  if(in_>0.&&bot<1.)col+=under(uv*(1.+.2*in_),fall)*in_*(1.-bot);
  // and at the bottom of it, an eye. It has the colour of the sun you made, or of none
  if(fall>.70){float k=ss(.74,.92,fall),bl=1.-ss(.02,.0,abs(fract(uT*.13)-.5));vec2 p=uv-vec2(0.,up?.30:.17);float R=.150*k;float x=p.x/(.30*k+1e-3),ar=max(1.-x*x,0.),in2=min(.17*k*ar*bl-p.y,p.y+.15*k*ar*bl);float vis=ss(-.001,.006,in2);
    vec3 e=iris(p,uHand*.18,R*.34+.004*sin(uT*1.3),R,.1,1.);col=col*(1.-.9*k*ss(.40,.12,length(p)))+(e*vis*1.1+uSun*thr(in2,.0016)*step(abs(x),1.)*.5+uSun*.0035/(dot(p,p)+.02)*.5)*k;}
  return vec4(col,60.);}
`,
};
