// Shared by every shader that draws a world: camera, noise, and the few shapes they all lean on.
// Pictures keep how far each ray travelled in their alpha channel, so glass, dust and hands can stand inside them.
export const HEAD = `#version 300 es
precision highp float;precision highp int;precision highp sampler2D;
// written out, because the built-in one is undefined when its edges run downward
float sst(float a,float b,float x){float t=clamp((x-a)/(b-a),0.,1.);return t*t*(3.-2.*t);}
vec3 sst(vec3 a,vec3 b,vec3 x){vec3 t=clamp((x-a)/(b-a),0.,1.);return t*t*(3.-2.*t);}vec2 sst(vec2 a,vec2 b,vec2 x){vec2 t=clamp((x-a)/(b-a),0.,1.);return t*t*(3.-2.*t);}
#define smoothstep sst
`;
export const QUAD = `#version 300 es
in vec2 p;out vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}`;

export const NOISE = `
uniform sampler2D uNoise;
float h1(float n){return fract(sin(n)*43758.5453);}
float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float h3(vec3 q){q=fract(q*.1031);q+=dot(q,q.zyx+31.32);return fract((q.x+q.y)*q.z);}
vec3 h33(vec3 q){q=fract(q*vec3(.1031,.1030,.0973));q+=dot(q,q.yxz+33.33);return fract((q.xxy+q.yxx)*q.zyx);}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
  vec2 r=textureLod(uNoise,(i.xy+vec2(37.,17.)*i.z+f.xy+.5)/256.,0.).rg;return mix(r.x,r.y,f.z);}
float n2(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return textureLod(uNoise,(i+f+.5)/256.,0.).r;}
float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n3(p);p=p*2.03+7.1;a*=.5;}return s;}
float fbm2(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n2(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.7;a*=.5;}return s;}
`;

export const WORLD = `${NOISE}
uniform vec2 uRes,uM;uniform float uT,uP,uF,uQ,uLoop;uniform vec3 uRo,uSun;uniform vec2 uHand;uniform mat3 uCam;uniform vec4 uK,uWho;
out vec4 o;
#define PI 3.14159265
#define sat(x) clamp(x,0.,1.)
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
#define ss sst
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float smax(float a,float b,float k){return -smin(-a,-b,k);}
float box(vec3 p,vec3 b){vec3 q=abs(p)-b;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.);}
float box2(vec2 p,vec2 b){vec2 q=abs(p)-b;return length(max(q,0.))+min(max(q.x,q.y),0.);}
float seg(vec3 p,vec3 a,vec3 b,float r){vec3 q=p-a,d=b-a;return length(q-d*sat(dot(q,d)/dot(d,d)))-r;}
float dither(){return fract(52.9829189*fract(dot(gl_FragCoord.xy+fract(uT)*61.,vec2(.06711056,.00583715))));}
// one light on one surface: rough or polished, dielectric or metal
vec3 lit(vec3 n,vec3 v,vec3 l,vec3 al,vec3 f0,float ru){vec3 h=normalize(v+l);float nl=sat(dot(n,l)),nv=abs(dot(n,v))+.001,nh=sat(dot(n,h)),a=ru*ru,a2=a*a;
  float d=a2/(PI*pow(nh*nh*(a2-1.)+1.,2.)+1e-5),k=(ru+1.)*(ru+1.)*.125,g=1./((nl*(1.-k)+k)*(nv*(1.-k)+k)*4.);vec3 f=f0+(1.-f0)*pow(1.-sat(dot(v,h)),5.);
  return (al*(1.-f)/PI*2.6+min(f*d*g,vec3(24.)))*nl;}
vec3 fres(vec3 f0,float c,float ru){return f0+(max(vec3(1.-ru),f0)-f0)*pow(1.-sat(c),5.);}
// small roughness of a material, added to a normal
vec3 grit(vec3 p,vec3 n,float s,float k){vec3 q=p*s;float a=n3(q);vec3 g=vec3(n3(q+vec3(.12,0,0)),n3(q+vec3(0,.12,0)),n3(q+vec3(0,0,.12)))-a;return normalize(n-(g-n*dot(g,n))*k*8.);}
// colours of old glass; a thread of light; and the forms people everywhere report with their eyes shut: lattice, web, tunnel and spiral, one field sliding between them
vec3 hue(float x){x=fract(x)*5.;vec3 a=vec3(.04,.10,1.),b=vec3(.42,.03,.95),c=vec3(1.,.03,.30),d=vec3(1.,.36,.05),e=vec3(.02,.62,.70);
  float f=ss(0.,1.,fract(x));return x<1.?mix(a,b,f):x<2.?mix(b,c,f):x<3.?mix(c,d,f):x<4.?mix(d,e,f):mix(e,a,f);}
float thr(float d,float w){d/=w;return 1./(1.+d*d);}
vec3 klu(vec2 q,float m){float r=length(q)+1e-3,a=atan(q.y,q.x);vec2 l=vec2(log(r)*2.6-uT*.45,a*2.5464);float w=uT*.05;l=mat2(cos(w*.0+.6*m),sin(.6*m),-sin(.6*m),cos(.6*m))*l;
  l+=.35*vec2(sin(l.y*1.5+uT*.5),sin(l.x*1.3-uT*.4))*m;vec3 c=vec3(0);float s=1.;
  for(int i=0;i<4;i++){l=abs(fract(l*.5+.25)*2.-1.)*1.35-.12;float f=float(i);l=l*rot(.55+.22*sin(uT*.09+f));float d=min(abs(l.x-l.y),abs(length(l)-.62))/s;float g=.030/(d+.030);c+=hue(f*.23+r*.16-uT*.05)*g*g*g*(1.2-.2*f);s*=1.6;l*=1.55;}
  return c;}
vec4 scene(vec3 ro,vec3 rd,vec2 uv);uniform vec4 uJ;
void main(){vec2 uv=(gl_FragCoord.xy-.5*uRes)/min(uRes.x,uRes.y);
  uv=vec2(uv.x*(1.+uJ.x)-uv.y*uJ.y,uv.x*uJ.y+uv.y*(1.+uJ.x))+uJ.zw;o=scene(uRo,uCam*normalize(vec3(uv,uF)),uv);
  if(!(o.r<1e4&&o.g<1e4&&o.b<1e4&&o.r>-1.))o.rgb=vec3(0);o.rgb=clamp(o.rgb,0.,40.);}
`;
// surface direction from any distance function called map()
export const NORMAL = `vec3 nor(vec3 p,float e){vec2 k=vec2(1,-1);return normalize(k.xyy*map(p+k.xyy*e)+k.yyx*map(p+k.yyx*e)+k.yxy*map(p+k.yxy*e)+k.xxx*map(p+k.xxx*e));}
float ao(vec3 p,vec3 n){float s=0.,w=1.;for(int i=1;i<5;i++){float h=.09*float(i*i);s+=(h-map(p+n*h))*w;w*=.55;}return clamp(1.-s*.9,0.,1.);}
`;
