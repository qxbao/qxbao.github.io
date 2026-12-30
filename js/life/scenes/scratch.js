// A hand held over a lamp, palm up. The way in is through the tip of its first finger, so that is the only part drawn ridge by ridge.
// The sheet is the skin of that fingertip, peeled and laid flat, and remembers where it was scratched:
// red is how deep, green how swollen the skin around it is, blue the blood that wells up and finds its way along the furrows, alpha the ridges themselves.
import { PRINT, TIP, SPAN, worn } from '../print.js';
import { HAND, load, back } from '../hand.js';
const S = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, mix = (a, b, k) => a + (b - a) * k;
export { SPAN };
export const NEAR = [.24, .60];                                                // between these the camera waits over the fingertip
const view = (p, t) => { const a = S(0, .30, p), b = S(.62, 1, p), far = t ? 60 : 63, near = t ? 6.3 : 7.0; return { a, b, d: Math.exp(mix(mix(Math.log(far), Math.log(near), a), Math.log(.15), b)), far, near }; };
export default {
  id: 'scratch',
  cam(p, s) {
    const c = s.cut || { at: [.1, 0], k: 0 }, t = s.tall, { a, b, d, far, near } = view(p, t), w = (far - d) / (far - near), u = Math.min(1, (near - Math.min(d, near)) / (near - .4)), at = worn(c.at, -.02);
    // from far off it looks at the hand as a whole, from close by at the one finger
    const from = back(t ? [-10.5, -9, -27] : [-25, -9, -21]), over = t ? [0, -.5, -1.15] : [-1.75, -.4, -.35], ta = [0, 1, 2].map((i) => mix(mix(from[i], over[i], Math.min(1, w)), at[i], u));
    const sway = (el, az) => { el += s.my * .035 * (1 - b); az += (s.mx * .05 + .02 * Math.sin(s.t * .13)) * (1 - b); return [Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el)]; };
    const A = back(sway(1.22, -.10)), B = sway(mix(1.02, .86, b), mix(.12, .30, b)), D = A.map((x, i) => mix(x, B[i], a)), l = Math.hypot(...D), Z = back([0, 0, 1]);
    return { ro: ta.map((x, i) => x + d * D[i] / l), ta, up: Z.map((x, i) => mix(x, i === 2 ? 1 : 0, a)), f: t ? .84 : .95, roll: .34 * b };
  },
  look: (p, s) => { const { a, b, d } = view(p, s?.tall); return { bloom: 1.05, echo: .10 + .25 * S(.75, 1, p), expo: 1.12, warm: 0, focus: d, lens: .02 * a + .005 * b, vig: .5 }; },
  knobs: (p, s) => [s.cut?.k || 0, S(.62, 1, p), 1 - S(.04, .26, p), 0],
  load,
  dust: { a: 40, firm: 1, n: 1, size: .34, gain: 2.1 },
  sheet: {
    w: 1536, h: 1536, steps: 2, feed: (p, s) => ({ feed: s.cut?.feed || new Float32Array(32), now: s.cut?.feed[4] > 0 }),
    frag: `${PRINT}
void main(){vec2 p=(v*2.-1.)*${SPAN.toFixed(1)};vec4 s=texture(uSheet,v);
  if(uNew>.5){float f=ridges(p)+.16*(n3(vec3(p*4.3,3.))-.5)+.07*(n3(vec3(p*13.,5.))-.5),r=.5+.5*cos(6.28318*f)+.55*(n3(vec3(p*3.1,9.))-.5)+.34*(n3(vec3(p*11.,2.))-.5);   // no two stretches of a ridge are as wide, or as high
    s=vec4(0.,0.,0.,smoothstep(.08,.82,r)*(.80+.34*n3(vec3(p*6.,7.))));s.a=min(s.a,1.);}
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
${PRINT}${TIP}${HAND}
// between its points the sheet is read as a cubic, or its steps would show as hatching up close; towards the lips of the cut the ridges are stretched away
vec4 skin(vec2 p){vec2 u=(p/SPAN*.5+.5)*1536.-.5,i=floor(u),f=u-i,g=1.-f,a=g*g*g/6.,d=f*f*f/6.,b=2./3.-.5*f*f*(2.-f),c=1.-a-b-d,k=a+b,l=c+d,x=(i-.5+b/k)/1536.,y=(i+1.5+d/l)/1536.;
  vec4 s=(textureLod(uSheet,x,0.)*k.x+textureLod(uSheet,vec2(y.x,x.y),0.)*l.x)*k.y+(textureLod(uSheet,vec2(x.x,y.y),0.)*k.x+textureLod(uSheet,y,0.)*l.x)*l.y;
  s.a=mix(s.a,.90,.85*ss(.05,.36,s.g));float e=max(abs(p.x),abs(p.y));return s*ss(SPAN-.04,SPAN-.5,e);}
float high(vec4 s){float sw=ss(.0,.45,s.g);return .044*s.a*(1.-.6*s.b)*(1.-.80*sw)+.030*sw*sw+.014*s.b-.17*s.r*s.r-.02*s.r+.004*ss(.0,.09,s.r)*ss(.30,.10,s.r);}
// the pad of the first finger is a formula, fitted to the same hand, so that it stays smooth however close one comes; everything else is the field
float steep=0.,pad=0.;
float fine(vec3 p,bool skin_){float d=field(p);steep=pad=0.;if(dot(p,p)>60.)return d;vec2 q=flat_(p);float e=max(abs(q.x),abs(q.y));pad=ss(SPAN,SPAN-.9,e);if(pad<=0.)return d;
  float k=length(vec3(p.x,p.y+sag(p.z)+TR,p.z-min(p.z,TZ)))-TR-off_(q);if(k<.3&&skin_){vec4 s=skin(q);steep=ss(.02,.2,s.g);k-=high(s);}return mix(d,k,pad);}
float fold(float d,float w){return exp(-d*d/(w*w));}
vec4 scene(vec3 ro,vec3 rd,vec2 uv){
  // the hand is asked about in one place only, first to find it, then for which way it faces, then for how thick it is: every further copy would cost the compiler a second
  vec3 col=vec3(0),p=ro,n=vec3(0),lb=normalize(vec3(.10,-.08,.16)-UPW),o_=vec3(0);float t=0.,hit=0.,px=1./(min(uRes.x,uRes.y)*uF),e=.004,th=0.,go=0.,fw=1.;vec2 x=vec2(1,-1);int st=0;float dent=0.;
  for(int i=0;i<170;i++){vec3 y=st==0?ro+rd*t:st<5?p+o_*e:st<10?p+lb*(.45+float(st-5)*1.05):p+n*(st==10?.42:1.3);float d=fine(y,st<5);
    if(st==0){float ep=px*t*.6+.0002;if(d<-ep&&fw>.06){t-=go*.75;go*=.25;fw*=.5;}   // over the cut the ground falls away, and a long step lands inside the far bank: go back and take it slower
      else if(d<ep){hit=1.;p=y;st=1;o_=x.xyy;e=max(mix(.20,.0035,ss(.0,.5,pad)),px*t*.9);}else{go=fw*(d<.12?max(d*mix(.42,.16,steep),.0006):d*.9);t+=go;if(t>170.)break;}}
    else if(st<5){n+=o_*d;st++;if(st==5)n=normalize(n+1e-5*x.xyy);o_=st==2?x.yyx:st==3?x.yxy:x.xxx;}
    else if(st<10){th+=ss(.35,-.35,d);st++;}
    else{dent+=st==10?(.42-d)*1.5:(1.3-d)*.40;st++;if(st>11)break;}}   // and last, how much of the sky a crease or a hollow is denied
  // under the hand there is a lamp, and air
  vec3 mo=ro*TURN,md=rd*TURN,g=mo+md*((-26.-mo.y)/min(md.y,-.02)),m=p*TURN;vec2 gl=(g.xz-vec2(-12.,-22.))/vec2(38.,46.);float lamp=exp(-dot(gl,gl)*1.5);
  vec3 sky=vec3(.006,.007,.024)+vec3(1.,.15,.07)*lamp*.12+vec3(1.,.50,.26)*pow(lamp,4.)*.10;sky*=.75+.5*n2(g.xz*.09+uT*.02);
  if(hit<.5)return vec4(sky,min(t,60.));
  vec2 q=flat_(p);bool on=dot(p,p)<60.&&max(abs(q.x),abs(q.y))<SPAN;vec4 s=on?skin(q):vec4(0.);
  float far=ss(6.,46.,t),cz=sat(dent*1.5-.10)*(1.-ss(.0,.4,pad)),side_=!on&&p.x<-5.?1.:0.;
  // its folds come from a picture of the same hand, laid on from straight above
  vec3 sk=vec3(.5,.5,.35);{float up=ss(.05,.45,dot(n,UPW));vec3 a=palm(m.xz);sk=mix(sk,a,up);float h=max(.05,px*t);vec2 gd=vec2(palm(m.xz+vec2(h,0)).r-a.r,palm(m.xz+vec2(0,h)).r-a.r)/h;float k=up*(1.-.8*ss(.2,.9,pad)*ss(16.,8.,t))*(side_>.5?ss(9.,18.,t):1.);
    n=normalize(n-TURN*vec3(gd.x,0.,gd.y)*.16*k);cz=max(cz*.18,ss(.47,.10,a.r)*k);}
  // how much flesh the lamp has to come through: thin edges glow, and the bones stand in its way
  float thru=exp(-th*mix(.62,.50,far));if(side_>.5)thru*=mix(.22,1.,far);
  // the rest of the hand has ridges too, too fine to follow from up here
  if(!on||max(abs(q.x),abs(q.y))>SPAN-.6){vec2 y=q;bool end_=dot(p,p)<60.&&q.y>-4.6;float sm=dot(p,p)<60.?q.y+4.6:-9.;for(int i=0;i<4;i++){vec3 w=p-EC[i];float a=dot(w,EA[i]),c=dot(w,EN[i]),b=dot(w,cross(EN[i],EA[i]));if(a>-9.&&b*b+c*c<16.&&a<5.)sm=a+5.5;if(a>-5.5&&b*b+c*c<16.&&a<5.){end_=true;y=vec2(2.3*atan(b,c)*(i>1?-1.:1.),a+.4*float(i&1));if((i&1)==0){y.x+=(i==0?.42:-.5)*min(y.y+.3,0.);y.y=(y.y-.25)*mix(.16,1.05,ss(-.7,.6,y.y))+.1;}}}   // the middle and little fingers have loops, the others whorls

    float f=end_?ridges(y):6.2*(m.z*.9+.35*sin(m.x*.35+1.)*m.x*.3)+3.4*n2(m.xz*vec2(.42,.30))+1.1*n2(m.xz*1.1),far_=px*t*6.4,a=ss(.10,.80,.5+.5*cos(6.28318*f))*ss(.32,.13,far_)+.88*ss(.13,.32,far_);sm+=.5*n2(m.xz*1.3)-.25;a=mix(mix(.34,.62,ss(12.,34.,t)),a,ss(.05,1.6,abs(sm))*mix(.10,1.,ss(-.2,.2,sm)));s.a=mix(a,s.a,on?ss(SPAN-.05,SPAN-.5,max(abs(q.x),abs(q.y))):0.);if(side_>.5)s.a=mix(s.a,.6,ss(19.,12.,t));}
  if(on)s.a=mix(mix(s.a,.62,.42*ss(11.,24.,t)),.88,ss(.13,.32,px*t*6.4));
  vec3 v=-rd;float nv=max(dot(n,v),0.),rim=pow(1.-nv,3.);vec3 L=normalize(vec3(.35,.34,1.));float back=max(dot(n,L),0.);q=on?q:m.xz;
  float cr=s.a,edge=cr*(1.-cr)*4.,gr=.38+.24*n3(vec3(q*46.,1.))+.38*pow(n3(vec3(q*230.,4.)),2.),key=max(dot(n*TURN,normalize(vec3(-.55,.62,.42))),0.);gr=mix(gr,.40+.45*n2(m.xz*2.3)*n2(m.xz*7.)+.35*n2(m.xz*21.),far);
  // stained skin: the furrows are nearly black, the flanks catch the stain, the crests are thin and let the lamp through
  vec3 deep=vec3(.010,.018,.090),stain=mix(vec3(.02,.30,.62),vec3(.05,.78,.74),ss(.2,.9,gr+mix(.25*sin(q.x*2.+q.y*1.4),.34*(n2(m.xz*.16+3.)-.5)+.16*(n2(m.xz*.8)-.5)+.10,ss(6.,10.,t))));
  col=mix(deep*.7,stain*(.05+.22*gr),cr*.85);rim*=1.-.8*ss(.05,.4,s.g);col+=stain*edge*edge*(.26+.95*back)*(.35+.75*gr);{float c0=thr(1.-cr,.10);col+=mix(stain,vec3(.55,.95,1.),.35)*c0*.10*(.4+gr);}col+=vec3(.42,.86,1.)*rim*(.20+.5*cr)*.75;
  col*=mix(mix(1.,.30+.95*key,ss(8.,22.,t)),(.30+1.4*sk.r)*(.55+.9*sk.g)*(.20+.92*key*key),1.-ss(.0,.8,pad));
  // seen from high up, the stain follows the form of the hand
  col=mix(col,stain*(.012+.42*key*key*key+.06*key)*(.75+.35*gr)*(.25+3.*sk.g*sk.g)*(.35+1.3*sk.r)+vec3(.42,.86,1.)*rim*.10,far*.85);col*=1.-.55*min(cz,1.);
  // light that has been through flesh comes out red
  col+=(vec3(1.,.085,.035)*thru*1.05+vec3(1.,.42,.16)*pow(thru,3.)*.95)*(.55+.45*gr)*(1.-.35*edge)*mix(1.05,1.35,far);col+=vec3(1.,.07,.04)*(.085*mix(.42,1.,far)*(.7+.4*gr)*(.35+2.2*sk.b*sk.b)*(.4+1.2*sk.r)+.03*min(cz,1.));col+=vec3(1.,.52,.26)*pow(max(dot(reflect(rd,n),L),0.),18.)*(.25+cr)*.35*(1.-far*.6);
  if(on&&px*t<.0062){vec2 u=q*62.+1.9*vec2(n2(q*15.),n2(q*15.+7.))+.22*vec2(n2(q*170.),n2(q*170.+7.)),i=floor(u);float a=9.,b=9.;vec2 c=i;for(int y=-1;y<=1;y++)for(int k=-1;k<=1;k++){vec2 g_=i+vec2(k,y),o_=g_+.5+.40*vec2(sin(h2(g_)*40.),cos(h2(g_+5.)*40.))-u;float l=dot(o_,o_);if(l<a){b=a;a=l;c=g_;}else b=min(b,l);}
    float w=ss(.0062,.0030,px*t)*(1.-ss(.02,.12,s.r)),ln=ss(.16,.02,sqrt(b)-sqrt(a)),h=h2(c+2.);h=mix(h,n2(q*85.),.45);col*=mix(1.,(.72+.55*h*h+.1*h)*(1.-.32*ln*(.3+n2(q*30.))),w);col+=stain*ln*ss(.6,.95,h2(c+8.))*w*.22*(.3+cr);}
  if(on&&t<24.) // a pore every so often along each crest, breathing
  {vec2 i=floor(q*3.4),c=vec2(0);float m=9.;for(int y=-1;y<=1;y++)for(int k=-1;k<=1;k++){vec2 g_=i+vec2(k,y),o_=(g_+.2+.6*vec2(h2(g_),h2(g_+9.)))/3.4;float l=length(o_-q);if(l<m){m=l;c=g_;}}
    float on=ss(.72,.95,cr),br=.55+.45*sin(uT*(.5+h2(c+3.))+h2(c)*40.);col=mix(col,deep*.6,ss(.013,.006,m)*on*.85);col+=vec3(1.,.74,.42)*(thr(m,.0045)*1.1+ss(.020,.012,m)*ss(.008,.014,m)*.35)*on*br;}
  // the wound: every layer it went through is a line in its wall
  float dp=s.r,rag=n2(vec2((q.x*.60+q.y*.80)*34.,(q.x*.80-q.y*.60)*9.))-.5,op=ss(.02,.13,dp+.10*rag*ss(.22,.02,dp)*ss(.0,.02,dp));if(op>0.){float ly=abs(fract(dp*7.+.35*n2(q*14.))-.5);vec3 w=mix(vec3(1.,.56,.26),vec3(1.,.075,.045),ss(.05,.45,dp));w=mix(w,vec3(.42,.006,.030),ss(.40,.75,dp));
    // the walls lose the light on the way down; only the very bottom has some of its own
    float sh=exp(-dp*6.),wet=n3(vec3(q*38.,7.)),ac=q.x*.80-q.y*.60,fi=n2(vec2((q.x*.60+q.y*.80)*46.,ac*5.));
    vec3 k=w*(.012+(.05*thr(ly,.14)*(.3+1.4*gr)+.30*gr*wet+.55*ss(.45,.85,fi)*fi+.05*rim)*sh)*(.35+1.1*back)+vec3(1.,.50,.36)*pow(max(dot(reflect(rd,normalize(n+.5*(vec3(wet,fi,gr)-.5))),L),0.),14.)*(.05+.9*fi*fi)*sh*.8+vec3(1.,.24,.06)*pow(dp,9.)*(1.5+.5*sin(uT*2.2-dp*6.+p.z*5.))*1.9;col=mix(col,k,op);}
  // round it the skin is stretched thin and swollen, and the light inside the finger comes through
  {float sw=ss(.0,.45,s.g)*(1.-op);col=mix(col,col*vec3(1.1,.40,.36)+vec3(.62,.060,.045)*(.25+.75*gr)*(.35+.65*sw)+vec3(1.,.22,.12)*rim*.22*(.2+1.3*gr),sw*.88);col+=vec3(1.,.62,.44)*pow(max(dot(reflect(rd,n),L),0.),26.)*sw*.5;}
  // its lips are thin wet skin with the light behind them, not an outline
  col+=vec3(1.,.16,.06)*exp(-pow(s.r-.07,2.)*260.)*ss(.0,.06,s.r)*(.16+.25*s.a)*(.1+1.6*gr*gr);
  // blood is a surface of its own
  float bl=ss(.12,1.05,s.b+(.55*n2(q*13.)+.35*n2(q*41.)-.45)*ss(.0,.25,s.b))*(1.-.5*op);if(bl>0.){vec3 R=reflect(rd,normalize(n+vec3(0,.8,0)));float sp=pow(max(dot(R,L),0.),40.),sk=pow(1.-nv,2.);col=mix(col,vec3(.30,.004,.010)*(.45+.5*back)+vec3(.9,.03,.02)*(.10+.35*sk)+vec3(1.,.66,.46)*sp*1.5,bl*.92);}
  if(side_>.5)col*=mix(.38,1.,ss(6.5,16.,t));col*=ss(-72.,-48.,p.z);col=mix(sky,col,ss(-72.,-52.,m.z));
  return vec4(col,min(t,60.));}
`,
};
