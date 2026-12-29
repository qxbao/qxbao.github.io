// Four more scenes that are played: a room where everything lies, a mirror made of three pairs of eyes, a butterfly that may be the one dreaming, and a stone.
// js/games-more.js decides what happens in them, in the same way as js/games.js does for night.js.
import { act } from './night.js';
const S = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, { sin, cos, PI, min, max } = Math;
const more = (...a) => { const m = new Float32Array(32); a.flat().forEach((v, i) => { m[i] = v; }); return m; };

/* ---- 1866. All that can be doubted, in layers, seen from inside a head. uMore[0]: sky, ground, moon, two and three. uMore[1]: yesterday, one's own eyes, how much is lying.
   uHand: where one is looking, because it only changes where one isn't. uWho.x: how it ended. uK.z: how far that has gone ---- */
const doubt = act('doubt', { k: [0, 0, 0, 0], who: [0, 0, 0, 0], hand: [.3, .05], more: more(1, 1, 1, 1, 1, 1, .5) }, (k, w) => ({ echo: .24 + .3 * k[2], trip: .26 + .5 * k[2] * (w[0] === 4 ? .3 : 1) }),
  (q, t) => { const n = q < .5 ? q / .5 * 6 : q < .75 ? 6 : 0, e = q < .52 ? 0 : S(0, .20, (q - .52) % .24), c = q < .52 ? 0 : q < .76 ? 1 : 3; return { k: [0, 0, e, 0], who: [c, 0, 0, 0], hand: [.3 + .2 * sin(t * .5), .1 * cos(t * .4)], more: more([0, 1, 2, 3, 4, 5].map((i) => 1 - S(i, i + 1, n)), .6), here: 0 }; }, `
float pres(float a,vec2 q){return ss(0.,.22,a*1.24-n2(q*7.+3.)*.6-n2(q*19.)*.4);}
vec4 scene(vec3 ro,vec3 rd,vec2 uv){vec2 C=UP?vec2(0.,.27):vec2(.28,.03);float e=uK.z,n=uWho.x,e1=e*step(n,2.5)*step(.5,n),e3=e*step(abs(n-3.),.5),e4=e*step(abs(n-4.),.5),lie=uMore[1].z*(1.-e);
  vec2 p=uv-C;float away=ss(.10,.55,length(uv-uHand));
  // it is only steady where it is looked at
  p+=lie*away*(.13*(vec2(n2(p*2.1+uT*.16),n2(p*2.1-uT*.14+5.))-.5)+.02*sin(p.yx*17.+uT*.7));if(e3>0.){float a=atan(p.y,p.x),r=length(p),k=PI/3.;a=abs(mod(a+uT*.05,2.*k)-k);p=mix(p,vec2(cos(a),sin(a))*r-vec2(.10,.02),e3);}
  float r=length(uv-C)+1e-4;vec3 c=vec3(0),gold=vec3(1.,.76,.40),moon=vec3(.72,.82,1.);float hz=-.085+.02*sin(p.x*3.+1.);
  if(p.y>hz){vec2 q=p*vec2(1.5,2.3);float h=fbm2(q+.8*vec2(n2(q*1.3+uT*.03),n2(q*1.3+7.)));c+=mix(hue(.60+h*.45),moon,.12)*(thr(abs(fract(h*12.-uT*.04)-.5),.055)*.75+thr(abs(fract(h*48.)-.5),.09)*.12)*pres(uMore[0].x,p)*(.35+.65*ss(.45,-.05,p.y));}
  else{float z=.13/(hz-p.y+.028);vec2 g=vec2(p.x*z*2.4,z*2.2);float h=fbm2(g*.8+3.);c+=mix(hue(.02+h*.25),gold,.35)*(thr(abs(fract(h*9.+z*.5)-.5),.06+.006*z)*.85+thr(abs(fract(g.x*.9+h*2.)-.5),.03+.006*z)*.28)*pres(uMore[0].y,p)*exp(-z*.10);}
  // the moon, which is somewhere else each time
  {vec2 m=vec2(.16,.19)+lie*away*.10*vec2(sin(floor(uT*.35)*7.),cos(floor(uT*.35)*5.));float d=length(p-m),o=pres(uMore[0].z,p-m);c*=1.-o*ss(.062,.058,d);c+=o*moon*(ss(.060,.057,d)*(.25+.8*ss(.06,.30,abs(fract((p.x-m.x)*70.+2.*n2(p*30.))-.5)))+.0016/(d*d+.004)+thr(d-.060,.0014)+thr(abs(fract(d*16.-uT*.12)-.5),.05)*exp(-d*7.)*.5);}
  // two and three make five, whoever is looking
  {vec2 q=p-vec2(-.10,.10);float o=pres(uMore[0].w,q),R=.135;for(int j=0;j<6;j++){float f=float(j);q=rot(.16+.05*sin(uT*.2+f)+lie*away*.12*sin(uT*.7+f*2.))*q;float a=atan(q.x,q.y),w=2.*PI/5.,d=length(q)*cos(mod(a+w*.5,w)-w*.5)-R*cos(w*.5);c+=mix(gold,hue(.12+f*.13),.4)*thr(d,.0016)*o*(1.-.10*f);if(j==0){float st=abs(length(q)*sin(mod(a+w*.5,w)-w*.5));c+=gold*thr(st,.0012)*step(d,0.)*.35*o;}R*=.78;}}
  // yesterday: where everything stood a little while ago
  {float o=pres(uMore[1].x,p*1.3),d=length(p-vec2(.05,-.62));float k=d*15.,id=floor(k),a=atan(p.x-.05,p.y+.62);c+=mix(hue(.85+id*.05),moon,.3)*thr(abs(fract(k)-.5),.055)*ss(.35,.65,n2(vec2(a*14.+id*7.-uT*(.12+.03*id),id)))*.75*o*step(hz,p.y+.02)*ss(.45,.6,d);}
  // one's own brow, nose and lashes, which are always in the picture and never seen
  {float o=uMore[1].y;vec2 E=UP?vec2(.47,.35):vec2(.60,.42),q=(uv-C)/E;q.y*=1.+.25*q.x*q.x;float rr=length(q);float ns=length((uv-C-vec2(-E.x*1.05,-E.y*.86))/vec2(.30,.62))-1.;float d=min(1.-rr,ns);float lid=ss(.0,-.05,d);float a=atan(q.y,q.x);float hh=-d*17.+1.4*n2(normalize(q)*3.4+d*3.)+.3*sin(a*40.)*ss(0.,-.4,d);vec3 sk=mix(vec3(1.,.42,.28),hue(.92-d*.4),.5)*(thr(abs(fract(hh)-.5),.09)*.42+thr(abs(fract(hh*4.)-.5),.12)*.10)*exp(d*2.6);
    float la=abs(fract(a*15.9155+.4*sin(a*5.)-(rr-1.)*2.2)-.5);sk+=gold*thr(la,.045)*ss(.0,-.02,d)*ss(-.20,-.02,d)*step(0.,uv.y-C.y-.05)*.5;
    float k=o*pres(o,q);c=mix(c,sk+gold*thr(d,.006)*.7,k*lid);}
  // whoever is doing the doubting
  {float left=0.;for(int i=0;i<4;i++)left+=uMore[0][i];left+=uMore[1].x+uMore[1].y;float al=1.-left/6.;al=al*al*(1.-e3)*(1.-e4);float bt=.85+.15*sin(uT*1.7);c+=gold*(.00016+.0024*al)/(r*r+.0005+.004*al)*bt*(1.-e4);
    float wv=r*22.-uT*1.3+1.2*n2((uv-C)*7.+uT*.2);c+=mix(gold,hue(.55+r*.9-uT*.03),.45)*thr(abs(fract(wv)-.5),.075)*exp(-r*(5.5-4.*e1))*al*(.8+.9*e1);
    if(e1>0.){vec2 q=(uv-C)*(1.+.8*(1.-e1));c+=klu(q*1.5,.5+.2*sin(uT*.1))*e1*ss(.02,.35,r)*.55;}}
  // something is thinking, and there is nobody there
  if(e4>0.){vec2 q=(uv-C)*3.;vec2 w=vec2(fbm2(q+uT*.05),fbm2(q+9.-uT*.04))-.47;float h=fbm2(q*.8+w*3.2);c+=hue(.55+h*.5+uT*.01)*(thr(abs(fract(h*13.-uT*.08)-.5),.05)*.95+thr(abs(fract(h*52.)-.5),.10)*.12)*e4*ss(.03,.22,r);}
  return vec4(c,60.);}`, {
  // whoever has the floor: the one who doubts, or the one who lies
  cast(p, s) { const g = s.game?.doubt, tall = s.tall, asp = (s.vw || 16) / (s.vh || 9), kx = asp > 1 ? 1 / asp : 1, ky = asp > 1 ? 1 : asp; return [{ id: g?.face || 'descartes', x: .5 + (tall ? .30 : .60) * kx, y: .5 + (tall ? .07 : -.20) * ky, h: (tall ? .30 : .46) * ky, here: g?.here ?? 0, say: g?.say || 0, blink: g?.blink || 0, turn: [-.20 + s.mx * .2, .04], gain: 1, seed: 4 }]; },
});

/* ---- 1882. A room with no mirror in it, only three pairs of eyes. uK.xyz: how much of you each of them has made; uK.w: how far the end has gone. uWho: how it ended, who is looking, eyes shut, the door ---- */
const SEAT = (tall) => (tall ? [[-.31, .50], [.31, .50], [0, -.05]] : [[.02, .20], [.60, .20], [.31, -.335]]);
export const JURY = ['hobbes', 'reid', 'schopenhauer'];
const others = act('others', { k: [.33, .33, .33, 0], who: [0, 0, 0, 0] }, (k, w) => ({ echo: .24 + .3 * k[3], trip: .26 + .35 * k[3] + .4 * w[2] }),
  (q, t) => { const i = min(2, Math.floor(q / .2)), a = S(0, .12, q % .2), sh = S(.62, .72, q); return { k: q < .6 ? [0, 1, 2].map((j) => .15 + .2 * sin(t * .3 + j * 2) ** 2 + (j === i ? .75 * a : 0)).concat(0) : [.33, .33, .33, S(.8, .98, q)], who: [q < .6 ? 0 : 5, q < .6 ? i : -1, sh, S(.8, .98, q)] }; }, `
vec4 scene(vec3 ro,vec3 rd,vec2 uv){vec2 C=UP?vec2(0.,.255):vec2(.31,.005);vec2 p=uv-C;float r=length(p)+1e-4,e=uK.w,sh=uWho.z,dr=uWho.w;vec3 W=uK.xyz*(1.-sh);vec3 c0=vec3(1.,.20,.12),c1=vec3(1.,.72,.34),c2=vec3(.34,.42,1.);vec3 mixc=(c0*W.x+c1*W.y+c2*W.z)/(W.x+W.y+W.z+.05);
  // four walls, papered. There is no way round them
  vec3 c=vec3(0);{vec2 q=rot(.05*sin(uT*.13))*p*vec2(.82,1.12);float m=max(abs(q.x),abs(q.y)),s=abs(q.x)>abs(q.y)?q.y/m:q.x/m,z=.42/(m+.03),fl=step(abs(q.x),-q.y);vec2 g=vec2(s*3.,z*1.55);
    float pt=sin(g.x*PI*2.)*cos(g.y*PI*2.)+.55*sin(g.x*PI*6.+2.*sin(g.y*PI*4.))+.8*n2(g*2.);float li=abs(fract(pt*1.6+uT*.03)-.5);vec3 pc=mix(vec3(.75,.06,.14),hue(.78+z*.05),.45);
    c+=pc*(thr(li,.075)*(.50-.2*fl)+thr(abs(fract(pt*6.4)-.5),.10)*.09)*exp(-z*.16)*ss(.05,.42,m);c+=vec3(1.,.62,.36)*(thr(abs(s)-1.,.010)*.55+thr(abs(fract(z*.5)-.5),.02+.004*z)*.22)*exp(-z*.13)*ss(.04,.3,m);
    // a door, after all
    if(dr>0.){vec2 d=abs(p-vec2(0.,-.005))-vec2(.052*dr,.105);float b=max(d.x,d.y);vec2 dq=p-vec2(0.,-.005);float dg=1.-sat(max(abs(dq.x)/(.052*dr+.001),abs(dq.y)/.105));c=mix(c,mix(vec3(1.,.80,.52),vec3(1.,.96,.88),dg)*(.10+.95*dg*dg+.85*thr(abs(fract(log(max(abs(dq.x)/.052,abs(dq.y)/.105)+.02)*3.2+uT*.12)-.5),.09)+.35*thr(abs(abs(dq.x)/.052-abs(dq.y)/.105),.05)),ss(.002,-.002,b)*dr);c+=vec3(1.,.86,.62)*dr*(thr(b,.0018)+.0011/(b*b+.004)+pow(n2(normalize(p)*7.+uT*.1),4.)*exp(-r*3.)*.9);}}
  // what each of them sends across the room
  vec2 st[3];st[0]=UP?vec2(-.31,.50):vec2(.02,.20);st[1]=UP?vec2(.31,.50):vec2(.60,.20);st[2]=UP?vec2(0.,-.05):vec2(.31,-.335);
  for(int i=0;i<3;i++){vec2 s=st[i]-C;float w=W[i],on=1.-.55*step(.5,abs(uWho.y-float(i)));vec2 d=normalize(-s),q=p-s;float al=dot(q,d),ac=dot(q,vec2(-d.y,d.x)),L=length(s),h=al/L;float wd=mix(.012,.075,sat(h));vec3 k=i==0?c0:i==1?c1:c2;float in_=ss(1.05,.8,abs(ac)/wd)*ss(.0,.25,h)*ss(1.05,.7,h);
    float fr=abs(fract(ac/wd*3.5+.25*sin(h*14.-uT*2.))-.5);c*=1.-.5*in_*w;c+=k*in_*w*on*(thr(fr,.09)*1.05+.10)*(.55+.45*sin(h*26.-uT*3.));}
  // and what you are in the middle of it: the outline goes the way it is looked at
  {vec2 q=p-vec2(0.,-.012);float a=atan(q.y,q.x);vec2 q2=q;q2.y+=W.z*.060*ss(.02,-.12,q.y)*n2(vec2(q.x*46.,uT*.12))*1.6;q2/=1.+.10*W.y*(1.+.5*sin(a*5.+uT*.5));
    float hd=length((q2-vec2(0.,.048))/vec2(.86,1.))-.042,bo=length((q2-vec2(0.,-.075))/vec2(1.30,.95))-.066;float d=-log(exp(-hd*46.)+exp(-bo*46.))/46.;d+=W.x*.022*(abs(fract(a*4.4563+n2(q*18.+uT*.1))-.5)*2.-.5)+W.z*.010*(n2(vec2(q.x*70.,q.y*9.-uT*.5))-.5);d+=sh*(.10*(n2(q*5.+uT*.1)-.5)-.10*sh);
    float in_=ss(.002,-.003,d)*(1.-dr);c*=1.-.93*in_*(1.-sh*.6);vec3 k=mix(mixc,vec3(1.,.95,.88),.25);k=mix(k,hue(r*2.-uT*.06),sh);
    c+=k*(thr(d,.0016)*1.25+.0004/(d*d+.0008))*(1.-.55*sh)*(1.-dr);for(int j=1;j<6;j++){float f=float(j);c+=k*thr(d-.013*f*(1.+.12*f)-.003*sin(a*(3.+f)+uT*.7),.0011)*(.62-.10*f)*(1.-dr);}
    // nobody has a face from the inside
    float hh=q.x*W.x*60.+q.y*(70.*W.z+20.)+length(q)*80.*W.y+3.*n2(q*26.+uT*.08);c+=k*thr(abs(fract(hh)-.5),.09)*in_*.42;
    if(sh>0.){float w=r*13.-uT*.7+2.4*n2(p*4.+uT*.08);c+=hue(.55+r*.8+uT*.02)*thr(abs(fract(w)-.5),.055)*sh*exp(-r*2.)*ss(.0,.10,r)*(1.-.4*dr);}}
  // one of them has won
  if(e>0.&&uWho.x<3.5){float g=log(r+.02)*7.+uT*.5;c+=mixc*thr(abs(fract(g)-.5),.05)*e*.75*ss(.05,.25,r)*ss(.85,.3,r);}
  return vec4(c,60.);}`, {
  cast(p, s) { const g = s.game?.others, tall = s.tall, asp = (s.vw || 16) / (s.vh || 9), kx = asp > 1 ? 1 / asp : 1, ky = asp > 1 ? 1 : asp, sh = g?.who[2] || 0, up = g?.who[1] ?? -1, C = tall ? [0, .255] : [.31, .005]; return SEAT(tall).map(([x, y], i) => ({ id: JURY[i], x: .5 + x * kx, y: .5 + y * ky, h: (tall ? .28 : .29) * ky * (up === i ? 1.12 : 1) * (i === 2 && !tall ? .86 : 1), here: 1 - .55 * sh * (g?.who[3] || 0), say: up === i ? g?.say || 0 : 0, blink: Math.max(sh, up === i ? g?.blink || 0 : Math.max(0, sin(s.t * .9 + i * 2.3) - .985) * 60), turn: [(C[0] - x) * .9, (C[1] - y) * .35], gain: up === i || up < 0 ? .95 : .66, seed: i * 5 + 2 })); },
});

/* ---- 1885. Somebody asleep the size of a mountain range, and a butterfly. uK: the beat of its wings, how far the two have changed places, how far the end has gone, light gathered. uHand: the butterfly.
   uWho: you (a ring), how it ended, which way it leans. uMore: five flowers: where, how open, which ---- */
const dream = act('dream', { k: [0, 0, 0, 0], who: [.2, .1, 0, 0], hand: [.26, .06], more: more() }, (k, w) => ({ echo: .26 + (w[2] === 4 ? .34 * (1 - k[2]) : .34) * k[1] - (w[2] === 4 ? .16 : -.2) * k[2], trip: .26 + .55 * k[1] + .3 * k[2] }),
  (q, t) => ({ k: [t * 5, S(.25, .6, q), 0, S(0, .5, q)], who: [9, 9, 0, 0], hand: [9, 9], more: more() }), `
float ridge(float x){return .145*exp(-pow((x+.40)/.075,2.))+.030*exp(-pow((x+.455)/.016,2.))+.075*exp(-pow((x+.12)/.15,2.))+.050*exp(-pow((x-.10)/.10,2.))+.125*exp(-pow((x-.36)/.075,2.))+.05*exp(-pow((x-.62)/.06,2.));}
float edge(float a){float up=ss(1.22,.86,a)*(.50+.50*ss(-.20,.80,a))*step(-.16,a)*ss(-.22,-.08,a),lo=ss(-1.52,-1.12,a)*(.55+.05*sin(a*19.)+.30*exp(-pow((a+1.08)/.085,2.)))*ss(.20,-.12,a);return max(up,lo);}
// seen a little from the side, so that one wing is always nearer than the other
vec4 wing(vec2 q,float sz,float beat,float sd){q=rot(.42)*q;float sg=q.x<0.?-1.:1.;q.x/=max(.16,abs(cos(beat+sg*.32)))*(1.-.16*sg);q.y+=abs(q.x)*.10*sin(beat);q/=sz;q.x=abs(q.x);float a=atan(q.y,q.x),r=length(q)+1e-4,R=edge(a),R2=edge(a+.02);float d=(r-R)/sqrt(1.+pow((R2-R)/.02/max(r,.2),2.))*sz,in_=ss(.0015,-.0015,d),u=r/max(R,.05);
  float n=a>-.10?9.:7.,v=abs(fract(a*n/1.5+.22*sin(r*5.))-.5);vec3 k=hue(.56+r*.34+a*.10+sd+uT*.02);vec3 c=k*(thr(v,.050)*(.30+.7*r)+thr(abs(fract((1.-u)*5.5+.10*cos(a*n*4.19))-.5),.085)*ss(.40,.75,u)*.75+.05);
  // small lights along the hem
  vec2 cell=vec2(fract(a*n/1.5)-.5,(u-.90)*4.2);c+=vec3(1.,.90,.74)*ss(.20,.08,length(cell*vec2(1.,1.4)))*.9;c+=k*thr(length(q-vec2(cos(.55),sin(.55))*.42)-.075*(1.+.3*sin(a*3.)),.016)*.5;
  c+=mix(vec3(1.,.93,.82),k,.4)*thr(d/sz,.018)*1.1;float bd=length(vec2(q.x,(q.y+.08)*.13))-.030;in_=max(in_,ss(.008,-.008,bd));c=mix(c,vec3(1.,.86,.62)*(.10+thr(abs(fract(q.y*11.)-.5),.14)*.75),ss(.008,-.004,bd));
  float an=thr(q.x-.03-.30*pow(max(q.y-.10,0.),1.5),.010)*step(.12,q.y)*step(q.y,.78)+ss(.030,.012,length(q-vec2(.198,.78)));c+=vec3(1.,.86,.64)*an*(1.-in_);return vec4(c,max(in_,sat(an)*.7));}
vec4 scene(vec3 ro,vec3 rd,vec2 uv){vec2 C=UP?vec2(0.,.24):vec2(.24,.0);float s=uK.y,e=uK.z,n=uWho.z,e1=e*step(abs(n-1.),.5),e2=e*step(abs(n-2.),.5),e3=e*step(abs(n-3.),.5),e4=e*step(abs(n-4.),.5);vec2 p=uv-C;float r=length(p)+1e-4;
  // the two change places by turning the plane inside out: what was far is in the middle
  float S1=mix(s,ss(-.06,.06,p.x+.03*sin(p.y*9.+uT*.4)),e3)*(1.-e1);vec2 P=mix(p,p*.105/(r*r+.004),S1);P=rot(S1*.5*sin(uT*.11))*P;float R=length(P);vec3 moon=vec3(.76,.85,1.),gold=vec3(1.,.76,.42),c=vec3(0);
  {vec2 q=P*vec2(1.1,2.);float h=fbm2(q+.6*vec2(n2(q*1.6+uT*.03),n2(q*1.6+4.-uT*.02)));c+=mix(hue(.58+h*.3+.35*S1),moon,.2)*thr(abs(fract(h*9.-uT*.03)-.5),.045)*.34;float d=length(P-vec2(.20,.24));c+=moon*(ss(.046,.040,d+.004*n2(P*60.))*(.10+.95*ss(.05,.32,abs(fract(P.y*80.+n2(P*24.)*3.4+d*30.)-.5)))*ss(-.050,.040,dot(P-vec2(.20,.24),vec2(-.6,.8))+.012)+.0010/(d*d+.003)+thr(d-.045,.0015)*.55);}
  // three ranges; the nearest breathes, because it is somebody
  for(int j=2;j>=0;j--){float f=float(j),x=P.x*(1.+.25*f)+f*.37,br=.010*sin(uT*.55)*exp(-pow((x+.05)/.2,2.))*step(f,.5),yb=-.13+.055*f+(j==0?ridge(x)+br:.13*fbm2(vec2(x*2.6+f*9.,1.))),d=yb-P.y;if(d>0.){float g=d*(30.-5.*f)+1.6*fbm2(vec2(x*5.,d*7.+f*3.))+.12*sin(uT*.3+x*7.);float fog=exp(-d*(3.+2.*f));vec3 k=mix(hue(.62+.10*f+.30*S1+d*.4),mix(moon,gold,S1),.22);c=k*(thr(abs(fract(g)-.5),.07)*(.95-.22*f)+thr(abs(fract(g*4.)-.5),.10)*.11)*fog*(.35+.65*ss(-.75,-.1,-abs(x)));}
    c+=mix(moon,gold,S1)*thr(d,.0016)*(.85-.2*f)*ss(.95,.4,abs(x));}
  // when it wakes there is an eye in the mountain
  {vec2 q=(P-vec2(-.385,-.055))/vec2(.042,.020);float o=max(e1,.0),y=abs(q.y)-o*(1.-q.x*q.x)*1.0,in_=ss(.05,-.05,y)*step(abs(q.x),1.);c=mix(c,gold*(exp(-dot(q*vec2(2.6,1.),q*vec2(2.6,1.)))*1.2+thr(abs(fract(q.x*5.+.6*sin(q.y*4.))-.5),.10)*.45),in_*o);c+=gold*(thr(y*.02,.0009)*step(abs(q.x),1.05)*(.16+.55*o)*ss(.35,.62,n2(vec2(q.x*7.,uT*.3)))+e1*.0030/(dot(P-vec2(-.385,-.055),P-vec2(-.385,-.055))+.006));c+=e1*gold*thr(abs(fract(R*7.-uT*.3)-.5),.045)*exp(-R*1.6)*.6;}
  for(int i=0;i<5;i++){vec4 m=uMore[i];if(m.w<=0.)continue;vec2 q=uv-m.xy;float d=length(q),a=atan(q.y,q.x),o=m.z;for(int j=0;j<3;j++){float f=float(j),pr=(.019+.017*o)*(1.+.55*f)*(.45+.62*n2(vec2(cos(a),sin(a))*(1.7+.5*f)+f*3.+float(i)*7.)+.24*cos(a*(5.+f)+f+uT*.2*(1.-f)));c+=mix(moon*.6,hue(m.w+f*.12),.3+.7*o)*thr(d-pr,.0016-.0004*o)*(.40+.7*o);}c+=mix(moon,gold,o)*(.00010+.00042*o)/(d*d+.0007);}
  // a thread between what moves and what thinks it is moving
  if(uWho.x<4.){vec2 A=uWho.xy,B=uHand,b=B-A,q=uv-A;float h=sat(dot(q,b)/(dot(b,b)+1e-5)),d=length(q-b*h-vec2(-b.y,b.x)*.22*sin(h*PI)*sin(uT*.7));vec3 k=mix(moon,gold,s);c+=k*thr(d,.0009)*(.30+.7*exp(-pow((h-fract(uT*.6)*(1.-2.*step(.5,s))-step(.5,s))*7.,2.)))*.8;float g=length(q);c+=k*(thr(g-.016,.0013)+thr(g-.024-.003*sin(uT*2.),.0009)*.5+.00005/(g*g+.0001));}
  if(e4>0.){for(int l=0;l<3;l++){float f=float(l),sc=5.5-1.3*f;vec2 q=rot(.5*f-.4)*uv*sc+vec2(uT*(.05+.02*f),sin(uT*.15+f)*.3),id=floor(q);float h=h2(id+f*17.);vec2 o=(vec2(h,h2(id+5.))-.5)*.5;vec4 w=wing(rot(h*6.3+.3*sin(uT*.6+h*20.))*(fract(q)-.5-o*.8),.13+.11*h2(id+31.),uT*(2.+3.*h)+h*40.,h);c=mix(c,w.rgb,w.a*e4*step(.42,h)*ss(.30,.52,n2(id*.45+f*9.))*(1.-.27*f));}}
  {float sz=.108+.03*s+e2*1.5*e2;vec2 at=mix(uHand,C,e2);if(uHand.x<4.){vec4 w=wing(rot(uWho.w)*(uv-at),sz,uK.x*(1.-e2)+.35*e2*sin(uT*.6),.0);c=mix(c,w.rgb*(1.+.3*uK.w),w.a*(1.-e4*.0));vec2 q=uv-at;c+=mix(moon,gold,uK.w)*.0010*(1.+uK.w)/(dot(q,q)+.006)*(1.-e2);}}
  return vec4(c,60.);}`);

/* ---- 1888. A slope, a stone, and a light that pushes. uK: how high, how hard it is, how far the end has gone, how far the stone has turned. uWho: how it ended, how often it has fallen, falling now ---- */
const stone = act('stone', { k: [.0, 0, 0, 0], who: [0, 0, 0, 0] }, (k) => ({ echo: .24 + .3 * k[2], trip: .24 + .25 * k[1] + .35 * k[2] }),
  (q, t) => { const c = q < .45 ? 0 : q < .72 ? 1 : 4, h = q < .45 ? q / .45 : c === 1 ? .2 : .75, e = q < .45 ? 0 : q < .72 ? S(.47, .70, q) : S(.74, .97, q); return { k: [h, q < .45 ? .3 + .4 * h : 0, e, h * 7 + t * .02], who: [c, q < .45 ? 1 : 3, 0, 0], here: 0 }; }, `
vec2 way(float h){vec2 a=UP?vec2(-.17,.035):vec2(.07,-.30),b=UP?vec2(.13,.375):vec2(.55,.22);return vec2(mix(a.x,b.x,h),mix(a.y,b.y,h*.72+.28*h*h));}
float hill(float x){vec2 a=UP?vec2(-.17,.035):vec2(.07,-.30),b=UP?vec2(.13,.375):vec2(.55,.22);float h=(x-a.x)/(b.x-a.x);float y=mix(a.y,b.y,h*.72+.28*h*h);if(h<0.)y=a.y+(b.y-a.y)*h*.30;float o=x-b.x;if(o>0.)y=b.y-o*o*9.-o*.6;return y+.006*sin(x*41.)+.010*(n2(vec2(x*14.,2.))-.5);}
vec4 scene(vec3 ro,vec3 rd,vec2 uv){float R=UP?.074:.108,h=uK.x,e=uK.z,n=uWho.x,e1=e*step(abs(n-1.),.5),e2=e*step(abs(n-2.),.5),e3=e*step(abs(n-3.),.5),e4=e*step(abs(n-4.),.5);vec2 p=uv+uM*.008;vec2 b=way(1.),tn=normalize(way(h+.02)-way(h-.02)),nr=vec2(-tn.y,tn.x),P=way(h)+nr*R*.98+uK.y*uK.y*.0025*vec2(sin(uT*41.),cos(uT*37.));
  vec2 O=UP?vec2(0.,.22):vec2(.30,.0);if(e3>0.)P=mix(P,O+.24*vec2(cos(-uT*.5),sin(-uT*.5)),e3);P+=e4*vec2(-.10,-.75)*e4;P=mix(P,O,e1);float R1=R*(1.+e1*1.2);
  vec3 moon=vec3(.70,.80,1.),gold=vec3(1.,.74,.38),c=vec3(0);float d=p.y-hill(p.x),day=max(e1,e4*.6);
  // a sky that has been going round the same point for a long time
  {vec2 q=p-b-vec2(0.,.03);float r=length(q),a=atan(q.y,q.x),k=r*13.,id=floor(k);float dash=ss(.30,.70,n2(rot(uT*(.05+.02*mod(id,3.)))*(q/r)*(1.6+id*.28)+id*5.3));c+=mix(mix(hue(.60+id*.035),moon,.3),mix(gold,hue(.05+id*.04),.35),day)*thr(abs(fract(k)-.5),.040)*dash*(.85*exp(-r*1.1));vec2 g=p*30.;float s=h2(floor(g));c+=moon*step(.965,s)*ss(.2,.0,length(fract(g)-.5))*(.5+.5*sin(uT*1.3+s*70.))*(1.-day);}
  // further mountains, and somebody else's stones
  for(int j=0;j<3;j++){float f=float(j),x=p.x*(1.3+f*.5)+f*.41,m=abs(fract(x*1.2)-.5)*2.,y=(UP?.02:-.26)+.05*f+(.20-.045*f)*m*m+.02*n2(vec2(x*9.,f)),dd=y-p.y;if(dd>0.)c*=.35;c+=mix(hue(.64+f*.05),gold,day*.5)*(thr(dd,.0014)*(.30+.6*e2)+thr(abs(fract(dd*30.+n2(vec2(x*7.,dd*9.)))-.5),.05)*step(0.,dd)*exp(-dd*7.)*(.16+.35*e2));
    float ic=floor(x*1.2)+1.;float hx=.5+.5*sin(uT*(.35+.1*f)+f*2.+ic);vec2 s=vec2((ic-.5+.5*hx*.98-f*.41*1.2)/1.2/(1.3+f*.5),0.);if(e2>0.){float xx=s.x*(1.3+f*.5)+f*.41,mm=abs(fract(xx*1.2)-.5)*2.;s.y=(UP?.02:-.26)+.05*f+(.20-.045*f)*mm*mm+.016;c+=gold*(thr(length(p-s)-.013,.0012)+.00005/(dot(p-s,p-s)+.0002))*e2;}}
  // the slope: strata, and the groove that so many climbs have worn
  if(d<0.){float x=p.x;float g=-d*26.+1.9*fbm2(vec2(x*4.,-d*6.))+.25*sin(x*23.);float lp=exp(-length(p-P)*4.5);vec3 k=mix(mix(hue(.66-d*.5),vec3(.45,.50,1.),.3),gold,sat(lp*1.1+day*.75));c=k*(thr(abs(fract(g)-.5),.075)*(.42+1.0*lp)+thr(abs(fract(g*4.+x*3.)-.5),.10)*(.07+.25*lp))*exp(d*2.3);float hf=abs(fract((x+d*.4)*34.+2.*n2(vec2(x*8.,d*12.)))-.5);c+=k*thr(hf,.06)*.16*exp(d*9.);}
  c+=mix(moon,gold,sat(day+exp(-length(p-P)*7.)))*thr(d,.0019)*1.05*(1.-e3*.4);
  // where it went, each time
  for(int j=0;j<6;j++){float f=float(j);if(f>=uWho.y)break;float a=d-.022*(f+1.)*(1.+.10*sin(p.x*20.+f*2.));c+=mix(vec3(1.,.22,.16),hue(.85+f*.06),.4)*thr(a,.0011)*(.42-.05*f)*ss(-.02,.12,p.x-way(0.).x)*step(p.x,b.x)*ss(.35,.6,n2(vec2(p.x*24.+f*9.-uT*.4,f)));}
  if(e3>0.){float o=length(p-O);c*=1.-.6*e3*ss(.36,.2,o);for(int j=0;j<4;j++)c+=mix(gold,hue(.03*float(j)+.9),.5)*thr(o-.24-R*(float(j)*.55-.8)+.005*sin(atan(p.y-O.y,p.x-O.x)*7.+uT),.0014)*e3*(.8-.15*float(j));}
  // the stone. It is cut like the moon, and it isn't one
  {vec2 q=(p-P)/R1;float qa=atan(q.y,q.x)+uK.w,r=length(q)*(1.+(1.-e1)*(.045*sin(qa*3.+1.)+.03*sin(qa*5.+2.)+.016*sin(qa*11.)));if(r<1.6){vec2 s=rot(uK.w)*q;float in_=ss(1.02,.98,r+.03*(n2(s*5.)-.5));float hh=(s.y+.35*s.x)*5.+fbm2(s*vec2(1.,1.5)+4.)*4.2+abs(s.x-.2)*1.4;float li=.30+.85*ss(.9,-.8,dot(q,normalize(vec2(.6,-.8)))*1.);vec3 k=mix(mix(moon,hue(.62+hh*.03),.3),gold,sat(.35+day));vec3 sc=k*(thr(abs(fract(hh)-.5),.10)*.95+thr(abs(fract(hh*4.)-.5),.12)*.20+.02)*li;
      // the marks of whoever has pushed it
      for(int j=0;j<5;j++){float f=float(j);vec2 o=s-.62*vec2(cos(f*1.9+1.),sin(f*1.9+1.));sc+=gold*thr(length(o)-.10,.018)*.55*step(f,uWho.y);}c=mix(c,sc,in_);c+=k*thr(r-1.,.022)*.95;}
    float dd=length(p-P);c+=mix(moon,gold,.4+.6*day)*(.0011+.006*e1)/(dd*dd+.012)*.7;if(e1>0.)c+=gold*(thr(abs(fract(dd*9.-uT*.3)-.5),.045)*exp(-dd*2.2)*.8+pow(n2(normalize(p-P+1e-4)*8.+uT*.08),4.)*exp(-dd*2.4)*1.2)*e1*ss(R1*.9,R1*1.1,dd);
    if(e4>0.){float al=dot(p-P,normalize(vec2(.10,.75))),ac=dot(p-P,normalize(vec2(.75,-.10)));c+=mix(gold,hue(.05-al),.4)*thr(abs(fract(ac/R1*4.)-.5),.10)*ss(1.,.7,abs(ac)/R1)*step(0.,al)*exp(-al*2.4)*e4;}}
  // you: a light, low down behind it
  {vec2 F=way(h-(UP?.16:.13))+nr*.012;float dd=length(p-F),y=uK.y*(1.-e);c+=mix(gold,vec3(1.,.25,.12),y*.8)*(.00045+.0011*y)/(dd*dd+.0007)*(1.-max(max(e1,e2),e4));vec2 q=P-F;float hh=sat(dot(p-F,q)/dot(q,q));c+=mix(gold,vec3(1.,.3,.15),y)*thr(length(p-F-q*hh)-.004*sin(hh*20.-uT*9.),.0012)*y*step(hh,.75)*(1.-e);}
  return vec4(c,60.);}`, {
  cast(p, s) { const g = s.game?.stone, tall = s.tall, asp = (s.vw || 16) / (s.vh || 9), kx = asp > 1 ? 1 / asp : 1, ky = asp > 1 ? 1 : asp; return [{ id: 'camus', x: .5 + (tall ? -.30 : .0) * kx, y: .5 + (tall ? .46 : .23) * ky, h: (tall ? .29 : .56) * ky, here: (g?.here ?? 0) * .86, say: g?.say || 0, blink: g?.blink || 0, turn: [.16 + s.mx * .2, .02], gain: .72, seed: 6 }]; },
});
export default { doubt, others, dream, stone };
