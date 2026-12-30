// Things out of the ground, as clouds of grains: every grain has a place on the thing, knows which way the surface looks there and which piece it belongs to.
import { bones } from '../gl/body.js';
const sheet = (gl, n, m, f, t, d) => { const x = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, x); gl.texImage2D(gl.TEXTURE_2D, 0, f, n, m, 0, gl.RGBA, t, d); for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.NEAREST); return x; };
// several things in one cloud: the pieces of the second are numbered from 20
export async function find(gl, ...ids) {
  const all = await Promise.all(ids.map(bones)), n = 1024, m = ids.length > 2 ? ids.length * Math.floor(Math.min(all[0].gP.length / 4, 262144) / n) : Math.floor(all.reduce((s, a) => s + a.gP.length / 4, 0) / n), P = new Float32Array(n * m * 4), N = new Int8Array(n * m * 4); let o = 0;
  all.forEach((a, k) => { const l = Math.min(a.gP.length, P.length - o, ids.length > 2 ? P.length / ids.length : 1e9); P.set(a.gP.subarray(0, l), o); N.set(a.gN.subarray(0, l), o); if (k) for (let i = o + 3; i < o + l; i += 4) P[i] += 20 * k; o += l; });
  return { uPts: sheet(gl, n, m, gl.RGBA32F, gl.FLOAT, P), uNor: sheet(gl, n, m, gl.RGBA8_SNORM, gl.BYTE, N) };
}
// the ground round them: old layers, seen by whatever light the thing itself gives. uK: how far it is understood, how much of it is still covered, two for its own use
export const EARTH = `
vec3 earth(vec3 ro,vec3 rd,vec2 uv,vec3 glow,vec2 at){float t=(2.6-ro.z)/max(rd.z,.05);vec3 P=ro+rd*t;vec2 q=P.xy;float w=.22*sin(q.x*.7+.6)+.5*(n2(q*vec2(.55,.9)+3.)-.5),y=q.y*1.7+w,i=floor(y),f=fract(y),r=h2(vec2(i,3.));
  float g=n2(q*vec2(9.,26.)+i*7.)*.6+n2(q*vec2(31.,70.))*.4,d=length(uv-at),li=exp(-d*d*3.2);vec3 c=mix(vec3(.030,.017,.010),vec3(.012,.014,.022),r)*(.25+1.3*g*g);
  c+=mix(vec3(.9,.5,.25),glow,.6)*exp(-min(f,1.-f)*34.)*.030*(.4+n2(q*vec2(2.,9.)));for(int j=0;j<2;j++){vec2 e=q*(2.3+3.4*float(j))+float(j)*7.3,s=floor(e),k=fract(e)-.5-.5*(vec2(h2(s),h2(s+4.))-.5);float z=h2(s+8.),u=.05+.20*z*z;if(h2(s+15.)>.80){k=rot(z*9.)*k;k+=.05*(n2(e*5.)-.5);float l=length(k*vec2(1.,1.35));c+=vec3(.060,.046,.036)*smoothstep(u,u*.7,l)*(.25+1.3*sat(.5+k.y/u))*(.4+g);}}
  float ro_=abs(n2(vec2(q.x*1.4+q.y*.5,q.y*.7)+9.)-.5);c+=vec3(.25,.20,.12)*exp(-ro_*160.)*.10;c*=.22+2.3*li;c+=glow*li*li*.018;return c*(1.+.1*(h2(gl_FragCoord.xy+fract(uT)*91.)-.5));}
`;
