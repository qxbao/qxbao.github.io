// Thousands of black panes in the ground, each beside somebody. The visitor touches one and it doesn't answer; then decides what they were for, and all of them answer at once.
import { eye, path, mix, S, tell, AIR, SKIN } from '../kit.js';
// how far each layer of it comes away from the next
const APART = [-1.05, -.70, .24, -.18, -.36, -.26, .52, .84, -.02, .3, .06, 0, 0, 0, 0, 0];
export default {
  id: 'phone', bodies: ['phone', 'bust', '@walk'], quiet: 1,
  solid(p, s) { const h = s.phone || {}, o = S(0, 1, h.on || 0); const R = h.read || [0, 0, 0], t = s.t, out = [], f = (n) => { const x = Math.sin(n) * 43758.5453; return x - Math.floor(x); }, D = h.dead || 0;
    // heads down over it, each lit from their own palm; or standing twice, once in the black water
    if ((R[0] > .02 || R[2] > .02) && D < .98) { const mir = R[2] > R[0]; for (let i = 0; i < (mir ? 18 : 34); i++) { const w = mir ? 4 : 6, row = Math.floor(i / w), x = ((i % w) - (w - 1) / 2) * (mir ? 3.6 : 2.7) * (.92 + .07 * row) + (f(i * 3) - .5) * 1.1 + .6 * (row % 2), z = 2.2 + row * 2.5 + (f(i * 7) - .5) * 1.2, y = -Math.PI / 2 + (f(i * 5) - .5) * 1.0, m = { of: '@walk', who: 40, at: [x, 0, z], big: 1.18, turn: [y], step: .10 + .03 * Math.sin(t * .4 + i), nod: .72 + .08 * Math.sin(t * .5 + i * 2), bow: .16 }; out.push(m, { of: 'phone', who: 42, at: [x + Math.cos(y) * .56, 1.30, z + Math.sin(y) * .56], big: .15, turn: [y + Math.PI / 2, 1.0] }); if (mir) out.push({ ...m, who: 41, turn: [-y, Math.PI] }); } }
    // or every pane goes up, with somebody inside it
    if (R[1] > .02 && D < .98) for (let i = 0; i < 38; i++) { const q = f(i * 3.9), z = 1.5 + 24 * q * q, x = (f(i * 5.3) * 2 - 1) * (4.2 + z * .62); let y = 1.8 + 9.2 * f(i * 1.7 + .3) + .35 * Math.sin(t * .25 + i); if (!s.tall && x < -2 + .12 * z) y = Math.max(y, 5.2 + .22 * z); const big = .62 + .95 * f(i * 8.3) ** 2, who = i % 3; const at = [x, y * R[1] - .8 * (1 - R[1]), z], a = (f(i * 2.2) - .5) * 1.0 + .2 * Math.sin(t * .17 + i); out.push({ of: 'phone', who: 50 + i, at, big, turn: [a, 0] }, ...(who ? (who > 1 ? [[-.17, .84, 100], [.19, .56, 139]] : [[0, .90, 100]]).map(([dx, h, id]) => ({ of: '@walk', who: id + i, at: [at[0] + (Math.sin(a) * .13 + Math.cos(a) * dx) * big, at[1] - .80 * big, z + (Math.sin(a) * dx - Math.cos(a) * .13) * big], big: h * big, turn: [a - Math.PI / 2 + .7 * (f(i * 6.1) - .5)], step: t * .10 + f(i + id), wide: .85 + .3 * f(i * 2.9), nod: .2 * f(i * 4.7) })) : [{ of: 'bust', who: 100 + i, at: [at[0] + Math.sin(a) * .12 * big, at[1] - .12 * big, z - Math.cos(a) * .12 * big], big: .60 * big, turn: [a + 1.6 * (f(i * 6.1) - .5) + .2 * Math.sin(t * .31 + i * 2)] }])); }
    if (Math.max(...R) > .97) return out; return [...out, { of: 'phone', at: [0, 1.08 + .32 * o + .04 * Math.sin(s.t * .7), 0], big: 1.04 + .05 * (h.v || 0), turn: [.42 * o - .22 + .16 * Math.sin(s.t * .23), .98 - .55 * o + .05 * Math.sin(s.t * .31)], pull: Float32Array.from(APART, (d) => d * o * 1.15) }]; },
  cam(p, s) { const T = s.tall, r = s.phone?.read || [0, 0, 0], x = T ? 0 : -1.35; let c = path([[-.2, [x, 4.6, -10, x, 1.6, 4]], [.26, [x, 2.0, -4.6, x, T ? .55 : 1.15, 1]], [.7, [x, 1.7, -4.4, x, T ? .5 : 1.15, 1]], [1.1, [x, 3.4, -9, x, 1.6, 8]]], p);
    const w = [T ? [0, 2.1, -9.5, 0, .9, 8] : [-3.0, 1.7, -8.6, -2.3, 1.75, 8], T ? [0, 2, -11, 0, 5.0, 8] : [-4.2, 1.5, -10, -2.6, 5.4, 9], T ? [0, 2.6, -8, 0, .2, 3] : [-3.0, 1.6, -7.6, -1.9, .25, 3]]; for (let i = 0; i < 3; i++) c = mix(c, w[i], S(0, 1, r[i])); return eye(c, s, .05, T ? .95 : 1.1); },
  look: () => ({ bloom: 1.05, echo: .16, expo: 1.08, warm: 0, vig: .42, wide: .4, trip: .12 }),
  knobs: (p, s) => [s.phone?.on || 0, S(-.1, .2, p), 0, 0], more: tell('phone'),
  dust: { a: 74, n: 1, size: 1.5, gain: 1, firm: 1 },
  grain: {
    seat: `
vec3 mine(vec4 h,vec2 gid,out float lum){vec4 R=uPart[0],M=uPart[1],g=more4(gid,5.);vec3 n,p;float w=max(R.x,max(R.y,R.z)),dead=R.w;
  if(h.w<.30&&w<.97){ // what the glass still has in it comes off like steam where it is touched
    float u=fract(h.x*3.+uT*(.10+.16*g.x));p=vec3((g.y-.5)*.95,1.1+(g.z-.5)*1.2+u*2.6,-.2+.9*(g.z-.5)-u*.4);p.x+=.25*sin(uT*.8+g.w*30.+u*5.)*u;lum=60.+(.03+.9*g.w*g.w*g.w)*(1.-u)*(.12+1.4*M.y+.8*M.z)*(1.-w);return p;}
  if(R.y>.01&&h.w<.95){ // every pane goes up, and keeps somebody small inside it
    float j=fract(h.w*97.7),N=64.,i=floor(j*N),r=h1(i*1.7+.3),q=h1(i*3.9),near_=step(i,44.);float hi=mix(1.8,11.,r)+.35*sin(uT*.25+i),z=1.5+24.*q*q;vec3 o=vec3((h1(i*5.3)*2.-1.)*(4.2+z*.62),0.,z);if(uTall<.5&&o.x<-2.+.12*z)hi=max(hi,5.2+.22*z);o.y=mix(hi*R.y-.6*(1.-dead),.10,dead);float an=(h1(i*2.2)-.5)*1.1+.2*sin(uT*.17+i),s=.62;vec2 u=g.xy*2.-1.;
    if(h.w>.80){float i2=floor(h1(i*9.1)*N),r2=h1(i2*1.7+.3),q2=h1(i2*3.9),z2=1.5+24.*q2*q2;vec3 e=vec3((h1(i2*5.3)*2.-1.)*(4.2+z2*.62),(mix(1.8,11.,r2)+.35*sin(uT*.25+i2))*R.y*(1.-dead)-.6,z2);float f=h.x;p=mix(o,e,f);p.y-=sin(f*3.14159)*length(e-o)*.13;lum=60.+.05+.6*smoothstep(.03,0.,abs(fract(f-uT*.12-r)-.5));return p;}
    return vec3(0.,-30.,0.);}
  if(R.y>.01&&h.w<.95)lum=0.;float z=-4.+pow(h.x,1.6)*40.;p=vec3((h.y*2.-1.)*(6.+z*.6),mod(h.z*5.-uT*(.03+.05*g.x)*(1.-2.*R.x),5.),z);lum=(R.x>.4?60.:30.)+.12+.6*step(.94,g.z);return p;}`,
    tone: `ink=tone>5.5&&tone<6.5?0.:tone>8.5?2.6:tone>7.5?0.:tone>6.5?1.5:tone>2.5&&tone<3.5?0.:tone<2.5?1.5:1.8;thin=tone>8.5?.6:1.;c=tone<.5?mix(vec3(.18,.20,.30),vec3(.55,.60,.80),h.y):tone<1.5?mix(vec3(.05,.42,.30),vec3(.70,.60,.22),step(.55,h.y)):tone<2.5?mix(vec3(.62,.20,.34),vec3(.42,.28,.62),h.y):tone<3.5?vec3(.50,.62,1.):tone<4.5?vec3(.55,.80,1.):tone<5.5?mix(vec3(.10,.14,.26),vec3(.62,.76,1.),h.y*h.y):tone<6.5?vec3(.75,.90,1.):tone<7.5?vec3(.13,.045,.02):tone<8.5?vec3(1.,.64,.30):mix(vec3(.95,.36,.10),vec3(1.2,.74,.32),h.y);`,
  },
  frag: `${AIR}${SKIN}
// the panes, lying as they fell: how black, how much of an edge, whether anything shows on it
vec3 field(vec2 q,vec3 rd,float tt,vec4 R,float wave,vec4 M){float far=exp(-tt*.045);vec3 so=mix(vec3(.030,.022,.030),vec3(.085,.058,.050),n2(q*1.7)*.6+n2(q*9.)*.4)*(.55+.6*n2(q*27.));vec3 c=so;
  for(int L=0;L<2;L++){vec2 w=q*(1.02+.33*float(L))+float(L)*vec2(3.7,8.1),i=floor(w),f=fract(w)-.5;float r=h2(i+float(L)*41.);if(L==0&&length(q)<.9)continue;f-=.40*(vec2(h2(i+3.),h2(i+8.))-.5);f*=rot((r-.5)*2.6);float d=box2(f,vec2(.135,.29))-.045;if(r<.16)continue;float sh=smoothstep(.10,.0,d);c*=1.-.45*sh;if(d<0.){vec2 u=f/vec2(.18,.335);vec3 rr=reflect(rd,normalize(vec3((r-.5)*.24,1.,(h2(i+5.)-.5)*.24)));float st=stars(normalize(rr),30.),gl=pow(1.-sat(-rd.y),3.);vec3 b=vec3(.004,.005,.010)+vec3(.16,.20,.36)*gl*.55+vec3(.8,.9,1.)*st*.7;b+=vec3(.20,.27,.50)*smoothstep(-.016,0.,d)+vec3(.10,.13,.26)*smoothstep(.9,-.6,u.y-u.x*.6)*(.35+.65*step(.72,r));
      // fingers were here
      float sm=smoothstep(.55,.0,length(u-vec2(.1,-.2)))*n2(u*7.+r*30.);b+=vec3(.05,.07,.12)*sm;b*=1.-.65*smoothstep(.50,.75,n2(q*2.3+r*9.)*.7+n2(q*13.)*.3);
      float th=length(q-vec2(0.,1.))*.55+4.*h2(i+13.),on=smoothstep(th,th+1.5,wave)*(1.-R.w);vec3 sc=mix(vec3(.45,.70,1.25),vec3(1.,.95,.9),h2(i+17.))*(.55+.6*smoothstep(-.8,.9,u.y))*(.75+.35*step(.5,fract(u.y*4.+r*3.))*step(abs(u.x),.7));b=mix(b,sc*1.5,on);c=b;}
      else c+=vec3(.30,.50,1.)*exp(-d*13.)*.35*smoothstep(length(q)*.55+4.*h2(i+13.),length(q)*.55+4.*h2(i+13.)+1.5,wave)*(1.-R.w);}
  return c;}
vec3 heaven(vec3 rd,float k){float y=max(rd.y,0.);vec3 c=mix(vec3(.085,.085,.16),vec3(.008,.011,.032),smoothstep(0.,.5,y));c+=vec3(.75,.85,1.)*stars(rd,60.)*smoothstep(.02,.2,y);vec2 q=rd.xy*rot(.5);c+=vec3(.16,.13,.26)*exp(-q.y*q.y*11.)*fbm2(q*5.)*.9;c=c+k*vec3(.10,.20,.42)*exp(-y*7.);float az=atan(rd.x,rd.z);for(int i=0;i<2;i++){float f=float(i),h=.018+.050*(1.-.5*f)*n2(vec2(az*(3.+3.*f)+f*9.,f))+.010*n2(vec2(az*17.,f+3.))+.004*n2(vec2(az*61.,f));c=mix(c,mix(vec3(.10,.10,.19),vec3(.030,.030,.062),.35+.45*f)+k*vec3(.06,.12,.26),smoothstep(.003,-.003,rd.y-h)*smoothstep(-.02,.012,rd.y+.004));}return c+vec3(.10,.10,.19)*exp(-abs(rd.y)*60.)*.5;}
vec3 mist(vec3 d){vec2 u=vec2(atan(d.x,d.z)*1.6,d.y*2.6);vec2 w=vec2(fbm2(u*1.2+uT*.02),fbm2(u*1.2+vec2(5.2,1.3)-uT*.026))-.45;float n=fbm2(u*1.5+w*2.4),r=pow(1.-abs(n*2.-1.),7.);return (hue(.13+w.x*.6+u.y*.05)*(ss(.40,.85,n)*.34+r*.42)+hue(.02+w.y*.4)*thr(abs(fract(n*11.+w.y*3.)-.5),.05)*.26)*ss(.0,.10,d.y);}
vec4 scene(vec3 ro,vec3 rd,vec2 uv){vec4 R=uPart[0],M=uPart[1];float wave=R.x*30.,rd_=max(R.x,max(R.y,R.z));vec3 c=heaven(rd,R.x*.9)+mist(rd)*(1.-.6*rd_);float t=80.;
  if(rd.y<0.){float g=-ro.y/rd.y;vec3 P=ro+rd*g;vec2 q=P.xz;c=field(q,rd,g,R,wave,M);{vec3 r=reflect(rd,vec3(0.,1.,0.));vec2 w=q*1.02,i=floor(w),f=fract(w)-.5;float r0=h2(i);f-=.40*(vec2(h2(i+3.),h2(i+8.))-.5);f*=rot((r0-.5)*2.6);float d=box2(f,vec2(.135,.29))-.045;if(r0>.16&&length(q)>.9){r+=.22*vec3(h2(i+2.)-.5,0.,h2(i+6.)-.5);if(d<0.)c+=mist(normalize(r))*.95*(1.-rd_);
      // every few breaths a line of light goes out over all of them: it is looking for a signal
      float L=length(q),pu=pow(.5+.5*sin(L*1.05-uT*1.35),14.)+1.5*M.y*exp(-pow(L-(1.-M.y)*9.,2.)*.5);c+=hue(.05+.02*L)*thr(d,.012+.0035*g)*(.16+1.25*pu)*exp(-g*.05)*(1.-rd_);if(d<0.)c+=hue(.08+.3*r0)*pu*.16*exp(-g*.05)*(1.-rd_);}}c=mix(c,vec3(.085,.085,.16)+R.x*.9*vec3(.10,.20,.42)*(1.-R.w),1.-exp(-max(g-3.,0.)*.045));t=g;
    // the ground under the one being touched answers a little
    c+=vec3(.25,.36,.75)*exp(-dot(q,q)*1.6)*(.06+.5*M.y)*(1.-max(R.x,max(R.y,R.z)));
    if(R.y>.01)c=mix(c,vec3(.012,.012,.030)+c*.35+vec3(.45,.22,.08)*.10*exp(-g*.03),R.y);
    // a lake as black as the panes, and everybody in it twice
    if(R.z>.01){vec2 e=vec2(n2(q*vec2(1.2,3.)+uT*.2)-.5,n2(q*vec2(1.3,3.2)-uT*.17)-.5)*.018;vec3 r=reflect(rd,normalize(vec3(e.x,1.,e.y)));vec3 f=heaven(r,0.)*(.35+.65*pow(1.-sat(-rd.y),2.))+vec3(.0,.004,.012);float m=smoothstep(.35,.65,R.z*1.6-.3+.4*(n2(q*.5)-.5));c=mix(c,f,m);if(m>.5)t=80.;}}
  // light standing in the air over all of them
  if(R.x>.01){float h=0.;for(int i=0;i<4;i++){float z=3.+5.*float(i),g=(z-ro.z)/rd.z;vec2 q=ro.xy+rd.xy*g;h+=exp(-max(q.y,0.)*.8)*step(0.,q.y)*(.4+.8*n2(vec2(q.x*1.3+float(i)*7.,uT*.1)));}c+=vec3(.12,.24,.52)*h*.09*R.x*(1.-R.w);}
  c+=vec3(.085,.090,.185)*exp(-abs(rd.y+.012)*34.)*(.45+.35*n2(vec2(rd.x*5.+uT*.03,rd.y*40.)));
  if(R.y>.01)c+=vec3(.42,.19,.06)*exp(-abs(rd.y-.10)*4.)*.16*R.y*(1.-R.w);
  // the one that is being touched
  Skin k=skin();if(k.on>0.&&k.who>=40&&k.t<t+1.){float r=k.who<43?max(R.x,R.z):R.y,gn=ss(-.1,.1,r*1.3-.15-h3(floor(k.q*(k.who==40?40.:24.))+float(k.who)))*(1.-R.w),ri=pow(1.-abs(dot(k.n,rd)),2.),g=h3(floor(k.q*150.));vec3 b;
    if(k.who<42){float d=length(k.q-vec3(.42,1.10,0.)),li=exp(-d*d*4.2)*1.5+exp(-d*2.2)*.35;vec3 sc=mix(vec3(.45,.72,1.3),vec3(1.,.80,.85),R.z);b=vec3(.006,.008,.020)+sc*li*(.25+.75*g)*(.55+.45*abs(dot(k.n,vec3(0.,.8,-.6))))+mix(vec3(.30,.40,1.),vec3(.35,.95,1.),R.z)*ri*(.55+.7*g);b+=hue(.12+.1*k.q.y)*thr(abs(fract(k.q.y*4.-uT*.5)-.5),.05)*.14;b=mix(b,vec3(.05,.07,.18),1.-exp(-max(k.t-6.,0.)*.03));if(k.who==41)b*=.42+.25*n2(vec2(gl_FragCoord.x*.02,gl_FragCoord.y*.12+uT*1.5));}
    else if(k.who>=100){float id=float(k.who);vec3 wa=mix(vec3(1.,.52,.20),hue(.55+h1((id-50.)*3.3)*.35),.35);b=carve(k,rd,normalize(vec3(-.55,.55,-.6)),vec3(1.,.86,.64),mix(vec3(.75,.16,.10),wa,.4),44.)*1.05+wa*ri*.9;float bt=mod(id-100.,3.);if(bt<.5)b*=ss(-1.,-.55,k.q.y);else b=b*1.5+mix(vec3(1.,.74,.48),wa,.35)*(.10+.62*pow(sat(dot(k.n,normalize(vec3(-.55,.45,-.7)))),1.4))*k.ao;}
    else if(k.who==42)b=vec3(.9,1.2,1.9)*1.6;
    else{vec2 u=k.q.xy;float id=float(k.who),r2=h1(id*3.3);b=vec3(.010,.006,.016)+vec3(1.,.62,.28)*ri*.9;if(abs(k.n.z)+abs(k.n.y)*.2>.55&&abs(u.x)<.45&&abs(u.y)<.94){vec3 wa=mix(vec3(1.,.52,.20),hue(.55+r2*.35),.45);float l=length(u-vec2(0.,.12));b=wa*(.05+.55*exp(-l*2.2))+wa*thr(abs(fract(l*6.-uT*.22)-.5),.07)*(.15+.6*pow(.5+.5*sin(l*7.-uT*1.2+id),4.));b*=.75+.45*g;b+=wa*thr(max(abs(u.x)-.45,abs(u.y)-.94),.02)*.8;}}
    c=mix(c,b,k.on*gn);if(k.on*gn>.5)t=k.t;}
  if(k.on>0.&&k.who<40&&k.t<t+2.){float gone=ss(-.08,.08,h3(floor(k.q*46.))*.9-rd_*1.1+.05),o=M.z;vec3 q=k.q,n=k.n,b,L=normalize(vec3(-.5,.75,-.55));float ri=pow(1.-abs(dot(n,rd)),2.4);int m=k.part;
    if(m<2||m==7||o<.02){ // black glass: the sky in it, and every finger that was ever laid there
      vec3 r=reflect(rd,n);r.y=abs(r.y)+.05;b=vec3(.004,.005,.012)+mist(normalize(r))*1.7+vec3(.8,.9,1.)*stars(normalize(r),40.)*.8+hue(.02+.12*q.y+.1*q.x)*ri*.8;float fl=ss(.86,.97,abs(n.z)+0.)+ss(.6,.9,abs(dot(n,normalize(vec3(0.,.7,-.7)))));vec2 u=q.xy;
      if(m==0||m==1||o<.02){float g=0.;vec3 pr=vec3(0);for(int i=0;i<9;i++){float f=float(i);vec2 a=vec2(h1(f*3.1+1.)-.5,(h1(f*7.7+2.)-.5)*1.7)*vec2(.62,.9),e=(u-a)*rot(h1(f)*3.);e.y*=.72;float l=length(e),in_=ss(.155,.10,l),w=l+.012*sin(atan(e.y,e.x)*3.+f*2.)+.010*n2(e*30.);float wh=thr(abs(fract(w*44.)-.5),.20)*in_,on=.25+.75*pow(.5+.5*sin(uT*.8-f*1.3),4.);pr+=hue(.02+f*.09+.3*l)*wh*on*(.55+1.6*M.y);}
        for(int i=0;i<4;i++){float f=float(i),y0=(h1(f*5.+3.)-.5)*1.3,x=u.x;float y=y0+(.35+.3*h1(f))*(x*x*3.-.2)*(mod(f,2.)*2.-1.),d=abs(u.y-y);float run=pow(fract(x*.8+uT*.22+f*.29),5.);pr+=hue(.5+f*.12)*(thr(d,.012)*.30+exp(-d*26.)*.16)*run*ss(.46,.30,abs(x))*2.;}
        b+=pr*(1.-.75*o)*step(abs(u.x),.47);}
      b*=.6+.55*h3(floor(q*240.));b+=vec3(.75,.88,1.)*pow(max(dot(reflect(rd,n),L),0.),60.)*1.2;if(o>.02)b=b*(.35+.65*ri)+vec3(.3,.45,1.)*ri*.4;}
    else{vec3 key=m==4||m==5?vec3(.62,1.,.78):m==3||m==6?vec3(1.,.72,.84):m==9?vec3(1.,.82,.45):vec3(.80,.90,1.),fm=m==4||m==5?vec3(.05,.75,.45):m==3||m==6?vec3(.85,.12,.45):m==9?vec3(1.,.4,.1):vec3(.20,.28,1.);b=carve(k,rd,L,key,fm,60.);vec2 g=abs(fract(q.xy*vec2(17.,13.)+.5*floor(q.yx*5.))-.5);float tr=thr(min(g.x,g.y),.05);b+=fm*tr*(.15+1.2*pow(.5+.5*sin(q.y*9.-uT*3.+q.x*6.+float(m)),6.))*o;}
    c=mix(c,b,k.on*gone);c+=vec3(.45,.65,1.)*k.on*gone*(1.-gone)*2.;if(k.on*gone>.5)t=k.t;}
  return vec4(c,t);}
`,
};
