/* The crew: one rubber letter for each section, standing on the key that opens it.
   cast.js and rubber.js are plain copies from thira-learning. */
const BLUE = '#2f9bea', PINK = '#ff8fae', GREEN = '#43b873';
const box = (x, y, w, h, f, r = 0, a = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${a}/>`;
const CREW = {
  play: () => `${actor('d', { x: 44, y: 170, h: 112, fill: PAPER, legs: RED, beak: RED, leg: 0.24, hat: 'cap', cls: 'star', mood: 'hop' })}
    <g transform="translate(152 122) rotate(8)">${box(-31, -17, 62, 36, INK, 15)}<path d="M-22 1h14M-15-6v14" stroke="${PAPER}" stroke-width="5"/><circle cx="12" cy="5" r="5" fill="${RED}"/><circle cx="21" cy="-4" r="5" fill="${PINK}"/></g>`,
  use: () => `${actor('B', { x: 42, y: 170, h: 116, leg: 0.22, legs: RED, beak: PAPER, hat: 'bowler', cls: 'star', mood: 'cook' })}
    <g transform="translate(166 126) rotate(18)"><path d="M0 38V-14" stroke="${RED}" stroke-width="15" stroke-linecap="round"/><path d="M-13-46v18q0 12 13 12t13-12v-18" fill="none" stroke="${PAPER}" stroke-width="12"/></g>`,
  listen: () => `${actor('ห', { x: 54, y: 170, h: 116, fill: RED, legs: INK, beak: PAPER, leg: 0.24, cls: 'star', mood: 'bath' })}
    ${[[30, 0], [16, 1.1]].map(([x, d]) => `<g class="tune" style="animation-delay:-${d}s"><path d="M${x} 92v-32l20-5v30" fill="none" stroke="${INK}" stroke-width="5"/><ellipse cx="${x - 6}" cy="93" rx="8" ry="6" fill="${INK}"/><ellipse cx="${x + 14}" cy="86" rx="8" ry="6" fill="${INK}"/></g>`).join('')}`,
  look: () => `<path d="M46 170L64 72 82 170" fill="none" stroke="${INK}" stroke-width="7" stroke-linecap="round"/>${box(22, 58, 76, 66, PAPER, 3)}<circle cx="78" cy="77" r="9" fill="${RED}"/><path d="M22 121l22-30 18 20 12-12 24 25H22z" fill="${GREEN}"/>
    ${actor('ย', { x: 112, y: 170, h: 108, fill: PAPER, legs: RED, leg: 0.22, hat: 'bun', specs: true, hold: 'finger', cls: 'star', mood: 'driver' })}`,
  read: () => `${box(16, 130, 84, 9, INK, 2)}${box(26, 138, 9, 32, INK)}${box(82, 138, 9, 32, INK)}<path d="M36 98l8 32h46v-6H52l-7-26z" fill="${PAPER}"/>
    ${actor('ก', { x: 106, y: 170, h: 114, leg: 0.26, hat: 'comb', tail: INK, cls: 'star', mood: 'typing' })}`,
  dev: () => `${actor('บ', { x: 24, y: 170, h: 112, fill: PAPER, leg: 0.2, legs: RED, beak: RED, brow: 'mad', cls: 'star', mood: 'grumpy' })}
    ${box(120, 86, 72, 52, INK, 5)}<path d="M142 100l-11 12 11 12M168 100l11 12-11 12M160 97l-10 30" fill="none" stroke="${YOLK}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>${box(150, 138, 12, 22, INK)}${box(132, 160, 48, 10, INK, 2)}`,
};
const crewArt = (k) => `<svg viewBox="0 0 200 172" aria-hidden="true">${CREW[k]()}</svg>`;
const lostArt = () => `<svg class="lost stage" style="--d:.7" viewBox="0 0 320 190" aria-hidden="true">${actor('ก', { x: 120, y: 186, h: 140, leg: 0.26, hat: 'comb', tail: INK, cls: 'star', mood: 'scared' })}</svg>`;
