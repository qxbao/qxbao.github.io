// A crossing in the old quarter in the first great flood after us. The river comes up the street, and takes everybody's motorbike with it.
import { clouds, eye, path, S, tell, AIR } from '../kit.js';
const level = (p) => -.05 + 2.9 * S(.12, .92, p);
export const STREET = `
const float WD=4.6;
float house(float z,float s,out float id){float i=floor(z/3.7+s*.37);id=h1(i*3.17+s*41.);return 9.+7.*h1(i*1.9+s*17.)*h1(i*1.9+s*17.+2.);}
bool open_(float z){return z>25.&&z<33.;}
vec3 paint(float id){return id<.30?vec3(.62,.44,.17):id<.48?vec3(.46,.50,.47):id<.62?vec3(.30,.46,.50):id<.78?vec3(.66,.60,.49):id<.9?vec3(.56,.30,.22):vec3(.40,.50,.36);}
vec3 facade(vec2 q,float s,float id,float h,float wet){float w=3.7,i=floor(q.x/w+s*.37),x=(q.x/w+s*.37-i)*w,fl=3.3,f=floor(q.y/fl),y=q.y-f*fl;vec3 c=paint(id)*(.70+.30*n2(q*vec2(1.7,.9)+id*30.));
  // years of rain down the plaster
  float st=n2(vec2(q.x*5.5,q.y*.32+id*9.));c*=1.-.62*smoothstep(.45,.85,st)*smoothstep(0.,h*.9,q.y+2.);c*=.86+.2*n2(q*23.);float nb=h1(i*5.3+f*2.1+s),two=step(.5,h1(i*2.7+s));
  if(f<.5){float in_=step(.35,x)*step(x,w-.35)*step(y,2.75);vec3 k=mix(vec3(.17,.21,.22),vec3(.26,.24,.18),two)*(.65+.5*smoothstep(.15,.5,abs(fract(y*8.5)-.5)));k*=.75+.4*n2(q*vec2(2.,9.));c=mix(c,k,in_);float sg=step(2.8,y)*step(.15,x)*step(x,w-.15);c=mix(c,mix(vec3(.30,.08,.06),vec3(.08,.20,.34),two)*(.7+.4*n2(q*6.)),sg);}
  else{float n=two>.5?2.:1.,cx=(fract((x-.25)/(w-.5)*n)-.5)*(w-.5)/n,ww=two>.5?.52:.95;float d=box2(vec2(cx,y-1.55),vec2(ww,1.05));vec3 g=mix(vec3(.030,.045,.050),vec3(.20,.27,.28),smoothstep(-.2,1.,y*.4-.4+.3*n2(q*3.)));vec3 sh=mix(vec3(.06,.17,.14),vec3(.20,.13,.08),step(.6,id))*(.6+.6*step(.3,fract(y*9.)));float sw=step(.42,abs(cx)/ww);g=mix(g,sh,sw*step(.35,nb));c=mix(c,g,step(d,0.));c*=1.-.5*exp(-abs(d)*22.)*step(0.,d);c=mix(c,vec3(.6,.58,.5)*.8,step(abs(d-.09),.045)*.5);}
  c*=1.-.35*step(y,.16);c*=.55+.45*smoothstep(0.,.25,min(x,w-x));c=mix(vec3(dot(c,vec3(.3,.5,.2))),c,.62)*vec3(.30,.42,.46);return c*(1.-.55*smoothstep(1.4,0.,q.y-wet))*(.55+.75*smoothstep(0.,60.,q.x));}
vec3 sky(vec3 rd){float y=max(rd.y,0.);vec2 q=rd.xz/(rd.y+.22);float f=fbm2(q*.9+vec2(uT*.03,uT*.01));vec3 c=mix(vec3(.60,.70,.66),vec3(.07,.13,.17),smoothstep(0.,.62,y))*(.50+.95*f);vec2 e=rd.xy-vec2(.03,.05);return c+vec3(.95,.86,.58)*exp(-dot(e,e)*26.)*.75+vec3(.30,.30,.20)*exp(-dot(e,e)*5.);}
vec3 mist(vec3 rd){vec2 e=rd.xy-vec2(.03,.04);return vec3(.34,.44,.43)+vec3(.62,.56,.36)*exp(-dot(e,e)*22.);}
vec4 town(vec3 ro,vec3 rd,float wet,bool all){vec3 c=sky(rd),fog=mist(rd);float t=90.;
  // what closes the street, far off
  {float z=58.,g=(z-ro.z)/rd.z;if(g>0.){vec2 q=ro.xy+rd.xy*g;float id,h=house(q.x*1.2+80.,.3,id)*1.05;if(q.y<h){c=mix(facade(vec2(q.x*1.2+80.,q.y),.3,id,h,wet),fog,.80);t=g;}}}
  float s=rd.x>0.?1.:-1.,g=(s*WD-ro.x)/rd.x;if(g>0.&&g<t){vec3 P=ro+rd*g;float id,h=house(P.z,s,id);if(P.y<h&&!open_(P.z)&&P.z<58.){c=facade(vec2(P.z,P.y),s,id,h,wet);c*=.80+.25*s*.5;c=mix(c,fog,1.-exp(-g*.021));t=g;}
    else if(P.z>33.||P.z<25.){}}
  // the corner houses, seen from the crossing
  {float gz=(33.-ro.z)/rd.z;vec3 P=ro+rd*gz;if(gz>0.&&gz<t&&abs(P.x)>WD){float id,h=house(33.5,s,id);if(P.y<h+2.){c=facade(vec2(P.x,P.y),s*.5,id,h,wet)*.8;c=mix(c,fog,1.-exp(-gz*.021));t=gz;}}}
  // balconies, awnings and boards stand out into the street
  g=(s*(WD-.85)-ro.x)/rd.x;if(g>0.&&g<t){vec3 P=ro+rd*g;float id,h=house(P.z,s,id);if(!open_(P.z)&&P.z<58.&&P.y<h-1.){float w=3.7,i=floor(P.z/w+s*.37),x=(P.z/w+s*.37-i)*w,f=floor(P.y/3.3),y=P.y-f*3.3,b=h1(i*7.7+f*3.1+s);if(f>.5&&b>.42&&x>.2&&x<3.5){float d=min(abs(y-.05)-.07,abs(y-.98)-.028);d=min(d,max(abs(fract(x*7.5)-.5)/7.5-.012,abs(y-.5)-.5));if(b>.85)d=min(d,max(abs(y-.5)-.45,.02-abs(fract(x*2.+.25*sin(y*9.))-.5)*.1));
      if(d<0.){c=mix(vec3(.018,.026,.028),vec3(.075,.090,.088),step(y,.13))*(.7+.4*n2(P.zy*7.));c=mix(c,fog,1.-exp(-g*.021));t=g;}
      // green that somebody used to water
      float gr=n2(P.zy*vec2(2.2,1.6)+id*7.)*.55+n2(P.zy*9.+id)*.30+n2(P.zy*27.)*.28;if(b>.55&&y>-.5&&y<1.5&&gr>.60+.12*abs(y-.7)){c=mix(vec3(.006,.022,.016),vec3(.050,.105,.050),n2(P.zy*31.)*n2(P.zy*12.)*2.);c=mix(c,fog,1.-exp(-g*.021));t=g;}}
    else if(f<.5&&b>.3&&y>2.55&&y<3.2){float e=y-2.55-.18*step(.5,fract(x*3.))*.4;if(e>0.){c=mix(vec3(.035,.070,.085),vec3(.085,.032,.026),step(.6,b))*(.6+.6*step(.5,fract(x*1.6)))*(.8+.3*n2(P.zy*9.));c=mix(c,fog,1.-exp(-g*.021));t=g;}}}}
  if(all){ // and over it, all the wires at once
    for(int i=0;i<7;i++){float k=float(i),x=(mod(k,2.)*2.-1.)*(2.9-.24*k)+.2;g=(x-ro.x)/rd.x;if(g<0.||g>t)continue;vec3 P=ro+rd*g;float u=fract((P.z+k*1.3)/9.)-.5,y=5.2+.21*k+(u*u*4.-1.)*(.35+.10*h1(k)),d=abs(P.y-y);d=min(d,abs(P.y-y-.11-.05*sin(P.z*2.)));float px=.0013*g+.012;c=mix(c,vec3(.03,.035,.035),smoothstep(px*1.6,px*.4,d)*exp(-g*.02));}}
  return vec4(c,t);}
`;
export default {
  id: 'water', load: clouds('cub', 'plastic'), quiet: 1,
  cam: (p, s) => { const T = s.tall, l = level(p), x = T ? 0 : -.9; return eye(path([[-.2, [x, 13, 3, x, 1.5, 20]], [.26, [x, l + 2.0, 6, x, l + 1.15 + (T ? -.6 : 0), 20]], [1.1, [x + .3, l + 1.45, 13, x + .3, l + 1.2 + (T ? -.6 : 0), 28]]], p), s, .035, T ? .85 : .95); },
  look: () => ({ bloom: .5, echo: 0, expo: 1.32, warm: 0, vig: .3, wide: 1 }),
  knobs: (p) => [level(p), S(0, .15, p) * (1 - .8 * S(.8, 1, p)), 0, 0],
  dust: { a: 70, n: 1, size: 1.8, gain: 1, firm: 1 },
  grain: {
    seat: `
float wave(vec2 p){return .10*sin(p.x*1.1+uT*.9+.5*sin(p.y*.7))+.07*sin(p.y*1.3-uT*1.1);}
vec3 mine(vec4 h,vec2 gid,out float lum){float L=uK.x;vec4 g=more4(gid,5.);vec3 n,p;vec3 sun=normalize(vec3(.05,.55,1.));
  if(h.w<.70){float N=15.,i=floor(fract(h.w*97.3)*N),r=h1(i*3.1+.4),q=h1(i*5.7+1.);vec4 a=pick(0,2,g.xy,n);p=a.xyz;
    // standing until the water is at the seat, then it lets go
    float zz=9.+i*2.35+1.2*r,side=mod(i,2.)<.5?-1.:1.,up=smoothstep(.55,1.25,L+.25*q);vec2 at=vec2(side*(2.75+.5*q),zz);at.x=mix(at.x,at.x*.55+1.1*sin(uT*.10+i*2.)+.5,up);at.y+=up*sin(uT*.07+i)*1.6;
    float yaw=mix(side*1.25+(r-.5)*.4,r*6.+uT*.06*(q-.5)*4.,up),tilt=up*(.75+.5*q)*(r>.5?1.:-1.)+.12*up*sin(uT*.8+i),pit=up*.20*sin(uT*.6+i*3.);
    p.y-=.35*up;p.yz=trn(p.yz,tilt);n.yz=trn(n.yz,tilt);p.xy=trn(p.xy,pit);n.xy=trn(n.xy,pit);p.xz=trn(p.xz,yaw);n.xz=trn(n.xz,yaw);float y=mix(0.,L-.02+wave(at),up);p+=vec3(at.x,y,at.y);
    vec2 l=lit2(p,n,sun);float hue=q<.32?0.:q<.62?1.:q<.85?2.:3.,low=smoothstep(.62,.40,a.y)+smoothstep(.85,1.,a.y)*step(.35,abs(a.x-.45)*0.+fract(g.z*3.));float dark=step(g.w,low*.92);bool ed=g.z*.55<l.y*(1.-smoothstep(14.,40.,zz)*.8);lum=ed?80.+.35+1.1*l.y:dark>.5?40.+.10+.55*l.x:hue*10.+.10+.85*l.x;if(p.y<L-.03){lum=0.;}return p;}
  if(h.w<.86){float N=26.,i=floor(fract(h.w*131.7)*N),r=h1(i*2.3+.7),q=h1(i*6.1);vec4 a=pick(1,2,vec2(g.x,g.y),n);float k=floor(mod(a.w+.5,20.));float want=mod(i,3.);if(k!=want){lum=0.;return vec3(0.,-9.,0.);}
    float sc=k<.5?.45:k<1.5?.17:.24,up=smoothstep(.2,.6,L);p=a.xyz*sc;float tl=(r-.5)*5.+.3*sin(uT*.9+i);p.xy=trn(p.xy,tl);n.xy=trn(n.xy,tl);p.xz=trn(p.xz,q*6.+uT*.1);n.xz=trn(n.xz,q*6.+uT*.1);vec2 at=vec2((r*2.-1.)*3.7,mod(q*40.+uT*(.25+.3*r),34.)+7.);at.x+=.5*sin(uT*.2+i);p+=vec3(at.x,L+wave(at)-.05,at.y);vec2 l=lit2(p,n,sun);lum=up<.5||p.y<L-.02?0.:(k<.5?(q<.5?50.:10.):k<1.5?60.:0.)+.2+1.3*l.x+.4*l.y;return p;}
  // what the rain does where it lands
  float z=6.+pow(h.x,1.6)*34.,x=(h.y*2.-1.)*4.4,ph=fract(uT*(1.6+h.z)+h.w*90.),c=floor(uT*(1.6+h.z)+h.w*90.);x=(h1(c*1.3+h.y*50.)*2.-1.)*4.4;z=6.+pow(h1(c*2.7+h.x*70.),1.6)*34.;float a=g.x*6.28;p=vec3(x,L+.02+.34*ph*(1.-ph)*(.5+g.y),z)+vec3(cos(a),0.,sin(a))*.10*ph;lum=70.+(.5+.4*g.z)*(1.-ph)*uK.y;return p;}`,
    tone: `ink=tone>7.5?1.5:tone>6.5?0.:2.1;thin=1.;c=tone<.5?mix(vec3(.50,.045,.030),vec3(.72,.10,.06),h.y):tone<1.5?mix(vec3(.05,.16,.36),vec3(.10,.26,.50),h.y):tone<2.5?mix(vec3(.58,.54,.44),vec3(.74,.70,.60),h.y):tone<3.5?mix(vec3(.05,.24,.20),vec3(.09,.34,.28),h.y):tone<4.5?mix(vec3(.045,.05,.055),vec3(.22,.23,.24),h.y*h.y):tone<5.5?mix(vec3(.62,.08,.06),vec3(.80,.16,.10),h.y):tone<6.5?mix(vec3(.55,.62,.60),vec3(.75,.80,.76),h.y):tone<7.5?vec3(.75,.82,.80):vec3(.92,.90,.72);c*=tone<6.5?vec3(.42,.46,.50):vec3(1.);`,
  },
  more: tell('water'),
  frag: `${AIR}${STREET}
vec4 scene(vec3 ro,vec3 rd,vec2 uv){float L=uK.x;vec4 o=town(ro,rd,L,true);float tw=(max(L,0.)-ro.y)/rd.y;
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
