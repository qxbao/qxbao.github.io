// 1887. Strike it and listen whether it is hollow. When it is gone, follow what held it up: each thread leads to the thread
// before it. Lights go up them one after another. That one comes after another is all you will ever see.
const S = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
export default {
  id: 'hammer',
  assets: ['apollo', 'dionysus'],
  cam(p, s) {
    const d = S(.42, .62, p), a = -.06 + S(0, .4, p) * .12 + s.mx * .08 + S(.5, 1, p) * 1.9;
    const r = 11.5 - S(0, .4, p) * 1.6;
    const ro = [Math.sin(a) * r * (1 + d * .1), 3.4 - S(0, .4, p) * .4 + s.my * .3 - d * 8.6 - S(.62, 1, p) * 2.8, -Math.cos(a) * r * (1 + d * .1)];
    return { ro, ta: [(s.tall ? 0 : -1.9 * (1 - d)), 3.3 - d * 9.2 - S(.62, 1, p) * 3, 0], f: s.tall ? .9 : 1.1, roll: d * .25 };
  },
  knobs: (p, s) => [Math.min(1, S(.04, .48, p) * .92 + (s.hits || 0) * .12), s.strike, s.hit?.[0] ?? .3, s.hit?.[1] ?? 3.1],
  look: (p) => ({ bloom: .9, echo: .12 + .35 * S(.5, .7, p), expo: 1.05, warm: 0, trip: .12 + .7 * S(.5, .8, p) }),
  dust: { a: 7, firm: 1, n: 1, size: .72, gain: 7 },
  frag: `
// causes: every fork folds into the one before it
vec2 roots(vec3 p,out float gen){p.y=-p.y-.6;float s=1.7,best=1e3,by=0.;gen=0.;vec3 q=p/s;q.xz*=rot(.4);q.xz+=.16*vec2(sin(p.y*1.3+p.x),cos(p.y*1.1+p.z));
  for(int i=0;i<8;i++){float f=float(i),L=2.3,k=clamp(q.y/L,0.,1.);q.x+=.16*sin(q.y*1.9+f*2.+uT*.3)*k;q.z+=.10*sin(q.y*2.7+f*3.-uT*.2)*k;
    float e=length(vec3(q.x,q.y-k*L,q.z))*s;if(e<best){best=e;gen=f;by=f+k;}
    q.y-=L;q.xz=abs(q.xz)-.05;q.xz*=rot(.78+.05*sin(uT*.2)+.13*f);q.xy*=rot(-.52);q.zy*=rot(-.20);q*=1.24;s/=1.24;}
  return vec2(best,by);}
vec4 scene(vec3 ro,vec3 rd,vec2 uv){
  vec3 col=vec3(0);float dn=ss(1.,-4.,ro.y);
  // above: a hall drawn by what the blow does to it
  vec3 hp=vec3(uK.z,uK.w,-1.);float tw=rd.y<-.001?(-ro.y-.1)/rd.y*1.:1e3;
  if(tw>0.&&tw<60.){vec3 p=ro+rd*tw;float r=length(p.xz);float up=1.-dn;float y=r*1.1-uT*.35+.25*n2(p.xz*.8);float wv=thr(abs(fract(y)-.5)/1.1,.014+.0024*tw);float sh=exp(-pow(r-(1.-uK.y)*16.,2.)*.5)*uK.y;
    col+=(vec3(.30,.36,.85)*wv*.7*exp(-r*.10)+vec3(1.,.62,.36)*sh*(wv*2.+.12))*up*exp(-tw*.02);float a=atan(p.z,p.x);col+=vec3(1.,.40,.10)*uK.x*thr(sin(a*7.+n2(p.xz*.9)*5.+r*.3)*r*.14,.016+.002*tw)*exp(-r*.20)*up*1.1;}
  {vec3 o_=ro-vec3(0,3.5,0);float b=dot(o_,rd);vec3 m=o_-rd*b;float r=length(m);col+=(1.-dn)*(vec3(.30,.26,.60)*.10*exp(-r*.35));                              // halo rings that never touch the idol
    for(int i=0;i<4;i++){float f=float(i),R=3.6+f*.75+uK.y*.5*sin(f*2.+uT*20.);col+=(1.-dn)*hue(.60+f*.08)*thr(r-R,.010)*(.95-.15*f)*(.35+.65*pow(.5+.5*sin(atan(m.y,m.x+m.z)*(2.+f)+uT*(.3+.1*f)),3.))*(1.-uK.x*.6);}}
  // the hall round it: pillars and arches, which only light up where a blow goes by
  {float R=17.,b=dot(ro.xz,rd.xz),A=dot(rd.xz,rd.xz)+1e-5,C=dot(ro.xz,ro.xz)-R*R,t=(-b+sqrt(max(b*b-A*C,0.)))/A;vec3 p=ro+rd*t;if(p.y>-.1&&p.y<17.&&dn<.99){float a=atan(p.z,p.x)*24./6.28318,x=fract(a)-.5,id=floor(a),y=p.y;vec2 q=vec2(x*4.45,y-9.4);
    float ar=y>9.4?abs(length(q)-1.62):abs(abs(q.x)-1.62),ar2=y>9.4?abs(length(q)-1.30):abs(abs(q.x)-1.30),fl=abs(fract((abs(q.x)-1.62)*6.5)-.5)/6.5,pil=step(1.62,abs(q.x))*step(y,9.4),stn=.45+.75*n2(vec2(a*9.,y*2.6))+.3*n2(vec2(a*40.,y*13.));
    float lit=exp(-y*.16)*(.55+.45*dot(normalize(p.xz),normalize(vec2(.5,.8))))+.12,gl=uK.x*exp(-y*.28);vec3 k=mix(vec3(.10,.11,.22),vec3(.52,.24,.12),gl)*lit*stn*(pil>.5?.55+.9*ss(.0,.07,fl):y>9.4&&length(q)>1.62?.40:.03);
    k+=(vec3(.42,.46,.95)*thr(ar,.016)*.55+vec3(.9,.45,.25)*thr(ar2,.012)*.30)*(.35+lit);float s=exp(-pow((1.-uK.y)*19.-length(p-hp)*.95,2.)*.10)*uK.y;col+=(k*.85+vec3(1.,.6,.3)*s*stn*.5)*(1.-dn);}}
  // the blow, as air
  if(uK.y>.01){vec3 o_=ro-hp;float b=-dot(o_,rd);float r=length(o_+rd*b);float R=(1.-uK.y)*9.;col+=vec3(1.,.75,.5)*thr(r-R,.05+.05*(1.-uK.y))*uK.y*.8+vec3(1.3,.8,.4)*uK.y*uK.y*.05/(r*r+.05);}
  // below: the same hall goes on down. A round shaft of laid stone, the pillars standing in it as buttresses, and the broken floor overhead still letting the fire through
  if(dn>.01){float R=14.,b=dot(ro.xz,rd.xz),A=dot(rd.xz,rd.xz)+1e-5,C=dot(ro.xz,ro.xz)-R*R,t=(-b+sqrt(max(b*b-A*C,0.)))/A;vec3 p=ro+rd*t;
    if(p.y<-.1){float a=atan(p.z,p.x)*24./6.28318,x=abs(fract(a)-.5),y=p.y,rw=floor(y/.95),bu=step(.36,x);vec2 br=vec2(a*(bu>.5?1.:2.)+.5*mod(rw,2.),y/.95),f=abs(fract(br)-.5);float id=h2(floor(br)+bu*31.),jo=max(ss(.475,.496,f.x),ss(.455,.49,f.y)),st=.45+.55*n2(vec2(a*7.,y*2.3))+.35*n2(vec2(a*33.,y*11.)),ed=ss(.030,.0,abs(x-.36));
      float top=exp(y*.24),nd=n3(vec3(a*.5,y*.35,uT*.12)),gl=exp(-abs(y-ro.y+2.)*.10);vec3 li=vec3(1.,.40,.13)*top*1.25+mix(vec3(.42,.16,.75),vec3(.20,.42,.70),ss(-6.,-15.,y))*gl*(.30+.95*nd*nd);
      col+=li*st*(.55+.45*id)*(1.-.80*jo)*(bu>.5?1.15:.60)*.34*dn+li*ed*.30*dn;
      // the roots have got into the joints
      float ro_=thr(abs(fract(a*1.5+.9*n2(vec2(a*1.3,y*.45))+.25*n2(vec2(a*5.,y*1.9)))-.5),.012)*ss(.45,.62,n2(vec2(a*.9+3.,y*.22)));col+=mix(vec3(.75,.35,1.),vec3(.55,1.,.95),nd)*ro_*(.18+.9*exp(-fract(y*.09-uT*.10)*9.))*dn;}
    else if(rd.y>.02){float tc=-ro.y/rd.y;vec3 q=ro+rd*tc;float r=length(q.xz);if(r<14.){float n=atan(q.z,q.x),k=abs(fract(n*1.1+n2(q.xz*.5)*1.4+.2*n2(q.xz*2.))-.5);float cr=thr(k*r*.5,.05)+ss(1.9,1.2,r+n2(q.xz*2.)*.9);col+=(vec3(1.,.42,.12)*cr*1.1+vec3(.16,.09,.08)*(.4+n2(q.xz*2.)))*dn*exp(-tc*.035);}}}
  // the network
  if(uP>.30){float t=.5+dither()*.4,on=ss(.36,.56,uP);for(int i=0;i<int(74.*uQ)+26;i++){vec3 p=ro+rd*t;if(p.y<-.1){float g;vec2 d=roots(p,g);
        float s=clamp(d.x*.45,.035,.8),w=.0006+.00008*t;float dep=sat(-p.y/15.);float x=fract(d.y*.5+uT*.34);float pu=exp(-x*13.);                     // up from the deepest, and a gap before the next
        vec3 h=mix(vec3(1.,.36,.08),hue(.78+g*.06),dep*.9);col+=(h*(.40+.05*g)+mix(vec3(1.4,1.,.6),vec3(.6,1.5,1.4),dep)*pu*1.5)*w/(d.x*d.x+w)*s*on*exp(-t*.05)*5.6;
        float nd=length(vec2(d.x,abs(fract(d.y+.5)-.5)*1.6));col+=h*on*s*.0022/(nd*nd+.004)*exp(-t*.05);t+=s;}
      else t+=max(.3,(p.y+.1)*.8*(rd.y<0.?1.:.4));if(t>30.||(p.y>1.&&rd.y>0.))break;}
    vec2 q=uv*1.5;col+=klu(q,ss(.6,1.,uP))*dn*.03*ss(.25,.9,length(uv));}
  return vec4(col,60.);}
`,
};
