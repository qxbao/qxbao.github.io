// Thousands of black panes in the ground, each beside somebody. The visitor touches one and it doesn't answer; then decides what they were for, and all of them answer at once.
import { clouds, eye, path, mix, S, tell, AIR } from '../kit.js';
export default {
  id: 'phone', load: clouds('phone'), folk: ['walk'], quiet: 1,
  cam(p, s) { const T = s.tall, r = s.phone?.read || [0, 0, 0], x = T ? 0 : -1.35; let c = path([[-.2, [x, 4.6, -10, x, 1.6, 4]], [.26, [x, 2.0, -4.6, x, T ? .55 : 1.15, 1]], [.7, [x, 1.7, -4.4, x, T ? .5 : 1.15, 1]], [1.1, [x, 3.4, -9, x, 1.6, 8]]], p);
    const w = [T ? [0, 2.1, -9.5, 0, .9, 8] : [-3.0, 1.7, -8.6, -2.3, 1.75, 8], T ? [0, 2, -11, 0, 5.0, 8] : [-4.2, 1.5, -10, -2.6, 5.4, 9], T ? [0, 2.6, -8, 0, .2, 3] : [-3.0, 1.6, -7.6, -1.9, .25, 3]]; for (let i = 0; i < 3; i++) c = mix(c, w[i], S(0, 1, r[i])); return eye(c, s, .05, T ? .95 : 1.1); },
  look: () => ({ bloom: 1.15, echo: .10, expo: 1.1, warm: 0, vig: .42, wide: .5 }),
  knobs: (p, s) => [s.phone?.on || 0, S(-.1, .2, p), 0, 0], more: tell('phone'),
  dust: { a: 74, n: 1, size: 1.5, gain: 1, firm: 1 },
  grain: {
    seat: `
vec3 mine(vec4 h,vec2 gid,out float lum){vec4 R=uPart[0],M=uPart[1],g=more4(gid,5.);vec3 n,p;float w=max(R.x,max(R.y,R.z)),dead=R.w;
  if(h.w<.40&&w<.97){ // the one that is being touched, coming apart
    vec4 a=pick(0,1,g.xy,n);int k=int(a.w+.5);p=a.xyz;float o=M.z,d=k==0?-1.05:k==1?-.70:k==4?-.36:k==3?-.18:k==5?-.26:k==8?-.02:k==10?.06:k==2?.24:k==6?.52:k==7?.84:mix(-.55,.7,fract(sin(floor(p.x*40.)*12.9+floor(p.y*40.)*78.2)*437.5));p.z+=d*o*1.15;if(k==9)p.xy*=1.+.12*o;
    float ti=1.05-.62*o;p.yz=trn(p.yz,ti);n.yz=trn(n.yz,ti);float yw=.45*o+.10*sin(uT*.2);p.xz=trn(p.xz,yw);n.xz=trn(n.xz,yw);p+=vec3(0.,1.05+.35*o+.03*sin(uT*.7),0.);
    vec3 v=normalize(uRo-p),l=normalize(vec3(-.5,.8,-.6));float nv=abs(dot(n,v)),ri=pow(1.-nv,2.);float tn=k==0||k==7?0.:k==4||k==5?1.:k==3||k==6?2.:0.;lum=tn*10.+(k==0?.03+.9*ri:.10+.55*sat_(dot(n,l))+.9*ri)*(k==9?2.:1.);if(k!=0&&k!=2&&k!=1)lum=tn*10.+fract(lum*.1)*10.*smoothstep(0.,.3,o);float go=smoothstep(g.z*.6,g.z*.6+.35,w);p+=go*(g.xyz-.5)*vec3(5.,4.,5.);if(go>.97)lum=0.;return p;}
  if(R.x>.01||R.z>.01){ // they stand over it with their heads down
    bool mir=R.z>R.x;float on=mir?R.z:R.x;if(h.w<.95){float j=fract(h.w*97.7),N=mir?22.:46.,i=floor(j*N),row=mir?floor(i/4.):floor(i/6.),col=mir?mod(i,4.):mod(i,6.);float sp=mir?3.6:2.7;vec3 o=vec3((col-(mir?1.5:2.5))*sp*(.92+.07*row)+(h1(i*3.)-.5)*1.1+.6*mod(row,2.),0.,2.2+row*2.5+(h1(i*7.)-.5)*1.2);if(!mir&&abs(o.x+2.2)<1.6&&row<1.)o.x-=0.;
      vec3 q=body(uFolk0,uTri0,uKeys.x,more4(gid,3.),.10+.03*sin(uT*.4+i),i+3.,n);nod(q,n,.72+.08*sin(uT*.5+i*2.));bow(q,n,.16);float yaw=1.5708+(h1(i*5.)-.5)*.9;q.xz=trn(q.xz,yaw);n.xz=trn(n.xz,yaw);float up=smoothstep(h1(i)*.5,h1(i)*.5+.4,on)*(1.-dead);q*=1.18;q.y*=up;bool dn=mir&&g.w<.42;if(dn){q.y=-q.y;n.y=-n.y;}p=o+q;
      // lit from the palm of the hand
      vec3 hd=o+vec3(0.,1.12,0.)*(dn?-1.:1.)+vec3(cos(yaw),0.,sin(yaw))*.52,l=normalize(hd-p);float d2=dot(hd-p,hd-p),li=sat_(dot(n,l)*.75+.25)/(1.+5.*d2)*(1.6),ri=pow(1.-abs(dot(n,normalize(uRo-p))),2.4);bool e=g.z<ri*.9;lum=mir?(e?40.+.35+.9*ri:50.+.18+.55*li):(e?30.+.25+.55*ri:50.+.10+2.1*li);if(g.y>.985&&!dn){p=hd+(g.xzw-.5)*vec3(.16,.03,.26);lum=60.+2.4;}if(dn)lum=floor(lum*.1)*10.+fract(lum*.1)*10.*.45;if(up<.05)lum=0.;return p;}}
  if(R.y>.01&&h.w<.95){ // every pane goes up, and keeps somebody small inside it
    float j=fract(h.w*97.7),N=64.,i=floor(j*N),r=h1(i*1.7+.3),q=h1(i*3.9),near_=step(i,44.);float hi=mix(1.8,11.,r)+.35*sin(uT*.25+i),z=1.5+24.*q*q;vec3 o=vec3((h1(i*5.3)*2.-1.)*(4.2+z*.62),0.,z);if(uTall<.5&&o.x<-2.+.12*z)hi=max(hi,5.2+.22*z);o.y=mix(hi*R.y-.6*(1.-dead),.10,dead);float an=(h1(i*2.2)-.5)*1.1+.2*sin(uT*.17+i),s=.62;vec2 u=g.xy*2.-1.;
    if(h.w>.80){float i2=floor(h1(i*9.1)*N),r2=h1(i2*1.7+.3),q2=h1(i2*3.9),z2=1.5+24.*q2*q2;vec3 e=vec3((h1(i2*5.3)*2.-1.)*(4.2+z2*.62),(mix(1.8,11.,r2)+.35*sin(uT*.25+i2))*R.y*(1.-dead)-.6,z2);float f=h.x;p=mix(o,e,f);p.y-=sin(f*3.14159)*length(e-o)*.13;lum=60.+.12+1.4*smoothstep(.03,0.,abs(fract(f-uT*.12-r)-.5));return p;}
    if(near_>.5&&g.z<.30){vec3 b=body(uFolk0,uTri0,uKeys.x,more4(gid,3.),uT*.16+r,i,n);b=(b-vec3(0.,.9,0.))*.60;b.z*=.4;p=b;n.z*=.6;lum=70.+.4+1.2*g.w*step(.5,g.w);lum=70.+.10+.5*sat_(n.y);}
    else{bool ed=g.w<.20;if(ed){float sd=floor(g.z*4.);u=sd<1.?vec2(1.,u.y):sd<2.?vec2(-1.,u.y):sd<3.?vec2(u.x,1.):vec2(u.x,-1.);}p=vec3(u*vec2(.37,.80),.02)*vec3(.92,.92,1.);g.x=u.y;lum=ed?80.+2.2:90.+.35+.75*smoothstep(-1.,1.,u.y)*(.6+.6*n2(u*2.+i*7.));if(ed)p.z-=.03;}
    p*=s*2.;p.yz=trn(p.yz,1.5*dead);p.xz=trn(p.xz,an);p+=o;lum=floor(lum*.1)*10.+fract(lum*.1)*10.*(1.-.93*dead);if(near_>.5&&g.z<.30&&dead>.4)lum=0.;if(R.y<.2)lum*=0.;return p;}
  float z=-4.+pow(h.x,1.6)*40.;p=vec3((h.y*2.-1.)*(6.+z*.6),mod(h.z*5.-uT*(.03+.05*g.x)*(1.-2.*R.x),5.),z);lum=(R.x>.4?60.:30.)+.12+.6*step(.94,g.z);return p;}`,
    tone: `ink=tone>5.5&&tone<6.5?0.:tone>8.5?2.6:tone>7.5?0.:tone>6.5?1.5:tone>2.5&&tone<3.5?0.:tone<2.5?1.5:1.8;thin=tone>8.5?.6:1.;c=tone<.5?mix(vec3(.18,.20,.30),vec3(.55,.60,.80),h.y):tone<1.5?mix(vec3(.05,.42,.30),vec3(.70,.60,.22),step(.55,h.y)):tone<2.5?mix(vec3(.62,.20,.34),vec3(.42,.28,.62),h.y):tone<3.5?vec3(.50,.62,1.):tone<4.5?vec3(.55,.80,1.):tone<5.5?mix(vec3(.10,.14,.26),vec3(.62,.76,1.),h.y*h.y):tone<6.5?vec3(.75,.90,1.):tone<7.5?vec3(.13,.045,.02):tone<8.5?vec3(1.,.64,.30):mix(vec3(.95,.36,.10),vec3(1.2,.74,.32),h.y);`,
  },
  frag: `${AIR}
// the panes, lying as they fell: how black, how much of an edge, whether anything shows on it
vec3 field(vec2 q,vec3 rd,float tt,vec4 R,float wave,vec4 M){float far=exp(-tt*.045);vec3 so=mix(vec3(.030,.022,.030),vec3(.085,.058,.050),n2(q*1.7)*.6+n2(q*9.)*.4)*(.55+.6*n2(q*27.));vec3 c=so;
  for(int L=0;L<2;L++){vec2 w=q*(1.02+.33*float(L))+float(L)*vec2(3.7,8.1),i=floor(w),f=fract(w)-.5;float r=h2(i+float(L)*41.);if(L==0&&length(q)<.9)continue;f-=.40*(vec2(h2(i+3.),h2(i+8.))-.5);f*=rot((r-.5)*2.6);float d=box2(f,vec2(.135,.29))-.045;if(r<.16)continue;float sh=smoothstep(.10,.0,d);c*=1.-.45*sh;if(d<0.){vec2 u=f/vec2(.18,.335);vec3 rr=reflect(rd,normalize(vec3((r-.5)*.24,1.,(h2(i+5.)-.5)*.24)));float st=stars(normalize(rr),30.),gl=pow(1.-sat(-rd.y),3.);vec3 b=vec3(.004,.005,.010)+vec3(.16,.20,.36)*gl*.55+vec3(.8,.9,1.)*st*.7;b+=vec3(.20,.27,.50)*smoothstep(-.016,0.,d)+vec3(.10,.13,.26)*smoothstep(.9,-.6,u.y-u.x*.6)*(.35+.65*step(.72,r));
      // fingers were here
      float sm=smoothstep(.55,.0,length(u-vec2(.1,-.2)))*n2(u*7.+r*30.);b+=vec3(.05,.07,.12)*sm;b*=1.-.65*smoothstep(.50,.75,n2(q*2.3+r*9.)*.7+n2(q*13.)*.3);
      float th=length(q-vec2(0.,1.))*.55+4.*h2(i+13.),on=smoothstep(th,th+1.5,wave)*(1.-R.w);vec3 sc=mix(vec3(.45,.70,1.25),vec3(1.,.95,.9),h2(i+17.))*(.55+.6*smoothstep(-.8,.9,u.y))*(.75+.35*step(.5,fract(u.y*4.+r*3.))*step(abs(u.x),.7));b=mix(b,sc*1.5,on);c=b;}
      else c+=vec3(.30,.50,1.)*exp(-d*13.)*.35*smoothstep(length(q)*.55+4.*h2(i+13.),length(q)*.55+4.*h2(i+13.)+1.5,wave)*(1.-R.w);}
  return c;}
vec3 heaven(vec3 rd,float k){float y=max(rd.y,0.);vec3 c=mix(vec3(.085,.085,.16),vec3(.008,.011,.032),smoothstep(0.,.5,y));c+=vec3(.75,.85,1.)*stars(rd,60.)*smoothstep(.02,.2,y);vec2 q=rd.xy*rot(.5);c+=vec3(.16,.13,.26)*exp(-q.y*q.y*11.)*fbm2(q*5.)*.9;c=c+k*vec3(.10,.20,.42)*exp(-y*7.);float az=atan(rd.x,rd.z);for(int i=0;i<2;i++){float f=float(i),h=.018+.050*(1.-.5*f)*n2(vec2(az*(3.+3.*f)+f*9.,f))+.010*n2(vec2(az*17.,f+3.))+.004*n2(vec2(az*61.,f));c=mix(c,mix(vec3(.10,.10,.19),vec3(.030,.030,.062),.35+.45*f)+k*vec3(.06,.12,.26),smoothstep(.003,-.003,rd.y-h)*smoothstep(-.02,.012,rd.y+.004));}return c+vec3(.10,.10,.19)*exp(-abs(rd.y)*60.)*.5;}
vec4 scene(vec3 ro,vec3 rd,vec2 uv){vec4 R=uPart[0],M=uPart[1];float wave=R.x*30.;vec3 c=heaven(rd,R.x*.9);float t=80.;
  if(rd.y<0.){float g=-ro.y/rd.y;vec3 P=ro+rd*g;vec2 q=P.xz;c=field(q,rd,g,R,wave,M);c=mix(c,vec3(.085,.085,.16)+R.x*.9*vec3(.10,.20,.42)*(1.-R.w),1.-exp(-max(g-3.,0.)*.045));t=g;
    // the ground under the one being touched answers a little
    c+=vec3(.25,.36,.75)*exp(-dot(q,q)*1.6)*(.06+.5*M.y)*(1.-max(R.x,max(R.y,R.z)));
    if(R.y>.01)c=mix(c,vec3(.012,.012,.030)+c*.35+vec3(.45,.22,.08)*.10*exp(-g*.03),R.y);
    // a lake as black as the panes, and everybody in it twice
    if(R.z>.01){vec2 e=vec2(n2(q*vec2(1.2,3.)+uT*.2)-.5,n2(q*vec2(1.3,3.2)-uT*.17)-.5)*.018;vec3 r=reflect(rd,normalize(vec3(e.x,1.,e.y)));vec3 f=heaven(r,0.)*(.35+.65*pow(1.-sat(-rd.y),2.))+vec3(.0,.004,.012);float m=smoothstep(.35,.65,R.z*1.6-.3+.4*(n2(q*.5)-.5));c=mix(c,f,m);if(m>.5)t=80.;}}
  // light standing in the air over all of them
  if(R.x>.01){float h=0.;for(int i=0;i<4;i++){float z=3.+5.*float(i),g=(z-ro.z)/rd.z;vec2 q=ro.xy+rd.xy*g;h+=exp(-max(q.y,0.)*.8)*step(0.,q.y)*(.4+.8*n2(vec2(q.x*1.3+float(i)*7.,uT*.1)));}c+=vec3(.12,.24,.52)*h*.09*R.x*(1.-R.w);}
  c+=vec3(.085,.090,.185)*exp(-abs(rd.y+.012)*34.)*(.45+.35*n2(vec2(rd.x*5.+uT*.03,rd.y*40.)));
  if(R.y>.01)c+=vec3(.42,.19,.06)*exp(-abs(rd.y-.10)*4.)*.16*R.y*(1.-R.w);
  return vec4(c,t);}
`,
};
