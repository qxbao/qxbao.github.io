// The guest that stayed. Not a drawing: a mitochondrion of a human cell, cut into slices by an ion beam and photographed by electrons (img/b/mito.webp), put back together here and lit from the inside.
import { solid, S } from '../body.js';
import { CYTO } from '../around.js';
const N = [276, 116, 84];
export default {
  id: 'mito', load: async (gl) => { const { t, ok } = await solid(gl, 'mito.webp', N, 7); return { uVol: t, uReal: ok }; },
  cam(p, s) { const a = -.95 + 1.15 * p + .06 * Math.sin(s.t * .11) + s.mx * .16, d = (s.tall ? 5.0 : 3.6) - 1.0 * S(0, .5, p) - 1.05 * S(.66, 1, p), e = .30 - .30 * p + s.my * .16, x = (s.tall ? 0 : -.62) * (1 - S(.7, .95, p)); return { ro: [x + Math.sin(a) * Math.cos(e) * d, Math.sin(e) * d, -Math.cos(a) * Math.cos(e) * d], ta: [x + .10 * Math.sin(s.t * .07), (s.tall ? -.42 : -.22) * (1 - S(.7, .95, p)), 0], f: 1.05, roll: .08 * Math.sin(s.t * .06) }; },
  look: (p) => ({ bloom: 1.1, echo: .24, expo: 1.1, warm: 0, vig: .5 }),
  knobs: (p) => [S(.10, .46, p), S(.7, 1, p), 0, 0],
  dust: { a: 46, n: .45, size: 1.0, gain: .9 },
  frag: CYTO + `
precision highp sampler3D;
uniform sampler3D uVol;uniform float uReal;
const vec3 HB=vec3(1.62,.681,.646);
vec4 scene(vec3 ro,vec3 rd,vec2 uv){
  vec3 iv=1./rd,a=(-HB-ro)*iv,b=(HB-ro)*iv,n=min(a,b),f=max(a,b);float t0=max(max(n.x,max(n.y,n.z)),.05),t1=min(f.x,min(f.y,f.z));vec3 col=vec3(0);
  {vec2 q=uv*1.6+.05*vec2(uT*.2,0.);float m=n2(q*1.7+4.)*n2(q*3.9-uT*.03);col+=vec3(.02,.07,.16)*m*.5;col+=around(ro,rd,1./min(uRes.x,uRes.y));}
  if(uReal>.5&&t1>t0){int N=int(mix(46.,110.,sat(uQ)));float st=(t1-t0)/float(N),t=t0+st*h2(gl_FragCoord.xy+fract(uT)*17.),tr=1.,open=uK.x;st=max(st,.012);
    for(int i=0;i<N;i++){if(t>t1||tr<.02)break;vec3 p=ro+rd*t;vec2 v=textureLod(uVol,p/HB*.5+.5,0.).rg;float d=(v.g*255.-128.)/6.,I=v.r;vec3 e_=ss(vec3(1.),vec3(.86),abs(p/HB));float ed=e_.x*e_.y*e_.z;
      // its own two skins; the folds inside, where the work is done; and the crowded cell round it
      float rim=exp(-pow((d-.4)/2.0,2.)),in_=ss(2.2,4.6,d),out_=ss(-1.6,-4.,d);
      float M=ss(.34,.80,I),run=pow(.5+.5*sin(p.x*17.+p.y*9.-uT*2.6+6.*n3(p*5.)),5.);
      // the near side of the skin is opened so that one can look in
      float near_=ss(.0,-.30,dot(p,normalize(ro))-mix(1.3,-.02,open));float cut=mix(near_,1.,.10);
      vec3 c=mix(vec3(.03,.80,.72),vec3(.10,.42,1.),ss(-.6,.6,p.x+p.y))*rim*M*M*3.2*cut;
      c+=mix(vec3(1.,.30,.05),vec3(1.,.08,.34),ss(-.5,.5,p.x*.7+.3*sin(p.y*4.)))*in_*M*M*(2.0+4.5*run*open)*(.35+.65*open);
      c+=vec3(1.,.22,.06)*in_*(.012+.10*I*I)*open;c+=vec3(.16,.22,.95)*out_*M*M*.17*ed*near_;
      float al=(rim*M*1.7*cut+in_*M*2.2+out_*M*.22*near_);col+=c*tr*st*4.6;tr*=exp(-al*st*5.4);t+=st;}}
  return vec4(col,60.);}
`,
};
