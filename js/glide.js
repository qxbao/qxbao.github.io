// A mouse wheel moves the page in jumps. This turns the jumps into one continuous glide.
// Touchpads, touch screens, keys and the scrollbar already move smoothly, so they stay native.
export function glide(off) {
  const root = document.documentElement;
  let at = 0, goal = 0, raf = 0, last = 0;
  const stop = () => { cancelAnimationFrame(raf); raf = 0; };
  function step(now) {
    // someone else moved the page (a key, a link, the scrollbar): let go
    if (Math.abs(scrollY - at) > 3) return stop();
    const dt = Math.min(.05, (now - last) / 1000);
    last = now;
    at += (goal - at) * (1 - Math.exp(-dt * 9));
    if (Math.abs(goal - at) < .4) at = goal;
    scrollTo({ top: at, behavior: 'instant' });
    if (at === goal) return stop();
    at = Math.abs(scrollY - at) < 1.5 ? at : scrollY;
    raf = requestAnimationFrame(step);
  }
  addEventListener('wheel', (e) => {
    const notch = Math.abs(e.wheelDeltaY || 0);
    if (off() || e.ctrlKey || e.shiftKey || e.altKey || e.defaultPrevented || e.deltaX || !(notch >= 120 && notch % 120 === 0)) { stop(); return; }
    e.preventDefault();
    if (!raf) { at = goal = scrollY; last = performance.now(); raf = requestAnimationFrame(step); }
    goal = Math.min(root.scrollHeight - innerHeight, Math.max(0, goal + (e.deltaMode === 1 ? e.deltaY * 34 : e.deltaY)));
  }, { passive: false });
  return stop;
}
