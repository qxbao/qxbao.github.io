// Somebody covered a plain with thorns of black stone, to say to whoever would come: don't. It is the only thing in the whole ground that was written for the visitor.
import { clouds, eye, path, mix, picture, S, tell, AIR } from '../kit.js';
// what is cut into the stone: a face in pain, a hand held up, a line of strangers' letters
function slab() { const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = 512; c.height = 768; g.fillStyle = '#000'; g.fillRect(0, 0, 512, 768); g.strokeStyle = g.fillStyle = '#fff'; g.lineWidth = 13; g.lineCap = 'round';
  // the face: long, open-mouthed, hands at its cheeks
  // cut by somebody in a hurry: many short strokes, none of them quite where the last one was
  let e = 11; const j = () => ((e = e * 16807 % 2147483647) / 2147483647 - .5) * 9, cut = (w, ...q) => { for (let k = 0; k < 3; k++) { g.lineWidth = w * (.5 + .3 * k); g.beginPath(); q.forEach((v, n) => n ? g.quadraticCurveTo(v[2] + j(), v[3] + j(), v[0] + j(), v[1] + j()) : g.moveTo(v[0] + j(), v[1] + j())); g.stroke(); } };
  // a skull drawn out long, brows up in the middle, cheeks fallen in, the mouth too far open
  cut(9, [256, 58], [340, 150, 338, 62], [306, 262, 344, 214], [282, 352, 300, 316], [230, 352, 256, 372], [206, 262, 212, 316], [172, 150, 168, 214], [256, 58, 174, 62]);
  for (const s of [-1, 1]) { g.beginPath(); g.moveTo(256 + s * 16, 158); g.quadraticCurveTo(256 + s * 40, 132, 256 + s * 64, 178); g.quadraticCurveTo(256 + s * 42, 206, 256 + s * 18, 186); g.fill(); cut(7, [256 + s * 10, 128], [256 + s * 70, 146, 256 + s * 38, 112]); cut(5, [256 + s * 58, 214], [256 + s * 34, 268, 256 + s * 36, 232]); cut(4, [256 + s * 8, 196], [256 + s * 11, 228, 256 + s * 16, 214]);
    // hands pressed to the sides of it
    cut(9, [256 + s * 84, 300], [256 + s * 150, 420, 256 + s * 150, 340]); for (let i = 0; i < 4; i++) cut(6, [256 + s * (92 + i * 5), 286 - i * 17], [256 + s * (76 + i * 4), 206 - i * 13, 256 + s * (100 + i * 6), 240 - i * 15]); }
  g.beginPath(); g.moveTo(256, 252); g.quadraticCurveTo(290, 262, 280, 318); g.quadraticCurveTo(256, 350, 232, 318); g.quadraticCurveTo(222, 262, 256, 252); g.fill(); for (let i = 0; i < 9; i++) cut(3, [150 + i * 26, 40 + Math.abs(i - 4) * 9], [140 + i * 29, 8 + Math.abs(i - 4) * 12, 145 + i * 27, 26 + Math.abs(i - 4) * 10]);
  g.lineWidth = 7; let r = 7; const h = () => (r = r * 16807 % 2147483647) / 2147483647;
  for (let l = 0; l < 6; l++) for (let x = 66; x < 440; x += 26) { if (h() < .14) continue; const y = 452 + l * 46; for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(x + h() * 17, y + h() * 25); if (l % 2) g.lineTo(x + h() * 17, y + h() * 25); else g.quadraticCurveTo(x + h() * 22, y + h() * 25, x + h() * 17, y + h() * 25); g.stroke(); } } return c; }
export default {
  id: 'vault', folk: ['walk'], quiet: 1, load: async (gl) => ({ uText: picture(gl, slab()) }),
  cam(p, s) { const T = s.tall, r = s.vault?.read || [0, 0, 0], x = T ? 0 : -2.6; let c = path([[-.2, [0, 13, -30, 0, 3, 10]], [.27, [x, 1.7, -8.6, x, T ? 1.7 : 3.6, 4]], [1.1, [x, 1.6, -7.8, x, T ? 1.7 : 3.6, 4]]], p); const w = [T ? [0, 1.6, -7.4, 0, 1.5, 4] : [-2.2, 1.4, -5.6, -2.0, 2.9, 4], T ? [0, 2.6, -14, 0, 4.4, 10] : [-4.6, 2.4, -13, -4.4, 4.8, 10]]; for (let i = 0; i < 2; i++) c = mix(c, w[i], S(0, 1, r[i])); return eye(c, s, .045, T ? .85 : 1.05); },
  look: (p, s) => ({ bloom: 1.0 + .6 * (s.vault?.read?.[0] || 0), echo: .05, expo: 1.05, warm: 0, vig: .42, wide: .6, flash: 0 }),
  knobs: () => [0, 0, 0, 0], more: tell('vault'),
  dust: { a: 82, n: 1, size: 1.7, gain: 1, firm: 1 },
  grain: {
    seat: `
vec3 mine(vec4 h,vec2 gid,out float lum){vec4 R=uPart[0],g=more4(gid,5.);vec3 n,p;
  if(R.y>.01&&h.w<.80){ // those who put them up: they stand between the thorns facing whoever comes
    float j=fract(h.w*197.7),N=30.,i=floor(j*N),row=floor(i/6.),col=mod(i,6.);vec3 q=body(uFolk0,uTri0,uKeys.x,g,.12,i+2.,n);
      float yw=-1.5708;q.xz=trn(q.xz,yw);n.xz=trn(n.xz,yw);p=q*1.75+vec3((col-2.5)*3.6+1.8*mod(row,2.)+(h1(i*3.)-.5),0.,2.5+row*4.2);vec3 v=normalize(uRo-p),l=normalize(vec3(.3,.25,1.));float ri=pow(1.-abs(dot(n,v)),2.)*sat_(dot(n,l)+.75);float up=smoothstep(h1(i)*.4,h1(i)*.4+.5,R.y)*(1.-R.w);lum=g.z*.75<ri?.4+1.5*ri:10.+.10;if(g.w>up)lum=0.;return p;}
  if(R.x>.01&&h.w<.85){ // it comes out of the crack, and there is no way to see that it hurts
    float a=h.x*6.28318,u=fract(h.y+uT*(.12+.25*g.x)),r=u*(6.+6.*g.y);p=vec3(cos(a)*r*.55+.4,.2+u*u*9.*g.z,3.+sin(a)*r);p+=.3*sin(uT*2.+g.yzx*40.);lum=20.+(.3+1.8*step(.8,g.w))*(1.-u)*R.x;return p;}
  float z=-8.+40.*h.z;p=vec3((h.x*2.-1.)*(8.+(z+8.)*.6),4.5*h.y*h.y,z);p.x+=mod(uT*(.9+.8*g.x)+g.y*6.,6.);lum=30.+.16+.5*step(.94,g.z);return p;}`,
    tone: `ink=tone>.5&&tone<1.5?1.8:0.;thin=1.;c=tone<.5?mix(vec3(1.,.62,.32),vec3(1.,.86,.62),h.y):tone<1.5?vec3(.05,.025,.03):tone<2.5?mix(vec3(.16,.50,1.),vec3(.62,.90,1.),h.y):vec3(1.,.52,.30);`,
  },
  frag: `${AIR}uniform sampler2D uText;
vec3 heaven(vec3 rd,vec4 R){float y=max(rd.y,0.);vec3 c=mix(vec3(.86,.22,.085),vec3(.30,.060,.070),smoothstep(0.,.24,y));c=mix(c,vec3(.030,.020,.050),smoothstep(.12,.72,y));vec2 q=rd.xz/(rd.y+.16);float f=fbm2(q*vec2(.35,1.2)+uT*.02);c=mix(c,vec3(.95,.24,.10)*.8,smoothstep(.45,.8,f)*.6*smoothstep(.0,.1,y)*smoothstep(.7,.1,y));
  if(R.x>.01){vec3 b=mix(vec3(.10,.34,.85),vec3(.006,.012,.050),smoothstep(0.,.6,y));c=mix(c,b,R.x);}
  if(R.y>.01){vec3 g=mix(vec3(1.25,.74,.40),vec3(.30,.36,.50),smoothstep(0.,.45,y));vec3 s=normalize(vec3(.12,.16,1.));g+=vec3(1.2,.75,.4)*pow(max(dot(rd,s),0.),20.)+vec3(2.4,1.7,1.)*smoothstep(.9978,.9984,dot(rd,s));g=mix(g,vec3(1.2,.70,.50),smoothstep(.45,.8,f)*.4*smoothstep(.0,.1,y));c=mix(c,g,R.y);}return c;}
// one thorn: a long stone wedge that leans, broken at the edges
float thorn(vec2 q,float r,float r2,out float side){float h=4.+9.*r*r,le=(r2-.5)*1.1,u=q.y/h,x=q.x-le*q.y*(.92+.10*u)+.16*(n2(vec2(q.y*1.3,r*50.))-.5),sg=sign(x),b1=n2(vec2(q.y*2.1+sg*7.,r*90.)),b2=n2(vec2(q.y*7.+sg*3.,r*60.)),b3=n2(vec2(q.y*23.+sg*5.,r*30.)),w=(.30+.55*r2)*(1.-u*u*.6-u*.4)*(1.-.42*smoothstep(.55,.62,b1)-.22*smoothstep(.45,.75,b2)-.10*b3);side=x/max(w,.01);return q.y>h?9.:abs(x)-w;}
vec4 scene(vec3 ro,vec3 rd,vec2 uv){vec4 R=uPart[0];vec3 c=heaven(rd,R);float t=90.;vec3 hz=heaven(normalize(vec3(rd.x,.03,rd.z)),R);vec3 sun=mix(vec3(1.,.30,.10),vec3(.25,.60,1.2),R.x);sun=mix(sun,vec3(1.2,.75,.40),R.y);
  if(rd.y<0.){float g=-ro.y/rd.y;vec2 q=ro.xz+rd.xz*g;float n=fbm2(q*vec2(.5,.8)),rp=.5+.5*sin(q.y*5.+3.*n2(q*.7)+q.x*.6);vec3 a=mix(vec3(.060,.022,.018),vec3(.36,.13,.070),n)*(.55+.45*rp)*(.7+.5*n2(q*19.));a=mix(a,vec3(.018,.050,.13)*(.6+n),R.x*.8);a*=1.+.5*R.y;
    // cracks in the ground, and what is under it
    float cr=abs(n2(q*.55+3.)-.5)+.05*n2(q*3.),cr2=abs(n2(q*1.3+9.)-.5);a*=1.-.7*smoothstep(.03,.0,cr);float w=length(q-vec2(.4,3.));a+=vec3(.20,.62,1.5)*(smoothstep(.05,.0,cr)*1.6+smoothstep(.03,.0,cr2)*.8+.35*exp(-cr*9.))*R.x*exp(-w*.10)*(1.+.25*sin(uT*9.))*1.2;
    // their shadows come towards us
    for(int i=0;i<4;i++){float z=3.+4.5*float(i),k=(z-q.y);if(k>0.){float x=q.x+k*.35,cw=2.6+.5*float(i),j=floor(x/cw),r=h1(j*3.7+float(i)*17.),sd;float d=thorn(vec2((x/cw-j-.5)*cw,k*.62),r,h1(j*5.1+float(i)*7.),sd);a*=1.-.55*smoothstep(.12,-.12,d)*(1.-R.x);}}
    c=mix(a,hz,1.-exp(-g*.022));t=g;}
  for(int i=7;i>=0;i--){float f=float(i),z=3.+4.5*f,g=(z-ro.z)/rd.z;if(g<.3||g>t+40.)continue;vec2 q=ro.xy+rd.xy*g;float cw=2.6+.5*f;for(int m=-1;m<2;m++){float j=floor(q.x/cw)+float(m),r=h1(j*3.7+f*17.),r2=h1(j*5.1+f*7.),sd,cx=(j+.5)*cw;if(i==0&&abs(cx-.4)<1.8)continue;float d=thorn(vec2(q.x-cx,q.y),r,r2,sd);if(d<0.&&q.y>-.05){float s=n2(q*vec2(3.,1.2)+r*40.)*.6+n2(q*vec2(11.,5.))*.4,cl=n2(vec2(sd*2.2+r*30.,q.y*.9))-n2(vec2(sd*2.2+r*30.+.35,q.y*.9)),be=smoothstep(.42,.5,abs(fract(q.y*1.1+.35*sd+.8*n2(q*1.7+r*9.))-.5));vec3 a=vec3(.030,.018,.020)*(.35+1.4*s)*(1.-.45*be);a+=sun*.30*sat(cl*3.)*(.5+.5*s);float ed=smoothstep(.55,1.,sd*sign(.1-0.));a+=sun*(.05*s+.42*pow(sat(sd),7.)+.16*pow(sat(-sd),9.));a+=sun*.05*smoothstep(4.,0.,q.y);c=mix(a,hz,1.-exp(-g*.026));t=min(t,g);}}}
  // the stone with the message
  {float g=(2.2-ro.z)/rd.z;vec2 q=ro.xy+rd.xy*g-vec2(.4,0.);q=rot(-.03)*q;float h=3.9+.18*n2(vec2(q.x*2.,1.)),w=1.28+.05*n2(vec2(q.y*3.,4.));if(g>0.&&abs(q.x)<w&&q.y<h&&q.y>-.1){float s=n2(q*2.3)*.5+n2(q*7.)*.3+n2(q*23.)*.2;vec2 u=vec2(q.x/2.2+.5,1.-(q.y-.45)/3.3);float e=.006,k=0.,l=0.;if(u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.){k=textureLod(uText,u,1.).r;l=textureLod(uText,u+vec2(e,e*.8),1.5).r;}vec3 a=mix(vec3(.050,.034,.036),vec3(.16,.105,.090),s)*(.7+.5*smoothstep(0.,3.,q.y));a*=1.-.72*k;a+=(sun*.75+.14)*max(l-k,0.)*1.2;a+=sun*k*(.20+.10*sin(uT*.7+q.y*2.))*(1.-R.x)*(1.-.7*R.y);float bv=smoothstep(.55,.62,n2(q*1.7+3.)),bw=smoothstep(.55,.62,n2(q*1.7+3.+vec2(.05,.05)));a+=(sun*.4+.05)*max(bw-bv,0.);a*=1.-.35*bv;a+=sun*.75*(smoothstep(w-.10*(.4+n2(q*6.)),w,q.x)+smoothstep(h-.10*(.4+n2(q*5.)),h,q.y)*.8+.4*smoothstep(-w+.07,-w,q.x));
      // when it is moved aside
      a=mix(a,a*.25+vec3(.25,.70,1.5)*(k*1.8+.5*exp(-(w-abs(q.x))*9.)),R.x);c=a;t=g;}
    float dx=max(abs(q.x)-1.28,q.y-3.9);c+=vec3(.22,.62,1.3)*exp(-max(dx,0.)*1.6)*R.x*.6;}
  c*=1.-.45*R.w*R.x;return vec4(c,t);}
`,
};
