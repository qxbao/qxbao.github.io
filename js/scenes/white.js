// Weimar, 1900. A face beside a window. Everything he ever thought is still going round out there; the window comes back once for
// each of eleven years, and each time a little more of him goes out through it. Then somebody with a hoop crosses the dark, as a child would,
// and does it for no reason, and every wheel this walk has shown turns up behind them.
import { put, beat, ease as SS } from './relics.js';
const S = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
// a narrower window draws the face and the light closer together
const room = (s) => s.tall ? 1 : Math.min(1, Math.max(.62, (s.vw || 16) / (s.vh || 9) / 1.7778));
export default {
  id: 'white', relics: ['skull'], folk: ['sprint'],
  cam(p, s) {
    const m = S(.42, .6, p);
    return { ro: [s.mx * .3, s.my * .2 + .1 * m, 0], ta: [s.mx * .1 - (s.tall ? 0 : 1.1 * m), s.tall ? 1.2 * m : .1 * m, 8], f: s.tall ? .72 : .92, roll: S(.92, 1, p) * .5 };
  },
  knobs: (p, s) => [S(.40, .52, p), S(.5, .85, p), S(-.06, .42, p), room(s)],
  // eleven years, by what they do to a face
  cast(p, s) { const h = S(.02, .10, p) * (1 - S(.43, .51, p)); return h < .01 ? [] : [put(s, null, s.tall ? -.13 : .125 * room(s), s.tall ? .40 : .07, s.tall ? .62 : .94, { id: 'nietzsche', here: h, bone: .04 + .80 * S(.18, .42, p), gain: .8, turn: [.34 + s.mx * .15, .05 + .10 * S(.1, .4, p)], blink: S(.1, .2, p) * .5, eyes: .5 * (1 - S(.2, .36, p)), seed: 9 })]; },
  look: (p) => ({ bloom: .85, echo: .1 + .35 * S(.5, .8, p), expo: 1, warm: 0, trip: .26 + .39 * S(.5, .85, p) }),
  dust: { a: 9, firm: 1, n: 1, size: .55, gain: 3 },
  frag: `
// uK: the morning, and how far it has come
vec3 wheel(vec2 q,float w){vec3 c=vec3(0);float r=length(q),th=atan(q.y,q.x);
  for(int i=0;i<6;i++){float f=float(i),dir=mod(f,2.)*2.-1.,R=1.15+f*.82,a=th+dir*(uT*(.06+.02*f)+uP*2.);float N=6.+f*5.,k=6.2832/N,s=(fract(a/k)-.5)*k,id=floor(a/k);vec2 e=vec2(r*cos(s)-R,r*sin(s));float d;
    if(i==0)d=length(e)-.42;                                                             // the window
    else if(i==1)d=r-R-.10*clamp(sin(a*N*2.)*2.5,-1.,1.);                                  // the gear
    else if(i==2)d=length(vec2(e.x-.18*sin(uT*.6+id),e.y))-.20-.06*sin(id*2.);              // the sparks
    else if(i==3)d=e.x-.20*(1.-abs(n2(vec2(cos(a),sin(a))*4.+9.)*2.-1.))*1.6+.1;            // the mountains
    else if(i==4)d=abs(e.x-.22*(fract(a/k)-.5)*2.);                                         // the stairs
    else d=length(vec2(abs(e.x)-.12,e.y))-.17;
    float g=thr(d,w);float pu=.55+.9*pow(.5+.5*sin(id*1.7-uT*1.1+f),4.);c+=hue(.42+f*.13+th*.05+uT*.012)*g*pu*ss(f*.13,f*.13+.3,uK.y);c+=vec3(1.,.7,.35)*thr(r-R-.40,w*.8)*.4*ss(f*.13,f*.13+.3,uK.y);}
  return c;}
vec4 scene(vec3 ro,vec3 rd,vec2 uv){
  vec3 col=vec3(0);float m=uK.x;
  // the room: one window, and everything that is still going on outside it
  if(m<.6){bool up=uRes.y>uRes.x;float k=ss(.6,.0,m),yr=uK.z*12.;vec2 p=uv+uM*.010,W=up?vec2(.235,.40):vec2(.60*uK.w,.10),H=up?vec2(.135,.235):vec2(.185,.285),F=up?vec2(-.13,.40):vec2(.125*uK.w,.07);float hz=up?.02:-.27;vec3 c=vec3(0);
    vec2 q=p-W;float d=box2(q,H);
    // outside: the same sky that turned over every other place
    {vec2 z=q-vec2(.03,.05);float r=length(z)+1e-4,lr=log(r+.02);vec2 u=z/r,v=rot(lr*1.5+uT*.06)*u,g=v*1.9+vec2(lr*1.2+uT*.04,2.+uK.z*3.);vec2 w=vec2(fbm2(g+uT*.02),fbm2(g+4.));float f=fbm2(g+1.9*w),rg=pow(1.-abs(f*2.-1.),6.);
      vec3 s=mix(hue(.56+w.x*.42+lr*.07+uK.z*.35),mix(vec3(1.,.74,.40),hue(.02+f*.10),.4),sat(exp(-r*7.)*.9));s=s*(ss(.28,.8,f)*.55+rg*.95)+vec3(1.,.80,.52)*.0030/(r*r+.006);
      float in_=ss(.003,-.003,d);c+=s*in_*1.25;
      // and what of it gets in: long rays, coloured by where they come from
      float a=atan(q.y,q.x),R=length(q);float ray=pow(n2(vec2(a*7.+uT*.05,uT*.10+3.)),2.)*.7+pow(n2(vec2(a*19.-uT*.07,9.)),4.)*1.2;c+=mix(hue(.58+.16*sin(a*2.+uT*.1)+uK.z*.35),vec3(1.,.76,.46),.35)*ray*exp(-R*2.1)*(1.-in_)*.34;}
    // bars and frame are light too, and the curtain is only lines that breathe
    vec3 gold=vec3(1.,.80,.52),moon=vec3(.66,.78,1.);c*=1.-.8*ss(.006,.0,min(abs(q.x),abs(q.y-.03)))*step(d,0.);c+=mix(moon,gold,.5+.5*sin(q.y*9.+uT*.4))*(thr(d,.0022)*1.3+exp(-abs(d)*60.)*.22);
    {float s=q.x+H.x+.03+.05*sin(q.y*7.+uT*.6)+.03*sin(q.y*15.-uT*.4),l=abs(fract(s*30.+.8*n2(vec2(q.y*6.,uT*.2)))-.5)/30.;c+=mix(moon,hue(.72+q.y),.4)*thr(l,.0011)*ss(.10,.0,abs(s))*ss(H.y+.03,H.y-.05,abs(q.y))*.8;}
    // once more for every year, each wider than the last, until he is inside all of them
    for(int i=1;i<12;i++){float f=float(i),on=ss(f-1.2,f+.4,yr);if(on<=0.)continue;float g=1.+.30*f+.02*sin(uT*.5+f);vec2 z=rot(.034*f*sin(uT*.11+f*.7))*(p-mix(W,F*.6,1.-exp(-f*.16)));z+=(.010+.007*f)*vec2(sin(z.y*(9.-.4*f)+uT*.35+f*2.),cos(z.x*(8.-.4*f)-uT*.29+f));
      float e=box2(z,H*g-.05*g)-.05*g;float br=.25+.95*ss(.25,.7,n2(vec2(atan(z.y,z.x)*2.+f*7.,uT*.13+f)));vec3 h=mix(mix(moon,gold,.5+.5*sin(f*1.3+uT*.2)),hue(.56+f*.09+uT*.01),.42);c+=h*(thr(e,.0011+.0001*f)*.62+exp(-abs(e)*(60.-3.*f))*.10+ss(.0,-.10*g,e)*ss(-.22*g,-.02,e)*.012)*br*on*(1.-.06*f)*ss(hz-.01,hz+.05,p.y);}
    // the wall listens, very faintly
    if(p.y>hz){float f=fbm2(p*vec2(3.2,2.6)+vec2(uT*.02,3.));float R=length(q);float lr=log(R+.05);vec2 v=rot(lr*1.1+uT*.03)*(q/(R+1e-4));float s=fbm2(v*1.7+vec2(lr*1.3+uT*.03,f*1.6));vec3 h=mix(hue(.54+s*.42+uK.z*.30+lr*.05),gold,.18);c+=h*(s*s*1.15+.35*pow(1.-abs(s*2.-1.),7.))*(.10+.95*exp(-R*1.9))*ss(0.,.05,d)*ss(hz,hz+.10,p.y);c+=h*thr(abs(fract(f*13.-uT*.05)-.5),.07)*(.07+.34*exp(-R*2.4))*step(0.,d);}
    // the floor: boards have long since turned to water, and the window lies on it
    else{float y=hz-p.y,t=.16/(y+.012);vec2 g=vec2((p.x-W.x*.4)*t*3.,t*2.2+uT*.05);float f=fbm2(g*.55),l=thr(abs(fract(f*8.+t*.5)-.5),.05+.012*t);float pool=exp(-pow((p.x-W.x+y*.55+.05*sin(f*20.))/(.16+y*.55),2.));
      vec3 h=mix(hue(.58+f*.25+uK.z*.35),gold,pool*.55);c+=h*(l*(.16+.90*pool)+.02+.07*pool)*exp(-t*.10)*(.5+.5*ss(.0,.12,y));}
    c+=mix(moon,gold,.4)*thr(p.y-hz,.0012)*.30*exp(-abs(p.x-W.x)*2.4);col+=c*k;}
  // the morning
  if(m>0.){float h=rd.y+.035;vec3 L=normalize(vec3(-.02,.13,1.));vec2 q=rd.xy/max(rd.z,.1)-vec2(uRes.x>uRes.y?.05:0.,uRes.x>uRes.y?.20:.34);float r=length(q);
    vec3 c=mix(vec3(1.,.42,.16),vec3(.05,.10,.45),ss(-.02,.5,h))*.30*exp(-max(h,0.)*1.3)*uK.y;c+=mix(vec3(1.4,.9,.42),uSun*1.5,.8)*(.010/(r*r+.012)*.5+thr(r-.10,.003))*(.3+.7*uK.y);
    c+=wheel(q*(9.-2.5*uK.y),.030)*(.75+.1*sin(uT))*ss(-.03,.02,h);
    float yy=h*30.;c+=mix(vec3(1.,.62,.30),vec3(.45,.30,1.),ss(0.,.4,h))*thr(abs(fract(yy+.6*n2(vec2(rd.x*3.,h*8.+uT*.05)))-.5)/30.,.0012)*.25*uK.y*step(0.,h);
    if(h<0.){float t=(-1.75-ro.y)/min(rd.y,-.01);vec3 p=ro+rd*t;p.x+=uT*2.1;float hh=fbm2(p.xz*.32);float y=hh*7.+p.z*.55;float ln=thr(abs(fract(y)-.5)*.6,.020+.0030*t);
      c=mix(vec3(.10,.06,.20),vec3(1.,.55,.26),exp(-abs(rd.x+.02)*3.))*(ln*1.0+.05)*exp(-t*.020)*(.35+.65*uK.y);c+=vec3(1.,.72,.35)*ln*exp(-pow(p.x-uT*2.1-2.,2.)*.35-pow(p.z-8.,2.)*.35)*.8;}
    col+=c*m;}
  return vec4(col,60.);}
`,
};
