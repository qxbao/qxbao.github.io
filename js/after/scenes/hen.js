// The bone field, by the light of a low sun. The visitor puts one hen together (js/after/digs.js); it gets up and walks, and then the others do. The visitor decides that this is who the town belonged to.
import { S } from '../../life/body.js';
import { find } from '../finds.js';
import { path, SKIN } from '../kit.js';
import { FLOCK, FLOOR, CELL } from '../flock.js';
// the same numbers the ground is drawn with, so that whoever stands here stands on their own shadow
const f = Math.fround, fr = (x) => f(x - Math.floor(x)), h2 = (x, y) => { let a = fr(f(x * f(.1031))), b = fr(f(y * f(.1031))), c = a; const d = f(a * f(b + f(33.33)) + b * f(c + f(33.33)) + c * f(a + f(33.33))); a = f(a + d); b = f(b + d); c = f(c + d); return fr(f(f(a + b) * c)); }, h1 = (n) => { const x = Math.sin(n) * 43758.5453; return x - Math.floor(x); };
const FLOCKS = (() => { const out = []; for (let j = 0; j < 9; j++) for (let i = -13; i < 14; i++) { const x = (i + .5 + .62 * (h2(i + 3, j + 3) - .5)) * CELL[0], z = (j + .5 + .62 * (h2(i + 11, j + 11) - .5)) * CELL[1]; if (Math.hypot(x, z) < 2.6 || z < .4 || Math.abs(x) > z * 1.15 + 6) continue; const id = h2(Math.floor(x * 9), Math.floor(z * 9)) * 97; out.push({ x, z, id, far: Math.hypot(x, z) + 3 * h2(x * 7, z * 7), sc: .86 + .30 * h1(id) }); } return out.sort((a, b) => a.z - b.z); })();
// a hen looks at one thing, and then at another: there is nothing in between
const glance = (t, id) => { const k = Math.floor(t * .9 + id * 7), u = Math.min(1, (t * .9 + id * 7 - k) * 7), a = h1(k * 1.7 + id) - .5, b = h1((k - 1) * 1.7 + id) - .5; return 1.5 * (b + (a - b) * u * u * (3 - 2 * u)); };
// where each piece belongs, measured on the scan, and where it is found: x, y, z, turned by
export const HOME = [[-.139, -.137, .04], [.46, .881, -.055], [.304, .594, .002], [-.03, -.349, -.17], [-.2, -.365, .149], [.062, -.767, -.137], [-.23, -.776, .053]];
export const LOST = [[0, 0, 0, 0], [-.62, -1.02, -.25, 1.9], [.62, -.62, -.15, -2.2], [.98, .12, -.1, 1.3], [-.42, 1.02, -.2, -1.5], [-.60, .75, -.2, 2.5], [.90, -.30, -.2, -1.1]];
const none = new Float32Array(48), mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k), sat = (x) => Math.min(1, Math.max(0, x));
export default {
  id: 'hen', load: (gl) => find(gl, 'hen'), bodies: ['hen', 'hens', '@walk'], quiet: 1,
  // down out of the sky to the one hen, back when they all get up, and then to wherever the visitor's idea is best seen from: [from, at]
  cam(p, s) {
    const h = s.hen || {}, T = s.tall, r = h.read || [0, 0, 0], a = .07 * Math.sin(s.t * .11), up = S(.05, .55, h.rise || 0), dn = S(.78, .90, p);
    let c = [...(T ? [0, -.35, -4.3] : [-.92, .02, -3.3]), ...(T ? [0, -.62, 0] : [-.92, -.02, 0])]; if (p < .27) c = path([[-.2, T ? [0, 7.5, -15, 0, -3.5, 5] : [-5.2, 9, -13, -2.6, -1.2, 9]], [.08, T ? [1.1, -.35, -2.9, 0, -.3, .3] : [2.3, -.62, -1.9, -.6, .05, .5]], [.27, c]], p);
    c = mix(c, T ? [-.5, .5, -6.4, .15, -1.15, 1] : [-2.35, .15, -4.7, -1.62, .30, 3], up); const w = [T ? [0, 1.5, -8.5, 0, -.7, 6] : [-2.9, .9, -6.4, -2.5, 1.5, 8], T ? [-4.5, 1.1, -15, 0, .1, 0] : [-3.0, .35, -7.8, -2.35, 2.0, 0], T ? [-3, 2.2, -14, 0, 0, 8] : [-4.4, .5, -6.8, -2.6, 1.3, 7]]; for (let i = 0; i < 3; i++) c = mix(c, w[i], S(0, 1, r[i]));
    c = mix(c, T ? [0, 1.3, -7, 0, -1.6, 3] : [-2.6, .9, -5.9, -2.0, .35, 7], dn);
    const d = Math.hypot(c[2] - c[5], c[0] - c[3]), q = (a + s.mx * .10); return { ro: [c[0] + Math.sin(q) * d * .5, c[1] + s.my * .25 + .05 * Math.sin(s.t * .3), c[2]], ta: c.slice(3), f: 1.15, roll: .012 * Math.sin(s.t * .09) };
  },
  // the one hen, whole or in pieces; the flock; and those who once stood round them, as large as they must have looked from down there
  solid(p, s) {
    const h = s.hen || {}, r = h.read || [0, 0, 0], t = s.t, fell = 200 * (h.dead || 0) ** 1.6, up = 190 * (h.rise || 0) ** 2.4, go = h.go || 0, st = h.step || 0, T = s.tall, whole = h.whole || 0, idle = whole * (1 - go), feed = r[0] * S(.35, .75, Math.sin(t * .8)) * (.85 + .15 * Math.sin(t * 9));
    const out = [{ of: 'hen', at: [0, 2.1 * r[1], 0], big: 1, act: [2, st, go, feed], be: [1 - S(0, 5, fell), 0, glance(t, .3) * (idle + .25 * go), t * 1.6], loose: (h.part || none).subarray(0, 28) }];
    for (const b of FLOCKS) { const k = S(b.far, b.far + 7, up) * (1 - S(b.far, b.far + 5, fell)); if (T && Math.abs(b.x) > b.z * .5 + 3) continue; const g = go * k, pk = S(.45, .8, Math.sin(t * (.5 + .5 * h1(b.id + 2)) + b.id)) * (1 - go) * k; out.push({ of: 'hens', who: 1, at: [b.x, FLOOR + .95 * b.sc, b.z], big: b.sc, turn: [.35 * (h1(b.id + 6) - .5) + (1 - go) * k * 2 * (h1(b.id + 7) - .5)], act: [2, st + h1(b.id + 4), g, pk], be: [k, b.id, glance(t, b.id) * k, t * 1.6 + b.id] }); }
    const gone = 1 - S(0, 60, fell), m = Math.max(...r); if (m > .02 && gone > .02) { const kind = r[1] >= m ? 1 : r[2] >= m ? 2 : 0, w = r[kind] * gone;
      for (let i = 0; i < [11, 12, 15][kind]; i++) { let o, yaw = 0, bow = 0, step = .12, wide = .92 + .3 * h1(i * 7.1 + 2), sz = 4.35 * (.86 + .24 * h1(i * 4.3 + 8)) * (h1(i * 9.7 + 1) > .82 ? .62 : 1);
        if (kind === 1) { const n = (i + .5) / 12, an = n < .42 ? .08 + n * 2.36 : 1.62 + (n - .42) * 2.5; o = [Math.cos(an) * 13, 0, Math.sin(an) * 11 + 1]; yaw = an + Math.PI; bow = 1.35 * S(-.35, .5, Math.sin(t * .55 - Math.abs(an - 1.57) * .9)); }
        else if (kind === 2) { const z = 4.5 + (i / 15) ** 1.5 * 46; o = [(h1(i * 3.3 + 1) * 2 - 1) * (z + 6) * .9, 0, z]; if (Math.abs(o[0]) < 3 && z < 9) o[0] += 6; step = (h.far || 0) * .16 + h1(i); }
        else { const z = 5 + i * 5.2; o = [(i % 2 ? 1 : -1) * (4.6 + 2 * h1(i)), 0, z]; yaw = i % 2 ? Math.PI : 0; bow = .55 + .5 * Math.sin(t * .4 + i * 2.1); step = .1 + .02 * Math.sin(t * .6 + i); }
        const q = S(i / 40, i / 40 + .6, w); if (q > .02) out.push({ of: '@walk', who: 4 + i, at: [o[0], FLOOR - 9 * (1 - q), o[2]], big: sz, turn: [yaw], step, wide, bow }); } }
    return out;
  },
  look: (p, s) => ({ bloom: .95, echo: .10, expo: 1.0, warm: 0, vig: .42, wide: .5, trip: .08 }),
  knobs: (p, s) => [Math.max(...(s.hen?.read || [0])), 1 - S(.02, .24, p), s.hen?.whole || 0, s.hen?.dead || 0],
  more: (s) => { const h = s.hen, a = h?.part || none; if (h) { const e = h.rise || 0; a.set([190 * e ** 2.4, h.step || 0, h.go || 0, h.far || 0, ...(h.read || [0, 0, 0]), 200 * (h.dead || 0) ** 1.6, .30 + .05 * (h.rise || 0) - .36 * sat((h.dead || 0) * 1.1) - .12 * (h.read?.[1] || 0), sat((h.dead || 0) * 1.5 - .35), 0, 0], 28); } return { 'uPart[0]': a }; },
  dust: { a: 64, n: 1, size: 1.75, gain: 1, firm: 1 },
  frag: `uniform vec4 uPart[12];${SKIN}
${FLOCK}
// what stands between the sun and the sand: a hen from the side, legs at the step it is taking. q.y counts from the ground
float bone(vec2 q,vec2 a,vec2 b,float r){vec2 d=b-a,e=q-a;return length(e-d*sat(dot(e,d)/dot(d,d)))-r;}
float shade(vec2 q,float ph,float go,float w){float l=(length((q-vec2(-.10,.86))/vec2(.46,.30))-1.)*.3;l=min(l,length(q-vec2(.50,1.83))-.10);l=min(l,bone(q,vec2(.28,1.10),vec2(.34,1.75),.055));
  for(int i=0;i<2;i++){float j=float(i),u=fract(ph+j*.5),s=sat((u-.6)/.4),x=u<.6?mix(.30,-.26,u/.6):mix(-.26,.30,s*s*(3.-2.*s));vec2 k=vec2(.06-.10*j,.80),t=mix(vec2(.05-.29*j,.0),vec2(x,.24*sin(3.14159*s)),go),h=mix(vec2(-.12-.27*j,.38),(k+t)*.5+vec2(-.16,.02),go);l=min(l,min(bone(q,k,h,.036),bone(q,h,t,.030)));l=min(l,bone(q,t,t+vec2(.20,.0),.022));}
  return smoothstep(.02+w,-.02-w*.4,l);}
const float SR=.118;
vec3 heaven(vec3 rd,vec3 sun,float night){float y=max(rd.y,0.);vec3 c=mix(vec3(.42,.105,.040),vec3(.085,.020,.040),smoothstep(0.,.13,y));c=mix(c,vec3(.010,.009,.026),smoothstep(.06,.42,y));
  vec3 e=rd-sun;float d=length(e),an=atan(e.y,e.x);float st=pow(n2(vec2(an*3.1+4.,uT*.05+d*.8))*.62+n2(vec2(an*9.+9.,uT*.07+d*2.))*.38,2.6),o=max(d-SR,0.);
  c+=(vec3(1.,.46,.16)*(exp(-o*7.)*.30+st*exp(-o*3.4)*1.55)+vec3(1.,.82,.62)*exp(-o*46.)*1.5+vec3(1.,.20,.08)*exp(-o*2.2)*.10)*smoothstep(SR-.004,SR+.002,d)*(1.-night);c=mix(c,vec3(.004,.002,.006),smoothstep(SR+.002,SR-.003,d)*(1.-night));
  vec2 a_=vec2(atan(rd.x,rd.z)*70.,rd.y*80.),i_=floor(a_),f_=fract(a_)-.5-.6*(vec2(h2(i_),h2(i_+9.))-.5);vec3 sr=vec3(.75,.85,1.)*step(.72,h2(i_+17.))*exp(-dot(f_,f_)*420.)*(.2+2.4*pow(h2(i_+5.),5.))*smoothstep(.06,.3,y)*smoothstep(SR,SR+.12,d);c+=sr*.8*(1.-night);
  vec3 n=1.7*mix(vec3(.030,.045,.095),vec3(.006,.010,.030),smoothstep(0.,.5,y))+sr+vec3(.55,.18,.08)*exp(-y*14.)*.35;return mix(c,n,night);}
// the walls of the pit, far off, layer on layer
float ridge(float a,float k){float x=a*(3.+2.*k)+k*7.;return .030+.028*k+.052*k*smoothstep(.25,.62,n2(vec2(x,k)))+.012*n2(vec2(a*19.,k+4.))+.010*abs(n2(vec2(a*37.+k*5.,k+2.))*2.-1.)-.010*smoothstep(.62,.70,n2(vec2(a*9.+3.,k+6.)))*(.5+k)+.005*n2(vec2(a*83.,k+9.));}
vec4 scene(vec3 ro,vec3 rd,vec2 uv){vec3 sun=normalize(vec3(.41,uPart[9].x-.03,1.));vec4 A=uPart[7],R=uPart[8];float night=uPart[9].y;vec3 c=heaven(rd,sun,night);float az=atan(rd.x,rd.z);vec3 air=heaven(normalize(vec3(rd.x,.012,rd.z)),sun,night)*.72;
  for(int i=0;i<3;i++){float k=2.-float(i),h=ridge(az+.2*k,k);if(rd.y<h&&rd.y>-.02){float g=(h-rd.y)/h,ra=az*(26.+10.*k)+1.4*n2(vec2(az*9.,rd.y*60.)),gu=abs(fract(ra+.8*n2(vec2(ra*.35,k)))-.5)*2.,le=n2(vec2(az*3.+k,rd.y*(230.-50.*k)+5.*n2(vec2(az*5.,k)))),fa=n2(vec2(az*160.,rd.y*420.));float bd=n2(vec2(rd.y*(520.-120.*k)+1.6*n2(vec2(az*14.,k)),k*3.)),sl=smoothstep(.25,.9,n2(vec2(ra*1.6,rd.y*22.)));vec3 wa=mix(vec3(.030,.010,.014),vec3(.20,.060,.036),le*.35+.35*gu*(1.-.4*g)+.30*sl)*(.60+.5*fa)*(.62+.55*smoothstep(.35,.62,bd));wa=mix(wa,vec3(.018,.022,.050)*(.6+le),night);wa+=mix(vec3(1.,.45,.16),hue(.45+k*.1),.4)*thr(abs(fract(rd.y*(150.-32.*k)+1.6*n2(vec2(az*7.,k))-uT*.04)-.5),.07)*(.05+.30*pow(.5+.5*sin(az*9.+uT*.7+k*2.),6.));
    c=mix(air,wa,(.62-.17*k)*mix(1.,.9,night)*smoothstep(-.004,.030+.008*k,rd.y));c+=air*exp(-(h-rd.y)*(300.+200.*fa))*.35*(1.-.8*night);}}
  float t=60.;if(rd.y<-.0005){float tt=(FL-ro.y)/rd.y;vec3 P=ro+rd*tt;vec2 q=P.xz;q.x+=A.w;float dn=n2(q*.33)*.6+n2(q*.9+4.)*.3,rp=sin(q.y*8.5+q.x*1.6+4.*n2(q*.8))*.5+.5,fine=n2(q*31.)*.5+h2(floor(gl_FragCoord.xy*.5)+floor(A.w*40.))*.5;float far=exp(-tt*.020);
    vec2 g=vec2(n2(q*.9+vec2(.12,0.))-n2(q*.9),n2(q*.9+vec2(0.,.12))-n2(q*.9))*2.2+vec2(.18,.95)*(cos(q.y*8.5+q.x*1.6+4.*n2(q*.8)))*.10*far;vec3 n=normalize(vec3(-g.x,1.,-g.y));float li=sat(dot(n,sun)),gl=pow(sat(dot(reflect(rd,n),sun)),5.);
    vec3 sand=mix(vec3(.30,.115,.050),vec3(.46,.22,.10),dn+.25*rp*far)*(.82+.36*fine*far);float sh=0.;if(night<.99){float ty=sun.z/CE.y;for(int j=0;j<5;j++){float zi=floor(P.z/CE.y)+float(j);for(int m=-1;m<2;m++){vec2 i=vec2(0.,zi);float tz=((zi+.5)*CE.y-P.z)/sun.z;i.x=floor((P.x+sun.x*max(tz,0.))/CE.x)+float(m);vec2 o=nest(i);if(length(o)<2.6||o.y<.4)continue;float u=(o.y-P.z)/sun.z;if(u<-.1)continue;float hh=u*sun.y;if(hh>2.4)continue;float r=up_(o);sh=max(sh,(shade(vec2(P.x+sun.x*u-o.x,hh/max(r,.05)),A.y+h2(floor(o*9.)),A.z,.02+.035*u)*smoothstep(.0,.4,r)*(1.-.10*u)));}}
      float u=-P.z/sun.z;if(u>-.2&&A.x>=0.){float hh=u*sun.y;sh=max(sh,.85*step(.5,R.y)*smoothstep(.45+.12*u,-.35,abs(P.x+sun.x*u+.05)-.7-.9*max(0.,2.05-hh))*smoothstep(2.15,1.85,hh)*smoothstep(-.2,1.2,u));sh=max(sh,shade(vec2(P.x+sun.x*u,hh),A.y,A.z,.012+.03*u)*mix(.0,1.,uK.z)*(1.-R.y)*step(hh,2.6)*(1.-smoothstep(0.,5.,R.w)));}}
    for(int i=0;i<7;i++){vec4 w=uPart[i];if(dot(w.xyz,w.xyz)<1e-4)continue;vec2 b=(i==1?vec2(.46,-.055):i==2?vec2(.304,0.):i==3?vec2(-.03,-.17):i==4?vec2(-.2,.149):i==5?vec2(.062,-.137):i==6?vec2(-.23,.053):vec2(-.139,.04))+w.xz,e=P.xz-b;float sl=e.x*.30-e.y;vec2 f=vec2(e.x-.30*min(e.y,0.)*-1.,e.y);sh=max(sh,.9*exp(-f.x*f.x*14.-max(-e.y,0.)*max(-e.y,0.)*2.2-max(e.y,0.)*max(e.y,0.)*40.));}
    sh=max(sh,.75*exp(-dot(P.xz*vec2(1.5,3.),P.xz*vec2(1.5,3.)))*(1.-R.y));
    vec3 s=sand*(vec3(.10,.075,.12)+vec3(1.25,.44,.16)*li*(1.-.92*sat(sh)))+vec3(1.3,.50,.16)*gl*(.08+.26*fine)*(1.-sat(sh));s=mix(s,vec3(.060,.075,.150)*(.6+1.2*dn)*(.35+.9*sat(dot(n,normalize(vec3(-.6,.5,-.3))))),night);{float sn=n2(vec2(q.x*.55-uT*1.3+1.5*n2(q*.6),q.y*2.6+.8*n2(q*.7+uT*.2))),s2=n2(vec2(q.x*1.6-uT*2.6,q.y*6.+3.));s+=vec3(1.,.42,.16)*pow(sn,4.)*(.4+s2)*.6*(1.-.7*sat(sh))*(1.-.8*night)*exp(-tt*.02);float lv=dn*7.+rp*.25;s+=mix(vec3(1.,.5,.18),hue(.88),.3)*thr(abs(fract(lv-uT*.04)-.5),.04+.004*tt)*.22*exp(-tt*.03);}sh*=1.-R.z;
    // where they were carried over seas: the sand turns to water under them
    if(R.z>.001){vec2 w=q*vec2(.8,1.7);float a=n2(w+vec2(uT*.3,uT*.2)),b=n2(w*3.1-uT*.35);vec3 m=normalize(vec3((a-.5)*.16+(b-.5)*.10,1.,(b-.5)*.22+(a-.5)*.10)),rr=reflect(rd,m);rr.y=abs(rr.y);vec3 z=heaven(normalize(rr),sun,night)*mix(.55,.95,pow(1.-sat(-rd.y),4.))*(1.-.45*sat(sh))+vec3(.0,.02,.03);float ed=smoothstep(0.,1.,R.z*2.6-1.3+.9*(n2(q*.23)-.3)+.02*P.z);s=mix(s,z,sat(ed)*(1.-night*.6));}
    // a mound for the one they bow to
    c=mix(air,s,exp(-max(tt-5.,0.)*.0135)*smoothstep(-.0005,-.012,rd.y));t=min(tt,180.);}
  if(R.y>.001){float D=length(ro.xz),tt=-ro.z/max(rd.z,.05);vec3 P=ro+rd*tt;float ax=abs(P.x+.05)+.35*(n2(vec2(P.x*2.,2.))-.5),h=FL+2.12*R.y*(ax<.8?1.:exp(-pow((ax-.8)*.52,1.5)*1.6))-.06*n2(vec2(P.x*9.,5.))*step(.8,ax)-.05;if(P.y<h&&P.y>FL+.03&&ax<6.){float e=sat((h-P.y)*2.);vec3 m=mix(vec3(.10,.034,.020),vec3(.30,.11,.05),n2(vec2(P.x*3.,(P.y-h)*7.))*.6+.4*h2(floor(gl_FragCoord.xy*.5)))*(.7+.9*exp(-(h-P.y)*1.6))*mix(1.,.25,night);m+=vec3(1.7,.75,.25)*exp(-(h-P.y)*22.)*(1.-night)*smoothstep(.05,.5,h-FL);float mb=smoothstep(.03,.40,P.y-FL);c=mix(c,m,max(mb,.0));t=min(t,tt);}
    vec3 k=rd-sun;float hd=length(k),an=atan(k.y,k.x);c+=step(.0,rd.y)*(vec3(1.5,.62,.24)*smoothstep(.30,.335,hd)*exp(-max(hd-.335,0.)*34.)*.30+vec3(.9,.8,.7)*smoothstep(.33,.35,hd)*exp(-max(hd-.35,0.)*15.)*.16+vec3(1.3,.70,.28)*pow(n2(vec2(an*5.+3.,uT*.05))*.65+n2(vec2(an*13.+9.,uT*.08))*.35,3.)*smoothstep(.09,.2,hd)*exp(-hd*2.2)*2.1)*R.y*(1.-night)*(rd.y>0.&&t>50.?1.:0.);}
  // inside the long house there is no sky: only its far end is open
  if(R.x>.001){float tx=((rd.x>0.?12.5:-12.5)-ro.x)/(abs(rd.x)<1e-3?(rd.x>0.?1e-3:-1e-3):rd.x),ty=rd.y>.0?(FL+8.-ro.y)/rd.y:1e3,tw=min(tx,ty);vec3 P=ro+rd*tw;float in_=step(-40.,P.z)*step(tw,150.);float pl=.5+.5*sin(P.z*2.856);vec3 w=(vec3(.10,.060,.045)*(.35+.65*pl)+vec3(.9,.55,.26)*exp(-abs(mod(P.z,7.)-2.)*1.6)*.16)*exp(-tw*.018)+air*(1.-exp(-tw*.012));w*=.65;if(rd.y>=-.0005||tw<t)c=mix(c,w,R.x*in_*(1.-night));if(rd.y<-.0005&&tw<t)t=mix(t,tw+.5,step(.5,R.x));if(rd.y<0.&&tw>=t)c=mix(c,c*.62+vec3(.05,.028,.015),R.x*(1.-night));}
  // the bones themselves: ivory where the last light falls, a red hair of it round their edges, and the bare black of the sky between the ribs
  Skin k=skin();if(k.on>0.&&k.t<t+1.5){float ri=pow(1.-abs(dot(k.n,rd)),2.2),bk=max(dot(k.n,normalize(vec3(sun.x*1.6,sun.y+.5,.25))),0.);vec3 b;
    if(k.who==0){vec3 L=normalize(vec3(-.75,.62,-.62));float d=sat(dot(k.n,L)*.72+.28),sh=ss(.05,.75,k.ao);b=mix(vec3(.16,.030,.045),vec3(1.,.90,.74),ss(.10,.62,d*sh))*(.10+1.45*d*d)*mix(.22,1.,sh);b*=.80+.32*n3(k.q*46.)+.10*n3(k.q*140.);b+=vec3(1.,.38,.12)*(ri*.9+bk*bk*1.1)*mix(.4,1.,sh)*(1.-.75*night);
      // a light goes through the bones when it stands, from the claws up
      b+=vec3(1.,.72,.38)*thr(abs(fract(k.q.y*.55-uT*.16)-.5),.018)*uK.z*.9;{vec4 w=uPart[k.part];if(dot(w.xyz,w.xyz)>1e-4)b+=vec3(1.,.55,.20)*(.10+ri*1.5)*(.55+.45*sin(uT*2.6+float(k.part)));}b=mix(b,b*vec3(.55,.75,1.25),night);}
    else if(k.who==1){float d=sat(dot(k.n,normalize(vec3(-.7,.6,-.6)))*.7+.3);b=mix(vec3(.10,.022,.034),vec3(.86,.66,.50),d*d)*(.12+.80*d*d)+vec3(1.,.34,.10)*(ri*.45+bk*bk*.8)*(1.-.8*night);b=mix(b,b*vec3(.45,.65,1.2),night);b=mix(air,b,exp(-k.t*.030));}
    else{b=vec3(.010,.005,.010)+vec3(1.,.36,.12)*(pow(ri,1.2)*.95+.35*bk)*(.65+.5*h3(floor(k.q*90.)))+vec3(.9,.35,.15)*thr(abs(fract(k.q.y*5.-uT*.12)-.5),.05)*.16;b=mix(air,b,exp(-k.t*.016));}
    c=mix(c,b,k.on);if(k.on>.5)t=min(t,k.t);}
  // coming down through the last of the soil
  c=mix(c,c*vec3(.55,.42,.40),uK.y*.35);return vec4(c,t);}
`,
};
