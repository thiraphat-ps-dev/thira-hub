// Collects everything the hub lists into hub.json. Run: node build.mjs
// Sources: the live repos (git), the public GitHub repo list and the Medium feed. Thai words live in data/words.json.
import { execFileSync, execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const GH = 'https://github.com/thiraphat-ps-dev/';
const run = promisify(execFile), opt = { maxBuffer: 1 << 27, encoding: 'utf8' };
const read = f => JSON.parse(readFileSync(f, 'utf8'));
const words = read('data/words.json'), warn = [];
mkdirSync('.cache', { recursive: true }); mkdirSync('shots', { recursive: true });

// ---------- fetch everything at once ----------
const clone = async (name, checkout) => {
  const dir = '.cache/' + name;
  if (!existsSync(dir)) await run('git', ['clone', '-q', '--filter=blob:none', ...(checkout ? [] : ['--no-checkout']), GH + name + '.git', dir], opt);
  else { await run('git', ['-C', dir, 'fetch', '-q', 'origin'], opt); await run('git', ['-C', dir, checkout ? 'reset' : 'update-ref', ...(checkout ? ['-q', '--hard', 'origin/HEAD'] : ['HEAD', 'origin/HEAD'])], opt); }
};
const get = async (url, type) => { const r = await fetch(url, { headers: { 'user-agent': 'Mozilla/5.0', ...(url.startsWith('https://api.github.com') && process.env.GITHUB_TOKEN ? { authorization: 'Bearer ' + process.env.GITHUB_TOKEN } : {}) } }); if (!r.ok) throw new Error(url + ' ' + r.status); return r[type](); };
const [, , , , repos, feed] = await Promise.all([
  clone('thira-games'), clone('thira-tools'), clone('thira-gallery'), clone('thira-music', true),
  get('https://api.github.com/users/thiraphat-ps-dev/repos?per_page=100', 'json'),
  get('https://medium.com/feed/@thiraphat-ps-dev', 'text').catch(e => { warn.push('Medium feed skipped: ' + e.message); return ''; }),
]);
const show = (repo, file) => execFileSync('git', ['-C', '.cache/' + repo, 'show', 'HEAD:' + file], opt);
// file -> date it was first added
const added = (repo, path) => {
  const m = {}; let d = '';
  for (const l of execFileSync('git', ['-C', '.cache/' + repo, 'log', '--no-renames', '--diff-filter=A', '--name-only', '--format=@%cs', '--', path], opt).split('\n'))
    if (l[0] === '@') d = l.slice(1); else if (l) m[l] = d;
  return m;
};
const text = s => s.replace(/<[^>]+>/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
const items = [];

// ---------- games ----------
const gDates = added('thira-games', 'games');
for (const [, id, attrs, body] of show('thira-games', 'index.html').matchAll(/<a[^>]*href="games\/([^"]+)\/"([^>]*)>(.*?)<\/a>/gs)) {
  const pick = re => text(body.match(re)?.[1] ?? ''), w = words.games[id];
  if (!w) warn.push('no Thai words for game ' + id);
  items.push({ id, k: 'play', t: pick(/<b>(.*?)<\/b>/s), s: pick(/<small>(.*?)<\/small>/s), d: pick(/class="say"><span>(.*?)<\/span>/s) || pick(/class="say">(.*?)<\/span>/s) || pick(/<i>(.*?)<\/i>/s),
    dt: w?.[0], w: w?.[1], g: attrs.match(/data-tags="([^"]*)"/)?.[1], u: `/thira-games/games/${id}/`, img: `/thira-games/covers/${id}.webp`, big: attrs.includes('data-kind') && body.includes('data-l=') ? 1 : undefined, date: gDates[`games/${id}/index.html`] });
}

// ---------- tools, with the little drawing from each card saved as a picture ----------
const born = Object.fromEntries(repos.map(r => [r.name, r.created_at.slice(0, 10)]));
const ink = { page: '#f6f6f4', card: '#fff', well: '#f1f1ee', border: '#e3e3e0', text: '#191919', muted: '#666', accent: '#257de0', red: '#d64541', green: '#2f9e57', amber: '#d99a00', violet: '#7c4dff', teal: '#0b8a8a', ink: '#c9c9c4', ink2: '#dcdcd7', c: '#257de0', sans: 'system-ui,sans-serif', mono: 'ui-monospace,Consolas,monospace' };
const forAll = new Set(['pixel-portrait']);
for (const part of show('thira-tools', 'index.html').split('<article class="tool"').slice(1)) {
  const [, href, name] = part.match(/<h2>.*?href="([^"]+)"[^>]*>(.*?)<\/a><\/h2>/s), id = href.split('/').filter(Boolean).pop(), w = words.tools[id];
  if (!w) warn.push('no Thai words for tool ' + id);
  const tags = part.match(/^[^>]*data-tags="([^"]*)"/)?.[1], every = tags === 'everyone', body = part.slice(part.indexOf('class="body"'));
  let svg = part.match(/<svg class="shot".*?<\/svg>/s)?.[0];
  if (svg) {
    svg = svg.replace('class="shot"', 'xmlns="http://www.w3.org/2000/svg" width="640" height="320"').replace(/var\(--([a-z0-9]+)\)/g, (m, v) => ink[v] ?? (warn.push(`${id}: unknown colour ${v}`), 'gray')).replace(/&nbsp;/g, '\u00a0');
    writeFileSync(`shots/${id}.svg`, svg.replace(/>/, `><rect width="100%" height="100%" fill="${ink.well}"/>`));
  }
  items.push({ id, k: every || forAll.has(id) ? 'use' : 'dev', t: w?.[2] ?? text(name), tt: every ? text(name) : undefined, d: w?.[3] ?? text(body.match(/<p[^>]*>(.*?)<\/p>/s)[1]),
    dt: w?.[0], w: [w?.[1], text(body.match(/class="tags">(.*?)<\/div>/s)?.[1] ?? '')].join(' '), g: every ? undefined : tags, u: href.replace('https://thiraphat-ps-dev.github.io', ''), img: svg ? `shots/${id}.svg` : undefined, date: born[id] });
}

// ---------- music ----------
const mDates = added('thira-music', 'tracks');
const { default: tracks } = await import(pathToFileURL('.cache/thira-music/tracks/index.js'));
const { trackSeconds } = await import(pathToFileURL('.cache/thira-music/src/engine.js'));
for (const t of tracks) {
  const file = [`tracks/${t.id}.js`]; if (!mDates[file[0]]) warn.push('no file for track ' + t.id);
  items.push({ id: t.id, k: 'listen', t: t.title, s: t.mood.join(', '), d: t.use, w: t.mood.map(m => words.moods[m]).filter(Boolean).join(' '), u: `/thira-music/#${t.id}`, sec: Math.round(trackSeconds(t)), once: t.loop === false ? 1 : undefined, date: mDates[file[0]] });
}

// ---------- art ----------
for (const a of JSON.parse(show('thira-gallery', 'works.json')))
  items.push({ id: a.slug, k: 'look', t: a.title, tt: a.titleTh, s: a.style, w: a.series, u: `/thira-gallery/#${a.id}`, img: `/thira-gallery/works/${a.slug}/art.svg`, kb: a.kb, date: a.date });

// ---------- articles: the feed only holds the last ten, so data/articles.json keeps the rest ----------
const known = read('data/articles.json');
const posts = [...feed.matchAll(/<item>(.*?)<\/item>/gs)].map(([, x]) => ({
  t: text(x.match(/<title><!\[CDATA\[(.*?)\]\]>/s)[1]), u: x.match(/<link>([^<?]+)/)[1], at: Date.parse(x.match(/<pubDate>([^<]+)/)[1]) }));
for (const p of posts) { p.id = decodeURIComponent(p.u).match(/([0-9a-f]{10,12})$/)?.[1]; p.th = /[\u0e00-\u0e7f]/.test(p.t); }
for (const e of posts.filter(p => !p.th)) {
  if (known.some(k => k.id === e.id)) continue;
  const th = posts.filter(p => p.th && Math.abs(p.at - e.at) < 36e5).sort((a, b) => Math.abs(a.at - e.at) - Math.abs(b.at - e.at))[0];
  known.push({ id: e.id, date: new Date(e.at).toISOString().slice(0, 10), t: e.t, tt: th?.t, u: e.u, ut: th?.u });
}
known.sort((a, b) => b.date.localeCompare(a.date));
writeFileSync('data/articles.json', JSON.stringify(known, null, 1) + '\n');
for (const a of known) items.push({ ...a, k: 'read' });

items.push(...read('data/extra.json'));
const seen = new Set();
for (const i of items) { const key = i.k + i.id; if (seen.has(key)) warn.push('twice: ' + key); seen.add(key); if (!i.date) warn.push('no date: ' + key); }
const n = {}; for (const i of items) n[i.k] = (n[i.k] ?? 0) + 1;
// A source page that changed its markup would empty a section without an error, so stop before saving a list that shrank a lot.
if (existsSync('hub.json') && !process.argv.includes('--force')) {
  const was = {}; for (const i of read('hub.json')) was[i.k] = (was[i.k] ?? 0) + 1;
  for (const k in was) if ((n[k] ?? 0) < was[k] * .8) { console.error(`Stopped: "${k}" went from ${was[k]} to ${n[k] ?? 0}. Use --force if that is right.`); process.exit(1); }
}
writeFileSync('hub.json', '[\n' + items.map(i => JSON.stringify(i)).join(',\n') + '\n]\n');
console.log(items.length, 'items', n); if (warn.length) console.log('CHECK\n' + warn.join('\n'));
