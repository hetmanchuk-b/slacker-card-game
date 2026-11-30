// Original Variant A artwork source. Asset-only dedication: CC0-1.0.
// Review proof only: no imports into the game and no access to game state.
import { mkdir, writeFile } from 'node:fs/promises';

const root = new URL('./', import.meta.url);
const ranks = ['6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'];
const suits = ['hearts', 'diamonds', 'clubs', 'spades'];
const stock = '#fffcf3';
const navy = '#243b53';
const red = '#a12832';
const black = '#191919';
const suitPaths = {
  hearts: 'M0 9 C-3 5 -10 0 -10 -5 C-10 -12 -2 -13 0 -7 C2 -13 10 -12 10 -5 C10 0 3 5 0 9Z',
  diamonds: 'M0 -12 L8 0 L0 12 L-8 0Z',
  clubs: 'M-2 4 C-14 12 -14 -7 -5 -4 C-12 -17 12 -17 5 -4 C14 -7 14 12 2 4 L4 12 H-4Z',
  spades:
    'M0 -12 C-3 -7 -11 -2 -10 3 C-9 9 -3 9 -1 5 L-3 12 H3 L1 5 C3 9 9 9 10 3 C11 -2 3 -7 0 -12Z',
};
// Original sturdy, lightly serifed rank strokes in a 10×16 design box.
const glyphPaths = {
  0: 'M5 1 C0 1 0 15 5 15 C10 15 10 1 5 1Z',
  1: 'M2 4 L6 1 V15 M2 15 H10',
  6: 'M9 2 C0 -3 -2 15 5 15 C11 15 11 6 5 7 C3 7 1 9 1 10',
  7: 'M1 1 H10 L4 15 M1 1 V4 M2 15 H6',
  8: 'M5 1 C-1 1 0 7 5 8 C12 9 11 15 5 15 C-1 15 -2 9 5 8 C11 7 11 1 5 1Z',
  9: 'M1 14 C10 19 12 1 5 1 C-1 1 -1 10 5 9 C7 9 9 7 9 6',
  J: 'M3 1 H11 M8 1 V11 C8 17 0 17 0 11',
  Q: 'M5 1 C-1 1 -1 15 5 15 C11 15 11 1 5 1Z M5 11 L11 17',
  K: 'M1 1 V15 M8 1 L1 9 L10 15 M-1 1 H3 M-1 15 H3 M7 1 H11',
  A: 'M0 15 L5 1 L10 15 M2 10 H8 M-1 15 H2 M8 15 H11',
};
const inkFor = (suit) => (suit === 'hearts' || suit === 'diamonds' ? red : black);
const pip = (suit, x, y, scale, rotate = 0, body = false) =>
  `<path${body ? ' data-pip="body"' : ''} d="${suitPaths[suit]}" transform="translate(${x} ${y}) rotate(${rotate}) scale(${scale})"/>`;
const glyph = (rank) =>
  [...rank]
    .map((char, index) => `<path d="${glyphPaths[char]}" transform="translate(${index * 12} 0)"/>`)
    .join('');
const base = () =>
  `<rect x="0.4" y="0.4" width="99.2" height="139.2" rx="6" fill="${stock}" stroke="#c5bbad" stroke-width="0.8"/>`;
const svg = (title, width, height, viewBox, body, attributes = '') =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="${viewBox}" role="img" aria-label="${title}" ${attributes}><title>${title}</title>${body}</svg>\n`;
const save = (file, value) => writeFile(new URL(file, root), value);

function indices(rank, suit) {
  const ink = inkFor(suit);
  const index = `<g fill="none" stroke="${ink}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" transform="translate(${rank === '10' ? 5 : 8} 7) scale(${rank === '10' ? 0.95 : 1})">${glyph(rank)}</g><g fill="${ink}">${pip(suit, 13, 32, 0.43)}</g>`;
  return `<g data-index="top">${index}</g><g data-index="bottom" transform="translate(100 140) rotate(180)">${index}</g>`;
}

function numberedPips(rank, suit) {
  const n = Number(rank);
  const rows = n <= 8 ? [35, 70, 105] : [32, 57, 83, 108];
  const points = rows.flatMap((y) => [33, 67].map((x) => [x, y]));
  if (n === 7) points.push([50, 52]);
  if (n === 8) points.push([50, 52], [50, 88]);
  if (n === 9) points.push([50, 70]);
  if (n === 10) points.push([50, 44], [50, 96]);
  return `<g fill="${inkFor(suit)}">${points.map(([x, y]) => pip(suit, x, y, n >= 9 ? 0.56 : 0.65, y > 70 ? 180 : 0, true)).join('')}</g>`;
}

function court(rank, suit) {
  const accent = rank === 'Q' ? red : navy;
  const outline = '#34302c';
  const hair =
    rank === 'Q'
      ? '<path d="M40 35 Q38 37 38 51 L43 54 L44 37 M56 37 L57 54 L62 51 Q62 37 60 35" fill="#6d4931"/>'
      : '<path d="M41 36 Q40 27 50 28 Q60 28 59 36 L56 33 L43 35Z" fill="#6d4931"/>';
  const headwear =
    rank === 'J'
      ? `<path d="M39 33 L41 26 L58 24 L62 32Z" fill="${accent}"/><path d="M55 25 Q61 14 65 19 Q66 23 57 28" fill="#9b743d"/>`
      : `<path d="M40 32 L38 24 L44 27 L50 ${rank === 'K' ? '19' : '22'} L56 27 L62 24 L60 32Z" fill="#d9c392" stroke="${outline}" stroke-width="0.9"/>${rank === 'K' ? '<path d="M50 13 V21 M47 16 H53" fill="none" stroke="#34302c" stroke-width="1.2"/>' : '<circle cx="50" cy="25" r="1.2" fill="#a12832"/>'}`;
  const accessory =
    rank === 'K'
      ? '<path d="M68 66 V38 L70 33 L72 38 V66 M65 61 H75" fill="#d6d0c3" stroke="#34302c" stroke-width="0.9"/>'
      : rank === 'Q'
        ? '<path d="M68 64 V46 M68 53 L64 50" fill="none" stroke="#34302c" stroke-width="0.9"/><path d="M68 47 C58 45 64 39 68 43 C69 36 76 40 71 44 C79 45 72 51 68 47Z" fill="#a12832"/>'
        : '<path d="M67 66 L71 44 M68 56 L72 57" fill="none" stroke="#34302c" stroke-width="1.2"/>';
  const half = `<g stroke-linejoin="round"><path d="M28 69 L32 56 L43 51 H57 L66 56 L73 69Z" fill="${accent}" stroke="${outline}" stroke-width="0.9"/><path d="M34 57 L43 69 M66 57 L57 69 M43 52 L50 63 L57 52 M50 63 V70" fill="none" stroke="${stock}" stroke-width="1.3"/>${hair}<path d="M43 36 Q50 31 57 36 V45 Q56 50 50 52 Q44 50 43 45Z" fill="${stock}" stroke="${outline}" stroke-width="0.9"/><path d="M45 39 H47 M53 39 H55 M50 40 L49 44 H51 M47 47 Q50 49 53 47" fill="none" stroke="${outline}" stroke-width="0.85"/>${rank === 'K' ? '<path d="M44 46 L50 50 L56 46 L54 53 L50 56 L46 53Z" fill="#6d4931"/>' : ''}${headwear}${accessory}<g fill="${stock}">${pip(suit, 50, 60, 0.23)}</g></g>`;
  return `<g data-court="${rank}"><rect x="24" y="19" width="52" height="102" rx="0.8" fill="none" stroke="${accent}" stroke-width="0.7"/><g data-court-half="top">${half}</g><g data-court-half="bottom" transform="translate(100 140) rotate(180)">${half}</g><path d="M25 70 H75" stroke="${accent}" stroke-width="0.7"/></g>`;
}

function face(rank, suit) {
  const body = /^\d/.test(rank)
    ? numberedPips(rank, suit)
    : rank === 'A'
      ? `<g fill="${inkFor(suit)}">${pip(suit, 50, 70, 1.6, 0, true)}</g>`
      : court(rank, suit);
  return `<g data-rank="${rank}" data-suit="${suit}" data-ink="${inkFor(suit)}">${base()}${body}${indices(rank, suit)}</g>`;
}

function back() {
  // Generate precisely one half, then rotate it. No seed, ID, suit or rank input.
  let half = '';
  for (let y = 20; y < 70; y += 10) {
    for (let x = 20; x <= 80; x += 10) {
      half += `<path d="M${x} ${y - 2.8} l2.8 2.8 l-2.8 2.8 l-2.8 -2.8Z"/>`;
    }
  }
  return `${base()}<rect x="5" y="5" width="90" height="130" rx="2.5" fill="${navy}"/><g stroke="#d1d8db" stroke-width="0.55" fill="none"><g data-back-half="top">${half}</g><g data-back-half="bottom" transform="translate(100 140) rotate(180)">${half}</g><path d="M10 10 H90 V130 H10Z" stroke="${stock}" stroke-width="0.9"/><path d="M14 14 H86 V126 H14Z" stroke="${stock}" stroke-width="0.5"/><path d="M20 70 h60" stroke="${navy}"/></g>`;
}

function wood() {
  let grain = '';
  for (let row = -2; row <= 66; row++) {
    const phase = (row * Math.PI) / 8;
    const points = [];
    for (let x = -8; x <= 520; x += 4) {
      const y =
        row * 8 +
        Math.sin((x * Math.PI) / 256 + phase) * 2.6 +
        Math.sin((x * Math.PI) / 128 + phase) * 0.7;
      points.push(`${x},${y.toFixed(3)}`);
    }
    grain += `<polyline points="${points.join(' ')}" stroke="${row % 4 === 0 ? '#68452e' : '#bd8a56'}" stroke-opacity="${row % 4 === 0 ? '0.18' : '0.12'}" stroke-width="${row % 4 === 0 ? '0.9' : '0.65'}" fill="none"/>`;
  }
  return `<defs><radialGradient id="warm" cx="25%" cy="20%" r="90%"><stop offset="0" stop-color="#f2c782" stop-opacity="0.14"/><stop offset="0.6" stop-color="#f2c782" stop-opacity="0"/><stop offset="1" stop-color="#241810" stop-opacity="0.12"/></radialGradient></defs><rect width="512" height="512" fill="#96623d"/><g data-grain="original-deterministic">${grain}</g><rect width="512" height="512" fill="url(#warm)"/>`;
}

function sheet(cardWidth, gap, margin) {
  const scale = cardWidth / 100;
  const cardHeight = Number((cardWidth * 1.4).toFixed(1));
  const width = margin * 2 + ranks.length * cardWidth + (ranks.length - 1) * gap;
  const height = margin * 2 + suits.length * cardHeight + (suits.length - 1) * gap;
  let body = `<rect width="${width}" height="${height}" fill="#29221d"/>`;
  for (const [row, suit] of suits.entries()) {
    for (const [col, rank] of ranks.entries()) {
      const x = margin + col * (cardWidth + gap);
      const y = margin + row * (cardHeight + gap);
      body += `<g data-face="${rank}-${suit}" transform="translate(${x} ${y}) scale(${scale})">${face(rank, suit)}</g>`;
    }
  }
  return svg(
    'Variant A: 36 faces, rows hearts diamonds clubs spades; columns 6 7 8 9 10 J Q K A',
    width,
    height,
    `0 0 ${width} ${height}`,
    body,
    `data-card-width="${cardWidth}" data-card-height="${cardHeight}"`,
  );
}

await mkdir(new URL('faces/', root), { recursive: true });
for (const suit of suits) {
  for (const rank of ranks) {
    await save(
      `faces/${rank}-${suit}.svg`,
      svg(`${rank} of ${suit}; Variant A review proof`, 240, 336, '0 0 100 140', face(rank, suit)),
    );
  }
}
await save(
  'back.svg',
  svg('Variant A shared opaque navy back; review proof', 240, 336, '0 0 100 140', back()),
);
await save(
  'wood.svg',
  svg(
    'Variant A honey oak with restrained warm finish; review proof',
    512,
    512,
    '0 0 512 512',
    wood(),
  ),
);
// Atlas is a proof source, not a chosen raster/GPU format. Exact cells, no gutters.
await save('faces-atlas.svg', sheet(240, 0, 0));
await save('faces-enlarged.svg', sheet(140, 12, 20));
await save('faces-actual.svg', sheet(72, 12, 16));
const surfaces = `<defs><clipPath id="tableClip"><ellipse cx="300" cy="245" rx="250" ry="185"/></clipPath></defs><rect width="1200" height="560" fill="#29221d"/><ellipse cx="300" cy="255" rx="262" ry="197" fill="#583a29"/><g clip-path="url(#tableClip)"><g transform="translate(50 60) scale(0.977 0.723)">${wood()}</g></g><g transform="translate(600 60) scale(2.4)">${back()}</g><g transform="translate(920 60) scale(0.72)">${back()}</g><g transform="translate(1020 60) scale(0.72)">${face('Q', 'hearts')}</g><g transform="translate(920 225) scale(0.72)">${face('10', 'spades')}</g><g transform="translate(1020 225) scale(0.72)">${face('A', 'clubs')}</g>`;
await save(
  'surfaces-proof.svg',
  svg(
    'Variant A wood and rim, enlarged common back and actual-size back and face samples; review proof',
    1200,
    560,
    '0 0 1200 560',
    surfaces,
  ),
);
console.log(
  'Generated 36 faces, shared back/wood, atlas and three review sheets. No runtime integration.',
);
