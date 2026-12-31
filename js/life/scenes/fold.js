// A thread of seventy-six links falls into its shape. The shape at the end is the measured one of ubiquitin; the way there was worked out for this page, by letting the links that touch in the end pull at each other (img/b/fold.body).
// Where two links that are far apart along the thread come within 6.4 angstrom of each other they hold: those are the lights between them, none at first and some sixty at the end, counted from the same data.
import { get, points, S } from '../body.js';
import { CROWD, RODS } from '../around.js';
const TIES = 44, ties = new Float32Array(TIES * 8), A = .4761 / 3.8; let raw = null;
function hold(f) {
  ties.fill(0); if (!raw) return; const a = Math.min(95, Math.floor(f)), b = Math.min(95, a + 1), q = f - a, P = new Float32Array(228); for (let i = 0; i < 228; i++) P[i] = (raw[a * 228 + i] * (1 - q) + raw[b * 228 + i] * q) / 2000;
  const l = []; for (let i = 0; i < 71; i++) for (let j = i + 5; j < 76; j++) { const d = Math.hypot(P[i * 3] - P[j * 3], P[i * 3 + 1] - P[j * 3 + 1], P[i * 3 + 2] - P[j * 3 + 2]) / A; if (d < 6.8) l.push([d, i, j]); }
  l.sort((x, y) => x[0] - y[0]).slice(0, TIES).forEach(([d, i, j], n) => { ties.set([...P.subarray(i * 3, i * 3 + 3), S(6.8, 5.8, d), ...P.subarray(j * 3, j * 3 + 3), 0], n * 8); });
}
export default {
  id: 'fold', load: async (gl) => { const [uPts, a] = await Promise.all([points(gl, 'fold.body', 76, 3, 2000), get('fold.body').catch(() => null)]); raw = a; return { uPts }; },
  more: () => ({ 'uTie[0]': ties }),
  cam(p, s) { const k = S(.12, .74, p), a = -.9 + 2.3 * p + s.t * .05 + s.mx * .3, d = (s.tall ? 12.5 : 10.2) - (s.tall ? 6.2 : 4.6) * k - 2.4 * S(.86, 1, p), x = s.tall ? 0 : -1.5 - .2 * k, c = Math.cos(a), n = Math.sin(a), y = 2.2 * Math.sin(p * 5); return { ro: [n * d + x * c, .4 + y + s.my * .8, -c * d + x * n], ta: [x * c, (s.tall ? -.8 : -.95) + s.my * .1, x * n], f: 1.1, roll: .04 * Math.sin(s.t * .1) }; },
  look: (p) => ({ bloom: .9, echo: .30 - .1 * S(.6, .8, p), expo: 1.06, warm: 0, vig: .55 }),
  knobs: (p, s) => { const k = S(.10, .78, p) * .35 + .65 * Math.min(1, Math.max(0, (p - .10) / .68)); hold(95 * k); return [95 * k, s.scribe?.odd ? 1 : 0, 2.6 - 1.9 * k, 1 - S(.7, .8, p)]; },
  dust: { a: 49, n: 1, size: 1.5, gain: .72, firm: 1 },
  frag: `
${CROWD}${RODS}
uniform highp sampler2D uPts;uniform vec4 uTie[88];
// a thread of light from one place to another, behind whatever is nearer
float lit_(vec3 a,vec3 b,vec3 ro,vec3 rd,float far,float w){vec3 A=(a-ro)*uCam,B=(b-ro)*uCam;if(A.z<.5||B.z<.5)return 0.;vec2 uv=(rd*uCam).xy/(rd*uCam).z*uF,p=A.xy/A.z*uF-uv,e=B.xy/B.z*uF-uv-p;float u=clamp(-dot(p,e)/max(dot(e,e),1e-6),0.,1.),z=mix(A.z,B.z,u),l=length(p+e*u)*z;if(z>far+.12)return 0.;return (thr(l,w)+.07*exp(-l*l/(w*w*36.)))*(.55+.45*pow(.5+.5*cos(6.283*(u*2.-uT*.5)),2.))*exp(-max(z-5.,0.)*.06);}
// the thread itself, white at the end it began with and steel blue at the other
void thread(vec3 ro,vec3 rd,inout Hit H){float f=clamp(uK.x+.9*sin(uT*1.7+h1(3.))*uK.w,0.,95.);int a=int(f),b=min(a+1,95);float q=f-float(a);
  {vec3 m=-ro-rd*dot(-ro,rd);float R=(f<8.?14.:f<48.?5.4:f<60.?3.75:3.45);if(dot(m,m)>R*R)return;}
  vec3 A=mix(texelFetch(uPts,ivec2(0,a),0).xyz,texelFetch(uPts,ivec2(0,b),0).xyz,q),B=A,C=mix(texelFetch(uPts,ivec2(1,a),0).xyz,texelFetch(uPts,ivec2(1,b),0).xyz,q),D;for(int i=0;i<75;i++){int j=min(i+2,75);D=mix(texelFetch(uPts,ivec2(j,a),0).xyz,texelFetch(uPts,ivec2(j,b),0).xyz,q);bend(ro,rd,A,B,C,D,.092,float(i),H);A=B;B=C;C=D;}}
vec4 scene(vec3 ro,vec3 rd,vec2 uv){Hit H=Hit(60.,vec3(0.),0.);thread(ro,rd,H);vec3 tie=vec3(0.);for(int i=0;i<44;i++){vec4 a=uTie[i*2];if(a.w<=.001)break;tie+=mix(vec3(.45,.68,1.),vec3(1.,.98,.94),.5)*a.w*lit_(a.xyz,uTie[i*2+1].xyz,ro,rd,H.t,.016);}tie=tie/(1.+.55*tie);if(H.t<59.)return vec4(tie*.8+worn(H,ro,rd,mix(vec3(1.,.98,.94),vec3(.40,.62,1.),H.id/75.))*exp(-max(H.t-5.,0.)*.05),H.t);vec2 q=uv*1.4;float a=n2(q*1.2+uT*.02),b=n2(q*3.3+a*2.-uT*.05);vec3 col=vec3(.62,.74,.90)*a*a*b*.03+around(ro,rd,1./min(uRes.x,uRes.y));float r=length(uv-vec2(uRes.x>uRes.y?.18:0.,.05));col+=vec3(.7,.82,1.)*exp(-r*r*9.)*.025*(uK.x/95.);col+=tie;col*=1.+.08*(h2(gl_FragCoord.xy+fract(uT)*91.)-.5);return vec4(col,60.);}
`,
};
