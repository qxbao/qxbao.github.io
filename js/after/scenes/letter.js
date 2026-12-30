// A sheet of paper that lay three thousand years in a shut tin. Half of it is gone. The dust is wiped off by hand, and one sign turns up again and again.
import { eye, path, mix, picture, S, tell, AIR, SKIN } from '../kit.js';
import { sheetOf, SIGNS, W, H } from '../letter.js';
import { createMask } from '../hand.js';
import { slate } from '../../life/body.js';
export const wipe = createMask(slate);
const seats = `vec2 sg(int i){${SIGNS.map(([x, y], i) => `${i ? 'else ' : ''}if(i==${i})return vec2(${x.toFixed(3)},${y.toFixed(3)});`).join('')}return vec2(0.);}`;
export default {
  id: 'letter', quiet: 1, bodies: ['tin'],
  solid: (p, s) => [{ of: 'tin', at: s.tall ? [.6, .32, 5.3] : [-4.75, .25, 1.75], big: s.tall ? 2.1 : 1.9, turn: [.5 + .03 * Math.sin(s.t * .3)] }],
  load: async (gl) => ({ uLeaf: picture(gl, await sheetOf()), uWipe: wipe.make(gl) }),
  // over the sheet, then down on to it until it is a country
  cam(p, s) { const T = s.tall, o = s.letter || {}, x = T ? 0 : -2.0; let c = path([[-.2, [x * .4, 9.5, -3.2, x * .4, 0, .4]], [.16, T ? [.4, 2.6, -2.6, 0, 0, .2] : [1.5, 1.15, -1.9, .1, 0, .35]], [.32, T ? [-.4, 5, -3.4, 0, 0, 0] : [-1.5, 2.5, -2.7, -.5, 0, .2]], [.46, T ? [0, 9.4, -4.6, 0, 0, -.7] : [x, 5.9, -2.5, x, 0, .10]], [.70, T ? [0, 9.0, -4.6, 0, 0, -.7] : [x, 5.7, -2.6, x, 0, .10]], [1.1, T ? [0, 9.0, -4.6, 0, 0, -.7] : [x, 5.7, -2.6, x, 0, .10]]], p); const q = S(0, 1, o.on || 0); c = mix(c, T ? [0, 6.6, -6.4, 0, 0, -2.1] : [-2.5, 3.3, -4.3, -2.75, .25, .2], q * (1 - .0 * p)); return eye(c, s, .05, 1.05); },
  look: () => ({ bloom: 1.0, echo: .14, expo: 1.15, warm: 0, vig: .46, wide: .4, trip: .07 }),
  knobs: (p, s) => [s.letter?.k || 0, S(0, 1, s.letter?.on || 0), 0, 0], more(s) { wipe.put(); return tell('letter')(s); },
  dust: { a: 77, n: 1, size: 1.3, gain: 4, firm: 1 },
  grain: {
    seat: `${seats}
vec3 mine(vec4 h,vec2 gid,out float lum){vec4 R=uPart[0],M=uPart[1],g=more4(gid,5.);vec3 n,p;float on=uK.y;
  if(h.w<.62){ // out of each of those signs, something small and warm, going up
    float i=floor(h.x*${SIGNS.length}.);vec2 s=sg(int(i));vec3 b=vec3(s.x,0.,s.y);float t=fract(uT*.045+h1(i*3.)),hi=on*(.55+.65*h1(i*7.)+.12*sin(uT*.5+i));vec3 c=b+vec3(.12*sin(uT*.4+i*2.),hi,.10*cos(uT*.33+i));
    if(g.w<.42){vec3 q=ball(g.xyz);float r=.10*g.z*g.z*g.z;p=c+q*r;lum=10.+(.9-.8*g.z)*on;}
    else if(g.w<.72){float f=g.x;p=mix(b,c,f);p.x+=.03*sin(f*9.+uT+i);lum=10.+.10*on*(1.-f);}
    else{float f=g.x,m=floor(mod(i+1.+floor(g.y*2.),${SIGNS.length}.));vec2 s2=sg(int(m));vec3 e=vec3(s2.x,on*(.55+.65*h1(m*7.)+.12*sin(uT*.5+m)),s2.y);p=mix(c,e,f);p.y-=sin(f*3.14159)*.18*length(e-c);lum=10.+.10*on+on*1.1*smoothstep(.04,0.,abs(fract(f-uT*.13+i*.37)-.5));}
    if(on*(1.-R.w*.0)<.02)lum=0.;return p;}
  // the dust on the sheet flies off where the hand has been
  float w=g.x;p=vec3((h.x*2.-1.)*4.6,.02+.05*g.y,(h.y*2.-1.)*3.4);float fl=smoothstep(0.,1.,M.x*1.25-.25*h.z);p.y+=fl*(1.+3.*g.y);p.x+=fl*(1.5*sin(g.z*30.)+.6*sin(uT*.3+g.y*20.));p.z+=fl*(g.w-.5)*3.;if(g.y>.6){p=vec3((h.x*2.-1.)*7.,mod(h.y*4.5-uT*.05*(1.+g.x),4.5),h.z*10.-4.);fl=0.;}
  lum=20.+(.03+.35*step(.97,g.z)+.2*M.y)*(g.y<.6?1.-.8*on:1.);if(g.y<.6)lum*=1.;return p;}`,
    tone: `ink=0.;thin=1.;c=tone<.5?mix(vec3(.30,.13,.065),vec3(1.,.58,.28),h.y):tone<1.5?mix(vec3(1.,.44,.16),vec3(1.,.72,.36),h.y):vec3(1.,.80,.54);`,
  },
  frag: `${AIR}${SKIN}uniform sampler2D uLeaf,uWipe;
const vec2 HS=vec2(${(W / 2).toFixed(3)},${(H / 2).toFixed(3)});
float bend(vec2 q){return .10*sin(q.x*.9+.6)*sin(q.y*.8)+.05*sin(q.x*2.3+q.y*1.4)+.030*(n2(q*2.2)-.5)*2.+.05*smoothstep(1.2,3.2,length(q-vec2(HS.x*.6,-HS.y*.6)))*0.;}
// where it was torn: from the lower right, and nobody knows how far
float torn(vec2 q){float d=dot(q-vec2(.95,-1.40),normalize(vec2(.55,-.83)));d+=.34*(n2(q*1.1+3.)-.5)+.16*(n2(q*3.7)-.5)+.06*(n2(q*13.)-.5);vec2 e=abs(q)-HS+.03*(n2(q*4.)-.5)+.02*(n2(q*17.)-.5);return max(d,max(e.x,e.y));}
// the flame somebody holds under it: it never stays where it was
vec2 flame(){return vec2(-.1+1.5*sin(uT*.31)+.5*sin(uT*.83),.15+.9*sin(uT*.43+1.)+.3*sin(uT*1.1));}
vec4 scene(vec3 ro,vec3 rd,vec2 uv){vec4 R=uPart[0],M=uPart[1];float on=uK.y,t=40.;vec2 Fm=flame();vec3 c=vec3(.010,.008,.012)+vec3(.05,.028,.016)*exp(-abs(rd.y+.05)*5.);
  // the bed it lies on: dark earth and the rust of the tin
  if(rd.y<0.){float g=(-.45-ro.y)/rd.y;vec2 q=ro.xz+rd.xz*g;float n=fbm2(q*1.1),m=n2(q*13.);c=mix(vec3(.020,.012,.010),vec3(.115,.058,.030),n*n*1.7)*(.45+.8*m)*(.35+1.6*exp(-dot(q-vec2(-1.,.4),q-vec2(-1.,.4))*.05));c+=vec3(.55,.30,.12)*.10*exp(-length(q-vec2(0.,5.6))*.5);
    // rust and earth have their own rivers in them; the light of the flame runs out along these
    {vec2 w=vec2(fbm2(q*.55+uT*.018),fbm2(q*.55+vec2(5.2,1.3)-uT*.015))-.45;float k=fbm2(q*.6+w*2.6),rg=pow(1.-abs(k*2.-1.),7.),D=length(q-Fm);c+=(hue(.34+w.x*.6+D*.02)*(ss(.42,.85,k)*.22+rg*.30)+mix(vec3(1.,.55,.20),hue(.3+w.y),.45)*thr(abs(fract(k*12.+w.y*3.)-.5),.05)*(.10+.40*pow(.5+.5*sin(D*1.3-uT*1.2),6.)))*(.35+1.1*exp(-D*.22))*vec3(.62,.62,.42);}
    float sh=smoothstep(.45,-.25,torn((q+vec2(-.35,.25))));c*=1.-.72*sh;t=g;}
  if(rd.y<0.){float g=-ro.y/rd.y;for(int i=0;i<4;i++)g=(bend((ro+rd*g).xz)-ro.y)/rd.y;vec2 q=ro.xz+rd.xz*g;float d=torn(q);if(d<0.){vec2 u=q/HS*.5+.5;float e=.04;vec3 N=normalize(vec3(bend(q-vec2(e,0.))-bend(q+vec2(e,0.)),2.*e,bend(q-vec2(0.,e))-bend(q+vec2(0.,e))));vec4 k=texture(uLeaf,vec2(u.x,1.-u.y));
      float fi=n2(q*vec2(9.,60.))*.35+n2(q*vec2(60.,9.))*.35+n2(q*27.)*.3,st=smoothstep(.45,.72,fbm2(q*1.3+7.)),fo=min(abs(q.x+.02),min(abs(q.y-.62),abs(q.y+.72)));vec3 pa=mix(vec3(.80,.66,.44),vec3(.62,.42,.22),st*.65+.25*smoothstep(-.35,0.,d))*(.84+.26*fi);pa*=1.-.30*exp(-fo*38.)+.0;pa=mix(pa,vec3(.16,.075,.035),smoothstep(-.11,-.005,d+.03*(n2(q*21.)-.5)));
      // ink: blue once
      float ink=k.r,sg=k.g;vec3 In=mix(vec3(.10,.09,.16),vec3(.20,.12,.09),st);pa=mix(pa,In,ink*(.80+.2*fi));pa=mix(pa,vec3(.85,.16,.03),sg*on*.92);
      // light of one candle, and what is left of the window: rain still running down it
      vec2 w=q-vec2(-1.2,.5);float ca=exp(-dot(w,w)*.055)*(.93+.05*sin(uT*7.)+.04*sin(uT*11.3));// held over a flame: the light comes up through the sheet, and shows how it was made
      float cl=fbm2(q*2.1+5.),fb=pow(1.-abs(n2(vec2(q.x*3.+4.*n2(q*1.3),q.y*21.))*2.-1.),7.)*.5+pow(1.-abs(n2(vec2(q.x*24.,q.y*3.5+4.*n2(q*1.7+8.)))*2.-1.),7.)*.4;vec2 w2=q-Fm;float th=(.55*exp(-dot(q,q)*.12)+.75*exp(-dot(w2,w2)*.45))*(.92+.05*sin(uT*7.)+.04*sin(uT*11.3));vec3 L=vec3(1.,.66,.32)*ca*.30+vec3(1.25,.74,.34)*th*(.50+.75*cl)*(1.-.35*fb);L+=vec3(.10,.14,.22)*sat(dot(N,normalize(vec3(.6,.6,.45))));
      vec3 m=pa*L*(1.35+.75*(1.-on));m+=vec3(1.,.36,.10)*sg*on*(1.1+.3*sin(uT*1.3+q.x*4.));float glow=textureLod(uLeaf,vec2(u.x,1.-u.y),4.5).g;m+=vec3(1.,.40,.12)*glow*on*1.1;
      // being read: a light goes along the lines, one after another, and the ink answers
      {float ln=2.6-q.y,row=floor(ln*2.6),x=q.x+HS.x,ph=mod(uT*1.6-row*2.2,24.);float rd_=exp(-abs(x-ph)*1.6);m+=vec3(1.,.62,.24)*ink*rd_*2.2*(.25+.75*on);m+=mix(vec3(1.,.5,.2),hue(.9),.3)*thr(d+.05,.018)*(.25+.6*pow(.5+.5*sin(q.x*3.+q.y*2.-uT*1.8),6.));}
      // the dust, and where a hand has been through it
      vec2 sv=gl_FragCoord.xy/uRes;float wi=max(texture(uWipe,sv).r,on),du=(1.-smoothstep(.10,.65,wi+.25*(fbm2(q*4.)-.5)*step(.02,wi)))*(1.-on);float gd=h2(floor(gl_FragCoord.xy*.5));vec3 ds=mix(vec3(.10,.060,.040),vec3(.42,.27,.16),fbm2(q*1.6)*.7+n2(q*41.)*.3)*(.35+1.1*gd)*(vec3(1.,.66,.36)*(.24+.95*th*(.4+.9*cl)));ds+=vec3(1.,.66,.36)*step(.985,gd)*.5;{float lv=fbm2(q*1.1+2.);ds+=mix(vec3(1.,.5,.2),hue(.35+lv*.5),.5)*thr(abs(fract(lv*13.-uT*.05)-.5),.06)*(.02+.12*th);}float ed=smoothstep(.05,.30,wi)*smoothstep(.75,.35,wi)*(1.-on);m=mix(m,ds*(1.+.5*ed),du*(.30+.66*smoothstep(.36,.62,fbm2(q*.9+3.))));{float sg2=k.r*du;m=mix(m,m*.16,sg2*.9);m+=vec3(1.,.40,.10)*sg2*.55*exp(-dot(w2,w2)*.7);}c=m;t=g;}
    else if(d<.05)c=mix(c,vec3(.02,.01,.006),.6);}
  Skin k=skin();if(k.on>0.){vec3 P=ro+rd*k.t,L=normalize(vec3(Fm.x,1.4,Fm.y)-P);vec3 b=carve(k,rd,normalize(vec3(-.4,.75,-.5)),vec3(.95,.60,.34),mix(vec3(.75,.20,.06),vec3(.15,.35,.75),.5+.5*sin(k.q.x*4.+uT*.3)),54.)*.52;float ru=fbm2(k.q.xz*4.+k.q.y*3.);b*=mix(vec3(1.),vec3(.55,.20,.09),ss(.38,.60,ru));b+=vec3(1.,.58,.24)*pow(max(dot(k.n,L),0.),1.4)*.55*(.9+.1*sin(uT*9.));b+=vec3(1.,.60,.28)*thr(ru-.55,.012)*.22;{vec3 e=vec3(1.,.69,.34)-abs(k.q);float a=min(max(e.x,e.y),min(max(e.y,e.z),max(e.x,e.z)));b+=vec3(1.,.82,.52)*(thr(a,.012)*1.1+exp(-a*22.)*.22);b*=.55+.45*ss(0.,.10,abs(k.q.y-.34)-.0);b+=vec3(1.,.7,.4)*thr(k.q.y-.36,.008)*.5;float pr=thr(abs(fract(length(k.q.xy*vec2(1.,1.2))*4.)-.5),.06)*step(e.z,.06);b+=vec3(.9,.45,.2)*pr*.07;b*=mix(vec3(1.),vec3(.62,.40,.30),ss(.30,.70,fbm2(k.q.xy*3.+k.q.z*2.+4.)));float sc=n2(vec2(k.q.x*70.+k.q.y*20.,k.q.y*6.+k.q.z*9.));b*=.80+.35*sc;}c=mix(c,b,k.on);if(k.on>.5)t=k.t;}
  return vec4(c*(1.-.35*R.w),t);}
`,
};
