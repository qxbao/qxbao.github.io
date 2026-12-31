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
// the eight papers, filled in by hand. Whoever takes the time can read them
const PAPERS = {
  vi: ['ĐƠN XIN Ở LẠI', ['Người nộp', 'bà N., 67 tuổi'], ['Nơi ở', 'phòng 12, tầng ba'], ['Đã ở', 'ba mươi mốt năm'], ['Lý do', 'ánh sáng buổi sáng'], '~',
    'DANH SÁCH CHỜ', ['1', 'ông T., đến ngày 3'], ['2', 'chị em nhà L., ngày 3'], ['3', 'cô H., đến ngày 5'], ['4', 'một người không rõ tên'], '~',
    'ĐƠN NỘP TRỄ', ['Người nộp', 'anh V.'], ['Hạn', 'ngày 11'], ['Nộp', 'ngày 15'], ['Lý do', 'nằm viện năm ngày'], '~',
    'ĐƠN NỘP TRỄ', ['Người nộp', 'cô V.'], ['Hạn', 'ngày 11'], ['Nộp', 'ngày 15'], ['Lý do', 'chăm anh trai'], '~',
    'BỐN MƯƠI BỘ', ['Gộp theo', 'quy định số 4'], ['Số bộ', 'bốn mươi'], ['Đã đọc', ''], ['Kèm theo', 'một bức vẽ'], '~',
    'TỜ KHAI', ['Người nộp', 'ông K.'], ['Ghi chú', 'xin gọi cho tôi'], ['', 'trước khi quyết định,'], ['', 'lúc nào cũng được'], '~',
    'THƯ TRẢ VỀ', ['Người nhận', 'bà N.'], ['Địa chỉ', 'phòng 12, tầng ba'], ['Kết quả', 'không có người ở'], ['', 'địa chỉ này'], '~',
    'HỒ SƠ', ['Họ tên', ''], ['Ngày sinh', ''], ['Nơi ở', ''], ['Lý do', '']],
  en: ['REQUEST TO STAY', ['Name', 'Mrs N., aged 67'], ['Address', 'room 12, third floor'], ['Lived there', 'thirty-one years'], ['Reason', 'the morning light'], '~',
    'WAITING LIST', ['1', 'Mr T., came on the 3rd'], ['2', 'the L. sisters, the 3rd'], ['3', 'Miss H., on the 5th'], ['4', 'one, name not known'], '~',
    'LATE REQUEST', ['Name', 'Mr V.'], ['Due', 'the 11th'], ['Received', 'the 15th'], ['Reason', 'five days in hospital'], '~',
    'LATE REQUEST', ['Name', 'Miss V.'], ['Due', 'the 11th'], ['Received', 'the 15th'], ['Reason', 'nursing my brother'], '~',
    'FORTY FILES', ['Joined under', 'rule no. 4'], ['Number', 'forty'], ['Read', ''], ['Enclosed', 'one drawing'], '~',
    'STATEMENT', ['Name', 'Mr K.'], ['Notes', 'please call me'], ['', 'before you decide,'], ['', 'at any hour'], '~',
    'RETURNED LETTER', ['To', 'Mrs N.'], ['Address', 'room 12, third floor'], ['Result', 'nobody lives'], ['', 'at this address'], '~',
    'FILE', ['Name', ''], ['Born', ''], ['Address', ''], ['Reason', '']] };
async function papers(gl) {
  const W = 512, H = 682, c = document.createElement('canvas'), g = c.getContext('2d'); c.width = W * 4; c.height = H * 2; g.fillStyle = '#000'; g.fillRect(0, 0, c.width, c.height);
  await new FontFace('Hand', `url(${new URL('../../fonts/hand.woff2', import.meta.url)})`).load().then((f) => document.fonts.add(f)).catch(() => {});
  await Promise.all(['700 30px Head', '400 20px Text', 'italic 400 20px Text'].map((f) => document.fonts.load(f, 'ĐƠN xin ở').catch(() => 0)));
  const all = PAPERS[document.documentElement.lang === 'en' ? 'en' : 'vi']; let page = [], n = 0;
  const lay = () => { const x = (n % 4) * W, y = Math.floor(n / 4) * H, one = (a) => (Math.sin((n + 1) * 91.7 + a * 37.3) * 43758.5 % 1 + 1) % 1; g.fillStyle = g.strokeStyle = '#fff'; g.textBaseline = 'alphabetic';
    g.font = '700 27px Head, "Playfair Display", serif'; g.textAlign = 'center'; const k = Math.min(1, 262 / g.measureText(page[0]).width); g.save(); g.translate(x + 354, y + 76); g.scale(k, 1); g.fillText(page[0], 0, 0); g.restore(); g.font = '400 15px Text, Alegreya, serif'; g.fillText(`N° ${String(1888 * 7 + n * 131)}`, x + 354, y + 104); g.fillRect(x + 232, y + 118, 244, 1.5); g.fillRect(x + 232, y + 122, 244, .8);
    // three short lines beside the picture, printed; under it what was written
    for (let i = 0; i < 5; i++) { g.globalAlpha = .75; g.fillRect(x + 232, y + 160 + i * 31, 244, 1); } g.textAlign = 'left'; g.globalAlpha = 1; g.font = 'italic 400 20px Text, Alegreya, serif'; for (let i = 0; i < 5; i++) if (n < 7 && one(i) > .25) g.fillText(['✓', '1888', '—', 'x', '§ 4'][Math.floor(one(i + 9) * 5)], x + 240 + 170 * one(i + 20), y + 155 + i * 31);
    page.slice(1).forEach(([a, b], i) => { const Y = y + 356 + i * 58; g.globalAlpha = .8; g.font = '400 18px Text, Alegreya, serif'; g.fillText(a, x + 44, Y); g.fillRect(x + 44, Y + 8, 430, 1.2); g.globalAlpha = 1; g.font = '400 25px Hand, Alegreya, serif'; g.save(); g.translate(x + 148 + 10 * one(i + 3), Y + 1); g.rotate(-.012 - .02 * one(i + 5)); const w = g.measureText(b).width; g.scale(Math.min(1, 322 / (w || 1)), 1); g.fillText(b, 0, 0); g.restore(); });
    if (n === 4) { g.lineWidth = 2.2; g.beginPath(); g.arc(x + 390, y + 500, 17, 0, 7); g.moveTo(x + 390, y + 517); g.lineTo(x + 391, y + 556); g.moveTo(x + 364, y + 532); g.lineTo(x + 418, y + 528); g.moveTo(x + 372, y + 588); g.lineTo(x + 391, y + 556); g.lineTo(x + 408, y + 586); g.moveTo(x + 440, y + 586); g.lineTo(x + 440, y + 548); g.lineTo(x + 462, y + 530); g.lineTo(x + 484, y + 548); g.lineTo(x + 484, y + 586); g.stroke(); }
    if (n !== 7) { g.lineWidth = 2; g.beginPath(); let px = x + 60, py = y + 622; g.moveTo(px, py); for (let i = 0; i < 9; i++) g.quadraticCurveTo(px + 6 + 12 * one(i), py - 34 * one(i + 30), px += 13 + 7 * one(i + 40), py + 6 * (one(i + 50) - .5)); g.stroke(); } n++; page = []; };
  for (const x of all) x === '~' ? lay() : page.push(x); lay();
  const t = gl.createTexture(), P = [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]; gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, c); for (const [k, v] of P) gl.texParameteri(gl.TEXTURE_2D, k, v); gl.generateMipmap(gl.TEXTURE_2D); return { uZi: t };
}
const desk = act('desk', { k: [0, 1, 0, 0], who: [0, 0, 0, 0] }, (k) => ({ bloom: .8 + .2 * k[0], echo: .10 + .22 * k[0], trip: .04 + .42 * k[0], vig: .5 }),
  (q) => { const e = q > .75 ? 1 + Math.min(1, Math.floor((q - .75) / .125)) : 0, n = e ? 8 : Math.min(8, q / .4 * 8); return { k: [S(.46, .70, q), 1, e ? S(0, .08, (q - .75) % .125) : 0, 0], who: [e === 1 ? 1 : e ? 2 : 0, Math.floor(n), e === 2 ? S(0, .08, (q - .75) % .125) : 0, Math.min(7, Math.floor(n))] }; }, `${NEB}
uniform sampler2D uZi;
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
  {vec3 q=stampq(l);float r=length(q.xy),b=length(vec2(max(length(q.xy*vec2(.56,1.))-.040,0.),max(abs(q.z-.018)-.011,0.)))-.007,n=length(vec2(max(abs(q.z-.085)-.05,0.),r))-.021-.018*pow(min(abs(q.z-.080)/.05,1.),2.),k=length((q-vec3(0.,0.,.165))*vec3(1.,1.,.86))-.046;a=min(min(b,n*.7),k);if(a<d){d=a;MT=3;}}
  for(int j=0;j<2;j++){float n=j==0?8.-DN:DN,H=.046;if(n<.02)continue;vec3 q=p-vec3(j==0?-.80:.82,0.,.20);float i=clamp(floor(q.y/H),0.,ceil(n)-1.),h=h1(i*3.7+float(j)*9.);q.y-=(i+.5)*H+.25*max(i+1.-n,0.);q.x+=(h-.5)*.05;q.xz=rot((h-.5)*.22+(j==0?.10:-.12))*q.xz;a=bx(q,vec3(.235,H*.44,.315),.006)*.85;if(a<d){d=a;MT=j==0?4:5;}}
  // the lamp: brass foot and stalk, a trough of green glass
  {vec3 q=p-vec3(.06,0.,.78);a=min(length(vec2(length(q.xz),max(abs(q.y-.012)-.004,0.)))-.004-.115*step(q.y,.03),length(vec2(length(q.xz),max(q.y-.78,0.)))-.010);a=max(length(q.xz)-.13,q.y-.022-.02*ss(.13,.03,length(q.xz)));a=min(a,length(vec3(q.x,max(abs(q.y-.40)-.38,0.),q.z))-.0075-.005*ss(.018,.0,abs(q.y-.30))-.004*ss(.012,.0,abs(q.y-.10)));if(a<d){d=a;MT=6;}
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
      else if(m==2){vec2 v=rot(.035*(h1(floor(done))-.5))*l.xy-vec2(0.,.02);float fi=fbm2(v*vec2(16.,44.)),id=floor(uWho.w+.5);al_=vec3(.86,.76,.59)*(.84+.20*fi-.14*n2(v*5.+id*3.))*(1.-.34*ss(.26,.46,length(v*vec2(1.2,1.))+.06*n2(v*9.)));gl=.04;{float cr=min(abs(v.y+.002+.002*n2(v.xx*30.)),abs(v.x-.004));al_*=1.-.16*thr(cr,.0016)+.0;al_*=.955+.09*ss(-.02,.02,v.y+.002)*ss(.2,.0,v.y);al_=mix(al_,vec3(.50,.36,.20),.45*thr(abs(length(v-vec2(.12,.05))-.062)-.0015,.0022)*step(.35,n2(v*22.)));}
        // printed form: a heading, ruled lines, and what a hand has filled in
        if(abs(v.x)<.27&&abs(v.y)<.36){float ink=0.;ink=max(ink,ss(.0014,.0004,abs(max(abs(v.x)-.245,abs(v.y)-.335))));
          {vec2 u=vec2(.5+v.x/.544,.5-v.y/.724);float pg=min(id,7.);ink=max(ink,1.15*textureLod(uZi,(vec2(mod(pg,4.),floor(pg/4.))+clamp(u,.004,.996))/vec2(4.,2.),clamp(log2(t*1.35*(uRes.y>1000.?.75:1.))+.15,0.,3.)).r);}
          al_=mix(al_,mix(vec3(.040,.035,.045),vec3(.030,.040,.13),step(v.y,.02)),sat(ink));
          float fr_=max(abs(v.x+.130)-.098,abs(v.y-.155)-.122);al_=mix(al_,vec3(.93,.88,.76)*.8,ss(.012,.010,fr_));al_=mix(al_,vec3(.020,.018,.016)+.03*fi,ss(.002,-.001,fr_));al_*=1.-.3*ss(.016,.012,fr_)*ss(.008,.012,fr_);
          vec2 q=rot(.22)*(v-vec2(.150,-.245));float tb=max(abs(q.x)-.090,abs(q.y)-.046);float mk=ss(.004,.001,abs(tb+.004))+ss(.002,.0,abs(tb+.013))*.8+step(tb,-.018)*step(abs(q.y),.018)*step(.42,n2(vec2(q.x*85.,q.y*30.)));al_=mix(al_,vec3(.50,.02,.02),sat(st*mk*(.45+.8*n2(q*70.))));}}
      else if(m==3){vec3 q=stampq(l);if(q.z<.006)al_=vec3(.45,.015,.012);else if(q.z<.040){al_=vec3(.055,.030,.018)*(.7+.6*n2(q.xy*60.));gl=.5;}else{al_=mix(vec3(.12,.030,.010),vec3(.40,.13,.040),.4+.6*n2(vec2(atan(q.y,q.x)*2.,q.z*46.)));gl=1.6;if(abs(q.z-.052)<.007){al_=vec3(.75,.50,.18);gl=2.2;}}}
      else if(m==4||m==5){float H_=P.y/.046,i=floor(H_),h_=h1(i*3.7+(m==5?9.:0.));bool top=N.y>.7;al_=mix(vec3(.50,.38,.23),mix(vec3(.30,.33,.30),vec3(.46,.25,.15),h1(i*5.1)),.65)*(.8+.3*n2(P.xz*24.));if(!top){float e2_=abs(fract(H_)-.5);if(e2_<.32)al_=vec3(.80,.72,.58)*(.55+.45*step(.35,fract(H_*9.+.4*n2(vec2(P.x*20.+P.z*20.,i)))));}
        gl=.10;if(m==5&&!top){float rm=ss(.045,.035,abs(P.x-.80-.05*(h_-.5)));al_=mix(al_,vec3(.55,.02,.02),rm*.85);}}
      else if(m==6){al_=vec3(.34,.20,.065);gl=1.3;}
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
  return vec4(c,60.);}`, { ...grains(19, 'walk', 4.4), relics: ['skull'], load: papers,
  // every file is somebody. The one in hand looks out of it, and a signature takes the flesh off
  cast(p, s) { const g = s.game?.desk, k = g?.k || [0, 1, 0, 0], w = g?.who || [0, 0, 0, 0], h = 1 - SS(.02, .16, k[0]); if (h < .01) return []; const z = 1 + 10 * k[0] ** 4, C = s.tall ? [0, .22] : [.29, -.02];
    return [put(s, null, C[0] - .062 / z, C[1] + .098 / z, .155 / z, { id: FILES[Math.floor(w[1]) % FILES.length], here: h, bone: k[3] ? .25 + .85 * k[3] : 0, gain: .95, turn: [.25 * Math.sin(s.t * .4), .05 * Math.sin(s.t * .3)], blink: Math.max(0, Math.sin(s.t * .9) - .97) * 33, eyes: .4, seed: 3 + w[1] })]; } });

/* ---- the one who has not been asked. uK: which of the two is looked at (this one, that one), the end, a breath. uWho: the ending, a good day or a bad one, how much of it is left ---- */
const unborn = act('unborn', { k: [.5, .5, 0, 0], who: [0, 0, 0, 0] }, (k, w) => ({ bloom: .95, echo: .22 + .1 * k[2], trip: .04 }),
  (q, t) => { const e = q > .75 ? 1 + Math.min(1, Math.floor((q - .75) / .125)) : 0, d = q < .5 ? 1 + (Math.floor(q / .125) % 2) : 0, a = e ? .5 : q < .5 ? 1 : 1 - S(.5, .58, q); return { k: [a, 1 - a, e ? S(0, .08, (q - .75) % .125) : 0, 0], who: [e, d, d ? Math.sin((q % .125) / .125 * Math.PI) : 0, 0] }; }, `
// one room, twice. In the one somebody is expected; in the other nobody is, and nothing in it is missing
const vec3 RM=vec3(.52,.70,1.50),CT=vec3(-.10,-.70,.80),CH=vec3(.20,.0,.115);
float bx(vec3 p,vec3 b,float r){p=abs(p)-b+r;return length(max(p,0.))+min(max(p.x,max(p.y,p.z)),0.)-r;}
float rod(vec3 p,vec3 a,vec3 b,float r){vec3 d=b-a;p-=a;return length(p-d*sat(dot(p,d)/dot(d,d)))-r;}
vec3 cot_(vec3 p){p-=CT;float a=.05*sin(uT*1.25)*(1.-uK.z*step(uWho.x,.5));p.y-=.02;p.yz*=rot(a);return p;}
float mat_;
float map(vec3 p,float here){float d=9.;mat_=0.;
  {vec3 q=p-vec3(.30,-.70,1.06);q.xz*=rot(-.75);vec3 a=vec3(abs(q.x),q.y,q.z);float c=bx(q-vec3(0.,.22,0.),vec3(.078,.008,.075),.006);c=min(c,rod(a,vec3(.066,.0,-.066),vec3(.062,.22,-.062),.0065));c=min(c,rod(a,vec3(.066,.0,.074),vec3(.066,.50,.092),.0070));c=min(c,rod(a,vec3(0.,.485,.092),vec3(.066,.485,.091),.012));c=min(c,rod(vec3(abs(a.x-.031),a.yz),vec3(0.,.22,.072),vec3(0.,.48,.090),.0038));c=min(c,rod(a,vec3(0.,.10,-.064),vec3(.064,.10,-.064),.0042));if(c<d){d=c;mat_=1.;}}
  if(here>.5){vec3 q=cot_(p),a=abs(q);if(bx(q-vec3(0.,.22,0.),vec3(.24,.24,.16),0.)<.05){float c=length(max(abs(vec2(a.x-CH.x,a.z-CH.z))-vec2(0.),0.))>9.?9.:9.;
      for(int i=0;i<2;i++){float y=i==0?.345:.115;c=min(c,rod(vec3(a.x,q.y-y,a.z),vec3(0.,0.,CH.z),vec3(CH.x,0.,CH.z),.0095));c=min(c,rod(vec3(a.x,q.y-y,a.z),vec3(CH.x,0.,0.),vec3(CH.x,0.,CH.z),.0095));}
      float sx=(clamp(floor(q.x/.05),-4.,3.)+.5)*.05,sz=(clamp(floor(q.z/.0575),-2.,1.)+.5)*.0575,yy=clamp(q.y,.115,.345);c=min(c,length(vec3(q.x-sx,q.y-yy,a.z-CH.z))-.0052);c=min(c,length(vec3(a.x-CH.x,q.y-yy,q.z-sz))-.0052);
      c=min(c,rod(a,vec3(CH.x,.045,CH.z),vec3(CH.x,.395,CH.z),.0115));c=min(c,length(q*vec3(1.,1.,1.)-vec3(sign(q.x)*CH.x,.408,sign(q.z)*CH.z))-.0165);{vec2 r=vec2(length(vec2(q.z,q.y-.46))-.445,a.x-CH.x);if(q.y<.10)c=min(c,length(max(abs(r)-vec2(.007,.009),0.))-.003);}
      float m=bx(q-vec3(0.,.150+.012*sin(q.x*17.+1.)*sin(q.z*19.),0.),vec3(CH.x-.012,.034,CH.z-.012),.026);if(c<d){d=c;mat_=2.;}if(m<d){d=m;mat_=3.;}}else d=min(d,bx(q-vec3(0.,.22,0.),vec3(.24,.24,.16),0.));
    // what hangs over it, turning
    {vec3 q=p-vec3(CT.x,.02,CT.z);float w=uT*.35;q.xz*=rot(w);float c=9.;for(int i=0;i<5;i++){float f=float(i),an=f*1.2566;vec3 o=vec3(cos(an)*.115,-.10-.035*sin(f*2.4),sin(an)*.115),v=q-o;c=min(c,length(vec2(v.x,v.z))+step(v.y,0.)*9.+step(.0-o.y,v.y)*9.-.0012);if(i<4){v.xy*=rot(f);float aa=atan(v.y,v.x),rr=length(v.xy);c=min(c,(length(vec2(rr-0.,v.z*2.5))-.017-.008*cos(aa*5.))*.7);}else c=min(c,length(v)-.024);}
      c=min(c,length(vec2(length(q.xz)-.115,q.y))-.0028);c=min(c,length(q.xz)+step(q.y,0.)*9.-.0014);if(c<d){d=c;mat_=4.;}}}
  return d;}
// how much of the light that is in the cradle gets out between the bars, towards p
float bars(vec3 p,vec3 L){vec3 v=cot_(p),l=cot_(L);v-=l;float tx=CH.x/max(abs(v.x),1e-4),tz=CH.z/max(abs(v.z),1e-4),t=min(tx,tz);if(t>1.)return 1.;vec3 h=l+v*t;float far=1./max(t,.05),sf=.05+.018*far,u=tx<tz?h.z/.0575:h.x/.05,o=ss(-sf,sf,abs(fract(u)-.5)*-1.+.5-.115);o=1.-(1.-o)*.92;float r=.012+.0025*far;o*=mix(1.,ss(0.,r,abs(h.y-.345)-.008),.92)*mix(1.,ss(0.,r,abs(h.y-.115)-.008),.9);o=mix(o,1.,ss(.352,.352+r,h.y));return o*ss(.085,.125,h.y);}
// the window: x across, y up; what is seen through it and how much of it is bar
float pane(vec2 w){vec2 a=abs(w);float top=w.y>.17?length(vec2(a.x,w.y-.17))-.17:a.x-.17;float in_=ss(.004,-.004,max(top,-w.y-.27));float b=min(a.x,abs(w.y-.17));b=min(b,abs(w.y+.05));return in_*ss(.005,.010,b);}
vec3 shine(vec3 p,vec3 n,vec3 rd,float side,float la,float lb,float be,vec3 al_,float gl){vec3 c=vec3(0);
  if(side<.5){vec3 L=CT+vec3(.02,.205,0.),v=L-p;float d2=dot(v,v),nl=dot(n,v)/sqrt(d2);vec3 k=mix(vec3(1.,.50,.20),uWho.y>1.5?vec3(.34,.52,1.):vec3(1.,.70,.32),uWho.z*.75);float o=bars(p+n*.004,L);c+=al_*k*(max(nl,0.)*.90+.05)*o*(.34/(d2+.050)+.62)*(.80+.35*be)*la;c+=al_*k*.17*la;c+=k*o*pow(max(dot(reflect(rd,n),v/sqrt(d2)),0.),24.)*gl*la*.5/(d2+.2);
    c+=al_*mix(vec3(.05,.07,.16),uWho.y>1.5?vec3(.16,.24,.50):vec3(.60,.42,.20),uWho.z)*(.35+.65*max(n.z*-1.,0.))*.8*la;}
  else{vec3 dl=normalize(vec3(.34,.95,1.30));float nl=max(dot(n,dl),0.);float t=(RM.z-p.z)/dl.z;vec2 w=(p+dl*t).xy-vec2(.10,.12);float o=pane(w);c+=al_*vec3(.62,.80,1.25)*(o*nl*4.6+.15+.12*max(-n.z,0.)*0.+.20*exp(-dot(w,w)*3.))*lb;c+=vec3(.7,.86,1.2)*o*pow(max(dot(reflect(rd,n),dl),0.),18.)*gl*lb*1.4;}
  return c;}
vec3 room(vec3 ro,vec3 rd,float side,float la,float lb,float be){vec3 iv=1./rd,wl=(sign(rd)*RM-ro)*iv;float tz=(RM.z-ro.z)*iv.z,t=min(min(wl.x,wl.y),tz);vec3 p=ro+rd*t,n,al_;float gl=.1;
  if(t==tz){n=vec3(0.,0.,-1.);}else if(t==wl.y)n=vec3(0.,-sign(rd.y),0.);else n=vec3(-sign(rd.x),0.,0.);
  vec3 em=vec3(0.);
  if(n.y>.5){float b=floor(p.x/.085),u=fract(p.x/.085),z=p.z+h1(b)*3.;float g=fbm2(vec2(p.x*26.+b*7.,z*2.4));al_=vec3(.36,.21,.12)*(.62+.7*g)*(.75+.5*h1(b+floor(z/.9)*3.));al_*=ss(0.,.03,u)*ss(1.,.97,u)*ss(0.,.010,abs(fract(z/.9)-.5)*.9-.0+.002);gl=1.;}
  else if(n.y<-.5){al_=vec3(.46,.42,.40);}
  else{float u=n.z<-.5?p.x:p.z+.3;float low=step(p.y,-.38);vec2 g=vec2(u/.13,p.y/.13);g.x+=.5*mod(floor(g.y),2.);vec2 f=fract(g)-.5;float a=atan(f.y,f.x),r=length(f);float mo=ss(.02,-.02,r-.13-.045*cos(a*5.))*(1.-ss(.02,.0,abs(r-.045)-.01))+ss(.03,.0,abs(f.x+.09*sin(f.y*6.28)))*.35*step(.2,r);
    al_=mix(vec3(.42,.36,.34),vec3(.62,.50,.40),mo*.55);if(low>.5){float pn=abs(fract(u/.20)-.5)*.20,pv=abs(p.y+.545);float e=max(.075-pn>0.?pn-.068:pn-.068,pv-.105);al_=vec3(.50,.46,.42)*(.72+.28*ss(.0,.006,abs(e)))*(1.-.12*step(e,0.));}al_*=1.-.55*ss(.007,.0,abs(p.y+.38))+.25*ss(.012,.0,abs(p.y+.372));al_*=.85+.3*fbm2(vec2(u,p.y)*9.);al_*=1.-.4*ss(.05,.0,p.y+.70);
    if(n.z<-.5){vec2 w=p.xy-vec2(.10,.12);float o=pane(w);vec2 a2=abs(w);float fr=(w.y>.17?length(vec2(a2.x,w.y-.17)):a2.x)-.17;float frm=ss(.030,.024,max(fr,-w.y-.27))*(1.-o);al_=mix(al_,vec3(.60,.56,.52),frm);
      // the same window; only the weather belongs to somebody
      vec2 y=w+rd.xy*.6;vec3 sk;if(side<.5){vec3 dusk=mix(vec3(.55,.20,.12),vec3(.05,.07,.22),ss(-.35,.45,y.y))*.55,sun=mix(vec3(1.7,1.05,.42),vec3(.40,.62,1.),ss(-.3,.5,y.y)),rain=mix(vec3(.20,.26,.36),vec3(.05,.07,.12),ss(-.3,.4,y.y))+vec3(.35,.45,.65)*pow(n2(vec2(w.x*90.+w.y*9.,w.y*5.+uT*5.)),6.)*.8;sk=mix(dusk+vec3(.9,.85,.8)*step(.985,h2(floor(y*70.)))*ss(-.05,.2,y.y),uWho.y>1.5?rain:sun,uWho.z)*(.35+.75*la);sk*=1.-.5*fbm2(y*vec2(3.,7.)+uT*.02);}
      else{sk=mix(vec3(.10,.20,.38),vec3(.015,.03,.10),ss(-.3,.4,y.y));float mr=length(y-vec2(.07,.24));sk+=vec3(.85,.93,1.1)*(ss(.062,.056,mr)*(1.1+.5*fbm2(y*24.))+.010/(mr*mr+.02));vec2 g2=y*80.;sk+=vec3(.8,.9,1.)*step(.90,h2(floor(g2)))*.008/(dot(fract(g2)-.5,fract(g2)-.5)+.012);sk*=.35+.85*lb;}
      em=sk*o;al_*=1.-o;
      // curtains, moving a little in both
      for(int i=0;i<2;i++){float s=i==0?-1.:1.,x=s*(w.x)-.17,wd=.085+.03*ss(.1,-.5,w.y)+.018*sin(uT*.6+w.y*4.+s);if(x>-.02&&x<wd&&w.y<.40&&w.y>-.74){float fo=sin((x/wd)*21.+w.y*1.7+.6*sin(uT*.5+w.y*3.));al_=vec3(.74,.70,.66)*(.50+.40*fo);n=normalize(vec3(fo*.6,0.,-1.));em=sk*.10*(.5+.5*fo)*ss(wd,.0,x);}}
      if(w.y>.395&&w.y<.412&&a2.x<.30)al_=vec3(.30,.20,.10);}}
  if(p.y<-.69&&n.y>.5){vec2 q=(p.xz-CT.xz)/vec2(.40,.30);float r=length(q);if(r<1.){float b=floor(r*7.);al_=mix(mix(vec3(.50,.16,.12),vec3(.62,.50,.34),mod(b,2.)),vec3(.18,.22,.34),step(5.5,b))*(.7+.5*n2(p.xz*160.));gl=0.;al_*=.55+.45*ss(1.,.96,r);}if(side<.5)al_*=1.-.55*exp(-dot(p.xz-CT.xz,p.xz-CT.xz)*34.);vec2 c=p.xz-vec2(.30,1.06);al_*=1.-.5*exp(-dot(c,c)*90.);}
  float tm=.002,d;float hit=0.;for(int i=0;i<56;i++){d=map(ro+rd*tm,1.-side);if(d<.0009){hit=1.;break;}tm+=d*.92;if(tm>t)break;}
  if(hit>.5){p=ro+rd*tm;d=map(p,1.-side);float m=mat_;vec3 g=vec3(0.);for(int i=0;i<4;i++){vec3 e=.5773*(2.*vec3(float(((i+3)>>1)&1),float((i>>1)&1),float(i&1))-1.);g+=e*map(p+e*.0012,1.-side);}n=normalize(g);em=vec3(0.);gl=1.2;
    if(m<1.5){al_=vec3(.40,.25,.15)*(.7+.6*n2(p.xy*vec2(80.,14.)));}else if(m<2.5){al_=vec3(.72,.60,.46)*(.8+.3*n2(p.xy*vec2(60.,20.)));}else if(m<3.5){al_=vec3(.95,.9,.84);em=mix(vec3(1.7,1.0,.48),uWho.y>1.5?vec3(.7,.95,1.7):vec3(1.9,1.35,.7),uWho.z*.75)*(.55+.55*sat(n.y))*(.8+.4*be)*la;}else{al_=vec3(.95,.80,.55);gl=2.5;}
    if(m>3.5)em+=vec3(1.,.62,.28)*max(-n.y,0.)*.35*la;t=tm;}
  vec3 c=shine(p,n,rd,side,la,lb,be,al_,gl)+em;
  // the air in the room
  float dt=dither(),air=0.;for(int i=0;i<9;i++){vec3 a=ro+rd*t*(float(i)+dt)/9.;if(side<.5){vec3 L=CT+vec3(.02,.205,0.),v=L-a;air+=bars(a,L)*.011/(dot(v,v)+.035);}else{vec3 dl=normalize(vec3(.34,.95,1.30));air+=pane((a+dl*(RM.z-a.z)/dl.z).xy-vec2(.10,.12))*.17*(.6+.8*n2(a.xy*5.+uT*.1));}}
  c+=(side<.5?mix(vec3(1.,.50,.20),uWho.y>1.5?vec3(.34,.52,1.):vec3(1.,.72,.34),uWho.z*.75)*la*(.8+.35*be):vec3(.45,.62,1.)*lb)*air*.8*t/9.*3.;return c*1.25;}
vec4 scene(vec3 ro_,vec3 rd_,vec2 uv){float e=uK.z,n=uWho.x,e1=e*step(abs(n-1.),.5),e2=e*step(abs(n-2.),.5),e3=e*step(abs(n-3.),.5),la=.42+.75*uK.x+.35*e1-.42*e2,lb=.42+.75*uK.y+.35*e2-.42*e1,be=pow(.5+.5*sin(uT*1.9),6.)*.6+pow(.5+.5*sin(uT*1.9-1.1),8.)*.4;
  vec2 M=UP?vec2(0.,.53):vec2(.375,.075);float Z=(UP?.84:.90)*(1.+.62*(e1+e2));vec2 q=(uv-M)/Z+vec2(.28,.0)*(e2-e1);vec3 c=vec3(0.),warm=mix(vec3(1.,.50,.22),uWho.y>1.5?vec3(.3,.5,1.):vec3(1.,.72,.34),uWho.z*.7),cool=vec3(.42,.62,1.);
  // under them, water that shows both alike
  float w=-.372,rf=1.;if(q.y<w){float d=w-q.y,z=.10/(d+.03);float r1=n2(vec2(q.x*9.*z,z*9.+uT*.35)),r2=n2(vec2(q.x*24.*z,z*23.-uT*.3));q.x+=(r1-.5)*.05*ss(0.,.1,d)+(r2-.5)*.02;q.y=2.*w-q.y+(r2-.5)*.03;rf=.40*exp(-d*3.2)*(.6+.8*r1);}
  vec2 X=q*2.;float side=step(0.,X.x),cx=side<.5?-.56:.56;vec2 bd=abs(X-vec2(cx,0.))-RM.xy;float o=max(bd.x,bd.y);
  // outside there is nothing, and it is lit by them
  {vec2 a=max(abs(X-vec2(-.56,0.))-RM.xy,0.),b=max(abs(X-vec2(.56,0.))-RM.xy,0.);float da=length(a),db=length(b);c+=warm*la*(.030/(da*da*9.+.18)+.10*exp(-da*9.))*.8+cool*lb*(.024/(db*db*9.+.18)+.09*exp(-db*9.))*.7;c*=.55+.8*fbm2(q*3.+uT*.02);vec2 g=uv*44.;c+=vec3(.8,.88,1.)*step(.955,h2(floor(g)))*.004/(dot(fract(g)-.5,fract(g)-.5)+.01)*(.5+.5*sin(uT+h2(floor(g))*60.))*.35;}
  if(o<0.){vec3 r0=vec3(X.x-cx,X.y,0.),rd=normalize(vec3(X+vec2(.10*sin(uT*.17),.0),3.0));c=room(r0+rd*.001,rd,side,la,lb,be);}
  else if(o<.030){float ed=o/.030;c=mix(c,(side<.5?warm*la:cool*lb)*(.10+.9*ss(.35,.0,ed))*.75+vec3(.010),.92);}
  c*=rf;if(uv.y<M.y+w*Z)c+=mix(warm*la,cool*lb,ss(-.3,.3,q.x))*.10*exp(-abs(uv.y-M.y-w*Z)*60.);
  if(e3>0.){float r=length(uv-M);for(int j=0;j<4;j++){float f=fract(uT*.10+float(j)*.25);c+=mix(warm,cool,f)*thr(r-f*.75,.0030)*(1.-f)*(1.-f)*e3*.6;}}
  return vec4(c,60.);}`, { dust: { a: 20, firm: 1, n: 1, size: .6, gain: 5 } });

export default { shards, sums, veil, village, desk, unborn };
