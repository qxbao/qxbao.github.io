// The way down from one size to the next. Every cut is a fall: the old world grows until it no longer fits, and the new one was inside it.
import { wrap } from '../gl/cuts.js';
// keyed by the world that is being entered
export const CUT = { dead: 'slit', nerve: 'focus', blood: 'slit', hunt: 'focus', mito: 'dive', colour: 'focus', carry: 'dive', gate: 'dive', copy: 'focus', build: 'dive', fold: 'sift', chaos: 'sift', bottom: 'dark', self: 'lift', virus: 'lift', herd: 'lift', breed: 'focus', egg: 'lift', rules: 'sift', net: 'lift', mend: 'focus', beat: 'lift', hand: 'lift' };
const FALL = `
vec3 rush(sampler2D t,vec2 p,float z,float k){vec3 c=vec3(0);float j=h2(gl_FragCoord.xy+fract(uT)*31.);for(int i=0;i<9;i++){float f=(float(i)+j)/9.;c+=one(t,p*z*(1.-k*f));}return c/9.;}`;
const BODY = {
  // the wound parts along its own length, and not cleanly: strands of it still hold across the gap, thin out and let go
  slit: `${FALL}vec3 cut(vec2 p,float r,float a,float x,float be,out float m){float z=exp(-x*1.9);vec3 c=rush(uA,p,z,.30*be);
    vec2 q=rot(-.32)*p;float o=x*x*(3.-2.*x),l=q.x,u=q.y+.07*sin(l*3.1+1.)*(1.-o)+.16*(n2(vec2(l*2.3,4.))-.5)*(1.-o),w=-.16+o*2.7*M,e=abs(u)-w*(1.-.30*l*l/(M*M));
    float st=n2(vec2(l*7.+u*1.2,u*.8+7.))*.72+n2(vec2(l*17.-u*2.,u*1.2+3.))*.28;
    float d=e+max(st-.38,-.05)*(.70*be)*ss(.0,.30,o);m=ss(.11*be+.004,-.11*be-.004,d);vec3 b=rush(uB,p,1.+.55*(1.-x),.22*be);
    float wet=exp(-abs(d)*7.);c=mix(c,c*vec3(1.35,.55,.45)+vec3(.26,.012,.012),exp(-max(d,0.)*3.5)*be*.8);c=mix(c,b,m);c+=vec3(1.,.16,.07)*wet*be*(.12+.20*st)+vec3(1.,.55,.34)*exp(-abs(d)*26.)*be*.10*st;return c;}`,
  // the lens is turned: everything opens into discs, and closes again on something else
  focus: `vec3 disc(sampler2D t,vec2 p,float R){vec3 c=vec3(0);float s=0.,a0=h2(gl_FragCoord.xy+fract(uT)*17.)*.5;for(int i=0;i<30;i++){float f=sqrt((float(i)+.5)/30.),a=float(i)*2.39996+a0;vec3 k=one(t,p+vec2(cos(a),sin(a))*f*R);float w=.35+dot(k,vec3(.8));c+=k*w;s+=w;}return c/s;}
    vec3 cut(vec2 p,float r,float a,float x,float be,out float m){float R=.17*be*be;m=ss(.40,.60,x);vec3 c=R<.0008?one(uA,p):disc(uA,p*(1.-.30*x),R),b=R<.0008?one(uB,p):disc(uB,p*(1.+.30*(1.-x)),R);if(x<.4)b=c;if(x>.6)c=b;
      return mix(c,b,m)*(1.+.25*be);}`,
  // it comes apart into grains, and the grains are already something else
  sift: `${FALL}vec3 cut(vec2 p,float r,float a,float x,float be,out float m){vec3 c=rush(uA,p,exp(-x*1.6),.28*be),b=rush(uB,p,exp((1.-x)*.8),.24*be);float g=h2(floor(gl_FragCoord.xy*.5)+3.)*.55+n2(p*5.+x*2.)*.45;m=ss(g-.10,g+.10,x*1.24-.12);return mix(c,b,m)*(1.+.5*be*h2(gl_FragCoord.xy+fract(uT)*7.));}`,
  // out, and then, after a while, something
  dark: `${FALL}vec3 cut(vec2 p,float r,float a,float x,float be,out float m){m=ss(.45,.55,x);return rush(uA,p,exp(-x*2.),.4*be)*ss(.48,.10,x)+rush(uB,p,1.,.1*be)*ss(.52,.95,x);}`,
  // up and out: what we were in shrinks into the middle of what is round it
  lift: `${FALL}vec3 cut(vec2 p,float r,float a,float x,float be,out float m){float z=exp(x*.8);vec2 bx=abs(p*z)/S;vec3 c=rush(uA,p,z,.30*be),b=rush(uB,p,exp((x-1.)*.75),.24*be);float w=.42*(fbm2(p*1.7+x*.6)-.47)+.16*(fbm2(rot(.6)*p*5.3-x)-.47),R=1.25*(1.-ss(0.,1.,x))-.08,e=max(r+w-R,(length(bx)-.44+w*.45*sat(x*8.))*1.3);m=max(ss(-.10,.16,r+w-R),ss(-.10,.07,e)*ss(.0,.16,x)); // where the old picture ends the new one has already begun, or its edge would be seen folded back
    vec3 o=mix(c,b,m);return o+mix(uL,vec3(.8,.9,1.),.5)*exp(-pow(e*9.,2.))*.22*be*fbm2(rot(1.1)*p*9.+x*3.);}`,
  // straight in
  dive: `${FALL}vec3 cut(vec2 p,float r,float a,float x,float be,out float m){float z=exp(-x*2.6);vec3 c=rush(uA,p,z,.45*be);float o=x*x*(3.-2.*x),n=n2(vec2(cos(a),sin(a))*2.2+uT*.2)-.5,R=-.12+o*(M+.55)*1.12+n*.22*be,e=r-R;m=ss(.05*be+.004,-.05*be-.004,e);
    vec3 b=rush(uB,p,exp((1.-x)*.9),.35*be);float g=exp(-abs(e)*13.),k=ss(.02,.42,o);b+=vec3(.10,.42,.60)*exp(-r*r*14.)*be*.75;m*=k;c=mix(c,b,m);c+=vec3(.20,.85,1.)*g*be*.40*k;return c;}`,
};
export const cut = (k) => wrap(BODY[k]);
