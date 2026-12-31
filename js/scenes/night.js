// Five scenes that are games: a shadow that walks behind you, a snake in the throat, a court of sixteen, letters that will not keep still, and a demon at midnight.
// js/games.js decides what happens in them and leaves it in s.game[id]: k, who, hand and more go straight into the shader.
import { decoded } from '../gl/breath.js';
import { put, beat, ease as SS } from './relics.js';
const S = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, NONE = new Float32Array(32);
// how grown the tree of the last question is, and how much of it has turned to stone, from a day to for ever (0 to 4)
export const WHY_AGE = (v) => (v < 1 ? .16 + .36 * v : Math.min(1, .52 + .48 * (v - 1))), WHY_STONE = (v) => (v < 2 ? 0 : S(0, 1, (v - 2) / 2));
// a picture that holds distances to the edge of a stroke
export const sheet = (name, round) => async (gl) => { const i = new Image(); i.src = `img/b/${name}.webp`; await decoded(i); const t = gl.createTexture(), e = gl.CLAMP_TO_EDGE; gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, i); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, round ? gl.REPEAT : e], [gl.TEXTURE_WRAP_T, e]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return { uZi: t }; };
// two halves of one grey picture, teeth and gums, put side by side in one texture
const jaws = async (gl) => { const i = new Image(); i.src = 'img/b/jaws.webp'; await decoded(i); const W = 936, H = 1560, c = Object.assign(document.createElement('canvas'), { width: W * 2, height: H }).getContext('2d', { willReadFrequently: true }); c.drawImage(i, 0, 0); const a = c.getImageData(0, 0, W * 2, H).data, b = new Uint8Array(W * H * 2); for (let y = 0, n = 0; y < H; y++) for (let x = 0; x < W; x++) { b[n++] = a[(y * W * 2 + x) * 4]; b[n++] = a[(y * W * 2 + x + W) * 4]; } const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG8, W, H, 0, gl.RG, gl.UNSIGNED_BYTE, b); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return { uJaw: t }; };
export const act = (id, rest, look, pose, frag, more = {}) => ({
  id, quiet: true, cam: () => ({ ro: [0, 0, 0], ta: [0, 0, 8], f: 1, roll: 0 }),
  knobs: (p, s) => (s.game?.[id] || rest).k, more: (s) => { const g = s.game?.[id] || rest; return { uWho: g.who, uHand: g.hand || [0, 0], 'uMore[0]': g.more || NONE }; },
  pose: (q, t, tall) => ({ game: { [id]: { ...rest, ...pose(q, t, tall) } } }),
  look: (p, s) => ({ bloom: .85, echo: .20, expo: 1, warm: 0, trip: .28, vig: .45, ...look((s.game?.[id] || rest).k, (s.game?.[id] || rest).who) }),
  dust: { a: 5, n: .3, size: .8, gain: .05 }, frag: `uniform vec4 uMore[8];
#define UP (uRes.y>uRes.x)
${frag}`, ...more,
});

/* ---- 1880. A street corner at night, a lamp, and what the lamp makes: it gets up off the ground and stands on the wall. uWho: where the lamp is, how it ended. uHand: where the shadow's feet are. uK: how large it has grown, how hard the lamp burns, how far the end has gone, fear ---- */
const shadow = act('shadow', { k: [.1, 0, 0, 0], who: [.12, .10, 0, 0], hand: [.40, -.06] }, (k, w) => ({ echo: .24 + (w[2] === 2 ? -.12 : .3) * k[2], trip: .25 + .4 * k[0] + (w[2] === 2 ? -.1 : .4) * k[2] }),
  (q, t, tall) => { const a = t * .35, L = tall ? [.05 * Math.sin(a), .16] : [.16 + .05 * Math.sin(a), .10], n = q < .2 ? 0 : 1 + Math.min(3, Math.floor((q - .2) / .2)), e = n ? S(0, .12, (q - .2) % .2) : 0;
    return { k: [n === 2 ? .2 + e * .8 : .12 + q * .3, n === 3 ? 1 : 0, e, 0], who: [...L, n, 0], hand: n === 1 ? L : [L[0] + .22 * Math.cos(a * .7), L[1] - .14 + .08 * Math.sin(a)] }; }, `
uniform sampler2D uZi;
// somebody walking, cut out of a real walk (img/b/shade.webp). z: from the feet up, in heights; k: which moment of the step
float man(vec2 z,float k){k=fract(k)*8.;float i=floor(k);vec2 u=vec2(clamp(.5+z.x*1.844,.02,.98),1.-clamp(.039+z.y*.922,.005,.995));float a=texture(uZi,vec2((i+u.x)/8.,u.y)).r,b=texture(uZi,vec2((mod(i+1.,8.)+u.x)/8.,u.y)).r;return (128./255.-mix(a,b,k-i))*.1286+max(abs(z.x)-.26,0.)+max(max(-z.y-.03,z.y-1.03),0.);}
// an old wall: plaster, and brick where the plaster has come off. x: how high it stands, y: 1 where it is brick, z: which brick
vec3 wall_(vec2 p){float off=ss(.555,.585,fbm2(p*2.3+vec2(3.1,8.2))+.10*n2(p*13.)-.05),rw=floor(p.y/.036);vec2 b=vec2(p.x/.105+.5*mod(rw,2.),p.y/.036),f=abs(fract(b)-.5);float jo=max(ss(.455,.49,f.x),ss(.36,.47,f.y)),id=h2(vec2(floor(b.x),rw));
  float pl=.62*fbm2(p*3.2)+.22*fbm2(p*17.)+.05*n2(p*120.),cr=ss(.012,.0,abs(n2(p*3.1+5.)-.5+.10*(n2(p*21.)-.5)));return vec3(mix(1.+pl-.30*cr,.62+.22*id-.42*jo+.16*n2(p*60.)+.06*n2(p*170.),off),off*(1.-.6*jo),id);}
// small setts laid in fans, as streets were: every fan a set of rings, every ring cut into stones. x: how high the ground is here, y: how far into the joint, z: which stone
vec3 sett(vec2 p){const float W=.50;float row=floor(p.y/(W*.5)),A=0.;vec2 q=vec2(0.);float k=0.;for(int i=1;i>=-1;i--){float r=row+float(i);float x=p.x/W+.5*mod(r,2.);vec2 c=vec2(fract(x)-.5,p.y/W-r*.5);if(dot(c,c)<.25){q=c*W;k=r*7.+floor(x)*3.1;break;}}
  float R=length(q),w=.0278,ri=floor(R/w),n=max(floor((ri+.5)*3.0),1.),an=atan(q.x,q.y)/3.14159*n+h1(ri*3.7+k);vec2 f=vec2(fract(R/w)-.5,(fract(an)-.5));float id=h2(vec2(floor(an)+ri*17.,k));f+=(vec2(id,fract(id*57.))-.5)*.10;
  float l=pow(pow(abs(f.x),3.2)+pow(abs(f.y),3.2),.3125);return vec3(ss(.50,.30,l)*(.72+.28*id)-l*l*.8+.10*n2(p*90.)+.05*n2(p*260.),l,id);}
vec4 scene(vec3 ro,vec3 rd,vec2 uv){vec2 L=uWho.xy,H=uHand;float e=uK.z,n=uWho.z,e1=e*step(abs(n-1.),.5),e2=e*step(abs(n-2.),.5),e3=e*step(abs(n-3.),.5),e4=e*step(abs(n-4.),.5);
  vec2 d=uv-L;float r=length(d)+1e-4;vec2 dn=d/r;float fall=exp(-r*(2.3-.7*uK.y));
  // the ground, cut into lines that only the lamp fills
  vec2 g=uv*vec2(1.5,2.1)+vec2(uT*.012,0.);float h=fbm2(g+.35*vec2(n2(g*2.+uT*.03),n2(g*2.+9.))),li=abs(fract(h*17.-uT*.05)-.5),fi=abs(fract(h*68.)-.5);
  vec3 warm=vec3(1.,.70,.34);vec3 c=mix(hue(.66+h*.55+r*.12),warm,ss(.1,.75,fall))*(thr(li,.055+.05*fall)*(.05+1.15*fall)+thr(fi,.10)*fall*fall*.55);
  // where the street meets the wall, and which of the two one is looking at. The lamp hangs a little in front of the wall
  float yb=UP?.0:-.285,Y0=yb+.20,Zg=.20/max(Y0-uv.y,.05);bool gd=uv.y<yb;vec3 moon=vec3(.16,.24,.56),La=vec3(L.x,max(L.y,yb+.07),.16),P,N;float wet=0.,mat=0.;vec3 st;
  if(gd){vec2 q=vec2(uv.x*Zg,Zg)+.010*vec2(n2(uv*4.),n2(uv*4.+7.));vec3 pv=sett(q);vec2 gr=vec2(sett(q+vec2(.0024,0.)).x,sett(q+vec2(0.,.0024)).x)-pv.x;float de=ss(1.0,.72,Zg)*.75+.25;P=vec3(uv.x*Zg,yb,1.-Zg);N=normalize(vec3(-gr.x*3.0*de,1.,gr.y*3.0*de));st=mix(vec3(.27,.21,.17),vec3(.15,.17,.24),pv.z)*(.55+.8*n2(q*31.))*ss(.56,.34,pv.y);wet=.35+1.5*ss(.42,.66,fbm2(q*3.+3.));}
  else{vec3 wv=wall_(uv);vec2 gr=vec2(wall_(uv+vec2(.003,0.)).x,wall_(uv+vec2(0.,.003)).x)-wv.x;P=vec3(uv,0.);N=normalize(vec3(-gr*5.5,1.));st=mix(vec3(.52,.42,.31)*(.62+.55*fbm2(uv*5.)),mix(vec3(.34,.13,.08),vec3(.46,.22,.13),wv.z),wv.y);st*=.55+.45*ss(-.02,.16,uv.y-yb+.08*n2(uv*9.));st*=mix(.42,1.,ss(.0,.012,uv.y-yb));}
  {vec3 to=La-P;float D2=dot(to,to);vec3 l_=to/sqrt(D2),V=normalize(vec3(uv*.6,-1.)*vec3(-1.,-1.,-1.));float nl=max(dot(N,l_),0.),sp=pow(max(dot(N,normalize(l_+V)),0.),gd?38.:14.),at=.034/(D2+.026)*(1.+.7*uK.y);
    c=c*.05+(st*mix(warm,vec3(1.,.44,.20),ss(.05,.8,sqrt(D2)))*nl*(at*2.1+.34*exp(-D2*2.6))+warm*sp*wet*at*.55)*(1.-e1*.6)*(1.-e2*.9);
    c+=moon*st*pow(max(dot(N,normalize(vec3(-.5,.62,.6))),0.),2.)*(gd?.55+wet*.35:.42)*(1.-e2);}
  float ra=n2(dn*7.+uT*.10)*n2(dn*17.-uT*.07+5.);c+=warm*ra*ra*exp(-r*2.4)*(.34+uK.y*.55);
  // what it casts: thin at the feet, wide where it ends, and frayed there
  // it stands on the wall: its feet where the wall begins, leaning away from the light, and as tall as it has been allowed to grow
  float hf=uRes.y/min(uRes.x,uRes.y)*.5,sx=H.x-L.x,len=min(.30+.62*uK.x,(hf-yb)*(.93+.03*ss(.7,1.,uK.x)));vec2 F0=vec2(H.x+sx*.30,yb-.004),u=normalize(vec2(sx*.34,1.)),q=uv-F0;float al=q.y,ac=q.x-q.y*u.x/u.y;if(gd){al=-(1.-Zg)*.0-.004;ac=(uv.x-F0.x)*1.;}float s=al/len;
  ac+=.005*sin(s*5.-uT*1.1)*s*len;if(sx<0.)ac=-ac;
  vec2 z=vec2(ac/(len*(.98+.10*max(s,0.))),s);
  float fr=n2(vec2(ac*26.,s*3.-uT*.45))*.75+n2(vec2(ac*60.,s*7.-uT*.8))*.35;float sd=(man(z,uT*.42)+(fr-.5)*.008*ss(.3,1.,s))*len;
  float pe=.0030+.020*ss(.0,1.1,s)*len,in_=ss(pe,-pe,sd)*(1.-e1)*(1.-e4);if(gd){float w_=length(vec2((uv.x-F0.x-.02)/(len*.30),(uv.y-yb)/.055));in_=ss(1.,.15,w_)*.80*(1.-e1)*(1.-e4);sd=1.;}
  vec3 dk=hue(.95+s*.25+uT*.03)*thr(abs(fract(ac*34.+n2(vec2(s*9.-uT*.7,ac*8.))*2.5)-.5),.05)*.10*ss(1.2,.1,s);
  // the lamp lights the floor, and the floor is what the dark is cut out of
  c+=mix(warm,vec3(1.,.42,.20),ss(.1,.8,r))*(.05+.06*n2(g*9.)*ss(.2,.7,h))*exp(-r*3.2)*.7*(1.+.8*uK.y)*(1.-e1)*(1.-e4)*(1.-.9*e2);
  c=mix(c,c*.10+dk*.35+moon*st*.10,in_*.97);
  float out_=(1.-in_)*(1.-e1)*(1.-e4);vec3 rim=hue(.12+s*.2-uT*.04);
  for(int i=0;i<2;i++){float k=float(i);c+=mix(rim,vec3(1.,.80,.52),.6)*thr(sd-.004-k*.013,.0014+.0012*k)*(.035-.015*k)*ss(-.1,.15,s)*(1.-e1)*(1.-e4)*(.35+out_);}
  // where it has walked
  for(int i=0;i<8;i++){vec2 f=uv-vec2(uMore[i].x,yb-.045);float a=uMore[i].z,R=length(f*vec2(1.,1.7));if(a>0.)c+=vec3(1.,.62,.30)*thr(R-.010-.03*(1.-a),.0022)*a*a*.10*(1.-e);}
  // the lamp
  {float fl=.94+.06*sin(uT*7.)*sin(uT*3.1),on=(1.-e1)*(1.-e2*.85),sw=.05*sin(uT*.9);vec2 f=rot(sw)*(d-vec2(0.,.06))+vec2(0.,.06);
    // iron and four panes, with a flame in it
    float hw=.030-.10*(f.y+.0)*.10,bx=max(abs(f.x)-hw-.10*f.y*step(0.,f.y)*.3,abs(f.y)-.040),glass=ss(.001,-.001,bx),bar=min(min(abs(abs(f.x)-hw),abs(f.x)+.0),1.),cap=max(abs(f.x)-.040+(f.y-.040)*1.1,abs(f.y-.056)-.016),foot=max(abs(f.x)-.036,abs(f.y+.044)-.005),ring=abs(length(f-vec2(0.,.086))-.012)-.0022;
    float y=(f.y+.026)/.050,w=.0105*ss(-.1,.25,y)*ss(1.,.25,y),fx=f.x+.0030*sin(y*4.-uT*7.)*y;vec3 g=warm*.55*exp(-dot(f,f)*900.)+warm*.16;g+=vec3(1.6,1.15,.62)*ss(w,w*.2,abs(fx))*step(0.,y)*step(y,1.)*1.6*fl+vec3(.25,.35,1.)*exp(-dot(f+vec2(0.,.022),f+vec2(0.,.022))*9000.)*.5;
    c=mix(c,c*.25+g*(1.+.5*uK.y),glass*on);c+=warm*(.0011/(r*r+.0012))*fl*(1.+uK.y)*on*(1.-glass*.7);
    float ir=min(min(cap,foot),ring);ir=min(ir,max(bar-.0019,abs(f.y)-.042));c=mix(c,vec3(.020,.015,.014)+warm*.10*ss(-.004,.001,ir),ss(.0016,-.0010,ir)*on);}
  // 1: it comes home. The lamp and the shadow in one place are an eclipse
  if(e1>0.){float R=.150*ss(0.,.6,e1),co=pow(max(1.-abs(r-R)*(5.-3.*n2(dn*5.+uT*.12)),0.),4.);float st=n2(dn*11.+uT*.06)*n2(dn*29.-uT*.04);c*=mix(1.,ss(R*.98,R+.03,r)*(.35+.4*ss(R,R+.6,r)),e1);
    c+=e1*(vec3(1.,.83,.60)*co*(.35+2.2*st)+warm*thr(r-R,.0024)*1.5+hue(.62+r*.4)*pow(st,1.5)*1.6*exp(-(r-R)*2.6)*step(R,r));}
  // 2: it was larger than you
  if(e2>0.){c*=1.-.97*ss(-.2,.5,e2*1.6-r*.7);for(int i=0;i<3;i++){float k=float(i);vec2 z=uv*(4.5+k*3.6)+vec2(k*3.7,k*1.3+.10*sin(uT*.21+k)),id=floor(z);z=fract(z)-.5;float hh=h2(id+k*17.),op=ss(hh*.7,hh*.7+.25,e2)*ss(.02,.05,abs(fract(uT*.05+hh*3.)-.5));z+=(vec2(h2(id+3.),h2(id+7.))-.5)*.36;z=rot((hh-.5)*.8)*z*(1.15+.5*hh);
    float x=z.x/.30,ar=max(1.-x*x,0.)*.13*op,li=thr(abs(z.y)-ar,.010)*step(abs(x),1.),ir=length(z-(L-uv)*.05),rf=n2(normalize(z+1e-4)*7.+hh*9.);vec3 ic=mix(vec3(1.,.72,.40),hue(hh+uT*.02),.55);float in3=ss(.0,.01,ar-abs(z.y))*step(abs(x),1.);
    c+=(vec3(.8,.75,1.)*li*.45+ic*in3*(ss(.115,.085,ir)*ss(.030,.050,ir)*(.35+1.5*rf*rf)+thr(ir-.112,.006)*.5+ss(.012,.004,length(z-vec2(-.03,.035)))))*step(.18,hh)*(1.1-.28*k)*op;}c+=warm*(.0009/(r*r+.0006))*.7;}
  // 3: held in the light, it has a face like anything else: colours
  if(e3>0.){vec3 k=klu(vec2(ac,al-len*.5)*3.2,.6+.3*sin(uT*.1));c+=k*in_*e3*.85;c+=vec3(1.,.9,.75)*thr(sd,.0026)*e3;}
  // 4: noon. Nothing casts anything
  if(e4>0.){float sc=abs(fract(h*17.+r*3.-uT*.10)-.5);vec3 f=mix(vec3(1.,.80,.50),vec3(1.,.55,.30),h)*(thr(sc,.10)*.42+thr(fi,.12)*.20)*(.35+.65*exp(-r*.8));c=mix(c,f+warm*ra*.5+warm*.010/(r*r+.012),e4);}
  return vec4(c,60.);}`, { load: sheet('shade') });

/* ---- 1884. From inside the mouth, looking out: teeth, a moon, and what has crawled in. uK: how far the pale ring has come, how shut the jaw is, how deep the snake is, pain. uWho: how it ended, how far that has gone, bites ---- */
const snake = act('snake', { k: [.2, .12, .15, 0], who: [0, 0, 0, 0] }, (k, w) => ({ echo: .20 + .3 * k[3] + .3 * w[1], trip: .22 + .4 * k[2] + .5 * w[1] }),
  (q, t) => { const n = q < .4 ? 0 : 1 + Math.min(3, Math.floor((q - .4) / .15)); return { k: [(t * .33) % 1.25, .12 + .05 * Math.sin(t), n ? .5 : .15 + q, 0], who: [n, n ? S(0, .10, (q - .4) % .15) : 0, n === 1 ? 1 : q, .98 - .55 * S(.04, .18, q) - .43 * S(.22, .36, q)] }; }, `
// small lapping scales, black, with only their edges and their wet backs to be seen
vec3 lap(vec2 q){vec2 a=vec2(q.x+q.y,q.y-q.x)*.5,i=floor(a),f=fract(a)-.5;float al=(f.x+f.y),ac=(f.x-f.y),h=h2(i);float e=max(abs(f.x),abs(f.y));return vec3((.5-al*.75)*(1.-1.1*ac*ac)+.16*exp(-ac*ac*70.)*ss(.5,.2,abs(al)),ss(.455,.5,e)*.75,h);}
vec3 scales(vec2 q,float lit,float hu){q*=1.5;vec3 k=lap(q);float sh=pow(sat(k.x),2.2);vec3 ir=mix(hue(hu+k.z*.06),vec3(.75,.86,1.),.45);return vec3(.006,.008,.012)+ir*sh*(.03+.55*lit*lit)*(.6+.8*k.z)*(1.-k.y)+vec3(.8,.9,1.)*pow(sat(k.x),9.)*lit*.8;}
uniform sampler2D uZi;
float J_,E1_,O_,Zh;vec2 Lz;int M_;
// the head is a real one: how far the skin is from its middle line, which way it looks, and where the eyes are, all round and from the snout back
const float HS=.43;
float hd(float th,float hz,float k){return textureLod(uZi,vec2((k+clamp(.5+th*.159155,.003,.997))*.25,clamp(sqrt(max(hz,0.)/2.2),.002,.997)),0.).r;}
// where the snake lies: up over the tongue and between the teeth, and what is still outside stands against the sky
vec2 lie(float z){float o=max(z-3.2,0.),l=z-Zh;return vec2(.17*sin(z*1.25+uT*.32)*ss(.3,1.8,z)*(1.-.6*O_)+.34*sin(o*1.5+uT*.4)*o*.45+.05*sin(uT*.8)*O_*exp(-l*l),-.66+.44*ss(.3,2.7,z)+mix(.40*o-.02*o*o,-.62*o*o,ss(.4,.9,O_))+.035*sin(z*2.6-uT*.6)+.50*ss(.16,.48,O_)*exp(-l*l*1.1));}
float thick(float z){return (.245+.09*uK.z)*ss(Zh+7.6,Zh+3.,z)*(.94+.05*sin(z*3.1-uT*.9))+.012;}
float smn(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
// a jaw: sg 1 the upper, -1 the lower. A person's own teeth and gums, kept as distances: 36 slices, teeth in red and gum in green, .45 mm apart
uniform sampler2D uJaw;
vec2 slice(vec2 q,float k,float j){return texture(uJaw,(vec2(mod(k,6.)*156.,j*780.+floor(k/6.)*130.)+q)/vec2(936.,1560.)).rg;}
const float MM=.0575;
float tipY(float sg){return .52-.50*J_+(sg<0.?.02:0.);}
float jawf(vec3 p,float sg,out float gum){vec3 m=vec3(p.x,2.80-p.z,p.y*sg-tipY(sg))/MM;m.y-=sg>0.?20.5:18.3;m.z+=sg>0.?1.9:-1.6;
  vec3 g=vec3(m.x/.45+78.,(m.y+31.)/.45+.5,(m.z+(sg>0.?.9:4.5))/.45),c=clamp(g,vec3(.6,.6,0.),vec3(155.4,129.4,34.99));float k=floor(c.z),j=sg>0.?0.:1.,o=length((g-c)*.45);
  vec2 d=(mix(slice(c.xy,k,j),slice(c.xy,k+1.,j),c.z-k)*255.-128.)/32.;gum=(d.y+o)*MM;return (d.x+o)*MM;}
float map(vec3 p){float g1,t=jawf(p,p.y>0.?1.:-1.,g1);float op=1.10-.46*J_;
  float cav=(length((p-vec3(0.,.04,.9))/vec3(2.05,1.42-.30*J_,2.75))-1.)*1.42,li=(length(p.xy/vec2(1.62,op))-1.)*op;
  float ru=.035*sin(p.z*13.+sin(p.x*5.)*1.4)*ss(.5,1.,p.y)*ss(1.4,.3,abs(p.x));float fl=max(-cav,-li)-.05*n3(p*2.2)-ru;fl=max(fl,p.z-3.42);fl=smn(fl,g1,.05);
  float br=1.-J_*.25;vec3 tq=(p-vec3(0.,-1.10*br-.05+.03*sin(uT*.8),1.25))/vec3(.98,.46,1.62);float to=(length(tq)-1.)*.46+.05*exp(-p.x*p.x*60.)-.012*n3(p*19.);fl=smn(fl,to,.10);
  float d=t;M_=1;if(fl<d){d=fl;M_=2;}
  if(E1_<.98){float z=clamp(p.z,max(-.4,Zh),Zh+7.6);vec2 q=p.xy-lie(z);float r=thick(z),hz=(z-Zh)/HS,f=.80;if(hz<2.2){float th=atan(q.x,q.y);r=mix(hd(th,hz,0.)*.68*HS*(1.+.3*uK.z),r,ss(1.75,2.2,hz));f=.56;}float sn=(length(vec3(q,p.z-z))-r)*f+E1_*.5;if(sn<d){d=sn;M_=3;}
    if(O_>.12){float fl=.46*ss(-.1,.7,sin(uT*2.1)+.35*sin(uT*5.3)),tz=clamp(p.z,Zh-fl,Zh+.05),g=(Zh-tz)/.46;vec2 w=p.xy-Lz-vec2(0.,-.035-.16*g*g+.05*g*sin(uT*17.-g*4.));w.x=abs(w.x)-.11*pow(max(g-.62,0.),1.3)*2.;float to2=(length(vec3(w,p.z-tz))-.0070*(1.-.6*g))*.7;if(to2<d){d=to2;M_=4;}}}return d;}
vec3 outside(vec3 rd,float e1){vec3 mo=normalize(vec3(-.05,.235,1.));float an=rd.x/rd.z,y=rd.y/rd.z,r=length(rd-mo);vec3 c=mix(vec3(.030,.050,.12),vec3(.006,.010,.034),ss(-.05,.7,y));
  float cl=fbm2(vec2(an*2.3+uT*.012,y*6.+an*.6)),c2=fbm2(vec2(an*2.3+uT*.012+.05,y*6.+an*.6-.16));c+=vec3(.34,.44,.72)*ss(.45,.85,cl)*(.10+.75*exp(-r*4.2))*(.45+2.2*sat(cl-c2+.12));c+=vec3(.62,.76,1.)*(.0052/(r*r+.010)+.10*exp(-r*3.));
  vec2 mq=(rd-mo).xy/.088;float mr=length(mq);if(mr<1.02){float ma=ss(.42,.66,fbm2(mq*1.5+4.)),cr=fbm2(mq*7.);vec3 m=vec3(1.25,1.22,1.10)*(.72+.42*cr)*mix(1.,.48,ma)*sqrt(max(1.-mr*mr*.72,0.));c=mix(c,m,ss(1.02,.97,mr)*(1.-.35*ss(.6,.9,cl)));}
  vec2 st=vec2(an,y)*52.;float sh=h2(floor(st));c+=vec3(.8,.9,1.)*step(.955,sh)*ss(.16,.0,length(fract(st)-.5))*(.5+.5*sin(uT*1.3+sh*90.))*ss(.5,.35,cl)*.8;
  for(int i=0;i<3;i++){float f=float(i),h=-.04-.075*f+.085*fbm2(vec2(an*(1.8+f*.7)+f*5.,1.))+.010*n2(vec2(an*(30.+f*22.),f))*(.4+f*.5);vec3 hc=mix(vec3(.050,.075,.16),vec3(.006,.010,.022),f*.5)*(.6+.6*ss(.10,-.02,h-y))+vec3(.40,.52,.85)*ss(.010,.0,h-y)*(.30-.09*f)*exp(-abs(an+.05)*1.3);c=mix(c,hc,ss(-.0015,.0015,h-y));}
  // laughter: the whole sky goes up in light
  if(e1>0.){float ra=n2(normalize((rd-mo).xy)*7.+uT*.2)*n2(normalize((rd-mo).xy)*17.-uT*.13);c=mix(c,c*.6+vec3(1.,.62,.24)*(.10/(r*r*2.+.05)*(.30+1.6*ra))+mix(vec3(.75,.24,.10),vec3(.30,.16,.42),ss(0.,.6,y))*.55,e1);}
  return c;}
vec4 scene(vec3 ro,vec3 rd,vec2 uv){vec2 C=UP?vec2(0.,.34):vec2(.30,.05);float n=uWho.x,e=uWho.y,e1=e*step(abs(n-1.),.5),e2=e*step(abs(n-2.),.5),e3=e*step(abs(n-3.),.5),e4=e*step(abs(n-4.),.5);
  vec2 p=uv-C+uM*.012;float an=atan(p.y,p.x);J_=uK.y*(1.-e1)-.32*e1;E1_=ss(.0,.7,e1);O_=uWho.w;Zh=-.75+4.35*O_;Lz=lie(Zh);vec3 c=vec3(0.);
  if(e2<.99&&e3<.99){vec3 o=vec3(uM*.10+.012*vec2(sin(uT*31.),sin(uT*37.))*uK.w,-.05),d=normalize(vec3(p,UP?.86:.98)),mo=normalize(vec3(-.05,.235,1.));float t=.12,h=1.;int m=0;for(int i=0;i<int(52.*uQ)+34;i++){h=map(o+d*t);if(h<.0016*t+.0008){m=M_;break;}t+=h*.82;if(t>9.)break;}
    vec3 sky=outside(d,e1),mc_=mix(vec3(.52,.68,1.),vec3(1.4,.80,.36),e1);if(m==0)c=sky;else{vec3 P=o+d*t;vec2 k=vec2(1.,-1.)*(.0018+.0012*t);vec3 N=vec3(0.);float ao=1.;for(int i=0;i<6;i++){vec3 s_=i==0?k.xyy:i==1?k.yyx:i==2?k.yxy:i==3?k.xxx:i==4?N*.16:N*.42;float v_=map(P+s_);if(i<4)N+=s_*v_;if(i==3)N=normalize(N);if(i==4)ao*=sat(.30+v_/.20);if(i==5)ao*=sat(.45+v_/.6);}
      // two lights: the moon in the opening, and a very little warmth from further down
      vec3 gate=vec3(-.1,.35,3.9)-P;float gd=length(gate);gate/=gd;float ml=sat(dot(N,gate)*.75+.25)*4.2/(1.+gd*gd*.62),fr=pow(1.-sat(-dot(N,d)),3.);vec3 mc=mix(vec3(.52,.68,1.),vec3(1.4,.80,.36),e1),H=normalize(gate-d);float warm=sat(dot(N,normalize(vec3(.35,.45,-1.))))*exp(-t*.34);
      if(m==1){float th=ss(6.5,.5,(abs(P.y)-tipY(sign(P.y)))/MM),wn=n3(P*vec3(26.,5.,26.));vec3 bo=mix(vec3(.74,.56,.40),vec3(.95,.92,.84),th);float side_=1.-sat(abs(N.z)),st_=n3(P*vec3(9.,2.5,9.)+3.);bo*=mix(vec3(.62,.42,.26),vec3(1.),ss(.15,.75,th+.35*st_));bo*=1.-.35*ss(.06,.0,abs(n3(P*vec3(13.,1.6,13.))-.5))*(1.-th);c=bo*(mc*ml*.26+vec3(1.,.70,.50)*(warm*.36+.02))*ao*(.70+.5*wn)*(.7+.5*n3(P*4.));vec3 nw=normalize(N+.16*(vec3(n3(P*23.),n3(P*23.+7.),n3(P*23.+13.))-.5));c+=mc*vec3(.9,.95,1.)*(pow(sat(dot(nw,H)),60.)*.9+pow(sat(dot(nw,normalize(vec3(.25,.4,-1.)-d))),90.)*.30)*ao;c*=.55;c+=mix(vec3(.75,.42,.22),vec3(.72,.84,1.05),th)*mc*(fr*.20+side_*side_*.05)*ao;
        // the light outside comes a little way through them
        c+=mix(vec3(.50,.20,.09),vec3(.60,.72,.95),th)*mc*(.05+.34*th*th)*ss(2.0,2.9,P.z)*(.7+.6*wn);}
      else if(m==2){float v=fbm2(P.xz*3.+P.y*2.),ve=ss(.06,.0,abs(n3(P*3.3)-.5))*.5,wt=n3(P*17.);vec3 bo=mix(vec3(.30,.040,.045),vec3(.55,.13,.11),v)*(1.-.45*ve);vec3 nb=normalize(N+.22*(vec3(n3(P*21.),n3(P*21.+7.),n3(P*21.+13.))-.5));
        c=bo*(mc*ml*.55+vec3(1.,.50,.36)*(warm*.50+.035))*ao+vec3(.50,.05,.03)*mc*.10*ss(1.8,3.4,P.z)*ao;c+=mc*pow(sat(dot(nb,H)),34.)*(.45+.9*wt)*.50*ao*min(ml,1.2)+vec3(1.,.72,.55)*pow(sat(dot(nb,normalize(vec3(.3,.5,-1.)-d))),50.)*.22*ao*exp(-t*.25)+mc*fr*.10*ao;}
      else if(m==4)c=vec3(.16,.012,.02)*(mc*ml*.5+.35)+mc*pow(sat(dot(N,H)),30.)*.7;
      else{float z=P.z;vec2 cc=lie(z),q=P.xy-cc;float th=atan(q.x,q.y),r=thick(z),al=z*19.+uT*(.55+.5*uK.z)*(1.-.85*e4)*2.2;vec2 sq=vec2(th*11.4592,al);vec3 kk=lap(sq);float ee=.09;vec2 gr=vec2(lap(sq+vec2(ee,0.)).x,lap(sq+vec2(0.,ee)).x)-kk.x;float de=ss(7.,2.2,t);vec3 T=normalize(vec3(cos(th),-sin(th),0.));float hz=(z-Zh)/HS,hm=ss(2.15,1.9,hz),ey=0.,pu=0.;vec2 eu=vec2(1.);N=normalize(N-(T*gr.x+vec3(0.,0.,1.)*gr.y)*1.05*de*(1.-hm));
        if(hm>0.){float A_=hd(th,hz,1.)*2.-1.,B_=hd(th,hz,2.)*2.-1.;vec2 sl=(lie(z+.06)-lie(z-.06))/.12;vec3 hn=T*A_+vec3(sin(th),cos(th),0.)*sqrt(max(1.-A_*A_-B_*B_,.02));hn.z=B_-dot(hn.xy,sl);N=normalize(mix(N,normalize(hn),hm));ey=hd(th,hz,3.)*step(hz,1.3);eu=vec2(.5+abs(th)*.159155-.742,sqrt(max(hz,0.)/2.2)-.503);pu=ss(.030,.025,length(eu));vec2 hs=vec2(th*26.,hz*17.);vec3 k1=lap(hs);float ka=k1.x-lap(hs+vec2(.12,0.)).x,kb=k1.x-lap(hs+vec2(0.,.12)).x;N=normalize(N+hm*de*(T*ka+vec3(0.,0.,1.)*kb)*.55*(1.-ss(.2,.6,ey))+hm*.10*(vec3(n3(P*60.),n3(P*60.+7.),n3(P*60.+13.))-.5));kk=mix(kk,vec3(k1.x*.6,k1.y*.8,k1.z),hm);}
        fr=pow(1.-sat(-dot(N,d)),3.);float dl=sat(dot(N,gate)*.8+.2)*4.2/(1.+gd*gd*.55),sp=pow(sat(dot(N,H)),44.);vec3 ir=.5+.5*cos(6.283*(vec3(.55,.45,.30)+dot(N,-d)*.75+.05*kk.z));
        c=vec3(.010,.012,.016)*(1.+kk.z)+(vec3(.020,.023,.026)+ir*vec3(.034,.040,.030))*mix(mc,vec3(1.),.45)*dl*(1.-.8*kk.y)*(.55+.9*kk.z)+mix(mc,vec3(1.),.4)*sp*(1.5*(1.-kk.y))*min(dl,1.3)+vec3(1.,.62,.40)*(pow(sat(dot(N,normalize(vec3(.35,.7,-.8)-d))),30.)*.42+warm*.030)*exp(-t*.22)*(1.-kk.y)+mc*fr*.34;c*=mix(ao,1.,.35);
        // what little light there is in here falls on its face
        c+=hm*vec3(1.,.66,.48)*(.030*sat(-N.z+.1)*(.3+1.2*kk.x)+.55*pow(sat(dot(N,normalize(vec3(.4,.75,-.7)-d))),70.)*(1.-kk.y))*exp(-t*.16);
        if(ey>.3){float ri=length(vec2(1.-pu,0.));c=mix(vec3(.004),mix(vec3(.62,.24,.03),vec3(1.,.66,.20),ss(.060,.028,length(eu)))*(.75+.5*n2(vec2(atan(eu.y,eu.x)*9.,1.)))*(.10+.42*sat(-N.z*.8+.35)+.10*dl),ri)+vec3(1.)*pow(sat(dot(N,normalize(vec3(.3,.7,-.7)-d))),90.)*1.6+mc*fr*.3;}
        // the wave that runs along it, and the place where the teeth are
        float zr=mix(6.3,3.0,uK.x),on=(1.-e)*step(uK.x,1.22)*ss(.12,.0,O_),w=exp(-pow((z-zr)*7.,2.)),li=exp(-abs(z-zr)*2.4);c+=on*(vec3(1.,.90,.70)*w*(.30+1.5*kk.x)*1.25+vec3(1.,.70,.40)*li*.10*(1.-kk.y));
        c+=vec3(1.,.16,.08)*exp(-pow((z-3.0)*22.,2.))*.42*(1.-e)*ss(.12,.0,O_);c+=vec3(1.,.04,.05)*uWho.z*exp(-pow((z-3.0-.05*sin(th*9.))*(9.-4.*uWho.z),2.))*(.35+.9*kk.x);}
      c=mix(c,sky,ss(6.,9.,t));}
    // spittle, drawn out between the teeth
    if(t>2.2)for(int i=0;i<4;i++){float f=float(i),x0=-.335+.205*f+.05*h1(f+3.),up=.235-.13*J_*.5-.02*h1(f+7.),lo=-.225+.13*J_*.5,len=i==1?.42:i==3?.30:i==0?.18:1.,y=(up-p.y)/(up-lo);if(y>0.&&y<len){float x=p.x-x0-.03*(h1(f+5.)-.5)*y-.006*sin(uT*.7+f*2.+y*4.)*y,wd=.0011+.0022*pow(abs(y*2.-1.),6.),dr=len<1.?length(vec2(x,(y-len+.03)*(up-lo)*.8)):1.;c+=mc_*(ss(wd+.0012,wd*.3,abs(x))*(.16+.5*pow(.5+.5*sin(y*23.+f*4.+uT*.5),8.))+ss(.0050,.0025,dr)*.3)*(1.-e1);}}
    // breath, lit from outside
    {float b_=exp(-dot(p-vec2(0.,.07),p-vec2(0.,.07))*9.);c+=mix(vec3(.10,.14,.24),vec3(.34,.17,.06),e1)*b_*(.25+.55*fbm2(p*3.+vec2(uT*.05,-uT*.12)))*.55;}
    c=mix(c,c*vec3(1.7,.45,.40)+vec3(.05,.0,.003),uK.w*.6);
    if(e1>0.){float z_=ss(0.,.25,e1)*(1.-ss(.35,1.,e1));for(int i=0;i<2;i++){float f=float(i);vec2 g=p*(26.+16.*f)+vec2(uT*.3,-uT*1.1-e1*9.),id=floor(g);float h_=h2(id+f*9.);c+=vec3(1.,.72,.32)*step(.80,h_)*ss(.26,.0,length(fract(g)-.5))*exp(-dot(p,p)*7.)*(z_*2.2+.35*e1);}}}
  // swallowed on purpose: it closes into a ring; or not on purpose: it is all there is
  if(e2+e3>0.){float r=length(p),a=an/6.28318,Q=.30+.01*sin(uT*.7);if(e2>0.){c*=1.-.92*e2;for(int i=0;i<6;i++){float j=float(i),q=Q*1.75*pow(.66,j)*(1.+.02*sin(uT*.6+j)),wd=q*.155,dir=mod(j,2.)*2.-1.;vec2 pp=p+.012*j*vec2(sin(uT*.4+j),cos(uT*.33+j));float rj=length(pp),aj=atan(pp.y,pp.x)/6.28318,b=(rj-q)/(wd*(.55+.45*ss(0.,.5,abs(fract(aj+dir*uT*.03)-.5)*2.)));float m=ss(1.02,.94,abs(b));vec3 sn=scales(vec2(asin(clamp(b,-1.,1.))*2.6,aj*52.+dir*uT*.8),ss(1.,.05,abs(b+.25))*.75,.60+j*.13+uT*.02);sn+=mix(vec3(1.,.80,.45),hue(.1+j*.15),.4)*thr(abs(b)-1.,.05)*.9;c=mix(c,sn,m*e2);}c+=e2*vec3(1.,.72,.34)*(.004/(r*r+.012)+thr(abs(fract(r*9.-uT*.2)-.5),.03)*exp(-r*7.)*.6)*ss(Q,.0,r);}
    if(e3>0.){float z=-log(r+.02)*3.2;vec3 sn=scales(vec2(a*21.33333+z*.6,z*2.4-uT*.8),.5*ss(.0,.5,r)+.1,.62+.1*sin(z))*ss(.03,.35,r);c=mix(c,sn,e3*ss(-.1,.4,e3*1.4-r*.5));}}
  c*=1.-.35*e4;return vec4(c,60.);}`, { load: async (gl) => ({ ...await sheet('snake')(gl), ...await jaws(gl) }) });

/* ---- 1887. Sixteen who were certain, in a ring, and a beam to weigh with. uK: someone stands up, the tilt, how far the verdict has gone. uWho.x: the verdict. uMore: sixteen votes ---- */
const COURT = ['leibniz', 'camus', 'hobbes', 'pyrrho', 'plato', 'hume', 'schopenhauer', 'strawson', 'socrates', 'descartes', 'bergson', 'eubulides', 'reid', 'libet', 'nietzsche', 'demon'];
export const BENCH = COURT;
const seat = (i, tall) => { const a = Math.PI * (.5 + (i + .5) / 8); return tall ? [.375 * Math.cos(a), .40 + .275 * Math.sin(a)] : [.335 + .50 * Math.cos(a), .02 + .355 * Math.sin(a)]; };
const trial = act('trial', { k: [0, 0, 0, 0], who: [0, 0, 0, 0] }, (k) => ({ echo: .22 + .25 * k[2], trip: .24 + .35 * k[2] }),
  (q, t) => { const n = q < .4 ? 0 : 1 + Math.min(2, Math.floor((q - .4) / .2)), e = n ? S(0, .12, (q - .4) % .2) : 0, more = new Float32Array(32); if (n) for (let i = 0; i < 16; i++) more[i] = e * (n === 1 ? (i % 6 ? 1 : -1) : n === 2 ? (i % 5 ? -1 : 1) : i % 2 ? 1 : -1); return { k: [0, n === 1 ? .5 * e : n === 2 ? -.5 * e : .1 * Math.sin(t), e, 0], who: [n, 0, 0, 0], more }; }, `
vec4 scene(vec3 ro,vec3 rd,vec2 uv){vec2 C=UP?vec2(0.,.40):vec2(.335,.02),R=UP?vec2(.375,.275):vec2(.50,.355);vec2 p=uv-C;float rr=length(p/R),r=length(p),an=atan(p.y/R.y,p.x/R.x),e=uK.z,n=uWho.x;
  float e1=e*step(abs(n-1.),.5),e2=e*step(abs(n-2.),.5),e3=e*step(abs(n-3.),.5);vec3 gold=vec3(1.,.74,.38),red=vec3(1.,.09,.13);
  // tiers going up into the dark, each cut with the steps of whoever climbed them
  float z=log(rr+.05)*5.2,li=abs(fract(z)-.5),id=floor(z),cu=abs(fract(an*(16./6.28318)*(id>0.?2.:1.)+id*.5+uT*.012*(mod(id,2.)*2.-1.))-.5);
  vec3 tint=mix(hue(.70+.06*id),gold,ss(1.5,.2,rr)*.6);tint=mix(tint,mix(red,hue(.45),.4),e2*.6);tint=mix(tint,mix(gold,hue(.85+rr*.2),.5),e1*.5);tint=mix(tint,p.x<0.?red:gold,e3*.45);tint*=1.-.35*(e1+e2+e3);
  float dep=exp(-abs(rr-1.)*.75);vec3 c=tint*(thr(li,.028)*(.16+.55*dep)+thr(cu,.030)*ss(.05,.30,li)*.18*dep+thr(abs(fract(z*7.+.4*n2(p*9.))-.5),.10)*.11*dep);
  // sixteen places, and what each has said
  for(int i=0;i<16;i++){float a=PI*(.5+(float(i)+.5)/8.);vec2 s=vec2(cos(a),sin(a))*R,q=p-s;float v=uMore[i/4][i%4],d=length(q);vec3 k=v>0.?gold:red;float av=abs(v);
    c+=mix(hue(.68)*.35,k,av)*(thr(d-(UP?.066:.086),.0016)*(.35+1.1*av)+.0012/(d*d+.010)*(.15+1.0*av));
    // a thread from the one who voted to the beam
    if(av>.01){vec2 b=-s;float h=sat(dot(q,b)/dot(b,b));vec2 w=q-b*h;float dd=abs(length(w)-.030*sin(h*3.14159)*sin(uT*.6+float(i))*.4);c+=k*thr(dd,.0013)*av*ss(0.,.12,h)*ss(av,av-.05,h)*(.35+.9*exp(-pow((h-fract(uT*.35+float(i)*.17))*9.,2.)));}}
  // the beam. It leaves while somebody speaks
  {float k=1.-uK.x,L=UP?.150:.185;vec2 q=p-vec2(0.,.085);vec2 b=rot(uK.y*.62+.02*sin(uT*.9))*q;c+=gold*(thr(b.y,.0016)*ss(L,L-.004,abs(b.x))+thr(length(q)-.010,.0016)+thr(q.x,.0013)*step(q.y,0.)*step(-.25,q.y)*.7)*k*.9;
    for(int i=0;i<2;i++){float sg=i==0?-1.:1.;vec2 en=vec2(sg*L,0.)*rot(-(uK.y*.62+.02*sin(uT*.9)));en=transpose(rot(uK.y*.62+.02*sin(uT*.9)))*vec2(sg*L,0.);vec2 w=q-en;vec3 kc=i==0?red:gold;float hang=.105;c+=kc*thr(abs(w.x)-(-w.y)*.42,.0011)*step(w.y,0.)*step(-hang,w.y)*.55*k;vec2 pa=w+vec2(0.,hang);float el=length(pa*vec2(1.,3.4));c+=kc*(thr(el-.046,.0022)*.9+.0011/(dot(pa,pa)+.0022)*(.35+.9*max(0.,-uK.y*sg*2.+.3)))*k;}}
  // a pool of light where you stand
  c+=mix(gold,red,e2)*(.0035/(r*r+.020))*(.35+e1*1.0+e2*.5)+mix(gold,hue(.7),.4)*pow(n2(normalize(p+1e-4)*9.+uT*.08),4.)*exp(-r*4.)*(.4+1.1*e1);
  // the case: two roads in the night, the same two seconds, and only on one of them somebody steps out
  if(uWho.y>0.){float k=uWho.y*(1.-uK.x);vec2 q=p-vec2(0.,UP?-.02:-.03);float dim=ss(UP?.34:.44,.10,length(q*vec2(.82,1.05)));c*=1.-.88*k*dim;
    for(int i=0;i<2;i++){float sg=i==0?-1.:1.,h=ss(-.23,.17,q.y),w=mix(.085,.004,h),X=q.x-sg*(.045+.115*h*h+.02*(1.-h))-sg*.05;float on=ss(-.24,-.18,q.y)*ss(.175,.15,q.y)*k;vec3 kc=i==0?gold:mix(gold,red,ss(.2,1.,uWho.z>0.?1.:.5+.5*sin(uT*.7)));
      c+=mix(hue(.70),kc,.45)*(thr(abs(X)-w,.0016+.002*(1.-h))*.75+exp(-abs(abs(X)-w)*50.)*.07)*on;c+=vec3(1.,.9,.7)*thr(X,.0012+.0025*(1.-h))*step(.45,fract(1./(1.12-h)*3.-uT*.8))*.55*on;
      float ph=fract(uT*.16),hy=mix(-.21,.15,i==0?ph:min(ph,.56)),hh=ss(-.23,.17,hy);vec2 cp=vec2(sg*(.045+.115*hh*hh+.02*(1.-hh))+sg*.05,hy),e=q-cp;float s=mix(.030,.004,hh);for(int j=0;j<2;j++){vec2 l=e-vec2((float(j)-.5)*2.*s,0.);c+=vec3(1.,.20,.12)*.00022*(1.+30.*s)/(dot(l,l)+.00010+.004*s*s)*on;}
      c+=vec3(1.,.93,.78)*exp(-abs(e.x)*(18./(.3+6.*s+e.y*2.+.2)))*ss(0.,.03,e.y)*ss(.17,.0,e.y)*.30*on;
      if(i==1){float f=ss(.44,.56,ph)*ss(1.,.86,ph);vec2 a=q-vec2(cp.x+.012,.045);float b=length(a*vec2(2.1,.62)-vec2(0.,.008));c+=vec3(1.,.92,.84)*(thr(b-.016,.0024)*1.1+.00035/(b*b+.0006))*f*on*1.4;c+=red*thr(length(a)-fract(uT*.32)*.16,.003)*f*k*.8*ss(.17,.05,length(a));}else{vec2 a=q-vec2(-.215,.158);float b=max(abs(a.x)-.010,abs(a.y)-.012);c+=gold*(ss(.002,-.002,b)*1.2+.0010/(dot(a,a)+.0025))*k;}}
    if(uWho.z>.5){float h1_=uWho.z<1.5?1.:0.;c+=red*k*exp(-pow(length(q-vec2(.16,.02))*5.,2.))*.22*h1_;c+=mix(red,gold,.4)*k*thr(abs(q.y-.19-.02*sin(q.x*14.+uT)),.0018)*ss(.24,.05,abs(q.x))*(1.-h1_);}}
  // whoever has come down stands in front of the light, not in it
  c*=1.-.86*uK.x*ss(.30,.10,length(p*vec2(1.25,1.)));
  // guilty: it closes. let go: it opens
  c+=red*e2*thr(abs(fract(log(r+.01)*2.6+uT*.45)-.5),.035)*.55*ss(.02,.25,r)*ss(.75,.3,r);c+=gold*e1*thr(abs(fract(log(r+.01)*2.6-uT*.35)-.5),.035)*.45*ss(.9,.2,r);c+=e3*thr(p.x,.0022)*vec3(1.,.95,.9)*ss(.5,.1,abs(p.y));
  return vec4(c,60.);}`, {
  relics: ['skull'],
  // the sixteen sit there in person; whoever speaks comes down into the middle
  cast(p, s) { const g = s.game?.trial, tall = s.tall, asp = (s.vw || 16) / (s.vh || 9), kx = asp > 1 ? 1 / asp : 1, ky = asp > 1 ? 1 : asp, up = g?.up ?? -1, k = g?.k[0] || 0, t = s.t; return COURT.map((id, i) => { const [x, y] = seat(i, tall), me = i === up ? k : 0, v = g?.more?.[i] || 0, X = x + ((tall ? 0 : .335) - x) * me, Y = y + ((tall ? .43 : .03) - y) * me;
    return { id, x: .5 + X * kx, y: .5 + Y * ky, h: (tall ? .165 : .185) * ky * (1 + me * 2.1), here: .97, say: me > .5 ? g.say || 0 : 0, blink: me > .5 ? g.blink || 0 : Math.max(0, Math.sin(t * .9 + i * 2.3) - .985) * 60, turn: [(tall ? -x : .335 - x) * .7 * (1 - me) + .08 * Math.sin(t * .4 + i), .05 * Math.sin(t * .5 + i * 2)], gain: ((tall ? 1.05 : .66) + (tall ? .10 : .34) * Math.max(me, Math.abs(v))) * (1 - k * .55 * (1 - me)), seed: i * 5,
      // sixteen dead men. Once they have voted they need not keep up appearances
      bone: .96 * SS(.0 + (i * 7 % 16) / 16 * .55, .45 + (i * 7 % 16) / 16 * .55, g?.k[2] || 0) }; }); },
});

/* ---- 1889. An arcade in Turin at night, a candle at the end of it, and handwriting for weather. uK: how far reason has gone, the candle, how far the end has gone, lines held. uWho.x: how it was signed ---- */
const letters = act('letters', { k: [.10, 1, 0, 0], who: [0, 0, 0, 0] }, (k) => ({ echo: .20 + .4 * k[0], trip: .20 + .75 * k[0] }),
  (q) => ({ k: [.08 + S(0, .75, q) * .85, 1 - S(.05, .75, q) * .92, S(.80, .95, q), 0], who: [1, 0, 0, 0] }), `
uniform sampler2D uZi;
// eight lines out of the notes he posted that week (img/b/hand1889.webp), each running into its own beginning
float hand(vec2 q,float t){float row=floor(q.y),h=h1(row*7.3+3.),y=clamp(fract(q.y)+.03*sin(q.x*.9+h*9.),.01,.99);return (128./255.-texture(uZi,vec2(q.x/32.+h*7.+t*(.004+.005*h),(mod(row*3.+1.,8.)+1.-y)/8.)).r)*.362;}
vec4 scene(vec3 ro,vec3 rd,vec2 uv){vec2 V=UP?vec2(0.,.30):vec2(.30,.02);float m=uK.x,e=uK.z;vec2 q=uv-V+uM*.015;float r0=length(q);
  q=rot(m*m*1.5*exp(-r0*1.6)*sin(uT*.13+1.))*q;q+=m*.26*(vec2(n2(q*2.6+uT*.09),n2(q*2.6-uT*.07+7.))-.5)*ss(.02,.4,r0);q.y+=m*m*.10*sin(q.x*16.+uT*.5)*n2(vec2(q.x*9.,1.))*ss(.05,.4,r0);
  float W=.36,h0=.30,z,r=length(q)+1e-4;vec3 c=vec3(0);vec3 amb=vec3(1.,.66,.30),blu=vec3(.30,.55,1.);float cz=.35+.65*uK.y;
  bool floor_=q.y<0.&&-q.y*W>abs(q.x)*h0;z=floor_?h0/max(-q.y,1e-3):W/max(abs(q.x),1e-3);float hg=q.y*z,fog=exp(-z*.11),lit=exp(-abs(z-9.)*.10)*cz;
  if(floor_){float gx=q.x*z/W,l=abs(fract(z*1.25+uT*.0)-.5);c=mix(blu,amb,.55)*(thr(l,.05+.004*z)*.20+thr(abs(fract(gx*5.)-.5),.03+.003*z)*.16)*fog;
    // what the candle lays down the middle of the street, and the pillars across it
    float py=abs(fract(z*.5)-.5);c+=amb*exp(-gx*gx*5.)*(.25+.35*n2(vec2(gx*22.,z*3.-uT*.3)))*fog*cz*1.2;c+=amb*thr(py,.02+.004*z)*ss(.2,1.,abs(gx))*.35*fog;}
  else if(hg<1.02){float k=z*.5,f=(fract(k)-.5)*2.,ar=hg+h0;float up1=max(abs(f)-.62,ar-.52),ro_=length(vec2(f,max(ar-.52,0.)*1.75))-.62;float a1=ar>.52?ro_:abs(f)-.62;float b=ar-1.02;float f2=(fract(k*2.)-.5)*2.;float a2=max(abs(f2)-.42,abs(b-.05)-.12-.06*sqrt(max(1.-f2*f2*5.,0.)));
    float w_=.012+.006*z;vec3 st=mix(blu,hue(.70+k*.03),.5);float ha=abs(fract(hg*26.+k*3.+.5*n2(vec2(k*8.,hg*9.)))-.5);
    c=st*thr(ha,.10+.01*z)*.20*step(0.,min(a1,max(a2,0.)+.0))*fog*(.5+lit);c+=mix(st,amb,.75)*thr(a1,w_)*(.45+1.1*lit)*fog;c+=mix(st,amb,.3)*thr(a2,w_)*.55*fog;c+=st*thr(ar-1.0,.008+.004*z)*.6*fog+st*thr(hg-1.0,.008+.004*z)*.7*fog;
    // someone has a light on in there, or it is the same light
    c+=amb*ss(.03,-.25,a1)*(.05+.35*lit*n2(vec2(k*7.+uT*.05,ar*8.)))*fog*cz;}
  else{c=hue(.66+q.y*.4)*thr(abs(fract(r*8.-uT*.05+n2(q*3.))-.5),.05)*.16*exp(-r*1.2);}
  // where stone meets stone the light gives out, so no edge is cut
  if(floor_)c*=ss(1.,.72,abs(q.x*z/W));else if(hg<1.02)c*=ss(.0,.22,hg+h0);
  // what is too near to be a wall is only dark, with writing on it
  if(!floor_)c*=ss(.62,1.35,z);
  // handwriting: over the roofs at first, later over everything
  {float mk=mix(max(m*.85,ss(1.3,.7,z)*.42),1.,floor_?0.:ss(.80,1.35,hg));if(!UP)mk*=mix(.30,1.,ss(-.30,.0,uv.x));vec2 s=vec2(uv.x,uv.y);s+=m*.10*(vec2(n2(s*3.+uT*.1),n2(s*3.+4.-uT*.1))-.5);s.y+=uT*.012*(1.+3.*m);for(int i=0;i<2;i++){float k=float(i),sc=11.-4.5*k;float d=hand(s*vec2(sc*.9,sc)+k*31.,uT*.35);vec3 ink=mix(vec3(.72,.82,1.),hue(.1+k*.3+s.y*.3+uT*.02),.25+.6*m);c+=ink*(ss(.012,-.012,d)*1.15+.16*exp(-max(d,0.)*16.))*(.62-.20*k)*mk*(.4+.6*n2(s*4.+uT*.1));}}
  // the notes themselves, blown down the street from where he sits: a few, then more than anyone could read
  for(int i=0;i<16;i++){float k=float(i),s0=h1(k*7.7+1.),s1=h1(k*3.1+5.),l=fract(s0*3.+uT*(.022+.018*s1)),on=ss(s1*.80,s1*.80+.12,(m-.05)*1.55);if(on<=0.)continue;
    float Z=mix(9.,.85,l*l*.4+l*.6),an=k*2.4+uT*(.25+.4*s0);vec2 o=vec2((s0-.5)*1.5*.36*1.7+.10*sin(uT*.6+k),-.16+.62*s1+.10*sin(uT*.8+k*2.))/Z*2.1;vec2 d=q-o;float tl=cos(an*.9+k);if(abs(tl)<.12)tl=.12;d=rot(an*.35+k)*d*Z/.30;d.x/=abs(tl);d.y+=.10*sin(d.x*2.6+an);
    vec2 b=abs(d)-vec2(.36,.50);float ed=max(b.x,b.y),w=.004*Z+.012;if(ed>w)continue;float fade=ss(0.,.10,l)*ss(1.,.86,l)*on;if(!UP)fade*=mix(.25,1.,ss(-.34,-.02,uv.x));
    float near=.0+1./(1.+dot(q,q)*9.),shd=.55+.45*sin(d.x*2.6+an+1.)*sign(tl);float tx=abs(d.x)<.30&&abs(d.y)<.43?hand(vec2(d.x*7.+k*5.,d.y*8.+k*3.),0.):1.;float gr=.85+.25*n2(d*22.+k*9.);
    vec3 pa=mix(vec3(1.,.78,.48),vec3(.50,.58,.86),ss(.10,.70,length(q)))*(.18+.62*near)*shd*gr*cz*1.15+amb*thr(ed+.012,.006)*.5;pa=mix(pa,vec3(.10,.05,.05),ss(.02,-.02,tx)*.85);c=mix(c,pa,fade*ss(w,-w,ed));}
  // the candle: wax that gets shorter for as long as he writes
  float dn=(1.-uK.y)*.125;{vec2 b=q-vec2(0.,-.115);float top=.105-dn,hh=(top+.105)*.5;vec2 d=abs(b-vec2(0.,(top-.105)*.5))-vec2(.0165+.004*n2(vec2(b.y*60.,3.))*step(b.x,0.)+.010*ss(-.085,-.105,b.y),hh);float e_=max(d.x,d.y);if(e_<.002){float x=b.x/.019,tr=exp(-(top-b.y)*17.);vec3 wx=mix(vec3(.62,.44,.26),vec3(1.,.80,.50),sqrt(max(1.-x*x,0.)))*(.16+1.25*tr)*(.85+.3*n2(vec2(b.x*170.,b.y*30.)));c=mix(c,wx*cz,ss(.002,-.001,e_));}}
  {vec2 f=q-vec2(.004*sin(uT*3.)*(1.-m),.012-dn);float fl=uK.y*(.94+.06*sin(uT*9.)*sin(uT*4.3));float w=.013*fl*ss(-.030,.0,f.y)*ss(.075*fl,.0,f.y);c+=vec3(1.,.90,.66)*ss(w,w*.3,abs(f.x))*step(1e-4,w)*1.8;c+=amb*(.0042*fl/(dot(f,f)+.0030))+amb*thr(length(f)-.085-.01*sin(uT),.0014)*fl*.6+amb*thr(length(f)-.13,.0010)*fl*.35;}
  // and at the end only what was written
  if(e>0.){vec2 s=q*rot(uT*.02);float a=atan(s.y,s.x)/6.28318,l=log(r+.01);float d=hand(vec2(-a*32.+l*2.,l*6.-uT*.16),uT*.5);vec3 k=mix(vec3(1.,.90,.74),hue(l*.3+uT*.03),.45);c=mix(c,c*.14+k*(ss(.012,-.012,d)+.15*exp(-max(d,0.)*16.))*(.25+.8*exp(-r*1.3)),e);c+=e*amb*.0045/(r*r+.006);}
  return vec4(c,60.);}`, { load: sheet('hand1889', true) });

/* ---- midnight, any year. A well made of everything this walk has shown, and someone at the bottom. uK: how far down, how tightly it is wound, a yes being said, the end. uWho.x: how near he is ---- */
const demon = act('demon', { k: [0, .15, 0, 0], who: [.1, 0, 0, 0] }, (k) => ({ echo: .24 + .3 * k[2] + .3 * k[3], trip: .24 + .5 * Math.min(1, k[1]) + .3 * k[3] }),
  (q, t) => ({ k: [t * .10 + S(.75, 1, q) * 9, .15 + S(.2, .7, q) * .85 * (1 - S(.75, .85, q)), 0, S(.78, .95, q)], who: [.1 + S(.1, .7, q) * .6, 0, 0, 0] }), `
uniform sampler2D uMem;uniform float uMemN;
vec4 scene(vec3 ro,vec3 rd,vec2 uv){vec2 C=UP?vec2(0.,.30):vec2(.29,.02);vec2 p=uv-C+uM*.02;float r=length(p)+1e-4,e=uK.w;vec3 moon=vec3(.74,.84,1.),gold=vec3(1.,.74,.36);
  // everything that happened lies on one ribbon, and the ribbon winds into its own beginning
  float lr=log(r),tw=uK.y,a=atan(p.y,p.x)/6.28318+.5,kk=1.05+.75*tw,wb=.05*sin(a*12.566+uT*.23)+.035*sin(a*18.85-uT*.17+lr*2.);float z=-lr*kk+a+wb+uK.x*.22,id=floor(z),f=z-id,L=(id-a)*6.+uK.x*.35;vec3 c=vec3(0);
  float dep=ss(.02,.30,r),sd=ss(.0,.09,f)*ss(1.,.91,f);
  // what is on it is never a picture, only the grain that pictures leave: veins that part round knots, and in some of the knots something looks back
  vec2 q=vec2(L*.62,f*1.5);vec2 w1=vec2(n2(q*1.7+uT*.05),n2(q*1.7+9.-uT*.04))-.5;float h=0.,kn=0.,kq=0.;
  for(int j=0;j<2;j++){float g=float(j),cell=L*(.55+.31*g)+g*3.7,ci=floor(cell),rn=h1(mod(ci,89.)+g*41.);vec2 o=vec2((fract(cell)-.5-.3*(rn-.5))/(.55+.31*g),(f-.34-.32*fract(rn*7.))*1.45);float R=length(o*vec2(1.,1.+.5*rn)+.10*w1),sz=.16+.34*fract(rn*13.),wi=ss(.5,.26,abs(fract(cell)-.5));h+=(rn-.35)*1.5*exp(-R*R/(sz*sz))*wi;float K=ss(sz,.0,R)*step(.42,rn)*wi;if(K>kn){kn=K;kq=R/sz;}}
  h+=fbm2(q*vec2(1.2,1.6)+w1*1.3)*1.15+f*.55;float run=h*13.,li=abs(fract(run)-.5),fine=abs(fract(run*4.)-.5),lum=.30+.70*n2(vec2(L*.9-uT*.12,h*3.));
  float hu=L*.055+h*.22+uT*.012;vec3 ton=mix(mix(hue(.56+hu*.55)*vec3(.62,.60,1.15),moon,.25),mix(hue(.02+hu*.30)*vec3(1.2,.80,.45),gold,.45),sat(e+.55*sin(L*.31+uT*.05)*(1.-e)*.5));
  // colour is all that is left of the places themselves
  if(uMemN>.5){vec3 mc=texture(uMem,(vec2(0.)+vec2(.3+.4*n2(vec2(L,1.)),.3+.4*n2(vec2(f*2.,L))))/vec2(4.,3.)).rgb;ton=mix(ton,ton*.55+mc/(.25+dot(mc,vec3(.33)))*.42,.45);}
  c+=ton*(thr(li,.055+.11*lum*lum)*(.18+1.05*lum*lum)+thr(fine,.10)*.16*lum)*sd*dep*mix(1.,.62,ss(.5,1.2,r));
  {float ir=thr(kq-.52,.05)*.8+thr(kq-.30,.05)+ss(.52,.34,kq)*ss(.28,.32,kq)*pow(n2(vec2(h*40.,kq*3.+L*30.)),2.)*2.2;c=mix(c,c*ss(.0,.30,kq),ss(.0,.5,kn));c+=mix(ton,gold,.45)*ir*step(.001,kn)*.8*sd*dep*(.5+.5*sin(L*2.+uT*.3));}
  // its two edges are plaited, and a light runs along them towards the middle
  float ew=min(f,1.-f)/kk*r;for(int j=0;j<3;j++){float g=float(j),an=L*9.+g*2.094+uT*.9,go=pow(.5+.5*cos(L*1.57-uT*.8+g),10.);c+=mix(moon,gold,.35+.65*max(uK.z,e))*thr(ew-.0045-.0032*sin(an),.0011)*(.42+.38*cos(an)+1.1*go)*dep*(1.+uK.z*1.2);}
  c+=mix(moon,gold,e)*exp(-ew*70.)*.09*dep;
  // moonlight, and one spider in it, on a thread
  {float hx=UP?-.27:-.30,sy=.10+.035*sin(uT*.31);vec2 s=p-vec2(hx+.012*sin(uT*.43),sy);float th=thr(s.x-.002*sin(p.y*20.+uT),.0007)*step(0.,s.y);vec2 q=s*1.7;float ab=length(q*vec2(1.,.72)-vec2(0.,.010))-.0100,hd=length(q+vec2(0.,.009))-.0050,sg=9.;vec2 S=vec2(abs(q.x),q.y+.006);
    for(int i=0;i<4;i++){float j=float(i),up=1.-j*.62,l=.026+.004*abs(j-1.5);vec2 kn=vec2(l*.80,l*(.55+up*.75)+.003*sin(uT*1.3+j*1.9)),ft=kn+vec2(l*.62,-l*(1.15-.25*up));vec2 A=S-kn*sat(dot(S,kn)/dot(kn,kn));sg=min(sg,length(A));vec2 g=S-kn,B=ft-kn;sg=min(sg,length(g-B*sat(dot(g,B)/dot(B,B))));}
    float bd=min(ab,hd),on=1.-e;c*=1.-on*.75*ss(.075,.02,length(s));c*=mix(1.,ss(-.001,.004,bd),on);c+=on*moon*(th*.28+thr(bd,.0010)*.55+thr(sg,.0010)*.45+step(ab,0.)*thr(abs(fract(length(q-vec2(0.,.02))*300.)-.5),.15)*.5);}
  // the bottom
  float hole=.11+.20*uWho.x;c*=mix(ss(hole*.4,hole*1.7,r),1.,e);c+=e*gold*(.012/(r*r+.012)+1.5*pow(n2(rot(lr*.55+.12*sin(lr*3.-uT*.4))*p/r*7.+uT*.10),4.)*exp(-r*2.2)*(.22+1.1*thr(abs(fract(lr*9.+n2(p/r*5.)*1.4-uT*.35)-.5),.16)));c+=gold*uK.z*.0040/(r*r+.012);
  return vec4(c,60.);}`, {
  relics: ['skull'],
  cast(p, s) { const g = s.game?.demon, w = g?.who[0] ?? .1, tall = s.tall, asp = (s.vw || 16) / (s.vh || 9), kx = asp > 1 ? 1 / asp : 1, ky = asp > 1 ? 1 : asp, e = g?.k[3] || 0; return [{ id: 'demon', x: .5 + (tall ? 0 : .29) * kx, y: .5 + (tall ? .30 : .02) * ky, h: (.33 + .52 * w) * ky, here: Math.max(0, .96 - e), say: g?.say || 0, blink: g?.blink || 0, turn: [s.mx * .3, -s.my * .1], gain: .55 + .45 * w, seed: 9, bone: .62 * SS(.25, 1, w) + .05 * Math.sin(s.t * .6), eyes: 1.3 }]; },
});

/* ---- 1900 and after. A tree, and under it the same tree again: every root is the trunk of another one, so digging never ends. And the question itself, a mark plaited out of light, which talks.
   uK: how deep, how old the tree is, how much of it is stone, a light let down from above. uWho: how it ended, how far that has gone, whether the mark is there, its voice.
   uMore[0]: the span of life, how far the stars are out, the envelope, how far it is open. uMore[1]: where the mark hangs, its size ---- */
export const WHY_AT = { mid: (tall) => [0, .02, tall ? .92 : 1.12], sky: (tall) => (tall ? [.0, .37, .38] : [-.43, .22, .50]) };
const why = act('why', { k: [0, .7, 0, 0], who: [0, 0, 0, 0] }, (k, w) => ({ echo: .20 + .25 * w[1], trip: .22 + .10 * Math.min(1, k[0]) + .4 * w[1] * (w[0] === 3 ? .1 : 1) - .1 * k[2] }),
  (q, t, tall) => {
    const n = q < .68 ? 0 : 1 + Math.min(3, Math.floor((q - .68) / .08)), v = q > .32 && q < .56 ? (q - .32) / .24 * 4 : 2, sky = q >= .32 && q < .62, more = new Float32Array(32);
    more.set([v, q >= .32 && q < .56 ? 1 : 0, q >= .56 && q < .62 ? 1 : 0, S(.58, .60, q), ...WHY_AT[sky ? 'sky' : 'mid'](tall)]);
    return { k: [q < .32 ? S(.035, .07, q) + Math.max(0, q - .04) * 28 : 0, WHY_AGE(v), WHY_STONE(v), q >= .56 && q < .62 ? 1 : 0], who: [n, n ? S(0, .05, (q - .68) % .08) : 0, S(.035, .06, q), .4 + .4 * Math.sin(t * 5)], more };
  }, `
#define SC .765
vec2 cm(vec2 a,vec2 b){return vec2(a.x*b.x-a.y*b.y,a.x*b.y+a.y*b.x);}
// one limb, cut like a print, then fold the plane and it is two smaller ones
vec3 tree(vec2 w,float th,float k,float lev,float g,float leaf,float solo,float tint,float vr){
  vec3 c=vec3(0);float path=1.,st=uK.z;
  for(int i=0;i<24;i++){float f=float(i),gi=sat(g*17.-f);if(gi<=0.||k<.0022)break;
    float y=-w.y,al=clamp(y,0.,gi),x=w.x-.13*sin(al*3.1416)*(1.-.3*st),r=.085*(1.-.30*al),dd=length(vec2(x,y-al)),L=f+lev;
    float ta=th+vr*sin(f*2.3+.6),sn=sin(ta),cs=cos(ta);float fine=ss(.0030,.030,k),big=ss(.03,.16,k),pu=pow(.5+.5*cos(((L+al)/4.-uT*.16*(1.-st))*6.28318),18.);
    vec3 h=mix(hue(tint+L*.060+.02*sin(uT*.2)),vec3(.50,.58,.70),st*.9);h=mix(h,vec3(1.,.76,.40),pu*.7*(1.-st));
    float me=mix(1.,path>.5?2.0:.10,solo);if(solo>0.&&path>.5)h=mix(h,vec3(1.,.80,.42),solo);
    float ed=(dd-r)*k;c+=h*thr(ed,.0045)*.45*solo*step(.5,path)*fine;c+=h*thr(ed,.0009+.0009*big)*(.62+1.2*pu*ss(.01,.06,k))*fine*me;
    if(big>0.){float in_=ss(.0,.003,-ed);c+=h*in_*big*me*(thr(abs(fract(x/r*3.4+.9*n2(vec2(y*3.,L*3.+x*9.)))-.5),.10)*.42*(.35+.65*ss(-1.,1.,x/r))+st*thr(abs(fract(y*11.+2.*n2(vec2(x*30.,y*3.)))-.5),.10)*.35);
      // the bark throws rings of light off itself
      for(int j=1;j<4;j++){float q=float(j);c+=h*thr(ed-.012*q*q*big-.004*sin(y*9.+uT+q),.0010)*(.20/q)*big*step(0.,ed)*me*(1.-st);}}
    w.y+=1.;
    // leaves are eyelids of light, a few to a limb
    if(i>1&&leaf>0.&&gi>.9){vec2 z=rot(.9*sin(L*2.1)+.25*sin(uT*.5+L))*w;z.x=abs(z.x)-.34;float av=abs(z.y)-.17*sqrt(max(1.-pow(z.x/.26,2.),0.))*(1.-.4*z.x);float in2=step(abs(z.x),.26);vec3 lc=mix(hue(.05+L*.10+tint+uT*.012),vec3(1.,.70,.50),.30);
      c+=lc*in2*(thr(av*k,.0010)*.75+thr(z.y*k,.0008)*.35+step(av,0.)*thr(abs(fract(z.x*17.+abs(z.y)*9.)-.5),.12)*.30)*leaf*(1.-st*.8)*ss(.010,.035,k)*mix(1.,path>.5?1.8:.06,solo);}
    // the lit path goes right, left, right: down the middle
    // and when it is the only one left there is nothing to mirror it
    if(solo<.75){path*=step(0.,w.x);w.x=abs(w.x);}w=vec2(w.x*cs+w.y*sn,-w.x*sn+w.y*cs)/SC;w.x=-w.x;k*=SC;}
  return c;}
// the mark from its first curl to the foot of its stem; the endings pull the same thread into other shapes
vec2 qm(float s,float e2,float e3,float e4){vec2 q;if(s<.74){float a=mix(3.05,-.95,s/.74);q=vec2(0.,.12)+.128*vec2(cos(a),sin(a));}
  else{float u=(s-.74)/.26,v=1.-u;q=v*v*v*vec2(.0745,.016)+3.*v*v*u*vec2(.022,-.022)+3.*v*u*u*vec2(0.,-.045)+u*u*u*vec2(0.,-.105);}
  float a=3.05-6.2832*s;q=mix(q,.100*vec2(cos(a),sin(a)),e2);q=mix(q,vec2(.03*sin(s*8.+uT*.5),mix(.46,-.46,s)),e3);return mix(q,vec2(mix(-.75,.75,s),-.075+.004*sin(s*30.+uT)),e4);}
vec3 mark(vec2 p,float zk,float say,float e2,float e3,float e4){
  float best=9.,sb=0.,sd=0.;vec2 a=qm(0.,e2,e3,e4);for(int i=1;i<=34;i++){float s=float(i)/34.;vec2 b=qm(s,e2,e3,e4),v=b-a,q=p-a;float h=sat(dot(q,v)/dot(v,v));vec2 w=q-v*h;float l=length(w);if(l<best){best=l;sb=(float(i)-1.+h)/34.;sd=l*sign(v.x*q.y-v.y*q.x);}a=b;}
  // written with a brush: thin where it starts, full on the bend, thin again; and at the start the hairs come apart
  float loose=(1.-ss(0.,.30,sb))*(1.-e2),W=(.004+.030*pow(sin(3.1416*sat(sb*.86+.07)),1.4)+.016*loose)*(1.-.5*(e2+e3)-.8*e4),tip=mix(ss(0.,.10,sb),1.,e2);vec3 c=vec3(0),gold=vec3(1.,.70,.34),pale=vec3(1.,.93,.80);
  for(int j=0;j<11;j++){float f=float(j),ph=f*.5712+sb*(9.+3.*sin(f*2.))-uT*.40,z=cos(ph),y=W*sin(ph)*(1.+.8*loose*sin(f*4.1+uT*.3))+say*.0060*sin(sb*64.-uT*15.+f*1.3)*tip;
    c+=mix(mix(hue(.52+f*.045+sb*.55-uT*.02),gold,.45+.4*z),pale,ss(.55,1.,z)*.7)*thr(sd-y,.00085/zk)*(.10+.95*ss(-.7,1.,z))*tip*step(best,.10);}
  c+=gold*.00030/(best*best+.0011)*mix(.3,1.,tip)*(.8+say*.9);
  // it says things in rings, and the rings are never quite its own shape
  for(int j=0;j<6;j++){float f=float(j),r=.012+.0135*(f+fract(uT*.35)),wb=.010*(n2(p*11.+f*3.+uT*.2)-.5)*(1.+f*.5);c+=hue(.62+f*.07+sb*.5)*thr(best-W-r-wb,.00075/zk)*mix(.35,1.,tip)*(.24+.75*say)*(1.-(f+fract(uT*.35))/6.5)*(1.-e4);}
  return c;}
// a letter with a letter in it
// two hairs twisted round each other, along s
float ply(float x,float s,float w){float a=s*95.+uT*.8;return thr(x+.0026*sin(a),w)*(.62+.38*cos(a))+thr(x-.0026*sin(a),w)*(.62-.38*cos(a));}
// a letter: b is what stands behind anything put into it, f what is in front, m where its body, its flap and its pocket are
void cover(vec2 q,float op,float w,out vec3 b,out vec3 f,out vec3 m){q.y+=.003*sin(q.x*22.+uT*.7);q.x+=.003*sin(q.y*26.-uT*.6);float x=abs(q.x)/.21,mx=abs(q.x)-.21,my=abs(q.y)-.132,e=max(mx,my),in_=step(e,0.),ix=step(x,1.),ay=mix(-.012,.262,op);
  float fy=mix(ay,.132,x),lo=mix(-.004,.132,x),bo=mix(-.004,-.132,x),fl=ix*step(min(fy,.132),q.y)*step(q.y,max(fy,.132)),pk=in_*step(q.y,lo);m=vec3(in_,fl,pk);
  vec3 g=vec3(1.,.84,.58);float n=n2(q*vec2(9.,14.)+uT*.04);vec3 ink=mix(hue(.90+q.x*.8+n*.2),vec3(1.,.62,.34),.45);
  vec3 F=g*ply((q.y-fy)*.80,q.x,w)*ix*1.1+ink*fl*thr(abs(fract((q.y-fy)*44.+n*.8)-.5),.10)*.55;
  f=g*(ply(e,mx>my?q.y:q.x,w)*step(q.y,mix(.125,.2,1.-op))+ply((q.y-lo)*.84,q.x,w)*ix*step(.02,op)+ply((q.y-bo)*.84,q.x,w*.8)*ix*.6)+ink*pk*thr(abs(fract((q.y-(q.y<bo?-q.y*.0:lo))*36.+n*1.4)-.5),.10)*.42;
  b=F*step(.5,op)+g*ply(q.y-.132,q.x,w*.7)*ix*.35*op;f+=F*step(op,.4999);
  vec2 s=q-vec2(0.,ay);float r=length(s),sp=abs(fract(r*88.-atan(s.y,s.x)/6.28318-uT*.15)-.5),on=step(r,.037)*(1.-ss(0.,.35,op));f=mix(f,vec3(1.,.22,.16)*(thr(r-.036-.002*sin(atan(s.y,s.x)*7.),w)+thr(sp,.14)*.85+.10),on);}
vec4 scene(vec3 ro,vec3 rd,vec2 uv){vec2 V=UP?vec2(0.,.30):vec2(.30,-.02);float n=uWho.x,e=uWho.y,e1=e*step(abs(n-1.),.5),e2=e*step(abs(n-2.),.5),e3=e*step(abs(n-3.),.5),e4=e*step(abs(n-4.),.5);
  float Z=uK.x,Zw=Z<8.?Z:7.+fract(Z),turn=Z-Zw,L=UP?.150:.190,st=uK.z,deep=ss(.0,2.6,Z),open=1.-ss(.4,2.4,Z);vec2 p=uv-V+uM*.012;float r=length(p)+1e-4;vec3 c=vec3(0);
  // nothing alive is straight: the whole plane sways a little
  vec2 pw=p+(1.-.8*st)*(vec2(n2(p*3.1+uT*.05),n2(p*3.1+vec2(7.,-uT*.04)))-.5)*mix(.24,.10,deep)+vec2(.016*sin(p.y*9.+uT*.35),0.);
  float base=UP?-.06:-.13;vec2 pt=pw-vec2(0.,base*(1.-deep));
  float th=mix(.60,1.22,ss(0.,1.8,Z))+.03*sin(uT*.31)*(1.-st)+.03*uM.x;
  // the same turn taken again and again leads into the thick of it, and there the picture repeats: one screw thread down
  vec2 mm=SC*vec2(cos(th),sin(th)),qq=vec2(1.,0.)-mm,F=vec2(-qq.y,-qq.x)/dot(qq,qq);float zl=pow(SC,Zw),za=th*Zw;vec2 w=cm(zl*vec2(cos(za),sin(za)),pt/L)+F*deep;
  if(e2>0.){float a=atan(p.y,p.x)+uT*.03,N=7.,s=(fract(a/6.28318*N)-.5)/N*6.28318;vec2 k=(r+.02*sin(a*3.+uT*.3))*vec2(sin(s),cos(s));w=mix(w,(k-vec2(0.,.085))/(L*.60),ss(0.,1.,e2));}
  // sky and soil, both cut in lines; the soil goes up past us as we go down
  {float gy=p.y-base,so=mix(ss(.02,-.06,gy),1.,deep);vec2 g=vec2(uv.x*1.4+3.,p.y*2.6-Z*.55);float h=fbm2(g+.5*vec2(n2(g*1.7+uT*.02),0.));float li=abs(fract(h*13.+p.y*5.-Z)-.5),l2=abs(fract(h*52.)-.5);
    vec3 sc=mix(hue(.60+h*.45+Z*.03),vec3(.5,.55,.65),st*.7);c+=sc*so*(thr(li,.050)*(.20+.12*deep)+thr(l2,.09)*.05)*(.25+.75*exp(-r*1.5))*(1.-e2)*(1.-.6*e3);
    vec2 q=uv*vec2(1.1,1.5)+vec2(uT*.006,0.);float s=fbm2(q+.6*n2(q*1.6-uT*.015)),sl=abs(fract(s*10.-uT*.02)-.5);c+=mix(hue(.66+s*.4),vec3(.5,.55,.65),st*.7)*thr(sl,.045)*(1.-so)*.17*(.25+.75*exp(-r*1.3))*(1.-e2)*(1.-.7*e3);
    c+=vec3(1.,.74,.42)*thr(gy-.012*sin(uv.x*7.+uT*.4)*n2(vec2(uv.x*3.,1.)),.0013)*exp(-abs(p.x)*2.6)*.6*open*(1.-e2);}
  float k=L/zl;
  c+=tree(w,th,k,turn,mix(.30+.70*uK.y,1.,deep),0.,e3,.58,.20*open)*mix(1.15,.70,open)*(1.-e2)*(1.-.85*e4);
  if(open>0.){float lf=ss(.30,.9,uK.y)*(1.-ss(.0,.8,st))*(.75+.25*sin(uT*.25))+e1*.7+e2*.5;c+=tree(vec2(w.x,e2>0.?mix(-w.y,-w.y,e2):-w.y),.53+.04*sin(uT*.27+1.)*(1.-st),k*(1.-.4*e2),0.,uK.y,lf,e3,.99,.27*(1.-e2))*1.25*open*(1.-.85*e4)*(1.-.3*e2);}
  // the stars, as a plate left open for a lifetime records them. For ever is a perfect circle, and nothing in it moves
  if(uMore[0].y>.01){float v=uMore[0].x/4.;vec2 q=p-vec2(0.,UP?.10:.14);float R=length(q),a=atan(q.y,q.x)/6.28318;for(int j=0;j<2;j++){float f=float(j),nn=R*(34.+f*29.)+f*.37,id=floor(nn),h=h2(vec2(id,f*7.+2.)),h9=h2(vec2(id+40.,f));float len=.012+.99*pow(v,1.6);
      for(int g=0;g<2;g++){float ph=fract(a+h*7.+float(g)*.41+h9-uT*(.004+.022*v)*(1.-ss(.85,1.,v)));float on=ph<len?ss(0.,1.,ph/len):0.;on=mix(on,.62,ss(.9,1.,v));c+=mix(mix(vec3(.75,.85,1.),hue(.55+h*.5),.45),vec3(.62,.70,.84),st)*thr((fract(nn)-.5)/(34.+f*29.),.0010)*on*step(.30,h9)*(.25+.75*ss(.10,.34,R))*uMore[0].y*(.85-.3*f)*ss(-.16,.02,p.y-base);}}}
  // a letter from above
  float letter=0.;
  if(uMore[0].z>.01){float ev=uMore[0].z,op=uMore[0].w;vec2 q=p-vec2(0.,mix(.75,UP?.03:.05,ss(0.,1.,ev))+.010*sin(uT*.8));float gr=op>.98?pow(.56,-ss(.25,1.,fract(uT*.24))):1.;float dk=max(abs(q.x)-mix(.21,.24,op)*mix(1.,gr,.55),max(q.y-.14-.10*op,-q.y-mix(.14,.20,op)*mix(1.,gr,.6)));letter=ev*ss(.05,-.02,dk);c*=1.-.96*letter;
    // opened, there is a letter in it, coming out, and that one opens too
    q=rot(.05*sin(uT*.5))*q/(1.+.10*op);q.y+=.055*op;float z=op>.98?uT*.24:0.,fz=ss(.25,1.,fract(z)),cv=0.;vec2 fx=vec2(.012*sin(uT*.4),.225);vec3 acc=vec3(0);
    for(int j=5;j>=0;j--){if(j>0&&op<.02)continue;float f=float(j)-fz,sc=pow(.56,f),o=op*ss(1.35,.55,f),in_=j==0?1.:ss(.10,.6,op);vec2 k=(rot(.05*f*sin(uT*.3+f))*(q-fx))/sc+fx;k.y+=j==0?0.:.12*(1.-op);vec3 b,g,m;cover(k,o,.0011/max(sc,.25),b,g,m);
      vec3 ti=mix(vec3(1.),hue(.02+(f+floor(z))*.13)*1.7+.25,.55*op*ss(0.,.6,f+floor(z)));float al=in_*ss(-1.,-.45,f)*ss(4.9,3.6,f);acc=(acc+b*ti*al*(1.-cv));acc=acc*(1.-m.z*al*.96)+g*ti*al;cv=max(cv,max(m.x,m.y*step(.5,o))*al);}
    c+=acc*ev;c+=vec3(1.,.8,.5)*.0007/(dot(q-fx,q-fx)+.0012)*op*ev;}
  // a light let down from above, with something in it
  if(uK.w>0.){float up=p.y+.10,b=abs(p.x)-.045-.10*max(.5-p.y,0.);float ray=n2(vec2(p.x/(.2+max(.5-p.y,0.))*16.,uT*.25));c+=vec3(1.,.86,.58)*(ss(.06,-.05,b)*(ray*ray*.8+.06)+thr(b,.0013)*.45)*uK.w*ss(-.35,.45,p.y);
    float fl=abs(fract(p.y*13.+uT*.22)-.5);c+=vec3(1.,.90,.70)*thr(fl,.03)*ss(.02,-.03,b)*uK.w*.22*ss(-.3,.4,p.y);}
  // one: without an end there is no end to it either. The crown goes on where the crown stops
  if(e1>0.){vec2 z=(pw-vec2(0.,.16))*2.3;c+=klu(z,.35+.25*sin(uT*.07))*e1*ss(.18,.55,length(pw-vec2(0.,.14))+.15*(1.-e1))*.95;}
  if(e2>0.){c+=vec3(1.,.80,.46)*(thr(r-.072,.0016)+thr(r-.060,.0009)*.6+.0016/(r*r+.004))*e2+hue(.6+r)*pow(n2(p/r*9.+uT*.1),4.)*exp(-r*2.)*e2*.7;for(int j=0;j<5;j++){float f=float(j);c+=hue(.95+f*.07)*thr(r-.47-f*.030-.006*sin(atan(p.y,p.x)*7.+uT*.5+f),.0014)*e2*(.5-.08*f);}}
  // four: no question left, only a morning, and its light on the water
  if(e4>0.){float gy=p.y+.06,R=.185,rs=length(vec2(p.x,gy));if(gy>0.){float ang=n2(vec2(p.x,gy)/rs*7.+uT*.05);c+=e4*(vec3(1.,.74,.40)*(thr(rs-R,.0022)*1.1+step(rs,R)*(.10+.62*thr(abs(fract(rs*46.+1.5*n2(vec2(p.x,gy)*13.+uT*.12)-uT*.10)-.5),.11)*(.45+.55*rs/R)))+mix(vec3(1.,.62,.34),hue(.75+rs*.4),.5)*thr(abs(fract((rs-R)*12.-uT*.06+.3*ang)-.5),.045)*step(R,rs)*exp(-(rs-R)*2.2)*.75+vec3(1.,.70,.38)*ang*ang*ang*exp(-rs*2.4)*step(R,rs)*.9);}
    else{float z=.10/(-gy+.012),x=p.x*z*3.,wv=fbm2(vec2(x*.7,z*2.2-uT*.25)),lw=abs(fract(wv*7.+z*.9)-.5);float gl=exp(-pow(p.x/(.10+.25*-gy+.10*wv),2.));c+=e4*(vec3(1.,.72,.40)*thr(lw,.10)*gl*1.0+hue(.68+wv*.3)*thr(lw,.05)*.30*exp(-abs(p.x)*1.4));}
    c+=vec3(1.,.84,.6)*thr(gy,.0014)*exp(-abs(p.x)*1.6)*e4;}
  // the question
  if(uWho.z>.005){vec3 M=uMore[1].xyz;vec2 q=(p-M.xy*(1.-e))/mix(M.z,1.,max(e2,max(e3,e4)));float on=uWho.z*(1.-.75*e3),bd=length(q*vec2(1.25,1.));q+=(1.-uWho.z)*.25*vec2(n2(q*9.+uT*.3)-.5,n2(q*9.-uT*.2+4.)-.5);
    // hung aside, it is still tied to the tree
    float hu=uWho.z*max(uMore[0].y,uMore[0].z)*(1.-e);if(hu>.01){vec2 A=M.xy+vec2(0.,-.172)*M.z,B=vec2(0.,base+.02),C=vec2(mix(A.x,B.x,.35)+(UP?.16:0.),min(A.y,B.y)-(UP?-.05:.05)+.012*sin(uT*.6)),a0=A;float bs=9.,su=0.,sg=0.;
      for(int i=1;i<=12;i++){float u=float(i)/12.;vec2 b0=mix(mix(A,C,u),mix(C,B,u),u),v=b0-a0,w0=p-a0;float h=sat(dot(w0,v)/dot(v,v)),l=length(w0-v*h);if(l<bs){bs=l;su=(float(i)-1.+h)/12.;sg=l*sign(v.x*w0.y-v.y*w0.x);}a0=b0;}
      float tw=.0045*sin(su*3.14159);for(int j=0;j<3;j++){float a=su*26.+float(j)*2.094-uT*.7;c+=mix(vec3(1.,.76,.42),hue(.60+su*.4),.4*su)*thr(sg-tw*sin(a),.0009)*(.55+.35*cos(a))*hu*(1.-letter)*(.7+.9*pow(.5+.5*cos(su*6.283-uT*1.6),12.));}}
    c*=1.-.93*uWho.z*(1.-e)*ss(.36,.13,bd);if(bd<.62||e>0.)c+=mark(q,M.z,uWho.w,e2,e3,e4)*on;
    // its full stop. In the end that is what comes up
    vec2 z=q-vec2(0.,mix(-.172,-.06,e4));float R=mix(.021,.185,e4),r1=length(z);float pu=1.+uWho.w*.5;c+=vec3(1.,.82,.5)*(thr(r1-R,.0014/M.z)+(step(r1,R)*(.55+.45*sin(r1*420.-uT*3.))+.0011/(r1*r1+.0010)*pu)*(1.-e4))*on*(1.-e2)*(1.-e4*step(z.y,0.));}
  return vec4(c,60.);}`, {
  relics: ['heart'],
  // what the tree grows out of. It slows as the tree gets older, and there is a year in which it stops
  cast(p, s) { const g = s.game?.why, k = g?.k || [0, .7, 0, 0], w = g?.who || [0, 0, 0, 0], v = g?.more?.[0] || 0, on = g?.more?.[1] ? 1 : 0, here = (1 - k[2]) * (1 - w[1]) * (.55 + .45 * on) * (1 - SS(.0, .9, w[2]) * (1 - on)); if (here < .01) return [];
    const age = SS(.1, 1, k[1]), C = s.tall ? [0, .13] : [.335, -.20]; return [put(s, 'heart', ...C, s.tall ? .40 : .46, { here, beat: beat('why', s.t, 104 - 66 * age, here * .7), turn: [.35 * Math.sin(s.t * .21) + s.mx * .3, 0, 0], gain: .85 - .35 * age, seed: 8 })]; },
});
export default { shadow, snake, trial, letters, why, demon };
