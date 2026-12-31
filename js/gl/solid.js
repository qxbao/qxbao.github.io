// The skins of real things, drawn into two unseen sheets: which way the skin looks and how far off it is, and where on the thing one is.
// A world reads them and decides for itself what light does there. So an edge is exactly where the thing ends, at any size.
import { HEAD, NOISE } from './common.js';
import { bones, corners } from './body.js';
const PUT = `uniform mat3 uCam,uTurn;uniform vec3 uRo,uAt;uniform float uF,uBig,uWho,uFlip;uniform vec2 uRes;uniform int uOnly;out vec3 vN,vL,vW;out float vA;flat out float vK;
void lay(vec3 p,vec3 n,float k,float a){vec3 w=uTurn*p*uBig+uAt;w.y*=uFlip;vec3 e=(w-uRo)*uCam;vN=uTurn*n;vN.y*=uFlip;vL=p;vW=w-uRo;vA=a;vK=k+uWho*32.;gl_Position=vec4(e.xy*uF*2.*min(uRes.x,uRes.y)/uRes,1.0005*e.z-.1,e.z);if(((uOnly>>int(k+.5))&1)==0)gl_Position=vec4(9.,9.,9.,1.);}`;
const THING = `${HEAD}layout(location=1) in vec4 aP;layout(location=2) in vec4 aN;uniform vec4 uPull[4],uAct,uBe,uLoose[7],uMid[56];${PUT}
#define sat(x) clamp(x,0.,1.)
float h1(float n){return fract(sin(n)*43758.5453);}
vec2 trn(vec2 v,float a){float c=cos(a),s=sin(a);return vec2(v.x*c-v.y*s,v.x*s+v.y*c);}
// a fish: a wave runs down it, small at the head and wide at the tail, and it leans into its turns
void swim(inout vec3 p,inout vec3 n){float u=sat((1.-p.x)*.5),a=uAct.w*(.10+.90*u*u),w=uAct.y-u*4.6,d=a*sin(w)+uAct.z*(p.x-.2)*(p.x-.2),s=-.5*(uAct.w*1.8*u*sin(w)-a*4.6*cos(w))+2.*uAct.z*(p.x-.2);p.z+=d;n=normalize(vec3(n.x-n.z*s,n.y,n.z+n.x*s));}
// a hen on her joints. The toes lie flat while they carry her, close as they leave the ground and open before they come down again
void leg(inout vec2 p,inout vec2 n,vec2 K,vec2 H,vec2 T,float ph,float go,bool foot,vec2 sway){float u=fract(ph),s=sat((u-.62)/.38),e=s*s*(3.-2.*s),x=u<.62?mix(.31,-.29,u/.62):mix(-.29,.31,e);
  vec2 t=mix(T,vec2(x,T.y+.25*pow(sin(3.14159*pow(s,.8)),1.3)),go),k=K+sway,d=t-k;float L1=length(H-K),L2=length(T-H),D=min(length(d),(L1+L2)*.996);d=normalize(d)*D;float a=(L1*L1-L2*L2+D*D)/(2.*D),b=sqrt(max(L1*L1-a*a,0.));vec2 h=k+d/D*a+vec2(d.y,-d.x)/D*b;
  float a1=atan(h.y-k.y,h.x-k.x)-atan(H.y-K.y,H.x-K.x),a2=atan(k.y+d.y-h.y,k.x+d.x-h.x)-atan(T.y-H.y,T.x-H.x);
  if(foot){float toe=smoothstep(T.y+.09,T.y+.015,p.y),c=go*(-1.15*sin(3.14159*min(s*1.35,1.))+.25*smoothstep(.8,1.,s));vec2 q=h+trn(p-H,a2),r=k+d+trn(p-T,c);p=mix(q,r,toe);n=trn(n,mix(a2,c,toe));}else{p=k+trn(p-K,a1);n=trn(n,a1);}}
void hen(inout vec3 p,inout vec3 n,int k){float ph=uAct.y,go=uAct.z,peck=uAct.w,w6=6.28318;vec2 sway=vec2(.012*cos(ph*w6*2.),.030*cos(ph*w6*2.+.5))*go;
  if(k==3||k==5)leg(p.xy,n.xy,vec2(.063,-.147),vec2(-.115,-.585),vec2(.078,-.924),ph,go,k==5,sway);
  else if(k==4||k==6)leg(p.xy,n.xy,vec2(-.038,-.178),vec2(-.394,-.583),vec2(-.241,-.940),ph+.5,go,k==6,sway);
  else{float y=k==1?1.:k==2?smoothstep(.31,.88,p.y):0.;
    // the head stays where it is in the air while the body goes on under it, and then is thrown forward
    float w=fract(ph*2.+.12),of=w<.62?mix(.085,-.085,w/.62):mix(-.085,.085,smoothstep(0.,1.,(w-.62)/.38));
    if(k==1||k==2){float a=-1.5*peck*(k==1?1.:y);vec2 c=vec2(.30,.33);p.xy=c+trn(p.xy-c,a);n.xy=trn(n.xy,a);if(k==1){c=vec2(.36,.84);c=vec2(.30,.33)+trn(c-vec2(.30,.33),a);float l=uBe.z*(1.-peck);vec2 q=p.xz-vec2(c.x,-.055);p.xz=vec2(c.x,-.055)+trn(q,l);n.xz=trn(n.xz,l);}}
    float a=-.55*peck;vec2 c=vec2(-.05,-.16);p.xy=c+trn(p.xy-c,a);n.xy=trn(n.xy,a);
    float ro=.055*sin(ph*w6)*go*(1.-y);p.yz=trn(p.yz,ro);n.yz=trn(n.yz,ro);p.xy+=sway*(1.-.85*y)+vec2(of*y*go,.006*sin(uBe.w)*(1.-go));}}
// bones as they lie: out of place, turned over, half in the sand
void lie(inout vec3 p,inout vec3 n,int k,float r,float id){float q=1.-r;if(q<.001)return;float e=q*q*(3.-2.*q);vec3 g=vec3(h1(id+float(k)*3.1),h1(id+float(k)*5.7+1.),h1(id+float(k)*7.3+2.))-.5;float a=(k==0?.5:4.)*g.x*e;p.xy=trn(p.xy+vec2(0.,.2),a)-vec2(0.,.2);n.xy=trn(n.xy,a);
  float s=h1(id+9.)>.5?1.:-1.,b=s*(1.35+.5*g.y)*e;p.yz=trn(p.yz-vec2(-.2,0.),b)+vec2(-.2,0.);n.yz=trn(n.yz,b);p+=vec3(1.5*g.x,-.84-.14*g.y,1.3*g.z)*vec3(k==0?.2:1.,1.,k==0?.2:1.)*e;p.y+=.9*q*r*sin(id+float(k));}
const vec3 HM[7]=vec3[7](vec3(-.139,-.137,.04),vec3(.46,.881,-.055),vec3(.304,.594,.002),vec3(-.03,-.349,-.17),vec3(-.2,-.365,.149),vec3(.062,-.767,-.137),vec3(-.23,-.776,.053));
// a span of riveted steel: it folds in the middle, buckles where it folds, and what has rusted through drops out of it on its own
bool span(inout vec3 p,inout vec3 n,int k){float T=uAct.z,sd=uAct.w,b=uAct.y;vec4 c=uMid[k];float r=h1(float(k)*3.3+sd*5.1),q=h1(float(k)*1.7+sd*9.1);bool small=c.w<1.1;if(small&&k>2&&r<uBe.x)return false;
  vec3 m=c.xyz;float s=p.x>0.?1.:-1.,cr=b*exp(-p.x*p.x*9.);p+=cr*.16*vec3(sin(p.y*17.+sd),sin(p.x*23.+sd*3.),1.6*sin(p.y*9.+p.x*13.+sd));p.xy=trn(p.xy,s*b);n.xy=trn(n.xy,s*b);m.xy=trn(m.xy,(m.x>0.?1.:-1.)*b);
  float td=.35+2.6*q;if(small&&r<.52&&T>td){float u=T-td;vec3 a=(vec3(h1(r*91.),h1(r*57.+1.),h1(r*33.+2.))-.5)*2.6*min(u,4.);p-=m;p.xy=trn(p.xy,a.x);n.xy=trn(n.xy,a.x);p.yz=trn(p.yz,a.y);n.yz=trn(n.yz,a.y);p+=m+vec3(a.z*.05,0.,a.x*.06);p+=transpose(uTurn)*vec3(0.,-.85*u*u,0.)/uBig;}return true;}
void main(){int k=int(aP.w+.5);vec3 p=aP.xyz,n=aN.xyz;
  if(uAct.x>2.5){bool on=span(p,n,k);lay(p,n,k<3?1.:0.,1.);vL=aP.xyz;if(!on)gl_Position=vec4(9.,9.,9.,1.);return;}
  if(uAct.x>1.5){if(k==0&&p.y<-.42)k=p.x<-.2?4:3;vec4 w=uLoose[k];if(dot(w.xyz,w.xyz)>1e-4){p-=HM[k];p.xy=trn(p.xy,w.w);n.xy=trn(n.xy,w.w);p+=HM[k]+w.xyz;}hen(p,n,k);lie(p,n,k,uBe.x,uBe.y);}else if(uAct.x>.5)swim(p,n);else p.z+=k<16?uPull[k>>2][k&3]:0.;
  lay(p,n,aP.w,aN.w);if(uAct.x>.5)vL=aP.xyz;}`;
// somebody, in the middle of a step
const POSE = `${HEAD}uniform highp sampler2D uFolk;uniform float uStep,uKeys,uLean,uKin;uniform vec3 uBuild;${PUT}
float r_(float k){return fract(sin(uKin*k+k*.7)*43758.5453);}
int n_,a_,b_;float f_;void when(){n_=int(uKeys);f_=fract(uStep)*uKeys;a_=int(f_)%n_;b_=(a_+1)%n_;f_=fract(f_);}
// bent at the neck, bent at the hips, of this build, leaning; no two are of one build
void hold(inout vec3 p,inout vec3 q){float h=-uBuild.y*smoothstep(1.38,1.50,p.y),l=-uBuild.z*smoothstep(.90,1.12,p.y);vec2 c=vec2(-.02,1.42);mat2 m=mat2(cos(h),sin(h),-sin(h),cos(h));p.xy=c+m*(p.xy-c);q.xy=m*q.xy;c=vec2(0.,.95);m=mat2(cos(l),sin(l),-sin(l),cos(l));if(p.y>.9){p.xy=c+m*(p.xy-c);q.xy=m*q.xy;}
  p.xz*=uBuild.x;if(uKin>.5)p*=vec3(.90+.22*r_(4.3),.92+.12*r_(7.1),.90+.22*r_(4.3));{float a=cos(uLean),b=sin(uLean);mat2 r=mat2(a,b,-b,a);p.yz=r*p.yz;q.yz=r*q.yz;}}`;
const FOLK = `${POSE}
void main(){when();int i=gl_VertexID;vec4 z=texelFetch(uFolk,ivec2(i,a_),0);vec3 p=mix(z.xyz,texelFetch(uFolk,ivec2(i,b_),0).xyz,f_),q=normalize(mix(texelFetch(uFolk,ivec2(i,a_+n_),0).xyz,texelFetch(uFolk,ivec2(i,b_+n_),0).xyz,f_)+1e-7);
  // hair: the scalp grows outwards and back, in tufts (what the facings of a body point at is its inside)
  if(z.w>.01){float s=r_(9.7),L=z.w*(s<.14?.003:.012+.034*s*s),j=float(i);p-=q*L*(.75+.5*sin(j*1.7)*sin(j*.37))+vec3(-.45,-.20,0.)*L;}
  hold(p,q);lay(p,q,0.,1.);vL=texelFetch(uFolk,ivec2(i,0),0).xyz;vC=vec2(0.,-1.);}`.replace('out float vA;', 'out float vA;out vec2 vC;');
// the mantle they wear, from the shoulders to the knees: a sheet hung on the middle of the chest and of the hips, which falls in folds and lags behind the step (the grains of js/gl/places.js wear the same one)
export const ROUND = 72, DOWN = 16;
const MANTLE = `${POSE}
vec3 T_,H_;vec3 mid(int o){vec3 v;for(int i=0;i<3;i++)v[i]=mix(texelFetch(uFolk,ivec2(o+i,a_+n_),0).w,texelFetch(uFolk,ivec2(o+i,b_+n_),0).w,f_);return v;}
float fold(float a,float t){float w=6.28318*uStep;return sin(a*7.+t*2.2+uKin*3.+.7*sin(w+t*4.))+.5*sin(a*13.-t*3.1-w+uKin);}
vec3 at(float a,float t){float fo=fold(a,t),ba=.5-.5*cos(a),lag=t*t*(.13+.12*r_(5.1));vec2 r=mix(vec2(.085,.13),mix(vec2(.155,.225),vec2(.24,.27),t),smoothstep(0.,.10,t))*(1.+(.02+.13*t)*fo*.6);vec3 up=T_-H_,c=T_+up*.22*(1.-smoothstep(0.,.12,t))+(t<.42?-up*t/.42:-up-vec3(0.,(t-.42)*.92,0.));return c+vec3(cos(a)*r.x-lag*(.5+ba)+.03*t*sin(6.28318*uStep*2.-t*5.+uKin),0.,sin(a)*r.y);}
void main(){when();T_=mid(0);H_=mid(3);int i=gl_VertexID,c=i/6,k=i%6;ivec2 g=ivec2(c%${ROUND},c/${ROUND})+ivec2(k==1||k==2||k==4?1:0,k==2||k==4||k==5?1:0);float a=float(g.x)*${(6.283185307 / ROUND).toFixed(8)},t=float(g.y)/${DOWN}.;t*=.55+.45*t;
  vec3 p=at(a,t),q=normalize(cross(at(a,t+.02)-p,at(a+.03,t)-p));if(dot(q.xz,vec2(cos(a),sin(a)))<0.)q=-q;hold(p,q);lay(p,q,0.,.55+.40*smoothstep(-1.2,1.2,fold(a,t)));vL=vec3(p.x,p.y,p.z);vC=vec2(a,t);}`.replace('out float vA;', 'out float vA;out vec2 vC;');
// both are made of dust, and dust doesn't hold everywhere: the hem frays, a grain at a time
const WORN = `${HEAD}${NOISE}in vec3 vN,vL,vW;in vec2 vC;in float vA;flat in float vK;uniform vec2 uDry;uniform float uKin;layout(location=0) out vec4 a;layout(location=1) out vec4 b;
void main(){if(uDry.x*(vW.y+uDry.y)<0.)discard;if(vC.y>=0.){vec2 g=vec2(vC.x*38.2,vC.y*190.);float w=smoothstep(.58,1.,vC.y+.42*(n3(vec3(cos(vC.x)*2.6,vC.y*5.,sin(vC.x)*2.6)+uKin*3.)-.5));if(h2(floor(g)+uKin)<w*1.05)discard;}vec3 n=normalize(vN);if(dot(n,vW)>0.)n=-n;a=vec4(n,length(vW));b=vec4(vL,vK+clamp(vA,0.,1.)*.9);}`;
const SKIN = `${HEAD}in vec3 vN,vL,vW;in float vA;flat in float vK;uniform vec2 uDry;uniform float uFlip;layout(location=0) out vec4 a;layout(location=1) out vec4 b;
void main(){if(uDry.x*(vW.y+uDry.y)<0.)discard;vec3 n=normalize(vN);if(dot(n,vW)>0.&&gl_FrontFacing==(uFlip<0.))n=-n;a=vec4(n,length(vW));b=vec4(vL,vK+clamp(vA,0.,1.)*.9);}`;

/* turned first on itself, then round, then up: the three angles the grains use too */
const turned = ([y = 0, x = 0, z = 0] = []) => {
  const [cy, sy, cx, sx, cz, sz] = [y, x, z].flatMap((a) => [Math.cos(a), Math.sin(a)]), out = [];
  for (const v of [[1, 0, 0], [0, 1, 0], [0, 0, 1]]) { let [a, b, c] = v; [a, b] = [a * cz - b * sz, a * sz + b * cz]; [a, c] = [a * cy - c * sy, a * sy + c * cy]; [b, c] = [b * cx - c * sx, b * sx + c * cx]; out.push(a, b, c); } return out;
};
// of every part of a thing: its middle, and how long it is
const spans = new Set(['bridge', 'truss']), middles = (P) => { const lo = [], hi = [], out = new Float32Array(224); for (let i = 0; i < P.length; i += 4) { const k = P[i + 3], a = lo[k] ||= [9, 9, 9], b = hi[k] ||= [-9, -9, -9]; for (let q = 0; q < 3; q++) { a[q] = Math.min(a[q], P[i + q]); b[q] = Math.max(b[q], P[i + q]); } } lo.forEach((a, k) => out.set([0, 1, 2].map((q) => (a[q] + hi[k][q]) / 2).concat(hi[k][0] - a[0]), k * 4)); return out; }, NOMID = new Float32Array(224);
const loose = new Set(['hen', 'hens']), STILL = new Float32Array(16), HOME = new Float32Array(28), NONE = [0, 0, 0, 0];
export function createSolids(gl, make) {
  const have = new Map(); let thing, folk, mantle, bare, T = null;
  const buf = (kind, x) => { const b = gl.createBuffer(); gl.bindBuffer(kind, b); gl.bufferData(kind, x, gl.STATIC_DRAW); return b; };
  async function open(id) {
    const e = { ok: false }, v = id[0] === '@' ? await corners(id.slice(1)) : await bones(id); e.vao = gl.createVertexArray(); gl.bindVertexArray(e.vao);
    if (id[0] === '@') { folk ||= make(FOLK, WORN); mantle ||= make(MANTLE, WORN); bare ||= gl.createVertexArray(); const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, v.n, v.k * 2, 0, gl.RGBA, gl.FLOAT, v.P); for (const q of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, q, gl.NEAREST); buf(gl.ELEMENT_ARRAY_BUFFER, v.I); e.n = v.I.length; e.at = t; e.k = v.k; e.worn = v.worn; }
    else { thing ||= make(THING, SKIN); buf(gl.ARRAY_BUFFER, v.P); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 0, 0); buf(gl.ARRAY_BUFFER, v.N); gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 4, gl.BYTE, true, 0, 0); // a thing that comes apart has nothing between its pieces
      const I = loose.has(id) ? v.T.filter((_, i) => { const j = i - i % 3, k = v.P[v.T[j] * 4 + 3]; return v.P[v.T[j + 1] * 4 + 3] === k && v.P[v.T[j + 2] * 4 + 3] === k; }) : v.T; buf(gl.ELEMENT_ARRAY_BUFFER, I); e.n = I.length; if (spans.has(id)) e.mid = middles(v.P); }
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
    // list: { of, at, big, turn: [round, up, lean], who, only: which parts, as bits, pull: how far each part is drawn out, dry: 1 or -1, to keep only what is above the water, or under it, act: [1 swims, phase, bend, how much] or [2 walks as a hen, step, how much, pecking], be: [1 standing, 0 lying in pieces, whose, where it looks, breath], loose: where the pieces of it still are } flip: -1, for what lies upside down in the water; act [3 a span of the bridge, how far it is folded, for how long it has been falling, which], be [how much of it has rusted away]; and for people and birds also { step, wide, nod, bow, lean }
    draw([W, H], list, L) {
      const t = sheets(W, H), zero = new Float32Array(4); gl.bindFramebuffer(gl.FRAMEBUFFER, t.f); gl.viewport(0, 0, W, H); gl.disable(gl.BLEND); gl.clearBufferfv(gl.COLOR, 0, zero); gl.clearBufferfv(gl.COLOR, 1, zero); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.clear(gl.DEPTH_BUFFER_BIT);
      for (const o of list) {
        const e = have.get(o.of)?.x, p = o.of[0] === '@' ? folk : thing; if (!e || !p.ready()) continue;
        const say = { uCam: L.m, uRo: L.ro, uF: L.f, uRes: [W, H], uTurn: turned(o.turn), uAt: o.at, uBig: o.big ?? 1, uWho: o.who || 0, uDry: [o.dry || 0, L.ro[1]], uOnly: o.only ?? -1, 'uPull[0]': o.pull || STILL, uAct: o.act || NONE, uBe: o.be || NONE, 'uLoose[0]': o.loose || HOME, 'uMid[0]': e.mid || NOMID, uFlip: o.flip || 1, uLean: o.lean || 0, uFolk: e.at, uKeys: e.k, uStep: o.step || 0, uBuild: [o.wide ?? 1, o.nod || 0, o.bow || 0], uKin: o.kin ?? (o.who || 0) % 128 };
        if (p.use(say)) { gl.bindVertexArray(e.vao); gl.drawElements(gl.TRIANGLES, e.n, gl.UNSIGNED_SHORT, 0); }
        if (e.worn && !o.plain && mantle.ready() && mantle.use(say)) { gl.bindVertexArray(bare); gl.drawArrays(gl.TRIANGLES, 0, ROUND * DOWN * 6); }
      }
      gl.disable(gl.DEPTH_TEST); gl.bindVertexArray(null); return { uSkinA: t.a, uSkinB: t.b };
    },
  };
}
