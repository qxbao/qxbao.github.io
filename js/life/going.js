// Leaving the first page: the dark comes in from the edges, and the last of the light runs along the ridges of a finger, from the middle outwards.
import { HEAD, QUAD } from '../gl/common.js';
import { PRINT } from './print.js';
const DRAW = `${HEAD}in vec2 v;out vec4 o;uniform vec2 uRes;uniform float uX;uniform vec3 uL;${PRINT}
void main(){vec2 p=(gl_FragCoord.xy-.5*uRes)/min(uRes.x,uRes.y)*2.7*(.86+1.5*uX*uX*uX);p.y+=.06;float r=length(p),f=ridges(p),k=abs(fract(f)-.5)*2.,w=0.;{vec2 q=vec2(cos(6.28318*f),sin(6.28318*f));w=length(fwidth(q))*.2;}
  float R=smoothstep(.10,.78,uX)*2.7,in_=smoothstep(R,R-.55,r),head=exp(-abs(r-R+.12)*6.)*smoothstep(.10,.2,uX);float crest=smoothstep(.30,.72,k),edge=1./(1.+pow((k-.5)/(w*1.2+.05),2.));
  float run=.55+.45*sin(r*15.-uX*26.);vec3 c=mix(uL,vec3(.10,.72,.86),smoothstep(.25,.75,uX))*(edge*(.55+.65*run)+crest*.10)*in_;// the ridges are made of grains and have a lit side, like the finger they turn into
  float g=fract(sin(dot(floor(gl_FragCoord.xy),vec2(12.9898,78.233)))*43758.5453),sl=smoothstep(.2,1.,.5+.5*sin(6.28318*f+1.1));c*=.35+.45*g+1.5*step(.93,g);c+=mix(uL,vec3(.05,.60,.68),.7)*crest*sl*(.10+.42*g*g)*in_;c+=uL*edge*head*1.3;c+=uL*exp(-r*r*40.)*(1.-smoothstep(.1,.4,uX))*smoothstep(0.,.12,uX);
  c*=1.-smoothstep(.80,1.,uX);c*=smoothstep(2.3,1.,r);float dark=smoothstep(0.,.30,uX-.10*(1.6-min(r,1.6)));o=vec4(c/(1.+c*.35),1.)*vec4(vec3(1.),clamp(dark+dot(c,vec3(.6)),0.,1.));o.rgb*=o.a;}`;
export function going(tint = [1, .7, .4], span = 2900) {
  const cv = document.createElement('canvas'), k = Math.min(1.5, devicePixelRatio || 1); cv.className = 'going'; cv.width = innerWidth * k; cv.height = innerHeight * k; document.body.append(cv);
  const gl = cv.getContext('webgl2', { premultipliedAlpha: true, antialias: false }); if (!gl) { cv.remove(); return Promise.resolve(); }
  const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, QUAD], [gl.FRAGMENT_SHADER, DRAW]]) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); gl.attachShader(p, o); } gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { console.error(gl.getProgramInfoLog(p)); cv.remove(); return Promise.resolve(); }
  gl.useProgram(p); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const a = gl.getAttribLocation(p, 'p'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0); gl.viewport(0, 0, cv.width, cv.height);
  const u = (n) => gl.getUniformLocation(p, n); gl.uniform2f(u('uRes'), cv.width, cv.height); gl.uniform3fv(u('uL'), tint);
  const next = document.createElement('link'); next.rel = 'prefetch'; next.href = 'life/'; document.head.append(next);
  return new Promise((done) => { let t0 = 0; const step = (n) => { t0 ||= n; const x = Math.min(1, (n - t0) / span); gl.uniform1f(u('uX'), x); gl.drawArrays(gl.TRIANGLES, 0, 3); if (x < 1) requestAnimationFrame(step); else done(); }; requestAnimationFrame(step); setTimeout(done, span + 1500); });
}
