// What is under the face, and what keeps it going: a skull, a heart, the cage it hangs in. Whole things, scanned from real ones,
// drawn as a few hundred thousand grains of light that lie on their skin, so they can be turned all the way round.
// The skin itself is drawn first, unseen, only so that a grain knows when it is behind something.
import { HEAD } from './common.js';
import { MARKS } from '../faces.js';
import { bones } from './body.js';

/* how much of a face has gone through to the bone at this point of its picture. Both the face and the skull ask here, so they meet without a gap */
export const FLESH = `
float fh(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float fn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(fh(i),fh(i+vec2(1,0)),f.x),mix(fh(i+vec2(0,1)),fh(i+1.),f.x),f.y);}
float bare(vec2 u,float k,float t,float s){if(k<=0.)return -1.;if(k>=1.)return 1.;vec2 d=vec2(cos(s*1.7+.6),sin(s*1.7+.6));vec2 q=u*vec2(4.2,5.6)+s*3.1;q+=.35*vec2(sin(q.y*2.+t*.23),cos(q.x*2.-t*.19));
  float n=.62*fn(q+vec2(0.,t*.06))+.24*fn(q*2.3-t*.05)+.10*fn(q*6.1)+.04*fn(q*17.);n=mix(n,.5+dot(u-.5,d)*1.5,.42);return (k*1.24-.12-n)*7.;}`;

/* how each of them moves, before anybody turns it. aK: which part of it this is */
const BODY = `${HEAD}${FLESH}
layout(location=1) in vec4 aP;layout(location=2) in vec4 aN;
uniform vec4 uBox,uHow,uFit;uniform vec3 uTurn;uniform vec2 uRes;uniform float uT,uKind,uSeed,uBone,uTuck;
mat2 R(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
// lub, and then dub: the two halves of a beat, as a real one is timed
float hump(float x,float a,float w){x=(fract(x-a+.5)-.5)/w;return exp(-x*x);}
void bend(inout vec3 p,inout vec3 n,float k){
  if(uKind<.5){if(k>.5){float a=-uHow.x*.42;vec3 c=vec3(0.,-.11,.055);mat2 m=R(a);p-=c;p.yz=m*p.yz;p+=c;n.yz=m*n.yz;}}
  else if(uKind<1.5){float b=uHow.y,at=hump(b,.06,.055),ve=hump(b,.20,.075),w=smoothstep(.16,-.12,p.y+p.x*.25);vec3 ax=normalize(vec3(.42,-.86,.28)),c=vec3(.02,-.10,.02);
    float big=k<.5||k>3.5?1.:0.;vec3 q=p-c;float l=dot(q,ax);vec3 r=q-ax*l;float s=w*ve;q=ax*l*(1.-.085*s)+r*(1.-.17*s);float g=.30*s*(l+.2);vec3 e=cross(ax,q);q=q*cos(g)+e*sin(g)+ax*dot(ax,q)*(1.-cos(g));
    p=mix(p,c+q,max(big,w));if(k>.5&&k<1.5)p-=n*(.030*at-.022*ve);if(k>1.5&&k<3.5)p+=n*.020*hump(b-(p.y-.1)*.16,.27,.07);p.y+=.022*ve;}
  else{float b=.5+.5*sin(uHow.y*6.2832),o=smoothstep(.45,-.25,p.y)*(k>1.5?0.:1.);p.x*=1.+.055*b*o;p.z+=.05*b*o*smoothstep(-.1,.25,p.z);p.y+=.018*b*o;
    // it can also open, like two hands that were holding something
    float a=uHow.x*1.15*smoothstep(-.02,.16,p.z+.1)*(k>1.5?0.:1.);float sd=p.x<0.?-1.:1.;vec3 c=vec3(sd*.10,0.,-.16);p-=c;mat2 m=R(-a*sd);p.xz=m*p.xz;n.xz=m*n.xz;p+=c;}}
vec3 lay(vec3 p){return vec3(p.xy*uFit.xy+vec2(0.,uFit.z),p.z*uFit.x+uFit.w);}
vec3 spin(vec3 p){p.xz=R(-uTurn.x)*p.xz;float c=cos(uTurn.y),s=sin(uTurn.y);p=vec3(p.x,p.y*c-p.z*s,p.y*s+p.z*c);p.xy=R(uTurn.z)*p.xy;return p;}
vec4 seen(vec3 p){float z=1.9/(1.9-p.z);return vec4(uBox.xy+p.xy*z*uBox.z*2.*vec2(uRes.y/uRes.x,1.),-p.z*.55,1.);}`;

const SKIN_V = `${BODY}
void main(){vec3 p=aP.xyz,n=aN.xyz;bend(p,n,aP.w);p=lay(p);if(uTuck<.5)p*=mix(.86,1.,uHow.w);gl_Position=seen(spin(p));}`;
const SKIN_F = `${HEAD}out vec4 o;void main(){o=vec4(gl_FragCoord.z);}`;

const V = `${BODY}
uniform sampler2D uSkin;uniform vec3 uTint;uniform vec4 uLive;uniform float uPx;out vec3 vC;
float r1(float n){return fract(sin(n)*43758.5453);}
vec3 hue(float x){x=fract(x)*5.;vec3 a=vec3(.04,.10,1.),b=vec3(.42,.03,.95),c=vec3(1.,.03,.30),d=vec3(1.,.36,.05),e=vec3(.02,.62,.70);float f=smoothstep(0.,1.,fract(x));return x<1.?mix(a,b,f):x<2.?mix(b,c,f):x<3.?mix(c,d,f):x<4.?mix(d,e,f):mix(e,a,f);}
void off(){gl_Position=vec4(9.);gl_PointSize=1.;vC=vec3(0.);}
void main(){float id=float(gl_VertexID),a=fract(id*.61803399),b=r1(id*.0131+3.),c=r1(id*.0277+7.),k=aP.w,here=uLive.x,ao=aN.w,eyes=uLive.z;vec3 p=aP.xyz,n=aN.xyz,p0=p;
  float bone=1.;vec2 u=vec2(0.);if(uBone>=0.){vec3 q=lay(p);u=vec2(q.x/.75+.5,.5-q.y);bone=bare(u,uBone,uT,uSeed);if(bone<-.35){off();return;}}
  bend(p,n,k);p=lay(p);
  // some of it never quite holds: grains leave the edges, climb and go out
  float w=c*40.+uT*.35,gone=1.-smoothstep(c*.62,c*.62+.38,here);vec3 fly=vec3(sin(w+p.y*7.),cos(w*1.3+p.x*6.)+.6,sin(w*.7)*1.2)*.5;
  float end=uKind>.5&&uKind<1.5&&k>1.5&&k<3.5?max(smoothstep(.26,.50,p0.y),max(smoothstep(-.36,-.49,p0.y),smoothstep(.24,.39,abs(p0.x)))):0.;float loose=step(1.-(uKind<.5?.05:.035)-.42*end,b),l=fract(a*7.+uT*(.05+.07*c)),fade=1.;if(loose>0.){p+=vec3(.085*sin(p.y*9.+l*7.+uT*.6+c*2.)*l*2.,l*l*.55,.1*l*sin(l*5.+c*9.));fade=(1.-l)*(1.-l)*sqrt(l)*2.4;}
  if(loose<1.&&c<end*1.05){off();return;}
  p+=fly*gone*gone+.0012*vec3(sin(uT*1.7+a*40.),cos(uT*1.3+b*40.),0.);
  if(uBone>=0.&&bone<.5)p+=n*(.5-bone)*.02*c;
  vec3 P=spin(p),N=normalize(spin(n));vec4 s=seen(P);
  // behind something? then only a breath of it comes through
  float mine=s.z*.5+.5,front=textureLod(uSkin,s.xy*.5+.5,0.).r,hid=loose>0.||gone>.02?1.:mix(uLive.y,1.,smoothstep(.016,.007,mine-front)*smoothstep(-.05,.12,N.z));
  float z=1.9/(1.9-P.z);gl_Position=vec4(s.xy,0.,1.);
  vec3 L=normalize(uKind<.5?vec3(-.74,.40,.52):vec3(-.55,.62,.62));float d=max(dot(N,L),0.);d=mix(d,d*d,.8);float fill=max(dot(N,normalize(vec3(.8,-.15,.25))),0.),rim=pow(1.-abs(N.z),2.6),shade=smoothstep(.16,.86,ao);
  float sp=pow(max(dot(reflect(-L,N),vec3(0,0,1)),0.),26.);
  vec3 col;float lum=0.;
  if(uKind<.5){
    lum=(d*1.25+fill*.10)*mix(shade,shade*shade,.6)+sp*.40*shade;float ln=abs(fract((p0.y*.92+p0.z*.22+.012*sin(p0.x*9.))*92.)-.5)*2.,cut=smoothstep(0.,.32,lum*1.25+.10-ln*.55);
    vec3 film=mix(vec3(.10,.17,.42),uTint*.9,.5+.5*sin(p0.z*5.+p0.y*4.-uT*.35));col=mix(film,vec3(1.,.95,.89),smoothstep(.10,.70,lum))*(pow(lum,1.75)*1.15)*mix(.30,1.,cut)+film*(rim*.40+.05*max(N.x,0.))*shade;
    // something is still looking out
    for(int i=0;i<2;i++){vec3 e=p0-vec3(i==0?-.128:.128,.03,.13);float q=dot(e,e),rim2=smoothstep(.060,.018,q);col*=1.-.80*rim2*smoothstep(.34,.20,p0.z);col+=(uTint*.45+vec3(1.,.13,.02))*exp(-q*230.)*eyes*(.75+.25*sin(uT*1.3+uSeed+float(i)*.4))*1.5;}
    if(k>.5)col*=1.+uHow.x*.3;
  }else if(uKind<1.5){
    float bt=uHow.y,ve=hump(bt,.20,.09),at=hump(bt,.06,.06);
    // the wave that tells it to close, from the top to the point and back up
    float road=(.35-p0.y)*.55,wv=exp(-pow((fract(bt+.02-road*.5+.5)-.5)*13.,2.));
    lum=(d*.9+fill*.16)*mix(.25,1.,shade)+sp*.55;
    float wet=pow(max(dot(reflect(-L,normalize(N+.22*vec3(sin(p0.y*61.+p0.x*23.),cos(p0.x*57.-p0.z*31.),0.))),vec3(0,0,1)),0.),18.);lum=(d*1.15+fill*.10)*mix(.12,1.,shade*shade);
    vec3 mus=mix(vec3(.10,.0,.025),vec3(.86,.055,.045),smoothstep(.02,.62,lum));mus=mix(mus,vec3(1.,.42,.26),smoothstep(.62,1.2,lum));
    float fib=.5+.5*sin((p0.y*1.1+p0.x*.9+p0.z*.4)*150.+6.*sin(p0.x*11.+p0.z*7.)),fat=smoothstep(.55,.8,fn(p0.xy*9.+p0.z*5.)*.6+.4*fn(p0.yz*23.));
    if(k<.5)col=mus*(.10+lum)*mix(.45,1.15,fib)+vec3(.55,.36,.16)*fat*lum*.35+vec3(1.,.13,.05)*ve*.16*shade;
    else if(k<1.5)col=mix(mus,vec3(.40,.02,.16)*(.2+lum*1.4),.5)*(.10+lum)*mix(.5,1.1,fib)+vec3(.6,.38,.2)*fat*lum*.3+vec3(1.,.1,.25)*at*.14*shade;
    else if(k<2.5)col=mix(vec3(.26,.008,.02),vec3(1.,.36,.20),smoothstep(.05,.95,lum))*(.08+lum)+vec3(1.,.35,.1)*hump(bt-(p0.y-.1)*.16,.27,.05)*.55*(.3+lum);
    else if(k<3.5)col=mix(vec3(.05,.01,.16),vec3(.42,.26,.72),smoothstep(.05,.95,lum))*(.08+lum);
    else if(k<4.5)col=mix(vec3(.9,.20,.06),vec3(1.,.80,.50),smoothstep(.1,.8,lum))*(.38+lum)+vec3(1.,.62,.25)*wv*1.9;
    else col=mix(vec3(.16,.08,.55),vec3(.55,.52,1.),smoothstep(.1,.8,lum))*(.22+lum*.7);
    col+=vec3(1.,.82,.72)*wet*.55*shade+hue(.36+.10*sin(p0.y*7.+uT*.4)+.08*N.x)*rim*.30*mix(.2,1.,shade)+vec3(1.,.5,.2)*wv*.10*shade;col*=.90+.42*ve;
  }else{
    lum=(d*.9+fill*.14)*shade+sp*.25;vec3 film=mix(vec3(.10,.17,.42),uTint*.8,.5+.5*sin(p0.y*7.-uT*.35));float ln=abs(fract((p0.y+p0.z*.3)*88.)-.5)*2.;
    col=mix(film,vec3(1.,.95,.89),smoothstep(.10,.75,lum))*pow(lum,1.2)*mix(.5,1.,smoothstep(0.,.3,lum*1.2+.1-ln*.5))+film*rim*.36;if(k>.5&&k<1.5)col=mix(col,film*(.2+lum),.45);
    // lit from inside by what it holds
    float g=exp(-dot(p0-vec3(.07,.06,.08),p0-vec3(.07,.06,.08))*14.);col+=vec3(1.,.13,.05)*g*eyes*(.18+.7*max(dot(-normalize(p0-vec3(.07,.06,.08)),n),0.));
  }
  // where skin has just let go of bone there is an ember
  if(uBone>=0.){float e=exp(-pow((bone-.1)*3.2,2.));col=col*smoothstep(-.35,.5,bone)+(uTint*.8+vec3(.5,.14,.02))*e*(.10+.35*c)*(.4+lum);}
  if(loose>0.)col=mix(col,uKind>.5&&uKind<1.5?vec3(1.,.16,.07):uTint*.6+.25,.4)*fade;
  float px=uPx*z,sz=clamp(px,1.,5.);gl_PointSize=sz;vC=col*hid*(1.-gone)*uLive.w*min(px*px,1.)*1.22;if(uBone<0.&&here<.01)off();}`;
const F = `${HEAD}in vec3 vC;out vec4 o;void main(){vec2 d=gl_PointCoord-.5;o=vec4(vC*smoothstep(.5,.16,length(d)),0.);}`;

const KIND = { skull: 0, heart: 1, ribs: 2 }, WIDE = { skull: .52, heart: .42, ribs: .40 };
/* a skull laid behind a face: its sockets behind the eyes, its chin behind the chin */
export const fit = (m) => { const h = (m.er[0] - m.el[0]) * .375 / .147, v = (m.ch - m.el[1]) / .535; return [h, v, .5 - m.el[1] - .035 * v, .095 - .36 * h]; };

export function createRelics(gl, make, wake) {
  let grain = null, skin = null; const have = new Map(); let D = null;
  const load = (id) => {
    if (have.has(id)) return have.get(id); const e = { ok: false }; have.set(id, e); grain ||= make(V, F); skin ||= make(SKIN_V, SKIN_F);
    bones(id).then((m) => {
      const buf = (kind, x) => { const b = gl.createBuffer(); gl.bindBuffer(kind, b); gl.bufferData(kind, x, gl.STATIC_DRAW); return b; }, vao = (p, n, w) => {
        const v = gl.createVertexArray(); gl.bindVertexArray(v); buf(gl.ARRAY_BUFFER, p); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 0, 0); buf(gl.ARRAY_BUFFER, n); gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 4, gl.BYTE, true, 0, 0); if (w) buf(gl.ELEMENT_ARRAY_BUFFER, w); gl.bindVertexArray(null); return v; };
      e.skin = vao(m.P, m.N, m.T); e.nt = m.T.length; e.grains = vao(m.gP, m.gN); e.n = m.gN.length / 4; e.ok = true; wake();
    }, () => { /* the place stands without it */ });
    return e;
  };
  function depth(W, H) {
    const w = Math.max(64, W >> 1), h = Math.max(64, H >> 1); if (D && D.w === w && D.h === h) return D; if (D) { gl.deleteTexture(D.t); gl.deleteFramebuffer(D.b); gl.deleteRenderbuffer(D.d); }
    const t = gl.createTexture(), b = gl.createFramebuffer(), d = gl.createRenderbuffer(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.R16F, w, h); for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.NEAREST); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
    gl.bindFramebuffer(gl.FRAMEBUFFER, b); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); gl.bindRenderbuffer(gl.RENDERBUFFER, d); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, d); return D = { t, b, d, w, h };
  }
  return {
    load,
    // each: {relic, x, y, h, here, gain, turn: [round, up, lean], open, beat, eyes, through, bone, id: whose skull}
    draw(target, res, list, t, tint, share) {
      for (const f of list) {
        const e = load(f.relic); if (!e.ok || f.here < .004 || !grain.ready() || !skin.ready()) continue;
        const m = f.bone != null && f.bone < 2 ? MARKS[f.id] : null, d = depth(res[0], res[1]), n = Math.round(Math.min(e.n, e.n * share, Math.max(9000, (f.h * res[1]) ** 2 * 1.5))), L = m ? fit(m) : [1, 1, 0, 0];
        const u = { uBox: [f.x * 2 - 1, f.y * 2 - 1, f.h, 0], uRes: res, uTurn: [f.turn?.[0] || 0, f.turn?.[1] || 0, f.turn?.[2] || 0], uHow: [f.open || 0, f.beat || 0, 0, f.here > .97 ? 1 : 0], uFit: L, uT: t, uKind: KIND[f.relic], uSeed: f.seed || 0, uBone: m ? f.bone : -1, uTuck: 0 };
        gl.bindFramebuffer(gl.FRAMEBUFFER, d.b); gl.viewport(0, 0, d.w, d.h); gl.clearBufferfv(gl.COLOR, 0, [1, 1, 1, 1]); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.clear(gl.DEPTH_BUFFER_BIT); gl.disable(gl.BLEND);
        if (skin.use(u)) { gl.bindVertexArray(e.skin); gl.drawElements(gl.TRIANGLES, e.nt, gl.UNSIGNED_SHORT, 0); } gl.disable(gl.DEPTH_TEST);
        gl.bindFramebuffer(gl.FRAMEBUFFER, target); gl.viewport(0, 0, res[0], res[1]); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
        const side = f.h * res[1] * Math.sqrt(L[0] * L[1]), px = Math.sqrt(side * side * WIDE[f.relic] * 2.3 / n) * 2.1;
        if (grain.use({ ...u, uSkin: d.t, uTint: tint, uLive: [f.here, f.through ?? .05, f.eyes ?? .6, f.gain ?? 1], uPx: px })) { gl.bindVertexArray(e.grains); gl.drawArrays(gl.POINTS, 0, n); }
        gl.disable(gl.BLEND); gl.bindVertexArray(null);
      }
    },
  };
}
