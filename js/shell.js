// What the three pages share: the way from one to another without a cut, the sound that goes along, and the sheet where a visitor picks a page or the quality of the picture.
import { power, setPower, LEVELS } from './power.js';

const ROOT = new URL('../', import.meta.url), root = document.documentElement, $ = (s, r = document) => r.querySelector(s);
const PAGES = [['', 'one'], ['life/', 'two'], ['after/', 'three']], MODES = ['auto', 'light', 'mid', 'high', 'max', 'film'];
const EN = {
  open: 'Pages and picture', close: 'Close', pages: 'Three pages', one: 'The questions', two: 'Life', three: 'Traces',
  'one.p': 'If nobody knows why we are here, how should we live?', 'two.p': 'The world under the skin', 'three.p': 'What is left after us', here: 'You are here',
  picture: 'Picture', 'picture.p': 'The page guesses how strong your machine is, and sometimes guesses wrong. If the picture is blurred or stutters, choose for yourself.',
  auto: 'Automatic', light: 'Light', mid: 'Medium', high: 'Sharp', max: 'Sharpest', film: 'Films only',
  'auto.p': 'The page times itself and adjusts as you go.', 'light.p': 'Softer, but a weak machine can keep up.', 'mid.p': 'Sharp enough on most laptops.', 'high.p': 'Better with a separate graphics card. If it stutters, go one step down.', 'max.p': 'As sharp as it gets, even on a large screen. The machine will run hot and the fan will be heard.', 'film.p': 'Nothing is drawn live, the scenes are played back from films. On Life and Traces the games inside the scenes are switched off.',
  card: 'Your browser reports this graphics card: {x}.', size: 'Drawing {w} × {h} pixels.', none: 'The browser is not letting this page draw on a graphics card, so it plays films instead. Pick a level above to try again. If nothing changes, turn on hardware acceleration in the browser’s settings.',
  motion: 'Motion', stop: 'Pause motion', go: 'Let it move',
};
const VI = {
  open: 'Chọn trang và hình ảnh', close: 'Đóng', pages: 'Ba trang', one: 'Những câu hỏi', two: 'Sự sống', three: 'Vết tích',
  'one.p': 'Nếu không ai biết vì sao ta có mặt, ta nên sống thế nào?', 'two.p': 'Thế giới bên dưới làn da', 'three.p': 'Những gì còn lại sau chúng ta', here: 'Bạn đang ở đây',
  picture: 'Hình ảnh', 'picture.p': 'Trang này tự đoán máy của bạn mạnh hay yếu, và có khi đoán sai. Nếu thấy hình bị mờ hoặc bị giật, bạn hãy tự chọn.',
  auto: 'Tự động', light: 'Nhẹ', mid: 'Vừa', high: 'Nét', max: 'Nét nhất', film: 'Chỉ chiếu phim',
  'auto.p': 'Trang tự đo tốc độ của máy rồi chỉnh dần cho vừa.', 'light.p': 'Hình mờ hơn một chút, bù lại máy yếu vẫn chạy được.', 'mid.p': 'Đủ nét với phần lớn máy tính xách tay.', 'high.p': 'Hợp với máy có card đồ hoạ rời. Nếu bị giật, bạn chọn thấp xuống một mức.', 'max.p': 'Nét hết mức, kể cả trên màn hình lớn. Máy sẽ nóng và quạt sẽ kêu.', 'film.p': 'Máy không phải dựng hình nữa, các cảnh được chiếu lại từ phim quay sẵn. Ở trang Sự sống và Vết tích, trò chơi trong các cảnh sẽ tắt.',
  card: 'Card đồ hoạ mà trình duyệt nhận ra: {x}.', size: 'Đang vẽ {w} × {h} điểm ảnh.', none: 'Trình duyệt không cho trang này dùng card đồ hoạ nên các cảnh đang được chiếu bằng phim. Bạn thử chọn một mức ở trên. Nếu vẫn vậy, hãy bật tăng tốc phần cứng trong phần cài đặt của trình duyệt.',
  motion: 'Chuyển động', stop: 'Dừng chuyển động', go: 'Cho chuyển động lại',
};
const t = (k) => (root.lang === 'vi' ? VI : EN)[k];
const el = (tag, o = {}, ...kids) => { const e = Object.assign(document.createElement(tag), o); e.append(...kids); return e; };
const kept = { get(k) { try { return sessionStorage.getItem(k); } catch { return null; } }, set(k, v) { try { sessionStorage.setItem(k, v); } catch { /* then the next page starts silent */ } } };
// what this page was built from; a page made ready in advance, or brought back from memory, may have been built from older answers
const built = () => { try { return ['lang', 'power', 'still'].map((k) => localStorage.getItem(k)).join(); } catch { return ''; } };
let from = built();

/* engine(): the renderer, or null when films play instead. wake(): draw again. letGo(): stop a glide */
export function createShell({ engine, wake, letGo }) {
  const isStill = () => root.classList.contains('still'), sound = $('#sound'), playing = () => sound.getAttribute('aria-pressed') === 'true', here = PAGES.findIndex(([p], i) => (i ? location.pathname.startsWith(new URL(p, ROOT).pathname) : false)), me = Math.max(0, here);

  /* ---- the next page is made ready while the visitor is still on this one ---- */
  const strong = () => !matchMedia('(pointer: coarse)').matches && (navigator.deviceMemory || 8) >= 8 && !navigator.connection?.saveData && !!engine() && power() !== 'light' && !playing();   // a page made ready in advance is not allowed to make a sound by itself, so with the sound on the page is only fetched
  const rules = HTMLScriptElement.supports?.('speculationrules'), asked = new Set();
  const ask = (rule) => { const s = document.createElement('script'); s.type = 'speculationrules'; s.textContent = JSON.stringify(rule); document.head.append(s); return s; };
  function ready(path) {
    const url = new URL(path, ROOT).href; if (asked.has(url)) return; asked.add(url);
    if (rules && strong()) ask({ prerender: [{ urls: [url], eagerness: 'immediate' }] }); else document.head.append(el('link', { rel: 'prefetch', href: url }));
  }
  let rule = null; const start = () => { if (!rules) return; rule?.remove(); rule = ask({ [strong() ? 'prerender' : 'prefetch']: [{ where: { selector_matches: 'a[data-go]' }, eagerness: 'moderate' }] }); };

  /* ---- leaving: the words go first, then one world dissolves into the other ---- */
  let gone = false;
  const quiet = () => { if (gone) return; gone = true; kept.set('sound', playing() ? '1' : ''); if (playing()) sound.click(); };
  function leave(url) { quiet(); location.href = new URL(url, ROOT).href; }
  function cross(url) {
    if (gone) return; letGo(); quiet(); if (isStill()) { location.href = url; return; }
    root.classList.add('crossing'); if (!('onpagereveal' in window)) root.classList.add('dark'); setTimeout(() => { location.href = url; }, 420);
  }
  document.addEventListener('click', (e) => {
    const a = e.target.closest?.('a[data-go]'); if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault(); if (a.getAttribute('aria-current')) { sheet.close(); return; } cross(a.href);
  });
  addEventListener('pagehide', () => { from = built(); if (!gone) kept.set('sound', playing() ? '1' : ''); });
  // the sound comes along where the browser lets it; where it does not, it waits for the first touch
  function sing() {
    if (kept.get('sound') !== '1' || playing()) return; const go = () => { if (!playing()) sound.click(); };
    let c = null; try { c = new AudioContext(); } catch { return; }
    setTimeout(() => { const free = c.state === 'running'; c.close(); if (free) return go(); const first = (e) => { for (const k of ['pointerup', 'keydown']) removeEventListener(k, first); if (!e.target.closest?.('#sound')) go(); }; for (const k of ['pointerup', 'keydown']) addEventListener(k, first); }, 120);
  }
  const fresh = () => { if (built() !== from) { location.reload(); return false; } return true; };
  const arrive = () => { start(); sing(); new MutationObserver(() => { if (!gone) start(); }).observe(sound, { attributes: true, attributeFilter: ['aria-pressed'] }); };
  addEventListener('pageshow', (e) => { if (!e.persisted) return; gone = false; root.classList.remove('crossing', 'dark'); sheet.close(); if (fresh()) { sing(); wake(); } });

  if (document.prerendering) document.addEventListener('prerenderingchange', () => fresh(), { once: true });

  /* ---- the sheet ---- */
  const sheet = el('dialog', { id: 'sheet' }), body = el('div', { className: 'in' }), words = []; sheet.append(body); document.body.append(sheet);
  const say = (e, k) => { words.push([e, k]); e.textContent = t(k); return e; };
  const x = el('button', { type: 'button', className: 'x lt', textContent: '×' }), h1 = say(el('h2', { id: 'sheet-h' }), 'pages'), list = el('ul', { className: 'three' }); sheet.setAttribute('aria-labelledby', 'sheet-h');
  const link = (i, k = PAGES[i][1]) => { const a = el('a', { href: new URL(PAGES[i][0], ROOT).href }); a.dataset.go = ''; if (i === me) a.setAttribute('aria-current', 'page'); a.append(say(el('span'), k)); return a; };
  PAGES.forEach(([, k], i) => { const a = link(i); list.append(el('li', {}, a, say(el('p'), i === me ? 'here' : `${k}.p`))); });
  const modes = el('div', { className: 'modes', role: 'group' }), note = el('p', { className: 'why', ariaLive: 'polite' }), facts = el('p', { className: 'gpu' }), choose = {}; modes.setAttribute('aria-labelledby', 'sheet-p');
  for (const m of MODES) { const b = el('button', { type: 'button' }, say(el('span'), m)); b.className = 'lt'; b.firstChild.className = 'tx'; b.onclick = () => pick(m); choose[m] = b; modes.append(b); }
  const still = el('button', { type: 'button', className: 'lt' }, el('span', { className: 'tx' })); still.onclick = () => { $('#motion').click(); tell(); };
  body.append(x, h1, list, say(el('h3', { id: 'sheet-p' }), 'picture'), say(el('p'), 'picture.p'), modes, note, facts, say(el('h3', {}), 'motion'), still);
  x.onclick = () => sheet.close(); sheet.onclick = (e) => { if (e.target === sheet) sheet.close(); };
  // what happens on the sheet stays there: the page below listens to the whole window
  for (const k of ['wheel', 'pointerdown', 'pointermove', 'touchstart', 'keydown']) sheet.addEventListener(k, (e) => e.stopPropagation(), { passive: true });

  let now = power(), beat = 0; const card = (n) => (/ANGLE \([^,]*, (.*?)(?: \(0x| Direct3D| OpenGL|, |\)$)/.exec(n)?.[1] || n).trim();
  function tell() {
    for (const m of MODES) choose[m].setAttribute('aria-pressed', String(m === now)); note.textContent = t(`${now}.p`); still.firstChild.textContent = t(isStill() ? 'go' : 'stop');
    const s = engine()?.stats; facts.textContent = s ? [s.name && t('card').replace('{x}', card(s.name)), s.W && t('size').replace('{w}', s.W).replace('{h}', s.H)].filter(Boolean).join(' ') : now === 'film' ? '' : t('none');
  }
  function pick(m) {
    now = m; const saved = setPower(m), e = engine(); from = built(); tell();
    // to and from the films the page has to be built anew; between levels the picture changes while you look
    if ((m === 'film' || !e) && saved) { quiet(); setTimeout(() => location.reload(), 350); return; }
    if (e) { e.level(LEVELS[m]); wake(); setTimeout(tell, 120); }
  }
  const open = el('button', { type: 'button', id: 'where' }); open.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7h9M17 7h4M3 17h4M12 17h9"/><circle cx="14.5" cy="7" r="2.4"/><circle cx="9.5" cy="17" r="2.4"/></svg>';
  open.onclick = () => { letGo(); tell(); sheet.showModal(); body.scrollTop = 0; clearInterval(beat); beat = setInterval(tell, 1000); }; sheet.onclose = () => clearInterval(beat);
  $('#motion').after(open);
  const trio = el('nav', { className: 'trio' }); PAGES.forEach((_, i) => trio.append(link(i))); $('.bar .mark').after(trio);
  const retext = () => { for (const [e, k] of words) e.textContent = t(k); open.ariaLabel = open.title = t('open'); trio.ariaLabel = t('pages'); x.ariaLabel = t('close'); tell(); };
  new MutationObserver(retext).observe(root, { attributes: true, attributeFilter: ['lang'] }); retext();
  return { ready, leave, up() { if (document.prerendering) $('.load')?.remove(); if (document.prerendering) document.addEventListener('prerenderingchange', arrive, { once: true }); else arrive(); } };
}
