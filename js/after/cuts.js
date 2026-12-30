// The way from one scene to the next. Every find is reached in its own manner, and the manner is taken from the find that is coming: panes, a keyhole, a wave, a tear.
import { wrap } from '../gl/cuts.js';
export const CUT = { water: 'flood', wood: 'leaf', fall: 'later', scan: 'later', gems: 'gems', hen: 'dig', watch: 'dig', phone: 'panes', key: 'lock', toy: 'wave', letter: 'tear', music: 'groove', statue: 'snow', server: 'slats', graves: 'blades', vault: 'thorns', cave: 'sear', voyager: 'lift', verdict: 'pieces', reel: 'frame' };
const FALL = `
vec3 rush(sampler2D t,vec2 p,vec2 d,float j){vec3 c=vec3(0);for(int i=0;i<9;i++)c+=one(t,p+d*(float(i)+j)/9.);return c/9.;}`;
const SIG = 'vec3 cut(vec2 p,float r,float a,float x,float be,out float m)';
// the nearest of many scattered points, how near the next is, and which it was
const CELLS = `
vec4 cells(vec2 g){vec2 i=floor(g),f=g-i,id=vec2(0);float d1=9.,d2=9.;for(int y=-1;y<=1;y++)for(int q=-1;q<=1;q++){vec2 n=vec2(q,y),w=n+vec2(h2(i+n),h2(i+n+31.7))*.84+.08-f;float l=length(w);if(l<d1){d2=d1;d1=l;id=i+n;}else d2=min(d2,l);}return vec4(d1,d2,id);}`;
const BODY = {
  later: `${SIG}{m=x;return mix(one(uA,p),one(uB,p),smoothstep(0.,1.,x));}`,
  // brown water comes up over the picture, and what is under it is the next one
  flood: `${SIG}{float y=p.y+S.y*.5,l=(S.y+.3)*x-.15,w=.035*sin(p.x*5.+uT*1.3)+.018*sin(p.x*13.-uT*2.1)+.03*(n2(vec2(p.x*3.,uT*.5))-.5),d=y-l-w*be*2.;m=smoothstep(.004,-.004,d);vec2 q=p+vec2(.03*sin(p.y*19.+uT*2.),.02*sin(p.x*14.+uT*1.7))*be*exp(min(d,0.)*2.);vec3 c=mix(one(uA,p+vec2(0.,.02*be)),one(uB,q)*mix(vec3(1.),vec3(.95,.72,.52),be*exp(min(d,0.)*1.2)),m);c+=vec3(1.,.84,.62)*exp(-abs(d)*110.)*.55*be;return c;}`,
  // leaves grow in from the rim until they meet
  leaf: `${CELLS}${SIG}{vec4 k=cells(p*5.+3.);float h=h2(k.zw+4.),t=sat((x*1.75-(1.-r/M)*.55-h*.20)/.55),vein=abs(k.y-k.x);m=smoothstep(.0,.06,t*.95-k.x);if(x>.999)m=1.;vec3 B=one(uB,p),lf=vec3(.10,.30,.07)*(.5+h)*(.6+.9*vein);float ed=smoothstep(.0,.10,t*.95-k.x)*smoothstep(.40,.10,t*.95-k.x);vec3 c=mix(one(uA,p),B,m);return mix(c,lf,ed*be*.9)+vec3(.8,1.,.4)*ed*be*.12*smoothstep(.05,.0,abs(vein-.1));}`,
  // the earth turns into pieces of coloured glass, one after another
  gems: `${CELLS}${SIG}{vec4 k=cells(p*4.6+7.);float h=h2(k.zw+5.),t=sat((x*1.7-h*.45-(p.y+S.y*.5)/S.y*.28)/.5),e=k.y-k.x;m=smoothstep(.45,.55,t);vec3 hu=hue(h*1.7)*vec3(1.2,1.,1.1);float on=sin(3.14159*t);vec2 q=p+(h-.5)*.10*on;vec3 c=mix(one(uA,q),one(uB,q),m);c=mix(c,hu*(.20+1.1*dot(c,vec3(.33))+.25*on),on*.85);return c*(1.-.7*on*smoothstep(.07,.02,e));}`,
  // down through the soil: it rises past us, in layers, stones and roots in it
  dig: `${FALL}${SIG}{float j=h2(gl_FragCoord.xy+fract(uT)*31.),o=x*x*(3.-2.*x),y=p.y-o*4.4+2.2;// each picture is pushed only as far as the soil has covered it: past its edge there is nothing to show but its own mirror
    float ea=max(4.4*o-1.35+S.y*.5,0.)*.8,eb=max(3.05-4.4*o+S.y*.5,0.)*.8;vec3 A=rush(uA,p-vec2(0.,ea),vec2(0.,-.045*be*sat(ea*4.)),j),B=rush(uB,p+vec2(0.,eb),vec2(0.,.045*be*sat(eb*4.)),j);
    float w=.10*sin(p.x*2.3+1.)+.16*(n2(vec2(p.x*2.6,3.))-.5)+.05*(n2(vec2(p.x*13.,9.))-.5),up=y+w+1.05,lo=y+w-1.05,soil=smoothstep(-.02,.02,up)*smoothstep(.02,-.02,lo);vec3 c=lo<0.?(up<0.?B:vec3(0)):A;m=up<0.?1.:0.;
    vec2 q=vec2(p.x,y+w);float g=h2(floor(gl_FragCoord.xy*.6)),l=fract(q.y*3.1+.12*n2(vec2(p.x*5.,q.y*3.))),st=0.;{vec2 sg=vec2(q.x,q.y)*11.,si=floor(sg),sf=fract(sg)-.5;float sr=h2(si),ss_=h2(si+3.);sf-=.5*(vec2(ss_,h2(si+7.))-.5);sf=rot(sr*40.)*sf;float sd=length(sf*vec2(1.,1.5))*(1.+.5*n2(sg*2.3+sr*9.));st=step(.86,sr)*smoothstep(.20*ss_+.05,.10*ss_,sd)*(.25+.75*sat(.5+sf.y*3.));}
    vec3 s=mix(vec3(.050,.026,.012),vec3(.022,.018,.022),smoothstep(-.8,.9,-q.y))*(.35+1.1*n2(q*vec2(7.,19.)))*(.5+g)+vec3(.95,.52,.24)*exp(-min(l,1.-l)*30.)*.05+vec3(.42,.30,.20)*st*.42;
    float ro=abs(n2(vec2(q.x*3.+q.y*1.2,q.y*1.4))-.5);s+=vec3(.40,.85,.45)*exp(-ro*150.)*.10*smoothstep(.0,.9,-lo);
    c=mix(c,s*(1.+1.2*be),soil);c+=vec3(1.,.62,.32)*(exp(-abs(up)*26.)+exp(-abs(lo)*26.))*.22*be;return c;}`,
  // black panes the size of a hand, each of them lit when its turn comes
  panes: `${SIG}{vec2 g=p*vec2(5.6,2.9)+vec2(.5,.5),i=floor(g),f=fract(g)-.5;float h=h2(i+2.),t=sat((x*1.8-h*.5-length(i)*.05)/.42),b=max(abs(f.x)*1.04,abs(f.y)*1.02)-.5+.05*be;m=step(.5,t);float sh=1.-abs(t*2.-1.);vec3 c=mix(one(uA,p),one(uB,p),m);vec3 li=mix(vec3(.30,.46,1.),vec3(1.,.95,.88),h2(i+8.))*(.55+.5*h)*(.75+.35*n2(p*3.+i));float ro_=smoothstep(.0,-.03,b),ln_=smoothstep(.05,.0,abs(fract(f.y*7.+h)-.5)-.17)*step(abs(f.x),.33*(.5+.5*h2(vec2(floor(f.y*7.+h),h*9.))));c=mix(c,li*(1.-.45*ln_),ro_*smoothstep(.12,.8,sh)*.92);c+=li*exp(-max(b+.03,0.)*26.)*sh*.10;c*=1.-smoothstep(-.012,.004,b)*sh*.9;return c;}`,
  // the next scene is seen through a keyhole, and we go through it
  lock: `${SIG}{float s=.02+pow(x,2.6)*9.*M;vec2 q=p/s;float d=min(length(q-vec2(0.,.35))-.42,max(abs(q.x)-(.16+.13*(.35-q.y)),abs(q.y+.25)-.62))*s;m=smoothstep(.004,-.004,d);if(x>.999)m=1.;vec3 c=mix(one(uA,p*(1.-.25*x))*(1.-.75*x),one(uB,p*(1.+.35*(1.-x))),m);return c+vec3(1.,.72,.36)*(exp(-abs(d)*38.)*.8+exp(-max(d,0.)*4.)*.16)*be;}`,
  // one wave from right to left
  wave: `${SIG}{float e=p.x+S.x*.5,l=(S.x+1.0)*(1.-x)-.5+.24*sin(p.y*3.2+1.)+.07*sin(p.y*9.+uT*2.),d=e-l;m=smoothstep(-.004,.004,d);float th=exp(-max(d,0.)*3.2);vec2 q=p+vec2(-.22*th,.05*sin(d*18.-uT*3.)*th)*be;vec3 c=mix(one(uA,p+vec2(.10*exp(min(d,0.)*6.),0.)*be),mix(one(uB,q),vec3(.05,.50,.56)*(.6+.8*th),th*.75*be),m);float fo=smoothstep(.10,.0,abs(d-.02+.05*n2(p*17.+uT)))*n2(p*vec2(31.,23.)-uT);return c+vec3(.9,1.,1.)*fo*be*1.2;}`,
  // the picture was paper
  tear: `${SIG}{vec2 n=normalize(vec2(.82,.57));float s=dot(p,n),u=dot(p,vec2(-n.y,n.x)),w=.13*(n2(vec2(u*3.,2.))-.5)+.05*(n2(vec2(u*11.,7.))-.5)+.018*(n2(vec2(u*43.,3.))-.5),op=pow(x,1.5)*M*1.35,d=abs(s-w)-op;vec2 q=p-n*sign(s-w)*op*.85;m=smoothstep(.003,-.003,d);vec3 A=one(uA,q),c=mix(A,one(uB,p*(1.+.12*(1.-x))),m);float fi=smoothstep(.0,.004,d)*smoothstep(.035+.03*n2(vec2(u*29.,1.)),.012,d);c=mix(c,vec3(.80,.70,.54)*(.55+.6*n2(p*61.)),fi*min(1.,be*3.));return c*(1.-.6*exp(-max(-d,0.)*9.)*m*be);}`,
  // it turns like a record, ring by ring, and what comes up is the next side
  groove: `${SIG}{float k=floor(r*17.),h=h1(k*3.1),t=sat((x*1.8-(1.-r/M)*.55-h*.25)/.5),e=t*t*(3.-2.*t);m=step(.5,e);float an=(e<.5?e:e-1.)*(1.3+h)*1.4;vec2 q=rot(an)*p;vec3 c=mix(one(uA,q),one(uB,q),m);float sh=sin(3.14159*e);c*=1.-.55*sh;c+=vec3(1.,.66,.46)*sh*pow(.5+.5*cos(a*2.+x*5.),14.)*.5;return c*(1.-.5*sh*smoothstep(.12,.0,abs(fract(r*17.)-.5)-.38));}`,
  // it snows until there is nothing else, and then it clears
  snow: `${SIG}{float f=0.;for(int i=0;i<4;i++){float k=float(i)+1.;vec2 g=p*(3.+3.*k)+vec2(.5*sin(uT*.4+k),x*(9.-k)+uT*.6+k*7.),c=floor(g);vec2 o=fract(g)-.5-.55*(vec2(h2(c+k),h2(c+k+9.))-.5);f+=smoothstep(.17,.03,length(o))*step(.35,h2(c+k*3.))/sqrt(k);}m=smoothstep(.42,.62,x);float w=smoothstep(.0,.46,x)*smoothstep(1.,.56,x),n=n2(p*2.+uT*.2)*.35;vec3 c=mix(one(uA,p),one(uB,p),m);return mix(c,vec3(.78,.84,.92)*(.85+.2*n),sat(w*w*1.25+f*w*.8));}`,
  // doors of cabinets, standing in a row
  slats: `${SIG}{float n=9.,g=(p.x/S.x+.5)*n,i=floor(g),f=fract(g)-.5,t=sat((x*1.7-abs(i-(n-1.)*.5)/n*1.0)/.62),e=t*t*(3.-2.*t),w=abs(cos(3.14159*e));m=step(.5,e);float on=step(abs(f),.5*w);vec2 q=p;q.x=((i+.5+f/max(w,.02))/n-.5)*S.x;vec3 c=mix(one(uA,q),one(uB,q),m)*(.35+.65*w);c=mix(vec3(.004,.010,.018),c,on);return c+vec3(.35,.75,1.)*exp(-abs(abs(f)-.5*w)*70.)*(1.-w)*.5;}`,
  // grass comes up over it
  blades: `${SIG}{float y=p.y+S.y*.5,b=0.,t=0.;for(int i=0;i<3;i++){float k=float(i),g=p.x*(15.+7.*k)+k*5.3+.35*sin(p.y*2.+uT+k),c=floor(g),h=h1(c+k*71.),H=(x*2.6-.35-.18*k)*S.y*(.55+.6*h),f=abs(fract(g)-.5),d=(1.-y/max(H,.001))*.62-f;if(H>0.&&d>0.){b=1.;t=max(t,exp(-d*16.)*.7+.12*h);}}m=b;if(x>.96)m=max(m,smoothstep(.96,1.,x));return mix(one(uA,p),one(uB,p),m)+vec3(1.,.66,.26)*t*b*be*.55;}`,
  // stone comes up from below, all of it sharp
  thorns: `${SIG}{float y=p.y+S.y*.5,b=0.,t=0.;for(int i=0;i<3;i++){float k=float(i),g=p.x*(2.1+1.3*k)+k*3.7+y*.4*(h1(k*9.)-.5)*3.,c=floor(g),h=h1(c*1.9+k*31.),H=(x*3.1-.3-.35*k*(1.-x))*S.y*(.5+.8*h),f=abs(fract(g)-.5),d=(1.-y/max(H,.001))*.95-f;if(H>0.&&d>0.){b=1.;t=max(t,exp(-d*22.));}}m=b;if(x>.95)m=max(m,smoothstep(.95,1.,x));vec3 c=mix(one(uA,p),one(uB,p)*mix(1.,.25+.75*x,be),m);return c+vec3(1.,.26,.08)*t*be*.7;}`,
  // it burns through from the middle, with a red edge
  sear: `${SIG}{float n=n2(p*2.3+3.)*.55+n2(p*6.1)*.28+n2(p*17.)*.17,d=n*.75+r/M*.55-x*1.45+.02;m=smoothstep(.0,-.012,d);if(x>.999)m=1.;vec3 c=mix(one(uA,p),one(uB,p),m);c*=1.-smoothstep(.22,.0,d)*step(0.,d)*.92*min(1.,be*4.);return c+(vec3(1.,.34,.07)*exp(-abs(d-.01)*55.)*1.5+vec3(1.,.76,.36)*exp(-abs(d)*170.)*1.3)*min(1.,be*3.);}`,
  // away from the ground: the picture shrinks to a point of light among the others
  lift: `${SIG}{float o=x*x*(3.-2.*x),s=1.+pow(o,1.6)*26.;vec2 q=p*s;float in_=smoothstep(.62,.40,length(q)/max(M*1.9,.1)*mix(.2,1.,sat(x*4.))),j=h2(gl_FragCoord.xy);vec3 A=vec3(0);for(int i=0;i<6;i++)A+=one(uA,q*(1.-.18*be*(float(i)+j)/6.));A/=6.;vec3 B=vec3(0);for(int i=0;i<6;i++)B+=one(uB,p*(1.+(.55+.12*(float(i)+j)/6.)*(1.-o)));B/=6.;m=1.-in_*(1.-smoothstep(.55,.95,x));vec3 c=mix(A*(1.+o),B*smoothstep(.0,.5,x),m);return c+vec3(1.,.82,.58)*exp(-r*(5.+22.*x))*be*be*.8;}`,
  // everything that was found comes back in pieces and falls into place
  pieces: `${CELLS}${SIG}{vec4 k=cells(p*3.4+11.);float h=h2(k.zw+5.),t=sat((x*1.6-h*.6)/.95),e=1.-pow(1.-t,3.),ed=k.y-k.x;m=smoothstep(.0,.02,e-.5+(ed-.12)*(1.-e));if(x>.999)m=1.;vec2 d=vec2(h-.5,h2(k.zw+9.)-.3)*(1.-e)*1.3;vec3 c=mix(one(uA,p*(1.+.15*x)),one(uB,p+d),m);c*=1.-.6*m*(1.-e)*smoothstep(.10,.0,ed);return c+vec3(1.,.72,.42)*m*exp(-ed*40.)*(1.-e)*.7;}`,
  // the film is pulled one frame on
  frame: `${SIG}{float o=x*x*(3.-2.*x),z=1.+.42*sin(3.14159*x),H=S.y*1.10;vec2 q=p*z;q.y+=o*H;float n=floor(q.y/H+.5);vec2 l=vec2(q.x,q.y-n*H);m=step(.5,n);vec3 c=mix(one(uA,l),one(uB,l),m);float in_=step(abs(l.x),S.x*.5)*step(abs(l.y),S.y*.5);vec3 b=vec3(.022,.013,.009);float hx=abs(abs(q.x)-S.x*.5-.10)-.035,hy=abs(fract(q.y*7.)-.5)-.26;b=mix(b,vec3(.62,.84,.95)*.9,step(hx,0.)*step(hy,0.));return mix(b,c,in_)*(1.+.12*be*sin(uT*40.));}`,
};
export const cut = (k) => wrap(BODY[k]);
