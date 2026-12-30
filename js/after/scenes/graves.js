// Stones in a field of grass, each with a name and two numbers. The visitor takes them for books, and finds the story in the short stroke between the numbers.
import { clouds, eye, path, picture, S, tell, AIR } from '../kit.js';
const PEOPLE = [['Nguyễn Thị Lan', 1931, 2004], ['Trần Văn Bình', 1948, 1972], ['Lê Thị Mai', 1926, 2019], ['Phạm Đức Hòa', 1955, 2011], ['Hoàng Thị Cúc', 1919, 1945], ['Vũ Minh Sơn', 1987, 1993], ['Đỗ Văn Thành', 1940, 2023], ['Bùi Thị Nga', 1962, 2041]];
async function stones() { await document.fonts.load('600 60px Head', 'Nguyễn').catch(() => {}); const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = 2048; c.height = 512; g.fillStyle = '#000'; g.fillRect(0, 0, 2048, 512); g.textAlign = 'center'; PEOPLE.forEach(([n, a, b], i) => { const x = (i % 4) * 512 + 256, y = (i >> 2) * 256; g.fillStyle = '#f00'; g.font = '600 62px Head, serif'; g.fillText(n, x, y + 96, 480); g.font = '600 78px Head, serif'; g.fillText(a, x - 128, y + 204); g.fillText(b, x + 128, y + 204); g.fillStyle = '#0f0'; g.fillRect(x - 27, y + 172, 54, 9); }); return c; }
export default {
  id: 'graves', folk: ['walk', 'run'], quiet: 1, load: async (gl) => ({ uText: picture(gl, await stones()) }),
  cam(p, s) { const T = s.tall, x = T ? 0 : -1.0, c = path([[-.2, [-3, 7, -13, 0, 1, 6]], [.26, [x, 1.75, -5.6, x, T ? 1.5 : 1.95, 4]], [.55, [x, 1.35, -3.9, x, T ? 1.2 : 1.65, 4]], [1.1, [x - 1, 8, -10, x, 3.6, 18]]], p); return eye(c, s, .045, T ? .9 : 1.1); },
  look: () => ({ bloom: 1.0, echo: 0, expo: 1.05, warm: .1, vig: .34, wide: .8 }),
  knobs: (p) => [S(.40, .72, p), S(.82, 1, p), 0, 0], more: tell('graves'),
  dust: { a: 81, n: 1, size: 1.6, gain: 1, firm: 1 },
  grain: {
    seat: `
vec3 mine(vec4 h,vec2 gid,out float lum){vec4 g=more4(gid,5.);vec3 n,p;float k=uK.x;
  if(h.w<.70){ // a life, drawn out from the stroke: a thread, and somebody on it, small at one end and grown at the other
    float j=fract(h.w*197.7),N=26.,i=floor(j*N),ix=mod(i,5.)-2.,iz=floor(i/5.);vec3 b=vec3(ix*3.2+(mod(iz,2.)<.5?0.:1.6),1.02,1.+iz*4.);float r=h1(i*3.3+1.),L=2.6+7.*r,gr=smoothstep(h1(i*7.)*.5,h1(i*7.)*.5+.5,k);vec3 d=normalize(vec3(.55*(h1(i*5.)-.5),1.,.30));
    float f=g.x;if(g.w<.42){f*=gr;float a=f*L;p=b+d*a+vec3(.25*sin(a*1.1+uT*.4+i),0.,.2*cos(a*.9+uT*.3+i*2.))*smoothstep(0.,1.,a);p+=(g.yzx-.5)*.035;lum=(.8+2.2*smoothstep(.05,0.,abs(fract(f*1.-uT*.09+r)-.5)))*gr;return p;}
    // the ages of one person, one after another up the thread
    float m=floor(g.y*4.),ag=(m+.6)/4.,on=smoothstep(ag-.1,ag+.1,gr);float a=ag*L;vec3 o=b+d*a+vec3(.25*sin(a*1.1+uT*.4+i),0.,.2*cos(a*.9+uT*.3+i*2.))*smoothstep(0.,1.,a);vec3 q=body(uFolk0,uTri0,uKeys.x,more4(gid,3.),uT*.35+m*.3+r,1.,n);if(m>2.5)bow(q,n,.32);float sz=(m<.5?.42:m<1.5?.66:.80);float yw=.4*sin(i);q.xz=trn(q.xz,yw);n.xz=trn(n.xz,yw);p=o+q*sz;float ri=pow(1.-abs(dot(n,normalize(uRo-p))),2.);lum=10.+(.45+2.4*ri)*on;if(on<.03)lum=0.;return p;}
  // seeds of the grass, and what flies above it in the evening
  float z=-3.+28.*h.z;p=vec3((h.x*2.-1.)*(5.+z*.7),.3+3.2*h.y*h.y,z);p.x+=mod(uT*.35+g.x*3.,3.);p.y+=.2*sin(uT*.5+g.y*40.);lum=20.+.25+.9*step(.88,g.z)*pow(sat_(sin(uT*(1.+g.x)+g.y*60.)),3.);return p;}`,
    tone: `ink=0.;thin=1.;c=tone<.5?vec3(1.,.70,.34):tone<1.5?mix(vec3(1.,.62,.30),vec3(1.,.86,.60),h.y):vec3(1.,.74,.42);`,
  },
  frag: `${AIR}uniform sampler2D uText;
vec3 heaven(vec3 rd){float y=max(rd.y,0.);vec3 c=mix(vec3(1.10,.56,.24),vec3(.62,.36,.36),smoothstep(0.,.20,y));c=mix(c,vec3(.13,.20,.38),smoothstep(.14,.7,y));vec3 s=normalize(vec3(-.42,.10,1.));float d=max(dot(rd,s),0.);c+=vec3(1.3,.66,.22)*pow(d,14.)*.7+vec3(3.,1.7,.7)*smoothstep(.9982,.9988,d);vec2 q=rd.xz/(rd.y+.2);float f=fbm2(q*vec2(.5,1.4)+uT*.008);c=mix(c,vec3(1.3,.62,.36),smoothstep(.45,.75,f)*.55*smoothstep(.03,.15,y));float k=uK.x;vec3 n_=mix(vec3(.46,.17,.10),vec3(.012,.020,.060),smoothstep(0.,.34,y))+vec3(.8,.85,1.)*stars(rd,55.)*smoothstep(.12,.4,y);return mix(c*.72,n_,smoothstep(0.,.8,k));}
// a low bed of stone and the plate at its head. n: which way the hit face looks; k.x 1 the plate's front
float blk(vec3 o,vec3 d,vec3 hs,out vec3 n){vec3 m=1./d,a=m*o,k=abs(m)*hs,t1=-a-k,t2=-a+k;float x=max(max(t1.x,t1.y),t1.z),y=min(min(t2.x,t2.y),t2.z);n=-sign(d)*step(t1.yzx,t1.xyz)*step(t1.zxy,t1.xyz);return x<y&&x>0.?x:1e4;}
vec4 scene(vec3 ro,vec3 rd,vec2 uv){float K=uK.x;vec3 c=heaven(rd);float t=90.;vec3 hz=heaven(normalize(vec3(rd.x,.03,rd.z)));vec3 sl=normalize(vec3(-.42,.22,1.));
  // hills and a line of trees that nobody planted
  for(int i=0;i<3;i++){float z=80.-22.*float(i),g=(z-ro.z)/rd.z;vec2 q=ro.xy+rd.xy*g;float h=(9.-3.*float(i))*(.4+n2(vec2(q.x*.035+float(i)*5.,1.)))+.9*n2(vec2(q.x*.5,float(i)))+.5*n2(vec2(q.x*1.7,float(i)+4.));if(q.y<h&&g>0.){c=mix(vec3(.20,.13,.11),hz,.72-.16*float(i));t=g;}}
  if(rd.y<0.){float g=-ro.y/rd.y;if(g<80.){vec2 q=ro.xz+rd.xz*g;float w=n2(q*vec2(.35,.22)-vec2(uT*.45,uT*.1)),b=n2(q*vec2(9.,2.6))*.55+n2(q*vec2(23.,5.))*.45;vec3 a=mix(vec3(.040,.024,.018),vec3(.52,.29,.10),b*b*(.42+.75*w))*(1.-.62*K);a*=.55+.6*n2(q*.23+4.);a+=vec3(1.,.62,.2)*pow(sat(dot(rd,sl)),6.)*.35*b;c=mix(a,hz,1.-exp(-g*.017));t=g;}}
  // rows of stones, walked through cell by cell
  vec2 cs=vec2(3.2,4.);for(int k=0;k<13;k++){float iz=float(12-k),z=1.+iz*cs.y,g=(z-ro.z)/rd.z;if(g<.2)continue;float off=mod(iz,2.)<.5?0.:1.6,x=ro.x+rd.x*g,ix=floor((x-off)/cs.x+.5);for(int m=-1;m<2;m++){float jx=ix+float(m),r=h2(vec2(jx,iz)+7.);if(r<.10&&!(abs(jx)<.5&&iz<.5))continue;if(uRes.x>uRes.y&&iz<1.5&&jx<-.5)continue;vec3 b=vec3(jx*cs.x+off,0.,z);float r3=h2(vec2(jx,iz)+31.);bool me=abs(jx)<.5&&iz<.5;float lean=me?.02:(r-.5)*.16+sign(r3-.5)*.34*smoothstep(.72,.95,h2(vec2(jx,iz)+53.));if(!me)b.y=-.42*r3*r3;vec3 o=ro-b,d=rd;o.xy=rot(lean)*o.xy;d.xy=rot(lean)*d.xy;vec3 n;float a=blk(o-vec3(0.,.16,-1.0),d,vec3(.62,.16,1.05),n);vec3 st=mix(vec3(.23,.17,.16),vec3(.15,.15,.18),r)*(1.-.40*K);
      if(a<t){vec3 P=o+d*a;float s=n2(P.xz*5.+r*30.)*.6+n2(P.xz*19.+P.y*9.)*.4;vec3 m_=st*(.45+.65*s)*(n.y>.5?.85:.42);m_=mix(m_,vec3(.085,.085,.040)*(1.-.5*K),smoothstep(.5,.75,s+.2*step(n.y,.5)));m_*=.35+.65*smoothstep(.0,.25,P.y);{vec3 rr=reflect(rd,normalize(vec3((n2(P.xz*7.)-.5)*.10,1.,(n2(P.xz*7.+9.)-.5)*.10)));if(n.y>.5)m_+=heaven(rr)*(.10+.40*pow(1.-sat(-rd.y),4.))*(.5+.6*s);}c=mix(m_,hz,1.-exp(-a*.017));t=a;}
      a=blk(o-vec3(0.,.78,.06),d,vec3(.52,.62,.075),n);if(a<t){vec3 P=o+d*a;vec2 q=P.xy;float tp=1.22-.22*pow(abs(q.x)/.52,2.4);if(!me){tp-=smoothstep(.62,.80,r3)*(.10+.42*n2(vec2(q.x*5.+r*30.,r*9.))+.10*n2(vec2(q.x*19.,r*5.)))*1.1;tp-=.05*n2(vec2(q.x*13.,r*40.));}if(q.y<tp+.02){float s=n2(q*4.+r*50.)*.55+n2(q*17.)*.45;vec3 m_=st*(.50+.55*s)*(abs(n.z)>.5?.62:.95);if(n.z<-.5){float in_=box2(q-vec2(0.,.76),vec2(.43,.37));m_*=1.-.4*smoothstep(.02,.0,abs(in_));
            // the round place for a portrait, long empty; under it the words
            float ph=length((q-vec2(0.,.99))*vec2(1.25,1.));m_=mix(m_,vec3(.12,.11,.12)*(.7+.6*s),smoothstep(.125,.115,ph));m_+=vec3(.3,.25,.2)*smoothstep(.012,.0,abs(ph-.125));
            float id=floor(mod(jx*3.+iz*5.+80.,8.));if(abs(jx)<.5&&iz<.5)id=0.;vec2 u=vec2(q.x/.84+.5,1.-(q.y-.42)/.42);if(u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.){vec4 tx=texture(uText,(vec2(mod(id,4.),floor(id*.25))+u*vec2(1.,1.))*vec2(.25,.5));float er=smoothstep(.22,.50,s+.25*(1.-r));m_=mix(m_,vec3(1.05,.58,.27)*(.55+.4*s)*(1.-.4*K),tx.r*.80*er);float on=smoothstep(r*.4,r*.4+.3,K);m_=mix(m_,vec3(1.05,.58,.27)*.7,tx.g*(1.-on));m_+=vec3(1.6,.95,.38)*tx.g*on*1.6;}
            float da=length(q-vec2(0.,.505));m_+=vec3(1.,.55,.2)*exp(-da*8.)*.42*smoothstep(r*.4,r*.4+.3,K);}
          m_=mix(m_,vec3(.095,.095,.045)*(1.-.5*K),smoothstep(.62,.8,s+.28*smoothstep(.5,.1,q.y)));m_+=vec3(1.1,.62,.26)*(1.-.7*K)*(smoothstep(tp-.045,tp,q.y)*.95+smoothstep(.475,.52,abs(q.x))*.35*smoothstep(.2,1.,q.y));c=mix(m_,hz,1.-exp(-a*.017));t=a;}}}
    // the grass that stands in front of each row
    float g2=(z-2.35-ro.z)/rd.z;if(g2>.35&&g2<t){vec2 q=ro.xy+rd.xy*g2;for(int m=0;m<2;m++){float fq=9.+7.*float(m),wi=.10*sin(uT*.9+q.x*.7+iz)+.06*sin(uT*1.7+q.x*2.1),x=(q.x-wi*q.y*q.y*2.2)*fq+iz*3.7,i=floor(x),r=h2(vec2(i,iz+float(m)*40.)),hh=(.30+.80*r*r)*(.45+1.*n2(vec2(q.x*.6,iz*3.)));float be=(r-.5)*.9*(q.y/hh)*(q.y/hh),dd=abs(fract(x)-.5-be*.5)-.20*(1.-q.y/hh);if(q.y<hh&&q.y>0.&&dd<0.){vec3 gc=mix(vec3(.030,.018,.020),vec3(1.05,.60,.22),pow(q.y/hh,2.))*(.55+.6*r)*(1.-.6*K);c=mix(c,mix(gc,hz,1.-exp(-g2*.02)),smoothstep(.0,.20,q.y)*(.55+.45*r));t=g2;}}}
    // the evening mist, lying between one row and the next
    {vec2 q=ro.xy+rd.xy*g;float mi=n2(vec2(q.x*.35-uT*.05+iz*5.,iz*3.+uT*.03))*.6+n2(vec2(q.x*1.1-uT*.09,q.y*1.4+iz))*.4;if(g<t+3.)c=mix(c,hz*(1.05-.3*K)+vec3(.10,.05,.02),sat(exp(-max(q.y,0.)*1.7)*mi*.52*step(1.5,g)*(q.y>-.3?1.:0.)));}}
  c*=1.;c=mix(c,c*vec3(.55,.62,.95),uK.y*.55);return vec4(c,t);}
`,
};
