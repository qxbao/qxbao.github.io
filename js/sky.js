// The night behind the page, drawn with WebGL in two passes.
// 1. Everything soft (clouds, mist) is worked out on a small texture, where it costs almost nothing.
// 2. The full-size pass only looks things up: that texture, and mountain outlines computed once.
// uHero is 1 at the top of the page and falls to 0 after the first screen.
// uDawn rises from 0 to 1 over the last screen. uP is the whole scroll, 0 to 1.

export const VERT = `attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}`;

const HEAD = `precision highp float;
uniform vec2 uRes, uMouse, uMoon;
uniform float uT, uP, uHero, uDawn, uR;
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*n2(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.1;a*=.5;}return s;}
`;

const SOFT = `${HEAD}
void main(){
  vec2 q=gl_FragCoord.xy/uRes, u=vec2(q.x*uR,q.y), par=(uMouse-.5)*vec2(.03,.02);
  vec2 w=u*vec2(.95,4.6)+vec2(uT*.012,-uP*1.6)+par*2.;
  float a=fbm(w+vec2(0.,uT*.01)), b=fbm(w+vec2(a*1.9+4.,a*1.3)+vec2(-uT*.016,0.));
  float m=0., n=0.;
  if(max(uHero,uDawn)>.02){ m=fbm(vec2(u.x*2.3-uT*.02,q.y*7.)); n=fbm(vec2(u.x*2.7+uP+31.-uT*.03,q.y*7.+5.)); }
  gl_FragColor=vec4(smoothstep(.44,.80,b),b,m,n);
}`;

const FRAG = `${HEAD}
uniform sampler2D uSoft, uRidge;
uniform float uSpan;
float ridge(float x,float row){   // outline height, 16 bits in two bytes, joined between samples
  float t=x/uSpan*4096.-.5, i=floor(t); float v=(row+.5)/4.;
  vec2 a=texture2D(uRidge,vec2((i+.5)/4096.,v)).ra, b=texture2D(uRidge,vec2((i+1.5)/4096.,v)).ra;
  return dot(mix(a,b,t-i),vec2(.996109,.003891))*1.1;}
vec3 ramp(float t){ // the four profile colours, looped
  vec3 m=vec3(.235,.941,.773),c=vec3(.298,.788,.941),v=vec3(.690,.298,1.),p=vec3(1.,.235,.675);
  t=fract(t)*4.;
  return t<1.?mix(m,c,t):t<2.?mix(c,v,t-1.):t<3.?mix(v,p,t-2.):mix(p,m,t-3.);}

void main(){
  vec2 q=gl_FragCoord.xy/uRes;
  float asp=uRes.x/uRes.y;
  vec2 u=vec2(q.x*asp,q.y);
  vec2 par=(uMouse-.5)*vec2(.03,.02);

  // sky
  vec3 nTop=vec3(.024,.020,.082), nMid=vec3(.062,.043,.185), nLow=vec3(.175,.098,.400);
  vec3 dTop=vec3(.090,.052,.255), dMid=vec3(.285,.105,.510), dLow=vec3(.980,.400,.600);
  vec3 cT=mix(nTop,dTop,uDawn), cM=mix(nMid,dMid,uDawn), cL=mix(nLow,dLow,uDawn);
  float lift=mix(.0,1.,max(uHero,uDawn));            // plain dark sky while reading
  cL=mix(mix(nMid,nLow,.18),cL,lift);
  float y=q.y+par.y;
  vec3 col=mix(cL,cM,smoothstep(.12,.62,y));
  col=mix(col,cT,smoothstep(.45,1.05,y));
  col+=vec3(.95,.62,.42)*uDawn*.38*smoothstep(.42,.05,y);

  // stars
  float vis=(1.-uDawn)*smoothstep(.18,.6,q.y);
  for(int k=0;k<2;k++){
    float s=k==0?46.:92.; vec2 g=(u+par*(.4+float(k)*.4)+vec2(0.,uP*.35))*s; vec2 id=floor(g), f=fract(g)-.5;
    float r=h2(id+float(k)*17.);
    if(r>.93){ vec2 o=vec2(h2(id+3.),h2(id+7.))-.5; float d=length(f-o*.6);
      float tw=.55+.45*sin(uT*(.6+r*2.)+r*90.);
      col+=vis*tw*(k==0?.95:.5)*smoothstep(k==0?.085:.11,0.,d)*mix(vec3(1.),ramp(h2(id+1.)),.35);}
  }

  // ink clouds, folded once so they curl like smoke
  vec4 soft=texture2D(uSoft,q);
  float b=soft.g, cl=soft.r*smoothstep(.02,.4,q.y);

  // moon
  vec2 mp=vec2(uMoon.x*asp,uMoon.y)+par*.6;
  float R=uR, md=length(u-mp), px=1.5/uRes.y;
  float moonOn=uHero*(1.-uDawn);
  float disc=smoothstep(R+px,R-px,md);
  if(moonOn>.001){
  float mare=disc>0.?fbm((u-mp)/R*1.7+7.):0.;
  vec3 moonC=mix(vec3(.86,1.,.96),vec3(.56,.92,.86),smoothstep(.47,.52,mare));   // flat cuts, like a woodblock
  moonC=mix(moonC,vec3(.40,.80,.76),smoothstep(.605,.64,mare)*.75);
  moonC*=1.-.10*smoothstep(.3,1.,md/R);
  float glow=exp(-max(md-R,0.)*4.2)*.42+exp(-max(md-R,0.)*13.)*.30;
  col+=moonOn*glow*(1.-disc)*vec3(.24,.78,.72);
  col=mix(col,moonC,disc*moonOn);
  }

  // sun, low and wide, behind the phoenix
  if(uDawn>.001){
  vec2 sp=vec2(mix(.5,.30,step(1.,asp))*asp,mix(.02,mix(.35,.50,step(1.,asp)),uDawn))+par*.5;
  float sd=length(u-sp), SR=mix(.17,.25,step(1.,asp));
  float sun=smoothstep(SR+px,SR-px,sd)*smoothstep(.25,.8,uDawn);
  col+=uDawn*exp(-max(sd-SR,0.)*4.4)*vec3(.50,.16,.20);
  col=mix(col,mix(vec3(1.,.72,.56),vec3(1.,.34,.56),smoothstep(-SR,SR,sp.y-u.y+.04)),sun*.95);
  }

  // clouds drift in front of moon and sun, tinted by the ramp
  vec3 tint=mix(ramp(u.x*.16+b*.35+uP*.6+.45),vec3(.34,.22,.70),.45);
  float amt=mix(.12,.60,uHero*(1.-uDawn))+uDawn*.30;
  float near=moonOn*exp(-md*2.2);
  col=mix(col,tint*(.40+near*1.0+uDawn*.75),cl*amt*(1.-disc*moonOn*.45));

  // mountains, far to near, with mist pooled between them
  float base=mix(-.62,.0,lift);
  if(lift>.02) for(int i=0;i<4;i++){
    float fi=float(i), z=fi/3.;
    float x=u.x*(1.05+fi*.12)+uMouse.x*.02*(1.+fi)+uP*.25*fi;
    float hgt=base+mix(.33,.02,z)+ridge(x,fi)*mix(.26,.17,z)-.04*fi*(1.-lift);
    float m=smoothstep(hgt+px*1.3,hgt-px*1.3,q.y);
    vec3 far=mix(vec3(.150,.098,.375),vec3(.430,.165,.560),uDawn), nr=mix(vec3(.022,.016,.070),vec3(.070,.036,.160),uDawn);
    vec3 mc=mix(far,nr,pow(z,.7));
    float depth=(hgt-q.y);
    float mist=smoothstep(.0,.20,depth)*(1.-z)*(.62+.38*(i==0||i==2?soft.b:soft.a));
    mc=mix(mc,mix(vec3(.225,.165,.520),vec3(.740,.290,.560),uDawn),mist*.72);
    mc+=smoothstep(px*5.,0.,depth)*mix(vec3(.10,.30,.32)*moonOn,vec3(.45,.18,.22),uDawn)*(1.-z*.75);
    col=mix(col,mc,m);
  }

  col+=(h2(gl_FragCoord.xy+fract(uT)*61.)-.5)*.014;   // dither, hides banding
  gl_FragColor=vec4(col,1.);
}`;

/* the same layered noise the outlines always had, worked out once in script */
const fr = (v) => v - Math.floor(v);
const h1 = (n) => fr(Math.sin(n * 127.1) * 43758.5453);
const t1 = (x) => { const i = Math.floor(x), f = x - i; return h1(i) + (h1(i + 1) - h1(i)) * f; };
function outline(x, s) {
  const a = Math.abs(t1(x * 1.25 + s) * 2 - 1), b = Math.abs(t1(x * 3.1 + s * 1.7) * 2 - 1);
  return (1 - a) * .60 + (1 - b) * .30 + t1(x * 8 + s * 2.3) * .13 + t1(x * 23 + s) * .05 + t1(x * 57 + s) * .016;
}

export function createSky(canvas, redraw = () => {}) {
  // alpha stays on: a canvas declared opaque lets the browser skip repainting what is under it,
  // and any frame the GPU then misses leaves ghosts of old text behind while scrolling
  const gl = canvas.getContext('webgl', { antialias: false, alpha: true, depth: false, stencil: false });
  if (!gl) return null;
  const NAMES = ['uRes', 'uMouse', 'uMoon', 'uT', 'uP', 'uHero', 'uDawn', 'uR', 'uSoft', 'uRidge', 'uSpan'];
  const program = (src) => {
    const p = gl.createProgram();
    for (const [type, code] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, src]]) {
      const s = gl.createShader(type);
      gl.shaderSource(s, code);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
      gl.attachShader(p, s);
    }
    gl.bindAttribLocation(p, 0, 'a');
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    return { p, u: Object.fromEntries(NAMES.map((n) => [n, gl.getUniformLocation(p, n)])) };
  };
  const texture = (unit, filter) => {
    const t = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, t);
    for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, filter);
    for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
    return t;
  };
  let soft, full, fbo, sw, sh, span, w = 0, h = 0;
  const build = () => {
    soft = program(SOFT);
    full = program(FRAG);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const t = texture(0, gl.LINEAR);
    texture(1, gl.NEAREST);
    fbo = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
    w = h = span = 0;
  };
  const fit = () => {
    w = canvas.width; h = canvas.height;
    const k = Math.min(1 / 3, 480 / Math.max(w, h));
    sw = Math.max(1, Math.round(w * k)); sh = Math.max(1, Math.round(h * k));
    gl.activeTexture(gl.TEXTURE0);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, sw, sh, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    const need = Math.ceil((w / h * 1.41 + .9) * 2) / 2;      // widest layer, plus its drift
    if (need === span) return;
    span = need;
    const N = 4096, d = new Uint8Array(N * 4 * 2);
    for (let r = 0; r < 4; r++) for (let i = 0; i < N; i++) {
      const v = Math.round(outline((i + .5) / N * span + r * 9.7, r * 13.7 + 2) / 1.1 * 65535), o = (r * N + i) * 2;
      d[o] = v >> 8; d[o + 1] = v & 255;
    }
    gl.activeTexture(gl.TEXTURE1);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE_ALPHA, N, 4, 0, gl.LUMINANCE_ALPHA, gl.UNSIGNED_BYTE, d);
  };
  try { build(); } catch (e) { console.warn('sky shader', e); return null; }

  let lost = false;
  const show = (on) => { if (canvas.style) canvas.style.visibility = on ? '' : 'hidden'; };
  canvas.addEventListener?.('webglcontextlost', (e) => { e.preventDefault(); lost = true; show(false); });
  canvas.addEventListener?.('webglcontextrestored', () => { try { build(); lost = false; show(true); redraw(); } catch { /* stay on the CSS sky */ } });

  const pass = ({ p, u }, target, W, H, s, r) => {
    gl.bindFramebuffer(gl.FRAMEBUFFER, target);
    gl.viewport(0, 0, W, H);
    gl.useProgram(p);
    gl.uniform2f(u.uRes, W, H);
    gl.uniform2f(u.uMouse, s.mx, s.my);
    gl.uniform1f(u.uT, s.t);
    gl.uniform1f(u.uP, s.p);
    gl.uniform1f(u.uHero, s.hero);
    gl.uniform1f(u.uDawn, s.dawn);
    gl.uniform1f(u.uR, r);
    if (!target) {
      gl.uniform2f(u.uMoon, s.moonX, s.moonY);
      gl.uniform1i(u.uSoft, 0);
      gl.uniform1i(u.uRidge, 1);
      gl.uniform1f(u.uSpan, span);
    }
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  return {
    draw(s) {
      if (lost) return;
      if (canvas.width !== w || canvas.height !== h) fit();
      pass(soft, fbo, sw, sh, s, w / h);
      pass(full, null, w, h, s, s.moonR);
    },
  };
}
