// Long Biên bridge, some hundreds of years after its last coat of paint. The hand winds the years; span by span it goes into the river.
import { clouds, eye, path, S, tell, AIR } from '../kit.js';
const age = (p, s) => { const f = s.fall || {}, m = f.mix || 0, a = .05 + .55 * S(.12, .95, p); return a * (1 - m) + (.05 + .95 * (f.at || 0)) * m; };
export default {
  id: 'fall', quiet: 1,
  cam: (p, s) => { const T = s.tall, c = path([[-.2, [-9, 13, -20, 6, 6, 30]], [.06, [13, 1.3, 7, 5, 8.0, 24]], [.28, [2, 1.9, -5, 9, 6.0, 22]], [.48, [-7, 2.6, -13, 7, 5.6, 22]], [.82, [3, 1.5, -10, 10, 5.0, 22]], [1.1, [-6, 15, -26, 8, 3, 30]]], p); if (T) { c[0] += 6; c[3] -= 5.5; c[4] -= 1.5; } return eye(c, s, .035, T ? .95 : 1.05); },
  look: () => ({ bloom: 1.0, echo: .14, expo: 1.0, warm: 0, vig: .42, wide: .6, trip: .08 }),
  knobs: (p, s) => [age(p, s), S(.7, 1, p), 0, 0],
  dust: { a: 72, n: 1, size: 1.8, gain: 1, firm: 1 },
  get grain() { return { seat: `${SPAN}
vec3 mine(vec4 h,vec2 gid,out float lum){vec4 g=more4(gid,5.);vec3 p;float A=uK.x;
  if(h.w<.42){ // birds over the river, one flock that turns together
    float i=floor(h.x*120.),r=h1(i*1.7),q=h1(i*3.1+2.),t=uT*.10+r*1.9;vec3 c=vec3(7.+15.*sin(t*1.3+.6*q)+19.*(r-.5),10.5+3.0*sin(t*1.9+q*2.)+8.*(q-.5),27.+11.*cos(t*1.3+.6*q)+16.*(h1(i*7.)-.5));float a=t*1.3+.6*q;vec2 d=vec2(cos(a),-sin(a));float fl=sin(uT*(7.+3.*r)+i),w=g.x*2.-1.;vec3 o=vec3(0.);if(g.y<.7){o=vec3(d.x*(-.10*abs(w))-d.y*w*.55,abs(w)*(.32*fl+.10),d.y*(-.10*abs(w))+d.x*w*.55);o+=vec3(d.x,0.,d.y)*(g.z-.5)*.16*(1.-abs(w)*.7);}else o=vec3(d.x,0.,d.y)*(g.z-.5)*.45;lum=10.+.10+1.2*smoothstep(12.,38.,c.z);return c+o*(.60+.75*q);}
  if(h.w<.72){ // where a span goes in, the river stands up
    float i=floor(h.x*float(NS)),x0,l;spanAt(int(i),x0,l);float at=dies(i),u=(A-at)*22.,k=floor(g.w*3.);if(u<.25||u>2.4){lum=0.;return vec3(0.,-9.,0.);}u-=.25;vec2 b=ball(vec3(g.x,g.y,0.)).xy;float hi=5.+6.*g.z,v=u*(1.6-.5*u);p=vec3(x0+l*(.15+.7*g.y)+b.x*(1.+2.*u),max(hi*v*(.4+.6*g.x)*(1.-g.w*.5),.02),ZB+b.y*(1.+1.6*u));lum=(20.+.8+.8*g.z)*step(.03,p.y);return p;}
  // mist and sparks on the water
  p=vec3((h.x*2.-1.)*30.,.03+pow(h.y,3.)*3.,-6.+h.z*50.);p.x+=mod(uT*.5+g.x*9.,9.);lum=(g.y>.6?30.+(.3+1.4*pow(sat_(sin(uT*(1.+g.x*2.)+g.z*60.)),12.)):.10)*1.;if(g.y>.6)p.y=.03;return p;}`,
    tone: `ink=tone>.5&&tone<1.5?1.7:0.;thin=1.;c=tone<.5?vec3(1.,.66,.48):tone<1.5?vec3(.115,.060,.070):tone<2.5?vec3(1.,.82,.70):vec3(1.,.62,.36);` }; },
  get frag() { return FRAG; },
};
// nineteen spans; the long ones carry the humps, as on the real one. Which goes first is anybody's guess
const SPAN = `
const int NS=9;const float ZB=15.;
void spanAt(int i,out float x0,out float l){float a=float(i);x0=-26.+a*9.2+(mod(a,2.)<.5?0.:-1.4);l=mod(a,2.)<.5?7.8:10.6;}
float dies(float i){return i<.5?.62:i<1.5?.34:i<2.5?.80:i<3.5?.22:i<4.5?.50:i<5.5?.70:i<6.5?.40:i<7.5?.56:.30;}
`;
const FRAG = `${AIR}${SPAN}
vec3 heaven(vec3 rd){float y=max(rd.y,0.);vec3 s=normalize(vec3(.66,.085,1.));float d=length(rd-s);vec3 c=mix(vec3(.62,.15,.10),vec3(.11,.030,.12),smoothstep(0.,.14,y));c=mix(c,vec3(.006,.012,.050),smoothstep(.07,.40,y));c+=vec3(1.2,.46,.16)*(exp(-d*4.2)*.42+exp(-max(d-.06,0.)*30.)*.45)+vec3(3.0,1.5,.65)*ss(.064,.060,d);
  // two flat banks of cloud lit from under, and the first stars
  for(int i=0;i<3;i++){float f=float(i),v=(rd.y-.10-.085*f)*(22.-4.*f),n=fbm2(vec2(atan(rd.x,rd.z)*(2.2+f)+uT*.012+f*7.,v*.35));float m=ss(.50,.72,n)*exp(-v*v*.8);c=mix(c,vec3(.030,.012,.040),m*.85);c+=vec3(1.,.42,.20)*m*ss(.3,-.9,v)*(.10+.9*exp(-d*2.4));}
  return c+vec3(.9,.9,1.)*(stars(rd,60.)+.4*stars(rd.zxy,118.))*smoothstep(.16,.42,y);}
// one span of steel lace, before and after. >0 where there is steel
float lace(vec2 q,float l,float big){if(q.x<0.||q.x>l)return 0.;float u=q.x/l,top=big>.5?2.0+2.2*pow(abs(u-.5)*2.,1.7):4.2-1.9*pow(1.-abs(u-.5)*2.,.8)*0.-1.5*(1.-pow(abs(u-.5)*2.,1.5)),w=.075;if(q.y<-.35||q.y>top+.12)return 0.;float n=floor(l/1.05+.5),s=q.x/l*n,i=floor(s),f=s-i,h=top;float d=min(abs(q.y-top)-.10,min(abs(q.y)-.11,abs(q.y+.28)-.05));d=min(d,abs(f-.5)*l/n<.52?min(abs(f)*l/n,abs(1.-f)*l/n)-.045:9.);float e=mod(i,2.)<.5?f:1.-f;d=min(d,abs(q.y-e*h)*.42-.035);d=min(d,abs(q.y-(1.-e)*h)*.42-.022);d=min(d,q.y>-.3&&q.y<.5?abs(q.y-.45)-.025:9.);return smoothstep(.03,-.01,d);}
float steel(vec2 q,float A,out float glow){glow=0.;float o=0.;for(int i=0;i<NS;i++){float x0,l;spanAt(i,x0,l);if(q.x<x0-3.||q.x>x0+l+3.)continue;float a=float(i),at=dies(a),u=sat((A-at)*26.),s=a<4.5?1.:-1.;vec2 e=q-vec2(s>0.?x0:x0+l,5.);
    // it hangs from one pier for a moment, then goes
    float an=-s*(.62*u*u+.25*smoothstep(.55,1.,u)),dr=6.2*pow(smoothstep(.45,1.,u),2.);e.y+=dr;e*=rot(-an);if(s<0.)e.x+=l;o=max(o,lace(e,l,mod(a,2.))*step(u,.999)+lace(e,l,mod(a,2.))*step(.999,u)*step(q.y,1.9+.5*sin(q.x*3.)));glow+=u*(1.-u)*4.*exp(-abs(q.x-x0-l*.5)*.4);}return o;}
float pier(vec2 q,out float k){k=0.;for(int i=0;i<=NS;i++){float x0,l;spanAt(i,x0,l);float x=q.x-x0+.35;if(abs(x)<1.3){float w=.62+.10*(4.6-q.y)*.4+.12*step(4.1,q.y);if(abs(x)<w&&q.y<4.65){k=x/w;return 1.;}}}return 0.;}
vec4 bridge(vec3 ro,vec3 rd,float A){vec3 c=heaven(rd);float t=80.;vec3 hz=heaven(normalize(vec3(rd.x,.02,rd.z)));
  // the far bank, and what used to be a city on it
  {float g=(75.-ro.z)/rd.z;vec2 q=ro.xy+rd.xy*g;float h=2.2+2.4*n2(vec2(q.x*.12,3.))+1.1*n2(vec2(q.x*.7,5.))+.4*n2(vec2(q.x*3.,8.)),b=floor(q.x/4.2),th=h1(b*3.7)*(1.-.75*A)*13.*step(.62,h1(b*1.3+2.));h=max(h,min(th,th*(.8+.2*step(.5,fract(q.x/4.2)))));if(q.y<h&&g>0.){c=mix(vec3(.020,.012,.026),hz,.52+.25*smoothstep(3.,0.,q.y));t=g;}}
  // two walls of lace, one behind the other
  for(int i=1;i>=0;i--){float z=ZB+3.2*float(i),g=(z-ro.z)/rd.z;if(g<0.)continue;vec2 q=ro.xy+rd.xy*g;float gl,k;float s=steel(q,A,gl),p=pier(q,k);vec3 m=mix(vec3(.060,.030,.045),vec3(.26,.095,.060),n2(q*vec2(2.,3.))*.7)*(1.-.35*float(i));vec3 st=vec3(.115,.070,.080)*(.6+.6*n2(q*vec2(5.,9.)))*(.8+.3*step(.08,fract(q.y*2.2)));st+=vec3(1.1,.52,.24)*pow(sat(k),5.)*.55;st=mix(st,vec3(.055,.085,.040)*(.5+n2(q*13.)),smoothstep(.42,.66,n2(q*1.4)+.55*A-.25));
    m=mix(m,vec3(.045,.080,.035)*(.5+1.2*n2(q*11.)),smoothstep(.55,.8,n2(q*1.1+4.)+.45*A-.2));{float ln=pow(.5+.5*sin(q.x*.9-uT*1.3+q.y*.8),8.);m+=vec3(1.5,.62,.24)*(.10+(.30+.95*ln)*s*(1.-.5*float(i)));}float al=max(s,p);if(p>s*.99)m=st;c=mix(c,mix(m,hz,.10+.14*float(i)),al);if(al>.5)t=g;c+=vec3(1.,.42,.16)*gl*.02;}
  return vec4(c,t);}
vec4 scene(vec3 ro,vec3 rd,vec2 uv){float A=uK.x;vec4 o=bridge(ro,rd,A);float g=-ro.y/rd.y;if(rd.y<0.&&g<o.a){vec3 P=ro+rd*g;vec2 q=P.xz;float fa=exp(-g*.02);vec2 n=vec2(n2(q*vec2(.7,2.1)+uT*.25)-.5,n2(q*vec2(.6,1.9)-vec2(uT*.2,7.))-.5)*.10+vec2(n2(q*vec2(2.,6.)+uT*.5)-.5,n2(q*vec2(2.,7.)-uT*.4)-.5)*.055*fa;
    // rings where the last one went in
    for(int i=0;i<NS;i++){float x0,l;spanAt(i,x0,l);float u=(A-dies(float(i)))*22.-.3;if(u>0.&&u<4.){vec2 d=q-vec2(x0+l*.5,ZB);float r=length(d);n+=d/(r+.1)*sin(r*2.2-u*7.)*exp(-pow((r-u*5.5)*.35,2.))*.16*(1.-u*.25);}}
    vec3 r=reflect(rd,normalize(vec3(n.x,1.,n.y)));r.y=abs(r.y)+.003;vec3 f=bridge(P+vec3(0.,.02,0.),r,A).rgb;float fr=.18+.82*pow(1.-sat(-rd.y),3.);vec3 mu=mix(vec3(.030,.012,.018),vec3(.075,.030,.030),fbm2(q*vec2(.15,.6)+vec2(uT*.05,0.)));{float lv=n2(q*vec2(.22,.7)+vec2(uT*.06,0.))*5.+n2(q*vec2(.9,2.6)-uT*.16)*1.6;f+=mix(vec3(1.,.50,.22),hue(.86+lv*.05),.5)*thr(abs(fract(lv)-.5),.045+.006*g)*(.14+.55*pow(.5+.5*sin(g*.7-uT*1.2),5.))*fa*.55;}o=vec4(mix(mu*.6,f,fr),g);
    float sb=smoothstep(.56,.66,fbm2(q*vec2(.07,.16)+3.))*smoothstep(4.,20.,g);o.rgb=mix(o.rgb,vec3(.075,.040,.038)*(.7+.5*n2(q*3.)),sb*.8);}
  // reeds close by, dark against it
  for(int i=0;i<2;i++){float z=-5.-3.*float(i),h=(z-ro.z)/rd.z;if(h<.3)continue;vec2 q=ro.xy+rd.xy*h;float x=q.x*(13.+5.*float(i)),k=floor(x),r=h1(k+float(i)*50.),hh=(.35+1.5*r*r*r)*(.15+1.1*smoothstep(.42,.75,n2(vec2(q.x*.45,float(i)*4.)))),be=(q.y/hh)*(q.y/hh)*(1.4*sin(uT*.9+q.x*.8)+2.6*(r-.4)),w=.17*(1.-q.y/hh);float d=abs(fract(x)-.5-be*.55)-w;if(r>.30&&q.y<hh&&d<0.&&q.y>-.2){o.rgb=vec3(.030,.018,.030)+vec3(.55,.22,.10)*smoothstep(.0,-.05,d+.05)*.15;o.a=h;}}
  return o;}
`;
