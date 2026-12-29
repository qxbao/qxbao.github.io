// Four more scenes that are played: a room where everything lies, a mirror made of three pairs of eyes, a butterfly that may be the one dreaming, and a stone.
// js/games-more.js decides what happens in them, in the same way as js/games.js does for night.js.
import { put, beat, ease as SS } from './relics.js';
import { act } from './night.js';
const S = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, { sin, cos, PI, min, max } = Math;
const more = (...a) => { const m = new Float32Array(32); a.flat().forEach((v, i) => { m[i] = v; }); return m; };

/* ---- 1866. All that can be doubted, in layers, seen from inside a head. uMore[0]: sky, ground, moon, two and three. uMore[1]: yesterday, one's own eyes, how much is lying.
   uHand: where one is looking, because it only changes where one isn't. uWho.x: how it ended. uK.z: how far that has gone ---- */
const doubt = act('doubt', { k: [0, 0, 0, 0], who: [0, 0, 0, 0], hand: [.3, .05], more: more(1, 1, 1, 1, 1, 1, .5) }, (k, w) => ({ echo: .24 + .3 * k[2], trip: .26 + .5 * k[2] * (w[0] === 4 ? .3 : 1) }),
  (q, t) => { const n = q < .5 ? q / .5 * 6 : q < .75 ? 6 : 0, e = q < .52 ? 0 : S(0, .20, (q - .52) % .24), c = q < .52 ? 0 : q < .76 ? 1 : 3; return { k: [0, 0, e, 0], who: [c, 0, 0, 0], hand: [.3 + .2 * sin(t * .5), .1 * cos(t * .4)], more: more([0, 1, 2, 3, 4, 5].map((i) => 1 - S(i, i + 1, n)), .6), here: 0 }; }, `
float pres(float a,vec2 q){return ss(0.,.22,a*1.24-n2(q*7.+3.)*.6-n2(q*19.)*.4);}
// a solid that keeps turning into the next one: folded space, so only its edges have to be followed
vec3 gem(vec2 q,float t){vec3 nc=vec3(-.5,-.809017,.309017),pb=vec3(.309017,0.,.5),pc=vec3(0.,.309017,.809017);vec3 bc=normalize(vec3(.5+.5*sin(t*.31),.5+.5*sin(t*.23+2.),.5+.5*sin(t*.27+4.))+.04);vec3 v0=normalize(vec3(0,0,1)*bc.x*.6+pb*bc.y+pc*bc.z),c=vec3(0);
  if(dot(q,q)>1.7)return c;float dt=dither();for(int i=0;i<34;i++){vec3 p=vec3(q,-1.05+(float(i)+dt)*.062);p.xz*=rot(t*.23);p.yz*=rot(t*.17+.4);float L=length(p);for(int k=0;k<2;k++){float s=k==0?1.:.52;vec3 u=p/s;if(k==1)u.xy*=rot(-t*.4);
      for(int m=0;m<5;m++){u.xy=abs(u.xy);u-=2.*min(0.,dot(u,nc))*nc;}vec3 w=u-v0*.92;float a=length(w-min(0.,w.x)*vec3(1,0,0)),b=length(w-min(0.,w.y)*vec3(0,1,0)),e=length(w-min(0.,dot(w,nc))*nc);
      c+=(vec3(1.,.70,.32)*.00030/(a*a+.00030)+hue(.90+L*.25)*.00030/(b*b+.00030)+hue(.48+L*.2)*.00030/(e*e+.00030)+vec3(1.,.95,.85)*.0001/(dot(w,w)+.0004))*(k==0?.26:.13);}}return c;}
// a moon that is light with weather in it, not a ball with a picture on
vec4 lune(vec2 q,float R){float d=length(q)/R;if(d>1.)return vec4(0);float z=sqrt(max(1.-d*d,0.));vec3 n=vec3(q/R,z),m=n;m.xz*=rot(uT*.04);float a=fbm(m*1.3+3.),b=fbm(m*2.6+a*1.6+vec3(0,uT*.015,0));float l=ss(-.55,1.,dot(n,normalize(vec3(-.55,.42,.55))));
  // a million grains, crowded where the light falls
  float g=h2(floor(q*1500.)+floor(uT*3.)*0.),sea=ss(.38,.58,b);vec3 k=mix(mix(hue(.03),vec3(.55,.68,1.),.55),vec3(1.,.94,.84),l);
  vec3 c=k*(.05+l*l*(1.15-.42*sea))*(.45+1.1*step(1.-.78*l-.10,g)*(.4+.6*g))+k*thr(abs(fract(b*7.)-.5),.045)*.16*l;c+=mix(vec3(.45,.60,1.),k,l)*pow(1.-z,2.6)*(.45+1.2*l);return vec4(c,ss(1.,.93,d)*.96);}
// weather: sheets of it, one behind the other, that pull each other along
vec3 heaven(vec2 p,float hz){float y=p.y-hz;vec3 c=vec3(0);vec2 q=vec2(p.x/(1.+y*.5),y*(1.6-y*.5));for(int j=0;j<3;j++){float f=float(j);vec2 u=q*(2.+f*1.1)+vec2(uT*(.030+.018*f),f*7.);vec2 w=vec2(fbm2(u+uT*.02),fbm2(u+vec2(5.2,1.3)-uT*.017));float n=fbm2(u+2.6*w);
    float r=pow(1.-abs(n*2.-1.),7.);vec3 h=mix(hue(.50+w.x*.62+f*.10),vec3(1.,.62,.38),ss(.55,.0,y)*.40);c+=h*(ss(.30,.78,n)*.26+r*.62+thr(abs(fract(n*13.+w.y*3.)-.5),.06)*.20)*(1.-.22*f);}
  return c*(.55+.7*exp(-y*2.2))+vec3(1.,.42,.26)*exp(-y*9.)*.42;}
vec4 scene(vec3 ro,vec3 rd,vec2 uv){vec2 C=UP?vec2(0.,.27):vec2(.28,.03);float e=uK.z,n=uWho.x,e1=e*step(n,2.5)*step(.5,n),e3=e*step(abs(n-3.),.5),e4=e*step(abs(n-4.),.5),lie=uMore[1].z*(1.-e);
  vec2 p=uv-C;float away=ss(.10,.55,length(uv-uHand));
  // it is only steady where it is looked at
  p+=lie*away*(.11*(vec2(n2(p*2.1+uT*.16),n2(p*2.1-uT*.14+5.))-.5)+.012*sin(p.yx*17.+uT*.7));if(e3>0.){float a=atan(p.y,p.x),r=length(p),k=PI/4.;a=abs(mod(a+uT*.05,2.*k)-k);p=mix(p,vec2(cos(a),sin(a))*r*(.92+.1*sin(uT*.2))-vec2(.12,.03),e3);}
  float r=length(uv-C)+1e-4,hz=-.085;vec3 c=vec3(0),gold=vec3(1.,.76,.40),moon=vec3(.80,.87,1.);
  vec2 M=vec2(.17,.20)+lie*away*.10*vec2(sin(floor(uT*.35)*7.),cos(floor(uT*.35)*5.));float sky=pres(uMore[0].x,p),gr=pres(uMore[0].y,p),mo=pres(uMore[0].z,p-M);
  if(p.y>hz)c+=heaven(p,hz)*sky;
  else{ // the ground is water, because it was never sure
    float d0=hz-p.y,z=.20/(d0+.012);vec2 g=vec2(p.x*z*1.9,z*1.5+uT*.10);float h=0.;for(int i=0;i<3;i++){g+=.32*vec2(sin(g.y*1.3+uT*.4),cos(g.x*1.5-uT*.3));h+=n2(g*(1.3+float(i)))*.34;}
    float sl=(n2(g*2.2+vec2(.3,0))-n2(g*2.2))*1.6;vec2 rf=vec2(p.x+sl*d0*.9,2.*hz-p.y+sl*d0*.6);vec3 R=heaven(rf,hz)*sky;R+=moon*exp(-pow((p.x-M.x+sl*.12)/(.030+d0*.20),2.))*mo*(1.1+thr(abs(fract(h*9.)-.5),.10)*2.2);
    float li=thr(abs(fract(h*8.-uT*.05)-.5),.05+.012*z)*.8+thr(abs(fract(h*32.)-.5),.09)*.14;c+=(R*(.40+.60*exp(-d0*3.))+mix(hue(.62+h*.4),gold,.22)*li*(.20+.55*exp(-d0*2.)))*gr*ss(0.,.018,d0);c+=vec3(1.,.72,.50)*thr(d0,.0016)*gr*.9;}
  {vec2 q=mix(uv-C,p,e3>0.?1.:.35)-M;float R=.105,d=length(q);if(p.y>hz-.0){vec4 lu=lune(q,R);float s=lu.a;c=mix(c,lu.rgb,s*mo);c+=moon*mo*(1.-s)*(.0042/(d*d+.010)*.42+exp(-(d-R)*17.)*.30+thr(d-R*1.5-.006*n2(vec2(atan(q.y,q.x)*2.,uT*.2)),.0014)*.25);}}
  {vec2 q=(p-vec2(-.150,.085))/.150;float o=pres(uMore[0].w,q*.2);if(o>0.)c=c*(1.-.72*o*ss(1.12,.55,length(q)))+gem(q,uT*(1.+.0*lie)+lie*away*2.*sin(uT*.6))*o;}
  // one's own eye, which is always in the picture and never seen: fibres all round, lit by whatever it is looking at
  {float o=uMore[1].y;vec2 E=UP?vec2(.50,.40):vec2(.60,.44),q=(uv-C)/E;float a=atan(q.y,q.x);vec2 ca=vec2(cos(a),sin(a));float rr=length(q)+.030*n2(ca*3.+uT*.12)+.012*sin(uT*.8);float d=rr-1.;
    if(d>-.06){float f=fbm2(ca*(5.+rr*.8)+vec2(rr*.55,uT*.02)),f2=n2(ca*42.+vec2(rr*1.3,0.)),f3=n2(ca*110.+rr*2.);float fi=pow(1.-abs(f*2.-1.),3.)*.75+pow(f2,2.4)*.95+pow(f3,3.)*.45;vec3 k=mix(mix(vec3(1.,.70,.26),vec3(1.,.22,.12),ss(.0,.42,d)),hue(.86-d*.30+f*.25),ss(.18,.9,d));
      float ring=.6+.4*sin(d*26.-1.5*f-uT*.25);vec3 w=k*fi*(.40+.6*ring)*exp(-max(d,0.)*1.25)*1.45;w+=vec3(1.,.82,.52)*(thr(d,.010)*.9+exp(-abs(d)*16.)*.35);float in_=ss(-.02,.03,d),po=pres(o,q);c=mix(c,w,po*in_);c+=vec3(1.,.8,.5)*po*exp(-abs(d)*22.)*.25;}}
  {float g=0.;for(int i=0;i<4;i++)g+=uMore[0][i];g=1.-g/4.;if(g>0.&&e4<1.)c+=heaven(vec2(uv.x-C.x,abs(uv.y-C.y))+vec2(0.,.05),0.)*g*.16*(1.-e4)*vec3(.75,.7,1.1);}
  // whoever is doing the doubting
  {float left=0.;for(int i=0;i<4;i++)left+=uMore[0][i];left+=uMore[1].x+uMore[1].y;float al=1.-left/6.;al=al*al*(1.-e3)*(1.-e4);float bt=.85+.15*sin(uT*1.7);vec2 q=uv-C,u=q/r;
    float lg=log(r+.015);vec2 tw=rot(lg*.9-uT*.07)*u;float ry=fbm2(tw*2.6+vec2(lg*.9-uT*.22,0.)),fil=pow(1.-abs(ry*2.-1.),9.);c+=mix(gold,hue(.98-r*.55+ry*.3),ss(.05,.5,r))*(fil*1.5+pow(n2(u*9.+uT*.1),4.)*.8)*exp(-r*(4.6-3.4*e1))*al*(.75+1.0*e1)*bt;
    c+=gold*(.00016+.0052*al)/(r*r+.0008+.005*al)*bt*(1.-e4);float wv=r*17.-uT*1.1+1.6*ry;c+=mix(gold,hue(.55+r*.9-uT*.03),.5)*thr(abs(fract(wv)-.5),.055)*exp(-r*(4.5-3.2*e1))*al*.55;
    if(e1>0.){vec2 k=q*(1.+.8*(1.-e1));c+=klu(k*1.25,.5+.2*sin(uT*.1))*e1*ss(.04,.45,r)*.75;for(int j=0;j<3;j++){float f=float(j);vec2 g=rot(f*.7+uT*.02*(f+1.))*q*(7.+f*9.)/(1.+r*1.5);vec2 id=floor(g);float s=h2(id+f*9.);c+=mix(gold,hue(s),.6)*step(.80,s)*.0045/(dot(fract(g)-.5,fract(g)-.5)+.006)*e1*(.5+.5*sin(uT*1.2+s*40.))*ss(.08,.3,r)*.4;}}}
  // something is thinking, and there is nobody there
  if(e4>0.){vec2 q=(uv-C)*2.;vec2 w=vec2(fbm2(q+uT*.05),fbm2(q+9.-uT*.04))-.47;vec2 w2=vec2(fbm2(q+3.*w+uT*.03),fbm2(q+3.*w+4.))-.47;float h=fbm2(q*.8+w2*3.6),rg=pow(1.-abs(h*2.-1.),6.);float hole=ss(.05,.26,r+.05*w2.x);
    float pu=pow(.5+.5*sin(h*34.-uT*1.6),14.);c+=(hue(.56+h*.55+w.x*.4+uT*.01)*(ss(.25,.8,h)*.34+rg*.85+thr(abs(fract(h*13.-uT*.08)-.5),.05)*.45)+vec3(.8,.92,1.)*pu*rg*1.1)*e4*hole;c+=hue(.62)*thr(r-.17-.05*w2.x,.004)*e4*.5;}
  return vec4(c,60.);}`, {
  folk: ['walk'], dust: { a: 11, firm: 1, n: 1, size: .6, gain: 5 },
  relics: ['skull'],
  // whoever has the floor: the one who doubts, or the one who lies
  cast(p, s) { const g = s.game?.doubt, tall = s.tall, asp = (s.vw || 16) / (s.vh || 9), kx = asp > 1 ? 1 / asp : 1, ky = asp > 1 ? 1 : asp; return [{ id: g?.face || 'descartes', x: .5 + (tall ? .30 : .60) * kx, y: .5 + (tall ? .07 : -.20) * ky, h: (tall ? .30 : .46) * ky, here: g?.here ?? 0, say: g?.say || 0, blink: g?.blink || 0, turn: [-.20 + s.mx * .2, .04], gain: 1, seed: 4,
    // whatever he takes away from the world he takes away from himself; and the one who lies never had much of a face
    bone: !g ? 0 : g.face === 'demon' ? .46 + .06 * Math.sin(s.t * .7) : .72 * Math.max(0, 1 - [0, 1, 2, 3, 4, 5].reduce((n, i) => n + (g.more?.[i] ?? 1), 0) / 6) * (1 - .6 * (g.k[0] || 0)) }]; },
});

/* ---- 1882. A room with no mirror in it, only three pairs of eyes. uK.xyz: how much of you each of them has made; uK.w: how far the end has gone. uWho: how it ended, who is looking, eyes shut, the door ---- */
const SEAT = (tall) => (tall ? [[-.30, .62, .40], [.30, .62, .40], [0, .82, .34]] : [[.055, .20, .50], [.655, .20, .50], [.355, .345, .33]]);
export const JURY = ['hobbes', 'reid', 'schopenhauer'];
const others = act('others', { k: [.33, .33, .33, 0], who: [0, 0, 0, 0] }, (k, w) => ({ echo: .24 + .3 * k[3], trip: .26 + .35 * k[3] + .4 * w[2] }),
  (q, t) => { const i = min(2, Math.floor(q / .2)), a = S(0, .12, q % .2), sh = S(.62, .72, q); return { k: q < .6 ? [0, 1, 2].map((j) => .15 + .2 * sin(t * .3 + j * 2) ** 2 + (j === i ? .75 * a : 0)).concat(0) : [.33, .33, .33, S(.8, .98, q)], who: [q < .6 ? 0 : 5, q < .6 ? i : -1, sh, S(.8, .98, q)] }; }, `
vec3 drape(vec2 p,float hz,vec3 lamp,float sh,vec3 k,float open){
  // cloth: folds that hang from somewhere above, and give when something behind them moves
  float y=p.y-hz,x=p.x;x+=open*sign(x)*-.16*exp(-abs(x)*5.)*1.;float wv=.10*n2(vec2(x*2.+uT*.05,y*1.2-uT*.08))+.05*sin(y*2.4+uT*.3+x*3.);float u=(x+wv*(.6+y*.4))*17.;float f=.5+.5*sin(u+1.6*n2(vec2(floor(u/6.28),2.))+.8*sin(u*.5)),dn=cos(u);
  float fine=n2(vec2(u*5.,y*14.))*.5+n2(vec2(u*13.,y*3.))*.5;float g2=.5+.5*sin(u*3.1+2.*sin(u*.7)+y*1.5);float L=(pow(f,1.7)*(.40+.60*ss(-.8,.9,dn))+pow(f,14.)*.25)*(.45+.75*g2)+.10*g2;vec3 c=mix(vec3(.10,.004,.018),vec3(.95,.07,.10),L)*(.62+.5*fine);c+=vec3(1.,.40,.26)*pow(f*g2,12.)*.8;
  c+=hue(.80+u*.012+y*.1)*thr(abs(fract(u*.65+fine*.7)-.5),.05)*.12;float lg=exp(-length((p-lamp.xy)*vec2(1.,.75))*2.1)*lamp.z;c*=.13+1.15*lg;c=mix(c,c*.35+k*dot(c,vec3(.5))*1.6,.45);return c;}
vec4 scene(vec3 ro,vec3 rd,vec2 uv){vec2 C=UP?vec2(0.,.16):vec2(.35,-.12);vec2 p=uv-C;float r=length(p)+1e-4,e=uK.w,sh=uWho.z,dr=uWho.w;vec3 W=uK.xyz*(1.-sh);vec3 c0=vec3(1.,.16,.08),c1=vec3(1.,.70,.30),c2=vec3(.26,.40,1.);vec3 mixc=(c0*W.x+c1*W.y+c2*W.z)/(W.x+W.y+W.z+.05);
  float hz=UP?-.06:-.40;float ls=.82+.10*sin(uT*.7)+.06*sin(uT*2.3);vec3 c=vec3(0);vec2 LP=C+vec2(0.,.10);
  if(uv.y>hz)c+=drape(vec2(uv.x-C.x,uv.y),hz,vec3(LP-vec2(C.x,0.),ls),sh,mixc,dr);
  else{float d0=hz-uv.y;float rp=.012*sin(length((uv-vec2(C.x,hz))*vec2(1.,3.4))*60.-uT*2.)*exp(-length((uv-vec2(C.x,hz))*vec2(1.,3.))*3.);vec2 m=vec2(uv.x-C.x+(n2(vec2(uv.x*30.,uv.y*90.))-.5)*.05*d0*6.+rp,2.*hz-uv.y+rp);c+=drape(m,hz,vec3(LP-vec2(C.x,0.),ls),sh,mixc,dr)*.55*exp(-d0*2.4);
    float z=.22/(d0+.05),x=(uv.x-C.x)*z*3.4;float zz=z*3.2,tl=abs(fract(zz+abs(fract(x*.5)-.5)*2.)-.5);c+=mix(vec3(1.,.55,.34),mixc,.6)*(thr(tl-.25,.020+.010*z)*.38)*exp(-abs(uv.x-C.x)*1.4)*exp(-d0*.6)*(1.-sh*.6);
    c+=mixc*exp(-length(vec2(uv.x-C.x,(d0-.02)*3.4))*7.)*.8*(1.-sh);}
  c*=1.-.75*sh;c+=vec3(1.,.42,.26)*thr(uv.y-hz,.002)*.30*(1.-sh);
  // the lamp over the middle of the room, and smoke in it
  {float y=UP?1.02-uv.y:.56-uv.y,w=abs(uv.x-C.x)/(.05+y*.30);float co=ss(1.1,.1,w)*ss(0.,.2,y);float sm=fbm2(vec2((uv.x-C.x)*5.,uv.y*3.-uT*.10)+.6*n2(uv*6.+uT*.1));c+=mix(vec3(1.,.62,.38),mixc,.55)*co*sm*sm*.62*(1.-sh)*exp(-y*.9);}
  // what each of them sends across the room
  vec2 st[3];st[0]=UP?vec2(-.30,.62):vec2(.055,.20);st[1]=UP?vec2(.30,.62):vec2(.655,.20);st[2]=UP?vec2(0.,.80):vec2(.355,.345);
  for(int i=0;i<3;i++){vec2 s=st[i]+vec2(0.,.03)-C;float w=W[i];w*=w>.9?1.:.45;vec2 to=vec2(0.,UP?.07:.02);vec2 d=normalize(to-s),q=p-s;float al=dot(q,d),ac=dot(q,vec2(-d.y,d.x)),L=length(to-s),h=al/L;float wd=mix(.012,.12,sat(h));vec3 k=i==0?c0:i==1?c1:c2;float in_=exp(-ac*ac/(wd*wd)*1.6)*ss(.02,.22,h)*ss(1.5,.75,h);
    float sm=fbm2(vec2(h*5.-uT*.55,ac/wd*1.4)+float(i)*7.),fr=pow(.5+.5*sin(ac/wd*9.+3.*sm),5.);c+=k*in_*w*(sm*sm*1.15+fr*.42+.06);}
  // light that belongs to the outline, whoever drew it
  {float bo=length(p*vec2(1.5,.80)-vec2(0.,.0));c+=mixc*(.020/(bo*bo+.060))*.30*(W.x+W.y+W.z)*.6*(1.-dr);}
  // nobody is looking. It turns out there was weather in here all along
  if(sh>0.){float lr=log(r+.05);vec2 u=rot(lr*1.3-uT*.10)*(p/r);vec2 q=u*1.7+vec2(lr*1.2-uT*.10,3.);vec2 w=vec2(fbm2(q+uT*.05),fbm2(q+5.));float h=fbm2(q+2.4*w);float rg=pow(1.-abs(h*2.-1.),6.);c+=(hue(.52+h*.7+lr*.12+uT*.02)*(ss(.28,.8,h)*.42+rg*.95)+vec3(.8,.9,1.)*pow(rg,5.)*.5)*sh*ss(.0,.10,r)*exp(-r*.7)*(1.-.35*dr);}
  // the cloth parts, and there is a way out
  if(dr>0.){vec2 q=uv-vec2(C.x,hz+(UP?.20:.27));float hh=UP?.20:.27;float wd=(.030+.050*dr)*(1.-.28*q.y/hh)+.008*sin(q.y*16.+uT*.8);float b=max(abs(q.x)-wd*dr,abs(q.y)-hh);float a=atan(p.y,p.x);float ry=pow(n2(vec2(cos(a),sin(a))*6.+uT*.07),3.)+.5*pow(n2(vec2(cos(a),sin(a))*17.-uT*.05),4.);
    float in_=ss(.012,-.012,b);vec3 day=mix(vec3(1.,.80,.50),vec3(1.,.97,.92),ss(.0,.8,1.-abs(q.x)/wd))*(1.1+.5*fbm2(q*vec2(9.,5.)+vec2(0.,-uT*.25)));c=mix(c,day*1.35,in_*dr);c+=vec3(1.,.74,.44)*dr*(exp(-max(b,0.)*13.)*.62+ry*exp(-r*1.9)*1.5+.0022/(b*b+.006)*.4);float fl=hz-uv.y;if(fl>0.)c+=vec3(1.,.80,.52)*exp(-pow((uv.x-C.x)/(.05+fl*.55),2.))*exp(-fl*3.)*dr*(.7+.5*n2(vec2(uv.x*40.,uv.y*120.)));}
  // one of them has won
  if(e>0.&&uWho.x<3.5){float lg=log(r+.02);vec2 u=rot(lg*.8+uT*.05)*(p/r);float f=fbm2(u*2.4+vec2(lg*1.6+uT*.25,0.)),rg=pow(1.-abs(f*2.-1.),8.);c+=(mixc*(rg*1.5+ss(.4,.8,f)*.28)+mix(mixc,vec3(1.),.4)*thr(abs(fract(lg*4.+uT*.4+f*1.4)-.5),.05)*.6)*e*ss(.10,.34,r)*exp(-r*.8);}
  return vec4(c,60.);}`, {
  folk: ['rope'], dust: { a: 12, firm: 1, n: 1, size: .6, gain: 5 },
  cast(p, s) { const g = s.game?.others, tall = s.tall, asp = (s.vw || 16) / (s.vh || 9), kx = asp > 1 ? 1 / asp : 1, ky = asp > 1 ? 1 : asp, sh = g?.who[2] || 0, up = g?.who[1] ?? -1, C = tall ? [0, .2] : [.355, -.1]; return SEAT(tall).map(([x, y, z], i) => ({ id: JURY[i], x: .5 + x * kx, y: .5 + y * ky, h: z * ky * (up === i ? 1.08 : 1), here: 1 - .55 * sh * (g?.who[3] || 0), say: up === i ? g?.say || 0 : 0, blink: Math.max(sh, up === i ? g?.blink || 0 : Math.max(0, sin(s.t * .9 + i * 2.3) - .985) * 60), turn: [(C[0] - x) * 1.5, (C[1] - y) * .45], gain: up === i || up < 0 ? .95 : .66, seed: i * 5 + 2 })); },
});

/* ---- 1885. Somebody asleep the size of a mountain range, and a butterfly. uK: the beat of its wings, how far the two have changed places, how far the end has gone, light gathered. uHand: the butterfly.
   uWho: you (a ring), how it ended, which way it leans. uMore: five flowers: where, how open, which ---- */
const dream = act('dream', { k: [0, 0, 0, 0], who: [.02, .14, 0, 0], hand: [.02, .14], more: more() }, (k, w) => ({ echo: .26 + (w[2] === 4 ? .34 * (1 - k[2]) : .34) * k[1] - (w[2] === 4 ? .16 : -.2) * k[2], trip: .26 + .55 * k[1] + .3 * k[2] }),
  (q, t) => ({ k: [t * 5, S(.25, .6, q), 0, S(0, .5, q)], who: [9, 9, 0, 0], hand: [9, 9], more: more() }), `
float ridge(float x){return .145*exp(-pow((x+.40)/.075,2.))+.030*exp(-pow((x+.455)/.016,2.))+.075*exp(-pow((x+.12)/.15,2.))+.050*exp(-pow((x-.10)/.10,2.))+.125*exp(-pow((x-.36)/.075,2.))+.05*exp(-pow((x-.62)/.06,2.));}
float edge(float a){float up=ss(1.22,.86,a)*(.50+.50*ss(-.20,.80,a))*step(-.16,a)*ss(-.22,-.08,a),lo=ss(-1.52,-1.12,a)*(.55+.05*sin(a*19.)+.30*exp(-pow((a+1.08)/.085,2.)))*ss(.20,-.12,a);return max(up,lo);}
// seen a little from the side, so that one wing is always nearer than the other
vec4 wing(vec2 q,float sz,float beat,float sd){q=rot(.42)*q;float sg=q.x<0.?-1.:1.;q.x/=max(.16,abs(cos(beat+sg*.32)))*(1.-.16*sg);q.y+=abs(q.x)*.10*sin(beat);q/=sz;q.x=abs(q.x);float a=atan(q.y,q.x),r=length(q)+1e-4,R=edge(a),R2=edge(a+.02);float gr=h2(floor(q*sz*430.)),d=(r-R)/sqrt(1.+pow((R2-R)/.02/max(r,.2),2.))*sz+(gr-.35)*.016,in_=ss(.0015,-.0015,d),u=r/max(R,.05);
  float n=a>-.10?9.:7.,v=abs(fract(a*n/1.5+.22*sin(r*5.))-.5);vec3 k=hue(.56+r*.34+a*.10+sd+uT*.02);vec3 c=k*(thr(v,.050)*(.30+.7*r)+thr(abs(fract((1.-u)*5.5+.10*cos(a*n*4.19))-.5),.085)*ss(.40,.75,u)*.75+.05);
  // small lights along the hem
  vec2 cell=vec2(fract(a*n/1.5)-.5,(u-.90)*4.2);c+=vec3(1.,.90,.74)*ss(.20,.08,length(cell*vec2(1.,1.4)))*.9;c+=k*thr(length(q-vec2(cos(.55),sin(.55))*.42)-.075*(1.+.3*sin(a*3.)),.016)*.5;
  c+=mix(vec3(1.,.93,.82),k,.4)*thr(d/sz,.03)*.8;c*=.30+1.35*gr*gr+.25*step(.94,gr)*3.;float bd=length(vec2(q.x,(q.y+.08)*.13))-.030;in_=max(in_,ss(.008,-.008,bd));c=mix(c,vec3(1.,.86,.62)*(.10+thr(abs(fract(q.y*11.)-.5),.14)*.75),ss(.008,-.004,bd));
  float an=thr(q.x-.03-.30*pow(max(q.y-.10,0.),1.5),.010)*step(.12,q.y)*step(q.y,.78)+ss(.030,.012,length(q-vec2(.198,.78)));an*=.25+1.1*gr;c+=vec3(1.,.86,.64)*an*(1.-in_);return vec4(c,max(in_,sat(an)*.7));}
// a moon that is light with weather in it, not a ball with a picture on
vec4 lune(vec2 q,float R){float d=length(q)/R;if(d>1.)return vec4(0);float z=sqrt(max(1.-d*d,0.));vec3 n=vec3(q/R,z),m=n;m.xz*=rot(uT*.04);float a=fbm(m*1.3+3.),b=fbm(m*2.6+a*1.6+vec3(0,uT*.015,0));float l=ss(-.55,1.,dot(n,normalize(vec3(-.55,.42,.55))));
  // a million grains, crowded where the light falls
  float g=h2(floor(q*1500.)+floor(uT*3.)*0.),sea=ss(.38,.58,b);vec3 k=mix(mix(hue(.03),vec3(.55,.68,1.),.55),vec3(1.,.94,.84),l);
  vec3 c=k*(.05+l*l*(1.15-.42*sea))*(.45+1.1*step(1.-.78*l-.10,g)*(.4+.6*g))+k*thr(abs(fract(b*7.)-.5),.045)*.16*l;c+=mix(vec3(.45,.60,1.),k,l)*pow(1.-z,2.6)*(.45+1.2*l);return vec4(c,ss(1.,.93,d)*.96);}
vec3 dusky(vec2 P,float S1){vec3 c=vec3(0);for(int j=0;j<3;j++){float f=float(j);vec2 q=P*vec2(1.,1.9)*(1.2+f*.8)+vec2(uT*(.018+.012*f),f*5.);vec2 w=vec2(fbm2(q+uT*.02),fbm2(q+3.7-uT*.016));float n=fbm2(q+2.3*w),rg=pow(1.-abs(n*2.-1.),7.);c+=hue(.56+w.x*.42+S1*.36+f*.07)*(ss(.32,.85,n)*.24+rg*.52)*(1.-.22*f);}
  vec2 g=P*26.;vec2 id=floor(g);float s=h2(id);c+=vec3(.85,.92,1.)*step(.93,s)*.004/(dot(fract(g)-.5,fract(g)-.5)+.004)*(.5+.5*sin(uT*1.1+s*60.))*.35;return c;}
// flowers without number, small, asleep; each is a few petals of light on a stem that isn't there
vec3 meadow(vec2 P,float top,float S1,float lit){vec3 c=vec3(0);for(int j=0;j<5;j++){float f=float(j),dp=.020+.055*f+.030*f*f*.5,sc=54./(1.+f*1.1);vec2 q=vec2(P.x,top-P.y);float row=(q.y-dp)*sc;if(abs(row)>1.6)continue;float x=P.x*sc*.72+f*17.3+.25*sin(uT*.6+P.x*5.+f*2.),id=floor(x);
    for(int k=-1;k<2;k++){float i=id+float(k),h=h1(i*1.7+f*31.);vec2 u=vec2(x-i-.5-(h-.5)*.7,row+(h1(i+f*9.)-.5)*1.1);u.x+=.10*sin(uT*(.7+h)+i);float r=length(u*vec2(1.,1.35)),a=atan(u.y,u.x),pe=.30+.10*cos(a*5.+h*9.+uT*.2);float ve=.55+.45*cos(a*5.+h*9.+uT*.2);float n=.030*ve/(r*r*1.6+.030)*ss(.62,.05,r)*.9+.006/(r*r+.007);c+=mix(hue(h*.35+.60+S1*.3),vec3(1.,.80,.50),.25+.5*lit*h)*n*(.30+.24*f)*(.35+.65*h+.8*lit)*exp(-r*1.4);}}return c;}
vec4 scene(vec3 ro,vec3 rd,vec2 uv){vec2 C=UP?vec2(0.,.24):vec2(.24,.0);float s=uK.y,e=uK.z,n=uWho.z,e1=e*step(abs(n-1.),.5),e2=e*step(abs(n-2.),.5),e3=e*step(abs(n-3.),.5),e4=e*step(abs(n-4.),.5);vec2 p=uv-C;float r=length(p)+1e-4;
  // the two change places by turning the plane inside out: what was far is in the middle
  float S1=mix(s,ss(-.06,.06,p.x+.03*sin(p.y*9.+uT*.4)),e3)*(1.-e1);vec2 P=mix(p,p*.105/(r*r+.004),S1);P=rot(S1*.5*sin(uT*.11))*P;float R=length(P);vec3 moon=vec3(.78,.86,1.),gold=vec3(1.,.76,.42),c=dusky(P,S1);float lk=exp(-S1*max(R-1.2,0.)*.6);c*=lk;
  vec2 M=vec2(.23,.25);{vec2 q=P-M;float R0=.085,d=length(q);vec4 lu=lune(q,R0);float in_=lu.a;c=mix(c,lu.rgb,in_*(1.-ss(.0,.35,S1)));c+=moon*(1.-S1*.8)*(1.-in_)*(.0030/(d*d+.012)*.5+exp(-(d-R0)*12.)*.26);
    float ry=pow(n2(normalize(q)*5.+uT*.05),3.);c+=moon*ry*exp(-d*3.4)*.55*(1.-in_)*(1.-S1*.8);}
  // the ranges, with mist lying between them. The nearest breathes, because it is somebody
  for(int j=3;j>=0;j--){float f=float(j),x=P.x*(1.+.22*f)+f*.37,br=.012*sin(uT*.55)*exp(-pow((x+.05)/.22,2.))*step(f,.5),yb=-.115+.050*f+(j==0?ridge(x)+br:.15*fbm2(vec2(x*2.4+f*9.,1.))-.02),d=yb-P.y;if(d>0.){float hh=fbm2(vec2(x*4.,d*6.+f*3.)),g=d*(30.-5.*f)+2.0*hh+.12*sin(uT*.3+x*7.);vec3 k=mix(hue(.60+.09*f+.34*S1+d*.45+hh*.12),mix(moon,gold,S1),.18);float dx=n2(vec2(x*9.,d*5.))-n2(vec2(x*9.+.3,d*5.));
      vec3 b=k*(.055+.26*ss(.35,.75,hh)*(.4+dx*1.8))*exp(-d*2.6)+k*(thr(abs(fract(g)-.5),.065)*.85+thr(abs(fract(g*4.)-.5),.10)*.09)*exp(-d*(2.3+1.4*f))*(.55+.8*hh);float ms=fbm2(vec2(x*2.2-uT*.05*(1.+f),d*7.+f*4.));b+=mix(moon,hue(.72+S1*.3),.45)*ms*ms*exp(-pow((d-.10-.03*f)/.07,2.))*.62;c=b*(.55+.45*exp(-f*.2));}
    c+=mix(moon,gold,S1)*(thr(d,.0016)*(.95-.18*f)+exp(-abs(d)*42.)*.18);}
  c+=meadow(P,-.150,S1,uK.w)*(1.-.75*S1);
  // when it wakes the mountain opens an eye
  {vec2 E=vec2(-.385,-.055),q=(P-E)/vec2(.050,.021);float o=e1,y=abs(q.y)-o*(1.-q.x*q.x),in_=ss(.08,-.10,y)*step(abs(q.x),1.);c=mix(c,gold*(exp(-dot(q*vec2(2.2,.9),q*vec2(2.2,.9)))*1.5+pow(n2(vec2(q.x*9.,q.y*3.)),2.)*.5),in_*o);c+=gold*thr(y*.02,.0011)*step(abs(q.x),1.05)*(.30+.5*o)*ss(.25,.6,n2(vec2(q.x*4.,uT*.2)));
    if(e1>0.){vec2 v=P-E;float d=length(v)+1e-4;float ry=pow(n2(v/d*7.+uT*.06),3.);c+=gold*e1*(.0042/(d*d+.010)+ry*exp(-d*1.3)*1.35+thr(abs(fract(d*6.-uT*.25+.6*n2(v*4.))-.5),.05)*exp(-d*1.5)*.45);}}
  // five that can be opened
  for(int i=0;i<5;i++){vec4 m=uMore[i];if(m.w<=0.)continue;vec2 q=uv-m.xy;float d=length(q);if(d>.36)continue;float a=atan(q.y,q.x),o=m.z,f0=float(i);for(int j=0;j<6;j++){float f=float(j),op=ss(f*.12,f*.12+.42,o);vec2 v=rot(f*.63+f0+uT*.05*(1.-.4*f))*q;float an=atan(v.y,v.x),N=5.+mod(f0,2.),pt=abs(fract(an/6.28318*N)-.5)*2.;float L=(.020+.021*f)*(.42+.58*op)*(1.+.05*sin(uT*.7+f+f0));float ed=L*(.40+.60*pow(1.-pt*pt,.62));float g=(ed-d);float in_=ss(-.001,.004,g);
      vec3 k=mix(hue(m.w+f*.055+.04*sin(an*3.)),vec3(1.,.90,.76),.10+.32*(1.-d/L));float ve=pow(.5+.5*cos(an*N*9.+3.*n2(vec2(d*60.,f))),4.),gn=h2(floor(v*1400.)+f*7.);float u=d/L;vec3 k2=mix(k,vec3(1.,.72,.40),ss(.55,.0,u));c=mix(c,c*.55+k2*(.05+.75*ve*u*u+.50*ss(.8,.0,u))*(.35+.9*o),in_*(.30+.40*o)*exp(-f*.12));c+=k2*step(.62,gn)*in_*(.18+1.1*pow(u,5.))*(.30+.70*o)*(1.-.10*f)*.75;c+=k2*step(.80,gn)*exp(-abs(g)*160.)*(1.-in_)*.35*o;}
    c+=mix(moon*.5,vec3(1.,.82,.50),o)*(.00008+.00042*o)/(d*d+.0007);float po=pow(n2(q/max(d,.001)*9.+f0*3.+uT*.12),4.);c+=vec3(1.,.80,.52)*po*exp(-d*11.)*o*.45;}
  // a thread between what moves and what thinks it is moving
  if(uWho.x<4.){vec2 A=uWho.xy,B=uHand,b=B-A,q=uv-A;float h=sat(dot(q,b)/(dot(b,b)+1e-5)),d=length(q-b*h-vec2(-b.y,b.x)*.22*sin(h*PI)*sin(uT*.7));vec3 k=mix(moon,gold,s);c+=k*(thr(d,.0009)*.8+exp(-d*90.)*.10)*(.40+1.1*exp(-pow((h-fract(uT*.6)*(1.-2.*step(.5,s))-step(.5,s))*7.,2.)));float g=length(q);c+=k*(thr(g-.016,.0013)+thr(g-.024-.003*sin(uT*2.),.0009)*.5+.00009/(g*g+.0001));}
  if(uHand.x<4.){vec2 q=uv-uHand;float d=dot(q,q);c=mix(c,c*.35,exp(-d*42.)*.75*(1.-e2));c+=mix(hue(.68),gold,uK.w)*(.0022+.002*uK.w)/(d+.018)*(1.-e2);}
  if(e2>0.){vec4 w=wing(rot(uWho.w*.3)*(uv-mix(uHand,C,e2)),.10+1.6*e2*e2,.35*e2*sin(uT*.6),.0);vec2 sc=(uv-C)*vec2(70.,46.);sc.y+=.5*mod(floor(sc.x),2.);vec2 id=floor(sc),f=fract(sc)-.5;float sd=length(f*vec2(1.,.8)-vec2(0.,.18));float sh=h2(id);vec3 k=w.rgb*(.62+.75*ss(.55,.10,sd)*(.45+.8*sh))+w.rgb*thr(sd-.46,.05)*.35;c=mix(c,k*1.25,w.a*ss(.0,.5,e2));}
  return vec4(c,60.);}`, {
  folk: ['walk'], dust: { a: 13, firm: 1, n: 1, size: .6, gain: 5 },
});

/* ---- 1888. A slope, a stone, and a light that pushes. uK: how high, how hard it is, how far the end has gone, how far the stone has turned. uWho: how it ended, how often it has fallen, falling now ---- */
const stone = act('stone', { k: [.0, 0, 0, 0], who: [0, 0, 0, 0] }, (k) => ({ echo: .24 + .3 * k[2], trip: .24 + .25 * k[1] + .35 * k[2] }),
  (q, t, tall) => { const c = q < .45 ? 0 : q < .72 ? 1 : 4, h = q < .45 ? q / .45 : c === 1 ? .2 : .75, e = q < .45 ? 0 : q < .72 ? S(.47, .70, q) : S(.74, .97, q); return { k: [h, q < .45 ? .3 + .4 * h : 0, e, h * (tall ? 4.25 : 3.8)], who: [c, q < .45 ? 1 : 3, 0, 0], here: 0 }; }, `
vec2 way(float h){vec2 a=UP?vec2(-.11,.20):vec2(.26,-.24),b=UP?vec2(.23,.44):vec2(.67,.07);return vec2(mix(a.x,b.x,h),mix(a.y,b.y,h*(.86+.14*max(h,0.))));}
float peak(float x,float f){float a=1.-abs(n2(vec2(x*1.15+f*3.7,7.+f))*2.-1.),b=1.-abs(n2(vec2(x*2.7,3.+f))*2.-1.),c=1.-abs(n2(vec2(x*6.3,11.+f))*2.-1.);return a*a*.62+b*b*a*.34+c*c*b*.15+n2(vec2(x*31.,f))*.03;}
float hill(float x){vec2 a=UP?vec2(-.11,.20):vec2(.26,-.24),b=UP?vec2(.23,.44):vec2(.67,.07);float h=(x-a.x)/(b.x-a.x);float y=mix(a.y,b.y,h*(.86+.14*max(h,0.)));if(h<-.75)y+=(b.y-a.y)*(-.75-h)*.62;float o=x-b.x;if(o>0.)y=b.y-o*o*9.-o*.6;return y+.003*sin(x*41.)+.005*(n2(vec2(x*14.,2.))-.5);}
vec4 scene(vec3 ro,vec3 rd,vec2 uv){float R=UP?.098:.140,h=uK.x,e=uK.z,n=uWho.x,e1=e*step(abs(n-1.),.5),e2=e*step(abs(n-2.),.5),e3=e*step(abs(n-3.),.5),e4=e*step(abs(n-4.),.5);vec2 p=uv+uM*.008;vec2 b=way(1.),tn=normalize(way(h+.02)-way(h-.02)),nr=vec2(-tn.y,tn.x),P=way(h)+nr*R*.96;
  vec2 O=UP?vec2(0.,.22):vec2(.30,.0);P=mix(P,O+.24*vec2(cos(-uT*.5),sin(-uT*.5)),e3);P+=e4*vec2(-.10,-.85)*e4;P=mix(P,O,e1);float R1=R*(1.+e1*.9);
  vec3 moon=vec3(.70,.80,1.),gold=vec3(1.,.72,.36),c=vec3(0);float d=p.y-hill(p.x),day=max(e1,e4*.5);
  // a sky that has been going round the same point for a very long time
  {vec2 q=p-b-vec2(-.01,.07);float r=length(q)+1e-4,lr=log(r+.02);vec2 u=q/r;vec2 v=rot(lr*1.55+uT*.045)*u;vec2 g=v*1.9+vec2(lr*1.1+uT*.03,2.);vec2 w=vec2(fbm2(g+uT*.02),fbm2(g+4.));float f=fbm2(g+1.9*w),rg=pow(1.-abs(f*2.-1.),6.);vec3 k=mix(hue(.56+w.x*.40+lr*.07),mix(gold,hue(.02+f*.10),.4),sat(day+exp(-r*4.5)*.8));
    c+=k*(ss(.30,.82,f)*.34+rg*.62)*(.45+.9*exp(-r*1.5));for(int j=0;j<2;j++){float s=float(j);vec2 t=rot(uT*(.030+.016*s))*u;float ds=pow(n2(t*(34.+s*36.)*(.4+r)+floor(r*(46.+s*30.))*3.7),13.);c+=mix(moon,k,.35)*ds*thr(abs(fract(r*(46.+s*30.))-.5),.11)*5.*(1.-day*.5)*ss(.05,.25,r);}
    c+=mix(vec3(1.,.46,.24),gold,day)*(.010/(r*r+.020))*.55;float ry=pow(n2(u*6.+uT*.03),3.);c+=gold*ry*exp(-r*2.6)*(.45+.5*day);}
  // further mountains, each in its own weather, and somebody else's stones
  for(int j=3;j>=0;j--){float f=float(j),x=p.x*(1.2+f*.45)+f*.41+uM.x*.02*f,y=(UP?.02:-.30)+.060*f+(.36-.060*f)*peak(x,f),dd=y-p.y;float ic=floor(x*1.2);
    if(dd>0.){float sl=n2(vec2(x*16.,dd*9.))-n2(vec2(x*16.+.4,dd*9.));vec3 k=mix(hue(.62+f*.04),gold,day*.45);float ms=fbm2(vec2(x*2.4-uT*.05*(1.+f*.4),dd*5.+f*3.));vec3 q=k*(.05+.22*sat(sl*2.+.1)+thr(abs(fract(dd*34.+1.6*n2(vec2(x*7.,dd*9.)))-.5),.06)*.26)*exp(-dd*4.5);q+=mix(hue(.70),vec3(1.,.50,.30),.35+.4*day)*ms*ms*ss(.02,.22,dd)*.78;c=q;}
    c+=mix(moon,gold,.35+day*.5)*thr(dd,.0015)*(.42+.5*e2);if(e2>0.){float hx=.5+.5*sin(uT*(.35+.1*f)+f*2.+ic),xx=(ic+.5+.5*hx*.98)/1.2,mm=(UP?.02:-.30)+.060*f+(.36-.060*f)*peak(xx,f);vec2 s=vec2((xx-f*.41-uM.x*.02*f)/(1.2+f*.45),mm+.012);vec2 g=p-s;c+=vec3(1.,.55,.22)*(.00030/(dot(g,g)+.00012))*e2*(1.-.15*f);}}
  // the slope: strata, with something still warm in them, and the groove that so many climbs have worn
  if(d<0.){float x=p.x;float hh=fbm2(vec2(x*4.,-d*6.)),g=-d*26.+2.2*hh+.25*sin(x*23.);float lp=exp(-length(p-P)*3.6);vec3 k=mix(mix(hue(.64-d*.6+hh*.12),vec3(.45,.52,1.),.25),gold,sat(lp*1.25+day*.7));float sl=n2(vec2(x*22.,d*13.))-n2(vec2(x*22.+.35,d*13.+.2));
    c=k*(.045+.30*sat(sl*2.2+.10)*(.35+1.5*lp)+thr(abs(fract(g)-.5),.075)*(.36+1.0*lp)+thr(abs(fract(g*4.+x*3.)-.5),.10)*(.07+.25*lp))*exp(d*2.0);float ve=abs(n2(vec2(x*5.+2.*hh,d*7.))-.5);c+=mix(vec3(1.,.20,.05),gold,.3)*ss(.045,.0,ve)*(.25+.9*lp)*exp(d*3.2)*(.7+.3*sin(uT*.8+x*20.));
    float ms=fbm2(vec2(x*2.6-uT*.07,d*3.2+uT*.02)),lo=ss(-.10,-.46,d);c=mix(c,mix(hue(.70+ms*.1),vec3(1.,.48,.28),.30+.4*day)*(ms*ms*1.05),lo*.85);}
  c+=mix(moon,gold,sat(day+exp(-length(p-P)*5.)))*(thr(d,.0021)*1.25+exp(-abs(d)*46.)*.22)*(1.-e3*.4);
  // where it went, each time
  for(int j=0;j<6;j++){float f=float(j);if(f>=uWho.y)break;float a=d-.022*(f+1.)*(1.+.10*sin(p.x*20.+f*2.));c+=mix(vec3(1.,.22,.10),hue(.85+f*.06),.3)*(thr(a,.0012)+exp(-abs(a)*150.)*.12)*(.62-.06*f)*ss(-.02,.12,p.x-way(0.).x)*step(p.x,b.x)*ss(.35,.6,n2(vec2(p.x*24.+f*9.-uT*.4,f)));}
  if(e3>0.){float o=length(p-O),a=atan(p.y-O.y,p.x-O.x);c*=1.-.65*e3*ss(.46,.2,o);vec2 u=(p-O)/(o+1e-4);for(int j=0;j<5;j++){float f=float(j);c+=mix(gold,hue(.03*f+.9),.5)*(thr(o-.24-R*(f*.42-.8)+.006*sin(a*7.+uT+f),.0016)+.10*exp(-abs(o-.24-R*(f*.42-.8))*60.))*e3*(.9-.12*f)*(.35+.9*pow(.5+.5*sin(a+uT*.5+f*.4),3.));}float f=fbm2(rot(uT*.5)*u*2.3+o*3.);c+=vec3(1.,.36,.12)*pow(1.-abs(f*2.-1.),7.)*exp(-pow((o-.24)/.10,2.))*e3*1.1;}
  // the stone stands in its own dark, and lights what is round it
  {vec2 q=p-P;float dd=length(q);c=mix(c,vec3(.010,.008,.014),ss(R1*1.02,R1*.86,dd));vec3 k=mix(vec3(1.,.42,.16),gold,.4+.6*day);c+=k*(.0040+.0045*uK.y+.022*e1)/(dd*dd+.024)*ss(R1*.8,R1*1.15,dd)*.62;
    if(e1>0.){vec2 u=q/(dd+1e-4);float f=fbm2(rot(log(dd+.05)*.8-uT*.05)*u*2.4+vec2(log(dd+.05)*1.3-uT*.2,0.)),rg=pow(1.-abs(f*2.-1.),7.);c+=(gold*(rg*1.3+pow(n2(u*8.+uT*.08),4.)*1.3)+hue(.02+f*.2)*ss(.4,.8,f)*.3)*exp(-dd*1.7)*e1*ss(R1*.9,R1*1.2,dd);}
    if(e4>0.){float al=dot(q,normalize(vec2(.10,.85))),ac=dot(q,normalize(vec2(.85,-.10)));float f=fbm2(vec2(ac/R1*3.,al*4.+uT*1.4));c+=mix(gold,hue(.05-al*.3),.4)*pow(1.-abs(f*2.-1.),4.)*exp(-pow(ac/R1/(1.-.4*al),2.)*1.6)*step(0.,al)*exp(-al*2.)*e4*1.6;}}
  // where a shoulder meets it
  {float y=uK.y*(1.-e);vec2 F=P-tn*R*.97;float dd=length(p-F);c+=mix(gold,vec3(1.,.28,.10),y*.7)*(.0012*y)/(dd*dd+.0011);}
  return vec4(c,60.);}`, {
  folk: ['push', 'walk'], dust: { a: 14, firm: 1, n: 1, size: .6, gain: 5 },
  cast(p, s) { const g = s.game?.stone, tall = s.tall, asp = (s.vw || 16) / (s.vh || 9), kx = asp > 1 ? 1 / asp : 1, ky = asp > 1 ? 1 : asp; return [{ id: 'camus', x: .5 + (tall ? -.30 : .0) * kx, y: .5 + (tall ? .46 : .23) * ky, h: (tall ? .29 : .56) * ky, here: (g?.here ?? 0) * .86, say: g?.say || 0, blink: g?.blink || 0, turn: [.16 + s.mx * .2, .02], gain: .72, seed: 6 }]; },
});
export default { doubt, others, dream, stone };
