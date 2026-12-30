// The bone field, by the light of a low sun. The visitor puts one hen together (js/after/digs.js); it gets up and walks, and then the others do. The visitor decides that this is who the town belonged to.
import { S } from '../../life/body.js';
import { find } from '../finds.js';
import { FLOCK } from '../flock.js';
// where each piece belongs, measured on the scan, and where it is found: x, y, z, turned by
export const HOME = [[-.139, -.137, .04], [.46, .881, -.055], [.304, .594, .002], [-.03, -.349, -.17], [-.2, -.365, .149], [.062, -.767, -.137], [-.23, -.776, .053]];
export const LOST = [[0, 0, 0, 0], [-.62, -1.02, -.25, 1.9], [.62, -.62, -.15, -2.2], [.98, .12, -.1, 1.3], [-.42, 1.02, -.2, -1.5], [-.60, .75, -.2, 2.5], [.90, -.30, -.2, -1.1]];
const none = new Float32Array(48), mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k), sat = (x) => Math.min(1, Math.max(0, x));
export default {
  id: 'hen', load: (gl) => find(gl, 'hen'), folk: ['walk'], quiet: 1,
  // down out of the sky to the one hen, back when they all get up, and then to wherever the visitor's idea is best seen from: [from, at]
  cam(p, s) {
    const h = s.hen || {}, T = s.tall, r = h.read || [0, 0, 0], a = .07 * Math.sin(s.t * .11), up = S(.05, .55, h.rise || 0), dn = S(.78, .90, p);
    let c = [...(T ? [0, -.35, -4.3] : [-.92, .02, -3.3]), ...(T ? [0, -.62, 0] : [-.92, -.02, 0])]; c = mix(c, T ? [0, 6.5, -15, 0, -3.5, 5] : [-5.2, 8.2, -13, -2.6, -1.2, 9], 1 - S(0, .24, p));
    c = mix(c, T ? [-.6, 1.6, -9.5, .2, -.9, 3] : [-3.4, 1.5, -6.6, -1.9, .35, 3], up); const w = [T ? [0, 3.4, -13, 0, 0, 8] : [-3.6, 3.2, -10.5, -3.4, 1.7, 8], T ? [-4.5, 1.1, -15, 0, .1, 0] : [-3.1, .72, -11.5, -2.35, 2.2, 0], T ? [-3, 2.2, -14, 0, 0, 8] : [-7.2, 1.6, -11, -3.8, 2.0, 7]]; for (let i = 0; i < 3; i++) c = mix(c, w[i], S(0, 1, r[i]));
    c = mix(c, T ? [0, 2.4, -12, 0, -.6, 5] : [-3.6, 1.7, -8.6, -2.5, .75, 7], dn);
    const d = Math.hypot(c[2] - c[5], c[0] - c[3]), q = (a + s.mx * .10); return { ro: [c[0] + Math.sin(q) * d * .5, c[1] + s.my * .25 + .05 * Math.sin(s.t * .3), c[2]], ta: c.slice(3), f: 1.15, roll: .012 * Math.sin(s.t * .09) };
  },
  look: (p, s) => ({ bloom: .9, echo: .12, expo: .96, warm: .1, vig: .42, wide: .7, trip: .08 }),
  knobs: (p, s) => [Math.max(...(s.hen?.read || [0])), 1 - S(.02, .24, p), s.hen?.whole || 0, s.hen?.dead || 0],
  more: (s) => { const h = s.hen, a = h?.part || none; if (h) { const e = h.rise || 0; a.set([190 * e ** 2.4, h.step || 0, h.go || 0, h.far || 0, ...(h.read || [0, 0, 0]), 200 * (h.dead || 0) ** 1.6, .30 + .05 * (h.rise || 0) - .36 * sat((h.dead || 0) * 1.1) - .12 * (h.read?.[1] || 0), sat((h.dead || 0) * 1.5 - .35), 0, 0], 28); } return { 'uPart[0]': a }; },
  dust: { a: 64, n: 1, size: 1.75, gain: 1, firm: 1 },
  frag: `uniform vec4 uPart[12];
${FLOCK}
// what stands between the sun and the sand: a hen from the side, legs at the step it is taking. q.y counts from the ground
float bone(vec2 q,vec2 a,vec2 b,float r){vec2 d=b-a,e=q-a;return length(e-d*sat(dot(e,d)/dot(d,d)))-r;}
float shade(vec2 q,float ph,float go,float w){float l=(length((q-vec2(-.10,.86))/vec2(.46,.30))-1.)*.3;l=min(l,length(q-vec2(.50,1.83))-.10);l=min(l,bone(q,vec2(.28,1.10),vec2(.34,1.75),.055));
  for(int i=0;i<2;i++){float j=float(i),u=fract(ph+j*.5),s=sat((u-.6)/.4),x=u<.6?mix(.30,-.26,u/.6):mix(-.26,.30,s*s*(3.-2.*s));vec2 k=vec2(.06-.10*j,.80),t=mix(vec2(.05-.29*j,.0),vec2(x,.24*sin(3.14159*s)),go),h=mix(vec2(-.12-.27*j,.38),(k+t)*.5+vec2(-.16,.02),go);l=min(l,min(bone(q,k,h,.036),bone(q,h,t,.030)));l=min(l,bone(q,t,t+vec2(.20,.0),.022));}
  return smoothstep(.02+w,-.02-w*.4,l);}
vec3 heaven(vec3 rd,vec3 sun,float night){float y=max(rd.y,0.),s=max(dot(rd,sun),0.),g=pow(s,6.),lo=smoothstep(.34,.0,sun.y);
  vec3 c=mix(vec3(1.05,.46,.19),vec3(.62,.24,.24),smoothstep(0.,.16,y));c=mix(c,vec3(.16,.20,.36),smoothstep(.08,.42,y));c=mix(c,vec3(.035,.075,.17),smoothstep(.35,.95,y));c+=vec3(1.,.50,.16)*(g*.55+pow(s,40.)*.9);
  vec2 q=rd.xz/(rd.y+.10);float cl=fbm2(q*vec2(.35,1.1)+vec2(uT*.012,3.)),cb=smoothstep(.50,.78,cl)*smoothstep(.02,.16,y)*smoothstep(.9,.3,y);c=mix(c,mix(vec3(.30,.12,.16),vec3(1.5,.66,.26),pow(s,3.))*(.55+.9*(cl-.4)),cb*.75);
  float d=length(rd-sun);{float w=d+.018*sin(atan(rd.y-sun.y,rd.x-sun.x)*7.+uT*.4)+.03*(n2(rd.xy*6.+uT*.12)-.5);c*=vec3(.86,.72,.80);c+=mix(vec3(1.,.55,.20),hue(.40+d*.5),.4)*thr(abs(fract(w*8.-uT*.16)-.5),.045)*exp(-d*1.9)*smoothstep(.10,.14,d)*(.18+.55*pow(.5+.5*sin(d*9.-uT*1.1),5.));}c+=vec3(3.2,1.9,.85)*smoothstep(.098,.092,d);
  vec3 n=1.7*mix(vec3(.030,.045,.095),vec3(.006,.010,.030),smoothstep(0.,.5,y));vec2 a_=vec2(atan(rd.x,rd.z)*70.,rd.y*80.),i_=floor(a_),f_=fract(a_)-.5-.6*(vec2(h2(i_),h2(i_+9.))-.5);n+=vec3(.75,.85,1.)*step(.72,h2(i_+17.))*exp(-dot(f_,f_)*420.)*(.2+2.4*pow(h2(i_+5.),5.))*smoothstep(.02,.2,y);n+=vec3(.55,.18,.08)*exp(-y*14.)*.35;return mix(c,n,night);}
// the walls of the pit, far off, layer on layer
float ridge(float a,float k){float x=a*(3.+2.*k)+k*7.;return .030+.028*k+.052*k*smoothstep(.25,.62,n2(vec2(x,k)))+.012*n2(vec2(a*19.,k+4.))+.010*abs(n2(vec2(a*37.+k*5.,k+2.))*2.-1.)-.010*smoothstep(.62,.70,n2(vec2(a*9.+3.,k+6.)))*(.5+k)+.005*n2(vec2(a*83.,k+9.));}
vec4 scene(vec3 ro,vec3 rd,vec2 uv){vec3 sun=normalize(vec3(.30,uPart[9].x,1.));vec4 A=uPart[7],R=uPart[8];float night=uPart[9].y;vec3 c=heaven(rd,sun,night);float az=atan(rd.x,rd.z);vec3 air=heaven(normalize(vec3(rd.x,.012,rd.z)),sun,night)*.72;
  for(int i=0;i<3;i++){float k=2.-float(i),h=ridge(az+.2*k,k);if(rd.y<h&&rd.y>-.02){float g=(h-rd.y)/h,ra=az*(26.+10.*k)+1.4*n2(vec2(az*9.,rd.y*60.)),gu=abs(fract(ra+.8*n2(vec2(ra*.35,k)))-.5)*2.,le=n2(vec2(az*3.+k,rd.y*(230.-50.*k)+5.*n2(vec2(az*5.,k)))),fa=n2(vec2(az*160.,rd.y*420.));float bd=n2(vec2(rd.y*(520.-120.*k)+1.6*n2(vec2(az*14.,k)),k*3.)),sl=smoothstep(.25,.9,n2(vec2(ra*1.6,rd.y*22.)));vec3 wa=mix(vec3(.060,.022,.028),vec3(.46,.185,.090),le*.35+.35*gu*(1.-.4*g)+.30*sl)*(.60+.5*fa)*(.62+.55*smoothstep(.35,.62,bd));wa=mix(wa,vec3(.018,.022,.050)*(.6+le),night);wa+=mix(vec3(1.,.45,.16),hue(.45+k*.1),.4)*thr(abs(fract(rd.y*(150.-32.*k)+1.6*n2(vec2(az*7.,k))-uT*.04)-.5),.07)*(.05+.30*pow(.5+.5*sin(az*9.+uT*.7+k*2.),6.));
    c=mix(air,wa,(.62-.17*k)*mix(1.,.9,night)*smoothstep(-.004,.030+.008*k,rd.y));c+=air*exp(-(h-rd.y)*(300.+200.*fa))*.35*(1.-.8*night);}}
  float t=60.;if(rd.y<-.0005){float tt=(FL-ro.y)/rd.y;vec3 P=ro+rd*tt;vec2 q=P.xz;q.x+=A.w;float dn=n2(q*.33)*.6+n2(q*.9+4.)*.3,rp=sin(q.y*8.5+q.x*1.6+4.*n2(q*.8))*.5+.5,fine=n2(q*31.)*.5+h2(floor(gl_FragCoord.xy*.5)+floor(A.w*40.))*.5;float far=exp(-tt*.020);
    vec2 g=vec2(n2(q*.9+vec2(.12,0.))-n2(q*.9),n2(q*.9+vec2(0.,.12))-n2(q*.9))*2.2+vec2(.18,.95)*(cos(q.y*8.5+q.x*1.6+4.*n2(q*.8)))*.10*far;vec3 n=normalize(vec3(-g.x,1.,-g.y));float li=sat(dot(n,sun)),gl=pow(sat(dot(reflect(rd,n),sun)),5.);
    vec3 sand=mix(vec3(.30,.115,.050),vec3(.46,.22,.10),dn+.25*rp*far)*(.82+.36*fine*far);float sh=0.;if(night<.99){float ty=sun.z/CE.y;for(int j=0;j<5;j++){float zi=floor(P.z/CE.y)+float(j);for(int m=-1;m<2;m++){vec2 i=vec2(0.,zi);float tz=((zi+.5)*CE.y-P.z)/sun.z;i.x=floor((P.x+sun.x*max(tz,0.))/CE.x)+float(m);vec2 o=nest(i);if(length(o)<2.6||o.y<.4)continue;float u=(o.y-P.z)/sun.z;if(u<-.1)continue;float hh=u*sun.y;if(hh>2.4)continue;float r=up_(o);sh=max(sh,(shade(vec2(P.x+sun.x*u-o.x,hh/max(r,.05)),A.y+h2(floor(o*9.)),A.z,.02+.035*u)*smoothstep(.0,.4,r)*(1.-.10*u)));}}
      float u=-P.z/sun.z;if(u>-.2&&A.x>=0.){float hh=u*sun.y;sh=max(sh,.85*step(.5,R.y)*smoothstep(.45+.12*u,-.35,abs(P.x+sun.x*u+.05)-.7-.9*max(0.,2.05-hh))*smoothstep(2.15,1.85,hh)*smoothstep(-.2,1.2,u));sh=max(sh,shade(vec2(P.x+sun.x*u,hh),A.y,A.z,.012+.03*u)*mix(.0,1.,uK.z)*(1.-R.y)*step(hh,2.6)*(1.-smoothstep(0.,5.,R.w)));}}
    for(int i=0;i<7;i++){vec4 w=uPart[i];if(dot(w.xyz,w.xyz)<1e-4)continue;vec2 b=(i==1?vec2(.46,-.055):i==2?vec2(.304,0.):i==3?vec2(-.03,-.17):i==4?vec2(-.2,.149):i==5?vec2(.062,-.137):i==6?vec2(-.23,.053):vec2(-.139,.04))+w.xz,e=P.xz-b;float sl=e.x*.30-e.y;vec2 f=vec2(e.x-.30*min(e.y,0.)*-1.,e.y);sh=max(sh,.9*exp(-f.x*f.x*14.-max(-e.y,0.)*max(-e.y,0.)*2.2-max(e.y,0.)*max(e.y,0.)*40.));}
    sh=max(sh,.75*exp(-dot(P.xz*vec2(1.5,3.),P.xz*vec2(1.5,3.)))*(1.-R.y));
    vec3 s=sand*(vec3(.16,.15,.24)+vec3(2.6,1.25,.52)*li*(1.-.92*sat(sh)))+vec3(1.5,.62,.20)*gl*(.10+.30*fine)*(1.-sat(sh));s=mix(s,vec3(.060,.075,.150)*(.6+1.2*dn)*(.35+.9*sat(dot(n,normalize(vec3(-.6,.5,-.3))))),night);{float sn=n2(vec2(q.x*.55-uT*1.3+1.5*n2(q*.6),q.y*2.6+.8*n2(q*.7+uT*.2))),s2=n2(vec2(q.x*1.6-uT*2.6,q.y*6.+3.));s+=vec3(1.1,.55,.24)*pow(sn,4.)*(.4+s2)*.9*(1.-.7*sat(sh))*(1.-.8*night)*exp(-tt*.02);float lv=dn*7.+rp*.25;s+=mix(vec3(1.,.5,.18),hue(.88),.3)*thr(abs(fract(lv-uT*.04)-.5),.04+.004*tt)*.22*exp(-tt*.03);}sh*=1.-R.z;
    // where they were carried over seas: the sand turns to water under them
    if(R.z>.001){vec2 w=q*vec2(.8,1.7);float a=n2(w+vec2(uT*.3,uT*.2)),b=n2(w*3.1-uT*.35);vec3 m=normalize(vec3((a-.5)*.16+(b-.5)*.10,1.,(b-.5)*.22+(a-.5)*.10)),rr=reflect(rd,m);rr.y=abs(rr.y);vec3 z=heaven(normalize(rr),sun,night)*mix(.55,.95,pow(1.-sat(-rd.y),4.))*(1.-.45*sat(sh))+vec3(.0,.02,.03);float ed=smoothstep(0.,1.,R.z*2.6-1.3+.9*(n2(q*.23)-.3)+.02*P.z);s=mix(s,z,sat(ed)*(1.-night*.6));}
    // a mound for the one they bow to
    c=mix(air,s,exp(-max(tt-5.,0.)*.0135)*smoothstep(-.0005,-.012,rd.y));t=min(tt,180.);}
  if(R.y>.001){float D=length(ro.xz),tt=-ro.z/max(rd.z,.05);vec3 P=ro+rd*tt;float ax=abs(P.x+.05)+.35*(n2(vec2(P.x*2.,2.))-.5),h=FL+2.12*R.y*(ax<.8?1.:exp(-pow((ax-.8)*.52,1.5)*1.6))-.06*n2(vec2(P.x*9.,5.))*step(.8,ax)-.05;if(P.y<h&&P.y>FL+.03&&ax<6.){float e=sat((h-P.y)*2.);vec3 m=mix(vec3(.10,.034,.020),vec3(.30,.11,.05),n2(vec2(P.x*3.,(P.y-h)*7.))*.6+.4*h2(floor(gl_FragCoord.xy*.5)))*(.7+.9*exp(-(h-P.y)*1.6))*mix(1.,.25,night);m+=vec3(1.7,.75,.25)*exp(-(h-P.y)*22.)*(1.-night)*smoothstep(.05,.5,h-FL);float mb=smoothstep(.03,.40,P.y-FL);c=mix(c,m,max(mb,.0));t=min(t,tt);}
    vec3 k=rd-sun;float hd=length(k),an=atan(k.y,k.x);c+=step(.0,rd.y)*(vec3(1.5,.62,.24)*smoothstep(.30,.335,hd)*exp(-max(hd-.335,0.)*34.)*.42+vec3(.9,.8,.7)*smoothstep(.33,.35,hd)*exp(-max(hd-.35,0.)*15.)*.16+vec3(1.3,.70,.28)*pow(n2(vec2(an*5.+3.,uT*.05))*.65+n2(vec2(an*13.+9.,uT*.08))*.35,3.)*smoothstep(.09,.2,hd)*exp(-hd*2.2)*2.1)*R.y*(1.-night)*(rd.y>0.&&t>50.?1.:0.);}
  // inside the long house there is no sky: only its far end is open
  if(R.x>.001){float tx=((rd.x>0.?12.5:-12.5)-ro.x)/(abs(rd.x)<1e-3?(rd.x>0.?1e-3:-1e-3):rd.x),ty=rd.y>.0?(FL+8.-ro.y)/rd.y:1e3,tw=min(tx,ty);vec3 P=ro+rd*tw;float in_=step(-40.,P.z)*step(tw,150.);float pl=.5+.5*sin(P.z*2.856);vec3 w=(vec3(.10,.060,.045)*(.35+.65*pl)+vec3(.9,.55,.26)*exp(-abs(mod(P.z,7.)-2.)*1.6)*.16)*exp(-tw*.018)+air*(1.-exp(-tw*.012));w*=.65;if(rd.y>=-.0005||tw<t)c=mix(c,w,R.x*in_*(1.-night));if(rd.y<-.0005&&tw<t)t=mix(t,tw+.5,step(.5,R.x));if(rd.y<0.&&tw>=t)c=mix(c,c*.62+vec3(.05,.028,.015),R.x*(1.-night));}
  // coming down through the last of the soil
  c=mix(c,c*vec3(.55,.42,.40),uK.y*.35);return vec4(c,t);}
`,
};
