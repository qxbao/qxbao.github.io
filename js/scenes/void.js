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
  if(lamp>.01){float t=.3+dither()*.3;for(int i=0;i<int(44.*uQ)+18;i++){vec3 p=ro+rd*t;vec3 l=p-Lp;float L2=dot(l,l);
      float ci=floor(p.z/4.5+.5),id=h1(ci*7.3);vec3 q=p;q.x-=(id-.5)*2.4;q.z-=ci*4.5;q.xy*=rot((id-.5)*1.4+.10*sin(uT*.2+ci));q.yz*=rot((fract(id*9.)-.5)*.8);
      float arc=q.y>1.?length(vec2(abs(q.x)+1.7,q.y-1.))-4.6:abs(q.x)-2.9;float gone=n3(q*.9+ci*5.);
      float d1=length(vec2(arc,q.z)),d2=length(vec2(arc,abs(q.z)-.22)),d3=length(vec2(arc-.0,(fract(q.y*.8+q.z*.6)-.5)*1.1));float d=min(d1,d2);
      float s=clamp(min(d,abs(arc)+.12)*.55,.06,.55);float w=.0011;
      vec3 h=hue(ci*.17+q.y*.05);float ok=ss(.40,.52,gone);vec3 g=(h*1.7*w/(d1*d1+w)+h*.8*w/(d2*d2+w)+vec3(1.,.7,.4)*.22*w*step(abs(q.z),1.3)/(d3*d3+w))*ok;
      float fa=1./(.35+L2*.55);col+=g*s*fa*lamp*17.;
      col+=warm*s*fa*lamp*.050*(.25+1.2*n3(p*1.3+vec3(0,uT*.15,-uT*.2)));t+=s;if(t>15.)break;}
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
