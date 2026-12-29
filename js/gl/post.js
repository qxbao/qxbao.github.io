// What happens to a picture after the world has been drawn: the change of scene, the paint, the lens, the echo, the crack.
import { HEAD, NOISE } from './common.js';
const F = `${HEAD}in vec2 v;out vec4 o;`;

/* The way from one age to the next is a migraine aura: a jagged arc that starts small off-centre and grows until it has swept
   the whole field, with the old world outside and the new one inside. It drifts slowly and never flickers. */
export const AURA = `${F}${NOISE}
uniform sampler2D uA,uB;uniform vec2 uRes;uniform float uX,uT;
void main(){vec2 s=uRes/min(uRes.x,uRes.y),q=(v-vec2(.56,.47))*s;float a=atan(q.y,q.x),r=length(q);
  float R=mix(-.22,1.75,uX);R+=.05*sin(a*3.+uT*.4)+.10*(n2(q/(r+1e-3)*2.2+20.+uT*.1)-.5);
  float w=.05+.13*uX;float d=(r-R)/w;float zz=abs(fract(a*9./PI_+uT*.05)-.5)*2.;
  float band=smoothstep(1.35,.15,abs(d+(zz-.5)*.7));vec2 dir=q/(r+1e-3);
  vec2 k=dir*band*.075/s;float in_=smoothstep(.35,-.35,d+(zz-.5)*.9);
  vec3 A=vec3(texture(uA,v+k*1.0).r,texture(uA,v+k*1.35).g,texture(uA,v+k*1.7).b),B=vec3(texture(uB,v-k*.6).r,texture(uB,v-k*.85).g,texture(uB,v-k*1.1).b);
  vec3 c=mix(A,B,in_);float L=fract((d+zz*.85)*1.6);float tooth=smoothstep(.0,.10,L)*smoothstep(.34,.20,L);
  vec3 hue=mix(vec3(.95,.97,1.),.5+.5*cos(vec3(0.,2.1,4.2)+L*9.+a),.5);c=c*(1.-band*.5)+hue*tooth*band*1.25;
  o=vec4(c,mix(texture(uA,v).a,texture(uB,v).a,in_));}`.replace('PI_', '3.14159');

export const DOWN = `${F}uniform sampler2D uS;uniform vec2 uPx;uniform float uCut;
void main(){vec3 c=texture(uS,v).rgb*.25;vec2 e=uPx;
  c+=(texture(uS,v+e*vec2(1,1)).rgb+texture(uS,v+e*vec2(-1,1)).rgb+texture(uS,v+e*vec2(1,-1)).rgb+texture(uS,v-e).rgb)*.125;
  c+=(texture(uS,v+e*vec2(1.8,0)).rgb+texture(uS,v-e*vec2(1.8,0)).rgb+texture(uS,v+e*vec2(0,1.8)).rgb+texture(uS,v-e*vec2(0,1.8)).rgb)*.0625;
  if(uCut>0.){float l=max(c.r,max(c.g,c.b));c=min(c,vec3(8.))*smoothstep(uCut*.6,uCut*1.7,l);}o=vec4(c,1.);}`;
export const UP = `${F}uniform sampler2D uS;uniform vec2 uPx;uniform float uAmt;
void main(){vec3 c=vec3(0);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++)c+=texture(uS,v+vec2(x,y)*uPx*1.2).rgb*float((2-abs(x))*(2-abs(y)));o=vec4(c/16.*uAmt,1.);}`;
const CALM = `uniform vec4 uCalm[4],uHush;
// where there are words the world lowers its voice: a soft, uneven clearing, never a box
float calm(vec2 a){float q=0.,n=(n2(v*a*2.6+uT*.05)-.5)*.16+(n2(v*a*7.-uT*.04)-.5)*.05;for(int i=0;i<4;i++){if(uHush[i]<.01)continue;vec2 d=max(uCalm[i].xy-v,v-uCalm[i].zw)*a;float e=length(max(d,0.))+min(max(d.x,d.y),0.);q=max(q,uHush[i]*smoothstep(.17,-.03,e+n));}return q;}
`;
export const COMPOSE = `${F}${NOISE}
uniform sampler2D uS,uDust,uBloom,uPrev,uSmear;uniform vec2 uRes,uLens;uniform float uGlow,uEcho,uExpo,uWarm,uVel,uT,uFlash,uPull,uTrip;
${CALM}vec3 pic(vec2 q){return min(textureLod(uS,q,0.).rgb,vec3(12.));}
void main(){
  vec2 asp=uRes/min(uRes.x,uRes.y),px=1./uRes;vec2 sm=texture(uSmear,v).xy;vec2 uv=v-sm;vec2 c0=uv-.5;
  uv-=c0*uPull*exp(-dot(c0*asp,c0*asp)*2.);
  // walls that breathe: slow swells that crawl outward in the shapes every visual cortex draws by itself
  if(uTrip>.001){vec2 q=c0*asp;float r_=length(q)+1e-4,a_=atan(q.y,q.x);float lr=log(r_);
    vec2 sw=vec2(sin(lr*9.-uT*.9+a_*3.),sin(a_*8.+lr*6.+uT*.6));vec2 cu=vec2(n2(q*3.+uT*.11)-.5,n2(q*3.+9.-uT*.09)-.5);
    uv+=(q/r_*sw.x*.0075+vec2(-q.y,q.x)/r_*sw.y*.0055+cu*.020)*uTrip*smoothstep(.02,.35,r_);}
  // a real aperture: what is far from the focus opens into discs, and sharp things never bleed into soft ones
  vec4 mid_=textureLod(uS,uv,0.);vec3 c=min(mid_.rgb,vec3(14.));vec2 off=vec2(0);
  if(uLens.y>.001){float co=min(abs(1./max(mid_.a,.2)-1./uLens.x)*uLens.y,.016);float R=max(co,.0035),ws=1.;float a0=6.283*h2(gl_FragCoord.xy);
    for(int i=1;i<22;i++){float f=sqrt(float(i)/22.),an=float(i)*2.39996+a0*.15;vec2 q=vec2(cos(an),sin(an))*f*R;vec4 k=textureLod(uS,uv+q/asp,0.);
      float kc=min(abs(1./max(k.a,.2)-1./uLens.x)*uLens.y,.016);if(k.a>mid_.a)kc=min(kc,co);float w=smoothstep(f*R-.0012,f*R+.0004,kc);vec3 kk=min(k.rgb,vec3(14.));w*=1.+.25*dot(kk,vec3(.33));c+=kk*w;ws+=w;}c/=ws;}
  // speed and the edge of the eye pull colours apart
  float ab=(.0012+.010*uVel)*dot(c0*asp,c0*asp)*2.;c.r=mix(c.r,pic(uv+off+c0*ab*2.).r,.6);c.b=mix(c.b,pic(uv+off-c0*ab*2.).b,.6);
  vec3 glo=texture(uBloom,uv).rgb;c+=texture(uDust,uv).rgb;float hu=calm(asp);c=mix(c,min(glo,vec3(1.))*.020+min(c,vec3(1.))*.030,hu);c+=glo*uGlow*(1.-.93*hu);
  c*=uExpo;c=mix(c,vec3(1.35,1.28,1.18),uFlash);
  c=max(c,0.);vec3 t=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);c=t;c=mix(c,c*c*(3.-2.*c),.22);c*=mix(vec3(1),vec3(1.06,1.,.90),uWarm);
  // what you just saw has not quite left
  vec2 p=v-.5;float an=.0035+uTrip*.006*sin(uT*.13);p=mat2(cos(an),sin(an),-sin(an),cos(an))*p*(.9865-.006*uTrip);p+=uTrip*.0016*vec2(sin(p.y*22.+uT*.7),cos(p.x*22.-uT*.6));vec3 pr=texture(uPrev,p+.5).rgb;
  {float ha=.03+.075*uTrip,ca=cos(ha),sa=sin(ha);vec3 ax=vec3(.57735);pr=pr*ca+cross(ax,pr)*sa+ax*dot(ax,pr)*(1.-ca);float g=min(pr.r,min(pr.g,pr.b));pr=max(pr-g*(.02+.05*uTrip),0.)*(1.-.5*hu);}
  c=mix(c,max(c,pr*.972),uEcho);
  o=vec4(clamp(c,0.,1.),1.);}`;

export const SCREEN = `${F}${NOISE}
uniform sampler2D uS,uMem;uniform vec2 uRes,uSrc;uniform float uT,uCrack,uGrain,uVig,uMemN;
${CALM}vec3 at(vec2 q){vec2 px=1./uSrc;vec3 c=texture(uS,q).rgb;vec3 b=(texture(uS,q+vec2(px.x,0)).rgb+texture(uS,q-vec2(px.x,0)).rgb+texture(uS,q+vec2(0,px.y)).rgb+texture(uS,q-vec2(0,px.y)).rgb)*.25;return clamp(c+(c-b)*.35,0.,1.);}
void main(){vec2 asp=uRes/min(uRes.x,uRes.y);vec3 c;
  if(uCrack>.001){ // the page itself: panes that remember other scenes
    vec2 q=(v-vec2(.56,.55))*asp;float r=length(q),a=atan(q.y,q.x);vec2 g=vec2(a*1.75,log(r+.05)*2.3);vec2 i=floor(g),f=fract(g);float A=9.,B=9.;vec2 id=vec2(0),m=vec2(0);
    for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 n=vec2(x,y);vec2 k=i+n;k.x=mod(k.x+5.5,11.);vec2 h=vec2(h2(k+3.),h2(k+41.))*.8+.1;vec2 d=n+h-f;float l=dot(d,d);if(l<A){B=A;A=l;id=k;m=d;}else if(l<B)B=l;}
    float e=sqrt(B)-sqrt(A);float h=h2(id+7.),on=smoothstep(h*.7,h*.7+.25,uCrack);vec2 sl=(vec2(h2(id+11.),h2(id+13.))-.5)*on;float tu=(h2(id+17.)-.5)*.5*on;
    vec2 u=v+sl*.16;u=(u-.5)*asp;u=mat2(cos(tu),sin(tu),-sin(tu),cos(tu))*u*(1.-.2*on*h)/asp+.5;c=at(clamp(u,.002,.998));
    float pick=h2(id+floor(uT*.12+h*5.)+23.);if(pick<.62*uCrack&&uMemN>0.){float k=floor(h2(id+29.)*uMemN);vec2 t=vec2(mod(k,4.),floor(k/4.));vec2 z=clamp(fract(u),.004,.996);c=mix(c,texture(uMem,(t+z)/vec2(4.,3.)).rgb,on);}
    float ln=smoothstep(.055,.0,e)*smoothstep(.0,.2,uCrack-h*.2);c=mix(c,vec3(.0),ln*.75);c+=vec3(.75,.9,1.)*smoothstep(.085,.05,e)*smoothstep(.03,.05,e)*uCrack*.55;c*=1.+dot(m,vec2(.35,.5))*on*.55;c*=1.-.88*calm(asp);
  }else c=at(v);
  float n=h2(gl_FragCoord.xy+fract(uT)*437.)-.5;c+=n*uGrain*(.35+.65*sqrt(max(c.g,0.)));
  vec2 d=(v-.5)*asp;c*=1.-uVig*smoothstep(.35,1.2,length(d));o=vec4(c,1.);}`;

/* wet paint: a small sheet of moving fluid that carries the picture with it */
export const FADV = `${F}uniform sampler2D uV,uS;uniform float uDt,uFade;uniform vec2 uRatio;void main(){vec2 q=v-texture(uV,v).xy*uDt*uRatio;o=texture(uS,q)*uFade;}`;
export const FSPLAT = `${F}uniform sampler2D uS;uniform vec2 uAt,uBy;uniform float uR,uAsp;void main(){vec2 d=v-uAt;d.x*=uAsp;o=vec4(texture(uS,v).xy+uBy*exp(-dot(d,d)/uR),0.,1.);}`;
export const FDIV = `${F}uniform sampler2D uV;uniform vec2 uPx;void main(){o=vec4(.5*(texture(uV,v+vec2(uPx.x,0)).x-texture(uV,v-vec2(uPx.x,0)).x+texture(uV,v+vec2(0,uPx.y)).y-texture(uV,v-vec2(0,uPx.y)).y),0,0,1);}`;
export const FJAC = `${F}uniform sampler2D uP_,uD;uniform vec2 uPx;void main(){o=vec4((texture(uP_,v+vec2(uPx.x,0)).x+texture(uP_,v-vec2(uPx.x,0)).x+texture(uP_,v+vec2(0,uPx.y)).x+texture(uP_,v-vec2(0,uPx.y)).x-texture(uD,v).x)*.25,0,0,1);}`;
export const FGRAD = `${F}uniform sampler2D uP_,uV;uniform vec2 uPx;void main(){vec2 g=.5*vec2(texture(uP_,v+vec2(uPx.x,0)).x-texture(uP_,v-vec2(uPx.x,0)).x,texture(uP_,v+vec2(0,uPx.y)).x-texture(uP_,v-vec2(0,uPx.y)).x);o=vec4(texture(uV,v).xy-g,0,1);}`;
export const FSMEAR = `${F}uniform sampler2D uS,uV;uniform float uDt,uFade;uniform vec2 uRatio;void main(){vec2 w=texture(uV,v).xy*uDt*uRatio;vec2 s=texture(uS,v-w).xy+w;float l=length(s);o=vec4(s*uFade*min(1.,.09/(l+1e-5)),0,1);}`;
export const COPY = `${F}uniform sampler2D uS;void main(){o=texture(uS,v);}`;
