// A sheet of paper that lay three thousand years in a shut tin. Half of it is gone. The dust is wiped off by hand, and one sign turns up again and again.
import { clouds, eye, path, mix, picture, S, tell, AIR } from '../kit.js';
import { sheetOf, SIGNS, W, H } from '../letter.js';
import { createMask } from '../hand.js';
import { slate } from '../../life/body.js';
export const wipe = createMask(slate);
const seats = `vec2 sg(int i){${SIGNS.map(([x, y], i) => `${i ? 'else ' : ''}if(i==${i})return vec2(${x.toFixed(3)},${y.toFixed(3)});`).join('')}return vec2(0.);}`;
export default {
  id: 'letter', quiet: 1, load: async (gl) => ({ ...(await clouds('tin')(gl)), uLeaf: picture(gl, await sheetOf()), uWipe: wipe.make(gl) }),
  // over the sheet, then down on to it until it is a country
  cam(p, s) { const T = s.tall, o = s.letter || {}, x = T ? 0 : -2.0; let c = path([[-.2, [x * .4, 9.5, -3.2, x * .4, 0, .4]], [.26, T ? [0, 9.4, -4.6, 0, 0, -.7] : [x, 5.9, -2.5, x, 0, .10]], [.62, T ? [0, 9.0, -4.6, 0, 0, -.7] : [x, 5.7, -2.6, x, 0, .10]], [1.1, T ? [0, 9.0, -4.6, 0, 0, -.7] : [x, 5.7, -2.6, x, 0, .10]]], p); const q = S(0, 1, o.on || 0); c = mix(c, T ? [0, 6.6, -6.4, 0, 0, -2.1] : [-2.5, 3.3, -4.3, -2.75, .25, .2], q * (1 - .0 * p)); return eye(c, s, .05, 1.05); },
  look: () => ({ bloom: 1.0, echo: .04, expo: 1.05, warm: .1, vig: .5, wide: .6 }),
  knobs: (p, s) => [s.letter?.k || 0, S(0, 1, s.letter?.on || 0), 0, 0], more(s) { wipe.put(); return tell('letter')(s); },
  dust: { a: 77, n: 1, size: 1.6, gain: 1, firm: 1 },
  grain: {
    seat: `${seats}
vec3 mine(vec4 h,vec2 gid,out float lum){vec4 R=uPart[0],M=uPart[1],g=more4(gid,5.);vec3 n,p;float on=uK.y;
  if(h.w<.30){vec4 a=pick(0,1,g.xy,n);p=a.xyz*(uTall>.5?2.1:1.9);p.xz=trn(p.xz,.5);n.xz=trn(n.xz,.5);p+=uTall>.5?vec3(.6,.02,5.3):vec3(-4.75,-.2,1.75);vec2 l=lit2(p,n,normalize(vec3(-.5,.8,-.5)));float rs=sin(a.x*17.+3.*sin(a.z*13.))*sin(a.y*19.+a.z*11.+2.*sin(a.x*7.));lum=(.04+.50*l.x)*(.55+.45*rs)+1.5*l.y*(.4+.6*g.z);return p;}
  if(h.w<.62){ // out of each of those signs, something small and warm, going up
    float i=floor(h.x*${SIGNS.length}.);vec2 s=sg(int(i));vec3 b=vec3(s.x,0.,s.y);float t=fract(uT*.045+h1(i*3.)),hi=on*(.55+.65*h1(i*7.)+.12*sin(uT*.5+i));vec3 c=b+vec3(.12*sin(uT*.4+i*2.),hi,.10*cos(uT*.33+i));
    if(g.w<.42){vec3 q=ball(g.xyz);float r=.10*g.z*g.z*g.z;p=c+q*r;lum=10.+(1.5-1.35*g.z)*on;}
    else if(g.w<.72){float f=g.x;p=mix(b,c,f);p.x+=.03*sin(f*9.+uT+i);lum=10.+.10*on*(1.-f);}
    else{float f=g.x,m=floor(mod(i+1.+floor(g.y*2.),${SIGNS.length}.));vec2 s2=sg(int(m));vec3 e=vec3(s2.x,on*(.55+.65*h1(m*7.)+.12*sin(uT*.5+m)),s2.y);p=mix(c,e,f);p.y-=sin(f*3.14159)*.18*length(e-c);lum=10.+.10*on+on*1.1*smoothstep(.04,0.,abs(fract(f-uT*.13+i*.37)-.5));}
    if(on*(1.-R.w*.0)<.02)lum=0.;return p;}
  // the dust on the sheet flies off where the hand has been
  float w=g.x;p=vec3((h.x*2.-1.)*4.6,.02+.05*g.y,(h.y*2.-1.)*3.4);float fl=smoothstep(0.,1.,M.x*1.25-.25*h.z);p.y+=fl*(1.+3.*g.y);p.x+=fl*(1.5*sin(g.z*30.)+.6*sin(uT*.3+g.y*20.));p.z+=fl*(g.w-.5)*3.;if(g.y>.6){p=vec3((h.x*2.-1.)*7.,mod(h.y*4.5-uT*.05*(1.+g.x),4.5),h.z*10.-4.);fl=0.;}
  lum=20.+.22+.7*step(.93,g.z)+.3*M.y;if(g.y<.6)lum*=1.;return p;}`,
    tone: `ink=tone<.5?1.8:0.;thin=1.;c=tone<.5?mix(vec3(.30,.13,.065),vec3(1.,.58,.28),h.y):tone<1.5?mix(vec3(1.,.44,.16),vec3(1.,.72,.36),h.y):vec3(1.,.80,.54);`,
  },
  frag: `${AIR}uniform sampler2D uLeaf,uWipe;
const vec2 HS=vec2(${(W / 2).toFixed(3)},${(H / 2).toFixed(3)});
float bend(vec2 q){return .10*sin(q.x*.9+.6)*sin(q.y*.8)+.05*sin(q.x*2.3+q.y*1.4)+.030*(n2(q*2.2)-.5)*2.+.05*smoothstep(1.2,3.2,length(q-vec2(HS.x*.6,-HS.y*.6)))*0.;}
// where it was torn: from the lower right, and nobody knows how far
float torn(vec2 q){float d=dot(q-vec2(.95,-1.40),normalize(vec2(.55,-.83)));d+=.34*(n2(q*1.1+3.)-.5)+.16*(n2(q*3.7)-.5)+.06*(n2(q*13.)-.5);vec2 e=abs(q)-HS+.03*(n2(q*4.)-.5)+.02*(n2(q*17.)-.5);return max(d,max(e.x,e.y));}
vec4 scene(vec3 ro,vec3 rd,vec2 uv){vec4 R=uPart[0],M=uPart[1];float on=uK.y,t=40.;vec3 c=vec3(.010,.008,.012)+vec3(.05,.028,.016)*exp(-abs(rd.y+.05)*5.);
  // the bed it lies on: dark earth and the rust of the tin
  if(rd.y<0.){float g=(-.45-ro.y)/rd.y;vec2 q=ro.xz+rd.xz*g;float n=fbm2(q*1.1),m=n2(q*13.);c=mix(vec3(.020,.012,.010),vec3(.115,.058,.030),n*n*1.7)*(.45+.8*m)*(.35+1.6*exp(-dot(q-vec2(-1.,.4),q-vec2(-1.,.4))*.05));c+=vec3(.55,.30,.12)*.10*exp(-length(q-vec2(0.,5.6))*.5);
    float sh=smoothstep(.45,-.25,torn((q+vec2(-.35,.25))));c*=1.-.72*sh;t=g;}
  if(rd.y<0.){float g=-ro.y/rd.y;for(int i=0;i<4;i++)g=(bend((ro+rd*g).xz)-ro.y)/rd.y;vec2 q=ro.xz+rd.xz*g;float d=torn(q);if(d<0.){vec2 u=q/HS*.5+.5;float e=.04;vec3 N=normalize(vec3(bend(q-vec2(e,0.))-bend(q+vec2(e,0.)),2.*e,bend(q-vec2(0.,e))-bend(q+vec2(0.,e))));vec4 k=texture(uLeaf,vec2(u.x,1.-u.y));
      float fi=n2(q*vec2(9.,60.))*.35+n2(q*vec2(60.,9.))*.35+n2(q*27.)*.3,st=smoothstep(.45,.72,fbm2(q*1.3+7.)),fo=min(abs(q.x+.02),min(abs(q.y-.62),abs(q.y+.72)));vec3 pa=mix(vec3(.80,.66,.44),vec3(.62,.42,.22),st*.65+.25*smoothstep(-.35,0.,d))*(.84+.26*fi);pa*=1.-.30*exp(-fo*38.)+.0;pa=mix(pa,vec3(.16,.075,.035),smoothstep(-.11,-.005,d+.03*(n2(q*21.)-.5)));
      // ink: blue once
      float ink=k.r,sg=k.g;vec3 In=mix(vec3(.10,.09,.16),vec3(.20,.12,.09),st);pa=mix(pa,In,ink*(.80+.2*fi));pa=mix(pa,vec3(.85,.16,.03),sg*on*.92);
      // light of one candle, and what is left of the window: rain still running down it
      vec2 w=q-vec2(-1.2,.5);float ca=exp(-dot(w,w)*.055)*(.93+.05*sin(uT*7.)+.04*sin(uT*11.3));// held over a flame: the light comes up through the sheet, and shows how it was made
      float cl=fbm2(q*2.1+5.),fb=pow(1.-abs(n2(vec2(q.x*3.+4.*n2(q*1.3),q.y*21.))*2.-1.),7.)*.5+pow(1.-abs(n2(vec2(q.x*24.,q.y*3.5+4.*n2(q*1.7+8.)))*2.-1.),7.)*.4;vec2 w2=q-vec2(-.1,.15);float th=exp(-dot(w2,w2)*.16)*(.92+.05*sin(uT*7.)+.04*sin(uT*11.3));vec3 L=vec3(1.,.66,.32)*ca*.30+vec3(1.25,.74,.34)*th*(.50+.75*cl)*(1.-.35*fb);L+=vec3(.10,.14,.22)*sat(dot(N,normalize(vec3(.6,.6,.45))));
      vec3 m=pa*L*1.35;m+=vec3(1.,.36,.10)*sg*on*(1.1+.3*sin(uT*1.3+q.x*4.));float glow=textureLod(uLeaf,vec2(u.x,1.-u.y),4.5).g;m+=vec3(1.,.40,.12)*glow*on*1.1;
      // the dust, and where a hand has been through it
      vec2 sv=gl_FragCoord.xy/uRes;float wi=max(texture(uWipe,sv).r,on),du=(1.-smoothstep(.10,.65,wi+.25*(fbm2(q*4.)-.5)*step(.02,wi)))*(1.-on);float gd=h2(floor(gl_FragCoord.xy*.5));vec3 ds=mix(vec3(.10,.060,.040),vec3(.42,.27,.16),fbm2(q*1.6)*.7+n2(q*41.)*.3)*(.35+1.1*gd)*(vec3(1.,.66,.36)*(.14+.42*th*(.5+.7*cl)));ds+=vec3(1.,.66,.36)*step(.985,gd)*.5;float ed=smoothstep(.05,.30,wi)*smoothstep(.75,.35,wi)*(1.-on);m=mix(m,ds*(1.+.5*ed),du*(.90+.08*n2(q*31.)));c=m;t=g;}
    else if(d<.05)c=mix(c,vec3(.02,.01,.006),.6);}
  return vec4(c*(1.-.35*R.w),t);}
`,
};
