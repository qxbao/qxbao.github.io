// What the main thing of a scene stands in: the crowded rooms of a cell, further and further off. And the walk round it that scrolling makes.
import { S } from './body.js';
// keys: [p, how far (1: where one looks at it from), how far round, how high]. Between them the way is smooth, and it rests on each
export function tour(p, keys) { let i = 0; while (i < keys.length - 2 && p > keys[i + 1][0]) i++; const a = keys[i], b = keys[i + 1], k = S(a[0], b[0], p); return [1, 2, 3].map((n) => a[n] + (b[n] - a[n]) * k); }
// the camera for it: x, y is where the middle of the picture lies beside the thing, d how far away
// it never quite stands still: while nobody plays, the middle of the walk goes on round
const drift = (p, s) => (s?.loose ?? 0) * (S(.34, .72, p) * 2 - 1);
export function round(p, s, keys, { d, x = 0, y = 0, sway = .1, f = 1.05, roll = 0, wander = .42 }) { const w = drift(p, s), [D0, A, H] = tour(p, keys), D = D0 * (1 - .13 * w), a = A + wander * w + sway * Math.sin(s.t * .09) + s.mx * .18, c = Math.cos(a), n = Math.sin(a), r = d * D; x *= .35 + .65 * Math.min(1, D);
  return { ro: [x * c + n * r, y + H + .4 + s.my * .8, x * n - c * r], ta: [x * c, y + s.my * .1, x * n], f, roll }; }
// the same for a thing that lies flat: nearer or further from it, and to one side
export function stroll(c, p, keys, s) { const w = drift(p, s), [D0, X0, Y] = tour(p, keys), D = D0 * (.93 - .17 * w), X = X0 + .8 * w; return { ...c, ro: c.ro.map((v, i) => c.ta[i] + (v - c.ta[i]) * D + [X, Y, 0][i]), ta: c.ta.map((v, i) => v + [X * .55, Y * .4, 0][i]) }; }
const HEAD = `vec3 around(vec3 ro,vec3 rd,float px){vec3 o=vec3(0);`;
const each = (n, z, gap, body) => `for(int i=${n - 1};i>=0;i--){float f=float(i),t=${z.toFixed(2)}+${gap.toFixed(2)}*f;vec3 P=ro+rd*(t+length(ro.xz))/max(dot(rd,-normalize(vec3(ro.x,0.,ro.z))),.2);vec2 u=vec2(dot(P.xz,normalize(vec2(-ro.z,ro.x)))*-1.,P.y);float w=.010+(t+length(ro.xz))*px*.9,fog=exp(-f*.42);${body}}return o;}`;
// sheets folded on each other, studded on both faces with other workshops at work
export const SHEETS = HEAD + each(4, 7, 5, `
  vec2 q=u+f*vec2(7.3,3.1);q+=2.4*(vec2(n2(q*.11+f*3.),n2(q*.11+9.+f))-.5)*vec2(1.,2.4);float v=q.y*.30,k=floor(v),d=(fract(v)-.5)/.30,s=sign(d);float lum=thr(abs(d)-.24,w)*.55+.10*ss(.24,.10,abs(d));
  float x=q.x/.66+k*.37+s*.21,j=floor(x);vec2 e=vec2((fract(x)-.5)*.66,abs(d)-.56-.05*h2(vec2(j,k)));float r=length(e),has=step(.24,h2(vec2(j*1.7,k+s*3.))),b=.23+.05*h2(vec2(j,k+5.));
  lum+=has*(ss(b+w,b-w,r)*(.10+.32*n2(q*7.+j))+thr(r-b,w)*.55);o=o*(1.-.55*max(ss(.26,.22,abs(d)),has*ss(b,b-.03,r)))+vec3(.42,.60,.95)*lum*fog*.62;`);
// thread wound on spools: the same thread, packed away
export const SPOOLS = HEAD + each(4, 4, 3.6, `
  vec2 q=u*1.15+f*vec2(9.7,4.3);vec2 g=floor(q);float lum=0.,cover=0.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 n=g+vec2(x,y),c=n+.5+.52*(vec2(h2(n+f*7.),h2(n+31.))-.5);float a=n2(c*.34+f*2.)-.5;float on=ss(.13,.08,abs(a));if(on<=0.)continue;
    vec2 e=rot(h2(n+5.)*6.28)*(q-c);float r=length(e*vec2(1.,1.18)),R=.36,m=ss(R+w,R-w,r);lum=mix(lum,(.05+.16*pow(r/R,3.)+.55*thr(abs(e.y+.10*cos(e.x*4.))-.13,w*1.3))*on,m)+thr(r-R,w*1.2)*.42*on;cover=max(cover,m*on);}
  float a=n2(q*.34+f*2.)-.5;lum+=thr(a,.010+w*.3)*.36*(1.-cover);o=o*(1.-.7*cover)+vec3(.40,.60,.98)*lum*fog*.80;`);
// neighbours: grown chains, each rolled up in its own way, shoulder to shoulder
export const CROWD = HEAD + each(4, 5, 4, `
  vec2 q=u*.52+f*vec2(5.7,8.3)+uT*.012*(1.+f)*vec2(1.,-.6);vec2 g=floor(q);float lum=0.,cover=0.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 n=g+vec2(x,y),c=n+.5+.5*(vec2(h2(n+f*7.),h2(n+31.))-.5);if(h2(n+11.)<.22)continue;vec2 e=q-c;float th=atan(e.y,e.x),s=h2(n+2.)*20.,R=(.25+.17*h2(n+3.))*(1.+.13*sin(th*3.+s)+.08*sin(th*5.-s*2.));float r=length(e)-R,m=ss(w*.6,-w*.6,r);
    vec2 v=e*9.+s+1.3*vec2(n2(e*7.+s),n2(e*7.+s+4.));float co=thr(abs(fract(n2(v*.55)*4.)-.5)-.22,.10);lum=mix(lum,.035+.20*co*(.4+.6*ss(.0,-.25,r))+.30*exp(r*16.),m)+thr(r,w*.55)*.40;cover=max(cover,m);}
  o=o*(1.-.75*cover)+vec3(.44,.62,.98)*lum*fog*.55;`);
// others of its kind, adrift
export const ADRIFT = HEAD + each(3, 26, 22, `
  vec2 q=u*.052+f*vec2(3.7,1.3)+uT*vec2(.004,-.010)*(1.+.5*f);vec2 g=floor(q);float lum=0.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 n=g+vec2(x,y),c=n+.5+.45*(vec2(h2(n+f*7.),h2(n+31.))-.5);if(h2(n+13.)<.35)continue;vec2 e=rot((h2(n+4.)-.5)*3.4+.25*sin(uT*.2+n.x*4.))*(q-c)/.052;float W=w*1.3;
    vec2 h=vec2(abs(e.x),abs(e.y-5.8));float cap=max(h.x-2.15,h.x*.5+h.y*.86-3.4);lum+=thr(cap,W)*.7+ss(0.,-2.2,cap)*.10+ss(W,-W,cap)*.05;lum+=(thr(h.x-(2.15-h.y*.62)*step(h.y,1.4),W)*step(cap,0.)*.18);
    float ta=max(abs(e.x)-.42,abs(e.y+.6)-3.0);lum+=ss(W,-W,ta)*(.16+.22*step(.5,fract(e.y*1.7)))+thr(ta,W)*.35;lum+=ss(W,-W,max(abs(e.x)-1.05,abs(e.y+3.9)-.22))*.4;
    float kx=2.7,ky=-1.0;vec2 a=vec2(abs(e.x),e.y);float l1=seg2(a,vec2(.9,-3.8),vec2(kx,ky)),l2=seg2(a,vec2(kx,ky),vec2(4.3,-5.6));lum+=(thr(l1,W*.7)+thr(l2,W*.7))*.34;}
  o+=vec3(.58,.76,1.)*lum*fog*.34;`);
// the folds of the passage the egg is travelling down, and the hair on them that moves it on
export const FOLDS = `vec3 around(vec3 ro,vec3 rd,float px){vec3 o=vec3(0);for(int i=5;i>=0;i--){float f=float(i),z=1.5+2.2*f,t=(z-ro.z)/rd.z;vec3 P=ro+rd*t;float a=atan(P.y,P.x),r=length(P.xy*vec2(.80,1.)),n=n2(vec2(cos(a),sin(a))*1.6+vec2(f*4.+9.,f*7.+9.+uT*.04))+.5*n2(vec2(cos(a),sin(a))*4.2+vec2(20.-f*3.,f+9.+uT*.06)),R=4.7+.42*f+1.9*(n-.75)+.35*sin(a*(5.+f)+f*2.);float d=R-r;
  float hair=0.;if(d>0.&&d<.55){float k=a*(46.+5.*f)+3.*sin(uT*2.2-a*7.+f)*d;hair=ss(.42,.05,abs(fract(k)-.5))*ss(.55,.12,d)*.5;}
  float in_=ss(.03,-.03,d),deep=max(-d,0.);vec3 k=mix(vec3(.95,.22,.40),vec3(.30,.16,.80),f*.18+.25*sin(a*2.+f));float cel=n2(vec2(cos(a),sin(a))*(20.+r*3.)+f*5.+90.);vec3 wall=k*(.62*exp(-deep*5.)+.16*exp(-deep*.9)*(.4+1.2*cel)+.05*thr(abs(fract(a*18.+n)-.5)-.5,.12));
  o=mix(o,wall*exp(-f*.24)*.62,in_)+mix(k,vec3(1.,.72,.62),.55)*(thr(d,.035)*.40+hair*.30)*exp(-f*.30);}return o;}`;
// inside the chest: ribs behind, and the vessels that lead to it and away
export const CHEST = `vec3 around(vec3 ro,vec3 rd,float px){vec3 o=vec3(0);for(int i=3;i>=0;i--){float f=float(i),z=2.5+2.6*f,t=(z-ro.z)/rd.z;vec3 P=ro+rd*t;vec2 q=P.xy;
  if(i>=1){float s=q.y*.52-.030*q.x*q.x+f*.33+.05*sin(q.x*.7+f),k=floor(s),d=abs(fract(s)-.5)/.52,W=.44-.05*sin(q.x+k);float in_=ss(W+.03,W-.03,d)*ss(.0,.9,abs(q.x)-.15*f);float sh=sqrt(max(1.-d*d/(W*W),0.));vec3 b=vec3(.85,.52,.62)*(.10+1.1*pow(1.-sh,2.2)+.30*sh*n2(q*vec2(1.,6.)))*(.6+.4*ss(-2.,3.,q.y));o=mix(o,b*exp(-f*.34)*.75,in_*.92);}
  if(i==1||i==3)continue;vec2 v=q*.36+f*vec2(3.1,7.7)+.35*vec2(n2(q*.5+f),n2(q*.5+6.));for(int k=0;k<2;k++){float s=k==0?1.:2.3,a=n2(v*s+f*3.+float(k)*9.)-.5,g=length(vec2(n2(v*s+f*3.+float(k)*9.+vec2(.04,0.))-.5-a,n2(v*s+f*3.+float(k)*9.+vec2(0.,.04))-.5-a))/.04+.25,d=abs(a)/g/s*2.8,W=k==0?.16:.06;float sh=ss(W,W*.6,d);vec3 c=mix(vec3(.95,.10,.12),vec3(.20,.18,.90),step(.5,h1(f+float(k)*3.)));o+=c*(sh*(.05+.30*pow(d/W,2.))+thr(d-W,.020)*.24)*exp(-f*.36)*(.7+.6*uK.y);}}vec3 M=ro+rd*(-ro.z/rd.z);return o*(1.-.88*exp(-dot(M.xy,M.xy)*.10));}`;
export const seg2 = 'float seg2(vec2 p,vec2 a,vec2 b){p-=a;b-=a;return length(p-b*clamp(dot(p,b)/dot(b,b),0.,1.));}\n';
// the crowded cell round it: others like it, long and bent, with the same folds in them, and the threads they hang on
export const CYTO = HEAD + each(3, 3.2, 2.6, `
  vec2 q=u*.42+f*vec2(4.7,2.9)+uT*.010*vec2(1.,.4);vec2 g=floor(q);float cover=0.;vec3 lum=vec3(0);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 n=g+vec2(x,y),c=n+.5+.4*(vec2(h2(n+f*7.),h2(n+31.))-.5);if(h2(n+11.)<.18)continue;vec2 e=rot(h2(n+4.)*6.28)*(q-c);e.y+=.10*sin(e.x*5.+h2(n)*9.);float L=.20+.24*h2(n+8.);e.x-=clamp(e.x,-L,L);float r=length(e),R=.125+.05*h2(n+2.),m=ss(R+w,R-w,r);vec2 v=rot(h2(n+4.)*6.28)*(q-c);
    float fo=thr(abs(fract(v.x*13.+1.6*n2(v*6.+n)+.25*sin(v.y*30.))-.5),.13)*ss(R,R*.6,r);vec3 k=mix(mix(vec3(.05,.75,.70),vec3(1.,.42,.10),step(.55,h2(n+5.))),vec3(.90,.12,.60),step(.8,h2(n+6.)));lum=mix(lum,k*(.05+.42*fo*(.5+.7*n2(v*9.))),m)+k*thr(r-R,w*1.4)*.62;cover=max(cover,m);}
  vec2 z=u*.9+f*7.;z+=1.1*(vec2(n2(z*.5),n2(z*.5+7.))-.5);float th=abs(n2(z*vec2(.5,1.9))-.5);lum+=vec3(.10,.30,.75)*(thr(th,.010+w*.2)*.34+exp(-th*22.)*.05)*(1.-cover);
  o=o*(1.-.75*cover)+lum*fog*.62;`);

/* Something one could hold: a chain of rods or beads met by one ray each, so that what matters in a room of grains has a body. Lit as an electron microscope lights things, brightest where a surface turns away */
export const RODS = `
struct Hit{float t;vec3 n;float id;};
void rod(vec3 ro,vec3 rd,vec3 a,vec3 b,float r,float id,inout Hit H){vec3 ba=b-a,oa=ro-a;float bb=dot(ba,ba),bd=dot(ba,rd),bo=dot(ba,oa),ro_=dot(rd,oa),A=bb-bd*bd,B=bb*ro_-bo*bd,C=bb*dot(oa,oa)-bo*bo-r*r*bb,h=B*B-A*C;if(h<0.)return;float t=(-B-sqrt(h))/max(A,1e-6),y=bo+t*bd;if(y<=0.||y>=bb){vec3 oc=y<=0.?oa:ro-b;float e=dot(rd,oc),c=dot(oc,oc)-r*r;h=e*e-c;if(h<=0.)return;t=-e-sqrt(h);y=y<=0.?0.:bb;}if(t>.05&&t<H.t){H.t=t;H.n=(ro+rd*t-a-ba*(y/max(bb,1e-6)))/r;H.id=id;}}
void bead(vec3 ro,vec3 rd,vec3 a,float r,float id,inout Hit H){vec3 oc=ro-a;float e=dot(rd,oc),h=e*e-dot(oc,oc)+r*r;if(h<=0.)return;float t=-e-sqrt(h);if(t>.05&&t<H.t){H.t=t;H.n=(ro+rd*t-a)/r;H.id=id;}}
// one bend of a smooth thread, from b to c; most rays are told at once that they pass it by
void bend(vec3 ro,vec3 rd,vec3 a,vec3 b,vec3 c,vec3 d,float r,float id,inout Hit H){vec3 m=(b+c)*.5-ro;float l=length(b-c)*.75+r;m-=rd*dot(m,rd);if(dot(m,m)>l*l)return;vec3 q=b;for(int i=1;i<=4;i++){float g=float(i)*.25;vec3 e=b+.5*g*(c-a+g*(2.*a-5.*b+4.*c-d+g*(3.*(b-c)+d-a)));rod(ro,rd,q,e,r,id+g,H);q=e;}}
vec3 worn(Hit H,vec3 ro,vec3 rd,vec3 w){vec3 p=ro+rd*H.t;float g=n3(p*16.)*.6+n3(p*41.)*.4;vec3 n=normalize(H.n+(g-.5)*.35);float k=sat(dot(n,normalize(vec3(-.5,.75,-.6)))),ri=pow(1.-abs(dot(n,rd)),2.2);return w*(.035+.50*k*k+.75*ri)*(.62+.75*g);}
`;
