// A black plate as wide as a plain, cut with one groove that winds inwards. A hand drawn across it finds out what the groove was for.
import { clouds, eye, path, mix, S, tell, AIR } from '../kit.js';
export default {
  id: 'music', load: clouds('horn'), folk: ['walk'], quiet: 1,
  cam(p, s) { const T = s.tall, o = s.music || {}, x = T ? 0 : -1.9; let c = path([[-.2, [x, 15, -9, x, 0, 4]], [.27, [x, 2.4, -8.6, x, T ? .5 : 2.1, 4]], [.6, [x, 2.2, -8.0, x, T ? .5 : 2.1, 4]], [1.1, [x * 1.2, 10, -13, x * .8, 1.2, 4]]], p); return eye(c, s, .06, T ? .85 : 1.05); },
  look: () => ({ bloom: 1.1, echo: .22, expo: 1.05, warm: .05, vig: .4, wide: .6 }),
  knobs: (p, s) => [s.music?.k || 0, S(0, 1, s.music?.on || 0), 0, 0], more: tell('music'),
  dust: { a: 78, n: 1, size: 1.6, gain: 1, firm: 1 },
  grain: {
    seat: `
vec3 mine(vec4 h,vec2 gid,out float lum){vec4 R=uPart[0],M=uPart[1],g=more4(gid,5.);vec3 n,p;float on=uK.y;
  if(h.w<.40){vec4 a=pick(0,1,g.xy,n);p=a.xyz*2.7;p.xz=trn(p.xz,2.35);n.xz=trn(n.xz,2.35);p+=vec3(1.0,2.7,5.);vec3 v=normalize(uRo-p);float ri=pow(1.-abs(dot(n,v)),2.);vec2 l=lit2(p,n,normalize(vec3(-.7,.35,.6)));lum=g.z*.7<ri?10.+.25+.9*ri+.7*M.y:.05+.75*l.x+.5*M.y*ri;return p;}
  if(h.w<.64){ // what comes out of the horn: a ring for every note, in the colour of the note
    float i=floor(h.x*9.);vec4 s=uPart[3+int(i)];float ag=s.z;if(ag<=0.||ag>=1.){lum=0.;return vec3(0.,-9.,0.);}float a=g.x*6.28318,r=.5+ag*(5.5+2.*s.y);r+=.16*sin(a*(5.+floor(s.y*9.))+ag*20.)*(1.-ag)+(g.y-.5)*.10*(1.+ag*2.);vec3 o=vec3(.1,3.6,4.2),d=normalize(vec3(-.55,.16,-.82)),u=normalize(cross(vec3(0.,1.,0.),d)),w=cross(d,u);p=o+d*ag*9.+(u*cos(a)+w*sin(a))*r;lum=(20.+floor(s.y*4.)*10.)+(.25+1.5*g.z*g.z)*pow(1.-ag,1.3);return p;}
  if(h.w<.86){ // they keep to the groove: once round, and once more, each time a little nearer to the middle
    float j=fract(h.w*197.7),N=38.,i=floor(j*N),u=fract(i/N+uT*.0025*(1.+.5*M.y)),th=u*6.28318*4.+.6,r=13.-u*8.5;vec3 q=body(uFolk0,uTri0,uKeys.x,g,uT*.45+i*.37,i+20.,n);float yw=-(th+1.5708);yw=-th-1.5708;q.xz=trn(q.xz,-yw);n.xz=trn(n.xz,-yw);p=q*.62+vec3(cos(th)*r,0.,4.+sin(th)*r);if(length(p.xz-uRo.xz)<2.6){lum=0.;return p;}vec2 l=lit2(p,n,normalize(vec3(-.4,.25,1.)));lum=g.z*.75<l.y?60.+.4+1.3*l.y:70.+.12;return p;}
  // the dust on the plate jumps when it sounds
  float a=h.x*6.28318,r=2.+20.*sqrt(h.y);p=vec3(cos(a)*r,.02+.05*g.y*g.y,4.+sin(a)*r);p.y+=M.y*.35*pow(sat_(sin(r*3.-uT*9.)),4.)*g.x;lum=80.+.18+.8*step(.9,g.z)+.6*M.y*step(.6,g.w);return p;}`,
    tone: `ink=tone>1.5&&tone<5.5||tone>7.5?0.:1.7;thin=1.;c=tone<.5?mix(vec3(.30,.15,.05),vec3(1.05,.62,.22),h.y):tone<1.5?mix(vec3(1.3,.72,.26),vec3(1.5,1.1,.6),h.y):tone<2.5?vec3(1.,.36,.28):tone<3.5?vec3(1.,.66,.20):tone<4.5?vec3(.28,.95,.72):tone<5.5?vec3(.42,.56,1.):tone<6.5?vec3(1.25,.70,.48):tone<7.5?vec3(.035,.018,.04):vec3(1.,.78,.66);`,
  },
  frag: `${AIR}
vec3 heaven(vec3 rd){float y=max(rd.y,0.);vec3 c=mix(vec3(.95,.36,.24),vec3(.34,.12,.30),smoothstep(0.,.17,y));c=mix(c,vec3(.030,.035,.13),smoothstep(.10,.55,y));c+=vec3(1.4,.62,.22)*exp(-pow((atan(rd.x,rd.z)+.42)*1.7,2.)-y*9.)*.75;c+=vec3(.8,.85,1.)*stars(rd,55.)*smoothstep(.15,.4,y);vec2 q=rd.xz/(rd.y+.14);float f=fbm2(q*vec2(.4,1.3)+3.+uT*.008);c=mix(c,vec3(1.1,.42,.30)*.8,smoothstep(.5,.8,f)*.45*smoothstep(.02,.1,y)*smoothstep(.5,.15,y));return c;}
vec3 rain(float x){return .5+.5*cos(6.28318*(x+vec3(0.,.33,.67)));}
vec4 scene(vec3 ro,vec3 rd,vec2 uv){vec4 M=uPart[1];vec3 c=heaven(rd);float t=80.;const vec2 C=vec2(0.,4.);const float RD=22.;
  if(rd.y<0.){float g=-ro.y/rd.y;vec3 P=ro+rd*g;vec2 q=P.xz-C;float r=length(q),a=atan(q.y,q.x);
    if(r<RD){float px=g*.0016/max(-rd.y,.06);vec2 e=q/max(r,1e-3);float s=r+a/6.28318*.42;
      // one groove, wide enough to walk in; it shakes where there was a voice
      float w=.42,v=n2(vec2(a*r*1.7,floor(s/w)))*.7+n2(vec2(a*r*5.,floor(s/w)+9.))*.3,f=fract(s/w)-.5,sil=smoothstep(.42,.58,n2(vec2(floor(s/w)*.13,2.)));f+=(v-.5)*.55;float sl=clamp(f*2.4,-1.,1.),vis=smoothstep(w*.9,w*.15,px);sl*=vis;
      vec3 N=normalize(vec3(e.x*sl*.85,1.,e.y*sl*.85));vec3 R=reflect(rd,N);R.y=abs(R.y)+.01;vec3 fl=reflect(rd,vec3(0,1,0));fl.y=abs(fl.y)+.01;float fr=.05+.95*pow(1.-sat(dot(-rd,N)),4.);c=vec3(.010,.008,.012)+heaven(R)*fr*(.30+.35*vis)+heaven(fl)*pow(1.-sat(-rd.y),4.)*.4*(1.-vis);
      // the light that lies across a record from the middle to the rim, and the colours in it
      for(int i=0;i<2;i++){float an=i==0?1.98:-1.2+.0;float d=atan(sin(a-an-.05*sin(uT*.2)),cos(a-an-.05*sin(uT*.2)));float b=exp(-d*d*(i==0?26.:60.));vec3 k=rain(r*.11+d*1.2+uT*.01)*.55+vec3(1.,.62,.42)*.6;c+=k*b*(i==0?.42:.26)*(.35+.65*abs(sl)+.4*(1.-vis))*smoothstep(3.2,4.5,r)*smoothstep(RD,RD-3.,r);}
      // gaps between songs
      float ba=smoothstep(.10,.0,abs(fract(r/4.6+.2)-.5)-.0);c*=1.-.6*smoothstep(.03,.0,abs(fract(r/4.6+.2)-.5));
      // where the hand has been: the notes light the groove they were read from
      for(int i=0;i<9;i++){vec4 n=uPart[3+i];if(n.z<=0.||n.z>=1.)continue;float d=abs(r-(4.5+n.x*9.));vec3 k=n.y<.25?vec3(1.,.36,.28):n.y<.5?vec3(1.,.66,.20):n.y<.75?vec3(.28,.95,.72):vec3(.42,.56,1.);c+=k*exp(-d*d*9.)*pow(1.-n.z,1.6)*(.5+.5*abs(sl))*1.1;}
      if(r<3.2){vec3 lb=mix(vec3(.30,.050,.030),vec3(.46,.12,.05),n2(q*3.));float rr=abs(fract(r*2.2)-.5);lb*=.7+.5*smoothstep(.03,.07,rr)*n2(q*vec2(9.,9.));lb+=vec3(.9,.65,.3)*(smoothstep(.05,.0,abs(r-2.9))+smoothstep(.03,.0,abs(r-1.1)))*.5;c=lb*(.45+.5*n2(q*1.3+5.))+heaven(fl)*.10;}
      c=mix(c,vec3(.55,.20,.20),(1.-exp(-g*.012)));t=g;}
    else{c=mix(vec3(.020,.012,.030),vec3(.42,.15,.18),1.-exp(-g*.02));c+=vec3(1.,.5,.3)*exp(-(r-RD)*2.)*.3;t=g;}}
  c=mix(c,heaven(normalize(vec3(rd.x,.025,rd.z))),.80*exp(-abs(rd.y+.006)*42.)*(.75+.5*n2(vec2(rd.x*6.+uT*.03,3.))));return vec4(c*(1.-.4*uPart[0].w),t);}
`,
};
