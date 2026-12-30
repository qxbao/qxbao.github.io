// A street in the old quarter in the first great flood after us. The river comes up past the eyes of whoever is standing there, and it brings with it those who live in it;
// and the river itself comes too, as long as four houses, out of the side street and down the middle of the road.
import { eye, path, S, tell, AIR, SKIN } from '../kit.js';
const level = (p) => -.05 + 6.6 * S(.12, .52, p);
const h1 = (n) => { const x = Math.sin(n) * 43758.5453; return x - Math.floor(x); }, sub = (a, b) => a.map((v, i) => v - b[i]);
// where the great one is: across the end of the street, round the corner, and then along it, just past whoever is looking
const COURSE = [[.20, [-24, 2.6, 28.6]], [.42, [-5.5, 3.0, 28.9]], [.50, [-.6, 3.0, 28.2]], [.57, [2.1, 3.0, 25.0]], [.66, [2.3, 3.1, 19]], [.80, [2.15, 3.3, 11.5]], [.93, [1.8, 3.9, 3.0]], [1.12, [.6, 5.6, -13]]];
const spline = (q) => { let i = 1; while (i < COURSE.length - 2 && q > COURSE[i + 1][0]) i++; const g = (k) => COURSE[Math.min(COURSE.length - 1, Math.max(0, k))], [a, P] = g(i), [b, Q] = g(i + 1), u = Math.min(1.2, Math.max(-1.2, (q - a) / (b - a))), O = g(i - 1), R = g(i + 2), w = b - a; return P.map((v, k) => { const m = (Q[k] - O[1][k]) / (b - O[0]) * w, n = (R[1][k] - v) / (R[0] - a) * w; return (2 * u ** 3 - 3 * u * u + 1) * v + (u ** 3 - 2 * u * u + u) * m + (3 * u * u - 2 * u ** 3) * Q[k] + (u ** 3 - u * u) * n; }); };
const heading = (d) => [-Math.atan2(d[2], d[0]) * -1, 0, Math.asin(Math.max(-1, Math.min(1, d[1] / (Math.hypot(...d) || 1))))];
// the small ones: each keeps its own lane down the street, and gives way to the great one
const lane = (i, t, L, big) => { const a = h1(i * 1.713 + .3), b = h1(i * 3.917 + .8), c = h1(i * 7.131 + .2), school = i % 3, z0 = 46 - ((h1(school * 5.1 + .4) * 48 + t * (1.15 + .10 * school) + (a - .5) * 13) % 52 + 52) % 52, k = z0 * .21 + school * 2.1; let x = 2.5 * Math.sin(k + t * .06) + (b - .5) * 3.0, y = L * (.40 + .16 * school) + .7 * Math.sin(k * 1.3 + 1) + (c - .5) * 2.0; x += .16 * Math.sin(t * .9 + i); y += .10 * Math.sin(t * .7 + i * 1.7); const d = [x - big[0], y - big[1], (z0 - big[2]) * .36], r = Math.hypot(...d) || 1, f = Math.max(0, 1 - r / 3.4); x += d[0] / r * f * 2.8; y += d[1] / r * f * 2.4; return [Math.max(-4.1, Math.min(4.1, x)), Math.max(.35, Math.min(L - .45, y)), z0]; };
export const STREET = `
const float WD=4.6;
float house(float z,float s,out float id){float i=floor(z/3.7+s*.37);id=h1(i*3.17+s*41.);return 9.+7.*h1(i*1.9+s*17.)*h1(i*1.9+s*17.+2.);}
bool open_(float z){return z>25.&&z<33.;}
vec3 paint(float id){return id<.30?vec3(.62,.44,.17):id<.48?vec3(.46,.50,.47):id<.62?vec3(.30,.46,.50):id<.78?vec3(.66,.60,.49):id<.9?vec3(.56,.30,.22):vec3(.40,.50,.36);}
vec3 facade(vec2 q,float s,float id,float h,float wet){float w=3.7,i=floor(q.x/w+s*.37),x=(q.x/w+s*.37-i)*w,fl=3.3,f=floor(q.y/fl),y=q.y-f*fl;vec3 c=paint(id)*(.70+.30*n2(q*vec2(1.7,.9)+id*30.));
  // years of rain down the plaster
  float st=n2(vec2(q.x*5.5,q.y*.32+id*9.));c*=1.-.62*smoothstep(.45,.85,st)*smoothstep(0.,h*.9,q.y+2.);c*=.86+.2*n2(q*23.);{float pe=fbm2(q*vec2(.8,1.1)+id*13.);vec2 b=q*vec2(4.6,13.);b.x+=.5*mod(floor(b.y),2.);vec2 e=min(fract(b),1.-fract(b));vec3 br=mix(vec3(.30,.13,.085),vec3(.46,.23,.14),h2(floor(b)))*(.45+.55*smoothstep(.03,.12,e.x)*smoothstep(.06,.22,e.y));float m=smoothstep(.555,.575,pe);c*=1.-.45*smoothstep(.52,.555,pe)*(1.-m);c=mix(c,br,m);}float nb=h1(i*5.3+f*2.1+s),two=step(.5,h1(i*2.7+s));
  if(f<.5){float in_=step(.35,x)*step(x,w-.35)*step(y,2.75);vec3 k=mix(vec3(.17,.21,.22),vec3(.26,.24,.18),two)*(.65+.5*smoothstep(.15,.5,abs(fract(y*8.5)-.5)));k*=.75+.4*n2(q*vec2(2.,9.));c=mix(c,k,in_);float sg=step(2.8,y)*step(.15,x)*step(x,w-.15);c=mix(c,mix(vec3(.17,.09,.07),vec3(.08,.15,.20),two)*(.7+.4*n2(q*6.)),sg);}
  else{float n=two>.5?2.:1.,cx=(fract((x-.25)/(w-.5)*n)-.5)*(w-.5)/n,ww=two>.5?.52:.95;float d=box2(vec2(cx,y-1.55),vec2(ww,1.05));vec3 g=mix(vec3(.030,.045,.050),vec3(.20,.27,.28),smoothstep(-.2,1.,y*.4-.4+.3*n2(q*3.)));vec3 sh=mix(vec3(.06,.17,.14),vec3(.20,.13,.08),step(.6,id))*(.6+.6*step(.3,fract(y*9.)));float sw=step(.42,abs(cx)/ww);g=mix(g,sh,sw*step(.35,nb));c=mix(c,g,step(d,0.));c*=1.-.5*exp(-abs(d)*22.)*step(0.,d);c=mix(c,vec3(.6,.58,.5)*.8,step(abs(d-.09),.045)*.5);}
  if(f>.5&&h1(i*9.1+f*1.7+s)>.45){vec2 a=vec2(x-.62,y-.55);float d=box2(a,vec2(.42,.27));c*=1.-.45*smoothstep(.10,.0,abs(a.x-.1))*step(a.y,-.27);c=mix(c,vec3(.62,.64,.60)*(.55+.45*smoothstep(.17,.20,length(a-vec2(-.12,0.))))*(.8+.2*step(.5,fract(length(a-vec2(-.12,0.))*26.))),step(d,0.));c*=1.-.5*step(0.,d)*exp(-d*18.);}
  c=mix(c,vec3(.16,.17,.16)*(.7+.8*smoothstep(.0,.05,x-w+.22)),step(abs(x-w+.17),.05));
  c*=1.-.35*step(y,.16);c*=.55+.45*smoothstep(0.,.25,min(x,w-x));c=mix(vec3(dot(c,vec3(.3,.5,.2))),c,.86)*vec3(.44,.52,.52);c*=.86;return c*(1.-.55*smoothstep(1.4,0.,q.y-wet))*(.40+.75*smoothstep(0.,60.,q.x));}
// a storm that is nearly over: folds of cloud with light still going about in them, and at the end of the street a strip of evening
vec3 sky(vec3 rd){float y=max(rd.y,0.);vec2 u=vec2(rd.x*2.2,rd.y*3.4);vec2 w=vec2(fbm2(u*1.1+uT*.03),fbm2(u*1.1+vec2(5.2,1.3)-uT*.026))-.45;float n=fbm2(u*1.3+w*2.4),r=pow(1.-abs(n*2.-1.),7.);vec3 c=mix(vec3(.030,.085,.115),vec3(.006,.012,.035),smoothstep(0.,.6,y))+(mix(vec3(.05,.42,.50),hue(.02+w.x*.5),.5)*(ss(.40,.85,n)*.34+r*.44)+hue(.10+w.y*.4)*thr(abs(fract(n*11.+w.y*3.)-.5),.05)*.22);vec2 e=rd.xy-vec2(.03,.05);float g=exp(-dot(e*vec2(1.,1.5),e)*16.);return c+vec3(1.15,.50,.17)*g*.95+vec3(1.,.72,.40)*exp(-dot(e,e)*90.)*.9+vec3(.55,.12,.20)*exp(-dot(e,e)*4.)*.30;}
vec3 mist(vec3 rd){vec2 e=rd.xy-vec2(.03,.04);return vec3(.022,.060,.080)+vec3(1.05,.46,.17)*exp(-dot(e,e)*14.)*.85+vec3(.30,.07,.14)*exp(-dot(e,e)*3.)*.35;}
// the edges of things, wet, with that light on them
vec3 wetedge(vec3 P,float h,float s){float y=P.y,pu=pow(.5+.5*sin(P.z*.5+uT*1.1+y*.3),4.);vec3 k=mix(vec3(1.,.55,.22),hue(.05+P.z*.012),ss(6.,40.,40.-P.z)*.75);return k*(thr(h-y,.05)*(.55+.6*pu)+thr(abs(mod(y,3.3)-.08),.025)*(.16+.35*pu)+thr(abs(fract((y+.35*n2(vec2(P.z*.6,3.)))*1.25-uT*.05)-.5),.035)*.12*smoothstep(7.,0.,y));}
vec4 town(vec3 ro,vec3 rd,float wet,bool all){vec3 c=sky(rd),fog=mist(rd);float t=90.;
  // what closes the street, far off
  {float z=58.,g=(z-ro.z)/rd.z;if(g>0.){vec2 q=ro.xy+rd.xy*g;float id,h=house(q.x*1.2+80.,.3,id)*1.05;if(q.y<h){c=mix(facade(vec2(q.x*1.2+80.,q.y),.3,id,h,wet),fog,.80);t=g;}}}
  float s=rd.x>0.?1.:-1.,g=(s*WD-ro.x)/rd.x;if(g>0.&&g<t){vec3 P=ro+rd*g;float id,h=house(P.z,s,id);if(P.y<h&&!open_(P.z)&&P.z<58.){c=facade(vec2(P.z,P.y),s,id,h,wet);c*=(.80+.25*s*.5)*(wet<-5.?1.:.80);c+=(wet>-5.?vec3(1.):vec3(.22,.85,1.1))*wetedge(P,h,s);c=mix(c,fog,1.-exp(-g*.034));t=g;}
    else if(P.z>33.||P.z<25.){}}
  // the corner houses, seen from the crossing
  {float gz=(33.-ro.z)/rd.z;vec3 P=ro+rd*gz;if(gz>0.&&gz<t&&abs(P.x)>WD){float id,h=house(33.5,s,id);if(P.y<h+2.){c=facade(vec2(P.x,P.y),s*.5,id,h,wet)*(wet<-5.?.8:.65);c+=(wet>-5.?vec3(1.):vec3(.22,.85,1.1))*wetedge(vec3(P.x,P.y,34.),h,s);c=mix(c,fog,1.-exp(-gz*.021));t=gz;}}}
  // balconies, awnings and boards stand out into the street
  g=(s*(WD-.85)-ro.x)/rd.x;if(g>0.&&g<t){vec3 P=ro+rd*g;float id,h=house(P.z,s,id);if(!open_(P.z)&&P.z<58.&&P.y<h-1.){float w=3.7,i=floor(P.z/w+s*.37),x=(P.z/w+s*.37-i)*w,f=floor(P.y/3.3),y=P.y-f*3.3,b=h1(i*7.7+f*3.1+s);if(f>.5&&b>.42&&x>.2&&x<3.5){float d=min(abs(y-.05)-.07,abs(y-.98)-.028);d=min(d,max(abs(fract(x*7.5)-.5)/7.5-.012,abs(y-.5)-.5));if(b>.85)d=min(d,max(abs(y-.5)-.45,.02-abs(fract(x*2.+.25*sin(y*9.))-.5)*.1));
      if(d<0.){c=mix(vec3(.018,.026,.028),vec3(.075,.090,.088),step(y,.13))*(.7+.4*n2(P.zy*7.));c=mix(c,fog,1.-exp(-g*.021));t=g;}
      // green that somebody used to water
      float gr=n2(P.zy*vec2(2.2,1.6)+id*7.)*.55+n2(P.zy*9.+id)*.30+n2(P.zy*27.)*.28;if(b>.55&&y>-.5&&y<1.5&&gr>.60+.12*abs(y-.7)){c=mix(vec3(.006,.022,.016),vec3(.050,.105,.050),n2(P.zy*31.)*n2(P.zy*12.)*2.);c=mix(c,fog,1.-exp(-g*.021));t=g;}}
    else if(f<.5&&b>.3&&y>2.55&&y<3.2){float e=y-2.55-.18*step(.5,fract(x*3.))*.4;if(e>0.){c=mix(vec3(.030,.048,.054),vec3(.050,.034,.030),step(.6,b))*(.6+.6*step(.5,fract(x*1.6)))*(.8+.3*n2(P.zy*9.));c=mix(c,fog,1.-exp(-g*.021));t=g;}}}}
  if(all){ // and over it, all the wires at once
    for(int i=0;i<7;i++){float k=float(i),x=(mod(k,2.)*2.-1.)*(2.9-.24*k)+.2;g=(x-ro.x)/rd.x;if(g<0.||g>t)continue;vec3 P=ro+rd*g;float u=fract((P.z+k*1.3)/9.)-.5,y=5.2+.21*k+(u*u*4.-1.)*(.35+.10*h1(k)),d=abs(P.y-y);d=min(d,abs(P.y-y-.11-.05*sin(P.z*2.)));float px=.0013*g+.012;c=mix(c,vec3(.010,.014,.020)+vec3(1.,.60,.28)*(.18+1.6*pow(.5+.5*sin(P.z*1.7-uT*2.4+k*2.),16.)),smoothstep(px*1.6,px*.4,d)*exp(-g*.02));}}
  return vec4(c,t);}
`;
// rafts of hyacinth going down the street on the water: where each one is, and how wide
const RAFT = `const float GAP=2.6;vec3 raft(float i){float a=h1(i*2.7+.3),k=mod(i+floor(uT*.38/GAP),18.);return vec3((a*2.-1.)*3.9+.35*sin(uT*.13+i*2.),k*GAP+fract(uT*.38/GAP)*GAP+3.+.5*(h1(i*5.1+.9)-.5),.38+.75*h1(i*7.7)*h1(i*3.3+2.));}
`;
export default {
  id: 'water', quiet: 1, bodies: ['fish'],
  solid(p, s) {
    const L = level(p), t = s.t, T = s.tall, out = [], ro = this.cam(p, s).ro; if (L < .9) return out; const q = p + .006 * Math.sin(t * .35), at = (u) => { const c = spline(u); return [T ? c[0] * .8 : c[0], c[1] + .10 * Math.sin(t * .5), c[2]]; }, c = at(q), d = sub(at(q + .02), at(q - .02)), e = sub(at(q + .10), at(q + .04)), turn = Math.atan2(d[2], d[0]), bend = Math.atan2(e[2], e[0]) - turn;
    if (p > .22) out.push({ of: 'fish', who: 0, at: c, big: 5.6, turn: heading(d), act: [1, t * 1.7 + q * 26, Math.max(-.3, Math.min(.3, Math.atan2(Math.sin(bend), Math.cos(bend)) * .42)), .13] });
    for (let i = 0; i < (T ? 66 : 120); i++) { const a = lane(i, t, L, c); if (a[2] < ro[2] + .9) continue; const b = lane(i, t + .14, L, c), v = sub(b, a); if (Math.abs(v[2]) > 3) continue; out.push({ of: 'fish', who: 1 + i, at: a, big: .16 + .24 * h1(i * 2.3 + 5) ** 2, turn: heading(v), act: [1, t * (6.5 + 2 * h1(i)) + i, .10 * Math.sin(t * .8 + i), .16] }); }
    return out;
  },
  cam: (p, s) => { const T = s.tall, l = level(p), x = T ? 0 : -.9; return eye(path([[-.2, [x, 12, -1, x, 2.5, 20]], [.10, [x, 2.9, 3.5, x, T ? 1.5 : 2.3, 20]], [.24, [x, 2.0, 7.5, x, T ? 1.7 : 2.4, 22]], [.44, [x - .3, 1.9, 12.5, x - .4, T ? 2.2 : 2.9, 29]], [.64, [x - 1.2, 1.7, 8.5, x - .2, T ? 2.0 : 2.6, 22]], [.84, [T ? -1.2 : -2.9, 2.1, 4.6, T ? .3 : -.1, T ? 2.3 : 2.9, 12]], [1.1, [T ? -1 : -2.3, .8, 2.0, T ? 0 : -.8, 7.0, 7]]], p), s, .035, T ? .85 : .95); },
  look: (p) => ({ bloom: 1.0, echo: .12, expo: 1.12, warm: 0, vig: .38, wide: .7, trip: .06 }),
  knobs: (p) => [level(p), S(0, .15, p) * (1 - .8 * S(.8, 1, p)), 0, 0],
  dust: { a: 70, n: 1, size: 1.5, gain: 1, firm: 1 },
  grain: {
    seat: `
${RAFT}
vec3 mine(vec4 h,vec2 gid,out float lum){float L=uK.x;vec4 g=more4(gid,5.);vec3 n,p;
  if(h.w<.55){lum=0.;return vec3(0.,-9.,0.);}
  if(uRo.y<L+.3&&h.w<.955){ // the roots of the hyacinth, like hair let down
    float i=floor(fract(h.w*611.3)*18.);vec3 f=raft(i);float k=floor(g.w*110.),a=h1(k*1.3+i)*6.28318,rr=f.z*.86*sqrt(h1(k*2.9+i*3.)),l=(.16+.42*h1(k*4.1+i))*(1.-.5*rr/f.z),t=g.x;p=vec3(f.x+cos(a)*rr,L-.02-l*t,f.y+sin(a)*rr);float fr=(g.y-.5)*.075*sin(t*3.1416);p.x+=fr+.10*t*t*sin(uT*.7+k+i);p.z+=(g.z-.5)*.05*sin(t*3.1416)-.16*t*t;lum=60.+(.07+.10*(1.-t))*exp(-max(f.y-uRo.z,0.)*.10);if(f.y>uRo.z+15.)lum=0.;return p;}
  if(uRo.y<L-.1){float w=g.z;p=vec3((h.x*2.-1.)*4.4,mod(h.y*6.+uT*(.05+.35*step(.9,w)),max(L,.5)),5.+22.*h.z*h.z);p.x+=.2*sin(uT*.4+g.y*40.);lum=70.+.10+.6*step(.9,w);return p;}
  // what the rain does where it lands
  float z=6.+pow(h.x,1.6)*34.,x=(h.y*2.-1.)*4.4,ph=fract(uT*(1.6+h.z)+h.w*90.),c=floor(uT*(1.6+h.z)+h.w*90.);x=(h1(c*1.3+h.y*50.)*2.-1.)*4.4;z=6.+pow(h1(c*2.7+h.x*70.),1.6)*34.;float a=g.x*6.28;p=vec3(x,L+.02+.34*ph*(1.-ph)*(.5+g.y),z)+vec3(cos(a),0.,sin(a))*.10*ph;lum=70.+(.5+.4*g.z)*(1.-ph)*uK.y;return p;}`,
    tone: `ink=tone>8.5?1.25:tone>6.5?0.:.9;thin=1.;if(tone>8.5)c=mix(vec3(.62,.92,.84),vec3(.95,1.05,.92),h.y*.6);else if(tone>6.5)c=vec3(.75,.86,.80);else c=vec3(.32,.66,.42);
  if(ink>.5&&uRo.y<uK.x+.4){float k=1.-exp(-max(z-3.5,0.)*.052);vec3 w=mix(vec3(.010,.060,.066),vec3(.075,.27,.235),clamp(P.y*.27,0.,1.));c=mix(c*lm,w,k);lm=1.;}`,
  },
  more: tell('water'),
  frag: `${AIR}${SKIN}${STREET}${RAFT}
// how light falls through a moving surface: a net of it, drawn tight and let go
float net(vec2 q){q+=.35*vec2(n2(q*.7+uT*.07),n2(q*.7+5.-uT*.06));float m=9.,m2=9.;vec2 i=floor(q),f=fract(q);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 o=vec2(x,y),c=i+o;vec2 k=vec2(h2(c+3.1),h2(c+8.7));float d=length(o+.5+.42*sin(uT*.55+6.28318*k)-f);if(d<m){m2=m;m=d;}else m2=min(m2,d);}return exp(-(m2-m)*11.);}
float caus(vec2 q){float a=net(q),b=net(q*1.63+7.);return a*b*1.5+.22*a+.10*b;}
// leaves of the hyacinth, from under or from over: x how much of one there is, y which leaf, z how near its middle
vec3 leaves(vec2 q){float in_=0.;float k0=floor((q.y-3.)/GAP-fract(uT*.38/GAP)+.5),go=floor(uT*.38/GAP);for(int j=-1;j<=1;j++){float k=k0+float(j);if(k<0.||k>17.)continue;float i=mod(k-go,18.);vec3 f=raft(i);vec2 d=q-f.xy;float l=length(d)/f.z;if(l<1.2)in_=max(in_,1.-l+.35*(n2(d*3.+i*7.)-.5));}if(in_<=0.)return vec3(0);vec2 w=q*7.,i=floor(w),f=fract(w);float b=9.,id=0.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 o=vec2(x,y),c=i+o;float r=h2(c+1.7),d=length((o+.5+.36*(vec2(r,h2(c+5.3))*2.-1.)-f)*vec2(1.,.8+.4*r))/(.46+.24*r);if(d<b){b=d;id=r;}}return vec3(smoothstep(.0,.10,in_)*smoothstep(1.02,.90,b),id,1.-b);}
vec3 LF;
// scales, row behind row: how near one is to the edge of one
float scale(vec2 q,float f,out float id){float a=-q.x*f,b=q.y*f,j=floor(a);id=.5;for(int k=-1;k<2;k++){float jj=j+float(k),y=b/1.36+mod(jj,2.)*.5,i=floor(y);float l=length(vec2(a-jj,(y-i-.5)*1.36));if(l<1.14){id=h2(vec2(jj,i));return 1.14-l;}}return .3;}
vec3 fishy(Skin k,vec3 rd,float L,vec3 P){vec3 q=k.q;bool big=k.who==0;float fin=float(k.part),nv=abs(dot(k.n,rd)),ri=pow(1.-nv,2.4),up=sat(k.n.y*.5+.5),ca=caus(vec2(P.x+P.z*.6,P.z*.8-P.x*.3)*(big?1.1:2.)),id,e=scale(q.xy+.012*sin(q.yx*11.),big?40.:24.,id),wd=.17,ed=ss(wd,wd*.25,e)*(1.-fin)*ss(.60,.50,q.x);
  float th=nv*1.4+id*.16+q.x*.25+(big?uT*.02:float(k.who)*.013);vec3 film=mix(hue(.46+th*.30),hue(.06+th*.2),ss(-.10,.22,q.y));vec3 b=mix(vec3(.004,.014,.022),vec3(.012,.050,.060),up);
  if(big)film=mix(vec3(.80,.24,.07),vec3(1.,.76,.42),ss(.12,-.22,q.y))*(.75+.5*id);float key=sat(dot(k.n,normalize(vec3(-.35,.72,-.60))));b+=film*(.10+.55*key)*(.35+.65*id)*(1.-fin)*(1.-.75*ed)*(big?.62:.55)*(.45+.9*ss(.9,.2,e))+mix(vec3(.75,1.,1.),vec3(1.,.80,.46),ss(-.05,.25,q.y))*ed*(.07+.62*key*key)*(.45+1.1*ca)*(big?1.25:1.);b+=vec3(.55,.95,1.)*ca*sat(k.n.y+.25)*.55;b*=.72+.5*h3(floor(q*(big?420.:160.)));
  // rays of the fins
  float an=q.x<-.55?q.y*70./(1.+(-.55-q.x)*2.):q.x*62.+q.y*22.;b+=fin*(mix(vec3(.25,.80,1.),vec3(1.,.60,.30),ss(-.25,.3,q.y))*ss(.20,.04,abs(fract(an*(big?1.25:.6))-.5))*.30*(.35+up)+.05*film);b+=mix(vec3(.35,.90,1.),vec3(1.,.62,.28),sat(rd.z*.5+k.n.x*.5))*ri*(big?.42:.5);
  // the head: no scales on it, the plate over the gills, the eye
  float hd=ss(.50,.62,q.x);b+=hd*film*(.05+.20*key)*(.55+.6*n3(q*28.))+hd*vec3(.5,.9,1.)*thr(abs(fract(n2(q.xy*7.+2.)*5.)-.5),.05)*.10;if(big){float g=length((q.xy-vec2(.60,-.10))*vec2(1.,.72));b+=vec3(1.,.74,.42)*(thr(abs(g-.115+.01*n2(q.xy*19.)),.0030)+.5*thr(abs(g-.150+.01*n2(q.xy*23.)),.0022))*step(q.x,.66)*(.4+key);
    // along its side run the arms of the river it is
    float r=q.y+.05+.035*sin(q.x*7.+uT*.3)+.05*n2(q.xy*vec2(5.,2.)+3.),rn=pow(.5+.5*sin(q.x*9.+uT*1.5),4.);for(int i=0;i<4;i++){float f=float(i),y=r-(f-1.4)*.070*(1.-abs(q.x)*.4)+.022*sin(q.x*(9.+4.*f)+f*2.);b+=mix(vec3(1.,.58,.24),vec3(1.,.86,.60),rn)*thr(abs(y),.0030)*(.55+1.3*rn)*(1.-fin)*ss(-.72,-.55,q.x)*ss(.50,.38,q.x);}}
  vec2 ey=(q.xy-vec2(.892,-.060))*vec2(1.,1.);float r=length(ey);float in_=ss(.036,.030,r);b=mix(b,vec3(1.,.66,.22)*(.10+.75*n2(vec2(atan(ey.y,ey.x)*7.,r*190.)))*(big?.8:1.1),in_);b=mix(b,vec3(.002,.004,.008),ss(.0205,.0170,r));b+=vec3(1.)*ss(.0060,.0035,length(ey-vec2(.007,.009)))*1.4;b+=vec3(1.,.70,.34)*thr(abs(r-.036),.0025)*.45;return b;}
vec4 below(vec3 ro,vec3 rd,vec2 uv,float L,vec4 o){vec2 cq=vec2(0);vec3 cw=vec3(0);float sun=exp(-dot(rd.xy-vec2(.06,.30),rd.xy-vec2(.06,.30))*5.);
  vec3 deep=mix(vec3(.0025,.010,.022),vec3(.010,.060,.092),smoothstep(-.35,.60,rd.y))+vec3(.40,.17,.055)*exp(-dot(rd.xy-vec2(.02,.10),rd.xy-vec2(.02,.10))*16.)*.42;vec3 P;float t=o.a;vec3 c=o.rgb*vec3(.20,.46,.62)*1.25;
  if(rd.y<0.){float g=-ro.y/rd.y;if(g<t){P=ro+rd*g;t=g;float silt=fbm2(P.xz*.9),rp=n2(vec2(P.x*1.3+2.*n2(P.xz*.6),P.z*5.));c=mix(vec3(.006,.014,.020),vec3(.030,.046,.050),silt)*(.6+.7*rp);c+=vec3(.95,.55,.24)*thr(abs(fract(silt*7.)-.5),.035+.004*g)*.10;c=mix(c,vec3(.10,.16,.17),step(abs(P.x),.07)*step(.4,fract(P.z*.25))*smoothstep(.62,.35,silt)*.8);cq=P.xz*1.05;cw=vec3(.42,.95,1.)*exp(-L*.10)*.62;}}
  P=ro+rd*min(t,60.);if(t<58.&&P.y>.02&&P.y<L){cq=vec2((abs(P.x)>4.4?P.z:P.x)*.80+P.y*.25,P.y*.80+P.z*.05);cw=vec3(.32,.85,1.)*exp(-(L-P.y)*.18)*.42;}
  if(rd.y>0.){float g=(L-ro.y)/rd.y;if(g<t){P=ro+rd*g;t=g;vec2 q=P.xz;float far=exp(-g*.05),e=.05;
    // the underside of the water: the evening in a window overhead, and round it a mirror as black as the street
    float a=fbm2(q*vec2(1.5,1.1)+uT*.17),ax=fbm2((q+vec2(e,0.))*vec2(1.5,1.1)+uT*.17),az=fbm2((q+vec2(0.,e))*vec2(1.5,1.1)+uT*.17);vec2 n=vec2(ax-a,az-a)/e*.42;float w=smoothstep(.36,.80,rd.y+n.x*.55+n.y*.65);
    c=mix(deep*(.5+.6*a),mix(vec3(.12,.30,.40),vec3(1.,.52,.22),ss(.3,.95,a+n.y*.4)*.55),w*.62);c+=mix(vec3(.30,.85,1.),vec3(1.,.62,.28),a)*thr(abs(fract(a*6.-uT*.05)-.5),.05)*(.12+.65*w)*far;cq=q*1.5+n*.25;cw=vec3(.50,.95,1.)*(.10+.35*sun)*(.3+.7*far);
    for(int i=0;i<3;i++){float f=float(i);vec2 z=q*(.8+.45*f)+f*7.,j=floor(z),u=fract(z)-.5;float r=h2(j+f*19.),ph=fract(uT*(.45+.3*r)+r*7.);c+=mix(vec3(.4,.9,1.),vec3(1.,.72,.4),r)*thr(length(u)-ph*.46,.014+.002*g)*(1.-ph)*(1.-ph)*far*.75;}
    vec3 lf=LF;float sh=smoothstep(0.,.2,lf.x);cw*=1.-sh;c=mix(c,vec3(.004,.016,.014)+mix(vec3(.05,.32,.20),vec3(.9,.8,.3),lf.y)*thr(1.-lf.z,.10)*.5*exp(-g*.16),sh*.94);}}
  c+=(t<38.&&dot(cw,cw)>1e-5?cw*caus(cq):vec3(0));c=mix(c,deep,1.-exp(-t*.050));
  Skin k=skin();if(k.on>0.&&k.t<t+1.){vec3 b=fishy(k,rd,L,ro+rd*k.t);b=mix(b,deep*1.1,1.-exp(-max(k.t-1.5,0.)*.042));c=mix(c,b,k.on);if(k.on>.5)t=k.t;}
  // light comes down in curtains, all of them from where the evening is
  vec2 sq=uv-vec2(.10,1.05);float an=atan(sq.x,-sq.y),rl=length(sq),sf=0.;for(int i=0;i<3;i++){float f=float(i);sf+=smoothstep(.52,.95,n2(vec2(an*(9.+8.*f)+f*9.,uT*(.10+.03*f)+f*4.)))*(.55-.12*f);}c+=mix(vec3(.20,.62,.80),vec3(1.,.60,.28),ss(.9,.2,rl))*sf*smoothstep(1.75,.35,rl)*.22;return vec4(c,t);}
vec4 above(vec3 ro,vec3 rd,vec2 uv,vec4 o);
vec4 scene(vec3 ro,vec3 rd,vec2 uv){float L=uK.x,ln=ro.y+uv.y*.60+.011*sin(uv.x*3.1+uT*.9)+.006*sin(uv.x*8.3-uT*1.6)+.020*(n2(vec2(uv.x*4.+uT*.3,uT*.6))-.5)+.005*(n2(vec2(uv.x*15.-uT*.9,uT*1.1))-.5)-L;float k=step(abs(ro.y-L),.9);
  // a film of water runs down the eye just over the line, and bends the street
  if(k>.5&&ln>0.){float f=exp(-ln*38.);rd=normalize(rd+vec3(n2(vec2(uv.x*17.,uv.y*5.+uT*1.7))-.5,(n2(vec2(uv.x*13.+9.,uv.y*7.+uT*1.3))-.5)*1.4,0.)*.11*f);}
  vec3 e_=ln>0.?ro:ro+rd*.62*step(L,ro.y);float g_=(max(L,0.)-e_.y)/rd.y;LF=g_>0.&&g_<50.&&L>.12?leaves((e_+rd*g_).xz):vec3(0);vec4 o=town(e_,rd,ln>0.?L:-9.,ln>0.);o=ln>0.?above(ro,rd,uv,o):below(e_,rd,uv,L,o);
  // where the water touches the eye: a dark lip, and a hair of light along it
  if(k>.5&&ln<0.){ // under it the water is full of air
    float f=exp(ln*20.),fo=0.;for(int j=0;j<3;j++){float g=34.+31.*float(j);vec2 w=vec2(uv.x*g+n2(uv*9.)*1.5,uv.y*g-uT*(.7+.4*float(j)));vec2 i=floor(w),c=fract(w)-.5-.6*(vec2(h2(i+2.),h2(i+6.))-.5);float a=h2(i+float(j)*11.);fo+=step(1.-.42*f*n2(vec2(uv.x*7.,uT*.4+float(j)))*1.6,a)*smoothstep(.17,.02,length(c));}
    o.rgb=mix(o.rgb,o.rgb*.62+vec3(.010,.050,.045),.75*exp(ln*26.));o.rgb+=vec3(.55,.80,.70)*fo*.55;}
  // the street, bent double in the last finger of water
  if(k>.5&&ln>0.)o.rgb=mix(o.rgb,o.rgb*vec3(.62,.95,.88)+vec3(.02,.07,.06),.75*exp(-ln*30.));
  o.rgb+=vec3(.70,.90,.78)*k*smoothstep(.0028,.0,abs(ln))*(.10+.45*n2(vec2(uv.x*9.,uT*.6)));return o;}
vec4 above(vec3 ro,vec3 rd,vec2 uv,vec4 o){float L=uK.x;float tw=(max(L,0.)-ro.y)/rd.y;
  if(rd.y<0.&&tw<o.a){vec3 P=ro+rd*tw;float road=smoothstep(.10,-.05,L-.12*n2(P.xz*.6));vec2 q=P.xz;
    // rings of rain, and the slow heave under them
    vec2 e=vec2(0.);vec3 rng=vec3(0);for(int k=0;k<3;k++){vec2 w=q*(1.6+float(k)*1.1)+float(k)*7.,i=floor(w),f=fract(w)-.5;float r=h2(i+float(k)*19.),ph=fract(uT*(.9+.5*r)+r*7.);vec2 d=f-.5*(vec2(h2(i+3.),h2(i+8.))-.5);float l=length(d);e+=d/(l+.01)*cos((l-ph*.45)*46.)*exp(-pow((l-ph*.45)*17.,2.))*(1.-ph)*.10;rng+=mix(vec3(.25,.85,1.),vec3(1.,.62,.28),r)*thr(l-ph*.45,.010+.0016*tw)*(1.-ph)*(1.-ph)*step(ph,.98);}
    float fa=exp(-tw*.05);vec2 hv=vec2(n2(q*.8+uT*.22)-n2(q*.8+vec2(.3,0.)+uT*.22),n2(q*.8+uT*.22)-n2(q*.8+vec2(0.,.3)+uT*.22));vec3 n=normalize(vec3(-e.x*uK.y*fa-hv.x*.16,1.,-e.y*uK.y*fa-hv.y*.16)),r=reflect(rd,n);r.y=abs(r.y)+.002;
    float fr=.10+.90*pow(1.-sat(dot(n,-rd)),3.);vec3 ref=town(P+vec3(0.,.01,0.),r,L,false).rgb;float cl=fbm2(q*vec2(.5,.22)+vec2(0.,-uT*.10));vec3 mud=mix(vec3(.006,.012,.020),vec3(.030,.026,.034),cl);float lv=cl*5.+n2(q*vec2(.9,.5)+uT*.12)*2.;mud+=mix(vec3(.10,.70,.80),hue(.05+lv*.06),.45)*thr(abs(fract(lv)-.5),.04+.008*tw)*.30;
    vec3 c=mix(mud,ref*vec3(1.02,.96,.88),fr);c+=ref*vec3(.8,.7,.55)*smoothstep(.62,.78,n2(q*vec2(1.3,.35)+vec2(sin(q.y*.3),-uT*.16)))*smoothstep(.45,.7,n2(q*9.))*.22;
    // before it comes: the wet road, with its paint
    vec3 rdw=mix(vec3(.020,.026,.030),vec3(.050,.058,.060),n2(q*4.))*(.8+.3*n2(q*31.));rdw=mix(rdw,vec3(.17,.18,.17),step(abs(q.x),.07)*step(.4,fract(q.y*.25))*.7*step(.3,n2(q*8.)));float zb=step(22.,q.y)*step(q.y,24.6)*step(.5,fract(q.x*.9));rdw=mix(rdw,vec3(.18),zb*.6*step(.25,n2(q*7.)));rdw=mix(rdw,ref,.06+.8*fr*(.5+n2(q*1.7)));c=mix(c,rdw,road);
    c+=rng*uK.y*1.1*fa*(.35+.65*(1.-road));
    if(L>.12){vec3 lf=LF;c=mix(c,mix(vec3(.020,.050,.028),vec3(.085,.170,.055),lf.y)*(.45+.75*lf.z),lf.x*smoothstep(.12,.4,L));}
    c=mix(c,mist(rd),1.-exp(-max(tw-9.,0.)*.018));o=vec4(c,tw);}
  // the rain itself, near and far
  float ra=0.;for(int k=0;k<4;k++){float f=float(k),s=5.+f*6.;vec2 w=uv*vec2(s*3.2,s*.42)+vec2(uv.y*s*.35+f*9.,uT*(4.6+f*.8)+f*3.);vec2 i=floor(w);w=fract(w);float r=h2(i+f*31.);ra+=step(.62,r)*smoothstep(.10+.03*f,.0,abs(w.x-.5+.3*(r-.8)))*smoothstep(0.,.4,w.y)*smoothstep(1.,.5,w.y)*(.32-.06*f);}
  o.rgb+=(mist(rd)*1.4+vec3(.10,.20,.26))*ra*uK.y*.55;return o;}
`,
};
