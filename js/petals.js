// Petals carried by one shared wind. Scrolling lifts them, the pointer stirs them, a click throws a handful.
// All of them go to the GPU in a single draw call; a plain 2D canvas is the fallback.
const SHADES = [['#ff5fb8', '#d92f92'], ['#a14bff', '#7426d1'], ['#ff8fd0', '#ff3cac'], ['#c79bff', '#8b35e6']];
const S = 64, U = 48;   // sprite size in the sheet, and the size petals are measured in

function sheet(makeCanvas) {
  const s = makeCanvas(S * 4, S), x = s.getContext('2d');
  SHADES.forEach((pair, n) => pair.forEach((fill, k) => {
    const side = k ? 1 : -1;
    x.setTransform(S / U, 0, 0, S / U, S * (n + .5), S / 2);
    x.beginPath();
    x.moveTo(0, -20);
    x.bezierCurveTo(side * 15, -14, side * 15, 8, side * 2, 20);
    x.lineTo(0, 15);
    x.closePath();
    x.fillStyle = fill;
    x.fill();
  }));
  return s;
}

const MAX = 90, VERT = `attribute vec4 a;attribute float o;varying vec2 v;varying float w;void main(){v=a.zw;w=o;gl_Position=vec4(a.xy,0.,1.);}`;
const FRAG = `precision mediump float;uniform sampler2D t;varying vec2 v;varying float w;void main(){gl_FragColor=texture2D(t,v)*w;}`;

function gpu(canvas, sprites) {
  const gl = canvas.getContext('webgl', { antialias: false, depth: false, stencil: false });
  if (!gl) return null;
  const data = new Float32Array(MAX * 6 * 5);
  let lost = false;
  const build = () => {
    const p = gl.createProgram();
    for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(p, s); }
    gl.bindAttribLocation(p, 0, 'a');
    gl.bindAttribLocation(p, 1, 'o');
    gl.linkProgram(p);
    gl.useProgram(p);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, data.byteLength, gl.DYNAMIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 20, 0);
    gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 1, gl.FLOAT, false, 20, 16);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, sprites);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  };
  build();
  canvas.addEventListener?.('webglcontextlost', (e) => { e.preventDefault(); lost = true; });
  canvas.addEventListener?.('webglcontextrestored', () => { build(); lost = false; });
  const CORNERS = [[-1, -1], [1, -1], [-1, 1], [-1, 1], [1, -1], [1, 1]];
  return (list, W, H, pose) => {
    if (lost) return;
    let n = 0;
    for (const p of list) {
      const [a, b, c, d, alpha] = pose(p);
      for (const [x, y] of CORNERS) {
        data[n++] = (p.x + (a * x + c * y) * U / 2) / W * 2 - 1;
        data[n++] = 1 - (p.y + (b * x + d * y) * U / 2) / H * 2;
        data[n++] = (p.k + (x + 1) / 2) / 4;
        data[n++] = (y + 1) / 2;
        data[n++] = alpha;
      }
    }
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, data.subarray(0, n));
    gl.drawArrays(gl.TRIANGLES, 0, n / 5);
  };
}

function plain(canvas, sprites) {
  const c = canvas.getContext('2d');
  return (list, W, H, pose) => {
    const k = canvas.width / W;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, canvas.width, canvas.height);
    for (const p of list) {
      const [a, b, cc, d, alpha] = pose(p);
      c.setTransform(a * k, b * k, cc * k, d * k, p.x * k, p.y * k);
      c.globalAlpha = alpha;
      c.drawImage(sprites, p.k * S, 0, S, S, -U / 2, -U / 2, U, U);
    }
    c.globalAlpha = 1;
  };
}

// how a petal lies right now: a 2x2 turn-and-flip, and its opacity
function pose(p) {
  const s = p.z * .62, flip = Math.cos(p.f), ca = Math.cos(p.a), sa = Math.sin(p.a);
  const fx = Math.sign(flip || 1) * Math.max(.18, Math.abs(flip));
  return [ca * s * fx, sa * s * fx, -sa * s, ca * s, Math.min(1, p.life) * (.45 + p.z * .5)];
}

export function createPetals(canvas, makeCanvas) {
  const sprites = sheet(makeCanvas), paint = gpu(canvas, sprites) || plain(canvas, sprites);

  let W = 0, H = 0, list = [], t = 0;
  const rnd = (a, b) => a + Math.random() * (b - a);
  const born = (anywhere) => ({
    x: anywhere ? rnd(-.1, 1.2) * W : W * rnd(.35, 1.25), y: anywhere ? rnd(-.1, 1) * H : rnd(-90, -20),
    z: rnd(.35, 1), vx: 0, vy: 0, a: rnd(0, 6.28), va: rnd(-1.2, 1.2), f: rnd(0, 6.28), vf: rnd(1.2, 3), k: Math.floor(rnd(0, 4)), life: Infinity,
  });

  return {
    resize(w, h, ratio, count) {
      W = w; H = h;
      canvas.width = Math.round(w * ratio);
      canvas.height = Math.round(h * ratio);
      while (list.length < count) list.push(born(true));
      list.length = count;
    },
    burst(x, y, n = 16) {
      for (let i = 0; i < n && list.length < MAX; i++) {
        const p = born(true), a = rnd(0, 6.28), v = rnd(80, 420);
        Object.assign(p, { x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120, life: rnd(2.5, 4.5) });
        list.push(p);
      }
    },
    // dt in seconds; scroll in px since the last frame; ptr {x, y, vx, vy} in CSS px
    step(dt, scroll, ptr) {
      t += dt;
      // time runs backwards: each petal goes back the way it came
      if (dt < 0) {
        for (const p of list) {
          p.x += p.vx * dt; p.y += p.vy * dt - scroll * (.25 + p.z * .6); p.a += p.va * dt; p.f += p.vf * dt;
          if (p.x > W * 1.3) p.x = -30;
          if (p.y < -120) p.y += H + 160;
        }
        return;
      }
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
            p.vx += ptr.vx * k * dt * 9.6;
            p.vy += ptr.vy * k * dt * 9.6;
            p.va += (ptr.vx - ptr.vy) * k * dt * .09;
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
    draw() { paint(list, W, H, pose); },
  };
}
