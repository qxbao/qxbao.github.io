// Four more scenes that are played: a room where everything lies, a mirror made of three pairs of eyes, a butterfly that may be the one dreaming, and a stone.
// js/games-more.js decides what happens in them, in the same way as js/games.js does for night.js.
import { put, beat, ease as SS } from './relics.js';
import { act } from './night.js';
const S = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, { sin, cos, PI, min, max } = Math;
const more = (...a) => { const m = new Float32Array(32); a.flat().forEach((v, i) => { m[i] = v; }); return m; };

/* ---- 1866. All that can be doubted, in layers, seen from inside a head. uMore[0]: sky, ground, moon, two and three. uMore[1]: yesterday, one's own eyes, how much is lying.
   uHand: where one is looking, because it only changes where one isn't. uWho.x: how it ended. uK.z: how far that has gone ---- */
const doubt = act('doubt', { k: [0, 0, 0, 0], who: [0, 0, 0, 0], hand: [.3, .05], more: more(1, 1, 1, 1, 1, 1, .5) }, (k, w) => ({ echo: .24 + .3 * k[2], trip: .26 + .5 * k[2] * (w[0] === 4 ? .3 : 1) }),
  (q, t) => { const n = q < .5 ? q / .5 * 6 : q < .75 ? 6 : 0, e = q < .52 ? 0 : S(0, .20, (q - .52) % .24), c = q < .52 ? 0 : q < .76 ? 1 : 3; return { k: [0, 0, e, 0], who: [c, 0, 0, 0], hand: [.3 + .2 * sin(t * .5), .1 * cos(t * .4)], more: more([0, 1, 2, 3, 4, 5].map((i) => 1 - S(i, i + 1, n)), .6), here: 0 }; }, `
float pres(float a,vec2 q){return ss(0.,.22,a*1.24-n2(q*7.+3.)*.6-n2(q*19.)*.4);}
// a moon that is light with weather in it, not a ball with a picture on
vec4 lune(vec2 q,float R){float d=length(q)/R;if(d>1.)return vec4(0);float z=sqrt(max(1.-d*d,0.));vec3 n=vec3(q/R,z),m=n;m.xz*=rot(uT*.04);float a=fbm(m*1.3+3.),b=fbm(m*2.6+a*1.6+vec3(0,uT*.015,0));float l=ss(-.55,1.,dot(n,normalize(vec3(-.55,.42,.55))));
  // a million grains, crowded where the light falls
  float g=h2(floor(q*1500.)+floor(uT*3.)*0.),sea=ss(.38,.58,b);vec3 k=mix(mix(hue(.03),vec3(.55,.68,1.),.55),vec3(1.,.94,.84),l);
  vec3 c=k*(.05+l*l*(1.15-.42*sea))*(.45+1.1*step(1.-.78*l-.10,g)*(.4+.6*g))+k*thr(abs(fract(b*7.)-.5),.045)*.16*l;c+=mix(vec3(.45,.60,1.),k,l)*pow(1.-z,2.6)*(.45+1.2*l);return vec4(c,ss(1.,.93,d)*.96);}
// the room with the stove, one night of the winter of 1619. World: x across, y up, z away; the back wall is at 2.2
const vec3 FI=vec3(-.30,-.56,2.10),TB=vec3(.33,-.40,1.42);
float bx(vec3 p,vec3 b,float r){p=abs(p)-b+r;return length(max(p,0.))+min(max(p.x,max(p.y,p.z)),0.)-r;}
// two, and three
vec3 can(int i){float f=float(i);return TB+(i<2?vec3(-.235+.085*f,.115+.035*f,.03-.05*f):vec3(.035+.085*(f-2.),.095+.045*abs(f-3.)+.02,-.02+.045*mod(f,2.)));}
float mt;
float things(vec3 p){vec3 q=p-TB;float d=bx(q-vec3(0.,-.018,0.),vec3(.40,.018,.19),.006);mt=1.;vec3 a=vec3(abs(q.x)-.35,q.y+.21,abs(q.z)-.15);d=min(d,max(length(a.xz)-.016-.006*sin(q.y*38.)*ss(.0,.1,.17-abs(q.y+.21)),abs(q.y+.21)-.20));
  float c=9.;for(int i=0;i<5;i++){vec3 k=can(i),v=p-k;float h=k.y-TB.y;v.y+=h*.5;float r=.0125+.0015*sin(atan(v.z,v.x)*5.+float(i))*ss(-.02,.04,v.y)+.003*ss(.0,-.1,v.y);c=min(c,max(length(v.xz)-r,abs(v.y)-h*.5));c=min(c,length(vec2(max(length(v.xz)-.030,0.),v.y+h*.5-.006))-.004);}if(c<d){d=c;mt=2.;}
  // an open book, and the thing he melted to see whether it was still the same thing
  vec3 b=q-vec3(.245,.010,.045);b.xz*=rot(.35);float s=abs(b.x),bk=bx(vec3(s-.062,b.y-.010*sin(sat(s/.125)*2.6),b.z),vec3(.062,.008,.080),.003);if(bk<d){d=bk;mt=3.;}
  float w=length((q-vec3(-.075,.006,.095))*vec3(1.,2.2,1.))-.026-.004*n2(q.xz*70.);if(w<d){d=w;mt=2.;}return d;}
float pane(vec2 w){vec2 a=abs(w);float in_=ss(.004,-.004,max(a.x-.255,a.y-.44));vec2 g=vec2(w.x+w.y*.62,w.x-w.y*.62)/.105;float l=min(abs(fract(g.x)-.5),abs(fract(g.y)-.5))*.105*.8;l=max(.0,min(l,abs(a.x)));return in_*ss(.0025,.0055,l)*ss(.010,.016,min(a.x,abs(w.y-.12)));}
vec4 scene(vec3 ro_,vec3 rd_,vec2 uv){vec2 C=UP?vec2(0.,.27):vec2(.28,.03);float e=uK.z,n=uWho.x,e1=e*step(n,2.5)*step(.5,n),e3=e*step(abs(n-3.),.5),e4=e*step(abs(n-4.),.5),lie=uMore[1].z*(1.-e);
  vec2 p=uv-C;float away=ss(.12,.60,length(uv-uHand));
  // it is only steady where it is looked at
  p+=lie*away*(.085*(vec2(n2(p*2.1+uT*.16),n2(p*2.1-uT*.14+5.))-.5)+.006*sin(p.yx*17.+uT*.7));if(e3>0.){float a=atan(p.y,p.x),r=length(p),k=PI/4.;a=abs(mod(a+uT*.05,2.*k)-k);p=mix(p,vec2(cos(a),sin(a))*r*(.92+.1*sin(uT*.2))-vec2(.12,.03),e3);}
  float r=length(uv-C)+1e-4;vec3 c=vec3(0),gold=vec3(1.,.76,.40),moon=vec3(.80,.87,1.);float sky=pres(uMore[0].x,p),gr=pres(uMore[0].y,p),mo=pres(uMore[0].z,p*1.3),two=pres(uMore[0].w,p*1.6+2.),old=pres(uMore[1].x,p*.8+5.);
  {vec3 ro=vec3(.03*sin(uT*.21),.02*sin(uT*.17),0.),rd=normalize(vec3(p*(UP?1.5:1.),1.));float fk=.80+.20*sin(uT*7.3+sin(uT*3.1)*2.)*sin(uT*4.7)+.12*n2(vec2(uT*3.,1.));vec3 fire=vec3(1.,.42,.13)*fk*old,wax=vec3(1.,.70,.36)*two*(.92+.08*sin(uT*9.));
    float tb=(2.2-ro.z)/rd.z,tf=(-.80-ro.y)/min(rd.y,-1e-4),tc=(1.16-ro.y)/max(rd.y,1e-4),tl=(-1.75-ro.x)/min(rd.x,-1e-4),tr=(1.42-ro.x)/max(rd.x,1e-4);if(rd.y>=0.)tf=99.;if(rd.y<=0.)tc=99.;if(rd.x>=0.)tl=99.;if(rd.x<=0.)tr=99.;
    // the chimney stands out from the wall
    float th=(2.0-ro.z)/rd.z;vec3 h=ro+rd*th;bool br=abs(h.x+.30)<(h.y<.02?.50:.40)&&min(tf,tc)>th;vec2 hq=vec2(abs(h.x+.30),h.y);bool hole=br&&hq.x<.30&&h.y<-.16-.10*hq.x*hq.x*6.;if(hole)br=false;float t=min(min(tb,tf),min(tc,min(tl,tr)));if(br)t=th;
    vec3 P=ro+rd*t,N=vec3(0.,0.,-1.),al=vec3(0.),em=vec3(0.);float pr=old;if(!br){if(t==tf)N=vec3(0.,1.,0.);else if(t==tc)N=vec3(0.,-1.,0.);else if(t==tl)N=vec3(1.,0.,0.);else if(t==tr)N=vec3(-1.,0.,0.);}
    float g1=fbm2(vec2(P.x+P.z,P.y)*4.),g2=n2(vec2(P.x+P.z,P.y)*60.);
    if(hole&&t>=th-.2){// inside the hearth: soot, two logs, and what they are turning into
      vec3 b=ro+rd*((2.24-ro.z)/rd.z);vec2 f=b.xy-vec2(-.30,-.76);al=vec3(0.);float brick=ss(.0,.012,abs(fract(f.y/.07)-.5)*.07)*.6+.4;em=vec3(.55,.16,.05)*fk*brick*(.10+.5*exp(-length(f-vec2(0.,.1))*4.))*(.5+.8*fbm2(f*14.));
      float k=f.y/.50,sw=.05*sin(f.y*13.-uT*4.)*k,u=(f.x+sw)/.235,n1=fbm2(vec2(f.x*8.,f.y*4.2-uT*1.5)),n3=fbm2(vec2(f.x*17.+n1*2.,f.y*8.-uT*2.7)),fl=1.05-k*1.25-u*u*(.7+k)+(n1-.5)*1.5+(n3-.5)*.7;fl*=ss(-.02,.05,f.y);float fs=ss(0.,.55,fl);em+=mix(vec3(1.,.16,.02),mix(vec3(1.,.50,.10),vec3(1.,.90,.55),ss(.55,1.15,fl)),ss(.05,.60,fl))*fs*(.5+1.5*fs)*fk;
      for(int i=0;i<3;i++){vec2 v=f-vec2(i==2?.01:-.03+.06*float(i),i==2?.105:.045);v*=rot(i==0?.16:i==1?-.13:.05);float d=length(vec2(max(abs(v.x)-(i==2?.13:.20),0.),v.y))-.036;if(d<0.){float cr=fbm2(v*vec2(22.,50.)+float(i)*7.);em=vec3(.030,.015,.010)+vec3(1.,.30,.05)*pow(1.-abs(cr*2.-1.),7.)*(1.1+.5*sin(uT*1.7+v.x*20.))+vec3(.9,.35,.10)*ss(-.018,.0,d)*ss(.0,.03,v.y)*.7;}}em*=old;pr=1.;}
    else if(br){// stone, and over it yesterday: books, a clock that has stopped, somebody's face
      vec2 v=h.xy+vec2(.30,0.);if(h.y>.0||hq.y>.0){al=vec3(.40,.33,.27)*(.65+.6*g1);}vec2 st=vec2(v.x/.17,v.y/.105);st.x+=.5*mod(floor(st.y),2.);vec2 sf=abs(fract(st)-.5)*vec2(.17,.105);if(h.y<.0){float jo=min(.085-sf.x,.0525-sf.y);al=vec3(.36,.32,.29)*(.55+.45*h2(floor(st)))*(.6+.7*g1)*(.35+.65*ss(.002,.010,jo));float arch=hq.x-.30;al*=mix(.45,1.,ss(.0,.03,max(arch,h.y+.16+.6*hq.x*hq.x)));}
      if(h.y>-.055&&h.y<.02){al=vec3(.26,.15,.08)*(.6+.8*n2(vec2(h.x*9.,h.y*90.)));al*=.6+.6*ss(-.055,.02,h.y);N=normalize(vec3(0.,.5,-1.));}
      if(h.y>=.02&&h.y<.24&&v.x>-.38&&v.x<-.02){float k=floor((v.x+.38)/.034),bh=.13+.075*h1(k*3.7),f=fract((v.x+.38)/.034);if(h.y<.02+bh){al=mix(mix(vec3(.30,.09,.05),vec3(.10,.16,.13),h1(k)),vec3(.34,.25,.13),step(.6,h1(k+9.)))*(.35+.75*sin(f*3.14));al+=vec3(.55,.36,.12)*step(abs(abs(h.y-.02-bh*.5)-bh*.33),.0035)*sin(f*3.14);}else al*=.45;}
      {vec2 w=v-vec2(.17,.145);float d=length(w);if(d<.095){al=vec3(.34,.22,.08)*(.5+.8*ss(-.09,.09,w.y));if(d<.078){al=vec3(.78,.70,.54)*(.8+.3*g1);float an=atan(w.x,w.y);al*=1.-.8*step(.062,d)*step(abs(fract(an/6.2832*12.+.5)-.5),.05);vec2 ha=rot(.9)*w,hb=rot(-2.2)*w;al*=1.-.85*max(step(abs(ha.x),.0028)*step(0.,ha.y)*step(ha.y,.058),step(abs(hb.x),.0038)*step(0.,hb.y)*step(hb.y,.040));}}}
      {vec2 w=(v-vec2(0.,.62))/vec2(.20,.26);float d=length(w);if(d<1.){al=vec3(.44,.29,.10)*(.45+.8*pow(.5+.5*sin(d*46.),2.))*(.7+.5*w.y);if(d<.84){al=vec3(.050,.034,.026)*(1.+g1);float hd=length((w-vec2(.02,.16))*vec2(1.25,1.))-.26,sh=length((w-vec2(0.,-.75))*vec2(.85,1.))-.56;float lt=ss(-.3,.25,w.x+.12*n2(w*9.));al=mix(al,vec3(.40,.25,.16)*(.15+.85*lt)*(.8+.4*n2(w*14.)),ss(.03,-.05,hd));al=mix(al,vec3(.045,.035,.040),ss(.03,-.03,sh));al=mix(al,vec3(.62,.58,.50)*(.3+.7*lt),ss(.02,-.02,length((w-vec2(.01,-.22))*vec2(.85,2.6))-.17));}}}}
    else if(t==tf){float b=floor(P.x/.17),u=fract(P.x/.17);al=vec3(.30,.17,.09)*(.55+.8*fbm2(vec2(P.x*20.+b*5.,P.z*2.+b)))*(.7+.6*h1(b+floor((P.z+h1(b)*2.)/1.1)*7.))*ss(0.,.03,u)*ss(1.,.97,u);pr=gr;}
    else if(t==tc){float b=abs(fract(P.x/.62+.25)-.5)*.62;al=mix(vec3(.30,.25,.20)*(.6+.5*g1),vec3(.14,.08,.045)*(.5+.9*n2(vec2(P.x*50.,P.z*4.))),ss(.082,.076,b));al*=.45+.55*ss(.076,.11,b)+.5*step(b,.076);}
    else{float X=N.z<-.5?P.x:P.z;al=vec3(.47,.38,.29)*(.55+.7*g1)*(.94+.10*g2);float be=min(abs(abs(P.x-.72)-.36),abs(P.y+.02+.02*n2(P.xx*3.)));if(N.z>-.5)be=abs(fract(P.z/.8)-.5)*.8;al=mix(al,vec3(.17,.095,.05)*(.5+.9*n2(vec2(P.x*60.,P.y*5.))),ss(.045,.040,be));al*=mix(1.,.55,ss(.062,.045,be)*ss(.040,.045,be));
      if(P.y<-.70)al*=.55;
      if(N.z<-.5){vec2 w=P.xy-vec2(.72,.30);vec2 a=abs(w);float fr=max(a.x-.255,a.y-.44);if(fr<.045){al=vec3(.22,.13,.07)*(.6+.7*n2(vec2(P.x*9.,P.y*70.)));N=normalize(vec3(sign(w.x)*.5*step(a.y-.44,a.x-.255),0.,-1.));if(w.y<-.44){al*=1.5;}}
        if(fr<.0){float o=pane(w);vec2 y=w+rd.xy*.9;// roofs, and the snow that has kept him in
          vec2 M=vec2(.33,.47)+lie*away*.13*vec2(sin(floor(uT*.35)*7.),cos(floor(uT*.35)*5.));vec3 sk=mix(vec3(.16,.24,.40),vec3(.020,.035,.10),ss(-.2,.75,y.y))*(.7+.7*fbm2(y*vec2(2.,4.)+uT*.02));vec2 g=y*60.;sk+=moon*step(.93,h2(floor(g)))*.006/(dot(fract(g)-.5,fract(g)-.5)+.012)*ss(.0,.3,y.y);sk*=sky;
          {vec4 lu=lune(y-M,.090);float d=length(y-M);sk=mix(sk,lu.rgb*1.25,lu.a*mo);sk+=moon*mo*(.0040/(d*d+.012)*.5)*(1.-lu.a);}
          for(int j=2;j>=0;j--){float f=float(j),x=y.x*(3.4+f)+f*3.7,i=floor(x),u=abs(fract(x)-.5),ho=-.32+.11*f+.10*h1(i+f*7.)+(.5-u)*.26*(.6+.8*h1(i*3.));float d=ho-y.y;if(d>0.){vec3 k=mix(vec3(.030,.040,.075),vec3(.10,.15,.26),f/2.);k=mix(k,vec3(.26,.34,.54)*(.55+.2*f)*(.7+.5*n2(y*40.)),ss(.115,.020,d)*.9);vec2 wq=vec2(fract(x)-.5,d-.17);k+=vec3(1.,.62,.24)*step(abs(wq.x-.1),.05)*step(abs(wq.y),.022)*step(.45,h1(i+f*3.+2.))*.9;sk=mix(sk,k,sky);}}
          for(int j=0;j<3;j++){float f=float(j);vec2 q=y*(9.+7.*f)+vec2(.5*sin(uT*.4+f+y.y*3.),uT*(.9+.4*f)),i=floor(q);q=fract(q)-.5-.35*(vec2(h2(i),h2(i+9.))-.5);sk+=vec3(.8,.88,1.)*ss(.10,.02,length(q))*step(.45,h2(i+f*5.))*.55*sky;}
          em=sk*o*1.15+vec3(1.,.55,.22)*.03*o*old;al*=1.-o;al*=.4;pr=max(old,.0);}}}
    // three lights: the fire, the candles, the moon
    vec3 v=FI-P;v.z-=.18;float d2=dot(v,v),nl=max(dot(N,v)/sqrt(d2),0.);vec3 lg=fire*(nl*.55+.10)/(d2+.10)*1.05;vec3 lc=TB+vec3(-.05,.22,0.)-P;float dc=dot(lc,lc);lg+=wax*(max(dot(N,lc)/sqrt(dc),0.)*.42+.05)/(dc+.16)*.95;
    if(t==tf){vec3 dl=normalize(vec3(.30,.62,.80));vec2 w=(P+dl*((2.2-P.z)/dl.z)).xy-vec2(.72,.30);lg+=vec3(.42,.60,1.)*pane(w)*1.7*mo;vec2 sh=(P.xz-TB.xz)/vec2(.48,.28);lg*=1.-.55*exp(-dot(sh,sh)*1.2)*two;vec3 rf=reflect(rd,N);lg+=fire*pow(max(dot(rf,normalize(v)),0.),9.)*1.1/(d2+.3);}
    lg+=vec3(.05,.07,.14)*(.35+mo*.5);c=(al*lg*2.5+em*(em.x+em.y+em.z>0.?1.:0.))*pr;
    // on the table
    if(two>0.){float tm=1.1;vec3 q;float d=1.;for(int i=0;i<44;i++){q=ro+rd*tm;d=things(q);if(d<.0009||tm>1.95)break;tm+=d*.9;}if(d<.0015&&tm<t){things(q);float m=mt;vec3 g=vec3(0.);for(int i=0;i<4;i++){vec3 k=.5773*(2.*vec3(float(((i+3)>>1)&1),float((i>>1)&1),float(i&1))-1.);g+=k*things(q+k*.0012);}vec3 n_=normalize(g),a=m<1.5?vec3(.27,.15,.08)*(.5+.9*n2(vec2(q.x*7.,q.z*70.))):m<2.5?vec3(.86,.76,.58):vec3(.80,.72,.56);
        if(m>2.5){vec3 b=q-TB-vec3(.245,.010,.045);b.xz*=rot(.35);float ln=step(.45,fract(b.z*62.))*step(.25,n2(vec2(b.x*160.,floor(b.z*62.)*3.)))*step(.012,abs(b.x))*step(abs(b.x),.112)*step(abs(b.z),.068);a*=1.-.7*ln*step(.5,n_.y);}
        vec3 L=vec3(0.);for(int i=0;i<5;i++){vec3 u=can(i)+vec3(0.,.035,0.)-q;float dd=dot(u,u);L+=wax*(max(dot(n_,u)/sqrt(dd),0.)*.9+.12)*.016/(dd+.0035);}vec3 fv=FI-q;L+=fire*(max(dot(n_,normalize(fv)),0.)*.9+.08)/(dot(fv,fv)+.2)*.9;L+=vec3(.35,.5,.9)*max(dot(n_,normalize(vec3(.4,.5,.8))),0.)*.30*mo;vec3 k=a*L*1.3;if(m>1.5&&m<2.5)for(int i=0;i<5;i++){vec3 o=can(i)-q;k+=vec3(1.,.45,.14)*exp(-abs(o.y)*26.)*step(length(o.xz),.03)*.9*two;}c=mix(c,k,two);t=tm;}
      for(int i=0;i<5;i++){vec3 k=can(i)+vec3(0.,.012,0.);vec3 z=k-ro;vec2 v=(rd.xy/rd.z-z.xy/z.z)*z.z;v.x+=.006*sin(uT*3.1+float(i)*2.)*ss(0.,.05,v.y)+.003*sin(uT*11.+float(i));float y=v.y/.052,w=.0095*sqrt(max(y*(1.-y),0.))*(1.7-y);float f=ss(.0025,-.0025,abs(v.x)-w)*step(0.,y)*step(y,1.);c+=(mix(vec3(.35,.45,1.)*.5,mix(vec3(1.,.62,.20),vec3(1.,.95,.75),ss(.8,.3,y)),ss(.02,.28,y))*f*2.4+vec3(1.,.55,.20)*(.00016/(dot(v-vec2(0.,.022),v-vec2(0.,.022))+.0006)))*two;}}
    // smoke-thin air with the fire in it
    vec2 fs=FI.xy/FI.z-rd.xy/rd.z;c+=fire*.030/(dot(fs,fs)+.05)*.35;}
  // one's own eye socket, which is always in the picture and never seen
  {float o=uMore[1].y;vec2 E=UP?vec2(.50,.40):vec2(.62,.47),q=(uv-C)/E;q.y-=.06*sin(uT*.23);float a=atan(q.y,q.x);vec2 ca=vec2(cos(a),sin(a));float bl=pow(max(sin(uT*.41),0.),60.)*.5;float rr=length(q*vec2(1.,1.+bl*(q.y>0.?1.:.4)))+.025*n2(ca*3.);float d=rr-1.;float po=pres(o,q),in_=ss(-.05,.09,d);
    float sk=fbm2(ca*6.+rr*2.),por=n2(ca*70.+rr*40.);vec3 w=vec3(.34,.115,.055)*(.30+.7*ss(.6,-.8,sin(a)+.3*cos(a)))*(.55+.6*sk+.25*por)*exp(-max(d,0.)*2.6);w+=vec3(1.,.24,.08)*exp(-abs(d-.03)*17.)*(.22+.25*ss(.2,-.9,sin(a)));
    if(q.y>0.){float k=a*21.,ha=fract(k+.35*sin(k)*0.+d*2.4*ca.x)-.5,i=floor(k),ln=ss(.32,.05,abs(ha)*(1.+.3*h1(i)))*ss(-.20-.10*h1(i),-.02,d)*ss(.12,.0,d);c*=1.-.62*ln*po*ss(.0,.35,q.y);}
    c=mix(c,w,in_*po);c*=mix(.10+.9*step(.62,h2(floor(uv*260.)+floor(uT*6.)))*exp(-r*2.),1.,ss(0.,.6,o));}
  // whoever is doing the doubting
  {float left=0.;for(int i=0;i<4;i++)left+=uMore[0][i];left+=uMore[1].x+uMore[1].y;float al=1.-left/6.;al=al*al*(1.-e3)*(1.-e4);float bt=.85+.15*sin(uT*1.7);vec2 q=uv-C,u=q/r;
    float lg=log(r+.015);vec2 tw=rot(lg*.9-uT*.07)*u;float ry=fbm2(tw*2.6+vec2(lg*.9-uT*.22,0.)),fil=pow(1.-abs(ry*2.-1.),9.);c+=mix(gold,hue(.98-r*.55+ry*.3),ss(.05,.5,r))*(fil*1.5+pow(n2(u*9.+uT*.1),4.)*.8)*exp(-r*(4.6-3.4*e1))*al*(.75+1.0*e1)*bt;
    c+=gold*(.00016+.0052*al)/(r*r+.0008+.005*al)*bt*(1.-e4);float wv=r*17.-uT*1.1+1.6*ry;c+=mix(gold,hue(.55+r*.9-uT*.03),.5)*thr(abs(fract(wv)-.5),.055)*exp(-r*(4.5-3.2*e1))*al*.55;
    if(e1>0.){vec2 k=q*(1.+.8*(1.-e1));c+=klu(k*1.25,.5+.2*sin(uT*.1))*e1*ss(.04,.45,r)*.75;for(int j=0;j<3;j++){float f=float(j);vec2 g=rot(f*.7+uT*.02*(f+1.))*q*(7.+f*9.)/(1.+r*1.5);vec2 id=floor(g);float s=h2(id+f*9.);c+=mix(gold,hue(s),.6)*step(.80,s)*.0045/(dot(fract(g)-.5,fract(g)-.5)+.006)*e1*(.5+.5*sin(uT*1.2+s*40.))*ss(.08,.3,r)*.4;}}}
  // something is thinking, and there is nobody there
  if(e4>0.){vec2 q=(uv-C)*2.;vec2 w=vec2(fbm2(q+uT*.05),fbm2(q+9.-uT*.04))-.47;vec2 w2=vec2(fbm2(q+3.*w+uT*.03),fbm2(q+3.*w+4.))-.47;float h=fbm2(q*.8+w2*3.6),rg=pow(1.-abs(h*2.-1.),6.);float hole=ss(.05,.26,r+.05*w2.x);
    float pu=pow(.5+.5*sin(h*34.-uT*1.6),14.);c+=(hue(.56+h*.55+w.x*.4+uT*.01)*(ss(.25,.8,h)*.34+rg*.85+thr(abs(fract(h*13.-uT*.08)-.5),.05)*.45)+vec3(.8,.92,1.)*pu*rg*1.1)*e4*hole;c+=hue(.62)*thr(r-.17-.05*w2.x,.004)*e4*.5;}
  return vec4(c,60.);}`, {
  dust: { a: 11, firm: 1, n: 1, size: .6, gain: 5 },
  relics: ['skull'],
  // whoever has the floor: the one who doubts, or the one who lies
  cast(p, s) { const g = s.game?.doubt, tall = s.tall, asp = (s.vw || 16) / (s.vh || 9), kx = asp > 1 ? 1 / asp : 1, ky = asp > 1 ? 1 : asp; return [{ id: g?.face || 'descartes', x: .5 + (tall ? .30 : .60) * kx, y: .5 + (tall ? .07 : -.20) * ky, h: (tall ? .30 : .46) * ky, here: g?.here ?? 0, say: g?.say || 0, blink: g?.blink || 0, turn: [-.20 + s.mx * .2, .04], gain: 1, seed: 4,
    // whatever he takes away from the world he takes away from himself; and the one who lies never had much of a face
    bone: !g ? 0 : g.face === 'demon' ? .46 + .06 * Math.sin(s.t * .7) : .72 * Math.max(0, 1 - [0, 1, 2, 3, 4, 5].reduce((n, i) => n + (g.more?.[i] ?? 1), 0) / 6) * (1 - .6 * (g.k[0] || 0)) }]; },
});

/* ---- 1882. A room with no mirror in it, only three pairs of eyes. uK.xyz: how much of you each of them has made; uK.w: how far the end has gone. uWho: how it ended, who is looking, eyes shut, the door ---- */
const SEAT = (tall) => (tall ? [[-.30, .62, .40], [.30, .62, .40], [0, .82, .34]] : [[.055, .20, .50], [.655, .20, .50], [.355, .345, .33]]);
export const JURY = ['hobbes', 'reid', 'schopenhauer'];
const others = act('others', { k: [.33, .33, .33, 0], who: [0, 0, 0, 0] }, (k, w) => ({ echo: .24 + .3 * k[3], trip: .26 + .35 * k[3] + .4 * w[2] }),
  (q, t) => { const i = min(2, Math.floor(q / .2)), a = S(0, .12, q % .2), sh = S(.62, .72, q); return { k: q < .6 ? [0, 1, 2].map((j) => .15 + .2 * sin(t * .3 + j * 2) ** 2 + (j === i ? .75 * a : 0)).concat(0) : [.33, .33, .33, S(.8, .98, q)], who: [q < .6 ? 0 : 5, q < .6 ? i : -1, sh, S(.8, .98, q)] }; }, `
vec3 drape(vec2 p,float hz,vec3 lamp,float sh,vec3 k,float open){
  // cloth: folds that hang from somewhere above, and give when something behind them moves
  float y=p.y-hz,x=p.x;x+=open*sign(x)*-.16*exp(-abs(x)*5.)*1.;float wv=.10*n2(vec2(x*2.+uT*.05,y*1.2-uT*.08))+.05*sin(y*2.4+uT*.3+x*3.);float u=(x+wv*(.6+y*.4))*17.;float f=.5+.5*sin(u+1.6*n2(vec2(floor(u/6.28),2.))+.8*sin(u*.5)),dn=cos(u);
  float fine=n2(vec2(u*5.,y*14.))*.5+n2(vec2(u*13.,y*3.))*.5;float g2=.5+.5*sin(u*3.1+2.*sin(u*.7)+y*1.5);float L=(pow(f,1.7)*(.40+.60*ss(-.8,.9,dn))+pow(f,14.)*.25)*(.45+.75*g2)+.10*g2;vec3 c=mix(vec3(.10,.004,.018),vec3(.95,.07,.10),L)*(.62+.5*fine);c+=vec3(1.,.40,.26)*pow(f*g2,12.)*.8;
  c+=hue(.80+u*.012+y*.1)*thr(abs(fract(u*.65+fine*.7)-.5),.05)*.12;float lg=exp(-length((p-lamp.xy)*vec2(1.,.75))*2.1)*lamp.z;c*=.13+1.15*lg;c=mix(c,c*.35+k*dot(c,vec3(.5))*1.6,.45);return c;}
vec4 scene(vec3 ro,vec3 rd,vec2 uv){vec2 C=UP?vec2(0.,.16):vec2(.35,-.12);vec2 p=uv-C;float r=length(p)+1e-4,e=uK.w,sh=uWho.z,dr=uWho.w;vec3 W=uK.xyz*(1.-sh);vec3 c0=vec3(1.,.16,.08),c1=vec3(1.,.70,.30),c2=vec3(.26,.40,1.);vec3 mixc=(c0*W.x+c1*W.y+c2*W.z)/(W.x+W.y+W.z+.05);
  float hz=UP?-.06:-.40;float ls=.82+.10*sin(uT*.7)+.06*sin(uT*2.3);vec3 c=vec3(0);vec2 LP=C+vec2(0.,.10);
  if(uv.y>hz)c+=drape(vec2(uv.x-C.x,uv.y),hz,vec3(LP-vec2(C.x,0.),ls),sh,mixc,dr);
  else{float d0=hz-uv.y;float rp=.012*sin(length((uv-vec2(C.x,hz))*vec2(1.,3.4))*60.-uT*2.)*exp(-length((uv-vec2(C.x,hz))*vec2(1.,3.))*3.);vec2 m=vec2(uv.x-C.x+(n2(vec2(uv.x*30.,uv.y*90.))-.5)*.05*d0*6.+rp,2.*hz-uv.y+rp);c+=drape(m,hz,vec3(LP-vec2(C.x,0.),ls),sh,mixc,dr)*.55*exp(-d0*2.4);
    float z=.22/(d0+.05),x=(uv.x-C.x)*z*3.4;float zz=z*3.2,tl=abs(fract(zz+abs(fract(x*.5)-.5)*2.)-.5);c+=mix(vec3(1.,.55,.34),mixc,.6)*(thr(tl-.25,.020+.010*z)*.38)*exp(-abs(uv.x-C.x)*1.4)*exp(-d0*.6)*(1.-sh*.6);
    c+=mixc*exp(-length(vec2(uv.x-C.x,(d0-.02)*3.4))*7.)*.8*(1.-sh);}
  c*=1.-.75*sh;c+=vec3(1.,.42,.26)*thr(uv.y-hz,.002)*.30*(1.-sh);
  // the lamp over the middle of the room, and smoke in it
  {float y=UP?1.02-uv.y:.56-uv.y,w=abs(uv.x-C.x)/(.05+y*.30);float co=ss(1.1,.1,w)*ss(0.,.2,y);float sm=fbm2(vec2((uv.x-C.x)*5.,uv.y*3.-uT*.10)+.6*n2(uv*6.+uT*.1));c+=mix(vec3(1.,.62,.38),mixc,.55)*co*sm*sm*.62*(1.-sh)*exp(-y*.9);}
  // what each of them sends across the room
  vec2 st[3];st[0]=UP?vec2(-.30,.62):vec2(.055,.20);st[1]=UP?vec2(.30,.62):vec2(.655,.20);st[2]=UP?vec2(0.,.80):vec2(.355,.345);
  for(int i=0;i<3;i++){vec2 s=st[i]+vec2(0.,.03)-C;float w=W[i];w*=w>.9?1.:.45;vec2 to=vec2(0.,UP?.07:.02);vec2 d=normalize(to-s),q=p-s;float al=dot(q,d),ac=dot(q,vec2(-d.y,d.x)),L=length(to-s),h=al/L;float wd=mix(.012,.12,sat(h));vec3 k=i==0?c0:i==1?c1:c2;float in_=exp(-ac*ac/(wd*wd)*1.6)*ss(.02,.22,h)*ss(1.5,.75,h);
    float sm=fbm2(vec2(h*5.-uT*.55,ac/wd*1.4)+float(i)*7.),fr=pow(.5+.5*sin(ac/wd*9.+3.*sm),5.);c+=k*in_*w*(sm*sm*1.15+fr*.42+.06);}
  // light that belongs to the outline, whoever drew it
  {float bo=length(p*vec2(1.5,.80)-vec2(0.,.0));c+=mixc*(.020/(bo*bo+.060))*.30*(W.x+W.y+W.z)*.6*(1.-dr);}
  // nobody is looking. It turns out there was weather in here all along
  if(sh>0.){float lr=log(r+.05);vec2 u=rot(lr*1.3-uT*.10)*(p/r);vec2 q=u*1.7+vec2(lr*1.2-uT*.10,3.);vec2 w=vec2(fbm2(q+uT*.05),fbm2(q+5.));float h=fbm2(q+2.4*w);float rg=pow(1.-abs(h*2.-1.),6.);c+=(hue(.52+h*.7+lr*.12+uT*.02)*(ss(.28,.8,h)*.42+rg*.95)+vec3(.8,.9,1.)*pow(rg,5.)*.5)*sh*ss(.0,.10,r)*exp(-r*.7)*(1.-.35*dr);}
  // the cloth parts, and there is a way out
  if(dr>0.){vec2 q=uv-vec2(C.x,hz+(UP?.20:.27));float hh=UP?.20:.27;float wd=(.030+.050*dr)*(1.-.28*q.y/hh)+.008*sin(q.y*16.+uT*.8);float b=max(abs(q.x)-wd*dr,abs(q.y)-hh);float a=atan(p.y,p.x);float ry=pow(n2(vec2(cos(a),sin(a))*6.+uT*.07),3.)+.5*pow(n2(vec2(cos(a),sin(a))*17.-uT*.05),4.);
    float in_=ss(.012,-.012,b);vec3 day=mix(vec3(1.,.80,.50),vec3(1.,.97,.92),ss(.0,.8,1.-abs(q.x)/wd))*(1.1+.5*fbm2(q*vec2(9.,5.)+vec2(0.,-uT*.25)));c=mix(c,day*1.35,in_*dr);c+=vec3(1.,.74,.44)*dr*(exp(-max(b,0.)*13.)*.62+ry*exp(-r*1.9)*1.5+.0022/(b*b+.006)*.4);float fl=hz-uv.y;if(fl>0.)c+=vec3(1.,.80,.52)*exp(-pow((uv.x-C.x)/(.05+fl*.55),2.))*exp(-fl*3.)*dr*(.7+.5*n2(vec2(uv.x*40.,uv.y*120.)));}
  // one of them has won
  if(e>0.&&uWho.x<3.5){float lg=log(r+.02);vec2 u=rot(lg*.8+uT*.05)*(p/r);float f=fbm2(u*2.4+vec2(lg*1.6+uT*.25,0.)),rg=pow(1.-abs(f*2.-1.),8.);c+=(mixc*(rg*1.5+ss(.4,.8,f)*.28)+mix(mixc,vec3(1.),.4)*thr(abs(fract(lg*4.+uT*.4+f*1.4)-.5),.05)*.6)*e*ss(.10,.34,r)*exp(-r*.8);}
  return vec4(c,60.);}`, {
  folk: ['rope'], dust: { a: 12, firm: 1, n: 1, size: .6, gain: 5 },
  cast(p, s) { const g = s.game?.others, tall = s.tall, asp = (s.vw || 16) / (s.vh || 9), kx = asp > 1 ? 1 / asp : 1, ky = asp > 1 ? 1 : asp, sh = g?.who[2] || 0, up = g?.who[1] ?? -1, C = tall ? [0, .2] : [.355, -.1]; return SEAT(tall).map(([x, y, z], i) => ({ id: JURY[i], x: .5 + x * kx, y: .5 + y * ky, h: z * ky * (up === i ? 1.08 : 1), here: 1 - .55 * sh * (g?.who[3] || 0), say: up === i ? g?.say || 0 : 0, blink: Math.max(sh, up === i ? g?.blink || 0 : Math.max(0, sin(s.t * .9 + i * 2.3) - .985) * 60), turn: [(C[0] - x) * 1.5, (C[1] - y) * .45], gain: up === i || up < 0 ? .95 : .66, seed: i * 5 + 2 })); },
});

// a real one, from a drawer in Washington: one wing and the body
const scales = async (gl) => { const i = new Image(); i.src = 'img/b/xuthus.webp'; await i.decode(); const t = gl.createTexture(), e = gl.CLAMP_TO_EDGE; gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, i); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, e], [gl.TEXTURE_WRAP_T, e]]) gl.texParameteri(gl.TEXTURE_2D, k, v); gl.generateMipmap(gl.TEXTURE_2D); return { uFly: t }; };
/* ---- 1885. Somebody asleep the size of a mountain range, and a butterfly. uK: the beat of its wings, how far the two have changed places, how far the end has gone, light gathered. uHand: the butterfly.
   uWho: you (a ring), how it ended, which way it leans. uMore: five flowers: where, how open, which ---- */
const dream = act('dream', { k: [0, 0, 0, 0], who: [.02, .14, 0, 0], hand: [.02, .14], more: more() }, (k, w) => ({ echo: .26 + (w[2] === 4 ? .34 * (1 - k[2]) : .34) * k[1] - (w[2] === 4 ? .16 : -.2) * k[2], trip: .26 + .55 * k[1] + .3 * k[2] }),
  (q, t) => ({ k: [t * 5, S(.25, .6, q), 0, S(0, .5, q)], who: [9, 9, 0, 0], hand: [9, 9], more: more() }), `
uniform sampler2D uFly;
// someone asleep on their back, seen from the side: brow, nose, chin, chest, folded hands, a raised knee, toes
float ridge(float x){float u=(UP?.27:.60)-x;u/=(UP?1.28:1.9);if(u<=0.||u>=1.)return -.3;const vec2 P[30]=vec2[30](vec2(0.,-.12),vec2(.005,.055),vec2(.017,.115),vec2(.038,.160),vec2(.066,.190),vec2(.084,.196),vec2(.094,.186),vec2(.104,.192),vec2(.119,.222),vec2(.128,.198),vec2(.135,.204),vec2(.141,.198),vec2(.148,.203),vec2(.156,.190),vec2(.169,.202),vec2(.184,.180),vec2(.200,.142),vec2(.225,.140),vec2(.27,.192),vec2(.33,.204),vec2(.40,.184),vec2(.455,.192),vec2(.49,.216),vec2(.54,.192),vec2(.60,.196),vec2(.715,.318),vec2(.76,.262),vec2(.86,.110),vec2(.945,.150),vec2(1.,-.02));
  float h=0.;for(int i=0;i<29;i++)if(u>=P[i].x&&u<P[i+1].x){float k=(u-P[i].x)/(P[i+1].x-P[i].x);h=mix(P[i].y,P[i+1].y,mix(k,ss(0.,1.,k),.75));}return h*(UP?1.28:1.9)*.80;}
// Papilio xuthus, the swallowtail of the country he lived in; each wing is a plane that turns on the body
vec4 fly(vec2 q,float sz,float beat,float lean,vec3 back){q=rot(.38+lean)*q/sz;q.y/=.93;if(dot(q,q)>4.)return vec4(0);float fl=.42+.80*sin(beat);q.y-=.05*cos(beat);vec4 o=vec4(0);
  for(int i=0;i<2;i++){float s=i==0?-1.:1.,an=fl+s*.30;if(q.x*s<0.&&cos(an)>0.)continue;float x=abs(q.x),d=x/max(cos(an)-x*.22*sin(an),.06),z=d*sin(an);vec2 t=vec2(d,q.y*(1.-.22*z));t.y+=.05*d*d*sin(beat-1.2);if(d>1.39||abs(t.y)>.99)continue;
    vec4 k=texture(uFly,vec2(t.x/1.40*.8125,.5-.5*t.y));vec3 a=k.rgb*k.rgb;float l=dot(a,vec3(.33)),g=h2(floor(t*230.)),face=.55+.45*sin(an*1.3+1.1);
    vec3 c=a*(vec3(.20,.26,.42)+back*(.35+1.10*face))+a*a*back*1.1;c+=mix(hue(.58+.10*t.x+.12*sin(an)),vec3(.5,.7,1.),.5)*pow(g,3.)*ss(.25,.02,l)*(.10+.30*pow(face,3.))*(.4+.6*n2(t*9.));
    float e=k.a*(1.-k.a)*4.;c+=back*e*.35;o=mix(o,vec4(c,1.),k.a);}
  if(abs(q.x)<.19&&abs(q.y)<.99){vec4 k=texture(uFly,vec2(.8125+(q.x+.2)/.4*.1875,.5-.5*q.y));vec3 a=k.rgb*k.rgb;o=mix(o,vec4(a*(vec3(.25,.3,.45)+back*1.1)+back*.10*ss(.0,.08,q.x)*k.a,1.),k.a);}
  float ax=abs(q.x),ay=q.y-.36,an=thr(ax-.02-.27*pow(clamp(ay/.39,0.,1.),1.25),.007)*step(0.,ay)*step(ay,.39)+ss(.022,.008,length((vec2(ax,ay)-vec2(.285,.375))*vec2(1.3,.7)));o=mix(o,vec4(back*.40,1.),sat(an)*(1.-o.a)*.85);return o;}
// a moon that is light with weather in it, not a ball with a picture on
vec4 lune(vec2 q,float R){float d=length(q)/R;if(d>1.)return vec4(0);float z=sqrt(max(1.-d*d,0.));vec3 n=vec3(q/R,z),m=n;m.xz*=rot(uT*.04);float a=fbm(m*1.3+3.),b=fbm(m*2.6+a*1.6+vec3(0,uT*.015,0));float l=ss(-.55,1.,dot(n,normalize(vec3(-.55,.42,.55))));
  // a million grains, crowded where the light falls
  float g=h2(floor(q*1500.)+floor(uT*3.)*0.),sea=ss(.38,.58,b);vec3 k=mix(mix(hue(.03),vec3(.55,.68,1.),.55),vec3(1.,.94,.84),l);
  vec3 c=k*(.05+l*l*(1.15-.42*sea))*(.45+1.1*step(1.-.78*l-.10,g)*(.4+.6*g))+k*thr(abs(fract(b*7.)-.5),.045)*.16*l;c+=mix(vec3(.45,.60,1.),k,l)*pow(1.-z,2.6)*(.45+1.2*l);return vec4(c,ss(1.,.93,d)*.96);}
// his night, and its morning: the same sky, dreamt from the other side
vec3 dusky(vec2 P,float S1){float y=P.y;vec3 n=mix(vec3(.050,.17,.23),vec3(.010,.022,.070),ss(-.15,.42,y)),m=mix(vec3(.95,.46,.24),vec3(.22,.10,.30),ss(-.15,.50,y));vec2 q=P*vec2(1.6,3.4)+vec2(uT*.012,0.);float w=fbm2(q*.8+3.),f=fbm2(q+1.8*w),g=ss(.38,.80,f);vec3 c=mix(n,m*.75,S1);c+=mix(vec3(.10,.22,.30),vec3(.60,.28,.16),S1)*g*(.35+.65*f)*.75;
  vec2 u=P*30.;vec2 id=floor(u);float s=h2(id);c+=vec3(.85,.92,1.)*step(.90,s)*.0022/(dot(fract(u)-.5,fract(u)-.5)+.004)*(.5+.5*sin(uT*1.1+s*60.))*.45*(1.-S1)*ss(.0,.2,y)*(1.-g);return c;}
// flowers without number, small, asleep; each is a few petals of light on a stem that isn't there
vec3 meadow(vec2 P,float top,float S1,float lit){vec3 c=vec3(0);for(int j=0;j<5;j++){float f=float(j),dp=.020+.055*f+.030*f*f*.5,sc=54./(1.+f*1.1);vec2 q=vec2(P.x,top-P.y);float row=(q.y-dp)*sc;if(abs(row)>1.6)continue;float x=P.x*sc*.72+f*17.3+.25*sin(uT*.6+P.x*5.+f*2.),id=floor(x);
    for(int k=-1;k<2;k++){float i=id+float(k),h=h1(i*1.7+f*31.);vec2 u=vec2(x-i-.5-(h-.5)*.7,row+(h1(i+f*9.)-.5)*1.1);u.x+=.10*sin(uT*(.7+h)+i);float r=length(u*vec2(1.,1.35)),a=atan(u.y,u.x),pe=.30+.10*cos(a*5.+h*9.+uT*.2);float ve=.78+.22*cos(a*5.+h*9.+uT*.2);float n=.030*ve/(r*r*1.6+.030)*ss(.62,.05,r)*.9+.006/(r*r+.007);c+=mix(hue(h*.35+.60+S1*.3),vec3(1.,.80,.50),.25+.5*lit*h)*n*(.30+.24*f)*(.35+.65*h+.8*lit)*exp(-r*1.4);}}return c;}
vec4 scene(vec3 ro,vec3 rd,vec2 uv){vec2 C=UP?vec2(0.,.24):vec2(.24,.0);float s=uK.y,e=uK.z,n=uWho.z,e1=e*step(abs(n-1.),.5),e2=e*step(abs(n-2.),.5),e3=e*step(abs(n-3.),.5),e4=e*step(abs(n-4.),.5);vec2 p=uv-C;float r=length(p)+1e-4;
  // the two change places by turning the plane inside out: what was far is in the middle
  float S1=mix(s,ss(-.06,.06,p.x+.03*sin(p.y*9.+uT*.4)),e3)*(1.-e1);vec2 P=mix(p,p*.105/(r*r+.004),S1);P=rot(S1*.5*sin(uT*.11))*P;float R=length(P);vec3 moon=vec3(.78,.86,1.),gold=vec3(1.,.76,.42),c=dusky(P,S1);float lk=exp(-S1*max(R-1.2,0.)*.6);c*=lk;
  vec2 M=UP?vec2(.09,.21):vec2(.20,.235);{vec2 q=P-M;float R0=UP?.105:.135,d=length(q);vec4 lu=lune(q,R0);float in_=lu.a;c=mix(c,lu.rgb,in_*(1.-ss(.0,.35,S1)));c+=mix(moon,gold,S1)*(1.-in_)*(.0030/(d*d+.012)*.4+exp(-(d-R0)*9.)*.20);
    c+=mix(moon,gold,S1)*exp(-pow((d-R0*1.75-.004*n2(q*9.))/.012,2.))*.07;}
  // ink on wet silk: every range is darkest along its top and runs out into mist. The nearest one breathes, because it is somebody
  for(int j=5;j>=0;j--){float f=float(j),x=P.x*(1.+.10*f)+f*1.37,yb;if(j==0){yb=-.33+ridge(P.x)+.007*sin(uT*.8)*exp(-pow((P.x-.10)/.16,2.));yb+=.0030*n2(vec2(x*140.,1.))+.0025*n2(vec2(x*37.,4.));}else{float pk=n2(vec2(x*(3.4-.25*f),f*7.)),q2=n2(vec2(x*9.,f*3.));yb=-.195+.034*f+(.17+.018*f)*pow(pk,1.6)+.045*q2*pk+.010*n2(vec2(x*31.,f))+.004*n2(vec2(x*110.,f+2.));}
    float d=yb-P.y;if(d>0.){float far=f/5.;vec2 q=vec2(x*17.+d*13.*(n2(vec2(x*5.,f))-.5),d*8.+f);float st=fbm2(q),cu=pow(1.-abs(st*2.-1.),3.),wash=fbm2(vec2(x*3.,d*4.+f*5.)),dens=j==0?1.:exp(-d*(9.-1.0*f))*(.80+.35*wash);
      vec3 ink=mix(mix(vec3(.006,.012,.022),vec3(.050,.020,.030),S1),mix(vec3(.045,.13,.19),vec3(.72,.34,.26),S1),far*.62),mist=mix(mix(vec3(.13,.27,.34),vec3(.075,.17,.24),far),mix(vec3(1.,.55,.32),vec3(.75,.36,.30),far),S1)*(.72+.6*fbm2(vec2(x*2.-uT*.04*(1.+.4*f),d*9.-f)));
      vec3 lit=mix(moon,gold,S1);float side=n2(vec2(x*24.,d*15.+f))-n2(vec2(x*24.+.5,d*15.+f));vec3 b=mix(mist,ink+lit*(cu*.055+max(side,0.)*.26*exp(-d*7.))*(1.-.6*far),sat(dens));if(j==0){b=ink+lit*(max(side,0.)*.20+cu*.05)*exp(-d*9.)*(.4+.6*wash);b=mix(b,mist*.75,ss(-.13,-.27,P.y)*(.30+.5*wash));}c=b;}
    c+=mix(moon,gold,S1)*(thr(d,.0012)*(j==0?1.1:.20)*(.4+.8*n2(vec2(x*23.,f)))+exp(-max(-d,0.)*60.)*step(d,0.)*(j==0?.05:.02));}
  c+=meadow(P,-.215,S1,uK.w)*(1.-.75*S1)*.55;
  // when it wakes the mountain opens an eye
  {vec2 E=UP?vec2(.148,-.147):vec2(.419,-.058),q=(P-E)/vec2(.018,.006);float o=e1,y=abs(q.y)-o*(1.-q.x*q.x),in_=ss(.08,-.10,y)*step(abs(q.x),1.);c=mix(c,gold*(exp(-dot(q*vec2(2.2,.9),q*vec2(2.2,.9)))*1.5+pow(n2(vec2(q.x*9.,q.y*3.)),2.)*.5),in_*o);
    if(e1>0.){vec2 v=P-E;float d=length(v)+1e-4;float ry=pow(n2(v/d*7.+uT*.06),3.);c+=gold*e1*(.0042/(d*d+.010)+ry*exp(-d*1.3)*1.35+thr(abs(fract(d*6.-uT*.25+.6*n2(v*4.))-.5),.05)*exp(-d*1.5)*.45);}}
  // five that can be opened
  for(int i=0;i<5;i++){vec4 m=uMore[i];if(m.w<=0.)continue;vec2 q=uv-m.xy;float d=length(q);if(d>.36)continue;float a=atan(q.y,q.x),o=m.z,f0=float(i);for(int j=0;j<6;j++){float f=float(j),op=ss(f*.12,f*.12+.42,o);vec2 v=rot(f*.63+f0+uT*.05*(1.-.4*f))*q;float an=atan(v.y,v.x),N=5.+mod(f0,2.),pt=abs(fract(an/6.28318*N)-.5)*2.;float L=(.020+.021*f)*(.42+.58*op)*(1.+.05*sin(uT*.7+f+f0));float ed=L*(.40+.60*pow(1.-pt*pt,.62));float g=(ed-d);float in_=ss(-.001,.004,g);
      vec3 k=mix(hue(m.w+f*.055+.04*sin(an*3.)),vec3(1.,.90,.76),.10+.32*(1.-d/L));float ve=pow(.5+.5*cos(an*N*9.+3.*n2(vec2(d*60.,f))),4.),gn=h2(floor(v*1400.)+f*7.);float u=d/L;vec3 k2=mix(k,vec3(1.,.72,.40),ss(.55,.0,u));c=mix(c,c*.55+k2*(.05+.75*ve*u*u+.50*ss(.8,.0,u))*(.35+.9*o),in_*(.30+.40*o)*exp(-f*.12));c+=k2*step(.62,gn)*in_*(.18+1.1*pow(u,5.))*(.30+.70*o)*(1.-.10*f)*.75;c+=k2*step(.80,gn)*exp(-abs(g)*160.)*(1.-in_)*.35*o;}
    c+=mix(moon*.5,vec3(1.,.82,.50),o)*(.00008+.00042*o)/(d*d+.0007);float po=pow(n2(q/max(d,.001)*9.+f0*3.+uT*.12),4.);c+=vec3(1.,.80,.52)*po*exp(-d*11.)*o*.45;}
  // a thread between what moves and what thinks it is moving
  if(uWho.x<4.){vec2 A=uWho.xy,B=uHand,b=B-A,q=uv-A;float h=sat(dot(q,b)/(dot(b,b)+1e-5)),d=length(q-b*h-vec2(-b.y,b.x)*.22*sin(h*PI)*sin(uT*.7));vec3 k=mix(moon,gold,s);c+=k*(thr(d,.0009)*.8+exp(-d*90.)*.10)*(.40+1.1*exp(-pow((h-fract(uT*.6)*(1.-2.*step(.5,s))-step(.5,s))*7.,2.)));float g=length(q);c+=k*(thr(g-.016,.0013)+thr(g-.024-.003*sin(uT*2.),.0009)*.5+.00009/(g*g+.0001));}
  if(uHand.x<4.){vec2 q=uv-uHand;float d=dot(q,q);c=mix(c,c*.35,exp(-d*42.)*.75*(1.-e2));c+=mix(hue(.68),gold,uK.w)*(.0022+.002*uK.w)/(d+.018)*(1.-e2);}
  vec3 bk=mix(vec3(.80,.95,1.25),vec3(1.5,.95,.55),S1);
  // one, or in the last answer ten; a single loop, so that the wing is only built once
  for(int i=e4>0.?0:9;i<10;i++){float f=float(i),o=f*2.4+uT*(.10+.10*h1(f+4.)),R=.16+.62*h1(f+9.);bool me=i==9;if(me&&uHand.x>4.)break;vec2 w0=me?mix(uHand,C,e2):vec2(UP?0.:.16,UP?.18:.02)+vec2(cos(o)*R*(UP?.6:1.15),sin(o*1.3+f)*R*.62);float z=me?(UP?.105:.155)*(1.+.2*s)+1.5*e2*e2:(.030+.045*h1(f+2.))*(UP?.8:1.);
    vec4 w=fly(uv-w0,z,me?mix(uK.x,.3*sin(uT*.6),e2):uK.x*(.6+.5*h1(f+7.))+f,me?uWho.w*.4*(1.-e2):sin(o)*.6,bk);if(me&&e2>0.){vec2 sc=(uv-C)*vec2(110.,72.);sc.y+=.5*mod(floor(sc.x),2.);vec2 id=floor(sc),q=fract(sc)-.5;float sd=length(q*vec2(1.,.8)-vec2(0.,.18));w.rgb*=mix(1.,(.55+.8*ss(.55,.10,sd)*(.45+.8*h2(id))),ss(.2,.8,e2));}w.rgb*=1.-.80*(me?e2:0.)*(UP?ss(.02,-.22,uv.y):ss(.12,-.30,uv.x)*ss(.16,-.02,uv.y));c=mix(c,w.rgb,w.a*(me?1.:e4));}
  return vec4(c,60.);}`, {
  load: scales, folk: ['walk'], dust: { a: 13, firm: 1, n: 1, size: .6, gain: 5 },
});

/* ---- 1888. A slope, a stone, and a light that pushes. uK: how high, how hard it is, how far the end has gone, how far the stone has turned. uWho: how it ended, how often it has fallen, falling now ---- */
const stone = act('stone', { k: [.0, 0, 0, 0], who: [0, 0, 0, 0] }, (k) => ({ echo: .24 + .3 * k[2], trip: .24 + .25 * k[1] + .35 * k[2] }),
  (q, t, tall) => { const c = q < .45 ? 0 : q < .72 ? 1 : 4, h = q < .45 ? q / .45 : c === 1 ? .2 : .75, e = q < .45 ? 0 : q < .72 ? S(.47, .70, q) : S(.74, .97, q); return { k: [h, q < .45 ? .3 + .4 * h : 0, e, h * (tall ? 4.25 : 3.8)], who: [c, q < .45 ? 1 : 3, 0, 0], here: 0 }; }, `
vec2 way(float h){vec2 a=UP?vec2(-.11,.20):vec2(.26,-.24),b=UP?vec2(.23,.44):vec2(.67,.07);return vec2(mix(a.x,b.x,h),mix(a.y,b.y,h*(.86+.14*max(h,0.))));}
float peak(float x,float f){float a=1.-abs(n2(vec2(x*1.15+f*3.7,7.+f))*2.-1.),b=1.-abs(n2(vec2(x*2.7,3.+f))*2.-1.),c=1.-abs(n2(vec2(x*6.3,11.+f))*2.-1.);return a*a*.62+b*b*a*.34+c*c*b*.15+n2(vec2(x*31.,f))*.03;}
float hill(float x){vec2 a=UP?vec2(-.11,.20):vec2(.26,-.24),b=UP?vec2(.23,.44):vec2(.67,.07);float h=(x-a.x)/(b.x-a.x);float y=mix(a.y,b.y,h*(.86+.14*max(h,0.)));if(h<-.75)y+=(b.y-a.y)*(-.75-h)*.62;float o=x-b.x;if(o>0.)y=b.y-o*o*9.-o*.6;return y+.003*sin(x*41.)+.005*(n2(vec2(x*14.,2.))-.5);}
vec4 scene(vec3 ro,vec3 rd,vec2 uv){float R=UP?.098:.140,h=uK.x,e=uK.z,n=uWho.x,e1=e*step(abs(n-1.),.5),e2=e*step(abs(n-2.),.5),e3=e*step(abs(n-3.),.5),e4=e*step(abs(n-4.),.5);vec2 p=uv+uM*.008;vec2 b=way(1.),tn=normalize(way(h+.02)-way(h-.02)),nr=vec2(-tn.y,tn.x),P=way(h)+nr*R*.96;
  vec2 O=UP?vec2(0.,.22):vec2(.30,.0);P=mix(P,O+.24*vec2(cos(-uT*.5),sin(-uT*.5)),e3);P+=e4*vec2(-.10,-.85)*e4;P=mix(P,O,e1);float R1=R*(1.+e1*.9);
  vec3 moon=vec3(.70,.80,1.),gold=vec3(1.,.72,.36),c=vec3(0);float d=p.y-hill(p.x),day=max(e1,e4*.5);
  // a sky that has been going round the same point for a very long time
  {vec2 q=p-b-vec2(-.01,.07);float r=length(q)+1e-4,lr=log(r+.02);vec2 u=q/r;vec2 v=rot(lr*1.55+uT*.045)*u;vec2 g=v*1.9+vec2(lr*1.1+uT*.03,2.);vec2 w=vec2(fbm2(g+uT*.02),fbm2(g+4.));float f=fbm2(g+1.9*w),rg=pow(1.-abs(f*2.-1.),6.);vec3 k=mix(hue(.56+w.x*.40+lr*.07),mix(gold,hue(.02+f*.10),.4),sat(day+exp(-r*4.5)*.8));
    c+=k*(ss(.30,.82,f)*.34+rg*.62)*(.45+.9*exp(-r*1.5));for(int j=0;j<2;j++){float s=float(j);vec2 t=rot(uT*(.030+.016*s))*u;float ds=pow(n2(t*(34.+s*36.)*(.4+r)+floor(r*(46.+s*30.))*3.7),13.);c+=mix(moon,k,.35)*ds*thr(abs(fract(r*(46.+s*30.))-.5),.11)*5.*(1.-day*.5)*ss(.05,.25,r);}
    c+=mix(vec3(1.,.46,.24),gold,day)*(.010/(r*r+.020))*.55;float ry=pow(n2(u*6.+uT*.03),3.);c+=gold*ry*exp(-r*2.6)*(.45+.5*day);}
  // further mountains, each in its own weather, and somebody else's stones
  for(int j=3;j>=0;j--){float f=float(j),x=p.x*(1.2+f*.45)+f*.41+uM.x*.02*f,y=(UP?.02:-.30)+.060*f+(.36-.060*f)*peak(x,f),dd=y-p.y;float ic=floor(x*1.2);
    if(dd>0.){float sl=n2(vec2(x*16.,dd*9.))-n2(vec2(x*16.+.4,dd*9.));vec3 k=mix(hue(.62+f*.04),gold,day*.45);float ms=fbm2(vec2(x*2.4-uT*.05*(1.+f*.4),dd*5.+f*3.));vec3 q=k*(.05+.22*sat(sl*2.+.1)+thr(abs(fract(dd*34.+1.6*n2(vec2(x*7.,dd*9.)))-.5),.06)*.26)*exp(-dd*4.5);q+=mix(hue(.70),vec3(1.,.50,.30),.35+.4*day)*ms*ms*ss(.02,.22,dd)*.78;c=q;}
    c+=mix(moon,gold,.35+day*.5)*thr(dd,.0015)*(.42+.5*e2);if(e2>0.){float hx=.5+.5*sin(uT*(.35+.1*f)+f*2.+ic),xx=(ic+.5+.5*hx*.98)/1.2,mm=(UP?.02:-.30)+.060*f+(.36-.060*f)*peak(xx,f);vec2 s=vec2((xx-f*.41-uM.x*.02*f)/(1.2+f*.45),mm+.012);vec2 g=p-s;c+=vec3(1.,.55,.22)*(.00030/(dot(g,g)+.00012))*e2*(1.-.15*f);}}
  // the slope: strata, with something still warm in them, and the groove that so many climbs have worn
  if(d<0.){float x=p.x;float hh=fbm2(vec2(x*4.,-d*6.)),g=-d*26.+2.2*hh+.25*sin(x*23.);float lp=exp(-length(p-P)*3.6);vec3 k=mix(mix(hue(.64-d*.6+hh*.12),vec3(.45,.52,1.),.25),gold,sat(lp*1.25+day*.7));float sl=n2(vec2(x*22.,d*13.))-n2(vec2(x*22.+.35,d*13.+.2));
    c=k*(.045+.30*sat(sl*2.2+.10)*(.35+1.5*lp)+thr(abs(fract(g)-.5),.075)*(.36+1.0*lp)+thr(abs(fract(g*4.+x*3.)-.5),.10)*(.07+.25*lp))*exp(d*2.0);float ve=abs(n2(vec2(x*5.+2.*hh,d*7.))-.5);c+=mix(vec3(1.,.20,.05),gold,.3)*ss(.045,.0,ve)*(.25+.9*lp)*exp(d*3.2)*(.7+.3*sin(uT*.8+x*20.));
    float ms=fbm2(vec2(x*2.6-uT*.07,d*3.2+uT*.02)),lo=ss(-.10,-.46,d);c=mix(c,mix(hue(.70+ms*.1),vec3(1.,.48,.28),.30+.4*day)*(ms*ms*1.05),lo*.85);}
  c+=mix(moon,gold,sat(day+exp(-length(p-P)*5.)))*(thr(d,.0021)*1.25+exp(-abs(d)*46.)*.22)*(1.-e3*.4);
  // where it went, each time
  for(int j=0;j<6;j++){float f=float(j);if(f>=uWho.y)break;float a=d-.022*(f+1.)*(1.+.10*sin(p.x*20.+f*2.));c+=mix(vec3(1.,.22,.10),hue(.85+f*.06),.3)*(thr(a,.0012)+exp(-abs(a)*150.)*.12)*(.62-.06*f)*ss(-.02,.12,p.x-way(0.).x)*step(p.x,b.x)*ss(.35,.6,n2(vec2(p.x*24.+f*9.-uT*.4,f)));}
  if(e3>0.){float o=length(p-O),a=atan(p.y-O.y,p.x-O.x);c*=1.-.65*e3*ss(.46,.2,o);vec2 u=(p-O)/(o+1e-4);for(int j=0;j<5;j++){float f=float(j);c+=mix(gold,hue(.03*f+.9),.5)*(thr(o-.24-R*(f*.42-.8)+.006*sin(a*7.+uT+f),.0016)+.10*exp(-abs(o-.24-R*(f*.42-.8))*60.))*e3*(.9-.12*f)*(.35+.9*pow(.5+.5*sin(a+uT*.5+f*.4),3.));}float f=fbm2(rot(uT*.5)*u*2.3+o*3.);c+=vec3(1.,.36,.12)*pow(1.-abs(f*2.-1.),7.)*exp(-pow((o-.24)/.10,2.))*e3*1.1;}
  // the stone stands in its own dark, and lights what is round it
  {vec2 q=p-P;float dd=length(q);c=mix(c,vec3(.010,.008,.014),ss(R1*1.02,R1*.86,dd));vec3 k=mix(vec3(1.,.42,.16),gold,.4+.6*day);c+=k*(.0040+.0045*uK.y+.022*e1)/(dd*dd+.024)*ss(R1*.8,R1*1.15,dd)*.62;
    if(e1>0.){vec2 u=q/(dd+1e-4);float f=fbm2(rot(log(dd+.05)*.8-uT*.05)*u*2.4+vec2(log(dd+.05)*1.3-uT*.2,0.)),rg=pow(1.-abs(f*2.-1.),7.);c+=(gold*(rg*1.3+pow(n2(u*8.+uT*.08),4.)*1.3)+hue(.02+f*.2)*ss(.4,.8,f)*.3)*exp(-dd*1.7)*e1*ss(R1*.9,R1*1.2,dd);}
    if(e4>0.){float al=dot(q,normalize(vec2(.10,.85))),ac=dot(q,normalize(vec2(.85,-.10)));float f=fbm2(vec2(ac/R1*3.,al*4.+uT*1.4));c+=mix(gold,hue(.05-al*.3),.4)*pow(1.-abs(f*2.-1.),4.)*exp(-pow(ac/R1/(1.-.4*al),2.)*1.6)*step(0.,al)*exp(-al*2.)*e4*1.6;}}
  // where a shoulder meets it
  {float y=uK.y*(1.-e);vec2 F=P-tn*R*.97;float dd=length(p-F);c+=mix(gold,vec3(1.,.28,.10),y*.7)*(.0012*y)/(dd*dd+.0011);}
  return vec4(c,60.);}`, {
  folk: ['push', 'walk'], dust: { a: 14, firm: 1, n: 1, size: .6, gain: 5 },
  cast(p, s) { const g = s.game?.stone, tall = s.tall, asp = (s.vw || 16) / (s.vh || 9), kx = asp > 1 ? 1 / asp : 1, ky = asp > 1 ? 1 : asp; return [{ id: 'camus', x: .5 + (tall ? -.30 : .0) * kx, y: .5 + (tall ? .46 : .23) * ky, h: (tall ? .29 : .56) * ky, here: (g?.here ?? 0) * .86, say: g?.say || 0, blink: g?.blink || 0, turn: [.16 + s.mx * .2, .02], gain: .72, seed: 6 }]; },
});
export default { doubt, others, dream, stone };
