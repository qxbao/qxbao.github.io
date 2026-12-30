// A key as tall as a person, before a door as tall as a house. Turned far enough it opens on whatever the visitor thinks they were keeping.
import { clouds, eye, path, mix, S, tell, AIR, SKIN } from '../kit.js';
export default {
  id: 'key', load: clouds('key', 'duck', 'plastic', 'hen'), folk: ['walk'], quiet: 1, bodies: ['key'],
  // the one in the hand, and some of the thousands, hung in the dark on both sides
  solid(p, s) { const h = s.key || {}, k = S(0, 1, h.k || 0), w = Math.max(...(h.read || [0])), T = s.tall, out = []; if (w > .98) return out; out.push({ of: 'key', at: [0, 2.6 + .05 * Math.sin(s.t * .6), -1.9], big: 1.85, turn: [k * 4.712 + .5 + .16 * Math.sin(s.t * .4) * (1 - k), .05 * Math.sin(s.t * .5)] });
    for (let i = 0; i < 12; i++) { const r = (i * .618 + .2) % 1, q = (i * .381 + .5) % 1, sd = i % 2 ? 1 : -1; out.push({ of: 'key', who: 1 + i, at: [sd * (T ? 1.4 + 1.2 * r : 2.0 + 3.6 * r), 1.0 + 5.2 * q + .12 * Math.sin(s.t * .5 + i), -.9 - 2.4 * ((i * .27) % 1)], big: .42 + .22 * r, turn: [s.t * (.2 + .3 * r) * sd + i * 2, .1, .16 * Math.sin(s.t * .7 + i)] }); } return out; },
  cam(p, s) { const T = s.tall, o = s.key || {}, r = o.read || [0, 0, 0], x = T ? 0 : -1.6; let c = path([[-.2, [x, 8, -16, x, 4, 0]], [.25, [x, 2.2, -8.4, x, T ? 2.3 : 3.0, 0]], [1.1, [x, 2.0, -7.6, x, T ? 2.3 : 3.0, 0]]], p); c = mix(c, T ? [0, 2.2, -9.5, 0, 2.0, 6] : [-1.9, 2.1, -7, -1.7, 2.7, 6], S(0, 1, o.on || 0));
    const w = [T ? [0, 1.8, -.2, 0, 1.2, 12] : [-1.1, 2.1, .2, -1.9, 2.7, 12], T ? [0, 2.6, 0, 0, 1.4, 14] : [-2.2, 2.6, .3, -2.9, 2.9, 14], T ? [0, 2.0, 1.4, 0, 2.6, 20] : [-1.6, 1.7, 1.4, -4.4, 4.0, 20]]; for (let i = 0; i < 3; i++) c = mix(c, w[i], S(0, 1, r[i])); return eye(c, s, .045, T ? .85 : 1.05); },
  look: () => ({ bloom: 1.05, echo: .16, expo: 1.05, warm: 0, vig: .44, wide: .4, trip: .10 }),
  knobs: (p, s) => [s.key?.k || 0, S(0, 1, s.key?.on || 0), 0, 0], more: tell('key'),
  dust: { a: 75, n: 1, size: 1.6, gain: 1, firm: 1 },
  grain: {
    seat: `
vec3 mine(vec4 h,vec2 gid,out float lum){vec4 R=uPart[0],M=uPart[1],g=more4(gid,5.);vec3 n,p;float w=max(R.x,max(R.y,R.z)),tu=uK.x,op=uK.y,D=R.w;
  if(D>.01&&g.w<D*1.02){ // nothing is left of the doors: only the keys, hanging where they were last held
    float i=floor(h.w*170.),r=h1(i*3.1+2.),q=h1(i*7.7+5.),e=h1(i*1.9+8.);vec4 a=pick(0,4,g.xy,n);float dp=2.6+26.*pow(e,1.35),yw=uT*(.10+.25*r)*(q<.5?1.:-1.)+i*2.4;p=a.xyz*(.34+.30*r);p.xz=trn(p.xz,yw);n.xz=trn(n.xz,yw);float sx=(r*2.-1.)*(1.8+dp*(uTall>.5?.45:.80))+(uTall>.5?0.:dp*.22);p+=vec3(uRo.x+sx,(uTall>.5?.9+.10*dp:.35+max(0.,.30*dp-sx)*.42)+q*(1.6+dp*.34)+.08*sin(uT*.5+i),uRo.z+dp);vec3 v=normalize(uRo-p);float ri=pow(1.-abs(dot(n,v)),1.7),up=sat_(dot(n,normalize(vec3(.2,.3,1.))));lum=(g.z*.8<ri?10.+.35+1.3*ri:.10+.8*up)*1.;return p;}
  if(h.w<.30&&w<.98){ // filings, drawn towards the hole and round it
    float u=fract(h.x*3.+uT*(.05+.08*g.x)),a=g.y*6.28318+u*5.+tu*4.,r=.12+3.4*(1.-u)*(1.-u);p=vec3(cos(a)*r,2.45+sin(a)*r,-.25-1.5*g.z*(1.-u));lum=90.+(.05+1.*g.w*g.w*g.w)*u*(1.-w)*(.35+.8*tu);return p;}
  if(R.x>.01&&h.w<.86){ // one person, and all their doors
    vec3 q=body(uFolk0,uTri0,uKeys.x,g,.12,2.,n);nod(q,n,.35);float yw=1.5708;q.xz=trn(q.xz,yw);n.xz=trn(n.xz,yw);p=q*1.05+vec3(.62,0.,8.2);vec3 v=normalize(uRo-p);float ri=pow(1.-abs(dot(n,v)),2.);lum=(g.z*.7<ri?20.+.5+1.2*ri:30.+.12)*1.;if(R.x*(1.-R.w)<g.w)lum=0.;return p;}
  if(R.y>.01&&h.w<.90){ // what they took such care of
    float j=fract(h.w*83.3),N=11.,i=floor(j*N),kd=mod(i,3.);vec4 a=pick(kd<.5?1:kd<1.5?2:3,4,g.xy,n);float k=floor(a.w+.5);p=a.xyz;lum=0.;if(kd>.5&&kd<1.5){if(k!=mod(i*.5+.5,1.)+floor(mod(i,2.))){if(k>1.5||k!=(mod(i,2.)<.5?0.:1.))return vec3(0.,-30.,0.);}}
    float row=floor(i*.5),s=mod(i,2.)<.5?-1.:1.;vec3 c=i<.5?vec3(0.,2.2,15.):vec3(s*(2.9+.2*row),1.95,7.+row*3.1);float sc=i<.5?1.1:.58;p*=sc;float y=uT*.18+i;p.xz=trn(p.xz,y);n.xz=trn(n.xz,y);p+=c+vec3(0.,.06*sin(uT*.6+i),0.);vec3 v=normalize(uRo-p);float ri=pow(1.-abs(dot(n,v)),2.),up=sat_(dot(n,normalize(vec3(.1,.9,-.4))));lum=(g.z*.8<ri?40.+.4+1.2*ri:50.+.10+.95*up);if(R.y*(1.-R.w)<g.w)lum=0.;return p;}
  if(R.z>.01&&h.w<.80){ // somebody walking home over the snow, and others farther off
    float j=fract(h.w*83.3),N=6.,i=j<.45?0.:1.+floor((j-.45)/.55*(N-1.));vec3 q=body(uFolk0,uTri0,uKeys.x,g,uT*.42+i*.3,i*3.+1.,n);float yw=1.35-.16*i;q.xz=trn(q.xz,yw);n.xz=trn(n.xz,yw);float t=uT*.55;p=q*.95+(i<.5?vec3(-.9,0.,8.5+mod(t,1.)*0.):vec3((h1(i*3.)*2.-1.)*13.,0.,15.+i*3.2));vec3 v=normalize(uRo-p),l=normalize(vec3(-3.,1.4,34.)-p);float ri=pow(1.-abs(dot(n,v)),1.8)*sat_(dot(n,l)+.5);lum=g.z*.6<ri?60.+.4+1.6*ri:70.+.16;if(R.z*(1.-R.w)<g.w)lum=0.;return p;}
  float z=-3.+22.*h.z;if(R.z>.3){p=vec3((h.x*2.-1.)*13.,mod(h.y*9.-uT*(.35+.4*g.x),9.),z+4.);p.x+=.5*sin(uT*.4+g.y*30.);lum=80.+.35+.8*step(.85,g.z);return p;}
  p=vec3((h.x*2.-1.)*4.,h.y*6.5,z*.5-3.);p.y=mod(p.y-uT*(.03+.05*g.x),6.5);p.x+=.2*sin(uT*.2+g.y*30.);float be=exp(-abs(p.x)*(p.z<0.?1.6:.6))*(.15+op);lum=90.+be*(.3+1.1*step(.86,g.z));return p;}`,
    tone: `ink=tone>8.5?0.:tone>7.5?1.8:tone>1.5&&tone<3.5||tone>5.5?1.7:1.9;thin=1.;c=tone<.5?mix(vec3(.30,.19,.08),vec3(.85,.58,.24),h.y):tone<1.5?mix(vec3(1.4,.92,.40),vec3(1.7,1.4,.85),h.y):tone<2.5?vec3(.60,.78,1.):tone<3.5?vec3(.02,.03,.06):tone<4.5?vec3(1.4,1.05,.55):tone<5.5?mix(vec3(.60,.36,.12),vec3(1.05,.74,.30),h.y):tone<6.5?vec3(1.3,.74,.34):tone<7.5?vec3(.05,.07,.13):tone<8.5?vec3(.80,.88,1.):vec3(1.,.78,.46);`,
  },
  frag: `${AIR}${SKIN}
const float DW=2.0,DH=6.3;
// one leaf of the door: boards and panels, and the marks of hands round the lock
vec3 leaf(vec2 q,float s){vec2 e=vec2(abs(q.x)-DW*.5,mod(q.y-.35,2.0)-1.);float d=box2(e,vec2(.68,.74)),in_=box2(e,vec2(.52,.58));float gr=n2(vec2(q.x*26.+3.*n2(q*vec2(2.,.7)),q.y*1.1+s*7.))*.6+n2(vec2(q.x*70.,q.y*3.))*.4;vec3 c=mix(vec3(.036,.020,.014),vec3(.115,.062,.036),gr);c*=1.-.6*smoothstep(.035,.0,abs(d));c+=vec3(.16,.12,.09)*smoothstep(.03,.0,abs(d+.03))*step(e.y,0.)*.5;c*=1.-.35*smoothstep(.02,0.,abs(in_));c*=.65+.6*n2(q*1.4+9.);return c;}
// frames one behind the other, each with a door of its own: shut when somebody is afraid
vec4 rooms(vec3 ro,vec3 rd,float shut,float dead){vec3 c=vec3(.006,.010,.020);float t=70.;float s=rd.x>0.?1.:-1.,X=2.7,g=(s*X-ro.x)/rd.x;vec3 P=ro+rd*g;vec3 cold=vec3(.30,.48,.85);
  float gy=rd.y>0.?(5.6-ro.y)/rd.y:-ro.y/rd.y;bool wl=g<gy;float gg=min(g,gy);P=ro+rd*gg;vec2 u=wl?P.zy:P.xz;float bay=mod(P.z,5.);c=vec3(.030,.042,.070)*(.5+.7*n2(u*2.3))*(.5+1.4*exp(-abs(bay-2.5)*1.3));if(!wl&&rd.y<0.){float ch=step(.5,fract(floor(P.x*1.1)*.5+floor(P.z*1.1)*.5));c=mix(vec3(.016,.022,.036),vec3(.070,.090,.130),ch)*(.4+1.3*exp(-abs(bay-2.5)*1.1));}t=gg;
  for(int i=7;i>=0;i--){float z=5.*float(i)+5.,h=(z-ro.z)/rd.z;if(h<0.||h>t+.02)continue;vec2 q=ro.xy+rd.xy*h;bool in_=abs(q.x)<1.12&&q.y<3.9;float cl=smoothstep(float(7-i)*.09,float(7-i)*.09+.35,shut)*(1.-dead)*(i==0?.64:1.),al=1.12*(1.-cl);if(!in_){if(abs(q.x)<X&&q.y<5.6){float d=max(abs(q.x)-1.12,q.y-3.9);c=vec3(.040,.055,.090)*(.55+.6*n2(q*3.+float(i)*9.))*exp(-h*.03)+cold*.30*exp(-d*14.)*exp(-h*.05)*step(d,.28);t=h;}}
    else if(abs(q.x)>al){vec2 e=q;e.x=(abs(q.x)-al)*sign(q.x)+0.;vec3 k=leaf(vec2(q.x*1.7,q.y*1.6),float(i))*vec3(.62,.95,1.7)*3.4;k+=cold*(.10+.8*exp(-pow((abs(q.x)-al)*26.,2.)))*.25;float lk=length(q-vec2(sign(q.x)*.16,1.75));k+=vec3(1.,.72,.3)*smoothstep(.05,.03,lk)*.6;c=k*exp(-h*.035);t=h;}}
  c+=cold*.03*(1.-exp(-t*.06));return vec4(c,t);}
// everything they had, under glass
vec4 vault(vec3 ro,vec3 rd,float dead){vec3 c;float t=70.;const float X=5.4;float s=rd.x>0.?1.:-1.,g=(s*X-ro.x)/rd.x,gy=rd.y>0.?(8.5-ro.y)/rd.y:-ro.y/rd.y,gz=(24.-ro.z)/rd.z;vec3 gold=vec3(1.,.66,.26);t=min(g,min(gy,gz>0.?gz:99.));vec3 P=ro+rd*t;
  if(t==g){vec2 q=P.zy;vec2 e=vec2(fract(q.x/1.55)-.5,fract(q.y/1.3)-.5);float d=box2(e*vec2(1.55,1.3),vec2(.60,.46));vec2 id=floor(vec2(q.x/1.55,q.y/1.3));float r=h2(id+s*9.);c=vec3(.14,.075,.028)*(.5+.6*n2(q*4.));if(d<0.){c=mix(vec3(.045,.022,.010),gold*(.35+.8*r*r),smoothstep(-.45,.5,-e.y+.2))*(.5+.7*r);float o=length((e-vec2(0.,-.18))*vec2(1.2,1.5)/(.22+.2*h2(id+3.)));c=mix(c,vec3(.018,.009,.005),smoothstep(1.,.85,o));}c+=gold*.25*smoothstep(.03,.0,abs(d));c*=.45+.75*smoothstep(8.5,1.,q.y);}
  else if(t==gy){vec2 q=P.xz;float ch=step(.5,fract(floor(q.x*.7+.5)*.5+floor(q.y*.7)*.5));c=rd.y<0.?mix(vec3(.030,.016,.008),vec3(.14,.085,.036),ch)*(.7+.5*n2(q*5.)):vec3(.07,.038,.016)*(.6+.6*step(.12,abs(fract(q.y/3.1)-.5)));if(rd.y<0.)c+=gold*.16*exp(-abs(q.x)*.9);}
  else{vec2 q=P.xy;float r=length(q-vec2(0.,4.));c=vec3(.10,.055,.022)+gold*(1.6*exp(-r*r*.10)+.6*smoothstep(.10,.0,abs(r-3.2))+.35*smoothstep(.07,.0,abs(r-2.7)));}
  // plinths
  for(int i=0;i<11;i++){float k=float(i),row=floor(k*.5),sd=mod(k,2.)<.5?-1.:1.;vec3 b=i==0?vec3(0.,.55,15.):vec3(sd*(2.9+.2*row),.62,7.+row*3.1),hs=i==0?vec3(.8,.55,.8):vec3(.46,.62,.46);vec3 m=1./rd,n_=m*(ro-b),kk=abs(m)*hs,t1=-n_-kk,t2=-n_+kk;float tn=max(max(t1.x,t1.y),t1.z),tf=min(min(t2.x,t2.y),t2.z);if(tn<tf&&tn>0.&&tn<t){vec3 Q=ro+rd*tn-b;t=tn;c=vec3(.17,.10,.045)*(t1.y>t1.x&&t1.y>t1.z?2.6:t1.z>t1.x?.55+.3*Q.y:.95+.4*Q.y);}}
  c+=gold*.012*t*.5;return vec4(c*mix(1.,.10,dead),t);}
// a plain in snow, at night, with one light in it
vec4 home(vec3 ro,vec3 rd,float dead){float y=max(rd.y,0.);vec3 c=mix(vec3(.085,.12,.24),vec3(.010,.018,.055),smoothstep(0.,.55,y))+vec3(.8,.9,1.)*stars(rd,55.)*smoothstep(.02,.15,y);float t=80.;vec3 H=vec3(-3.,0.,36.);
  float au=n2(vec2(rd.x*3.+uT*.03,1.))*n2(vec2(rd.x*9.-uT*.05,4.));c+=vec3(.06,.42,.30)*au*exp(-pow((rd.y-.34-.10*sin(rd.x*4.+uT*.05))*5.,2.))*.9;
  if(rd.y<0.){float g=-ro.y/rd.y;vec3 P=ro+rd*g;float n=fbm2(P.xz*vec2(.35,.6)),sp=step(.985,h2(floor(P.xz*30.)));c=vec3(.085,.125,.235)*(.55+.8*n)+vec3(.5,.7,1.)*sp*.5*exp(-g*.1);vec2 e=P.xz-H.xz;c+=vec3(1.,.55,.18)*(exp(-max(abs(e.x+e.y*.06)-1.1-.16*max(-e.y,0.),0.)*1.1)*exp(-max(-e.y,0.)*.07)*step(e.y,0.)*.40)*(1.-dead);
    // the way that has been trodden, over and over
    float pa=abs(P.x-(-1.+(H.x+1.)*smoothstep(2.,34.,P.z)+.8*sin(P.z*.21)));c*=1.-.35*smoothstep(.7,.3,pa)*(.5+.6*n2(P.xz*6.));c=mix(c,vec3(.085,.12,.24),1.-exp(-g*.016));t=g;}
  {float g=(H.z-ro.z)/rd.z;vec2 q=ro.xy+rd.xy*g-H.xy;float ro_=3.2-.62*abs(q.x)-.0;bool b=abs(q.x)<2.5&&q.y>0.&&q.y<2.1,rf=q.y>1.75&&q.y<ro_+.55&&abs(q.x)<3.5;if(b||rf){c=vec3(.016,.018,.034);if(rf&&q.y>ro_+.25)c=vec3(.14,.20,.36);vec2 d=vec2(q.x+.35,q.y-.85);if(b&&abs(d.x)<.52&&abs(d.y)<.87)c=mix(vec3(3.2,1.7,.62),vec3(.02,.01,.0),dead);vec2 wn=vec2(q.x-1.35,q.y-1.05);if(b&&abs(wn.x)<.42&&abs(wn.y)<.38)c=mix(vec3(2.4,1.25,.42)*step(.045,abs(wn.x))*step(.04,abs(wn.y)),vec3(.02,.01,.0),dead);t=g;}
    c+=vec3(1.,.5,.16)*exp(-length(q-vec2(-.3,1.))*.55)*.22*(1.-dead);}
  return vec4(c,t);}
// afterwards: open ground, and a late light low over it
vec4 left_(vec3 ro,vec3 rd,vec4 b,float D){float y=max(rd.y,0.);vec3 c=mix(vec3(.30,.115,.035),vec3(.020,.012,.030),smoothstep(0.,.42,y))+vec3(1.,.8,.55)*stars(rd,55.)*smoothstep(.10,.35,y)*.6;c+=vec3(1.,.42,.12)*exp(-length((rd.xy-vec2(.10,.0))*vec2(1.3,5.))*2.2)*.40;float t=80.;if(rd.y<0.){float g=-ro.y/rd.y;vec3 P=ro+rd*g;c=vec3(.050,.026,.016)*(.45+.9*fbm2(P.xz*.8))*(.6+.6*n2(P.xz*9.));c+=vec3(1.,.46,.14)*pow(n2(P.xz*vec2(1.2,3.)),3.)*exp(-abs(P.x-ro.x-P.z*.10)*.16)*.16;c=mix(c,vec3(.30,.115,.035),1.-exp(-g*.030));t=g;}float m=smoothstep(.0,1.,D);return vec4(mix(b.rgb,c,m),m>.5?t:b.a);}
// what the key talks to: wheels inside wheels, cut into the door in lines of light, and every one of them turns with it
vec3 lock(vec2 q,float K){float r=length(q),a=atan(q.y,q.x);vec3 c=vec3(0);if(r>4.6)return c;for(int i=0;i<9;i++){float f=float(i),R=.50+.40*f,dir=mod(f,2.)*2.-1.,N=6.+f*4.;if(abs(r-R)>.34)continue;float b=a+dir*(uT*(.04+.012*f)+K*(5.2-.35*f)),k=6.28318/N,s=(fract(b/k)-.5)*k;vec2 e=vec2(r*sin(s),r*cos(s)-R);float w=.0065+.0012*f,d;int m=i%4;
    if(m==0)d=abs(r-R-.055*sign(sin(b*N))*ss(0.,.25,abs(sin(b*N))));else if(m==1)d=min(abs(length(e)-.10),abs(length(e)-.045));else if(m==2){float z=abs(fract(b/k)-.5)*2.;d=min(abs(r-R-.13*sqrt(max(1.-z*z,0.))),abs(r-R+.13*sqrt(max(1.-z*z,0.))));}else d=max(abs(s)*r-.004,abs(r-R)-.10);
    float ar=ss(f*.09,f*.09+.18,K),pu=pow(.5+.5*sin(b*2.-uT*.9+f*1.3),4.);vec3 h=mix(vec3(1.,.66,.26),hue(.18+f*.055),.62*ss(1.,6.,f));c+=h*(thr(d,w)*(.32+.8*pu+1.0*ar)+thr(abs(r-R),w*.8)*(.10+.25*ar)+exp(-d*16.)*.07*(1.+2.*ar));}return c;}
vec4 scene(vec3 ro,vec3 rd,vec2 uv){vec4 R=uPart[0];float K=uK.x,O=uK.y,D=R.w;vec4 o;float g=-ro.z/rd.z;bool past=ro.z>=0.;vec3 warm=vec3(1.,.72,.36);
  // what is behind the door
  vec4 b=vec4(0,0,0,70);if(O>.001||past){b=rooms(ro,rd,R.x,D*R.x);float dis=.35*(n2(uv*5.)-.5)+.5;if(R.y>.005){vec4 q=vault(ro,rd,D);float m=smoothstep(dis-.2,dis+.2,R.y*1.5-.25);b=vec4(mix(b.rgb,q.rgb,m),m>.5?q.a:b.a);}if(R.z>.005){vec4 q=home(ro,rd,D);float m=smoothstep(dis-.2,dis+.2,R.z*1.5-.25);b=vec4(mix(b.rgb,q.rgb,m),m>.5?q.a:b.a);}if(D>.01&&R.x>.3)b.rgb*=1.-.85*D;}
  if(past)return left_(ro,rd,b,D);vec2 q=ro.xy+rd.xy*g;float t=70.;vec3 c=vec3(0);
  float wx=DW*(1.-O*.97);bool hole=abs(q.x)<DW&&q.y<DH&&q.y>0.,on=abs(q.x)>DW*O*1.02;
  // the wall, and the door in it, leaning towards us as it opens
  c=vec3(.040,.034,.040)*(.45+.8*n2(q*vec2(.9,1.4)))*(.7+.5*n2(q*13.))*(.6+.4*step(.03,abs(fract(q.y*.8+.0)-.0)));{ // not the only one: doors to every side, each with a light behind it
    vec2 w=vec2(q.x/5.4+.5,(q.y+.0)/8.0),i=floor(w);vec2 e=vec2((fract(w.x)-.5)*5.4,q.y-i.y*8.0);if(i!=vec2(0.)&&i.y>=0.){float r=h2(i+3.),D_=box2(e-vec2(0.,3.0),vec2(1.55,3.0));vec3 lf=leaf(vec2(e.x*1.29,e.y*1.05),r*9.)*(.50+.35*r);c=mix(c,lf,step(D_,0.));c+=vec3(.12,.085,.06)*smoothstep(.10,.06,abs(D_-.12))*.35;vec2 k=e-vec2(0.,2.45);float kh=min(length(k)-.12,max(abs(k.x)-.055,abs(k.y+.17)-.18));float li=step(.30,r)*(.65+.35*sin(uT*(.5+r)+r*40.));{vec3 L_=lock(k*1.55,.25+.2*sin(uT*.2+r*9.));c+=L_*.34*step(D_,0.);}c+=vec3(1.,.72,.36)*(smoothstep(.02,-.01,kh)*1.9+exp(-max(kh,0.)*4.)*.15+exp(-abs(e.y)*9.)*step(abs(e.x),1.5)*.22)*li;}}
  float fr=max(abs(q.x)-DW,q.y-DH);if(fr<.42&&fr>0.)c=vec3(.085,.060,.046)*(.6+.6*n2(q*vec2(3.,8.)))*(1.-.6*smoothstep(.03,.0,abs(fr-.21)))+warm*.5*O*exp(-fr*9.);t=g;
  if(hole){if(on){float s=sign(q.x),u=(abs(q.x)-DW*O)/max(DW*(1.-O),.02);c=leaf(vec2(s*(DW-u*DW)+0.,q.y),s)*(1.6-.9*O);vec2 k=q-vec2(0.,2.45);float kh=min(length(k*vec2(1.,1.))-.16,max(abs(k.x)-.075+.05*(k.y+.3)*0.,abs(k.y+.22)-.24));if(O<.02){float pl=box2(k+vec2(0.,.05),vec2(.30,.55));c=mix(c,vec3(.20,.13,.06)*(.6+.6*n2(q*9.)),smoothstep(.01,-.01,pl)*.8);c=mix(c,warm*(2.6+1.4*K),smoothstep(.012,-.012,kh));c+=warm*exp(-max(kh,0.)*5.)*.20;}
      c+=lock(q-vec2(0.,2.45),K)*(1.-O)*1.0;
      c+=warm*exp(-(abs(q.x)-DW*O)*(3.+40.*(1.-O)))*(.02+.75*O+.55*smoothstep(.6,1.,K)*(1.-O));t=g;}
    else{float glow=1.-max(R.x,max(R.y,R.z));c=b.rgb+warm*.16*glow*exp(-abs(q.x)*.4)*(1.-D);t=b.a;}}
  // the floor in front, and the light that falls through on to it
  if(rd.y<0.){float h=-ro.y/rd.y;if(h<g){vec3 P=ro+rd*h;c=vec3(.030,.026,.032)*(.5+.8*n2(P.xz*1.7))*(.6+.6*n2(P.xz*17.))*(.5+.5*smoothstep(.0,.04,abs(fract(P.x*.8+.5*step(.5,fract(P.z*.4)))-.5)*.0+min(abs(fract(P.z*.8)-.5),.5)));float sl=max(DW*O*(1.-P.z*.12),.05+.0*P.z-.02*P.z),e=abs(P.x)-sl;c+=warm*smoothstep(.10+.12*-P.z,-.02,e)*exp(P.z*.16)*(.16+.55*O+.10*K)*(1.-D*.9);
      // and the key's own shade
      float a=K*4.712+.5,kx=abs(cos(a))*.55+.12;vec2 kq=vec2(P.x,(P.z+1.9));float sh=smoothstep(.25,-.05,abs(kq.x)-(.12+.0*kx))*step(kq.y,.1)*exp(kq.y*.35);c*=1.-.8*sh*(.4+.6*O);t=h;}}
  c+=warm*.05*exp(-abs(q.x)*1.2)*exp(-abs(q.y-2.4)*.35)*(O+.35);
  // light through the hole, standing in the dust like the spokes of a wheel
  {vec3 e=vec3(0.,2.45,0.)-ro;vec3 F=normalize(cross(cross(vec3(0.,1.,0.),e),e))*-1.,X=normalize(cross(vec3(0.,1.,0.),e));float z=max(dot(rd,normalize(e)),.05);vec2 u=vec2(dot(rd,X),dot(rd,F))/z;float r=length(u)+1e-3;vec2 v=u/r;float w=max(R.x,max(R.y,R.z));c+=warm*(pow(n2(v*5.+uT*.09),3.)*1.1+pow(n2(v*13.-uT*.13),4.)*.8)*exp(-r*(3.4-1.6*O))*(.30+.55*K+.9*O)*(1.-w)*(1.-D);}
  Skin k=skin();float w=max(R.x,max(R.y,R.z));if(k.on>0.&&k.t<t+3.){float gn=ss(-.08,.08,h3(floor(k.q*46.)+float(k.who))*.9-w*1.1+.05);vec3 L=normalize(vec3(-.55,.5,-.55)),b=carve(k,rd,L,vec3(1.,.88,.58),mix(vec3(.80,.22,.06),vec3(.45,.10,.65),.5+.5*sin(k.q.y*4.-uT*.4)),k.who==0?74.:40.);b+=warm*pow(max(dot(k.n,normalize(vec3(0.,0.,1.))),0.),1.2)*(.30+.9*O+.5*K)+warm*pow(1.-abs(dot(k.n,rd)),2.2)*(.5+.6*K);if(k.who>0)b*=.62;c=mix(c,b,k.on*gn);c+=warm*k.on*gn*(1.-gn)*2.;if(k.on*gn>.5)t=k.t;}
  return left_(ro,rd,vec4(c,t),D);}
`,
};
