// A mouse wheel moves the page in jumps. This turns the jumps into one continuous glide: a spring
// without bounce, so speed as well as position stays unbroken when the next notch arrives.
// Touchpads, touch screens, keys and the scrollbar already move smoothly, so they stay native.
const PULL = 13;

export function glide(off, ask) {
  const root = document.documentElement;
  let at = 0, goal = 0, speed = 0, last = 0, on = false;
  const stop = () => { on = false; };
  function step(now) {
    if (!on) return;
    // someone else moved the page (a key, a link, the scrollbar): let go
    if (Math.abs(scrollY - at) > 3) return stop();
    const dt = Math.min(.05, Math.max(0, now - last) / 1000), gap = at - goal;
    const c = speed + PULL * gap, e = Math.exp(-PULL * dt);
    last = now;
    at = goal + (gap + c * dt) * e;
    speed = (speed - PULL * c * dt) * e;
    const there = Math.abs(goal - at) < .4 && Math.abs(speed) < 12;
    if (there) at = goal;
    scrollTo({ top: at, behavior: 'instant' });
    if (there) return stop();
    ask(step);
  }
  const notched = (e) => {
    const n = Math.abs(e.wheelDeltaY || 0);
    return n >= 120 && n % 120 === 0 && !e.deltaX;
  };
  let held = null;
  function wheel(e) {
    // a touchpad: stop holding its scroll up at all, and only listen for a mouse coming back
    if (!notched(e)) { stop(); hold(false); return; }
    if (!held) { hold(true); return; }
    if (off() || !e.cancelable || e.ctrlKey || e.shiftKey || e.altKey || e.defaultPrevented) return stop();
    e.preventDefault();
    if (!on) { on = true; at = goal = scrollY; speed = 0; last = performance.now(); ask(step); }
    const by = e.deltaMode === 1 ? e.deltaY * 34 : e.deltaY;
    goal = Math.min(root.scrollHeight - innerHeight, Math.max(0, goal + by));
  }
  function hold(tight) {
    if (tight === held) return;
    held = tight;
    removeEventListener('wheel', wheel);
    addEventListener('wheel', wheel, { passive: !tight });
  }
  hold(true);
  return stop;
}
