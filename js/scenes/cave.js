// Basel, 1869. The cave has no rock in it, only what the fire does. First a shadow on a wall, taken for the world.
// Then you turn round: a ship of sparks whose planks are leaving one by one while others take their place. Then daylight.
const S = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
export default {
  id: 'cave',
  cam(p, s) {
    const turn = S(.14, .34, p), orb = S(.34, .68, p), out = S(.86, 1, p), f = orb * 2.45 + s.mx * .1;
    const at = [Math.sin(f) * 4.5 + (1 - orb) * .9 * turn, .55 + orb * .55 + s.my * .2, Math.cos(f) * 5.2 - (1 - turn) * 4.1];
    const yaw = (1 - turn) * Math.PI, to = [0 - at[0], .55 - at[1], 0 - at[2]], c = Math.cos(yaw), n = Math.sin(yaw);
    const mix = (a, b) => a + (b - a) * out, side = s.tall ? 0 : turn * (-1.0 + 2.15 * S(.54, .68, p));
    const ro = [mix(at[0], .3), mix(at[1], .7), mix(at[2], -16)];
    const ta = [mix(at[0] + to[0] * c + to[2] * n - side * Math.cos(f), .3), mix(.5, 1.2), mix(at[2] - to[0] * n + to[2] * c + side * Math.sin(f), -26)];
    return { ro, ta, f: s.tall ? .62 : .86, roll: 0 };
  },
  knobs: (p, s) => [s.planks ?? S(.42, .72, p), 0, 0, 0],
  look: (p) => ({ bloom: .85, echo: .22, expo: 1.05 + S(.9, 1, p) * .3, warm: .1, trip: .2 + .5 * S(.8, 1, p) }),
  dust: { a: 2, firm: 1, n: 1, size: .55, gain: 3 },
  frag: `
#define FIRE vec3(0.,-1.1,-8.)
float wall(vec3 p){float r=length(p.xy*vec2(.78,1.));float n=n3(p*.7)*1.7+n3(p*1.9)*.5;float d=5.5-r-n*.9;d=min(d,p.y+2.1-n3(p*1.3)*.35);if(p.z>0.)d=min(d,8.6-p.z-n3(p*.8)*1.1);return d;}
// the outline the ship throws, read where the light crosses it
float sil(vec2 q){q/=.78;q.y-=.32;q.x=-q.x;float z=q.x/2.45,b=.34*z*z+.5*pow(abs(z),5.);float d=max(max(q.y-.30-b,-.75+b*.9+.35*z*z-q.y),abs(q.x)-2.45);
  d=min(d,max(abs(q.x-.1)-.06,abs(q.y-.9)-1.5));vec2 s=q-vec2(.35,1.35);d=min(d,max(abs(s.x)-.42-.12*cos(s.y*2.),abs(s.y)-.72));d=min(d,max(abs(q.y-2.4+abs(q.x)*.78)-.025,abs(q.x)-2.4));return d;}
vec4 scene(vec3 ro,vec3 rd,vec2 uv){
  float fl=.8+.25*n2(vec2(uT*4.,0.))+.12*n2(vec2(uT*11.,5.));vec3 F=FIRE+vec3(.18*sin(uT*3.1),.1*sin(uT*4.7),0);vec3 col=vec3(0);
  float t=.2+dither()*.12,hit=60.;int N=int(46.*uQ)+20;
  for(int i=0;i<N;i++){vec3 p=ro+rd*t;float d=wall(p);
    float s=clamp(abs(d)*.55,.05,.9);
    // the wall is threads that follow its shape, warm where the fire sees it
    if(d<1.1){vec3 l=p-F;float L2=dot(l,l);float v=p.y*1.5+n3(p*.55+vec3(0,uT*.05,0))*7.;float th=thr(abs(fract(v)-.5)*.62,.020+.0016*t);float v2=n3(p*1.1-uT*.03)*9.;th+=.55*thr(abs(fract(v2)-.5)*.5,.022+.0016*t);
      float sh=1.;if(p.z>.3){vec2 q=mix(F,p,-F.z/(p.z-F.z)).xy;float wob=.02*sin(q.y*9.+uT*5.);sh=ss(-.02,.10,sil(q+wob));}
      float back=ss(2.5,8.,p.z);vec3 h=mix(vec3(1.,.36,.06),hue(.62+v*.03+uT*.01),.30+.25*ss(20.,90.,L2)*(1.-back));
      float day=ss(-9.,-19.,p.z);float br=(16./(4.+L2)+back*1.25)*fl*sh;float sk=exp(-abs(d)*5.);col+=(h*br+vec3(.35,.65,1.)*day*1.3)*(th*.85+.07)*sk*s*2.4*exp(-t*.02);
      if(p.z>1.)col+=vec3(.12,.28,.9)*(1.-sh)*back*th*sk*s*.35;}
    // rays from the fire, cut by the ship
    if(p.z>.3&&p.z<8.){vec2 q=mix(F,p,-F.z/(p.z-F.z)).xy;col+=vec3(1.,.42,.12)*ss(-.02,.15,sil(q))*s*.010*fl*(.4+n3(p*1.6+vec3(0,0,-uT*1.3)));}
    t+=s;if(d<-.5||t>34.)break;}
  // the fire: sheets of noise climbing through each other
  {vec3 oc=ro-F-vec3(0,.8,0);float tf=-dot(oc,rd);if(tf>0.){float acc=0.;vec3 fc=vec3(0);
    for(int i=0;i<14;i++){float k=tf+(float(i)-6.5)*.15;if(k<.1)continue;vec3 q=ro+rd*k-F;q.y+=.2;float y=q.y/2.6;if(y<0.||y>1.)continue;q.xz*=rot(q.y*1.1+uT*.4);
      float w=.72*(1.-y)*(1.-.4*y);float f=n3(vec3(q.xz*2.2,q.y*1.6-uT*2.6))*.55+n3(vec3(q.xz*5.,q.y*3.-uT*4.4))*.28;float e=w-length(q.xz)+f*.7-.36;
      float sh=exp(-abs(e)*16.);acc+=ss(.0,.35,e)*(1.-y);fc+=mix(vec3(1.,.55,.12),hue(.45+y*.45),y*.8)*sh*(1.-y*.7);}
    col+=(mix(vec3(1.3,.22,.03),vec3(2.4,1.3,.45),sat(acc*.22))*acc*.16+fc*.42)*fl;}}
  // the way out: too bright to say what it is
  float m=max(dot(rd,normalize(vec3(0,.06,-1.))),0.),o_=ss(.78,1.,uP);vec2 q=rd.xy/max(-rd.z,.05);
  if(rd.z<0.){col+=klu(q*2.2,1.-o_)*o_*ss(.9,.99,m)*.8;col+=vec3(1.15,1.3,1.5)*pow(m,mix(90.,4.,o_))*o_*1.3;float a=atan(q.y,q.x);col+=vec3(.6,.85,1.2)*pow(m,8.)*o_*pow(n2(vec2(a*6.,uT*.3)),3.)*1.5;}
  return vec4(col,hit);}
`,
};
