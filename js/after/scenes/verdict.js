// What the visitor has made of us. It has put everything it dug up in one heap and set its lamp down in front of it, and on the wall behind there is the shadow of somebody.
import { eye, path, picture, S, tell, AIR, SKIN } from '../kit.js';
import { frames } from '../film.js';
// what, how big, where in the heap (across, up, towards one), which way it has come to lie
const HEAP = [['bust', 1.5, 0, 1.25, .3, .5, .1, .32], ['horn', 1.25, -1.7, 1.05, -.3, .9, -.2, -.35], ['voyager', 1.15, 1.75, 1.15, .2, -.6, .5, .5], ['skull', .8, .75, .62, -1.35, .55, -.1, .22], ['watch', .75, -.75, .55, -1.5, .3, -.9, .4], ['duck', .62, 1.85, .48, -1.3, -.9, 0, .05], ['key', .85, -.1, .35, -2.1, .2, 1.35, .9], ['horn', .8, .85, 2.35, .5, -1.0, .2, .6],
  ['duck', .5, -1.0, 2.05, .1, 1.1, .1, -.25], ['watch', .6, 1.3, 1.75, -.6, -.5, -.6, -.5], ['key', .7, -2.5, .35, -1.1, 1.1, 1.3, .3], ['skull', .62, -.35, 2.75, .5, -.4, 0, -.15], ['bust', .85, 2.9, .75, .5, -1.2, .1, 1.25], ['key', .75, .35, 1.75, -.9, .8, .3, 1.0], ['duck', .42, -1.9, .33, -1.9, .4, 0, 0], ['watch', .5, 2.7, .35, -1.0, .7, -1.2, .2]];
export default {
  id: 'verdict', load: async (gl) => ({ uFilm: picture(gl, await frames()) }), bodies: ['@walk', 'key', 'duck', 'watch', 'horn', 'bust', 'voyager', 'skull'], quiet: 1,
  solid(p, s) {
    const T = s.tall, off = S(.80, 1.04, p), X = T ? 0 : 1.7, k = T ? .82 : 1, sway = .05 * Math.sin(s.t * 1.3);
    return [{ of: '@walk', at: [X + (T ? .3 : 1.0) + 5.2 * off, -.6 + sway * .3, 14.6], big: (T ? 6.2 : 7.0) * (1 + .012 * Math.sin(s.t * 2.1)), turn: [-.22 - .16 * Math.sin(s.t * .2)], step: .13 + s.t * .055 + off * 1.1, wide: 1.06 },
      ...HEAP.map(([of, big, x, y, z, a, b, c], i) => ({ of, who: 1 + i, at: [X + x * k, y * k, 6 + z * k], big: big * k, turn: [a, b, c] }))];
  },
  // first one is among the things; then the lamp is lit, and one goes back far enough to see what they add up to
  cam(p, s) { const T = s.tall, x = T ? 0 : -3.4; const c = path(T ? [[-.2, [2.2, 1.6, .2, .2, 1.3, 6]], [.24, [1.4, 1.5, -1.0, 0, 1.6, 6]], [.44, [0, 1.8, -8.5, .1, 1.6, 10]], [.62, [2, 1.0, -5.5, .1, 1.5, 10]], [.82, [-2, 3.2, -8, .1, 1.6, 10]], [1.1, [0, 2.4, -12, .8, 2.0, 10]]]
    : [[-.2, [4.9, 1.7, .6, .6, 1.0, 6]], [.25, [2.2, 1.3, -1.6, -.4, 2.3, 6]], [.44, [x + 1, 2.4, -9.5, x + 1.2, 5.2, 10]], [.62, [x + 6.2, .75, -3.2, x + 2.2, 5.0, 10]], [.82, [x - 3.5, 5.0, -9.0, x + 1.4, 5.0, 10]], [1.1, [x + 2, 2.2, -14, x + 2.6, 5.8, 10]]], p); return eye(c, s, .07, T ? .82 : 1.05); },
  look: (p) => ({ bloom: .9, echo: .12 + .12 * S(.82, 1, p), expo: 1.08, warm: .03, vig: .42, wide: .3, trip: .04 }),
  knobs: (p) => [.22 + .78 * S(.24, .46, p), S(.80, 1.02, p), 0, 0], more: tell('verdict'),
  dust: { a: 85, n: 1, size: 1.1, gain: 3.4, firm: 1 },
  grain: {
    seat: `
vec3 mine(vec4 h,vec2 gid,out float lum){vec4 g=more4(gid,5.);float X=uTall>.5?0.:1.7,K=uK.x,off=uK.y;vec3 L=vec3(X-1.15,.55,2.7);
  if(h.w<.62){ // what hangs in the light between the lamp and the wall
    vec3 w=vec3(X+(h.x*2.-1.)*11.,h.y*13.-.5,14.4);float u=pow(g.x,.7);vec3 p=mix(L,w,u)+.12*sin(uT*vec3(.21,.17,.13)+g.xyz*30.);lum=(.10+.9*pow(g.w,5.))*(.10+.9*K)*exp(-u*1.1)*(1.-.7*off)*.8;return p;}
  if(h.w<.80){ // and what comes off the things themselves
    float l=fract(h.x+uT*(.03+.04*g.x)),a=h.y*6.283;vec3 p=vec3(X+cos(a)*2.6*sqrt(g.y)+.4*sin(l*7.+g.z*20.),.5+1.8*(1.-g.y)+l*5.,6.+sin(a)*1.6*sqrt(g.y));lum=10.+(1.-l)*(1.-l)*(.12+1.2*pow(g.w,6.))*K;return p;}
  vec3 p=vec3((h.x*2.-1.)*15.,h.y*h.y*11.,-8.+22.*h.z);p.x+=.6*sin(uT*.2+g.y*30.);p.y+=.4*sin(uT*.17+g.x*30.);lum=20.+.10+.6*step(.94,g.z);return p;}`,
    tone: `ink=0.;thin=1.;c=tone<.5?mix(vec3(1.,.60,.28),vec3(1.,.86,.58),h.y):tone<1.5?mix(vec3(1.,.70,.40),vec3(.70,.62,.95),h.y):mix(vec3(.50,.55,.90),vec3(1.,.74,.50),step(.5,h.y));`,
  },
  frag: `${AIR}${SKIN}uniform sampler2D uFilm;
vec4 scene(vec3 ro,vec3 rd,vec2 uv){float K=uK.x,off=uK.y,t=90.,X=uRes.x>uRes.y?1.7:0.,fk=.93+.05*sin(uT*7.1+2.*sin(uT*2.3))+.03*sin(uT*13.);vec3 L=vec3(X-1.15,.55,2.7),lamp=vec3(1.,.63,.29)*fk*(.10+.90*K)*(1.-.62*off),sky=vec3(.20,.26,.50),c;
  // the sky over the pit
  c=mix(vec3(.030,.030,.075),vec3(.006,.009,.030),ss(0.,.6,rd.y))+vec3(.75,.85,1.)*SKYSTAR(rd,38.)*.55;
  // the wall it dug: earth lying on earth, a root here and there, the marks of the tool
  float tw=(15.-ro.z)/rd.z,top=12.6;vec2 w=ro.xy+rd.xy*tw;top+=.5*n2(vec2(w.x*.35,1.))+.12*n2(vec2(w.x*2.6,5.));
  vec3 P=ro+rd*tw;bool gr=false;float tg=rd.y<0.?-ro.y/rd.y:1e3;if(tg<tw){gr=true;P=ro+rd*tg;}
  vec3 wl=vec3(0.);if(tw>0.&&w.y<top){float y=w.y+.55*n2(vec2(w.x*.22,2.))+.10*n2(vec2(w.x*1.4,7.)),la=y*1.15,i=floor(la),f=fract(la);float g=fbm2(vec2(w.x*1.5,w.y*4.)+i*7.),st=n2(w*vec2(9.,11.)),dg=n2(vec2(w.x*3.2+w.y*1.1,w.y*.55));
    vec3 al=mix(mix(vec3(.36,.22,.13),vec3(.50,.36,.23),h1(i*3.7)),vec3(.22,.17,.16),step(.72,h1(i*5.1+2.)))*(.55+.75*g)*(.8+.35*st);al*=1.-.35*ss(.10,.0,f)*(.4+n2(vec2(w.x*2.,i)));al*=.80+.40*ss(.35,.65,dg);
    // stones and sherds that are still in it
    vec2 q=w*vec2(1.7,2.3)+i*3.1,id=floor(q);q=fract(q)-.5-.4*(vec2(h2(id),h2(id+7.))-.5);float s=h2(id+3.),r=.07+.12*h2(id+5.),sd=length(q*vec2(1.,1.5+s))-r;if(s>.72){al=mix(al,vec3(.55,.48,.42)*(.6+.6*n2(w*14.))*(.7+.6*ss(-.1,.1,q.x+q.y)),ss(.02,-.01,sd));al*=1.-.45*ss(.05,.0,abs(sd+.0))*step(0.,sd);}
    float rt=abs(w.x-X-6.2-.5*sin(w.y*.8)-.25*n2(vec2(w.y*2.,3.)))-.05*ss(2.,12.,w.y);al=mix(al,vec3(.20,.12,.07),ss(.03,.0,rt)*step(3.5,w.y));al*=1.-.4*ss(.35,.0,rt)*step(3.5,w.y);
    wl=al;vec3 v=vec3(w,15.)-L;float d2=dot(v.xy,v.xy);c=al*(lamp*3.4/(1.+d2*.016)*exp(-d2*.0045)+sky*.16*ss(4.,13.,w.y));c+=vec3(1.,.8,.55)*thr(top-w.y,.03)*.12;t=tw;}
  if(gr){vec2 p=P.xz;float g=fbm2(p*1.3),st=n2(p*13.);vec3 al=vec3(.30,.20,.13)*(.5+.9*g)*(.8+.4*st);vec3 v=L-P;float d2=dot(v,v);
    // each thing puts its own shadow away from the lamp
    float sh=1.;vec2 e=p-L.xz,cn=vec2(X,6.)-L.xz;float len=length(cn);cn/=len;float al_=dot(e,cn),ac=abs(e.x*cn.y-e.y*cn.x);sh=1.-.88*ss(len-1.7,len-.6,al_)*ss(.62+.06*al_,.40,ac/max(al_,.1));
    // string on pegs, a square to a metre
    float ln=min(abs(fract(p.x*.5+.15)-.5),abs(fract(p.y*.5)-.5))*2.;al=mix(al,vec3(.85,.78,.66),thr(.5-0.*ln-abs(fract(p.x*.5+.65)-.5),.0)*0.+ss(.010+.0012*tg,.004,ln)*.55);
    c=al*(lamp*(2.6*max(v.y,.12)/sqrt(d2)/(1.+d2*.05)+1.4/(1.+d2*.10))*sh+sky*.10);t=tg;}
  Skin k=skin();if(k.on>0.){
    if(k.who==0){ // a shadow; and since there is nobody to throw it, one can see through it
      vec3 n=vec3(.004,.006,.020)+mix(vec3(.05,.07,.20),vec3(.22,.08,.16),fbm2(w*.35+3.))*.22*pow(fbm2(w*.5+uT*.01),1.5);vec2 g=w*3.4;for(int j=0;j<2;j++){vec2 i=floor(g),f=fract(g)-.5-.6*(vec2(h2(i),h2(i+9.))-.5);float s=h2(i+17.+float(j));n+=mix(vec3(.6,.75,1.),vec3(1.,.8,.6),h2(i+4.))*step(.66,s)*(.0016+.010*pow(h2(i+5.),9.))/(dot(f,f)+.0016)*(.7+.3*sin(uT*1.3+s*70.));g=g*2.3+7.;}
      float ed=pow(1.-abs(k.n.z),1.6);n*=K*(.8+.9*off);n+=c*.10*(1.-off);float dk=mix(ss(.0,.9,K),1.,off);c=mix(c,n+lamp*wl*ed*.35,k.on*dk*.985);}
    else{ // all of it is the one colour of the ground it came out of; only a little of its own is left
      vec3 q=ro+rd*k.t,v=L-q;float d2=dot(v,v);v/=sqrt(d2);int w_=k.who-1;vec3 own=w_==5||w_==8||w_==14?vec3(.60,.47,.22):w_==1||w_==7?vec3(.62,.40,.16):w_==2?vec3(.62,.60,.58):w_==4||w_==9||w_==15?vec3(.60,.46,.24):w_==6||w_==10||w_==13?vec3(.40,.34,.30):vec3(.72,.66,.56);
      float ao=ss(.05,.85,k.ao),d=max(dot(k.n,v),0.),up=sat(k.n.y),du=fbm2(q.xz*3.+q.y*2.)+.35*n2(q.xy*21.+q.z*9.);float cl=ss(.25,.85,du*.8+up*.55);vec3 al=mix(own*(.45+.5*du),vec3(.42,.30,.20)*(.6+.6*du),cl*.95);al*=.80+.35*h3(floor(k.q*180.));
      float se=1.;{float hd=dot(q-vec3(X,1.,6.),vec3(.0,.0,1.));se=mix(1.,.45,ss(-.4,1.4,hd));}
      vec3 h=normalize(v-rd);c=mix(c,al*(lamp*(d*4.6/(1.+d2*.085)*se*ao+.10*ao)+lamp*vec3(1.,.55,.30)*.30*max(k.n.z,0.)*ao+sky*(.10+.16*up)*ao)+lamp*pow(max(dot(k.n,h),0.),30.)*(1.-cl)*.55/(1.+d2*.08)*se*ao+vec3(1.,.62,.32)*pow(1.-abs(dot(k.n,rd)),3.)*max(k.n.z+.2,0.)*.30*K,k.on);if(k.on>.5)t=k.t;}}
  // the lamp itself, and the haze it makes
  {vec3 v=L-ro;float a=dot(v,rd);if(a>0.&&a<t+.6){float r=length(v-rd*a);c+=lamp*(vec3(1.,.9,.72)*ss(.075,.045,r)*3.+.010/(r*r+.012)*.55+.05/(r*r+.6)*.5);}c+=lamp*.045*exp(-abs(rd.y*8.-.4))*K;}
  return vec4(c,t);}
`,
};
