// Long Biên bridge, some hundreds of years after its last coat of paint: eight spans of the real one, every plate of them (img/b/bridge.body), on piers of stone.
// The hand winds the years. A span that has had enough lets go in its own time: it has weight, it hangs by one end, it folds or it rolls, and parts of it get to the water before the rest.
import { eye, path, S, AIR, SKIN } from '../kit.js';
import { flock } from '../roost.js';
const NS = 8, GAP = 13.7, X0 = -20.2, ZB = 14, TOP = 4.95, BIG = 3.3, H = 6.6, mid = (i) => X0 + i * GAP, h1 = (n) => { const x = Math.sin(n) * 43758.5453; return x - Math.floor(x); };
// when each lets go, and how. 0: one end slips and it stays leaning on the other pier; 1: one end, then the other, and it lies down on its side; 2: it breaks in the middle
const DIES = [.86, .78, .44, .15, .30, .56, .69, .92], HOW = [1, 0, 1, 2, 1, 0, 2, 1], SIDE = [1, -1, -1, 1, 1, -1, 1, 1], ROLL = [.5, .1, -.5, .12, .5, -.12, -.1, .4];
const age = (p, s) => { const f = s.fall || {}, m = f.mix || 0, a = .80 * Math.min(1, Math.max(0, (p - .20) / .60)); return a * (1 - m) + (f.at || 0) * m; };
const tau = new Float32Array(NS), F = new Float32Array(48); let last = null, same = 0, seen = -1;
// seconds since each span let go; when the years are wound back, it goes back up
function falls(p, s) {
  if (seen === s.t && last !== null && same < 3) { same++; } else if (seen !== s.t) same = 0; const A = age(p, s), first = last === null || Math.abs(s.t - last) > 2 || same >= 3, dt = first ? 0 : Math.min(.1, Math.max(0, s.t - last)); last = seen = s.t;
  for (let i = 0; i < NS; i++) { const on = A > DIES[i]; tau[i] = first ? (on ? 14 : 0) : on ? Math.min(14, tau[i] + dt) : Math.max(0, Math.min(tau[i], 5.5) - dt * 3); F.set([tau[i], mid(i) + (HOW[i] === 2 ? 0 : SIDE[i] * H * .86), HOW[i], mid(i) - SIDE[i] * H * .8], i * 4); }
  return A;
}
const back = (t, a, d) => (t < 0 ? 0 : a * Math.exp(-t * d) * Math.sin(t * 4.2)), G = .85;
// where a span is after so many seconds
function pose(i, t) {
  const x = mid(i), d = SIDE[i], roll = ROLL[i]; if (t <= 0) return { at: [x, TOP, ZB], up: 0, roll: 0, fold: 0 };
  if (HOW[i] === 2) { // it sags, the ends are drawn off the piers, and both halves go in like the two hands of a clock
    const b = Math.min(.60, .085 * t * t), t2 = t - 2.55, e = Math.max(TOP - G * Math.max(0, t2) ** 2, .9 + .5 * h1(i)), hit = Math.sqrt((TOP - .9 - .5 * h1(i)) / G), f = b - .16 * S(hit - .1, hit + .9, t2); return { at: [x, e - H * Math.sin(f) + back(t2 - hit, .12, 1.8), ZB + .3 * S(0, 2, t2) * d], up: .05 * d * S(0, 2, t2), roll: roll * S(0, 2.4, t2), fold: f }; }
  const most = Math.asin(6.3 / (2 * H)), th = Math.min(most, .108 * t * t), t1 = Math.sqrt(most / .108), hang = th + back(t - t1, .035, 1.6), r1 = roll * .25 * S(.4, t1, t); let py = TOP, px = 0, up = hang, r = r1, z = 0;
  if (HOW[i] === 1) { const t2 = t - t1 - .75; if (t2 > 0) { const low = -1.15 - .35 * h1(i * 3.1), tt = Math.sqrt((TOP - low) / G), q = Math.min(1, t2 / tt); py = TOP - (TOP - low) * q * q; px = d * .9 * S(0, 1, q); up = hang + (.07 - most) * q * q + back(t2 - tt, .03, 1.7); r = r1 + (roll - r1) * S(.2, 1.15, t2 / tt); z = -Math.sign(roll) * .7 * q * q; } }
  // the end that holds stays where the pier is
  return { at: [x - d * H + px + d * H * Math.cos(up), py - H * Math.sin(up), ZB + z], up: -d * up, roll: r, fold: 0 };
}
export default {
  id: 'fall', quiet: 1, bodies: ['bridge', 'truss', 'pier', '@raven'],
  cam: (p, s) => { const T = s.tall, c = path([[-.2, [-26, 15, -24, 6, 4, 16]], [.20, [-9, 2.4, -7.5, 7.5, 6.4, 13]], [.36, [-4, 1.5, -5.0, 13.5, 6.0, 13]], [.54, [0, 1.15, -3.6, 18, 5.6, 13]], [.70, [7, 1.5, -4.0, 25, 5.2, 13]], [.84, [11, 2.8, -7, 28, 4.8, 13]], [1.1, [16, 17, -24, 30, 3, 20]]], p); if (T) { c[3] += 7; c[4] -= 4.2; } return eye(c, s, .03, T ? .80 : 1.12); },
  solid(p, s) {
    const A = falls(p, s), c = this.cam(p, s).ro, out = [], scare = [];
    for (let i = 0; i < NS; i++) { const t = tau[i], o = pose(i, t), far = Math.hypot(o.at[0] - c[0], o.at[2] - c[2]) > 24, turn = i % 2, a = { at: o.at, big: BIG, turn: [turn ? Math.PI : 0, o.roll, turn ? -o.up : o.up], act: [3, o.fold, t, i + 1], be: [.04 + .26 * A * h1(i * 2.3 + 1), 0, 0, 0] };
      out.push({ ...a, of: far ? 'truss' : 'bridge', who: i, dry: 1 }, { ...a, of: 'truss', who: 128 + i, flip: -1, dry: -1 }); if (t > 0 && t < 1.2) scare.push([mid(i), 6, ZB, 1 - t / 1.2]); }
    for (let i = 0; i <= NS; i++) { const a = { of: 'pier', at: [mid(i) - GAP / 2, TOP - .1, ZB], big: 2.62, turn: [0, .012 * Math.sin(i * 5), .014 * Math.sin(i * 3)] }; out.push({ ...a, who: 16 + i, dry: 1 }, { ...a, who: 144 + i, flip: -1, dry: -1 }); }
    flock(s.t, scare, [c[0] + (s.tall ? 8 : 10.5), 6.3, c[2] + (s.tall ? 14 : 11.5)]).forEach((b, i) => { if (s.tall && i % 3 === 2) return; const a = { of: '@raven', at: [b.x, b.y, b.z], big: b.big, step: b.ph, lean: b.lean, turn: [Math.atan2(b.w, b.u), 0, Math.atan2(b.v, Math.hypot(b.u, b.w)) * .8] }; out.push({ ...a, who: 32 + i }); if (i % 2) out.push({ ...a, who: 160 + i, flip: -1, dry: -1 }); });
    return out;
  },
  look: () => ({ bloom: 1.0, echo: .10, expo: 1.05, warm: 0, vig: .40, wide: .6, trip: .05 }),
  knobs: (p, s) => [age(p, s), S(.7, 1, p), 0, 0], more: () => ({ 'uPart[0]': F }),
  dust: { a: 72, n: 1, size: 1.6, gain: 1, firm: 1 },
  grain: {
    seat: `
vec3 mine(vec4 h,vec2 gid,out float lum){vec4 g=more4(gid,5.),w=more4(gid,9.);vec3 p;lum=0.;
  if(h.w<.80){ // where a span goes in, the river stands up: a wall of it, then rain, then only the smoke of it going off with the wind
    float i=floor(h.x*8.);vec4 f=uPart[int(i)];bool two=f.z>.5&&g.w>.55;float at=f.z>1.5?3.9+.5*(g.w-.5):two?5.35:1.95,x=f.z>1.5?f.y+(g.x-.5)*6.:two?f.w+(g.x-.5)*7.:f.y+(g.x-.5)*3.4,u=f.x-at-.28*w.x;
    if(f.x<=.01)return vec3(0.,-9.,0.);
    if(h.y<.16){ // rust, shaken out of every joint when it lets go
      float v=f.x-1.6*g.w*g.w;if(v<0.||v>4.5)return vec3(0.,-9.,0.);p=vec3(${X0.toFixed(1)}+i*${GAP.toFixed(2)}+(g.x*2.-1.)*${H.toFixed(1)},${TOP.toFixed(2)}+2.6*g.y*g.y-.42*v*v*(.35+.65*w.y)+.2*sin(v*2.+g.z*30.)*w.y,${ZB}.+(g.z*2.-1.)*1.6);p.x+=.25*v*(w.z-.3);lum=p.y>.02?10.+(.5+1.3*step(.86,w.w))*(1.-v/4.5):0.;return p;}
    if(u<0.||u>9.)return vec3(0.,-9.,0.);
    if(h.y<.72){float a=w.y*6.28318,hi=(two?2.6:3.6)+3.6*pow(w.z,1.5)*(1.-.45*abs(g.x*2.-1.)),r=(.25+.9*g.y);p=vec3(x+cos(a)*r*(.6+.8*u),hi*u-.85*u*u,${ZB}.+(g.z*2.-1.)*1.5-1.2+sin(a)*r*(.8+.9*u));p+=.10*(h.zxy-.5)*(1.+2.*u);lum=p.y>.02?40.+(.40+1.5*pow(g.w,3.)):0.;return p;}
    float q=u/9.;p=vec3(x+(w.x-.5)*(2.+7.*q)+1.1*u*.6,.15+(1.2+3.*w.y)*(1.-exp(-u*.8))*w.z,${ZB}.+(g.z*2.-1.)*(1.6+3.*q));lum=50.+(.55+.35*w.w)*smoothstep(0.,.08,q)*(1.-q);return p;}
  if(h.w<.90){ // mist that lies on the water in the evening, and is carried
    p=vec3(-16.+h.x*90.,.08+.9*h.y*h.y*h.y,1.+h.z*30.);p.x+=mod(uT*.35+g.x*9.,9.);lum=30.+.055;return p;}
  // midges in the last light, close by
  p=uRo+uFw*(2.5+7.*h.z)+vec3((g.x-.5)*7.,(g.y-.42)*3.2,(g.z-.5)*7.);p+=.22*vec3(sin(uT*1.7+g.x*60.),sin(uT*2.3+g.y*60.),cos(uT*1.9+g.z*60.));if(p.y<.1)return p;lum=20.+.55*step(.45,g.w)*pow(sat_(sin(uT*(1.+g.w)+g.x*70.)),3.);return p;}`,
    tone: `ink=tone>4.5?7.:tone>3.5?1.15:0.;thin=tone>4.5?.030:tone>3.5?.42:1.;c=tone<1.5?mix(vec3(1.,.36,.10),vec3(1.,.66,.30),h.y):tone<2.5?mix(vec3(1.,.70,.46),vec3(1.,.90,.76),h.y):tone<3.5?vec3(.95,.46,.34):mix(vec3(1.5,.58,.17),vec3(2.1,1.25,.62),h.y*h.y)*(tone>4.5?.8:1.);`,
  },
  frag: `${AIR}${SKIN}
const vec3 SUN=normalize(vec3(.930,.062,.352));
vec3 heaven(vec3 rd,bool disc){float y=max(rd.y,0.);float d=length(rd-SUN),az=length(rd.xz-SUN.xz);vec3 c=mix(vec3(.70,.20,.075),vec3(.20,.060,.115),smoothstep(0.,.12,y));c=mix(c,vec3(.040,.036,.125),smoothstep(.07,.25,y));c=mix(c,vec3(.004,.012,.046),smoothstep(.22,.60,y));c*=mix(1.,.36,smoothstep(.2,1.7,az));
  c+=vec3(1.25,.46,.13)*exp(-d*3.2)*.50+vec3(1.4,.74,.30)*exp(-d*13.)*.55;
  // two heights of cloud: long ones lying low, on fire underneath, and high thin ones combed by the wind
  float an=atan(rd.x,rd.z);vec2 u=vec2(an*2.6+uT*.004,y*17.);u.x+=.35*n2(vec2(y*30.,an*3.));float a=fbm2(u+vec2(0.,3.)),b=fbm2(u*vec2(1.,1.)+vec2(.10,-.42)+vec2(0.,3.)),m=ss(.50,.74,a)*ss(.02,.07,y)*ss(.46,.20,y),un=sat((a-b)*3.4+.42);
  c=mix(c,mix(vec3(.060,.022,.060),vec3(1.25,.36,.13)*(.35+1.5*exp(-az*1.5)),un*un),m*.86);
  vec2 v=vec2(an*1.5+y*1.3,y*3.4-an*.35)*vec2(1.3,5.);v+=.7*(vec2(n2(v*.6),n2(v*.6+7.))-.5);float ci=fbm2(v+11.);c+=vec3(.70,.24,.32)*ss(.52,.90,ci)*ss(.10,.3,y)*ss(.95,.4,y)*(.10+.55*exp(-az*1.1));
  c+=vec3(.9,.9,1.)*stars(rd,70.)*smoothstep(.30,.60,y)*.8;
  if(disc){float r=length(rd-SUN);c=mix(c,mix(vec3(3.6,1.35,.36),vec3(4.2,2.5,1.15),ss(-.045,.05,rd.y-SUN.y)),ss(.0465,.0445,r)*(1.-.8*m*ss(.0,.04,rd.y-SUN.y+.03)));}
  return c;}
// the far bank: trees, and standing up out of them what is left of the towers
float bank(float an,float f){float h=.010+.013*n2(vec2(an*9.+f*7.,2.))+.007*n2(vec2(an*41.,f))+.003*n2(vec2(an*150.,f+4.)),k=an*26.+f*9.,i=floor(k),r=h1(i*3.7+f*11.);if(r>.66)h=max(h,(.022+.050*h1(i*1.3+f))*(1.-.62*uK.x*h1(i*5.1))*(step(.12,fract(k))*step(fract(k),.62+.3*r)-.15*step(.5,fract(k*3.))*uK.x));return h*(1.-.25*f);}
vec3 beyond(vec3 rd){vec3 c=heaven(rd,true),hz=heaven(normalize(vec3(rd.x,.018,rd.z)),false);float an=atan(rd.x,rd.z);for(int i=0;i<2;i++){float f=float(i),h=bank(an+f*.7,f)*(f<.5?1.:.8);c=mix(c,mix(vec3(.020,.010,.026),hz,.62-.34*f)+vec3(1.,.45,.16)*.12*ss(.004,.0,h-rd.y)*exp(-length(rd.xz-SUN.xz)*1.6),ss(.0008,-.0008,rd.y-h));}return c;}
vec3 steel(Skin k,vec3 rd,int w,float up,vec3 hz){vec3 n=k.n;n.y*=up;vec3 S=SUN,b;float ri=pow(1.-abs(dot(k.n,rd)),3.),d=max(dot(n,S),0.),wr=max(dot(n,normalize(vec3(S.x,.55,S.z))),0.);vec3 sk=mix(vec3(.30,.085,.055),vec3(.055,.045,.13),sat(n.y*.5+.5))+vec3(.42,.13,.05)*sat(-n.y)*.8;sk*=.55+.45*sat(dot(n.xz,S.xz)+.5);
  if(w>=32){ // a raven: black, and where the sun comes through the feathers, not
    float wing=ss(.09,.20,abs(k.q.z)),fe=.6+.4*sin(k.q.x*190.+k.q.z*30.);b=vec3(.007,.005,.012)+sk*.045+vec3(1.,.42,.15)*(ri*.30+d*.10)+vec3(1.,.34,.12)*wing*fe*.05*sat(dot(rd,S)*2.-1.);b+=vec3(.20,.20,.50)*pow(sat(n.y),3.)*.05;return mix(b,hz*.5,1.-exp(-k.t*.007));}
  if(w>=16){vec3 q=k.q*2.62;float a=atan(q.z,q.x),co=q.y*2.88*1.0,r=floor(co*1.0),st=n3(q*3.1)*.5+n3(q*9.)*.3+n3(q*27.)*.2,bl=h2(vec2(floor(a*5.+mod(r,2.)*.5),r+float(w)*9.));b=mix(vec3(.095,.070,.075),vec3(.24,.185,.165),st)*(.65+.7*bl);
    float wet=ss(1.3,.2,k.q.y*2.62+${(TOP - .1).toFixed(2)});b=mix(b,vec3(.030,.045,.022)*(.5+1.4*st),ss(.44,.70,n3(q*vec3(1.4,.7,1.4)+float(w)*3.)+.35*wet-.05+.18*uK.x)*.85);b*=1.-.45*wet;b=b*(sk*2.9+vec3(1.6,.62,.22)*d*1.5)+vec3(1.,.42,.15)*ri*.30*(.3+wr);}
  else{vec3 q=k.q;float a=n3(q*vec3(9.,14.,14.)+float(w)*7.),e=n3(q*47.),f=n3(q*150.);vec3 ru=mix(vec3(.115,.040,.026),vec3(.40,.150,.060),a*.75+e*.35);ru=mix(ru,vec3(.090,.085,.092),ss(.60,.76,n3(q*vec3(5.,9.,5.)+3.))*(1.-uK.x)*.7);ru*=.62+.75*f;if(k.part==1)ru=mix(vec3(.060,.050,.050),vec3(.060,.080,.030),ss(.42,.60,n3(q*13.)))*(.6+.8*e);
    b=ru*(sk*4.0+vec3(1.9,.72,.25)*(d*3.4+wr*.8));b+=vec3(1.35,.52,.16)*(ri*.8*(.35+wr)+pow(max(dot(reflect(rd,k.n),vec3(S.x,S.y*up,S.z)),0.),26.)*.75)*(.55+.7*e);
    // vines have found it too
    float iv=n3(q*vec3(6.,7.,6.)+float(w)*5.)+.30*uK.x-.16*ss(.0,.9,q.y);b=mix(b,(vec3(.020,.036,.014)+vec3(.15,.10,.02)*d)*(.4+1.5*f),ss(.60,.68,iv)*.9);}
  return mix(b,hz,1.-exp(-max(k.t-5.,0.)*.0165));}
vec4 scene(vec3 ro,vec3 rd,vec2 uv){float t=90.,A=uK.x;vec3 c=beyond(rd),hz=heaven(normalize(vec3(rd.x,.02,rd.z)),false)*.8;ivec2 off=ivec2(0);bool wet=rd.y<-.0004;
  if(wet){float g=-ro.y/rd.y;t=min(g,90.);vec3 P=ro+rd*g;vec2 q=P.xz;float fa=exp(-g*.035),px=g*g*.0011;
    // the river: a slow swell, wind on it, and the small quick ones the wind makes
    vec2 n=vec2(0);{vec2 w=q*vec2(.34,.62)+vec2(-uT*.16,uT*.05);float am=.050;for(int i=0;i<8;i++){float e=.09;float a=n2(w),bx=n2(w+vec2(e,0.)),by=n2(w+vec2(0.,e));n+=vec2(bx-a,by-a)/e*am*exp(-px*float(i*i)*.22);w=rot(.62)*w*1.83+vec2(uT*.13*float(i+1),-uT*.09);am*=.80;}}
    float foam=0.;for(int i=0;i<${NS};i++){vec4 f=uPart[i];if(f.x<=.01)continue;for(int j=0;j<2;j++){if(j==1&&(f.z<.5||f.z>1.5))continue;float u=f.x-(f.z>1.5?3.9:j==1?5.35:1.95);if(u<0.||u>12.)continue;vec2 d=q-vec2(j==1?f.w:f.y,${ZB}.);float r=length(d*vec2(f.z>1.5||j==1?.7:1.,1.)),R=u*2.5,fr_=exp(-pow((r-R)*.42,2.))*exp(-u*.26);n+=d/(r+.2)*sin((r-R)*2.6)*fr_*.42;foam+=exp(-max(r-1.5-u*.5,0.)*1.1)*exp(-u*.42)*ss(.35,.75,n2(q*2.6+uT*.6)*.6+n2(q*7.-uT)*.5)+fr_*ss(.55,.8,n2(q*3.3-uT*.5))*.22;}}
    vec3 N=normalize(vec3(-n.x,1.,-n.y)),r=reflect(rd,N);r.y=abs(r.y)+.002;r=normalize(r);float fr=.06+.94*pow(1.-sat(dot(-rd,N)),4.2);vec3 rf=heaven(r,false);float sd=max(dot(r,SUN),0.);rf+=vec3(3.4,1.45,.48)*(pow(sd,900.)*2.6+pow(sd,110.)*.34);float an=atan(r.x,r.z);rf=mix(rf,vec3(.05,.020,.030),ss(.004,-.004,r.y-bank(an,0.)*1.1)*.62);
    // what stands over it, upside down in it
    vec2 wob=vec2(-n.x*rd.z+n.y*rd.x,n.x*rd.x+n.y*rd.z)*.42;off=ivec2(wob*min(uRes.x,uRes.y)*min(1.,6./g+.25));ivec2 z=textureSize(uSkinA,0)-1,i=clamp(ivec2(gl_FragCoord.xy)+off,ivec2(0),z);vec4 a=texelFetch(uSkinA,i,0),b=texelFetch(uSkinB,i,0);int w=int(b.w)/32;if(a.w>0.&&w>=128){Skin k;k.t=a.w;k.n=normalize(a.xyz);k.q=b.xyz;k.part=int(b.w)%32;k.on=1.;k.ao=1.;k.who=w;rf=mix(rf,steel(k,rd,w-128,-1.,hz)*.85,.90);}
    vec3 mu=mix(vec3(.050,.016,.016),vec3(.11,.045,.030),fbm2(q*vec2(.10,.35)+vec2(uT*.03,0.)));c=mix(mu*(.5+.5*fa),rf,fr);c+=(vec3(1.,.62,.40)*.75)*sat(foam);
    // banks of silt the river has left
    float sb=ss(.60,.68,fbm2(q*vec2(.055,.15)+vec2(3.,6.)))*ss(7.,20.,g);c=mix(c,vec3(.070,.034,.030)*(.6+.7*n2(q*4.))+vec3(.5,.2,.07)*.10*n2(q*vec2(1.,9.)),sb*.75);
    for(int j=0;j<=${NS};j++){vec2 d=q-vec2(${(X0 - GAP / 2).toFixed(2)}+float(j)*${GAP.toFixed(2)},${ZB}.);if(abs(d.x)>4.)continue;float r=length(vec2(d.x,max(abs(d.y)-.95,0.)))-.80;c+=vec3(1.,.55,.32)*.20*exp(-abs(r-.10-.05*sin(uT*1.3+d.y*3.))*13.)*step(0.,r)*(.4+n2(q*6.+uT));c*=1.-.35*exp(-max(r,0.)*4.);}
    c=mix(c,hz,1.-exp(-g*.0125));}
  Skin k=skin();if(k.on>0.&&k.who<128&&(!wet||k.t<t+.4)){vec3 b=steel(k,rd,k.who,1.,hz);c=mix(c,b,k.on);if(k.on>.5)t=k.t;}
  // the last of the sun comes through between the plates
  {vec3 e=SUN*uCam;if(e.z>.05){vec2 sp=e.xy/e.z*uF,d=sp-uv;float m=min(uRes.x,uRes.y),o=0.,j=h2(gl_FragCoord.xy+fract(uT)*31.),l=length(d);vec2 st=d*min(1.,.9/max(l,.01))/14.;for(int i=0;i<14;i++){vec2 q=(uv+st*(float(i)+j))*m+uRes*.5;ivec2 z=ivec2(q);if(q.x<0.||q.y<0.||q.x>=uRes.x||q.y>=uRes.y){o+=.5;continue;}o+=texelFetch(uSkinA,z,0).w>0.&&q.y>0.?0.:1.;}o/=14.;c+=vec3(1.15,.42,.13)*pow(o,1.8)*exp(-l*2.9)*.19*ss(-.25,.02,uv.y-sp.y+.22);}}
  return vec4(c*(1.+.05*(h2(gl_FragCoord.xy+fract(uT)*91.)-.5)),t);}
`,
};
