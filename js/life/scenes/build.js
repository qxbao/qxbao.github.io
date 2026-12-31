// The workshop: every three letters are traded for one link of a chain. The workshop, the carriers, the message and the way out for the chain are a human ribosome as it was measured at work
// (img/b/ribosome.body); what it is reading are the letters the visitor copied one scene earlier (js/life/maker.js).
import { points, S } from '../body.js';
import { round, SHEETS, RODS } from '../around.js';
const none = new Float32Array(64);
export default {
  id: 'build', quiet: 1, load: async (gl) => ({ uPts: await points(gl, 'ribosome.body', 128, 4, 1200) }),
  cam(p, s) { const w = s.tall; return round(p, s, [[0.05, 1.0, -1.3, 1.6], [.29, 0.52, -1.0, 1.0], [.45, 1, 0, 0], [.62, 1, 0.1, 0], [.80, 0.74, .9, -0.4]], { d: w ? 20 : 15.4, x: w ? -.4 : -4.0, y: w ? -4.3 : -.7, f: 1.1 }); },
  look: () => ({ bloom: .85, echo: .20, expo: 1.06, warm: 0, vig: .55 }),
  knobs: (p, s) => { const g = s.maker; return g ? [g.n, g.come, g.out, g.slip] : [40, 0, 1, 0]; },
  more: (s) => ({ 'uSeq[0]': s.maker?.flags || none }),
  dust: { a: 57, n: 1, size: 2.0, gain: 2.0, firm: 1 },
  frag: `
${SHEETS}${RODS}
uniform highp sampler2D uPts;uniform vec4 uSeq[16];
vec3 pt(int i){return texelFetch(uPts,ivec2(i%128,i/128),0).xyz;}
vec2 tn(vec2 v,float a){float c=cos(a),s=sin(a);return vec2(v.x*c-v.y*s,v.x*s+v.y*c);}
vec3 comes(vec3 c,float k){vec3 m=vec3(1.,0.,0.);c-=m;c.xz=tn(c.xz,k*1.5);c.xy=tn(c.xy,-k*.7);return c+m+vec3(3.4,7.6,-.4)*k*sqrt(k);}
// the two carriers, and the chain that hangs on one of them
void work(vec3 ro,vec3 rd,inout Hit H){const vec3 F=vec3(1.,1.,-1.);float n=uK.x,N=floor(n+1e-3),u=clamp(n-N,0.,1.),k=1.-uK.y;bool in_=uK.y>.001||u>.001;vec3 a[4],b[4];
  // each of them lies within five and a quarter of its middle; most of the picture is neither
  const vec3 Am=vec3(1.72,-.47,-2.37),Pm=vec3(-1.77,-.42,-2.25);vec3 ma=comes(mix(Am,Pm,u),k)-ro,mb=mix(Pm,2.*Pm-Am,u)-ro;ma-=rd*dot(ma,rd);mb-=rd*dot(mb,rd);bool sa=in_&&dot(ma,ma)<27.6,sb=dot(mb,mb)<27.6;
  if(sa||sb)for(int i=0;i<=76;i++){int j=min(i,75)*2;vec3 A=pt(8192+j)*F,P=pt(8344+j)*F;a[3]=comes(mix(A,P,u),k);b[3]=mix(P,2.*P-A,u);if(i==0)for(int q=0;q<3;q++){a[q]=a[3];b[q]=b[3];}if(i>1){if(sa)bend(ro,rd,a[0],a[1],a[2],a[3],.125,0.,H);if(sb)bend(ro,rd,b[0],b[1],b[2],b[3],.125,1.5,H);}for(int q=0;q<3;q++){a[q]=a[q+1];b[q]=b[q+1];}}
  float fr=uSeq[12].x;vec3 p0=pt(8844),tA=vec3(.833,-.085,-.390);if(in_)bead(ro,rd,comes(mix(p0+tA,p0,u)*F,k),.24,3.,H);
  for(int J=1;J<26;J++){float s=float(J)-1.+u+fr*fr*30.;int a=int(min(s,42.));vec3 c=mix(pt(8844+a),pt(8845+a),fract(s))*F+.05*sin(uT*2.+float(J)*vec3(1.7,2.3,3.1));bead(ro,rd,c,.24,3.+float(J),H);}}
// a thread of light from one place to another, behind whatever is nearer
float lit_(vec3 a,vec3 b,vec3 ro,vec3 rd,float far,float w){vec3 A=(a-ro)*uCam,B=(b-ro)*uCam;if(A.z<.5||B.z<.5)return 0.;vec2 uv=(rd*uCam).xy/(rd*uCam).z*uF,p=A.xy/A.z*uF-uv,e=B.xy/B.z*uF-uv-p;float u=clamp(-dot(p,e)/max(dot(e,e),1e-6),0.,1.),z=mix(A.z,B.z,u),l=length(p+e*u)*z;if(z>far+.12)return 0.;return (thr(l,w)+.22*exp(-l*l/(w*w*60.)))*(.55+.45*pow(.5+.5*cos(6.283*(u*2.-uT*.5)),2.))*exp(-max(z-5.,0.)*.06);}
// what gives a carrier its shape: the letters of its own thread that pair up, twenty-one of them, as they were measured
vec3 rungs(vec3 ro,vec3 rd,float far){const vec3 F=vec3(1.,1.,-1.),Am=vec3(1.72,-.47,-2.37),Pm=vec3(-1.77,-.42,-2.25);float n=uK.x,N=floor(n+1e-3),u=clamp(n-N,0.,1.),k=1.-uK.y;bool in_=uK.y>.001||u>.001;vec3 ma=comes(mix(Am,Pm,u),k)-ro,mb=mix(Pm,2.*Pm-Am,u)-ro;ma-=rd*dot(ma,rd);mb-=rd*dot(mb,rd);bool sa=in_&&dot(ma,ma)<27.6,sb=dot(mb,mb)<27.6;float ga=0.,gb=0.;if(!sa&&!sb)return vec3(0.);
  for(int i=0;i<21;i++){ivec2 q=i<7?ivec2(i,71-i):i<11?ivec2(2+i,31-i):i<16?ivec2(15+i,53-i):ivec2(32+i,80-i);vec3 A0=pt(8192+q.x*2)*F,A1=pt(8192+q.y*2)*F,P0=pt(8344+q.x*2)*F,P1=pt(8344+q.y*2)*F;if(sa)ga+=lit_(comes(mix(A0,P0,u),k),comes(mix(A1,P1,u),k),ro,rd,far,.026);if(sb)gb+=lit_(mix(P0,2.*P0-A0,u),mix(P1,2.*P1-A1,u),ro,rd,far,.026);}
  return vec3(.50,.72,1.)*min(ga,1.3)+vec3(1.,.97,.90)*min(gb,1.3);}
// the two halves of the workshop itself, behind what it is doing: hills of thread and protein, measured in outline only
float bulk(vec3 p){vec3 a=(p-vec3(.2,3.5,5.2))/vec3(7.0,4.7,3.7),b=(p-vec3(.4,-4.3,4.8))/vec3(5.7,2.7,3.1);float d=min((length(a)-1.)*3.7,(length(b)-1.)*2.7);vec3 q=p*.62;return d+.95*(n3(q)-.5)*1.5+.55*(n3(q*2.3+4.)-.5)*1.5+.26*(n3(q*5.1)-.5)*1.6;}
vec3 mass(vec3 ro,vec3 rd){float t=max(length(ro)-9.5,.5),d=0.;for(int i=0;i<44;i++){d=bulk(ro+rd*t);if(d<.02||t>34.)break;t+=d*.62;}if(t>34.||d>.2)return vec3(-1.);vec3 p=ro+rd*t;vec2 e=vec2(.10,0.);vec3 n=normalize(vec3(bulk(p+e.xyy)-d,bulk(p+e.yxy)-d,bulk(p+e.yyx)-d));
  float k=sat(dot(n,normalize(vec3(-.5,.75,-.6)))),ri=pow(1.-abs(dot(n,rd)),2.6),oc=ss(-.35,.25,bulk(p+n*.5)-.2),top=ss(-1.2,.4,p.y);vec3 w=mix(vec3(.46,.66,1.),vec3(.74,.86,1.),top);
  // the thread it is wound of
  float th=thr(abs(fract(n3(p*.8+2.)*7.)-.5),.10);return w*(.030+.52*k*k*oc+.36*ri+.17*th*(.35+k)*oc)*(.72+.5*n3(p*9.))*exp(-max(t-10.,0.)*.028);}
vec4 scene(vec3 ro,vec3 rd,vec2 uv){Hit H=Hit(60.,vec3(0.),0.);work(ro,rd,H);vec3 rg=rungs(ro,rd,H.t);if(H.t<59.)return vec4(rg*.7+worn(H,ro,rd,H.id<1.2?vec3(.42,.64,1.):H.id<2.5?vec3(.66,.80,1.):vec3(1.15,1.10,1.02))*(H.id>2.5?1.25*ss(27.,16.,H.id-3.):.9),H.t);vec2 q=uv*1.4;float a=n2(q*1.2+uT*.02+7.),b=n2(q*3.1+a*2.-uT*.04);vec3 col=vec3(.62,.74,.90)*a*b*b*.03+around(ro,rd,1./min(uRes.x,uRes.y))*(.75-.62*exp(-dot(uv-((vec3(0.,.2,0.)-ro)*uCam).xy/max(((vec3(0.,.2,0.)-ro)*uCam).z,.1)*uF,uv-((vec3(0.,.2,0.)-ro)*uCam).xy/max(((vec3(0.,.2,0.)-ro)*uCam).z,.1)*uF)*3.2));
  vec3 g=(vec3(0.,.2,0.)-ro)*uCam;vec2 c=g.xy/max(g.z,.1)*uF;float r=length((uv-c)*vec2(1.3,.8));col+=vec3(.72,.84,1.)*exp(-r*r*22.)*.022;col+=vec3(1.,.42,.16)*exp(-r*r*30.)*.05*uK.w;
  {vec3 m=mass(ro,rd);if(m.x>=0.)col=m*(1.-.72*exp(-r*r*5.));}
  col+=rg*.9;col*=1.+.08*(h2(gl_FragCoord.xy+fract(uT)*91.)-.5);return vec4(col,60.);}
`,
};
