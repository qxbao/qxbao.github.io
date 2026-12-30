// An old yellow wall, full of sun, and a fig that needs only one crack. Every touch drops a seed; from there a root finds its way down, and the wall comes apart from inside.
import { clouds, eye, path, S, tell, AIR } from '../kit.js';
export default {
  id: 'wood', load: clouds('banyan'), quiet: 1,
  cam: (p, s) => { const T = s.tall, x = T ? .3 : -3.1, k = s.wood?.on || 0; const c = path([[-.2, [x - 1.5, 1.2, -9, x, 4.6, 0]], [.22, [x + 6.5, 3.4, -9.2, x, 5.3, 0]], [.8, [x + 6.5, 3.6, -11, x, 5.9, 0]], [1.1, [x + 5, 9.5, -15, x, 8.6, 0]]], p); if (T) { c[2] *= 1.25; c[1] -= 1.2; c[4] -= 1.6; } c[2] -= 1.6 * k; return eye(c, s, .05); },
  look: () => ({ bloom: .85, echo: 0, expo: 1.05, warm: .25, vig: .34, wide: 1 }),
  knobs: (p, s) => [s.wood?.k ?? 0, s.wood?.on || 0, S(.72, 1, p), 0],
  more: tell('wood'),
  dust: { a: 71, n: 1, size: 2.1, gain: 1, firm: 1 },
  grain: {
    seat: `
vec3 mine(vec4 h,vec2 gid,out float lum){float G=clamp(uK.x*uK.x*.14+uK.y*.74+uK.z*.12,0.,1.);vec4 g=more4(gid,5.);vec3 n,p,sun=normalize(vec3(-.62,.72,.30));
  if(h.w<.88){vec4 a=pick(0,1,g.xy,n);float k=floor(a.w+.5);p=a.xyz;
    // it opens from where the seed fell: first the roots, then the trunk, the crown last
    vec3 o=vec3(.0,-.55,0.);float far=length((p-o)*vec3(1.,p.y<o.y?.8:1.,1.))/2.6,born=smoothstep(far-.06,far+.10,G*1.25);p=o+(p-o)*mix(.10,1.,smoothstep(far-.3,far+.45,G*1.25));
    float sw=.018*sin(uT*.8+p.x*3.+p.y*2.)*smoothstep(-.4,1.6,p.y)+(p.y<-.4?.030*sin(uT*.6+p.x*7.)*smoothstep(-.4,-1.8,p.y):0.);p.x+=sw;p=p*vec3(3.3,3.5,2.1)+vec3(1.0,9.2,.2);if(p.y<8.6)p.z=min(p.z,-.25-.35*g.z);
    vec2 l=lit2(p,n,sun);float up=smoothstep(8.6,15.,p.y),thru=pow(sat_(.5+.5*sin(p.x*1.7+p.z*2.+p.y*1.3+uT*.12)),2.);
    if(k>.5&&k<1.5){bool gl=g.z<.16+.38*thru;lum=(gl?20.+.55+.9*g.w:10.+.10+.55*l.x+.30*thru)*1.;}else{lum=(g.z*.8<l.y?30.+.5+1.2*l.y:.10+.95*l.x);}if(born<.05||G<.16+.1*g.w)lum=0.;else lum=floor(lum*.1)*10.+fract(lum*.1)*10.*born;return p;}
  // seeds, dust, and whatever flies in the light
  float w=fract(h.w*37.);p=vec3((h.x*2.-1.)*11.,h.y*15.,-6.+7.*h.z);if(w<.75){p.y=mod(p.y-uT*(.10+.16*g.x),15.);p.x+=.6*sin(uT*.2+g.y*40.);lum=40.+.10+.75*step(.90,g.z);}
  else{float a=uT*(.6+g.x)+g.y*40.;p+=vec3(sin(a)*.9,.5*sin(a*1.7),cos(a*.8)*.7);lum=40.+.6+.6*sin(uT*14.+g.x*90.);}return p;}`,
    tone: `ink=tone>3.5?0.:tone>.5&&tone<2.5?2.2:1.5;thin=1.;c=tone<.5?mix(vec3(.20,.125,.075),vec3(.46,.32,.20),h.y):tone<1.5?mix(vec3(.020,.115,.045),vec3(.10,.30,.075),h.y):tone<2.5?mix(vec3(.52,.80,.12),vec3(1.05,1.05,.32),h.y*h.y):tone<3.5?mix(vec3(1.2,.78,.40),vec3(1.5,1.1,.66),h.y):vec3(1.,.86,.55);`,
  },
  frag: `${AIR}
const float RH=9.3;
vec4 vor(vec2 p){vec2 i=floor(p),f=fract(p),id=vec2(0);float a=9.,b=9.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 n=vec2(x,y),w=n+.15+.7*vec2(h2(i+n),h2(i+n+31.7))-f;float d=dot(w,w);if(d<a){b=a;a=d;id=i+n;}else b=min(b,d);}return vec4(sqrt(b)-sqrt(a),id,sqrt(a));}
// a root: down the wall from where it was sown, wandering, thinner towards its end. x: how far away, y: how round we see it, z: whether it is there yet
vec3 root(vec2 q,vec2 at,float s,float gr){float y=at.y-q.y,L=(at.y+.6)*gr*(.75+.35*h1(s));if(y<-.35||y>L)return vec3(9.,0.,0.);float x=at.x+(.42*sin(y*.62+s*4.)+.20*sin(y*1.7+s*9.)+.07*sin(y*4.3+s*2.))*smoothstep(0.,2.2,y)+(h1(s*3.)-.5)*y*.34;float w=(.035+.20*h1(s*5.+1.)*gr)*pow(sat((L-y)/max(L,.1)),.55)*(1.+.22*sin(y*7.+s)+.12*sin(y*17.+s*3.))*smoothstep(-.35,.12,y)+.004;float d=(q.x-x)*.93;return vec3(abs(d)-w,d/w,1.);}
// small leaves, each with a midrib, lying over one another. x: whether there is one, y: which, z: light on it
vec3 leaves(vec2 q,float thick){vec3 o=vec3(0.);for(int k=0;k<2;k++){vec2 w=q*(5.2+2.1*float(k))+float(k)*9.3,i=floor(w);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 c=i+vec2(x,y);float r=h2(c+float(k)*17.),s=h2(c+5.);if(r>thick)continue;vec2 f=w-c-.5-.5*(vec2(s,h2(c+11.))-.5);f=rot(s*6.+.12*sin(uT*1.1+r*30.))*f;float e=length(f*vec2(1.,2.1+.9*r))+.25*abs(f.y)*step(0.,f.x);if(e<.46){o=vec3(1.,r*3.+s,(.45+.55*smoothstep(.0,.05,abs(f.y)))*(.55+.9*smoothstep(-.3,.3,f.y))*(1.-.5*smoothstep(.30,.46,e)));}}}return o;}
vec3 wallc(vec2 q){float hs=floor((q.x+2.6)/6.6);float u=q.x+2.6-hs*6.6,id=h1(hs+3.);vec3 c=hs==0.?vec3(.66,.43,.17):hs<0.?vec3(.34,.40,.39):vec3(.46,.29,.22);float n=fbm2(q*vec2(.9,.7)+hs*5.),st=n2(vec2(q.x*4.,q.y*.25+9.));
  c*=.62+.55*n+.14*n2(q*19.);float bp=n2(q*.8+hs*8.+3.)*.72+n2(q*3.1)*.22+n2(q*11.)*.13,by=q.y*11.,bx=q.x*4.4+.5*floor(by),br=smoothstep(.5,.36,abs(fract(by)-.5))*smoothstep(.5,.44,abs(fract(bx)-.5));c=mix(c,mix(vec3(.16,.13,.11),vec3(.27,.12,.075)*(.65+.7*h2(floor(vec2(bx,by)))),br)*(.7+.5*n2(q*29.)),smoothstep(.655,.68,bp));c*=1.-.45*smoothstep(.05,.0,abs(bp-.65));c*=1.-.55*smoothstep(.5,.9,st)*smoothstep(1.,9.,q.y);
  // three floors of windows with green shutters, a cornice, a door
  float f=floor((q.y+.1)/3.1),y=q.y+.1-f*3.1,m=(fract((u-.35)/5.9*2.)-.5)*2.95;float d=box2(vec2(m,y-1.65),vec2(.66,1.02));if(f>.5||hs!=0.){vec3 sh=vec3(.055,.135,.105)*(.45+.75*smoothstep(.2,.55,abs(fract(y*10.)-.5)*2.))*(.8+.4*n2(q*5.));float gone=step(.72,h1(f*3.+hs*7.+floor((u-.35)/2.95)));sh=mix(sh,vec3(.012,.016,.012),gone*step(0.,m));sh*=smoothstep(.0,.03,abs(m)-.004)*.8+.2;c=mix(c,sh,smoothstep(.01,-.01,d));c=mix(c,vec3(.52,.45,.33)*(.5+.6*n),smoothstep(.055,.040,abs(d-.055)));c*=1.-.45*smoothstep(.35,0.,-d*0.+abs(y-2.95))*step(abs(m),.95);}
  else{float e=box2(vec2(u-3.3,q.y-1.3),vec2(1.3,1.35));vec3 dr=vec3(.15,.085,.050)*(.5+.6*step(.06,abs(fract(u*2.2)-.5)))*(.7+.5*n2(q*vec2(9.,1.5)));c=mix(c,dr,smoothstep(.01,-.01,e));c=mix(c,vec3(.46,.39,.28),smoothstep(.07,.05,abs(e-.07)));}
  c=mix(c,vec3(.50,.42,.30)*(.5+.7*n),smoothstep(.02,0.,abs(y-.04)-.075));c*=1.-.5*smoothstep(0.,.05,.0-y+.0+3.1-.14)*0.;c*=1.-.55*smoothstep(-.42,-.06,y-3.1)*step(y,3.02);c*=1.-.5*smoothstep(.25,.0,y-.14)*step(.14,y)*0.;c*=.55+.45*smoothstep(0.,.10,min(u,6.6-u));return c;}
vec3 heaven(vec3 rd){float y=max(rd.y,0.);vec3 c=mix(vec3(.80,.66,.40),vec3(.16,.40,.50),smoothstep(.05,.75,y));vec2 q=rd.xz/(rd.y+.3);float f=fbm2(q*1.3+uT*.01);c=mix(c,vec3(.95,.82,.60),smoothstep(.45,.75,f)*.5);vec3 s=normalize(vec3(-.55,.62,.75));return c+vec3(1.5,1.1,.55)*pow(max(dot(rd,s),0.),9.);}
float leaf(vec2 q){float a=n2(q*1.1+vec2(uT*.05,0.)),b=n2(q*3.1+vec2(uT*.13,uT*.05)),e=n2(q*8.);return smoothstep(.40,.62,a*.5+b*.34+e*.2);}
vec4 scene(vec3 ro,vec3 rd,vec2 uv){float K=uK.x,ON=uK.y,GR=uK.z;vec3 c=heaven(rd);float t=60.;
  // roofs behind, going blue
  for(int i=0;i<2;i++){float z=26.-10.*float(i),g=(z-ro.z)/rd.z;vec2 q=ro.xy+rd.xy*g;float k=floor(q.x/5.+float(i)*.4),h=7.+4.*h1(k*3.+float(i)*9.)+.8*step(.5,fract(q.x/5.+float(i)*.4))*h1(k);if(q.y<h&&g>0.){c=mix(heaven(rd),vec3(.42,.52,.42)*(.7+.3*n2(q)),.42+.2*float(i));c=mix(c,vec3(.16,.34,.13)*(.6+.8*n2(q*3.)),smoothstep(h-3.,h,q.y+2.*n2(q*1.3))*(.3+.5*GR));t=g;}}
  float g=-ro.z/rd.z;vec2 q=ro.xy+rd.xy*g;float hs=floor((q.x+2.6)/6.6),top=RH+hs*.7-(hs>.5?2.3:0.)+.10*n2(vec2(q.x*4.,1.));
  // the wall gives way piece by piece, from its cracks
  if(q.y<top&&g>0.){vec4 v=vor(q*.92+.25*vec2(n2(q*2.),n2(q*2.+5.)));float near=9.;vec3 R=vec3(9.,0.,0.);float rs=9.,sh=9.;
    for(int i=0;i<6;i++){vec4 s=uPart[3+i];if(s.w<=0.)continue;near=min(near,length((q-vec2(s.x,s.y-1.5*s.w))*vec2(1.,.55))-3.2*s.w);for(int j=0;j<4;j++){float id=float(i)*3.7+float(j)*1.3+1.;vec2 at=s.xy+vec2((float(j)-1.5)*.07,-.06*float(j));vec3 r=root(q,at,id,j==3?s.w*.55:s.w);if(r.x<R.x)R=r;sh=min(sh,root(q+vec2(-.16,.18),at,id,s.w).x);}}
    float cr=smoothstep(.06+.05*K,.0,v.x)*smoothstep(1.2,-.6,near)*smoothstep(.05,.4,K);float th=h2(v.yz+4.),fall=smoothstep(th,th+.10,(ON*.55+GR*.7)*smoothstep(1.5,-2.5,near))*step(.42,h2(v.yz+9.));
    vec2 w=q+vec2((th-.5)*.05,.0)*K*smoothstep(1.,-1.,near);vec3 n=vec3((h2(v.yz+2.)-.5)*.5*K,(h2(v.yz+6.)-.5)*.4*K,-1.);float da=leaf(q*vec2(.55,.55)+vec2(q.y*.35,0.)),beam=smoothstep(-.6,.6,q.y*.8+q.x*.62-6.2+.8*(n2(vec2(q.x*.5,3.))-.5))*(1.-.75*K),sun=(mix(1.,.10,da)*mix(beam,1.,.10+.45*K*smoothstep(.55,.30,da)))*1.25*(1.+dot(n.xy,vec2(-.6,.7)));vec3 m=wallc(w)*(vec3(.21,.31,.35)+vec3(2.1,1.45,.74)*sun)*.62;m*=1.-.86*cr;m*=1.-.5*smoothstep(.10,-.06,sh);
    if(fall>.5){ // a hole: the room inside, and the green already in it
      vec2 e=q+rd.xy/rd.z*3.;float fl=mod(e.y,3.1);vec3 in_=vec3(.050,.065,.045)*(.4+.9*n2(e*2.))+vec3(.16,.36,.08)*smoothstep(.45,.8,n2(e*3.)*.6+n2(e*11.)*.5)*smoothstep(1.9,.2,fl)+vec3(.75,.62,.28)*exp(-pow((e.x+fl*.6-hs*6.6-1.6)*1.3,2.))*.28;m=in_*(.6+.4*smoothstep(.0,.2,v.x))+vec3(.30,.13,.07)*smoothstep(.12,.05,v.x);}
    // moss where the water stays
    m=mix(m,vec3(.085,.105,.045)*(.5+1.*n2(q*23.))*(.5+sun*.7),smoothstep(.62,.80,n2(q*1.7+4.)*.6+n2(q*7.)*.3)*.6);
    if(R.x<0.){float b=sqrt(max(1.-R.y*R.y,0.)),ba=.7+.5*n2(vec2(R.y*3.,q.y*5.))+.2*n2(q*30.);m=mix(vec3(.17,.115,.075),vec3(.62,.47,.32),sat(b*.55-R.y*.45))*ba*(.40+.85*sun);m+=vec3(.9,.65,.35)*pow(sat(-R.y),4.)*.35*sun;}
    // what has come up from the cracks: leaves, thickest where a seed has taken
    float lv=.75*smoothstep(.60,.80,n2(q*.7+14.)*.7+n2(q*2.9)*.3+.05)*smoothstep(1.,.3,n2(q*.31+2.));for(int i=0;i<6;i++){vec4 s=uPart[3+i];if(s.w>0.){vec2 e=q-s.xy-vec2(0.,.35*s.w);lv=max(lv,1.1*smoothstep(1.,.25,length(e*vec2(1.,.8))/(.25+1.15*s.w)+.5*(n2(q*3.+s.xy)-.5)));}}lv=max(lv,ON*.9*smoothstep(.42,.62,n2(q*.9+3.)*.7+n2(q*3.3)*.3));
    if(lv>.02){vec3 l=leaves(q,lv);if(l.x>.5)m=mix(vec3(.045,.13,.050),vec3(.20,.34,.060),fract(l.y))*l.z*(.42+1.35*sun);else m*=1.-.45*lv;}
    c=m;t=g;}
  // the ground
  {float y=(-.35-ro.y)/rd.y;if(rd.y<0.&&y<t){vec3 P=ro+rd*y;float n=fbm2(P.xz*1.3);c=mix(vec3(.20,.13,.075),vec3(.10,.22,.045),smoothstep(.35,.6,n+.2*K))*(.6+.8*n2(P.xz*9.))*(.5+1.1*(1.-leaf(P.xz*.6)));t=y;}}
  // light comes down in shafts between the leaves
  float sf=0.;vec2 e=uv*rot(.50);for(int i=0;i<3;i++){float f=float(i);sf+=smoothstep(.45,.85,n2(vec2(e.x*(2.6+f*1.7)+f*9.+uT*.02,uT*.05+f)))*.33;}c+=vec3(1.,.80,.42)*sf*(.20+.16*K)*smoothstep(-.7,.6,uv.y);return vec4(c,t);}
`,
};
