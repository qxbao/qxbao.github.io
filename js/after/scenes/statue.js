// The polar night. A head as big as a hill, under snow, with the northern lights going over it. Somebody wanted to be remembered: wipe the snow off and there is a face, and no name.
import { eye, path, S, tell, AIR, SKIN } from '../kit.js';
const L_ = [[-3.4, -7.6, .9, 1.35], [-2.5, -7.0, 4, 1.7], [5.0, -7.4, 2, 1.5], [6.0, -6.6, 7, 1.2]];
export default {
  id: 'statue', bodies: ['bust', '@walk'], quiet: 1,
  // it doesn't move; the ones at its feet do, a little
  solid(p, s) { const T = s.tall, k = T ? .62 : 1; return [{ of: 'bust', at: [T ? 0 : 1.4, 7.9, 2.5], big: 8.8, turn: [-.42 + .05 * Math.sin(s.t * .07), -.03] }, ...L_.map(([x, z, w, y], i) => ({ of: '@walk', who: 1 + i, at: [x * k + (T ? 0 : .8), .15, z], big: 1.02 + .1 * Math.sin(w * 9), turn: [-Math.PI / 2 + .5 * (y - 1.5)], step: .02 + .012 * Math.sin(s.t * .8 + i), nod: -.55, bow: -.10 }))]; },
  cam(p, s) { const T = s.tall, x = T ? 0 : -4.6, c = path([[-.2, [x - 3, 1.4, -40, x, 9, 0]], [.07, T ? [2.5, 1.0, -11, 0, 7.5, 0] : [5.5, 1.0, -10.5, -.5, 8.0, 0]], [.27, [x + 6, 3.4, -17, x * .7, T ? 5.5 : 8.0, 0]], [.46, [x - 1.5, 1.5, -20.5, x, T ? 4.2 : 8.0, 0]], [.72, [x + 1.5, 1.6, -18, x, T ? 4.0 : 8.2, 0]], [1.1, [x * 1.8, 1.3, -36, x * 1.7, 9, 0]]], p); return eye(c, s, .07, T ? .82 : .98); },
  look: (p, s) => ({ bloom: .8, echo: .12, expo: 1.05, warm: 0, vig: .42, wide: .5, trip: .10 }),
  knobs: (p, s) => [s.statue?.k || 0, S(0, 1, s.statue?.on || 0), 0, 0], more: tell('statue'),
  dust: { a: 79, n: 1, size: 1.5, gain: 7, firm: 1 },
  grain: {
    seat: `
// the storm: it comes from the left, parts round the head and closes again behind it
vec3 mine(vec4 h,vec2 gid,out float lum){vec4 M=uPart[1],g=more4(gid,5.);vec3 p;float on=uK.y;
  if(h.w<.72){float sp=2.2+2.6*g.x+2.*M.y,z=-15.+30.*h.z,W=15.+(z+16.)*.9;float x=mod(h.x*2.*W+uT*sp,2.*W)-W,y=mod(h.y*17.-uT*(.5+.5*g.y),17.);p=vec3(x,y,z);p.y+=.9*sin(x*.35+uT*.6+g.z*3.)+.35*sin(x*1.1-uT*1.3+z);
    vec2 d=p.xy-vec2(uTall>.5?0.:.8,7.2);float r=length(d*vec2(1.,.8)),nr=smoothstep(6.,-2.,abs(p.z-1.5)-1.)*smoothstep(8.5,3.5,r);p.xy+=normalize(d+vec2(.01,.3))*nr*2.6;lum=(.10+.9*g.w*g.w*g.w)*(.7+1.1*nr);if(g.z>.55)lum=0.;return p;}
  // what the hand has loosened runs off the shoulders like sand
  if(h.w<.86){float u=fract(h.x*5.+uT*(.10+.12*g.x));float a=(g.y*2.-1.)*4.2;p=vec3((uTall>.5?0.:.8)+a+u*2.2*(g.z-.3),11.5-abs(a)*1.3-u*u*13.,-1.8-2.4*g.w-u*1.4);lum=10.+(.25+.9*g.w*g.w)*(1.-u)*smoothstep(0.,.1,u)*max(M.y,smoothstep(.0,.3,uK.x)*(1.-uK.x)*1.6);return p;}
  // and low down it never stops
  float x=mod(h.x*50.+uT*(5.+4.*g.x),50.)-25.;p=vec3(x,.10+.5*h.y*h.y*(1.+sin(x*.4+h.z*9.)),-14.+24.*h.z);lum=20.+.10+.55*g.w*g.w;return p;}`,
    tone: `ink=0.;thin=1.;c=tone<.5?mix(vec3(.45,.72,1.),vec3(.85,1.,.96),h.y):tone<1.5?vec3(.85,.95,1.):vec3(.34,.62,.80);`,
  },
  frag: `${AIR}${SKIN}
// curtains of light, stood on end: gathered a sheet at a time from low to high
vec3 veil(vec3 rd){float T=uT*.10;vec3 c=vec3(0),av=vec3(0);if(rd.y<.0)return c;float d=dither();for(int i=0;i<26;i++){float f=(float(i)+d)/26.;float t=(.85+f*f*1.9)/(rd.y*1.7+.34);vec2 q=rd.xz*t;q+=.42*vec2(sin(q.y*1.3+T*2.),cos(q.x*1.1-T*1.6));vec2 w=vec2(n2(q*1.15+vec2(T,0.)),n2(q*1.15+vec2(7.,-T)));float a=n2(q*.85+w*2.3-vec2(T*.6,T)),r=1.-abs(a*2.-1.);r=pow(sat(r),11.);r*=.55+.75*n2(vec2(q.x*7.+w.x*9.,q.y*7.+T*4.));
    vec3 h=mix(vec3(.06,1.,.52),vec3(.10,.45,1.),ss(.18,.55,f));h=mix(h,vec3(.85,.12,.72),ss(.45,1.,f));av=mix(av,h*r,.5);c+=av*exp(-f*2.4)*ss(0.,.10,f);}return c*.34*ss(.0,.16,rd.y);}
vec4 scene(vec3 ro,vec3 rd,vec2 uv){float K=uK.x,on=uK.y;vec3 li=veil(normalize(vec3(-.35,.55,.75)))+veil(normalize(vec3(.1,.8,.6)));float beat_=.75+.35*sin(uT*.31)+.2*sin(uT*.83);
  vec3 c=mix(vec3(.010,.020,.050),vec3(.004,.006,.020),ss(0.,.7,rd.y));float t=90.;vec3 au=veil(rd)*(1.+.8*on);c+=stars(rd,70.)*.8*vec3(.8,.9,1.)+stars(rd.zxy,140.)*.35;c+=au;
  vec3 hz=vec3(.020,.075,.085)*beat_;c+=hz*exp(-max(rd.y,0.)*7.);
  // others of its kind, farther off: only the light behind them says that they are there
  for(int i=0;i<5;i++){float f=float(i),z=70.-9.*f,x=i==4?21.:i==3?-24.:(h1(f*3.+1.)*2.-1.)*36.,s=1.15+.4*h1(f*5.),g=(z-ro.z)/rd.z;vec2 q=(ro.xy+rd.xy*g-vec2(x,-1.))/s;float d=min(length((q-vec2(.3*sin(f),10.5))*vec2(1.,.80))-3.1,min(box2(q-vec2(0.,6.6),vec2(1.6,1.6))-.4,length((q-vec2(0.,1.6))*vec2(.62,1.))-3.9));d+=.45*(n2(q*.9+f*7.)-.5);
    if(g>0.){float m=ss(.12,-.12,d);vec3 k=vec3(.006,.014,.026)+hz*.5*(1.-f*.12)+li*.25*ss(-1.1,.0,d)*sat(.4+q.y*.06);c=mix(c,k,m);c+=(li*.8+hz)*thr(d,.07)*.30*step(-1.,q.y);}}
  // snow, blown into ridges, with the whole sky moving in it
  if(rd.y<.03){float g=-ro.y/min(rd.y,-.0005);for(int i=0;i<3;i++){vec2 q=ro.xz+rd.xz*g;g=(.55*n2(q*.16)+.10*n2(q*.9)-.2+1.5*exp(-dot(q-vec2(.6,2.),q-vec2(.6,2.))*.02)-ro.y)/min(rd.y,-.0005);}if(g>0.&&g<90.){vec2 q=ro.xz+rd.xz*g;float e=.25,y0=.55*n2(q*.16)+.10*n2(q*.9),sl=(y0-.55*n2((q+vec2(-e,e*.5))*.16)-.10*n2((q+vec2(-e,e*.5))*.9))/e;
      vec3 n=normalize(vec3(-sl*1.6,1.,sl*.8));vec3 s=veil(normalize(reflect(rd,n)+vec3(0.,.12,0.)))*.75+li*sat(.35+sl*3.)*.7+vec3(.010,.022,.045);float rg=abs(fract((q.y*.55+.9*n2(q*vec2(.35,.9))+q.x*.08)*2.1-uT*.06)-.5);s+=(hz*2.2+li*.9)*thr(rg,.045)*.55*exp(-g*.03);
      // spindrift, running along the ground
      float st=n2(vec2(q.x*.35-uT*2.2,q.y*2.2))*n2(vec2(q.x*.9-uT*3.6,q.y*4.+3.));s+=vec3(.30,.62,.75)*pow(st,2.)*1.1;s+=step(.9965,h2(floor(q*30.)))*vec3(.8,1.,1.)*exp(-g*.07)*(.5+.5*sin(uT*2.+q.x*40.));c=mix(s,c*0.+hz*1.1+vec3(.004,.010,.02),1.-exp(-g*.030));t=g;}}
  Skin k=skin();if(k.on>0.&&k.t<t+1.5){vec3 b=vec3(0);vec3 A=normalize(vec3(-.72,.52,-.35)),B=normalize(vec3(.85,.25,.35));
    if(k.who==0){vec3 q=k.q;float w=fbm2(q.xy*2.6+q.z*2.)+.25*(n2(q.yz*9.)-.5),up=ss(.35,.8,k.n.y),lo=ss(.04,-.04,w-K*1.25+.30*up*(1.-.75*on));float sn=max(1.-lo,ss(.55,.68,k.n.y+.35*(w-.5))*(1.-on*.55));
      // bare stone: a face cut out of lines of light, warm as if somebody had just gone
      float fl=.85+.15*sin(uT*1.1+q.y*3.);vec3 st=carve(k,rd,A,vec3(1.,.93,.82),mix(vec3(.05,.62,.42),vec3(.40,.16,.80),.5+.5*sin(q.y*3.-uT*.5)),62.)*(.62+.10*on);st+=carve(k,rd,B,vec3(.70,.45,1.),vec3(.10,.10,.35),62.)*.35;st+=vec3(1.,.52,.20)*exp(-(q.y+1.)*1.5)*pow(1.-abs(dot(k.n,rd)),1.2)*.55*fl;
      // under snow: soft, blue, and the sky goes over it in slow bands
      float bn=.5+.5*sin(q.y*5.-uT*.7+3.*n2(q.xz*2.+uT*.1)),d=sat(dot(k.n,A)*.6+.4),g=h3(floor(q*330.));float dr=ss(.0,.5,n2(q.xz*4.+q.y*1.5));vec3 so=(vec3(.035,.085,.16)+mix(vec3(.12,.80,.60),vec3(.32,.40,1.),bn)*.32*d*d+vec3(.70,.95,1.)*pow(d,3.5)*(.42+.35*sat(k.n.y+.3)+.12*dr))*(.45+.55*k.ao)*(.6+.7*g)+vec3(.5,1.,.9)*step(.994,g)*.8*d;so+=vec3(.25,.9,.75)*pow(1.-abs(dot(k.n,rd)),3.)*.6;
      float ed=exp(-abs(sn-.5)*9.);b=mix(st,so,sn)+vec3(1.,.72,.38)*ed*.35*step(.02,K);b*=.25+.75*ss(-1.,-.5,q.y);}
    else{float ri=pow(1.-abs(dot(k.n,rd)),1.8),g=h3(floor(k.q*150.));b=vec3(.006,.012,.02)+(vec3(1.,.62,.28)*(.35+.65*on)*sat(dot(k.n,normalize(vec3(.3,.1,1.)))*.7+.3)+li*1.2+vec3(.25,.8,.7))*ri*(.7+.8*g);b+=vec3(.7,.95,1.)*step(.975,g)*.25;}
    c=mix(c,b,k.on);if(k.on>.5)t=k.t;}
  // the air is full of it
  c+=vec3(.10,.26,.30)*pow(fbm2(vec2(uv.x*1.6-uT*.35,uv.y*3.2+.4*sin(uT*.2+uv.x*2.))),3.)*(.55+.9*uPart[1].y)*beat_;
  return vec4(c*(1.-.35*uPart[0].w),t);}
`,
};
