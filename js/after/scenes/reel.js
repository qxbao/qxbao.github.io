// A hall in the ice, a reel of film in the middle of it. The visitor holds the film to the light, and sees this very page.
import { clouds, eye, path, picture, S, tell, AIR } from '../kit.js';
import { frames } from '../film.js';
export default {
  id: 'reel', load: async (gl) => ({ ...(await clouds('reel')(gl)), uFilm: picture(gl, await frames()) }), quiet: 1,
  cam(p, s) { const T = s.tall, x = T ? 0 : -1.7; const c = path([[-.2, [0, 2.2, -17, 0, 2.0, 0]], [.27, [x, 1.75, -6.6, x, T ? 1.5 : 2.0, 0]], [.55, [x, 1.75, -6.2, x, T ? 1.5 : 2.0, 0]], [.80, [x * .7, 2.05, -4.4, x * .72, T ? 1.9 : 2.2, 0]], [.92, T ? [1.25, 2.3, -2.35, .60, 1.75, 0] : [1.05, 2.3, -1.95, .10, 2.02, 0]], [1.1, T ? [1.25, 2.3, -2.30, .60, 1.75, 0] : [1.05, 2.3, -1.90, .10, 2.02, 0]]], p); return eye(c, s, .05, T ? .9 : 1.05); },
  look: () => ({ bloom: 1.0, echo: .05, expo: 1.1, warm: 0, vig: .42, wide: .6 }),
  knobs: (p) => [S(.18, .55, p), S(.50, .86, p), 0, 0], more: tell('reel'),
  dust: { a: 86, n: 1, size: 1.6, gain: 1, firm: 1 },
  grain: {
    seat: `
vec3 mine(vec4 h,vec2 gid,out float lum){vec4 g=more4(gid,5.);vec3 n,p;
  if(h.w<.55){vec4 a=pick(0,1,g.xy,n);float k=floor(a.w+.5);p=a.xyz*.86;float an=-uT*.10-uK.x*5.;p.xy=trn(p.xy,an);n.xy=trn(n.xy,an);float yw=.62;p.xz=trn(p.xz,yw);n.xz=trn(n.xz,yw);p+=vec3(uTall>.5?1.35:1.75,2.18,.62);vec3 l=normalize(vec3(-.6,.7,-.3));float ri=pow(1.-abs(dot(n,normalize(uRo-p))),2.),d=sat_(dot(n,l));lum=(k>.5&&k<1.5?10.:0.)+.06+.65*d+.8*ri;return p;}
  // breath, frost, and the light that falls through the film
  float z=-8.+16.*h.z;p=vec3((h.x*2.-1.)*7.,mod(h.y*6.-uT*(.05+.07*g.x),6.),z);p.x+=.3*sin(uT*.2+g.y*30.);lum=20.+.2+.9*step(.90,g.z)*(.5+.5*sin(uT*(1.+2.*g.x)+g.y*50.));return p;}`,
    tone: `ink=tone<1.5?1.7:0.;thin=1.;c=tone<.5?mix(vec3(.26,.32,.40),vec3(.80,.90,1.),h.y):tone<1.5?mix(vec3(.14,.075,.045),vec3(.62,.34,.18),h.y):vec3(.72,.92,1.);`,
  },
  frag: `${AIR}uniform sampler2D uFilm;
// the strip: out of the reel, round, and up to the light. s runs along it, v across
vec3 way(float u){return vec3(1.1-u*7.6,2.05+.62*sin(u*4.6+.4+.1*sin(uT*.3))+.30*u,.25-1.25*sin(u*2.6)+.05*sin(uT*.5+u*5.));}
float ice(vec3 p){vec2 q=p.xy;float r=length((q-vec2(0.,1.5))*vec2(.80,1.))-3.7;float a=atan(q.y-1.5,q.x);r+=.55*n2(vec2(a*2.6,p.z*.35))+.22*n2(vec2(a*6.,p.z*.9+4.))+.07*n2(vec2(a*15.,p.z*2.4));return -min(r,1e3);}
vec4 hall(vec3 ro,vec3 rd,float K){float t=.2;for(int i=0;i<30;i++){float d=ice(ro+rd*t);if(d<.012*t||t>50.)break;t+=d*.72;}vec3 P=ro+rd*t;float a=atan(P.y-1.5,P.x);float e=.06;vec3 N=normalize(vec3(ice(P+vec3(e,0.,0.))-ice(P-vec3(e,0.,0.)),ice(P+vec3(0.,e,0.))-ice(P-vec3(0.,e,0.)),ice(P+vec3(0.,0.,e))-ice(P-vec3(0.,0.,e))));
  vec2 w=vec2(a*5.,P.z*1.1);float r1=1.-abs(fbm2(w*.7+2.)*2.-1.),r2=1.-abs(fbm2(w*2.3+9.)*2.-1.),ve=.15+.55*r1*r1+.45*r2*r2*r2,cr=.5;vec3 c=mix(vec3(.004,.022,.055),vec3(.045,.24,.38),smoothstep(.15,.95,ve));c=mix(c,vec3(.20,.36,.46)*(.7+.5*n2(P.xz*6.)),smoothstep(.45,.9,N.y)*.6);c+=vec3(.45,.75,.85)*smoothstep(.035,.0,cr)*.30;
  // day, somewhere far through the ice at the end
  c+=vec3(.55,.90,1.)*smoothstep(12.,42.,P.z)*.62;c*=.25+.45*exp(-abs(P.z-4.)*.08);vec3 L=vec3(-1.6,3.3,2.6)-P;c+=vec3(1.,.72,.44)*(.55+.45*K)*1.1*sat(dot(N,normalize(L))*.7+.3)/(1.+dot(L,L)*.55)*(.5+.6*ve);vec3 h=normalize(normalize(L)-rd);c+=vec3(.8,.95,1.)*pow(sat(dot(N,h)),50.)*.35;c=mix(c,vec3(.045,.17,.26),1.-exp(-t*.030));return vec4(c,t);}
vec4 scene(vec3 ro,vec3 rd,vec2 uv){float K=uK.x,Z=uK.y;vec4 o=hall(ro,rd,K);
  // cabinets of the archive on both sides, under frost
  for(int i=4;i>=0;i--){float z=4.+3.4*float(i);for(int m=0;m<2;m++){float sd=m==0?-1.:1.,g=(z-ro.z)/rd.z;vec2 q=ro.xy+rd.xy*g;vec2 e=q-vec2(sd*3.1,-.75);float d=box2(e,vec2(.62,1.55));if(g>0.&&g<o.a+.5&&d<0.){vec2 u=vec2(e.x+.62,e.y+1.55);vec2 f=abs(fract(u/vec2(.62,.5))-.5);vec3 a=vec3(.022,.040,.060)*(.7+.5*n2(q*9.+float(i)));a*=.35+.65*smoothstep(.50,.45,max(f.x,f.y));a+=vec3(.30,.55,.66)*smoothstep(.07,.0,-d+.04*n2(q*13.))*.35+vec3(.25,.45,.55)*smoothstep(2.7,3.1,u.y+.25*n2(q*11.))*.6;a+=vec3(.9,.62,.36)*.10*smoothstep(.10,.0,abs(f.y-.08))*step(.18,f.x);o=vec4(mix(a,vec3(.045,.17,.26),1.-exp(-g*.045)),g);}}}
  // the strip of film. it is found by stepping along it
  float best=1e3,bu=0.;for(int i=0;i<=44;i++){float u=float(i)/44.;vec3 w=way(u)-ro;float z=dot(w,rd);vec3 q=w-rd*z;float d=length(vec2(q.x,q.z*.6))+max(abs(q.y)-.62,0.)*2.;if(z>0.&&d<best){best=d;bu=u;}}
  for(int k=0;k<2;k++){float du=.012/(1.+3.*float(k));float b=1e3,x=bu;for(int i=-2;i<=2;i++){float u=bu+du*float(i);vec3 w=way(u)-ro;float z=dot(w,rd);vec3 q=w-rd*z;float d=length(vec2(q.x,q.z));if(d<b){b=d;x=u;}}bu=x;}
  {vec3 A=way(bu),T_=normalize(way(bu+.01)-way(bu-.01)),Np=normalize(cross(vec3(0.,1.,0.),T_));float g=dot(A-ro,Np)/dot(rd,Np);vec3 P=ro+rd*g,D=P-A;float al=dot(D,T_),v=D.y-dot(D,T_)*T_.y*0.;vec3 Up=cross(T_,Np);v=dot(D,Up);float lim=.60;if(g>0.&&g<o.a&&abs(v)<lim&&bu>.001&&bu<.999&&abs(al)<.35&&abs(dot(rd,Np))>.16){float s=(bu*8.3+al)/1.18;float f=fract(s),id=floor(s);vec2 h=abs(vec2(fract(s*6.)-.5,abs(v)-.535));float ho=max(h.x-.20,(h.y-.030)*1.0);vec3 ba=vec3(.075,.040,.024);float al_=.92;vec3 c=ba*(.6+.5*sat(dot(Np,normalize(vec3(-.5,.6,-.6)))*.5+.5));
      vec2 u=vec2((f-.06)/.88,(v+.445)/.89);if(u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.){float n=mod(id,8.);vec3 im=texture(uFilm,(vec2(mod(n,4.),floor(n*.25))+vec2(1.-u.x,1.-u.y))*vec2(.25,.5)).rgb;im*=im;c=im*(1.05+1.25*K)*vec3(1.06,.98,.90)+vec3(.014,.008,.005);}
      if(ho<0.)c=mix(o.rgb*1.2,vec3(1.,.85,.6),.25*K);c+=vec3(.8,.95,1.)*pow(sat(1.-abs(dot(rd,Np))),4.)*.25;c+=vec3(1.,.8,.6)*smoothstep(lim-.02,lim,abs(v))*.12;o=vec4(c,g);}}
  o.rgb+=vec3(1.,.72,.42)*.05*K*exp(-length(uv-vec2(-.1,.35))*1.6);return o;}
`,
};
