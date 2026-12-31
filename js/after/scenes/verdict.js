// What the visitor has made of us: one figure as tall as a tower, put together from everything that was dug up, and it walks. The things themselves go round it.
import { eye, path, picture, S, tell, AIR, SKIN } from '../kit.js';
import { frames } from '../film.js';
const THINGS = [['key', 1.0], ['duck', .8], ['watch', .95], ['horn', 1.0], ['bust', 1.5], ['key', .8], ['skull', 1.2], ['duck', .6], ['horn', .8], ['watch', .75], ['voyager', .9], ['key', .7]];
export default {
  id: 'verdict', load: async (gl) => ({ uFilm: picture(gl, await frames()) }), bodies: ['@walk', 'key', 'duck', 'watch', 'horn', 'bust', 'voyager', 'skull'], quiet: 1,
  solid(p, s) {
    const T = s.tall, k = S(-.05, .42, p), off = S(.82, 1.05, p), X = T ? 0 : 1.7, out = [{ of: '@walk', at: [X, .05, 6], big: 6.9 * (1 + .1 * off), turn: [-1.25 + .22 * Math.sin(s.t * .16)], step: .13 + s.t * .11, wide: 1.06 }];
    THINGS.forEach(([of, big], i) => { const u = i / THINGS.length, a = s.t * (.16 + .05 * (i % 3)) + u * 6.283 * 2.4, r = (T ? 2.6 : 4.1) + 1.5 * ((i * .618) % 1) + 5 * (1 - k) + 5 * off, y = 1.6 + 10.2 * u + .5 * Math.sin(s.t * .4 + i * 2); out.push({ of, who: 1 + i, at: [X + Math.cos(a) * r * (T ? .8 : 1), y, 6 + Math.sin(a) * r * .8], big: big * (T ? .75 : 1), turn: [s.t * .3 + i * 2, .5 * Math.sin(s.t * .23 + i), .6 * Math.sin(s.t * .19 + i * 3)] }); }); return out;
  },
  cam(p, s) { const T = s.tall, x = T ? 0 : -3.7; const c = path([[-.2, [x - 5, 15, -26, x, 9, 6]], [.22, T ? [3, 1.4, -5.5, 0, 6.0, 6] : [5.4, 1.2, -3.2, .4, 7.4, 6]], [.38, [x - 5.5, 5.2, -8.4, x + .8, T ? 5.4 : 6.6, 6]], [.55, [x - 1, 1.5, -11.5, x, T ? 5.0 : 6.2, 6]], [.82, [x + 5.0, 2.6, -8.6, x - .3, T ? 5.0 : 6.4, 6]], [1.1, [x, .9, -20, x, 8, 6]]], p); return eye(c, s, .09, T ? .82 : 1.05); },
  look: (p) => ({ bloom: .95, echo: .16 + .2 * S(.82, 1, p), expo: 1.05, warm: .05, vig: .44, wide: .5, trip: .12 }),
  knobs: (p) => [S(-.05, .42, p), S(.82, 1.02, p), 0, 0], more: tell('verdict'),
  dust: { a: 85, n: 1, size: 1.2, gain: 4, firm: 1 },
  grain: {
    seat: `
vec3 mine(vec4 h,vec2 gid,out float lum){vec4 g=more4(gid,5.);vec3 p,C=vec3(uTall>.5?0.:1.7,0.,6.);float off=uK.y;
  if(h.w<.74){ // everything in the ground gets up and winds itself round it
    float u=fract(h.x+uT*(.025+.02*g.x)),arm=floor(h.y*3.),a=u*9.+arm*2.0944+uT*.12,r=(.9+7.5*pow(1.-u,2.2)+off*u*7.)*(1.+.16*(g.y-.5)*(1.+2.*(1.-u)));p=C+vec3(cos(a)*r,u*13.5+.25*(g.z-.5),sin(a)*r*.85);p+=(g.xyz-.5)*.35*(1.-u*.5);lum=arm*10.+(.10+.9*g.w*g.w*g.w)*smoothstep(0.,.08,u)*smoothstep(1.,.8,u)*uK.x;return p;}
  p=vec3((h.x*2.-1.)*16.,h.y*h.y*12.,-8.+26.*h.z);p.x+=.6*sin(uT*.2+g.y*30.);p.y+=.4*sin(uT*.17+g.x*30.);lum=30.+.12+.8*step(.93,g.z);return p;}`,
    tone: `ink=0.;thin=1.;c=tone<.5?mix(vec3(1.,.46,.14),vec3(1.,.82,.44),h.y):tone<1.5?mix(vec3(.95,.12,.34),vec3(1.,.55,.50),h.y):tone<2.5?mix(vec3(.14,.40,1.),vec3(.45,.95,1.),h.y):vec3(1.,.74,.50);`,
  },
  frag: `${AIR}${SKIN}uniform sampler2D uFilm;
// which of the pieces: whose it is, how near its edge
vec3 bit(vec3 q){vec3 i=floor(q),f=fract(q),id=i;float A=9.,B=9.;for(int z=-1;z<2;z++)for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec3 n=vec3(x,y,z),d=n+.15+.7*h33(i+n)-f;float l=dot(d,d);if(l<A){B=A;A=l;id=i+n;}else if(l<B)B=l;}return vec3(h3(id+3.),h3(id+11.),sqrt(B)-sqrt(A));}
vec4 scene(vec3 ro,vec3 rd,vec2 uv){float K=uK.x,off=uK.y,t=90.;vec3 C=vec3(uRes.x>uRes.y?1.7:0.,6.4,6.),gold=vec3(1.,.70,.32);
  // the sky turns round it, as if it were the pole of something
  vec3 e=normalize(C-ro);vec3 U=normalize(cross(vec3(0.,1.,0.),e)),V=cross(e,U);vec2 q=vec2(dot(rd,U),dot(rd,V))/max(dot(rd,e),.05);float r=length(q)+1e-3,a=atan(q.y,q.x),lr=log(r+.04);
  // the stars leave their tracks, as over a camera that was left open all night
  vec3 c=mix(vec3(.016,.010,.034),vec3(.004,.006,.020),ss(.1,1.3,r))+mix(vec3(.30,.11,.05),vec3(.10,.05,.22),ss(.2,1.2,r))*exp(-r*1.7)*(.25+.45*K)*(.55+.9*fbm2(q*2.2+uT*.015));
  for(int i=0;i<2;i++){float f=float(i),R=r*(34.+21.*f),id=floor(R),h=h1(id*1.7+f*50.),n=1.+floor(h1(id*3.1+f)*3.),u=fract(a/6.28318*n+h+uT*.006),len=.10+.38*h1(id*5.3+f*9.);float arc=ss(0.,.02,u)*ss(len,len*.15,u),l=thr(fract(R)-.5,.07+.02*f);vec3 k=mix(mix(vec3(1.,.72,.40),vec3(.55,.75,1.),h1(id*7.7)),vec3(1.,.36,.42),step(.84,h1(id*9.1)));c+=k*l*arc*(.10+.95*pow(h1(id*2.3+f*4.),3.))*(.45+.75*K);}
  c+=gold*(.030/(r*r+.06)*.55+pow(n2(vec2(cos(a),sin(a))*6.+uT*.05),3.)*exp(-r*2.2)*1.3)*K*(1.-off*.6);
  // the walls of the pit, step over step
  for(int i=0;i<4;i++){float f=float(i),zz=62.-13.*f,g=(zz-ro.z)/rd.z;vec2 p=ro.xy+rd.xy*g;float ax=abs(p.x-1.8),hh=max(ax-(13.-1.5*f),0.)*.72+1.6*n2(vec2(p.x*.16,f*3.))+.5*n2(vec2(p.x*.9,f))+.12*n2(vec2(p.x*5.,f));hh=min(hh,13.+2.*n2(vec2(p.x*.2,f+9.)));if(g>0.&&p.y<hh){float y=p.y+n2(vec2(p.x*.2,4.)),ln=thr(abs(fract(y*.9+.25*n2(vec2(p.x*.7,y)))-.5),.045);vec3 k=vec3(.010,.007,.014)+hue(.08+f*.05+y*.03)*ln*(.10+.30*pow(.5+.5*sin(p.x*.35-uT*.6+f*2.+y),4.))+gold*thr(hh-p.y,.05)*.45;c=mix(k,c,.12);t=g;}}
  if(rd.y<0.){float g=-ro.y/rd.y;vec2 p=ro.xz+rd.xz*g,o=p-C.xz;float R=length(o),A=atan(o.y,o.x);vec3 k=vec3(.012,.008,.010)*(.6+.8*fbm2(p*.6));
    // a square grid of string, as at every dig; whatever is in the squares lights up on its way to the middle
    float w1=.010+.0016*g,gr=max(thr(abs(fract(p.x/2.)-.5)*2.,w1),thr(abs(fract(p.y/2.)-.5)*2.,w1));k+=gold*gr*(.16+.75*pow(.5+.5*sin(R*.9+uT*1.3),8.))*exp(-g*.025);vec2 id=floor(p*1.4),f=(fract(p*1.4)-.5)*rot(h2(id)*6.);float s=h2(id+7.);if(s>.45){float bx=s<.6?abs(length(f)-.16):s<.8?abs(box2(f,vec2(.17,.10))):abs(length(f*vec2(1.,2.2))-.17);k+=hue(h2(id+3.))*thr(bx,.020+.004*g)*(.20+1.1*pow(.5+.5*sin(R*.9+uT*1.3-s),6.))*exp(-g*.03);}
    float sp=abs(fract(A*.4775+log(R+.5)*1.1-uT*.05)-.5);k+=mix(gold,hue(.9),.4)*thr(sp,.03+.10/(R+.5))*exp(-R*.20)*.5*K;k+=gold*exp(-R*R*.10)*.18*K;c=mix(k,c*.25,1.-exp(-g*.022));t=g;}
  Skin k=skin();if(k.on>0.){vec3 b;vec3 L=normalize(vec3(-.70,.50,-.45));
    if(k.who==0){bool hd=k.q.y>1.52;vec3 v=k.q*(hd?vec3(9.):vec3(8.2,6.6,8.2));vec3 m=bit(v+.25*sin(v.yzx*1.7));float born=ss(k.q.y/1.8*.6+.15*m.x,k.q.y/1.8*.6+.2+.15*m.x,K*1.05)*(1.-ss(m.y*.7,m.y*.7+.25,off));
      // each piece is still what it was: glass, a groove, a page, a circuit, clockwork, the print of a hand
      vec3 p=k.q*30.;float d=max(dot(k.n,L),0.),ri=pow(1.-abs(dot(k.n,rd)),2.2),T=hd?2.3+m.x*.9:m.x*6.,ln=fbm2(p.xy*.22+p.z*.17+m.y*9.),gl=26.;vec3 x;
      if(T<2.2){x=vec3(.86,.80,.70)*(.62+.35*ln)-vec3(.22,.20,.15)*thr(abs(ln-.5),.022);gl=60.;}else if(T<3.3){x=mix(vec3(.34,.17,.06),vec3(.10,.42,.34),ss(.42,.62,ln));}else if(T<4.2){x=vec3(.055,.060,.095)*(.7+.8*ln);gl=90.;}else if(T<5.){float l=ss(.5,.62,n2(vec2(p.x*1.6+p.z,floor(p.y*1.3))))*step(.3,fract(p.y*1.3));x=vec3(.74,.58,.36)*(.80-.55*l);gl=8.;}
      else{float nn=mod(floor(m.x*91.7),7.)+1.;vec2 fu=abs(fract(k.q.xy*vec2(1.55,1.75)+m.xy*9.)*2.-1.);vec3 im=textureLod(uFilm,(vec2(mod(nn,4.),floor(nn*.25))+.04+.92*vec2(fu.x,1.-fu.y))*vec2(.25,.5),0.).rgb;float g=dot(im,vec3(.33));x=mix(vec3(g),im,.45)*vec3(1.25,.98,.72);x=x/(1.+.9*g);}
      // a bevel at every join, so that the pieces have a thickness
      vec3 h=normalize(L-rd);float be=ss(.0,.13,m.z);b=x*(vec3(.10,.09,.16)+vec3(2.3,1.9,1.45)*pow(d,1.15)+vec3(1.2,.52,.18)*.85*max(dot(k.n,normalize(vec3(.8,.1,.3))),0.))*mix(.45,1.,be)*(.82+.30*h3(floor(k.q*260.)));b+=vec3(1.,.90,.74)*pow(max(dot(k.n,h),0.),gl)*(gl>20.?.65:.10);
      float sm=thr(m.z,.030);b=mix(b,b*.25,ss(.09,.02,m.z)*.7);b*=.80*mix(.55,1.,ss(-.1,.6,d));b+=gold*sm*(.22+1.25*pow(.5+.5*sin(k.q.y*5.-uT*1.3+m.y*2.),3.));b+=mix(gold,vec3(.55,.45,1.),ss(-.3,.5,k.n.x))*ri*.75;
      b+=vec3(1.,.9,.7)*born*(1.-born)*5.;b=mix(gold*(ri*.55+.03),b,born);c=mix(c,b,k.on*mix(ri*.8+.1,1.,born));if(k.on>.5&&born>.5)t=k.t;}
    else{int w_=(k.who-1);bool dk=w_==1||w_==7,wt=w_==2||w_==9,ho=w_==3||w_==8,ti=w_==4||w_==10,sk=w_==6;vec3 key=dk?vec3(1.,.84,.20):sk?vec3(1.,.95,.88):ti?vec3(.80,.90,1.):ho?vec3(1.,.74,.40):vec3(1.,.86,.52),film=dk?vec3(.95,.30,.04):wt?vec3(.20,.45,1.):sk?vec3(.25,.35,.9):ti?vec3(.15,.55,.8):vec3(.75,.22,.12);b=carve(k,rd,L,key,film,wt?90.:46.);
      vec3 to=normalize(C-(ro+rd*k.t));b+=gold*pow(max(dot(k.n,to),0.),1.5)*.30*K;c=mix(c,b*1.15,k.on);if(k.on>.5)t=k.t;}}
  return vec4(c,t);}
`,
};
