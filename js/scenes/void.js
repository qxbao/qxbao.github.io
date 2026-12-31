// 1882. Someone wipes away the horizon and the sun goes out. What is left are threads of the first church,
// broken off and drifting, and you only learn they are there where your lantern reaches.
const S = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
export default {
  id: 'void',
  cam(p, s) {
    return { ro: [0, 1.5 + S(.2, .4, p) * .3, p * 24], ta: [s.mx * .5, 1.7 + s.my * .3, p * 24 + 8], f: .95, roll: Math.sin(p * 9) * .05 };
  },
  // where the light stands: in front of the visitor, under the pointer
  knobs: (p, s) => [s.px, s.py, S(.28, .42, p), 0],
  look: (p) => ({ bloom: .95, echo: .1, expo: 1.05, warm: .05, trip: .12 + .3 * S(.3, .6, p) }),
  dust: { a: 5, n: .3, size: .8, gain: .55 },
  frag: `
// uK: lamp x, lamp y, lamp strength
float wv(vec2 x){return fbm2(x*.5+vec2(uT*.08,uT*.05));}
// a rib of the vault, broken: a pointed arch with a moulding cut into it, snapped where the noise says so. x: how far, y: how deep in the break, z: which arch, w: along it
vec4 rib(vec3 p){float ci=floor(p.z/4.5+.5),id=h1(ci*7.3);vec3 q=p;q.x-=(id-.5)*2.4;q.z-=ci*4.5;q.xy*=rot((id-.5)*1.4+.10*sin(uT*.2+ci));q.yz*=rot((fract(id*9.)-.5)*.8);
  float ax=abs(q.x),arc=q.y>1.?length(vec2(ax+1.7,q.y-1.))-4.6:ax-2.9,al=q.y>1.?atan(q.y-1.,ax+1.7)*4.6+1.:q.y;vec2 b=vec2(arc,q.z);float d=length(max(abs(b)-vec2(.13,.20),0.))-.05+min(max(abs(b.x)-.13,abs(b.y)-.20),0.);d=min(d,length(b-vec2(-.24,0.))-.11);d=min(d,length(vec2(b.x+.10,abs(b.y)-.24))-.07);
  float br=(.47-n3(vec3(al*.75+sign(q.x)*3.,ci*5.,.5))-.10*n3(q*4.5)+.05)*1.5;d+=.010*ss(.035,.0,abs(fract(al*.9)-.5)*1.1);return vec4(max(d,br),br-d,ci,al);}
vec4 scene(vec3 ro,vec3 rd,vec2 uv){
  float wipe=ss(.13,.33,uP),night=ss(.19,.35,uP),lamp=uK.z;vec3 col=vec3(0),warm=uSun;
  vec3 Lp=ro+uCam*normalize(vec3(uK.xy*.5*uRes/min(uRes.x,uRes.y),uF))*4.4;
  vec3 sd=normalize(mix(vec3(-.14,.13,1.),uRes.x>uRes.y?vec3(.60,.20,1.):vec3(.0,.46,1.),ss(.33,.50,uP)));float ds=acos(clamp(dot(rd,sd),-1.,1.)),ang=atan(rd.y-sd.y,rd.x-sd.x);
  // the world with a horizon: everything lies in level lines and agrees
  if(night<1.){vec3 w=vec3(0);float h=rd.y;w+=mix(vec3(1.,.45,.14),vec3(.06,.20,.62),ss(0.,.45,h))*(h>0.?.22:.05);
    if(h>0.){float y=h*17.+.5*n2(vec2(rd.x*3.+uT*.05,h*6.));w+=mix(vec3(1.,.70,.34),vec3(.25,.50,1.),ss(0.,.4,h))*thr(abs(fract(y)-.5)/17.,.0016)*(.35+.5*n2(vec2(rd.x*4.-uT*.2,floor(y)*7.)));}
    else{float t=-ro.y/min(h,-.002);vec2 x=ro.xz+rd.xz*t;float y=x.y*.9+wv(x)*2.2;float e=.02+.0035*t;w+=mix(vec3(.05,.42,.62),vec3(1.4,.80,.30),exp(-abs(rd.x-sd.x)*7.))*thr(abs(fract(y)-.5),e*1.5)*1.1*exp(-t*.018);}
    w+=vec3(1.7,1.,.45)*(ss(.108,.100,ds)*1.2+exp(-ds*8.)*.7)+vec3(1.2,.8,.4)*thr(h,.0025)*1.2;
    // the sponge, in broad wet strokes
    float y=uv.y+.09*sin(uv.x*2.3+1.)+.05*n2(uv*5.),row=floor((y+.6)*5.5),dir=mod(row,2.)<1.?uv.x:-uv.x;float edge=dir*.55+.5+n2(vec2(uv.x*5.,uv.y*60.))*.34+n2(uv*3.)*.2;float k=ss(-.12,.42,wipe*1.9-abs(row-3.)*.17-edge*.75);
    col+=w*(1.-k)*(1.-night*night)+hue(uv.x*.6+row*.21)*ss(0.,.5,k)*ss(1.,.5,k)*.9*(1.-night);}
  // what the lantern finds
  if(lamp>.01){float t=.3+dither()*.3;for(int i=0;i<int(56.*uQ)+26;i++){vec3 p=ro+rd*t;vec3 l=p-Lp;float L2=dot(l,l);
      vec4 r=rib(p);
      if(r.x<.012){vec2 e=vec2(.02,0.);vec3 n=normalize(vec3(rib(p+e.xyy).x,rib(p+e.yxy).x,rib(p+e.yyx).x)-r.x+1e-5);vec3 ld=-l/sqrt(L2+1e-4);float st=n3(p*3.)*.5+n3(p*9.)*.3+n3(p*27.)*.2,nl=max(dot(n,ld),0.),raw=ss(-.03,.02,r.y),ri=pow(1.-abs(dot(n,rd)),3.);
        // old paint still on it, except where it broke
        vec3 h=mix(vec3(.78,.70,.60),hue(r.z*.17+.1),.32*(1.-raw)*ss(.40,.62,n3(p*2.2+4.)));vec3 su=normalize(sd*vec3(1.,1.,1.));vec3 k=h*(.25+1.1*st)*mix(1.,.75,raw)*(warm*nl*(5.2/(.5+L2*.42))+vec3(.62,.74,1.)*(.05+.30*pow(max(dot(n,su),0.),1.5))*night)+vec3(.80,.86,1.)*ri*.12*night+warm*ri*nl*.5;
        col+=k*lamp*exp(-t*.10);break;}
      float s=clamp(r.x*.72,.035,.55),fa=1./(.35+L2*.55);
      col+=warm*s*fa*lamp*.050*(.25+1.2*n3(p*1.3+vec3(0,uT*.15,-uT*.2)));t+=s;if(t>17.)break;}
    // water under it, seen only by its own glints
    if(rd.y<0.){float t=(ro.y+.6)/-rd.y;vec3 p=ro+rd*t;vec3 l=p-Lp;float y=length(l.xz)*2.2+wv(p.xz*1.6)*3.-uT*.5;col+=warm*thr(abs(fract(y)-.5)*.45,.014+.003*t)*lamp*1.5/(1.+dot(l,l)*.5);}
    // the flame: small, never the same twice
    vec2 u=uv-uK.xy*.5*uRes/min(uRes.x,uRes.y);float fy=(u.y+.02)/.10;float wd=.018*ss(-.15,.2,fy)*ss(1.,.1,fy);float fx=u.x+.010*sin(fy*4.-uT*6.)*fy;col+=lamp*(vec3(2.4,1.3,.45)*ss(wd,wd*.2,abs(fx))*step(-.2,fy)*step(fy,1.)+warm*.0035/(dot(u,u)+.004));
    float ru=length(u);for(int i=0;i<3;i++)col+=lamp*warm*thr(ru-.07-float(i)*.035-.006*sin(atan(u.y,u.x)*(5.+float(i)*2.)+uT*(.6-float(i)*.5)),.0012)*(.30-.08*float(i));}
  // the sun that is left: a hole, and light that cannot decide to fall in
  if(night>0.){float R=.105;vec3 c=vec3(0);float sw=ang+3.5*log(ds/R+.02)-uT*.18;float f=fbm(vec3(cos(sw)*2.,sin(sw)*2.,ds*16.-uT*.1));float n=pow(1.-abs(f*2.-1.),6.);
    c+=(mix(vec3(1.2,1.05,.95),hue(.60+f*.5),ss(R,R*3.4,ds))*n*exp(-max(ds-R,0.)*8.)*1.1+vec3(1.25,1.15,1.05)*thr(ds-R*1.03,.0028)*1.5)*ss(R*.97,R*1.02,ds);
    col*=mix(1.,ss(R*.96,R*1.02,ds),night);col+=c*night*(1.-ss(.45,.8,uP)*.70);}
  return vec4(col,60.);}
`,
};
