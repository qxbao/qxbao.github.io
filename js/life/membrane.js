// Whoever speaks down here speaks from inside a cell, so what holds the words is what holds a cell: two rows of round heads with their tails between them,
// drawn along an outline that never quite keeps still.
const NS = 'http://www.w3.org/2000/svg';
function outline(w, h, t, seed, inset) { // round a box with round ends, pushed in and out a little
  const x0 = inset, y0 = inset, W = w - 2 * inset, H = h - 2 * inset, r = Math.min(H / 2, 50 - inset * .5), a = W - 2 * r, b = H - 2 * r, q = Math.PI * r / 2, L = 2 * (a + b) + 4 * q, n = Math.max(24, Math.round((2 * (w + h)) / 17)), p = [];
  for (let i = 0; i < n; i++) {
    let s = i / n * L, x, y, nx, ny; const arc = (cx, cy, from) => { const k = from + s / r; nx = Math.cos(k); ny = Math.sin(k); x = cx + nx * r; y = cy + ny * r; };
    if (s < a) { x = x0 + r + s; y = y0; nx = 0; ny = -1; }
    else if ((s -= a) < q) arc(x0 + W - r, y0 + r, -Math.PI / 2);
    else if ((s -= q) < b) { x = x0 + W; y = y0 + r + s; nx = 1; ny = 0; }
    else if ((s -= b) < q) arc(x0 + W - r, y0 + H - r, 0);
    else if ((s -= q) < a) { x = x0 + W - r - s; y = y0 + H; nx = 0; ny = 1; }
    else if ((s -= a) < q) arc(x0 + r, y0 + H - r, Math.PI / 2);
    else if ((s -= q) < b) { x = x0; y = y0 + H - r - s; nx = -1; ny = 0; }
    else { s -= b; arc(x0 + r, y0 + r, Math.PI); }
    const k = i / n * Math.PI * 2, o = 3.4 * Math.sin(k * 3 + t * .55 + seed) + 2.6 * Math.sin(k * 5 - t * .42 + seed * 2.3) + 1.5 * Math.sin(k * 9 + t * .8 + seed); p.push([x + nx * o, y + ny * o]);
  }
  const m = (i) => { const c = p[i % n], d = p[(i + 1) % n]; return `${((c[0] + d[0]) / 2).toFixed(1)} ${((c[1] + d[1]) / 2).toFixed(1)}`; };
  let d = `M${m(n - 1)}`; for (let i = 0; i < n; i++) d += `Q${p[i][0].toFixed(1)} ${p[i][1].toFixed(1)} ${m(i)}`; return d + 'Z';
}
export function membrane(el, seed = 0) {
  const back = document.createElement('i'), svg = document.createElementNS(NS, 'svg'), part = (c) => { const e = document.createElementNS(NS, 'path'); e.setAttribute('class', c); svg.append(e); return e; };
  back.className = 'inside'; back.ariaHidden = 'true'; svg.setAttribute('class', 'wall'); svg.setAttribute('aria-hidden', 'true'); const tails = part('tails'), outer = part('heads'), inner = part('heads in'); el.prepend(back, svg);
  let w = 0, h = 0, was = -1; const draw = (t) => { if (!w) return; const o = outline(w, h, t, seed, 0); back.style.clipPath = `path("${o}")`; outer.setAttribute('d', o); inner.setAttribute('d', outline(w, h, t, seed, 8.5)); tails.setAttribute('d', outline(w, h, t, seed, 4.2)); };
  new ResizeObserver(() => { w = el.offsetWidth; h = el.offsetHeight; draw(Math.max(was, 0)); }).observe(el);
  return (t) => { if (t - was > .045 || t < was) { was = t; draw(t); } };
}
