// Deeper than everything else: hands on the rock, as many as leaves. The visitor lays their own among them, and somebody's breath, or their own, draws a line round it.
import { clouds, eye, path, mix, S, tell, AIR } from '../kit.js';
import { picture } from '../../life/hand.js';
// where the hands are: across, up, turned, how large
const HANDS = [[-3.5, 1.5, .25, .80], [-2.55, 2.55, -.2, .74], [-1.5, 1.75, .12, .82], [-.55, 2.75, -.35, .70], [.45, 1.95, .2, .78], [2.6, 2.6, -.15, .80], [3.6, 1.5, .4, .72], [2.35, .55, .1, .84], [3.7, -.15, -.3, .76], [-.75, .35, -.1, .74], [-2.3, .30, .35, .78], [-3.8, -.10, -.25, .70], [-1.55, -.85, .15, .56], [.25, -.95, -.2, .80], [2.0, -1.05, .3, .52], [-3.0, -1.35, 0, .74], [4.6, .8, .1, .8], [1.45, 3.4, .3, .6], [-4.7, 2.5, -.1, .76], [4.7, 2.9, .2, .7]];
export default {
  id: 'cave', quiet: 1, load: async (gl) => ({ uPrint: await picture(gl, 'print.webp', [255, 255, 255]) }),
  cam(p, s) { const T = s.tall, x = T ? 1.15 : -.55; const c = path([[-.2, [x, .7, -12, x, .7, 0]], [.27, [x, .6, -5.2, x, T ? .25 : .75, 0]], [.6, [x, .6, -4.7, x, T ? .25 : .75, 0]], [1.1, [x, .8, -9.5, x, .8, 0]]], p); return eye(c, s, .06, T ? 1.0 : 1.05); },
  look: (p, s) => ({ bloom: .9, echo: .06, expo: 1.75 - .6 * S(0, 1, s.cave?.on || 0), warm: .15, vig: .5, wide: .5 }),
  knobs: (p, s) => [s.cave?.k || 0, S(0, 1, s.cave?.on || 0), 0, 0], more: tell('cave'),
  dust: { a: 83, n: 1, size: 1.6, gain: 1, firm: 1 },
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
// how far from the edge of a hand, in the wall's own measure; nought inside
float hnd(vec2 q,vec4 a,bool left){vec2 e=rot(a.z)*(q-a.xy)/a.w;if(left)e.x=-e.x;vec2 u=vec2(e.x/1.60+.5,.5-e.y/1.82);if(u.x<.002||u.x>.998||u.y<.002||u.y>.998)return 9.;vec2 b=min(u,1.-u);return (texture(uPrint,u).r*255.-128.)/2.4*.005*a.w+.30*smoothstep(.13,.0,min(b.x,b.y))*step(.5,u.y*0.+1.)*smoothstep(1.02,.85,u.y);}
float rock(vec2 q){return .42*fbm2(q*.55+3.)+.16*fbm2(q*1.7)+.045*n2(q*6.)+.018*n2(q*17.);}
vec4 scene(vec3 ro,vec3 rd,vec2 uv){float K=uK.x,on=uK.y;float t=0.;vec3 P=ro;t=-ro.z/rd.z;for(int i=0;i<3;i++){P=ro+rd*t;t+=((.55-rock(P.xy)*1.1+.045*dot(P.xy-vec2(0.,.8),P.xy-vec2(0.,.8))*-1.)-P.z)/rd.z*.8;}P=ro+rd*t;vec2 q=P.xy;float e=.025;float h=rock(q);vec3 N=normalize(vec3((rock(q+vec2(e,0.))-h)/e*-1.1,(rock(q+vec2(0.,e))-h)/e*-1.1,-1.));
  // the stone itself, wet in places, with a skin of white
  float a=n2(q*2.1+5.)*.6+n2(q*7.)*.4,s=n2(q*31.);vec3 al=mix(vec3(.36,.23,.15),vec3(.66,.50,.36),a)*(.80+.3*s);al=mix(al,vec3(.74,.68,.58),smoothstep(.55,.8,fbm2(q*.8+9.))*.6);
  float gl=0.,own=0.;vec4 me=vec4(1.15,.62,.06,1.06);
  for(int i=0;i<${HANDS.length};i++){float d=hnd(q,HS[i],i%3!=0),r=h1(float(i)*3.3);if(d>8.)continue;float m=exp(-max(d,0.)*(3.6+3.*r))*smoothstep(-.012,.020,d)*smoothstep(.235,.05,d)*smoothstep(-1.02,-.55,(q.y-HS[i].y)/HS[i].w)*(.62+.6*n2(q*13.+float(i)*9.))*(.75+.35*step(.45,h2(floor(q*70.))));vec3 oc=r<.55?vec3(.40,.085,.040):r<.8?vec3(.16,.055,.050):vec3(.55,.24,.055);float fade=.55+.45*h1(float(i)*7.);al=mix(al,oc*(.7+.4*s),sat(m*2.3)*fade);{float o=smoothstep(float(i)/24.,float(i)/24.+.2,on*1.2)*smoothstep(-1.02,-.5,(q.y-HS[i].y)/HS[i].w);gl+=o*exp(-max(d,0.)*16.)*step(0.,d)*smoothstep(.235,.05,d)*(.34+.12*sin(uT*.9+float(i)));if(d<0.)al=mix(al,al*1.5+.12,o);}}
  {float d=hnd(q,me,false);if(d<8.){float th=.35*n2(q*9.)+.35*h2(floor(q*60.)),m=exp(-max(d,0.)*3.0)*smoothstep(-.012,.018,d)*smoothstep(.245,.06,d)*smoothstep(-.98,-.55,(q.y-me.y)/me.w)*smoothstep(th,th+.4,K*1.5);al=mix(al,vec3(.62,.115,.040)*(.75+.4*s),sat(m*1.6));
      // and until then, the hand itself on the stone: only its warmth
      own=(1.-on)*smoothstep(.02,-.03,d);float wr=smoothstep(-.98,-.5,(q.y-me.y)/me.w);gl+=wr*((exp(-abs(d)*13.)*.6+.4*exp(-abs(d)*60.))*(.5+.8*n2(q*9.+uT*.3))*(.20+.4*uPart[1].y)*(1.-K)+on*exp(-max(d,0.)*11.)*smoothstep(.245,.06,d)*step(0.,d)*.75);}}
  // one fire, low on the left, and it doesn't stand still
  float fl=.86+.09*sin(uT*8.3)+.06*sin(uT*13.7+1.)+.05*n2(vec2(uT*6.,1.));vec3 L=vec3(-3.4+.12*sin(uT*7.),-2.3,-2.2)-P;float d2=dot(L,L),li=sat(dot(N,normalize(L))*.75+.25)*fl*9./(3.+d2);vec3 L2=vec3(1.2,.9,-3.4)-P;float l2=sat(dot(N,normalize(L2)))/(1.+dot(L2,L2)*.35);
  vec3 c=al*(vec3(1.,.50,.20)*li*3.2+vec3(.95,.62,.40)*l2*(1.1+.5*K+1.0*on)+vec3(.05,.045,.07));c*=.5+.5*smoothstep(.10,.55,h);c=mix(c,c*.45+vec3(.42,.20,.12)*.22,own*.8);
  c+=vec3(1.,.50,.20)*gl*.75;c+=pow(sat(dot(reflect(rd,N),normalize(L))),24.)*vec3(1.,.55,.25)*.22*fl*smoothstep(.5,.8,n2(q*1.3+20.));
  // the mouth of the passage we came through
  float r=length((uv-vec2(0.,.02))*vec2(.62,1.))+.10*(n2(uv*3.+4.)-.5)+.05*(n2(uv*9.)-.5),op=mix(.62,1.75,smoothstep(-12.,-6.5,ro.z));c*=smoothstep(op,op-.22,r);return vec4(c*(1.-.2*uPart[0].w),t);}
`,
};
