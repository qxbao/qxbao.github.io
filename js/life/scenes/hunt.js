// A drop of plasma under the lens. One white cell, the red ones it has to shoulder through, and something golden that smells.
// Who is where is decided in js/life/chase.js; the sheet here is only the smell: it seeps out, thins and is carried off.
const S = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
import { picture } from '../hand.js';
export const RED = 26, BUG = 18, ROOM = 24, NODES = 48;
const none = new Float32Array(112);
export default {
  id: 'hunt', quiet: 1, load: async (gl) => ({ uCells: await picture(gl, 'red.webp', [60, 160, 60]) }),
  cam(p, s) {
    const g = s.hunt, c = g ? g.eye : [0, 0], d = (s.tall ? 21 : 17) + 13 * (1 - S(0, .24, p)) - (s.tall ? 17.6 : 14) * S(.84, 1, p) - (s.tall ? 5 : 6.5) * S(.30, .74, p) * (1 - S(.84, 1, p)) * (s.loose ?? 0);
    return { ro: [c[0], c[1], -d], ta: [c[0] + .001, c[1], 0], f: 1, roll: .06 * Math.sin(s.t * .07) };
  },
  look: (p) => ({ bloom: 1.0, echo: .14 + .2 * S(.86, 1, p), expo: 1.08, warm: 0, vig: .52 }),
  knobs: (p, s) => [s.hunt?.gulp || 0, s.hunt?.still || 0, 0, 0],
  more: (s) => { const g = s.hunt; return g ? { 'uCell[0]': g.cell, uBody: g.body, 'uRed[0]': g.red, 'uBug[0]': g.bug, 'uLobe[0]': g.lobe } : { 'uCell[0]': none.subarray(0, 48), uBody: [0, 0, 1, 0], 'uRed[0]': none.subarray(0, 104), 'uBug[0]': none.subarray(0, 72), 'uLobe[0]': none.subarray(0, 16) }; },
  dust: { a: 42, n: .5, size: 1.5, gain: .75 },
  sheet: {
    w: 384, h: 384, steps: 2, feed: (p, s) => ({ feed: s.hunt?.smell || new Float32Array(32) }),
    frag: `void main(){if(uNew>.5){o=vec4(0);return;}vec2 p=(v*2.-1.)*${ROOM}.;vec2 w=vec2(n2(p*.16+uT*.03)-.5,n2(p*.16+40.-uT*.03)-.5)*.0036;vec2 q=v-w*uDt*60.;
  float c=texture(uSheet,q).r,a=(texture(uSheet,q+vec2(uPx.x,0)).r+texture(uSheet,q-vec2(uPx.x,0)).r+texture(uSheet,q+vec2(0,uPx.y)).r+texture(uSheet,q-vec2(0,uPx.y)).r)*.25;
  c+=(a-c)*.82;c*=exp(-uDt*.17);for(int i=0;i<3;i++){vec4 f=uFeed[i];vec2 d=p-f.xy;c+=f.z*uDt*exp(-dot(d,d)*1.6);}o=vec4(min(c,3.),0.,0.,1.);}`,
  },
  frag: `
uniform sampler2D uSheet,uCells;uniform vec4 uCell[12],uRed[${RED}],uBug[${BUG}],uLobe[4],uBody;
float node(int i){i=(i+96)%48;return uCell[i>>2][i&3];}
// how far its skin is from its middle, in this direction
float reach(float a){float x=a*7.6394373+96.,f=fract(x);int i=int(floor(x));float p0=node(i-1),p1=node(i),p2=node(i+1),p3=node(i+2);return p1+.5*f*(p2-p0+f*(2.*p0-5.*p1+4.*p2-p3+f*(3.*(p1-p2)+p3-p0)));}
vec4 scene(vec3 ro,vec3 rd,vec2 uv){
  rd/=rd.z;vec2 w=(ro+rd*-ro.z).xy;float D=-ro.z,px=1.3/min(uRes.x,uRes.y)*D;vec3 col=mix(vec3(.010,.012,.050),vec3(.030,.008,.045),n2(w*.07+4.));
  // others, too far down to be in focus
  for(int L=0;L<2;L++){float h=L==0?26.:11.;vec2 q=(ro+rd*(D+h)).xy*(L==0?.115:.165)+float(L)*7.7+vec2(uT*.012,0.);vec2 i=floor(q);float bl=L==0?.34:.17;
    for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 n=i+vec2(x,y);float h_=h2(n+3.);if(h_<.36)continue;vec2 c=n+.5+.36*vec2(sin(h_*40.+uT*.11),cos(h_*70.-uT*.09)),e=rot(h_*6.+uT*.05)*(q-c);e.y/=.45+.55*fract(h_*17.);float l=length(e)/.40;
      col+=vec3(1.,.07,.09)*ss(1.+bl,1.-bl,l)*(.35+.65*ss(.0,.9,l))*(L==0?.028:.060);}}
  // plasma: slow, faintly lit, folding over itself
  {vec2 q=w*.11+vec2(uT*.010,0.);vec2 k=vec2(n2(q*1.3+uT*.02),n2(q*1.3+7.-uT*.02));float a=n2(q*2.+k*2.6),b=n2(q*4.5-k*3.4+a*2.);col+=(vec3(.10,.05,.34)*a*a+vec3(.02,.20,.30)*b*b*b*1.5+vec3(.30,.03,.16)*pow(a*k.x*2.,3.)*.5)*.42;}
  // threads of fibrin, where the clot has begun: thick in places, frayed in others, and no two alike
  {vec2 k=vec2(n2(w*.13+3.),n2(w*.13+11.))-.5;float f=0.;for(int j=0;j<4;j++){float g=float(j);vec2 y=rot(g*.83+.4)*w+k*(3.+g*1.7);float a=n2(y*vec2(.055,.34+.13*g)+g*17.),t=n2(y*vec2(.21,.5)+g*5.);f+=thr(a-.5,.0035+.008*t*t)*ss(.34,.78,t)*(.55+.45*n2(y*3.7))+thr(a-.5,.05)*.09*t;}col+=mix(vec3(.12,.26,.90),vec3(.42,.20,.85),n2(w*.2))*f*.34;}
  // the smell: strongest where it is made, and going out from there in rings
  {float c=texture(uSheet,w/${ROOM}.*.5+.5).r,k=1.-exp(-c*1.5),l=log(c+.004);float g=thr(abs(fract(l*1.35+uT*.22)-.5),.055+.05*(1.-k))*ss(.010,.10,c);col+=mix(vec3(.55,.16,.02),vec3(1.,.66,.16),k)*(k*k*.42+k*.10*n2(w*1.1-uT*.2)+g*(.05+.26*k)*(.45+.9*n2(w*.8+uT*.1)));}
  // the red ones are people's own: thirty-two cells from a finger prick, measured in three dimensions (img/b/red.webp), each leaning the way it leans here.
  // Red: how much of it one looks through. Green: how far it is to its outline. Blue: its skin alone, seen through and through
  for(int i=0;i<${RED};i++){vec4 r=uRed[i];vec2 q=w-r.xy;if(dot(q,q)>6.2)continue;float c=cos(r.w),s=sin(r.w);q=vec2(c*q.x+s*q.y,-s*q.x+c*q.y);float h=h1(float(i)*3.7),g1=h1(float(i)*5.3+2.),g2=h1(float(i)*8.9+4.),far=h*h*h,an=atan(q.y,q.x);
    vec2 u=q/(1.80+.16*g1)*(1.+.022*sin(an*2.+uT*.6+h*30.)+.014*sin(an*3.-uT*.8+h*50.))/1.28;if(max(abs(u.x),abs(u.y))>.98)continue;
    vec3 k=textureLod(uCells,(vec2(i&7,i>>3)+u*.5+.5)/vec2(8.,4.),max(far*3.4,log2(px*36.))).rgb;float T=k.r*1.6,d=(k.g-.5)*1.25,bl=max(px*.5,.02+.16*far),in_=ss(-bl,bl,d);
    col*=mix(vec3(1.),exp(-T*vec3(.2,1.0,.8)),in_);
    float side=.5+.5*dot(q/(length(q)+.01),vec2(c*-.5+s*.86,s*.5+c*.86)),sand=n2(q*31.+h*70.),gr=.78+.30*n2(q*5.+h*40.);sand=.35+1.3*sand*sand;
    vec3 e=mix(vec3(1.,.055,.035),vec3(.85,.022,.13),g2)*(T*T*.17+T*.045)*gr*sand;
    e+=mix(vec3(1.,.13,.07),vec3(1.,.50,.36),ss(.35,.9,k.b))*pow(k.b,1.35)*(.50+1.9*side*side)*(.60+.55*sand);
    col+=e*in_*(1.-.40*far)*mix(.75,1.15,g1)+vec3(1.,.10,.08)*exp(-max(-d,0.)*7.)*.05*(1.-in_);}
  // prey
  // one soft skin over the whole chain, pinched where each is about to become two, and a knot of thread in every one
  float eaten=9.,old=0.,rot_=0.;{float ds=9.,kn=0.;for(int i=0;i<${BUG};i++){vec4 b=uBug[i];if(b.z<.01)continue;float h=h1(float(i)*3.1+1.);vec2 q=w-b.xy;if(dot(q,q)>9.)continue;q=rot(h*6.)*q;q.x*=.86+.24*h;float d=length(q)-.30*b.z*(.74+.46*h)*(1.+.05*sin(uT*1.3+h*40.));
      if(b.w>0.){float k=max(.24-abs(eaten-d),0.)/.24;eaten=min(eaten,d)-k*k*.06;old=max(old,b.w);}else{float k=max(.13-abs(ds-d),0.)/.13;ds=min(ds,d)-k*k*.0325;kn+=exp(-dot(q,q)*46.);}}
    if(ds<3.){float in_=ss(px*1.5,-px*1.5,ds),sand=n2(w*17.);sand=.3+1.4*sand*sand;col*=1.-.45*in_;col+=in_*(vec3(1.,.44,.07)*(.10+.42*exp(ds*13.))*sand+vec3(1.,.80,.40)*kn*(.30+.6*n2(w*13.+3.)))+vec3(1.,.80,.42)*thr(ds+.012,.017)*.75;
      // hairs
      float ha=n2(w*vec2(7.,7.)+uT*.2);col+=vec3(1.,.55,.14)*exp(-max(ds,0.)*4.)*(1.-in_)*(.07+.30*ss(.52,.75,ha)*exp(-max(ds,0.)*3.));}}
  // the hunter
  {vec2 q=w-uBody.xy;float l=length(q),a=atan(q.y,q.x);if(l<6.5){vec2 u_=q/(l+1e-3);float R=reach(a)+.26*(n3(vec3(u_*1.9,uT*.22))-.5)+.11*(n3(vec3(u_*6.,uT*.4+5.))-.5)+.045*(n3(vec3(u_*17.,uT*.6))-.5),dR=(reach(a+.05)-reach(a-.05))*10.,d=(l-R)/sqrt(1.+dR*dR/(R*R+.1)*.8),in_=ss(px,-px,d),fr=.5+.5*dot(q/(l+1e-3),uBody.zw),u=l/max(R,.1);
    vec3 c=vec3(0);float gr=n2(q*4.2+vec2(uT*.5,-uT*.3)-uBody.zw*uT*.8)*.6+n2(q*10.-uBody.zw*uT*1.6)*.4,fold=n3(vec3(q/(l+1e-3)*2.6,d*2.4+uT*.9)),front=ss(.45,.95,fr);
    col=mix(col,col*.20+vec3(.0,.020,.034),in_);
    c+=vec3(.03,.50,.52)*(.08+.22*gr*gr)*(1.-.35*front);
    // it is full of small grains, each a dose of poison, and they stream
    {vec2 y=(q-uBody.zw*.12*sin(uT*.7+l*2.))*7.5,i=floor(y);float g=0.;for(int b=-1;b<=1;b++)for(int a_=-1;a_<=1;a_++){vec2 k=i+vec2(a_,b),o_=k+.5+.36*vec2(sin(h2(k)*40.+uT*(.5+h2(k+3.))),cos(h2(k+7.)*40.+uT*.6))-y;g+=ss(.62,.35,h2(k+11.))*exp(-dot(o_,o_)*(16.+30.*h2(k+5.)));}c+=mix(vec3(.16,.95,.80),vec3(.55,.75,1.),n2(q*3.))*g*.30*ss(-.05,-.35,d)*(1.-.75*front);}
    // at the front it throws itself forward in thin sheets
    for(int j=0;j<4;j++){float f=float(j);c+=vec3(.36,1.,.90)*thr(d+.20*f+.10*f*f+.24*(.65*n3(vec3(q/(l+1e-3)*1.7+f*7.,uT*.7+f))+.35*n3(vec3(q/(l+1e-3)*4.+f*3.,uT*1.1))-.5)*(1.+f),.028+.014*f)*(.75-.16*f)*mix(.02,1.15,front)*(f<.5?1.:front);}
    c+=vec3(.34,.95,1.)*(exp(d*3.4)*(.13+.40*front)*(.55+.9*fold))+vec3(.70,1.,.96)*thr(d+.02,.034)*(.50+.75*front);
    // what it has swallowed lies in a bubble under the nucleus, and comes apart into grains
    if(eaten<2.){float k=1.-old,gn=n2(w*11.+4.)*.6+n2(w*23.)*.4,bit=ss(old*.62,old*.62+.22,gn);c*=1.-.35*ss(.20,.0,eaten);c+=k*(vec3(1.,.46,.10)*ss(.05,-.16,eaten)*bit*(.10+.55*gn)+vec3(.50,1.,.80)*thr(eaten-.15-.05*n2(w*3.+uT*.3),.022)*.34+vec3(1.,.50,.16)*exp(-max(eaten,0.)*5.)*.07);}
    // a nucleus in lobes, so that it can be pulled through anything
    float m=0.;vec2 g=vec2(0);for(int j=0;j<4;j++){vec2 y=q-uLobe[j].xy;float e=exp(-dot(y,y)*uLobe[j].z);m+=e;g-=2.*uLobe[j].z*y*e;}for(int j=0;j<3;j++){vec2 A=uLobe[j].xy,B=uLobe[j+1].xy-A,y=q-A;y-=B*sat(dot(y,B)/(dot(B,B)+.01));m+=.47*exp(-dot(y,y)*60.);}
    float nd=(m-.42)/(length(g)+.35),ni=ss(-px*1.4,px*1.4,nd),cr=n2(q*7.+3.)*.6+n2(q*17.)*.4;c=mix(c,vec3(.36,.10,.95)*(.16+.70*cr*cr)+vec3(1.,.20,.80)*(exp(-max(nd,0.)*7.)*.42+.24*ss(.52,.75,cr)),ni*.94);c+=vec3(.86,.42,1.)*thr(nd,.035)*.62;
    col+=c*in_;col+=vec3(.10,.70,.80)*exp(-max(d,0.)*2.1)*(1.-in_)*(.07+.22*front);
    // a catch: a shiver of light runs out through it and is gone
    col+=vec3(1.,.62,.26)*exp(-max(d,0.)*1.5)*(1.-in_)*uK.x*uK.x*.22+vec3(.30,1.,.86)*in_*uK.x*uK.x*.10*gr;}}
  // the edge of the drop
  col*=1.-.90*ss(${ROOM - 3}.,${ROOM + 3}.,length(w));
  col*=mix(vec3(1.),vec3(.52,.60,.85),uK.y*.55);
  return vec4(col,1e3);}
`,
};
