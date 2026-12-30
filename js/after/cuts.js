// The way from one scene to the next. Above the ground nothing is cut at all: the same town, a little later. Below it, every find lies under the last one.
import { wrap } from '../gl/cuts.js';
export const CUT = { water: 'later', wood: 'later', fall: 'later', scan: 'later', hen: 'dig', watch: 'dig', phone: 'dig' };
const FALL = `
vec3 rush(sampler2D t,vec2 p,vec2 d,float j){vec3 c=vec3(0);for(int i=0;i<9;i++)c+=one(t,p+d*(float(i)+j)/9.);return c/9.;}`;
const BODY = {
  later: `vec3 cut(vec2 p,float r,float a,float x,float be,out float m){m=x;return mix(one(uA,p),one(uB,p),smoothstep(0.,1.,x));}`,
  // we go down through the soil: it rises past us, in layers, stones and roots in it
  dig: `${FALL}vec3 cut(vec2 p,float r,float a,float x,float be,out float m){float j=h2(gl_FragCoord.xy+fract(uT)*31.),o=x*x*(3.-2.*x),y=p.y-o*4.4+2.2;vec3 A=rush(uA,p-vec2(0.,o*1.1),vec2(0.,-.35*be),j),B=rush(uB,p+vec2(0.,(1.-o)*1.1),vec2(0.,.35*be),j);
    float w=.10*sin(p.x*2.3+1.)+.16*(n2(vec2(p.x*2.6,3.))-.5)+.05*(n2(vec2(p.x*13.,9.))-.5),up=y+w+1.05,lo=y+w-1.05,soil=smoothstep(-.02,.02,up)*smoothstep(.02,-.02,lo);m=smoothstep(-.02,.02,lo+0.);vec3 c=lo<0.?(up<0.?B:vec3(0)):A;m=up<0.?1.:0.;
    vec2 q=vec2(p.x,y+w);float g=h2(floor(gl_FragCoord.xy*.6)+floor(o*400.)*.0),l=fract(q.y*3.1+.12*n2(vec2(p.x*5.,q.y*3.))),st=step(.985,h2(floor(vec2(q.x,y)*26.)))*h2(floor(vec2(q.x,y)*26.)+3.);
    vec3 s=mix(vec3(.050,.026,.012),vec3(.022,.018,.022),smoothstep(-.8,.9,-q.y))*(.35+1.1*n2(q*vec2(7.,19.)))*(.5+g)+vec3(.95,.52,.24)*exp(-min(l,1.-l)*30.)*.05+vec3(.9,.72,.5)*st*.30;
    float ro=abs(n2(vec2(q.x*3.+q.y*1.2,q.y*1.4))-.5);s+=vec3(.40,.85,.45)*exp(-ro*150.)*.10*smoothstep(.0,.9,-lo-1.05+1.05);
    c=mix(c,s*(1.+1.2*be),soil);c+=vec3(1.,.62,.32)*(exp(-abs(up)*26.)+exp(-abs(lo)*26.))*.22*be;return c;}`,
};
export const cut = (k) => wrap(BODY[k]);
