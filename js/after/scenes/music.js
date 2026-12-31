// A black plate as wide as a plain, cut with one groove that winds inwards. A hand drawn across it finds out what the groove was for.
import { eye, path, mix, S, tell, AIR, SKIN } from '../kit.js';
export default {
  id: 'music', bodies: ['horn', '@walk'], quiet: 1,
  // the horn in the middle, and those who keep to the groove: once round, and once more, each time a little nearer to it
  solid(p, s) { const v = s.music?.v || 0, ro = this.cam(p, s).ro, out = [{ of: 'horn', at: [1.0, 2.75, 5], big: 2.75 * (1 + .03 * v), turn: [2.35 + .05 * Math.sin(s.t * .3), 0, .025 * Math.sin(s.t * 1.7) * (1 + 2 * v)] }];
    for (let i = 0; i < 34; i++) { const u = (i / 34 + s.t * .0032) % 1, th = u * 25.133 + .6, r = 13 - u * 8.5, x = Math.cos(th) * r, z = 4 + Math.sin(th) * r; if (Math.hypot(x - ro[0], z - ro[2]) < 2.8) continue; out.push({ of: '@walk', who: 1, kin: i + 1, at: [x, .04, z], big: .66 + .12 * ((i * .618) % 1), wide: .9 + .25 * ((i * .37) % 1), turn: [th + Math.PI / 2], step: s.t * .45 + i * .37, bow: .05 }); } return out; },
  cam(p, s) { const T = s.tall, o = s.music || {}, x = T ? 0 : -1.9; let c = path([[-.2, [x, 15, -9, x, 0, 4]], [.16, T ? [2.2, .7, -4.2, .8, 2.2, 5] : [3.4, .55, -3.4, .9, 2.5, 5]], [.32, [x - 3.6, 1.1, -6.6, x * .5, T ? 1.0 : 2.4, 4.6]], [.46, [x, 2.4, -8.6, x, T ? .5 : 2.1, 4]], [.7, [x, 2.2, -8.0, x, T ? .5 : 2.1, 4]], [1.1, [x * 1.2, 10, -13, x * .8, 1.2, 4]]], p); return eye(c, s, .06, T ? .85 : 1.05); },
  look: () => ({ bloom: 1.05, echo: .24, expo: 1.03, warm: 0, vig: .42, wide: .4, trip: .14 }),
  knobs: (p, s) => [s.music?.k || 0, S(0, 1, s.music?.on || 0), 0, 0], more: tell('music'),
  dust: { a: 78, n: 1, size: 1.3, gain: 4, firm: 1 },
  grain: {
    seat: `
vec3 mine(vec4 h,vec2 gid,out float lum){vec4 R=uPart[0],M=uPart[1],g=more4(gid,5.);vec3 n,p;float on=uK.y;
  if(h.w<.64){ // what comes out of the horn: a ring for every note, in the colour of the note
    float i=floor(h.x*9.);vec4 s=uPart[3+int(i)];float ag=s.z;if(ag<=0.||ag>=1.){lum=0.;return vec3(0.,-9.,0.);}float a=g.x*6.28318,r=.5+ag*(5.5+2.*s.y);r+=.16*sin(a*(5.+floor(s.y*9.))+ag*20.)*(1.-ag)+(g.y-.5)*.10*(1.+ag*2.);vec3 o=vec3(.1,3.6,4.2),d=normalize(vec3(-.55,.16,-.82)),u=normalize(cross(vec3(0.,1.,0.),d)),w=cross(d,u);p=o+d*ag*9.+(u*cos(a)+w*sin(a))*r;lum=(20.+floor(s.y*4.)*10.)+(.25+1.5*g.z*g.z)*pow(1.-ag,1.3);return p;}
  // the dust on the plate jumps when it sounds
  float a=h.x*6.28318,r=2.+20.*sqrt(h.y);p=vec3(cos(a)*r,.02+.05*g.y*g.y,4.+sin(a)*r);p.y+=M.y*.35*pow(sat_(sin(r*3.-uT*9.)),4.)*g.x;lum=80.+.18+.8*step(.9,g.z)+.6*M.y*step(.6,g.w);return p;}`,
    tone: `ink=0.;thin=1.;c=tone<.5?mix(vec3(.30,.15,.05),vec3(1.05,.62,.22),h.y):tone<1.5?mix(vec3(1.3,.72,.26),vec3(1.5,1.1,.6),h.y):tone<2.5?vec3(1.,.36,.28):tone<3.5?vec3(1.,.66,.20):tone<4.5?vec3(.28,.95,.72):tone<5.5?vec3(.42,.56,1.):tone<6.5?vec3(1.25,.70,.48):tone<7.5?vec3(.035,.018,.04):vec3(1.,.78,.66);`,
  },
  frag: `${AIR}${SKIN}
vec3 heaven(vec3 rd){float y=max(rd.y,0.),az=atan(rd.x,rd.z);vec3 c=mix(vec3(.12,.030,.060),vec3(.022,.010,.046),smoothstep(0.,.10,y));c=mix(c,vec3(.003,.004,.016),smoothstep(.05,.36,y));c+=vec3(1.4,.62,.22)*exp(-pow((az+.42)*2.6,2.)-y*17.)*.62;
  // the sky over a record turns like one: its stars leave rings
  vec2 q=rd.xy-vec2(-.10,.62);float r=length(q),an=atan(q.y,q.x)-uT*.02,i=floor(r*120.),h=h1(i*3.7),l=fract(an/6.2832*(2.+floor(h*3.))+h*7.);c+=mix(vec3(.55,.70,1.),vec3(1.,.76,.52),h1(i*1.9))*thr(abs(fract(r*120.)-.5),.20)*step(.52,h1(i*5.1))*ss(.0,.05,l)*ss(.42,.10,l)*.34*smoothstep(.03,.2,y);return c+vec3(.8,.85,1.)*stars(rd,70.)*.5*smoothstep(.1,.35,y);}
vec3 rain(float x){return .5+.5*cos(6.28318*(x+vec3(0.,.33,.67)));}
// five lines come out of the horn and wind across the whole sky, with the notes running along them
vec3 stave(vec3 ro,vec3 rd,vec4 M){vec3 O=vec3(-.35,3.9,3.6),e=O-ro;float a0=atan(e.x,e.z),y0=e.y/length(e.xz),a=atan(rd.x,rd.z),y=rd.y/max(length(rd.xz),.05);vec3 c=vec3(0);for(int h=0;h<2;h++){float sd=h==0?-1.:1.,u=(a-a0)*sd;if(u<0.)continue;float g=ss(0.,.55,u),mid=y0+.20*g*sin(u*2.6-uT*.5+float(h)*2.)+.30*u*(h==0?.55:.9);for(int i=0;i<5;i++){float f=float(i)-2.,v=n2(vec2(u*9.-uT*2.2,float(i)*3.+float(h)*9.))-.5;float yy=mid+f*(.012+.062*g)+v*(.03+.10*M.y)*g+.03*g*sin(u*5.-uT*1.1+f*.5),d=abs(y-yy);
      vec3 k=hue(.40+.10*float(i)+.12*u);float run=pow(.5+.5*sin(u*7.-uT*1.8+float(i)*1.7),8.);c+=k*(thr(d,.0032+.002*g)*(.38+1.1*run+.8*M.y)+exp(-d*60.)*.09)*exp(-u*.55);
      float x=u*3.2-uT*.42+float(i)*.37,j=floor(x);if(h2(vec2(j,float(i)+float(h)*7.))>.62){vec2 q=vec2((fract(x)-.5)/3.2,y-yy);q=rot(.35*sd)*q;float s=.007+.016*g;float n=length(q*vec2(1.,1.45))-s;c+=mix(k,vec3(1.,.92,.8),.55)*(ss(.003,-.003,n)*1.5+exp(-max(n,0.)*70.)*.35)*exp(-u*.5);vec2 z=q-vec2(s*.9,s*2.6);c+=k*thr(max(abs(z.x),abs(z.y)-s*2.6),.0022)*.7*exp(-u*.5);}}}return c;}
vec4 scene(vec3 ro,vec3 rd,vec2 uv){vec4 M=uPart[1];vec3 c=heaven(rd);c+=stave(ro,rd,M);float t=80.;const vec2 C=vec2(0.,4.);const float RD=22.;
  if(rd.y<0.){float g=-ro.y/rd.y;vec3 P=ro+rd*g;vec2 q=P.xz-C;float r=length(q),a=atan(q.y,q.x);
    if(r<RD){float px=g*.0016/max(-rd.y,.06);vec2 e=q/max(r,1e-3);float s=r+a/6.28318*.42;
      // one groove, wide enough to walk in; it shakes where there was a voice
      float w=.42,v=n2(vec2(a*r*1.7,floor(s/w)))*.7+n2(vec2(a*r*5.,floor(s/w)+9.))*.3,f=fract(s/w)-.5,sil=smoothstep(.42,.58,n2(vec2(floor(s/w)*.13,2.)));f+=(v-.5)*.55;float sl=clamp(f*2.4,-1.,1.),vis=smoothstep(w*.9,w*.15,px);sl*=vis;
      vec3 N=normalize(vec3(e.x*sl*.85,1.,e.y*sl*.85));vec3 R=reflect(rd,N);R.y=abs(R.y)+.01;vec3 fl=reflect(rd,vec3(0,1,0));fl.y=abs(fl.y)+.01;float fr=.05+.95*pow(1.-sat(dot(-rd,N)),4.);c=vec3(.010,.008,.012)+heaven(R)*fr*(.30+.35*vis)+heaven(fl)*pow(1.-sat(-rd.y),4.)*.4*(1.-vis);
      // the light that lies across a record from the middle to the rim, and the colours in it
      for(int i=0;i<2;i++){float an=i==0?1.98:-1.2+.0;float d=atan(sin(a-an-.05*sin(uT*.2)),cos(a-an-.05*sin(uT*.2)));float b=exp(-d*d*(i==0?26.:60.));vec3 k=rain(r*.11+d*1.2+uT*.01)*.55+vec3(1.,.62,.42)*.6;c+=k*b*(i==0?.42:.26)*(.35+.65*abs(sl)+.4*(1.-vis))*smoothstep(3.2,4.5,r)*smoothstep(RD,RD-3.,r);}
      {float pu=pow(.5+.5*sin(a*1.+s*1.35-uT*1.1),12.)+.8*M.y*pow(.5+.5*sin(r*2.2-uT*7.),6.);vec3 k=hue(.40+r*.035+.04*sin(uT*.2));c+=k*thr(abs(f)-.02,.10+px*1.5)*(.10+.95*pu)*vis*exp(-abs(r-7.)*.10);vec3 rf=reflect(rd,normalize(vec3(e.x*sl*.25,1.,e.y*sl*.25)));rf.y=abs(rf.y);c+=stave(vec3(ro.x,-ro.y,ro.z),rf,M)*.30;}
      // gaps between songs
      float ba=smoothstep(.10,.0,abs(fract(r/4.6+.2)-.5)-.0);c*=1.-.6*smoothstep(.03,.0,abs(fract(r/4.6+.2)-.5));
      // where the hand has been: the notes light the groove they were read from
      for(int i=0;i<9;i++){vec4 n=uPart[3+i];if(n.z<=0.||n.z>=1.)continue;float d=abs(r-(4.5+n.x*9.));vec3 k=n.y<.25?vec3(1.,.36,.28):n.y<.5?vec3(1.,.66,.20):n.y<.75?vec3(.28,.95,.72):vec3(.42,.56,1.);c+=k*exp(-d*d*9.)*pow(1.-n.z,1.6)*(.5+.5*abs(sl))*1.1;}
      if(r<3.2){vec3 lb=mix(vec3(.30,.050,.030),vec3(.46,.12,.05),n2(q*3.));float rr=abs(fract(r*2.2)-.5);lb*=.7+.5*smoothstep(.03,.07,rr)*n2(q*vec2(9.,9.));lb+=vec3(.9,.65,.3)*(smoothstep(.05,.0,abs(r-2.9))+smoothstep(.03,.0,abs(r-1.1)))*.5;c=lb*(.45+.5*n2(q*1.3+5.))+heaven(fl)*.10;}
      c=mix(c,vec3(.075,.024,.045),(1.-exp(-g*.012)));t=g;}
    else{c=mix(vec3(.008,.005,.014),vec3(.075,.024,.045),1.-exp(-g*.02));c+=vec3(1.,.5,.3)*exp(-(r-RD)*2.)*.3;t=g;}}
  c=mix(c,heaven(normalize(vec3(rd.x,.025,rd.z))),.80*exp(-abs(rd.y+.006)*42.)*(.75+.5*n2(vec2(rd.x*6.+uT*.03,3.))));
  Skin k=skin();if(k.on>0.&&k.t<t+1.){vec3 b;if(k.who==0){vec3 L=normalize(vec3(-.75,.45,-.35));b=carve(k,rd,L,vec3(1.,.86,.52),mix(vec3(.85,.16,.10),vec3(.35,.10,.75),.5+.5*sin(k.q.y*4.+uT*.4)),56.);b+=vec3(1.,.50,.22)*(pow(1.-abs(dot(k.n,rd)),2.)*(.45+.45*M.y)+.35*sat(-k.n.y)+.5*pow(max(dot(k.n,normalize(vec3(.5,.1,.9))),0.),2.));float g=length(k.q-vec3(-.45,.55,0.));b+=vec3(1.,.62,.25)*M.y*exp(-g*3.)*.7;b*=1.-.35*M.y;}
    else{float ri=pow(1.-abs(dot(k.n,rd)),1.7),g=h3(floor(k.q*120.));vec3 l=normalize(vec3(1.,3.2,5.)-(ro+rd*k.t));b=vec3(.014,.008,.018)+vec3(1.,.52,.30)*ri*(.35+1.1*sat(dot(k.n,l)+.3))*(.6+.8*g)+hue(.45+.1*k.q.y)*pow(max(dot(k.n,l),0.),2.)*(.16+.9*M.y)*(.6+.8*g);b=mix(b,vec3(.06,.02,.04),1.-exp(-k.t*.018));}
    c=mix(c,b,k.on);if(k.on>.5)t=k.t;}
  return vec4(c*(1.-.4*uPart[0].w),t);}
`,
};
