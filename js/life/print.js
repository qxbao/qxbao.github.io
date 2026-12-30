// One fingertip. The first page draws it when the visitor says yes, and the second page opens on it.
// The ridges are the level lines of a single number: how many ridges lie between here and the middle. Turning once round a point
// where a ridge ends adds exactly one, which is how real prints get their forks and dead ends.
export const PRINT = `
float ridges(vec2 p){vec2 q=p+.17*sin(p.yx*vec2(1.7,1.3)+vec2(.6,2.1))+.035*sin(p.yx*5.3+vec2(2.,.4));q.y*=.76;float f=length(q)*6.4+atan(q.y,q.x)*.15915494;
#define FORK(a,b,s) f+=s*atan(p.y-(b),p.x-(a))*.15915494;
FORK(.62,-.31,1.)FORK(-.55,.48,-1.)FORK(.30,.92,1.)FORK(-1.05,-.42,-1.)FORK(1.22,.55,-1.)FORK(-.28,-1.02,1.)FORK(-1.35,.86,1.)FORK(1.02,-1.12,-1.)FORK(.12,1.62,-1.)FORK(-.86,-1.52,1.)FORK(1.72,-.22,1.)
return f;}
`;
