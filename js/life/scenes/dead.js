// Down through the skin. First the leaves that are already dead, thin as mica and with nothing inside them; then, one floor, there are nuclei, and from there on somebody is home.
const S = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
export const DEEP = 30;
export default {
  id: 'dead',
  cam(p, s) {
    const z = DEEP * (.80 * p + .20 * p * p), a = z * .05;
    return { ro: [.34 * Math.sin(z * .19) + s.mx * .20, .26 * Math.cos(z * .15) + s.my * .16, z], ta: [.34 * Math.sin((z + 3) * .19) + s.mx * .55, .26 * Math.cos((z + 3) * .15) + s.my * .45, z + 3.2], f: s.tall ? .62 : .72, roll: a + .03 * s.mx };
  },
  look: (p) => ({ bloom: 1.0, echo: .16 + .12 * S(.7, 1, p), expo: 1.08, warm: 0, vig: .5 }),
  knobs: (p) => { const z = DEEP * (.80 * p + .20 * p * p); return [z / DEEP, S(.80, 1, p), 0, 0]; },
  dust: { a: 41, n: .30, size: 1.0, gain: .8 },
  frag: `
#define DEEP ${DEEP}.
#define GAP .52
// which cell of a floor, how far from its wall, and where its middle is
float cells(vec2 p,out vec2 id,out vec2 mid){vec2 i=floor(p),f=fract(p);float a=9.,b=9.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 n=vec2(x,y),h=vec2(h2(i+n),h2(i+n+17.3))*.72+.14,q=n+h-f;float l=dot(q,q);if(l<a){b=a;a=l;id=i+n;}else if(l<b)b=l;}
  // worked out after the loop: assigned inside it, Direct3D's compiler takes it for a whole number and every fract() of it is 0
  mid=id+vec2(h2(id),h2(id+17.3))*.72+.14-p;return (sqrt(b)-sqrt(a))*.5;}
vec4 scene(vec3 ro,vec3 rd,vec2 uv){
  vec3 col=vec3(0);float tr=1.,near=40.,k0=ceil(ro.z/GAP+.05);vec2 hand=uM*vec2(uRes.x/min(uRes.x,uRes.y),uRes.y/min(uRes.x,uRes.y))*.5;
  for(int i=0;i<19;i++){if(tr<.02)break;float k=k0+float(i),z=k*GAP,t=(z-ro.z)/max(rd.z,.05);vec3 P=ro+rd*t;float D=z/DEEP,h=h1(k*1.37),fog=exp(-(t-.2)*mix(.30,.40,ss(.40,.6,D))),in_=ss(.05,.75,t);
    float life=ss(.42,.50,D+.03*(n2(P.xy*.6+k)-.5)),flesh=ss(.79,.88,D);
    // the way the wound went: one slit through every floor, never quite above the last
    vec2 q=P.xy;float cx=.34*sin(z*.19),cy=.26*cos(z*.15),an=z*.05+.35*sin(k*2.1)*.5;vec2 s=rot(-an)*(q-vec2(cx,cy));s.x+=.12*(n2(vec2(s.y*2.2,k))-.5)*2.;
    float w=(.40+.22*h+.12*sin(k*.9))*(1.-.35*flesh),e=abs(s.x)-w*sqrt(max(1.-s.y*s.y/(5.+2.*h),0.));float body=ss(-.01,.05,e);if(body<=0.)continue;
    float lip=exp(-max(e,0.)*4.2);vec3 c=vec3(0);float al=0.;q=rot(h*6.28)*q+h*31.;
    if(flesh<1.){vec2 id,m;float li=ss(.42,.50,D),sc=mix(.72,1.55,li),b=cells(q*sc+.10*li*sin(q.yx*4.+uT*.3),id,m)/sc,r=h2(id+k*3.1),px=.0055+.0030*t;
      // dead: a flat plate, curling at its rim, coloured only by how thin it is
      float cu=ss(.22,.0,b),film=r*.7+length(m)*.55+.16*sin(m.x*7.+r*20.)+n2(q*3.)*.35+D*1.2;vec3 mica=.5+.5*cos(6.28318*(film+vec3(.02,.20,.42)));mica=mix(mica*vec3(1.,.72,.62),vec3(1.,.74,.48),.35);
      float gl=pow(max(0.,sin(film*9.+uM.x*1.5+uT*.10)),6.);
      vec3 d=mica*mica*(.05+.42*gl*(.3+r)+.34*cu*cu*cu)+mix(vec3(1.,.70,.46),mica,.4)*thr(b-.010,px*.75)*.50;float da=.34+.30*r;
      // living: a wall with rivets in it, a glow, and a nucleus
      float nu=length(m*vec2(1.,1.18))-.17-.05*r,rv=.62+.30*sin(atan(m.y,m.x)*17.),bu=step(.90,r)*ss(.62,.76,D);vec3 wall=mix(vec3(.04,.95,.62),vec3(.02,.62,1.),r),nuc=mix(vec3(.16,.24,1.),vec3(.42,.20,1.),r);
      float ch=.65*n2(m*19.+r*50.)+.35*n2(m*47.+r*90.);if(bu>.5){vec2 g=rot(r*40.)*m;float sp=.10+.05*sin(uT*.6+r*30.);nu=min(length((g-vec2(sp,0.))*vec2(2.6,1.)),length((g+vec2(sp,0.))*vec2(2.6,1.)))-.13;nuc=vec3(1.,.16,.62);}
      vec3 l=wall*(thr(b-.010,px*.95)*(.16+.50*mix(.5,rv,exp(-t*.8)))+.006+.022*ss(.16,.0,b))+nuc*(ss(.02,-.03,nu)*(.14+1.10*ch*ch)+thr(nu,px*1.5)*.50+exp(-max(nu,0.)*15.)*.05);float la=.24+.44*ss(.02,-.03,nu);
      c=mix(d,l,life);al=mix(da,la,life);}
    if(flesh>0.){ // under the last cells: rope, and vessels
      vec2 u=q*.9+.5*vec2(n2(q*.5+k),n2(q*.5+k+9.));float fb=0.;for(int j=0;j<3;j++){float f=float(j);vec2 y=rot(1.05*f+h*3.)*u;float x=y.y*(2.1+f)+1.1*n2(y*vec2(.5,.9)+f*7.)+.25*sin(y.x*3.+f);fb+=thr(abs(fract(x)-.5),.022+.008*t)*(.65+.35*sin(x*40.+y.x*9.))*(.7-.15*f);}
      vec3 y=mix(vec3(.02,.55,.62),vec3(.10,.95,.66),n2(q*1.3+3.))*fb*.42;vec2 v=rot(h*2.)*q;float ve=abs(fract(v.y*.21+.16*sin(v.x*.8+k)+h)-.5)/.21-.17,fl=n2(vec2(v.x*3.-uT*2.4*(h-.5>0.?1.:-1.),k));
      float cl=ss(.02,.45,e);// a vessel narrows where it was cut, it does not end in a flap
      ve+=.22*(1.-cl);y+=vec3(1.,.07,.05)*cl*(ss(.05,-.10,ve)*(.10+1.25*fl*fl)+thr(ve,.014)*.55)*step(.35,h1(k*7.7));c=mix(c,y,flesh);al=mix(al,.20+.5*ss(.05,-.10,ve)*step(.35,h1(k*7.7)),flesh);}
    c+=mix(vec3(1.,.40,.18),vec3(1.,.12,.07),D)*lip*(.10+.55*thr(e,.022))*(1.-.4*flesh);
    // whichever cell the hand is over wakes a little
    c*=1.+1.1*exp(-dot(uv-hand,uv-hand)*13.);
    c*=fog*in_;al*=in_;col+=c*tr*body;tr*=1.-al*body;if(near>39.&&al*body>.12)near=t;}
  // the light at the bottom of the shaft
  float D=uK.x;vec3 end=mix(mix(vec3(.55,.24,.14),vec3(.03,.20,.42),ss(.25,.5,D)),vec3(.75,.05,.05),ss(.70,.95,D));{ // no floor in sight: mist lit from below, floor behind floor, each smaller and slower
    vec2 c=uv-.04*uM;float r=length(c),a=atan(c.y,c.x),m=0.;for(int j=0;j<4;j++){float f=float(j),z=fract(uT*.035-ro.z*.16+f*.25),s=mix(9.,1.6,z);vec2 q=rot(f*1.7+ro.z*.05)*c*s;m+=pow(n2(q*1.6+f*13.)*.6+n2(q*4.1+f*7.)*.4,3.)*sin(z*PI)*1.5;}
    col+=tr*(end*(m*(.10+.75*exp(-r*r*16.))+.42*exp(-r*r*70.))+mix(end,vec3(1.),.45)*.55*exp(-r*r*600.));}
  return vec4(col,60.);}
`,
};
