// Röcken, 1849. A church as a four-year-old remembers it: no stone left, only the lines the light ran along.
// Nothing here is a surface. Every ray gathers glow from filaments, coloured beams and a rose window that never holds still.
const S = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
export default {
  id: 'rocken',
  words: (tall) => tall ? [['Dương', 'Quân', 'Bảo'], 3.9, true] : [['Dương Quân Bảo'], 11.4, false],
  cam(p, s) {
    const go = S(.2, 1, p);
    return { ro: [s.mx * .55, .1 + s.my * .3, -8 + go * 9], ta: [s.mx * -.2, .35 + go * 1.2, 6 + go * 9], f: s.tall ? .92 : .95 - go * .25, roll: Math.sin(s.t * .13) * .025 + go * .5 };
  },
  knobs: (p) => [S(.16, .95, p), 0, 0, 0],
  look: (p) => ({ bloom: .8, echo: .18 + .55 * S(.25, .55, p) - .2 * S(.7, .95, p), expo: 1, warm: 0, vig: .5, trip: .35 + .9 * S(.2, .6, p), flash: S(.985, 1, p) * .4 }),
  dust: { a: 10, firm: 1, n: 1, size: .60, gain: 6 },
  frag: `
#define W 3.1
#define FL -2.7
#define SP .9
#define CELL 4.6
// lead and glass of a rose window, turning in rings against each other
vec3 rose(vec2 q,float w){float r=length(q),th=atan(q.y,q.x);vec3 c=vec3(0);if(r>5.4)return c;
  for(int i=0;i<5;i++){float f=float(i),N=8.+f*4.,R=.55+f*1.02,dir=mod(f,2.)*2.-1.;float a=th+uT*(.05+.03*f)*dir+uK.x*4.*dir;float k=6.2832/N;float s=(fract(a/k)-.5)*k;
    vec2 e=vec2(r*cos(s)-R,r*sin(s));float pr=R*k*.46;float d=length(e)-pr;                  // a circle in every petal
    float d2=length(vec2(abs(e.x)-pr*.32,e.y))-pr*.44;float br=.55+.45*sin(uT*.9+floor(a/k)*2.4+f*1.7);
    float line=w/(abs(d)+w)+.7*w/(abs(d2)+w);line*=line;vec3 h=hue(f*.17+floor(a/k)*.13+uT*.02);
    c+=h*line*1.1+h*ss(.0,-pr*.75,d)*.30*br*br;}
  {float a=th+uT*.04;float sp=abs(sin(a*12.))*r*.083;float o_=ss(.5,.9,r);c+=hue(r*.12-uT*.06)*.9*pow(w/(sp+w),2.)*o_;float w2=abs(r-3.2-.55*sin(a*8.+uT*.3));c+=vec3(1.,.62,.28)*1.2*pow(w/(w2+w),2.);}
  c+=vec3(1.4,1.1,.8)*(.012/(abs(r-5.15)+.012)+.010/(abs(r-4.85)+.012));
  c+=vec3(1.6,1.25,.9)*.05/(r*r+.03);return c;}
vec4 scene(vec3 ro,vec3 rd,vec2 uv){
  float k=uK.x,far=30.-k*14.;vec3 col=vec3(0);float t=.3+dither()*.35;
  float run=uT*.55+k*26.;vec3 L=vec3(-.10+.05*sin(uT*.11),-.20,-1.);
  int N=int(44.*uQ)+18;float hit=60.;
  for(int i=0;i<N;i++){vec3 p=ro+rd*t;if(p.z>far)break;
    float z0=p.z;vec3 q=p;q.xy*=rot((z0+8.)*(.012+.075*k)+.05*sin(uT*.17+z0*.12));                 // the nave breathes, then twists
    q.xy+=k*.9*vec2(sin(z0*.35+uT*.6),cos(z0*.31-uT*.5));
    float side=floor((q.x+W)/(2.*W));q.x-=side*2.*W;float dim=exp(-abs(side)*.75);
    float zz=q.z+run,ci=floor(zz/CELL+.5),zl=zz-ci*CELL;
    float x=abs(q.x),y=q.y;const float av=1.7;float arc=y>SP?length(vec2(x+av,y-SP))-(W+av):x-W;           // where the vault would be
    float base=max(FL-y,0.);
    float rib=length(vec3(arc,zl,base)),rib2=length(vec3(abs(arc)-.13,abs(zl)-.13,base));if(i>40)rib2=9.;
    float dg=(x/W-abs(zl)/(CELL*.5))*W*.72;float dia=length(vec2(arc,dg))+(y>SP?0.:9.);
    float hf=(x/W-1.+abs(abs(zl)/(CELL*.5)-.5)*2.)*W*.6;float ter=length(vec2(arc,hf))+(y>SP?0.:9.);
    float ridge=length(vec2(x,y-SP-sqrt((W+av)*(W+av)-av*av)));float cor=min(length(vec2(x-W,y-SP)),length(vec2(x-W,y-FL)));
    float flo=length(vec2(y-FL,(abs(fract(zz/CELL*2.)-.5)*CELL*.5)));float flx=length(vec2(y-FL,abs(fract(q.x/W*1.5)-.5)*W/1.5));
    float d=min(min(min(rib,rib2),min(dia,ter)),min(min(ridge,cor),min(flo,flx)));
    float s=clamp(d*.55,.045,.8)*(1.+t*.022);float w=.00035+.00007*t;
    float pu=pow(.5+.5*sin(y*.9-uT*1.5+ci*1.9),10.),pz=pow(.5+.5*sin(zz*.45-uT*1.9+x),12.);
    vec3 h=hue(ci*.085+.60+k*.4),h2_=hue(ci*.085+.92+y*.04);
    vec3 g=h*(.8+5.*pu)*w/(rib*rib+w*.5)+h2_*(.35+3.*pu)*w*.35/(rib2*rib2+w*.4)+mix(h,vec3(1.,.72,.40),.6)*(.45+3.*pz)*w*.55/(dia*dia+w*.4)+h2_*.35*w*.4/(ter*ter+w*.4)
      +vec3(1.,.70,.42)*(.5+6.*pz)*w*.6/(ridge*ridge+w*.5)+h2_*(.4+4.*pz)*w*.5/(cor*cor+w*.5)+h*(.25+1.5*pz)*w*.25/(flo*flo+w*.5)+h2_*.2*w*.2/(flx*flx+w*.5);
    col+=g*s*dim*exp(-t*.060)*(5.5+3.*k);
    // coloured air: what the window throws down the nave
    vec2 pr=p.xy-L.xy*(p.z-far)*-1.-vec2(0,2.1);float pr_=length(pr);if(pr_<5.2){float a=atan(pr.y,pr.x)+uT*.05;float cell=floor(a*2.55),ringi=floor(pr_*1.0);
      float sh=ss(.32,.75,n2(vec2(a*5.1+ringi*3.,ringi*7.+uT*.05)));vec3 bc=hue(cell*.13+ringi*.17+uT*.02);float smoke=.35+1.1*n3(p*.75+vec3(uT*.1,-uT*.06,uT*.25));
      col+=bc*sh*smoke*s*.022*ss(5.2,4.,pr_);}
    t+=s;}
  // the window itself, at the end of everything
  float tp=(far-ro.z)/max(rd.z,.001);if(rd.z>0.){vec3 p=ro+rd*tp;p.xy*=rot(k*1.6);vec2 q=p.xy-vec2(0,uRes.x>uRes.y?3.3:2.9);float br=1.+k*.5;q/=1.+k*1.5;col+=rose(q,.013)*br*(.9+.1*sin(uT*.7));
    float r=length(q);col+=vec3(.30,.16,.75)*.16/(1.+r*r*.35);}
  {vec2 q=rd.xy/rd.z;q*=rot(k*2.+uT*.03);float r=length(q);col+=klu(q,k)*(.07*ss(.6,1.4,r)+k*.8*ss(.05,.5,r));}
  col*=1.-.80*(1.-ss(.05,.35,k))*(uRes.x>uRes.y?ss(.20,.05,abs(uv.y+.01))*ss(.86,.5,abs(uv.x)):ss(.42,.2,abs(uv.y+.05)));          // room for the name
  return vec4(col,hit);}
`,
};
