// Poke the samurai at the top of the page and he answers: he stares, vanishes, turns up at the glass with his sword raised, cuts the page in two
// and has a word with you in the dark. Then time runs backwards until nothing ever happened.
const root = document.documentElement;
const el = (tag, cls, html = '') => { const e = document.createElement(tag); e.className = cls; e.innerHTML = html; return e; };
const pic = (name, cls, w, h) => { const c = el('canvas', cls); c.width = w; c.height = h; c.name = name; return c; };
// ready-made textures: a picture this large would hold up the page on the frame it first appears
async function load(c) {
  const i = new Image();
  i.src = `img/duel-${c.name}.webp`;
  await i.decode();
  const ctx = window.ImageBitmapRenderingContext && c.getContext('bitmaprenderer');
  if (ctx) ctx.transferFromImageBitmap(await createImageBitmap(i)); else c.getContext('2d').drawImage(i, 0, 0);
}
const SAY = ['Don’t', 'mess', 'with', 'me,', 'OK?'];

let kit = null;
function build() {
  if (kit) return kit;
  const look = pic('look', 'stare', 625, 960);
  const jump = el('div', 'jump', '<i class="dim"></i><i class="spot-on"></i>'), poses = [pic('raise', 'pose', 1400, 1400), pic('after', 'pose', 1400, 1400)];
  const bars = [el('i', 'letter top'), el('i', 'letter')];
  jump.append(...poses, ...bars);
  const dark = el('div', 'duel'), ninja = pic('wink', 'ninja', 1400, 1198), say = el('p', 'say-so', SAY.map((w) => `<b>${w}</b>`).join(' '));
  say.lang = 'en';
  say.setAttribute('role', 'status');
  dark.append(ninja, say);
  const fx = el('div', 'fx', '<i class="edge"></i><i class="flash"></i><div class="rewind"></div>');
  for (const e of [jump, fx]) e.setAttribute('aria-hidden', 'true');
  const ready = Promise.all([look, ...poses, ninja].map(load));
  ready.catch(() => { kit = null; });
  return (kit = { look, jump, dim: jump.firstChild, spot: jump.children[1], glint: el('i', 'glint'), poses, bars, dark, ninja, say, fx, edge: fx.children[0], flash: fx.children[1], ready });
}
export const prepare = () => { build().ready.catch(() => {}); };

// One reel per act. Every track spans the whole act, so the act can be played backwards in step.
function reel(T) {
  const all = [];
  return {
    all,
    // stops: [time in ms, properties, easing towards the next stop]
    track(target, stops, pseudoElement) {
      const f = stops.map(([at, props, easing = 'linear']) => ({ offset: at / T, easing, ...props }));
      if (f[0].offset > 0) f.unshift({ ...f[0], offset: 0, easing: 'linear' });
      if (f.at(-1).offset < 1) f.push({ ...f.at(-1), offset: 1 });
      const a = target.animate(f, { duration: T, fill: 'both', pseudoElement });
      all.push(a);
      return a;
    },
    done: () => Promise.all(all.map((a) => a.finished)).catch(() => {}),
    back(rate, from = T) { all.forEach((a) => { a.pause(); a.currentTime = Math.min(from, a.currentTime ?? from); a.playbackRate = -rate; a.play(); }); return this.done(); },
    fast() { all.forEach((a) => { a.playbackRate *= 5; }); },
    drop() { all.forEach((a) => a.cancel()); },
  };
}

function smoke(box, size, n, at, act) {
  return Array.from({ length: n }, (_, i) => {
    const b = el('i', 'smoke'), a = i * 2.4, far = Math.sqrt(i / n), d = size * (.62 - .3 * far), r = size * .55 * far;
    Object.assign(b.style, { width: `${d}px`, height: `${d}px`, margin: `${-d / 2}px` });
    box.append(b);
    const go = (q, s) => ({ transform: `translate(${Math.cos(a) * r * q}px,${Math.sin(a) * r * q * 1.5 - (q - .4) * size * .12}px) scale(${s})` }), late = at + (i % 4) * 22;
    act.track(b, [[late, go(.2, 0), 'cubic-bezier(.1,.8,.3,1)'], [late + 150, go(1, 1), 'ease-in'], [late + 560 + (i % 3) * 90, go(1.5, 0)]]);
    return b;
  });
}

let busy = false;
export async function duel(ronin, { isStill, scene, onLock }) {
  if (busy) return;
  busy = true;
  const k = build();
  try { await k.ready; } catch { busy = false; return; }
  const own = [...ronin.querySelectorAll('.body,.scarf')], wait = (ms) => new Promise((r) => { const t = setTimeout(r, ms); hurry.push(() => { clearTimeout(t); r(); }); });
  const hurry = [], made = [];
  let act = null, quick = false;
  const skip = () => { if (quick) return; quick = true; act?.fast(); hurry.splice(0).forEach((f) => f()); };
  const hold = (e) => { if (e.type === 'keydown') { if (e.key === 'Escape') skip(); if (!['Escape', ' ', 'PageDown', 'PageUp', 'ArrowDown', 'ArrowUp', 'Home', 'End', 'Enter'].includes(e.key)) return; } e.preventDefault(); e.stopPropagation(); };
  const HELD = ['wheel', 'touchmove', 'keydown', 'pointerdown', 'click'];
  HELD.forEach((n) => addEventListener(n, hold, { capture: true, passive: false }));
  onLock(true);

  try {
    if (isStill()) {                    // no leaping about: he only says it
      document.body.append(k.dark);
      k.dark.classList.add('on');
      await wait(2800);
      return;
    }
    const W = innerWidth, H = root.clientHeight || innerHeight;

    /* ---- act one: up to the cut ---- */
    const T1 = 4050, one = reel(T1);
    act = one;
    ronin.append(k.look, k.glint);
    document.body.append(k.jump, k.fx);
    const { track } = one, [raise, after] = k.poses;
    // The page breaks along the blade itself: find where the steel lies on screen once the stroke is finished.
    const tall = H > W, big = after.offsetWidth;
    // put a pose on screen: shift in pixels, size, tilt in degrees (all about the middle of its lower edge)
    const put = (x, y, z, r = 0) => ({ transform: `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotate(${r}deg) scale(${z})` });
    const [ox, oy, S, turn] = tall ? [-W * .09, -H * .28, .95, 13] : [0, -H * .07, 1.18, 0], rad = turn * Math.PI / 180;
    const steel = (x) => { const u = (x - .5) * S * big, v = (.5111 * x + .4799 - 1) * S * big; return [W / 2 + ox + u * Math.cos(rad) - v * Math.sin(rad), H + oy + u * Math.sin(rad) + v * Math.cos(rad)]; };
    const [ax, ay] = steel(.56), [bx, by] = steel(.98), rise = (by - ay) / (bx - ax), y0 = ay - ax * rise, y1 = y0 + W * rise, len = Math.hypot(W, y1 - y0), ang = Math.atan(rise);
    Object.assign(k.edge.style, { left: `${-len * .06}px`, top: `${y0 - Math.tan(ang) * len * .06}px`, width: `${len * 1.14}px`, rotate: `${ang}rad` });

    track(k.look, [[0, { transform: 'none', opacity: 1 }], [1000, { transform: 'none', opacity: 1 }, 'ease-in'], [1090, { transform: 'scale(.06,1.35)', opacity: 1 }], [1091, { transform: 'scale(.06,1.35)', opacity: 0 }]]);
    made.push(...smoke(ronin, ronin.offsetWidth, 16, 1000, one));
    k.bars.forEach((b, i) => { const off = { transform: `translateY(${i ? 101 : -101}%)` }, on = { transform: 'none' }; track(b, [[100, off, 'cubic-bezier(.2,.7,.2,1)'], [800, on], [3700, on, 'ease-in'], [T1 - 60, off]]); });
    // the light closes in on him, and something flashes under the hat
    const at = ronin.getBoundingClientRect();
    k.spot.style.background = `radial-gradient(circle at ${(at.left + at.width * .42).toFixed()}px ${(at.top + at.height * .36).toFixed()}px,transparent ${(at.height * .42).toFixed()}px,#05030f ${(at.height * 1.15).toFixed()}px)`;
    track(k.spot, [[0, { opacity: 0 }], [650, { opacity: .86 }], [1500, { opacity: .86 }], [1720, { opacity: .5 }], [1760, { opacity: 0 }]]);
    track(k.glint, [[480, { transform: 'scale(0) rotate(-40deg)' }, 'cubic-bezier(.1,.8,.3,1)'], [620, { transform: 'scale(1) rotate(0deg)' }, 'ease-in'], [860, { transform: 'scale(0) rotate(30deg)' }]]);
    track(k.dim, [[1500, { opacity: 0 }], [1720, { opacity: .5 }], [1760, { opacity: .82 }], [2780, { opacity: .82 }], [3700, { opacity: .6 }], [T1 - 60, { opacity: 0 }]]);

    // he is suddenly at the glass, his sword already lying on the line it is about to cut
    const seen = (o) => ({ opacity: o }), rx = tall ? -W * .02 : -H * .12, R = S * .926 /* he is drawn smaller in the second picture: same man, same size on screen */, lean = ang - Math.atan(.5222);
    const bu = -.257 * R * big, bv = -.7 * R * big, ry = y0 + rise * (W / 2 + rx + bu * Math.cos(lean) - bv * Math.sin(lean)) - H - bu * Math.sin(lean) - bv * Math.cos(lean);   // (.243, .3): the middle of the blade
    const up = (z, along = 0, r = 0) => ({ ...put(rx + along * big * Math.cos(ang), ry + along * big * Math.sin(ang), R * z, lean * 180 / Math.PI + r), ...seen(1) });
    track(raise, [[1720, { ...up(.1, 0, 12), ...seen(0) }], [1721, up(.1, 0, 12), 'cubic-bezier(.1,.8,.2,1)'], [1860, up(1.1, 0, -2), 'ease-out'],
      [1920, up(.985, 0, 1)], [1970, up(1.01, 0, -.5)], [2020, up(1), 'ease-out'], [2640, up(1, -.045), 'ease-in'], [2745, up(1, .09)], [2746, { ...up(1, .09), ...seen(0) }]]);
    // the stroke runs along the cut; his feet stay where they were, only the sword has come down, and it rests on the line
    const ride = (px, z = 1, r = 0) => put(ox + px * Math.cos(ang), oy + px * Math.sin(ang), S * z, turn + r);
    track(k.edge, [[2710, { transform: 'scale(0,1)', opacity: 1 }, 'cubic-bezier(.5,0,.8,.6)'], [2800, { transform: 'scale(1,5)', opacity: 1 }, 'ease-out'], [3250, { transform: 'scale(1,1)', opacity: .9 }], [T1, { transform: 'scale(1,.6)', opacity: .8 }]]);
    track(k.flash, [[2755, seen(0)], [2795, seen(.9), 'ease-out'], [3030, seen(0)]]);
    track(after, [[2745, { ...ride(-big * .08), ...seen(0) }], [2746, { ...ride(-big * .08), ...seen(1) }, 'cubic-bezier(.05,.85,.2,1)'], [3000, { ...ride(0), ...seen(1) }], [3680, { ...ride(big * .012), ...seen(1) }, 'ease-in'], [3780, { ...ride(W * 1.3), ...seen(1) }], [3790, { ...ride(W * 1.4), ...seen(0) }]]);

    own.forEach((e) => { e.style.visibility = 'hidden'; });
    if (quick) one.fast();
    await one.done();

    /* ---- act two: the page comes apart ---- */
    scene({ hidden: true });
    const END = 5700, two = reel(16000);
    const halves = [`polygon(${-W}px ${y0 - (y1 - y0)}px,${2 * W}px ${y1 + (y1 - y0)}px,${2 * W}px ${-H}px,${-W}px ${-H}px)`, `polygon(${-W}px ${y0 - (y1 - y0) - 1}px,${2 * W}px ${y1 + (y1 - y0) - 1}px,${2 * W}px ${3 * H}px,${-W}px ${3 * H}px)`];
    root.classList.add('cutting');
    let vt = null;
    const show = () => { document.body.append(k.dark); k.dark.classList.add('on'); };
    if (document.startViewTransition && !document.hidden) {
      vt = document.startViewTransition(show);
      vt.finished.catch(() => {});
      try { await vt.ready; } catch { vt = null; }
    } else show();
    act = two;
    const cos = Math.cos(ang), sin = Math.sin(ang);
    if (vt) [-1, 1].forEach((s, i) => {
      const move = (along, x, y, r) => ({ transform: `translate(${(-s * along * cos + x).toFixed(1)}px,${(-s * along * sin + y).toFixed(1)}px) rotate(${r}deg)`, clipPath: halves[i] });
      two.track(root, [[0, move(0, 0, 0, 0)], [180, move(0, 0, 0, 0), 'cubic-bezier(.1,.9,.3,1)'], [420, move(16, 0, 0, 0)], [760, move(20, 0, s * 2, 0), 'cubic-bezier(.6,0,.75,.35)'], [1750, move(20, -s * W * .16, s * H * 1.12, s * -5)]], `::view-transition-${i ? 'new' : 'old'}(root)`);
    });
    else {                               // without page snapshots the cut opens into the dark instead
      const gap = (g) => ({ clipPath: `polygon(${-W}px ${y0 - (y1 - y0) - g}px,${2 * W}px ${y1 + (y1 - y0) - g}px,${2 * W}px ${y1 + (y1 - y0) + g}px,${-W}px ${y0 - (y1 - y0) + g}px)` });
      two.track(k.dark, [[180, gap(0)], [420, gap(3)], [760, gap(6), 'cubic-bezier(.6,0,.75,.35)'], [1750, gap(H * 1.3)]]);
    }
    two.track(k.edge, [[0, { opacity: .8 }], [400, { opacity: 1 }], [900, { opacity: 0 }]]);
    two.track(k.ninja, [[1600, { opacity: 0, transform: 'translateY(9%)' }, 'cubic-bezier(.1,.8,.2,1)'], [2300, { opacity: 1, transform: 'none' }]]);
    const pop = { opacity: 0, transform: 'scale(1.9) rotate(-6deg)' }, words = [...k.say.children], ok = words.pop(), hit = 'cubic-bezier(.2,.9,.3,1.2)';
    words.forEach((b, n) => two.track(b, [[2150 + n * 150, pop, hit], [2320 + n * 150, { opacity: 1, transform: 'none' }]]));
    // the last word swells, shaking harder the bigger it gets, until there is hardly any screen left
    const r = ok.getBoundingClientRect(), full = Math.min(W * .96 / r.width, H * 1.02 / r.height), dx = W / 2 - r.left - r.width / 2, dy = H / 2 - r.top - r.height / 2;
    const swell = [[3010, pop, hit], [3180, { opacity: 1, transform: 'none' }], [3600, { opacity: 1, transform: 'none' }]];
    for (let n = 1; n <= 44; n++) {
      const u = n / 44, e = u * u * (1.6 - .6 * u), jolt = Math.min(W, H) * .022 * u ** 1.4, a = n * 2.4;
      swell.push([3600 + n * 45, { opacity: 1, transform: `translate(${(dx * e + Math.cos(a) * jolt).toFixed(1)}px,${(dy * e + Math.sin(a) * jolt).toFixed(1)}px) rotate(${(Math.sin(n * 1.9) * 3.2 * u).toFixed(2)}deg) scale(${(1 + (full - 1) * e).toFixed(3)})` }]);
    }
    two.track(ok, swell);
    if (quick) two.fast();
    await wait(quick ? END / 5 : END);

    /* ---- and all of it backwards ---- */
    quick = true;
    k.fx.classList.add('back');
    await two.back(3.4, END);
    await vt?.finished.catch(() => {});
    k.dark.remove();
    root.classList.remove('cutting');
    two.drop();
    scene({ hidden: document.hidden, flow: -2.4 });
    await one.back(2.4);
    one.drop();
  } finally {
    act?.drop();
    own.forEach((e) => { e.style.visibility = ''; });
    k.fx.classList.remove('back');
    k.dark.classList.remove('on');
    root.classList.remove('cutting');
    [k.look, k.glint, k.jump, k.fx, k.dark, ...made].forEach((e) => e.remove());
    HELD.forEach((n) => removeEventListener(n, hold, { capture: true }));
    scene({ hidden: document.hidden, flow: 1 });
    onLock(false);
    busy = false;
  }
}
