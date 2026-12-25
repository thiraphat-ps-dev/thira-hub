const BASE = 'https://thiraphat-ps-dev.github.io';
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt()};`);
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem('thira-hub-' + k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem('thira-hub-' + k, JSON.stringify(v)); } catch {} } };

const T = {
  th: { play: 'เล่น', use: 'ใช้', listen: 'ฟัง', look: 'ดู', read: 'อ่าน', dev: 'สำหรับนักพัฒนา', skip: 'ข้ามไปเนื้อหา', search: 'ค้นหา', clear: 'ล้างคำค้น', kinds: 'หมวด', today: 'หยิบมาให้วันนี้',
    ph: 'หาอะไรอยู่ เช่น ย่อรูป แข่งรถ เพลงฝนตก', phs: 'ย่อรูป แข่งรถ เพลงฝนตก', recent: 'เปิดล่าสุด', fresh: 'มาใหม่',
    hplay: 'เล่นเกม', huse: 'เครื่องมือที่ใครก็ใช้ได้', hlisten: 'ฟังเพลง', hlook: 'ดูภาพ', hread: 'อ่านบทความ', hdev: 'สำหรับนักพัฒนา', all: n => `ดูทั้งหมด ${n}`, more: n => `ดูต่ออีก ${n}`,
    found: (n, q) => `เจอ ${n} อย่างสำหรับ “${q}”`, none: q => `ไม่เจออะไรที่ตรงกับ “${q}”`, hint: 'ลองคำสั้นลง หรือ', back: 'กลับหน้าแรก', swapped: q => `แป้นพิมพ์น่าจะสลับภาษาอยู่ เลยค้นหา “${q}” ให้`,
    foot: 'ทั้งหมดนี้ทำโดย Thiraphat กับ Claude เปิดใช้ฟรี ไม่มีโฆษณา', about: 'เกี่ยวกับ Thiraphat', player: 'ตัวเล่นเพลง', next: 'เพลงถัดไป', volume: 'ความดัง', start: t => 'เล่นเพลง ' + t, stop: 'หยุดเพลง', wait: 'กำลังโหลดเพลง', fail: 'โหลดเพลงไม่ได้ ลองกดอีกครั้ง', nodata: 'โหลดรายการไม่ได้ ลองรีเฟรชหน้านี้' },
  en: { play: 'Play', use: 'Use', listen: 'Listen', look: 'Look', read: 'Read', dev: 'For developers', skip: 'Skip to content', search: 'Search', clear: 'Clear search', kinds: 'Sections', today: "Today's picks",
    ph: 'What are you after? Try racing, PDF or rainy music', phs: 'Try racing, PDF, rainy music', recent: 'Opened recently', fresh: 'New here',
    hplay: 'Games', huse: 'Tools anyone can use', hlisten: 'Music', hlook: 'Pictures', hread: 'Articles', hdev: 'For developers', all: n => `See all ${n}`, more: n => `Show ${n} more`,
    found: (n, q) => `${n} ${n === 1 ? 'match' : 'matches'} for “${q}”`, none: q => `Nothing matches “${q}”`, hint: 'Try a shorter word, or', back: 'go back to the start', swapped: q => `Your keyboard looked like it was in the other language, so this is a search for “${q}”`,
    foot: 'All of it is made by Thiraphat with Claude. Free, with no ads.', about: 'About Thiraphat', player: 'Music player', next: 'Next song', volume: 'Volume', start: t => 'Play ' + t, stop: 'Stop the music', wait: 'Loading the song', fail: 'The song did not load. Press again to retry.', nodata: 'The list did not load. Try refreshing the page.' },
};
const KINDS = ['play', 'use', 'listen', 'look', 'read', 'dev'];
const PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="f" d="M7 4.5v15l12.5-7.5z"/></svg>', STOP = '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="f" d="M6 6h12v12H6z"/></svg>';
const GLYPH = {
  listen: '<path d="M9 18V6l11-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/>',
  read: '<path d="M5 4h14v16H5zM9 9h6M9 13h6"/>', dev: '<path d="m8 7-5 5 5 5M16 7l5 5-5 5"/>' };
const glyph = k => `<svg viewBox="0 0 24 24" aria-hidden="true">${GLYPH[k]}</svg>`;

let lang = store.get('lang', null) ?? ((navigator.language || '').toLowerCase().startsWith('th') ? 'th' : 'en');
let L = T[lang], items = [], by = {}, st = { k: '', q: '' }, limit = 60;

// ---------- words for one item in the chosen language ----------
const title = i => (lang === 'th' && i.tt) || i.t;
const sub = i => i.k === 'play' ? (lang === 'th' && i.dt) || (i.big ? i.d : i.s) : i.k === 'listen' && i.sec ? i.s : i.k === 'look' ? (lang === 'th' ? i.t : i.s) : (lang === 'th' && i.dt) || i.d;
const link = i => { const u = (lang === 'th' && i.ut) || i.u; return u[0] === '/' ? BASE + u : u; };
const pic = i => i.img && (i.img[0] === '/' ? BASE + i.img : i.img);
const day = d => new Date(d + 'T12:00').toLocaleDateString(lang === 'th' ? 'th-TH' : 'en-GB', { day: 'numeric', month: 'short' });
const key = i => i.k + ':' + i.id;
const isSong = i => i.k === 'listen' && i.sec;

// ---------- templates ----------
const card = i => isSong(i)
  ? `<li><button type="button" class="card" data-song="${esc(i.id)}" style="width:100%;text-align:start;padding:0"><span class="pic"><span class="glyph">${PLAY}</span></span><b>${esc(title(i))}</b><small>${esc(sub(i))}</small></button></li>`
  : `<li><a class="card" data-key="${esc(key(i))}" href="${esc(link(i))}"><span class="pic">${i.img ? `<img src="${esc(pic(i))}" alt="" loading="lazy" decoding="async">` : `<span class="glyph">${glyph(i.k)}</span>`}</span><b>${esc(title(i))}</b><small>${esc(sub(i))}</small></a></li>`;
const song = i => `<li><button type="button" class="line song" data-song="${esc(i.id)}" aria-pressed="false" aria-label="${esc(L.start(i.t))}"><span class="ic">${PLAY}</span><span><b>${esc(i.t)}</b><small>${esc(i.s)}</small></span><span class="len">${Math.floor(i.sec / 60)}:${String(i.sec % 60).padStart(2, '0')}</span></button></li>`;
const row = i => isSong(i) ? song(i) : `<li><a class="line" data-key="${esc(key(i))}" href="${esc(link(i))}">${i.k === 'read' ? '' : `<span class="ic">${GLYPH[i.k] ? glyph(i.k) : PLAY}</span>`}<span><b>${esc(title(i))}</b>${i.k === 'read' ? '' : `<small>${esc(sub(i))}</small>`}</span>${i.k === 'read' ? `<time datetime="${i.date}">${day(i.date)}</time>` : ''}</a></li>`;
const asRows = k => k === 'listen' || k === 'read' || k === 'dev';
const block = (k, list, head, more = '', cls = '') => `<section class="${k}"><div class="head"><h2>${esc(head)}</h2>${more}</div>${asRows(k) ? `<ul class="rows">${list.map(row).join('')}</ul>` : `<ul class="grid ${cls}">${list.map(card).join('')}</ul>`}</section>`;
const allLink = k => `<a href="#${k}">${esc(L.all(by[k].length))}</a>`;

// ---------- today: the same picks for everyone, new ones each day ----------
const now = new Date(), dayNo = Math.floor(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 864e5);
const gcd = (a, b) => b ? gcd(b, a % b) : a;
const daily = (list, salt) => { let step = Math.max(1, Math.floor(list.length * .38)); while (gcd(step, list.length) > 1) step++; return list[(dayNo * step + salt) % list.length]; };
const picks = () => ({ game: daily(by.play.filter(i => i.big), 0), art: daily(by.look.filter(i => i.kb < 150), 2), tune: daily(by.listen.filter(i => i.sec && !i.once), 5), tool: daily(by.use, 1) });

function today() {
  const { game, art, tune, tool } = picks();
  const wide = game.img.replace('/covers/', '/covers/doors/');
  $('today').innerHTML = `<a class="a" data-key="${key(game)}" href="${esc(link(game))}"><img src="${esc(BASE + wide)}" alt="" fetchpriority="high"><span><b>${esc(game.t)}</b><small>${esc(sub(game))}</small></span></a>
<a class="b" data-key="${key(art)}" href="${esc(link(art))}"><img src="${esc(pic(art))}" alt=""><span>${esc(title(art))}</span></a>
<button type="button" class="c" data-song="${esc(tune.id)}" aria-label="${esc(L.start(tune.t))}"><span class="btn ic2">${PLAY}</span><span><b>${esc(tune.t)}</b><small>${esc(tune.s)}</small></span></button>
<a class="d" data-key="${key(tool)}" href="${esc(link(tool))}"><img src="${esc(pic(tool))}" alt=""><span><b>${esc(title(tool))}</b><small>${esc(sub(tool))}</small></span></a>`;
}

// the newest thing of each kind, so one busy day of songs does not fill the row
const newest = k => by[k].reduce((a, b) => (b.date || '') > (a.date || '') ? b : a);
const fresh = () => KINDS.map(newest).sort((a, b) => (b.date || '').localeCompare(a.date || ''));

function home() {
  const find = new Map(items.map(i => [key(i), i])), rec = store.get('recent', []).map(k => find.get(k)).filter(Boolean).slice(0, 6);
  const { game, tune, art } = picks(), up = new Set([...fresh(), game, tune, art]), not = l => l.filter(i => !up.has(i));
  const small = by.play.filter(i => !i.big), big = not(by.play.filter(i => i.big));
  return '<div class="home">' + [
    rec.length ? block('mix', rec, L.recent, '', 'six') : '',
    block('mix', fresh(), L.fresh, '', 'six'),
    block('play', [...big.slice(0, 8), ...Array.from({ length: 4 }, (_, n) => small[(dayNo * 7 + n * 17) % small.length])], L.hplay, allLink('play')),
    block('use', by.use, L.huse, '', 'three'),
    block('listen', [...by.listen.filter(i => !i.sec), ...not(by.listen.filter(i => i.sec && !i.once)).slice(0, 8)], L.hlisten, allLink('listen')),
    block('look', not(by.look).filter(i => i.kb < 200).slice(0, 6), L.hlook, allLink('look'), 'six'),
    block('read', by.read.slice(0, 6), L.hread, allLink('read')),
    block('dev', by.dev.slice(-6).concat(by.dev.slice(0, 6)), L.hdev, allLink('dev')),
  ].join('') + '</div>';
}

// ---------- search ----------
const norm = s => String(s ?? '').toLowerCase().normalize('NFC').replace(/ํา/g, 'ำ').replace(/เเ/g, 'แ');
const KIND_WORDS = { play: 'เกม เล่น game', use: 'เครื่องมือ tool', listen: 'เพลง ฟัง ดนตรี music song', look: 'ภาพ วาด ศิลปะ art picture', read: 'บทความ อ่าน article blog', dev: 'เครื่องมือ นักพัฒนา developer tool' };
const seg = 'Segmenter' in Intl ? new Intl.Segmenter('th', { granularity: 'word' }) : null;
const split = q => q.split(/\s+/).filter(Boolean).flatMap(w => /[\u0e00-\u0e7f]/.test(w) && seg ? [...seg.segment(w)].filter(x => x.isWordLike).map(x => x.segment) : [w]);
function index(i) {
  i._t = norm([i.t, i.tt].join(' ')); i._w = norm([i.w, i.s, i.dt].join(' ')); i._d = norm(i.d); i._k = norm(KIND_WORDS[i.k]);
}
// 0 = no match. Every word must be found somewhere; where it is found sets the order.
function score(i, whole, parts) {
  const base = i._t === whole ? 100 : i._t.startsWith(whole) ? 60 : i._t.includes(whole) ? 40 : i._w.includes(whole) ? 25 : 0;
  let s = base;
  const starts = (h, w) => h.startsWith(w) || h.includes(' ' + w);
  for (const p of parts) {
    const latin = /^[\x00-\x7f]+$/.test(p), hit = h => latin && p.length < 4 ? starts(h, p) : h.includes(p);
    const v = hit(i._t) ? 12 : hit(i._w) ? 8 : hit(i._d) ? 4 : hit(i._k) ? 2 : 0;
    if (!v) return base; s += v;
  }
  return s + (i.big ? 1 : 0);
}
const FILLER = new Set(['อยาก', 'อยากได้', 'ขอ', 'หา', 'มี', 'ที่', 'ของ', 'หน่อย', 'the', 'a', 'an', 'for', 'to', 'of']);
const lookup = q => { const whole = norm(q).trim(), all = split(whole), some = all.filter(w => !FILLER.has(w)), parts = some.length ? some : all; if (!parts.length) return []; return items.map(i => [score(i, whole, parts), i]).filter(x => x[0]).sort((a, b) => b[0] - a[0]).map(x => x[1]); };
// Kedmanee and US keys in the same order, to rescue a search typed in the wrong layout
const US = "1234567890-=qwertyuiop[]\\asdfghjkl;'zxcvbnm,./!@#$%^&*()_+QWERTYUIOP{}|ASDFGHJKL:\"ZXCVBNM<>?", TH = 'ๅ/-ภถุึคตจขชๆไำพะัีรนยบลฃฟหกดเ้่าสวงผปแอิืทมใฝ+๑๒๓๔ู฿๕๖๗๘๙๐"ฎฑธํ๊ณฯญฐ,ฅฤฆฏโฌ็๋ษศซ.()ฉฮฺ์?ฒฬฦ';
const swap = q => { const th = /[\u0e00-\u0e7f]/.test(q), [a, b] = th ? [TH, US] : [US, TH]; return [...q].map(c => { const n = a.indexOf(c); return n < 0 ? c : b[n]; }).join(''); };

function results() {
  let list = lookup(st.q), note = '', shown = st.q;
  if (!list.length) { const s = swap(st.q), again = s.trim() ? lookup(s) : []; if (again.length) { list = again; shown = s; note = `<p class="hint">${esc(L.swapped(s))}</p>`; } }
  if (!list.length) { $('status').textContent = L.none(st.q); return `<section><h2>${esc(L.none(st.q))}</h2><p class="none">${esc(L.hint)} <button type="button" id="back">${esc(L.back)}</button></p></section>`; }
  $('status').textContent = L.found(list.length, shown);
  if (list.length <= 12 && !list.every(i => asRows(i.k))) return note + block('mix', list, L.found(list.length, shown));
  const groups = []; for (const i of list) { let g = groups.find(x => x.k === i.k); if (!g) groups.push(g = { k: i.k, l: [] }); g.l.push(i); }
  return `<p class="hint" aria-hidden="true">${esc(L.found(list.length, shown))}</p>${note}` + groups.map(g => block(g.k, g.l, L['h' + g.k])).join('');
}
function kindView(k) {
  const l = by[k], rest = l.length - limit; $('status').textContent = '';
  return block(k, l.slice(0, limit), L['h' + k]) + (rest > 0 ? `<button type="button" class="more" id="more">${esc(L.more(rest))}</button>` : '');
}

// ---------- draw ----------
function draw() {
  const front = !st.q && !st.k;
  $('today').hidden = !front; $('clear').hidden = !$('q').value;
  $('kinds').innerHTML = KINDS.map(k => `<a href="#${k}"${!st.q && st.k === k ? ' aria-current="page"' : ''}>${esc(L[k])} <small>${by[k].length}</small></a>`).join('');
  if (front) { today(); $('status').textContent = ''; }
  $('view').innerHTML = st.q ? results() : st.k ? kindView(st.k) : home();
  document.title = (st.q || (st.k && L['h' + st.k]) ? (st.q || L['h' + st.k]) + ' · ' : '') + 'Thira Hub';
  mark();
}
function words() {
  L = T[lang]; document.documentElement.lang = lang;
  for (const e of document.querySelectorAll('[data-t]')) e.textContent = L[e.dataset.t];
  for (const e of document.querySelectorAll('[data-l]')) e.setAttribute('aria-label', L[e.dataset.l]);
  $('lang').textContent = lang === 'th' ? 'English' : 'ไทย'; $('lang').lang = lang === 'th' ? 'en' : 'th';
  $('q').placeholder = innerWidth < 700 ? L.phs : L.ph;
}
function fromUrl() { const k = location.hash.slice(1); st = { k: KINDS.includes(k) ? k : '', q: new URLSearchParams(location.search).get('q')?.trim() ?? '' }; $('q').value = st.q; limit = 60; draw(); }
function setQuery(q) { st = { k: '', q: q.trim() }; history.replaceState(null, '', location.pathname + (st.q ? '?q=' + encodeURIComponent(st.q) : '')); draw(); }
const goHome = () => { $('q').value = ''; setQuery(''); scrollTo(0, 0); };

// ---------- music: the real thira-music player, loaded the first time a song is pressed ----------
let ctx = null, player = null, current = null, engine = null, ticket = 0, state = 'off', volume = store.get('vol', .8);
$('vol').value = volume;
async function start(id) {
  const i = by.listen.find(x => x.id === id); if (!i) return;
  const mine = ++ticket;
  ctx ??= new (window.AudioContext || window.webkitAudioContext)(); ctx.resume(); // must happen inside the press
  player?.stop(.1); current = i; state = 'wait'; mark();
  try {
    engine ??= await import(BASE + '/thira-music/src/engine.js');
    const { default: track } = await import(`${BASE}/thira-music/tracks/${id}.js`);
    if (mine !== ticket) return;
    player = engine.createPlayer({ context: ctx }); // a new one each time: thira-music's setVolume throws on a player that has been stopped
    player.setVolume(volume); player.play(track); state = 'on';
  } catch (e) { console.warn(e); if (mine !== ticket) return; state = 'fail'; }
  mark();
}
function halt() { ticket++; player?.stop(.2); state = 'off'; mark(); }
function next() { const l = by.listen.filter(i => i.sec && !i.once), n = l.indexOf(current); start(l[(n + 1) % l.length].id); }
function mark() {
  $('dock').hidden = !current; document.body.classList.toggle('playing', !!current); if (!current) return;
  const on = state === 'on' || state === 'wait';
  $('song').textContent = current.t; $('mood').textContent = state === 'wait' ? L.wait : state === 'fail' ? L.fail : current.s;
  $('pp').innerHTML = on ? STOP : PLAY; $('pp').setAttribute('aria-label', on ? L.stop : L.start(current.t));
  if (!on) $('bar').style.transform = 'scaleX(0)';
  for (const b of document.querySelectorAll('[data-song]')) {
    const me = on && b.dataset.song === current.id, name = by.listen.find(x => x.id === b.dataset.song).t;
    b.setAttribute('aria-pressed', me); b.setAttribute('aria-label', me ? L.stop : L.start(name));
    const ic = b.querySelector('.ic,.ic2,.glyph'); ic.innerHTML = me ? STOP : PLAY;
  }
}
setInterval(() => {
  if (state !== 'on') return;
  if (!player.playing) { state = 'off'; mark(); return; }
  const p = player.position(); if (!p) return;
  if (p.loop >= 1) return next();
  $('bar').style.transform = `scaleX(${(p.bar + 1) / engine.trackBars(player.track)})`;
}, 300);

// ---------- events ----------
document.addEventListener('click', e => {
  const s = e.target.closest('[data-song]'), a = e.target.closest('a[data-key]');
  if (s) return current?.id === s.dataset.song && (state === 'on' || state === 'wait') ? halt() : void start(s.dataset.song);
  if (a) { const k = a.dataset.key; store.set('recent', [k, ...store.get('recent', []).filter(x => x !== k)].slice(0, 12)); }
  if (e.target.id === 'back') goHome();
  if (e.target.id === 'more') { const n = limit; limit += 60; draw(); $('view').querySelectorAll('li>*')[n]?.focus({ preventScroll: true }); }
});
$('kinds').addEventListener('click', e => { if (st.q && e.target.closest('a')) { e.preventDefault(); history.pushState(null, '', location.pathname + e.target.closest('a').hash); fromUrl(); } });
$('home').addEventListener('click', e => { e.preventDefault(); goHome(); });
$('q').addEventListener('input', () => setQuery($('q').value));
$('clear').addEventListener('click', () => { goHome(); $('q').focus(); });
$('find').addEventListener('submit', e => { e.preventDefault(); $('view').querySelector('li>*')?.focus(); });
$('lang').addEventListener('click', () => { lang = lang === 'th' ? 'en' : 'th'; store.set('lang', lang); words(); draw(); });
$('pp').addEventListener('click', () => state === 'on' || state === 'wait' ? halt() : start(current.id));
$('next').addEventListener('click', next);
$('vol').addEventListener('input', e => { volume = +e.target.value; store.set('vol', volume); if (player?.playing) player.setVolume(volume); });
addEventListener('keydown', e => {
  if (e.key === '/' && !e.target.closest('input') && !e.ctrlKey && !e.metaKey) { e.preventDefault(); $('q').focus(); }
  if (e.key === 'Escape' && e.target === $('q')) goHome();
});
addEventListener('hashchange', () => { if (location.hash !== '#main') { fromUrl(); scrollTo(0, 0); } });
addEventListener('popstate', () => { if (location.hash !== '#main') fromUrl(); });
addEventListener('pageshow', e => { if (e.persisted && items.length && !st.q && !st.k) draw(); });

words();
try {
  items = await (await fetch('hub.json')).json();
  for (const k of KINDS) by[k] = items.filter(i => i.k === k);
  by.listen.sort((a, b) => !!a.sec - !!b.sec || b.date.localeCompare(a.date)); // Lofi Room, then the newest songs
  items.forEach(index); fromUrl();
} catch (e) { console.error(e); $('view').innerHTML = `<p class="none">${esc(L.nodata)}</p>`; }
