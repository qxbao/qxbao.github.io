// One fingertip. The first page draws it when the visitor says yes, and the second page opens on it.
// The ridges are the level lines of a single number: how many ridges lie between here and the middle. Turning once round a point
// where a ridge ends adds exactly one, which is how real prints get their forks and dead ends.
export const PRINT = `
float ridges(vec2 p){vec2 q=p+.17*sin(p.yx*vec2(1.7,1.3)+vec2(.6,2.1))+.035*sin(p.yx*5.3+vec2(2.,.4));q.y*=.76;float f=length(q)*6.4+atan(q.y,q.x)*.15915494;
#define FORK(a,b,s) f+=s*atan(p.y-(b),p.x-(a))*.15915494;
FORK(.62,-.31,1.)FORK(-.55,.48,-1.)FORK(.30,.92,1.)FORK(-1.05,-.42,-1.)FORK(1.22,.55,-1.)FORK(-.28,-1.02,1.)FORK(-1.35,.86,1.)FORK(1.02,-1.12,-1.)FORK(.12,1.62,-1.)FORK(-.86,-1.52,1.)FORK(1.72,-.22,1.)
return f;}
`;

// The last joint of a finger, to scale: one unit is 3.2 mm, so the finger is 14 mm across and its ridges half a millimetre apart.
// Its skin is measured as if it were peeled off and laid flat: (0,0) is the middle of the whorl, y runs towards the tip.
export const TIP_R = 2.25, TIP_Z = 1.15, SPAN = 3.6;
const sag = (z) => .018 * Math.min(z * z, 25);
export const flat = ([x, y, z]) => { const dz = Math.max(z - TIP_Z, 0), l = Math.hypot(x, dz) + 1e-6, a = TIP_R * Math.atan2(l, y + sag(z) + TIP_R); return [x * a / l, dz * a / l + Math.min(z, TIP_Z)]; };
export const worn = ([x, y], h = 0) => { const dy = Math.max(y - TIP_Z, 0), a = Math.hypot(x, dy) + 1e-6, s = Math.sin(a / TIP_R) * (TIP_R + h), z = Math.min(y, TIP_Z) + dy / a * s; return [x / a * s, Math.cos(a / TIP_R) * (TIP_R + h) - TIP_R - sag(z), z]; };
export const gap = ([x, y, z]) => Math.hypot(x, y + sag(z) + TIP_R, z - Math.min(TIP_Z, z)) - TIP_R;
export const TIP = `
#define TR 2.25
#define TZ 1.15
#define SPAN 3.6
float sag(float z){return .018*min(z*z,25.);}
vec2 flat_(vec3 p){vec2 d=vec2(p.x,max(p.z-TZ,0.));float l=length(d)+1e-5;return d*(TR*atan(l,p.y+sag(p.z)+TR))/l+vec2(0.,min(p.z,TZ));}
vec3 worn(vec2 q,float h){vec2 d=vec2(q.x,max(q.y-TZ,0.));float a=length(d)+1e-5,s=sin(a/TR)*(TR+h);float z=min(q.y,TZ)+d.y/a*s;return vec3(d.x/a*s,cos(a/TR)*(TR+h)-TR-sag(z),z);}
`;
