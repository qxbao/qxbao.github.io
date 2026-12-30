// A hand held over a lamp, palm up. The way in is through the tip of its first finger, so that is the only part drawn ridge by ridge.
// The sheet is the skin of that fingertip, peeled and laid flat, and remembers where it was scratched:
// red is how deep, green how swollen the skin around it is, blue the blood that wells up and finds its way along the furrows, alpha the ridges themselves.
import { PRINT, TIP, SPAN, worn } from '../print.js';
const S = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, mix = (a, b, k) => a + (b - a) * k;
export { SPAN };
export const NEAR = [.24, .60];                                                // between these the camera waits over the fingertip
const view = (p, t) => { const a = S(0, .30, p), b = S(.62, 1, p), far = t ? 50 : 63, near = t ? 6.3 : 7.0; return { a, b, d: Math.exp(mix(mix(Math.log(far), Math.log(near), a), Math.log(.15), b)), far, near }; };
export default {
  id: 'scratch',
  cam(p, s) {
    const c = s.cut || { at: [.1, 0], k: 0 }, t = s.tall, { a, b, d, far, near } = view(p, t), w = (far - d) / (far - near), u = Math.min(1, (near - Math.min(d, near)) / (near - .4)), at = worn(c.at, -.02);
    const from = t ? [-3, -3, -29] : [-17.5, -3, -24.5], over = t ? [0, -.5, -1.15] : [-1.75, -.4, -.35], ta = [0, 1, 2].map((i) => mix(mix(from[i], over[i], Math.min(1, w)), at[i], u));
    const el = mix(mix(1.18, 1.02, a), .86, b) + s.my * .035 * (1 - b), az = mix(mix(-.10, .12, a), .30, b) + (s.mx * .05 + .02 * Math.sin(s.t * .13)) * (1 - b);
    return { ro: [ta[0] + d * Math.sin(az) * Math.cos(el), ta[1] + d * Math.sin(el), ta[2] - d * Math.cos(az) * Math.cos(el)], ta, f: t ? .84 : .95, roll: .34 * b };
  },
  look: (p, s) => { const { a, b, d } = view(p, s?.tall); return { bloom: 1.05, echo: .10 + .25 * S(.75, 1, p), expo: 1.12, warm: 0, focus: d, lens: .02 * a + .005 * b, vig: .5 }; },
  knobs: (p, s) => [s.cut?.k || 0, S(.62, 1, p), 1 - S(.04, .26, p), 0],
  dust: { a: 40, firm: 1, n: 1, size: .34, gain: 2.1 },
  sheet: {
    w: 1536, h: 1536, steps: 2, feed: (p, s) => ({ feed: s.cut?.feed || new Float32Array(32), now: s.cut?.feed[4] > 0 }),
    frag: `${PRINT}
void main(){vec2 p=(v*2.-1.)*${SPAN.toFixed(1)};vec4 s=texture(uSheet,v);
  if(uNew>.5){float f=ridges(p),r=.5+.5*cos(6.28318*f);s=vec4(0.,0.,0.,smoothstep(.10,.80,r));}
  vec4 g=uFeed[0],k=uFeed[1];                                                 // from here to there, how hard, how wide
  if(k.x>0.){vec2 a=g.xy,b=g.zw-g.xy,q=p-a;float h=clamp(dot(q,b)/(dot(b,b)+1e-7),0.,1.),n=n3(vec3(p*7.+3.,1.))-.5,m=n3(vec3(p*26.,2.))-.5;float d=length(q-b*h+vec2(n*.006,m*.002)),w=k.y*(1.+.45*n+.12*m);
    float in_=pow(clamp(1.-d/w,0.,1.),.75)*k.x;{float z=clamp(1.-d/(w*6.5),0.,1.);s.g=max(s.g,.45*z*z*(.75+.5*(n+.5))*k.x);}s.r=max(s.r,in_);}
  if(uNew<.5){vec4 e=texture(uSheet,v+vec2(uPx.x,0)),w=texture(uSheet,v-vec2(uPx.x,0)),n=texture(uSheet,v+vec2(0,uPx.y)),t=texture(uSheet,v-vec2(0,uPx.y));
    // blood keeps to the low ground
    float low=1.-.93*s.a;float fl=(e.b*(1.-.93*e.a)+w.b*(1.-.93*w.a)+n.b*(1.-.93*n.a)+t.b*(1.-.93*t.a))*.25;
    s.b+=(fl-s.b*low)*.86;s.b+=uDt*s.r*s.r*.55*(1.-s.b)*uFeed[1].z;s.b=clamp(s.b*exp(-uDt*.018),0.,1.);}
  o=s;}`,
  },
  frag: `
uniform sampler2D uSheet;
${PRINT}${TIP}
// between its points the sheet is read as a cubic, or its steps would show as hatching up close; towards the lips of the cut the ridges are stretched away
vec4 skin(vec2 p){vec2 u=(p/SPAN*.5+.5)*1536.-.5,i=floor(u),f=u-i,g=1.-f,a=g*g*g/6.,d=f*f*f/6.,b=2./3.-.5*f*f*(2.-f),c=1.-a-b-d,k=a+b,l=c+d,x=(i-.5+b/k)/1536.,y=(i+1.5+d/l)/1536.;
  vec4 s=(textureLod(uSheet,x,0.)*k.x+textureLod(uSheet,vec2(y.x,x.y),0.)*l.x)*k.y+(textureLod(uSheet,vec2(x.x,y.y),0.)*k.x+textureLod(uSheet,y,0.)*l.x)*l.y;
  s.a=mix(s.a,.90,.85*ss(.05,.36,s.g));float e=max(abs(p.x),abs(p.y));return s*ss(SPAN-.04,SPAN-.5,e);}
float high(vec4 s){float sw=ss(.0,.45,s.g);return .044*s.a*(1.-.6*s.b)*(1.-.80*sw)+.030*sw*sw+.014*s.b-.17*s.r*s.r-.02*s.r+.004*ss(.0,.09,s.r)*ss(.30,.10,s.r);}
float bar(vec3 p,vec3 a,vec3 b,float r,float s){vec3 q=p-a,d=b-a;float h=sat(dot(q,d)/dot(d,d)),f=4.*h*(1.-h);q-=d*h;q.y-=.30*f;return length(q)-mix(r,s,h)-.10*f;}   // flesh sits in pads between the joints
float egg(vec3 p,vec3 r){float k=length(p/r);return k*(k-1.)/length(p/(r*r));}
// the other fingers, from the palm outwards: middle, ring, little, thumb
const vec3 J[16]=vec3[16](vec3(-5.9,-3.3,-20.6),vec3(-6.3,-2.2,-8.2),vec3(-6.6,-1.7,-.9),vec3(-6.7,-2.3,5.0), vec3(-11.4,-3.5,-21.6),vec3(-12.9,-2.0,-10.6),vec3(-13.5,-1.3,-4.2),vec3(-13.8,-1.9,1.1), vec3(-16.4,-3.9,-24.2),vec3(-19.4,-2.2,-15.6),vec3(-20.7,-1.5,-11.2),vec3(-21.6,-1.9,-6.9), vec3(1.5,-4.4,-45.),vec3(9.6,-3.0,-34.),vec3(14.2,-2.0,-25.4),vec3(17.9,-2.7,-18.9));
const vec4 W[4]=vec4[4](vec4(2.80,2.55,2.28,1.86),vec4(2.62,2.38,2.12,1.74),vec4(2.28,1.98,1.78,1.44),vec4(4.4,3.05,2.62,2.02));
float tip(vec3 p){vec3 a=vec3(p.x,p.y+sag(p.z)+TR,p.z-clamp(p.z,-5.0,TZ));return length(a)-TR;}
float rest(vec3 p){float d=smin(bar(p,vec3(.2,-3.4,-20.8),vec3(.15,-2.75,-10.6),2.8,2.55),bar(p,vec3(.15,-2.75,-10.6),vec3(0.,-2.68,-5.),2.55,2.27),.5);
  vec3 q=p-vec3(-7.2,-5.0,-33.5);q.x*=1.+.012*(-q.z);float m=box(q,vec3(7.0,.5,9.2))-3.0;
  {vec2 h=(p.xz-vec2(-6.,-34.))/vec2(5.2,7.5);m+=1.5*exp(-dot(h,h));for(int i=0;i<3;i++){h=(p.xz-vec2(-3.-5.6*float(i),-23.6-.5*float(i*i)))/vec2(2.1,2.3);m-=.55*exp(-dot(h,h));}}   // the hollow of the palm, and the pads under the fingers
  q=p-vec3(-5.4,-6.,-76.);q.x*=1.-.013*clamp(-52.-p.z,0.,30.);{float k=abs(p.x+5.2)-.75;m=smin(m,box(q,vec3(3.7,.2,26.))-3.1-.13*exp(-k*k*2.2),6.);}
  for(int i=0;i<4;i++){vec3 a=J[i*4],b=J[i*4+1];vec3 c=(a+J[i*4+3])*.5;if(length(p-c)-17.5>d)continue;vec4 w=W[i];float f=smin(bar(p,b,J[i*4+2],w.y,w.z),bar(p,J[i*4+2],J[i*4+3],w.z,w.w),.4),r=bar(p,a,b,w.x,w.y);if(i==3){m=smin(m,r,3.2);f=smin(f,r,.5);}else f=smin(f,r,.4);d=min(d,f);}
  vec3 e=p-vec3(3.0,-3.5,-38.);e.xz=rot(-.42)*e.xz;m=smin(m,egg(e,vec3(5.2,4.5,9.8)),1.8);m=smin(m,egg(p-vec3(-13.6,-4.4,-41.),vec3(4.4,3.5,9.6)),1.8);
  return smin(d,m,1.5);}
// everything but the fingertip lies behind one of two planes; nearer to the tip than to those, it need not be asked about
float map(vec3 p){float d=tip(p),b=min(p.z+4.,p.x+3.9);return b>d?d:smin(d,rest(p),.35);}
float steep=0.;
float fine(vec3 p,bool skin_){float d=map(p);steep=0.;if(!skin_)return d;if(p.z>-6.&&abs(p.x)<3.4){vec2 q=flat_(p);if(max(abs(q.x),abs(q.y))<SPAN&&d<.3){vec4 s=skin(q);steep=ss(.02,.2,s.g);d-=high(s);}}return d;}
float fold(float d,float w){return exp(-d*d/(w*w));}
// where a hand bends: across each joint, and the three long lines of the palm
float crease(vec3 p){float c=0.;for(int i=0;i<4;i++)for(int k=1;k<3;k++){vec3 j=J[i*4+k],a=normalize(J[i*4+k+1]-J[i*4+k-1]);vec3 q=p-j;float s=dot(q,a),r=length(q-a*s);if(r<4.&&abs(s)<2.){s+=.34*(n2(p.xz*.9+float(i*7+k))-.5);c+=fold(s,.13)+.55*fold(s-.62,.10)*float(2-k);}}
  if(abs(p.x)<3.2){float s=p.z+4.9+.08*sin(p.x*2.);c+=fold(s,.13);s=p.z+10.7+.09*sin(p.x*1.7);c+=fold(s,.14)+.55*fold(s-.62,.10);}
  {float x=p.x,z=p.z;c+=.8*fold(z+20.2-.10*(x+6.)-.16*sin(x*1.06+1.4)-.5*(n2(p.xz*.8)-.5),.13)*ss(-19.,-17.,x)*ss(3.4,2.4,x);vec2 l=(p.xz-vec2(8.2,-42.))/vec2(10.4,16.);c+=1.2*fold((length(l)-1.)*12.+.2*n2(p.xz*.7),.17)*ss(5.2,3.,x)*ss(-52.,-47.,z);
    c+=1.1*fold(z+28.6+.036*(x-4.)*(x-4.)+.3*n2(p.xz*.6),.16)*ss(-14.5,-10.,x)*ss(4.4,3.,x);c+=1.1*fold(z+23.9+.030*(x+4.)*(x+4.)+.3*n2(p.xz*.6+4.),.16)*ss(-19.,-17.,x)*ss(-2.5,-5.,x);
    c+=.7*(fold(z+50.5+.02*(x+5.)*(x+5.),.14)+.6*fold(z+51.6+.02*(x+5.)*(x+5.),.12))*ss(-14.,-12.,x)*ss(3.5,1.5,x);}
  // they break off and thin out, and between them runs a net of finer ones
  c*=.30+1.0*n2(p.xz*vec2(.9,.7)+3.);if(p.z<-3.||p.x<-3.){vec2 w=p.xz+1.6*n2(p.xz*.35);c+=(.26*fold((n2(w*vec2(.50,.26)+9.)-.5)*9.,.22)+.20*fold((n2(w*vec2(.34,.95)+31.)-.5)*9.,.24))*ss(-3.,-14.,p.z);}
  return c;}
vec4 scene(vec3 ro,vec3 rd,vec2 uv){
  // the hand is asked about in one place only, first to find it, then for which way it faces, then for how thick it is: every further copy would cost the compiler a second
  vec3 col=vec3(0),p=ro,n=vec3(0),lb=normalize(vec3(.10,-1.,.16)),o_=vec3(0);float t=0.,hit=0.,px=1./(min(uRes.x,uRes.y)*uF),e=.004,th=0.,go=0.,fw=1.;vec2 x=vec2(1,-1);int st=0;
  for(int i=0;i<170;i++){vec3 y=st==0?ro+rd*t:st<5?p+o_*e:p+lb*(.45+float(st-5)*1.05);float d=fine(y,st<5);
    if(st==0){float ep=px*t*.6+.0002;if(d<-ep&&fw>.06){t-=go*.75;go*=.25;fw*=.5;}   // over the cut the ground falls away, and a long step lands inside the far bank: go back and take it slower
      else if(d<ep){hit=1.;p=y;st=1;o_=x.xyy;e=max(.0035,px*t*.9);}else{go=fw*(d<.12?max(d*mix(.42,.16,steep),.0006):d*.9);t+=go;if(t>150.||y.y<-14.)break;}}
    else if(st<5){n+=o_*d;st++;o_=st==2?x.yyx:st==3?x.yxy:x.xxx;}
    else{th+=ss(.35,-.35,d);st++;if(st>9)break;}}
  if(hit>.5)n=normalize(n+1e-5*x.xyy);
  // under the hand there is a lamp, and air
  vec3 g=ro+rd*((-12.-ro.y)/min(rd.y,-.02));vec2 gl=(g.xz-vec2(-3.,-17.))/vec2(34.,40.);float lamp=exp(-dot(gl,gl)*1.5);
  vec3 sky=vec3(.006,.007,.024)+vec3(1.,.15,.07)*lamp*.12+vec3(1.,.50,.26)*pow(lamp,4.)*.10;sky*=.75+.5*n2(g.xz*.09+uT*.02);
  if(hit<.5)return vec4(sky,min(t,60.));
  vec2 q=flat_(p);bool on=p.z>-5.2&&abs(p.x)<3.&&max(abs(q.x),abs(q.y))<SPAN;vec4 s=on?skin(q):vec4(0.);
  float far=ss(6.,46.,t);
  float cz=0.;if(!on||p.z<-2.){float h=max(.05,e);vec3 c=vec3(0);for(int i=0;i<3;i++)c[i]=crease(p+(i==1?vec3(h,0,0):i==2?vec3(0,0,h):vec3(0)));cz=min(c.x,1.3)*ss(-.1,.4,n.y);n=normalize(n+vec3(c.y-c.x,0.,c.z-c.x)/h*.055*ss(-.1,.4,n.y));}
  // how much flesh the lamp has to come through: thin edges glow, and the bones stand in its way
  float thru=exp(-th*mix(.62,.50,far));if(p.x<-3.3)thru*=mix(.22,1.,far);
  // the rest of the hand has ridges too, too fine to follow from up here
  if(!on||max(abs(q.x),abs(q.y))>SPAN-.6){vec2 y=q;bool end_=p.z>-4.9&&abs(p.x)<3.2;for(int i=0;i<4;i++){vec3 k=J[i*4+3],a=normalize(k-J[i*4+2]),w=p-J[i*4+2];if(dot(w,a)>-.1&&length(p-k)<8.){end_=true;vec2 b=normalize(a.xz);w=p-k;y=vec2(dot(w.xz,vec2(b.y,-b.x))*(i>1?-1.12:1.12),dot(w.xz,b)+.4*float(i&1));}}
    float f=end_?ridges(y):6.2*(p.z*.9+.35*sin(p.x*.35+1.)*p.x*.3)+3.4*n2(p.xz*vec2(.42,.30))+1.1*n2(p.xz*1.1),far_=px*t*6.4,a=ss(.10,.80,.5+.5*cos(6.28318*f))*ss(.32,.13,far_)+.88*ss(.13,.32,far_);s.a=mix(a,s.a,on?ss(SPAN-.05,SPAN-.5,max(abs(q.x),abs(q.y))):0.);if(p.x<-3.3)s.a=mix(s.a,.88,.6*ss(16.,7.,t));}
  if(on)s.a=mix(s.a,.88,ss(.13,.32,px*t*6.4));
  vec3 v=-rd;float nv=max(dot(n,v),0.),rim=pow(1.-nv,3.);vec3 L=normalize(vec3(.35,.34,1.));float back=max(dot(n,L),0.);q=on?q:p.xz;
  float cr=s.a,edge=cr*(1.-cr)*4.,gr=.38+.24*n3(vec3(q*46.,1.))+.38*pow(n3(vec3(q*230.,4.)),2.),key=max(dot(n,normalize(vec3(-.55,.62,.42))),0.);gr=mix(gr,.40+.45*n2(p.xz*2.3)*n2(p.xz*7.)+.35*n2(p.xz*21.),far);
  // stained skin: the furrows are nearly black, the flanks catch the stain, the crests are thin and let the lamp through
  vec3 deep=vec3(.010,.018,.090),stain=mix(vec3(.02,.30,.62),vec3(.05,.78,.74),ss(.2,.9,gr+mix(.25*sin(q.x*2.+q.y*1.4),.34*(n2(p.xz*.16+3.)-.5)+.16*(n2(p.xz*.8)-.5)+.10,ss(6.,10.,t))));
  col=mix(deep*.7,stain*(.05+.22*gr),cr*.85);col+=stain*edge*edge*(.26+.95*back)*(.35+.75*gr);{float c0=thr(1.-cr,.10);col+=mix(stain,vec3(.55,.95,1.),.35)*c0*.10*(.4+gr);}col+=vec3(.42,.86,1.)*rim*(.20+.5*cr)*.75;
  // seen from high up, the stain follows the form of the hand
  col=mix(col,stain*(.010+.40*key*key*key+.05*key)*(.25+1.25*gr)*(.55+.9*n2(p.xz*vec2(.5,.22)+n2(p.xz*.3)*3.))+vec3(.42,.86,1.)*rim*.10,far*.85);col*=1.-.55*min(cz,1.);
  // light that has been through flesh comes out red
  col+=(vec3(1.,.085,.035)*thru*1.05+vec3(1.,.42,.16)*pow(thru,3.)*.95)*(.55+.45*gr)*(1.-.35*edge)*mix(1.05,1.35,far);{float ve=fold((n2(p.xz*vec2(.20,.10)+1.4*n2(p.xz*.13)+5.)-.5)*8.,.42)*far*(.22+.5*ss(-44.,-52.,p.z));col=mix(col,col*vec3(.55,.50,.95)+vec3(.012,.006,.05),ve*.7);}col+=vec3(1.,.07,.04)*(.085*mix(.42,1.,far)*(.4+1.1*gr)+.05*min(cz,1.));col+=vec3(1.,.52,.26)*pow(max(dot(reflect(rd,n),L),0.),18.)*(.25+cr)*.35*(1.-far*.6);
  if(on&&t<24.) // a pore every so often along each crest, breathing
  {vec2 i=floor(q*3.4),c=vec2(0);float m=9.;for(int y=-1;y<=1;y++)for(int k=-1;k<=1;k++){vec2 g_=i+vec2(k,y),o_=(g_+.2+.6*vec2(h2(g_),h2(g_+9.)))/3.4;float l=length(o_-q);if(l<m){m=l;c=g_;}}
    float on=ss(.72,.95,cr),br=.55+.45*sin(uT*(.5+h2(c+3.))+h2(c)*40.);col=mix(col,deep*.6,ss(.013,.006,m)*on*.85);col+=vec3(1.,.74,.42)*(thr(m,.0045)*1.1+ss(.020,.012,m)*ss(.008,.014,m)*.35)*on*br;}
  // the wound: every layer it went through is a line in its wall
  float dp=s.r,op=ss(.008,.11,dp);if(op>0.){float ly=abs(fract(dp*7.+.35*n2(q*14.))-.5);vec3 w=mix(vec3(1.,.56,.26),vec3(1.,.075,.045),ss(.05,.45,dp));w=mix(w,vec3(.42,.006,.030),ss(.40,.75,dp));
    // the walls lose the light on the way down; only the very bottom has some of its own
    float sh=exp(-dp*3.6),wet=n3(vec3(q*38.,7.)),ac=q.x*.80-q.y*.60,fi=n2(vec2((q.x*.60+q.y*.80)*46.,ac*5.));
    vec3 k=w*(.012+(.26*thr(ly,.14)*(.3+1.4*gr)+.42*gr*wet+.30*ss(.45,.85,fi)*fi+.14*rim)*sh)+vec3(1.,.50,.36)*pow(max(dot(reflect(rd,normalize(n+.5*(vec3(wet,fi,gr)-.5))),L),0.),14.)*(.25+.9*fi)*sh*.9+vec3(1.,.24,.06)*pow(dp,9.)*(1.5+.5*sin(uT*2.2-dp*6.+p.z*5.))*1.9;col=mix(col,k,op);}
  // round it the skin is stretched thin and swollen, and the light inside the finger comes through
  {float sw=ss(.0,.45,s.g)*(1.-op);col=mix(col,col*vec3(1.1,.40,.36)+vec3(.62,.060,.045)*(.25+.75*gr)*(.35+.65*sw)+vec3(1.,.42,.26)*rim*.5,sw*.88);col+=vec3(1.,.62,.44)*pow(max(dot(reflect(rd,n),L),0.),26.)*sw*.5;}
  // its lips are thin wet skin with the light behind them, not an outline
  col+=vec3(1.,.16,.06)*exp(-pow(s.r-.07,2.)*260.)*ss(.0,.06,s.r)*(.26+.35*s.a)*(.5+gr);
  // blood is a surface of its own
  float bl=ss(.12,1.05,s.b+(.55*n2(q*13.)+.35*n2(q*41.)-.45)*ss(.0,.25,s.b))*(1.-.5*op);if(bl>0.){vec3 R=reflect(rd,normalize(n+vec3(0,.8,0)));float sp=pow(max(dot(R,L),0.),40.),sk=pow(1.-nv,2.);col=mix(col,vec3(.30,.004,.010)*(.45+.5*back)+vec3(.9,.03,.02)*(.10+.35*sk)+vec3(1.,.66,.46)*sp*1.5,bl*.92);}
  if(p.x<-3.3)col*=mix(.38,1.,ss(6.5,16.,t));col*=ss(-72.,-48.,p.z);col=mix(sky,col,ss(-72.,-52.,p.z));
  return vec4(col,min(t,60.));}
`,
};
