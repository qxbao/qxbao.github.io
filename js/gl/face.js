// Someone steps out of the dark: a face made of grains, near enough to blink, turn to you and move its lips.
// Each picture (img/f) holds the light of a face on the left and, small on the right, how far every part of it stands forward.
import { decoded } from './breath.js';
import { HEAD } from './common.js';
import { MARKS } from '../faces.js';
import { FLESH } from './relic.js';

const V = `${HEAD}${FLESH}
uniform sampler2D uFace;uniform ivec2 uGrid;uniform vec4 uBox,uEyes;uniform vec4 uMouth;uniform vec4 uLive;uniform vec2 uRes,uTurn;uniform vec3 uRoll;uniform float uAsp;uniform float uBone,uT,uEw,uFw,uSeed,uGhost;uniform vec3 uTint;out vec3 vC;
float r2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
void main(){int id=gl_VertexID;vec2 g=vec2(id%uGrid.x,id/uGrid.x);float a=r2(g+uSeed),b=r2(g+71.3),c=r2(g+17.9);
  vec2 u=(g+vec2(a,b))/vec2(uGrid);float L=textureLod(uFace,vec2(u.x*.6667,u.y),0.).r,D=textureLod(uFace,vec2(.6667+u.x*.3333,u.y*.5),0.).r;
  float here=uLive.x,say=uLive.y,blink=uLive.z;
  // eyelids: skin drawn down over the eye
  for(int i=0;i<2;i++){vec2 e=(u-(i==0?uEyes.xy:uEyes.zw))/vec2(uEw,uEw*.42);if(dot(e,e)<1.25&&e.y<blink*2.4-1.2)L=mix(L,.40-.16*e.y,smoothstep(1.25,.8,dot(e,e)))+.25*smoothstep(.25,.0,abs(e.y-(blink*2.4-1.2)))*step(.02,blink);}
  float bone=bare(u,uBone,uT,uSeed);if(bone>.35)L=0.;
  if(L<.035){gl_Position=vec4(9.);gl_PointSize=1.;vC=vec3(0);return;}
  // the jaw is one piece; the neck gives way under it
  vec2 m=u-uMouth.xy;float jaw=smoothstep(uFw*1.05,uFw*.35,abs(m.x))*smoothstep(uMouth.w+.11,uMouth.w,u.y);float open=say*.034;
  float lip=smoothstep(uMouth.z*1.25,uMouth.z*.35,abs(m.x));vec2 q=u;if(m.y>0.)q.y+=open*jaw*mix(.45,1.,lip);else q.y-=open*.28*lip*smoothstep(-.05,0.,m.y);q.x-=m.x*say*.10*lip*smoothstep(.07,.0,abs(m.y));
  // cut like a banknote: lines that follow the form and swell where there is light
  float ln=abs(fract((u.y+D*.13+.012*sin(u.x*9.))*118.)-.5)*2.;float cut=smoothstep(.0,.30,L*1.25+.10-ln*.55);
  vec3 p=vec3((q.x-.5)*uAsp,.5-q.y,(D-.45)*.27);{vec2 o=p.xy-uRoll.yz;float cr=cos(uRoll.x),sr=sin(uRoll.x);p.xy=uRoll.yz+mat2(cr,sr,-sr,cr)*o;}
  // some of whoever it is never quite arrives
  float gone=1.-smoothstep(c*.62,c*.62+.38,here);float w=c*40.+uT*.35;vec3 fly=vec3(sin(w+p.y*7.),cos(w*1.3+p.x*6.)+.6,sin(w*.7)*1.2)*.5;
  // smoke: what is at the edge of someone, and in the dark of them, does not hold. It climbs, winds and goes out
  float edge=smoothstep(.34,.06,D)+.35*smoothstep(.30,.05,L);float rest=step(1.-.06-.42*edge,b);float l=fract(a*7.+uT*(.05+.07*c));
  if(rest>0.){float h=l*l*.62;p.x+=.085*sin(p.y*9.+l*7.+uT*.6+c*2.)*l*2.+.05*l*sign(p.x);p.y+=h;p.z+=.10*l*sin(l*5.+c*9.);L=max(L,.42)*(1.-l)*(1.-l)*sqrt(l)*3.;}
  // now and then a cold breath runs down through them, and what it touches slips aside
  float br=fract(uT*.085+uSeed*.137)*1.9-.35,slip=exp(-pow((u.y-br)*17.,2.));p.x+=slip*.007*(uGhost>.5?-5.:1.);p.z+=slip*.03;
  p.xz+=vec2(.0045,.010)*sin(vec2(u.y*21.+uT*.9,u.y*13.-uT*.7+u.x*6.));
  if(uBone>0.&&bone>-1.2){float k=smoothstep(-1.2,.3,bone);p+=vec3(sin(w+p.y*9.),1.2+cos(w),1.)*k*k*.05*c;L*=1.-.6*k;}
  p+=fly*gone*gone+.0014*vec3(sin(uT*1.7+a*40.),cos(uT*1.3+b*40.),0.);
  float cy=cos(uTurn.x),sy=sin(uTurn.x),cx=cos(uTurn.y),sx=sin(uTurn.y);p=vec3(p.x*cy+p.z*sy,p.y,-p.x*sy+p.z*cy);p=vec3(p.x,p.y*cx-p.z*sx,p.y*sx+p.z*cx);
  float z=1.9/(1.9-p.z);vec2 s=uBox.xy+p.xy*z*uBox.z*2.*vec2(uRes.y/uRes.x,1.);gl_Position=vec4(s,0.,1.);
  float px=uBox.z*uRes.y/float(uGrid.y);gl_PointSize=clamp(px*(1.25+.9*L)*z,1.,6.);
  // the other one in there: a second face a moment behind the first, larger, and further off the harder they speak
  if(uGhost>.5){float k=1.10+.05*sin(uT*.43+uSeed)+say*.07;gl_Position.xy=mix(gl_Position.xy,uBox.xy+(gl_Position.xy-uBox.xy)*k+vec2(.075*sin(uT*.31+uSeed*.7),.022+.014*sin(uT*.51))*uBox.z*2.,1.);}
  // the voice travels outward from the mouth as light
  float d=length((u-uMouth.xy)*vec2(.75,1.)),wave=exp(-pow((d-fract(uT*.9)*.75)*13.,2.))*say;
  vec3 film=mix(vec3(.10,.17,.42),uTint*.9,.5+.5*sin(D*5.+u.y*4.-uT*.35));                       // two colours only: the cold, and the light of wherever they are
  vec3 skin=mix(film,vec3(1.,.95,.89),smoothstep(.10,.70,L));
  // embers where they look from
  float eye=0.;for(int i=0;i<2;i++){vec2 e=(u-(i==0?uEyes.xy:uEyes.zw))*vec2(.75,1.);eye+=exp(-dot(e,e)/(uEw*uEw*.10));}eye*=(1.-blink)*(.55+.45*sin(uT*1.1+uSeed)+say*.6);
  float far=min(px,1.)*min(px,1.);
  vC=(skin*(pow(L,1.45)*.92+.10*edge*L)*mix(.42,1.,cut)+uTint*wave*L*1.1+mix(uTint,vec3(1.,.9,.7),.35)*eye*.55+film*slip*L*.35)*(1.-gone)*uLive.w*far*1.3;if(uBone>0.)vC=vC*smoothstep(.35,-.5,bone)+(uTint*.8+vec3(.5,.14,.02))*exp(-pow((bone+.05)*3.,2.))*(.08+.4*c)*L*uLive.w*far;if(uGhost>.5)vC=film*dot(vC,vec3(.4))*(.30+.38*say)*(.35+.65*smoothstep(-.2,.9,sin(u.y*6.+uT*.5)));}`;
const F = `${HEAD}in vec3 vC;out vec4 o;void main(){vec2 d=gl_PointCoord-.5;o=vec4(vC*smoothstep(.5,.16,length(d)),0.);}`;

export function createFaces(gl, make, wake) {
  const p = make(V, F), pics = new Map(), empty = gl.createVertexArray();
  const load = (id) => { if (pics.has(id)) return pics.get(id); const e = { t: null }; pics.set(id, e); const img = new Image(); img.onload = async () => { try { await decoded(img); const b = await createImageBitmap(img); e.t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, e.t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, b); for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE); b.close(); wake(); } catch { /* the words stand without the face */ } }; img.src = `img/f/${id}.webp`; return e; };
  return {
    load,
    // each: {id, x, y, h (parts of the screen), here, say, blink, turn, gain}
    draw(target, res, list, t, tint, fine) {
      if (!list?.length || !p.ready()) return;
      gl.bindFramebuffer(gl.FRAMEBUFFER, target); gl.viewport(0, 0, res[0], res[1]); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
      for (const f of list) {
        const e = load(f.id), m = MARKS[f.id]; if (!e.t || !m || f.here < .004) continue;
        const rows = Math.round(Math.min(fine * (f.asp ? 1.3 : 1), Math.max(160, f.h * res[1] * (f.asp ? 1.35 : 1.05)))), asp = f.asp || .75, cols = Math.round(rows * asp);
        gl.bindVertexArray(empty);
        for (const g of [1, 0]) if (p.use({ uGhost: g, uFace: e.t, uBox: [f.x * 2 - 1, f.y * 2 - 1, f.h, 0], uEyes: [...m.el, ...m.er], uMouth: [...m.m, m.mw, m.ch], uLive: [f.here, f.say, f.blink, f.gain], uRes: res, uTurn: f.turn, uRoll: f.roll || [0, 0, 0], uAsp: asp, uT: t, uEw: m.ew, uFw: m.fw, uSeed: f.seed || 0, uBone: f.bone || 0, uTint: tint, uGrid: g ? [cols * .6 | 0, rows * .6 | 0] : [cols, rows] })) gl.drawArrays(gl.POINTS, 0, g ? (cols * .6 | 0) * (rows * .6 | 0) : cols * rows);
      }
      gl.disable(gl.BLEND);
    },
  };
}
