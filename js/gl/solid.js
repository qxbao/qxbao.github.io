// The skins of real things, drawn into two unseen sheets: which way the skin looks and how far off it is, and where on the thing one is.
// A world reads them and decides for itself what light does there. So an edge is exactly where the thing ends, at any size.
import { HEAD } from './common.js';
import { bones, corners } from './body.js';
const PUT = `uniform mat3 uCam,uTurn;uniform vec3 uRo,uAt;uniform float uF,uBig,uWho;uniform vec2 uRes;uniform int uOnly;out vec3 vN,vL,vW;out float vA;flat out float vK;
void lay(vec3 p,vec3 n,float k,float a){vec3 w=uTurn*p*uBig+uAt,e=(w-uRo)*uCam;vN=uTurn*n;vL=p;vW=w-uRo;vA=a;vK=k+uWho*32.;gl_Position=vec4(e.xy*uF*2.*min(uRes.x,uRes.y)/uRes,1.0005*e.z-.1,e.z);if(((uOnly>>int(k+.5))&1)==0)gl_Position=vec4(9.,9.,9.,1.);}`;
const THING = `${HEAD}layout(location=1) in vec4 aP;layout(location=2) in vec4 aN;uniform vec4 uPull[4];${PUT}
void main(){int k=int(aP.w+.5);lay(aP.xyz+vec3(0.,0.,k<16?uPull[k>>2][k&3]:0.),aN.xyz,aP.w,aN.w);}`;
// somebody, in the middle of a step
const FOLK = `${HEAD}uniform highp sampler2D uFolk;uniform float uStep,uKeys;uniform vec3 uBuild;${PUT}
void main(){int n=int(uKeys),i=gl_VertexID;float f=fract(uStep)*uKeys;int a=int(f)%n,b=(a+1)%n;f=fract(f);vec3 p=mix(texelFetch(uFolk,ivec2(i,a),0).xyz,texelFetch(uFolk,ivec2(i,b),0).xyz,f),q=normalize(mix(texelFetch(uFolk,ivec2(i,a+n),0).xyz,texelFetch(uFolk,ivec2(i,b+n),0).xyz,f)+1e-7);
  float h=-uBuild.y*smoothstep(1.38,1.50,p.y),l=-uBuild.z*smoothstep(.90,1.12,p.y);vec2 c=vec2(-.02,1.42);mat2 m=mat2(cos(h),sin(h),-sin(h),cos(h));p.xy=c+m*(p.xy-c);q.xy=m*q.xy;c=vec2(0.,.95);m=mat2(cos(l),sin(l),-sin(l),cos(l));if(p.y>.9){p.xy=c+m*(p.xy-c);q.xy=m*q.xy;}p.xz*=uBuild.x;lay(p,q,0.,1.);vL=texelFetch(uFolk,ivec2(i,0),0).xyz;}`;
const SKIN = `${HEAD}in vec3 vN,vL,vW;in float vA;flat in float vK;uniform vec2 uDry;layout(location=0) out vec4 a;layout(location=1) out vec4 b;
void main(){if(uDry.x*(vW.y+uDry.y)<0.)discard;vec3 n=normalize(vN);if(dot(n,vW)>0.&&!gl_FrontFacing)n=-n;a=vec4(n,length(vW));b=vec4(vL,vK+clamp(vA,0.,1.)*.9);}`;

/* turned first on itself, then round, then up: the three angles the grains use too */
const turned = ([y = 0, x = 0, z = 0] = []) => {
  const [cy, sy, cx, sx, cz, sz] = [y, x, z].flatMap((a) => [Math.cos(a), Math.sin(a)]), out = [];
  for (const v of [[1, 0, 0], [0, 1, 0], [0, 0, 1]]) { let [a, b, c] = v; [a, b] = [a * cz - b * sz, a * sz + b * cz]; [a, c] = [a * cy - c * sy, a * sy + c * cy]; [b, c] = [b * cx - c * sx, b * sx + c * cx]; out.push(a, b, c); } return out;
};
const STILL = new Float32Array(16);
export function createSolids(gl, make) {
  const have = new Map(); let thing, folk, T = null;
  const buf = (kind, x) => { const b = gl.createBuffer(); gl.bindBuffer(kind, b); gl.bufferData(kind, x, gl.STATIC_DRAW); return b; };
  async function open(id) {
    const e = { ok: false }, v = id[0] === '@' ? await corners(id.slice(1)) : await bones(id); e.vao = gl.createVertexArray(); gl.bindVertexArray(e.vao);
    if (id[0] === '@') { folk ||= make(FOLK, SKIN); const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, v.n, v.k * 2, 0, gl.RGBA, gl.FLOAT, v.P); for (const q of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, q, gl.NEAREST); buf(gl.ELEMENT_ARRAY_BUFFER, v.I); e.n = v.I.length; e.at = t; e.k = v.k; }
    else { thing ||= make(THING, SKIN); buf(gl.ARRAY_BUFFER, v.P); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 0, 0); buf(gl.ARRAY_BUFFER, v.N); gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 4, gl.BYTE, true, 0, 0); buf(gl.ELEMENT_ARRAY_BUFFER, v.T); e.n = v.T.length; }
    gl.bindVertexArray(null); e.ok = true; return e;
  }
  const load = (id) => { if (!have.has(id)) { const e = { x: null }; e.done = open(id).then((x) => { e.x = x; }, (er) => console.warn(id, er)); have.set(id, e); } return have.get(id).done; };
  function sheets(W, H) {
    if (T && T.W === W && T.H === H) return T; if (T) { gl.deleteTexture(T.a); gl.deleteTexture(T.b); gl.deleteRenderbuffer(T.d); gl.deleteFramebuffer(T.f); }
    const t = (f) => { const x = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, x); gl.texStorage2D(gl.TEXTURE_2D, 1, f, W, H); for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.NEAREST); return x; };
    T = { W, H, a: t(gl.RGBA16F), b: t(gl.RGBA32F), d: gl.createRenderbuffer(), f: gl.createFramebuffer() }; gl.bindFramebuffer(gl.FRAMEBUFFER, T.f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, T.a, 0); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT1, gl.TEXTURE_2D, T.b, 0);
    gl.bindRenderbuffer(gl.RENDERBUFFER, T.d); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, W, H); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, T.d); gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]); return T;
  }
  return {
    load,
    // list: { of, at, big, turn: [round, up, lean], who, only: which parts, as bits, pull: how far each part is drawn out, dry: 1 or -1, to keep only what is above the water, or under it } and for people also { step, wide, nod, bow }
    draw([W, H], list, L) {
      const t = sheets(W, H), zero = new Float32Array(4); gl.bindFramebuffer(gl.FRAMEBUFFER, t.f); gl.viewport(0, 0, W, H); gl.disable(gl.BLEND); gl.clearBufferfv(gl.COLOR, 0, zero); gl.clearBufferfv(gl.COLOR, 1, zero); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.clear(gl.DEPTH_BUFFER_BIT);
      for (const o of list) {
        const e = have.get(o.of)?.x, p = o.of[0] === '@' ? folk : thing; if (!e || !p.ready()) continue;
        if (p.use({ uCam: L.m, uRo: L.ro, uF: L.f, uRes: [W, H], uTurn: turned(o.turn), uAt: o.at, uBig: o.big ?? 1, uWho: o.who || 0, uDry: [o.dry || 0, L.ro[1]], uOnly: o.only ?? -1, 'uPull[0]': o.pull || STILL, uFolk: e.at, uKeys: e.k, uStep: o.step || 0, uBuild: [o.wide ?? 1, o.nod || 0, o.bow || 0] })) { gl.bindVertexArray(e.vao); gl.drawElements(gl.TRIANGLES, e.n, gl.UNSIGNED_SHORT, 0); }
      }
      gl.disable(gl.DEPTH_TEST); gl.bindVertexArray(null); return { uSkinA: t.a, uSkinB: t.b };
    },
  };
}
