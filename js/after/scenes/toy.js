// A yellow animal that never grew old, on a sea that is full of them. What it was for: a god, a guide, or a hand held out over deep water.
import { clouds, eye, path, mix, S, tell, AIR } from '../kit.js';
export default {
  id: 'toy', load: clouds('duck'), folk: ['walk', 'run'], quiet: 1,
  cam(p, s) { const T = s.tall, o = s.toy || {}, r = o.read || [0, 0, 0], x = T ? 0 : -1.7; let c = path([[-.2, [x, 6.5, -11, x, .6, 4]], [.24, [x, 1.15, -5.6, x, T ? .5 : 1.0, 2]], [1.1, [x, 1.3, -5.2, x, T ? .5 : 1.0, 2]]], p);
    const w = [T ? [0, 1.0, -9, 0, 5.4, 20] : [-4.4, .9, -9, -5.0, 5.2, 20], T ? [0, 2.4, -7.5, 0, 1.2, 14] : [-2.6, 2.2, -6.6, -3.0, 1.9, 14], T ? [0, -5.4, -4.6, 0, -1.6, 2] : [-1.9, -5.0, -3.8, -1.9, -1.4, 2]]; for (let i = 0; i < 3; i++) c = mix(c, w[i], S(0, 1, r[i])); return eye(c, s, .05, T ? .85 : 1.05); },
  look: (p, s) => { const r = s.toy?.read || [0, 0, 0]; return { bloom: .85 + .4 * r[1], echo: .05 * r[1], expo: 1.02, warm: .1 * (1 - r[1]), vig: .30 + .16 * r[1], wide: 1 }; },
  knobs: (p, s) => [s.toy?.k || 0, S(0, 1, s.toy?.on || 0), 0, 0], more: tell('toy'),
  dust: { a: 76, n: 1, size: 1.8, gain: 1, firm: 1 },
  grain: {
    seat: `
float swell(vec2 q){return .16*sin(q.x*.55+uT*.7)+.11*sin(q.y*.8-uT*.9+q.x*.3)+.05*sin(q.x*1.9+q.y*1.3+uT*1.6);}
vec3 mine(vec4 h,vec2 gid,out float lum){vec4 R=uPart[0],M=uPart[1],g=more4(gid,5.);vec3 n,p;float k=uK.x,v0=M.y;
  float pe=R.z*.16+R.x*.20;if(h.w>1.-pe){if(R.z>R.x){ // under the surface: a child, going up
      vec3 q=body(uFolk1,uTri1,uKeys.y,g,uT*.35,6.,n);q=q*1.5-vec3(0.,1.2,0.);float a=1.05+.12*sin(uT*.6);q.xy=trn(q.xy,a);n.xy=trn(n.xy,a);p=q+vec3(-.9,-2.7+.18*sin(uT*.5),.2);vec2 l=lit2(p,n,vec3(.1,1.,.1));lum=g.z*.7<l.y?20.+.5+1.3*l.y:30.+.10+.55*sat_(n.y);if(g.w>R.z*(1.-R.w)*1.3)lum=0.;return p;}
    // on the shallows before the great one: some of them, small and close together
    float j=fract(h.w*197.7),N=26.,i=floor(j*N);vec3 q=body(uFolk0,uTri0,uKeys.x,g,uT*.10+i*.3,i,n);float yw=1.5708+(h1(i*3.)-.5)*.5;bow(q,n,.35*step(.4,h1(i*7.)));q.xz=trn(q.xz,yw);n.xz=trn(n.xz,yw);p=q*.78+vec3(uTall>.5?(h1(i*5.)*2.-1.)*4.:-1.2+6.*h1(i*5.),-.05,3.5+6.*h1(i*9.));vec2 l=lit2(p,n,vec3(0.,.4,1.));lum=g.z*.8<l.y?40.+.4+l.y:50.+.10+.35*sat_(n.y+.3)+.30*smoothstep(.9,0.,q.y);if(g.w>R.x*(1.-R.w)*1.3)lum=0.;return p;}
  if(h.w<.84){float w=h.w/.84,N=44.,i=w<.30?0.:1.+floor((w-.30)/.70*N);vec4 a=pick(0,1,g.xy,n);p=a.xyz;float s=1.25,yw=.5+.15*sin(uT*.3);vec3 c=vec3(0.,0.,1.6);float gone=0.;
    if(i>.5){float r=fract(i*.61803+.1),q=(i-.5)/N,z=1.+pow(q,1.5)*40.;c=vec3((r*2.-1.)*(3.6+z*.95),0.,1.5+z);if(abs(c.x)<1.9&&c.z<7.)c.x+=sign(c.x+.01)*2.2;yw=h1(i*7.)*6.28+.1*uT*(h1(i*9.)-.5);s=.62+.25*h1(i*5.);gone=step(.10+.95*k,h1(i*11.));if(R.x>.25&&abs(c.x)<8.5&&c.z>5.)gone=1.;
      // none of them behind the one we are looking at, and none under the words
      if(R.y<.5){vec2 e=(c.xz-uRo.xz),b=vec2(0.,1.6)-uRo.xz;float an=atan(e.x,e.y)-atan(b.x,b.y),wd=1.35/max(length(b),1.);if(abs(an)<wd+.5/length(e)&&e.y>0.)gone=1.;if(uTall<.5&&atan(e.x,e.y)<mix(-.02,.10,R.x)&&(c.z<30.||R.x>.25))gone=1.;}
      // or in one line, every one of them looking the same way
      float m=R.y,u=mod(i*1.55+uT*.35,68.);vec3 e=vec3(2.6*sin(u*.17)*(1.-u/90.)-.3,0.,-2.+u);c=mix(c,e,m);yw=mix(yw,-1.35+.35*cos(u*.17),m);s=mix(s,.55,m);gone*=1.-m;}
    else{c.y+=R.x*1.2;s=mix(s,8.6,R.x);c.z+=17.*R.x;yw=mix(yw,2.55+.05*sin(uT*.2),R.x);c=mix(c,vec3(-.2,0.,2.6),R.y);}
    float hop=(i<.5?1.:.6)*v0*.35*sin(uT*9.+i);p.y+=.46;vec2 ti=vec2(.10*sin(uT*.9+i*2.)+hop*.6,.08*sin(uT*1.1+i*3.));p.xy=trn(p.xy,ti.x);n.xy=trn(n.xy,ti.x);p.yz=trn(p.yz,ti.y);n.yz=trn(n.yz,ti.y);p.xz=trn(p.xz,yw);n.xz=trn(n.xz,yw);p=p*s+c;p.y+=swell(c.xz)*(1.-R.x*step(i,.5))+hop*.25;
    if(gone>.5){lum=0.;return vec3(0.,-60.,0.);}vec3 v=normalize(uRo-p),sun=normalize(vec3(-.55,.62,.35));float nv=abs(dot(n,v)),ri=pow(1.-nv,2.),d=dot(n,sun),be=smoothstep(.62,.80,a.x)*step(a.y,.55);
    // three thousand years of sun and salt: chalk on whatever looks up, scuffs, a net of fine cracks, weed along the waterline
    float b1=sin(a.x*11.+3.*sin(a.y*7.+a.z*5.))*sin(a.z*13.+2.*sin(a.x*9.)),cr=abs(sin(a.x*17.+4.*sin(a.y*6.)+3.*sin(a.z*11.))+.6*sin(a.y*23.+3.*sin(a.x*13.))),ch=smoothstep(.1,.9,b1*.6+n.y*.75),wl=smoothstep(.10,-.12,a.y+.46+.05*b1-.10);
    float day=.12+.72*sat_(d)+.22*sat_(n.y)+.08*sat_(-n.y)+.55*ch*g.z*(.4+.6*sat_(d+.2));day=day*(.72+.28*smoothstep(.03,.16,cr))*(1.-.35*wl)+.16+.5*ri*g.w;if(R.z<.02&&p.y<swell(p.xz)*(1.-R.x*step(i,.5))-.03){lum=0.;return p;}lum=(be>.5?10.:0.)+min(day,1.4)+.35*ri*sat_(d+.4);
    // at night they carry their own light; from below they are shadows with a bright rim
    if(R.y>.02)lum=(g.z<R.y)?60.+.25+1.5*ri+.35*g.w:lum;if(R.z>.02&&g.z<R.z)lum=g.w<ri*1.2?70.+.6+ri:80.+.10+.25*sat_(n.y);if(R.w>.01)lum=floor(lum*.1)*10.+fract(lum*.1)*10.*(1.-.75*R.w*step(max(R.y,R.z),.5));return p;}
  // spray, or bubbles
  float z=-3.+24.*h.x*h.x;p=vec3((h.y*2.-1.)*(4.+z*.6),h.z*2.2,z);if(R.z>.4){p=vec3((h.y*2.-1.)*5.,-6.+mod(h.z*6.+uT*(.3+.5*g.x),6.),h.x*8.-2.);p.x+=.1*sin(uT*3.+g.y*40.);lum=90.+.4+.8*step(.9,g.z);return p;}
  p.y=.10+swell(p.xz);float gl=pow(sat_(sin(uT*(1.+2.*g.x)+g.y*70.)),14.);lum=90.+(.15+1.9*gl)*(g.z>.4?1.:0.);return p;}`,
    tone: `ink=tone>8.5||tone>5.5&&tone<6.5?0.:tone>1.5&&tone<5.5?1.6:1.9;thin=1.;c=tone<.5?mix(vec3(1.15,.60,.02),vec3(1.45,1.05,.12),h.y):tone<1.5?mix(vec3(1.05,.20,.03),vec3(1.2,.34,.06),h.y):tone<2.5?vec3(.75,1.1,1.15):tone<3.5?vec3(.05,.17,.24):tone<4.5?vec3(1.35,1.05,.62):tone<5.5?mix(vec3(.34,.19,.13),vec3(.56,.32,.18),h.y):tone<6.5?mix(vec3(1.,.52,.12),vec3(1.,.82,.36),h.y):tone<7.5?vec3(.85,1.15,1.1):tone<8.5?vec3(.20,.24,.16):vec3(.95,1.,.98);`,
  },
  frag: `${AIR}
float swell(vec2 q){return .16*sin(q.x*.55+uT*.7)+.11*sin(q.y*.8-uT*.9+q.x*.3)+.05*sin(q.x*1.9+q.y*1.3+uT*1.6);}
const vec3 SU=vec3(-.545,.42,.725);
vec3 day(vec3 rd,float god){float y=max(rd.y,0.);vec3 c=mix(vec3(.62,.86,.92),vec3(.07,.33,.66),pow(smoothstep(0.,.75,y),.75));vec3 s=normalize(vec3(-.55,.62,.35));c+=vec3(1.,.78,.45)*pow(max(dot(rd,s),0.),9.)*.55;
  // towers of cloud on the rim of the sea
  vec2 q=vec2(atan(rd.x,rd.z)*3.2,rd.y*4.6);float n=fbm2(q*1.4+vec2(uT*.006,0.)),b=n*1.15-(q.y-.18)*.60-.22*smoothstep(.0,.16,.10-q.y),m=smoothstep(.36,.46,b),li=fbm2(q*1.4+vec2(-.16+uT*.006,.20));vec3 cl=mix(vec3(.42,.58,.76),vec3(1.22,1.10,.95),smoothstep(-.10,.16,n-li+.06));cl=mix(cl,vec3(.72,.88,.94),smoothstep(.35,.0,q.y)*.7);c=mix(c,cl,m*smoothstep(1.7,.9,q.y));
  if(god>.01){vec3 g=mix(vec3(1.25,.70,.30),vec3(.30,.20,.38),smoothstep(0.,.75,y));vec2 e=vec2(rd.x/rd.z*30.-0.,rd.y/rd.z*30.-9.5);float r=length(e),a=atan(e.y,e.x);g+=vec3(1.,.70,.30)*(.8*exp(-r*.10)+.5*smoothstep(.5,.0,abs(r-10.5))+.10*smoothstep(.0,.9,sin(a*24.+uT*.05))*smoothstep(9.,12.,r)*exp(-r*.05));g=mix(g,cl*vec3(1.2,.72,.52),m*.6);c=mix(c,g,god);}return c;}
vec3 dark(vec3 rd){float y=max(rd.y,0.);vec3 c=mix(vec3(.045,.10,.17),vec3(.006,.012,.045),smoothstep(0.,.6,y))+vec3(.8,.9,1.)*stars(rd,55.)*smoothstep(.02,.15,y)*1.2;vec2 q=rd.xy*rot(.7);c+=vec3(.12,.13,.26)*exp(-q.y*q.y*9.)*fbm2(q*5.);vec3 mo=normalize(vec3(-.25,.30,1.));float d=dot(rd,mo);c+=vec3(1.1,1.05,.85)*smoothstep(.9993,.9996,d)+vec3(.3,.36,.5)*pow(max(d,0.),60.)*.5;return c;}
vec3 below(vec3 ro,vec3 rd,vec2 uv){float t=rd.y>0.?-ro.y/rd.y:60.;vec3 deep=mix(vec3(.004,.045,.10),vec3(.02,.30,.38),smoothstep(-.8,.8,rd.y)),c=deep;if(rd.y>0.){vec3 P=ro+rd*t;vec2 q=P.xz;float a=n2(q*1.3+uT*.35),b=n2(q*2.9-uT*.5),w=abs(a-.5)*2.,ca=pow(1.-min(1.,abs(a+b-1.)*2.6),4.);float win=smoothstep(7.5,2.5,length(q-ro.xz));c=mix(deep*1.3,vec3(.42,.95,.92)*(.55+.5*w),win*.85)+vec3(.8,1.,.85)*ca*(.25+.5*win);c=mix(deep,c,exp(-t*.075));}
  float r=0.;vec2 e=uv*rot(-.22);for(int i=0;i<3;i++){float f=float(i);r+=smoothstep(.5,.9,n2(vec2(e.x*(3.+2.*f)/(1.3-uv.y*.6)+f*9.,uT*.12+f*3.)));}return c+vec3(.18,.55,.52)*r*.22*smoothstep(-.9,.9,uv.y);}
vec4 scene(vec3 ro,vec3 rd,vec2 uv){vec4 R=uPart[0];float D=R.w;vec3 a=vec3(0);float t=90.;
  if(ro.y<0.)return vec4(below(ro,rd,uv)*(1.-.55*D),rd.y>0.?-ro.y/rd.y+.6:60.);
  vec3 c=day(rd,R.x);if(R.y>.005)c=mix(c,dark(rd),R.y);
  if(rd.y<-.002){float g=-ro.y/rd.y;for(int i=0;i<3;i++){vec2 q=ro.xz+rd.xz*g;g=(swell(q)*exp(-g*.02)-ro.y)/rd.y;}vec2 q=ro.xz+rd.xz*g;float fa=exp(-g*.035),e=.05;vec2 n=vec2(swell(q+vec2(e,0.))-swell(q-vec2(e,0.)),swell(q+vec2(0.,e))-swell(q-vec2(0.,e)))/(2.*e)*fa;n+=(vec2(n2(q*vec2(1.6,2.6)+uT*.5),n2(q*vec2(1.7,2.4)-uT*.45+9.))-.5)*.34*fa+(vec2(n2(q*6.+uT),n2(q*6.-uT*.9+5.))-.5)*.16*fa*fa;
    // the ring that goes out when it is touched
    vec4 M=uPart[1];float rr=length(q-vec2(0.,1.6)),ag=(1.-M.y)*5.;n+=normalize(q-vec2(0.,1.6)+1e-3)*sin(rr*7.-ag*7.)*exp(-pow((rr-ag*1.1)*1.1,2.))*M.y*.5;
    vec3 N=normalize(vec3(-n.x,1.,-n.y)),r=reflect(rd,N);r.y=abs(r.y)+.002;float fr=.03+.97*pow(1.-sat(dot(-rd,N)),4.);vec3 sk=day(r,R.x),wa=mix(vec3(.01,.22,.32),vec3(.05,.55,.55),sat(.35+swell(q)*1.6+n.y*.8))*(.55+.5*fa);
    // light on the bottom, where it is shallow
    float ca=pow(1.-min(1.,abs(n2(q*1.7+n*2.+uT*.2)+n2(q*2.3-uT*.23)-1.)*2.4),4.);wa+=vec3(.35,.75,.55)*ca*.30*fa;if(R.x>.01){wa=mix(wa,vec3(.30,.17,.14)+vec3(.5,.3,.15)*ca*.3,R.x*.8);}
    if(R.y>.005){sk=mix(sk,dark(r)*1.2,R.y);wa=mix(wa,vec3(.004,.020,.040),R.y);float u=q.y+2.,cx=2.6*sin(u*.17)*(1.-u/90.)-.3;wa+=vec3(1.,.56,.16)*exp(-abs(q.x-cx)*1.3)*(.35+.7*n2(q*vec2(3.,1.)+uT*.4))*.55*exp(-max(u-50.,0.)*.1)*R.y*(1.-D);}
    c=mix(c,mix(wa,sk,fr),1.);vec3 s=normalize(vec3(-.55,.62,.35));c+=vec3(1.4,1.2,.85)*pow(max(dot(r,s),0.),260.)*2.*(1.-R.y);
    c=mix(c,mix(mix(vec3(.62,.86,.92),vec3(1.25,.70,.30),R.x),vec3(.045,.10,.17),R.y),1.-exp(-g*.010));t=g+.5;}
  // when the thought is over the weather turns
  float gr=dot(c,vec3(.3,.5,.2));c=mix(c,vec3(gr)*vec3(.50,.60,.70),D*.75*(1.-R.y));return vec4(c,t);}
`,
};
