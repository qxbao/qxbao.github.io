// The scratch from below, a few days on. Cells at its edges have let go of their neighbours and crawl into the gap, and stop when they touch somebody. How wide it still is, place by place, is in uGap (js/life/climb.js).
import { S } from '../body.js';
import { stroll } from '../around.js';
const open_ = new Float32Array(64).fill(1);
export default {
  id: 'mend', quiet: 1,
  cam(p, s) { return stroll(this.from(p, s), p, [[0.05, 1, 0, 0], [.29, 0.45, 2.0, 0.3], [.45, 1, 0, 0], [.63, 1, 0, 0], [.80, 1.0, -2.4, -1.6]], s); },
  from(p, s) { const d = (s.tall ? 9.2 : 7.0) + 3 * (1 - S(0, .2, p)) + 5 * S(.86, 1, p), x = s.tall ? 0 : -.35; return { ro: [x + s.mx * .5, -2.6 + s.my * .4, -d], ta: [x, s.tall ? -1.5 : -.55, 0], f: 1.0, roll: -.30 + .02 * Math.sin(s.t * .09) }; },
  look: (p, s) => ({ bloom: 1.15, echo: .18, expo: 1.08, warm: 0, vig: .5 }),
  knobs: (p, s) => [s.mend?.done || 0, s.mend?.at?.[0] ?? 99, s.mend?.at?.[1] ?? 99, 0],
  more: (s) => ({ 'uGap[0]': s.mend?.gap || open_ }),
  dust: { a: 56, n: .8, size: 1.3, gain: .85, firm: 1 },
  frag: `
uniform vec4 uGap[16];
float ga(int i){i=clamp(i,0,63);return uGap[i>>2][i&3];}
float gap(float x){float u=clamp((x/9.+.5)*63.,0.,62.999);int i=int(u);float f=fract(u);f=f*f*(3.-2.*f);return mix(ga(i),ga(i+1),f)*(1.05+.35*sin(x*1.3+1.)+.22*sin(x*3.1))*ss(4.6,3.2,abs(x));}
vec4 scene(vec3 ro,vec3 rd,vec2 uv){float t=-ro.z/rd.z;if(t<0.)return vec4(0.,0.,0.,60.);vec2 P=(ro+rd*t).xy;float mid=.22*sin(P.x*.9)+.10*sin(P.x*2.3+1.),y=P.y-mid,w=gap(P.x),wob=.10*(n2(P*2.7)-.5)+.05*(n2(P*8.)-.5),d=abs(y)-w*.62-wob*ss(.02,.25,w);vec3 col=vec3(0);
  // the sheet of cells has been pulled apart: what is near the edge is stretched towards it
  vec2 q=vec2(P.x,sign(y)*(abs(y)-w*.62*exp(-max(d,0.)*.9)))*2.15;float pull=w*exp(-max(d,0.)*1.6);q.y*=1.-.40*pull;q+=.10*sin(q.yx*2.3+uT*.18);
  vec2 g=floor(q),f=fract(q);float m=9.,b=9.;vec2 n_=vec2(0),at=vec2(0);for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 n=vec2(i,j),h=vec2(h2(g+n),h2(g+n+17.3))*.62+.19+.06*sin(uT*.5+40.*vec2(h2(g+n+3.),h2(g+n+5.))),r=n+h-f;float l=dot(r,r);if(l<m){b=m;m=l;n_=n;at=r;}else if(l<b)b=l;}
  float e=(sqrt(b)-sqrt(m))*.5,id=h2(g+n_+1.),in_=ss(-.02,.05,d),near_=exp(-max(d,0.)*1.5)*ss(.02,.3,w);
  vec3 wall=mix(vec3(.04,.78,.66),vec3(.16,.42,1.),id),core=mix(vec3(.40,.16,1.),vec3(.90,.20,.72),h2(g+n_+9.));float fi=n2(vec2(dot(at,vec2(.7,.7))*30.,dot(at,vec2(-.7,.7))*5.)+id*30.);
  vec3 c=wall*(thr(e,.022)*.55+.035+.24*fi*fi*ss(.0,.25,e));float nu=length(at*vec2(1.,1.25+.5*pull));c+=core*(ss(.215,.17,nu)*(.16+.55*pow(n2(at*26.+id*50.),2.))+thr(abs(nu-.20),.012)*.5);c=mix(c,c*.55+vec3(1.,.36,.10)*(.10*fi+.45*thr(e,.03)),near_*.8);col+=c*in_;
  // feet put out over the edge
  float fan=n2(vec2(P.x*13.,sign(y)*3.+uT*.25))*.55+n2(vec2(P.x*31.,sign(y)*7.-uT*.3))*.3,reach=-(.06+.26*fan)*ss(.0,.25,w);float ruf=ss(reach-.02,reach+.05,d)*(1.-in_);col+=vec3(1.,.52,.18)*ruf*(.16+.9*pow(n2(vec2(P.x*42.,d*6.)),2.))+vec3(1.,.72,.40)*thr(d-reach,.014)*.9*ss(.02,.15,w);
  // in the gap: threads of the clot, and red cells that got stuck in them
  float hole=ss(.0,-.16,d)*ss(.0,.2,w);if(hole>0.){for(int i=0;i<4;i++){float a=float(i)*.9+.4;vec2 r=rot(a)*P*1.35+float(i)*7.;r.y+=.35*sin(r.x*1.3+float(i));float l=abs(fract(r.y)-.5)-.0;l=.5-l;col+=vec3(.95,.22,.10)*thr(.5-abs(fract(r.y+.5)-.5)-.0,.015)*0.+vec3(.85,.20,.10)*thr(abs(fract(r.y)-.5),.010+.006*h2(floor(r)))*.36*hole;}
    vec2 u=P*2.2+3.,i=floor(u),k=fract(u)-.5-.25*(vec2(h2(i),h2(i+4.))-.5);float r=length(k*vec2(1.,1.+.5*h2(i+8.)));if(h2(i+2.)<.45)col+=vec3(1.,.07,.04)*(ss(.30,.24,r)*(.10+.30*ss(.05,.22,r))+thr(abs(r-.27),.012)*.35)*hole;col+=vec3(.30,.02,.03)*hole*.25*n2(P*3.);}
  vec2 hv=P-uK.yz;col+=vec3(1.,.60,.28)*exp(-dot(hv,hv)*2.6)*.16;
  col+=vec3(1.,.62,.35)*exp(-abs(y)*7.)*uK.x*.35*ss(4.6,2.5,abs(P.x));vec2 v_=smoothstep(vec2(9.,6.5),vec2(6.,4.2),abs(P));return vec4(col*v_.x*v_.y,t);}
`,
};
