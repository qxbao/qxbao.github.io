// For machines that cannot draw the worlds: the same worlds filmed beforehand (img/v/life-*.webm, and after-* for the page after this one), wound forwards and back by the scroll.
export function createReel(before, wake, ok, page = 'life') {
  const box = document.createElement('div'), reels = new Map(); box.className = 'film'; box.setAttribute('aria-hidden', 'true'); before.after(box);
  const reel = (id) => {
    const tall = innerHeight > innerWidth * 1.05 ? '-tall' : '', key = id + tall; if (reels.has(key)) return reels.get(key);
    const v = document.createElement('video'), r = { v, ready: false }; v.muted = v.playsInline = true; v.preload = 'auto'; v.tabIndex = -1; v.style.opacity = 0; box.append(v); reels.set(key, r);
    // the whole film first: winding back and forth over a network is slow
    fetch(new URL(`../../img/v/${page}-${key}.webm`, import.meta.url)).then((x) => (x.ok ? x.blob() : Promise.reject(new Error(key)))).then((b) => { v.src = URL.createObjectURL(b); v.onloadeddata = () => { r.ready = true; ok(); wake(); }; }).catch((e) => { console.warn(e); r.gone = true; });
    return r;
  };
  return { load: reel, get busy() { return [...reels.values()].some((r) => r.v.seeking); },
    draw(a, pa, b, pb, x, t, still) {
      const show = new Map([[reel(a), [pa, 1]]]); if (b) show.set(reel(b), [pb, x]);
      for (const r of reels.values()) { const s = show.get(r); if (!s) { if (r.v.style.opacity !== '0') r.v.style.opacity = 0; continue; } const o = r.ready ? s[1] : 0; r.v.style.opacity = o.toFixed(3); r.v.style.zIndex = b && r === reel(b) ? 1 : 0; r.v.style.transform = `scale(${(b ? (r === reel(b) ? 1.10 - .10 * x : 1 + .22 * x * x) : 1).toFixed(4)})`;
        if (!r.ready || r.v.seeking) continue; const d = r.v.duration - .08, to = Math.min(d, Math.max(0, s[0] * d + (still ? 0 : .22 * Math.sin(t * .55)))); if (Math.abs(to - r.v.currentTime) > .035) r.v.currentTime = to; } } };
}
