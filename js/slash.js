// bgraph's cut: one stroke goes down the whole column of tests. The ones a change can't reach fall apart, the rest stay.
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

export function slash(stage, col, isStill) {
  const who = document.createElement('div'), line = document.createElement('i');
  who.className = 'slasher';
  who.setAttribute('aria-hidden', 'true');
  who.innerHTML = '<img src="img/slash-1.webp" width="760" height="732" alt="" loading="lazy" decoding="async"><img src="img/slash-2.webp" width="760" height="732" alt="" loading="lazy" decoding="async">';
  line.className = 'stroke';
  stage.append(line, who);
  let turn = 0, bits = [], down = [];

  function reset() {
    turn++;
    bits.forEach((b) => b.remove());
    bits = [];
    down.forEach((n) => { n.classList.remove('cut'); if (!isStill()) n.animate([{ opacity: 0 }, { opacity: 1 }], 300); });
    down = [];
    for (const e of [who, line]) e.getAnimations().forEach((a) => a.cancel());
    who.classList.remove('calm');
  }

  // where the stroke crosses a given height of the column, from top right to bottom left
  const cross = (y, h, w) => w * (.86 - .72 * (y / h));

  function fall(nodes) {
    const w = col.offsetWidth, h = col.offsetHeight;
    nodes.forEach((n, k) => {
      const top = n.offsetTop, nh = n.offsetHeight, a = cross(top, h, w) - n.offsetLeft, b = cross(top + nh, h, w) - n.offsetLeft;
      for (const side of [-1, 1]) {
        const p = n.cloneNode(true);
        p.setAttribute('aria-hidden', 'true');
        p.classList.add('bit');
        Object.assign(p.style, { left: `${n.offsetLeft}px`, top: `${top}px`, width: `${n.offsetWidth}px`, height: `${nh}px`,
          clipPath: side < 0 ? `polygon(0 0,${a}px 0,${b}px 100%,0 100%)` : `polygon(${a}px 0,100% 0,100% 100%,${b}px 100%)` });
        col.append(p);
        bits.push(p);
        const far = 190 + (k * 53) % 90, spin = side * (16 + (k * 37) % 30);
        p.animate([
          { transform: 'none', opacity: 1, easing: 'ease-out' },
          { transform: `translate(${side * 5}px,${side * 2}px) rotate(${side * 2}deg)`, opacity: 1, offset: .2, easing: 'cubic-bezier(.5,0,.85,.55)' },
          { opacity: 1, offset: .7 },
          { transform: `translate(${side * 26}px,${far}px) rotate(${spin}deg)`, opacity: 0 },
        ], { duration: 900, delay: k * 28, fill: 'both' }).onfinish = () => p.remove();
      }
      n.classList.add('cut');
    });
    down = nodes;
  }

  async function go(nodes, done) {
    if (!nodes.length) return;
    if (isStill()) { nodes.forEach((n) => n.classList.add('cut')); down = nodes; done(); return; }
    const me = ++turn, live = () => me === turn;
    const w = col.offsetWidth, h = col.offsetHeight, x0 = cross(0, h, w), x1 = cross(h, h, w);
    Object.assign(line.style, { left: `${col.offsetLeft + x0}px`, top: `${col.offsetTop}px`, width: `${Math.hypot(x1 - x0, h) + 24}px`, rotate: `${Math.atan2(h, x1 - x0)}rad` });
    const run = stage.offsetWidth * .62;
    who.animate([
      { transform: `translateX(${run}px) skewX(-14deg)`, opacity: 0 },
      { opacity: 1, offset: .25 },
      { transform: 'translateX(0) skewX(-5deg)', opacity: 1, offset: .8 },
      { transform: 'none', opacity: 1 },
    ], { duration: 340, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'forwards' });
    line.animate([
      { transform: 'scaleX(0)', opacity: 1 }, { transform: 'scaleX(1)', opacity: 1, offset: .16 },
      { transform: 'scaleX(1) scaleY(.35)', opacity: .8, offset: .5 }, { transform: 'scaleX(1) scaleY(.2)', opacity: 0 },
    ], { duration: 1100, delay: 90, easing: 'ease-out', fill: 'backwards' });
    await wait(720); if (!live()) return;
    who.classList.add('calm');            // the blade goes home, and only then does everything come apart
    await wait(330); if (!live()) return;
    fall(nodes);
    done();
    await wait(900); if (!live()) return;
    who.animate([{ transform: 'none', opacity: 1 }, { transform: 'translateX(-24px)', opacity: 0 }], { duration: 420, easing: 'ease-in', fill: 'forwards' });
  }
  return { go, reset };
}
