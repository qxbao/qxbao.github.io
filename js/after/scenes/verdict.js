// What the visitor has made of us: one figure, put together from everything that was dug up.
import { clouds, eye, path, S, tell, AIR } from '../kit.js';
export default {
  id: 'verdict', load: clouds('watch', 'key', 'duck', 'plastic', 'phone', 'horn'), folk: ['walk'], quiet: 1,
  cam(p, s) { const T = s.tall, x = T ? 0 : -3.6; const c = path([[-.2, [x, 14, -24, x, 9, 6]], [.24, [x, 1.5, -11, x, T ? 5.0 : 6.0, 6]], [.7, [x, 1.4, -9.5, x, T ? 5.0 : 6.1, 6]], [1.1, [x, 1.2, -19, x, 7.5, 6]]], p); return eye(c, s, .05, T ? .82 : 1.05); },
  look: () => ({ bloom: 1.0, echo: .05, expo: 1.05, warm: .05, vig: .4, wide: .8 }),
  knobs: (p) => [S(-.05, .42, p), S(.80, 1.02, p), 0, 0], more: tell('verdict'),
  dust: { a: 85, n: 1, size: 1.7, gain: 1, firm: 1 },
  grain: {
    seat: `
vec3 mine(vec4 h,vec2 gid,out float lum){vec4 g=more4(gid,5.);vec3 n,p,m;float k=uK.x,off=uK.y;vec3 L=normalize(vec3(-.55,.45,-.55)),B=normalize(vec3(.5,.35,.9));
  if(h.w<.58){ // a body made of pieces: every patch of skin is a splinter of something else
    vec3 q=body(uFolk0,uTri0,uKeys.x,g,.13,2.,n);vec3 id=floor(q*vec3(7.,6.,7.)+.35*sin(q.yzx*19.));float r=h2(id.xy+id.z*17.),r2=h2(id.yz+id.x*13.+5.);vec3 fr=abs(fract(q*vec3(7.,6.,7.)+.35*sin(q.yzx*19.))-.5);float seam=smoothstep(.40,.47,max(fr.x,max(fr.y,fr.z)));q*=6.9;float yw=-1.32;q.xz=trn(q.xz,yw);n.xz=trn(n.xz,yw);
    float born=smoothstep(q.y/12.8*.6+.1*r,q.y/12.8*.6+.3+.1*r,k*1.02);q+=n*(r2-.4)*.34;vec3 far=vec3((r*2.-1.)*22.,-1.,(r2*2.-1.)*14.);float up=1.-pow(1.-born,3.);p=mix(far,q,up)+vec3(1.8,sin(born*3.14159)*3.,6.);p+=(q*vec3(.5,.3,.5)+vec3(6.*(r-.5),7.*r2*off,5.*(r2-.5)))*off*1.6;
    float d=sat_(dot(n,L)),ri=pow(1.-abs(dot(n,normalize(uRo-p))),2.),t=r<.34?0.:r<.44?1.:r<.68?2.:r<.92?3.:6.;float gr=.70+.30*sin(q.y*(5.+9.*r2)+r*40.+q.x*13.*r);lum=t*10.+(.10+.62*d+.12*r2)*(1.-.60*seam)*gr+ri*(.45+1.6*sat_(dot(n,B)+.2));if(seam>.75&&g.w<.45)lum=10.+.9+.7*d;if(dot(n,normalize(uRo-p))<-.1||born<.01||p.y<.02)lum=0.;return p;}
  if(h.w<.80){ // and the things themselves, still on their way to it
    float j=fract(h.w*397.7),N=44.,i=floor(j*N),kd=mod(i,6.);vec4 a=pick(int(kd),6,g.xy,m);float z=floor(a.w+.5);if(kd>2.5&&kd<3.5&&z!=mod(floor(i/6.),3.)){lum=0.;return vec3(0.,-40.,0.);}float r=h1(i*1.31+.2),q=i/N,an=q*6.28318*3.+uT*.10+k*2.,R=(5.6-2.2*q+.5*(r-.5))*(1.+1.6*(1.-k)+3.*off);p=a.xyz*(kd>1.5&&kd<2.5?.34:.42+.20*r);float s1=i*1.7+uT*.12*(h1(i)-.5),s2=i*2.9;p.xz=trn(p.xz,s1);m.xz=trn(m.xz,s1);p.xy=trn(p.xy,s2);m.xy=trn(m.xy,s2);p+=vec3(1.8+cos(an)*R,1.2+13.*q*k+.2*sin(uT*.4+i),6.+sin(an)*R*.8);
    float d=sat_(dot(m,L))*.75+sat_(m.y)*.2,ri=pow(1.-abs(dot(m,normalize(uRo-p))),2.);lum=(kd<1.5?0.:kd<2.5?10.:kd<3.5?20.:kd<4.5?30.:0.)+.10+.8*d+ri*(.3+1.2*sat_(dot(m,B)+.2));return p;}
  if(h.w<.84){ // the visitor in front of it, by themselves, and their light
    vec3 q=ball(g.xyz);float r=.30*pow(g.w,.6);p=vec3(-2.6,1.25+.12*sin(uT*.7),-3.6)+q*r*(1.+.15*sin(uT*1.3+q.y*4.));lum=40.+.5+1.3*(1.-g.w);return p;}
  float z=-12.+34.*h.z;p=vec3((h.x*2.-1.)*(8.+(z+12.)*.6),mod(h.y*13.+uT*(.06+.1*g.x)*(1.+3.*off),13.),z);lum=50.+.15+.7*step(.94,g.z);return p;}`,
    tone: `ink=tone>3.5&&tone<5.5?0.:1.75;thin=1.;c=tone<.5?mix(vec3(.50,.30,.12),vec3(1.1,.76,.36),h.y):tone<1.5?mix(vec3(1.05,.62,.04),vec3(1.3,.96,.16),h.y):tone<2.5?mix(vec3(.66,.64,.62),vec3(1.,.98,.94),h.y):tone<3.5?mix(vec3(.10,.13,.20),vec3(.34,.42,.60),h.y):tone<4.5?vec3(.55,.95,1.):tone<5.5?vec3(1.,.80,.52):mix(vec3(.34,.06,.05),vec3(.80,.20,.12),h.y);`,
  },
  frag: `${AIR}
vec4 scene(vec3 ro,vec3 rd,vec2 uv){float y=max(rd.y,0.),off=uK.y;vec3 c=mix(vec3(.60,.31,.21),vec3(.085,.10,.19),smoothstep(0.,.36,y));c=mix(c,vec3(.022,.028,.060),smoothstep(.3,.9,y));vec3 s=normalize(vec3(.30,.42,1.));float d=max(dot(rd,s),0.);c+=vec3(.95,.60,.36)*(pow(d,7.)*.42+pow(d,40.)*.5);
  // smoke of a place that has been dug for a long time
  for(int i=0;i<3;i++){float z=26.-8.*float(i),g=(z-ro.z)/rd.z;vec2 q=ro.xy+rd.xy*g;float f=fbm2(q*vec2(.09,.16)+vec2(uT*(.02+.01*float(i)),float(i)*7.));c=mix(c,vec3(.50,.32,.26)*(.55+.9*f),smoothstep(.42,.8,f)*exp(-max(q.y,0.)*.10)*.55);}float t=90.;vec3 hz=vec3(.52,.31,.25);
  // the walls of the pit, step over step
  for(int i=0;i<4;i++){float z=62.-13.*float(i),g=(z-ro.z)/rd.z;vec2 q=ro.xy+rd.xy*g;float ax=abs(q.x-1.8),h=(max(ax-(13.-1.5*float(i)),0.)*(.9)+.0);h=h*.8+1.6*n2(vec2(q.x*.16,float(i)*3.))+.5*n2(vec2(q.x*.9,float(i)))+.12*n2(vec2(q.x*5.,float(i)));h=min(h,13.+2.*n2(vec2(q.x*.2,float(i)+9.)));if(q.y<h&&ax>13.-1.5*float(i)){float sy=q.y+.5*n2(vec2(q.x*.2,4.))*2.;vec3 e=mix(vec3(.040,.026,.030),vec3(.15,.080,.060),n2(vec2(q.x*.25,sy*1.9))*.65+n2(vec2(q.x*1.7,sy*7.))*.35);e+=vec3(.5,.28,.16)*smoothstep(.25,0.,h-q.y)*.5;c=mix(e,hz,.62-.15*float(i));t=g;}}
  if(rd.y<0.){float g=-ro.y/rd.y;vec2 q=ro.xz+rd.xz*g;float n=fbm2(q*.5),m=n2(q*7.);vec3 a=mix(vec3(.060,.034,.028),vec3(.30,.17,.11),n)*(.5+.8*m);
    // broken things trodden into it, and a square grid of string, as at every dig
    float gr=min(abs(fract(q.x/3.)-.5),abs(fract(q.y/3.)-.5));vec2 id=floor(q*2.6);float r=h2(id);vec2 f=(fract(q*2.6)-.5)*rot(r*6.);if(r>.62){float bx=box2(f,vec2(.08+.18*h2(id+3.),.06+.10*h2(id+5.)));vec3 pc=r<.74?vec3(.55,.42,.16):r<.85?vec3(.10,.24,.34):r<.93?vec3(.46,.44,.42):vec3(.50,.10,.06);a=mix(a,pc*(.35+.8*m),smoothstep(.03,-.01,bx)*.8);}a+=vec3(.85,.70,.52)*smoothstep(.007+.0008*g,.0,gr)*.40;
    // the long shadow
    vec2 w=q-vec2(1.8,6.);float sh=smoothstep(1.7+.10*-w.y,.2,abs(w.x+w.y*.42))*step(w.y,.6)*smoothstep(-26.,-2.,w.y);a*=1.-.55*sh*uK.x*(1.-off);a+=vec3(.30,.85,1.)*exp(-dot(q-vec2(-2.6,-3.6),q-vec2(-2.6,-3.6))*.35)*.24;c=mix(a,hz,1.-exp(-g*.020));t=g;}
  return vec4(c,t);}
`,
};
