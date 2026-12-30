// Row after row of black cabinets, each with a number, and pipes to keep them cold. The visitor takes it for a cemetery, and isn't far off.
import { clouds, eye, path, S, tell, AIR } from '../kit.js';
export default {
  id: 'server', folk: ['walk', 'run'], quiet: 1,
  cam(p, s) { const T = s.tall, x = T ? 0 : -.9, c = path([[-.2, [0, 1.7, -14, 0, 1.7, 10]], [.5, [x * .6, 1.55, 6, x, 1.6, 26]], [1.1, [0, 1.5, 24, 0, 1.75, 50]]], p); return eye(c, s, .035, T ? .85 : 1.05); },
  look: () => ({ bloom: 1.2, echo: .16, expo: 1.35, warm: 0, vig: .46, wide: .4 }),
  knobs: (p) => [S(.22, .62, p), S(.80, .98, p), 0, 0], more: tell('server'),
  dust: { a: 80, n: 1, size: 1.4, gain: 1, firm: 1 },
  grain: {
    seat: `
vec3 mine(vec4 h,vec2 gid,out float lum){vec4 g=more4(gid,5.);vec3 n,p;float k=uK.x,off=uK.y;
  if(h.w<.72){ // whoever was put away in there, come out to look
    float j=fract(h.w*197.7),N=34.,i=floor(j*N),s=mod(i,2.)<.5?-1.:1.,z=1.+floor(i*.5)*2.4+.8*h1(i*3.);bool wk=h1(i*5.)<.35;vec3 q=body(uFolk0,uTri0,uKeys.x,g,wk?uT*.30+h1(i):.12+.02*sin(uT+i),i+4.,n);float yw=wk?1.5708:(s>0.?3.14159:0.)+(h1(i*9.)-.5)*.6;if(!wk&&h1(i*4.)>.5)nod(q,n,.35);q.xz=trn(q.xz,yw);n.xz=trn(n.xz,yw);float wake_=smoothstep(h1(i*7.)*.6,h1(i*7.)*.6+.35,k)*(1.-off);
    p=q*.93+vec3(s*(wk?.72:1.62-.55*wake_),0.,z+(wk?mod(uT*.32+h1(i)*3.,3.):0.));vec3 v=normalize(uRo-p);float ri=pow(1.-abs(dot(n,v)),2.4),fl=.8+.2*sin(uT*3.+i*7.);float up=q.y/1.8;p.x+=(g.w-.5)*.05*(1.-up);p.y+=pow(g.x,8.)*.5*step(.86,g.z);lum=(h1(i*11.)<.22?10.:0.)+(.03+.10*up+1.15*ri)*wake_*fl;if(g.y>.30+.70*up)lum*=.35;if(wake_<.02||length(p.xz-uRo.xz)<1.3)lum=0.;return p;}
  // small lights running along the cables overhead, and cold breath over the floor
  float z=-6.+52.*h.z;if(h.w<.84){float r=floor(h.x*7.),s=h1(r*3.)<.5?-1.:1.,u=fract(h.y+uT*(.02+.03*h1(r)));p=vec3(s*(.25+.22*r*.5),3.05+.05*sin(z*.8+r),-6.+52.*u);lum=(20.+.2+1.5*step(.7,g.x))*(.15+k)*(1.-off);return p;}
  p=vec3((h.x*2.-1.)*2.,.05+.75*h.y*h.y,z);p.x+=.3*sin(uT*.2+g.y*30.);p.z+=mod(uT*.2,1.);lum=30.+.14+.4*step(.95,g.z);return p;}`,
    tone: `ink=0.;thin=1.;c=tone<.5?mix(vec3(.30,.62,1.),vec3(.62,.90,1.),h.y):tone<1.5?vec3(1.,.66,.40):tone<2.5?vec3(.35,1.,.85):vec3(.55,.75,1.);`,
  },
  frag: `${AIR}
vec3 rack(vec2 q,float s,float k,float off,float far){float w=1.2,i=floor(q.x/w),x=(q.x/w-i-.5)*w,y=q.y;float id=h1(i*3.7+s*19.);vec3 c=vec3(.012,.016,.024)*(.6+.6*n2(q*vec2(2.,1.)));float d=box2(vec2(x,y-1.35),vec2(.53,1.22));if(d<0.){float u=y*9.,f=floor(u),fy=fract(u),r=h2(vec2(i*7.+s*3.,f));c=mix(vec3(.010,.013,.020),vec3(.040,.052,.074),r)*(.5+.7*step(.10,fy)*step(.06,abs(fract(x*13.)-.5)*step(.35,r)+step(r,.35)));c+=vec3(.08,.13,.20)*smoothstep(.12,.0,fy);
    // a few of them still answer when somebody passes with a light
    float on=smoothstep(id*.6,id*.6+.3,k)*(1.-off);for(int m=0;m<3;m++){vec2 e=vec2(x-.46+.075*float(m),(fy-.5)/9.);float bl=step(.45,h2(vec2(f+float(m)*31.,i+s)))*(.35+.65*step(.4,h1(floor(uT*(2.+5.*r)+f*3.+float(m)*7.+i))));vec3 lc=r<.72?vec3(.12,1.,.62):r<.9?vec3(.25,.6,1.):vec3(1.,.42,.10);c+=lc*smoothstep(.016,.006,length(e))*bl*on*2.6+lc*exp(-length(e)*26.)*bl*on*.10;}
    // the plate with its number
    vec2 pl=vec2(x+.02,y-2.36);if(box2(pl,vec2(.24,.075))<0.){float gl=step(.45,h2(floor(vec2(pl.x*46.,pl.y*52.))+i*9.))*step(abs(pl.x),.18)*step(abs(pl.y),.045);c=vec3(.13,.17,.22)*(.6+.8*on)+vec3(.5,.7,.9)*gl*(.15+.5*on);}
    // cobwebs, rust
    c=mix(c,vec3(.10,.045,.022)*(.5+n2(q*9.)),smoothstep(.62,.85,n2(q*vec2(1.7,1.1)+s*5.)+.25*n2(q*7.))*.6);}
  else c+=vec3(.10,.18,.30)*exp(-d*20.)*.25;return c;}
vec4 hall(vec3 ro,vec3 rd,float k,float off,bool refl){float s=rd.x>0.?1.:-1.;const float X=1.95;float g=(s*X-ro.x)/rd.x,gy=rd.y>0.?(3.35-ro.y)/rd.y:-ro.y/rd.y;vec3 c;float t;vec3 fogc=vec3(.030,.070,.125)*(1.-.75*off);
  if(g<gy){vec3 P=ro+rd*g;c=rack(vec2(P.z,P.y),s,k,off,g);if(P.y>2.62)c=vec3(.010,.014,.022)+vec3(.05,.08,.12)*step(.5,fract(P.z*2.5))*step(abs(P.y-2.95),.12);t=g;}
  else{vec3 P=ro+rd*gy;t=gy;vec2 q=P.xz;if(rd.y>0.){float cb=0.;for(int i=0;i<6;i++){float f=float(i);cb=max(cb,smoothstep(.05,.0,abs(abs(q.x)-(.25+.22*f*.5)-.04*sin(q.y*.9+f*2.))));}c=vec3(.008,.011,.018)+vec3(.030,.040,.055)*cb;float la=box2(vec2(q.x,mod(q.y,4.8)-2.4),vec2(.10,1.1));c+=vec3(.30,.55,.90)*exp(-max(la,0.)*8.)*.10*(1.-off);c+=vec3(.55,.85,1.2)*smoothstep(.02,-.02,la)*(.55+.45*step(.25,h1(floor(uT*3.)+floor(q.y/4.8)*7.)))*step(.4,h1(floor(q.y/4.8)*3.1))*k*(1.-off);}
    else{vec2 e=abs(fract(q/.6)-.5);c=vec3(.012,.017,.026)*(.7+.5*h2(floor(q/.6)))*(.4+.6*smoothstep(.0,.03,.5-max(e.x,e.y)));}}
  c=mix(c,fogc*(1.+1.5*exp(-abs(rd.x)*3.-abs(rd.y)*3.)),1.-exp(-t*.040));return vec4(c,t);}
vec4 scene(vec3 ro,vec3 rd,vec2 uv){float k=uK.x,off=uK.y;vec4 o=hall(ro,rd,k,off,false);
  // cold mist on the floor, and the floor under it
  if(rd.y<0.){float g=-ro.y/rd.y;if(g<=o.a+.01){vec3 P=ro+rd*g;vec3 r=reflect(rd,normalize(vec3((n2(P.xz*5.)-.5)*.03,1.,(n2(P.xz*5.+9.)-.5)*.03)));vec4 f=hall(P+vec3(0.,.01,0.),r,k,off,true);o.rgb+=f.rgb*(.10+.75*pow(1.-sat(-rd.y),3.));}}
  float m=0.,j=dither();for(int i=0;i<8;i++){vec3 P=ro+rd*min(o.a,26.)*(float(i)+j)/8.;m+=exp(-max(P.y,0.)*5.)*fbm2(P.xz*vec2(1.1,.6)+vec2(uT*.05,uT*.12));}o.rgb+=vec3(.16,.30,.46)*m/8.*min(o.a,26.)*.06*(1.-.6*off);return o;}
`,
};
