// Leipzig, 1865. Laplace's universe: wheels made of light, each turning the next. Only the scroll turns them, both ways.
// Every spark carries the road it is going to take, drawn ahead of it. At the end is the mind that has already read them all.
const S = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
export default {
  id: 'clockwork',
  cam(p, s) {
    // on the way out the eye moves up and to the side, to leave room for what is written there; the fall keeps turning, so "side" turns with it
    const z = p * 46, r = p * 2.2, k = S(.5, .64, p), dx = (s.tall ? 0 : 2.7) * k, dy = (s.tall ? 2.2 : 1.3) * k, c = Math.cos(r), n = Math.sin(r);
    return { ro: [Math.sin(p * 5) * .7 * (1 - k * .6) + s.mx * .3, Math.cos(p * 4) * .5 * (1 - k * .6) + s.my * .3, z], ta: [Math.sin(p * 5 + .8) * .5 * (1 - k) - dx * c + dy * n, Math.cos(p * 4 + .8) * .4 * (1 - k) - dx * n - dy * c, z + 8], f: .82, roll: r };
  },
  // the coin on the page turns the wheels to where its number says, and its side opens in the eye
  knobs: (p, s) => [s.turn || 0, s.side || 0, s.shown || 0, 0],
  look: (p) => ({ bloom: .9, echo: .15 + .35 * S(.3, .6, p), expo: 1.05, warm: .1, trip: .15 + .6 * S(.55, .95, p) }),
  dust: { a: 1, n: .35, size: 1, gain: .9 },
  frag: `
#define EYE vec3(0,0,56.5)
// one sheet of wheels. A wheel's neighbours turn against it, so the whole sheet is one motion
vec3 wheels(vec2 p,float k,float w){vec2 q=p*rot(k*.7+.3);float s=mix(3.4,6.4,h1(k*3.7));vec2 c=floor(q/s+.5),f=q-c*s;float dir=mod(c.x+c.y,2.)*2.-1.;
  if(length(c*s)<s*.5)return vec3(0);                                                      // the shaft we fall through
  float a=dir*((uP*26.+uK.x)*(3.4/s)+k)+(dir>0.?PI/24.:0.),r=length(f),th=atan(f.y,f.x),R=s*.485,id=h2(c+k*7.);
  float tn=clamp(sin((th+a)*24.)*2.6,-1.,1.);float g=thr(r-R-.055*tn,w)*1.3+thr(r-R*.80,w*.8)*.6+thr(r-R*.20,w)*.8;
  float n=3.+floor(id*4.),kk=2.*PI/n,sp=(fract((th+a)/kk)-.5)*kk;g+=thr(r*sin(sp),w*.8)*step(R*.2,r)*step(r,R*.8)*.55;
  float e=thr(r-R*(.44+.2*id),w*.7);float ph=fract((th+a*2.)/(2.*PI)*dir);                 // a spark, where it was, and where it will be
  float past=exp(-ph*9.),next=step(.5,fract(ph*34.))*exp(-(1.-ph)*2.4)*.55;
  vec3 h=mix(vec3(1.,.55,.16),hue(id*.8+k*.07),.45);
  return h*g*.75+(vec3(1.,.78,.42)*past*3.2+vec3(.25,.9,1.)*next)*e;}
vec3 iris(vec2 q,float w){float r=length(q),th=atan(q.y,q.x),pu=.75+.12*sin(uT*.7)+.5*(1.-uP);vec3 c=vec3(0);
  for(int i=0;i<4;i++){float f=float(i),n=38.+f*21.;float a=th+.10*sin(r*(3.+f)-uT*.5+f)+uP*(f-1.5)*.6;float k=(fract(a*n/(2.*PI))-.5)*2.*PI/n*r;float id=floor(a*n/(2.*PI));
    float l=ss(pu,pu+.35,r)*ss(3.3-.9*h1(id+f*50.),1.6,r);c+=hue(.55+r*.16+f*.05-uT*.02)*thr(k,w*1.4)*l*(.5+1.4*pow(.5+.5*sin(r*3.-uT*1.6+id*2.4),4.));}
  c+=vec3(1.6,1.,.45)*(thr(r-pu,w*2.2)*1.6+thr(r-3.35,w*1.6))+hue(th*.16+uT*.03)*thr(r-3.05-.10*sin(th*24.+uP*50.),w)*.7;
  c*=ss(pu-.12,pu+.02,r);
  if(uK.z>.01){float R=pu*.52,fl=cos((1.-uK.z)*9.4);vec2 p=vec2(q.x,q.y/max(abs(fl),.06));float d=length(p),a=atan(p.y,p.x);                                                  // heads is a sun, tails a crescent
    float sun=thr(d-R*.62,w*1.6)+ss(R*.62,.0,d)*.12+thr((fract(a*16./(2.*PI)+uT*.03)-.5)*2.*PI/16.*d,w*1.2)*ss(R*.72,R*.78,d)*ss(R*1.15,R*.9,d);
    float m1=d-R*.95,m2=length(p-vec2(R*.42,R*.12))-R*.78,mo=max(m1,-m2);float moon=thr(mo,w*1.6)+ss(.02,-.12,mo)*.4;
    c+=mix(vec3(1.2,.70,.22)*sun,vec3(.55,.85,1.5)*moon,step(.5,uK.y))*uK.z*1.3;}
  return c;}
vec4 scene(vec3 ro,vec3 rd,vec2 uv){
  vec3 col=vec3(0);float hit=60.;
  // the eye is heavy: whatever passes near it falls towards it
  float te=(EYE.z-ro.z)/max(rd.z,.02);vec2 ep=ro.xy+rd.xy*te;float eb=length(ep);float pull=ss(26.,6.,te);
  float k0=ceil((ro.z+.35)/3.6);
  for(int i=0;i<int(5.*uQ)+5;i++){float k=k0+float(i),t=(k*3.6-ro.z)/max(rd.z,.02);if(k*3.6>54.||t>52.)break;
    vec2 q=ro.xy+rd.xy*t;float near=t/te;q-=ep/max(eb,.4)*pull*5.5*near*near/(eb*eb+2.);
    float fog=exp(-t*.125)*ss(.25,2.2,t);col+=wheels(q,k,.009+.0021*t)*fog*1.9;
    float l=length(q);col+=hue(k*.11+.55)*thr(l-2.05,.012+.002*t)*fog*.9*(.6+.4*sin(atan(q.y,q.x)*3.+uP*40.));}
  if(rd.z>0.){float s=1.+.0*pull;col+=iris(ep*s,.012+.0010*te)*ss(60.,16.,te)*1.35;col+=vec3(1.,.50,.14)*(.10+.5*ss(30.,8.,te))/(1.+eb*eb*.5)*ss(.5,1.4,eb+1.-pull);}
  float r=length(rd.xy/max(rd.z,.1));col+=klu(rd.xy/max(rd.z,.1)*(1.4-uP*.5),uP)*(.035+.16*ss(.6,1.,uP))*ss(.3,1.2,r);
  return vec4(col,hit);}
`,
};
