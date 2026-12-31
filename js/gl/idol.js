// One face made of everybody who was ever sure of something. It is cut into pieces, and each piece keeps changing whose face it is.
// Struck long enough it breaks, and every piece falls towards a down of its own. The same grains can then be gathered into a sun.
// Nothing is stored between frames: where a grain is follows from the time since the blow and from where the hand has been.
import { decoded } from './breath.js';
import { HEAD } from './common.js';
const ALL = ['socrates', 'plato', 'pyrrho', 'eubulides', 'descartes', 'hobbes', 'leibniz', 'hume', 'reid', 'schopenhauer', 'nietzsche', 'bergson', 'libet', 'strawson', 'camus', 'demon'];

const V = `${HEAD}
uniform sampler2D uAtlas;uniform ivec2 uGrid;uniform vec4 uBox,uLive,uFate;uniform vec2 uTrail[12];uniform vec2 uRes,uTurn,uHit;uniform vec3 uSun,uTint;uniform float uT,uFlare;out vec3 vC;
float r2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec2 face(vec2 u,float k){u=clamp(u,.004,.996);vec2 c=vec2(mod(k,4.),floor(k*.25));return vec2(textureLod(uAtlas,(c+vec2(u.x*.6667,u.y))*.25,0.).r,textureLod(uAtlas,(c+vec2(.6667+u.x*.3333,u.y*.5))*.25,0.).r);}
mat2 ro(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
void main(){int id=gl_VertexID;vec2 g=vec2(id%uGrid.x,id/uGrid.x);float a=r2(g+3.),b=r2(g+71.3),c=r2(g+17.9);vec2 u=(g+vec2(a,b))/vec2(uGrid);
  float here=uLive.x,say=uLive.y,blink=uLive.z,blow=uLive.w,dead=uFate.x,gather=uFate.y,lit=uFate.z;
  // which piece this grain belongs to, and how near the edge of it
  vec2 G=vec2(5.,6.),q=u*G,ci=floor(q),cell=ci,mid=ci+.5;float A=9.,B=9.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 k=ci+vec2(x,y),m=k+.12+.76*vec2(r2(k+5.),r2(k+47.));float l=length(m-q);if(l<A){B=A;A=l;cell=k;mid=m;}else if(l<B)B=l;}mid/=G;float e=B-A;
  float s0=r2(cell+9.),s1=r2(cell+23.),s2=r2(cell+61.),turn=uT*.085+s0*7.,n=floor(turn);
  vec2 F=mix(face(u,floor(16.*r2(cell+n*3.7))),face(u,floor(16.*r2(cell+n*3.7+3.7))),smoothstep(.72,1.,fract(turn)));float L=F.x,D=F.y;
  vec2 eL=vec2(.395,.378),eR=vec2(.605,.378);
  for(int i=0;i<2;i++){vec2 o=(u-(i==0?eL:eR))/vec2(.05,.022);if(dot(o,o)<1.25&&o.y<blink*2.4-1.2)L=mix(L,.40-.16*o.y,smoothstep(1.25,.8,dot(o,o)));}
  vec2 m=u-vec2(.5,.553);float jaw=smoothstep(.24,.08,abs(m.x))*smoothstep(.775,.665,u.y),lip=smoothstep(.10,.03,abs(m.x));vec2 w=u;if(m.y>0.)w.y+=say*.034*jaw*mix(.45,1.,lip);else w.y-=say*.010*lip*smoothstep(-.05,0.,m.y);
  float ln=abs(fract((u.y+D*.13+.012*sin(u.x*9.))*150.)-.5)*2.,cut=smoothstep(0.,.30,L*1.25+.10-ln*.55);
  // the blow: cracks run outward from where the hand is, and what is behind shows through them
  float dh=length(mid-uHit),on=dead>0.?1.:smoothstep(dh*.95,dh*.95+.28,blow*1.18),gap=on*(.05+.10*blow);
  float rim=smoothstep(gap+.10,gap,e)*on;if(e<gap*.75)L=0.;
  vec3 p=vec3((w.x-.5)*.75,.5-w.y,(D-.45)*.30),o=vec3((mid.x-.5)*.75,.5-mid.y,.0);
  p.xy+=(mid-.5)*vec2(1.,-1.)*on*blow*.05;p+=vec3(s1-.5,s2-.5,s0-.5)*on*blow*.03*(1.+sin(uT*31.+s0*40.)*.25*blow);
  if(dead>0.){float t=.10*dead+.30*pow(max(dead-.8,0.),1.6);vec3 d=normalize(vec3(o.x*2.+(s0-.5),o.y*1.6+(s1-.5),.35+s2));float dn=s2*6.2832;
    p-=o;p.xy=ro((s0-.5)*t*3.)*p.xy;p.xz=ro((s1-.5)*t*4.5)*p.xz;p.yz=ro((s2-.5)*t*3.5)*p.yz;p+=o+d*t*.42+vec3(cos(dn),sin(dn),0.)*t*t*.10;
    // then the pieces forget that they were pieces
    float k=smoothstep(c*2.2,c*2.2+2.6,dead-1.1);p+=k*k*(vec3(sin(p.y*5.+uT*.31+a*9.),cos(p.x*4.-uT*.27+b*9.),sin(uT*.2+c*20.))*.34);L=mix(L,.20+.25*b,k);cut=mix(cut,1.,k);rim*=1.-k;}
  // smoke at the edges while it stands
  float edge=smoothstep(.34,.06,D),l=fract(a*7.+uT*(.05+.07*c));if(b>1.-.05-.34*edge&&dead<=0.){p.x+=.10*sin(p.y*9.+l*7.+uT*.6)*l*2.;p.y+=l*l*.5;L=max(L,.4)*(1.-l)*(1.-l)*sqrt(l)*3.;}
  float away=1.-smoothstep(c*.6,c*.6+.4,here);p+=vec3(sin(c*40.+p.y*7.),cos(c*52.),sin(c*31.))*away*away*.5;
  p.xz=ro(uTurn.x)*p.xz;p.yz=ro(-uTurn.y)*p.yz;p.z=min(p.z,1.25);
  float z=1.9/(1.9-p.z);vec2 asp=vec2(uRes.y/uRes.x,1.),s=uBox.xy+p.xy*z*uBox.z*2.*asp;
  vec3 skin=mix(mix(vec3(.13,.16,.40),uTint*.9,.5+.5*sin(D*5.+u.y*4.-uT*.3)),vec3(1.,.93,.82),smoothstep(.10,.70,L));
  float px=uBox.z*uRes.y/float(uGrid.y),size=px*(1.3+.9*L)*z;
  vec3 col=(skin*(pow(max(L,0.),1.4)*.95+.08*edge*L)*mix(.40,1.,cut)+vec3(1.5,.86,.34)*rim*(.35+blow*1.5)*step(.001,L))*(1.-away)*min(px,1.);
  float ey=0.;for(int i=0;i<2;i++){vec2 q_=(u-(i==0?eL:eR))*vec2(.75,1.);ey+=exp(-dot(q_,q_)/.00030);}col+=vec3(1.,.72,.36)*ey*(1.-blink)*(.5+say*.6+blow)*step(dead,.01)*L;
  // the ash follows the hand, some of it late; close in, it goes round; lit, it is a sun
  if(gather>0.){float k=smoothstep(a*.72,a*.72+.28,gather);float li=c*c*10.;int i0=int(li);vec2 at=mix(uTrail[i0],uTrail[min(i0+1,11)],fract(li));
    float r=mix(.035,.46,b*b)*mix(1.25,.80,gather),th=a*6.2832+uT*.055/pow(r+.02,1.45);vec3 f=vec3(cos(th)*r,sin(th)*r*(.22+.55*s0),sin(th)*r);f.xy=ro(.5+s1*.9)*f.xy;
    if(lit>0.){float ph=r2(g.yx+5.7)*6.2832,ct=r2(g*1.31+8.1)*2.-1.;vec3 sp=vec3(sqrt(1.-ct*ct)*vec2(cos(ph),sin(ph)),ct);sp.xz=ro(uT*.25)*sp.xz;float fl=atan(sp.y,sp.x),tooth=pow(.5+.5*cos(fl*uFlare+uT*.2),5.);
      float R=.080+.004*(s1-.5)*sin(uT*.6+s2*6.),out_=pow(b,5.);R+=out_*(.10+.34*tooth)*(.8+.2*sin(uT*.7+a*30.));f=mix(f,sp*R,smoothstep(b*.4,b*.4+.6,lit));}
    s=mix(s,at+f.xy*2.*asp,k);size=mix(size,1.5,k);col=mix(col,uSun*(.17*(1.-lit)+lit*(.035+.10*(1.-b)))+vec3(.03),k);}
  gl_Position=L<.03?vec4(9.):vec4(s,0.,1.);gl_PointSize=clamp(size,1.,6.);vC=col*uBox.w*1.25;}`;
const F = `${HEAD}in vec3 vC;out vec4 o;void main(){vec2 d=gl_PointCoord-.5;o=vec4(vC*smoothstep(.5,.16,length(d)),0.);}`;

export function createIdol(gl, make, wake) {
  const p = make(V, F), empty = gl.createVertexArray(); let tex = null, job = null;
  const one = (id) => new Promise((ok, no) => { const i = new Image(); i.onload = () => decoded(i).then(() => ok(i), no); i.onerror = no; i.src = `img/f/${id}.webp`; });
  // all sixteen on one sheet, four by four
  const load = () => (job ||= Promise.all(ALL.map(one)).then((im) => {
    const c = document.createElement('canvas'); c.width = 2304; c.height = 2048; const g = c.getContext('2d'); im.forEach((x, i) => g.drawImage(x, i % 4 * 576, (i >> 2) * 512));
    const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, c); for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE); tex = t; wake();
  }).catch(() => { /* the sky stands without the face */ }));
  let count = 0;
  return {
    load, get count() { return count; },
    draw(target, res, f, t, tint, sun, fine, gain) {
      if (!f || !tex || !p.ready() || f.here < .004) return;
      const rows = Math.round(fine * 1.3), cols = Math.round(rows * .75); count = rows * cols;
      gl.bindFramebuffer(gl.FRAMEBUFFER, target); gl.viewport(0, 0, res[0], res[1]); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.bindVertexArray(empty);
      // fewer grains on a slower card, each a little brighter, so the light stays the same
      if (p.use({ uAtlas: tex, uGrid: [cols, rows], uBox: [f.x * 2 - 1, f.y * 2 - 1, f.h, gain], uLive: [f.here, f.say, f.blink, f.blow], uFate: [f.dead, f.gather, f.lit, 1248 / rows], 'uTrail[0]': f.trail, uRes: res, uTurn: f.turn, uHit: f.hit, uSun: sun, uTint: tint, uT: t, uFlare: f.flare })) gl.drawArrays(gl.POINTS, 0, count);
      gl.disable(gl.BLEND);
    },
  };
}
