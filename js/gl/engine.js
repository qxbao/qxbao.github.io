// Draws one world at a time (two while they change places), and decides how well this machine can afford to draw it.
// It knows no world by name: js/gl/walk.js hands it the first page's, js/life/world.js the second's.
import { decoded, moment } from './breath.js';
import { QUAD, HEAD, WORLD, NOISE } from './common.js';
import * as P from './post.js';
import { createDust } from './dust.js';
import { power, LEVELS } from '../power.js';

/* What each step costs. The first guess comes from the name of the card; after that only measured time counts. */
const LOW = 2, STEPS = [
  { q: .34, n: 96, px: .15e6 }, { q: .42, n: 128, px: .30e6 },
  { q: .55, n: 192, px: .55e6 }, { q: .7, n: 256, px: .9e6 }, { q: .85, n: 384, px: 1.4e6 }, { q: 1, n: 512, px: 2.1e6 },
  { q: 1.15, n: 768, px: 3.2e6 }, { q: 1.3, n: 1024, px: 5e6 }, { q: 1.6, n: 1024, px: 9e6 },
];

export function createEngine(canvas, { round = 0, wake = () => {}, scenes: SCENES, cuts: CUT, cut, grains, faces: createFaces, idol: createIdol, relics: createRelics, solids: createSolids, person }) {
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance' });
  if (!gl || !gl.getExtension('EXT_color_buffer_float')) return null;
  gl.getExtension('OES_texture_float_linear');
  const par = gl.getExtension('KHR_parallel_shader_compile'), clock = gl.getExtension('EXT_disjoint_timer_query_webgl2');
  const info = gl.getExtension('WEBGL_debug_renderer_info'), name = String(info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : '');
  const coarse = matchMedia('(pointer: coarse)').matches;
  if (/swiftshader|llvmpipe|software|basic render/i.test(name) && !/[?&]soft/.test(location.search) && !Object.hasOwn(LEVELS, power())) return null;

  /* ---- programs: compiled in the background, used once they are done ---- */
  let unit = 0;
  function make(vs, fs) {
    const sh = [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].map(([k, s]) => { const o = gl.createShader(k); gl.shaderSource(o, s); gl.compileShader(o); return o; });
    const p = gl.createProgram(); sh.forEach((s) => gl.attachShader(p, s)); gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p);
    let u = null, bad = false;
    const finish = () => {
      if (u || bad) return;
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { bad = true; if (!gl.isContextLost()) console.error(sh.map((s) => gl.getShaderInfoLog(s)).join('\n').trim() || gl.getProgramInfoLog(p)); return; }
      u = {}; let t = 0; gl.useProgram(p);
      for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const a = gl.getActiveUniform(p, i), at = gl.getUniformLocation(p, a.name), tex = a.type === gl.SAMPLER_2D || a.type === gl.SAMPLER_3D; if (tex) gl.uniform1i(at, t); u[a.name] = { at, type: a.type, tex: tex ? t++ : -1 }; }
    };
    return {
      ready() { if (u) return true; if (bad) return false; if (par && !gl.getProgramParameter(p, par.COMPLETION_STATUS_KHR)) return false; finish(); return !!u; },
      get bad() { return bad; },
      use(v) {
        finish(); if (!u) return false; gl.useProgram(p);
        for (const k in v) { const a = u[k], x = v[k]; if (!a || x == null) continue;
          if (a.tex >= 0) { gl.activeTexture(gl.TEXTURE0 + a.tex); gl.bindTexture(a.type === gl.SAMPLER_3D ? gl.TEXTURE_3D : gl.TEXTURE_2D, x); } else if (a.type === gl.FLOAT) gl.uniform1f(a.at, x); else if (a.type === gl.INT) gl.uniform1i(a.at, x); else if (a.type === gl.INT_VEC2) gl.uniform2iv(a.at, x);
          else if (a.type === gl.FLOAT_VEC2) gl.uniform2fv(a.at, x); else if (a.type === gl.FLOAT_VEC3) gl.uniform3fv(a.at, x); else if (a.type === gl.FLOAT_VEC4) gl.uniform4fv(a.at, x); else gl.uniformMatrix3fv(a.at, false, x); }
        return true;
      },
    };
  }
  const vao = gl.createVertexArray(), vb = gl.createBuffer();
  gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3, -1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const quad = () => { gl.bindVertexArray(vao); gl.drawArrays(gl.TRIANGLES, 0, 3); };
  const card = () => { gl.bindVertexArray(vao); gl.drawArrays(gl.TRIANGLE_STRIP, 3, 4); };
  const pr = {}; for (const k of ['AURA', 'DOWN', 'UP', 'COMPOSE', 'SCREEN', 'FADV', 'FSPLAT', 'FDIV', 'FJAC', 'FGRAD', 'FSMEAR', 'COPY']) pr[k] = make(QUAD, P[k]);
  const dust = createDust(gl, make, grains), faces = createFaces?.(gl, make, wake), idol = createIdol?.(gl, make, wake), relics = createRelics?.(gl, make, wake), solids = createSolids?.(gl, make);

  /* ---- textures and targets ---- */
  function target(w, h, f = gl.RGBA16F, near = false, z = false) {
    const t = gl.createTexture(), b = gl.createFramebuffer(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, f, w, h);
    for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, near ? gl.NEAREST : gl.LINEAR);
    for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
    gl.bindFramebuffer(gl.FRAMEBUFFER, b); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
    let d = null; if (z) { d = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, d); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, d); }
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    return { t, b, w, h, d, free() { gl.deleteTexture(t); gl.deleteFramebuffer(b); if (d) gl.deleteRenderbuffer(d); } };
  }
  const on = (T) => { gl.bindFramebuffer(gl.FRAMEBUFFER, T ? T.b : null); gl.viewport(0, 0, T ? T.w : canvas.width, T ? T.h : canvas.height); };
  const pass = (p, T, u) => { on(T); if (p.use(u)) quad(); };
  const noise = (() => { const N = 256, a = new Uint8Array(N * N), d = new Uint8Array(N * N * 2); let s = 11; for (let i = 0; i < a.length; i++) { s = (s * 48271) % 2147483647; a[i] = s >> 8; } for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { d[(y * N + x) * 2] = a[y * N + x]; d[(y * N + x) * 2 + 1] = a[((y + 17) % N) * N + (x + 37) % N]; }
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG8, N, N, 0, gl.RG, gl.UNSIGNED_BYTE, d); for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR); return t; })();

  const pics = new Map();
  function pic(id) {
    if (pics.has(id)) return pics.get(id);
    const img = new Image(), e = { img, tex: null, asp: 1, done: null };
    e.done = new Promise((r) => { img.onload = async () => { try { await decoded(img); const bmp = await createImageBitmap(img, { premultiplyAlpha: 'premultiply' }); e.tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, e.tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, bmp); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE); e.asp = img.naturalWidth / img.naturalHeight; bmp.close(); } catch { /* the scene goes on without it */ } r(); }; img.onerror = r; });
    img.src = `img/p/${id}.webp`; pics.set(id, e); return e;
  }

  /* ---- bodies ---- */
  const bodies = {}, body = (kind, id) => (bodies[id] ||= (() => { const e = { x: null }; e.done = kind(gl, id).then((x) => { e.x = x; }, (er) => { console.warn(id, er); /* the scene goes on without them */ }); return e; })());
  const folk = (S) => { if (!S.folk) return {}; const x = S.folk.map((id) => body(person, id).x); if (x.some((y) => !y)) return null; return { uFolk0: x[0].at, uTri0: x[0].tri, uFolk1: x[1]?.at || x[0].at, uTri1: x[1]?.tri || x[0].tri, uKeys: [x[0].k, x[1]?.k || 1] }; };

  /* ---- scenes, built when they are close ---- */
  const live = {}, cuts = {}, same = new Map(), loads = new Map(), once = (m, k, f) => { if (!m.has(k)) m.set(k, f()); return m.get(k); },   // two scenes may be the same place seen twice
     joint = (id) => { const k = CUT[id]; return k && (cuts[k] ||= make(QUAD, cut(k))); };
  function warm(id) {
    SCENES[id]?.relics?.forEach((r) => relics.load(r));
    if (live[id]) return live[id].done;
    const S = SCENES[id], e = live[id] = { p: once(same, S.frag, () => make(QUAD, HEAD + WORLD + S.frag)), at: 0 };
    const wait = new Promise((r) => { const look = () => (document.hidden && gl.flush(), (e.p.ready() || e.p.bad) && dust.ready(S.dust.a) || gl.isContextLost() ? r() : moment(30).then(look)); look(); });
    const jobs = [wait];
    for (const id of S.folk || []) jobs.push(body(person, id).done);
    if (S.load) jobs.push(once(loads, S.load, () => S.load(gl)).then((x) => { e.own = x; }));
    for (const id of S.bodies || []) jobs.push(solids.load(id));
    if (S.idol) jobs.push(idol.load());
    if (S.words) jobs.push(dust.words(...S.words(canvas.clientHeight > canvas.clientWidth * 1.05)));
    if (S.assets) jobs.push(Promise.all(S.assets.map((a) => pic(a).done)).then(() => { const [a, b] = S.assets.map((x) => pic(x).img); if (a.naturalWidth && b.naturalWidth) return dust.weave(a, b); }));
    e.done = Promise.all(jobs).then(() => { if (e.p.bad || !T) return; const st = { t: 1, mx: 0, my: 0, px: 0, py: 0, strike: 0 }; gl.enable(gl.SCISSOR_TEST); gl.scissor(0, 0, 2, 2); try { const L = lens(S.cam(.5, st)); pass(e.p, T.m, { uNoise: noise, uRes: [W, H], uM: [0, 0], uT: 1, uP: .5, uF: L.f, uQ: .3, uLoop: round, uRo: L.ro, uCam: L.m, uK: S.knobs ? S.knobs(.5, st) : [0, 0, 0, 0], ...e.own }); } finally { gl.disable(gl.SCISSOR_TEST); } }); return e.done;
  }

  /* ---- a scene may keep a sheet that lives by its own rule: S.sheet = { w, h, steps, frag, feed(p, s) }. Its shaders read it as uSheet ---- */
  const sheets = {};
  function sheet(S, p, s, dt) {
    const D = S.sheet; if (!D) return null; let e = sheets[S.id];
    if (!e) { e = sheets[S.id] = { p: make(QUAD, HEAD + `in vec2 v;out vec4 o;${NOISE}uniform sampler2D uSheet;uniform vec2 uPx;uniform float uDt,uT,uNew;uniform vec4 uFeed[8],uSelf;\n` + D.frag), a: target(D.w, D.h), b: target(D.w, D.h), age: 0, was: 0 }; }
    if (!e.p.ready()) return e.a.t; if (s.fresh?.[S.id]) { e.age = 0; s.fresh[S.id] = false; }
    const f = D.feed(p, s); if (f.now && !dt) dt = .016; if (dt > 0 || !e.age) for (let i = 0; i < (D.steps || 1); i++) { pass(e.p, e.b, { uSheet: e.a.t, uNoise: noise, uPx: [1 / D.w, 1 / D.h], uDt: Math.min(dt, .033) / (D.steps || 1), uT: s.t, uNew: e.age ? 0 : 1, 'uFeed[0]': f.feed, uSelf: f.self }); [e.a, e.b] = [e.b, e.a]; e.age++; }
    return e.a.t;
  }

  /* ---- size and quality ---- */
  // Safari hides which Apple chip it is and only says "Apple GPU"
  let step = /RTX|Radeon RX [67-9]|Apple M\d+ (Pro|Max|Ultra)/i.test(name) ? 5 : /GTX|Radeon RX|Apple M\d|Arc/i.test(name) || !coarse && /Apple GPU/i.test(name) ? 4 : coarse ? 1 : /Intel|UHD|Iris|Vega|Radeon\(TM\)/i.test(name) ? 1 : 2;
  const guess = step, told = /[?&]q=(-?\d)/.exec(location.search); let force = false, since = performance.now();
  // a level chosen by hand stays where it is, however slow; without one the first guess stands again and measured time takes over
  function level(n) { force = n != null; step = Math.max(0, Math.min(STEPS.length - 1, (n ?? guess) + LOW)); since = performance.now(); }
  level(told ? +told[1] : LEVELS[power()]); const lv = () => Math.max(0, step - LOW);
  let T = null, W = 0, H = 0, F = null, mem = null; const memo = [];
  function resize(cw, ch, dpr) {
    const max = Math.min(dpr, lv() > 4 ? 2 : lv() > 2 ? 1.75 : step < LOW ? 1 : 1.5), w = Math.round(cw * max), h = Math.round(ch * max);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    const s = Math.min(lv() > 4 && max < 1.5 ? 1.25 : 1, Math.sqrt(STEPS[step].px / (w * h))); const iw = Math.max(64, Math.round(w * s)), ih = Math.max(64, Math.round(h * s));
    dust.size(STEPS[step].n);
    if (iw === W && ih === H) return;
    W = iw; H = ih; if (T) for (const k in T) (Array.isArray(T[k]) ? T[k] : [T[k]]).forEach((x) => x.free());
    const half = (n) => [Math.max(2, W >> n), Math.max(2, H >> n)];
    T = { a: target(W, H, gl.RGBA16F, false, true), b: target(W, H, gl.RGBA16F, false, true), m: target(W, H), aux: target(W, H), dust: target(W, H, undefined, false, true), h: [target(W, H, gl.RGBA8), target(W, H, gl.RGBA8)], d: [1, 2, 3, 4, 5, 6].map((n) => target(...half(n))) };
    const fh = 112, fw = Math.round(fh * Math.min(2.4, W / H)); if (!F || F.w !== fw) { if (F) [...F.v, ...F.p, ...F.s, F.d].forEach((x) => x.free()); F = { w: fw, h: fh, v: [target(fw, fh), target(fw, fh)], p: [target(fw, fh), target(fw, fh)], s: [target(fw, fh), target(fw, fh)], d: target(fw, fh) }; }
    mem ||= target(1024, 768, gl.RGBA8);
  }

  /* ---- a camera from two points ---- */
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], norm = (a) => { const l = Math.hypot(...a) || 1; return a.map((x) => x / l); };
  function lens(c) { const f = norm(sub(c.ta, c.ro)); let r = norm(cross(c.up || [0, 1, 0], f)), u = cross(f, r); const cs = Math.cos(c.roll || 0), sn = Math.sin(c.roll || 0); const R = r.map((x, i) => x * cs + u[i] * sn), U = u.map((x, i) => u[i] * cs - r[i] * sn); return { ro: c.ro, fw: f, m: [...R, ...U, ...f], f: c.f }; }

  let hcur = 0, seenDust = null;
  const Q = () => STEPS[step].q, LAMP = [1, .55, .20], half = (a) => { const m = Math.min(W, H); return [a[0] * .5 * W / m, a[1] * .5 * H / m]; };
  // the colour of the visitor's own sun, where it is, and what they have answered
  const extra = (S, s) => (S.idol && s.idol ? { uHand: half(s.idol.hand), uWho: [...half([s.idol.x * 2 - 1, s.idol.y * 2 - 1]), 0, 0] } : S.eye ? { uHand: s.eye?.look || [0, 0], uWho: s.who || [0, 0, 0, 0] } : S.more ? S.more(s) : {});
  let tick = 0; const STAY = [0, 0, 0, 0];
  // somebody who stands in a picture goes where the picture goes
  const along = (c, J) => { if (J === STAY) return c; const m = Math.min(W, H), kx = m / W, ky = m / H, a = 1 + J[0], b = J[1], d = a * a + b * b, x = (c.x - .5) / kx - J[2], y = (c.y - .5) / ky - J[3], z = 1 / Math.sqrt(d); return { ...c, x: .5 + (x * a + y * b) / d * kx, y: .5 + (y * a - x * b) / d * ky, h: c.h * z }; };
  function world(out, id, p, s, aux) {
    const S = SCENES[id], e = live[id]; if (!e || !e.p.ready()) return null; const J = S.move?.(p, s) || STAY; if (S.as) s = S.as(p, s);
    const L = lens(S.cam(p, s)), k = S.knobs ? S.knobs(p, s) : [0, 0, 0, 0], uSheet = sheet(S, p, s, tick), skins = S.solid && solids ? solids.draw([W, H], S.solid(p, s), L) : {};
    pass(e.p, out, { uNoise: noise, uRes: [W, H], uM: [s.mx, s.my], uT: s.t, uP: p, uF: L.f, uQ: Q(), uLoop: round, uRo: L.ro, uCam: L.m, uK: k, uJ: J, uSun: s.sun || LAMP, uMem: mem.t, uMemN: memo.length, uSheet, ...skins, ...e.own, ...extra(S, s) });
    return { L, look: S.look(p, s), S, k, uSheet, J, s };
  }

  /* ---- wet paint ---- */
  const strokes = [];
  function fluid(dt) {
    const px = [1 / F.w, 1 / F.h], ratio = [1, 1], sw = (a) => a.reverse()[0];
    pass(pr.FADV, F.v[1], { uV: F.v[0].t, uS: F.v[0].t, uDt: dt, uFade: Math.exp(-dt * 1.7), uRatio: ratio }); sw(F.v);
    for (const s of strokes.splice(0, 6)) { pass(pr.FSPLAT, F.v[1], { uS: F.v[0].t, uAt: s.at, uBy: s.by, uR: s.r, uAsp: F.w / F.h }); sw(F.v); }
    pass(pr.FDIV, F.d, { uV: F.v[0].t, uPx: px }); for (let i = 0; i < 10; i++) { pass(pr.FJAC, F.p[1], { uP_: F.p[0].t, uD: F.d.t, uPx: px }); sw(F.p); }
    pass(pr.FGRAD, F.v[1], { uP_: F.p[0].t, uV: F.v[0].t, uPx: px }); sw(F.v);
    pass(pr.FSMEAR, F.s[1], { uS: F.s[0].t, uV: F.v[0].t, uDt: dt, uFade: Math.exp(-dt * 1.15), uRatio: ratio }); sw(F.s);
  }

  /* ---- how long a frame really takes on the card ---- */
  let tired = false, query = null, wait = [], cost = 0, over = 0, under = 0, settled = 0, late = 0, due = 21, pace = 16, fell = null, crawl = 0;
  const apple = /Apple/i.test(name);
  function measure(gap) {
    if (force) return;
    if (clock) {
      while (wait.length && gl.getQueryParameter(wait[0], gl.QUERY_RESULT_AVAILABLE)) { const q = wait.shift(); if (!gl.getParameter(clock.GPU_DISJOINT_EXT)) { const ms = gl.getQueryParameter(q, gl.QUERY_RESULT) / 1e6; cost += (ms - cost) * .08; } gl.deleteQuery(q); }
    }
    // one long gap is a tab coming back; five in a row are a machine that shows three pictures a second, and waiting to be sure would take minutes
    crawl = gap > 250 && gap < 3000 ? crawl + 1 : 0; if (crawl > 4) { crawl = 0; if (step === 0) tired = true; else { step = Math.max(0, step - 2); ceil = Math.min(ceil, step); reset(); } return; }
    settled++; if (settled < 50 || gap > 250) return;
    late += ((gap > due ? 1 : 0) - late) * .03; pace += (gap - pace) * .06;
    if (settled > 150 && late < .2) { fell = null; if (pace < 20) due = 21; }
    // a browser that saves power shows only thirty frames a second. If drawing less did not bring the frames any closer, the card was never the reason: go back up, and expect thirty
    if (late > .75 && fell && (fell.n > 1 || step === 0) && pace > 28 && pace < 38 && pace > fell.pace * .9) { due = 42; step = fell.step; ceil = fell.ceil; fell = null; reset(); return; }
    // an Apple chip slows its clock when there is little to do, so a long measurement there means nothing while the frames still come in time
    const heavy = clock ? cost > 13.5 && (!apple || late > .1) : late > .4, light = clock && !apple ? cost < 5.2 && cost > 0 && late < .2 : late < .03 && settled > (apple ? 120 : 500);
    // the lowest step and still a slide show: say so, and let the films take over
    if (step === 0 && settled > 90 && late > .9 && gap > 60) tired = true;
    over = heavy ? over + 1 : 0; under = light ? under + 1 : 0;
    if ((over > 40 || late > .75) && step > 0) { if (late > .75) { fell ||= { step, ceil, pace, n: 0 }; fell.n++; } step--; ceil = Math.min(ceil, step + (late > .75 ? 0 : 1)); reset(); } else if (under > 180 && step < Math.min(ceil, STEPS.length - 1)) { step++; reset(); }
  }
  let ceil = (coarse ? 3 : 6) + LOW; const reset = () => { over = under = settled = late = cost = 0; };

  /* ---- one frame ---- */
  const WARM = [1, .82, .48], CLEAR = new Float32Array(56), VEIL = new Float32Array(12), NONE = new Float32Array(16), HUSH = new Float32Array(4);
  function frame({ a, b, x, pa, pb, s, dt, gap, vel, css, dpr, calm = NONE, hush = HUSH, glass = null, tint = WARM, people = null, plain = false, scar = null }) {
    if (gl.isContextLost()) return false; tick = dt;
    resize(css[0], css[1], dpr);
    if (!pr.COMPOSE.ready() || !pr.SCREEN.ready() || !pr.COPY.ready()) return false;
    if (clock && wait.length < 4 && !force) { query = gl.createQuery(); gl.beginQuery(clock.TIME_ELAPSED_EXT, query); }
    const mixed = b && x > 0 && x < 1, A = !mixed && b && x >= 1 ? world(T.a, b, pb, s, T.aux) : world(T.a, a, pa, s, T.aux); let src = T.a, main = A, B = null, id = !mixed && b && x >= 1 ? b : a, p = !mixed && b && x >= 1 ? pb : pa;
    if (mixed) { B = world(T.b, b, pb, s, T.aux); const j = !plain && joint(b), way = j && j.ready() ? j : pr.AURA; if (B && way.ready()) { pass(way, T.m, { uA: T.a.t, uB: T.b.t, uRes: [W, H], uX: x, uT: s.t, uNoise: noise, uL: tint }); src = T.m; if (x > .5) { main = B; id = b; p = pb; } } }
    if (!main) { if (query) { gl.endQuery(clock.TIME_ELAPSED_EXT); gl.deleteQuery(query); query = null; } return false; }
    if (!A) { src = T.b; }
    const S = main.S, L = main.L, m = Math.min(W, H), aim = norm([0, 1, 2].map((i) => L.m[i] * s.px * .5 * W / m + L.m[3 + i] * s.py * .5 * H / m + L.m[6 + i] * L.f));
    on(T.dust); gl.clearColor(0, 0, 0, 0); gl.depthMask(true); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    if (S.words) dust.words(...S.words(s.tall));
    if (dust.ready(S.dust.a) && (!S.load || live[id].own)) { if (seenDust !== id) seenDust = id;
      const lamp = [0, 1, 2].map((i) => L.ro[i] + aim[i] * 4.4);
      // while one place gives way to the next, its grains go first: they lie on top of everything and would be seen through the way itself
      const leave = mixed ? Math.min(1, Math.max(0, Math.abs(x - .5) * 3.2 - .6)) : 1;
      dust.draw(quad, T.dust.b, { ...live[id].own, ...(S.quiet ? extra(S, main.s) : {}), uJ: main.J, uSheet: main.uSheet, uTall: s.tall ? 1 : 0, uShape: S.dust.a, uK: main.k, uFirm: S.dust.firm ? 1 : 0, uT: s.t, uP: p, uStir: S.dust.stir ? S.dust.stir(p, s) : 0, uRo: L.ro, uFw: L.fw, uCam: L.m, uF: L.f, uAim: aim, uPush: s.act ?? 0, uLamp: lamp, uDt: Math.min(dt, .033), uNoise: noise, uDepth: src.t, uSize: S.dust.size * (S.dust.firm ? 512 / STEPS[step].n * .5 + .5 : 1), uLeave: leave, uGain: S.dust.gain * (S.dust.firm ? (1024 / STEPS[step].n) ** 1.1 * .5 : 1) * leave * (1 - .98 * Math.max(0, ...(people || []).map((f) => Math.max(0, f.gain - .42) / .58 * f.here * .8))) ** 2 }, S.dust.n, [W, H], folk(S));
    }
    const kin = S.cast ? S.cast(p, s).map((c) => along(c, main.J)) : []; for (const c of kin) { if (c.relic) relics.load(c.relic); if (c.id) faces.load(c.id); }
    VEIL.fill(0); people?.slice(0, 3).forEach((f, i) => VEIL.set([f.x, f.y, f.h * H / m * 1.18, Math.min(1, f.here * 1.4) * f.gain ** .22], i * 4));
    const stood = S.idol && s.idol ? along(s.idol, main.J) : null; if (stood) { const f = stood; VEIL.set([f.x, f.y, f.h * H / m * 1.02, f.here * (f.dead > 0 ? Math.max(0, 1 - f.dead * .7) : 1 - f.blow * .25) * (mixed ? 0 : .97)], 8); }
    if (!S.idol) kin.slice(0, 1).forEach((c) => VEIL.set([c.x + (c.off || 0), c.y, c.h * H / m * .9, c.here * .8 * (mixed ? 0 : 1)], 8));
    const all = [...(people || []), ...kin.map((c) => ({ ...c, gain: (c.gain ?? 1) * (mixed ? Math.abs(x - .5) * 2 : 1) }))];
    faces?.draw(T.dust.b, [W, H], all.filter((c) => !c.relic && !(c.bone >= 1)), s.t, tint, [240, 320, 420, 480, 560, 660, 760, 860, 960][step]);
    relics?.draw(T.dust.b, [W, H], all.flatMap((c) => c.relic ? [c] : c.bone > 0 ? [{ ...c, relic: 'skull', open: Math.max(c.open || 0, c.say * .5) }] : []), s.t, tint, [.12, .16, .24, .34, .46, .64, .8, 1, 1][step]);
    if (S.idol) idol.draw(T.dust.b, [W, H], stood || s.idol, s.t, tint, s.sun || LAMP, [240, 320, 420, 480, 560, 660, 760, 860, 960][step], mixed ? Math.abs(x - .5) * 2 : 1);
    let cut = 1.05, from = src; T.d.forEach((d, i) => { pass(pr.DOWN, d, { uS: from.t, uPx: [1 / from.w, 1 / from.h], uCut: i ? 0 : cut }); from = d; });
    if (dust.ready(S.dust.a)) { on(T.d[0]); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); pr.UP.use({ uS: T.dust.t, uPx: [1 / W, 1 / H], uAmt: .35 }); quad(); gl.disable(gl.BLEND); }
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); for (let i = 4; i >= 0; i--) pass(pr.UP, T.d[i], { uS: T.d[i + 1].t, uPx: [1 / T.d[i + 1].w, 1 / T.d[i + 1].h], uAmt: .82 }); gl.disable(gl.BLEND);
    fluid(Math.min(dt, .033) || .001);
    const l = { ...main.look }; if (mixed && A && B) { const o = main === A ? B.look : A.look, w = main === A ? x : 1 - x; for (const k in l) l[k] = l[k] * (1 - w) + (o[k] ?? l[k]) * w; }
    pass(pr.COMPOSE, T.h[1 - hcur], { uS: src.t, uDust: T.dust.t, uBloom: T.d[0].t, uPrev: T.h[hcur].t, uSmear: F.s[0].t, uNoise: noise, uRes: [W, H], uLens: [l.focus || 1, (l.focus ? l.lens ?? .05 : 0)], uGlow: .16 * l.bloom, uEcho: Math.min(.93, l.echo * (dt > 0 ? 1.25 : 0)), uExpo: l.expo, uWarm: l.warm, uVel: vel, uT: s.t, uFlash: l.flash || 0, uTrip: l.trip || 0, 'uCalm[0]': calm, uHush: hush, uWide: l.wide || 0, uPull: vel * .10, 'uVeil[0]': VEIL }); hcur = 1 - hcur;
    pass(pr.SCREEN, null, { uS: T.h[hcur].t, uMem: mem.t, uMemN: memo.length, uNoise: noise, uRes: [canvas.width, canvas.height], uSrc: [W, H], uT: s.t, uCrack: l.crack || 0, uScar: scar?.k || [0, 0, 0, 0], uScarAt: scar?.at || [.5, .5], 'uCalm[0]': calm, uHush: hush, uWide: l.wide || 0, 'uPane[0]': glass?.at || CLEAR, 'uPaneK[0]': glass?.how || CLEAR, uPtr: glass?.ptr || [.5, 2], uFace: S.idol && s.idol ? [s.idol.x, s.idol.y] : people?.length ? [people[0].x, people[0].y] : [.8, .6], uTint: tint, uPx: canvas.width / css[0], uSoft: T.d[1].t, uGrain: .022, uVig: l.vig ?? .42 });
    // keep a small picture of every place, for the day they all come back at once
    if (!mixed && p > .3 && p < .6 && !memo.includes(id) && id !== 'turin' && id !== 'rocken' && !S.quiet && memo.length < 12) { const k = memo.length; memo.push(id); on(mem); gl.viewport((k % 4) * 256, Math.floor(k / 4) * 256, 256, 256); pr.COPY.use({ uS: T.h[hcur].t }); quad(); }
    if (query) { gl.endQuery(clock.TIME_ELAPSED_EXT); wait.push(query); query = null; }
    measure(gap); return true;
  }
  return {
    level(n) { level(n); ceil = (coarse ? 3 : 6) + LOW; tired = false; reset(); }, get rash() { return force && performance.now() - since < 20000; },   // rash: a level taken by hand a moment ago
    again(n) { round = n; },
    frame, warm, gl, joint, meet: (id) => (id === 'skull' ? relics : faces)?.load(id), stroke(x, y, dx, dy, r = .0025) { if (strokes.length < 12) strokes.push({ at: [x, y], by: [dx, dy], r }); },
    ready: (id) => !!live[id]?.p.ready(), bad: (id) => !!live[id]?.p.bad,
    get stats() { return { step: step - LOW, W, H, cost: +cost.toFixed(2), late: +late.toFixed(2), dust: STEPS[step].n ** 2, tired, name, memo: memo.length, idol: idol?.count }; },
  };
}
