// The way down from one size to the next. Every cut is a fall: the old world grows until it no longer fits, and the new one was inside it.
import { wrap } from '../gl/cuts.js';
// keyed by the world that is being entered
export const CUT = { dead: 'slit', hunt: 'focus', colour: 'dive' };
const FALL = `
vec3 rush(sampler2D t,vec2 p,float z,float k){vec3 c=vec3(0);float j=h2(gl_FragCoord.xy+fract(uT)*31.);for(int i=0;i<9;i++){float f=(float(i)+j)/9.;c+=one(t,p*z*(1.-k*f));}return c/9.;}`;
const BODY = {
  // the lips of the wound part, and what is under them is already there
  slit: `${FALL}vec3 cut(vec2 p,float r,float a,float x,float be,out float m){float z=exp(-x*1.9);vec3 c=rush(uA,p,z,.30*be);
    float o=x*x*(3.-2.*x),w=(-.05+o*2.5*M)*(1.-.22*p.y*p.y/(M*M)),e=abs(p.x+.05*sin(p.y*5.+1.)*(1.-o)+.10*(n2(p*3.+4.)-.5)*(1.-o))-w*(1.-pow(min(abs(p.y)/(M*(.15+o*3.)),1.),2.));
    m=ss(.012,-.012,e);vec3 b=rush(uB,p,1.+.55*(1.-x),.22*be);
    float lip=exp(-max(e,0.)*9.)*(1.-m),in_=exp(-max(-e,0.)*7.)*m;c*=1.+lip*.9*be;c+=vec3(1.,.18,.08)*lip*be*.55;
    c=mix(c,b,m);c+=vec3(1.,.36,.14)*(ln(e,.010)*1.5+in_*.30)*be;return c;}`,
  // the lens is turned: everything opens into discs, and closes again on something else
  focus: `vec3 disc(sampler2D t,vec2 p,float R){vec3 c=vec3(0);float s=0.,a0=h2(gl_FragCoord.xy+fract(uT)*17.)*.5;for(int i=0;i<30;i++){float f=sqrt((float(i)+.5)/30.),a=float(i)*2.39996+a0;vec3 k=one(t,p+vec2(cos(a),sin(a))*f*R);float w=.35+dot(k,vec3(.8));c+=k*w;s+=w;}return c/s;}
    vec3 cut(vec2 p,float r,float a,float x,float be,out float m){float R=.17*be*be;m=ss(.40,.60,x);vec3 c=R<.0008?one(uA,p):disc(uA,p*(1.-.30*x),R),b=R<.0008?one(uB,p):disc(uB,p*(1.+.30*(1.-x)),R);if(x<.4)b=c;if(x>.6)c=b;
      return mix(c,b,m)*(1.+.25*be);}`,
  // straight in
  dive: `${FALL}vec3 cut(vec2 p,float r,float a,float x,float be,out float m){float z=exp(-x*2.6);vec3 c=rush(uA,p,z,.45*be);float o=x*x*(3.-2.*x),n=n2(vec2(cos(a),sin(a))*2.2+uT*.2)-.5,R=-.12+o*(M+.55)*1.12+n*.22*be,e=r-R;m=ss(.05*be+.004,-.05*be-.004,e);
    vec3 b=rush(uB,p,exp((1.-x)*.9),.35*be);float g=exp(-abs(e)*13.);c=mix(c,b,m);c+=vec3(.20,.85,1.)*g*be*.40;return c;}`,
};
export const cut = (k) => wrap(BODY[k]);
