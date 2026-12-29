const BASE = 'https://thiraphat-ps-dev.github.io';
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt()};`);
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem('thira-hub-' + k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem('thira-hub-' + k, JSON.stringify(v)); } catch {} } };

const T = {
  th: { tag: 'เกม เพลง ภาพ และของใช้ทำเอง เลือกตัวที่ถูกใจแล้วกดเข้าไปได้เลย', front: 'หน้าแรก', play: 'เกม', use: 'เครื่องมือ', listen: 'เพลง', look: 'ภาพ', read: 'บทความ', dev: 'สำหรับนักพัฒนา', devs: 'นักพัฒนา', uses: 'ของใช้', skip: 'ข้ามไปเนื้อหา', search: 'ค้นหา', clear: 'ล้างคำค้น', kinds: 'หมวด', today: 'หยิบมาให้วันนี้',
    phs: 'ย่อรูป แข่งรถ เพลงฝนตก', recent: 'เปิดล่าสุด', fresh: 'มาใหม่',
    hplay: 'เล่นเกม', hlearn: 'เรียนรู้แบบสนุก', huse: 'เครื่องมือที่ใครก็ใช้ได้', hlisten: 'ฟังเพลง', hlook: 'ดูภาพ', hread: 'อ่านบทความ', hdev: 'สำหรับนักพัฒนา', all: n => `ดูทั้งหมด ${n}`, more: n => `ดูต่ออีก ${n}`,
    found: (n, q) => `เจอ ${n} อย่างสำหรับ “${q}”`, none: q => `ไม่เจออะไรที่ตรงกับ “${q}”`, hint: 'ลองคำสั้นลง หรือ', back: 'กลับหน้าแรก', swapped: q => `แป้นพิมพ์น่าจะสลับภาษาอยู่ เลยค้นหา “${q}” ให้`,
    foot: 'ทั้งหมดนี้ทำโดย Thiraphat กับ Claude เปิดใช้ฟรี ไม่มีโฆษณา', about: 'เกี่ยวกับ Thiraphat', player: 'ตัวเล่นเพลง', next: 'เพลงถัดไป', volume: 'ความดัง', filter: 'กรองรายการ', every: 'ทั้งหมด', luck: { play: 'สุ่มเกมให้หน่อย', listen: 'สุ่มเพลง', look: 'สุ่มภาพให้ดู', dev: 'สุ่มเครื่องมือ' }, start: t => 'เล่นเพลง ' + t, stop: 'หยุดเพลง', wait: 'กำลังโหลดเพลง', fail: 'โหลดเพลงไม่ได้ ลองกดอีกครั้ง', nodata: 'โหลดรายการไม่ได้ ลองรีเฟรชหน้านี้' },
  en: { tag: 'Homemade games, songs, pictures and handy things. Pick a letter you like and step in.', front: 'Home', play: 'Games', use: 'Tools', listen: 'Music', look: 'Pictures', read: 'Articles', dev: 'For developers', devs: 'Dev', uses: 'Tools', skip: 'Skip to content', search: 'Search', clear: 'Clear search', kinds: 'Sections', today: "Today's picks",
    phs: 'Try racing, PDF, rainy music', recent: 'Opened recently', fresh: 'New here',
    hplay: 'Games', hlearn: 'Learn something', huse: 'Tools anyone can use', hlisten: 'Music', hlook: 'Pictures', hread: 'Articles', hdev: 'For developers', all: n => `See all ${n}`, more: n => `Show ${n} more`,
    found: (n, q) => `${n} ${n === 1 ? 'match' : 'matches'} for “${q}”`, none: q => `Nothing matches “${q}”`, hint: 'Try a shorter word, or', back: 'go back to the start', swapped: q => `Your keyboard looked like it was in the other language, so this is a search for “${q}”`,
    foot: 'All of it is made by Thiraphat with Claude. Free, with no ads.', about: 'About Thiraphat', player: 'Music player', next: 'Next song', volume: 'Volume', filter: 'Filter the list', every: 'All', luck: { play: 'Pick a game for me', listen: 'Shuffle', look: 'Show me any picture', dev: 'Pick any tool' }, start: t => 'Play ' + t, stop: 'Stop the music', wait: 'Loading the song', fail: 'The song did not load. Press again to retry.', nodata: 'The list did not load. Try refreshing the page.' },
};
const KINDS = ['play', 'use', 'listen', 'look', 'read', 'dev'];
// Filters inside a section: address, English, Thai, and the tags, moods or series that belong to it
const GROUPS = {
  play: [['big', 'Big 3D games', 'เกม 3D ตัวใหญ่', i => i.big], ['3d', 'All 3D', '3D ทั้งหมด', '3d'], ['arcade', 'Arcade', 'อาร์เคด', 'arcade action'], ['puzzle', 'Puzzle', 'พัซเซิล', 'puzzle'], ['learn', 'Learn', 'เรียนรู้', 'learn']],
  listen: [['lofi', 'Lofi', 'โลไฟ', 'lofi,chillhop,jazz-hop,boom-bap,trip-hop'], ['calm', 'Calm and sleep', 'สงบ ก่อนนอน', 'calm,ambient,sleepy,lullaby,gentle,serene,hushed,dreamy,drowsy,tender,still,airy,piano,slow'],
    ['thai', 'Thai', 'ไทย', 'thai,thai classical,isan,mor lam,phin,lanna,luk thung,kantrum,ramwong,nora,songs for life,likay'],
    ['dance', 'Dance', 'เต้น', 'EDM,house,trance,dubstep,synthwave,eurobeat,dance,disco,future bass,progressive house,big room,electro house,melodic techno,hardcore,psytrance,drum & bass,breakbeat,synth-pop,party'],
    ['jazz', 'Jazz and bossa', 'แจ๊ส บอสซา', 'jazz,jazzy,swing,big band,bossa nova,bossa,soul-jazz,lounge,blues,samba,tango'],
    ['sunny', 'Bright', 'สดใส', 'sunny,playful,bright,upbeat,lively,cheerful,cute,breezy,sweet,summery,uplifting,candy pop,silly'],
    ['battle', 'Battle and boss', 'ต่อสู้ บอส', 'battle,boss,final boss,epic,action,heavy,intense,tense,metal,driving,heroic,industrial'],
    ['dark', 'Dark', 'หลอน มืด', 'dark,eerie,horror,dread,gothic,mystery,noir,dungeon,stealth'],
    ['world', 'Around the world', 'รอบโลก', 'folk,folk rock,acoustic,japanese,celtic,western,desert,reggae,ska,dub,flamenco,sea shanty,guzheng,afrobeat,bluegrass,gospel,gamelan,bhangra,cumbia,samba,tango,polka,medieval,hawaiian,klezmer,honky-tonk']],
  look: ['Algorithm|อัลกอริทึม', 'Landscape|ทิวทัศน์', 'Graphic design|กราฟิก', 'Illustration|ภาพประกอบ', 'Geometry|เรขาคณิต', 'Botanical|พืชพรรณ', 'Animals|สัตว์', 'Architecture|สถาปัตยกรรม', 'Science|วิทยาศาสตร์', 'Story|เรื่องเล่า', 'Objects|สิ่งของ']
    .map(x => x.split('|')).map(([en, th]) => [en.toLowerCase().replace(' ', '-'), en, th, i => i.w === en]),
  dev: [['debug', 'Debugging', 'ดีบัก', 'debug'], ['api', 'API and data', 'API และข้อมูล', 'api db'], ['ts', 'TypeScript', 'TypeScript', 'ts'], ['test', 'Testing', 'เทสต์', 'test'], ['ci', 'Git, CI and Docker', 'Git, CI, Docker', 'ci'],
    ['perf', 'Performance', 'ความเร็ว', 'perf'], ['sec', 'Security', 'ความปลอดภัย', 'sec'], ['deps', 'Dependencies', 'แพ็กเกจ', 'deps'], ['page', 'CSS, SEO and a11y', 'CSS, SEO, a11y', 'css seo a11y'], ['text', 'Text and i18n', 'ข้อความและภาษา', 'i18n'], ['ui', 'UI parts', 'ชิ้นส่วน UI', 'ui']],
};
for (const k in GROUPS) for (const g of GROUPS[k]) if (typeof g[3] === 'string') {
  const want = new Set(g[3].split(k === 'listen' ? ',' : ' '));
  g[3] = k === 'listen' ? i => i.sec && i.s.split(', ').some(m => want.has(m)) : i => (i.g ?? '').split(' ').some(t => want.has(t));
}
const PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="f" d="M7 4.5v15l12.5-7.5z"/></svg>', STOP = '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="f" d="M6 6h12v12H6z"/></svg>';
const DICE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7h3.5c5 0 6 10 11 10H21M3 17h3.5c1.8 0 3-1.3 4-2.9M13.5 9.9c1-1.6 2.2-2.9 4-2.9H21M18.5 4.5 21 7l-2.5 2.5M18.5 14.5 21 17l-2.5 2.5"/></svg>';
const GLYPH = {
  front: '<path d="M4 11.5 12 4l8 7.5V20h-5.5v-5.5h-5V20H4z"/>', play: '<path d="M7 5v14l11.5-7z"/>',
  use: '<path d="M4 8h9M19 8h1M4 16h1M11 16h9"/><circle cx="16" cy="8" r="2.5"/><circle cx="8" cy="16" r="2.5"/>',
  look: '<rect x="4" y="5" width="16" height="14" rx="2"/><path d="m5 17 5-5 4 4 2-2 4 3"/>',
  listen: '<path d="M9 18V6l11-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/>',
  read: '<path d="M5 4h14v16H5zM9 9h6M9 13h6"/>', dev: '<path d="m8 7-5 5 5 5M16 7l5 5-5 5"/>' };
const glyph = k => `<svg viewBox="0 0 24 24" aria-hidden="true">${GLYPH[k]}</svg>`;

let lang = store.get('lang', null) ?? ((navigator.language || '').toLowerCase().startsWith('th') ? 'th' : 'en');
let L = T[lang], items = [], by = {}, st = { k: '', g: '', q: '' }, limit = 60;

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
const block = (k, list, head, more = '', cls = '', rows = asRows(k)) => `<section class="${k}"><div class="head"><h2>${esc(head)}</h2>${more}</div>${rows ? `<ul class="rows">${list.map(row).join('')}</ul>` : `<ul class="grid ${cls}">${list.map(card).join('')}</ul>`}</section>`;
const allLink = k => `<a href="#${k}">${esc(L.all(by[k].length))}</a>`;

// ---------- today: the same picks for everyone, new ones each day ----------
const now = new Date(), dayNo = Math.floor(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 864e5);
const gcd = (a, b) => b ? gcd(b, a % b) : a;
const daily = (list, salt) => { let step = Math.max(1, Math.floor(list.length * .38)); while (gcd(step, list.length) > 1) step++; return list[(dayNo * step + salt) % list.length]; };
const picks = () => ({ game: daily(by.play.filter(i => i.big), 0), art: daily(by.look.filter(i => i.kb < 150), 2), tune: daily(by.listen.filter(i => i.sec && !i.once), 5), tool: daily(by.use, 1) });

function today() {
  const { game, art, tune, tool } = picks();
  const wide = game.img.replace('/covers/', '/covers/doors/');
  $('today').innerHTML = `<div class="head"><h2>${esc(L.today)}</h2></div><div class="picks"><a class="a" data-key="${key(game)}" href="${esc(link(game))}"><img src="${esc(BASE + wide)}" alt="" fetchpriority="high"><span class="cap"><b>${esc(game.t)}</b><small>${esc(sub(game))}</small></span></a>
<a class="b" data-key="${key(art)}" href="${esc(link(art))}"><img src="${esc(pic(art))}" alt=""><span class="cap"><b>${esc(title(art))}</b></span></a>
<a class="d" data-key="${key(tool)}" href="${esc(link(tool))}"><img src="${esc(pic(tool))}" alt=""><span><b>${esc(title(tool))}</b><small>${esc(sub(tool))}</small></span></a>
<button type="button" class="c" data-song="${esc(tune.id)}" aria-label="${esc(L.start(tune.t))}"><span class="btn ic2">${PLAY}</span><span><b>${esc(tune.t)}</b><small>${esc(tune.s)}</small></span></button></div>`;
}

// the newest thing of each kind, so one busy day of songs does not fill the row
const newest = k => by[k].reduce((a, b) => (b.date || '') > (a.date || '') ? b : a);
const fresh = () => KINDS.map(newest).sort((a, b) => (b.date || '').localeCompare(a.date || ''));

// sites that teach something would drown among the games
const learn = () => items.filter(i => i.id === 'touch-type' || (i.g ?? '').split(' ').includes('learn')).reverse();

function home() {
  const find = new Map(items.map(i => [key(i), i])), rec = store.get('recent', []).map(k => find.get(k)).filter(Boolean).slice(0, 6);
  const { game, tune, art } = picks(), up = new Set([...fresh(), game, tune, art]), not = l => l.filter(i => !up.has(i));
  const small = by.play.filter(i => !i.big), big = not(by.play.filter(i => i.big));
  return '<div class="home">' + [
    rec.length ? block('mix', rec, L.recent, '', 'six') : '',
    block('mix', fresh(), L.fresh, '', 'six'),
    block('mix', learn().slice(0, 4), L.hlearn),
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
  if (!list.length) { $('status').textContent = L.none(st.q); return `<section class="nothing">${lostArt()}<h2>${esc(L.none(st.q))}</h2><p class="none">${esc(L.hint)} <button type="button" id="back">${esc(L.back)}</button></p></section>`; }
  $('status').textContent = L.found(list.length, shown);
  if (list.length <= 12 && !list.every(i => asRows(i.k))) return note + block('mix', list, L.found(list.length, shown));
  const groups = []; for (const i of list) { let g = groups.find(x => x.k === i.k); if (!g) groups.push(g = { k: i.k, l: [] }); g.l.push(i); }
  return `<p class="hint" aria-hidden="true">${esc(L.found(list.length, shown))}</p>${note}` + groups.map(g => block(g.k, g.l, L['h' + g.k])).join('');
}
const inGroup = () => { const g = GROUPS[st.k]?.find(g => g[0] === st.g); return g ? by[st.k].filter(g[3]) : by[st.k]; };
const chip = (id, name, n) => `<button type="button" data-g="${id}" aria-pressed="${st.g === id}">${esc(name)} <small>${n}</small></button>`;
const facets = k => !GROUPS[k] ? '' : `<div class="facets" role="group" aria-label="${esc(L.filter)}">${chip('', L.every, by[k].length)}${GROUPS[k].map(g => [g, by[k].filter(g[3]).length]).filter(x => x[1]).map(([g, n]) => chip(g[0], lang === 'th' ? g[2] : g[1], n)).join('')}</div>`;
function kindView(k) {
  const l = inGroup(), rest = l.length - limit; $('status').textContent = st.g ? L.all(l.length) : '';
  const luck = L.luck[k] ? `<button type="button" class="luck" id="luck">${DICE}${esc(L.luck[k])}</button>` : '';
  return `<div class="plain ${k}">` + block(k, l.slice(0, limit), L['h' + k], luck, '', k === 'dev' ? false : undefined).replace('<ul', () => facets(k) + '<ul') + (rest > 0 ? `<button type="button" class="more" id="more">${esc(L.more(rest))}</button>` : '') + '</div>';
}

// ---------- draw ----------
// the crew is drawn once per language, so typing in the search box does not restart anyone
function crew() {
  $('kinds').innerHTML = KINDS.map(k => `<a href="#${k}" data-k="${k}" class="stage" style="--d:.1;--p:.5">${crewArt(k)}<span class="cap"><b>${esc(L[k])}</b><b class="sh">${esc(k === 'dev' ? L.devs : k === 'use' ? L.uses : L[k])}</b> <small>${by[k].length}</small></span></a>`).join('');
  wake($('kinds'));
}
function draw() {
  const front = !st.q && !st.k;
  $('today').hidden = !front; $('clear').hidden = !$('q').value;
  document.body.classList.toggle('front', front); document.body.dataset.k = st.q ? '' : st.k;
  for (const e of $('kinds').children) st.k === e.dataset.k && !st.q ? e.setAttribute('aria-current', 'page') : e.removeAttribute('aria-current');
  if (front) { today(); $('status').textContent = ''; }
  $('view').innerHTML = st.q ? results() : st.k ? kindView(st.k) : home();
  document.title = (st.q || (st.k && L['h' + st.k]) ? (st.q || L['h' + st.k]) + ' · ' : '') + 'Thira Hub';
  for (const e of [$('kinds').querySelector('[aria-current]'), $('view').querySelector('.facets [aria-pressed=true]')]) if (e) e.parentNode.scrollLeft = e.offsetLeft - e.parentNode.offsetLeft - (e.parentNode.clientWidth - e.offsetWidth) / 2;
  wake($('view')); mark();
}
function words() {
  L = T[lang]; document.documentElement.lang = lang;
  for (const e of document.querySelectorAll('[data-t]')) e.textContent = L[e.dataset.t];
  for (const e of document.querySelectorAll('[data-l]')) e.setAttribute('aria-label', L[e.dataset.l]);
  $('lang').textContent = lang === 'th' ? 'English' : 'ไทย'; $('lang').lang = lang === 'th' ? 'en' : 'th';
  $('q').placeholder = L.phs;
}
function fromUrl() { const [k, g] = location.hash.slice(1).split('/'); st = { k: KINDS.includes(k) ? k : '', g: GROUPS[k]?.some(x => x[0] === g) ? g : '', q: new URLSearchParams(location.search).get('q')?.trim() ?? '' }; $('q').value = st.q; limit = history.state?.limit ?? 60; draw(); }
function setQuery(q) { st = { k: '', g: '', q: q.trim() }; history.replaceState(null, '', location.pathname + (st.q ? '?q=' + encodeURIComponent(st.q) : '')); draw(); }
const goHome = () => { $('q').value = ''; setQuery(''); scrollTo(0, 0); };

// ---------- music: the real thira-music player, loaded the first time a song is pressed ----------
// "Next" stays inside the list the song was pressed in
const loops = l => l.filter(i => i.sec && !i.once);
const songsHere = () => { const l = loops(st.q ? lookup(st.q) : st.k === 'listen' ? inGroup() : []); return l.length > 1 ? l : loops(by.listen); };
const shuffled = l => { l = [...l]; for (let n = l.length; n > 1;) { const m = Math.floor(Math.random() * n--); [l[n], l[m]] = [l[m], l[n]]; } return l; };
let queue = [], ctx = null, player = null, current = null, engine = null, ticket = 0, state = 'off', volume = store.get('vol', .8);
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
function next() { const n = queue.indexOf(current); start(queue[(n + 1) % queue.length].id); }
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
const opened = k => store.set('recent', [k, ...store.get('recent', []).filter(x => x !== k)].slice(0, 12));
document.addEventListener('click', e => {
  const s = e.target.closest('[data-song]'), a = e.target.closest('a[data-key]');
  if (s) return current?.id === s.dataset.song && (state === 'on' || state === 'wait') ? halt() : (queue = songsHere(), void start(s.dataset.song));
  if (a) opened(a.dataset.key);
  const g = e.target.closest('[data-g]');
  if (g) {
    st.g = g.dataset.g; limit = 60; history.replaceState(null, '', '#' + st.k + (st.g ? '/' + st.g : '')); draw();
    if ($('view').getBoundingClientRect().top < 0) $('view').scrollIntoView();
    $('view').querySelector(`[data-g="${st.g}"]`).focus({ preventScroll: true });
  }
  if (e.target.closest('#luck')) {
    if (st.k === 'listen') { const l = loops(inGroup()); queue = shuffled(l.length ? l : loops(by.listen)); start(queue[0].id); }
    else { const l = inGroup(), i = l[Math.floor(Math.random() * l.length)]; opened(key(i)); location.href = link(i); }
  }
  if (e.target.id === 'back') goHome();
  if (e.target.id === 'more') { const n = limit; limit += 60; history.replaceState({ limit }, ''); draw(); $('view').querySelectorAll('li>*')[n]?.focus({ preventScroll: true }); }
});
for (const [ev, on] of [['pointerover', true], ['pointerout', false], ['focusin', true], ['focusout', false]]) $('kinds').addEventListener(ev, e => { const a = e.target.closest('a'); if (a && !(e.relatedTarget && a.contains(e.relatedTarget))) a.classList.toggle('cheer', on); });
$('kinds').addEventListener('click', e => { if (st.q && e.target.closest('a')) { e.preventDefault(); history.pushState(null, '', location.pathname + e.target.closest('a').hash); fromUrl(); } });
$('home').addEventListener('click', e => { e.preventDefault(); goHome(); });
$('q').addEventListener('input', () => setQuery($('q').value));
$('clear').addEventListener('click', () => { goHome(); $('q').focus(); });
$('find').addEventListener('submit', e => { e.preventDefault(); $('view').querySelector('li>*')?.focus(); });
$('lang').addEventListener('click', () => { lang = lang === 'th' ? 'en' : 'th'; store.set('lang', lang); words(); crew(); draw(); });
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
  // letters are traced from the font, so give it a moment to arrive
  const font = Promise.race([document.fonts.load('700 100px Mitr', 'กdB').catch(() => {}), new Promise(r => setTimeout(r, 2500))]);
  items = await (await fetch('hub.json')).json(); await font;
  for (const k of KINDS) by[k] = items.filter(i => i.k === k);
  by.listen.sort((a, b) => !!a.sec - !!b.sec || b.date.localeCompare(a.date)); // Lofi Room, then the newest songs
  items.forEach(index); crew(); fromUrl();
} catch (e) { console.error(e); $('view').innerHTML = `<p class="none">${esc(L.nodata)}</p>`; }
