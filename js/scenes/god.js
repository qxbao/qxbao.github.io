// 1882. Heaven as wheels within wheels, full of eyes, turning round a face that has always been there. Then somebody strikes it,
// or only walks past, and the wheels lose their middle. What light is left is whatever the visitor makes of the ash.
import { put, beat, ease as SS } from './relics.js';
const S = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
const TRAIL = new Float32Array(24);
/* the whole act on a line from 0 to 1, for the film of it (js/film.js) */
export const pose = (q, t, tall) => {
  const hand = [(tall ? 0 : .12) + .20 * Math.sin(t * .9), .06 + .12 * Math.sin(t * 1.3)]; for (let i = 0; i < 12; i++) { const u = t - i * .07; TRAIL[i * 2] = (tall ? 0 : .12) + .20 * Math.sin(u * .9); TRAIL[i * 2 + 1] = .06 + .12 * Math.sin(u * 1.3); }
  return { x: tall ? .5 : .67, y: tall ? .80 : .52, h: tall ? .44 : 1.24, here: 1, say: 0, blink: 0, blow: S(.02, .28, q), dead: q < .3 ? 0 : (q - .3) * 13, gather: 0, lit: 0, trail: TRAIL, hand, turn: [.06 * Math.sin(t * .5), .02], hit: [.45, .42], flare: 9 };
};
export default {
  id: 'god', relics: ['skull'], idol: true, pose,
  cam: () => ({ ro: [0, 0, 0], ta: [0, 0, 8], f: 1, roll: 0 }),
  knobs: (p, s) => { const f = s.idol; return f ? [f.dead > 0 ? 0 : 1 - f.blow * .15, f.dead, f.gather, f.lit] : [1, 0, 0, 0]; },
  look: (p, s) => { const d = s.idol?.dead || 0; return { bloom: .85 + .5 * S(0, .5, d) * (1 - S(.5, 3, d)), echo: .15 + .38 * S(.2, 1.5, d) * (1 - S(5, 9, d)), expo: 1, warm: 0, trip: .10 + .5 * (s.idol?.blow || 0) * (d > 0 ? 0 : 1) + .45 * S(.3, 2, d) * (1 - S(6, 11, d)), flash: 0 }; },
  // when the face has gone there is a skull where it was. It says nothing, and goes down with the rest
  cast(p, s) { const f = s.idol; if (!f || !(f.dead > .3)) return []; const d = f.dead, here = S(.5, 2.4, d) * (1 - S(8, 13, d)) * (1 - S(.05, .6, f.gather)); return here < .01 ? [] : [{ relic: 'skull', x: f.x, y: f.y - .010 * d, h: f.h * .74, here, gain: .60, say: 0, blink: 0, turn: [.55 * Math.sin(d * .21 - .3) + s.mx * .15, .10 + .02 * d, .03 * d], open: S(2.2, 6, d) * .8, eyes: 1.4 * (1 - S(3, 9, d)), seed: 3 }]; },
  dust: { a: 5, n: .3, size: .8, gain: .10 },
  frag: `
// uK: alive, seconds since the blow, how much ash is in the hand, whether it burns. uWho.xy: the middle of the face
float eye(vec2 e,float w){float d=abs(length(vec2(e.x,abs(e.y)+w*.75))-w*1.25);return min(d,abs(length(e)-w*.34));}
vec4 scene(vec3 ro,vec3 rd,vec2 uv){vec3 col=vec3(0);float al=uK.x,t=uK.y,f=1.-exp(-t*.22);vec2 q0=uv-uWho.xy;float r0=length(q0),a0=atan(q0.y,q0.x);
  float sh=t>0.?exp(-t*.55):1.;
  // the light at the back of everything
  float s_=1.-ss(.25,2.6,t);col+=vec3(1.5,.86,.34)*(.030/(r0*r0+.05)*.55+.10*exp(-r0*2.2))*s_;
  {vec2 d=vec2(cos(a0),sin(a0));float b=n2(d*7.+uT*.03)*n2(d*17.-uT*.05);col+=mix(vec3(1.,.66,.28),vec3(.35,.45,1.),ss(.3,1.1,r0))*pow(b,2.2)*3.4*exp(-r0*1.5)*s_*ss(.12,.4,r0);}
  // wheels within wheels
  for(int i=0;i<11;i++){float k=float(i),h=h1(k*3.1+1.),dir=mod(k,2.)*2.-1.;float g=ss(k*.05,k*.05+.55,f);float on=al>0.?1.:(1.-ss(.35,1.,g))*(.45+.55*sh);if(on<.01)continue;
    vec2 q=q0-vec2(cos(h*6.28),sin(h*6.28))*g*g*(.5+.12*k);q*=rot(g*(h-.5)*4.);q.y/=mix(1.-.10*sin(uT*.11+k),.22+.5*h,g);
    float R=(.36+.105*k)*(1.+.012*sin(uT*.5-k*.7))*(1.-.25*g),r=length(q),a=atan(q.y,q.x)+dir*uT*(.075-.004*k)+k;if(abs(r-R)>.13)continue;float N=floor(9.+k*4.),c=6.2832/N,s=(fract(a/c)-.5)*c;vec2 e=vec2(r*sin(s),r*cos(s)-R);float w=.0013+.0004*k,d;int m=i%4;
    if(m==0)d=eye(e,.030+.002*k);                                                                      // full of eyes round about
    else if(m==1){float fe=abs(fract(a/c*2.)-.5)*2.;d=min(abs(r-R-.055*sqrt(1.-fe*fe*.98)),abs(r-R-.028*sqrt(1.-fe*fe*.98)));}       // feathers
    else if(m==2)d=max(abs(fract(a/c*3.)-.5)*c/3.*r,abs(r-R)-.030-.018*sin(a*N+uT));                    // rays
    else d=min(abs(length(e)-.011),abs(r-R)+.0006);                                                      // beads
    float pu=.6+.7*pow(.5+.5*sin(a*2.-uT*.8+k),3.);vec3 c_=mix(vec3(1.,.70,.32),hue(.02+k*.075+.02*sin(uT*.1)),ss(2.,8.,k));
    col+=c_*(thr(d,w)*.95+.10*thr(abs(r-R),w*6.))*pu*on*exp(-k*.05);}
  // underfoot: clouds drawn as a map of heights, and nothing says which way they lie
  {vec2 q=uv*rot(t>0.?f*2.4:0.);float h=-q.y-.18+.10*sin(q.x*2.+uT*.05);float v=fbm2(vec2(q.x*2.2,q.y*5.)+vec2(uT*.03,uT*.05));float y=v*9.+q.y*5.;float w=.05;float ln=thr(abs(fract(y)-.5),w);float ho=length(uv-uHand);
    vec3 far=mix(vec3(.95,.55,.24),vec3(.22,.28,.8),ss(0.,.5,h));col+=far*ln*ss(-.02,.35,h)*.30*(t>0.?.12+.88*sh:1.);
    col+=uSun*ln*(uK.z*.10+uK.w*.42)/(1.+ho*ho*9.);}
  // the one in your hand
  if(uK.z>.01){vec2 q=uv-uHand;float r=length(q),a=atan(q.y,q.x);vec2 d=vec2(cos(a),sin(a));col+=uSun*uK.z*(.0022/(r*r+.006)+.02*exp(-r*5.));
    if(uK.w>.01){float n=fbm(vec3(d*2.2,r*5.-uT*.35)),fi=pow(1.-abs(n*2.-1.),7.);col+=uK.w*(uSun*fi*exp(-r*4.2)*ss(.07,.13,r)*1.5+mix(uSun,vec3(1.),.55)*ss(.088,.066,r)*(.10+.42*ss(.09,.0,r)+.9*(fbm(vec3(q*17.+3.*fbm(vec3(q.yx*8.,uT*.12)),uT*.2))-.45))+uSun*(.010/(r*r+.012)*.45));
      for(int i=0;i<4;i++){float k=float(i);col+=uK.w*mix(uSun,hue(.1+k*.2),.35)*thr(r-.22-k*.085-.008*sin(a*(5.+k*2.)+uT*(.5-k*.25)),.0012)*(.42-.08*k);}}}
  return vec4(col,60.);}
`,
};
