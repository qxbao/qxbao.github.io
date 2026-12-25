// Petals carried by one shared wind. Scrolling lifts them, the pointer stirs them, a click throws a handful.
const SHADES = [['#ff5fb8', '#d92f92'], ['#a14bff', '#7426d1'], ['#ff8fd0', '#ff3cac'], ['#c79bff', '#8b35e6']];

export function createPetals(canvas, makeCanvas = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h })) {
  const c = canvas.getContext('2d');
  const S = 48;
  const sprites = SHADES.map(([light, dark]) => {
    const s = makeCanvas(S, S), x = s.getContext('2d');
    x.translate(S / 2, S / 2);
    const half = (side, fill) => {
      x.beginPath();
      x.moveTo(0, -20);
      x.bezierCurveTo(side * 15, -14, side * 15, 8, side * 2, 20);
      x.lineTo(0, 15);
      x.closePath();
      x.fillStyle = fill;
      x.fill();
    };
    half(-1, light);
    half(1, dark);
    return s;
  });

  let W = 0, H = 0, dpr = 1, list = [], t = 0;
  const rnd = (a, b) => a + Math.random() * (b - a);
  const born = (anywhere) => ({
    x: anywhere ? rnd(-.1, 1.2) * W : W * rnd(.35, 1.25), y: anywhere ? rnd(-.1, 1) * H : rnd(-90, -20),
    z: rnd(.35, 1), vx: 0, vy: 0, a: rnd(0, 6.28), va: rnd(-1.2, 1.2), f: rnd(0, 6.28), vf: rnd(1.2, 3), k: Math.floor(rnd(0, 4)), life: Infinity,
  });

  return {
    resize(w, h, ratio, count) {
      W = w; H = h; dpr = ratio;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      while (list.length < count) list.push(born(true));
      list.length = count;
    },
    burst(x, y, n = 16) {
      for (let i = 0; i < n && list.length < 90; i++) {
        const p = born(true), a = rnd(0, 6.28), v = rnd(80, 420);
        Object.assign(p, { x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120, life: rnd(2.5, 4.5) });
        list.push(p);
      }
    },
    // dt in seconds; scroll in px since the last frame; ptr {x, y, vx, vy} in CSS px
    step(dt, scroll, ptr) {
      t += dt;
      for (let i = list.length - 1; i >= 0; i--) {
        const p = list[i];
        const gust = Math.sin(t * .5 + p.y * .004) * 22 + Math.sin(t * 1.3 + p.x * .006) * 12;
        const tx = (-46 + gust) * p.z, ty = (34 + Math.cos(p.f) * 14) * p.z;
        p.vx += (tx - p.vx) * Math.min(1, dt * 1.6);
        p.vy += (ty - p.vy) * Math.min(1, dt * 1.6);
        if (ptr) {
          const dx = p.x - ptr.x, dy = p.y - ptr.y, d2 = dx * dx + dy * dy, r = 150;
          if (d2 < r * r) {
            const k = 1 - Math.sqrt(d2) / r;
            p.vx += ptr.vx * k * .16;
            p.vy += ptr.vy * k * .16;
            p.va += (ptr.vx - ptr.vy) * k * .0015;
          }
        }
        p.va += (Math.sign(p.va || 1) * .8 - p.va) * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt - scroll * (.25 + p.z * .6);
        p.a += p.va * dt;
        p.f += p.vf * dt;
        p.life -= dt;
        if (p.life <= 0) { list.splice(i, 1); continue; }
        if (p.x < -40) { p.x = W + 30; p.y = rnd(-.1, .9) * H; }
        // wrap by a full height, so a long scroll never lines them up in a row
        if (p.y > H + 40) { p.y -= H + 160; p.x = rnd(.1, 1.25) * W; }
        if (p.y < -120) { p.y += H + 160; p.x = rnd(0, 1.2) * W; }
      }
    },
    draw() {
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.clearRect(0, 0, canvas.width, canvas.height);
      for (const p of list) {
        const s = p.z * .62 * dpr, flip = Math.cos(p.f), ca = Math.cos(p.a), sa = Math.sin(p.a);
        const fx = Math.sign(flip || 1) * Math.max(.18, Math.abs(flip));
        c.setTransform(ca * s * fx, sa * s * fx, -sa * s, ca * s, p.x * dpr, p.y * dpr);
        c.globalAlpha = Math.min(1, (p.life === Infinity ? 1 : p.life)) * (.45 + p.z * .5);
        c.drawImage(sprites[p.k], -S / 2, -S / 2);
      }
      c.globalAlpha = 1;
    },
  };
}
