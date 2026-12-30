// Water, as it is at the temperature of a body: 216 molecules, worked out for this page from the forces between them (img/b/water.body), one picosecond, slowed a million million times.
// The nearest ones are picked out here, farthest first; the shader draws each as one outline round three atoms.
import { get, points, S } from '../body.js';
const N = 44, L = 18.64, mol = new Float32Array(N * 12), sub = (a, b) => a.map((x, i) => x - b[i]); let raw = null;
function gather(c, t) {
  mol.fill(0); if (!raw) return; const l = Math.hypot(...sub(c.ta, c.ro)), fw = sub(c.ta, c.ro).map((x) => x / l), C = c.ro.map((x, i) => x + fw[i] * 8.2), f = Math.abs(((t % 238) + 238) % 238 - 119), a = Math.floor(f), b = Math.min(a + 1, 119), q = f - a, all = [], at = (m, k, i) => { const j = (m * 3 + k) * 3 + i; return (raw[a * 1944 + j] * (1 - q) + raw[b * 1944 + j] * q) / 1200; };
  for (let m = 0; m < 216; m++) { const w = [0, 1, 2].map((i) => L * Math.floor((at(m, 0, i) - C[i]) / L + .5)), o = [0, 1, 2].map((i) => at(m, 0, i) - w[i]), d = sub(o, c.ro), z = d[0] * fw[0] + d[1] * fw[1] + d[2] * fw[2], r = Math.hypot(...d); if (z < 1.6 || r > 17 || Math.sqrt(Math.max(0, r * r - z * z)) > z * 1.25 + 1.2) continue; const edge = Math.max(...o.map((x, i) => Math.abs(x - C[i]) / L * 2)); all.push([z, m, w, o, S(1, .84, edge) * S(1.6, 3.4, z)]); }
  all.sort((x, y) => x[0] - y[0]); all.slice(0, N).reverse().forEach(([, m, w, o, k], n) => { mol.set([...o, k], n * 12); for (const h of [1, 2]) mol.set([at(m, h, 0) - w[0], at(m, h, 1) - w[1], at(m, h, 2) - w[2], 1], n * 12 + h * 4); });
}
export default {
  id: 'chaos', load: async (gl) => { const [uPts, a] = await Promise.all([points(gl, 'water.body', 648, 3, 1200), get('water.body').catch(() => null)]); raw = a; return { uPts }; },
  cam(p, s) { const z = 22 * p + s.t * .18; return { ro: [.6 * Math.sin(s.t * .07) + s.mx * .5, .5 * Math.cos(s.t * .06) + s.my * .4, z], ta: [.6 * Math.sin(s.t * .05) + s.mx * 1.2, s.my * .9, z + 4], f: s.tall ? .66 : .82, roll: .3 * p + s.t * .008 }; },
  look: () => ({ bloom: .9, echo: .16, expo: 1.05, warm: 0, vig: .56 }),
  knobs(p, s) { const k = 13 - 6 * S(.7, 1, p); gather(this.cam(p, s), s.t * k); return [k, 0, 0, 0]; }, more: () => ({ 'uMol[0]': mol }),
  dust: { a: 50, n: 1, size: 3.2, gain: .55, firm: 1 },
  frag: `
uniform vec4 uMol[${N * 3}];
float off_(vec3 p,vec3 ro,vec3 rd,float r){vec3 q=p-ro;return length(q-rd*dot(q,rd))-r;}
float smin_(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
vec4 scene(vec3 ro,vec3 rd,vec2 uv){float a=n2(uv*2.+uT*.2),b=n2(uv*5.-uT*.3+a*2.);vec3 col=vec3(.5,.64,.86)*a*b*b*.04;
  for(int i=0;i<${N};i++){vec4 O=uMol[i*3];if(O.w<=.001)continue;vec3 h=uMol[i*3+1].xyz,g=uMol[i*3+2].xyz;float t=dot(O.xyz-ro,rd);float o_=off_(O.xyz,ro,rd,1.02);if(o_>2.2)continue;float x=off_(h,ro,rd,.66),y=off_(g,ro,rd,.66),d=smin_(smin_(o_,x,.34),y,.34),fog=exp(-max(t-2.6,0.)*.17)*O.w,w=.012+.0035*t+.05*ss(4.,2.,t);
    float in_=ss(w,-w,d);col*=1.-.62*in_*O.w;                                       // the nearer ones stand in front
    float core=exp(-pow(max(o_+1.02,0.),2.)*3.2),gr=n3((rd*t+ro-O.xyz)*5.+float(i)*3.7);float s=.5+.5*dot(normalize((rd*t+ro-O.xyz)*uCam+1e-4),vec3(-.5,.75,0.));
    {vec3 a_=(O.xyz-ro)*uCam,b_=(h-ro)*uCam,c_=(g-ro)*uCam;if(a_.z>.8&&b_.z>.5&&c_.z>.5){vec2 a2=a_.xy/a_.z*uF-uv,b2=b_.xy/b_.z*uF-uv,c2=c_.xy/c_.z*uF-uv;for(int j=0;j<2;j++){vec2 e=j==0?b2:c2,m=e-a2;float l=length(a2+m*clamp(-dot(a2,m)/max(dot(m,m),1e-6),0.,1.));col+=vec3(.80,.90,1.)*thr(l*t,.016)*.40*fog;col+=vec3(.9,.95,1.)*thr(length(e)*t,.07)*.55*fog;}col+=vec3(1.)*(thr(length(a2)*t,.12)*.9+thr(abs(length(a2)*t-.30),.012)*.25)*fog;}}
    col+=(vec3(.92,.97,1.)*(thr(d,w*.8)*(.30+.75*s)+core*(.10+.20*gr))+vec3(.42,.58,.85)*in_*(.020+.05*gr*gr+.20*ss(-.55,0.,d)*s)+vec3(.7,.84,1.)*exp(-max(d,0.)*9.)*.03)*fog;}
  col*=1.+.07*(h2(gl_FragCoord.xy+fract(uT)*91.)-.5);return vec4(col,60.);}
`,
};
