// A street in the old quarter in the first great flood after us. The river comes up past the eyes of whoever is standing there, and down below it is another town: motorbikes that have let go of the ground, and fish.
import { clouds, eye, path, S, tell, AIR } from '../kit.js';
const level = (p) => -.05 + 4.6 * S(.10, .90, p);
export const STREET = `
const float WD=4.6;
float house(float z,float s,out float id){float i=floor(z/3.7+s*.37);id=h1(i*3.17+s*41.);return 9.+7.*h1(i*1.9+s*17.)*h1(i*1.9+s*17.+2.);}
bool open_(float z){return z>25.&&z<33.;}
vec3 paint(float id){return id<.30?vec3(.62,.44,.17):id<.48?vec3(.46,.50,.47):id<.62?vec3(.30,.46,.50):id<.78?vec3(.66,.60,.49):id<.9?vec3(.56,.30,.22):vec3(.40,.50,.36);}
vec3 facade(vec2 q,float s,float id,float h,float wet){float w=3.7,i=floor(q.x/w+s*.37),x=(q.x/w+s*.37-i)*w,fl=3.3,f=floor(q.y/fl),y=q.y-f*fl;vec3 c=paint(id)*(.70+.30*n2(q*vec2(1.7,.9)+id*30.));
  // years of rain down the plaster
  float st=n2(vec2(q.x*5.5,q.y*.32+id*9.));c*=1.-.62*smoothstep(.45,.85,st)*smoothstep(0.,h*.9,q.y+2.);c*=.86+.2*n2(q*23.);float nb=h1(i*5.3+f*2.1+s),two=step(.5,h1(i*2.7+s));
  if(f<.5){float in_=step(.35,x)*step(x,w-.35)*step(y,2.75);vec3 k=mix(vec3(.17,.21,.22),vec3(.26,.24,.18),two)*(.65+.5*smoothstep(.15,.5,abs(fract(y*8.5)-.5)));k*=.75+.4*n2(q*vec2(2.,9.));c=mix(c,k,in_);float sg=step(2.8,y)*step(.15,x)*step(x,w-.15);c=mix(c,mix(vec3(.17,.09,.07),vec3(.08,.15,.20),two)*(.7+.4*n2(q*6.)),sg);}
  else{float n=two>.5?2.:1.,cx=(fract((x-.25)/(w-.5)*n)-.5)*(w-.5)/n,ww=two>.5?.52:.95;float d=box2(vec2(cx,y-1.55),vec2(ww,1.05));vec3 g=mix(vec3(.030,.045,.050),vec3(.20,.27,.28),smoothstep(-.2,1.,y*.4-.4+.3*n2(q*3.)));vec3 sh=mix(vec3(.06,.17,.14),vec3(.20,.13,.08),step(.6,id))*(.6+.6*step(.3,fract(y*9.)));float sw=step(.42,abs(cx)/ww);g=mix(g,sh,sw*step(.35,nb));c=mix(c,g,step(d,0.));c*=1.-.5*exp(-abs(d)*22.)*step(0.,d);c=mix(c,vec3(.6,.58,.5)*.8,step(abs(d-.09),.045)*.5);}
  c*=1.-.35*step(y,.16);c*=.55+.45*smoothstep(0.,.25,min(x,w-x));c=mix(vec3(dot(c,vec3(.3,.5,.2))),c,.62)*vec3(.30,.42,.46);c*=.62;return c*(1.-.55*smoothstep(1.4,0.,q.y-wet))*(.40+.75*smoothstep(0.,60.,q.x));}
vec3 sky(vec3 rd){float y=max(rd.y,0.);vec2 q=rd.xz/(rd.y+.22);float f=fbm2(q*.9+vec2(uT*.03,uT*.01));vec3 c=mix(vec3(.60,.70,.66),vec3(.07,.13,.17),smoothstep(0.,.62,y))*(.50+.95*f);vec2 e=rd.xy-vec2(.03,.05);return c+vec3(.95,.86,.58)*exp(-dot(e,e)*26.)*.75+vec3(.30,.30,.20)*exp(-dot(e,e)*5.);}
vec3 mist(vec3 rd){vec2 e=rd.xy-vec2(.03,.04);return vec3(.34,.44,.43)+vec3(.62,.56,.36)*exp(-dot(e,e)*22.);}
vec4 town(vec3 ro,vec3 rd,float wet,bool all){vec3 c=sky(rd),fog=mist(rd);float t=90.;
  // what closes the street, far off
  {float z=58.,g=(z-ro.z)/rd.z;if(g>0.){vec2 q=ro.xy+rd.xy*g;float id,h=house(q.x*1.2+80.,.3,id)*1.05;if(q.y<h){c=mix(facade(vec2(q.x*1.2+80.,q.y),.3,id,h,wet),fog,.80);t=g;}}}
  float s=rd.x>0.?1.:-1.,g=(s*WD-ro.x)/rd.x;if(g>0.&&g<t){vec3 P=ro+rd*g;float id,h=house(P.z,s,id);if(P.y<h&&!open_(P.z)&&P.z<58.){c=facade(vec2(P.z,P.y),s,id,h,wet);c*=.80+.25*s*.5;c=mix(c,fog,1.-exp(-g*.034));t=g;}
    else if(P.z>33.||P.z<25.){}}
  // the corner houses, seen from the crossing
  {float gz=(33.-ro.z)/rd.z;vec3 P=ro+rd*gz;if(gz>0.&&gz<t&&abs(P.x)>WD){float id,h=house(33.5,s,id);if(P.y<h+2.){c=facade(vec2(P.x,P.y),s*.5,id,h,wet)*.8;c=mix(c,fog,1.-exp(-gz*.021));t=gz;}}}
  // balconies, awnings and boards stand out into the street
  g=(s*(WD-.85)-ro.x)/rd.x;if(g>0.&&g<t){vec3 P=ro+rd*g;float id,h=house(P.z,s,id);if(!open_(P.z)&&P.z<58.&&P.y<h-1.){float w=3.7,i=floor(P.z/w+s*.37),x=(P.z/w+s*.37-i)*w,f=floor(P.y/3.3),y=P.y-f*3.3,b=h1(i*7.7+f*3.1+s);if(f>.5&&b>.42&&x>.2&&x<3.5){float d=min(abs(y-.05)-.07,abs(y-.98)-.028);d=min(d,max(abs(fract(x*7.5)-.5)/7.5-.012,abs(y-.5)-.5));if(b>.85)d=min(d,max(abs(y-.5)-.45,.02-abs(fract(x*2.+.25*sin(y*9.))-.5)*.1));
      if(d<0.){c=mix(vec3(.018,.026,.028),vec3(.075,.090,.088),step(y,.13))*(.7+.4*n2(P.zy*7.));c=mix(c,fog,1.-exp(-g*.021));t=g;}
      // green that somebody used to water
      float gr=n2(P.zy*vec2(2.2,1.6)+id*7.)*.55+n2(P.zy*9.+id)*.30+n2(P.zy*27.)*.28;if(b>.55&&y>-.5&&y<1.5&&gr>.60+.12*abs(y-.7)){c=mix(vec3(.006,.022,.016),vec3(.050,.105,.050),n2(P.zy*31.)*n2(P.zy*12.)*2.);c=mix(c,fog,1.-exp(-g*.021));t=g;}}
    else if(f<.5&&b>.3&&y>2.55&&y<3.2){float e=y-2.55-.18*step(.5,fract(x*3.))*.4;if(e>0.){c=mix(vec3(.030,.048,.054),vec3(.050,.034,.030),step(.6,b))*(.6+.6*step(.5,fract(x*1.6)))*(.8+.3*n2(P.zy*9.));c=mix(c,fog,1.-exp(-g*.021));t=g;}}}}
  if(all){ // and over it, all the wires at once
    for(int i=0;i<7;i++){float k=float(i),x=(mod(k,2.)*2.-1.)*(2.9-.24*k)+.2;g=(x-ro.x)/rd.x;if(g<0.||g>t)continue;vec3 P=ro+rd*g;float u=fract((P.z+k*1.3)/9.)-.5,y=5.2+.21*k+(u*u*4.-1.)*(.35+.10*h1(k)),d=abs(P.y-y);d=min(d,abs(P.y-y-.11-.05*sin(P.z*2.)));float px=.0013*g+.012;c=mix(c,vec3(.03,.035,.035),smoothstep(px*1.6,px*.4,d)*exp(-g*.02));}}
  return vec4(c,t);}
`;
export default {
  id: 'water', load: clouds('cub', 'plastic'), quiet: 1,
  cam: (p, s) => { const T = s.tall, l = level(p), x = T ? 0 : -.9; return eye(path([[-.2, [x, 11, 1, x, 2.5, 20]], [.24, [x, 2.15, 5, x, T ? 1.5 : 2.2, 20]], [.62, [x + .2, 2.0, 7.4, x + .2, T ? 1.7 : 2.35, 22]], [1.1, [x + .5, 1.5, 12, x + .5, T ? 2.6 : 3.4, 24]]], p), s, .035, T ? .85 : .95); },
  look: (p) => ({ bloom: .8, echo: 0, expo: 1.32, warm: 0, vig: .3, wide: 1 }),
  knobs: (p) => [level(p), S(0, .15, p) * (1 - .8 * S(.8, 1, p)), 0, 0],
  dust: { a: 70, n: 1, size: 1.8, gain: 1, firm: 1 },
  grain: {
    seat: `
float wave(vec2 p){return .10*sin(p.x*1.1+uT*.9+.5*sin(p.y*.7))+.07*sin(p.y*1.3-uT*1.1);}
vec3 mine(vec4 h,vec2 gid,out float lum){float L=uK.x;vec4 g=more4(gid,5.);vec3 n,p;vec3 sun=normalize(vec3(.05,.55,1.));
  if(h.w<.70){float N=7.,i=floor(fract(h.w*97.3)*N),r=h1(i*3.1+.4),q=h1(i*5.7+1.);vec4 a=pick(0,2,g.xy,n);p=a.xyz;
    // the scan had no wheels to speak of, and a rag of floor between them
    bool wh=g.w<.34;if(wh){float c_=g.x*6.28318,m_=fract(g.w*53.),tb=g.y*6.28318;vec2 e=vec2(cos(c_),sin(c_));vec3 o=vec3(fract(g.w*211.)<.5?vec2(-.64,.275):vec2(.71,.275),-.03);if(m_<.62){n=vec3(e*cos(tb),sin(tb));p=o+vec3(e*(.245+.038*cos(tb)),.045*sin(tb));}else if(m_<.86){float sp=floor(g.x*18.)/18.*6.28318;p=o+vec3(vec2(cos(sp),sin(sp))*.22*g.y,.02);n=vec3(0.,0.,1.);}else{n=vec3(e*.4,.9);p=o+vec3(e*.075*sqrt(g.y),.05*(g.z-.5));}}
    else if((p.x>-.73&&p.x<-.10&&p.y<.30)||(p.x>.0&&p.x<.18&&p.y>1.03&&p.y<1.2)||(p.x>.76&&p.y>.80)||p.y<.05){lum=0.;return vec3(0.,-9.,0.);}
    // standing until the water is at the seat, then it lets go
    float zz=12.6+i*2.9+1.2*r,side=mod(i,2.)<.5?-1.:1.,up=smoothstep(.55,1.25,L+.25*q);vec2 at=vec2(side*(2.75+.5*q),zz);at.x=mix(at.x,at.x*.80+.6*sin(uT*.10+i*2.)+(uTall>.5?0.:1.1),up);at.y+=up*sin(uT*.07+i)*1.6;
    float yaw=mix(side*1.25+(r-.5)*.4,(r-.5)*1.3+(q<.5?0.:3.1416)+.25*sin(uT*.13+i),up),tilt=up*(.16+.30*q)*(r>.5?1.:-1.)+.12*up*sin(uT*.8+i),pit=up*.20*sin(uT*.6+i*3.);
    p.y-=.35*up;p.yz=trn(p.yz,tilt);n.yz=trn(n.yz,tilt);p.xy=trn(p.xy,pit);n.xy=trn(n.xy,pit);p.xz=trn(p.xz,yaw);n.xz=trn(n.xz,yaw);float y=mix(0.,min(L-.25+wave(at),1.7+2.1*fract(i*.618+.2)+.3*sin(uT*.23+i*2.)),up);p+=vec3(at.x,y,at.y);
    vec2 l=lit2(p,n,sun);float hue=q<.32?0.:q<.62?1.:q<.85?2.:3.,low=smoothstep(.62,.40,a.y)+smoothstep(.85,1.,a.y)*step(.35,abs(a.x-.45)*0.+fract(g.z*3.));float dark=wh?1.:step(fract(g.w*7.3),low*.92);
    // what everybody here would know it by: the black seat, the white shield before the knees, the round lamp under the bars
    float lamp=0.;if(!wh){vec2 b=a.xy;float seat_=smoothstep(.70,.74,b.y)*step(b.x,.02),leg=smoothstep(.10,.16,b.x)*step(b.x,.50)*step(b.y,.90)*step(.12,b.y);if(seat_>.5||b.y>.93)dark=1.;else if(leg>.5){hue=2.;dark=0.;}else if(b.y>.30)dark*=step(b.y,.40);lamp=step(length(b-vec2(.50,.98)),.085);}bool ed=g.z*.55<l.y*(1.-smoothstep(14.,40.,zz)*.8);float nv=1.-abs(dot(n,normalize(uRo-p))),ri=pow(nv,2.2);float un=smoothstep(L+.2,L-.6,uRo.y),lx=mix(l.x,.25+.75*sat_(n.y*.6+.4),un);lum=lamp>.5?90.+1.1:nv>.80&&g.z<.75?80.+.35+.9*ri:dark>.5?40.+.08+.45*lx:hue*10.+.10+1.05*lx;return p;}
  if(h.w<.86){float N=26.,i=floor(fract(h.w*131.7)*N),r=h1(i*2.3+.7),q=h1(i*6.1);vec4 a=pick(1,2,vec2(g.x,g.y),n);float k=floor(mod(a.w+.5,20.));float want=mod(i,3.);if(k!=want){lum=0.;return vec3(0.,-9.,0.);}
    float sc=k<.5?.45:k<1.5?.17:.24,up=smoothstep(.2,.6,L);p=a.xyz*sc;float tl=(r-.5)*5.+.3*sin(uT*.9+i);p.xy=trn(p.xy,tl);n.xy=trn(n.xy,tl);p.xz=trn(p.xz,q*6.+uT*.1);n.xz=trn(n.xz,q*6.+uT*.1);vec2 at=vec2((r*2.-1.)*3.7,mod(q*40.+uT*(.25+.3*r),34.)+7.);at.x+=.5*sin(uT*.2+i);p+=vec3(at.x,L+wave(at)-.05,at.y);vec2 l=lit2(p,n,sun);lum=up<.5?0.:(k<.5?(q<.5?50.:10.):k<1.5?60.:0.)+.2+1.3*l.x+.4*l.y;return p;}
  if(uRo.y<L+.4&&h.w<.955){ // a shoal, going up the street as if it had always been a river
    float j=fract(h.w*911.3),i=floor(j*90.),r=h1(i*1.7+.3),q=h1(i*3.9+.8),e=h1(i*7.1+.2),sc=floor(i/18.),ph=uT*(.16+.02*sc)+sc*1.9+r*.55;vec3 c=vec3(2.6*sin(ph*.9+sc)+.9*(q-.5),1.5+.7*sc*.6+.9*sin(ph*1.3+sc*2.)+.8*(e-.5),11.+4.*sc+4.2*sin(ph*.6+sc*1.3)+2.2*(r-.5));vec3 d=normalize(vec3(2.34*cos(ph*.9+sc),1.17*cos(ph*1.3+sc*2.)*.5,2.5*cos(ph*.6+sc*1.3))+1e-3);vec3 u=normalize(cross(d,vec3(0.,1.,0.)));float s=g.x*2.-1.,th=s>-.60?.44*pow(max(1.-pow(abs(s-.18)/.82,2.),0.),.62)+.05:.05+.80*pow((-s-.60)/.40,.8);bool fork=s<-.80&&abs(g.y*2.-1.)<(-s-.80)*2.6;if(fork){lum=0.;return vec3(0.,-9.,0.);}float len=.21+.10*e;p=c+d*s*len+u*(.05*sin(uT*9.+i-s*2.6)*(1.-s)*.5)+vec3(0.,(g.y*2.-1.)*th*len*.62,0.)+u*(g.w-.5)*.03;float bl=pow(sat_(.5+.5*sin(uT*1.7+i*2.+s*2.)),3.);float ey=length(vec2(s-.72,(g.y*2.-1.)*th-.06));lum=90.+(.16+.75*bl*smoothstep(-.6,.6,g.y*2.-1.)+.35*smoothstep(.75,1.,abs(g.y*2.-1.))+.5*step(s,-.6)*g.z)*step(.10,ey);if(c.y>L-.2)lum=0.;return p;}
  if(uRo.y<L-.1){float w=g.z;p=vec3((h.x*2.-1.)*4.4,mod(h.y*6.+uT*(.05+.35*step(.9,w)),max(L,.5)),5.+22.*h.z*h.z);p.x+=.2*sin(uT*.4+g.y*40.);lum=70.+.10+.6*step(.9,w);return p;}
  // what the rain does where it lands
  float z=6.+pow(h.x,1.6)*34.,x=(h.y*2.-1.)*4.4,ph=fract(uT*(1.6+h.z)+h.w*90.),c=floor(uT*(1.6+h.z)+h.w*90.);x=(h1(c*1.3+h.y*50.)*2.-1.)*4.4;z=6.+pow(h1(c*2.7+h.x*70.),1.6)*34.;float a=g.x*6.28;p=vec3(x,L+.02+.34*ph*(1.-ph)*(.5+g.y),z)+vec3(cos(a),0.,sin(a))*.10*ph;lum=70.+(.5+.4*g.z)*(1.-ph)*uK.y;return p;}`,
    tone: `ink=tone>8.5?1.5:tone>7.5?1.5:tone>6.5?0.:2.1;thin=1.;c=tone<.5?mix(vec3(.50,.045,.030),vec3(.72,.10,.06),h.y):tone<1.5?mix(vec3(.05,.16,.36),vec3(.10,.26,.50),h.y):tone<2.5?mix(vec3(.58,.54,.44),vec3(.74,.70,.60),h.y):tone<3.5?mix(vec3(.05,.24,.20),vec3(.09,.34,.28),h.y):tone<4.5?mix(vec3(.045,.05,.055),vec3(.22,.23,.24),h.y*h.y):tone<5.5?mix(vec3(.62,.08,.06),vec3(.80,.16,.10),h.y):tone<6.5?mix(vec3(.55,.62,.60),vec3(.75,.80,.76),h.y):tone<7.5?vec3(.75,.82,.80):tone<8.5?vec3(.86,.93,.86):mix(vec3(1.05,.52,.20),vec3(1.2,.95,.62),h.y);c*=tone<6.5?vec3(.62,.72,.72):vec3(1.);`,
  },
  more: tell('water'),
  frag: `${AIR}${STREET}
// how light falls through a moving surface: bright threads, never twice the same
float threads(vec2 q){float a=1.-abs(n2(q*1.1+vec2(uT*.21,uT*.13))*2.-1.),b=1.-abs(n2(q*1.7-vec2(uT*.17,-uT*.19)+4.)*2.-1.);return pow(a*b,5.)*1.6;}
vec4 below(vec3 ro,vec3 rd,vec2 uv,float L){vec4 o=town(ro,rd,-9.,true);vec3 deep=mix(vec3(.010,.060,.070),vec3(.10,.30,.27),smoothstep(-.35,.75,rd.y+.18*exp(-dot(rd.xy,rd.xy)*6.)));vec3 P;float t=o.a;vec3 c=o.rgb*vec3(.36,.92,.86)*.55;
  if(rd.y<0.){float g=-ro.y/rd.y;if(g<t){P=ro+rd*g;t=g;c=mix(vec3(.030,.052,.050),vec3(.085,.110,.090),n2(P.xz*3.))*(.7+.5*n2(P.xz*17.));c+=vec3(.10,.12,.09)*step(abs(P.x),.07)*step(.4,fract(P.z*.25));}}
  P=ro+rd*min(t,60.);if(P.y<L)c+=vec3(.50,.85,.66)*threads(abs(rd.y)*t<.02||P.y<.05?P.xz*1.2:vec2(P.z,P.y+P.x)*1.2)*exp(-(L-P.y)*.32)*.42;
  if(rd.y>0.){float g=(L-ro.y)/rd.y;if(g<t){P=ro+rd*g;t=g;vec2 q=P.xz;float e=.06,a=fbm2(q*1.1+uT*.16),b=n2(q*2.7-uT*.3);vec2 n=vec2(fbm2((q+vec2(e,0.))*1.1+uT*.16)-a,fbm2((q+vec2(0.,e))*1.1+uT*.16)-a)/e*.35+(b-.5)*.10;float w=smoothstep(.40,.78,rd.y+n.x*.7+n.y*.5);vec3 up=mist(vec3(rd.x*.5,.4,rd.z))*1.25+vec3(.5,.5,.35)*pow(b,3.);c=mix(deep*.65+vec3(.20,.42,.36)*pow(1.-abs(a*2.-1.),6.)*.5,up,w);c+=vec3(.9,1.,.85)*threads(q*1.6)*.35;}}
  c=mix(c,deep,1.-exp(-t*.085));
  // light comes down between the houses in curtains
  float sf=0.;for(int i=0;i<3;i++){float f=float(i),x=(uv.x+uv.y*(.16+.05*f))*(3.4+2.3*f)+f*5.;sf+=smoothstep(.50,.86,n2(vec2(x,uT*.11+f*3.)))*.4;}c+=vec3(.40,.72,.58)*sf*smoothstep(-.55,.75,uv.y)*.30;return vec4(c,t);}
vec4 above(vec3 ro,vec3 rd,vec2 uv);
vec4 scene(vec3 ro,vec3 rd,vec2 uv){float L=uK.x,ln=ro.y+rd.y*.62+.030*sin(uv.x*4.+uT*1.1)+.014*sin(uv.x*11.-uT*1.9)-L;vec4 o=ln>0.?above(ro,rd,uv):below(ro+rd*.62*step(L,ro.y),rd,uv,L);
  // where the water touches the eye
  float k=step(abs(ro.y-L),.9);o.rgb=mix(o.rgb,o.rgb*.35+vec3(.02,.06,.055),k*smoothstep(.040,.0,abs(ln+.012)));o.rgb+=vec3(.75,.92,.80)*k*smoothstep(.007,.0,abs(ln))*.42;return o;}
vec4 above(vec3 ro,vec3 rd,vec2 uv){float L=uK.x;vec4 o=town(ro,rd,L,true);float tw=(max(L,0.)-ro.y)/rd.y;
  if(rd.y<0.&&tw<o.a){vec3 P=ro+rd*tw;float road=smoothstep(.10,-.05,L-.12*n2(P.xz*.6));vec2 q=P.xz;
    // rings of rain, and the slow heave under them
    vec2 e=vec2(0.);for(int k=0;k<3;k++){vec2 w=q*(1.6+float(k)*1.1)+float(k)*7.,i=floor(w),f=fract(w)-.5;float r=h2(i+float(k)*19.),ph=fract(uT*(.9+.5*r)+r*7.);vec2 d=f-.5*(vec2(h2(i+3.),h2(i+8.))-.5);float l=length(d);e+=d/(l+.01)*cos((l-ph*.45)*46.)*exp(-pow((l-ph*.45)*17.,2.))*(1.-ph)*.10;}
    float fa=exp(-tw*.05);vec2 hv=vec2(n2(q*.8+uT*.22)-n2(q*.8+vec2(.3,0.)+uT*.22),n2(q*.8+uT*.22)-n2(q*.8+vec2(0.,.3)+uT*.22));vec3 n=normalize(vec3(-e.x*uK.y*fa-hv.x*.16,1.,-e.y*uK.y*fa-hv.y*.16)),r=reflect(rd,n);r.y=abs(r.y)+.002;
    float fr=.10+.90*pow(1.-sat(dot(n,-rd)),3.);vec3 ref=town(P+vec3(0.,.01,0.),r,L,false).rgb;float cl=fbm2(q*vec2(.5,.22)+vec2(0.,-uT*.10));vec3 mud=mix(vec3(.050,.026,.014),vec3(.150,.078,.040),cl);
    vec3 c=mix(mud,ref*vec3(1.02,.96,.88),fr);c+=ref*vec3(.8,.7,.55)*smoothstep(.62,.78,n2(q*vec2(1.3,.35)+vec2(sin(q.y*.3),-uT*.16)))*smoothstep(.45,.7,n2(q*9.))*.22;
    // before it comes: the wet road, with its paint
    vec3 rdw=mix(vec3(.020,.026,.030),vec3(.050,.058,.060),n2(q*4.))*(.8+.3*n2(q*31.));rdw=mix(rdw,vec3(.17,.18,.17),step(abs(q.x),.07)*step(.4,fract(q.y*.25))*.7*step(.3,n2(q*8.)));float zb=step(22.,q.y)*step(q.y,24.6)*step(.5,fract(q.x*.9));rdw=mix(rdw,vec3(.18),zb*.6*step(.25,n2(q*7.)));rdw=mix(rdw,ref,.06+.8*fr*(.5+n2(q*1.7)));c=mix(c,rdw,road);
    c=mix(c,mist(rd),1.-exp(-max(tw-9.,0.)*.018));o=vec4(c,tw);}
  // the rain itself, near and far
  float ra=0.;for(int k=0;k<4;k++){float f=float(k),s=5.+f*6.;vec2 w=uv*vec2(s*3.2,s*.42)+vec2(uv.y*s*.35+f*9.,uT*(4.6+f*.8)+f*3.);vec2 i=floor(w);w=fract(w);float r=h2(i+f*31.);ra+=step(.62,r)*smoothstep(.10+.03*f,.0,abs(w.x-.5+.3*(r-.8)))*smoothstep(0.,.4,w.y)*smoothstep(1.,.5,w.y)*(.32-.06*f);}
  o.rgb+=mist(rd)*ra*uK.y*.34;return o;}
`,
};
