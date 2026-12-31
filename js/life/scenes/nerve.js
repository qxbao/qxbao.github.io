// The nerve endings of one person's skin, traced through a microscope (img/b/nerve.body). They are drawn in grains (js/life/grains.js); what is here is the tissue they stand in.
// Touch an ending and a spark runs down it. Every spark is the same size: what hurts is how many arrive together. js/life/pain.js keeps count.
import { points, get, S } from '../body.js';
import { stroll } from '../around.js';
export const FIRES = 10;
// the tracing comes as loose points that lie in clumps. Here they are thinned, joined to the one they grew from, smoothed, and dealt out again evenly along the length: so a fibre is a fibre and not a string of beads
async function threads(gl) {
  const a = await get('nerve.body'), n = a.length / 5, o = new Float32Array(65536 * 8), trees = new Map(), segs = []; for (let i = 0; i < n; i++) { const t = Math.round(a[i * 5 + 4] / 100); (trees.get(t) || trees.set(t, []).get(t)).push(i * 5); }
  let long = 0; for (const [t, l] of trees) {
    l.sort((p, q) => a[p + 3] - a[q + 3]); const P = [], D = [], up = [], kids = [];
    for (const i of l) {
      let best = -1, near = 1e9; const x = a[i], y = a[i + 1], z = a[i + 2];
      for (let m = P.length - 1; m >= 0 && a[i + 3] - D[m] < 320; m--) { const q = P[m], d = (x - q[0]) ** 2 + (y - q[1]) ** 2 + (z - q[2]) ** 2; if (d < near) { near = d; best = m; } }
      if (near < 38 * 38) continue; if (near > 280 * 280) best = -1; const k = P.length; P.push([x, y, z]); D.push(a[i + 3]); up.push(best); kids.push(0); if (best >= 0) kids[best]++;
    }
    let Q = P; for (let r = 0; r < 5; r++) { const s = Q.map((q) => [...q, 1]); up.forEach((u, k) => { if (u < 0) return; for (let c = 0; c < 3; c++) { s[k][c] += Q[u][c]; s[u][c] += Q[k][c]; } s[k][3]++; s[u][3]++; }); Q = Q.map((q, k) => s[k][3] < 3 ? q : s[k].slice(0, 3).map((v) => v / s[k][3])); }
    up.forEach((u, k) => { if (u < 0) return; const d = Math.hypot(...Q[k].map((v, c) => v - Q[u][c])); if (d < 1) return; long += d; segs.push([d, [...Q[k], D[k], kids[k] ? 1 : -1], [...Q[u], D[u], up[u] < 0 ? -1 : 1], t]); }); await new Promise((k) => setTimeout(k));
  }
  let j = 0, run = 0; for (const [d, p, q, t] of segs) { run += d; const to = Math.round(run / long * 65536); for (; j < to; j++) for (const [w, e] of [[0, p], [4, q]]) { for (let c = 0; c < 4; c++) o[j * 8 + w + c] = e[c] / 1000; o[j * 8 + w + 3] = (o[j * 8 + w + 3] + 100 * t + .001) * e[4]; } } // below nothing: here a fibre ends, and is drawn to a point
  const tex = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, 256, 512, 0, gl.RGBA, gl.FLOAT, o); for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.NEAREST); return tex;
}
const none = new Float32Array(FIRES * 4);
export default {
  id: 'nerve', quiet: 1,
  load: async (gl) => ({ uPts: await threads(gl).catch(() => points(gl, 'nerve.body', 256, 5, 1000)) }),
  cam(p, s) { return stroll(this.from(p, s), p, [[.05, 1, 0, 0], [.28, .42, 1.6, 1.3], [.46, 1, 0, 0], [.62, 1, 0, 0], [.80, .62, -1.5, -1.0]], s); },
  from(p, s) { const a = -.34 + .60 * p + .05 * Math.sin(s.t * .13) + s.mx * .10, d = (s.tall ? 8.6 : 7.2) - 2.6 * S(0, .22, p) - 2.6 * S(.84, 1, p), x = s.tall ? 0 : -.9, k = s.pain?.level || 0, j = k * k * .03; return { ro: [x + Math.sin(a) * d + j * Math.sin(s.t * 41), .3 + s.my * .3 + j * Math.sin(s.t * 53), -Math.cos(a) * d], ta: [x + s.mx * .12, (s.tall ? -.9 : .1) - .5 * S(.84, 1, p), 0], f: 1.05, roll: .03 * Math.sin(s.t * .09) }; },
  look: (p, s) => ({ bloom: 1.05 + .5 * (s.pain?.level || 0), echo: .22, expo: 1.08, warm: 0, vig: .5, flash: 0 }),
  knobs: (p, s) => [s.pain?.level || 0, s.pain?.hurt || 0, S(.8, 1, p), 0],
  more: (s) => ({ 'uFire[0]': s.pain?.fires || none, 'uEnd[0]': s.pain?.near || none }),
  dust: { a: 44, n: 1, size: 1.35, gain: 1.15, firm: 1 },
  frag: `
uniform vec4 uEnd[6];
vec4 scene(vec3 ro,vec3 rd,vec2 uv){vec3 col=vec3(0);vec2 hand=uM*uRes/min(uRes.x,uRes.y)*.5;
  // the cells the nerves have grown between, floor behind floor, only their outlines
  for(int i=0;i<7;i++){float z=2.6-float(i)*.86,t=(z-ro.z)/rd.z;if(t<.3)continue;vec3 P=ro+rd*t;float k=float(i),up=ss(-3.,3.6,P.y);vec2 q=P.xy*vec2(1.6,1.6+1.5*up)+k*7.3+.12*sin(P.yx*2.+k);vec2 g=floor(q),f=fract(q);float a=9.,b=9.;vec2 id=g,c_=vec2(0),rv=vec2(0);
    for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 n=vec2(x,y),h=vec2(h2(g+n),h2(g+n+17.3))*.72+.14,r=n+h-f;float l=dot(r,r);if(l<a){b=a;a=l;c_=n;rv=r;}else if(l<b)b=l;}
    id=g+c_;float e=(sqrt(b)-sqrt(a))*.5,h=h2(id+k),fog=exp(-abs(t-6.)*.22)*ss(.3,1.4,t),w=.010+.0035*t;
    vec3 wall=mix(vec3(.03,.34,.58),vec3(.24,.10,.50),up);float nu=ss(.24,.10,sqrt(a)*(1.+.6*up))*(1.-up*.75);
    // each a cushion, lit from the side the surface is on
    float hi=ss(.0,.16,e);vec2 nn=-rv/(sqrt(a)+.12)*(1.-.55*hi);float li=pow(sat(.30+.75*dot(nn,normalize(vec2(-.45,.9)))),1.6);col*=1.-.42*hi*fog;
    col+=(wall*(thr(e,w)*.20+hi*(.050+.42*li)*(.7+.5*n2(q*14.+k)))+vec3(.10,.10,.62)*nu*(.12+.26*n2(q*9.)))*fog*(.35+.65*h);
    // what the skin feels lights the cells from below
    col+=vec3(1.,.26,.06)*pow(uK.x,1.4)*exp(-max(P.y+2.6-2.2*uK.x,0.)*.75)*(.04+.17*thr(e,w*1.8))*fog;}
  for(int i=0;i<6;i++){vec4 e=uEnd[i];if(e.w<=0.)continue;vec3 q=(e.xyz-ro)*uCam;if(q.z<.3)continue;vec2 c=q.xy/q.z*uF-uv;float r=length(c);col+=(vec3(1.,.55,.22)*exp(-r*r*2600.)*1.3+vec3(1.,.36,.12)*(thr(abs(r-.024-.004*sin(uT*4.+float(i))),.0016)*.55+exp(-r*20.)*.16))*e.w;}
  float low=-.34+.04*sin(uv.x*3.+uT*.2);col+=vec3(.75,.20,.07)*exp(-abs(uv.y-low+.25)*4.)*(.035+.32*uK.x*uK.x);
  col+=vec3(1.,.55,.28)*uK.y*exp(-dot(uv,uv)*1.4)*.55;
  return vec4(col,60.);}
`,
};
