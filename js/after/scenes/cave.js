// Deeper than everything else: hands on the rock, as many as leaves. The visitor lays their own among them, and somebody's breath, or their own, draws a line round it.
import { clouds, eye, path, mix, S, tell, AIR } from '../kit.js';
import { picture } from '../../life/hand.js';
// where the hands are: across, up, turned, how large
const HANDS = [[-3.5, 1.5, .25, .80], [-2.55, 2.55, -.2, .74], [-1.5, 1.75, .12, .82], [-.55, 2.75, -.35, .70], [.45, 1.95, .2, .78], [2.6, 2.6, -.15, .80], [3.6, 1.5, .4, .72], [2.35, .55, .1, .84], [3.7, -.15, -.3, .76], [-.75, .35, -.1, .74], [-2.3, .30, .35, .78], [-3.8, -.10, -.25, .70], [-1.55, -.85, .15, .56], [.25, -.95, -.2, .80], [2.0, -1.05, .3, .52], [-3.0, -1.35, 0, .74], [4.6, .8, .1, .8], [1.45, 3.4, .3, .6], [-4.7, 2.5, -.1, .76], [4.7, 2.9, .2, .7]];
export default {
  id: 'cave', quiet: 1, load: async (gl) => ({ uPrint: await picture(gl, 'print.webp', [255, 255, 255]) }),
  cam(p, s) { const T = s.tall, x = T ? 1.15 : -.55; const c = path([[-.2, [x, .7, -12, x, .7, 0]], [.16, T ? [.5, .5, -2.9, .3, .6, 0] : [1.7, .1, -2.1, .3, .85, 0]], [.32, [x - 1.3, 1.1, -3.7, x * .4, T ? .4 : .8, 0]], [.46, [x, .6, -5.2, x, T ? .25 : .75, 0]], [.7, [x, .6, -4.7, x, T ? .25 : .75, 0]], [1.1, [x, .8, -9.5, x, .8, 0]]], p); return eye(c, s, .06, T ? 1.0 : 1.05); },
  look: (p, s) => ({ bloom: .9, echo: .14 + .1 * S(0, 1, s.cave?.on || 0), expo: 1.12, warm: .08, vig: .5, wide: .4, trip: .12 }),
  knobs: (p, s) => [s.cave?.k || 0, S(0, 1, s.cave?.on || 0), 0, 0], more: tell('cave'),
  dust: { a: 83, n: 1, size: 1.2, gain: 1.2, firm: 1 },
  grain: {
    seat: `
vec3 mine(vec4 h,vec2 gid,out float lum){vec4 M=uPart[1],R=uPart[0],g=more4(gid,5.);vec3 p;float k=M.x,on=uK.y;
  if(h.w<.40){ // colour blown from a mouth, all round the hand
    float u=fract(h.x*7.+uT*(.9+.6*g.x));vec2 b=vec2(cos(g.y*6.28318),sin(g.y*6.28318))*(.25+1.0*g.z);p=mix(vec3(1.7,-.6,-3.2),vec3(1.15+b.x,.62+b.y*1.15,-.12),u);p.y-=u*u*.12;p+=(g.zwx-.5)*.12*u;lum=(.20+.5*g.w)*M.y*(1.-u*.5)*smoothstep(0.,.35,u);return p;}
  if(h.w<.66){ // sparks of the fire below
    float u=fract(h.x+uT*(.10+.16*g.x));p=vec3(-3.4+(g.y-.5)*(1.+3.*u)+.35*sin(uT*1.3+g.z*30.+u*6.),-2.4+u*6.*(.4+.6*g.z),-1.6+.6*(g.w-.5));lum=10.+(1.8*g.w*g.w)*(1.-u)*(1.-u);return p;}
  p=vec3((h.x*2.-1.)*6.,-2.+6.*h.y,-4.+3.8*h.z);p.x+=.3*sin(uT*.2+g.y*30.);p.y+=.2*sin(uT*.17+g.x*30.);lum=20.+.14+.5*step(.94,g.z)+.6*on*step(.8,g.w);return p;}`,
    tone: `ink=0.;thin=1.;c=tone<.5?mix(vec3(.75,.18,.06),vec3(1.,.36,.14),h.y):tone<1.5?mix(vec3(1.,.36,.08),vec3(1.,.72,.30),h.y):vec3(1.,.66,.40);`,
  },
  frag: `${AIR}uniform sampler2D uPrint;
const vec4 HS[${HANDS.length}]=vec4[${HANDS.length}](${HANDS.map((a) => `vec4(${a.map((v) => v.toFixed(3)).join()})`).join()});
const vec4 ME=vec4(1.15,.62,.06,1.06);
// how far from the edge of a hand, in the wall's own measure; nought inside
float hnd(vec2 q,vec4 a,bool left){vec2 e=rot(a.z)*(q-a.xy)/a.w;if(left)e.x=-e.x;vec2 u=vec2(e.x/1.60+.5,.5-e.y/1.82);if(u.x<.002||u.x>.998||u.y<.002||u.y>.998)return 9.;vec2 b=min(u,1.-u);return (texture(uPrint,u).r*255.-128.)/2.4*.005*a.w+.30*smoothstep(.13,.0,min(b.x,b.y))*smoothstep(1.02,.85,u.y);}
float rock(vec2 q){return .42*fbm2(q*.55+3.)+.16*fbm2(q*1.7)+.045*n2(q*6.)+.018*n2(q*17.);}
// they lean on the other side of the stone, one after another, as if it were a curtain
float lean(int i){float f=float(i);return pow(.5+.5*sin(uT*.75-f*1.9-length(HS[i].xy-ME.xy)*.9),3.)*(.55+.45*uK.y);}
float wrist(vec2 q,vec4 a){return ss(-.92,-.30,dot(q-a.xy,vec2(sin(a.z),cos(a.z)))/a.w);}
float press(vec2 q){float h=0.;for(int i=0;i<${HANDS.length};i++){vec2 o=abs(q-HS[i].xy);if(max(o.x,o.y)>1.1)continue;float d=hnd(q,HS[i],i%3!=0);if(d<.2)h+=ss(.10,-.11,d)*lean(i)*wrist(q,HS[i])*.17;}
  float d=hnd(q,ME,false);if(d<.2)h+=ss(.10,-.12,d)*wrist(q,ME)*(.10+.12*uPart[1].y+.10*uK.y);return h;}
vec4 scene(vec3 ro,vec3 rd,vec2 uv){float K=uK.x,on=uK.y,t=-ro.z/rd.z;vec3 P=ro;for(int i=0;i<3;i++){P=ro+rd*t;vec2 b=P.xy-vec2(0.,.8);t+=((.55-rock(P.xy)*1.1-.045*dot(b,b))-P.z)/rd.z*.8;}P=ro+rd*t;vec2 q=P.xy;float e=.014,h=rock(q),hp=press(q);
  vec2 dr=vec2(rock(q+vec2(.03,0.))-h,rock(q+vec2(0.,.03))-h)/.03,dh=vec2(press(q+vec2(e,0.))-hp,press(q+vec2(0.,e))-hp)/e;vec3 N=normalize(vec3(dr*-1.1-dh*1.5,-1.));
  float a=n2(q*2.1+5.)*.6+n2(q*7.)*.4,s=n2(q*31.),gr=h2(floor(q*190.));vec3 al=mix(vec3(.22,.12,.085),vec3(.50,.33,.21),a)*(.75+.35*s);al=mix(al,vec3(.60,.52,.44),smoothstep(.55,.8,fbm2(q*.8+9.))*.5);
  // the stone remembers being water: its levels go over it, slowly, like the rings round something dropped
  float lv=h*15.+hp*13.-uT*.10,w=.05,li=thr(abs(fract(lv)-.5),w);float rn=length(q-ME.xy);vec3 gl=mix(vec3(1.,.34,.10),hue(.10+h*1.1),.55)*li*(.015+.20*exp(-rn*.55)*pow(.5+.5*sin(rn*1.5-uT*.9),5.)+.14*on);
  for(int i=0;i<${HANDS.length};i++){vec2 o=abs(q-HS[i].xy);if(max(o.x,o.y)>1.2)continue;float d=hnd(q,HS[i],i%3!=0),f=float(i),r=h1(f*3.3);if(d>8.)continue;float wr=wrist(q,HS[i]),m=exp(-max(d,0.)*(3.6+3.*r))*smoothstep(-.012,.020,d)*smoothstep(.235,.05,d)*wr*(.62+.6*n2(q*13.+f*9.))*(.75+.35*step(.45,gr));vec3 oc=r<.55?vec3(.55,.085,.030):r<.8?vec3(.30,.040,.085):vec3(.70,.30,.045);al=mix(al,oc*(.7+.4*s),sat(m*2.4)*(.65+.35*h1(f*7.)));
    float lit=ss(f/26.,f/26.+.2,on*1.25),L=lean(i),ed=thr(d,.012)*wr;vec3 k=mix(vec3(1.,.42,.12),r>.86?vec3(.55,.62,.75):vec3(1.,.26+.5*h1(f*5.7),.10+.20*h1(f*8.1)),.55);gl+=k*(ed*(.10+.34*L+.12*lit)+exp(-max(d,0.)*13.)*step(0.,d)*smoothstep(.235,.03,d)*wr*(.24*L+.34*lit)*(.35+1.1*n2(q*15.+f*4.))+thr(abs(fract(max(d,0.)*17.-uT*.8-r)-.5),.10)*step(.0,d)*smoothstep(.235,.03,d)*wr*(.08*L+.10*lit));
    if(d<0.){float in_=ss(0.,-.15,d);gl+=mix(k,vec3(1.,.60,.26),in_*.6)*wr*in_*(.30*L+.62*lit*(.55+.45*L))*(.45+.8*gr)*(.7+.5*sat(N.x*-.8+.6));}}
  {float d=hnd(q,ME,false);if(d<8.){float wr=wrist(q,ME),th=.35*n2(q*9.)+.35*gr,m=exp(-max(d,0.)*3.0)*smoothstep(-.012,.018,d)*smoothstep(.245,.06,d)*wr*smoothstep(th,th+.4,K*1.5);al=mix(al,vec3(.95,.14,.035)*(.75+.4*s),sat(m*1.7));
      // one's own hand on the stone: a warmth, and then a line round it that stays
      vec3 k=mix(vec3(1.,.72,.40),vec3(1.,.30,.10),K);gl+=k*wr*(thr(d,.010)*(.6+.8*uPart[1].y+.5*on)+exp(-abs(d)*11.)*(.16+.35*uPart[1].y+.35*on)+thr(abs(fract(max(d,0.)*15.-uT*1.1)-.5),.12)*step(0.,d)*smoothstep(.245,.03,d)*(.25+.5*uPart[1].y+.4*on));if(d<0.)gl+=mix(k,vec3(1.,.70,.36),.5)*wr*ss(0.,-.15,d)*(.26+.10*sin(uT*1.6)+.35*uPart[1].y+.30*on)*(.45+.8*gr);}}
  // one fire, low on the left, and it doesn't stand still
  float fl=.80+.13*sin(uT*8.3)+.09*sin(uT*13.7+1.)+.12*n2(vec2(uT*5.,1.));vec3 L=vec3(-3.4+.35*sin(uT*5.),-2.2+.2*sin(uT*6.3),-1.7)-P;float d2=dot(L,L),d1=sat(dot(N,normalize(L)))*fl*13./(4.0+d2);vec3 L2=vec3(2.6*sin(uT*.23)+1.,2.6,-1.5)-P;float l2=sat(dot(N,normalize(L2)))/(1.+dot(L2,L2)*.30);
  vec3 c=al*(vec3(1.,.50,.20)*d1*3.9+vec3(.22,.24,.85)*l2*.85+vec3(.018,.012,.026));c*=.42+.58*smoothstep(.10,.55,h);c*=.65+.6*gr;c+=gl*(.65+.5*fl);
  c+=pow(sat(dot(reflect(rd,N),normalize(L))),18.)*vec3(1.,.60,.28)*.55*fl*smoothstep(.45,.75,n2(q*1.3+20.));
  // the teeth of the cave, hanging and standing between us and the wall
  for(int i=0;i<3;i++){float f=float(i),z=-1.1-.75*f,g=(z-ro.z)/rd.z;vec2 p=ro.xy+rd.xy*g;float cw=1.15-.2*f,j=floor(p.x/cw),x=(fract(p.x/cw)-.5)*cw,r=h1(j*3.1+f*17.),r2=h1(j*7.3+f*5.),up=3.35-1.5*r*r-.25*f,dn=-1.55+.9*r2*r2;x+=.10*sin(p.y*3.+r*9.);float wd=(.05+.24*r),d=min(abs(x)-wd*ss(up-.0,up+1.6,p.y)-.0,9.);if(p.y<up)d=length(vec2(x,p.y-up));float d_=abs(x)-(.05+.22*r2)*ss(dn,dn-1.3,p.y);if(p.y>dn)d_=length(vec2(x,p.y-dn));d=min(d,d_);if(abs(p.x)>1.6+.5*f){float m=ss(.012,-.012,d);c=mix(c,vec3(.010,.005,.008)+vec3(1.,.40,.12)*fl*ss(-.09,0.,d)*.42*sat(.7-.25*(p.x+1.))+vec3(.22,.20,.8)*ss(-.05,0.,d)*.20,m);if(m>.5)t=g;}}
  // the mouth of the passage we came through
  float r=length((uv-vec2(0.,.02))*vec2(.62,1.))+.10*(n2(uv*3.+4.)-.5)+.05*(n2(uv*9.)-.5),op=mix(.62,1.75,smoothstep(-12.,-6.5,ro.z));c*=smoothstep(op,op-.22,r);return vec4(c*(1.-.2*uPart[0].w),t);}
`,
};
