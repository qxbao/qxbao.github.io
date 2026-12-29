// Not on the walk: the way out of it. A tunnel through everything that was seen, and at its end the river that takes it away. js/forget.js plays it.
// uK: how far down the tunnel (0 to 1, then it is the river), the river, how much the water is stirred, the last dawn. uWho: the note, how far it is torn.
// uMore: what floats on the water: where, how strong, which one
import { act } from './night.js';
const S = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
export default act('lethe', { k: [0, 0, 0, 0], who: [0, 0, 0, 0] }, (k) => { const go = S(0, .12, k[0]) * (1 - k[1]); return { echo: .22 + .56 * go, trip: .22 + 1.15 * go, bloom: .85 + .35 * go, vig: .45 - .2 * go }; },
  (q) => ({ k: [Math.min(1, q / .5), S(.45, .52, q), q > .55 && q < .7 ? .5 - .5 * Math.cos((q - .55) / .15 * 6.283) : 0, S(.92, 1, q)], who: [S(.72, .77, q), S(.84, .94, q), 0, 0] }), `
uniform sampler2D uMem;uniform float uMemN;
vec3 mem(float n,vec2 t){n=floor(fract(n)*uMemN*.999);vec3 c=texture(uMem,(vec2(mod(n,4.),floor(n/4.))+clamp(t,.02,.98))/vec2(4.,3.)).rgb;return c*c*2.2;}
vec3 tunnel(vec2 p,float T){
  // its axis bends, so that what is far away swings round
  float t=uT*.55+T*9.;vec2 q=p;for(int i=0;i<3;i++){float z=.34/(length(q)+.06);q=p-vec2(sin(z*.55+t*.31),cos(z*.47-t*.27))*.085*min(z,4.);}
  float r=length(q)+1e-4,a=atan(q.y,q.x),lr=log(r),A=ss(.02,.22,T),B=ss(.24,.48,T),C=ss(.52,.76,T),D=ss(.86,1.,T);
  a+=lr*(.35+1.5*sin(t*.12))*A+uT*.10;float z=-lr*1.25+t*.95;vec3 c=vec3(0);
  // one: lines drawn out by speed
  for(int j=0;j<3;j++){float f=float(j),n=26.+f*22.,id=floor(a/6.28318*n+f*.37),g=fract(a/6.28318*n+f*.37)-.5,h=h2(vec2(mod(id,n),f+3.));float s=fract(z*(.16+.10*h)+h*9.);c+=mix(hue(h*.6+z*.05+f*.2),vec3(1.,.9,.75),.35)*thr(g,.030+.03*h)*ss(0.,.35,s)*ss(1.,.55,s)*ss(.02,.35,r)*(.30+.55*step(.5,h))*(1.-.55*B);}
  // the wall breathes in folds
  float N=mix(3.,7.,ss(.1,.9,T)),k0=floor(N),fa=abs(fract(a/6.28318*k0)-.5)*2.;float w=z+.42*sin(fa*3.14159+t*.4)*A+.22*sin(a*k0*2.-t*.7);
  for(int j=0;j<4;j++){float f=float(j),d=abs(fract(w*(1.+f*.5)+f*.23)-.5);c+=hue(.60+f*.13+w*.09+uT*.02)*thr(d,.020+.012*f)*(.75-.14*f)*A*ss(.0,.14,r)*(1.-.45*C);}
  // two: what was seen, folded, streaming by
  if(uMemN>.5&&B>0.&&C<1.){float id=floor(w*.72),v=fract(w*.72),s=fract(a/6.28318*k0*2.);s=abs(s*2.-1.);vec3 m=mix(mem(h2(vec2(mod(id,61.),4.)),vec2(s,v)),mem(h2(vec2(mod(id+1.,61.),4.)),vec2(s,v)),ss(.62,1.,v));float L=dot(m,vec3(.3,.5,.2));
    m=mix(m,hue(.55+w*.12+s*.3)*L*1.7,.55);c+=m*(.35+.9*thr(abs(fract(v*17.+s*3.)-.5),.24))*B*(1.-C)*ss(.03,.4,r)*.95;}
  // three: no more pictures, only what makes them
  if(C>0.){vec2 u=vec2(cos(fa*3.14159*.5),sin(fa*3.14159*.5))*(.55+.5*fract(w*.25));float bl=abs(fract(w*.25)-.5)*2.;vec2 u2=vec2(cos(fa*3.14159*.5),sin(fa*3.14159*.5))*(.55+.5*fract(w*.25+.5));c+=(klu(u*1.7,.4+.3*sin(t*.13))*(1.-bl)+klu(u2*1.7,.4+.3*sin(t*.13))*bl)*C*.85*ss(.02,.3,r);
    float x=n2(vec2(cos(a),sin(a))*2.4+w*.6);c+=hue(x*1.4+w*.08+uT*.03)*thr(abs(fract(x*8.-w*.7)-.5),.07)*C*.65;}
  // the end of it: one point, dark round it
  c*=mix(1.,ss(0.,.9,r),D);c*=1.-.6*ss(.93,1.,T);c+=vec3(1.,.92,.78)*(.0011+.004*D)/(r*r+.0016+.02*D)*(.25+.75*ss(.3,.95,T))*(1.-ss(.95,1.,T)*.8);return c;}
vec4 scene(vec3 ro,vec3 rd,vec2 uv){vec2 p=uv+uM*.02;vec3 c=vec3(0);float R=uK.y;
  if(R<1.)c+=tunnel(p,uK.x)*(1.-R);
  if(R>0.){float hz=UP?.30:.17,y=hz-p.y,st=uK.z,dw=uK.w;vec3 moon=vec3(.66,.80,1.),gold=vec3(1.,.76,.44);vec3 w=vec3(0);
    if(y>0.){float z=.16/(y+.035);vec2 g=vec2(p.x*z*2.1,z*2.4+uT*.10);float amp=.35+st*1.1,h=fbm2(g*vec2(.8,1.)+amp*.5*vec2(n2(g*1.7+uT*.12),n2(g*1.7-uT*.1)));
      // the lights bend the water round themselves
      for(int i=0;i<8;i++){vec4 m=uMore[i];if(m.z<.01)continue;vec2 d=(p-m.xy)*vec2(1.,2.3);float r=length(d);h+=.040*m.z*sin(r*70.-uT*2.2)*exp(-r*7.);}
      float li=abs(fract(h*9.+z*.35)-.5),l2=abs(fract(h*31.)-.5);float f=ss(0.,.10,y)*(.35+.65*exp(-y*1.2));w+=mix(hue(.60+h*.35),moon,.45)*(thr(li,.045)*.42+thr(l2,.07)*.10)*f*(.55+.8*st);
      float gl=exp(-pow(p.x/(.05+.22*y+.05*h),2.));w+=mix(moon,gold,dw)*thr(li,.12)*gl*(.22+.9*dw)*ss(0.,.05,y);}
    else{vec2 q=vec2(p.x*1.3,-y*2.6);float n=fbm2(q+.5*vec2(n2(q*2.+uT*.02),uT*.01));w+=hue(.68+n*.3)*thr(abs(fract(n*8.-uT*.015)-.5),.040)*.20*exp(y*1.4);w+=gold*dw*(exp(y*5.)*.35+.9*thr(abs(fract(length(vec2(p.x,y))*8.+1.5*n2(vec2(p.x*2.4,y*3.)+uT*.04)+.35*n2(vec2(p.x*9.,y*9.))-uT*.05)-.5),.045)*exp(-length(vec2(p.x,y))*2.4));}
    w+=mix(moon,gold,dw)*thr(y,.0014)*exp(-abs(p.x)*1.3)*(.6+dw);
    // what the page knows: small fires standing on the water
    for(int i=0;i<8;i++){vec4 m=uMore[i];if(m.z<.005)continue;vec2 d=p-m.xy;float r=length(d),a=atan(d.y,d.x),s=min(m.z,1.),big=max(m.z-1.,0.);vec3 h=mix(gold,hue(m.w),.45);w+=h*(.0009*s/(r*r+.0009))*(1.+big);
      for(int j=0;j<4;j++){float f=float(j),e=r-(.016+.017*f)*(1.+big*1.6)-.004*sin(a*(3.+f)+uT*(.8+st*2.)+m.w*9.);w+=mix(h,moon,f*.2)*thr(e,.0011)*s*(.55-.11*f)*(1.+big);}}
    // a note the page wrote to itself
    float n=uWho.x,te=uWho.y;if(n>.01){vec2 o_=p-vec2(UP?.0:.02,(UP?.10:.02)+.012*sin(uT*.7)+(1.-n)*-.10);float jag=.012*(n2(vec2(o_.y*30.,2.))-.5)+.03*(n2(vec2(o_.y*7.,6.))-.5);
      for(int k=0;k<2;k++){float sg=k==0?-1.:1.;vec2 q=o_-vec2(sg*te*.24,te*te*.10);q=rot(sg*te*.9+.05*sin(uT*.5))*q;q*=1.+.02*sin(q.x*20.+uT)+.4*te;q.y+=.010*sin(q.x*14.+uT*.8);float dk=.007*(n2(q*34.)-.5)+.004*(n2(q*90.)-.5),bx=max(abs(q.x)-.135,abs(q.y)-.125)+dk,cut=sg*(q.x-jag)*-1.,b=max(bx,cut);float in_=step(b,0.),al=n*ss(1.,.55,te);
        w*=1.-in_*al*.92;float ro_=(q.y+.10)*36.+.35*sin(q.x*11.),rw=floor(ro_),wd=n2(vec2(q.x*26.+rw*9.,rw*3.)),am=.62*(pow(n2(vec2(q.x*95.+rw*31.,rw)),2.)-.25)+.17*sin(q.x*620.+rw*4.+9.*n2(vec2(q.x*60.,rw))),ik=thr(fract(ro_)-.5-am,.10)*ss(.32,.38,wd)*step(abs(q.x+.012*h1(rw)),.108-.05*step(3.5,rw)*0.-.06*h1(rw+2.)*step(rw,.5))*step(abs(q.y+.005),.098);
        float gr=fbm2(q*vec2(9.,40.)),laid=thr(abs(fract(gr*7.+q.y*20.)-.5),.10),sh=.55+.45*sin(q.x*16.+uT*.6+q.y*5.);w+=al*(gold*(thr(bx,.0011)*step(cut,0.)*(.35+.6*n2(q*60.))+thr(cut,.0012)*step(bx,0.)*ss(0.,.05,te)*1.2)+in_*(mix(gold,moon,.25)*(.050+.085*laid)*sh+vec3(1.,.90,.72)*ik*.85+gold*exp(bx*70.)*.12));
        for(int j=0;j<10;j++){float f=float(j);vec2 u=q-vec2((h1(f+sg*3.)-.5)*.26,(h1(f+9.)-.5)*.2+te*(.1+.3*h1(f+4.)));w+=gold*.00005/(dot(u,u)+.00004)*ss(.1,.5,te)*ss(1.,.6,te);}}}
    c+=w*R;}
  return vec4(c,60.);}`, { quiet: true });
