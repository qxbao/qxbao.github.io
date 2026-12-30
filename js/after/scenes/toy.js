// A yellow animal that never grew old, on a sea that is full of them. What it was for: a god, a guide, or a hand held out over deep water.
import { eye, path, mix, S, tell, AIR, SKIN } from '../kit.js';
const { sin, cos, atan2, hypot } = Math, h1 = (n) => { const x = sin(n) * 43758.5453; return x - Math.floor(x); }, swell = (x, z, t) => .16 * sin(x * .55 + t * .7) + .11 * sin(z * .8 - t * .9 + x * .3) + .05 * sin(x * 1.9 + z * 1.3 + t * 1.6);
export default {
  id: 'toy', bodies: ['duck', '@walk'], folk: ['walk', 'run'], quiet: 1,
  // one near, and a sea of them; or in one line, all looking the same way; or one as big as a hill
  solid(p, s) {
    const o = s.toy || {}, R = (o.read || [0, 0, 0]).map((r) => S(0, 1, r)), k = o.k || 0, v = o.v || 0, t = s.t, T = s.tall, ro = this.cam(p, s).ro, out = [];
    for (let i = 0; i < 45; i++) {
      let c = [0, 0, 1.6], big = 1.3, yw = .5 + .22 * sin(t * .3), up = 1;
      if (i) {
        const r = (i * .61803 + .1) % 1, q = (i - .5) / 44, z = 1 + q ** 1.5 * 40; c = [(r * 2 - 1) * (3.6 + z * .95), 0, 1.5 + z]; if (Math.abs(c[0]) < 1.9 && c[2] < 7) c[0] += (c[0] < 0 ? -1 : 1) * 2.2; yw = h1(i * 7) * 6.28 + .1 * t * (h1(i * 9) - .5); big = .62 + .25 * h1(i * 5);
        let gone = h1(i * 11) > .10 + .95 * k || (R[0] > .25 && Math.abs(c[0]) < 8.5 && c[2] > 5);
        if (R[1] < .5) { const a = atan2(c[0] - ro[0], c[2] - ro[2]), d = a - atan2(-ro[0], 1.6 - ro[2]), l = hypot(c[0] - ro[0], c[2] - ro[2]); if (Math.abs(d) < 1.35 / Math.max(hypot(ro[0], 1.6 - ro[2]), 1) + .5 / l && c[2] > ro[2]) gone = true; if (!T && a < -.02 + .12 * R[0] && (c[2] < 30 || R[0] > .25)) gone = true; }
        if (gone && R[1] < .5) continue; const m = R[1], u = (i * 1.55 + .9 * h1(i * 13) + t * .35) % 68; c = mix(c, [2.6 * sin(u * .17) * (1 - u / 90) - .3 + (h1(i * 17) - .5) * (.9 + u * .05), 0, -2 + u], m); yw += (-1.35 + .35 * cos(u * .17) + (h1(i * 19) - .5) * 1.7 + .25 * sin(t * .4 + i) - yw) * m; big += (.30 + .42 * h1(i * 23) ** 1.5 - big) * m;
      } else { c[1] += R[0] * 1.2; c[2] += 17 * R[0]; big += (8.6 - big) * R[0]; yw += (2.55 + .05 * sin(t * .2) - yw) * R[0]; c = mix(c, [-.2, 0, 2.6], R[1]); up = 1 - R[0]; }
      const hop = (i ? .6 : 1) * v * .35 * sin(t * 9 + i); c[1] += swell(c[0], c[2], t) * up + hop * .25 + .46 * big; out.push({ of: 'duck', who: i, at: c, big, turn: [yw, .08 * sin(t * 1.1 + i * 3), .10 * sin(t * .9 + i * 2) + hop * .6] });
    }
    if (R[0] > .02) for (let i = 0; i < 24; i++) out.push({ of: '@walk', who: 60 + i, at: [T ? (h1(i * 5) * 2 - 1) * 4 : -1.6 + 7 * h1(i * 5), -.12 - 1.8 * (1 - R[0]), 4 + 6.5 * h1(i * 9)], big: h1(i * 13) < .28 ? .42 + .15 * h1(i * 15) : .70 + .22 * h1(i * 15), wide: .8 + .45 * h1(i * 21), turn: [Math.PI / 2 + (h1(i * 3) - .5) * 1.3], step: h1(i * 25) + .02 * sin(t * .6 + i), bow: h1(i * 7) > .35 ? .25 + .75 * h1(i * 27) + .08 * sin(t * .5 + i) : 0, nod: .1 + .3 * h1(i * 29) });
    return out;
  },
  cam(p, s) { const T = s.tall, o = s.toy || {}, r = o.read || [0, 0, 0], x = T ? 0 : -1.7; let c = path([[-.2, [x, 6.5, -11, x, .6, 4]], [.13, T ? [.9, .9, -1.8, .1, 1.0, 2] : [1.5, .55, -1.0, .2, 1.1, 2]], [.30, [x + 3.4, .5, -4.6, x * .5, T ? .7 : 1.1, 2]], [.46, [x, 1.15, -5.6, x, T ? .5 : 1.0, 2]], [.78, [x, 1.3, -5.2, x, T ? .5 : 1.0, 2]], [1.1, [x - 1.5, 3.4, -9, x, 1.6, 6]]], p);
    const w = [T ? [0, 1.0, -9, 0, 5.4, 20] : [-4.4, .9, -9, -5.0, 5.2, 20], T ? [0, 2.4, -7.5, 0, 1.2, 14] : [-2.6, 2.2, -6.6, -3.0, 1.9, 14], T ? [0, -5.4, -4.6, 0, -1.6, 2] : [-1.9, -5.0, -3.8, -1.9, -1.4, 2]]; for (let i = 0; i < 3; i++) c = mix(c, w[i], S(0, 1, r[i])); return eye(c, s, .05, T ? .85 : 1.05); },
  look: (p, s) => { const r = s.toy?.read || [0, 0, 0]; return { bloom: .95 + .3 * r[1], echo: .10, expo: 1.0, warm: 0, vig: .38, wide: .7, trip: .08 }; },
  knobs: (p, s) => [s.toy?.k || 0, S(0, 1, s.toy?.on || 0), 0, 0], more: tell('toy'),
  dust: { a: 76, n: 1, size: 1.8, gain: 1, firm: 1 },
  grain: {
    seat: `
float swell(vec2 q){return .16*sin(q.x*.55+uT*.7)+.11*sin(q.y*.8-uT*.9+q.x*.3)+.05*sin(q.x*1.9+q.y*1.3+uT*1.6);}
vec3 mine(vec4 h,vec2 gid,out float lum){vec4 R=uPart[0],M=uPart[1],g=more4(gid,5.);vec3 n,p;float k=uK.x,v0=M.y;
  float pe=R.z*.16;if(h.w>1.-pe){if(R.z>R.x){ // under the surface: a child, going up
      vec3 q=body(uFolk1,uTri1,uKeys.y,g,uT*.35,6.,n);q=q*1.5-vec3(0.,1.2,0.);float a=1.05+.12*sin(uT*.6);q.xy=trn(q.xy,a);n.xy=trn(n.xy,a);p=q+vec3(-.9,-2.7+.18*sin(uT*.5),.2);vec2 l=lit2(p,n,vec3(.1,1.,.1));lum=g.z*.7<l.y?20.+.5+1.3*l.y:30.+.10+.55*sat_(n.y);if(g.w>R.z*(1.-R.w)*1.3)lum=0.;return p;}
    }
  // spray, or bubbles
  float z=-3.+24.*h.x*h.x;p=vec3((h.y*2.-1.)*(4.+z*.6),h.z*2.2,z);if(R.z>.4){p=vec3((h.y*2.-1.)*5.,-6.+mod(h.z*6.+uT*(.3+.5*g.x),6.),h.x*8.-2.);p.x+=.1*sin(uT*3.+g.y*40.);lum=90.+.4+.8*step(.9,g.z);return p;}
  z=.8+30.*h.x*h.x;p=vec3(uRo.x+(h.y*2.-1.)*(1.5+z*1.25),0.,uRo.z+z);p.y=.04+swell(p.xz);float gl=pow(sat_(sin(uT*(1.+2.*g.x)+g.y*70.)),14.);lum=90.+1.5*gl*smoothstep(.8,3.,z)*(g.z>.6?1.:0.);return p;}`,
    tone: `ink=tone>8.5||tone>5.5&&tone<6.5?0.:1.6;thin=1.;c=tone<.5?mix(vec3(1.15,.60,.02),vec3(1.45,1.05,.12),h.y):tone<1.5?mix(vec3(1.05,.20,.03),vec3(1.2,.34,.06),h.y):tone<2.5?vec3(.75,1.1,1.15):tone<3.5?vec3(.05,.17,.24):tone<4.5?vec3(1.35,1.05,.62):tone<5.5?mix(vec3(.34,.19,.13),vec3(.56,.32,.18),h.y):tone<6.5?mix(vec3(1.,.52,.12),vec3(1.,.82,.36),h.y):tone<7.5?vec3(.85,1.15,1.1):tone<8.5?vec3(.20,.24,.16):vec3(.95,1.,.98);`,
  },
  frag: `${AIR}${SKIN}
float swell(vec2 q){return .16*sin(q.x*.55+uT*.7)+.11*sin(q.y*.8-uT*.9+q.x*.3)+.05*sin(q.x*1.9+q.y*1.3+uT*1.6);}
const vec3 SU=vec3(-.545,.42,.725);
vec3 day(vec3 rd,float god){float y=max(rd.y,0.),az=atan(rd.x,rd.z),m=0.;vec3 cl=vec3(0),s=normalize(vec3(.07,.055,.9));float d=length(rd-s);vec3 c=mix(vec3(.46,.13,.12),vec3(.12,.040,.15),smoothstep(0.,.10,y));c=mix(c,vec3(.010,.022,.085),smoothstep(.05,.30,y));c=mix(c,vec3(.003,.005,.026),smoothstep(.22,.75,y));
  // half a sun on the rim of the sea, and over it wires of ice so thin that they only show where it reaches them
  c+=vec3(1.,.46,.16)*(exp(-d*7.)*.75+exp(-max(d-.085,0.)*40.)*.5)+vec3(2.2,1.25,.55)*ss(.088,.082,d);
  for(int i=0;i<7;i++){float f=float(i),h=.085+.062*f+.028*sin(az*(1.3+.3*f)+f*2.+uT*.03)+.012*sin(az*(4.+f)+f),w=n2(vec2(az*3.+f*7.+uT*.05,f)),r=pow(.5+.5*sin(az*5.-uT*.5+f*1.9),5.);c+=mix(vec3(1.,.52,.22),hue(.92+.07*f),.45)*thr(rd.y-h,.0022+.0035*w)*w*(.16+1.1*exp(-d*2.2)+.45*r);}
  c+=vec3(.9,.95,1.)*(stars(rd,60.)+.5*stars(rd.zxy,115.))*smoothstep(.07,.30,y);
  if(god>.01){vec3 g=mix(vec3(1.10,.34,.12),vec3(.05,.015,.13),smoothstep(0.,.52,y));vec2 e=vec2(rd.x/rd.z*30.-0.,rd.y/rd.z*30.-9.5);float r=length(e),a=atan(e.y,e.x);g+=vec3(1.,.70,.30)*(.8*exp(-r*.10)+.5*smoothstep(.5,.0,abs(r-10.5))+.10*smoothstep(.0,.9,sin(a*24.+uT*.05))*smoothstep(9.,12.,r)*exp(-r*.05));{float ra=abs(fract(a*3.8197+uT*.02)-.5),lr=pow(.5+.5*sin(r*.8-uT*1.2),6.);g+=mix(vec3(1.,.66,.24),hue(.35+r*.02),.45)*(thr(ra,.03+.10/(r*.2+1.))*smoothstep(10.,13.,r)*exp(-(r-10.)*.05)*(.25+.5*lr)+thr(abs(fract(r*.42-uT*.12)-.5),.06)*step(11.,r)*exp(-(r-11.)*.07)*.45);}g=mix(g,cl*vec3(1.2,.42,.40),m*.75);c=mix(c,g,god);}return c;}
vec3 dark(vec3 rd){float y=max(rd.y,0.);vec3 c=mix(vec3(.045,.10,.17),vec3(.006,.012,.045),smoothstep(0.,.6,y))+vec3(.8,.9,1.)*(stars(rd,55.)+.6*stars(rd.zxy,120.))*smoothstep(.02,.15,y)*1.2;vec2 q=rd.xy*rot(.7);{float f=fbm2(q*vec2(2.,5.)+uT*.01),f2=fbm2(q*vec2(5.,11.)-uT*.012);c+=(vec3(.20,.22,.62)*f+vec3(.75,.30,.50)*pow(f2,3.)*1.6+hue(.02+f*.3)*thr(abs(fract(f2*9.+f*3.)-.5),.05)*.16)*exp(-q.y*q.y*7.)*smoothstep(.0,.15,y)*1.1;}vec3 mo=normalize(vec3(-.25,.30,1.));float d=dot(rd,mo);c+=vec3(1.1,1.05,.85)*smoothstep(.9993,.9996,d)*(.42+.75*ss(.30,.66,fbm2((rd.xy-mo.xy)*62.+3.)))*(.8+.3*n2((rd.xy-mo.xy)*240.))+vec3(.3,.36,.5)*pow(max(d,0.),60.)*.5+mix(vec3(.45,.55,.9),hue(.2),.3)*thr(d-.9925,.0009)*.30+vec3(.4,.5,.8)*thr(d-.980,.0012)*.10;return c;}
vec3 below(vec3 ro,vec3 rd,vec2 uv){float t=rd.y>0.?-ro.y/rd.y:60.;vec3 deep=mix(vec3(.004,.045,.10),vec3(.02,.30,.38),smoothstep(-.8,.8,rd.y)),c=deep;if(rd.y>0.){vec3 P=ro+rd*t;vec2 q=P.xz;float a=n2(q*1.3+uT*.35),b=n2(q*2.9-uT*.5),w=abs(a-.5)*2.,ca=pow(1.-min(1.,abs(a+b-1.)*2.6),4.);float win=smoothstep(7.5,2.5,length(q-ro.xz));c=mix(deep*1.3,vec3(.42,.95,.92)*(.55+.5*w),win*.85)+vec3(.8,1.,.85)*ca*(.25+.5*win);c=mix(deep,c,exp(-t*.075));}
  float r=0.;vec2 e=uv*rot(-.22);for(int i=0;i<3;i++){float f=float(i);r+=smoothstep(.5,.9,n2(vec2(e.x*(3.+2.*f)/(1.3-uv.y*.6)+f*9.,uT*.12+f*3.)));}return c+vec3(.18,.55,.52)*r*.22*smoothstep(-.9,.9,uv.y);}
// wax that never learned to rot: the light goes a little way in and comes out again
vec3 duck(Skin k,vec3 rd,vec3 ro,vec4 R,out float cut){vec3 q=k.q,n=k.n,P=ro+rd*k.t;cut=1.;float be=smoothstep(.60,.68,q.x)*step(q.y,.52),g=h3(floor(q*(k.who==0?170.:90.))),ri=pow(1.-abs(dot(n,rd)),2.2);vec3 s=normalize(vec3(-.42,.20,.9)),L=normalize(vec3(-.65,.55,-.45));float d=sat(dot(n,L)),ba=sat(dot(n,s)*.8+.2);
  float cr=abs(n2(q.xy*5.+q.z*3.)-.5),ch=ss(.45,.75,fbm2(q.xz*3.+q.y*2.)+.35*n.y),wl=ss(.10,-.14,q.y+.42+.06*n2(q.xz*9.));vec3 al=mix(vec3(1.,.66,.035),vec3(1.,.24,.03),be);{float wh=float(k.who);if(k.who>0)al=mix(al,mix(vec3(1.,.90,.70),vec3(.55,.85,.80),step(.8,h1(wh*5.1))),.75*h1(wh*3.7));}vec3 c=al*(vec3(.16,.13,.24)+vec3(1.,.86,.70)*pow(d,1.3)*.95+vec3(1.,.42,.12)*ba*.75);c+=al*vec3(1.,.50,.12)*pow(1.-sat(abs(dot(n,rd))),1.4)*.45;c=mix(c,vec3(1.,.93,.78)*(.12+.8*d),ch*.40);
  float ln=abs(fract((q.y*.9+q.z*.2+.02*sin(q.x*7.))*34.)-.5)*2.;c*=mix(.86,1.,ss(0.,.4,d+.45-ln*.4));{float gg=mix(g,.5+.22*h3(floor(q*620.)),k.who==0?.85:.6);c*=(.62+.55*gg)*mix(.35,1.,k.ao);}c*=1.-.40*thr(cr,.006)*(1.-be)*ss(.45,.6,n2(q.xz*2.+4.));c=mix(c,vec3(.05,.12,.09)*(.4+d),wl*.75);c+=al*vec3(1.,.72,.25)*(k.who==0?.22+.30*d:.10)*(1.-R.x);c+=vec3(1.,.86,.66)*(pow(max(dot(reflect(rd,n),L),0.),30.)*.55+pow(max(dot(reflect(rd,n),L),0.),6.)*.12)*(1.-.6*wl)+vec3(1.,.55,.35)*ri*ba*.8+vec3(.25,.45,1.)*ri*.22;c*=.86+.24*n2(q.xy*13.+q.z*9.)*n2(q.zy*31.+q.x*17.)*2.;
  {float ey=length(vec3((q.x-.50)*1.0,q.y-.66,(abs(q.z)-.31)*.6)),ek=ss(.085,.076,ey);c=mix(c,vec3(.012,.008,.012)+vec3(1.,.95,.85)*ss(.022,.012,length(vec2(q.x-.525,q.y-.685)))+vec3(.5,.6,1.)*ri*.4,ek*.92);float se=thr(q.z,.007);c*=1.-.35*se;if(k.who>0){float id=float(k.who),sc=fbm2(q.xy*3.+q.z*2.+id*3.);c*=mix(vec3(1.),vec3(.50,.40,.30),ss(.50,.62,sc)*.7);c*=1.-.45*ss(.0,-.55,q.y);}}
  // three thousand years of weather on something the size of a hill
  if(k.who==0&&R.y+R.z<.99){float az=atan(q.z,q.x+.1),st=n2(vec2(az*17.,q.y*1.5))*.6+n2(vec2(az*46.,q.y*2.6+4.))*.4,dn=ss(.42,.72,st)*ss(.95,-.5,q.y+.3*n2(q.xz*4.)),v1=abs(n2(q.xy*4.3+q.z*2.1)-.5),v2=abs(n2(q.zy*7.7+q.x*3.3+5.)-.5),pl=ss(.50,.56,fbm2(q.xy*2.7+q.z*1.9+8.)),ba=ss(-.28,-.46,q.y+.10*n2(q.xz*11.)),sp=n2(q.xy*90.+q.z*70.);vec3 w=c;
    w*=mix(vec3(1.),vec3(.40,.24,.16),dn*.75);w=mix(w,vec3(.34,.15,.075)*(.35+1.1*d),pl*.70);w+=vec3(1.,.60,.24)*thr(abs(fbm2(q.xy*2.7+q.z*1.9+8.)-.53),.006)*.30;w*=1.-.75*thr(v1,.010);w+=vec3(1.,.52,.18)*thr(v1,.022)*.16;w*=1.-.5*thr(v2,.008);w*=1.-.6*thr(q.z,.006);w=mix(w,vec3(.035,.085,.055)*(.5+d)+vec3(.30,.42,.30)*ss(.62,.80,sp)*(.3+d),ba*.92);c=mix(c,w,max(R.x,.34*(1.-R.y)*(1.-R.z)));}
  if(R.y>.0){vec3 nn=c*vec3(.30,.36,.62)+carve(k,rd,normalize(vec3(-.35,.55,-.4)),vec3(1.,.70,.24),vec3(.95,.30,.05),46.)*(.62+.25*sin(uT*1.3+float(k.who)))+vec3(.10,.55,.80)*pow(sat(-.25-q.y),1.5)*.7+vec3(1.,.62,.2)*ri*.6;c=mix(c,nn,R.y);}if(R.z>.0){vec3 u=vec3(.05,.10,.09)+vec3(.7,1.,.9)*(ri*1.3+sat(n.y)*.3)+al*sat(-n.y)*.12;c=mix(c,u,R.z);}return c;}
vec4 scene(vec3 ro,vec3 rd,vec2 uv){vec4 R=uPart[0];float D=R.w;vec3 a=vec3(0);float t=90.;Skin k=skin();float cu;
  if(ro.y<0.){vec3 b=below(ro,rd,uv);float u=rd.y>0.?-ro.y/rd.y+.6:60.;if(k.on>0.){b=mix(b,mix(duck(k,rd,ro,R,cu),b,1.-exp(-k.t*.05)),k.on);u=min(u,k.t);}return vec4(b*(1.-.55*D),u);}
  vec3 c=day(rd,R.x);if(R.y>.005)c=mix(c,dark(rd),R.y);
  if(rd.y<-.002){float g=-ro.y/rd.y;for(int i=0;i<3;i++){vec2 q=ro.xz+rd.xz*g;g=(swell(q)*exp(-g*.02)-ro.y)/rd.y;}vec2 q=ro.xz+rd.xz*g;float fa=exp(-g*.035),e=.05;vec2 n=vec2(swell(q+vec2(e,0.))-swell(q-vec2(e,0.)),swell(q+vec2(0.,e))-swell(q-vec2(0.,e)))/(2.*e)*fa;n+=(vec2(n2(q*vec2(1.6,2.6)+uT*.5),n2(q*vec2(1.7,2.4)-uT*.45+9.))-.5)*.34*fa+(vec2(n2(q*6.+uT),n2(q*6.-uT*.9+5.))-.5)*.16*fa*fa;
    // the ring that goes out when it is touched
    vec4 M=uPart[1];float rr=length(q-vec2(0.,1.6)),ag=(1.-M.y)*5.;n+=normalize(q-vec2(0.,1.6)+1e-3)*sin(rr*7.-ag*7.)*exp(-pow((rr-ag*1.1)*1.1,2.))*M.y*.5;
    vec3 N=normalize(vec3(-n.x,1.,-n.y)),r=reflect(rd,N);r.y=abs(r.y)+.002;float fr=.03+.97*pow(1.-sat(dot(-rd,N)),4.);vec3 sk=day(r,R.x);if(R.x+R.y<.9){vec3 P=vec3(q.x,0.,q.y);float yw=.5+.22*sin(uT*.3);vec3 e=vec3(0.,.55,1.6)-P,h=vec3(.42*cos(yw),1.42,1.6-.42*sin(yw))-P;float a=dot(e,r),b_=length(e-r*a),a2=dot(h,r),b2=length(h-r*a2),s1=ss(1.02,.80,b_)*step(0.,a),s2=ss(.62,.46,b2)*step(0.,a2);sk=mix(sk,mix(vec3(.62,.26,.03),vec3(1.05,.62,.10),s2),max(s1,s2)*(1.-R.x-R.y));}vec3 wa=mix(vec3(.002,.016,.050),vec3(.008,.20,.25),sat(.25+swell(q)*1.9+n.y*.9))*(.45+.5*fa);float lv=(swell(q)*4.+n2(q*.9+uT*.1)*2.2+n2(q*2.3-uT*.12)*.7),ln=thr(abs(fract(lv)-.5),.05+.012*g);wa+=mix(vec3(.10,.95,.85),hue(.10+.1*lv),.4)*ln*.34*exp(-g*.07)*(1.-R.y*.6);
    // light on the bottom, where it is shallow
    float ca=pow(1.-min(1.,abs(n2(q*1.7+n*2.+uT*.2)+n2(q*2.3-uT*.23)-1.)*2.4),4.);wa+=vec3(.25,.85,.80)*ca*.22*fa;if(R.x>.01){wa=mix(wa,vec3(.050,.016,.050)+vec3(1.,.5,.2)*(ca*.35+ln*.45*exp(-g*.04)),R.x*.85);}
    if(R.y>.005){sk=mix(sk,dark(r)*1.2,R.y);wa=mix(wa,vec3(.004,.020,.040),R.y);float u=q.y+2.,cx=2.6*sin(u*.17)*(1.-u/90.)-.3;wa+=vec3(1.,.56,.16)*exp(-abs(q.x-cx)*1.3)*(.35+.7*n2(q*vec2(3.,1.)+uT*.4))*.55*exp(-max(u-50.,0.)*.1)*R.y*(1.-D);float wk=abs(abs(q.x-cx)-.55-.05*u-.25*n2(vec2(u*.6,uT*.5)));wa+=vec3(.12,.85,1.)*(ln*(.10+1.2*exp(-abs(q.x-cx)*.55))+thr(wk,.05+.004*g)*.9+pow(ca,2.)*.9*exp(-abs(q.x-cx)*.35))*exp(-g*.035)*R.y*(1.-D);wa+=hue(.12+.1*lv)*ln*.14*exp(-g*.02)*R.y;}
    c=mix(c,mix(wa,sk,fr),1.);vec3 s=normalize(vec3(.07,.055,.9));c+=vec3(1.5,.85,.40)*pow(max(dot(r,s),0.),120.)*1.8*(1.-R.y);
    c=mix(c,mix(mix(vec3(.20,.065,.10),vec3(.85,.26,.14),R.x),vec3(.03,.07,.16),R.y),1.-exp(-g*.010));t=g+.5;}
  if(k.on>0.&&k.who>=60){float ri=pow(1.-abs(dot(k.n,rd)),1.7),g=h3(floor(k.q*150.));vec3 P=ro+rd*k.t,b=vec3(.016,.006,.018)+vec3(1.,.55,.20)*ri*(.5+1.*sat(k.n.z+.4))*(.6+.7*g)+vec3(.9,.2,.3)*pow(sat(k.n.y),2.)*.12;b+=vec3(1.,.7,.35)*exp(-max(k.q.y-.10,0.)*9.)*.35;if(P.y>swell(P.xz)-.05&&k.t<t+3.){c=mix(c,b,k.on*(1.-D));if(k.on>.5)t=k.t;}}
  else if(k.on>0.){vec3 P=ro+rd*k.t;float wa=swell(P.xz)*(k.who==0?1.-R.x:1.);if(P.y>wa-.05*(1.+R.x*3.)){vec3 b=duck(k,rd,ro,R,cu);b=mix(b,mix(mix(vec3(.20,.065,.10),vec3(.70,.20,.16),R.x),vec3(.03,.07,.16),R.y),1.-exp(-k.t*.009));b+=vec3(.55,1.,.95)*exp(-abs(P.y-wa-.02)*(k.who==0?26.:14.)/(1.+R.x*6.))*.55*(1.-R.z)*(1.-.6*R.y);c=mix(c,b,k.on);if(k.on>.5)t=k.t;}}
  // when the thought is over the weather turns
  float gr=dot(c,vec3(.3,.5,.2));c=mix(c,vec3(gr)*vec3(.50,.60,.70),D*.75*(1.-R.y));return vec4(c,t);}
`,
};
