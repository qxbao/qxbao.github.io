// The layer of many colours. The visitor takes it for a treasury: a nave with windows of broken plastic, and thrones as far as one can see.
import { clouds, eye, path, S, tell, AIR } from '../kit.js';
export default {
  id: 'gems', load: clouds('plastic'), quiet: 1,
  cam: (p, s) => { const T = s.tall, x = T ? 0 : -1.5; const c = path([[-.2, [0, 9, -20, 0, 9, 0]], [.16, [0, 3.0, -17, 0, 3.4, 0]], [.42, [x * .8, 2.2, -4.5, x, T ? 2.0 : 2.9, 9]], [.75, [x, 1.5, 1.6, x, T ? 1.6 : 2.4, 12]], [1.1, [x * .4, 5.8, 4.5, 0, 5.4, 30]]], p); return eye(c, s, .05, T ? .9 : 1.0); },
  look: () => ({ bloom: 1.15, echo: .06, expo: 1.05, warm: 0, vig: .4, wide: .7 }),
  knobs: (p) => [S(.10, .34, p), p, S(.45, .7, p), 0],
  dust: { a: 73, n: 1, size: 1.7, gain: 1, firm: 1 }, more: tell('gems'),
  grain: {
    seat: `
vec3 glas(float r){return r<.18?vec3(1.,.10,.08):r<.36?vec3(.06,.34,1.):r<.52?vec3(.05,.85,.75):r<.66?vec3(1.,.66,.08):r<.80?vec3(.95,.92,.85):r<.9?vec3(.12,.80,.22):vec3(.95,.22,.60);}
vec3 mine(vec4 h,vec2 gid,out float lum){vec4 g=more4(gid,5.);vec3 n,p;
  if(h.w<.74){bool me=h.w<.24;float N=34.,i=me?0.:1.+floor(fract(h.w*91.7)*N),k=floor((i-1.)*.5),s=mod(i,2.)<.5?-1.:1.;vec4 a=pick(0,1,g.xy,n);float kind=floor(a.w+.5);p=a.xyz;if(kind>.5){lum=0.;if(kind>1.5||h.w>.62||me){return vec3(0.,-30.,0.);}
      // jars, hung from the vault like lamps
      float j=floor(h.x*22.);vec3 c=vec3((mod(j,2.)<.5?-1.:1.)*2.35,7.6+.5*sin(j*2.1),3.+floor(j*.5)*4.);c.x+=.06*sin(uT*.5+j);p=p*.52;p.xz=trn(p.xz,j+uT*.1);p+=c;vec3 v=normalize(uRo-p);n.xz=trn(n.xz,j+uT*.1);float ri=1.-abs(dot(n,v));lum=(floor(h1(j*3.)*3.)+1.)*10.+.10+1.5*pow(ri,2.2)+.35*step(.96,g.z);return p;}
    float sc=me?1.45:1.02;p.y+=1.;p*=sc;float yaw=me?3.14159+.10*sin(uT*.15):3.14159+s*(.95+.2*(h1(i)-.5));p.xz=trn(p.xz,yaw);n.xz=trn(n.xz,yaw);p+=me?vec3(0.,1.05,9.):vec3(s*(3.6+.15*h1(i*3.)),0.,6.2+k*2.35);
    vec3 v=normalize(uRo-p),L=normalize(vec3(-s*.0+.5,.7,.6));float nv=abs(dot(n,v)),ri=pow(1.-nv,2.2),up=sat_(n.y);vec3 win=vec3(0.);float side=sat_(-n.x*s*.0+abs(n.x));lum=g.z*.75<ri?4.+0.:0.;
    float st=mod(floor(p.z/1.3+p.y*.9)+(n.x>0.?3.:0.),4.);bool ed=g.z*.8<ri;lum=(me?40.:50.)+(ed?.9+1.1*ri:.10+.62*up+.34*side);if(!me&&!ed&&g.w<.45)lum=(st+0.)*10.+.25+.5*side;return p;}
  // what hangs in the light, in the colour of the window it passes
  p=vec3((h.x*2.-1.)*5.6,h.y*9.5,-4.+34.*h.z);p.y=mod(p.y-uT*(.05+.09*g.x),9.5);p.x+=.3*sin(uT*.2+g.y*30.);lum=floor(mod(floor(p.z*.7+p.y*.6)+(p.x>0.?2.:0.),4.))*10.+.22+1.0*step(.9,g.z);return p;}`,
    tone: `ink=tone>3.5?1.7:tone<3.5&&tone>-.5?0.:1.;thin=1.;c=tone<.5?vec3(1.,.16,.10):tone<1.5?vec3(.16,.45,1.):tone<2.5?vec3(.10,.95,.80):tone<3.5?vec3(1.,.72,.16):tone<4.5?mix(vec3(.62,.60,.66),vec3(1.15,1.08,.98),h.y):mix(vec3(.22,.24,.34),vec3(.46,.46,.56),h.y);`,
  },
  frag: `${AIR}
vec3 glas(float r){return r<.18?vec3(1.,.07,.05):r<.36?vec3(.04,.24,1.):r<.52?vec3(.03,.80,.72):r<.66?vec3(1.,.58,.05):r<.80?vec3(.92,.90,.82):r<.9?vec3(.08,.75,.16):vec3(.95,.14,.55);}
// broken pieces, fitted together
vec3 pane(vec2 p,float sc,out float lead){vec2 q=p*sc,i=floor(q),f=fract(q),id=vec2(0);float a=9.,b=9.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 n=vec2(x,y),w=n+.12+.76*vec2(h2(i+n),h2(i+n+31.7))-f;float d=dot(w,w);if(d<a){b=a;a=d;id=i+n;}else b=min(b,d);}lead=smoothstep(.02,.10,sqrt(b)-sqrt(a));float r=h2(id+5.);vec3 c=glas(r);return c*(.45+.75*h2(id+11.))*(.7+.5*n2(p*9.+id));}
float arch(vec2 q,vec2 b){float r=b.x*1.55;vec2 e=vec2(abs(q.x)+r-b.x,q.y-b.y);return q.y<b.y?max(abs(q.x)-b.x,-q.y):length(e)-r;}
float day(float z){return .62+.75*n2(vec2(z*.18-uT*.06,2.));}
vec3 side(vec2 q){float w=5.2,i=floor(q.x/w),x=(q.x/w-i-.5)*w;vec3 st=vec3(.040,.036,.052)*(.6+.8*n2(q*vec2(1.3,2.3)))*(.7+.4*step(.05,abs(fract(q.y*.9)-.02)));float d=arch(vec2(x,q.y-1.5),vec2(1.65,4.6));if(d<0.){float l,m;vec3 a=pane(vec2(x,q.y)+i*7.,1.55,l),b=pane(vec2(x,q.y)*1.+i*3.+9.,4.6,m);vec3 c=mix(a*l,b*m,.38);float bar=smoothstep(.03,.07,min(abs(abs(x)-.02),abs(mod(q.y,1.6)-.8)));return c*bar*day(q.x)*1.55*smoothstep(0.,-.14,d);}
  st+=vec3(.55,.42,.62)*exp(-d*7.)*.10;return st*(1.+.5*smoothstep(2.4,2.2,abs(x)));}
vec4 nave(vec3 ro,vec3 rd,bool deep){float t=90.;vec3 c=vec3(0);const float W=5.7,H=7.6,Z=44.;float s=rd.x>0.?1.:-1.,g=(s*W-ro.x)/rd.x;vec3 P=ro+rd*g;
  if(P.y<H){c=side(vec2(P.z,P.y));t=g;}
  // the vault, ribbed, with a little of every colour on it
  {vec2 o=vec2(ro.x,ro.y-H),d=rd.xy;float A=dot(d,d),B=dot(o,d),D=B*B-A*(dot(o,o)-W*W);if(D>0.){float x=(-B+sqrt(D))/A;vec3 V=ro+rd*x;if(x>0.&&V.y>=H&&x<t+.01){float an=atan(V.y-H,V.x),rb=abs(fract(V.z/5.2)-.0);rb=min(rb,1.-rb)*5.2;float e=min(rb,abs(fract(V.z/5.2+an/3.14159)-.5)*3.);c=vec3(.030,.028,.045)*(.6+.8*n2(vec2(an*5.,V.z*1.3)))+vec3(.10,.09,.13)*smoothstep(.20,.10,e);vec3 k=glas(h2(floor(vec2(an*4.,V.z*.8))+3.));c+=k*.05*pow(abs(cos(an)),2.)*day(V.z);t=x;}}}
  g=(Z-ro.z)/rd.z;if(g>0.&&g<t){vec2 q=ro.xy+rd.xy*g;vec2 e=q-vec2(0.,7.4);float r=length(e),a=atan(e.y,e.x);c=vec3(.03,.028,.045);if(r<4.6){float n=r<1.2?8.:r<2.9?16.:24.,ri=r<1.2?0.:r<2.9?1.:2.,sg=fract(a*n/6.28318+.5*ri)-.5;float le=smoothstep(.03,.07,min(abs(sg)-.0<.5?(.5-abs(sg))*6.28*r/n:9.,min(abs(r-1.2),min(abs(r-2.9),4.6-r))));float l;vec3 k=pane(e,2.6,l);k=mix(k*l,glas(h1(floor(a*n/6.28318+.5*ri)+ri*31.)),.55);c=k*le*2.6;}else c+=vec3(.7,.5,.6)*exp(-(r-4.6)*2.)*.12;t=g;}
  return vec4(c,t);}
vec4 scene(vec3 ro,vec3 rd,vec2 uv){vec4 o=nave(ro,rd,true);
  float g=-ro.y/rd.y;if(rd.y<0.&&g<o.a){vec3 P=ro+rd*g;vec2 q=P.xz;float tile=smoothstep(.0,.05,min(abs(fract(q.x*.7+.5)-.5),abs(fract(q.y*.7)-.5))-.0+.0),fr=.12+.88*pow(1.-sat(-rd.y),4.);vec3 r=reflect(rd,normalize(vec3((n2(q*7.)-.5)*.030,1.,(n2(q*7.+9.)-.5)*.030)));vec3 f=nave(P+vec3(0.,.01,0.),r,false).rgb;vec3 c=vec3(.022,.020,.030)*(.7+.6*n2(q*2.))*(.5+.5*tile);
    // colour thrown on the floor by the windows on the left
    vec3 l=normalize(vec3(-.72,.62,-.10));float u=(-5.7-P.x)/l.x;vec3 w=P+l*u;c+=side(w.zy)*step(1.6,w.y)*.42*step(w.y,7.6);c=mix(c,f,fr);
    if(length(q-vec2(0.,9.))<2.3){float e=length(q-vec2(0.,9.));c=c*.8+vec3(.7,.62,.5)*.12*smoothstep(2.3,1.9,e);}o=vec4(c,g);}
  // the steps the first of them stands on
  for(int i=0;i<3;i++){float R=2.3-.45*float(i),y=.35*float(i+1),h=(y-ro.y)/rd.y;vec3 P=ro+rd*h;if(rd.y<0.&&h>0.&&h<o.a&&length(P.xz-vec2(0.,9.))<R){o=vec4(vec3(.10,.095,.12)*(.6+.6*n2(P.xz*4.))+glas(h1(floor(P.x*1.3)+7.))*.05,h);}
    vec2 a=ro.xz-vec2(0.,9.),d=rd.xz;float A=dot(d,d),B=dot(a,d),D=B*B-A*(dot(a,a)-R*R);if(D>0.){float x=(-B-sqrt(D))/A;float py=ro.y+rd.y*x;if(x>0.&&x<o.a&&py<y&&py>y-.35){vec3 P=ro+rd*x;o=vec4(vec3(.055,.050,.070)*(.6+.8*smoothstep(y-.35,y,py))+vec3(.5,.42,.36)*smoothstep(.03,.0,y-py)*.3,x);}}}
  // the light on its way from the windows
  float j=dither();vec3 s=vec3(0);float T=min(o.a,34.);for(int i=0;i<12;i++){vec3 P=ro+rd*T*(float(i)+j)/12.;if(P.z<-2.)continue;vec3 l=normalize(vec3(-.72,.62,-.10));float u=(-5.7-P.x)/l.x;vec3 w=P+l*u;float x=(fract(w.z/5.2)-.5)*5.2;s+=(w.y<7.4&&w.y>1.5?1.:0.)*smoothstep(1.7,1.1,abs(x))*glas(h2(floor(vec2(w.z*.55,w.y*.45))+5.));}o.rgb+=s/12.*T*.0062;
  // still outside: the ground, layer on layer, and the one that shines
  if(ro.z<-7.){float h=(-7.-ro.z)/rd.z;vec2 q=ro.xy+rd.xy*h;float y=q.y+.5*sin(q.x*.35)+.5*(n2(q*vec2(.5,.9))-.5),d=arch(vec2(q.x,q.y+.4),vec2(2.5,3.0));if(d>0.||rd.z<=0.){float la=y*1.5,i=floor(la),f=fract(la),n=n2(q*vec2(3.,11.)+i)*.6+n2(q*vec2(13.,31.))*.4;vec3 c=mix(vec3(.085,.046,.026),vec3(.040,.036,.046),h1(i*3.))*(.35+1.1*n)+vec3(.3,.2,.12)*exp(-min(f,1.-f)*30.)*.12;float ly=exp(-pow(abs(y-7.2)/.55,4.)),l,m;vec3 k=pane(q+3.,2.6,l),k2=pane(q,7.,m);c=mix(c,mix(k*l,k2*m,.4)*1.35,ly);c+=k*.06*exp(-abs(y-7.2)*.9);c*=1.-.6*smoothstep(.25,.0,d);c+=vec3(1.,.75,.6)*.18*exp(-d*3.)*l*.4;o=vec4(c*(1.-.0),60.);}}
  return o;}
`,
};
