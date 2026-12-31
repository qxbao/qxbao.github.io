// Somebody covered a plain with thorns of black stone, to say to whoever would come: don't. It is the only thing in the whole ground that was written for the visitor.
import { eye, path, mix, picture, S, tell, AIR, SKIN } from '../kit.js';
// what is cut into the stone: the same few words, in as many kinds of writing as they had
const SAY = ['NGUY HIỂM', 'DANGER', '危险', 'ОПАСНО', 'خطر', 'खतरा', 'PELIGRO', '위험', 'ΚΙΝΔΥΝΟΣ', 'ĐỪNG ĐÀO Ở ĐÂY', 'DO NOT DIG HERE', '不要在此挖掘', 'НЕ КОПАТЬ', 'لا تحفر هنا', 'यहाँ मत खोदो', 'NE PAS CREUSER', 'ここを掘るな', 'סכנה', 'อันตราย', 'NICHT GRABEN'];
function slab() { const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = 768; c.height = 1152; g.fillStyle = '#000'; g.fillRect(0, 0, 768, 1152); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
  let y = 590, n = 0; while (y < 1130) { const row = Array.from({ length: 2 + n % 2 }, () => SAY[n++ % 20]).join('   '); let z = 46; g.font = `700 ${z}px "Noto Sans", "Segoe UI", system-ui, sans-serif`; z *= Math.min(1.2, 670 / g.measureText(row).width); g.font = `700 ${z}px "Noto Sans", "Segoe UI", system-ui, sans-serif`; g.fillText(row, 384, y + z / 2); y += z * 1.32; } return c; }
export default {
  id: 'vault', bodies: ['@walk'], quiet: 1,
  // the face in the stone; and those who put it up, standing among the thorns and looking at whoever comes
  solid(p, s) { const r = s.vault?.read || [0, 0, 0], out = [];
    if (r[1] > .02) for (let i = 0; i < 26; i++) { const w = Math.floor(i / 7), a = (i * .618) % 1; out.push({ of: '@walk', who: 1 + i, at: [(i % 7 - 3) * 3.3 + 1.6 * (w % 2) + (a - .5) * 1.2, .02, 4 + w * 4.2 + a], big: 1.0 + .25 * a, turn: [-Math.PI / 2 + (a - .5) * .5], step: .12 + .02 * Math.sin(s.t * .6 + i), bow: .12 * (i % 3) }); } return out; }, load: async (gl) => ({ uText: picture(gl, slab()) }),
  cam(p, s) { const T = s.tall, r = s.vault?.read || [0, 0, 0], x = T ? 0 : -2.6; let c = path([[-.2, [0, 13, -30, 0, 3, 10]], [.16, T ? [1.0, .8, -3.4, .3, 4.0, 2.4] : [3.0, .7, -2.6, .5, 3.9, 2.4]], [.32, [x - 2.2, 2.9, -7.4, x * .6, T ? 2.4 : 3.5, 4]], [.46, [x, 1.7, -8.6, x, T ? 1.7 : 3.6, 4]], [.80, [x, 1.6, -7.8, x, T ? 1.7 : 3.6, 4]], [1.1, [x - 1, 9, -17, x, 2.6, 8]]], p); const w = [T ? [0, 1.6, -7.4, 0, 1.5, 4] : [-2.2, 1.4, -5.6, -2.0, 2.9, 4], T ? [0, 2.6, -14, 0, 4.4, 10] : [-4.6, 2.4, -13, -4.4, 4.8, 10]]; for (let i = 0; i < 2; i++) c = mix(c, w[i], S(0, 1, r[i])); return eye(c, s, .045, T ? .85 : 1.05); },
  look: (p, s) => ({ bloom: 1.0 + .6 * (s.vault?.read?.[0] || 0), echo: .16, expo: 1.05, warm: 0, vig: .42, wide: .4, trip: .10, flash: 0 }),
  knobs: () => [0, 0, 0, 0], more: tell('vault'),
  dust: { a: 82, n: 1, size: 1.3, gain: 4, firm: 1 },
  grain: {
    seat: `
vec3 mine(vec4 h,vec2 gid,out float lum){vec4 R=uPart[0],g=more4(gid,5.);vec3 n,p;
  if(R.x>.01&&h.w<.85){ // it comes out of the crack, and there is no way to see that it hurts
    float a=h.x*6.28318,u=fract(h.y+uT*(.12+.25*g.x)),r=u*(6.+6.*g.y);p=vec3(cos(a)*r*.55+.4,.2+u*u*9.*g.z,3.+sin(a)*r);p+=.3*sin(uT*2.+g.yzx*40.);lum=20.+(.3+1.8*step(.8,g.w))*(1.-u)*R.x;return p;}
  float z=-8.+40.*h.z;p=vec3((h.x*2.-1.)*(8.+(z+8.)*.6),4.5*h.y*h.y,z);float W=8.+(z+8.)*.6;p.x=mod(h.x*2.*W+uT*(2.4+2.6*g.x),2.*W)-W;p.y+=.5*sin(p.x*.5+uT*.8+g.y*4.);lum=30.+.05+.7*g.w*g.w*g.w*g.w;return p;}`,
    tone: `ink=0.;thin=1.;c=tone<.5?mix(vec3(1.,.62,.32),vec3(1.,.86,.62),h.y):tone<1.5?vec3(.05,.025,.03):tone<2.5?mix(vec3(.16,.50,1.),vec3(.62,.90,1.),h.y):vec3(.62,.68,.70);`,
  },
  frag: `${AIR}${SKIN}uniform sampler2D uText;
// far off, behind the clouds, and never where one is looking
float bolt(){float k=uT*.23,j=floor(k),f=fract(k);return step(.45,h1(j*3.7))*(exp(-f*9.)+.7*exp(-abs(f-.16)*26.))*.8;}
vec3 heaven(vec3 rd,vec4 R){float y=max(rd.y,0.);vec3 c=mix(vec3(.60,.585,.53),vec3(.33,.36,.36),smoothstep(0.,.20,y));c=mix(c,vec3(.10,.13,.15),smoothstep(.12,.62,y));c*=.62+.75*fbm2(rd.xz/(rd.y+.22)*vec2(.5,1.6)+uT*.02);vec2 q=rd.xz/(rd.y+.16);float f=fbm2(q*vec2(.35,1.2)+uT*.02);
  // a sun that the ash has turned white: one can look straight at it
  {vec2 e=rd.xy-vec2(-.13,.25);float d=length(e),m=fbm2(e*13.+4.)*.6+n2(e*37.)*.25,l=sat(.62+dot(e,vec2(-1.7,1.2)));c=mix(c,(mix(vec3(.50,.54,.54),vec3(.98,.97,.90),l)*(.86+.12*m)),ss(.050,.044,d)*.80*ss(.75,.35,f));c+=vec3(1.,.95,.82)*(exp(-max(d-.045,0.)*18.)*.30+exp(-max(d-.045,0.)*3.5)*.16);}
  c+=0.*stars(rd,58.)*smoothstep(.22,.5,y)*smoothstep(.245,.33,length(rd.xy-vec2(-.17,.27)));
  if(R.x>.01){vec3 b=mix(vec3(.10,.34,.85),vec3(.006,.012,.050),smoothstep(0.,.6,y));c=mix(c,b,R.x);}
  if(R.y>.01){vec3 g=mix(vec3(1.25,.74,.40),vec3(.30,.36,.50),smoothstep(0.,.45,y));vec3 s=normalize(vec3(.12,.16,1.));g+=vec3(1.2,.75,.4)*pow(max(dot(rd,s),0.),20.)+vec3(2.4,1.7,1.)*smoothstep(.9978,.9984,dot(rd,s));g=mix(g,vec3(1.2,.70,.50),smoothstep(.45,.8,f)*.4*smoothstep(.0,.1,y));c=mix(c,g*vec3(.62,.50,.50),R.y);}c+=vec3(.55,.25,.60)*ss(.42,.8,f)*bolt()*.7*ss(.02,.2,y)*(1.-R.y);return c;}
// one thorn: a long stone wedge that leans, broken at the edges
float thorn(vec2 q,float r,float r2,out float side){float h=4.+9.*r*r,le=(r2-.5)*1.1,u=q.y/h,x=q.x-le*q.y*(.92+.10*u)+.16*(n2(vec2(q.y*1.3,r*50.))-.5),sg=sign(x),b1=n2(vec2(q.y*2.1+sg*7.,r*90.)),b2=n2(vec2(q.y*7.+sg*3.,r*60.)),b3=n2(vec2(q.y*23.+sg*5.,r*30.)),w=(.30+.55*r2)*(1.-u*u*.6-u*.4)*(1.-.42*smoothstep(.55,.62,b1)-.22*smoothstep(.45,.75,b2)-.10*b3);side=x/max(w,.01);return q.y>h?9.:abs(x)-w;}
// a mouth that is open, eyes that would rather not see: how deep it is cut
float face(vec2 p){p/=1.42;p.x+=.03*(n2(p*3.)-.5);float x=abs(p.x),y=p.y,e=length(vec2(x,y*.80)),h=.40*sqrt(max(1.02-e*e,0.))-.26;vec2 s=rot(.42)*(vec2(x,y)-vec2(.35,.24));h-=.34*exp(-pow(dot(s*vec2(3.1,4.6),s*vec2(3.1,4.6)),1.3));h+=.21*exp(-dot(s*vec2(5.6,8.5),s*vec2(5.6,8.5)));h-=.20*exp(-pow((s.y+.015-.35*s.x*s.x)*34.,2.))*ss(.24,.15,abs(s.x));h-=.05*exp(-pow((abs(s.y+.02)-.085-.1*s.x)*30.,2.))*ss(.27,.1,abs(s.x-.04));h-=.10*exp(-pow((x-.055)*26.,2.))*exp(-pow((y-.50)*7.,2.));
  h+=.17*exp(-pow((y-.50-.30*(.35-x))*7.5,2.))*ss(.80,.45,x);h+=.24*exp(-x*x*95.)*ss(-.20,-.08,y)*ss(.62,.05,y)+.10*exp(-dot(vec2(x-.09,y+.13)*13.,vec2(x-.09,y+.13)*13.));
  vec2 m=vec2(x,y+.60)/vec2(.215+.05*(y+.6),.335);float ml=length(m);h-=.60*ss(1.06,.62,ml);h+=.20*ss(.09,.0,abs(y+.335+.25*x*x))*ss(.15,.10,x)*step(abs(p.y+.33),.12);h+=.10*exp(-pow((ml-1.22)*5.5,2.));h-=.17*exp(-pow((x-.50+.10*(y+.3))*8.,2.))*ss(.05,-.15,y)*ss(-.95,-.5,y);h+=.035*sin((y-.62)*42.-x*x*9.)*ss(.55,.68,y)*ss(.95,.8,e);return h;}
vec4 scene(vec3 ro,vec3 rd,vec2 uv){vec4 R=uPart[0];vec3 c=heaven(rd,R);float t=90.;vec3 hz=heaven(normalize(vec3(rd.x,.03,rd.z)),R);vec3 sun=mix(vec3(.50,.60,.62),vec3(.25,.60,1.2),R.x),em=mix(vec3(1.,.50,.14),vec3(.25,.60,1.2),R.x);sun=mix(sun,vec3(1.2,.75,.40),R.y);
  if(rd.y<0.){float g=-ro.y/rd.y;vec2 q=ro.xz+rd.xz*g;float n=fbm2(q*vec2(.5,.8)),rp=.5+.5*sin(q.y*5.+3.*n2(q*.7)+q.x*.6);vec3 a=mix(vec3(.022,.026,.030),vec3(.20,.21,.20),n)*(.55+.45*rp)*(.7+.5*n2(q*19.));a=mix(a,vec3(.018,.050,.13)*(.6+n),R.x*.8);a*=1.+.5*R.y;
    // cracks in the ground, and what is under it
    float cr=abs(n2(q*.55+3.)-.5)+.05*n2(q*3.),cr2=abs(n2(q*1.3+9.)-.5);a*=1.-.7*smoothstep(.03,.0,cr);float w=length(q-vec2(.4,3.));a+=vec3(.20,.62,1.5)*(smoothstep(.05,.0,cr)*1.6+smoothstep(.03,.0,cr2)*.8+.35*exp(-cr*9.))*R.x*exp(-w*.10)*(1.+.25*sin(uT*9.))*1.2;
    {float D=length((q-vec2(.4,2.2))*vec2(1.,.9))+.55*(n2(q*.5)-.5)+.18*(n2(q*1.9)-.5),pu=pow(.5+.5*sin(D*.8-uT*1.0),7.);vec3 h=mix(vec3(.10,.12,.12),vec3(.15,.60,1.4),R.x);a+=h*thr(abs(fract(D*1.15-uT*.10)-.5),.035+.004*g)*(.10+.85*pu)*exp(-g*.035)*(1.-.4*R.y);a+=h*exp(-D*.35)*.12*(1.+.5*sin(uT*.8));}
    // their shadows come towards us
    for(int i=0;i<4;i++){float z=3.+4.5*float(i),k=(z-q.y);if(k>0.){float x=q.x+k*.35,cw=2.6+.5*float(i),j=floor(x/cw),r=h1(j*3.7+float(i)*17.),sd;float d=thorn(vec2((x/cw-j-.5)*cw,k*.62),r,h1(j*5.1+float(i)*7.),sd);a*=1.-.55*smoothstep(.12,-.12,d)*(1.-R.x);}}
    c=mix(a,hz,1.-exp(-g*.050));t=g;}
  for(int i=7;i>=0;i--){float f=float(i),z=3.+4.5*f,g=(z-ro.z)/rd.z;if(g<.3||g>t+40.)continue;vec2 q=ro.xy+rd.xy*g;float cw=2.6+.5*f;for(int m=-1;m<2;m++){float j=floor(q.x/cw)+float(m),r=h1(j*3.7+f*17.),r2=h1(j*5.1+f*7.),sd,cx=(j+.5)*cw;if(i<2&&abs(cx-.4)<3.4)continue;float d=thorn(vec2(q.x-cx,q.y),r,r2,sd);if(d<0.&&q.y>-.05){float s=n2(q*vec2(3.,1.2)+r*40.)*.6+n2(q*vec2(11.,5.))*.4,cl=n2(vec2(sd*2.2+r*30.,q.y*.9))-n2(vec2(sd*2.2+r*30.+.35,q.y*.9)),be=smoothstep(.42,.5,abs(fract(q.y*1.1+.35*sd+.8*n2(q*1.7+r*9.))-.5));// round in the light: cut in lines like everything else here, burning along both edges
          float nx=clamp(sd,-1.,1.),nz=sqrt(1.-nx*nx),lt=sat(-nx*.62+nz*.38+(cl)*1.1),ln=abs(fract((q.y*.9+nx*.35+.12*n2(q*3.))*(9.-f*.6))-.5)*2.,gn=h2(floor(q*46.)+f);vec3 a=vec3(.010,.006,.012)+mix(vec3(.12,.15,.18),vec3(.80,.86,.86),lt)*pow(lt,1.8)*mix(.55,1.,ss(0.,.35,lt+.05-ln*.5))*.26*(.5+.8*gn)*mix(vec3(1.),vec3(.25,.65,1.5),R.x)*mix(1.,.8,R.y);a*=1.-.5*be;a+=sun*(.40*pow(sat(sd),9.)+.18*pow(sat(-sd),10.))*(.6+.6*gn);a+=vec3(.75,.55,1.)*bolt()*pow(1.-nz,2.)*.6*(1.-R.y);a=mix(a,hz,.35*smoothstep(3.,0.,q.y));c=mix(a,hz,1.-exp(-g*.052));t=min(t,g);}}}
  // the stone with the message: taller than three of them, and it can be moved aside
  {float sc=uRes.y>uRes.x?.8:1.,g=(2.4-ro.z)/rd.z;vec2 q=(ro.xy+rd.xy*g-vec2(.4+2.2*R.x,0.))/sc;q=rot(-.02)*q;float h=6.3+.30*n2(vec2(q.x*1.4,1.))-.35*ss(.4,2.,q.x),w=2.02+.10*n2(vec2(q.y*1.7,4.))+.05*n2(vec2(q.y*7.,2.))-.03*q.y;
    // what was under it
    {vec2 e=(ro.xy+rd.xy*g-vec2(.4,0.))/sc;float m=max(abs(e.x)-1.7,e.y-5.6);if(R.x>.01&&m<0.&&e.y>0.){float r=length(e-vec2(0.,2.8)),z=1./(r+.25);vec3 k=vec3(.10,.45,1.3)*(.25+thr(abs(fract(z*2.6+uT*.35)-.5),.10)*1.1+pow(n2(vec2(atan(e.x,e.y-2.8)*4.,z-uT*.5)),2.)*.9)*(.4+.9*exp(-r*.8))+vec3(.7,.95,1.2)*exp(-r*2.6)*1.6;c=mix(c,k,R.x);}c+=vec3(.16,.55,1.3)*exp(-max(m,0.)*.9)*R.x*.55;}
    if(g>0.&&abs(q.x)<w&&q.y<h&&q.y>-.1){float s=n2(q*2.3)*.5+n2(q*7.)*.3+n2(q*23.)*.2,gn=h2(floor(q*70.));vec2 u=vec2(q.x/3.9+.5,1.-q.y/5.85);float k=0.,l=0.,l2=0.;if(u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.){k=textureLod(uText,u,1.).r;l=textureLod(uText,u+vec2(-.0035,-.0025),1.2).r;l2=textureLod(uText,u,4.).r;}
      vec2 f=q-vec2(0.,4.40);float fr=length(f*vec2(1.,.80)),fh=face(f);vec2 fg=vec2(face(f+vec2(.02,0.))-fh,face(f+vec2(0.,.02))-fh)/.02;float hl=n2(q*1.5)-n2(q*1.5+vec2(.10,-.08))+.4*(n2(q*6.)-n2(q*6.+vec2(.10,-.08)));vec3 a=vec3(.018,.012,.018)+mix(vec3(.12,.14,.16),vec3(.78,.80,.77),sat(.35+hl*2.))*(.11+.30*sat(.3+hl*2.4))*(.5+.8*gn);
      // the stone cracks round the face like water round a thrown thing
      {float an=atan(f.y,f.x),cr=abs(fract(an*1.75+.5*n2(vec2(fr*2.6,an*3.))+.18*n2(q*5.))-.5);a+=em*thr(cr,.006+.002/(fr+.2))*ss(3.4,1.4,fr)*ss(1.25,1.5,fr)*.34*(.35+.9*pow(.5+.5*sin(fr*3.-uT*1.4),4.));}
      // the face: hollowed out with big tools, so that the low light has to go round it
      {float in_=ss(1.62,1.50,length(f*vec2(1.,.80)));vec3 N=normalize(vec3(-fg*.95+.10*(vec2(n2(q*9.),n2(q*9.+5.))-.5),1.));float lf=sat(dot(N,normalize(vec3(-.72,.52,.42)))),ba=sat(dot(N,normalize(vec3(.8,-.3,.35)))),dp=sat(-fh*1.5),tl=.86+.14*sin((f.x*.6+f.y)*46.+3.*n2(f*5.));vec3 k=mix(vec3(.10,.115,.125),vec3(.60,.59,.54),lf)*(.10+.78*pow(lf,1.2))*(.62+.5*s)*tl*(.75+.35*gn);k*=mix(1.,.10,pow(dp,.9));k+=sun*ba*.09*(1.-dp);k+=em*pow(dp,2.6)*(.22+.10*sin(uT*.8));k*=mix(vec3(1.),vec3(.35,.70,1.4),R.x*.7);a=mix(a,k*1.15,in_);a*=1.-.55*exp(-pow((length(f*vec2(1.,.80))-1.56)*18.,2.));}
      a*=1.-.95*k;a+=sun*max(l-k,0.)*1.1+vec3(.4,.3,.6)*max(k-l,0.)*.35;float lnn=floor((1.-u.y)*22.),rd_=pow(.5+.5*sin(q.x*1.1-uT*1.1+lnn*1.7),6.);a+=em*(k*(.16+.55*rd_)+l2*.07*rd_)*(1.-.5*R.y);
      float e=min(min(w-abs(q.x),h-q.y),9.);a+=sun*(thr(e,.028)*.45+exp(-e*8.)*.10)*(.55+.45*ss(-w,w,q.x+q.y*.3));a=mix(a,a*.5+vec3(.12,.45,1.2)*(k*.8+.5*exp(-(w+q.x)*3.)),R.x);c=a;t=g;}}
  Skin k=skin();if(k.on>0.&&k.t<t+1.2){vec3 b;if(k.who==0){vec3 L=normalize(vec3(-.55,.62,-.55));b=carve(k,rd,L,mix(vec3(1.,.86,.70),vec3(.70,.90,1.2),R.x),mix(vec3(.80,.10,.10),vec3(.10,.35,1.),R.x),58.)*1.15;b+=sun*pow(1.-abs(dot(k.n,rd)),2.4)*.6;b+=vec3(.7,.6,1.)*bolt()*pow(max(dot(k.n,normalize(vec3(.6,.7,.1))),0.),2.)*.5*(1.-R.y);b*=mix(.10,1.,ss(.0,.5,k.ao));b+=mix(vec3(1.,.20,.05),vec3(.2,.7,1.6),R.x)*(1.-ss(.0,.55,k.ao))*(.10+.10*sin(uT*.9));c=mix(c,b,k.on);if(k.on>.5)t=k.t;}
    else{float gn=ss(-.1,.1,R.y*1.2-.1-h3(floor(k.q*40.)+float(k.who))),ri=pow(1.-abs(dot(k.n,rd)),1.6),g=h3(floor(k.q*130.));b=carve(k,rd,normalize(vec3(-.5,.6,-.55)),vec3(1.,.84,.62),vec3(.70,.18,.20),36.)*.45+vec3(1.,.70,.38)*ri*(.6+.8*g);c=mix(c,b,k.on*gn*(1.-R.w));if(k.on*gn>.5)t=k.t;}}
  c*=1.-.45*R.w*R.x;return vec4(c,t);}
`,
};
