// Eight arguments that branch. Before you answer, those who will object are waiting in the dark. Your answer brings one of them forward;
// they speak, you talk back, and what you say decides where it ends. Nothing here is thrown or drawn: the road is made of what the visitor thinks.
import { button, pane } from './glass.js';
import { EN } from './lines.js';
export { EN };

/* question: who comes when you give this answer. Every objection has two replies, a and b */
export const TREES = {
  nil: { a: 'leibniz', b: 'bergson' }, free: { a: 'schopenhauer', b: 'strawson' }, ship: { a: 'hobbes', b: 'eubulides' }, god: { a: 'nietzsche', b: 'socrates', c: 'plato' },
  again: { a: 'demon', b: 'demon' }, mean: { a: 'pyrrho', b: 'camus' }, cause: { a: 'hume', b: 'reid' }, self: { a: 'libet', b: 'descartes' },
};
export const ENDS = Object.values(TREES).reduce((n, s) => n + Object.keys(s).length * 2, 0);

/* answers that cannot both be kept, noticed at the end of the page */
const has = (m, k, p) => (m[k] || '').startsWith(p);
const CLASH = [
  ['clash.stop', (m) => has(m, 'free', 'a') && has(m, 'self', 'b')], ['clash.made', (m) => has(m, 'free', 'b') && has(m, 'mean', 'a')],
  ['clash.ship', (m) => has(m, 'ship', 'b') && has(m, 'again', 'a')], ['clash.blow', (m) => has(m, 'god', 'c') && has(m, 'cause', 'a')],
  ['clash.last', (m) => has(m, 'nil', 'aa') && has(m, 'cause', 'b')], ['clash.tank', (m) => m.machine === 'a' && has(m, 'again', 'b')],
  ['clash.blame', (m) => has(m, 'free', 'ba') && m.prison === 'b'],
];
export const clashes = (m) => CLASH.filter(([, f]) => f(m)).map(([k]) => k);

/* how far down to the bone they go, where the question is about dying, lasting, or being anyone at all */
const BONE = { nil: .42, ship: .40, again: .70, mean: .56, self: .60 };
const VOWEL = /[aeiouyà-ỹ]/i, WIDE = /[aáàảãạăắằẳẵặâấầẩẫậoóòỏõọôốồổỗộ]/i, calm = (x) => x * x * (3 - 2 * x);

/* one argument on the page */
export function talk(root, { t, mine, keep, isStill, onStep }) {
  const k = root.dataset.tree, cast = TREES[k], sides = Object.keys(cast), ids = [...new Set(Object.values(cast))];
  const el = (tag, cls, text = '') => { const e = document.createElement(tag); if (cls) e.className = cls; e.textContent = text; return e; };
  const say = el('div', 'dlg'), who = el('div', 'who'), q = el('h3', 'q'), chat = el('div', 'chat'), log = el('div', 'log'), opts = el('div', 'opts'), count = el('p', 'count');
  who.setAttribute('role', 'img'); log.setAttribute('role', 'log'); chat.append(log); say.append(q, chat, opts, count); say.dataset.calm = '.86'; root.replaceChildren(who, say); pane(chat, 20);
  let thread = false, quiet = 0, at = mine[k] || '', on = false, line = null, mouth = 0, wink = 2 + Math.random() * 3, clock = 0, back = 0;
  const come = Object.fromEntries(ids.map((id) => [id, 0]));

  const btn = (label, f, cls) => { const b = el('button', cls, label); b.type = 'button'; b.onclick = f; button(b); return b; };
  const me = (p) => el('p', 'me', t(`${k}.${p}`));
  function bubble(text, live) {
    const p = el('p', 'they'); if (!live) { p.textContent = text; return p; }
    const whole = el('span', 'hear', text), seen = el('span'), rest = el('span', 'unsaid', text); seen.setAttribute('aria-hidden', 'true'); rest.setAttribute('aria-hidden', 'true'); p.append(whole, seen, rest);
    line.parts.push({ text, seen, rest, p }); if (line.parts.length > 1) p.hidden = true; return p;
  }
  /* live: spoken now, letter by letter. Otherwise it has been said already */
  function show(live = false) {
    line = live && at && !isStill() ? { parts: [], i: 0, n: 0, wait: .55 } : null;
    q.textContent = t(`${k}.q`); root.classList.toggle('on', !!at); root.dataset.at = at; chat.hidden = !at; who.setAttribute('aria-label', at ? t(`who.${cast[at[0]]}`) : [...new Set(ids.map((id) => t(`who.${id}`)))].join(', '));
    const out = [], a = at[0]; let b;
    if (!at) b = sides.map((s) => btn(t(`${k}.${s}`), () => go(s)));
    else {
      out.push(el('p', 'name', t(`who.${cast[a]}`)), me(a), bubble(t(`${k}.${a}.o`), !!line && at.length === 1));
      if (at.length === 1) b = ['a', 'b'].map((s) => btn(t(`${k}.${a + s}`), () => go(a + s)));
      else { const [end, price] = t(`${k}.${at}.e`).split('|'); out.push(me(at), bubble(end, !!line), bubble(price, !!line)); if (thread) { const g = t(`gist.${k}`).split('|'); out.push(...g.map((x) => el('p', 'they gist', x))); } b = [btn(t('talk.back'), () => go(a))]; if (!thread) b.unshift(btn(t('gist.talk'), () => { finish(); thread = true; show(); log.querySelector('.gist').scrollIntoView({ block: 'center', behavior: isStill() ? 'instant' : 'smooth' }); (opts.querySelector('button') || root).focus({ preventScroll: true }); }, 'lead')); }
      b.push(btn(t('talk.top'), () => go(''), 'dim'));
    }
    log.replaceChildren(...out); opts.replaceChildren(...b); opts.classList.toggle('hold', !!line);
    const n = ((mine.seen || {})[k] || '').split(' ').filter(Boolean).length; count.textContent = n ? t('talk.seen').replace('{n}', n).replace('{m}', sides.length * 2) : '';
  }
  function go(p) {
    thread = false; at = p; if (p) mine[k] = p; else delete mine[k];
    if (p.length === 2) { const s = ((mine.seen ||= {})[k] || '').split(' '); if (!s.includes(p)) mine.seen[k] = [...s, p].filter(Boolean).join(' '); }
    keep(); show(true); onStep(k, p); (opts.querySelector('button') || root).focus({ preventScroll: true });
  }
  const finish = () => { if (!line) return; for (const x of line.parts) { x.p.hidden = false; x.seen.textContent = x.text; x.rest.textContent = ''; } line = null; opts.classList.remove('hold'); };
  chat.onclick = finish;

  /* speech: vowels open the mouth, commas and full stops close it for as long as a breath */
  function speak(dt) {
    let want = 0; if (!line) return want; line.wait -= dt; const x = line.parts[line.i]; if (!x) { finish(); return want; }
    x.p.hidden = false; if (line.wait > 0) return want; line.n += dt * 46; let n = Math.min(x.text.length, Math.floor(line.n)), was = x.seen.textContent.length;
    for (let i = was; i < n; i++) if (/[.,:;?!]/.test(x.text[i]) && /\s/.test(x.text[i + 1] || ' ')) { n = i + 1; line.n = n; line.wait = /[.?!]/.test(x.text[i]) ? .42 : .2; break; }
    if (n !== was) { x.seen.textContent = x.text.slice(0, n); x.rest.textContent = x.text.slice(n); }
    const c = x.text[n - 1] || ''; want = WIDE.test(c) ? 1 : VOWEL.test(c) ? .55 : /\s/.test(c) ? .1 : .28; if (n >= x.text.length) { line.i++; line.n = 0; line.wait = .6; } return want;
  }
  /* where everyone stands this frame; the renderer draws them, or nobody */
  function step(dt, W, H, mx, my) {
    clock += dt; const still = isStill(), open = speak(dt); mouth += (open - mouth) * (1 - Math.exp(-dt * 22)); wink -= dt; if (wink < -.16) wink = 1.6 + Math.random() * 4.2; const blink = wink < 0 && !still ? Math.sin(-wink / .16 * Math.PI) : 0;
    quiet = at.length === 2 && !line ? Math.min(1, quiet + dt * .16) : Math.max(0, quiet - dt * .9); const r = who.getBoundingClientRect(), here = at ? cast[at[0]] : null, out = [], many = ids.length, near = Math.max(0, Math.min(1, 1.35 - Math.abs((r.top + r.height / 2) / H - .5) * 1.6));
    back += ((here ? 1 : 0) - back) * (still ? 1 : 1 - Math.exp(-dt * 2.2)); const b = calm(back);
    ids.forEach((id, i) => {
      const to = here === id ? 1 : here ? 0 : .9; come[id] += (to - come[id]) * (still ? 1 : 1 - Math.exp(-dt * (to > come[id] ? 1.5 : 2.6))); if (come[id] < .01) return;
      const side = (i - (many - 1) / 2) * (many > 1 ? 1 : 0), mine_ = here === id ? 1 : 0, full = Math.min(r.height, r.width * 1.42) / H, small = full * (many > 2 ? .56 : many > 1 ? .66 : .86), h = small + (full - small) * b * mine_;
      const x = (r.left + r.width * (.5 + side * (many > 2 ? .33 : .46) * (1 - b * mine_))) / W, y = 1 - (r.top + r.height * (.5 + (i % 2 ? .05 : -.03) * (1 - b))) / H;
      out.push({ id, x, y, h, here: come[id], say: mine_ * mouth, blink: mine_ ? blink : 0, turn: [mx * .30 - side * .24 * (1 - b * mine_) + .05 * Math.sin(clock * .5 + i), -my * .10 + .025 * Math.sin(clock * .8 + i * 2)], gain: (.42 + .58 * b * mine_) * near, seed: i * 7,
        // whoever has said the last thing they had to say. They have all been dead for a long time
        bone: mine_ * (BONE[k] || 0) * (still ? .8 : calm(quiet) * (1 + .09 * Math.sin(clock * .5))) });
    });
    return out;
  }
  show();
  return { root, k, ids, step, retext: () => show(), sync() { if ((mine[k] || '') !== at) { at = mine[k] || ''; show(); } }, get on() { return on; }, play() { on = true; }, stop() { on = false; finish(); } };
}
