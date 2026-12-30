// A hall in the ice, a reel of film in the middle of it. The visitor holds the film to the light, and sees this very page.
import { eye, path, picture, S, tell, AIR, SKIN } from '../kit.js';
import { frames } from '../film.js';
export default {
  id: 'reel', load: async (gl) => ({ uFilm: picture(gl, await frames()) }), bodies: ['reel'], quiet: 1,
  solid: (p, s) => [{ of: 'reel', at: [s.tall ? 1.35 : 1.75, 2.18, .62], big: .95, turn: [.62, 0, -s.t * .22 - S(.18, .55, p) * 5] }],
  cam(p, s) { const T = s.tall, x = T ? 0 : -1.7; const c = path([[-.2, [0, 2.2, -17, 0, 2.0, 0]], [.17, T ? [.9, 1.5, -4.0, .3, 2.0, 0] : [2.0, 1.2, -2.9, .5, 2.1, 0]], [.31, T ? [-.6, 2.0, -5.4, 0, 1.8, 0] : [-2.6, 2.3, -4.0, -.9, 2.1, 0]], [.44, [x, 1.75, -6.6, x, T ? 1.5 : 2.0, 0]], [.55, [x, 1.75, -6.2, x, T ? 1.5 : 2.0, 0]], [.80, [x * .7, 2.05, -4.4, x * .72, T ? 1.9 : 2.2, 0]], [.92, T ? [1.25, 2.3, -2.35, .60, 1.75, 0] : [1.05, 2.3, -1.95, .10, 2.02, 0]], [1.1, T ? [1.25, 2.3, -2.30, .60, 1.75, 0] : [1.05, 2.3, -1.90, .10, 2.02, 0]]], p); return eye(c, s, .05, T ? .9 : 1.05); },
  look: (p) => ({ bloom: 1.0, echo: .14 * (1 - S(.7, .85, p)), expo: 1.08, warm: 0, vig: .42, wide: .5, trip: .10 * (1 - S(.7, .85, p)) }),
  knobs: (p) => [S(.18, .55, p), S(.50, .86, p), 0, 0], more: tell('reel'),
  dust: { a: 86, n: 1, size: 1.2, gain: 2, firm: 1 },
  grain: {
    seat: `
vec3 mine(vec4 h,vec2 gid,out float lum){vec4 g=more4(gid,5.);vec3 n,p;
  if(h.w<.45){ // what the lamp throws: a cone of it, from the reel to the far wall, with the dust going through
    float u=pow(h.x,.7),a=g.x*6.28318+uT*.1,r=u*3.4*sqrt(g.y);p=vec3(1.6,2.2,.9)+vec3(-.35,.10,1.)*u*12.+vec3(cos(a)*r,sin(a)*r*.7,0.);p+=.15*sin(uT*.3+g.yzx*30.);lum=(.05+.7*step(.86,g.z))*(1.-u*.7)*(.55+.45*sin(uT*9.+u*3.)*.4+.2)*uK.x;return p;}
  // breath, frost, and the light that falls through the film
  float z=-8.+16.*h.z;p=vec3((h.x*2.-1.)*7.,mod(h.y*6.-uT*(.05+.07*g.x),6.),z);p.x+=.3*sin(uT*.2+g.y*30.);lum=20.+.2+.9*step(.90,g.z)*(.5+.5*sin(uT*(1.+2.*g.x)+g.y*50.));return p;}`,
    tone: `ink=0.;thin=1.;c=tone<.5?mix(vec3(1.,.55,.22),vec3(1.,.90,.70),h.y):tone<1.5?mix(vec3(.14,.075,.045),vec3(.62,.34,.18),h.y):vec3(.72,.92,1.);`,
  },
  frag: `${AIR}${SKIN}uniform sampler2D uFilm;
// the strip: out of the reel, round, and up to the light. s runs along it, v across
vec3 way(float u){return vec3(1.1-u*7.6,2.05+.62*sin(u*4.6+.4+.1*sin(uT*.3))+.30*u,.25-1.25*sin(u*2.6)+.05*sin(uT*.5+u*5.));}
float ice(vec3 p){vec2 q=p.xy;float r=length((q-vec2(0.,1.5))*vec2(.80,1.))-3.7;float a=atan(q.y-1.5,q.x);r+=.55*n2(vec2(a*2.6,p.z*.35))+.22*n2(vec2(a*6.,p.z*.9+4.))+.07*n2(vec2(a*15.,p.z*2.4));return -min(r,1e3);}
vec4 hall(vec3 ro,vec3 rd,float K){float t=.2;for(int i=0;i<30;i++){float d=ice(ro+rd*t);if(d<.012*t||t>50.)break;t+=d*.72;}vec3 P=ro+rd*t;float a=atan(P.y-1.5,P.x);float e=.06;vec3 N=normalize(vec3(ice(P+vec3(e,0.,0.))-ice(P-vec3(e,0.,0.)),ice(P+vec3(0.,e,0.))-ice(P-vec3(0.,e,0.)),ice(P+vec3(0.,0.,e))-ice(P-vec3(0.,0.,e))));
  vec2 w=vec2(a*5.,P.z*1.1);float dp=1.-abs(fbm2(w*.7+2.)*2.-1.),d3=1.-abs(fbm2(w*2.3+9.)*2.-1.),gr=h2(floor(w*70.));vec3 v=normalize(ro-P);float fr=pow(1.-sat(dot(N,v)),3.);
  // deep ice: blue where it is thick, with light lying in the cracks and moving along them
  vec3 c=mix(vec3(.003,.012,.040),vec3(.020,.14,.30),ss(.2,.95,dp)*.8+.2*d3*d3);float cr=thr(1.-dp,.030),pu=pow(.5+.5*sin(P.z*1.1-uT*.9+a*2.),5.);c+=mix(vec3(.10,.65,1.),hue(.88+.12*sin(P.z*.4)),.35)*cr*(.10+.55*pu);c+=vec3(.25,.75,1.)*thr(1.-d3,.025)*(.04+.16*pu);c+=vec3(.12,.40,.62)*fr*.55;
  // what is on the film falls on the walls as well, larger than anybody, and goes round
  {vec2 u=vec2(P.z*.26-uT*.085+floor((a+3.14159)*1.27)*.37,(a+3.14159)*1.27);float id=floor(u.x);vec2 f=fract(u);vec2 z=(f-vec2(.05,.10))/vec2(.90,.80);if(z.x>0.&&z.x<1.&&z.y>0.&&z.y<1.){float n=mod(id*3.+floor(u.y),8.);if(n<0.)n+=8.;if(P.x>0.)z.y=1.-z.y;vec3 im=textureLod(uFilm,(vec2(mod(n,4.),floor(n*.25))+vec2(z.x,z.y))*vec2(.25,.5),1.2).rgb;im*=im;float vi=ss(0.,.12,min(min(z.x,1.-z.x),min(z.y,1.-z.y)));c*=1.-.72*vi*(.5+.5*K);c+=im*vi*(1.0+1.5*K)*(.55+.55*d3)*(.7+.6*gr)*(.92+.08*sin(uT*11.))*exp(-abs(P.z-5.)*.055);}}
  c+=vec3(.35,.80,1.)*smoothstep(14.,46.,P.z)*.45;vec3 L=vec3(1.4,2.6,1.6)-P;c+=vec3(1.,.66,.34)*(.4+.6*K)*sat(dot(N,normalize(L))*.7+.3)/(1.+dot(L,L)*.6)*(.4+.8*d3);vec3 h=normalize(normalize(L)-rd);c+=vec3(1.,.9,.75)*pow(sat(dot(N,h)),60.)*.6+vec3(.7,.95,1.)*step(.992,gr)*.35*pu;c=mix(c,vec3(.012,.060,.11),1.-exp(-t*.030));return vec4(c,t);}
vec4 scene(vec3 ro,vec3 rd,vec2 uv){float K=uK.x,Z=uK.y;vec4 o=hall(ro,rd,K);o.rgb*=mix(.26,1.15,ss(.04,.55,max(o.r,max(o.g,o.b))));
  // cabinets of the archive on both sides, under frost
  for(int i=4;i>=0;i--){float z=4.+3.4*float(i);for(int m=0;m<2;m++){float sd=m==0?-1.:1.,g=(z-ro.z)/rd.z;vec2 q=ro.xy+rd.xy*g;vec2 e=q-vec2(sd*3.1,-.75);float d=box2(e,vec2(.62,1.55));if(g>0.&&g<o.a+.5&&d<0.){vec2 u=vec2(e.x+.62,e.y+1.55);vec2 f=abs(fract(u/vec2(.62,.5))-.5);vec3 a=vec3(.022,.040,.060)*(.7+.5*n2(q*9.+float(i)));a*=.35+.65*smoothstep(.50,.45,max(f.x,f.y));a+=vec3(.30,.55,.66)*smoothstep(.07,.0,-d+.04*n2(q*13.))*.35+vec3(.25,.45,.55)*smoothstep(2.7,3.1,u.y+.25*n2(q*11.))*.6;a+=vec3(.9,.62,.36)*.10*smoothstep(.10,.0,abs(f.y-.08))*step(.18,f.x);o=vec4(mix(a,vec3(.045,.17,.26),1.-exp(-g*.045)),g);}}}
  // the strip of film. it is found by stepping along it
  float best=1e3,bu=0.;for(int i=0;i<=44;i++){float u=float(i)/44.;vec3 w=way(u)-ro;float z=dot(w,rd);vec3 q=w-rd*z;float d=length(vec2(q.x,q.z*.6))+max(abs(q.y)-.62,0.)*2.;if(z>0.&&d<best){best=d;bu=u;}}
  for(int k=0;k<2;k++){float du=.012/(1.+3.*float(k));float b=1e3,x=bu;for(int i=-2;i<=2;i++){float u=bu+du*float(i);vec3 w=way(u)-ro;float z=dot(w,rd);vec3 q=w-rd*z;float d=length(vec2(q.x,q.z));if(d<b){b=d;x=u;}}bu=x;}
  {vec3 A=way(bu),T_=normalize(way(bu+.01)-way(bu-.01)),Np=normalize(cross(vec3(0.,1.,0.),T_));float g=dot(A-ro,Np)/dot(rd,Np);vec3 P=ro+rd*g,D=P-A;float al=dot(D,T_),v=D.y-dot(D,T_)*T_.y*0.;vec3 Up=cross(T_,Np);v=dot(D,Up);float lim=.60;if(g>0.&&g<o.a&&abs(v)<lim&&bu>.001&&bu<.999&&abs(al)<.35&&abs(dot(rd,Np))>.16){float s=(bu*8.3+al)/1.18;float f=fract(s),id=floor(s);vec2 h=abs(vec2(fract(s*6.)-.5,abs(v)-.535));float ho=max(h.x-.20,(h.y-.030)*1.0);vec3 ba=vec3(.075,.040,.024);float al_=.92;vec3 c=ba*(.6+.5*sat(dot(Np,normalize(vec3(-.5,.6,-.6)))*.5+.5));
      vec2 u=vec2((f-.06)/.88,(v+.445)/.89);if(u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.){float n=mod(id,8.);vec3 im=texture(uFilm,(vec2(mod(n,4.),floor(n*.25))+vec2(1.-u.x,1.-u.y))*vec2(.25,.5)).rgb;im*=im;c=im*(1.05+1.25*K)*vec3(1.06,.98,.90)+vec3(.014,.008,.005);}
      if(ho<0.)c=mix(o.rgb*1.2,vec3(1.,.85,.6),.25*K);c+=vec3(.8,.95,1.)*pow(sat(1.-abs(dot(rd,Np))),4.)*.25;c+=vec3(1.,.8,.6)*smoothstep(lim-.02,lim,abs(v))*.12;o=vec4(c,g);}}
  Skin k=skin();if(k.on>0.&&k.t<o.a){vec3 L=normalize(vec3(-.6,.65,-.45)),b=carve(k,rd,L,k.part==1?vec3(1.,.66,.36):vec3(.92,.97,1.),k.part==1?vec3(.60,.16,.05):vec3(.10,.45,.85),k.part==1?70.:44.);b+=vec3(1.,.62,.28)*pow(1.-abs(dot(k.n,rd)),2.)*.5*K+vec3(.12,.35,.6)*pow(max(dot(k.n,normalize(vec3(.8,-.2,.2))),0.),2.)*.5;o.rgb=mix(o.rgb,b,k.on);if(k.on>.5)o.a=k.t;}
  {float r=length(uv-vec2(uRes.x>uRes.y?.42:.24,.05));o.rgb+=vec3(1.,.66,.34)*(.010/(r*r+.06))*K*(.9+.1*sin(uT*11.))*(1.-Z);}
  o.rgb+=vec3(1.,.72,.42)*.05*K*exp(-length(uv-vec2(-.1,.35))*1.6);return o;}
`,
};
