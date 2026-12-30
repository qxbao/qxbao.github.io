// The grains of the second page: where each wants to be, and its colour there. js/gl/dust.js moves them; numbers start at 40 so that no world here is mistaken for one on the first page.
import { TIP } from './print.js';
export const PLACE = `
${TIP}
uniform float uT,uP,uStir;uniform vec3 uRo,uFw,uLamp,uAim;uniform vec4 uK,uBody,uCell[12];uniform float uTall;uniform sampler2D uSheet,uBust;
vec3 near(vec4 h,vec3 b,vec3 drift){vec3 c=uRo+uFw*b.z*.82;vec3 q=h.xyz*b*2.+drift;return c+mod(q-c,b*2.)-b;}
vec3 seat(vec4 h,vec2 id,out float lum){lum=1.;
  if(uShape==40){ // most lie along the ridges; some float above; some come out of the wound
    if(h.w<.80){float r=3.3*sqrt(h.x),a=h.y*6.28318;vec2 p=vec2(cos(a),sin(a))*r;vec4 s=textureLod(uSheet,p/SPAN*.5+.5,0.);float e=s.a*(1.-s.a)*4.;
      lum=(.05+.95*e*e*step(.35,h.z)+.5*step(.93,h.z)*s.a)*(1.-smoothstep(2.3,3.3,r))*(1.-smoothstep(.02,.10,s.r))*(1.-uK.z);return worn(p,.044*s.a+.004+.012*h.z*h.z);}
    if(uK.z>.01&&h.w<.90){vec3 q=near(h,vec3(38.,24.,38.),vec3(.5*uT,.3*sin(uT*.3+h.x*9.),.2*uT));lum=20.+(.4+1.6*step(.9,h.z))*uK.z;return q;}
    if(h.w<.97){vec3 q=near(h,vec3(1.6,1.0,1.6),vec3(.05*uT,.02*sin(uT*.3+h.x*9.),.02*uT));lum=20.+.5*step(.0,q.y+.1);return q;}
    vec2 p=(h.xy*2.-1.)*2.4;float dp=0.;for(int i=0;i<6;i++){vec2 q=(fract(h.xy*(3.7+float(i)*5.3)+float(i)*.31)*2.-1.)*2.4;float k=textureLod(uSheet,q/SPAN*.5+.5,0.).r;if(k>dp){dp=k;p=q;}}
    float l=fract(h.z*7.+uT*(.10+.16*h.x));lum=dp>.15?30.+(1.-l)*2.4:0.;return worn(p,-.03+l*.5)+.07*l*vec3(sin(l*7.+h.y*30.),0.,cos(l*6.+h.x*30.));}
  if(uShape==41){vec3 q=near(h,vec3(3.2,3.2,5.),vec3(.12*sin(uT*.25+h.w*19.),.12*cos(uT*.21+h.w*31.),-uT*.12));float D=uK.x;lum=.5+step(.9,h.w);lum+=D<.44?0.:D<.80?10.:20.;return q;}
  if(uShape==42){ // inside the hunter, grains of what it kills with; around it, what floats in blood
    if(h.w<.34){float a=h.x*6.28318+uT*(.10+.3*h.z)*(h.y-.5);float x=mod(a*7.6394373+96.,48.);int i=int(x),j=(i+1)%48;float R=mix(uCell[i>>2][i&3],uCell[j>>2][j&3],fract(x)),r=sqrt(h.y)*.90;lum=10.+.35+1.5*step(.86,h.z);
      vec2 p=vec2(cos(a),sin(a))*R*r;p+=.12*vec2(sin(uT*2.+h.z*40.),cos(uT*1.7+h.x*40.))+uBody.zw*.35*sin(uT*1.3+h.y*30.);return vec3(uBody.xy+p,-.2+.4*h.z);}
    vec3 q=near(h,vec3(24.,16.,14.),vec3(uT*.22+sin(uT*.3+h.w*30.)*.4,sin(uT*.24+h.x*30.)*.5,0.));lum=.42+.8*step(.95,h.z);return q;}
  vec3 q=near(h,vec3(3.4,3.0,6.),vec3(.18*sin(uT*.6+h.w*40.),.18*cos(uT*.5+h.w*60.),.10*sin(uT*.4+h.x*30.)));lum=(.35+1.1*step(.9,h.z))+10.*floor(h.w*2.999);return q;}
`;
export const TONE = `
  if(uShape==40)c=tone<.5?mix(vec3(.16,.72,1.),vec3(.35,1.,.86),h.y):tone<1.5?mix(vec3(1.,.40,.22),vec3(1.,.74,.46),h.y):tone<2.5?vec3(.75,.85,1.)*.7:mix(vec3(1.,.20,.06),vec3(1.,.72,.32),h.y);
  else if(uShape==41)c=tone<.5?mix(vec3(1.,.66,.42),vec3(.95,.75,.90),h.y):tone<1.5?mix(vec3(.15,.95,.70),vec3(.35,.45,1.),h.y):mix(vec3(1.,.16,.10),vec3(.2,.9,.8),step(.55,h.y));
  else if(uShape==42)c=tone>.5?mix(vec3(.30,1.,.86),vec3(1.,.50,.86),step(.62,h.x)):mix(vec3(.50,.60,1.),vec3(1.,.42,.36),step(.6,h.y));
  else{float k=tone<.5?uK.x:tone<1.5?uK.y:uK.z;c=(tone<.5?vec3(1.,.26,.10):tone<1.5?vec3(.10,1.,.46):vec3(.40,.26,1.))*k;float el=step(.5-s.y*.5,uK.w*1.08);c=mix(c,vec3(.80,.86,.92)*.34,el*step(.001,uK.w));}
`;
