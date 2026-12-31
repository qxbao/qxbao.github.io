// The mantle of dust that people wear, for grains that are not lit as skin: from the shoulders to the knees, in folds, lagging behind the step. js/gl/places.js and js/gl/solid.js hang the same one.
// F: the body, f0 f1 f: the rows of facings around this moment and how far between them, p0: the spot of skin this grain would have had. Says whether the grain is cloth; nn points inwards, as the facings of a body do
export const WEAR = `
vec3 hang(sampler2D F,int o,int f0,int f1,float f){vec3 v;for(int i=0;i<3;i++)v[i]=mix(texelFetch(F,ivec2(o+i,f0),0).w,texelFetch(F,ivec2(o+i,f1),0).w,f);return v;}
bool wear(sampler2D F,int f0,int f1,float f,vec4 h,vec3 p0,float who,inout vec3 p,inout vec3 nn){vec3 T=hang(F,0,f0,f1,f),H=hang(F,3,f0,f1,f);if(T.y-H.y<.05||fract(h.w*211.7)<mix(.92,.22,smoothstep(.45,.60,p0.y)*smoothstep(1.46,1.38,p0.y)*(1.-smoothstep(.17,.22,abs(p0.z)))))return false;
  float t=pow(fract(h.w*83.7+h.y*5.),.85),a=6.2832*fract(h.y*17.+h.x),fo=sin(a*7.+t*2.2+who*3.+.7*sin(uT*.8+t*4.))+.5*sin(a*13.-t*3.1-uT*.5+who),ba=.5-.5*cos(a),lag=t*t*.22;
  vec2 r=mix(vec2(.085,.13),mix(vec2(.155,.225),vec2(.24,.27),t),smoothstep(0.,.10,t))*(1.+(.02+.13*t)*fo*.6);vec3 u=T-H,c=T+u*.22*(1.-smoothstep(0.,.12,t))+(t<.42?-u*t/.42:-u-vec3(0.,(t-.42)*.92,0.));
  p=c+vec3(cos(a)*r.x-lag*(.5+ba)+.03*t*sin(uT*1.7-t*5.+who),0.,sin(a)*r.y);nn=-normalize(vec3(cos(a)/r.x+sin(a)*fo*2.2*t,.6,sin(a)/r.y-cos(a)*fo*2.2*t));
  if(h.z<smoothstep(.62,1.,t)){float l=fract(h.x*7.+uT*(.15+.2*h.y));p+=vec3(-l*l*.6,-.10*l,.10*l*sin(l*6.+h.y*20.));}return true;}
// hair, for a spot on the scalp
void tuft(sampler2D F,ivec3 v,vec3 b,vec4 h,float who,inout vec3 p,vec3 nn){float w=dot(vec3(texelFetch(F,ivec2(v.x,0),0).w,texelFetch(F,ivec2(v.y,0),0).w,texelFetch(F,ivec2(v.z,0),0).w),b),l=pow(fract(h.w*57.3),.6),s=fract(sin(who*9.7+5.)*43758.5453);if(w>.02)p+=(-nn*l+vec3(-.55,-.30,0.)*l*l)*w*(s<.16?.004:.016+.040*s*s);}
`;
