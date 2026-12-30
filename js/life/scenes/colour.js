// Inside the hunter, and still falling. Light is a wave, and a wave cannot draw what is smaller than itself: red gives up first, then green, then violet.
// For a moment there is nothing. Then a beam of electrons comes down the picture line by line, and everything is there, sharp, and grey.
const S = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
export const GONE = { r: [.27, .37], g: [.39, .49], b: [.50, .58] }, BEAM = [.585, .72];
export default {
  id: 'colour',
  cam(p, s) { const z = p * 13 + s.t * .10; return { ro: [.5 * Math.sin(z * .21) + s.mx * .25, .4 * Math.cos(z * .17) + s.my * .2, z], ta: [.5 * Math.sin((z + 4) * .21) + s.mx * .7, .4 * Math.cos((z + 4) * .17) + s.my * .5, z + 4], f: s.tall ? .68 : .80, roll: z * .035 }; },
  look: (p) => ({ bloom: 1.15 - .75 * S(.57, .64, p), echo: .22 * (1 - S(.55, .61, p)), expo: 1.1, warm: 0, vig: .48 + .1 * S(.6, .8, p) }),
  knobs: (p) => [1 - S(...GONE.r, p), 1 - S(...GONE.g, p), 1 - S(...GONE.b, p), S(...BEAM, p)],
  dust: { a: 43, n: .6, size: .95, gain: 1.7 },
  frag: `
// tubes that things are carried along; bubbles that are carried; and one folded sheet
float tubes(vec3 p){float d=9.;for(int i=0;i<5;i++){float f=float(i);vec2 c=vec2(cos(f*1.257+.6),sin(f*1.257+.6))*(1.45+.55*sin(f*2.3))+.34*vec2(sin(p.z*.33+f*1.9),cos(p.z*.27+f*2.7));d=min(d,length(p.xy-c)-.115);}return d;}
float drops(vec3 p,out float id){vec3 g=vec3(2.5,2.5,2.2),i=floor(p/g),f=p-(i+.5)*g;float h=h3(i+3.);vec3 o_=(h33(i+7.)-.5)*1.15+.10*sin(uT*.5+h*vec3(30.,50.,70.));id=h;return h<.40?.9:length(f-o_)-(.20+.36*fract(h*13.));}
float folds(vec3 p){vec3 q=p*.82+vec3(0,0,3.);float g=dot(sin(q),cos(q.zxy*1.13))+.12*sin(p.z*2.3+p.x*1.7);return max(abs(g)*.62,.9*ss(1.6,.6,length(p.xy))-.02);}
vec4 scene(vec3 ro,vec3 rd,vec2 uv){
  vec2 hand=uM*uRes/min(uRes.x,uRes.y)*.5;float hd=exp(-dot(uv-hand,uv-hand)*16.)*(1.-ss(.53,.60,uP))*ss(.0,.03,length(uM));
  float line=.5*uRes.y/min(uRes.x,uRes.y)-uK.w*1.08*uRes.y/min(uRes.x,uRes.y),el=uK.w>0.?ss(-.004,.004,uv.y-line):0.;
  vec3 on=max(uK.xyz,vec3(hd)),col=vec3(0);float t=.15+.12*h2(gl_FragCoord.xy+fract(uT)*9.),grey=0.,w=mix(.017+.110*pow(ss(.17,.55,uP),1.3),.0095,el);float depth=0.;
  int N=el>.5?104:uP<.38?84:54;
  if(el>.5||on.x+on.y+on.z>.01)for(int i=0;i<N;i++){vec3 p=ro+rd*t;float id,a=tubes(p),b=drops(p,id),c=folds(p),m=min(min(abs(a),abs(b)),abs(c));float st=clamp(m*.62,mix(max(.055*ss(.22,.38,uP),.022),.011,el),.42),f=exp(-t*mix(.20,.24,el));
    if(el<.5){float ga=w*w/(a*a+w*w),gb=w*w/(b*b+w*w),gc=w*w/(c*c+w*w*.5);// too small to be drawn, a thing becomes a spot with rings round it
      ga*=.62+.62*cos(a/w*3.4);gb*=.62+.62*cos(b/w*3.4);gc*=.72+.45*cos(c/w*3.4);float run=.6+.8*pow(.5+.5*sin(p.z*2.4-uT*2.2),4.);
      col+=(vec3(.05,1.,.42)*ga*run*on.y*.95+mix(vec3(1.,.10,.12),vec3(1.,.46,.06),fract(id*7.))*gb*on.x*1.15+mix(vec3(.08,.20,1.),vec3(.48,.10,1.),.5+.5*sin(p.z*.7))*gc*on.z*.60)*st*f*1.25;}
    else{ // each membrane is two lines, and each tube is made of beads
      float a2=abs(a),b2=abs(abs(b)-.026),c2=abs(abs(c)-.020),bd=.55+.45*sin(p.z*30.+atan(p.y,p.x)*5.),q=w*w;grey+=(q/(a2*a2+q)*(.6+.9*bd)+q/(b2*b2+q)*1.05+q/(c2*c2+q)*.62+.012*ss(.02,-.04,b)+.004)*st*f*6.0;}
    t+=st;if(t>15.)break;}
  if(el>.5){float n=h2(gl_FragCoord.xy+fract(uT)*91.)-.5;grey=pow(max(grey-.035,0.),1.28);grey=grey/(1.+grey*.62);col=vec3(.93,.97,1.)*max(grey*1.05+n*.045+.004,0.);}
  // the waves themselves, drawn to scale: they get longer as we get smaller, until not one of them fits
  float z=exp(ss(.0,.62,uP)*2.9);
  // each is a parcel of light, not a line: a bundle of threads that swell and thin together, dying away at both ends
  float sand=h2(gl_FragCoord.xy+fract(uT*.7)*37.);sand=.35+.65*sand+1.8*step(.985,sand);
  for(int j=0;j<3;j++){float f=float(j),lam=(j==0?1.32:j==1?1.:.77)*.155*z,k=j==0?uK.x:j==1?uK.y:uK.z;if(k<.01)continue;float am=.075+.06*min(lam,1.6);vec2 q=rot(-.16+.13*f)*uv;q.y-=.17-.13*f;
    float mid=.34*sin(uT*.23+f*2.1),en=exp(-pow((q.x-mid)/(.34+.12*min(lam,2.)),2.)),ph=6.28318*q.x/lam-uT*(1.6-.2*f)+f*2.;vec3 h=j==0?vec3(1.,.13,.10):j==1?vec3(.12,1.,.46):vec3(.40,.24,1.);float a=0.,b=0.;
    for(int m=0;m<7;m++){float g=float(m)/6.,A=am*en*(1.-1.55*g),y=q.y-A*sin(ph+.55*g+.25*sin(q.x*5.+uT*.4+g*4.)),sl=sqrt(1.+pow(A*6.28318/lam*cos(ph),2.));a+=thr(y/sl,.0016+.0022*g)*(1.-.45*g);b+=thr(y/sl,.020);}
    col+=h*(a*.34*sand+b*.030*(.6+.4*sand))*en*k*ss(.0,.10,uP)*(1.-el);}
  if(uK.w>0.&&uK.w<1.){float d=abs(uv.y-line);col+=vec3(.85,.94,1.)*(thr(d,.0022)*1.5+thr(d,.030)*.16);}
  return vec4(col,60.);}
`,
};
