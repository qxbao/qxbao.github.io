// The narrowest pipe in the body, and what has to go through it. The cells are the measured ones of the hunt (img/b/red.webp), one behind the other, because there is no room for two.
import { picture } from '../hand.js';
import { S } from '../body.js';
export default {
  id: 'blood', load: async (gl) => ({ uCells: await picture(gl, 'red.webp', [60, 160, 60]) }),
  cam(p, s) { const z = 46 * p + s.t * .55, c = (z) => [.55 * Math.sin(z * .21) + .30 * Math.sin(z * .087), .42 * Math.cos(z * .17)], a = c(z), b = c(z + 3); return { ro: [a[0] + s.mx * .22, a[1] + .52 + s.my * .16, z], ta: [b[0] + s.mx * .5, b[1] + s.my * .4, z + 3], f: s.tall ? .60 : .74, roll: .22 * Math.sin(z * .07) }; },
  look: (p) => ({ bloom: 1.0, echo: .20 + .2 * S(.8, 1, p), expo: 1.06, warm: 0, vig: .5 }),
  knobs: (p, s) => [s.tall ? .8 : 1, 0, 0, 0],
  dust: { a: 45, n: .35, size: 1.2, gain: .9 },
  frag: `
uniform sampler2D uCells;
vec2 way(float z){return vec2(.55*sin(z*.21)+.30*sin(z*.087),.42*cos(z*.17));}
float wide(float z){return 1.30+.16*sin(z*.43+1.)+.09*sin(z*1.1);}
vec4 scene(vec3 ro,vec3 rd,vec2 uv){
  vec3 col=vec3(0);float t=.05,tr=1.;float beat=pow(.5+.5*sin(uT*5.4),6.);
  // the wall: one cell thick, long cells laid along the flow, each with a nucleus that bulges into the way
  float d=1.;for(int i=0;i<44;i++){vec3 p=ro+rd*t;vec2 c=p.xy-way(p.z);d=wide(p.z)-length(c);if(d<.004||t>26.)break;t+=max(d*.72,.012);}
  if(t<26.){vec3 p=ro+rd*t;vec2 c=p.xy-way(p.z);float a=atan(c.y,c.x),fog=exp(-t*.115);vec2 q=vec2(a*3./6.28318*2.,p.z*.36+.13*sin(a*3.+p.z*.2));vec2 g=floor(q),f=fract(q);float m=9.,b=9.;vec2 n_=vec2(0),at=vec2(0);
    for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 n=vec2(x,y),k=mod(g+n+vec2(60.,0.),vec2(6.,512.)),h=vec2(h2(k),h2(k+17.3))*.6+.2,r=(n+h-f);float l=dot(r,r);if(l<m){b=m;m=l;n_=n;at=r;}else if(l<b)b=l;}
    float e=(sqrt(b)-sqrt(m))*.5,id=h2(mod(g+n_+vec2(60.,0.),vec2(6.,512.))+5.),gz=1.-abs(dot(normalize(vec3(c,0.)),rd)),nu=length(at*vec2(1.,1.7))-.17;
    vec3 w=mix(vec3(.03,.42,.62),vec3(.30,.16,.80),id);float fib=n2(vec2(a*26.,p.z*1.6))*n2(vec2(a*60.,p.z*3.+9.));
    col+=w*(.030+.16*gz*gz+.34*fib*(.3+gz))*fog+mix(vec3(.10,.95,.80),vec3(.5,.7,1.),id)*thr(e,.012+.004*t)*.42*fog*(.6+.4*beat)+vec3(.30,.18,1.)*(ss(.03,-.05,nu)*(.10+.75*pow(n3(vec3(at*13.,id*40.))*.6+n3(vec3(at.yx*31.,id*70.))*.4,2.))+thr(nu,.03)*.35)*fog;
    col+=vec3(1.,.10,.06)*.05*fog*(1.+beat);}
  // the light far down the pipe
  {vec2 o_=way(ro.z+22.)-ro.xy;vec3 L=normalize(vec3(o_,22.));float k=max(dot(rd,L),0.);col+=vec3(.95,.16,.08)*(pow(k,60.)*.30+pow(k,900.)*.9)*(.8+.4*beat);}
  // the cells, nearest last. each squeezes itself narrower than it is to get through
  float sp=2.05,go=uT*1.15+uP*30.,k0=floor((ro.z-go)/sp);
  for(int i=11;i>=0;i--){float n=k0+float(i),z=n*sp+go+.5*h1(n)*sp*.5,T=(z-ro.z)/rd.z;if(T<.25||T>t+.4)continue;vec3 P=ro+rd*T;float h=h1(n*3.7),g=h1(n*5.3+2.),W=wide(z);vec2 c=P.xy-way(z)-(vec2(h,g)-.5)*.42;
    // leaning: seen from behind at a slant, so it is an ellipse, and it wobbles as it goes
    float tl=mix(.42,.95,.5+.5*sin(n*2.1+uT*(.5+.4*h)));vec2 q=rot(h*6.28+uT*.22*(g-.5))*c;q.y/=tl;q*=1.+.05*sin(atan(q.y,q.x)*3.+uT*1.3+n);vec2 u=q/(W*.80)/1.28;if(max(abs(u.x),abs(u.y))>.97)continue;
    float id=mod(n*7.+300.,32.);vec3 k=textureLod(uCells,(vec2(mod(id,8.),floor(id/8.))+u*.5+.5)/vec2(8.,4.),clamp(log2(T*.7),0.,3.)).rgb;float th=k.r*1.6,dd=(k.g-.5)*1.25,in_=ss(-.02-.01*T,.03,dd),fog=exp(-T*.13)*ss(.9,2.3,T);
    float sand=n2(q*27.+h*70.);sand=.35+1.3*sand*sand;col*=mix(vec3(1.),exp(-th*vec3(.35,1.5,1.3)),in_*ss(.25,1.,T));
    vec3 r=mix(vec3(1.,.050,.03),vec3(.88,.02,.12),g)*(th*th*.20+th*.05)*sand+mix(vec3(1.,.14,.07),vec3(1.,.52,.36),ss(.35,.9,k.b))*pow(k.b,1.35)*(.55+1.2*ss(-.9,.9,q.y))*(.6+.55*sand);
    col+=(r*in_*1.15+vec3(1.,.10,.07)*exp(-max(-dd,0.)*8.)*.05*(1.-in_))*fog;}
  return vec4(col,t);}
`,
};
