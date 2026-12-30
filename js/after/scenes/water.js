// A street in the old quarter in the first great flood after us. The river comes up past the eyes of whoever is standing there, and down below, in the middle of the road, a great wheel of small fish turns.
// Water hyacinth drifts over it, as it does on that river.
import { eye, path, S, tell, AIR } from '../kit.js';
const level = (p) => -.05 + 4.6 * S(.10, .90, p);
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
  float s=rd.x>0.?1.:-1.,g=(s*WD-ro.x)/rd.x;if(g>0.&&g<t){vec3 P=ro+rd*g;float id,h=house(P.z,s,id);if(P.y<h&&!open_(P.z)&&P.z<58.){c=facade(vec2(P.z,P.y),s,id,h,wet);c*=(.80+.25*s*.5)*(wet<-5.?1.:.80);if(wet>-5.)c+=wetedge(P,h,s);c=mix(c,fog,1.-exp(-g*.034));t=g;}
    else if(P.z>33.||P.z<25.){}}
  // the corner houses, seen from the crossing
  {float gz=(33.-ro.z)/rd.z;vec3 P=ro+rd*gz;if(gz>0.&&gz<t&&abs(P.x)>WD){float id,h=house(33.5,s,id);if(P.y<h+2.){c=facade(vec2(P.x,P.y),s*.5,id,h,wet)*(wet<-5.?.8:.65);if(wet>-5.)c+=wetedge(vec3(P.x,P.y,34.),h,s);c=mix(c,fog,1.-exp(-gz*.021));t=gz;}}}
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
  id: 'water', quiet: 1,
  cam: (p, s) => { const T = s.tall, l = level(p), x = T ? 0 : -.9; return eye(path([[-.2, [x, 11, 1, x, 2.5, 20]], [.24, [x, 2.15, 5, x, T ? 1.5 : 2.2, 20]], [.62, [x + .2, 2.0, 7.4, x + .2, T ? 1.7 : 2.35, 22]], [1.1, [x + .5, 1.5, 12, x + .5, T ? 2.6 : 3.4, 24]]], p), s, .035, T ? .85 : .95); },
  look: (p) => ({ bloom: 1.0, echo: .12, expo: 1.25, warm: 0, vig: .38, wide: .7, trip: .06 }),
  knobs: (p) => [level(p), S(0, .15, p) * (1 - .8 * S(.8, 1, p)), 0, 0],
  dust: { a: 70, n: 1, size: 1.5, gain: 1, firm: 1 },
  grain: {
    seat: `
${RAFT}
vec3 mine(vec4 h,vec2 gid,out float lum){float L=uK.x;vec4 g=more4(gid,5.);vec3 n,p;
  if(h.w<.86){ // the shoal: a wheel of fish turning in the road, and a stream of them on their way to join it
    float on=smoothstep(1.5,2.9,L),N=1900.,i=floor(fract(h.w*911.3+h.z*.37)*N),r=h1(i*1.713+.3),q=h1(i*3.917+.8),e=h1(i*7.131+.2),w=h1(i*2.371+.6);if(on<.01||uRo.y>L+.6){lum=0.;return vec3(0.,-9.,0.);}
    vec3 c,d;float cx=uTall>.5?0.:1.9,cz=20.5;
    if(q<.93){ // narrow on the road, wide under the light, in three arms
      float yn=pow(r,.52),top=max(L-.30,.9),R=.55+2.65*pow(yn,1.7)+(e-.5)*(.35+.9*yn),arm=floor(w*3.),sp=fract(w*3.)-.5,an=arm*2.0944+sp*1.5+yn*3.6-uT*.34-.8*R*.25;c=vec3(cx+.35*sin(uT*.21+yn*2.2),mix(.25,top,yn),cz)+vec3(cos(an)*R,0.,sin(an)*R);c.y=min(c.y+.12*sin(an*3.+i),L-.22);d=normalize(vec3(sin(an),.12,-cos(an)));}
    else{float t=fract(w+uT*.022*(1.+.4*e)),z=mix(46.,cz+2.,t);vec2 sp=vec2(e-.5,r-.5)*2.6;c=vec3(cx*t+2.6*sin(z*.30+uT*.10)*(1.-.35*t)+sp.x,min(L*.52,2.4)+.55*sin(z*.23-uT*.12)+sp.y,z);d=normalize(vec3(-2.6*.30*cos(z*.30+uT*.10),-.13*cos(z*.23-uT*.12),-1.));}
    c+=.10*vec3(sin(uT*1.1+i),sin(uT*.9+i*1.7),cos(uT*1.3+i*2.3));vec3 u=normalize(cross(d,vec3(0.,1.,0.)));
    float s=g.x*2.-1.,v=g.y*2.-1.,th=s>-.62?.40*pow(max(1.-pow(abs(s-.16)/.86,2.),0.),.66)+.04:.05+.62*pow((-s-.62)/.38,.8);if(s<-.80&&abs(v)<(-s-.80)*2.8){lum=0.;return vec3(0.,-9.,0.);}
    float len=.17+.08*e;p=c+d*s*len+u*(.055*sin(uT*10.+i*1.3-s*2.6)*(1.-s)*.5*len*6.)+vec3(0.,v*th*len*.70,0.);
    // dark on the back, silver on the belly; when one of them rolls it catches the light, and the flash runs through the others
    float roll=pow(sat_(.5+.5*sin(uT*1.1+c.x*1.6+c.y*2.3+c.z*.9+e*1.4)),7.);lum=90.+(.13+.34*smoothstep(.5,-.5,v)+.75*roll*(.25+.75*sat_(1.-abs(v+.15))))*step(.12,length(vec2(s-.70,v*th-.08)));if(c.y>L-.18)lum=0.;return p;}
  if(uRo.y<L+.3&&h.w<.955){ // the roots of the hyacinth, like hair let down
    float i=floor(fract(h.w*611.3)*18.);vec3 f=raft(i);float k=floor(g.w*110.),a=h1(k*1.3+i)*6.28318,rr=f.z*.86*sqrt(h1(k*2.9+i*3.)),l=(.16+.42*h1(k*4.1+i))*(1.-.5*rr/f.z),t=g.x;p=vec3(f.x+cos(a)*rr,L-.02-l*t,f.y+sin(a)*rr);float fr=(g.y-.5)*.075*sin(t*3.1416);p.x+=fr+.10*t*t*sin(uT*.7+k+i);p.z+=(g.z-.5)*.05*sin(t*3.1416)-.16*t*t;lum=60.+.20+.16*(1.-t);if(f.y>uRo.z+15.)lum=0.;return p;}
  if(uRo.y<L-.1){float w=g.z;p=vec3((h.x*2.-1.)*4.4,mod(h.y*6.+uT*(.05+.35*step(.9,w)),max(L,.5)),5.+22.*h.z*h.z);p.x+=.2*sin(uT*.4+g.y*40.);lum=70.+.10+.6*step(.9,w);return p;}
  // what the rain does where it lands
  float z=6.+pow(h.x,1.6)*34.,x=(h.y*2.-1.)*4.4,ph=fract(uT*(1.6+h.z)+h.w*90.),c=floor(uT*(1.6+h.z)+h.w*90.);x=(h1(c*1.3+h.y*50.)*2.-1.)*4.4;z=6.+pow(h1(c*2.7+h.x*70.),1.6)*34.;float a=g.x*6.28;p=vec3(x,L+.02+.34*ph*(1.-ph)*(.5+g.y),z)+vec3(cos(a),0.,sin(a))*.10*ph;lum=70.+(.5+.4*g.z)*(1.-ph)*uK.y;return p;}`,
    tone: `ink=tone>8.5?1.25:tone>6.5?0.:.9;thin=1.;if(tone>8.5)c=mix(vec3(.62,.92,.84),vec3(.95,1.05,.92),h.y*.6);else if(tone>6.5)c=vec3(.75,.86,.80);else c=vec3(.32,.66,.42);
  if(ink>.5&&uRo.y<uK.x+.4){float k=1.-exp(-max(z-3.5,0.)*.052);vec3 w=mix(vec3(.010,.060,.066),vec3(.075,.27,.235),clamp(P.y*.27,0.,1.));c=mix(c*lm,w,k);lm=1.;}`,
  },
  more: tell('water'),
  frag: `${AIR}${STREET}${RAFT}
// how light falls through a moving surface: a net of it, drawn tight and let go
float net(vec2 q){q+=.35*vec2(n2(q*.7+uT*.07),n2(q*.7+5.-uT*.06));float m=9.,m2=9.;vec2 i=floor(q),f=fract(q);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 o=vec2(x,y),c=i+o;vec2 k=vec2(h2(c+3.1),h2(c+8.7));float d=length(o+.5+.42*sin(uT*.55+6.28318*k)-f);if(d<m){m2=m;m=d;}else m2=min(m2,d);}return exp(-(m2-m)*11.);}
float caus(vec2 q){float a=net(q),b=net(q*1.63+7.);return a*b*1.5+.22*a+.10*b;}
// leaves of the hyacinth, from under or from over: x how much of one there is, y which leaf, z how near its middle
vec3 leaves(vec2 q){float in_=0.;float k0=floor((q.y-3.)/GAP-fract(uT*.38/GAP)+.5),go=floor(uT*.38/GAP);for(int j=-1;j<=1;j++){float k=k0+float(j);if(k<0.||k>17.)continue;float i=mod(k-go,18.);vec3 f=raft(i);vec2 d=q-f.xy;float l=length(d)/f.z;if(l<1.2)in_=max(in_,1.-l+.35*(n2(d*3.+i*7.)-.5));}if(in_<=0.)return vec3(0);vec2 w=q*7.,i=floor(w),f=fract(w);float b=9.,id=0.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 o=vec2(x,y),c=i+o;float r=h2(c+1.7),d=length((o+.5+.36*(vec2(r,h2(c+5.3))*2.-1.)-f)*vec2(1.,.8+.4*r))/(.46+.24*r);if(d<b){b=d;id=r;}}return vec3(smoothstep(.0,.10,in_)*smoothstep(1.02,.90,b),id,1.-b);}
vec3 LF;
vec4 below(vec3 ro,vec3 rd,vec2 uv,float L){vec2 cq=vec2(0);vec3 cw=vec3(0);vec4 o=town(ro,rd,-9.,false);float sun=exp(-dot(rd.xy-vec2(.10,.30),rd.xy-vec2(.10,.30))*5.);
  vec3 deep=mix(vec3(.006,.040,.050),vec3(.080,.285,.250),smoothstep(-.42,.55,rd.y))+vec3(.16,.30,.20)*sun*.55;vec3 P;float t=o.a;vec3 c=o.rgb*vec3(.42,1.,.90)*1.15;
  if(rd.y<0.){float g=-ro.y/rd.y;if(g<t){P=ro+rd*g;t=g;float silt=fbm2(P.xz*.9);c=mix(vec3(.030,.050,.046),vec3(.120,.135,.100),silt)*(.75+.4*n2(P.xz*15.));c=mix(c,vec3(.15,.18,.15),step(abs(P.x),.07)*step(.4,fract(P.z*.25))*smoothstep(.62,.35,silt)*.8);cq=P.xz*1.15;cw=vec3(.55,.85,.62)*exp(-L*.24)*.42;}}
  P=ro+rd*min(t,60.);if(t<58.&&P.y>.02&&P.y<L){cq=vec2(P.z*.75+P.y*.25,P.y*.42+P.z*.12);cw=vec3(.42,.74,.58)*exp(-(L-P.y)*.38)*.30;}
  if(rd.y>0.){float g=(L-ro.y)/rd.y;if(g<t){P=ro+rd*g;t=g;vec2 q=P.xz;float far=exp(-g*.07),e=.05;
    // the underside of the water: the sky in a window overhead, and a mirror of the street all round it
    float a=fbm2(q*vec2(1.5,1.1)+uT*.17),ax=fbm2((q+vec2(e,0.))*vec2(1.5,1.1)+uT*.17),az=fbm2((q+vec2(0.,e))*vec2(1.5,1.1)+uT*.17),b=n2(q*5.1-uT*.5),bx=n2((q+vec2(e,0.))*5.1-uT*.5);vec2 n=vec2(ax-a,az-a)/e*.42+vec2(bx-b)/e*.045*far;
    float w=smoothstep(.36,.80,rd.y+n.x*.55+n.y*.65);vec3 up=vec3(.46,.60,.58);vec3 mir=deep*(.62+.5*a)+vec3(.10,.26,.21)*smoothstep(.1,1.2,n.y+.5);
    c=mix(mir,up,w);cq=q*1.5+n*.25;cw=vec3(.80,1.,.80)*(.16+.42*sun)*(.4+.6*far);
    vec3 lf=LF;float sh=smoothstep(0.,.2,lf.x);cw*=1.-sh;c=mix(c,mix(vec3(.010,.040,.026),vec3(.13,.30,.09),lf.y*lf.y*(.35+.65*lf.z)*(.4+w)),sh*.94);}}
  c+=(t<38.&&dot(cw,cw)>1e-5?cw*caus(cq):vec3(0));c=mix(c,deep,1.-exp(-t*.066));
  // light comes down in curtains, all of them from where the sky is
  vec2 sq=uv-vec2(.10,1.05);float an=atan(sq.x,-sq.y),rl=length(sq),sf=0.;for(int i=0;i<3;i++){float f=float(i);sf+=smoothstep(.46,.92,n2(vec2(an*(7.+6.*f)+f*9.,uT*(.10+.03*f)+f*4.)))*(.55-.12*f);}c+=vec3(.36,.68,.50)*sf*smoothstep(1.75,.35,rl)*.34;return vec4(c,t);}
vec4 above(vec3 ro,vec3 rd,vec2 uv);
vec4 scene(vec3 ro,vec3 rd,vec2 uv){float L=uK.x,ln=ro.y+uv.y*.60+.011*sin(uv.x*3.1+uT*.9)+.006*sin(uv.x*8.3-uT*1.6)+.020*(n2(vec2(uv.x*4.+uT*.3,uT*.6))-.5)+.005*(n2(vec2(uv.x*15.-uT*.9,uT*1.1))-.5)-L;float k=step(abs(ro.y-L),.9);
  // a film of water runs down the eye just over the line, and bends the street
  if(k>.5&&ln>0.){float f=exp(-ln*38.);rd=normalize(rd+vec3(n2(vec2(uv.x*17.,uv.y*5.+uT*1.7))-.5,(n2(vec2(uv.x*13.+9.,uv.y*7.+uT*1.3))-.5)*1.4,0.)*.11*f);}
  vec3 e_=ln>0.?ro:ro+rd*.62*step(L,ro.y);float g_=(max(L,0.)-e_.y)/rd.y;LF=g_>0.&&g_<50.&&L>.12?leaves((e_+rd*g_).xz):vec3(0);vec4 o=ln>0.?above(ro,rd,uv):below(ro+rd*.62*step(L,ro.y),rd,uv,L);
  // where the water touches the eye: a dark lip, and a hair of light along it
  if(k>.5&&ln<0.){ // under it the water is full of air
    float f=exp(ln*20.),fo=0.;for(int j=0;j<3;j++){float g=34.+31.*float(j);vec2 w=vec2(uv.x*g+n2(uv*9.)*1.5,uv.y*g-uT*(.7+.4*float(j)));vec2 i=floor(w),c=fract(w)-.5-.6*(vec2(h2(i+2.),h2(i+6.))-.5);float a=h2(i+float(j)*11.);fo+=step(1.-.42*f*n2(vec2(uv.x*7.,uT*.4+float(j)))*1.6,a)*smoothstep(.17,.02,length(c));}
    o.rgb=mix(o.rgb,o.rgb*.62+vec3(.010,.050,.045),.75*exp(ln*26.));o.rgb+=vec3(.55,.80,.70)*fo*.55;}
  // the street, bent double in the last finger of water
  if(k>.5&&ln>0.)o.rgb=mix(o.rgb,o.rgb*vec3(.62,.95,.88)+vec3(.02,.07,.06),.75*exp(-ln*30.));
  o.rgb+=vec3(.70,.90,.78)*k*smoothstep(.0028,.0,abs(ln))*(.10+.45*n2(vec2(uv.x*9.,uT*.6)));return o;}
vec4 above(vec3 ro,vec3 rd,vec2 uv){float L=uK.x;vec4 o=town(ro,rd,L,true);float tw=(max(L,0.)-ro.y)/rd.y;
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
