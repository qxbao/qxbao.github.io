// The night behind the page: one fragment shader on a full-screen triangle.
// uHero is 1 at the top of the page and falls to 0 after the first screen.
// uDawn rises from 0 to 1 over the last screen. uP is the whole scroll, 0 to 1.

export const VERT = `attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}`;

export const FRAG = `precision highp float;
uniform vec2 uRes, uMouse, uMoon;
uniform float uT, uP, uHero, uDawn, uR;

float h1(float n){return fract(sin(n*127.1)*43758.5453);}
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n1(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(h1(i),h1(i+1.),f);}
float t1(float x){float i=floor(x),f=fract(x);return mix(h1(i),h1(i+1.),f);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*n2(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.1;a*=.5;}return s;}
float ridge(float x,float s){
  float a=abs(t1(x*1.25+s)*2.-1.), b=abs(t1(x*3.1+s*1.7)*2.-1.), c=t1(x*8.+s*2.3), d=t1(x*23.+s), e=t1(x*57.+s);
  return (1.-a)*.60+(1.-b)*.30+c*.13+d*.05+e*.016;}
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
  vec2 w=u*vec2(.95,4.6)+vec2(uT*.012,-uP*1.6)+par*2.;
  float a=fbm(w+vec2(0.,uT*.01)), b=fbm(w+vec2(a*1.9+4.,a*1.3)+vec2(-uT*.016,0.));
  float cl=smoothstep(.44,.80,b)*smoothstep(.02,.4,q.y);

  // moon
  vec2 mp=vec2(uMoon.x*asp,uMoon.y)+par*.6;
  float R=uR, md=length(u-mp), px=1.5/uRes.y;
  float moonOn=uHero*(1.-uDawn);
  float disc=smoothstep(R+px,R-px,md);
  float mare=fbm((u-mp)/R*1.7+7.);
  vec3 moonC=mix(vec3(.86,1.,.96),vec3(.56,.92,.86),smoothstep(.47,.52,mare));   // flat cuts, like a woodblock
  moonC=mix(moonC,vec3(.40,.80,.76),smoothstep(.605,.64,mare)*.75);
  moonC*=1.-.10*smoothstep(.3,1.,md/R);
  float glow=exp(-max(md-R,0.)*4.2)*.42+exp(-max(md-R,0.)*13.)*.30;
  col+=moonOn*glow*(1.-disc)*vec3(.24,.78,.72);
  col=mix(col,moonC,disc*moonOn);

  // sun, low and wide, behind the dragon
  vec2 sp=vec2(mix(.5,.30,step(1.,asp))*asp,mix(.02,mix(.35,.50,step(1.,asp)),uDawn))+par*.5;
  float sd=length(u-sp), SR=mix(.17,.25,step(1.,asp));
  float sun=smoothstep(SR+px,SR-px,sd)*smoothstep(.25,.8,uDawn);
  col+=uDawn*exp(-max(sd-SR,0.)*4.4)*vec3(.50,.16,.20);
  col=mix(col,mix(vec3(1.,.72,.56),vec3(1.,.34,.56),smoothstep(-SR,SR,sp.y-u.y+.04)),sun*.95);

  // clouds drift in front of moon and sun, tinted by the ramp
  vec3 tint=mix(ramp(u.x*.16+b*.35+uP*.6+.45),vec3(.34,.22,.70),.45);
  float amt=mix(.12,.60,uHero*(1.-uDawn))+uDawn*.30;
  float near=moonOn*exp(-md*2.2);
  col=mix(col,tint*(.40+near*1.0+uDawn*.75),cl*amt*(1.-disc*moonOn*.45));

  // mountains, far to near, with mist pooled between them
  float base=mix(-.62,.0,lift);
  for(int i=0;i<4;i++){
    float fi=float(i), z=fi/3.;
    float x=u.x*(1.05+fi*.12)+fi*9.7+uMouse.x*.02*(1.+fi)+uP*.25*fi;
    float hgt=base+mix(.33,.02,z)+ridge(x,fi*13.7+2.)*mix(.26,.17,z)-.04*fi*(1.-lift);
    float m=smoothstep(hgt+px*1.3,hgt-px*1.3,q.y);
    vec3 far=mix(vec3(.150,.098,.375),vec3(.430,.165,.560),uDawn), nr=mix(vec3(.022,.016,.070),vec3(.070,.036,.160),uDawn);
    vec3 mc=mix(far,nr,pow(z,.7));
    float depth=(hgt-q.y);
    float mist=smoothstep(.0,.20,depth)*(1.-z)*(.62+.38*fbm(vec2(x*2.-uT*.02,q.y*7.)));
    mc=mix(mc,mix(vec3(.225,.165,.520),vec3(.740,.290,.560),uDawn),mist*.72);
    mc+=smoothstep(px*5.,0.,depth)*mix(vec3(.10,.30,.32)*moonOn,vec3(.45,.18,.22),uDawn)*(1.-z*.75);
    col=mix(col,mc,m);
  }

  col+=(h2(gl_FragCoord.xy+fract(uT)*61.)-.5)*.014;   // dither, hides banding
  gl_FragColor=vec4(col,1.);
}`;

export function createSky(canvas, redraw = () => {}) {
  // alpha stays on: a canvas declared opaque lets the browser skip repainting what is under it,
  // and any frame the GPU then misses leaves ghosts of old text behind while scrolling
  const gl = canvas.getContext('webgl', { antialias: false, alpha: true });
  if (!gl) return null;
  const sh = (type, src) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  };
  let U = {};
  const build = () => {
    const p = gl.createProgram();
    gl.attachShader(p, sh(gl.VERTEX_SHADER, VERT));
    gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    gl.useProgram(p);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const a = gl.getAttribLocation(p, 'a');
    gl.enableVertexAttribArray(a);
    gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    U = {};
    for (const n of ['uRes', 'uMouse', 'uMoon', 'uT', 'uP', 'uHero', 'uDawn', 'uR']) U[n] = gl.getUniformLocation(p, n);
  };
  try { build(); } catch (e) { console.warn('sky shader', e); return null; }

  let lost = false;
  canvas.addEventListener?.('webglcontextlost', (e) => { e.preventDefault(); lost = true; canvas.style.visibility = 'hidden'; });
  canvas.addEventListener?.('webglcontextrestored', () => { try { build(); lost = false; canvas.style.visibility = ''; redraw(); } catch { /* stay on the CSS sky */ } });

  return {
    draw(s) {
      if (lost) return;
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(U.uRes, canvas.width, canvas.height);
      gl.uniform2f(U.uMouse, s.mx, s.my);
      gl.uniform2f(U.uMoon, s.moonX, s.moonY);
      gl.uniform1f(U.uR, s.moonR);
      gl.uniform1f(U.uT, s.t);
      gl.uniform1f(U.uP, s.p);
      gl.uniform1f(U.uHero, s.hero);
      gl.uniform1f(U.uDawn, s.dawn);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };
}
