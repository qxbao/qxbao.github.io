// bint's shadow clones: one samurai splits into a planner, a builder and a reviewer, and becomes one again when the task is done.
const INK = { 'Claude Code': '#e8703f', Codex: '#12a886', Antigravity: '#4a7dff', omp: '#d9a02b' };
const make = (cls, html = '') => { const e = document.createElement('div'); e.className = cls; e.innerHTML = html; return e; };
const figure = (pose) => make(`shade p${pose}`, '<i></i><i></i>');

export function clones(root, isStill) {
  const st = [...root.querySelectorAll('.stations li')], ticket = root.querySelector('.ticket'), log = root.querySelector('.log');
  const spots = st.map((li, k) => {
    const spot = make('spot'), work = make('work', '<i></i>'.repeat(k ? 4 : 3));
    spot.setAttribute('aria-hidden', 'true');
    work.setAttribute('aria-hidden', 'true');
    [...work.children].forEach((e, n) => e.style.setProperty('--k', n));
    spot.append(figure(k + 1));
    li.prepend(spot);
    li.append(work);
    return spot;
  });
  const shades = spots.map((s) => s.firstChild), leader = figure(0);
  leader.classList.add('leader');
  spots[1].append(leader);
  const board = make('board'), seal = make('hanko', '済');
  seal.setAttribute('aria-hidden', 'true');
  log.before(board);
  board.append(log, seal);

  const paint = (k, name) => st[k].style.setProperty('--a', INK[name]);
  function puff(k, late = 0) {
    if (isStill()) return;
    const box = spots[k], w = box.offsetWidth;
    for (let n = 0; n < 14; n++) {
      const b = make('puff'), a = n * 2.4, far = Math.sqrt(n / 14), r = w * .36 * far, d = w * (.46 - .2 * far);
      Object.assign(b.style, { width: `${d}px`, height: `${d}px`, margin: `${-d / 2}px` });
      box.append(b);
      const at = (q, s) => `translate(${Math.cos(a) * r * q}px,${Math.sin(a) * r * q * 1.25 - (q - .5) * 14}px) scale(${s})`;
      b.animate([{ transform: at(.3, .2) }, { transform: at(1, 1), offset: .3, easing: 'ease-in' }, { transform: at(1.55, 0) }],
        { duration: 480 + (n % 3) * 90, delay: late, easing: 'cubic-bezier(.1,.8,.3,1)', fill: 'both' }).onfinish = () => b.remove();
    }
  }
  const step = () => st[1].offsetLeft - st[0].offsetLeft;
  const slide = (out) => [0, 2].forEach((k) => {
    const from = { transform: `translateX(${(1 - k) * step()}px)`, opacity: 0 }, to = { transform: 'none', opacity: 1 };
    shades[k].animate(out ? [to, from] : [from, to], { duration: 420, easing: out ? 'cubic-bezier(.6,0,.9,.4)' : 'cubic-bezier(.1,.8,.2,1)', fill: out ? 'forwards' : 'none' });
  });
  const again = (li) => { li.classList.remove('on'); void li.offsetWidth; li.classList.add('on'); };
  const clear = () => {
    root.getAnimations({ subtree: true }).forEach((a) => { if (!(a instanceof CSSTransition)) a.cancel(); });
    root.querySelectorAll('.puff').forEach((p) => p.remove());
    root.classList.remove('solo', 'sealed');
    st.forEach((li) => li.classList.remove('on', 'flaw'));
  };

  const ACTS = [
    () => shades[0].animate([{ transform: 'none' }, { transform: 'translateY(-3%) rotate(1.5deg)' }, { transform: 'none' }], { duration: 700, iterations: 2, easing: 'ease-in-out' }),
    () => shades[1].animate([{ transform: 'none' }, { transform: 'rotate(-9deg) translateX(-4%)' }, { transform: 'rotate(5deg) translateX(5%)' }, { transform: 'none' }], { duration: 720, iterations: 2, easing: 'ease-in-out' }),
    () => shades[2].animate([{ transform: 'none' }, { transform: 'translateX(4%) rotate(2deg)' }, { transform: 'none' }], { duration: 800, easing: 'ease-in-out' }),
  ];
  return {
    paint,
    swap(k, name) { paint(k, name); if (!root.classList.contains('solo')) puff(k); },
    // hands together, alone
    gather() { clear(); root.classList.add('solo'); puff(1); leader.animate([{ transform: 'scale(.94)' }, { transform: 'none' }], { duration: 500, easing: 'ease-out' }); },
    split() { root.classList.remove('solo'); [1, 0, 2].forEach((k, n) => puff(k, n ? 150 : 0)); slide(false); },
    merge() { [0, 2].forEach((k) => puff(k)); slide(true); },
    act(s) {
      const li = st[s.at];
      if (!s.done) {
        li.classList.toggle('flaw', !!s.bad);
        again(li);
        if (isStill()) return;
        ACTS[s.at]();
        // the review hands the task back
        if (s.back) ticket.animate([{ transform: 'translateY(0) rotate(0deg)' }, { transform: 'translateY(-26px) rotate(-200deg)' }, { transform: 'translateY(0) rotate(-360deg)' }], { duration: 850, easing: 'cubic-bezier(.3,.6,.4,1)', composite: 'add' });
        return;
      }
      root.classList.add('sealed');
      if (isStill()) return;
      const hit = 260;
      shades[2].animate([{ transform: 'none' }, { transform: 'translateY(-9%) rotate(-7deg)', offset: .45, easing: 'ease-in' }, { transform: 'translateY(3%) rotate(6deg)', offset: .62 }, { transform: 'none' }], { duration: 560, easing: 'ease-out' });
      seal.animate([{ transform: 'rotate(-8deg) scale(2.6)', opacity: 0 }, { transform: 'rotate(-8deg) scale(.94)', opacity: 1, offset: .7 }, { transform: 'rotate(-8deg)', opacity: 1 }], { duration: 240, delay: hit - 90, easing: 'cubic-bezier(.6,0,1,.6)', fill: 'backwards' });
      board.animate([{ transform: 'none' }, { transform: 'translateY(5px)' }, { transform: 'translateY(-3px)' }, { transform: 'none' }], { duration: 220, delay: hit + 70 });
    },
    clear,
  };
}
