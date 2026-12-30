// A head as big as a hill, in snow. Somebody wanted to be remembered. The visitor wipes the snow off, and there is a face, and no name.
import { clouds, eye, path, mix, S, tell, AIR } from '../kit.js';
export default {
  id: 'statue', load: clouds('bust'), folk: ['walk'], quiet: 1,
  cam(p, s) { const T = s.tall, x = T ? 0 : -4.6, c = path([[-.2, [x, 2.2, -40, x, 5, 0]], [.27, [x, 1.5, -19, x, T ? 3.4 : 7.4, 0]], [.62, [x, 1.6, -17.5, x, T ? 3.2 : 7.6, 0]], [1.1, [x * 1.8, 1.3, -35, x * 1.7, 6.2, 0]]], p); return eye(c, s, .05, T ? .82 : 1.0); },
  look: () => ({ bloom: .55, echo: 0, expo: 1.0, warm: 0, vig: .30, wide: 1 }),
  knobs: (p, s) => [s.statue?.k || 0, S(0, 1, s.statue?.on || 0), 0, 0], more: tell('statue'),
  dust: { a: 79, n: 1, size: 2.0, gain: 1, firm: 1 },
  grain: {
    seat: `
vec3 mine(vec4 h,vec2 gid,out float lum){vec4 R=uPart[0],M=uPart[1],g=more4(gid,5.);vec3 n,p;float k=uK.x,on=uK.y;
  if(h.w<.66){vec4 a=pick(0,1,g.xy,n);p=a.xyz*7.6;float yw=-1.45;p.xz=trn(p.xz,yw);n.xz=trn(n.xz,yw);p+=vec3(.6,6.4,2.);vec3 l=normalize(vec3(-.75,.45,-.35));float d=dot(n,l),up=sat_(n.y),nv=abs(dot(n,normalize(uRo-p)));
    // snow lies on it until it is brushed away, and always on what looks up
    float cov=sat_(1.15-k*1.5+.5*(h2(floor(a.xy*9.))-.5)-.25*on)*step(.0,1.),flat_=smoothstep(.55,.85,up);float sn=max(cov*step(h.x,cov*1.2+.05),flat_*step(h.x,.8)*.0+flat_);
    float sh=.05+.62*sat_(d)+.16*up+.16*pow(1.-nv,2.);if(sn>.5){lum=10.+.42+.52*sat_(d+.15)+.1*g.z;p+=n*.10*cov*(1.+g.w);}else{float vein=smoothstep(.0,.06,abs(sin(a.x*9.+a.y*5.+3.*sin(a.y*7.+a.z*4.))));lum=sh*(.72+.28*vein);}if(p.y<.1||dot(n,normalize(uRo-p))<-.12)lum=0.;return p;}
  if(h.w<.70){ // some of us, to see how big it is
    float j=fract(h.w*197.7),i=floor(j*4.);vec3 q=body(uFolk0,uTri0,uKeys.x,g,uT*.4+i*.3,i*2.+1.,n);float yw=1.2;nod(q,n,-.5);q.xz=trn(q.xz,yw);n.xz=trn(n.xz,yw);p=q*.95+vec3(uTall>.5?-5.6+i*1.5:-1.3+i*.95,.66,-6.2-1.1*mod(i,2.));lum=10.+.40+.55*sat_(dot(n,normalize(vec3(-.75,.45,-.35))))+.25*g.z;p.x+=.25*(1.-g.z)*(1.-g.z)*sin(uT*.5+i)*step(.75,g.y);if(g.w>on*.62)lum=0.;return p;}
  // snow falling; more of it at the end
  float z=-16.+30.*h.z,w=1.+R.w;p=vec3((h.x*2.-1.)*(9.+(z+16.)*.7),mod(h.y*18.-uT*(.7+.7*g.x),18.),z);p.x+=.8*sin(uT*.35+g.y*30.)+M.y*4.*(g.w-.5);lum=20.+.75+.3*g.z;if(g.z>.5*w)lum=0.;return p;}`,
    tone: `ink=1.8;thin=tone>1.5&&tone<2.5?.75:1.;c=tone<.5?mix(vec3(.62,.60,.62),vec3(1.05,.99,.92),h.y):tone<1.5?vec3(.92,.96,1.02):tone<2.5?vec3(.98,1.,1.04):mix(vec3(.24,.28,.35),vec3(.42,.46,.53),h.y);`,
  },
  frag: `${AIR}
vec3 fog(vec3 rd){float y=max(rd.y,0.);vec3 c=mix(vec3(.70,.74,.78),vec3(.40,.47,.56),smoothstep(0.,.8,y));vec3 s=normalize(vec3(-.75,.45,.55));c*=vec3(.60,.64,.72);c+=vec3(.62,.40,.24)*pow(max(dot(rd,s),0.),5.);c+=.05*(fbm2(rd.xy*3.+uT*.02)-.5);return c;}
vec4 scene(vec3 ro,vec3 rd,vec2 uv){vec3 c=fog(rd);float t=90.;
  // others of its kind, farther off, with nothing left of the faces
  for(int i=0;i<5;i++){float f=float(i),z=74.-11.*f,x=(h1(f*3.+1.)*2.-1.)*34.-6.,s=1.+.4*h1(f*5.);if(i==4){x=17.;}if(i==3)x=-27.;float g=(z-ro.z)/rd.z;vec2 q=(ro.xy+rd.xy*g-vec2(x,0.))/s;float d=min(length((q-vec2(.3*sin(f),10.5))*vec2(1.,.80))-3.1,min(box2(q-vec2(0.,6.6),vec2(1.6,1.6))-.4,length((q-vec2(0.,1.6))*vec2(.62,1.))-3.9));d+=.5*(n2(q*.9+f*7.)-.5);float m=smoothstep(.35,-.35,d);vec3 k=mix(vec3(.36,.40,.47),vec3(.60,.62,.64),smoothstep(1.5,-2.,q.x+.4*sin(q.y)));c=mix(c,mix(k,fog(rd),1.-exp(-(120.-g*1.0)*.0+-g*.0)-.0+.62+.05*(4.-f)*.6),m);}
  if(rd.y<0.02){float g=-ro.y/min(rd.y,-.0005);for(int i=0;i<3;i++){vec2 q=ro.xz+rd.xz*g;float y=.55*n2(q*.16)+.10*n2(q*.9)-.2+1.3*exp(-dot(q-vec2(.6,2.),q-vec2(.6,2.))*.022);g=(y-ro.y)/min(rd.y,-.0005);}if(g>0.&&g<90.){vec2 q=ro.xz+rd.xz*g;float e=.3,y0=.55*n2(q*.16)+.10*n2(q*.9),y1=.55*n2((q+vec2(-e,e*.5))*.16)+.10*n2((q+vec2(-e,e*.5))*.9),sl=(y0-y1)/e;vec3 s=mix(vec3(.30,.37,.50),vec3(.92,.80,.70),sat(.45+sl*3.2))*(.93+.10*n2(q*9.));s+=step(.992,h2(floor(q*24.)))*.35*exp(-g*.08);
      // the shade of the great head, and a line of footprints that go up to it and stop
      vec2 w=q-vec2(.6,2.);float sh=smoothstep(8.,3.,length((w*rot(.42)-vec2(4.5,0.))*vec2(.62,1.1)));s*=1.-.30*sh;float fx=q.x+2.4+.3*sin(q.y*.6),fo=smoothstep(.16,.08,length(vec2(abs(fx)-.17,(fract(q.y*1.1+step(0.,fx)*.5)-.5)*.9)))*step(q.y,-2.6);s*=1.-.35*fo;c=mix(s,fog(vec3(rd.x,0.,rd.z)),1.-exp(-g*.024));t=g;}}
  return vec4(c*(1.+.10*uPart[0].w),t);}
`,
};
