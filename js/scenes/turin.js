// Turin, January 1889. An empty street ruled in evening light, and over it a cab horse as large as what he felt.
// It bows; a hand comes down and rests on it. Then the street, the horse and the hand let go of each other in sheets.
import { put, beat, ease as SS } from './relics.js';
const S = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
export default {
  id: 'turin', relics: ['heart'],
  cam(p, s) {
    const a = S(0, .40, p), b = S(.46, 1, p);
    return { ro: [s.mx * .7, 1.5 + b * 4.2 + s.my * .3, a * 5 + b * 14], ta: [s.mx * .3 + (s.tall ? -.4 : -2.6) * (1 - b), 5.6 - a * .4 - b * 1 + s.my * .3, 20 + b * 20], f: s.tall ? .74 : .98, roll: S(.5, .62, p) * .28 - S(.62, .8, p) * .5 };
  },
  look: (p) => ({ bloom: .85 + .3 * S(.5, .7, p), echo: .15 + .55 * S(.42, .6, p), expo: 1, warm: .05, trip: .1 + .8 * S(.44, .62, p), crack: S(.40, .50, p) * (1 - S(.86, .99, p)) }),
  // it bows, and a hand comes down to it; both are grains (js/gl/face.js), so the street can take them back
  cast: (p, s) => {
    const bow = S(.03, .34, p), near = S(.05, .36, p), here = S(-.04, .06, p) * (1 - S(.56, .74, p)), t = s.t, x = s.tall ? .54 : .69, y = s.tall ? .62 : .535, h = s.tall ? .50 : .90, turn = [s.mx * .12 + .03 * Math.sin(t * .31), -s.my * .05], blink = Math.max(0, Math.sin(t * .37)) ** 24;
    const common = { asp: 4 / 3, h, here, say: 0, turn, gain: .86, off: s.tall ? 0 : .05 }, br = .012 * Math.sin(t * .8);
    if (p > .54) { const q = S(.56, .70, p) * (1 - S(.95, 1.05, p)) * (1 - S(.05, .5, s.guest || 0)); return q < .01 ? [] : [put(s, 'heart', s.tall ? .10 : .42, s.tall ? .40 : .08, s.tall ? .74 : .84, { here: q, beat: beat('turin', t, 128 - 70 * S(.7, .95, p), q), turn: [-.25 + .3 * Math.sin(t * .23) + s.mx * .3, .05], gain: .95, seed: 4 })]; }
    return [{ ...common, id: 'horse', x, y: y + .05 * (1 - bow), blink: .25 + .75 * blink, seed: 2, roll: [(1 - bow) * -.20 + br * .6, .34, -.16] },
      { ...common, id: 'hand', x: x - .30 * (1 - near), y: y + .44 * (1 - near) + br * .4, here: here * S(.04, .16, p), blink: 0, seed: 5, roll: [(1 - near) * .22 + br, -.45, .5] }];
  },
  dust: { a: 8, n: .6, size: 1, gain: .9 },
  frag: `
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
  // underneath: a lattice that is guessing, cell by cell, what you do next
  if(g>0.){float t=.4+dither()*.5;for(int i=0;i<int(30.*uQ)+14;i++){vec3 p=ro+rd*t;p.xy+=g*.5*vec2(sin(p.z*.3+uT*.4),cos(p.z*.27-uT*.3));vec3 c=p/3.,f=abs(fract(c)-.5)*3.;f=1.5-f;vec3 d=vec3(length(f.yz),length(f.xz),length(f.xy));vec3 id=floor(c);
      float w=.0007+.00016*t;vec3 u=vec3(fract(p.x*.33-uT*.5+h1(id.y+id.z*7.)),fract(p.y*.33-uT*.4+h1(id.x+id.z*5.)),fract(p.z*.33+uT*.6+h1(id.x+id.y*3.)));vec3 b=.22+3.6*exp(-u*12.);
      vec3 k=w/(d*d+w)*b;float s=.22+t*.02;float yes=step(.5,h3(id+floor(uT*.7)));col+=(mix(vec3(.10,.65,1.),vec3(1.,.20,.45),yes)*(k.x+k.y)+hue(.55+p.z*.01)*k.z)*s*exp(-t*.075)*g*4.2;t+=s;if(t>26.)break;}
    vec2 q=r0.xy/max(r0.z,.15);col+=klu(q*1.2,g)*g*.09*ss(.2,.8,length(q));}
  return vec4(col,60.);}
`,
};
