// People small enough to stand beside a paragraph, made of the same dense grains as the world. js/plays.js says who stands where; without the renderer it draws them itself, thinner.
import { HEAD } from './common.js';
import { person } from './body.js';

const V = `${HEAD}
uniform sampler2D uSkin,uTri;uniform float uKeys,uPh,uT,uMelt,uWet,uGain,uPt,uLit;uniform vec4 uAt;uniform vec2 uRes,uSpin;uniform vec3 uA,uB;out vec3 vC;
float r1(float n){uint x=uint(n);x=(x^61u)^(x>>16u);x*=9u;x^=x>>4u;x*=0x27d4eb2du;x^=x>>15u;return float(x&0xffffffu)/16777216.;}
vec3 corner(ivec3 v,vec3 b,int y){return texelFetch(uSkin,ivec2(v.x,y),0).xyz*b.x+texelFetch(uSkin,ivec2(v.y,y),0).xyz*b.y+texelFetch(uSkin,ivec2(v.z,y),0).xyz*b.z;}
void main(){float n=float(gl_VertexID)*4.;float a=r1(n+1.),b=r1(n+2.),c=r1(n+3.),h=r1(n+4.);int i=int(h*16384.);ivec3 v=ivec3(texelFetch(uTri,ivec2(i&127,i>>7),0).xyz);
  vec2 q=vec2(a,b);if(q.x+q.y>1.)q=1.-q;vec3 w=vec3(1.-q.x-q.y,q);int K=int(uKeys);float f=fract(uPh)*uKeys;int f0=int(f),f1=(f0+1)%K;f=fract(f);
  vec3 p=mix(corner(v,w,f0),corner(v,w,f1),f),N=normalize(mix(corner(v,w,f0+K),corner(v,w,f1+K),f)+1e-7);
  float cy=cos(uSpin.x),sy=sin(uSpin.x);p=vec3(p.x*cy+p.z*sy,p.y,p.z*cy-p.x*sy);N=vec3(N.x*cy+N.z*sy,N.y,N.z*cy-N.x*sy);
  float ct=cos(uSpin.y),st=sin(uSpin.y);p.xy=mat2(ct,st,-st,ct)*p.xy;N.xy=mat2(ct,st,-st,ct)*N.xy;
  // light from one side, a colder one behind, and the edge where skin turns away
  float k=1.-abs(N.z);float key=max(dot(N,normalize(vec3(-.55,.62,.56))),0.),back=max(dot(N,normalize(vec3(.8,.15,-.35))),0.);float L=.035+1.15*pow(key,1.5)*step(-.05,N.z)+.75*k*k*k+.5*back*uLit;
  {float ln=abs(fract((p.y+N.z*.06+N.x*.03+.01*sin(p.x*14.))*44.)-.5)*2.;L*=mix(.16,1.35,smoothstep(0.,.35,L*1.5+.12-ln*.75));}
  float gone=smoothstep(c*.55,c*.55+.45,uMelt);float l=fract(b*9.+uT*(.07+.1*c));float loose=step(.86,a);p+=vec3(-.16*l*l+.05*sin(l*7.+c*30.),.20*l*l,.0)*loose;L*=mix(1.,(1.-l)*1.1,loose);
  p+=gone*gone*vec3(sin(c*40.+uT+p.y*5.)*.5,.35+.4*sin(b*30.),cos(c*50.)*.3)*.9;
  vec2 s=uAt.xy+p.xy*uAt.z;                                          // in parts of the screen's height, y up
  if(s.y<uWet){float d=uWet-s.y;s.x+=sin(d*90.+uT*5.)*.006*(1.+d*20.);L*=.34;}
  gl_Position=vec4(vec2(s.x*uRes.y/uRes.x,s.y)*2.-1.,0.,1.);gl_PointSize=uPt;vC=mix(uB,uA,clamp(key*1.5+.1,0.,1.))*L*(1.-gone)*uGain;}`;
const F = `${HEAD}in vec3 vC;out vec4 o;void main(){vec2 d=gl_PointCoord-.5;o=vec4(vC*smoothstep(.5,.16,length(d)),0.);}`;
const rgb = (h) => [1, 3, 5].map((i) => (parseInt(h.slice(i, i + 2), 16) / 255) ** 2);

export function createFigures(gl, make) {
  const p = make(V, F), who = {}, empty = gl.createVertexArray();
  const get = (id) => { if (!(id in who)) { who[id] = null; person(gl, id).then((x) => { who[id] = x; }, () => {}); } return who[id]; };
  return {
    // each: {id, x, y (feet, in screen heights from the lower left), s (a metre, in screen heights), yaw, tilt, f, a, cols, melt, wet}
    draw(target, res, list, t, step) {
      if (!list?.length || !p.ready()) return;
      gl.bindFramebuffer(gl.FRAMEBUFFER, target); gl.viewport(0, 0, res[0], res[1]); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.bindVertexArray(empty);
      for (const g of list) {
        const b = get(g.id); if (!b || !(g.a > .01)) continue;
        const tall = g.s * 1.7 * res[1], n = Math.round(Math.min([9e3, 16e3, 28e3, 45e3, 70e3, 1e5, 14e4][step], tall * tall * .62));
        const pt = Math.min(3.2, Math.max(1.15, tall / 380)), gain = g.a * Math.min(1.5, tall * tall * .42 / n / (pt * pt)) * 1.05;
        if (p.use({ uSkin: b.at, uTri: b.tri, uKeys: b.k, uPh: (((g.f || 0) % 1) + 1) % 1, uT: t, uMelt: g.melt || 0, uWet: g.wet ?? -9, uGain: gain, uPt: pt, uLit: 1, uAt: [g.x, g.y, g.s, 0], uRes: res, uSpin: [g.yaw || 0, g.tilt || 0], uA: rgb(g.cols[0]), uB: rgb(g.cols[1]) })) gl.drawArrays(gl.POINTS, 0, n);
      }
      gl.disable(gl.BLEND);
    },
  };
}
