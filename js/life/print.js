// One fingertip. The first page draws it when the visitor says yes, and the second page opens on it.
// The ridges are the level lines of a single number: how many ridges lie between here and the middle. Turning once round a point
// where a ridge ends adds exactly one, which is how real prints get their forks and dead ends.
export const PRINT = `
float ridges(vec2 p){vec2 q=p+.17*sin(p.yx*vec2(1.7,1.3)+vec2(.6,2.1))+.035*sin(p.yx*5.3+vec2(2.,.4));q.y*=.76;float f=length(q)*6.4+atan(q.y,q.x)*.15915494;
#define FORK(a,b,s) f+=s*atan(p.y-(b),p.x-(a))*.15915494;
FORK(.62,-.31,1.)FORK(-.55,.48,-1.)FORK(.30,.92,1.)FORK(-1.05,-.42,-1.)FORK(1.22,.55,-1.)FORK(-.28,-1.02,1.)FORK(-1.35,.86,1.)FORK(1.02,-1.12,-1.)FORK(.12,1.62,-1.)FORK(-.86,-1.52,1.)FORK(1.72,-.22,1.)
return f;}
`;

// The last joint of the first finger, to scale: one unit is 3.2 mm, so its ridges are half a millimetre apart.
// Its skin is measured as if it were peeled off and laid flat: (0,0) is the middle of the whorl, y runs towards the tip.
// Under it lies a rounded rod, and OFF is how far the skin of a real finger (img/b/hand.body, the same hand) stands off that rod: powers of x down, powers of y across.
export const TIP_R = 2.25, TIP_Z = 1.15, SPAN = 3.6;
const OFF = [[-0.0161, 0.1671, -0.7301, 0.3347, 1.3866, -0.0455, -0.6889], [-0.0989, -0.452, 0.5629, 0.0281, -0.2515, -0.0157], [0.8141, -0.6405, 1.0016, -0.342, -0.7302], [0.2897, 0.4799, -0.4374, -0.0713], [-0.1018, 0.1902, -0.6543], [-0.2947, -0.2352], [-0.3243]];
const off = (x, y) => { x = Math.max(-1, Math.min(1, x / 3.7)); y = Math.max(-1, Math.min(1, y / 3.7)); return OFF.reduceRight((s, r) => s * x + r.reduceRight((k, c) => k * y + c, 0), 0); };
const sag = (z) => .018 * Math.min(z * z, 25);
export const flat = ([x, y, z]) => { const dz = Math.max(z - TIP_Z, 0), l = Math.hypot(x, dz) + 1e-6, a = TIP_R * Math.atan2(l, y + sag(z) + TIP_R); return [x * a / l, dz * a / l + Math.min(z, TIP_Z)]; };
export const worn = ([x, y], h = 0) => { const dy = Math.max(y - TIP_Z, 0), a = Math.hypot(x, dy) + 1e-6, r = TIP_R + h + off(x, y), s = Math.sin(a / TIP_R) * r, z = Math.min(y, TIP_Z) + dy / a * s; return [x / a * s, Math.cos(a / TIP_R) * r - TIP_R - sag(z), z]; };
export const gap = ([x, y, z]) => Math.hypot(x, y + sag(z) + TIP_R, z - Math.min(TIP_Z, z)) - TIP_R - off(...flat([x, y, z]));
const f = (c) => (c < 0 ? `(${c.toFixed(4)})` : c.toFixed(4)), poly = (r, v) => r.map(f).reduceRight((s, c) => `(${s})*${v}+${c}`);
export const TIP = `
#define TR 2.25
#define TZ 1.15
#define SPAN 3.6
float sag(float z){return .018*min(z*z,25.);}
float off_(vec2 q){q=clamp(q/3.7,-1.,1.);return ${OFF.map((r) => `(${poly(r, 'q.y')})`).reduceRight((s, c) => `(${s})*q.x+${c}`)};}
vec2 flat_(vec3 p){vec2 d=vec2(p.x,max(p.z-TZ,0.));float l=length(d)+1e-5;return d*(TR*atan(l,p.y+sag(p.z)+TR))/l+vec2(0.,min(p.z,TZ));}
vec3 worn(vec2 q,float h){vec2 d=vec2(q.x,max(q.y-TZ,0.));float a=length(d)+1e-5,r=TR+h+off_(q),s=sin(a/TR)*r;float z=min(q.y,TZ)+d.y/a*s;return vec3(d.x/a*s,cos(a/TR)*r-TR-sag(z),z);}
`;
