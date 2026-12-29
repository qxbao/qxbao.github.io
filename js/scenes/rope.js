// 1883. A rope over an abyss with someone on it. Around the rope winds a thing with a rule written on every scale,
// and behind it are stairs that agree with each other but not on which way is down.
const S = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
export default {
  id: 'rope', folk: ['rope'],
  cam(p, s) {
    const z = p * 64, w = Math.sin(s.t * .9) * .05;
    // on a phone the words take the lower half, so the eye looks down and the walker rises above them
    const r = Math.sin(s.t * .62) * .05 + S(.35, .5, p) * Math.PI * .5 + S(.7, .85, p) * Math.PI * .5, dy = s.tall ? 3.5 : 0;
    return { ro: [w + s.mx * .35, .62 + s.my * .3, z], ta: [w * .4 + s.mx * 1.1 + dy * Math.sin(r), .10 + s.my * .8 - dy * Math.cos(r), z + 7], f: s.tall ? .62 : .78, roll: r };
  },
  look: (p) => ({ bloom: .85, echo: .25, expo: 1.0, warm: 0, trip: .25 + .5 * S(.3, .8, p) }),
  dust: { a: 6, firm: 1, n: 1, size: .6, gain: 5 },
  frag: `
float C=9.;
// one endless flight: only the edges of the steps, where a foot would look for them
float flight(vec3 p,float w){float k=floor((p.y-p.x)/C+.5);p.y-=k*C;p.z=mod(p.z+C*.5,C)-C*.5;float u=floor(p.x+.5);vec2 a=vec2(p.x-u,p.y-u);          // corners at whole numbers
  float along=max(abs(p.z)-.9,0.);float d1=dot(a,a)+along*along;float ez=abs(abs(p.z)-.9);
  float tr=max(max(-a.x,a.x-1.),0.),d2=dot(vec3(max(abs(a.x-.0)-.5,0.),a.y,ez),vec3(max(abs(a.x)-.5,0.),a.y,ez));vec3 rs=vec3(a.x-.5,max(abs(a.y-.0)-.5,0.),ez);
  return w/(d1+w)+.6*w/(d2+w);}
vec4 scene(vec3 ro,vec3 rd,vec2 uv){
  vec3 col=vec3(0);float t=.6+dither()*.5;
  for(int i=0;i<int(70.*uQ)+24;i++){vec3 p=ro+rd*t;float w=.0016+.00026*t;
    float wx=.35*sin(p.z*.21+uT*.3);p.xy+=wx;vec3 a=p-vec3(2.6,-3.,1.),b=p.zxy*vec3(1,-1,1)-vec3(3.,1.2,3.6),c=p.yzx*vec3(-1,1,1)-vec3(1.,4.,2.);
    float s=.15+t*.013;float clear=ss(1.8,3.6,length(p.xy));vec3 g=hue(.60+p.y*.02+uT*.01)*flight(a,w)+hue(.80+p.x*.02)*flight(b,w);
    float pu=.35+2.2*pow(.5+.5*sin(p.x*.8+p.y*.6+p.z*.5-uT*1.3),8.);col+=g*clear*pu*s*ss(1.5,7.,t)*exp(-t*.075)*4.2;
    col+=hue(.62+p.y*.03)*s*.0030*n3(p*.35+uT*.05);t+=s;if(t>30.)break;}
  // the rope: three strands twisted, humming where it is stepped on
  vec2 d=rd.xy;float dd=dot(d,d)+1e-5;for(int j=0;j<3;j++){float f=float(j);vec2 c=vec2(0.,-.46);float tc=max(dot(c-ro.xy,d)/dd,0.);
    for(int k=0;k<2;k++){float z=ro.z+rd.z*tc;float an=z*5.+f*2.094;vec2 o_=vec2(cos(an),sin(an))*.030+vec2(.020*sin(z*3.-uT*9.)*exp(-abs(z-ro.z-5.4)*.4),-.05*exp(-abs(z-ro.z-5.4)*.35));tc=max(dot(c+o_-ro.xy,d)/dd,.3);}
    tc=min(tc,60.);vec3 p=ro+rd*tc;float an=p.z*5.+f*2.094;vec2 o_=vec2(cos(an),sin(an))*.030+vec2(.020*sin(p.z*3.-uT*9.)*exp(-abs(p.z-ro.z-5.4)*.4),-.05*exp(-abs(p.z-ro.z-5.4)*.35));float e=length(p.xy-c-o_);
    float pu=pow(.5+.5*sin(p.z*.7-uT*2.2),10.);if(rd.z>0.)col+=vec3(1.,.74,.40)*thr(e,.007+.0011*tc)*(.8+2.*pu)*exp(-tc*.035);}
  // the bottom, if it is one
  vec2 q=rd.xy/max(abs(rd.z),.15)+vec2(0,.35);float r=length(q);col+=klu(q*.8,.5+.5*sin(uT*.05+uP*4.))*.10*ss(.9,.1,r);
  return vec4(col,60.);}
`,
};
