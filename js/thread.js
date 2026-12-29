// Every control on the page is a loop of light that has not quite closed. Choosing it closes it.
const NS = 'http://www.w3.org/2000/svg', TAU = Math.PI * 2;
let seed = 0;
function loop(w, h, f, grow) {
  const p = []; for (let i = 0; i < 48; i++) { const a = i / 48 * TAU, c = Math.cos(a), s = Math.sin(a), r = (Math.abs(c) ** 2.8 + Math.abs(s) ** 2.8) ** (-1 / 2.8) * (1 + .022 * Math.sin(a * 3 + f) + .018 * Math.sin(a * 5 - f * 2)); p.push([w / 2 + c * r * (w / 2 + grow), h / 2 + s * r * (h / 2 + grow * .4)]); }
  const mid = (a, b) => `${((a[0] + b[0]) / 2).toFixed(1)} ${((a[1] + b[1]) / 2).toFixed(1)}`;
  return `M${mid(p[47], p[0])}` + p.map((q, i) => `Q${q[0].toFixed(1)} ${q[1].toFixed(1)} ${mid(q, p[(i + 1) % 48])}`).join('') + 'Z';
}
const fit = new ResizeObserver((es) => es.forEach(({ target: b }) => { const w = b.offsetWidth, h = b.offsetHeight; if (!w) return; const g = b.querySelector('.th'), f = +g.dataset.f; g.setAttribute('viewBox', `0 0 ${w} ${h}`); const [a, c, d] = g.children; const one = loop(w, h, f, 0); a.setAttribute('d', one); c.setAttribute('d', one); d.setAttribute('d', loop(w, h, f + 2.4, 3)); }));

/* the words move into a span of their own, so that changing them never cuts the thread */
export function thread(b) {
  const s = document.createElement('span'); s.className = 'tx'; s.append(...b.childNodes); if (b.dataset.t) { s.dataset.t = b.dataset.t; delete b.dataset.t; }
  const g = document.createElementNS(NS, 'svg'); g.setAttribute('class', 'th'); g.setAttribute('aria-hidden', 'true'); g.dataset.f = (seed += 1.7).toFixed(1); g.style.setProperty('--f', `${(-seed * 3.1) % 14}s`);
  for (const k of ['halo', 'a', 'b']) { const p = document.createElementNS(NS, 'path'); p.setAttribute('class', k); p.setAttribute('pathLength', '1'); g.append(p); }
  b.classList.add('lt'); b.append(s, g); fit.observe(b); return s;
}
export const words = (b) => b.querySelector('.tx') || b;
