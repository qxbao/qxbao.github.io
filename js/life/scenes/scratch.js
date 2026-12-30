// A fingertip, seen from as low as an insect would see it. The sheet under it remembers where it was scratched:
// red is how deep, green how swollen the skin around it is, blue the blood that wells up and finds its way along the furrows, alpha the ridges themselves.
import { PRINT } from '../print.js';
const S = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, mix = (a, b, k) => a + (b - a) * k;
export const SPAN = 2.6;                                                      // the sheet reaches this far each way from the middle
export default {
  id: 'scratch',
  cam(p, s) {
    const c = s.cut || { at: [.1, 0], k: 0 }, d = S(.50, 1, p), e = d * d, t = s.tall, sw = .05 * Math.sin(s.t * .13);
    const up = c.k * .42, ro = [(t ? 0 : -.42) + sw + s.mx * .10 + up * .3, 1.34 - .10 * S(0, .4, p) + s.my * .05 + up, -1.62 + up * .7], ta = [t ? 0 : -.50, t ? -.42 : -.16, t ? -.10 : .06];
    return { ro: [mix(ro[0], c.at[0], S(.5, .9, p)), mix(ro[1], .10, d), mix(ro[2], c.at[1] - .13, d)], ta: [mix(ta[0], c.at[0], d), mix(ta[1], -.55, e), mix(ta[2], c.at[1] + .05, d)], f: t ? .78 : .92, roll: -.05 * (1 - d) + .5 * e };
  },
  look: (p) => ({ bloom: 1.05, echo: .10 + .25 * S(.6, 1, p), expo: 1.12, warm: 0, focus: 2.05 - 1.72 * S(.5, 1, p), lens: .030, vig: .5 }),
  knobs: (p, s) => [s.cut?.k || 0, S(.5, 1, p), 0, 0],
  dust: { a: 40, firm: 1, n: 1, size: .34, gain: 2.1 },
  sheet: {
    w: 1024, h: 1024, steps: 4, feed: (p, s) => ({ feed: s.cut?.feed || new Float32Array(32), now: s.cut?.feed[4] > 0 }),
    frag: `${PRINT}
void main(){vec2 p=(v*2.-1.)*${SPAN.toFixed(1)};vec4 s=texture(uSheet,v);
  if(uNew>.5){float f=ridges(p),r=.5+.5*cos(6.28318*f);s=vec4(0.,0.,0.,smoothstep(.10,.80,r));}
  vec4 g=uFeed[0],k=uFeed[1];                                                 // from here to there, how hard, how wide
  if(k.x>0.){vec2 a=g.xy,b=g.zw-g.xy,q=p-a;float h=clamp(dot(q,b)/(dot(b,b)+1e-7),0.,1.),n=n3(vec3(p*7.+3.,1.))-.5,m=n3(vec3(p*26.,2.))-.5;float d=length(q-b*h+vec2(n*.010,m*.004)),w=k.y*(1.+.45*n+.12*m);
    float in_=pow(clamp(1.-d/w,0.,1.),.75)*k.x;{float z=clamp(1.-d/(w*6.5),0.,1.);s.g=max(s.g,.45*z*z*(.75+.5*(n+.5))*k.x);}s.r=max(s.r,in_);}
  if(uNew<.5){vec4 e=texture(uSheet,v+vec2(uPx.x,0)),w=texture(uSheet,v-vec2(uPx.x,0)),n=texture(uSheet,v+vec2(0,uPx.y)),t=texture(uSheet,v-vec2(0,uPx.y));
    // blood keeps to the low ground
    float low=1.-.93*s.a;float fl=(e.b*(1.-.93*e.a)+w.b*(1.-.93*w.a)+n.b*(1.-.93*n.a)+t.b*(1.-.93*t.a))*.25;
    s.b+=(fl-s.b*low)*.86;s.b+=uDt*s.r*s.r*.55*(1.-s.b)*uFeed[1].z;s.b=clamp(s.b*exp(-uDt*.018),0.,1.);}
  o=s;}`,
  },
  frag: `
uniform sampler2D uSheet;
#define SPAN ${SPAN.toFixed(1)}
// between its points the sheet is a curve, not a straight line, or the ridges would show facets up close
vec4 skin(vec2 p){vec2 u=(p/SPAN*.5+.5)*1024.+.5,i=floor(u),f=fract(u);f=f*f*f*(f*(f*6.-15.)+10.);return textureLod(uSheet,(i+f-.5)/1024.,0.);}
float dome(vec2 p){float r=dot(p,p);return -.105*r-.010*r*r;}
float high(vec2 p,vec4 s){float sw=ss(.0,.45,s.g);return dome(p)+.052*s.a*(1.-.6*s.b)*(1.-.80*sw)+.062*sw*sw+.020*s.b-.27*s.r*s.r-.03*s.r+.009*ss(.0,.09,s.r)*ss(.30,.10,s.r);}
vec4 scene(vec3 ro,vec3 rd,vec2 uv){
  vec3 col=vec3(0);float t=max((.12-ro.y)/min(rd.y,-.02),0.),was=0.,hit=0.;if(ro.y<.12)t=.01;vec4 s=vec4(0);vec3 p=ro;
  for(int i=0;i<88;i++){p=ro+rd*t;if(p.y<-1.7||t>9.)break;s=skin(p.xz);float d=p.y-high(p.xz,s);if(d<.0009*t+.0002){hit=1.;break;}was=t;t+=max(d*.42,.0010);}
  // the air past the edge of the finger: a lamp stands behind it
  vec2 g=uv-vec2(.18,.46);float lamp=exp(-dot(g*vec2(.55,1.25),g*vec2(.55,1.25))*3.2);
  vec3 sky=vec3(.010,.012,.040)+vec3(1.,.20,.10)*lamp*.16+vec3(.95,.55,.34)*pow(lamp,5.)*.12;
  if(hit<.5)return vec4(sky,12.);
  float a=was,b=t;for(int i=0;i<5;i++){float m=.5*(a+b);p=ro+rd*m;if(p.y<high(p.xz,skin(p.xz)))b=m;else a=m;}t=b;p=ro+rd*t;s=skin(p.xz);
  float e=.0045+.0014*t;vec2 x=vec2(e,0);float h0=high(p.xz,s);vec3 n=normalize(vec3(high(p.xz-x,skin(p.xz-x))-high(p.xz+x,skin(p.xz+x)),2.*e,high(p.xz-x.yx,skin(p.xz-x.yx))-high(p.xz+x.yx,skin(p.xz+x.yx))));
  vec3 v=-rd;float nv=max(dot(n,v),0.),rim=pow(1.-nv,3.);vec3 L=normalize(vec3(.35,.34,1.));float back=max(dot(n,L),0.),far=ss(.2,2.3,p.z+.3*p.x+.7);
  float cr=s.a,edge=cr*(1.-cr)*4.,gr=.38+.24*n3(vec3(p.xz*46.,1.))+.38*pow(n3(vec3(p.xz*230.,4.)),2.);
  // stained skin: the furrows are nearly black, the flanks catch the stain, the crests are thin and let the lamp through
  vec3 deep=vec3(.010,.018,.090),stain=mix(vec3(.02,.30,.62),vec3(.05,.78,.74),ss(.2,.9,gr+.25*sin(p.x*2.+p.z*1.4)));
  col=mix(deep*.7,stain*(.05+.22*gr),cr*.85);col+=stain*edge*edge*(.26+.95*back)*(.35+.75*gr);{float c0=thr(1.-cr,.10);col+=mix(stain,vec3(.55,.95,1.),.35)*c0*.10*(.4+gr);}col+=vec3(.42,.86,1.)*rim*(.20+.5*cr)*.75;
  // light that has been through flesh comes out red
  col+=vec3(1.,.105,.045)*far*(.10+.85*back*back+.55*edge*back)*(.55+.45*gr)*.80;col+=vec3(1.,.52,.26)*pow(max(dot(reflect(rd,n),L),0.),18.)*(.25+cr)*far*.75;
  // a pore every so often along each crest, breathing
  {vec2 i=floor(p.xz*7.5),c=vec2(0);float m=9.;for(int y=-1;y<=1;y++)for(int k=-1;k<=1;k++){vec2 q=i+vec2(k,y),o_=(q+.2+.6*vec2(h2(q),h2(q+9.)))/7.5;float l=length(o_-p.xz);if(l<m){m=l;c=q;}}
    float on=ss(.72,.95,cr),br=.55+.45*sin(uT*(.5+h2(c+3.))+h2(c)*40.);col=mix(col,deep*.6,ss(.013,.006,m)*on*.85);col+=vec3(1.,.74,.42)*(thr(m,.0045)*1.1+ss(.020,.012,m)*ss(.008,.014,m)*.35)*on*br;}
  // the wound: every layer it went through is a line in its wall
  float dp=s.r,op=ss(.015,.30,dp);if(op>0.){float ly=abs(fract(dp*7.+.35*n2(p.xz*14.))-.5);vec3 w=mix(vec3(1.,.56,.26),vec3(1.,.075,.045),ss(.05,.45,dp));w=mix(w,vec3(.42,.006,.030),ss(.40,.75,dp));
    // the walls lose the light on the way down; only the very bottom has some of its own
    float sh=exp(-dp*3.6),wet=n3(vec3(p.xz*38.,7.)),ac=p.x*.80-p.z*.60,fi=n2(vec2((p.x*.60+p.z*.80)*46.,ac*5.));
    vec3 k=w*(.012+(.26*thr(ly,.14)*(.3+1.4*gr)+.42*gr*wet+.30*ss(.45,.85,fi)*fi+.14*rim)*sh)+vec3(1.,.50,.36)*pow(max(dot(reflect(rd,normalize(n+.5*(vec3(wet,fi,gr)-.5))),L),0.),14.)*(.25+.9*fi)*sh*.9+vec3(1.,.24,.06)*pow(dp,9.)*(1.5+.5*sin(uT*2.2-dp*6.+p.z*5.))*1.9;col=mix(col,k,op);}
  // round it the skin is stretched thin and swollen, and the light inside the finger comes through
  {float sw=ss(.0,.45,s.g)*(1.-op);col=mix(col,col*vec3(1.1,.40,.36)+vec3(.62,.060,.045)*(.25+.75*gr)*(.35+.65*sw)+vec3(1.,.42,.26)*rim*.5,sw*.88);col+=vec3(1.,.62,.44)*pow(max(dot(reflect(rd,n),L),0.),26.)*sw*.5;}
  // its lips are thin wet skin with the light behind them, not an outline
  col+=vec3(1.,.16,.06)*exp(-pow(s.r-.07,2.)*260.)*ss(.0,.06,s.r)*(.26+.35*s.a)*(.5+gr);
  // blood is a surface of its own
  float bl=ss(.05,.30,s.b)*(1.-.5*op);if(bl>0.){vec3 R=reflect(rd,normalize(n+vec3(0,.8,0)));float sp=pow(max(dot(R,L),0.),40.),sk=pow(1.-nv,2.);col=mix(col,vec3(.30,.004,.010)*(.45+.5*back)+vec3(.9,.03,.02)*(.10+.35*sk)+vec3(1.,.66,.46)*sp*1.5,bl*.92);}
  float out_=ss(1.55,2.45,length(p.xz*vec2(1.,.92)));col=mix(col,sky*.6,out_);col+=vec3(1.,.13,.06)*ss(.55,1.,1.-nv)*ss(1.1,2.1,length(p.xz))*(1.-out_)*.35;
  return vec4(col,t);}
`,
};
