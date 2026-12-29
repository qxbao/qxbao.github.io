// What people say stands on a pane of cut glass in the world: the renderer bends the picture behind it (see PANES in gl/post.js).
// Here is only where each piece is, whether a hand is on it, and whether it has been chosen. Without the renderer the stylesheet draws a plainer one.
export const MOST = 14;
const near = new Set(), state = new WeakMap();
const watch = new IntersectionObserver((es) => es.forEach((e) => near[e.isIntersecting ? 'add' : 'delete'](e.target)), { rootMargin: '80px' });

/* bevel: how wide the cut edge is, in pixels. A wide one also darkens what lies behind, for longer reading */
export function pane(el, bevel = 7) {
  el.classList.add('pane'); const s = { h: 0, c: 0, o: 0, bevel, over: false }; state.set(el, s);
  el.addEventListener('pointerenter', () => { s.over = true; }); el.addEventListener('pointerleave', () => { s.over = false; }); watch.observe(el); return el;
}
/* a button: its words move into a span of their own, which carries the thread or the plate (see .lt in the stylesheet) */
export function button(b) {
  const s = document.createElement('span'); s.className = 'tx'; s.append(...b.childNodes); if (b.dataset.t) { s.dataset.t = b.dataset.t; delete b.dataset.t; }
  b.classList.add('lt'); b.append(s); return s;
}
export const words = (b) => b.querySelector('.tx') || b;

const at = new Float32Array(MOST * 4), how = new Float32Array(MOST * 4);
export function panes(w, h, dt) {
  let n = 0; how.fill(0); const k = dt ? 1 - Math.exp(-dt * 9) : 1;
  for (const el of near) {
    if (!el.isConnected) { near.delete(el); continue; }
    if (n >= MOST) break;
    const r = el.getBoundingClientRect(); if (r.bottom < -30 || r.top > h + 30 || !r.width || el.closest('dialog')) continue;
    const s = state.get(el), on = el.getAttribute('aria-pressed') === 'true' ? 1 : 0;
    s.h += ((s.over || el.matches(':focus-visible') ? 1 : 0) - s.h) * k; s.c += (on - s.c) * k; s.o += ((el.disabled ? .3 : el.checkVisibility && !el.checkVisibility({ opacityProperty: true, visibilityProperty: true }) ? 0 : 1) - s.o) * k;
    at.set([r.left / w, 1 - r.bottom / h, r.right / w, 1 - r.top / h], n * 4); how.set([s.h, s.c, s.bevel, s.o], n * 4); n++;
  }
  return { at, how };
}
