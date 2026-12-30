// Leaving the second page: the hand comes apart into the grains it was made of, from the fingertips down, and they settle as soil.
const VERT = `#version 300 es
precision highp float;in vec2 q;uniform sampler2D uPic;uniform vec2 uRes;uniform float uX,uK;out vec3 c;
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
void main(){float a=h(q*91.7),b=h(q*37.1+4.),d=h(q*53.3+9.);vec3 pic=textureLod(uPic,vec2(q.x,1.-q.y),0.).rgb;float l=max(pic.r,max(pic.g,pic.b)),A=uRes.x/uRes.y;vec2 p=vec2(q.x*A,q.y);
  float t0=.03+.34*(1.-q.y)+.13*n(p*5.)+.05*a,t=max(0.,uX-t0)*3.3,x=p.x+(.16+.34*b)*t*t*.5+.05*sin(t*5.+b*20.)*min(t,1.)*n(p*9.);
  float floor_=.045+.075*exp(-pow((x/A-.56)*3.1,2.))*(.45+1.1*n(vec2(x*3.1,2.)))+.012*n(vec2(x*22.,5.)),y=p.y+.05*t*(d-.3)-(.42+.5*a)*t*t*.72,g=floor_*(1.-.96*d*d*d);float down=smoothstep(g+.05,g,y);g=mix(min(g,p.y),g,smoothstep(0.,.6,t));y=max(y,g);
  c=mix(pic*(1.+.8*smoothstep(0.,.12,t)*(1.-down)),vec3(.62,.33,.15)*(.10+.9*pow(a,5.))*(.25+l),down*.85);if(uX<=t0)c=pic;c*=1.-smoothstep(.84,1.,uX);
  gl_Position=vec4(x/A*2.-1.,y*2.-1.,0.,1.);if(l<.012)gl_Position=vec4(3.);gl_PointSize=mix(uK*1.5,uK*(.8+.7*b),smoothstep(0.,.1,t));}`;
const FRAG = `#version 300 es
precision mediump float;in vec3 c;out vec4 o;void main(){o=vec4(c,1.);}`;
export function dust(picture, span = 4700) {
  const cv = document.createElement('canvas'), k = Math.min(1.5, devicePixelRatio || 1); cv.className = 'going'; cv.width = innerWidth * k; cv.height = innerHeight * k; const gl = cv.getContext('webgl2', { alpha: false, antialias: false }); if (!gl) return Promise.resolve();
  const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); gl.attachShader(p, o); } gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { console.error(gl.getProgramInfoLog(p)); return Promise.resolve(); }
  gl.useProgram(p); const step = Math.max(1.5, Math.sqrt(cv.width * cv.height / 420000)), nx = Math.floor(cv.width / step), ny = Math.floor(cv.height / step), q = new Float32Array(nx * ny * 2); for (let j = 0, i = 0; j < ny; j++) for (let x = 0; x < nx; x++) { q[i++] = (x + .5) / nx; q[i++] = (j + .5) / ny; }
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, q, gl.STATIC_DRAW); const a = gl.getAttribLocation(p, 'q'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, picture); for (const n of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, n, gl.LINEAR); for (const n of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, n, gl.CLAMP_TO_EDGE);
  gl.viewport(0, 0, cv.width, cv.height); gl.enable(gl.BLEND); gl.blendEquation(gl.MAX); gl.uniform2f(gl.getUniformLocation(p, 'uRes'), cv.width, cv.height); gl.uniform1f(gl.getUniformLocation(p, 'uK'), step); const uX = gl.getUniformLocation(p, 'uX');
  document.body.append(cv); const next = document.createElement('link'); next.rel = 'prefetch'; next.href = '../after/'; document.head.append(next);
  return new Promise((done) => { let t0 = 0; const draw = (n) => { t0 ||= n; const x = Math.min(1, (n - t0) / span); gl.clearColor(.004, .005, .010, 1); gl.clear(gl.COLOR_BUFFER_BIT); gl.uniform1f(uX, x); gl.drawArrays(gl.POINTS, 0, nx * ny); if (x < 1) requestAnimationFrame(draw); else done(); }; requestAnimationFrame(draw); setTimeout(done, span + 1500); });
}
