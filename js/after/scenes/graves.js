// Stones standing in a flooded rice field at night. The visitor takes them for books, goes up to one, and finds the story in the short stroke between its two numbers:
// the stroke opens, and there is a whole life in it, walking from one end to the other. Then one sees that every stone in the field has one.
import { eye, path, picture, S, tell, AIR, SKIN } from '../kit.js';
// Friends of whoever made this page. Their last years were drawn by lot, all of them still to come; and every visit draws again which of them is the one whose life is opened
const FRIENDS = [['Nguyễn Thiện Hiếu', 2005, 2100], ['Nguyễn Kim Định', 2004, 2052], ['Lương Hồng Đức', 2004, 2051], ['Nguyễn Quang Anh', 2005, 2095], ['Nguyễn Minh Dũng', 2005, 2077], ['Phạm Tuân', 2005, 2062]], DEAR = FRIENDS.length;
{ const lot = crypto.getRandomValues(new Uint32Array(DEAR)); for (let i = DEAR - 1; i > 0; i--) { const j = lot[i] % (i + 1); [FRIENDS[i], FRIENDS[j]] = [FRIENDS[j], FRIENDS[i]]; } }
// and people who never were
const PEOPLE = [...FRIENDS, ['Nguyễn Thị Lan', 1931, 2004], ['Trần Văn Bình', 1948, 1972], ['Lê Thị Mai', 1926, 2019], ['Phạm Đức Hòa', 1955, 2011], ['Hoàng Thị Cúc', 1919, 1945], ['Vũ Minh Sơn', 1987, 1993], ['Đỗ Văn Thành', 1940, 2023], ['Bùi Thị Nga', 1962, 2041]];
async function stones() { await document.fonts.load('600 60px Head', 'Nguyễn').catch(() => {}); const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = 2048; c.height = 1024; g.fillStyle = '#000'; g.fillRect(0, 0, 2048, 1024); g.textAlign = 'center'; PEOPLE.forEach(([n, a, b], i) => { const x = (i % 4) * 512 + 256, y = (i >> 2) * 256; g.fillStyle = '#f00'; g.font = '600 62px Head, serif'; g.fillText(n, x, y + 96, 480); g.font = '600 78px Head, serif'; g.fillText(a, x - 128, y + 204); g.fillText(b, x + 128, y + 204); g.fillStyle = '#0f0'; g.fillRect(x - 27, y + 172, 54, 9); }); return c; }
const h1 = (n) => { const x = Math.sin(n) * 43758.5453; return x - Math.floor(x); }, mix = (a, b, k) => a + (b - a) * k;
// where the stones stand, and how long the life of each is: the years on the stones decide the lengths. The friends stand together, in front, where all of them can be seen at once (a shallow curve; on a narrow screen two abreast, the further ones taller), and the first of them is the one that is read
export const YD = .656, ROW = 3.7, COL = 3.1, long = (id) => .062 * (PEOPLE[id][2] - PEOPLE[id][1]);
const NARROW = innerHeight > innerWidth, NEXT = 1.62, STONES = (NARROW ? [[0, 0], [1.32, 0], [-.27, 2.1, 1.3], [1.59, 2.1, 1.3], [-.66, 4.9, 1.85], [1.98, 4.9, 1.85]] : [[0, 0], [NEXT, .04], [-NEXT, .04], [2 * NEXT, .22], [-2 * NEXT, .22], [3 * NEXT, .55]]).map(([x, z, big = 1], i) => ({ x, z, id: i, lean: i ? .05 * (h1(i * 2.3) - .5) : 0, big, h: long(i) }));
for (let j = 0; j < 8; j++) for (let i = -4; i < 5; i++) { const n = i * 9 + j * 31 + 40, x = i * COL + (j % 2 ? COL / 2 : 0) + .5 * (h1(n * 3.7) - .5), z = j * ROW + .5 * (h1(n * 9.1) - .5), id = DEAR + Math.floor(h1(i * 5.3 + j * 9.1 + 4) * 8); if ((!j && x < 7.2) || (NARROW && z < 7.5 && Math.abs(x) < 6) || h1(i * 3.1 + j * 7.7) < .10) continue; STONES.push({ x, z, id, lean: .16 * (h1(n * 2.3) - .5), big: .86 + .26 * h1(n * 4.9), h: long(id) }); }
const open_ = (p) => S(.44, .56, p) * (1 - S(.80, .93, p)), many = (p) => S(.70, .84, p) * (1 - S(.88, 1, p)), dim = (p) => S(.45, .52, p) * (1 - S(.80, .92, p));
// how far somebody has walked when they are at u, counted in their own steps, so that no foot ever slides
const tall_ = (u) => .34 + .62 * S(0, .30, u) - .07 * S(.7, 1, u), STEPS = (() => { const o = [0]; for (let i = 1; i <= 100; i++) o.push(o[i - 1] + .01 / tall_(i / 100)); return o; })(), steps = (u) => { const a = Math.min(99, Math.floor(u * 100)); return mix(STEPS[a], STEPS[a + 1], u * 100 - a); };
export default {
  id: 'graves', bodies: ['stone', '@walk', '@run'], quiet: 1,
  solid(p, s) {
    const O = open_(p), N = many(p), D = dim(p), t = s.t, T = s.tall, ro = this.cam(p, s).ro, out = [];
    if (D < .985) STONES.forEach((o, i) => { if (o.z < ro[2] + .15) return; const at = [o.x, -.16, o.z]; out.push({ of: 'stone', who: i, at, dry: 1, big: o.big, turn: [i < DEAR ? .05 * o.x : .10 * (h1(i * 6.1) - .5), 0, o.lean] }); if (o.z < 9) out.push({ of: 'stone', who: 128 + i, at: [o.x, .16, o.z], big: o.big, turn: [i < DEAR ? .05 * o.x : .10 * (h1(i * 6.1) - .5), 0, Math.PI - o.lean], dry: -1 }); });
    // one life: the same person at every moment of it, all of them on their way
    const life = (o, n, k, thick) => { const h = o.h * k; for (let i = 0; i < n; i++) { const u = (i / n + t * .0105 * 4.5 / o.h + h1(o.x * 3 + o.z) * (thick ? 0 : 1)) % 1, big = tall_(u) * (thick ? 1 : .9) * k * S(0, .025, u) * S(1, .975, u); if (big < .03) continue; const step = steps(u) * 2 * o.h / 1.42, run = u < .2, a = { of: run ? '@run' : '@walk', who: 64 + Math.floor(u * 60), big, step: run ? step * .62 : step, kin: 3 + Math.round(o.x * 7 + o.z * 13 + 60) % 50, bow: .55 * S(.74, 1, u), nod: .25 * S(.74, 1, u), wide: 1 }, x = o.x + (u * 2 - 1) * h; out.push({ ...a, at: [x, YD, o.z], turn: [0] }); if (thick) out.push({ ...a, who: a.who + 128, at: [x, -YD, o.z], turn: [0, Math.PI], dry: -1 }); } };
    if (O > .04) life(STONES[0], T ? 9 : 12, O, 1); if (N > .04) for (let i = 1; i < STONES.length; i++) if (STONES[i].z < 20 && (STONES[i].z > 2 || STONES[i].x > 2)) life(STONES[i], STONES[i].z < 9 ? 3 : 2, N, 0);
    return out;
  }, load: async (gl) => ({ uText: picture(gl, await stones()) }),
  // over the field, down between the rows, up to one stone, into the stroke; along the life in it, and back out until all of them can be seen
  cam(p, s) {
    const T = s.tall, L = STONES[0].h, l = Math.min(L, 4.5), c = path(T ? [[-.2, [-5, 6, -12, -2, .5, 6]], [.08, [.66, 3.3, -2.5, .66, .12, 1.1]], [.32, [.66, 3.1, -2.15, .66, .10, 1.1]], [.42, [0, .80, -1.75, 0, .52, 0]], [.49, [0, .78, -1.0, 0, .66, 0]], [.58, [-l * .7, 1.25, -5.2, -l * .7, .35, 0]], [.72, [l * .7, 1.15, -5.2, l * .7, .35, 0]], [.83, [0, 5.5, -13, 0, 0, 5]], [1.1, [0, 3.0, -8, 0, .4, 7]]]
      : [[-.2, [-3, 8.5, -15, 0, .5, 9]], [.10, [-.5, 1.75, -7.4, .55, .42, 0]], [.33, [.9, 1.30, -6.4, .76, .30, 0]], [.42, [-.42, .73, -1.25, -.34, .665, 0]], [.49, [-.10, .69, -.62, -.09, .666, 0]], [.59, [-l, 1.35, -5.0, -l + .2, .95, 0]], [.72, [l * .4, 1.25, -5.2, l * .42, .95, 0]], [.83, [-3.4, 4.6, -11.5, -1.4, .9, 6]], [1.1, [-2.4, 2.4, -7.4, -1.0, 1.2, 8]]], p);
    return eye(c, s, .045 * (1 - .7 * S(.05, .20, p) * (1 - S(.50, .60, p))), T ? .9 : 1.1);
  },
  look: (p) => ({ bloom: 1.05, echo: .10, expo: 1.05, warm: 0, vig: .42, wide: .5, trip: .06 }),
  knobs: (p) => [open_(p), many(p), dim(p), 0], more: tell('graves'),
  dust: { a: 81, n: 1, size: 1.3, gain: 3, firm: 1 },
  grain: {
    seat: `
vec3 mine(vec4 h,vec2 gid,out float lum){vec4 g=more4(gid,5.);vec3 p;
  if(h.w<.42){ // what a life throws off while it goes on
    float k=uK.x,x=(g.x*2.-1.)*${long(0).toFixed(3)}*k,u=fract(uT*(.05+.10*g.y)+g.z);p=vec3(x+.35*u*u,${YD.toFixed(3)}+.02+1.5*u*u*g.w*k,(g.y-.5)*.10*(1.+4.*u));p.x+=.05*sin(uT+g.w*40.)*u;lum=k>.05?(.9*(1.-u)*(1.-u)+.04)*k:0.;return p;}
  // fireflies, low over the rice, each with its own patience
  float z=-3.+26.*h.z;p=vec3((h.x*2.-1.)*(4.+z*.75),.15+1.7*h.y*h.y,z);p+=vec3(.7*sin(uT*.23+g.x*40.),.22*sin(uT*.41+g.y*40.),.5*cos(uT*.19+g.z*40.));lum=20.+1.9*step(.90,g.w)*pow(sat_(sin(uT*(.7+.6*g.x)+g.y*60.)),5.);return p;}`,
    tone: `ink=0.;thin=1.;c=tone<1.5?mix(vec3(1.,.62,.26),vec3(1.,.88,.62),h.y):vec3(.72,1.,.34);`,
  },
  frag: `${AIR}${SKIN}uniform sampler2D uText;
const float YD=${YD.toFixed(3)};const vec3 ST[${STONES.length}]=vec3[${STONES.length}](${STONES.map((o) => `vec3(${o.x.toFixed(3)},${o.z.toFixed(3)},${o.h.toFixed(3)})`).join(',')});
vec3 heaven(vec3 rd){float y=max(rd.y,0.);vec3 c=mix(vec3(.030,.066,.108),vec3(.0035,.005,.016),smoothstep(0.,.34,y));c+=vec3(.30,.135,.05)*exp(-y*15.)*exp(-pow((rd.x-.24)*2.2,2.))*.55;
  vec2 e=rd.xy*rot(.62);float w=e.y-.40+.07*sin(e.x*3.),b=exp(-w*w*30.),f=fbm2(e*vec2(5.,11.)+3.);c+=(vec3(.16,.19,.38)*f+vec3(.75,.46,.30)*pow(f,4.)*1.7)*b*.62*(1.-.8*ss(.03,.0,abs(w+.05*f-.02))*f);
  float st=stars(rd,62.)+.6*stars(rd.zxy,118.)+.35*stars(rd,190.);return c+vec3(.86,.92,1.)*st*smoothstep(.02,.16,y);}
// a number, from the picture of the names: which of the two, and where on it
float year(vec2 q,float k){vec2 u=vec2((k<.5?.25:.75)+q.x*.36,.72-q.y*.36);if(abs(q.x)>.68||abs(q.y)>.55)return 0.;return textureLod(uText,vec2(u.x*.25,u.y*.25),1.).r;}
// the strokes themselves, opened: x how much light, y how near
vec3 lives(vec3 ro,vec3 rd,float sgn,float lim,vec2 wob){vec3 c=vec3(0);float O=uK.x,N=uK.y;int n=N>.01?${STONES.length}:1;for(int i=0;i<n;i++){vec3 s=ST[i];float g=(s.y-ro.z)/rd.z,k=i==0?max(O,.0):N;if(g<.05||g>lim||k<.004)continue;vec2 q=ro.xy+rd.xy*g+wob*(i==0?1.:.4)*g;q.y*=sgn;q-=vec2(s.x,YD);float h=mix(.052,s.z,k),d=max(abs(q.x)-h,0.),y=abs(q.y+.004),px=.0011*g;float run=pow(.5+.5*sin(q.x*2.1-uT*1.7+float(i)),6.);
    float th=mix(.0085,.0045,k)+px,ln=ss(th*1.6,th*.4,length(vec2(d,y)));c+=(vec3(1.,.74,.36)*(.9+1.5*run)*ln+vec3(1.,.50,.18)*exp(-length(vec2(d,y))*mix(26.,9.,k))*.20)*(i==0?ss(.0,.12,O):N);
    if(i==0&&O>.02){float sc=mix(.12,.92,O),wd=h+sc*.86;vec2 a=vec2(q.x+wd,q.y-sc*.20)/sc,b=vec2(q.x-wd,q.y-sc*.20)/sc;float yr=year(a,0.)+year(b,1.);c+=vec3(1.,.80,.50)*yr*(.75+.25*sin(uT*1.3+q.x))*ss(.05,.4,O)*1.05;}}
  return c;}
vec4 scene(vec3 ro,vec3 rd,vec2 uv){float O=uK.x,D=uK.z,t=90.;vec3 c=heaven(rd);vec2 wob=vec2(0);float tw=-ro.y/rd.y;bool wet=rd.y<0.;ivec2 off=ivec2(0);
  // a dyke with trees on it, and behind it another
  for(int i=0;i<3;i++){float f=float(i),z=74.-19.*f,g=(z-ro.z)/rd.z;vec2 q=ro.xy+rd.xy*g;float h=1.1+.5*f+2.6*pow(n2(vec2(q.x*.11+f*7.,2.)),2.5)*(1.+.6*n2(vec2(q.x*1.9,f)))+.25*n2(vec2(q.x*4.3,f+5.));if(g>0.&&q.y<h&&!wet){c=mix(vec3(.004,.008,.014),c,.30-.12*f)+vec3(.95,.52,.22)*thr(h-q.y,.07)*.16*(1.-.8*D);t=g;}}
  if(wet){vec3 P=ro+rd*tw;vec2 q=P.xz;t=min(tw,90.);float fa=exp(-tw*.06);vec2 n=vec2(n2(q*vec2(1.3,2.1)+uT*vec2(.16,.10))-.5,n2(q*vec2(2.7,4.3)-uT*.17)-.5)*vec2(.020,.050)+vec2(n2(q*9.+uT*.4)-.5)*.010*fa;
    // rings: something under the water touches it from below
    for(int i=0;i<2;i++){float f=float(i);vec2 z=q*(.55+.35*f)+f*5.,j=floor(z),u=fract(z)-.5-.4*(vec2(h2(j+3.),h2(j+8.))-.5);float r=h2(j+f*19.),ph=fract(uT*(.16+.12*r)+r*7.),l=length(u);n+=u/(l+.01)*cos((l-ph*.4)*60.)*exp(-pow((l-ph*.4)*22.,2.))*(1.-ph)*.030*step(.5,r);}
    vec3 rr=normalize(vec3(rd.x+n.x,-rd.y+n.y,rd.z));rr.y=abs(rr.y);wob=vec2(n.x,-n.y)*.55;off=ivec2(vec2(n.x,-n.y)*min(uRes.x,uRes.y)*.55);float fr=.16+.84*pow(1.-sat(-rd.y),3.);c=heaven(rr)*fr*.95+vec3(.0025,.005,.008);
    vec2 e=fract(vec2(q.x/${COL.toFixed(2)},q.y/${ROW.toFixed(2)}));float bk=ss(.055,.0,abs(e.y-.5))*(.6+.5*n2(q*3.));c=mix(c,vec3(.006,.010,.010)+vec3(.05,.085,.03)*n2(q*vec2(9.,30.)),bk*.75*(1.-D));c=mix(c,heaven(normalize(vec3(rd.x,.02,rd.z))),1.-exp(-tw*.018));}
  // stones and people; what lies upside down in the water moves with it
  Skin k=skin();if(wet&&t<89.){ivec2 z=textureSize(uSkinA,0)-1,i=clamp(ivec2(gl_FragCoord.xy)+off,ivec2(0),z);vec4 a=texelFetch(uSkinA,i,0),b=texelFetch(uSkinB,i,0);int w=int(b.w)/32;if(k.on<.3||k.who>=128||k.who<64&&k.t>t+.012){k.on=0.;if(a.w>0.&&w>=128){k.on=1.;k.t=a.w;k.n=normalize(a.xyz);k.q=b.xyz;k.who=w;}}}
  if(k.on>0.&&(k.who>=128||k.t<t+(k.who<64?.012:.3))){bool up=k.who<128;int w=k.who%128;vec3 b;float ri=pow(1.-abs(dot(k.n,rd)),2.2);vec3 nn=k.n;if(!up)nn.y=-nn.y;
    if(w>=64){float ag=float(w-64)/60.;vec3 h=mix(vec3(1.,.80,.54),hue(.12+.80*ag),.62);float d=sat(dot(nn,normalize(vec3(-.45,.55,-.70))));float hr=ss(1.625,1.66,k.q.y-1.1*(k.q.x-.085))*step(.2,ag);b=carve(k,rd,normalize(vec3(-.80,up?.42:-.42,-.12)),mix(vec3(1.,.92,.78),h,.55),h*.45,40.)*.80*(1.-.75*hr)+h*(ri*.50+.015);b+=vec3(1.,.62,.24)*pow(sat(dot(nn,normalize(vec3(.25,-.75,-.60)))),1.5)*exp(-max(k.q.y,0.)*.9)*.75;b+=vec3(1.,.70,.32)*exp(-max(k.q.y,0.)*2.6)*.34*(.3+d);b+=h*thr(abs(fract(k.q.y*1.6-uT*.45+ag*4.)-.5),.026)*.16;}
    else{vec3 L=normalize(vec3(-.62,.52,-.58));bool me=w==0;float d=sat(dot(nn,L)),s=n3(k.q*15.)*.35+n3(k.q*43.)*.35+n3(k.q*120.)*.3;b=mix(vec3(.010,.018,.034),vec3(.52,.68,.86),d*d)*(.35+1.0*s)*1.05;b+=vec3(.55,.80,1.)*ri*.60*sat(nn.y+.5);b*=1.-.55*ss(.52,.66,n3(k.q*vec3(7.,3.,7.)+float(w)))*(.4+.6*ss(1.1,.2,k.q.y));
      b=mix(b,vec3(.030,.060,.022)*(.5+s),ss(.55,.75,n3(k.q*5.+float(w)*3.)+.25*ss(.5,.1,k.q.y))*.8);
      // the writing on it, cut in, with a little of the fire below in every stroke
      vec2 q=k.q.xy;if(k.q.z<.0&&!me||k.q.z<.02&&me){int id=0;float r=h1(float(w)*3.3);${STONES.map((o, i) => (o.id ? `if(w==${i})id=${o.id};` : '')).join('')}vec2 u=vec2(q.x/1.10+.5,.5-(q.y-.92)/.55);if(u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.){vec2 at=(vec2(float(id%4),float(id/4))+u)*vec2(.25,.25);float l=log2(1.+k.t*.45);vec4 x=textureLod(uText,at,l),y=textureLod(uText,at+vec2(-.0012,-.002),l);float er=id<${DEAR}?1.:ss(.18,.50,s+.2*(1.-r));b*=1.-.75*x.r*er;b+=vec3(1.,.66,.32)*max(y.r-x.r,0.)*.9*er+vec3(1.,.62,.28)*x.r*er*(id<${DEAR}?1.15+.25*sin(uT*1.1-q.x*3.):.24+.24*sin(uT*1.1-q.x*6.+q.y*3.));
          float on=me?1.:.75;b+=vec3(1.,.74,.36)*x.g*on*(1.2+1.6*pow(.5+.5*sin(uT*1.5+r*6.),3.));b+=vec3(1.,.50,.18)*textureLod(uText,at,5.2).g*on*2.6;}
        // the place for a portrait, long empty
        float ph=length((q-vec2(0.,1.33))*vec2(1.25,1.));b=mix(b,b*.35,ss(.135,.130,ph));b+=vec3(.55,.75,.95)*thr(abs(ph-.132),.004)*.40;}
      b+=vec3(1.,.42,.12)*exp(-length(k.q-vec3(.0,.08,-.30))*3.4)*.55*(.8+.2*sin(uT*2.3+float(w)*3.));b=mix(heaven(vec3(rd.x,.03,rd.z)),b,exp(-k.t*.028));b*=1.-D;}
    if(!up)b*=.42;c=mix(c,b,k.on*(w>=64?1.:1.-D));if(k.on>.5&&up&&D<.5)t=k.t;else if(k.on>.5&&up&&w>=64)t=k.t;}
  // rice, in rows between the stones, black against whatever is bright
  if(D<.99)for(int i=6;i>=0;i--){float zz=-1.75+${ROW.toFixed(2)}*float(i)*.5,g=(zz-ro.z)/rd.z;if(g<.25||g>t)continue;vec2 q=ro.xy+rd.xy*g;if(q.y>.62||q.y<0.)continue;for(int m=0;m<2;m++){float cl=q.x*3.4+float(i)*.37+float(m)*.5,j=floor(cl),fx=(fract(cl)-.5)/3.4,r=h2(vec2(j,float(i)+float(m)*20.));if(r<.12)continue;float hh=.26+.26*r;if(i<2&&q.x>-4.6&&q.x<6.4)hh*=.40;for(int b=0;b<4;b++){float a=(float(b)-1.5)*.34+.3*(h2(vec2(j,float(b)+r*9.))-.5),u=q.y/hh,x=fx-a*q.y*(.45+.9*u)-.035*sin(uT*.9+q.x*.8+float(i))*u*u;if(u<1.){float dd=abs(x)-.011*(1.-u);float al=ss(.004+.0012*g,-.002,dd);c=mix(c,mix(vec3(.004,.010,.010),vec3(.16,.30,.17),u*u)*(.35+.8*r)*exp(-g*.06)+vec3(1.,.55,.2)*.10*u*u*step(.8,r),al*(1.-D));}}}}
  // incense before each of the nearest: a red point, and the smoke going up
  if(D<.99)for(int i=0;i<9;i++){vec3 s=ST[i];vec3 b=vec3(s.x+.20,.34,s.y-.34);float g=(b.z-ro.z)/rd.z;if(g<.2||g>t+.6)continue;vec2 q=ro.xy+rd.xy*g-b.xy;float f=float(i);c+=(vec3(1.,.30,.07)*exp(-length(q)*70.)*2.4+vec3(1.,.35,.10)*exp(-length(q)*9.)*.10)*(1.-D);c=mix(c,vec3(.02,.012,.010),ss(.006,.003,abs(q.x))*step(q.y,0.)*step(-.42,q.y)*.9*(1.-D));if(q.y>0.){float x=q.x-.10*q.y*sin(q.y*2.1-uT*.8+f*2.)-.04*sin(q.y*6.-uT*1.6+f)*min(q.y,1.),wd=.006+.030*q.y;c+=(vec3(.36,.44,.58)*exp(-x*x/(wd*wd))*.20+vec3(1.,.72,.45)*thr(abs(abs(x)-wd),.0025+.003*q.y)*.26)*exp(-q.y*.75)*(1.-D);}}
  c+=lives(ro,rd,1.,wet&&t<89.?t+.02:90.,vec2(0));if(wet)c+=lives(ro,rd,-1.,90.,wob)*.38;
  return vec4(c,t);}
`,
};
