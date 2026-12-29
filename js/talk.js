// Eight arguments that branch. An answer brings someone who objects to exactly that answer; what you say back decides where it ends,
// and every end has its price. Nothing here is thrown or drawn: the road is made of what the visitor thinks.
import { line, ring, glow, sheet } from './plays.js';
import { thread } from './thread.js';

/* question: its answers; every answer has two replies. Texts: free.a = an answer, free.a.w = who objects, free.a.o = the objection, free.ab = a reply, free.ab.e = "where it ends | its price" */
export const TREES = { nil: 'ab', free: 'ab', ship: 'ab', god: 'abc', again: 'ab', mean: 'ab', cause: 'ab', self: 'ab' };
export const ENDS = Object.values(TREES).reduce((n, s) => n + s.length * 2, 0);
const leaves = (k) => [...TREES[k]].flatMap((a) => [`${a}a`, `${a}b`]);

/* answers that cannot both be kept, noticed at the end of the page */
const has = (m, k, p) => (m[k] || '').startsWith(p);
const CLASH = [
  ['clash.stop', (m) => has(m, 'free', 'a') && has(m, 'self', 'b')], ['clash.made', (m) => has(m, 'free', 'b') && has(m, 'mean', 'a')],
  ['clash.ship', (m) => has(m, 'ship', 'b') && has(m, 'again', 'a')], ['clash.blow', (m) => has(m, 'god', 'c') && has(m, 'cause', 'a')],
  ['clash.last', (m) => has(m, 'nil', 'aa') && has(m, 'cause', 'b')], ['clash.tank', (m) => m.machine === 'a' && has(m, 'again', 'b')],
  ['clash.blame', (m) => has(m, 'free', 'ba') && m.prison === 'b'],
];
export const clashes = (m) => CLASH.filter(([, f]) => f(m)).map(([k]) => k);

export const EN = {
  'talk.price': 'The price', 'talk.back': 'Back to the fork', 'talk.top': 'Ask me again', 'talk.said': 'You said:', 'talk.seen': '{n} of {m} roads walked here',
  'nil.q': 'Would it have been simpler if there were nothing at all?', 'nil.a': 'Yes, nothing is the default', 'nil.b': 'No, something is normal',
  'nil.a.w': 'Leibniz', 'nil.a.o': 'He agrees: nothing is simpler and easier than something. So there must be a reason strong enough to break that simplicity. He called it God.',
  'nil.aa': 'So there is a last reason', 'nil.aa.e': 'You stop the chain by hand, at a link you trust.|You must explain why that last reason exists, or excuse it from the question everything else had to answer.',
  'nil.ab': 'Reasons need no last one', 'nil.ab.e': 'Russell took this road in 1948: the universe is just there, and that is all.|Every link is explained by the one before it. The chain itself is not.',
  'nil.b.w': 'Bergson', 'nil.b.o': '“Nothing” is a false idea, he says. To think of it you think of something and cross it out. Try it now: you are still there, watching the empty place.',
  'nil.ba': 'Then the question is empty', 'nil.ba.e': 'The question goes away. The astonishment doesn’t.|You switched off the fire alarm without looking for the fire.',
  'nil.bb': 'It is still strange to be here', 'nil.bb.e': 'Wittgenstein said almost the same: the mystical is not how the world is, but that it is.|You keep the wonder and give up on an answer.',

  'free.q': 'Could you have stopped scrolling before now?', 'free.a': 'Yes, any time', 'free.b': 'I never could',
  'free.a.w': 'Schopenhauer', 'free.a.o': 'You can do what you want. But can you want what you want? Had you wanted to stop, you would have stopped, and you never picked not wanting to.',
  'free.aa': 'I choose my wants too', 'free.aa.e': 'Then another you stands behind, choosing the want, and another behind that one.|Nietzsche compared it to pulling yourself out of a swamp by your own hair. You are holding the hair.',
  'free.ab': 'I didn’t pick it, but it’s mine', 'free.ab.e': 'Hume settled here: to be free is to do what you want with nobody holding you.|An addict is free in exactly this sense, unless you can say how you differ.',
  'free.b.w': 'P. F. Strawson', 'free.b.o': 'Then nobody deserves blame, not even the person who hurt you most. And nobody deserves praise, not even you for what you are proudest of. Try living one day like that. He doubted anyone could.',
  'free.ba': 'Fine, I blame no one', 'free.ba.e': 'Spinoza would nod: once you understand, the anger has nowhere to stand.|“Sorry” and “thank you” lose half their weight.',
  'free.bb': 'I’ll blame them anyway', 'free.bb.e': 'So you live by a belief you hold to be false.|You can never win this argument. You have company, though: probably most people, including some who wrote books against free will.',

  'ship.q': 'Is it still the same ship?', 'ship.a': 'The same', 'ship.b': 'Another one',
  'ship.a.w': 'Hobbes', 'ship.a.o': 'Someone kept every old plank and has now built them back together, exactly as they were. There are two ships in the harbour. Which one is the ship of Theseus?',
  'ship.aa': 'The one still sailing', 'ship.aa.e': 'So a ship is its going on, not its wood.|If your memories and habits went on somewhere else without a break, that copy could claim your name.',
  'ship.ab': 'The one of old planks', 'ship.ab.e': 'So a ship is its wood.|Most of what you were made of as a child has left you. Who is that in the old photograph?',
  'ship.b.w': 'Eubulides', 'ship.b.o': 'At which plank did it become another ship? The first is too early. The last is too late.',
  'ship.ba': 'At the very first', 'ship.ba.e': 'Strict, and consistent.|You cut your nails this morning, so someone else will go to bed tonight. Every promise and every debt expires.',
  'ship.bb': 'There is no line', 'ship.bb.e': 'The monk Nagasena told King Milinda this about a chariot: “chariot” is only a name for parts put together.|“I” is a name of the same kind.',

  'god.q': 'Which god was the statue?', 'god.a': 'The calm one', 'god.b': 'The drunk one', 'god.c': 'Both, all along',
  'god.a.w': 'Nietzsche', 'god.a.o': 'The Greeks built that calm god because they knew too well what was underneath. Order is the veil. You have just admired the veil.',
  'god.aa': 'A veil is fine if I can live', 'god.aa.e': 'He wrote that we have art so that we do not perish of the truth.|From now on you can’t be sure you still want to know it.',
  'god.ab': 'No, the order is real', 'god.ab.e': 'Plato stands beside you: the forms are real, and the chaos is where we see badly.|You must say where that order is when nobody is looking.',
  'god.b.w': 'The sober side', 'god.b.o': 'To say “all is chaos” you had to use grammar. Someone truly drunk doesn’t answer questions.',
  'god.ba': 'Words are only a raft', 'god.ba.e': 'Then you can’t persuade anyone any more, only sing. Nietzsche regretted that his first book had spoken instead of singing.|Nobody can prove you right, you included.',
  'god.bb': 'Then I take it back', 'god.bb.e': 'You can only take it back if one answer is better than another.|You have just admitted there is a truth, and now you can lose to it.',
  'god.c.w': 'Plato', 'god.c.o': 'If everything depends on where you stand, then so does the sentence “everything depends on where you stand”.',
  'god.ca': 'Yes, and I accept that', 'god.ca.e': 'Whoever tells you that you’re wrong is right too, from over there.|The arguing stops, though perhaps not because anyone understood.',
  'god.cb': 'No, that one holds for all', 'god.cb.e': 'So there is at least one truth that doesn’t care where you stand.|If there is one, there may be two, and you have to go and look.',

  'again.q': 'This page, this day, every mistake, in the same order. Again?', 'again.a': 'Again', 'again.b': 'Once is enough',
  'again.a.w': 'The demon', 'again.a.o': 'The worst day too, unchanged. The people you lost, lost again, without end. Do you still say yes?',
  'again.aa': 'Still yes', 'again.aa.e': 'Nietzsche called it amor fati: not to bear what has to be, but to love it.|You also said yes to other people’s pain, and they weren’t asked.',
  'again.ab': 'Everything but that day', 'again.ab.e': 'The demon doesn’t sell by the piece. Take that day out and the person answering goes with it.|You love your life, in an edited version.',
  'again.b.w': 'The demon', 'again.b.o': 'Then look at today. If it isn’t worth having twice, what makes it worth having once?',
  'again.ba': 'That it comes only once', 'again.ba.e': 'Kundera opened a novel at this spot: what happens only once is so light that it might as well not have happened.|You will never know if you chose well. There is no second try to compare.',
  'again.bb': 'Today, perhaps nothing', 'again.bb.e': 'That is what the question is for. It was never about the universe, it holds a lamp to today.|Now that you know, something about tomorrow has to change.',

  'mean.q': 'No meaning was found. What do you do?', 'mean.a': 'Make one', 'mean.b': 'Go on without',
  'mean.a.w': 'A sceptic', 'mean.a.o': 'What you made up tonight you can cross out tomorrow morning. Can something that easy to erase carry a whole life?',
  'mean.aa': 'Yes, if I keep my word', 'mean.aa.e': 'Sartre stands here: you came with no blueprint, so you are the sum of what you do.|There is nobody left to blame, not even circumstances.',
  'mean.ab': 'Then I make it with others', 'mean.ab.e': 'Then meaning is like a language: nobody owns one alone.|Others now have the right to say that what you do means nothing.',
  'mean.b.w': 'Camus', 'mean.b.o': 'Sisyphus pushes the rock up, it rolls down, forever. We must imagine him happy, Camus says. Do you?',
  'mean.ba': 'Yes, on the walk back down', 'mean.ba.e': 'For as long as the walk lasts, the hill is his.|If he can be happy pushing, those who sentenced him did nothing so terrible.',
  'mean.bb': 'No, Camus is consoling himself', 'mean.bb.e': 'Nagel is less dramatic still: if nothing matters, then that doesn’t matter either.|You lose even the tragedy.',

  'cause.q': 'You struck, and it broke. Did the blow break it?', 'cause.a': 'Of course', 'cause.b': 'I saw one, then the other',
  'cause.a.w': 'Hume', 'cause.a.o': 'You saw the blow. Then you saw the crack. Show me where you saw the “because”.',
  'cause.aa': 'I felt it in my hand', 'cause.aa.e': 'That was a feeling in the hand, not in the statue.|You have lent your muscles to the whole universe and called it a law.',
  'cause.ab': 'No blow, no crack', 'cause.ab.e': 'Many philosophers read it this way now, David Lewis among them.|To be sure, you need to know what happens in a world where you didn’t strike, and nobody has been there.',
  'cause.b.w': 'Thomas Reid', 'cause.b.o': 'Night has always come before day. Nobody says that night causes day.',
  'cause.ba': 'So there is something more', 'cause.ba.e': 'Kant agrees, and adds that you brought it with you: without “because” there would be no experience at all.|You will never see the world before your own hands have been on it.',
  'cause.bb': 'It is only a habit of mind', 'cause.bb.e': 'Hume ended here too. Then he went to dinner and played backgammon with his friends, because it was a cold place to stay.|Nothing guarantees that the sun will rise tomorrow, except that it always has.',

  'self.q': 'When you pressed left or right, who decided?', 'self.a': 'I did', 'self.b': 'Something got there first',
  'self.a.w': 'Benjamin Libet', 'self.a.o': 'In 1983 he measured the brain preparing a movement about a third of a second before people noticed wanting it. What that shows is still disputed.',
  'self.aa': 'That brain is me as well', 'self.aa.e': 'Nietzsche would be pleased: he called the body a great reason, and the little “I” its toy.|“I” now includes things you don’t know you are doing.',
  'self.ab': 'I can still say no', 'self.ab.e': 'Libet thought so too: we may not start it, but we can veto it.|Where does that “no” come from, if not from one more preparation?',
  'self.b.w': 'Descartes', 'self.b.o': 'He doubted everything but one thing: that someone was doubting. If it isn’t you, who is reading this?',
  'self.ba': 'Reading, but no reader', 'self.ba.e': 'Lichtenberg proposed “it thinks”, the way we say “it is lightning”. Nobody is doing the lightning.|Nobody is there to be comforted either.',
  'self.bb': 'Then there is a me', 'self.bb.e': 'There is, at this moment. That is all he proved.|Whether you are the one who pressed the button a minute ago, he doesn’t promise.',

  'river.ra': 'Heraclitus won’t argue about the name. The name stands still and the water doesn’t. You are talking about the name.', 'river.rb': 'Cratylus went further: you can’t step in even once. In the end he gave up speaking and only moved a finger.',
  'donkey.ra': 'You did what the donkey couldn’t: you chose without a reason. Leibniz would say there was one, too small for you to notice.', 'donkey.rb': 'Why right? If a reason just came to mind, ask it when it arrived.',
  'room.ra': 'Many told Searle the same: the man doesn’t understand, the whole room does. He replied: then let me learn the book by heart and walk out into a field. I still don’t know a word.', 'room.rb': 'Then look inside your own head. No single nerve cell knows a word either. What in there is understanding this sentence?',
  'arm.ra': 'So you are the remainder of a subtraction. Wittgenstein may not have been looking for the remainder. Perhaps the mistake is to subtract.', 'arm.rb': 'Then raising your arm and having it lifted by someone else are the same event. A court would disagree.',
  'prison.ra': 'If the other one is reading this page too, you both do well. If not, you are in prison for being kind.', 'prison.rb': 'Reasonable, and the other one is exactly as reasonable as you. That is one round. Play forever with the same person and keeping your word starts to pay.',
  'machine.ra': 'So the feeling is all there is to it. The people who love you will be loving someone who left.', 'machine.rb': 'So you want something that isn’t a feeling: to really do things, to really meet people. That is all Nozick needed you to admit.',

  'clash.h': 'Where you argue with yourself', 'clash.none': 'You haven’t contradicted yourself yet. Socrates would keep asking.', 'clash.roads': 'You have walked {n} of the {m} roads. The others are still there.',
  'clash.stop': 'You could have stopped scrolling at any time, and yet something else decided left or right. These two won’t share a room for long.',
  'clash.made': 'You could never stop scrolling, but you can make a meaning. Who is making it?',
  'clash.ship': 'A ship with new planks is another ship, but a life lived again would still be yours.',
  'clash.blow': 'Truth depends on where you stand, except that the blow certainly broke the statue.',
  'clash.last': 'The universe needs a last reason, but a hammer doesn’t cause a crack.',
  'clash.tank': 'You turned down your own life a second time, and accepted a better one that isn’t real.',
  'clash.blame': 'You blame nobody for anything, and you gave the other prisoner away.',
};

/* one argument on the page */
export function talk(root, { t, mine, keep, isStill, onStep }) {
  const k = root.dataset.tree, ends = leaves(k), side = document.createElement('div'), pic = document.createElement('canvas'); side.className = 'words'; if (!root.dataset.calm) side.dataset.calm = '.9'; pic.className = 'tree'; pic.setAttribute('aria-hidden', 'true');
  root.replaceChildren(side, pic); const from = sheet(pic, 560, 560); let at = mine[k] || '', beat = 0, on = false, clock = 0, last = 0, grow = 1, hot = null;
  const seen = () => (mine.seen ||= {})[k] || '';
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; e.textContent = text; return e; };
  const btn = (label, f, cls) => { const b = el('button', cls || '', label); b.type = 'button'; b.onclick = f; thread(b); return b; };

  function go(p, focus = true) {
    at = p; grow = 0; if (p) mine[k] = p; else delete mine[k];
    if (p.length === 2 && !seen().split(' ').includes(p)) mine.seen[k] = `${seen()} ${p}`.trim();
    keep(); show(); onStep(k, p); if (isStill()) { grow = 1; paint(); } if (focus) side.querySelector('button')?.focus({ preventScroll: true });
  }
  function show() {
    root.setAttribute('aria-label', t(`${k}.q`));
    const out = [el('p', 'q', t(`${k}.q`))], opts = el('p', 'opts', ''); opts.setAttribute('role', 'group');
    if (!at) opts.append(...[...TREES[k]].map((a) => btn(t(`${k}.${a}`), () => go(a))));
    else {
      out.push(said(at[0]), el('p', 'by', t(`${k}.${at[0]}.w`)), el('p', 'big', t(`${k}.${at[0]}.o`)));
      if (at.length === 1) opts.append(...['a', 'b'].map((b) => btn(t(`${k}.${at + b}`), () => go(at + b))));
      else { const [end, price] = t(`${k}.${at}.e`).split('|'); out.push(said(at), el('p', 'big', end), el('p', 'by', t('talk.price')), el('p', 'price', price)); opts.append(btn(t('talk.back'), () => go(at[0]))); }
      opts.append(btn(t('talk.top'), () => go(''), 'dim'));
    }
    const n = seen().split(' ').filter(Boolean).length; out.push(opts); if (n) out.push(el('p', 'count', t('talk.seen').replace('{n}', n).replace('{m}', ends.length)));
    side.replaceChildren(...out); side.setAttribute('aria-live', 'polite');
  }
  const said = (p) => { const e = el('p', 'said', `${t('talk.said')} `); e.append(el('b', '', t(`${k}.${p}`))); return e; };

  /* the tree: a trunk, one limb for each answer, two twigs for each reply. Walked wood is lit, the rest is still there */
  const N = TREES[k].length, X1 = (i) => 280 + (i - (N - 1) / 2) * (N > 2 ? 168 : 230), spots = [['', 280, 420]];
  [...TREES[k]].forEach((a, i) => { spots.push([a, X1(i), 262 - (N > 2 && i === 1 ? 26 : 0)]); ['a', 'b'].forEach((b, j) => spots.push([a + b, X1(i) + (j ? 1 : -1) * (N > 2 ? 42 : 62), 92 + ((i * 2 + j) % 3) * 22])); });
  const spot = (p) => spots.find((s) => s[0] === p);
  function limb(c, [, x0, y0], [, x1, y1], col, w, a, upto = 1) { for (let s = 0; s < 3; s++) { const P = []; for (let i = 0; i <= 24 * upto; i++) { const u = i / 24, e = u * u * (3 - 2 * u); P.push([x0 + (x1 - x0) * e + Math.sin(u * 7 + s * 2.1 + clock * .7) * 5 * Math.sin(u * Math.PI) * (1 + s * .5), y0 + (y1 - y0) * u + Math.cos(u * 5 + s * 1.7 + clock * .5) * 4 * Math.sin(u * Math.PI)]); } if (P.length > 1) line(c, P, col, w, a / (1 + s * .5)); } }
  function paint() {
    const c = from(), lit = getComputedStyle(root).getPropertyValue('--lit').trim() || '#ffd27a', S = seen().split(' '), base = ['r', 280, 548];
    limb(c, base, spots[0], lit, 1.8, .85); for (let r = -3; r <= 3; r++) if (r) limb(c, base, ['', 280 + r * 46, 560 + Math.abs(r)], lit, 1, .3);
    for (const s of spots.slice(1)) { const up = spot(s[0].slice(0, -1)), was = S.some((e) => e && e.startsWith(s[0])), now = at.startsWith(s[0]); limb(c, up, s, was ? lit : '#a9b4d6', 1.1, was ? .42 : .17); if (now) limb(c, up, s, lit, 2, 1, s[0] === at ? grow : 1); }
    for (const s of spots) { const now = at === s[0], was = S.includes(s[0]), r = (s[0].length === 2 ? 8 : 6) + Math.sin(clock * 1.6 + s[1]) * 1.2 + (hot === s[0] ? 5 : 0); line(c, ring(s[1], s[2], r), now || was || hot === s[0] ? lit : '#a9b4d6', 1.4, now ? grow : was ? .8 : hot === s[0] ? .9 : .4, true); if (was) glow(c, s[1], s[2], 15, lit, .55); if (now) glow(c, s[1], s[2], 40, lit, .9 * grow); }
    const path = [base, spots[0], ...(at ? [spot(at[0])] : []), ...(at.length === 2 ? [spot(at)] : [])], q = (clock * .55) % (path.length - 1), i = Math.floor(q), u = q - i, e = u * u * (3 - 2 * u); if (grow > .95) glow(c, path[i][1] + (path[i + 1][1] - path[i][1]) * e, path[i][2] + (path[i + 1][2] - path[i][2]) * u, 13, '#fff', .9);
  }
  const step = (n) => { const dt = Math.min(.05, Math.max(0, n - last) / 1000); last = n; clock += dt; grow = Math.min(1, grow + dt * 1.5); paint(); if (on) beat = requestAnimationFrame(step); };
  const near = (e) => { const r = pic.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 560, y = (e.clientY - r.top) / r.height * 560; const s = spots.map((q) => [Math.hypot(q[1] - x, q[2] - y), q[0]]).sort((a, b) => a[0] - b[0])[0]; return s[0] < 34 ? s[1] : null; };
  pic.onpointermove = (e) => { hot = near(e); pic.style.cursor = hot == null ? '' : 'pointer'; pic.title = hot ? t(`${k}.${hot}`) : ''; }; pic.onpointerleave = () => { hot = null; };
  pic.onclick = (e) => { const p = near(e); if (p != null && p !== at) go(p, false); };
  show(); paint();
  return { root, k, retext: show, reload() { at = mine[k] || ''; show(); paint(); }, play() { if (on) return; if (isStill()) { grow = 1; return paint(); } on = true; last = performance.now(); beat = requestAnimationFrame(step); }, stop() { on = false; cancelAnimationFrame(beat); } };
}
