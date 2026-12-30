// Two substances on a skin that has not decided yet. One makes more of itself and of the other; the other stops it, and spreads faster (after Turing, 1952, in the form of Gray and Scott).
// Skin ridges on a fingertip are laid down by a pair like this one before birth (Glover and others, Cell, 2023). The sheet is the skin.
import { S } from '../body.js';
import { stroll } from '../around.js';
export const FORMS = { print: [.0370, .0600], spots: [.0300, .0620], maze: [.0545, .0620] };
export default {
  id: 'rules',
  cam(p, s) { return stroll(this.from(p, s), p, [[0.05, 1, 0, 0], [.29, 0.4, 2.6, -0.4], [.46, 1, 0, 0], [.62, 1, 0, 0], [.80, 0.6, -2.4, -1.4]], s); },
  from(p, s) { if (s.tall) { const d = 6.2 + 3 * (1 - S(0, .2, p)) - 1.2 * S(.86, 1, p); return { ro: [-2.6 + s.my * .4, s.mx * .5, -d], ta: [-.6, s.mx * .1, 0], f: 1.0, roll: -1.5708 + .04 * Math.sin(s.t * .07) }; }
    const d = (s.tall ? 8.6 : 6.6) + 3.5 * (1 - S(0, .2, p)) - 1.4 * S(.86, 1, p), x = s.tall ? 0 : -1.1; return { ro: [x + s.mx * .6, -4.1 + s.my * .5, -d], ta: [x, s.tall ? -1.2 : -.5, 0], f: 1.0, roll: .05 * Math.sin(s.t * .07) }; },
  look: () => ({ bloom: 1.1, echo: .18, expo: 1.06, warm: 0, vig: .5 }),
  knobs: (p, s) => [s.rules?.hue || 0, S(.8, 1, p), 0, 0],
  dust: { a: 55, n: .8, size: 1.15, gain: .8, firm: 1 },
  sheet: { w: 768, h: 480, steps: 10, feed: (p, s) => ({ feed: s.rules?.feed || new Float32Array(32), now: s.rules?.now }), frag: `
void main(){vec2 s=texture(uSheet,v).rg;vec4 g=uFeed[0],k=uFeed[1];
  if(uNew>.5||k.z>.5){float n=n3(vec3(v*vec2(22.,14.)+k.w,2.)),m=n3(vec3(v*vec2(70.,44.),k.w));o=vec4(1.-.5*smoothstep(.64,.70,n),.32*smoothstep(.64,.70,n)*(.6+.8*m),0.,1.);return;}
  vec2 l=-s;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){if(x==0&&y==0)continue;l+=texture(uSheet,v+vec2(x,y)*uPx).rg*(x*y==0?.2:.05);}
  float F=k.x,K=k.y,r=s.r*s.g*s.g;vec2 d=vec2(1.,.5)*(.86+.24*n3(vec3(v*vec2(4.,2.6),7.)));float on_=step(.0001,uDt);
  s+=on_*vec2(d.x*l.r-r+F*(1.-s.r),d.y*l.g+r-(F+K)*s.g);vec2 q=(v-g.xy)*vec2(1.6,1.);s.g+=g.w*.06*exp(-dot(q,q)/(g.z*g.z));s.r-=g.w*.05*exp(-dot(q,q)/(g.z*g.z));o=vec4(clamp(s,0.,1.),mix(texture(uSheet,v).b,s.g,.02),1.);}` },
  frag: `
uniform sampler2D uSheet;const vec2 HS=vec2(8.,5.);
float hi(vec2 p){return textureLod(uSheet,p/HS*.5+.5,0.).g;}
vec4 scene(vec3 ro,vec3 rd,vec2 uv){float t=-ro.z/rd.z;if(t<0.)return vec4(0.,0.,0.,60.);vec2 P=(ro+rd*t).xy;P+=.02*(vec2(n2(P*7.),n2(P*7.+4.))-.5);vec2 b_=smoothstep(HS,HS-vec2(1.6,1.2),abs(P));float e_=b_.x*b_.y*ss(1.12,.42,length(P/HS)),v=hi(P),h=.03;vec2 g=vec2(hi(P+vec2(h,0))-hi(P-vec2(h,0)),hi(P+vec2(0,h))-hi(P-vec2(0,h)));float up=ss(.10,.30,v),ed=ss(.015,.12,length(g)),gr=n2(P*21.),g3=n2(P*58.);
  vec3 A=mix(vec3(.02,.50,.74),vec3(1.,.44,.12),uK.x),B=mix(vec3(.24,.14,.80),vec3(.95,.10,.32),uK.x);float hue=n2(P*.42+uT*.012);vec3 k=mix(A,B,ss(.3,.7,hue));
  vec3 col=k*up*(.05+.26*gr*gr+.20*g3*g3)+mix(k,vec3(.5,1.,.95),.45)*ed*(.18+.55*gr)*(.55+.9*max(dot(normalize(g+1e-5),normalize(vec2(.5,.8))),0.));
  // a pore now and then along the crest
  vec2 i=floor(P*3.1),c=(i+.25+.5*vec2(h2(i),h2(i+7.)))/3.1;float r=length(P-c);col+=vec3(1.,.80,.5)*(thr(r,.010)*.9+exp(-r*26.)*.10)*ss(.24,.34,hi(c))*(.5+.5*sin(uT*(.6+h2(i+3.))+h2(i)*40.));
  col+=B*.018*(1.-up);return vec4(col*e_,t);}
`,
};
