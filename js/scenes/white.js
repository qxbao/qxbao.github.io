// Weimar, 1900. A man in a chair, a window, dust in its light, eleven years. Then a child with a hoop crosses the dark
// and does it for no reason, and every wheel this walk has shown turns up behind them.
import { put, beat, ease as SS } from './relics.js';
const S = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
export default {
  id: 'white', relics: ['skull'], folk: ['sit', 'run'],
  cam(p, s) {
    const m = S(.42, .6, p);
    return { ro: [s.mx * .3, s.my * .2 + .1, S(0, .4, p) * 1.2 - m * 1.2], ta: [s.mx * .1 - (s.tall ? 0 : 1.1 * m), s.tall ? 1.2 * m - 3.7 * (1 - m) : .1 * m - 1.75 * (1 - m), 8], f: s.tall ? .72 : .92, roll: S(.92, 1, p) * .5 };
  },
  knobs: (p) => [S(.40, .52, p), S(.5, .85, p), 0, 0],
  // eleven years, by what they do to a face
  cast(p, s) { const h = S(.02, .10, p) * (1 - S(.36, .46, p)); return h < .01 ? [] : [put(s, null, s.tall ? .16 : .67, s.tall ? .50 : .12, s.tall ? .66 : .92, { id: 'nietzsche', here: h, bone: .04 + .80 * S(.18, .42, p), gain: .8, turn: [-.22 + s.mx * .15, .05 + .10 * S(.1, .4, p)], blink: S(.1, .2, p) * .5, eyes: .5 * (1 - S(.2, .36, p)), seed: 9 })]; },
  look: (p) => ({ bloom: .85, echo: .1 + .35 * S(.5, .8, p), expo: 1, warm: 0, trip: .05 + .6 * S(.5, .85, p) }),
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
  // the room: one window, and what comes through it
  if(m<.6){float k=ss(.6,.0,m);float t=(12.-ro.z)/max(rd.z,.05);vec2 q=(ro+rd*t).xy-vec2(4.3,1.1);vec2 a=abs(q);float d=max(a.x-1.25,a.y-1.9);float w=.022;float in_=ss(.02,-.02,d);
    float sky=.5+.5*n2(vec2(q.x*.8+uT*.03,q.y*.5));col+=k*(vec3(.55,.62,.78)*in_*(.20+.22*sky)+vec3(.85,.90,1.)*(thr(d,w)*.9+in_*(thr(q.x,w)+thr(q.y-.5,w))*.55));
    // curtain, breathing
    float cx=q.x+1.25+.25*sin(q.y*1.1+uT*.5);col+=k*vec3(.55,.6,.75)*thr(abs(fract(q.x*5.+.5*sin(q.y*1.3+uT*.6))-.5)/5.,w*.6)*step(a.y,2.05)*ss(.9,.0,abs(cx-.2))*.35;
    float s=.3;t=2.+dither()*s;for(int i=0;i<int(26.*uQ)+12;i++){vec3 p=ro+rd*t;float b=(12.-p.z);vec2 h=p.xy-vec2(4.3,1.1)+vec2(.60,.42)*b;float e=max(abs(h.x)-1.25,abs(h.y)-1.9);
      float bar=ss(.0,.10,min(abs(h.x),abs(h.y-.5)));col+=k*vec3(.60,.66,.80)*ss(.12,-.12,e)*bar*s*.030*(.45+1.1*n3(p*1.1+vec3(uT*.05,-uT*.07,0)));t+=.36;if(t>11.5)break;}
    if(rd.y<0.){float tf=(-1.95-ro.y)/rd.y;vec3 p=ro+rd*tf;float b=12.-p.z;vec2 h=p.xy-vec2(4.3,1.1)+vec2(.60,.42)*b;if(tf<14.){float bd=thr(abs(fract(p.x*.9)-.5)/.9,.014+.002*tf);float lit=ss(.2,-.2,max(abs(h.x)-1.25,abs(h.y)-1.9));col+=k*vec3(.5,.56,.72)*bd*(.10+lit*.9)*exp(-tf*.05);}}}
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
