// A thread of seventy-six links falls into its shape. The shape at the end is the measured one of ubiquitin; the way there was worked out for this page, by letting the links that touch in the end pull at each other (img/b/fold.body).
import { points, S } from '../body.js';
import { CROWD } from '../around.js';
export default {
  id: 'fold', load: async (gl) => ({ uPts: await points(gl, 'fold.body', 76, 3, 2000) }),
  cam(p, s) { const k = S(.12, .74, p), a = -.9 + 2.3 * p + s.t * .05 + s.mx * .3, d = (s.tall ? 12.5 : 10.2) - (s.tall ? 6.2 : 4.6) * k - 2.4 * S(.86, 1, p), x = s.tall ? 0 : -1.5 - .2 * k, c = Math.cos(a), n = Math.sin(a), y = 2.2 * Math.sin(p * 5); return { ro: [n * d + x * c, .4 + y + s.my * .8, -c * d + x * n], ta: [x * c, (s.tall ? -.8 : -.95) + s.my * .1, x * n], f: 1.1, roll: .04 * Math.sin(s.t * .1) }; },
  look: (p) => ({ bloom: .9, echo: .30 - .1 * S(.6, .8, p), expo: 1.06, warm: 0, vig: .55 }),
  knobs: (p, s) => { const k = S(.10, .78, p) * .35 + .65 * Math.min(1, Math.max(0, (p - .10) / .68)); return [95 * k, s.scribe?.odd ? 1 : 0, 2.6 - 1.9 * k, 1 - S(.7, .8, p)]; },
  dust: { a: 49, n: 1, size: 1.5, gain: .62, firm: 1 },
  frag: `
${CROWD}
vec4 scene(vec3 ro,vec3 rd,vec2 uv){vec2 q=uv*1.4;float a=n2(q*1.2+uT*.02),b=n2(q*3.3+a*2.-uT*.05);vec3 col=vec3(.62,.74,.90)*a*a*b*.03+around(ro,rd,1./min(uRes.x,uRes.y));float r=length(uv-vec2(uRes.x>uRes.y?.18:0.,.05));col+=vec3(.7,.82,1.)*exp(-r*r*9.)*.025*(uK.x/95.);col*=1.+.08*(h2(gl_FragCoord.xy+fract(uT)*91.)-.5);return vec4(col,60.);}
`,
};
