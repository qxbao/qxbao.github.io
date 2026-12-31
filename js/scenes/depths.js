// Six more that are played, for the people who would say no to Nietzsche: a god that broke into everything, a heaven made of sums, four veils over a mind,
// a village that needs a name, a desk, and somebody who has not been asked. js/games-deep.js decides what happens in them.
import { put, beat, ease as SS } from './relics.js';
import { act } from './night.js';
const S = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, more = (...v) => Object.assign(new Float32Array(32), v);
const grains = (a, folk = 'walk', gain = 5) => ({ folk: [folk], dust: { a, firm: 1, n: 1, size: .6, gain } });
const NEB = `
// weather: one sheet of it, pulled along by itself
vec3 neb(vec2 q,float h,float wide){vec2 w=vec2(fbm2(q+uT*.021),fbm2(q+vec2(5.2,1.3)-uT*.017));float n=fbm2(q+2.4*w),r=pow(1.-abs(n*2.-1.),7.);return hue(h+w.x*wide)*(ss(.30,.82,n)*.30+r*.70+thr(abs(fract(n*12.+w.y*3.)-.5),.05)*.16);}
vec2 spin(vec2 p,float k,float t){float r=length(p)+1e-4,l=log(r+.03);return rot(l*k+t)*(p/r)*1.9+vec2(l*1.2,3.);}
float rays(vec2 u,float n,float t){return pow(n2(u*n+t),3.)+.5*pow(n2(u*n*2.7-t*.7),4.);}
`;

/* ---- the god that broke. uK: how far it has broken, how much is held in the hand, the end. uWho: the ending, which shape it takes this time ---- */
export const SHARD_AT = (tall) => (tall ? [0, .24] : [.28, .02]);
const shards = act('shards', { k: [0, 0, 0, 0], who: [0, 0, 0, 0], hand: [.28, .02] }, (k) => ({ bloom: .95, echo: .22 + .3 * k[1], trip: .22 + .3 * k[0] + .3 * k[1] }),
  (q, t, tall) => { const C = SHARD_AT(tall), n = q < .34 ? 0 : Math.min(2, Math.floor((q - .34) / .13)), g = q < .34 || q > .73 ? 0 : S(0, .06, (q - .34) % .13) * (1 - S(.115, .13, (q - .34) % .13)), e = q > .75 ? 1 + Math.min(1, Math.floor((q - .75) / .125)) : 0;
    return { k: [S(.12, .30, q), g, e ? S(0, .09, (q - .75) % .125) : 0, 0], who: [e, n, 0, 0], hand: C }; }, `${NEB}
vec4 scene(vec3 ro,vec3 rd,vec2 uv){vec2 C=UP?vec2(0.,.24):vec2(.28,.02),p=uv-C;float r=length(p)+1e-4,b=uK.x,g=uK.y,e=uK.z,n=uWho.x,e1=e*step(abs(n-1.),.5),e2=e*step(abs(n-2.),.5);vec2 u=p/r;vec3 gold=vec3(1.,.80,.50),wh=vec3(1.,.96,.90),c=vec3(0);
  // one thing, and nothing for it to be near. Even the dark leans in
  float o=1.-b;if(o>0.){float br=.85+.15*sin(uT*.9);float w=log(r+.02)*5.-uT*.25+1.3*fbm2(u*2.+r*2.);c+=mix(hue(.62+r*.35),wh,exp(-r*7.))*thr(abs(fract(w)-.5),.05)*exp(-r*2.3)*.50*o;
    c+=wh*o*br*(.0016/(r*r+.0005)+.012/(r*r+.05)*.35)+mix(gold,hue(.70),ss(.02,.5,r))*rays(u,7.,uT*.05)*exp(-r*3.)*1.5*o*br;c+=neb(p*1.4,.62,.3)*.16*o;}
  // then all there is, flying apart, with the light still in the cracks
  if(b>0.){float f=b*1.9;vec2 q=spin(p,1.15*(1.-.5*b),-uT*.035);vec3 s=neb(q*(.8+.3*b),.50+r*.16,.62)+.6*neb(q*1.9+7.,.88,.45);float in_=ss(f,f-.5,r);c+=s*in_*b*(.70+1.1*exp(-r*2.4));
    vec2 z=p*(5.-2.6*b)+.5*vec2(n2(p*4.),n2(p*4.+7.));vec2 i=floor(z),k=fract(z);float A=9.,B=9.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 a=vec2(x,y),h=vec2(h2(i+a+3.),h2(i+a+41.));h=.5+.42*sin(uT*.12+6.28*h);float d=dot(a+h-k,a+h-k);if(d<A){B=A;A=d;}else if(d<B)B=d;}
    float ed=sqrt(B)-sqrt(A);c+=mix(gold,hue(.05+r*.5),.55)*(thr(ed,.035)*.85+exp(-ed*9.)*.12)*in_*b*(.25+1.3*exp(-r*2.6))*(1.-.45*e2);
    c+=wh*thr(r-f*.62,.012+.03*b)*(1.-b)*2.2+gold*b*.0011/(r*r+.0014)*(1.-g)*(1.-g);}
  // what is held gathers the rest round it, and is not the first thing
  {vec2 q=uv-uHand;float d=length(q)+1e-4;vec2 v=q/d;c*=1.-.80*g*exp(-d*d*11.);c+=mix(gold,hue(.55+uWho.y*.17),.5)*g*(.010/(d*d+.03)*.5+rays(v,8.,uT*.1)*exp(-d*3.6)*.8*ss(.02,.2,d)+thr(abs(fract(d*9.-uT*.35)-.5),.06)*exp(-d*4.)*.45);}
  if(e1>0.){float w=log(r+.05)*4.+uT*.3;c+=mix(gold,hue(w*.09),.4)*(thr(abs(fract(w+atan(p.y,p.x)*.4775)-.5),.07)*.7+rays(u,6.,uT*.06)*1.2)*exp(-r*1.5)*e1;}
  if(e2>0.){float y=uv.y+(UP?.05:.30);c*=1.-.35*e2;c+=mix(vec3(1.,.55,.30),hue(.72),sat(y*1.4))*exp(-abs(y)*3.4)*e2*.55*(.6+.6*fbm2(vec2(uv.x*2.+uT*.03,y*6.)));}
  return vec4(c,60.);}`, grains(15));

/* ---- the sum. uK: how many, how much each of them has, the end, the wish to add ---- */
const sums = act('sums', { k: [0, 1, 0, 0], who: [0, 0, 0, 0] }, (k) => ({ bloom: 1, echo: .20 + .2 * k[0], trip: .2 + .4 * k[0] }),
  (q) => { const x = Math.min(1, q / .72), e = q > .75 ? 1 + Math.min(1, Math.floor((q - .75) / .125)) : 0; return { k: [e === 1 ? 0 : x, 1 - .9 * x, e ? S(0, .08, (q - .75) % .125) : 0, 0], who: [e === 1 ? 1 : e ? 3 : 0, e === 1 ? 0 : [0, .173, .425, .712, 1].reduce((a, b) => (Math.abs(b - x) < Math.abs(a - x) ? b : a)), 0, 0] }; }, `${NEB}
vec4 scene(vec3 ro,vec3 rd,vec2 uv){vec2 C=UP?vec2(0.,.25):vec2(.30,.03),p=uv-C;float r=length(p)+1e-4,x=uK.x,e=uK.z,n=uWho.x,a=atan(p.y,p.x);vec2 u=p/r;vec3 gold=vec3(1.,.78,.44),cold=vec3(.52,.66,1.),wh=vec3(1.,.95,.86);float e1=e*step(abs(n-1.),.5),e3=e*step(abs(n-3.),.5),e4=e*step(abs(n-4.),.5);
  vec3 tint=mix(gold,cold,x*.75);vec3 c=neb(spin(p,.55,uT*.02),mix(.42,1.02,x),.34)*(.34+.60*exp(-r*2.));
  // a rose of tiers, a petal for every few of them, until there are too many to be petals
  float R=.13+.42*x;for(int j=0;j<7;j++){float f=float(j),N=5.+f*3.+floor(x*18.)*(1.+f*.4),L=(.10+.075*f)*(.75+.65*x),w=a+f*.5+uT*(.02+.012*f)*(mod(f,2.)*2.-1.);float pt=abs(fract(w/6.28318*N)-.5)*2.,ed=L*(.72+.28*pow(1.-pt*pt,.6)),d=r-ed;float on=ss(R+.10,R-.12,L*.8);
    vec3 k=mix(tint,hue(.95-f*.05-x*.25),.35);float ve=pow(.5+.5*cos(w*N*4.),6.);c=mix(c,c*.72+k*(.10+.26*ve)*(d<0.?1.:0.),step(d,0.)*on*.35);c+=k*(thr(d,.0015)*.85+exp(-abs(d)*60.)*.16)*on*(1.-.08*f);}
  // the number itself shines, and it is the only thing that does
  float T=.25+x*.62;c+=wh*T*(.0030/(r*r+.0022)*.55+.020/(r*r+.06)*.22)+mix(wh,tint,.5)*rays(u,9.,uT*.04)*exp(-r*(3.2-1.0*x))*T*.95;
  float li=abs(fract(r*(16.+x*46.)-uT*.12)-.5);c+=tint*thr(li,.07)*exp(-r*2.1)*x*.40;
  float y=(UP?-.12:-.36)-uv.y;if(y>0.){float z=.12/(y+.03);float q=fbm2(vec2(p.x*z*4.,z*3.+uT*.06));c=mix(c,tint*(thr(abs(fract(q*9.)-.5),.06)*.40+exp(-pow(p.x/(.06+y*.6),2.))*(.30+.5*q))*exp(-y*3.),.85);}
  if(e1>0.){c=mix(c,c*.6+gold*(.016/(r*r+.05)*.6),e1);for(int i=0;i<10;i++){float w=float(i)*2.4,rr=sqrt((float(i)+.5)/10.)*(UP?.30:.36);vec2 s=vec2(cos(w),sin(w)*.9)*rr;float d=length(p-s);c+=gold*(thr(d-.075-.004*sin(uT+float(i)),.0016)*.55+.0010/(d*d+.004))*e1;}}
  if(e3>0.){float g=abs(fract(uv.x*26.)-.5),h=abs(fract(uv.y*26.)-.5);c=mix(c,c*.55+cold*(thr(g,.05)+thr(h,.05))*.20,e3);c+=wh*e3*(.05/(r*r+.10))*.35;}
  if(e4>0.){float d=length(p-vec2(-.09,-.06));c*=1.-.72*e4*ss(.05,.30,d);c+=gold*e4*(.0022/(d*d+.006)+rays(normalize(p-vec2(-.09,-.06)),6.,uT*.06)*exp(-d*5.)*.7);}
  return vec4(c,60.);}`, grains(16));

/* ---- four veils. uMore[0]: how much of each is still up: looking away, holding on, keeping busy, making something of it. uK: how bare it is, the end, a shiver ---- */
const veil = act('veil', { k: [0, 0, 0, 0], who: [0, 0, 0, 0], more: more(1, 1, 1, 1) }, (k) => ({ echo: .20 + .34 * k[0], trip: .2 + .85 * k[0] * k[0], bloom: .9 }),
  (q) => { const n = q < .62 ? q / .62 * 4 : 0, e = q > .75 ? 1 + Math.min(1, Math.floor((q - .75) / .125)) : 0, m = e === 1 ? [0, 0, 0, 0] : e === 2 ? [0, 0, 0, 1] : [0, 1, 2, 3].map((i) => 1 - S(i, i + .8, n)); if (q >= .62 && !e) m.fill(0); return { k: [1 - m.reduce((a, b) => a + b) / 4, 0, e ? S(0, .08, (q - .75) % .125) : 0, 0], who: [e === 1 ? 2 : e ? 3 : 0, 0, 0, 0], more: more(...m) }; }, `${NEB}
vec3 deep(vec2 p,float k){float t=uT*.075;vec3 c=vec3(0);
  // a shaft of rooms, falling away for ever: each is a ring round the next, and none of them is the last
  for(int j=0;j<8;j++){float f=fract(float(j)/8.+t),z=exp2(3.4-f*5.6);vec2 q=p*z*rot(float(j)*.7+f*1.1);float a=atan(q.y,q.x),l=length(q),n=6.+2.*mod(float(j),3.);float w=abs(fract(a/6.28318*n)-.5)*2.;float ar=1.05+.34*sqrt(max(1.-w*w,0.));
    float d=abs(l-ar),in2=abs(l-ar*.86),pil=(1.-w)*l*3.14159/n,ey=length(vec2((w)*l*1.6/n*2.,(l-1.10)*1.7));float al=ss(0.,.25,f)*ss(1.,.70,f);
    vec3 h=mix(hue(.02+float(j)*.055+f*.22),vec3(.80,.90,1.),.12);float band=ss(.86,1.0,l)*ss(1.75,1.35,l);
    c+=h*al*(thr(d,.012)*1.0+thr(in2,.007)*.55+thr(pil,.010)*band*.75+exp(-d*9.)*.13+thr(ey-.13,.010)*.75+band*pow(fbm2(vec2(a*3.+float(j)*7.,l*4.-uT*.1)),3.)*.9);}
  return c*k;}
vec4 scene(vec3 ro,vec3 rd,vec2 uv){vec2 C=UP?vec2(0.,.26):vec2(.30,.02),p=uv-C;float r=length(p)+1e-4,o=uK.x,e=uK.z,n=uWho.x,sc=UP?.80:1.;vec2 u=p/r;vec4 m=uMore[0];vec3 gold=vec3(1.,.76,.42),c=vec3(0);
  float hid=1.-(1.-.80*m.x)*(1.-.40*m.y)*(1.-.30*m.z)*(1.-.25*m.w);
  c+=deep(p*(1.+.25*sin(uT*.07)),.20+1.15*o)*(1.-hid)*(.55+.45*ss(0.,.5,r))+neb(spin(p,.9,-uT*.04),.02,.42)*(.16+.55*o)*(1.-.6*hid);
  // stars that are only small because of how far off they are
  {vec2 g=p*34.;vec2 i=floor(g);float s=h2(i);c+=vec3(.86,.93,1.)*step(.90,s)*.006/(dot(fract(g)-.5,fract(g)-.5)+.006)*(.4+.6*sin(uT*(.6+s)+s*60.))*o*.6;}
  for(int k=0;k<4;k++){float f=float(k),R=(.47-.098*f)*sc*(1.+.012*sin(uT*.8+f*2.)),v=m[k];if(v<.004)continue;vec2 q=p/R;float d=length(q);if(d>1.35)continue;float hz=sqrt(max(1.-d*d,0.)),in_=ss(1.,.985,d);vec3 nn=vec3(q,hz);float w=uT*(.10+.05*f)*(mod(f,2.)*2.-1.);nn.xz*=rot(w);nn.yz*=rot(.35+.3*f);
    float lo=atan(nn.x,nn.z),la=asin(clamp(nn.y,-1.,1.)),rim_=pow(1.-hz,3.2);float up_=ss(0.,.25,v*1.25-n3(nn*4.+f*9.)*.25);vec3 k2=vec3(0);float dk=0.;
    if(k==0){float s=fbm(nn*2.6+vec3(0,uT*.05,0)),t=fbm(nn*5.2+s*2.);k2=hue(.98+s*.12)*(rim_*.75+pow(t,3.)*.95)+vec3(.35,.45,.95)*thr(abs(fract(s*7.-uT*.03)-.5),.06)*.22;dk=.74;}
    else if(k==1){float A=abs(fract(lo*3.8197)-.5),B=abs(fract(la*5.7296+.5*floor(mod(lo*3.8197,2.)))-.5);k2=gold*(thr(A,.030)*cos(la)+thr(B,.030))*(.26+.85*rim_)+vec3(1.,.9,.7)*thr(length(vec2(A,B)),.05)*.9+gold*rim_*.5;dk=.20;}
    else if(k==2){float t=la*9.+.6*sin(lo*2.+uT*.4),id=floor(t);float s=fract(lo*.31831*(1.+h1(id)*2.)-uT*(.10+.22*h1(id+7.))*(h1(id+3.)>.5?1.:-1.)+h1(id+11.));float run=pow(s,9.)+.25*pow(s,2.);k2=hue(h1(id+5.)+uT*.02)*run*thr(fract(t)-.5,.16)*1.5+hue(.45)*rim_*.5;dk=.16;}
    else{float a=atan(q.y,q.x)+w*.8;vec2 z=vec2(abs(fract(a/6.28318*8.)-.5)*2.,d);float pt=0.;for(int j=0;j<4;j++){float g=float(j),L=.30+.22*g;pt+=thr(d-L*(.66+.34*cos((z.x+mod(g,2.))*3.14159)),.018)*(1.-.12*g);}k2=mix(vec3(1.,.34,.58),gold,z.x)*pt*.80+vec3(1.,.55,.45)*rim_*.6;dk=.12;}
    c=mix(c,c*(1.-dk)+k2,in_*up_);c+=(k==0?vec3(.4,.5,1.):k==1?gold:k==2?hue(.45+uT*.02):vec3(1.,.5,.6))*(thr(d-1.,.007)*.9+exp(-abs(d-1.)*24.)*.20)*up_;}
  {float b=length(p*vec2(1.6,.9)+vec2(0,.01));c=mix(c,c*.35,exp(-b*b*70.)*.8);c+=vec3(1.,.90,.74)*(.0030/(b*b+.012))*(.45+.4*o);}
  float e2=e*step(abs(n-2.),.5),e3=e*step(abs(n-3.),.5),e1=e*step(abs(n-1.),.5);
  if(e2>0.){float l=log(r+.03);c+=mix(vec3(.8,.92,1.),hue(.6+l*.1),.5)*(thr(abs(fract(l*3.-uT*.35)-.5),.05)*.7+rays(u,5.,uT*.05))*exp(-r*1.2)*e2;}
  if(e3>0.){float a=atan(p.y,p.x);for(int j=0;j<6;j++){float g=float(j),L=.16+.10*g;c+=mix(vec3(1.,.36,.55),gold,g/5.)*thr(r-L*(.86+.14*cos(a*(8.+2.*g)+uT*.12*(mod(g,2.)*2.-1.))),.0022)*e3*(1.-.10*g)*1.1;}c+=gold*rays(u,7.,uT*.05)*exp(-r*2.)*.8*e3;}
  if(e1>0.)c=mix(c,c*.5+gold*.03/(r*r+.12)*.4,e1*.8);
  return vec4(c,60.);}`, { ...grains(17, 'rope'), relics: ['ribs', 'heart'],
  // with the last veil off there is no truth behind it, only what was being kept warm: a cage, and what beats in it
  cast(p, s) { const k = s.game?.veil?.k[0] || 0, h = SS(.40, .95, k), C = s.tall ? [0, .27] : [.30, .02], z = s.tall ? .92 : 1.02, t = s.t; if (h < .01) return []; const turn = [.30 * Math.sin(t * .19) + s.mx * .3, .04 * Math.sin(t * .31), 0], b = beat('veil', t, 58 + 46 * SS(.7, 1, k), h);
    return [put(s, 'ribs', ...C, z, { here: h, turn, open: .80 * SS(.72, 1, k), beat: t * .22 % 1, eyes: .5 + 1.1 * Math.exp(-(((b - .2) / .12) ** 2)), gain: .8 }), put(s, 'heart', C[0] + .035 * z * Math.cos(turn[0]), C[1] + .04 * z, z * .40, { here: h, turn: [turn[0] + .1, 0, 0], beat: b, gain: .95, seed: 5 })]; } });

/* ---- the village. uK: how restless, how far the light is shared, the end, how hard they point. uWho: the ending, who it is, the quiet afterwards. uMore: who is still there ---- */
const VILLAGE = `
const vec2 VR=vec2(.42,.135);
#define VC (UP?vec2(0.,.17):vec2(.31,-.13))
vec2 vat(float k){float a=k/12.*6.28318+.13;return VC+vec2(cos(a),sin(a))*VR*(UP?vec2(.92,.80):vec2(1.));}
`;
const village = act('village', { k: [.35, 0, 0, 0], who: [0, 4, 0, 0], more: more(...Array(12).fill(1)) }, (k, w) => ({ echo: .24 + .2 * k[0], trip: .22 + .5 * k[0] * (1 - w[2]), bloom: .95 }),
  (q, t) => { const n = Math.min(2, Math.floor(q / .23)), u = (q % .23) / .23, e = q > .75 ? 1 + Math.min(1, Math.floor((q - .75) / .125)) : 0, m = Array(12).fill(1), who = [9, 5, 1]; if (!e) { for (let i = 0; i < n; i++) m[who[i]] = 0; m[who[n]] = 1 - S(.62, .8, u); } else if (e === 1) m.fill(0);
    return { k: [e ? .1 : .4 + .6 * S(.1, .5, u) * (1 - S(.7, .8, u)), e === 2 ? S(0, .06, (q - .75) % .125) : 0, e ? S(0, .08, (q - .75) % .125) : 0, e ? 0 : S(.25, .5, u) * (1 - S(.7, .8, u))], who: [e === 1 ? 1 : e ? 4 : 0, who[n], e ? 0 : S(.78, .9, u), 0], more: more(...m) }; }, `${NEB}${VILLAGE}
vec4 scene(vec3 ro,vec3 rd,vec2 uv){vec2 C=VC,p=uv-C;float un=uK.x*(1.-uWho.z),sh=uK.y,e=uK.z,pt=uK.w,n=uWho.x,cal=uWho.z,r=length(p)+1e-4;float hz=UP?.36:.06;vec3 red=vec3(1.,.14,.06),gold=vec3(1.,.70,.32),blue=vec3(.36,.56,1.),c=vec3(0);float fl=.88+.08*sin(uT*2.1)+.05*sin(uT*3.7);
  float e1=e*step(abs(n-1.),.5),e3=e*step(abs(n-3.),.5),e4=e*step(abs(n-4.),.5),e2=e*step(abs(n-2.),.5);
  // the smoke of it goes up and turns over the roofs
  {vec2 q=uv-vec2(C.x,hz+(UP?.30:.26));vec3 s=neb(spin(q*vec2(1.,1.5),1.25,uT*(.03+.05*un)),mix(.60,.36,un),.38);s=mix(s,mix(blue,red,un)*dot(s,vec3(.45)),.45);float y=uv.y-hz;c+=s*(.55+.8*un)*ss(-.02,.16,y);c+=mix(blue*.5,red,un)*exp(-max(y,0.)*7.)*.30*step(0.,y);}
  // houses: only their edges and their windows, leaning in to hear
  for(int j=2;j>=0;j--){float f=float(j),x=(uv.x-C.x)*(5.2+f*2.6)+f*3.7,id=floor(x),h=h1(id+f*17.),X=fract(x)-.5,w=.33+.07*h,y=uv.y-hz+.012,H=(.10+.17*h*h)*(1.+.18*f);X+=(h-.5)*y*.9+.012*sin(y*22.+id+uT*.4);float rf=H+(.075+.05*h)*pow(max(1.-abs(X)/w,0.),.80);float d=max(abs(X)-w-.03*sin(y*30.+id*3.),(y-rf)*6.);if(y>-.03){float in_=ss(.03,-.04,d);vec3 k=mix(hue(.10+.2*h),mix(gold,red,un),.45+.3*h);float n=fbm2(vec2(X*5.+id,y*26.));
      c=mix(c,c*.10+k*(thr(abs(fract(y*46.+n*3.)-.5),.10)*.11+n*n*.12)*(1.-ss(0.,.34,y)*.6),in_*(.94-.16*f));c+=k*(thr(d,.030)*.42+exp(-abs(d)*13.)*.07)*(.55+.9*n)*(1.-.28*f)*step(0.,y);
      // one or two windows, and somebody behind them
      for(int i=0;i<2;i++){float g=h1(id*3.+f*7.+float(i)*13.);if(g<.35)continue;vec2 q=vec2((X-(g-.68)*.8*w)/5.2,y-H*(.35+.42*float(i)));float b=length(q*vec2(1.,.62));c+=mix(gold,red,un*.6)*(ss(.0085,.004,b)*1.5+.00022/(b*b+.0005))*(.65+.35*sin(uT*(.5+g)+g*40.))*(1.-.25*f)*in_;}}
    c+=mix(blue*.35,red*.6,un)*exp(-abs(y)*16.)*.05*fbm2(vec2(uv.x*5.+uT*.06+f,y*9.));}
  // the square: worn into rings by everybody walking round the same fire
  float y=hz-uv.y;if(y>0.){vec2 q=p/vec2(1.,.32);float d=length(q),a=atan(q.y,q.x),w=fbm2(q*4.);vec3 k=mix(mix(gold,red,un*.8),blue,cal*.7+.3*ss(.2,.8,d));float g=d*17.+1.4*w-uT*.05;float st=abs(fract(a/6.28318*(18.+floor(g)*5.)+.5*floor(g))-.5);
    vec3 s=k*(thr(abs(fract(g)-.5),.07)*.75+thr(st,.05)*.16+.10*w)*(exp(-d*2.0)*1.5*fl+.05);s+=k*.05/(d*d+.10)*.5*fl;for(int i=0;i<12;i++){float f=float(i),on=uMore[i/4][i%4];if(on<.02)continue;vec2 b=vat(f)-C,v=normalize(b/vec2(1.,.32)),z=(uv-vat(f))/vec2(1.,.32);float al=dot(z,v),ac=dot(z,vec2(-v.y,v.x));s*=1.-.62*on*ss(.0,.04,al)*exp(-al*2.2)*ss(.045+al*.18,.012,abs(ac+.02*sin(al*14.-uT*1.5)));}
    c=mix(c,s,ss(0.,.012,y));}
  // the light they all want
  {vec2 q=p-vec2(0.,.045);float d=length(q),fy=q.y/.16;float w=.040*ss(-.4,.1,fy)*ss(1.1,.0,fy)*(1.-.75*sh),fx=q.x+.018*sin(fy*5.-uT*4.)*fy+.02*(n2(vec2(q.x*20.,q.y*16.-uT*1.8))-.5);vec3 k=mix(gold,blue,cal*.35);c+=k*(1.-.6*sh)*fl*(ss(w,w*.1,abs(fx))*2.0*ss(-.42,-.2,fy)+.0065/(d*d+.006)+rays(q/(d+1e-4),8.,uT*.08)*exp(-d*4.2)*(.7+.5*un));}
  for(int i=0;i<12;i++){float f=float(i),on=uMore[i/4][i%4];vec2 s=vat(f)+vec2(0.,UP?.075:.105);float it=step(abs(f-uWho.y),.5);
    if(sh>.01){vec2 q=uv-s;c+=gold*sh*on*(.0011/(dot(q,q)+.0016)*(.8+.2*sin(uT*2.+f)));vec2 b=C-s;float h=sat(dot(q,b)/dot(b,b));c+=gold*thr(length(q-b*h)-.006*sin(h*20.-uT*2.),.0012)*sh*.30*on;}
    // every finger in the square
    if(pt>.01&&on>.02&&it<.5){vec2 t=vat(uWho.y)+vec2(0.,UP?.09:.125),b=t-s,q=uv-s;float h=sat(dot(q,b)/dot(b,b));float dd=length(q-b*h-vec2(0.,.05*sin(h*PI)));c+=red*pt*(thr(dd,.0013)*(.35+1.6*exp(-pow((h-fract(uT*.55+f*.13))*7.,2.)))+exp(-dd*70.)*.10);}
    if(it>.5&&pt>.01){vec2 q=uv-s-vec2(0.,.02);c+=vec3(1.,.95,.85)*pt*on*(.0020/(dot(q,q)+.004)+rays(normalize(q),7.,uT*.1)*exp(-length(q)*8.)*.6);}}
  if(cal>0.){c=mix(c,c*vec3(.55,.72,1.05)+blue*.02,cal*.75);}
  if(e1>0.){float d=abs(r-(.05+.5*fract(uT*.10)));c*=1.-.35*e1;c+=blue*thr(d,.004)*exp(-r*3.)*e1*.5;}
  if(e2>0.)c+=red*e2*exp(-abs(length(p*vec2(1.,1.7))-.40)*9.)*.35*(.5+.7*n2(vec2(atan(p.y,p.x)*4.,uT*.5)));
  if(e3>0.)c+=gold*e3*exp(-max(uv.y-hz,0.)*3.)*step(hz,uv.y)*.30;
  return vec4(c,60.);}`, grains(18));

/* ---- the desk. Kept plain on purpose, until it is seen from further off. uK: how far back one stands, the lamp, the end, the stamp. uWho: the ending, how many are signed, how many are opened again ---- */
const FILES = ['reid', 'hume', 'pyrrho', 'strawson', 'bergson', 'socrates', 'hobbes', 'libet', 'eubulides'];
const desk = act('desk', { k: [0, 1, 0, 0], who: [0, 0, 0, 0] }, (k) => ({ bloom: .8 + .2 * k[0], echo: .10 + .22 * k[0], trip: .04 + .42 * k[0], vig: .5 }),
  (q) => { const e = q > .75 ? 1 + Math.min(1, Math.floor((q - .75) / .125)) : 0, n = e ? 8 : Math.min(8, q / .4 * 8); return { k: [S(.46, .70, q), 1, e ? S(0, .08, (q - .75) % .125) : 0, 0], who: [e === 1 ? 1 : e ? 2 : 0, Math.floor(n), e === 2 ? S(0, .08, (q - .75) % .125) : 0, 0] }; }, `${NEB}
float cell(vec2 i){return h2(i*1.7+11.);}
// the desk as whoever sits at it sees it: a slope with the paper on it, the lamp behind, a pile on either hand. x right, y up, z away
const vec2 SL=vec2(.8660,.5);const vec3 LP=vec3(.06,.70,.50);
float DN,UPS,ST;int MT;
float bx(vec3 p,vec3 b,float r){p=abs(p)-b+r;return length(max(p,0.))+min(max(p.x,max(p.y,p.z)),0.)-r;}
vec3 slope(vec3 p){p-=vec3(0.,.28,0.);return vec3(p.x,dot(p.yz,vec2(SL.y,SL.x)),dot(p.yz,vec2(SL.x,-SL.y)));}   // across, up the slope, off it
vec3 stampq(vec3 l){l-=vec3(.150+.115*UPS,-.225+.215*UPS,.022+.215*UPS);l.xy=rot(.22)*l.xy;l.yz=rot(.34*UPS)*l.yz;l.xz=rot(-.30*UPS)*l.xz;return l;}
float map(vec3 p){float d=p.y;MT=0;d=max(d,bx(p-vec3(0.,-.05,.06),vec3(1.32,.05,.98),.012));vec3 l=slope(p);float a;
  a=max(bx(l-vec3(0.,0.,-.035),vec3(.44,.44,.035),.012),-p.y);a=min(a,bx(l-vec3(0.,-.425,.012),vec3(.44,.014,.016),.006));if(a<d){d=a;MT=1;}
  {vec3 q=l;q.xy=rot(.035*(h1(floor(DN))-.5))*q.xy;q.z-=.010+.012*pow(min(length(q.xy)/.45,1.1),4.)+.004*sin(q.x*9.+q.y*5.);a=bx(q-vec3(0.,.02,0.),vec3(.272,.362,.0025),.002);vec3 w=l;w.xy=rot(-.05)*w.xy;a=min(a,bx(w-vec3(.012,.015,.004),vec3(.275,.365,.004),.002));if(a*.9<d){d=a*.9;MT=2;}}
  {vec3 q=stampq(l);float r=length(q.xy),b=bx(q-vec3(0.,0.,.020),vec3(.092,.050,.018),.008),n=length(vec2(max(abs(q.z-.085)-.05,0.),r))-.021-.018*pow(min(abs(q.z-.080)/.05,1.),2.),k=length((q-vec3(0.,0.,.165))*vec3(1.,1.,.86))-.046;a=min(min(b,n*.7),k);if(a<d){d=a;MT=3;}}
  for(int j=0;j<2;j++){float n=j==0?8.-DN:DN,H=.046;if(n<.02)continue;vec3 q=p-vec3(j==0?-.80:.82,0.,.20);float i=clamp(floor(q.y/H),0.,ceil(n)-1.),h=h1(i*3.7+float(j)*9.);q.y-=(i+.5)*H+.25*max(i+1.-n,0.);q.x+=(h-.5)*.05;q.xz=rot((h-.5)*.22+(j==0?.10:-.12))*q.xz;a=bx(q,vec3(.235,H*.44,.315),.006)*.85;if(a<d){d=a;MT=j==0?4:5;}}
  // the lamp: brass foot and stalk, a trough of green glass
  {vec3 q=p-vec3(.06,0.,.78);a=min(length(vec2(length(q.xz),max(abs(q.y-.012)-.004,0.)))-.004-.115*step(q.y,.03),length(vec2(length(q.xz),max(q.y-.78,0.)))-.010);a=max(length(q.xz)-.13,q.y-.022-.02*ss(.13,.03,length(q.xz)));a=min(a,length(vec3(q.x,max(abs(q.y-.40)-.38,0.),q.z))-.011);if(a<d){d=a;MT=6;}
    q=p-vec3(.06,.80,.56);float g=abs(length(q.yz*vec2(1.,.86))-.135)-.006;g=max(g,-q.y-.045);g=max(g,abs(q.x)-.33);if(g*.8<d){d=g*.8;MT=7;}}
  // an ink bottle, a tin with the red pad
  {vec3 q=p-vec3(-.36,0.,.62);a=min(max(length(q.xz)-.062,abs(q.y-.045)-.045)-.006,max(length(q.xz)-.030,abs(q.y-.11)-.025));if(a<d){d=a;MT=8;}q=p-vec3(.60,.018,-.36);q.xz=rot(.3)*q.xz;a=bx(q,vec3(.12,.018,.085),.006);if(a<d){d=a;MT=9;}}
  return d;}
float shade(vec3 p){vec3 d=LP-p;float L=length(d),t=.03,s=1.;d/=L;for(int i=0;i<16;i++){float h=map(p+d*t);if(MT==7||MT==6)h=.05;s=min(s,9.*h/t);t+=clamp(h,.02,.12);if(t>L-.06||s<.02)break;}return sat(s);}
float wood(vec3 p,float k){float n=n2(vec2(p.x*1.3,p.z*3.)*k),g=fbm2(vec2(p.x*2.2*k+n*.5,p.z*34.*k+3.*n));return .45+.55*g+.35*thr(abs(fract((p.z*5.+n*1.6)*k)-.5),.10);}
vec4 scene(vec3 ro,vec3 rd,vec2 uv){vec2 C=UP?vec2(0.,.22):vec2(.29,-.02);float R=uK.x,e=uK.z,st=uK.w,n=uWho.x,e1=e*step(abs(n-1.),.5),e2=e*step(abs(n-2.),.5),e3=e*step(abs(n-3.),.5);vec3 lampc=vec3(1.,.86,.62),cold=vec3(.42,.56,.90),red=vec3(1.,.12,.08),c=vec3(0);
  // one steps back: the same picture, but everything it was part of
  float z=mix(1.,11.,R*R);vec2 p=(uv-C)*z;float done=uWho.y,back=uWho.z;
  // the wall of windows, every one with a paper of its own
  {vec2 g=(uv-C)*mix(9.,15.,R)+vec2(0.,uT*.02*R);float pr=1.+.22*R*length(uv-C);g*=pr;vec2 i=floor(g),q=fract(g)-.5;float h=cell(i),on=step(.20,h);float gone=step(cell(i+31.),done/8.*(.30+.55*R))*(1.-step(cell(i+77.),back*1.02));float d=max(abs(q.x)-.30,abs(q.y)-.36);float in_=ss(.03,-.03,d);
    vec3 k=mix(lampc,cold,h*.8);float bl=.55+.45*sin(uT*(.2+h*.4)+h*40.);vec3 w=k*on*(1.-gone)*(in_*(.16+.40*h*bl)*(.6+.6*ss(-.36,.36,-q.y))+exp(-max(d,0.)*9.)*.09);w+=red*gone*on*(thr(d,.035)*.30+in_*.022);w+=k*thr(abs(q.x),.012)*in_*on*(1.-gone)*.12;
    float vis=mix(.62*ss(-.24,.05,uv.y-C.y)*(UP?1.:mix(.35,1.,ss(-.25,.15,uv.x))),1.,ss(.02,.6,R));c+=w*vis*(1.-.25*e1);
    // a thread from the desk to each one it put out
    if(R>.05&&gone*on>.5){vec2 s=(i+.5)/pr/mix(9.,15.,R);float a=abs(atan((uv-C).y,(uv-C).x)-atan(s.y,s.x));c+=red*.05*R*in_;}
    float rr=length(uv-C);vec2 u=(uv-C)/(rr+1e-4);c+=red*R*(1.-back)*pow(n2(u*34.),6.)*exp(-rr*2.2)*1.5;c+=neb((uv-C)*1.5+vec2(0.,uT*.03),mix(.62,.02,done/8.*(1.-back)),.25)*R*.42;}
  // the desk
  if(z<9.5){float al=1.-ss(.55,.95,R),lit=uK.y;DN=done;UPS=uK.y*(1.-st);vec3 o=vec3(0.,1.28,-1.732),d=normalize(vec3(p.x,p.y*.866-1.25*.5,p.y*.5+1.25*.866));
    float t=.6,h=1.;int m=-1;for(int i=0;i<int(44.*uQ)+34;i++){h=map(o+d*t);if(h<.0007*t+.0004){m=MT;break;}t+=h*.92;if(t>5.5)break;}
    vec3 k=vec3(0.);float cov=0.;
    if(m>=0){cov=1.;vec3 P=o+d*t,l=slope(P),N=vec3(0.);vec2 e_=vec2(1.,-1.)*(.0009*t);for(int i=0;i<4;i++){vec3 s_=i==0?e_.xyy:i==1?e_.yyx:i==2?e_.yxy:e_.xxx;N+=s_*map(P+s_);}N=normalize(N);
      vec3 L=LP-P;float ld=length(L);L/=ld;vec3 H=normalize(L-d);float nl=sat(dot(N,L)),at=.36/(ld*ld*.80+.16)*ss(-.35,.45,L.y),sh=m==7?1.:shade(P+N*.006),sp=pow(sat(dot(N,H)),40.),fr=pow(1.-sat(-dot(N,d)),4.);vec3 al_=vec3(.3),amb=cold*.020+lampc*.022*lit;float gl=.25;
      if(m==0){float w=wood(P,1.);al_=mix(vec3(.10,.035,.014),vec3(.36,.155,.060),w);gl=.7*(.5+.5*w);sp=pow(sat(dot(normalize(N+vec3(.05*(w-.5),0.,.05*(n2(P.xz*40.)-.5))),H)),60.);
        // ring marks of cups, and the scratches of years
        float rg=length(P.xz-vec2(.36,-.42));al_*=1.-.40*thr(rg-.075,.004)*step(.3,n2(P.xz*14.));al_*=1.-.25*thr(abs(fract((P.x*.7+P.z*.4)*6.+n2(P.xz*3.)*2.)-.5),.006);}
      else if(m==1){if(l.z>-.004&&l.y>-.41){al_=vec3(.030,.080,.060)*(.7+.6*n2(l.xy*160.))*(.8+.4*fbm2(l.xy*5.));gl=.05;float b_=max(abs(l.x)-.405,abs(l.y)-.40);al_=mix(al_,vec3(.42,.27,.09),thr(b_+.012,.0022));if(b_>.0){al_=mix(vec3(.10,.035,.014),vec3(.34,.14,.055),wood(vec3(l.x,0.,l.y)*1.3,1.));gl=.6;}}else{al_=mix(vec3(.10,.035,.014),vec3(.34,.14,.055),wood(P*1.3,1.));gl=.6;}}
      else if(m==2){vec2 v=rot(.035*(h1(floor(done))-.5))*l.xy-vec2(0.,.02);float fi=fbm2(v*vec2(16.,44.)),id=floor(done);al_=vec3(.86,.76,.59)*(.84+.20*fi-.14*n2(v*5.+id*3.))*(1.-.30*ss(.30,.46,length(v*vec2(1.2,1.))));gl=.04;
        // printed form: a heading, ruled lines, and what a hand has filled in
        if(abs(v.x)<.27&&abs(v.y)<.36){float ink=0.;ink=max(ink,ss(.0014,.0004,abs(max(abs(v.x)-.245,abs(v.y)-.335))));
          {vec2 q=v-vec2(.075,.275);float w=step(abs(q.x),.145)*step(.30,n2(vec2(q.x*70.,1.)));ink=max(ink,ss(.017,.013,abs(q.y))*w*step(.34,n2(vec2(q.x*230.,q.y*90.)))*.9);}
          float ln=(v.y+.30)*30.,row=floor(ln),fy=fract(ln),x0=row>10.5?-.005:-.215,x1=.215;if(row>=0.&&row<16.&&v.y<.245){float in_=step(x0,v.x)*step(v.x,x1);ink=max(ink,in_*ss(.05,.02,abs(fy-.12))*.45);
            float ha=h1(row*7.+id*13.),en=mix(x0+.06,x1,.35+.65*ha),wv=n2(vec2(v.x*44.+row*9.,row*3.+id*5.)),y_=fy-.36-.10*sin(v.x*210.+row*5.+3.*n2(vec2(v.x*60.,row)))-.16*(n2(vec2(v.x*120.,row*7.+id))-.5);ink=max(ink,in_*step(v.x,en)*ss(.30,.36,wv)*ss(.10,.045,abs(y_))*.95);}
          al_=mix(al_,vec3(.035,.030,.050),ink);
          float fr_=max(abs(v.x+.130)-.098,abs(v.y-.155)-.122);al_=mix(al_,vec3(.93,.88,.76)*.8,ss(.012,.010,fr_));al_=mix(al_,vec3(.020,.018,.016)+.03*fi,ss(.002,-.001,fr_));al_*=1.-.3*ss(.016,.012,fr_)*ss(.008,.012,fr_);
          vec2 q=rot(.22)*(v-vec2(.150,-.245));float tb=max(abs(q.x)-.090,abs(q.y)-.046);float mk=ss(.004,.001,abs(tb+.004))+ss(.002,.0,abs(tb+.013))*.8+step(tb,-.018)*step(abs(q.y),.018)*step(.42,n2(vec2(q.x*85.,q.y*30.)));al_=mix(al_,vec3(.50,.02,.02),sat(st*mk*(.45+.8*n2(q*70.))));}}
      else if(m==3){vec3 q=stampq(l);if(q.z<.006)al_=vec3(.45,.015,.012);else if(q.z<.040){al_=vec3(.055,.030,.018)*(.7+.6*n2(q.xy*60.));gl=.5;}else{al_=mix(vec3(.12,.030,.010),vec3(.40,.13,.040),.4+.6*n2(vec2(atan(q.y,q.x)*2.,q.z*46.)));gl=1.6;if(abs(q.z-.052)<.007){al_=vec3(.75,.50,.18);gl=2.2;}}}
      else if(m==4||m==5){float H_=P.y/.046,i=floor(H_),h_=h1(i*3.7+(m==5?9.:0.));bool top=N.y>.7;al_=mix(vec3(.50,.38,.23),mix(vec3(.30,.33,.30),vec3(.46,.25,.15),h1(i*5.1)),.65)*(.8+.3*n2(P.xz*24.));if(!top){float e2_=abs(fract(H_)-.5);if(e2_<.32)al_=vec3(.80,.72,.58)*(.55+.45*step(.35,fract(H_*9.+.4*n2(vec2(P.x*20.+P.z*20.,i)))));}
        gl=.10;if(m==5&&!top){float rm=ss(.045,.035,abs(P.x-.80-.05*(h_-.5)));al_=mix(al_,vec3(.55,.02,.02),rm*.85);}}
      else if(m==6){al_=vec3(.55,.34,.12);gl=2.4;}
      else if(m==8){al_=vec3(.012,.018,.035);gl=2.2;}
      else if(m==9){al_=N.y>.7&&bx(vec3(rot(.3)*(P.xz-vec2(.60,-.36)),0.).xzy,vec3(.105,1.,.07),.0)<0.?vec3(.38,.012,.012)*(.7+.6*n2(P.xz*150.)):vec3(.09,.10,.11);gl=N.y>.7?.3:1.;}
      k=al_*(lampc*nl*at*sh*lit*3.1+amb+vec3(1.,.72,.42)*lit*(.16*sat(dot(N,normalize(vec3(-.35,.55,-.75))))+.05)*exp(-dot(P-vec3(0.,.3,-.1),P-vec3(0.,.3,-.1))*1.5))+lampc*pow(sat(dot(N,normalize(normalize(vec3(-.5,.8,-.35))-d))),36.)*gl*.10*lit+lampc*sp*gl*sh*at*lit*1.1+cold*fr*gl*.10;
      if(m==7){float in_=step(P.y,LP.y+.02),z_=sat(-dot(N,d));vec3 gn=vec3(.05,.42,.24);float th=.5+.5*sin(P.x*30.+2.*n2(P.xz*20.));float dn_=ss(.17,-.05,P.y-.80),ex=abs(P.x-.06);k=mix(vec3(.012,.13,.075),vec3(.16,.85,.42),dn_*dn_)*lit*(.18+.80*pow(z_,1.2))*(.9+.1*th)*(1.-.45*ss(.10,.33,ex))+lampc*lit*exp(-ex*ex*26.)*dn_*vec3(.30,.55,.30)*.55+vec3(.9,1.,.85)*pow(sat(dot(reflect(d,N),normalize(vec3(-.5,.75,-.5)))),50.)*.55+gn*fr*.5;k+=lampc*lit*ss(.022,.0,P.y-.757)*1.1;k=mix(k,vec3(.60,.38,.13)*(.25+1.6*pow(sat(dot(reflect(d,N),normalize(vec3(-.3,.8,-.5)))),6.))*lit,ss(.312,.318,ex));}
      k*=1.-.75*ss(.9,1.5,length(P.xz-vec2(0.,.1)));}
    // the light itself hangs in the air under the glass, with dust in it
    {float b_=dot(LP-o,d);vec3 q=o+d*min(b_,t)-LP;float r2=dot(q,q);k+=lampc*lit*(.0045/(r2+.02))*(.7+.6*fbm2(p*4.+vec2(uT*.04,-uT*.03)));vec2 g=p*38.+vec2(uT*.12,uT*.05);float s_=h2(floor(g));k+=lampc*lit*step(.94,s_)*ss(.10,.0,length(fract(g)-.5))*exp(-r2*2.2)*.35;}
    float sd=1.-ss(.80,1.25,abs(p.x));c=mix(c,c*(1.-cov*al)+k*al*mix(1.,sd,ss(.0,.3,R)),1.);}
  // from here it is one lit window among the rest
  if(R>.3){float rr=length(uv-C);vec3 k=mix(lampc,red,.45*(1.-back)*done/8.);c+=k*(.0016/(rr*rr+.0012)+.012/(rr*rr+.05)*.35)*ss(.3,.9,R);}
  if(e1>0.){float w=abs(fract((uv.y-C.y)*7.-uT*.10)-.5);c*=1.-.35*e1;c+=red*thr(w,.04)*.12*e1;}
  if(e2>0.){float rr=length(uv-C);vec2 u=(uv-C)/(rr+1e-4);c+=lampc*(rays(u,7.,uT*.05)*exp(-rr*1.7)*.9+thr(abs(rr-fract(uT*.09)*1.2),.006)*.35)*e2;}
  if(e3>0.){c*=1.-.55*e3*ss(.5,.05,length(uv-C));vec2 q=uv-C-vec2(.0,-.02);float b=max(abs(q.x)-.07-.02*q.y,abs(q.y)-.20);c+=lampc*e3*(ss(.01,-.01,b)*.8+exp(-max(b,0.)*11.)*.42);}
  return vec4(c,60.);}`, { ...grains(19, 'walk', 4.4), relics: ['skull'],
  // every file is somebody. The one in hand looks out of it, and a signature takes the flesh off
  cast(p, s) { const g = s.game?.desk, k = g?.k || [0, 1, 0, 0], w = g?.who || [0, 0, 0, 0], h = 1 - SS(.02, .16, k[0]); if (h < .01) return []; const z = 1 + 10 * k[0] ** 4, C = s.tall ? [0, .22] : [.29, -.02];
    return [put(s, null, C[0] - .062 / z, C[1] + .098 / z, .155 / z, { id: FILES[Math.floor(w[1]) % FILES.length], here: h, bone: k[3] ? .25 + .85 * k[3] : 0, gain: .95, turn: [.25 * Math.sin(s.t * .4), .05 * Math.sin(s.t * .3)], blink: Math.max(0, Math.sin(s.t * .9) - .97) * 33, eyes: .4, seed: 3 + w[1] })]; } });

/* ---- the one who has not been asked. uK: which of the two is looked at (this one, that one), the end, a breath. uWho: the ending, a good day or a bad one, how much of it is left ---- */
const unborn = act('unborn', { k: [.5, .5, 0, 0], who: [0, 0, 0, 0] }, (k, w) => ({ bloom: .95, echo: .28 + .2 * k[2], trip: .25 + .35 * w[2] + .3 * k[2] }),
  (q, t) => { const e = q > .75 ? 1 + Math.min(1, Math.floor((q - .75) / .125)) : 0, d = q < .5 ? 1 + (Math.floor(q / .125) % 2) : 0, a = e ? .5 : q < .5 ? 1 : 1 - S(.5, .58, q); return { k: [a, 1 - a, e ? S(0, .08, (q - .75) % .125) : 0, 0], who: [e, d, d ? Math.sin((q % .125) / .125 * Math.PI) : 0, 0] }; }, `${NEB}
vec4 scene(vec3 ro,vec3 rd,vec2 uv){vec2 A=UP?vec2(-.13,.43):vec2(.15,.10),B=UP?vec2(.16,.33):vec2(.60,.04);float e=uK.z,n=uWho.x,e1=e*step(abs(n-1.),.5),e2=e*step(abs(n-2.),.5),e3=e*step(abs(n-3.),.5),la=uK.x,lb=uK.y,dy=uWho.y,dk=uWho.z;A=mix(A,mix(A,B,.5),e1);B=mix(B,mix(A,B,.5),e2);
  vec3 gold=vec3(1.,.74,.42),rose=vec3(1.,.36,.42),blue=vec3(.34,.54,1.),moon=vec3(.76,.86,1.),c=vec3(0);vec2 a=uv-A,b=uv-B;float ra=length(a)+1e-4,rb=length(b)+1e-4;
  // the border between them is where neither has happened
  float ed=(ra-(UP?.20:.27)*(1.+e1*2.2-e2*.95))-(rb-(UP?.20:.27)*(1.+e2*2.2-e1*.95))+.05*(fbm2(uv*3.+uT*.05)-.5);float L=ss(.05,-.05,ed);
  // on this side: warm, full of vessels, and it beats
  {float be=pow(.5+.5*sin(uT*1.9),6.)*.6+pow(.5+.5*sin(uT*1.9-1.1),8.)*.4;vec2 q=spin(a,.85,uT*.03);vec3 s=neb(q*.95,.34+.05*sin(uT*.1),.26)*.95+neb(q*2.1+4.,.46,.2)*.4;vec2 w=vec2(fbm2(a*4.+uT*.03),fbm2(a*4.+9.));float ve=abs(fbm2(a*3.4+w*1.6)-.47);s+=mix(rose,gold,w.x)*(thr(ve,.0045)*.60+exp(-ve*46.)*.13)*ss(.05,.30,ra)*(.55+.7*be);
    vec3 d=dy<1.5?gold:blue;s=mix(s,s*.55+d*(rays(a/ra,7.,uT*.08)*1.5+.030/(ra*ra+.05)*.5)*exp(-ra*1.7),dk*.85);float R=(UP?.17:.215)*(1.+.02*be);float w2=ra-R*(1.+.05*sin(atan(a.y,a.x)*3.+uT*.5));s+=mix(gold,rose,.4)*(thr(w2,.004)*.9+exp(-abs(w2)*20.)*.28);s*=.42+.75*la+.6*e1;s*=exp(-max(ra-.35,0.)*1.1*(1.-e1));c+=s*L;}
  // on that side: water that nobody has touched
  {vec2 q=vec2(b.x,b.y);float y=.02-b.y;vec3 s=neb(vec2(q.x,abs(b.y-.02))*1.3+vec2(3.,7.),.04,.16)*(b.y>.02?.55:.30);vec2 q2=vec2(q.x,abs(b.y-.02));vec2 g=q2*30.;vec2 i=floor(g);float h=h2(i+3.);s+=moon*step(.80,h)*.0040/(dot(fract(g)-.5,fract(g)-.5)+.0035)*(.6+.4*sin(uT*.5+h*50.))*(b.y>.02?.8:.35);
    if(y>0.){float z=1./(y+.05),n=n2(vec2(q.x*z*2.2,z*5.+uT*.10)),m=n2(vec2(q.x*z*5.,z*11.-uT*.12));s+=moon*thr(n*.6+m*.4-.52,.030)*(exp(-pow(q.x/(.05+y*.55),2.))*1.1+.10)*ss(0.,.05,y);}s+=moon*(thr(b.y-.02,.0025)*.5+exp(-abs(b.y-.02)*22.)*.14)*exp(-q.x*q.x*9.);s+=moon*(.0040/(rb*rb+.012)*.35);float R=(UP?.17:.215);s+=moon*(thr(rb-R,.0022)*.7+exp(-abs(rb-R)*24.)*.16)*(.35+.65*ss(-.9,.6,sin(atan(b.y,b.x)+uT*.13)));s*=.50+.75*lb+.7*e2;s*=exp(-max(rb-.45,0.)*.8*(1.-e2));c+=s*(1.-L);}
  c+=mix(gold,moon,.5+.5*sin(uv.y*9.+uT*.4))*(thr(ed,.010)*.60+exp(-abs(ed)*18.)*.16)*(1.-e1)*(1.-e2)*exp(-abs(uv.y-A.y)*1.2);
  if(e3>0.){float w=length(uv-mix(A,B,.5));c*=1.-.35*e3;for(int j=0;j<4;j++){float f=fract(uT*.10+float(j)*.25);c+=mix(gold,moon,f)*thr(w-f*.75,.0035)*(1.-f)*(1.-f)*e3;}}
  if(e1>0.)c+=gold*(rays(a/ra,6.,uT*.05)*exp(-ra*1.5)*.9+.010/(ra*ra+.04)*.5)*e1;
  return vec4(c,60.);}`, { relics: ['heart'], folk: ['sprint'], dust: { a: 20, firm: 1, n: 1, size: .6, gain: 5 },
  // on one side something has begun to beat. On the other there is nothing that could stop
  cast(p, s) { const g = s.game?.unborn, k = g?.k || [.5, .5, 0], n = g?.who[0] || 0, m = n === 1 ? k[2] / 2 : 0, A = s.tall ? [-.13 + .29 * m, .30 - .10 * m] : [.09 + .46 * m, .10 - .06 * m], h = SS(.1, .6, k[0]) * (n === 2 ? 1 - k[2] : 1); return h < .01 ? [] : [put(s, 'heart', A[0], A[1] + (s.tall ? .01 : .02), (s.tall ? .30 : .40) * (1 + .5 * (n === 1 ? k[2] : 0)), { here: h, beat: beat('unborn', s.t, 140 - 60 * (n === 1 ? k[2] : 0), h * .5), turn: [.25 * Math.sin(s.t * .3) + s.mx * .3, 0, 0], gain: .42 + .4 * (n === 1 ? k[2] : 0), through: .02, seed: 7 })]; } });

export default { shards, sums, veil, village, desk, unborn };
