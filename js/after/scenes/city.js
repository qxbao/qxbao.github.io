// One place and three thousand years, in a single take: five scenes share the town, and the camera never lets go of it.
import { hanoi, grove } from '../hanoi.js';
import { S } from '../../life/body.js';
// uK: how far the dark has got, how high the river stands, the clock of the wood, and the age in thousands of years (3 and more: how far the visitor's own light has swept)
export const LAND = `
uniform sampler2D uCity,uGrove;
const float SPAN=30.72;
vec2 cu(vec2 p){return vec2(p.x/SPAN+.5,.5-p.y/SPAN);}
float fell(float f){return smoothstep(f,f+.03,uK.w);}
float swept(vec2 p){return smoothstep(.0,.5,(uK.w-3.)*46.-(p.y*.86+p.x*.5+21.)+.25*sin(p.x*3.+p.y*2.));}
float wood(vec2 p){p=clamp(p,-15.2,15.2);vec4 g=textureLod(uGrove,cu(p),0.);return smoothstep(g.r,g.r+.14,uK.z*1.15)*smoothstep(.55,.35,g.a);}
float flood(vec2 p){float f=textureLod(uGrove,cu(p),0.).g;return smoothstep(f,f+.05,uK.y*1.1-.05);}
// a part of the town goes dark all at once; just before that it trembles
float power(vec2 p){vec2 q=p*.36+.35*vec2(sin(p.y*.9),cos(p.x*.8));vec2 c=floor(q);float th=.05+.86*fract(sin(dot(c,vec2(127.1,311.7)))*43758.5453);float d=th-uK.x;return d>.02?1.:d>0.?step(.45,fract(sin(floor(uT*17.)+c.x*7.+c.y*13.)*917.3)):0.;}
`;
const FRAG = `${LAND}
#define TOP 1.
// what is over the town: the end of a day, then every star there is; and three thousand years on, the start of one
#define DUSK (1.-smoothstep(.05,.75,uK.x))
#define DAWN (smoothstep(1.6,2.9,uK.w)*(1.-.97*smoothstep(3.02,3.40,uK.w)))
#define HAZE (mix(vec3(.004,.010,.026)+vec3(.21,.085,.060)*DUSK,vec3(.006,.034,.036)+vec3(.62,.36,.17)*DAWN,smoothstep(.0,.35,uK.z)))
const vec3 SUN=vec3(.36,.10,.93);
vec3 sky(vec3 d){float y=max(d.y,0.),k=DUSK,w=DAWN;vec3 c=vec3(.005,.010,.030)+vec3(.010,.014,.030)*exp(-y*5.);
  vec2 q=d.xz/(y+.16);float cl=fbm2(q*vec2(.55,1.5)+vec2(uT*.030,uT*.008)),st=smoothstep(.46,.80,cl)*smoothstep(.02,.16,y);
  if(k>.001){vec3 s=mix(vec3(.95,.34,.10),vec3(.40,.13,.20),smoothstep(0.,.13,y));s=mix(s,vec3(.075,.060,.18),smoothstep(.07,.38,y));s=mix(s,vec3(.55,.17,.12)*exp(-y*2.2)+.02,st*.62);s+=vec3(1.,.48,.16)*exp(-length((d-normalize(vec3(-.34,.0,.94)))*vec3(1.,2.4,1.))*2.6)*.55;c+=s*k*.62;}
  if(k<.98&&uK.z<.3){vec3 ax=normalize(vec3(.62,.60,-.32));float b=dot(d,ax),n=fbm2(vec2(b*3.,atan(d.x,d.z)*2.4)*1.7+3.),m=exp(-b*b*24.),dk=smoothstep(.45,.72,fbm2(vec2(b*7.,atan(d.x,d.z)*3.2)+9.))*exp(-b*b*90.);c+=(vec3(.20,.20,.34)*m*(.25+1.1*n)+vec3(.42,.26,.20)*exp(-b*b*70.)*n)*(1.-.75*dk)*(1.-k)*smoothstep(-.02,.20,y)*.85*(1.-smoothstep(.0,.3,uK.z));}
  if(w>.001){vec3 s=mix(vec3(1.05,.62,.29),vec3(.44,.42,.46),smoothstep(0.,.20,y));s=mix(s,vec3(.13,.24,.38),smoothstep(.12,.60,y));s=mix(s,vec3(1.,.66,.42)*.9,st*.45);s+=vec3(1.4,.85,.40)*exp(-length(d-normalize(SUN))*5.)+vec3(2.2,1.7,1.)*smoothstep(.052,.046,length(d-normalize(SUN)));c=mix(c,s*.95,w);}
  return c;}
// crowns, each a dome with its own height; a second row of them fills the gaps of the first
float dome(vec2 p){vec2 i=floor(p),f=fract(p)-.5;float r=fract(sin(dot(i,vec2(12.9898,78.233)))*43758.5453),s=fract(r*71.3);f+=.17*(vec2(r,s)-.5);float d=dot(f,f)*5.2;return d<1.?sqrt(1.-d)*(.42+.58*s*s):0.;}
float crown(vec2 p){p+=.11*vec2(n2(p*3.1),n2(p.yx*3.1+7.))+.05*vec2(n2(p*9.),n2(p.yx*9.+3.));float w=n2(p*2.1+8.);return .03+.115*max(dome(p*7.1),dome(p.yx*7.1+.5)*.86)*(.6+.8*w)+.10*smoothstep(.66,.8,w)*dome(p*4.3+.3)+.022*n2(p*46.);}
float land(vec2 p,out vec4 c,out float g){c=textureLod(uCity,cu(p),0.);float out_=max(abs(p.x),abs(p.y));if(out_>15.3)c=vec4(0.);float h=c.r*mix(1.,.09,fell(c.g));g=wood(p)*(1.-swept(p));if(g>.01)h=max(h,g*crown(p));return h;}
float hgt(vec2 p){vec4 c;float g;return land(p,c,g);}
vec4 scene(vec3 ro,vec3 rd,vec2 uv){vec3 col=vec3(0);
  float day=smoothstep(.0,.35,uK.z);
  if(rd.y>-.0005){float s=pow(max(0.,1.-abs(rd.y)*2.4),3.);vec2 a_=vec2(atan(rd.x,rd.z)*64.,asin(rd.y)*64.),i_=floor(a_),f_=fract(a_)-.5-.6*(vec2(h2(i_),h2(i_+9.))-.5);float r_=h2(i_+17.),st=step(.80,r_)*exp(-dot(f_,f_)*mix(900.,160.,step(.985,r_)))*(.25+3.*pow(h2(i_+5.),6.));col=sky(rd)+vec3(.75,.85,1.)*st*1.5*smoothstep(.15,.9,uK.x)*(1.-s)*(1.-DAWN);return vec4(col,60.);}
  float t0=max(0.,(TOP-ro.y)/rd.y),t1=-ro.y/rd.y;if(ro.y<TOP)t0=0.;t1=min(t1,46.);float N=mix(44.,104.,sat(uQ)),dt=(t1-t0)/N,t=t0+dt*dither(),h=0.,g=0.,gone=0.;vec4 c=vec4(0);vec3 P=ro;bool hit=false;
  for(float i=0.;i<N;i++){P=ro+rd*t;h=land(P.xz,c,g);if(P.y<h){hit=true;break;}t+=dt;if(t>46.)break;}
  if(hit){float a=t-dt,b=t;for(int i=0;i<5;i++){float m=(a+b)*.5;P=ro+rd*m;if(P.y<hgt(P.xz))b=m;else a=m;}t=b;}else t=t1;
  P=ro+rd*t;vec2 p=P.xz;float edge=smoothstep(15.3,13.2,max(abs(p.x),abs(p.y))+.8*n2(p*.7)),dust=smoothstep(8.,17.,length(p+vec2(2.,0.)));
  h=land(p,c,g);float e=max(.012,t*.0011),px=t/min(uRes.x,uRes.y)/uF;vec3 n=normalize(vec3(hgt(p-vec2(e,0.))-hgt(p+vec2(e,0.)),2.*e,hgt(p-vec2(0.,e))-hgt(p+vec2(0.,e))));
  float on=power(p),fl=flood(p),wet=c.a>.5?1.:fl*step(c.r,.004)*(1.-step(1.2,uK.w)),sw=swept(p),up=sat(n.y),moon=sat(dot(n,normalize(vec3(-.55,.35,.62))));
    // the ground, the streets and their lamps
  col=vec3(.005,.009,.021)*(1.+2.*n2(p*3.));
  if(wet>.5&&P.y<.05){ // water: it carries whatever light there is, stretched towards us
    vec2 v=normalize(rd.xz);vec3 l=vec3(0);for(int i=0;i<6;i++){float s=.10+.34*float(i)+.2*n2(p*vec2(9.,9.)+float(i));vec2 q=p+v*s;vec4 k=textureLod(uCity,cu(q),0.);float w=power(q)*(1.-uK.x);l+=vec3(1.,.50,.16)*(k.b*k.b*.5+.35*step(.05,k.r))*w*exp(-s*.9);}
    float rp=n2(vec2(dot(p,vec2(-v.y,v.x))*5.,dot(p,v)*26.)+uT*vec2(.05,.4)),r2=n2(p*13.+uT*.25);float fr=pow(1.-sat(-rd.y),3.);
    col=mix(vec3(.004,.016,.034),vec3(.010,.055,.085),fr)*(.6+.9*rp)+l*(.10+.55*rp*rp)+vec3(.35,.75,1.)*pow(rp*r2,3.)*(.35+1.6*uK.x)*fr;
    if(uK.x<1.01||uK.w>1.)col+=sky(normalize(vec3(rd.x+.10*(rp-.5),max(-rd.y,.02)+.16*rp*rp,rd.z)))*(.10+.75*fr)*(.55+.6*rp);float sh=thr(c.a-.5,.10);col+=vec3(.04,.30,.36)*fl*(1.-step(.5,c.a))*(.12+.55*pow(r2,4.));col+=vec3(.10,.55,.62)*sh*.10*smoothstep(.3,1.,uK.x);}
  else{
    float wall=1.-smoothstep(.35,.8,up),tr=g*step(h*.8,.4)*step(c.r*mix(1.,.09,fell(c.g))+.012,h);
    vec3 lampc=vec3(1.,.50,.15);float road=c.b*c.b*step(P.y,.03);
    if(tr<.5){ // stone
      float s=fell(c.g)*step(.004,c.r);vec3 cool=vec3(.020,.045,.105),old=mix(cool,vec3(.13,.060,.026),smoothstep(.02,.3,uK.w));
      col+=old*(.16+1.9*moon*moon+.55*pow(1.-abs(dot(n,rd)),3.))*step(.012,P.y);
      if(wall>.3&&P.y>.01&&s<.5){vec2 tn=normalize(vec2(-n.z,n.x)+1e-5);float a=dot(p,tn)/.034,f=P.y/.033;vec2 id=floor(vec2(a,f)),w=fract(vec2(a,f))-.5;float r=h2(id+floor(c.g*977.)),lit=step(.62,r)*on;float wn=smoothstep(.36,.26,abs(w.x))*smoothstep(.34,.24,abs(w.y));wn=mix(wn,.30,sat(px*40.-.35));vec3 wc=mix(vec3(1.,.62,.25),vec3(.62,.86,1.),step(.86,r));wc=mix(wc,vec3(1.,.36,.12),step(.62,r)*step(r,.68));col+=wc*lit*wn*(.55+1.6*fract(r*37.));col+=lampc*on*.10*exp(-P.y*26.);}
      col+=lampc*road*on*(.25+.9*n2(p*11.))*1.5;col+=vec3(.05,.10,.16)*road*(1.-on)*.12*(1.-day);
      col+=lampc*on*.012*(1.-uK.x);col+=(vec3(.050,.030,.052)*(.4+.8*up)+vec3(.30,.10,.05)*sat(dot(n,normalize(vec3(-.34,.25,.94))))*step(.02,P.y))*DUSK*.62;
      if(s>0.&&s<1.)col+=vec3(1.,.42,.14)*s*(1.-s)*1.6*(.3+n2(p*17.));}
    else{ // leaves, with their own light: each crown a little different, darkest where they meet
      float a=n2(p*5.3+3.),b=n2(p*30.),k=n2(p*1.1+5.);vec3 leaf=mix(vec3(.008,.15,.080),vec3(.070,.24,.030),k*k);leaf=mix(leaf,vec3(.02,.20,.20),smoothstep(.6,.85,n2(p*.7+11.)));
      float wv=pow(.5+.5*sin(p.x*1.1+p.y*.7-uT*1.1+2.*n2(p*.9)),5.);leaf*=.75+1.1*wv;col=leaf*(.10+1.5*moon*moon+.9*pow(1.-abs(dot(n,rd)),2.5))*(.05+1.9*smoothstep(.04,.20,h))*(.6+.9*b);col+=vec3(.35,1.,.45)*pow(a*b,3.)*.35;float bk=pow(1.-abs(dot(n,rd)),2.)*(.4+.6*up);col=mix(col,leaf*vec3(.80,.70,.62)*(.06+1.1*smoothstep(.05,.20,h))*(.45+.9*b)+vec3(1.,.60,.22)*bk*.75*smoothstep(.07,.19,h),DAWN);}
    // what the visitor's own light finds once the leaves are out of the way: the ground a hand's breadth higher where there were houses
    if(uK.w>=3.&&sw>0.&&max(abs(p.x),abs(p.y))<15.3){float a=hgt(p+.03)-hgt(p-.03),k=textureLod(uCity,cu(p),0.).r,ed=abs(textureLod(uCity,cu(p+vec2(.02,0.)),0.).r-k)+abs(textureLod(uCity,cu(p+vec2(0.,.02)),0.).r-k);vec3 l=vec3(.05,.17,.24)*(.12+.9*moon)+vec3(.45,.92,1.)*smoothstep(.0,.12,ed)*.42+vec3(.10,.42,.52)*c.b*.40;float q=(uK.w-3.)*46.-(p.y*.86+p.x*.5+21.),pu=pow(.5+.5*sin(q*1.5+uT*2.2),10.);l+=vec3(.20,.85,1.)*(c.b*.9+smoothstep(.0,.12,ed)*.35)*pu*exp(-max(q,0.)*.05);l+=mix(vec3(.05,.55,.60),hue(.10+k*2.),.35)*thr(abs(fract(n2(p*.55)*7.+k*3.-uT*.10)-.5),.05)*(.10+.5*pu)*step(k,.01);col=mix(col,l,sw);}
  }
  if(uK.w>=3.){float q=(uK.w-3.)*46.-(p.y*.86+p.x*.5+21.);col+=vec3(.55,1.,.95)*exp(-abs(q)*3.2)*.55*step(.001,uK.w-3.)*step(uK.w,3.999);}
  if(uK.w>=3.&&uK.w<3.999){vec2 n_=vec2(.5,.86);float Q=(uK.w-3.)*46.-21.,s=(Q-dot(ro.xz,n_))/dot(rd.xz,n_);if(s>0.&&s<t+.05){vec3 W=ro+rd*s;float al=dot(W.xz,vec2(.86,-.5)),y=max(W.y,0.);float ry=pow(n2(vec2(al*3.+.4*uT,uT*.7)),2.)*.8+pow(n2(vec2(al*11.-uT*.9,3.)),3.)*.9+.18;col+=mix(vec3(.30,1.,.85),hue(.05+al*.03),ss(0.,3.,y)*.6)*ry*exp(-y*.62)*.42*step(max(abs(W.x),abs(W.z)),16.);}}
  // far lights of what the map does not hold, then only haze
  if(edge<1.&&uK.x<1.){vec2 q=p*2.6,i_=floor(q);float r=h2(i_);vec2 f_=fract(q)-.2-.6*vec2(h2(i_+3.),h2(i_+7.));col+=(1.-edge)*step(.45,r)*power(p)*vec3(1.,.55,.22)*exp(-dot(f_,f_)*190.)*r*.9;}
  // breath of the river going through the streets, with the last lamps in it
  if(uK.w<.5&&rd.y<0.){float s=(.55-ro.y)/rd.y;if(s>0.){vec2 m=ro.xz+rd.xz*min(s,t);vec2 w=vec2(n2(m*.5+uT*.08),n2(m*.5+7.-uT*.07));float f=smoothstep(.50,.86,fbm2(m*.42+w*1.5-vec2(uT*.07,uT*.03)));col=mix(col,vec3(.030,.040,.085)+vec3(.95,.42,.16)*(1.-uK.x)*power(m)*.30+vec3(.35,.12,.14)*DUSK*.35,f*.42*exp(-max(t-14.,0.)*.05));}}
  float fog=1.-exp(-max(t-7.,0.)*.022)*(1.-.88*dust*(1.-exp(-t*.08)));if(uK.w>=3.)fog=max(fog*.6,dust*.9*(1.-DAWN));if(DAWN>.0){float lo=1.-smoothstep(.02,.24,P.y);fog=max(fog,(1.-exp(-max(t-3.,0.)*.030))*DAWN);fog=max(fog,DAWN*lo*(.25+.55*n2(p*.8+uT*.02)));}vec3 hz=sky(normalize(vec3(rd.x,.001,rd.z)));float far=smoothstep(9.,46.,t);col=mix(col,mix(HAZE*mix(1.,.55,DUSK),hz,max(far,DAWN*smoothstep(2.,20.,t))),sat(max(fog,far)));
  return vec4(col,t);}
`;
/* the way of the camera, from the first evening to the arrival: [when, where from, what at]. One is one scene */
const WAY = [[-.1, [3.5, 17, -21], [-1.5, 0, .5]], [.45, [1.2, 11, -16], [-2.6, 0, .6]], [1, [2.6, 6.4, -9.5], [-3.6, 0, 1.6]], [1.5, [6.6, 3.3, -3.2], [-3.2, 0, 1.9]], [2, [3.4, 3.6, -5.4], [-3.6, 0, .8]], [2.5, [-1.8, 4.2, -7.0], [-4.6, 0, .9]], [3, [-5.6, 3.6, -3.4], [-2.2, 0, 4.4]], [3.5, [-6.4, 2.9, 1.2], [.6, 0, 7.8]], [4, [-5.8, 6.4, -4.2], [-2.6, 0, 2.6]], [4.45, [-3, 20, -9.5], [-2.0, 0, .2]], [4.8, [-2.4, 19, -7.4], [-2.2, 0, .4]], [5.1, [-3.2, 1.2, -.6], [-3.3, 0, .2]]];
const mix3 = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
export function way(g) { // a curve through all of them, without a corner
  const n = WAY.length; let i = 1; while (i < n - 1 && g > WAY[i][0]) i++; const a = WAY[Math.max(0, i - 2)], b = WAY[i - 1], c = WAY[i], d = WAY[Math.min(n - 1, i + 1)], h = c[0] - b[0], u = Math.min(1, Math.max(0, (g - b[0]) / h)), u2 = u * u, u3 = u2 * u;
  return [1, 2].map((k) => b[k].map((v, j) => { const m0 = (c[k][j] - a[k][j]) / Math.max(1e-6, c[0] - a[0]) * h, m1 = (d[k][j] - b[k][j]) / Math.max(1e-6, d[0] - b[0]) * h; return (2 * u3 - 3 * u2 + 1) * v + (u3 - 2 * u2 + u) * m0 + (-2 * u3 + 3 * u2) * c[k][j] + (u3 - u2) * m1; }));
}
const clamp = (x) => Math.min(1, Math.max(0, x));
const KNOBS = {
  night: (p) => [clamp((p - .22) / .62) * 1.02, 0, 0, 0],
  water: (p) => [1.02, S(.06, .78, p), .05 * S(.6, 1, p), .001 + .004 * p],
  wood: (p, s) => [1.02, 1 - S(0, .3, p), .08 + .42 * p + (s.wood?.z || 0) * .85 + .85 * S(.80, 1, p), .005 + .025 * p],
  fall: (p, s) => [1.02, 0, 1.15, (.03 + .47 * S(.1, .9, p)) * (1 - (s.fall?.mix || 0)) + (.03 + .97 * (s.fall?.at || 0)) * (s.fall?.mix || 0)],
  scan: (p, s) => [1.02, 0, 1.15, p < .1 ? .5 + 2.49 * S(0, .1, p) : 2.99 + .01 * S(.1, .12, p) + .999 * clamp((p - .16) / .52)],
};
const city = (id, i) => ({
  id, load: hanoi, quiet: 1,
  cam(p, s) { let [ro, ta] = way(i + p); if (!i) { const e = S(0, .75, p), u = S(.62, 1.02, p); ro = mix3([4.6, 5.6, -19.5], [2.2, 3.7, -13], e); ta = mix3(mix3([-1.6, .4, 0], [-2.6, .1, 2], e), [-3.4, 5.4, 6], u); } if (i === 4) { const e = S(.10, .46, p); ro = mix3([-5.2, 1.05, -11], ro, e); ta = mix3([-2.0, 1.02, 4], ta, e); } const k = s.tall ? 1.34 : 1, x = s.tall ? 0 : i === 4 ? 0 : .07 + .20 * S(2.55, 3.1, i + p) * (1 - S(3.8, 4, i + p)); const d = ro.map((v, j) => v - ta[j]), side = [d[2], 0, -d[0]], l = Math.hypot(side[0], side[2]) || 1, off = Math.hypot(...d) * x; const sh = [side[0] / l * off, 0, side[2] / l * off], c = mix3(ta, ro, k), sw = s.t * .05; return { ro: [c[0] + sh[0] + s.mx * .35 + .12 * Math.sin(sw), c[1] + s.my * .25, c[2] + sh[2] + .12 * Math.cos(sw * 1.3)], ta: [ta[0] + sh[0], ta[1], ta[2] + sh[2]], f: 1.15, roll: .02 * Math.sin(s.t * .07) }; },
  look: () => ({ bloom: 1.2, echo: .12, expo: i === 4 ? 1.95 : 1.35, warm: 0, vig: .5 }),
  knobs: (p, s) => { grove.put(); const k = KNOBS[id](p, s); if (id === 'wood') s.clock = k[2]; return k; },
  dust: { a: 63, n: 1, size: 5.2, gain: .95, firm: 1 }, frag: FRAG,
});
export const night = city('night', 0), scan = city('scan', 4);
