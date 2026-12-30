// A pocket watch, and the hall inside it (js/after/clock.js). It is as still as a church until somebody winds it (js/after/digs.js).
import { S } from '../../life/body.js';
import { find, EARTH } from '../finds.js';
import { WHEELS, GATE, GLASS } from '../clock.js';
const rest = [0, 0, 0, 0], none = new Float32Array(48), mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
export default {
  id: 'watch', load: (gl) => find(gl, 'watch', 'beat', 'heart', 'ribs'), folk: ['walk', 'run'], quiet: 1,
  // through its face, as through a round window; then to wherever the visitor's idea happens
  cam(p, s) {
    const T = s.tall, r = s.watch?.read || [0, 0, 0], q = S(-.06, .27, p), x = T ? 0 : -1.75; let c = [x * S(.5, 1, q), .1, -21 + 14.6 * q, x * S(.5, 1, q), T ? -.75 : .1, 0]; if (T) { c[2] -= 1.6 * S(.6, 1, q); }
    const w = [T ? [0, -.6, -9.4, 0, -1.5, 0] : [-1.9, -.5, -7.6, -1.6, .15, 0], T ? [0, 7.5, -18, 0, -2.6, 1] : [-4.2, 4.0, -11.5, -2.3, -.6, 3], T ? [0, .6, -15.5, 0, .1, 2] : [-3.2, .2, -10.6, -2.4, 1.1, 2]]; for (let i = 0; i < 3; i++) c = mix(c, w[i], S(0, 1, r[i]));
    const a = .05 * Math.sin(s.t * .12) + s.mx * .09, d = 6; return { ro: [c[0] + Math.sin(a) * d, c[1] + .10 * Math.sin(s.t * .17) + s.my * .35, c[2]], ta: c.slice(3), f: 1.15, roll: .015 * Math.sin(s.t * .08) };
  },
  look: (p, s) => ({ bloom: .95, echo: .30 * (1 - Math.max(...(s.watch?.read || [0]))), expo: 1.05, warm: 0, vig: .42, wide: .6 }),
  knobs: (p, s) => [s.watch?.believed || 0, S(-.06, .27, p), s.watch?.in || 0, s.watch?.dead || 0],
  more(s) { const o = s.watch, a = o?.part || none; if (o) a.set([...o.read, o.dead, o.turn, o.live, S(-.06, .27, o.p || 0), o.hand], 0); return { uGear: o?.gear || rest, uTime: rest, 'uPart[0]': a }; },
  dust: { a: 65, n: 1, size: 1.5, gain: 1, firm: 1 },
  frag: `uniform vec4 uPart[12];
#define sat_ sat
${EARTH}${WHEELS}
const vec3 LP=vec3(1.5,6.5,34.);const vec2 DC=vec2(.6,2.4);const float DR=8.2;
// how much of the moon reaches a place
float moon(vec3 P,float turn){vec3 d=LP-P;float k=(${GLASS.toFixed(1)}-P.z)/d.z;vec2 g=P.xy+d.xy*k-DC;float v=smoothstep(DR,DR-.5,length(g));if(v<.01)return 0.;for(int i=2;i<NG;i++){vec4 a=gA(i);if(a.z<P.z+.02)continue;vec2 q=P.xy+d.xy*((a.z-P.z)/d.z)-a.xy;if(dot(q,q)>a.w*a.w*1.1)continue;v*=smoothstep(-.03,.05,cog(q,a.w,gB(i),turn));if(v<.01)return 0.;}return v;}
vec4 hall(vec3 ro,vec3 rd,float live,float dead,float gild){vec4 M=uPart[1];float turn=M.x;vec3 blue=vec3(.42,.62,.95)*mix(1.,.16,dead),c=vec3(.004,.007,.014);float t=60.;
  // the dial, from behind: the figures run the other way
  float k=(${GLASS.toFixed(1)}-ro.z)/rd.z;vec3 P=ro+rd*k;vec2 q=(P.xy-DC)/DR;q.x=-q.x;float r=length(q);
  if(rd.z>0.&&r<1.06){float f=max(face(q),hands(q,M.w)),mo=exp(-dot(P.xy-DC-vec2(.9,2.6),P.xy-DC-vec2(.9,2.6))*.045),cl=fbm2(P.xy*.22+vec2(uT*.02,0.));vec3 gl=blue*(.20+1.15*mo)*(.62+.62*cl);c=mix(gl,gl*.03+vec3(.004,.006,.01),f);c+=blue*exp(-abs(r-1.)*60.)*.25;if(r>1.)c=blue*.04*exp(-(r-1.)*40.);t=k;}
  // the floor: a plate polished in circles, with the shadows of the wheels turning on it
  if(rd.y<-.001){float g=(-3.3-ro.y)/rd.y;if(g<t){vec3 F=ro+rd*g;if(F.z<${GLASS.toFixed(1)}){vec2 u=F.xz/.62;vec2 e=fract(u)-.5;float pl=.5+.16*cos(length(e)*46.)+.30*cos(atan(e.y,e.x)*2.+u.x+u.y)*smoothstep(.5,.1,length(e)),v=moon(F,turn),fr=pow(1.-sat(-rd.y),3.);c=vec3(.010,.012,.018)+blue*v*(.10+.22*pl)*(.5+1.6*fr)+vec3(.9,.55,.2)*live*(.030+.05*pl)*exp(-dot(F.xz-vec2(0.,-.5),F.xz-vec2(0.,-.5))*.09);t=g;}}}
  // the wheels, from the farthest to the nearest
  for(int i=NG-1;i>=0;i--){vec4 a=gA(i),b=gB(i);float g=(a.z-ro.z)/rd.z;if(g<.05||g>t)continue;vec2 w=ro.xy+rd.xy*g-a.xy;if(dot(w,w)>a.w*a.w*1.3)continue;float d=cog(w,a.w,b,turn),px=.0016*g;
    // its thickness, seen where one looks past the edge
    vec2 sh=w-rd.xy/rd.z*-.16;float d2=cog(sh,a.w,b,turn);if(d<px||d2<px){float an=atan(w.y,w.x),br=.5+.5*sin(length(w)*70.),li=exp(-max(-d,0.)*22.);vec3 m=mix(vec3(.010,.014,.024),vec3(.055,.034,.014),.35+.65*live)*(.6+.5*br);
      float to=sat(dot(normalize(w+1e-4),normalize(LP.xy*vec2(.3,1.)-a.xy))*.6+.4);m+=blue*li*to*(i<2?.12:.34);m+=vec3(1.,.62,.22)*live*(.05+.32*pow(.5+.5*cos(an*2.-1.2+length(w)*.1),6.)*(.4+.6*br))*exp(-dot(w+a.xy,w+a.xy)*.018)*(i<2?.35:1.);
      if(d>=px)m=blue*.10*to+vec3(1.,.6,.2)*.10*live;m+=vec3(1.7,.10,.16)*smoothstep(a.w*.085,a.w*.05,length(w))*smoothstep(a.w*.02,a.w*.05,length(w))*(.35+1.1*live)*(1.-.6*dead);float aa=smoothstep(px,-px,min(d,d2));c=mix(c,m*mix(1.,.9,g*.02)+blue*.010*g*.1,aa);if(aa>.5)t=min(t,g);}}
  // the shade the balance throws on what is behind it
  {float g=-ro.z/rd.z;vec2 w=ro.xy+rd.xy*g;float r=length(w-vec2(.10,-.12));if(g>0.&&g<t){c*=1.-.62*smoothstep(.30,.0,abs(r-1.62))-.25*smoothstep(1.7,.6,r);}}
  // and the light itself, standing in the dust
  float j=h2(gl_FragCoord.xy+fract(uT)*61.),l=min(t,18.),s=0.;const int NS=13;for(int i=0;i<NS;i++){float g=l*(float(i)+j)/float(NS);vec3 A=ro+rd*g;if(A.z>${(GLASS - .2).toFixed(1)})break;s+=moon(A,turn)*(.55+.9*n2(A.xy*.8+vec2(uT*.05,A.z*.5)));}c+=blue*s/float(NS)*l*.021;return vec4(c,t);}
// held against somebody: warm, dark, and lit from the heart
vec3 chest(vec3 ro,vec3 rd,float b,float dead){vec2 u=rd.xy/rd.z;vec2 h=(vec3(.35,.75,-3.4)-ro).xy/(-3.4-ro.z);float d=length(u-h),f=fbm2(u*3.+vec2(0.,uT*.04)),v=abs(n2(u*7.+f*3.)-.5);vec3 c=vec3(.030,.006,.010)+vec3(1.,.14,.07)*exp(-d*d*4.)*(.16+.30*b)*(.5+f)*(1.-.85*dead);c+=vec3(.6,.05,.06)*exp(-v*34.)*exp(-d*2.4)*.13*(.4+b)*(1.-.8*dead);return c+vec3(.10,.05,.16)*smoothstep(.2,1.4,d)*.35*f;}
// the dial laid down like a square in a town, at night, and the hand going over it like the beam of a lighthouse
vec4 plaza(vec3 ro,vec3 rd,float live){vec4 M=uPart[1];float y=max(rd.y,0.);vec3 c=mix(vec3(.040,.11,.15),vec3(.008,.014,.045),smoothstep(0.,.40,y))+vec3(.10,.30,.34)*exp(-y*13.)*.5;{vec3 m=normalize(vec3(uRes.x>uRes.y?.30:.12,uRes.x>uRes.y?.13:.26,1.));float d=length(rd-m);c+=vec3(.75,.92,1.)*smoothstep(.052,.048,d)*(.8+.4*n2(rd.xy*60.))+vec3(.18,.36,.42)*exp(-d*7.)*.6;}vec2 s=vec2(atan(rd.x,rd.z)*46.,asin(rd.y)*46.),i=floor(s),f=fract(s)-.5-.6*(vec2(h2(i+2.),h2(i+7.))-.5);c+=vec3(.8,1.,1.)*step(.80,h2(i))*exp(-dot(f,f)*300.)*(.2+1.6*h2(i+4.));float t=60.;
  if(rd.y<-.001){t=(-2.8-ro.y)/rd.y;vec3 P=ro+rd*t;vec2 q=(P.xz-vec2(0.,3.))/12.;float r=length(q);if(r<1.){float g=face(q),ha=hands(q,M.w),a=atan(q.x,q.y),be=mod(M.w-a,6.28318),lit=exp(-be*1.5)*live*smoothstep(0.,.02,be),sl=h2(floor(q*170.));vec2 co=vec2(atan(q.y,q.x)*9.,r*16.);float st=smoothstep(.02,.07,min(min(fract(co.x),1.-fract(co.x)),min(fract(co.y),1.-fract(co.y))));vec3 fl=mix(vec3(.026,.046,.060),vec3(.060,.090,.105),n2(co*1.3))*(.55+.45*st)*(.85+.3*sl);fl+=vec3(1.,.70,.30)*lit*(.10+.35*st)*(.45+.8*r);c=mix(fl,vec3(.95,.66,.30)*(.30+1.9*lit)+vec3(.02,.05,.06),g);c=mix(c,vec3(1.8,1.25,.62)*(.35+.65*live),ha);c=mix(c,vec3(.03,.08,.11),1.-exp(-max(t-14.,0.)*.03));}
    else{ // under it, a sea of cloud with the moon on it
      float e=(r-1.),k=(-14.-ro.y)/rd.y;vec2 a=(ro+rd*k).xz*.045+vec2(uT*.012,0.);float f=fbm2(a*1.3+fbm2(a*2.1)*.9),f2=fbm2(a*1.3+fbm2(a*2.1)*.9+vec2(.05,.09));vec3 cl=mix(vec3(.006,.016,.030),vec3(.16,.30,.36),smoothstep(.28,.78,f))*(.55+3.2*max(f-f2,-.12));c=mix(cl,vec3(.090,.26,.32),1.-exp(-k*.0085));c*=smoothstep(-.02,.30,e)*.7+.3;c+=vec3(.10,.24,.26)*exp(-max(e,0.)*60.)*.5;}}
  // the beam over their heads
  float tb=(-1.2-ro.y)/rd.y;if(tb>0.&&tb<t){vec2 q=((ro+rd*tb).xz-vec2(0.,3.))/12.;float be=mod(M.w-atan(q.x,q.y),6.28318);c+=vec3(1.,.72,.34)*exp(-be*4.)*smoothstep(1.05,.7,length(q))*.10*live;}return vec4(c,t);}
// a wheel to run in
vec4 mill(vec3 ro,vec3 rd,float live){vec4 M=uPart[1];vec2 C=vec2(0.,4.3);float R=7.35,turn=M.w*1.6;vec2 u=rd.xy/rd.z;float h=fbm2(u*vec2(1.6,3.)+vec2(uT*.03,0.)),fl=.85+.15*sin(uT*7.)*live;vec3 c=mix(vec3(.95,.20,.07),vec3(.30,.03,.06),smoothstep(-.35,.75,u.y+.25*h))*(.42+.55*h)*fl+vec3(1.4,.55,.16)*exp(-dot(u-vec2(.22,.1),u-vec2(.22,.1))*5.)*.8;float t=60.;
  // what turns behind it
  for(int i=NG-1;i>1;i--){vec4 a=gA(i);float g=(a.z+7.-ro.z)/rd.z;vec2 w=ro.xy+rd.xy*g-a.xy*1.25;float d=cog(w,a.w*1.25,gB(i),M.x);c=mix(c,vec3(.12,.018,.020)*(1.+.5*h),smoothstep(.03,-.03,d)*.86);}
  // the hands, coming round
  float g=(5.2-ro.z)/rd.z;vec2 w=(ro.xy+rd.xy*g-C)/7.9;float ha=hands(w,M.w*1.0);c=mix(c,vec3(.020,.004,.006),ha);if(ha>.5)t=g;
  g=(4.4-ro.z)/rd.z;w=ro.xy+rd.xy*g-C;float r=length(w),a=atan(w.y,w.x)-turn,te=max(r-(R+1.1),R-r);te=min(te,max(R-.28-.0*r-r+.0,r-R)+.0*a);float th=R+1.1+.45*smoothstep(-.3,.3,sin(a*40.));te=max(r-th,R-r);if(te<0.){float rv=length(vec2(fract(a*40./6.28318)-.5,(r-R-.55)*1.6));c=vec3(.045,.010,.010)+vec3(1.4,.42,.12)*exp(-(r-R)*9.)*.55+vec3(.9,.25,.08)*smoothstep(.16,.10,rv)*.12;t=g;}
  // the inside of the rim, which is the ground they have
  vec2 o=ro.xy-C;float A=dot(rd.xy,rd.xy),B=dot(o,rd.xy),D=B*B-A*(dot(o,o)-R*R);if(D>0.){float x=(-B+sqrt(D))/A;vec3 P=ro+rd*x;if(P.z>-1.6&&P.z<4.4){vec2 e=P.xy-C;float an=atan(e.y,e.x)-turn,s=fract(an*60./6.28318),sl=smoothstep(.0,.10,s)*smoothstep(1.,.86,s);vec3 n=vec3(-e/R,0.);float ba=sat(.35+(P.z+1.6)/6.);c=mix(vec3(.030,.006,.008),vec3(.30,.085,.040),sl*ba)*(.7+.6*n2(vec2(an*30.,P.z*4.)))+vec3(1.3,.42,.12)*(1.-sl)*.20*ba;c*=.65+.8*sat(n.y);t=x;}
    }
  g=(-1.6-ro.z)/rd.z;w=ro.xy+rd.xy*g-C;r=length(w);if(r>R&&r<R+.42){c=vec3(.016,.004,.006)+vec3(1.5,.5,.16)*exp(-(r-R)*24.)*.5;t=g;}else if(r>=R+.42)c*=.10*exp(-(r-R-.42)*.9);return vec4(c,t);}
vec4 scene(vec3 ro,vec3 rd,vec2 uv){vec4 R=uPart[0],M=uPart[1];float live=M.y*(1.-R.w),in_=M.z;float b=fract(uT*1.05);b=(exp(-pow((b-.10)/.07,2.))+.55*exp(-pow((b-.32)/.08,2.)))*(1.-R.w);float w=max(R.x,max(R.y,R.z));vec4 o=vec4(0,0,0,60);
  if(w<.995){o=hall(ro,rd,live,R.w,uK.x);o.rgb*=mix(.30,1.20,ss(.05,.50,max(o.r,max(o.g,o.b))));}
  if(R.x>.005){o.rgb=mix(o.rgb,chest(ro,rd,b,R.w),R.x);o.a=mix(o.a,60.,step(.3,R.x));}
  float dis=.35*(n2(uv*5.)-.5)+.5;if(R.y>.005){vec4 q=plaza(ro,rd,live);float m=smoothstep(dis-.2,dis+.2,R.y*1.5-.25);o.rgb=mix(o.rgb,q.rgb*mix(1.,.4,R.w),m);if(m>.5)o.a=q.a;}
  if(R.z>.005){vec4 q=mill(ro,rd,live);float m=smoothstep(dis-.2,dis+.2,R.z*1.5-.25);o.rgb=mix(o.rgb,q.rgb*mix(1.,.25,R.w),m);if(m>.5)o.a=q.a;}
  // still outside: the ground, and in it a round window with all this behind
  if(ro.z<${GATE.toFixed(1)}&&in_<.98){float g=(${GATE.toFixed(1)}-ro.z)/rd.z;vec2 q=(ro.xy+rd.xy*g)/(5.2*.425);float r=length(q);if(rd.z<=0.||r>1.){o.rgb=earth(ro*vec3(.3,.3,.12),rd,uv,vec3(.35,.55,.95),vec2(0.))*(3.2+3.*exp(-(r-1.)*.9))+vec3(.30,.50,.9)*exp(-(r-1.)*2.2)*.09;o.a=60.;}else{float f=face(q);o.rgb=mix(o.rgb*(.55+.45*in_)+vec3(.05,.085,.15)*(1.-in_)*(.4+.6*q.y+.3),vec3(.006,.008,.014),f*.94);o.a=60.;}}
  return o;}
`,
};
