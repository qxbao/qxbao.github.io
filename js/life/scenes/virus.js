// Dust, until it touches the right wall. The body is a phage put together from its measured parts, in both of its postures: before, and after it has fired (img/b/phage.body).
// The six long legs and the thread inside have never been measured whole, so those are drawn. js/life/landing.js carries it.
import { points, S } from '../body.js';
import { round, ADRIFT, seg2 } from '../around.js';
const none = new Float32Array(40);
export default {
  id: 'virus', quiet: 1, load: async (gl) => ({ uPts: await points(gl, 'phage.body', 256, 4, 2400) }),
  cam(p, s) { const w = s.tall; return round(p, s, [[0.05, 0.7, -1.0, 12], [.29, 0.44, -0.7, 6], [.45, 1, 0, 1], [.62, 1, 0, 1], [.80, 0.5, 0.75, -4]], { d: w ? 52 : 36, x: w ? 0 : -10, y: w ? 4.5 : 8.6, f: 1.1, sway: .12, roll: .02 * Math.sin(s.t * .09) }); },
  look: () => ({ bloom: .95, echo: .24, expo: 1.06, warm: 0, vig: .55 }),
  knobs: (p, s) => { const v = s.virus; return v ? [v.pour, v.burst, v.hit, 0] : [0, 0, 0, 0]; },
  more: (s) => ({ 'uFire[0]': s.virus?.pose || none }),
  dust: { a: 58, n: 1, size: 4.6, gain: 1.25, firm: 1 },
  frag: `
uniform vec4 uFire[10];
${seg2}${ADRIFT}
vec4 scene(vec3 ro,vec3 rd,vec2 uv){vec2 q=uv*1.4;float a=n2(q*1.1+uT*.015),b=n2(q*2.9+a*2.-uT*.03);vec3 col=vec3(.55,.70,.92)*a*b*b*.04+around(ro,rd,1./min(uRes.x,uRes.y))*(1.-.5*uK.y)*1.7;
  float t=(-.4-ro.y)/min(rd.y,-1e-3);vec3 P=ro+rd*t;float under=smoothstep(.02,-.10,rd.y+.12);col+=vec3(.24,.44,.72)*under*(.030+.05*uK.y)*(.5+n2(P.xz*.12+uT*.03));
  vec3 g=(vec3(0.,-1.6,0.)-ro)*uCam;vec2 c=g.xy/max(g.z,.1)*uF;float r=length((uv-c)*vec2(.55,1.));col+=vec3(.6,.82,1.)*(exp(-r*r*40.)*.16*uK.z+exp(-r*5.)*.10*uK.x*(1.-uK.x)*4.*.5);
  // the wall, cut across: two skins, each of two rows of round heads, and the net that is stretched between them
  float k=(0.-ro.z)/rd.z;vec3 W=ro+rd*k;float px=k*2./min(uRes.x,uRes.y),x=W.x,y=W.y+x*x*.006-.10*sin(x*.6+uT*.5)*cos(uT*.4)+.35*uFire[1].x*exp(-pow(x-uFire[0].x,2.)*.6),gone=0.;
  if(uK.y>0.){float m=n2(vec2(x*.22,3.));gone=smoothstep(m,m+.22,uK.y*1.3);y-=gone*(1.+3.*n2(vec2(floor(x/.36),9.)))*uK.y;}
  float hole=smoothstep(.45,.95,abs(x-uFire[0].x)/max(uFire[1].x,.001)),fade=exp(-pow((x-uFire[0].x)/26.,2.))*hole*(1.-gone);
  for(int i=0;i<4;i++){float Y=i==0?0.:i==1?-.62:i==2?-2.5:-3.05,s=.36;vec2 c=vec2((fract(x/s+.5*float(i&1))-.5)*s,y-Y);float r=length(c),e=smoothstep(px*1.3,0.,abs(r-.135)-px*.25)+.22*smoothstep(.15,.10,r);col+=vec3(.78,.90,1.)*e*(i<2?.62:.36)*fade*smoothstep(3.,1.2,px*8.);}
  for(int i=0;i<2;i++){float Y=i==0?-.31:-2.775,s=.18;float c=abs(fract(x/s+.15*sin(y*20.+uT*3.+floor(x/s)*2.))-.5)*s;col+=vec3(.55,.70,.95)*smoothstep(px,0.,c-.01)*smoothstep(.20,.12,abs(y-Y))*(i==0?.20:.12)*fade;}
  {vec2 g=vec2(x*1.3+.4*sin(y*3.),(y+1.55)*2.);float c=abs(n2(g*2.)-.5);col+=vec3(.5,.66,.9)*smoothstep(.05,.0,c)*smoothstep(.75,.35,abs(y+1.55))*.12*fade;}
  if(y<-3.2&&y>-14.){vec2 g=vec2(x,y)*1.1+uT*.05;vec2 q2=floor(g),f=fract(g)-.5;float r=length(f-.28*vec2(sin(h2(q2)*40.+uT*.4),cos(h2(q2+3.)*40.+uT*.3)));col+=vec3(.5,.66,.9)*smoothstep(px*1.6,0.,abs(r-.10-.08*h2(q2+7.)))*.14*step(.45,h2(q2+1.))*exp(-pow(x/24.,2.))*(1.-.7*uK.y)*smoothstep(-3.2,-4.4,y);}
  col*=1.+.08*(h2(gl_FragCoord.xy+fract(uT)*91.)-.5);return vec4(col,90.);}
`,
};
