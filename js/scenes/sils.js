// Sils-Maria, August 1881. One road, one valley, one walker. The road comes back to where it began, a size smaller,
// and there he is again in the same step. Going deeper changes nothing: that is the thought.
const S = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
export default {
  id: 'sils', folk: ['walk'],
  cam(p, s) {
    return { ro: [s.mx * .25, s.my * .2, 0], ta: [s.mx * .1 - (s.tall ? 0 : 1.3 * (1 - S(.1, .35, p))), 0, 6], f: s.tall ? .60 : .60 + .05 * S(.3, .8, p), roll: S(.1, 1, p) * 3.1416 * 2 };
  },
  look: (p) => ({ bloom: .85, echo: .25 + .35 * S(.4, .8, p), expo: 1.0, warm: 0, trip: .15 + .75 * S(.45, .9, p) }),
  dust: { a: 4, firm: 1, n: 1, size: .62, gain: 4 },
  frag: `
#define P .58
float ridge(float a,float s){vec2 c=vec2(cos(a),sin(a));float h=0.,m=1.;for(int i=0;i<4;i++){h+=m*(1.-abs(n2(c*s+20.+s)*2.-1.));c=c*2.1+3.;m*=.42;}return h;}
vec4 scene(vec3 ro,vec3 rd,vec2 uv){
  float tp=6./max(rd.z,.05)-ro.z/max(rd.z,.05);vec2 q=(ro+rd*tp).xy;float r=length(q)+1e-4,a=atan(q.y,q.x);vec3 col=vec3(0);
  float al=a+1.5708;al=mod(al,2.*PI);float s=-log(r/4.05)/P+uP*2.-al/(2.*PI);                      // how many times round
  float turn=floor(s),v=fract(s);float px=.0024/(r*P)*7.;                                    // 0 is the road; upward is towards the middle
  float day=.5+.5*sin(al-1.2);vec3 dawn=mix(vec3(.04,.07,.34),vec3(1.,.42,.16),day);
  col+=dawn*(.02+.20*pow(1.-v,2.)*v*4.)*ss(.2,1.2,r);
  // five ridges, nearest last; each is a line of light with the haze of the valley behind it
  float cover=1.;for(int i=0;i<6;i++){float f=float(i);float h=.05+f*.075+(.12+.06*f)*(ridge(al,1.0+f*.32)-.55)+.004*sin(al*18.+uT*1.3+f);float d=v-h;
    float pu=pow(.5+.5*sin(al*3.-uT*.7+f*2.1),6.);vec3 h_=mix(hue(.58+f*.075+turn*.0+uT*.006),vec3(1.,.72,.40),.45*day);
    col+=h_*thr(d,px*1.1)*cover*(.55+1.8*pu);float in_=ss(px,-px,d);
    float ct=abs(fract((h-v)*16.+ridge(al,2.+f*.4)*1.6)-.5)/16.;col+=h_*in_*cover*(.030+thr(ct,px*.7)*.20*exp(-(h-v)*9.));cover*=1.-in_*.86;}
  // the lake under the road, holding the mountains upside down
  {float u=1.-v;if(u<.22){float w=u+.010*sin(al*60.+uT*1.4)+.012*n2(vec2(al*30.,uT*.8));col+=mix(vec3(.05,.45,.75),vec3(1.,.55,.25),day)*thr(abs(fract(w*34.-uT*.12)-.5)/34.,px*.8)*.55*exp(-u*9.);}}
  col+=vec3(1.3,1.,.62)*(thr(min(v,1.-v),px*1.1)*1.0+thr(min(v,1.-v),px*6.)*.10)*(.7+.6*pow(.5+.5*sin(al*12.-uT*1.8),4.));
  // stars between the turns, the same stars every time
  {vec2 g=vec2(al*22.,v*13.);vec2 i=floor(g),f=fract(g)-.5;float k=h2(i+3.);col+=vec3(.8,.9,1.1)*step(.90,k)*thr(length(f*vec2(1.,1.))-.0,.035)*cover*(.5+.5*sin(uT*(1.+k*3.)+k*90.))*.9;}
  // noon stands in the middle and never gets nearer
  col+=vec3(1.,.70,.36)*(.030/(r*r+.05))+klu(q*1.1,ss(.3,1.,uP))*ss(1.1,.2,r)*.7;
  col*=mix(1.,ss(6.4,3.8,r)+.35,.7);
  return vec4(col,60.);}
`,
};
