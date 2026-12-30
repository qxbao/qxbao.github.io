// Out between the stars. The visitor passed it on the way here: a small gold thing, very old, still carrying its plate of songs. The songs come out of it as rings, as wide as the sky.
import { eye, path, S, tell, AIR, SKIN } from '../kit.js';
export default {
  id: 'voyager', bodies: ['voyager'], quiet: 1,
  solid: (p, s) => [{ of: 'voyager', at: [.0, .1 + .07 * Math.sin(s.t * .3), 0], big: s.tall ? 1.5 : 1.95, turn: [.55 + .30 * Math.sin(s.t * .07), -.30 + .08 * Math.sin(s.t * .11), .10 * Math.sin(s.t * .17)] }],
  cam(p, s) { const T = s.tall, x = T ? .2 : -1.55; let c = path([[-.2, [x + 5, -3, -15, x, 2.5, 0]], [.20, T ? [1.6, -.9, -3.4, .1, -.3, 0] : [2.3, -.8, -2.1, -.1, .1, 0]], [.38, [x + .8, -.5, -4.9, x, T ? -.75 : .02, 0]], [.62, [x - 1.6, .9, -4.0, x + .1, T ? -.6 : .05, 0]], [1.1, [x - 4, 1.6, -17, x - 3.5, .8, 0]]], p); return eye(c, s, .10, T ? .85 : 1.12); },
  look: (p) => ({ bloom: 1.05, echo: .20 + .2 * S(.36, .7, p), expo: 1.05, warm: 0, vig: .42, wide: .4, trip: .16 }),
  knobs: (p) => [p, S(.30, .62, p), 0, 0], more: tell('voyager'),
  dust: { a: 84, n: 1, size: 1.2, gain: 5, firm: 1 },
  grain: {
    seat: `
vec3 mine(vec4 h,vec2 gid,out float lum){vec4 g=more4(gid,5.);vec3 p;
  if(h.w<.55){ // the songs: every ring is a second of one, and it goes out for ever
    float r=fract(h.x+uT*.028),R=.9+r*11.,a=h.y*6.28318+uT*.05*(1.+floor(g.x*3.));float s=sin(a*7.+floor(R*3.)*2.+uT)*sin(a*17.-uT*.7)+.6*sin(a*31.+R);vec3 q=vec3(cos(a)*R,.16*s*(.4+R*.12),sin(a)*R);q.yz=trn(q.yz,.62);q.xy=trn(q.xy,-.28);p=q+vec3(.0,.1,0.);lum=(.05+1.1*g.z*g.z*g.z)*(1.-r)*smoothstep(0.,.06,r)*uK.y*(.35+.65*step(.4,abs(s)));return p;}
  // dust between the stars, streaming by
  p=vec3((h.x*2.-1.)*10.,(h.y*2.-1.)*6.,mod(h.z*20.-uT*(.5+.5*g.x),20.)-8.);lum=30.+.10+.9*step(.93,g.z);return p;}`,
    tone: `ink=0.;thin=1.;c=tone<2.5?mix(vec3(1.,.55,.20),vec3(1.,.90,.62),h.y):mix(vec3(.45,.55,1.),vec3(1.,.8,.9),h.y);`,
  },
  frag: `${AIR}${SKIN}
// weather between the stars, one sheet of it pulled along by itself
vec3 mist(vec3 d,float q_){d.xy=rot(.55)*d.xy;vec2 u=vec2(atan(d.x,d.z)*1.55,d.y*2.4);float T=uT*.018,g=exp(-d.y*d.y*7.);vec2 w=vec2(fbm2(u*1.3+T),fbm2(u*1.3+vec2(5.2,1.3)-T*1.3))-.45;float n=fbm2(u*1.5+w*2.3),m=q_>.5?fbm2(u*4.2+w*3.7-T):.5,r=pow(1.-abs(n*2.-1.),7.),x=u.x*.35;
  vec3 c=hue(.24+w.x*.75+x*.22)*(ss(.36,.80,n)*.55+r*.46)*(.25+g*1.05)+mix(vec3(1.,.52,.24),vec3(1.,.86,.66),m)*g*g*ss(.35,.8,n*.55+m*.5)*1.25;c+=hue(.74+w.y*.5)*thr(abs(fract(n*9.+w.y*3.)-.5),.05)*.16*(.3+g);
  float la=ss(.46,.66,fbm2(u*2.4+w*1.7+9.)*.7+m*.3+.16*exp(-d.y*d.y*60.));return c*(1.-.86*la*g);}
vec4 scene(vec3 ro,vec3 rd,vec2 uv){vec3 c=vec3(.003,.004,.012)+mist(rd,1.)*.80;float K=uK.y,t=90.;
  c+=(stars(rd,60.)*1.2+stars(rd.zxy,130.)*.6+stars(rd.yzx,230.)*.35)*vec3(.9,.94,1.);
  // the Sun, which is only one of them from here
  vec3 s=normalize(vec3(.40,.36,1.));float q=length(cross(rd,s));if(dot(rd,s)>0.)c+=vec3(1.,.90,.70)*(exp(-q*300.)*4.+exp(-q*30.)*.22+.16*exp(-abs(rd.x/rd.z-s.x/s.z)*500.)*exp(-q*9.)+.16*exp(-abs(rd.y/rd.z-s.y/s.z)*500.)*exp(-q*9.));
  // the plate, unrolled over the sky: grooves that go out from it, and in each of them a voice
  if(K>.001){vec3 N=vec3(0.,1.,0.),C=vec3(.0,.1,0.);N.yz=mat2(cos(.62),sin(.62),-sin(.62),cos(.62))*N.yz;N.xy=mat2(cos(-.28),sin(-.28),-sin(-.28),cos(-.28))*N.xy;float g=dot(C-ro,N)/dot(rd,N);if(g>0.&&g<60.){vec3 P=ro+rd*g-C;vec3 U=normalize(cross(N,vec3(0.,0.,1.))),V=cross(N,U);vec2 e=vec2(dot(P,U),dot(P,V));float r=length(e),a=atan(e.y,e.x),w=fwidth(r)*1.1+.0025;
      float id=floor(r*2.6-uT*.22),am=.05+.13*h1(id*3.1),v=am*(sin(a*(9.+floor(h1(id)*22.))+uT*.9)*sin(a*(3.+floor(h1(id+4.)*5.))-uT*.4)+.35*sin(a*61.+id)*n2(vec2(a*6.,id)));float f=fract(r*2.6-uT*.22)-.5,d=abs(f-v)/2.6,on=ss(1.25,1.75,r)*exp(-r*.17)*ss(16.,9.,r);
      float pu=pow(.5+.5*sin(a-uT*.6+id*1.7),6.);vec3 h=mix(vec3(1.,.70,.32),hue(.42+id*.055),.62*ss(2.,6.,r));c+=h*(thr(d,w)*(.42+1.5*pu)+thr(d,w*7.)*.12)*on*K;c+=h*thr(abs(fract(r*21.)-.5)/21.,w)*.07*on*K*(1.-.5*ss(2.,5.,r));if(g<8.)c+=vec3(1.,.72,.36)*K*.05*ss(1.7,.6,r);}}
  Skin k=skin();if(k.on>0.){vec3 v=rd,n=k.n;vec3 q=k.q;bool wh=k.part>1;
    // foil that has been crumpled by hand, and a white dish; what they show is the sky round them
    if(!wh)n=normalize(n+.42*(vec3(n3(q*17.),n3(q*17.+7.),n3(q*17.+19.))-.5));vec3 L=normalize(vec3(.75,.42,.25)),R=reflect(v,n);float ri=pow(1.-abs(dot(n,v)),3.),d=max(dot(n,L),0.),b2=max(dot(n,normalize(vec3(-.8,-.1,-.5))),0.);vec3 en=mist(R,0.)*1.25+.02;vec3 b;
    if(wh){float rr=length(q.xy),ln=abs(fract(length(q-vec3(0.,.55,0.))*34.)-.5)*2.;b=vec3(.80,.86,1.)*(.03+.80*d*d)*mix(.45,1.,ss(0.,.35,d+.15-ln*.3))+vec3(.35,.30,.95)*b2*.22+en*(.12+ri)+vec3(1.,.86,.62)*ri*ss(-.1,.5,dot(n,L))*1.1;}
    else b=vec3(1.,.60,.20)*(.035+.75*d)+vec3(1.1,.72,.34)*en*1.15+vec3(1.,.80,.46)*(pow(max(dot(R,L),0.),26.)*2.4+ri*.55)+vec3(.55,.22,.60)*b2*.25;
    b*=mix(.30,1.,k.ao)*(.8+.4*h3(floor(q*300.)));b+=vec3(1.,.70,.34)*K*.22*sat(.5-n.y*.5)*(.6+.4*sin(uT*1.4-q.y*4.));c=mix(c,b,k.on);if(k.on>.5)t=k.t;}
  return vec4(c,t);}
`,
};
