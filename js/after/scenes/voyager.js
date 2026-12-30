// Out between the stars. The visitor passed it on the way here: a small gold thing, very old, still carrying its plate of songs.
import { clouds, eye, path, S, tell, AIR } from '../kit.js';
export default {
  id: 'voyager', load: clouds('voyager'), quiet: 1,
  cam(p, s) { const T = s.tall, x = T ? 0 : -1.5; let c = path([[-.2, [x, -2, -12, x, 3, 0]], [.30, [x, .2, -5.0, x, T ? -.5 : .15, 0]], [.62, [x - .8, .7, -3.6, x + .1, T ? -.4 : .2, 0]], [1.1, [x - 2.5, .9, -16, x - 3.5, .8, 0]]], p); return eye(c, s, .07, T ? .85 : 1.1); },
  look: () => ({ bloom: 1.15, echo: .08, expo: 1.1, warm: 0, vig: .40, wide: .6 }),
  knobs: (p) => [p, S(.36, .7, p), 0, 0], more: tell('voyager'),
  dust: { a: 84, n: 1, size: 1.6, gain: 1, firm: 1 },
  grain: {
    seat: `
vec3 mine(vec4 h,vec2 gid,out float lum){vec4 g=more4(gid,5.);vec3 n,p;
  if(h.w<.62){vec4 a=pick(0,1,g.xy,n);float k=floor(a.w+.5);p=a.xyz*1.15;float yw=uT*.055+2.5,ti=.42;p.xz=trn(p.xz,yw);n.xz=trn(n.xz,yw);p.yz=trn(p.yz,ti);n.yz=trn(n.yz,ti);p+=vec3(.15,.05*sin(uT*.3),0.);vec3 v=normalize(uRo-p),l=normalize(vec3(.8,.42,-.10));float ri=pow(1.-abs(dot(n,v)),2.2),d=sat_(dot(n,l));lum=(k>1.5?10.:0.)+.04+.95*d+.85*ri*(.25+d)+.05*g.w;return p;}
  if(h.w<.74){ // the songs, still going round
    float r=floor(h.x*4.),a=h.y*6.28318+uT*(.10+.03*r),R=1.9+.42*r;vec3 q=vec3(cos(a)*R,.10*sin(a*(5.+3.*r)+uT*1.2)*(.4+.6*sin(a*2.+r)),sin(a)*R);q.yz=trn(q.yz,.42);p=q+vec3(.15,0.,0.);lum=(20.+.12+.9*g.z*g.z*g.z)*step(.001,uK.y);lum=20.+(.10+.9*g.z*g.z*g.z)*uK.y;return p;}
  // dust between the stars, passing slowly
  p=vec3((h.x*2.-1.)*9.,(h.y*2.-1.)*5.,mod(h.z*18.-uT*.10,18.)-7.);lum=30.+.16+.7*step(.95,g.z);return p;}`,
    tone: `ink=tone<1.5?1.6:0.;thin=1.;c=tone<.5?mix(vec3(.62,.42,.18),vec3(1.2,.86,.46),h.y):tone<1.5?mix(vec3(.70,.74,.80),vec3(1.05,1.05,1.05),h.y):tone<2.5?vec3(1.,.74,.36):vec3(.70,.80,1.);`,
  },
  frag: `${AIR}
vec4 scene(vec3 ro,vec3 rd,vec2 uv){vec3 c=vec3(.004,.005,.014);vec3 d=rd;d.xy=rot(.55)*d.xy;
  // the disc of the galaxy from inside: light, and lanes of dust that eat it
  float b=d.y,x=atan(d.x,d.z),w=.20+.10*exp(-x*x*1.2);float g=exp(-b*b/(w*w)),n=fbm2(vec2(x*3.1,b*7.)),m=fbm2(vec2(x*6.5+4.,b*16.)),k=fbm2(vec2(x*2.2+9.,b*4.5)+.7*n);vec3 mw=mix(vec3(.16,.19,.44),vec3(1.05,.66,.42),exp(-x*x*.9-b*b*16.));c+=mw*g*(.22+1.1*n*n+.25*m)*.85;float la=smoothstep(.40,.68,k*.62+m*.38+.20*exp(-b*b*130.));c*=1.-.84*la*g;
  c+=vec3(.75,.10,.22)*smoothstep(.58,.82,fbm2(vec2(x*5.+20.,b*11.)))*g*.55+vec3(.08,.30,.55)*smoothstep(.55,.85,fbm2(vec2(x*2.6+31.,b*5.)))*.22;
  c+=mix(vec3(.75,.85,1.),vec3(1.,.82,.62),h2(floor(vec2(x,b)*60.)))*(stars(rd,60.)*1.1+stars(rd.zxy,130.)*.55*(.4+g)+stars(rd.yzx,260.)*.35*g);
  // the Sun, which is only one of them from here; a very small circle is drawn round it by looking
  vec3 s=normalize(vec3(.62,.30,1.));float q=length(cross(rd,s));if(dot(rd,s)>0.)c+=vec3(1.,.90,.70)*(exp(-q*340.)*3.+exp(-q*42.)*.18+.10*exp(-abs(rd.x/rd.z-s.x/s.z)*600.)*exp(-q*14.)+.10*exp(-abs(rd.y/rd.z-s.y/s.z)*600.)*exp(-q*14.));return vec4(c,90.);}
`,
};
