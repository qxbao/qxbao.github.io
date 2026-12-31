// Four more scenes that are played: a room where everything lies, a mirror made of three pairs of eyes, a butterfly that may be the one dreaming, and a stone.
// js/games-more.js decides what happens in them, in the same way as js/games.js does for night.js.
import { decoded } from '../gl/breath.js';
import { put, beat, ease as SS } from './relics.js';
import { act } from './night.js';
const S = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, { sin, cos, PI, min, max } = Math;
const more = (...a) => { const m = new Float32Array(32); a.flat().forEach((v, i) => { m[i] = v; }); return m; };

/* ---- 1866. All that can be doubted, in layers, seen from inside a head. uMore[0]: sky, ground, moon, two and three. uMore[1]: yesterday, one's own eyes, how much is lying.
   uHand: where one is looking, because it only changes where one isn't. uWho.x: how it ended. uK.z: how far that has gone ---- */
const print = (name, as) => async (gl) => { const i = new Image(); i.src = `img/b/${name}.webp`; await decoded(i); const t = gl.createTexture(), e = gl.CLAMP_TO_EDGE; gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, i); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, e], [gl.TEXTURE_WRAP_T, e]]) gl.texParameteri(gl.TEXTURE_2D, k, v); gl.generateMipmap(gl.TEXTURE_2D); return { [as]: t }; }, scales = print('xuthus', 'uFly'), meditation = print('meditation', 'uPic');
const doubt = act('doubt', { k: [0, 0, 0, 0], who: [0, 0, 0, 0], hand: [.3, .05], more: more(1, 1, 1, 1, 1, 1, .5) }, (k, w) => ({ echo: .24 + .3 * k[2], trip: .26 + .5 * k[2] * (w[0] === 4 ? .3 : 1) }),
  (q, t) => { const n = q < .5 ? q / .5 * 6 : q < .75 ? 6 : 0, e = q < .52 ? 0 : S(0, .20, (q - .52) % .24), c = q < .52 ? 0 : q < .76 ? 1 : 3; return { k: [0, 0, e, 0], who: [c, 0, 0, 0], hand: [.3 + .2 * sin(t * .5), .1 * cos(t * .4)], more: more([0, 1, 2, 3, 4, 5].map((i) => 1 - S(i, i + 1, n)), .6), here: 0 }; }, `
float pres(float a,vec2 q){return ss(0.,.22,a*1.24-n2(q*7.+3.)*.6-n2(q*19.)*.4);}
// a moon that is light with weather in it, not a ball with a picture on
vec4 lune(vec2 q,float R){float d=length(q)/R;if(d>1.)return vec4(0);float z=sqrt(max(1.-d*d,0.));vec3 n=vec3(q/R,z),m=n;m.xz*=rot(uT*.04);float a=fbm(m*1.3+3.),b=fbm(m*2.6+a*1.6+vec3(0,uT*.015,0));float l=ss(-.55,1.,dot(n,normalize(vec3(-.55,.42,.55))));
  // a million grains, crowded where the light falls
  float g=h2(floor(q*1500.)+floor(uT*3.)*0.),sea=ss(.38,.58,b);vec3 k=mix(mix(hue(.03),vec3(.55,.68,1.),.55),vec3(1.,.94,.84),l);
  vec3 c=k*(.05+l*l*(1.15-.42*sea))*(.45+1.1*step(1.-.78*l-.10,g)*(.4+.6*g))+k*thr(abs(fract(b*7.)-.5),.045)*.16*l;c+=mix(vec3(.45,.60,1.),k,l)*pow(1.-z,2.6)*(.45+1.2*l);return vec4(c,ss(1.,.93,d)*.96);}
// Rembrandt's man by the window, 1632, thirteen years after Descartes sat by his stove. t: across and down, 0 to 1
uniform sampler2D uPic;
vec2 at(vec2 p){return UP?vec2(.48+p.x/1.06,.50-p.y/.909):vec2(.48+p.x/1.24,.50-p.y/1.063);}
vec2 on(vec2 t){return UP?vec2((t.x-.48)*1.06,(.50-t.y)*.909):vec2((t.x-.48)*1.24,(.50-t.y)*1.063);}
float blob(vec2 t,vec2 c,vec2 r){vec2 d=(t-c)/r;return exp(-dot(d,d));}
// two, on the way down to him, and three, on the way up
vec2 can(int i){return i==0?vec2(.462,.262):i==1?vec2(.503,.196):i==2?vec2(.690,.752):i==3?vec2(.722,.672):vec2(.730,.592);}
vec4 scene(vec3 ro_,vec3 rd_,vec2 uv){vec2 C=UP?vec2(0.,.27):vec2(.28,.03);float e=uK.z,n=uWho.x,e1=e*step(n,2.5)*step(.5,n),e3=e*step(abs(n-3.),.5),e4=e*step(abs(n-4.),.5),lie=uMore[1].z*(1.-e);
  vec2 p=uv-C;float away=ss(.12,.60,length(uv-uHand));
  // it is only steady where it is looked at
  p+=lie*away*(.085*(vec2(n2(p*2.1+uT*.16),n2(p*2.1-uT*.14+5.))-.5)+.006*sin(p.yx*17.+uT*.7));if(e3>0.){float a=atan(p.y,p.x),r=length(p),k=PI/4.;a=abs(mod(a+uT*.05,2.*k)-k);p=mix(p,vec2(cos(a),sin(a))*r*(.92+.1*sin(uT*.2))-vec2(.12,.03),e3);}
  float r=length(uv-C)+1e-4;vec3 c=vec3(0),gold=vec3(1.,.76,.40),moon=vec3(.80,.87,1.);float sky=pres(uMore[0].x,p),gr=pres(uMore[0].y,p),mo=pres(uMore[0].z,p*1.3),two=pres(uMore[0].w,p*1.6+2.),old=pres(uMore[1].x,p*.8+5.);
  {vec2 t=at(p);float fk=.80+.20*sin(uT*7.3+sin(uT*3.1)*2.)*sin(uT*4.7)+.14*n2(vec2(uT*3.,1.)),eye=pres(uMore[1].y,p*.6+9.);
    // nearer things move more when one moves
    float de=.15+.45*ss(.36,.62,t.x)+.35*blob(t,vec2(.88,.80),vec2(.20,.22))+.25*ss(.70,1.,t.y)+.18*blob(t,vec2(.43,.66),vec2(.07,.13));t+=(vec2(-uM.x,uM.y)*.020+.0045*vec2(sin(uT*.23),cos(uT*.19)))*(de-.3);
    vec3 a=textureLod(uPic,t,(1.-eye)*5.).rgb;{float l0=dot(a,vec3(.34,.52,.14));vec3 g0=mix(vec3(.80,.40,.17),vec3(1.12,.93,.62),ss(.08,.75,l0))*l0;a=mix(a,g0*1.12,.62);a=pow(a,vec3(1.75));}float ins=ss(.0,.05,t.x)*ss(1.,.975,t.x)*ss(.0,.04,t.y)*ss(1.,.95,t.y);
    // what is lit by the window, by the fire, and what is only there
    float win=max(blob(t,vec2(.27,.46),vec2(.115,.26)),.9*blob(t,vec2(.40,.52),vec2(.13,.22))),flo=ss(.765,.80,t.y+.02*n2(t*20.))*ss(.62,.56,t.x),fir=blob(t,vec2(.98,.86),vec2(.22,.22)),sta=max(ss(.40,.46,t.x+.18*ss(.40,.12,t.y))*ss(.86,.80,t.x*.6+.4*t.y+.05),fir);
    float man=blob(t,vec2(.435,.66),vec2(.060,.13));win*=1.-.8*man;float lum=dot(a,vec3(.3,.5,.2)),cl=.86+.22*fbm2(vec2(uT*.09,3.));
    a*=mix(1.,cl*1.18,win);a*=1.+fir*(fk*2.2-1.)*1.1;a*=mix(1.,sky,sat(win*1.35));a*=mix(1.,gr,flo);a*=mix(1.,old,sat(sta*1.2));a*=mix(.45,1.,eye);
    c=a*1.02*ins;
    // the paint is three hundred and ninety years old
    vec2 w=t*vec2(1.166,1.);float cr=min(abs(n2(w*46.+.8*n2(w*110.))-.5),abs(n2(w*61.+7.+.8*n2(w*130.))-.5));c*=1.-.30*thr(cr,.018)*ss(.02,.15,lum);c*=.93+.14*n2(w*vec2(420.,150.)+n2(w*40.)*3.);
    // where a belief comes away, its edge catches light
    float ed=0.;for(int i=0;i<4;i++){float v=i==0?sky:i==1?gr:i==2?old:eye,m=i==0?win:i==1?flo:i==2?sta:.5;ed+=v*(1.-v)*4.*sat(m*1.3);}c+=gold*ed*ins*(.10+.7*lum)*(.4+.8*n2(p*140.));
    // a moon stands in the dark the stairs go round
    {vec2 M=on(vec2(.672,.335))+lie*away*.10*vec2(sin(floor(uT*.35)*7.),cos(floor(uT*.35)*5.)),y=p-M;float R=UP?.030:.040,d=length(y);vec2 br=y/R;float st=n2(br*vec2(3.,9.)*.9+fbm2(br*2.)*2.),se=ss(.35,.65,fbm2(br*1.3+4.)),disc=ss(1.03,.94,d/R+.03*(st-.5));
      // painted like everything else: laid on with a brush, and with a cloud drawn half across it
      vec2 k=y/R*.42;float cl=fbm2(vec2(k.x*.9+uT*.012,k.y*2.8)+3.),c2=fbm2(vec2(k.x*.9+uT*.012+.12,k.y*2.8+.25)+3.),fog=exp(-d*(UP?11.:7.5)),veil=ss(.42,.72,cl);vec3 lit=vec3(1.,.86,.60)*(.62+.30*st)*(1.-.38*se);
      c+=vec3(.30,.25,.17)*fog*(.25+1.5*sat(cl-c2+.10)+.9*veil*exp(-d*d*180.))*mo*ins;c=mix(c,lit*.92,disc*mo*(1.-.72*veil));c+=a*vec3(.80,.85,.95)*mo*fog*1.6*(1.-disc);}
    if(two>0.)for(int i=0;i<5;i++){float f=float(i),z=UP?.62:1.;vec2 v=(p-on(can(i)))/z;float d=length(v-vec2(0.,.012));c+=a*vec3(1.,.66,.30)*exp(-d*15.)*3.2*two;c+=vec3(1.,.50,.16)*(.00022/(d*d+.0007))*two;
      c=mix(c,vec3(.95,.74,.46)*(.35+.65*ss(-.022,.0,v.y)),two*ss(.0042,.0030,abs(v.x+.0004*sin(v.y*900.)))*step(v.y,.0)*step(-.022,v.y));v.x+=.004*sin(uT*3.1+f*2.)*ss(0.,.03,v.y)+.0015*sin(uT*11.+f);float y=v.y/.030,wd=.0056*sqrt(max(y*(1.-y),0.))*(1.7-y);c+=mix(vec3(1.,.55,.16),vec3(1.,.93,.70),ss(.85,.25,y))*ss(.0018,-.0018,abs(v.x)-wd)*step(0.,y)*step(y,1.)*2.*two;}
  }
  // whoever is doing the doubting
  {float left=0.;for(int i=0;i<4;i++)left+=uMore[0][i];left+=uMore[1].x+uMore[1].y;float al=1.-left/6.;al=al*al*(1.-e3)*(1.-e4);float bt=.85+.15*sin(uT*1.7);vec2 q=uv-C,u=q/r;
    float lg=log(r+.015);vec2 tw=rot(lg*.9-uT*.07)*u;float ry=fbm2(tw*2.6+vec2(lg*.9-uT*.22,0.)),fil=pow(1.-abs(ry*2.-1.),9.);c+=mix(gold,hue(.98-r*.55+ry*.3),ss(.05,.5,r))*(fil*1.5+pow(n2(u*9.+uT*.1),4.)*.8)*exp(-r*(4.6-3.4*e1))*al*(.75+1.0*e1)*bt;
    c+=gold*(.00016+.0052*al)/(r*r+.0008+.005*al)*bt*(1.-e4);float wv=r*17.-uT*1.1+1.6*ry;c+=mix(gold,hue(.55+r*.9-uT*.03),.5)*thr(abs(fract(wv)-.5),.055)*exp(-r*(4.5-3.2*e1))*al*.55;
    if(e1>0.){vec2 k=q*(1.+.8*(1.-e1));c+=klu(k*1.25,.5+.2*sin(uT*.1))*e1*ss(.04,.45,r)*.75;for(int j=0;j<3;j++){float f=float(j);vec2 g=rot(f*.7+uT*.02*(f+1.))*q*(7.+f*9.)/(1.+r*1.5);vec2 id=floor(g);float s=h2(id+f*9.);c+=mix(gold,hue(s),.6)*step(.80,s)*.0045/(dot(fract(g)-.5,fract(g)-.5)+.006)*e1*(.5+.5*sin(uT*1.2+s*40.))*ss(.08,.3,r)*.4;}}}
  // something is thinking, and there is nobody there
  if(e4>0.){vec2 q=(uv-C)*2.;vec2 w=vec2(fbm2(q+uT*.05),fbm2(q+9.-uT*.04))-.47;vec2 w2=vec2(fbm2(q+3.*w+uT*.03),fbm2(q+3.*w+4.))-.47;float h=fbm2(q*.8+w2*3.6),rg=pow(1.-abs(h*2.-1.),6.);float hole=ss(.05,.26,r+.05*w2.x);
    float pu=pow(.5+.5*sin(h*34.-uT*1.6),14.);c+=(hue(.56+h*.55+w.x*.4+uT*.01)*(ss(.25,.8,h)*.34+rg*.85+thr(abs(fract(h*13.-uT*.08)-.5),.05)*.45)+vec3(.8,.92,1.)*pu*rg*1.1)*e4*hole;c+=hue(.62)*thr(r-.17-.05*w2.x,.004)*e4*.5;}
  return vec4(c,60.);}`, {
  load: meditation, dust: { a: 11, firm: 1, n: 1, size: .6, gain: 5 },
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

// a real one, from a drawer in Washington: one wing and the body
/* ---- 1885. Somebody asleep the size of a mountain range, and a butterfly. uK: the beat of its wings, how far the two have changed places, how far the end has gone, light gathered. uHand: the butterfly.
   uWho: you (a ring), how it ended, which way it leans. uMore: five flowers: where, how open, which ---- */
const dream = act('dream', { k: [0, 0, 0, 0], who: [.02, .14, 0, 0], hand: [.02, .14], more: more() }, (k, w) => ({ echo: .26 + (w[2] === 4 ? .34 * (1 - k[2]) : .34) * k[1] - (w[2] === 4 ? .16 : -.2) * k[2], trip: .26 + .55 * k[1] + .3 * k[2] }),
  (q, t) => ({ k: [t * 5, S(.25, .6, q), 0, S(0, .5, q)], who: [9, 9, 0, 0], hand: [9, 9], more: more() }), `
uniform sampler2D uFly;
// someone asleep on their back, seen from the side: brow, nose, chin, chest, folded hands, a raised knee, toes
float ridge(float x){float u=(UP?.27:.60)-x;u/=(UP?1.28:1.9);if(u<=0.||u>=1.)return -.3;const vec2 P[30]=vec2[30](vec2(0.,-.12),vec2(.005,.055),vec2(.017,.115),vec2(.038,.160),vec2(.066,.190),vec2(.084,.196),vec2(.094,.186),vec2(.104,.192),vec2(.119,.222),vec2(.128,.198),vec2(.135,.204),vec2(.141,.198),vec2(.148,.203),vec2(.156,.190),vec2(.169,.202),vec2(.184,.180),vec2(.200,.142),vec2(.225,.140),vec2(.27,.192),vec2(.33,.204),vec2(.40,.184),vec2(.455,.192),vec2(.49,.216),vec2(.54,.192),vec2(.60,.196),vec2(.715,.318),vec2(.76,.262),vec2(.86,.110),vec2(.945,.150),vec2(1.,-.02));
  float h=0.;for(int i=0;i<29;i++)if(u>=P[i].x&&u<P[i+1].x){float k=(u-P[i].x)/(P[i+1].x-P[i].x);h=mix(P[i].y,P[i+1].y,mix(k,ss(0.,1.,k),.75));}return h*(UP?1.28:1.9)*.80;}
// Papilio xuthus, the swallowtail of the country he lived in; each wing is a plane that turns on the body
vec4 fly(vec2 q,float sz,float beat,float lean,vec3 back){q=rot(.38+lean)*q/sz;q.y/=.93;if(dot(q,q)>4.)return vec4(0);float fl=.42+.80*sin(beat);q.y-=.05*cos(beat);vec4 o=vec4(0);
  for(int i=0;i<2;i++){float s=i==0?-1.:1.,an=fl+s*.30;if(q.x*s<0.&&cos(an)>0.)continue;float x=abs(q.x),d=x/max(cos(an)-x*.22*sin(an),.06),z=d*sin(an);vec2 t=vec2(d,q.y*(1.-.22*z));t.y+=.05*d*d*sin(beat-1.2);if(d>1.39||abs(t.y)>.99)continue;
    vec4 k=texture(uFly,vec2(t.x/1.40*.8125,.5-.5*t.y));vec3 a=k.rgb*k.rgb;float l=dot(a,vec3(.33)),g=h2(floor(t*230.)),face=.55+.45*sin(an*1.3+1.1);
    vec3 c=a*(vec3(.20,.26,.42)+back*(.35+1.10*face))+a*a*back*1.1;c+=mix(hue(.58+.10*t.x+.12*sin(an)),vec3(.5,.7,1.),.5)*pow(g,3.)*ss(.25,.02,l)*(.10+.30*pow(face,3.))*(.4+.6*n2(t*9.));
    float e=k.a*(1.-k.a)*4.;c+=back*e*.35;o=mix(o,vec4(c,1.),k.a);}
  if(abs(q.x)<.19&&abs(q.y)<.99){vec4 k=texture(uFly,vec2(.8125+(q.x+.2)/.4*.1875,.5-.5*q.y));vec3 a=k.rgb*k.rgb;o=mix(o,vec4(a*(vec3(.25,.3,.45)+back*1.1)+back*.10*ss(.0,.08,q.x)*k.a,1.),k.a);}
  float ax=abs(q.x),ay=q.y-.36,an=thr(ax-.02-.27*pow(clamp(ay/.39,0.,1.),1.25),.007)*step(0.,ay)*step(ay,.39)+ss(.022,.008,length((vec2(ax,ay)-vec2(.285,.375))*vec2(1.3,.7)));o=mix(o,vec4(back*.40,1.),sat(an)*(1.-o.a)*.85);return o;}
// a moon that is light with weather in it, not a ball with a picture on
vec4 lune(vec2 q,float R){float d=length(q)/R;if(d>1.)return vec4(0);float z=sqrt(max(1.-d*d,0.));vec3 n=vec3(q/R,z),m=n;m.xz*=rot(uT*.04);float a=fbm(m*1.3+3.),b=fbm(m*2.6+a*1.6+vec3(0,uT*.015,0));float l=ss(-.55,1.,dot(n,normalize(vec3(-.55,.42,.55))));
  // a million grains, crowded where the light falls
  float g=h2(floor(q*1500.)+floor(uT*3.)*0.),sea=ss(.38,.58,b);vec3 k=mix(mix(hue(.03),vec3(.55,.68,1.),.55),vec3(1.,.94,.84),l);
  vec3 c=k*(.05+l*l*(1.15-.42*sea))*(.45+1.1*step(1.-.78*l-.10,g)*(.4+.6*g))+k*thr(abs(fract(b*7.)-.5),.045)*.16*l;c+=mix(vec3(.45,.60,1.),k,l)*pow(1.-z,2.6)*(.45+1.2*l);return vec4(c,ss(1.,.93,d)*.96);}
// his night, and its morning: the same sky, dreamt from the other side
vec3 dusky(vec2 P,float S1){float y=P.y;vec3 n=mix(vec3(.050,.17,.23),vec3(.010,.022,.070),ss(-.15,.42,y)),m=mix(vec3(.95,.46,.24),vec3(.22,.10,.30),ss(-.15,.50,y));vec2 q=P*vec2(1.6,3.4)+vec2(uT*.012,0.);float w=fbm2(q*.8+3.),f=fbm2(q+1.8*w),g=ss(.38,.80,f);vec3 c=mix(n,m*.75,S1);c+=mix(vec3(.10,.22,.30),vec3(.60,.28,.16),S1)*g*(.35+.65*f)*.75;
  vec2 u=P*30.;vec2 id=floor(u);float s=h2(id);c+=vec3(.85,.92,1.)*step(.90,s)*.0022/(dot(fract(u)-.5,fract(u)-.5)+.004)*(.5+.5*sin(uT*1.1+s*60.))*.45*(1.-S1)*ss(.0,.2,y)*(1.-g);return c;}
// flowers without number, small, asleep; each is a few petals of light on a stem that isn't there
vec3 meadow(vec2 P,float top,float S1,float lit){vec3 c=vec3(0);for(int j=0;j<5;j++){float f=float(j),dp=.020+.055*f+.030*f*f*.5,sc=54./(1.+f*1.1);vec2 q=vec2(P.x,top-P.y);float row=(q.y-dp)*sc;if(abs(row)>1.6)continue;float x=P.x*sc*.72+f*17.3+.25*sin(uT*.6+P.x*5.+f*2.),id=floor(x);
    for(int k=-1;k<2;k++){float i=id+float(k),h=h1(i*1.7+f*31.);vec2 u=vec2(x-i-.5-(h-.5)*.7,row+(h1(i+f*9.)-.5)*1.1);u.x+=.10*sin(uT*(.7+h)+i);float r=length(u*vec2(1.,1.35)),a=atan(u.y,u.x),pe=.30+.10*cos(a*5.+h*9.+uT*.2);float ve=.78+.22*cos(a*5.+h*9.+uT*.2);float n=.030*ve/(r*r*1.6+.030)*ss(.62,.05,r)*.9+.006/(r*r+.007);c+=mix(hue(h*.35+.60+S1*.3),vec3(1.,.80,.50),.25+.5*lit*h)*n*(.30+.24*f)*(.35+.65*h+.8*lit)*exp(-r*1.4);}}return c;}
vec4 scene(vec3 ro,vec3 rd,vec2 uv){vec2 C=UP?vec2(0.,.24):vec2(.24,.0);float s=uK.y,e=uK.z,n=uWho.z,e1=e*step(abs(n-1.),.5),e2=e*step(abs(n-2.),.5),e3=e*step(abs(n-3.),.5),e4=e*step(abs(n-4.),.5);vec2 p=uv-C;float r=length(p)+1e-4;
  // the two change places by turning the plane inside out: what was far is in the middle
  float S1=mix(s,ss(-.06,.06,p.x+.03*sin(p.y*9.+uT*.4)),e3)*(1.-e1);vec2 P=mix(p,p*.105/(r*r+.004),S1);P=rot(S1*.5*sin(uT*.11))*P;float R=length(P);vec3 moon=vec3(.78,.86,1.),gold=vec3(1.,.76,.42),c=dusky(P,S1);float lk=exp(-S1*max(R-1.2,0.)*.6);c*=lk;
  vec2 M=UP?vec2(.09,.21):vec2(.20,.235);{vec2 q=P-M;float R0=UP?.105:.135,d=length(q);vec4 lu=lune(q,R0);float in_=lu.a;c=mix(c,lu.rgb,in_*(1.-ss(.0,.35,S1)));c+=mix(moon,gold,S1)*(1.-in_)*(.0030/(d*d+.012)*.4+exp(-(d-R0)*9.)*.20);
    c+=mix(moon,gold,S1)*exp(-pow((d-R0*1.75-.004*n2(q*9.))/.012,2.))*.07;}
  // ink on wet silk: every range is darkest along its top and runs out into mist. The nearest one breathes, because it is somebody
  for(int j=5;j>=0;j--){float f=float(j),x=P.x*(1.+.10*f)+f*1.37,yb;if(j==0){yb=-.33+ridge(P.x)+.007*sin(uT*.8)*exp(-pow((P.x-.10)/.16,2.));yb+=.0030*n2(vec2(x*140.,1.))+.0025*n2(vec2(x*37.,4.));}else{float pk=n2(vec2(x*(3.4-.25*f),f*7.)),q2=n2(vec2(x*9.,f*3.));yb=-.195+.034*f+(.17+.018*f)*pow(pk,1.6)+.045*q2*pk+.010*n2(vec2(x*31.,f))+.004*n2(vec2(x*110.,f+2.));}
    float d=yb-P.y;if(d>0.){float far=f/5.;vec2 q=vec2(x*17.+d*13.*(n2(vec2(x*5.,f))-.5),d*8.+f);float st=fbm2(q),cu=pow(1.-abs(st*2.-1.),3.),wash=fbm2(vec2(x*3.,d*4.+f*5.)),dens=j==0?1.:exp(-d*(9.-1.0*f))*(.80+.35*wash);
      vec3 ink=mix(mix(vec3(.006,.012,.022),vec3(.050,.020,.030),S1),mix(vec3(.045,.13,.19),vec3(.72,.34,.26),S1),far*.62),mist=mix(mix(vec3(.13,.27,.34),vec3(.075,.17,.24),far),mix(vec3(1.,.55,.32),vec3(.75,.36,.30),far),S1)*(.72+.6*fbm2(vec2(x*2.-uT*.04*(1.+.4*f),d*9.-f)));
      vec3 lit=mix(moon,gold,S1);float side=n2(vec2(x*24.,d*15.+f))-n2(vec2(x*24.+.5,d*15.+f));vec3 b=mix(mist,ink+lit*(cu*.055+max(side,0.)*.26*exp(-d*7.))*(1.-.6*far),sat(dens));if(j==0){b=ink+lit*(max(side,0.)*.20+cu*.05)*exp(-d*9.)*(.4+.6*wash);b=mix(b,mist*.75,ss(-.13,-.27,P.y)*(.30+.5*wash));}c=b;}
    c+=mix(moon,gold,S1)*(thr(d,.0012)*(j==0?1.1:.20)*(.4+.8*n2(vec2(x*23.,f)))+exp(-max(-d,0.)*60.)*step(d,0.)*(j==0?.05:.02));}
  c+=meadow(P,-.215,S1,uK.w)*(1.-.75*S1)*.55;
  // when it wakes the mountain opens an eye
  {vec2 E=UP?vec2(.148,-.147):vec2(.419,-.058),q=(P-E)/vec2(.018,.006);float o=e1,y=abs(q.y)-o*(1.-q.x*q.x),in_=ss(.08,-.10,y)*step(abs(q.x),1.);c=mix(c,gold*(exp(-dot(q*vec2(2.2,.9),q*vec2(2.2,.9)))*1.5+pow(n2(vec2(q.x*9.,q.y*3.)),2.)*.5),in_*o);
    if(e1>0.){vec2 v=P-E;float d=length(v)+1e-4;float ry=pow(n2(v/d*7.+uT*.06),3.);c+=gold*e1*(.0042/(d*d+.010)+ry*exp(-d*1.3)*1.35+thr(abs(fract(d*6.-uT*.25+.6*n2(v*4.))-.5),.05)*exp(-d*1.5)*.45);}}
  // five that can be opened
  for(int i=0;i<5;i++){vec4 m=uMore[i];if(m.w<=0.)continue;vec2 q=uv-m.xy;float d=length(q);if(d>.36)continue;float a=atan(q.y,q.x),o=m.z,f0=float(i);for(int j=0;j<6;j++){float f=float(j),op=ss(f*.12,f*.12+.42,o);vec2 v=rot(f*.63+f0+uT*.05*(1.-.4*f))*q;float an=atan(v.y,v.x),N=5.+mod(f0,2.),pt=abs(fract(an/6.28318*N)-.5)*2.;float L=(.020+.021*f)*(.42+.58*op)*(1.+.05*sin(uT*.7+f+f0));float ed=L*(.40+.60*pow(1.-pt*pt,.62));float g=(ed-d);float in_=ss(-.001,.004,g);
      vec3 k=mix(hue(m.w+f*.055+.04*sin(an*3.)),vec3(1.,.90,.76),.10+.32*(1.-d/L));float ve=pow(.5+.5*cos(an*N*9.+3.*n2(vec2(d*60.,f))),4.),gn=h2(floor(v*1400.)+f*7.);float u=d/L;vec3 k2=mix(k,vec3(1.,.72,.40),ss(.55,.0,u));c=mix(c,c*.55+k2*(.05+.75*ve*u*u+.50*ss(.8,.0,u))*(.35+.9*o),in_*(.30+.40*o)*exp(-f*.12));c+=k2*step(.62,gn)*in_*(.18+1.1*pow(u,5.))*(.30+.70*o)*(1.-.10*f)*.75;c+=k2*step(.80,gn)*exp(-abs(g)*160.)*(1.-in_)*.35*o;}
    c+=mix(moon*.5,vec3(1.,.82,.50),o)*(.00008+.00042*o)/(d*d+.0007);float po=pow(n2(q/max(d,.001)*9.+f0*3.+uT*.12),4.);c+=vec3(1.,.80,.52)*po*exp(-d*11.)*o*.45;}
  // a thread between what moves and what thinks it is moving
  if(uWho.x<4.){vec2 A=uWho.xy,B=uHand,b=B-A,q=uv-A;float h=sat(dot(q,b)/(dot(b,b)+1e-5)),d=length(q-b*h-vec2(-b.y,b.x)*.22*sin(h*PI)*sin(uT*.7));vec3 k=mix(moon,gold,s);c+=k*(thr(d,.0009)*.8+exp(-d*90.)*.10)*(.40+1.1*exp(-pow((h-fract(uT*.6)*(1.-2.*step(.5,s))-step(.5,s))*7.,2.)));float g=length(q);c+=k*(thr(g-.016,.0013)+thr(g-.024-.003*sin(uT*2.),.0009)*.5+.00009/(g*g+.0001));}
  if(uHand.x<4.){vec2 q=uv-uHand;float d=dot(q,q);c=mix(c,c*.35,exp(-d*42.)*.75*(1.-e2));c+=mix(hue(.68),gold,uK.w)*(.0022+.002*uK.w)/(d+.018)*(1.-e2);}
  vec3 bk=mix(vec3(.80,.95,1.25),vec3(1.5,.95,.55),S1);
  // one, or in the last answer ten; a single loop, so that the wing is only built once
  for(int i=e4>0.?0:9;i<10;i++){float f=float(i),o=f*2.4+uT*(.10+.10*h1(f+4.)),R=.16+.62*h1(f+9.);bool me=i==9;if(me&&uHand.x>4.)break;vec2 w0=me?mix(uHand,C,e2):vec2(UP?0.:.16,UP?.18:.02)+vec2(cos(o)*R*(UP?.6:1.15),sin(o*1.3+f)*R*.62);float z=me?(UP?.105:.155)*(1.+.2*s)+1.5*e2*e2:(.030+.045*h1(f+2.))*(UP?.8:1.);
    vec4 w=fly(uv-w0,z,me?mix(uK.x,.3*sin(uT*.6),e2):uK.x*(.6+.5*h1(f+7.))+f,me?uWho.w*.4*(1.-e2):sin(o)*.6,bk);if(me&&e2>0.){vec2 sc=(uv-C)*vec2(110.,72.);sc.y+=.5*mod(floor(sc.x),2.);vec2 id=floor(sc),q=fract(sc)-.5;float sd=length(q*vec2(1.,.8)-vec2(0.,.18));w.rgb*=mix(1.,(.55+.8*ss(.55,.10,sd)*(.45+.8*h2(id))),ss(.2,.8,e2));}w.rgb*=1.-.80*(me?e2:0.)*(UP?ss(.02,-.22,uv.y):ss(.12,-.30,uv.x)*ss(.16,-.02,uv.y));c=mix(c,w.rgb,w.a*(me?1.:e4));}
  return vec4(c,60.);}`, {
  load: scales, folk: ['walk'], dust: { a: 13, firm: 1, n: 1, size: .6, gain: 5 },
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
