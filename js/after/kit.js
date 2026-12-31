// What the worlds of the third page share: clouds of grains taken from real things, people walking, a sky, and the way a scene keeps its state.
import { bones } from '../gl/body.js';
import { WEAR } from '../gl/mantle.js';
const sheet = (gl, n, m, f, t, d, soft) => { const x = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, x); gl.texImage2D(gl.TEXTURE_2D, 0, f, n, m, 0, gl.RGBA, t, d); for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, soft ? gl.LINEAR : gl.NEAREST); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE); return x; };
// several things in one sheet, one under the other, each with as many grains as the others: pick(which, of how many, ...)
export const clouds = (...ids) => async (gl) => {
  const all = await Promise.all(ids.map(bones)), n = 1024, r = Math.min(Math.floor(all[0].gP.length / 4 / n), Math.floor(1024 / Math.min(4, ids.length))), P = new Float32Array(n * r * ids.length * 4), N = new Int8Array(P.length);
  all.forEach((a, k) => { P.set(a.gP.subarray(0, n * r * 4), k * n * r * 4); N.set(a.gN.subarray(0, n * r * 4), k * n * r * 4); }); return { uPts: sheet(gl, n, r * ids.length, gl.RGBA32F, gl.FLOAT, P), uNor: sheet(gl, n, r * ids.length, gl.RGBA8_SNORM, gl.BYTE, N) };
};
// a picture drawn on the spot, for a shader to read
export const picture = (gl, c) => { const x = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, x); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE); return x; };
export const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k), sat = (x) => Math.min(1, Math.max(0, x)), S = (a, b, x) => { x = sat((x - a) / (b - a)); return x * x * (3 - 2 * x); };
// a camera from six numbers (where from, what at), breathing a little and leaning towards the pointer
export const eye = (c, s, sway = .06, f = 1.15) => { const dx = c[0] - c[3], dz = c[2] - c[5], a = sway * (Math.sin(s.t * .13) * .5 + s.mx), k = Math.cos(a), n = Math.sin(a); return { ro: [c[3] + dx * k + dz * n, c[1] + (.02 * Math.sin(s.t * .21) + s.my * .06) * Math.hypot(dx, dz) * .4, c[5] - dx * n + dz * k], ta: c.slice(3), f, roll: .008 * Math.sin(s.t * .1) }; };
// through a list of [when, six numbers], without a corner
export const path = (way, p) => { let i = 1; while (i < way.length - 1 && p > way[i][0]) i++; const [a, x] = way[i - 1], [b, y] = way[i]; return mix(x, y, S(a, b, p)); };
// what every world is told about itself. uPart[0]: three readings, the end. uPart[1]: how far the hand has got, how hard it is at it, how long it has been done, where in the scene. uPart[2]: the hand, how many times
const none = new Float32Array(48);
export const tell = (id) => (s) => ({ 'uPart[0]': s[id]?.part || none });
/* for grains */
export const BASE = `
uniform float uT,uP,uStir,uTall;uniform vec3 uRo,uFw,uLamp,uAim;uniform vec4 uK;uniform sampler2D uPts,uNor;uniform vec4 uPart[12];uniform sampler2D uFolk0,uTri0,uFolk1,uTri1;uniform vec2 uKeys;
float sat_(float x){return clamp(x,0.,1.);}
vec2 trn(vec2 v,float a){float c=cos(a),s=sin(a);return vec2(v.x*c-v.y*s,v.x*s+v.y*c);}
vec3 ball(vec3 h){float a=h.x*6.28318,z=h.y*2.-1.;return vec3(sqrt(1.-z*z)*vec2(cos(a),sin(a)),z);}
vec4 more4(vec2 id,float k){return vec4(h33(vec3(id*1733.,k)),h2(id*1291.+k*7.));}
${WEAR}
// a grain on one of the things in the cloud: where, which way it looks, which piece
vec4 pick(int s,int of,vec2 u,out vec3 n){ivec2 z=textureSize(uPts,0);int H=z.y/of;ivec2 i=ivec2(u*vec2(z.x,H)*.9999)+ivec2(0,s*H);vec4 a=texelFetch(uPts,i,0);n=normalize(texelFetch(uNor,i,0).xyz+1e-5);return a;}
vec3 co(sampler2D F,ivec3 v,vec3 b,int y){return texelFetch(F,ivec2(v.x,y),0).xyz*b.x+texelFetch(F,ivec2(v.y,y),0).xyz*b.y+texelFetch(F,ivec2(v.z,y),0).xyz*b.z;}
// somebody at a moment of their step, facing +x, feet at nought, about 1.8 tall; no two are built alike
vec3 body(sampler2D F,sampler2D T,float k,vec4 h,float ph,float who,out vec3 nn){int i=(int(fract(fract(h.w*571.3)+fract(h.z*317.7)+h.x)*131072.)+int(fract(h.y*913.)*32.))&131071;ivec3 v=ivec3(texelFetch(T,ivec2(i&511,i>>9),0).xyz);vec2 q=h.xy;if(q.x+q.y>1.)q=1.-q;vec3 b=vec3(1.-q.x-q.y,q);float f=min(fract(ph),.9999)*k;int f0=int(f),f1=int(mod(f+1.,k)),n=int(k);f=fract(f);nn=normalize(mix(co(F,v,b,f0+n),co(F,v,b,f1+n),f)+1e-7);vec3 p=mix(co(F,v,b,f0),co(F,v,b,f1),f);tuft(F,v,b,h,who,p,nn);wear(F,f0+n,f1+n,f,h,co(F,v,b,0),who,p,nn);
  float a=h1(who*7.1+2.),c=h1(who*4.3+8.),kid=step(.86,h1(who*9.7+1.));p*=vec3(.90+.32*a,.86+.24*c,.88+.40*a)*mix(1.,.62,kid);p.x+=(.16*c-.05)*max(p.y-.9,0.)*.8;return p;}
// bent over from the hips
void bow(inout vec3 p,inout vec3 n,float a){if(p.y<.95)return;float b=-a*smoothstep(.90,1.12,p.y);vec2 c=vec2(0.,.95);p.xy=c+trn(p.xy-c,b);n.xy=trn(n.xy,b);}
// only the head and the neck
void nod(inout vec3 p,inout vec3 n,float a){float b=-a*smoothstep(1.38,1.50,p.y);vec2 c=vec2(-.02,1.42);p.xy=c+trn(p.xy-c,b);n.xy=trn(n.xy,b);}
// the light along an edge, and the light on a face
vec2 lit2(vec3 p,vec3 n,vec3 l){vec3 v=normalize(uRo-p);float nv=abs(dot(n,v)),d=dot(n,l);return vec2(.08+.55*sat_(d)+.16*sat_(n.y),pow(1.-nv,2.2)*sat_(d*.7+.5));}
`;
/* for worlds */
export const AIR = `uniform vec4 uPart[12];
#define SKYSTAR(rd,k) stars(rd,k)
float stars(vec3 rd,float k){vec2 a=vec2(atan(rd.x,rd.z)*k,asin(clamp(rd.y,-1.,1.))*k),i=floor(a),f=fract(a)-.5-.6*(vec2(h2(i),h2(i+9.))-.5);float r=h2(i+17.);return step(.76,r)*exp(-dot(f,f)*mix(620.,130.,step(.985,r)))*(.2+3.*pow(h2(i+5.),6.));}
vec2 wall(vec3 ro,vec3 rd,float z){float t=(z-ro.z)/rd.z;return ro.xy+rd.xy*t;}
float cap2(vec2 q,vec2 a,vec2 b,float r){vec2 d=b-a,e=q-a;return length(e-d*sat(dot(e,d)/dot(d,d)))-r;}
`;
/* for worlds with a real thing in them (js/gl/solid.js draws its skin first) */
export const SKIN = `uniform sampler2D uSkinA,uSkinB;
struct Skin{float t,on,ao;int who,part;vec3 n,q;};
// what is at this point of the picture. on: how much of the point it covers, so that edges aren't cut with scissors
Skin skin(){ivec2 i=ivec2(gl_FragCoord.xy),z=textureSize(uSkinA,0)-1;vec4 a=texelFetch(uSkinA,i,0);float n=a.w>0.?2.:0.;ivec2 at=i;for(int k=0;k<4;k++){ivec2 j=clamp(i+ivec2(k==0?1:k==1?-1:0,k==2?1:k==3?-1:0),ivec2(0),z);vec4 b=texelFetch(uSkinA,j,0);if(b.w>0.){n+=1.;if(a.w<=0.){a=b;at=j;}}}
  Skin s;s.t=a.w;s.on=smoothstep(.05,.8,n/6.);s.n=normalize(a.xyz+1e-6);vec4 b=texelFetch(uSkinB,at,0);s.q=b.xyz;int k=int(b.w);s.who=k/32;s.part=k%32;s.ao=fract(b.w)/.9;return s;}
// light cut into a thing: lines where it falls, a film of colour where it doesn't, a hair of it along the edge, and all of it grains
vec3 carve(Skin s,vec3 rd,vec3 L,vec3 key,vec3 film,float fine){float d=max(dot(s.n,L),0.),sh=ss(.10,.80,s.ao),ri=pow(1.-abs(dot(s.n,rd)),2.6),sp=pow(max(dot(reflect(rd,s.n),L),0.),22.);d=mix(d,d*d,.7);
  float lum=(d*1.25+.05)*mix(sh,sh*sh,.6)+sp*.45*sh,ln=abs(fract((s.q.y*.92+s.q.z*.24+.012*sin(s.q.x*9.))*fine)-.5)*2.,cut=ss(0.,.32,lum*1.25+.10-ln*.55),g=h3(floor(s.q*fine*5.)+.5);
  return (mix(film,key,ss(.08,.62,lum))*pow(lum,1.45)*1.7*mix(.28,1.,cut)+film*(ri*.95+.045))*mix(.35,1.,sh)*(.55+.75*g);}
`;
