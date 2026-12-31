// Up to a million grains. Each has a place it wants to be, which the scene decides (places.js), and a body that takes time to get there.
import { HEAD, QUAD, NOISE } from './common.js';

const SIM = (n, PLACE) => `${HEAD}#define uShape ${n}
${NOISE}
in vec2 v;layout(location=0) out vec4 oP;layout(location=1) out vec4 oV;
uniform sampler2D uPos,uVel;uniform float uDt,uKeep,uPush,uFirm;
${PLACE}
void main(){vec4 p=textureLod(uPos,v,0.),w=textureLod(uVel,v,0.);
  vec4 h=vec4(h33(vec3(v*713.,1.)),h2(v*917.+3.));float l;vec3 g=seat(h,v,l);
#ifdef PEOPLE
  if(gBody>.5)l=gBody>1.5?0.:-max(l,1e-3); // skin hides what is behind it: said by the sign
#endif

  vec3 d=g-p.xyz;float D=length(d);bool firm=uFirm>.5;float far=(uShape>46&&uShape<51)||uShape==61?6.:firm?90.:7.;
  bool lost=(floatBitsToUint(D)&0x7f800000u)==0x7f800000u; // a grain sent nowhere, before its scene had arrived; asked in bits, since compilers drop the plain question
  if(uKeep<.5||lost||!(D<far)||p.w!=float(uShape+1)){oP=vec4(g,float(uShape+1));oV=vec4(0,0,0,l);return;}
  float k=firm?(uShape==3||uShape==10?26.:150.):14.;vec3 a=d*k-w.xyz*(firm?(uShape==3||uShape==10?7.:21.):6.);
  vec3 q=p.xyz*.55+uT*.12;vec3 c=vec3(n3(q)-n3(q+9.),n3(q+17.)-n3(q+31.),n3(q+43.)-n3(q+59.));a+=c*(firm?1.3+uStir*9.:4.);
  // the pointer is a finger pushed through them
  vec3 o_=p.xyz-uRo;vec3 r=o_-uAim*dot(o_,uAim);float R=length(r);float rad=firm?.8:1.5;vec3 b0=a;a+=r/(R+.05)*exp(-R*R/(rad*rad)*3.)*(firm?52.:26.);
  a+=cross(uAim,r)*exp(-R*R/(rad*rad)*2.)*18.;a=mix(b0,a,uPush);
  w.xyz+=a*uDt;w.xyz*=min(1.,22./(length(w.xyz)+1e-3));oP=vec4(p.xyz+w.xyz*uDt,p.w);oV=vec4(w.xyz,l);}`;
const DRAW_V = (n, TONE) => `${HEAD}#define uShape ${n}
${NOISE}
uniform sampler2D uPos,uVel,uDepth;uniform int uN;uniform vec3 uRo;uniform mat3 uCam;uniform float uF,uSize,uT,uP,uGain,uLoop,uStir,uFirm,uPre,uLeave;uniform vec4 uK,uJ;uniform vec2 uRes;out vec4 vC;
void main(){ivec2 id=ivec2(gl_VertexID%uN,gl_VertexID/uN);vec4 P=texelFetch(uPos,id,0),V=texelFetch(uVel,id,0);vec2 v=(vec2(id)+.5)/float(uN);
  vec4 h=vec4(h33(vec3(v*713.,1.)),h2(v*917.+3.));vec3 e=(P.xyz-uRo)*uCam;float z=length(P.xyz-uRo);
  vec2 s=e.xy*uF/max(e.z,.01);float jz=1.;if(dot(uJ,uJ)>0.){vec2 q=s-uJ.zw,j=vec2(1.+uJ.x,uJ.y);float d=dot(j,j);s=vec2(q.x*j.x+q.y*j.y,q.y*j.x-q.x*j.y)/d;jz=1./sqrt(d);}s*=2.*min(uRes.x,uRes.y)/uRes;gl_Position=vec4(s,0.,1.);
  float sc=texture(uDepth,s*.5+.5).a;if(e.z<.15||sc<z-.05||any(greaterThan(abs(s),vec2(1.05)))){gl_Position=vec4(9.,9.,9.,1.);gl_PointSize=1.;vC=vec4(0);return;}
  if(V.w<-1e-6)h=vec4(.4,.4,.4,.3); // on skin every grain is of one size and one colour, or it looks like a rash
  bool firm=uFirm>.5;float big=pow(fract(h.w*7.77),12.),px=min(uRes.x,uRes.y)*uF*uSize*(firm?.0062:.0042)*(1.+big*(firm?1.:1.6))/z*jz;float fade=min(px*px,1.);gl_PointSize=clamp(px,1.,firm?5.:9.);
  float skin=step(V.w,-1e-6);if(uLeave<.02||uPre>.5&&skin<.5){gl_Position=vec4(9.,9.,9.,1.);gl_PointSize=1.;vC=vec4(0);return;}
  gl_Position.z=1.-.3/max(e.z*(uPre>.5?1.:.9955),.151);float tone=floor(abs(V.w)*.1);float lm=abs(V.w)-tone*10.;vec3 c=vec3(1);float sp=min(length(V.xyz)*.12,1.),ink=0.,thin=1.; // ink: a grain that hides what is behind it, for worlds with daylight in them
${TONE}
  if(skin>.5){ink=1.;lm*=.42*(.62+.76*fract(float(gl_VertexID)*.61803399));px=max(px*1.3,1.5);}
  float tw=.75+.25*sin(uT*(1.+h.z*3.)+h.x*60.);if(firm)tw=.85+.15*tw;if(skin>.5)tw=1.;
  float nearf=smoothstep(.15,1.1,z);if(lm<1e-4)ink=0.;if(ink>.5)gl_PointSize=clamp(px*ink,min(uRes.x,uRes.y)*.0021*ink,14.);vC=ink>.5?vec4(c*lm,1.)*nearf*thin*uLeave:vec4(c*lm*fade*uGain*tw*nearf*(firm?1.:.62),0.);}`;
const DRAW_F = `${HEAD}uniform float uPre;in vec4 vC;out vec4 o;void main(){vec2 d=gl_PointCoord-.5;if(uPre>.5&&dot(d,d)>.16)discard;o=vC*smoothstep(.5,.12,length(d));}`;

/* Two pictures, one set of grains. Every grain sits at a height where both have light, at an x drawn from the
   first picture's row and a z drawn from the second's. Seen along z it can only show one, along x only the other. */
async function weave(gl, imgA, imgB) {
  const w = 192, h = 256, N = 1024, read = (img) => {
    const c = Object.assign(document.createElement('canvas'), { width: w, height: h }), g = c.getContext('2d', { willReadFrequently: true });
    g.fillStyle = '#000'; g.fillRect(0, 0, w, h);
    const s = Math.min(w / img.naturalWidth, h / img.naturalHeight); g.drawImage(img, (w - img.naturalWidth * s) / 2, h - img.naturalHeight * s, img.naturalWidth * s, img.naturalHeight * s);
    const d = g.getImageData(0, 0, w, h).data, L = new Float32Array(w * h), C = new Float32Array(w * h), R = new Float32Array(h);
    for (let y = 0; y < h; y++) { let a = 0; for (let x = 0; x < w; x++) { const v = Math.max(0, d[(y * w + x) * 4] / 255 - .05); L[y * w + x] = v; a += v ** 1.15 + (v > .02 ? .012 : 0); C[y * w + x] = a; } R[y] = a; }
    return { L, C, R };
  };
  const A = read(imgA), B = read(imgB), rows = new Float32Array(h); let sum = 0;
  for (let y = 0; y < h; y++) { sum += Math.sqrt(A.R[y] * B.R[y]); rows[y] = sum; }
  const pick = (arr, from, n, v) => { let lo = 0, hi = n - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (arr[from + m] < v) lo = m + 1; else hi = m; } return lo; };
  const out = new Float32Array(N * N * 4);
  let t0 = performance.now();                                        // a million draws, a few milliseconds at a time
  for (let i = 0; i < N * N; i++) {
    if (!(i & 4095) && performance.now() - t0 > 4) { await new Promise((ok) => setTimeout(ok, 4)); t0 = performance.now(); }
    const y = pick(rows, 0, h, Math.random() * sum), xa = pick(A.C, y * w, w, Math.random() * A.R[y]), xb = pick(B.C, y * w, w, Math.random() * B.R[y]);
    out[i * 4] = ((xa + Math.random()) / w - .5) * 2; out[i * 4 + 1] = (.5 - (y + Math.random()) / h) * 2; out[i * 4 + 2] = -((xb + Math.random()) / w - .5) * 2;
    out[i * 4 + 3] = .25 + .75 * Math.sqrt(A.L[y * w + xa] * B.L[y * w + xb]);
  }
  const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA32F, N, N);
  for (let y = 0; y < N; y += 128) { await new Promise((ok) => setTimeout(ok, 4)); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, y, N, 128, gl.RGBA, gl.FLOAT, out, y * N * 4); }
  gl.bindTexture(gl.TEXTURE_2D, t);
  for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.NEAREST);
  return t;
}

/* The same trick for words: a million places inside the letters, denser along the edge so they read as cut light. */
async function spell(gl, lines, wide) {
  const N = 1024, w = 1100, h = Math.round(w * (lines.length > 1 ? .95 : .26)), c = Object.assign(document.createElement('canvas'), { width: w, height: h }), g = c.getContext('2d', { willReadFrequently: true });
  let px = h / lines.length * .86; g.font = `800 ${px}px Head`; const most = Math.max(...lines.map((x) => g.measureText(x).width)); px *= Math.min(1, w * .97 / most);
  g.font = `800 ${px}px Head`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; lines.forEach((x, i) => g.fillText(x, w / 2, h * (i + .55) / lines.length));
  const d = g.getImageData(0, 0, w, h).data, at = (x, y) => d[(y * w + x) * 4 + 3], pts = [];
  for (let y = 3; y < h - 3; y++) for (let x = 3; x < w - 3; x++) if (at(x, y) > 120) { const edge = Math.min(at(x - 3, y), at(x + 3, y), at(x, y - 3), at(x, y + 3)) < 120; pts.push(x, y, edge ? 1 : .55); if (edge) pts.push(x, y, 1, x, y, 1); }
  const out = new Float32Array(N * N * 4), n = pts.length / 3; let t0 = performance.now();
  for (let i = 0; i < N * N; i++) {
    if (!(i & 4095) && performance.now() - t0 > 6) { await new Promise((ok) => setTimeout(ok, 0)); t0 = performance.now(); }
    const k = (Math.random() * n | 0) * 3; out[i * 4] = ((pts[k] + Math.random()) / w - .5) * wide; out[i * 4 + 1] = (.5 - (pts[k + 1] + Math.random()) / h) * wide * h / w + (lines.length > 1 ? -.35 : .62); out[i * 4 + 2] = (Math.random() - .5) * .22; out[i * 4 + 3] = pts[k + 2];
  }
  const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, N, N, 0, gl.RGBA, gl.FLOAT, out);
  for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.NEAREST);
  return t;
}

export function createDust(gl, make, { PLACE, TONE }) {
  const kinds = {}, kind = (n) => (kinds[n] ||= { sim: make(QUAD, SIM(n, typeof PLACE === 'function' ? PLACE(n) : PLACE)), show: make(DRAW_V(n, typeof TONE === 'function' ? TONE(n) : TONE), DRAW_F) }), empty = gl.createVertexArray();
  let N = 0, set = [], k = 0, keep = 0, bust = null, weaving = null, word = null, tallWord = null, blank = null;
  const tex = (n, f) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, f, n, n); for (const q of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, q, gl.NEAREST); return t; };
  function size(n) {
    if (n === N) return;
    N = n; keep = 0; k = 0;
    set.forEach((s) => { gl.deleteTexture(s.p); gl.deleteTexture(s.v); gl.deleteFramebuffer(s.f); });
    set = [0, 1].map(() => { const p = tex(n, gl.RGBA32F), v = tex(n, gl.RGBA16F), f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, p, 0); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT1, gl.TEXTURE_2D, v, 0); gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]); return { p, v, f }; });
  }
  return {
    size, ready: (n) => { const { sim, show } = kind(n); return (sim.ready() || sim.bad) && (show.ready() || show.bad); },
    weave(a, b) { return weaving ||= weave(gl, a, b).then((x) => { bust = x; }); },
    async words(lines, wide, tall) { if (word && tallWord === tall) return; tallWord = tall; const x = await spell(gl, lines, wide); if (tallWord !== tall) { gl.deleteTexture(x); return; } if (word) gl.deleteTexture(word); word = x; },
    // rows: how many of them this scene needs
    draw(quad, target, u, share, res, folk) {
      if (folk === null || ((u.uShape === 3 || u.uShape === 7) && !bust) || (u.uShape === 10 && !word)) return;
      const on = u.uShape === 3 || u.uShape === 7 ? bust : u.uShape === 10 ? word : (blank ||= tex(1, gl.RGBA32F)), rows = Math.max(1, Math.round(N * share));
      const { sim, show } = kind(u.uShape); if (!sim.ready() || !show.ready()) return;
      gl.enable(gl.SCISSOR_TEST); gl.scissor(0, 0, N, rows);
      gl.bindFramebuffer(gl.FRAMEBUFFER, set[1 - k].f); gl.viewport(0, 0, N, N);
      sim.use({ ...u, ...folk, uPos: set[k].p, uVel: set[k].v, uBust: on, uKeep: keep }); quad();
      gl.disable(gl.SCISSOR_TEST);
      k = 1 - k; keep = 1;
      gl.bindFramebuffer(gl.FRAMEBUFFER, target); gl.viewport(0, 0, res[0], res[1]);
      const w = { ...u, uPos: set[k].p, uVel: set[k].v, uN: N, uRes: res, uPre: 0 }; gl.bindVertexArray(empty);
      // where there are people (or a ship), their skin first says how near it is, so that no far leg shines through a near one
      const skin = (folk && folk.uFolk0) || u.uShape === 2; if (skin) { gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.depthMask(true); gl.colorMask(false, false, false, false); show.use({ ...w, uPre: 1 }); gl.drawArrays(gl.POINTS, 0, N * rows); gl.colorMask(true, true, true, true); gl.depthMask(false); }
      show.use(w); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.drawArrays(gl.POINTS, 0, N * rows); gl.disable(gl.BLEND);
      if (skin) { gl.disable(gl.DEPTH_TEST); gl.depthMask(true); gl.depthFunc(gl.LESS); }
    },
  };
}
