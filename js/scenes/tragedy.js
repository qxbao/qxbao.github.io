// 1872. A temple standing in wine. The statue is a million grains arranged so that from the front it is Apollo
// and from the side it is Dionysus: the same grains, no trick but where you stand. The temple agrees with whichever you see.
const S = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
export default {
  id: 'tragedy',
  assets: ['apollo', 'dionysus'],
  cam(p, s) {
    const w = s.godw || 0, a = (S(.12, .88, S(.3, .6, p)) * (1 - w) + (s.god || 0) * w + s.mx * .05 * (1 + 2 * S(.2, .5, p))) * Math.PI / 2, r = 14;
    const side = s.tall ? 0 : 2.5 * (1 - S(.44, .60, p) * .45) + (s.tall ? 0 : w * .55);
    const ro = [-Math.sin(a) * r, 3.3 + s.my * .3 - S(.8, 1, p) * 2.2 * (1 - w), -Math.cos(a) * r];
    return { ro, ta: [-Math.cos(a) * side, 3.1 - w * (s.tall ? 2.4 : 1.5) - S(.8, 1, p) * 1.4 * (1 - w), Math.sin(a) * side], f: s.tall ? 1.25 : 1.62, roll: Math.sin(s.t * .3) * .05 * S(.4, .7, p) * (1 - w) };
  },
  // each agent on the page sends the camera to where that agent stands
  knobs: (p, s) => { const w = s.godw || 0; return [S(.3, .75, p) * (1 - w) + (s.god || 0) * w, S(.62, .95, p) * (1 - w), 0, 0]; },
  look: (p) => ({ bloom: .9, echo: .12 + .20 * S(.35, .65, p), expo: 1.05, warm: 0, trip: .1 + .75 * S(.4, .7, p) }),
  dust: { a: 3, firm: 1, n: 1, size: .72, gain: 5.5, stir: (p, s) => S(.62, .95, p) * (1 - (s.godw || 0)) },
  frag: `
// calm: gold and lapis, ruled lines. drunk: crimson and violet, nothing straight
vec3 tone(float x){return mix(mix(vec3(1.,.72,.32),vec3(.10,.24,1.),fract(x)),hue(.36+.35*sin(x*3.)),uK.x);}
vec3 cols(vec3 p,float t){float w=uK.x;vec3 q=p;float y=p.y;q.x+=w*.8*sin(y*.7+uT*.7+p.z*.3);q.z+=w*.7*cos(y*.6+uT*.55+p.x*.3);
  float a=atan(q.z,q.x),r=length(q.xz),k=2.*PI/18.,id=floor(a/k+.5),s=a-id*k;vec2 c=vec2(r*cos(s)-17.5,r*sin(s));
  float th=atan(c.y,c.x)+w*(y*.5-uT*.3),rr=.80-.014*y+w*.25*sin(y*1.1-uT+id),n=9.;float e=(fract(th*n/(2.*PI))-.5)*2.*PI/n*rr;float d2=dot(vec2(length(c)-rr,e),vec2(length(c)-rr,e));
  float lw=.0007+.00006*t;float pu=pow(.5+.5*sin(y*.8-uT*1.2+id*1.7),8.);vec3 g=vec3(0);
  if(y<9.8&&y>0.)g+=tone(id*.31+.12)*(.45+2.6*pu)*lw/(d2+lw);
  float cap=length(vec2(length(c)-1.05,y-9.8));g+=tone(id*.31+.4)*lw/(cap*cap+lw)*.8;
  float ring=min(length(vec2(r-16.6,y-10.2)),min(length(vec2(r-18.4,y-10.2)),length(vec2(r-17.5,y-10.9))));g+=tone(.2+a*.3)*lw*1.4/(ring*ring+lw)*(.5+.8*pow(.5+.5*sin(a*9.-uT),6.));
  return g;}
// marble: eighteen fluted columns and the ring of stone they carry. Only the three nearest to where the ray leaves the ring can be in its way; each is found where the ray passes nearest its axis, so it can stand straight or sway
vec4 stone(vec3 ro,vec3 rd){float w=uK.x,best=1e3,A=dot(rd.xz,rd.xz)+1e-5;vec3 c=vec3(0);
  float B0=dot(ro.xz,rd.xz),D0=B0*B0-A*(dot(ro.xz,ro.xz)-306.25);if(D0<0.)return vec4(c,best);vec2 e0=ro.xz+rd.xz*(-B0+sqrt(D0))/A;float i0=floor(atan(e0.y,e0.x)*18./(2.*PI)+.5);
  for(int j=0;j<3;j++){float i=mod(i0+float(j)-1.+18.,18.),a=i*2.*PI/18.;vec2 o=vec2(cos(a),sin(a))*17.5;float t=dot(o-ro.xz,rd.xz)/A;if(t<.5||t>best+1.)continue;float y=ro.y+rd.y*t;
    vec2 b=o-w*vec2(.8*sin(y*.7+uT*.7+o.y*.3),.7*cos(y*.6+uT*.55+o.x*.3));t=dot(b-ro.xz,rd.xz)/A;y=ro.y+rd.y*t;if(t<.5||y<-.1||y>10.2)continue;
    vec2 s=normalize(vec2(-rd.z,rd.x));float d=dot(ro.xz+rd.xz*t-b,s),rr=.86-.016*y+.34*ss(9.05,9.55,y)+.16*ss(.55,.25,y)+.10*ss(.95,.75,y)*ss(.5,.6,y);if(y>9.62)rr=1.34;
    float x=d/rr;if(abs(x)>1.||t-rr>best)continue;float z=sqrt(1.-x*x);best=t-rr*z;vec2 f=-normalize(rd.xz);vec2 n2_=s*x+f*z;float th=atan(n2_.y,n2_.x)+w*(y*.35-uT*.12);
    float fl=(y>.9&&y<9.1)?abs(sin(th*10.)):1.,tn=(y>.9&&y<9.1)?cos(th*10.)*sign(sin(th*10.))*.55*(1.-fl*.6):0.;n2_=normalize(n2_+vec2(-n2_.y,n2_.x)*tn);
    float vein=n3(vec3(b.x+x*2.,y*.8,b.y+z)*1.1),sp=n3(vec3(x*14.,y*11.,i*3.));float key=max(dot(n2_,-normalize(b)),0.),side=max(dot(n2_,normalize(vec2(.8,-.6))),0.),dr=ss(.03,.0,abs(fract(y/2.05)-.5)-.0)*step(.9,y)*step(y,9.1);
    vec3 m=mix(vec3(1.,.90,.76),vec3(1.,.62,.62),w)*(.72+.35*vein+.18*sp)*(.35+.65*ss(.0,.45,fl))*(1.-.55*dr);
    vec3 L=mix(vec3(1.,.70,.38),vec3(1.,.26,.30),w)*key*(.62*exp(-y*.10))+mix(vec3(.24,.36,.95),vec3(.52,.16,.85),w)*(.10+.50*side)+tone(i*.31+.12)*pow(1.-z,2.5)*.55;
    c=m*L*ss(1.,.93,abs(x));}
  {float R=17.2,B=dot(ro.xz,rd.xz),C=dot(ro.xz,ro.xz)-R*R,t=(-B+sqrt(max(B*B-A*C,0.)))/A;vec3 p=ro+rd*t;float y=p.y+w*.5*sin(atan(p.z,p.x)*3.+uT*.5);
    if(t<best&&y>10.15&&y<13.1){float a=atan(p.z,p.x)*54./(2.*PI),f=abs(fract(a)-.5),sp=n3(p*vec3(3.,6.,3.));float fr=step(11.35,y)*step(y,12.45),tr=fr*step(f,.20),g=tr*ss(.030,.012,abs(abs(f-.10)-.045));float bev=ss(.07,.0,abs(y-11.3))+ss(.07,.0,abs(y-12.5))+ss(.05,.0,abs(y-10.72));
      vec3 m=mix(vec3(1.,.88,.74),vec3(1.,.58,.60),w)*(.55+.5*sp)*(fr>.5?(tr>.5?.80:.40):.68)*(1.-.6*g);c=m*(mix(vec3(.70,.46,.24),vec3(.72,.16,.22),w)*.34+mix(vec3(.16,.24,.70),vec3(.34,.10,.60),w)*.30)+bev*mix(vec3(1.,.74,.40),vec3(1.,.30,.36),w)*.20;best=t;}}
  return vec4(c,best);}
vec3 sky(vec3 r){float h=r.y,w=uK.x;vec3 c=mix(vec3(.05,.06,.20),vec3(.10,.012,.05),w)*exp(-abs(h)*3.);
  // Apollo's sky is ruled with circles; Dionysus' is a storm of curtains
  float a=atan(r.x,r.z);float rad=length(vec2(a,h-.23));for(int i=0;i<5;i++){float R=.16+float(i)*.17;c+=vec3(.9,.7,.36)*thr(rad-R,.0022)*(1.-w)*(.30-.03*float(i))*(.6+.4*sin(atan(h-.23,a)*float(3+i)+uT*.2));}
  float v=fbm(vec3(a*2.6,h*3.-uT*.10,uT*.06));float cu=pow(1.-abs(v*2.-1.),12.);c+=hue(.30+v*.6+uT*.01)*cu*w*.8*ss(-.02,.15,h);
  {vec2 g=vec2(a,h)*34.;vec2 f=fract(g)-.5;float k=h2(floor(g));c+=vec3(.8,.9,1.2)*step(.86,k)*thr(length(f-(vec2(fract(k*71.),fract(k*37.))-.5)*.7),.030)*ss(.04,.3,h)*.8*(1.-w*.6);}return c;}
vec3 air(vec3 ro,vec3 rd,float m,int N){vec3 c=vec3(0);float t=1.+dither()*.5;for(int i=0;i<N;i++){vec3 p=ro+rd*t;if(t>m)break;float r=length(p.xz);float s=clamp(abs(r-17.5)*.55-.45,.20,3.);if(abs(r-17.5)<2.4&&p.y<11.6&&p.y>-.1)c+=cols(p,t)*s;t+=s;}return c*1.05;}
float wave(vec2 x){return (fbm2(x*.55+uT*.10)+.5*fbm2(x*1.7-uT*.16))*(.22+.55*uK.x);}
vec4 scene(vec3 ro,vec3 rd,vec2 uv){
  float tw=rd.y<-.001?-ro.y/rd.y:1e3;vec3 col;float hit=1e3;vec4 s1=stone(ro,rd);bool wet=tw<120.;vec3 glow=air(ro,rd,min(wet?tw:60.,s1.w+1.),int((wet?18.:34.)*uQ)+12);
  if(s1.w<min(tw,900.)){hit=s1.w;col=s1.rgb+glow;}
  else if(wet){hit=tw;vec3 p=ro+rd*tw;float e=.02+.004*tw;float h=wave(p.xz);vec3 n=normalize(vec3(h-wave(p.xz+vec2(e,0)),e*1.8,h-wave(p.xz+vec2(0,e))));n=normalize(mix(n,vec3(0,1,0),sat(tw*.014)));
    vec3 r=reflect(rd,n);r.y=abs(r.y)+.01;float fr=.10+.9*pow(1.-max(dot(-rd,n),0.),3.);
    vec4 s2=stone(p,r);col=((s2.w<900.?s2.rgb*1.5:sky(r))+air(p,r,34.,int(16.*uQ)+8)*.6)*fr*1.1+vec3(.16,.004,.022)*(.35+h*1.5);
    float R=length(p.xz);float lv=h*9.+R*.35-uT*.25;col+=mix(vec3(1.,.62,.40),vec3(1.,.08,.22),uK.x)*thr(abs(fract(lv)-.5)*.5,.018+.0022*tw)*.55*exp(-R*.10)*exp(-tw*.012);  // the light the statue spills
    col+=vec3(1.,.55,.42)*exp(-R*R*.10)*.28*(.4+h*2.);
    col+=glow;col=mix(col,sky(normalize(vec3(rd.x,.01,rd.z))),1.-exp(-tw*.010));}
  else col=sky(rd)+glow;
  col+=klu(uv*(1.7-.4*uK.x),uK.x)*ss(.35,.9,length(uv))*uK.x*.16;
  // nothing shines through a face: what is behind the statue goes dark, so its eyes and mouth are shadow and not wine
  {vec3 R=vec3(2.1,3.1,2.1),o=(ro-vec3(0,3.5,0))/R,d=normalize(rd/R);float k=length(o-d*dot(o,d));col*=1.-.88*ss(1.16,.58,k)*(1.-uK.y);}
  return vec4(col,hit);}
`,
};
