// Documentation-only visual composition source. Not imported by the application.
// Original illustrative shapes; local system fonts; no final-asset integration.
import { writeFile } from 'node:fs/promises';

const root = new URL('./', import.meta.url);
const ivory = '#fffcf3';
const navy = '#243b53';
const red = '#a12832';
const muted = '#c9bbaa';
const dark = '#29221d';
const suits = { h: '♥', d: '♦', c: '♣', s: '♠' };
const regularHand = ['6h', '9h', 'Qh', '7d', 'Kd', '10c', 'As'];
const allCards = Object.keys(suits).flatMap((suit) =>
  ['6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'].map((rank) => rank + suit),
);
const text = (x, y, value, size = 14, color = ivory, anchor = 'start', weight = 400) =>
  `<text x="${x}" y="${y}" fill="${color}" font-family="Arial, sans-serif" font-size="${size}" font-weight="${weight}" text-anchor="${anchor}">${value}</text>`;
const rect = (x, y, w, h, fill, radius = 8, extra = '') =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${radius}" fill="${fill}" ${extra}/>`;
const button = (x, y, w, label, selected = false) =>
  rect(x, y, w, 44, selected ? '#594632' : '#302822', 9, 'stroke="#7e6b55" stroke-width="0.8"') +
  text(x + w / 2, y + 27, label, 13, ivory, 'middle');

function definitions() {
  let grain = '';
  for (let i = -2; i < 67; i++) {
    const y = i * 15;
    grain += `<path d="M-30 ${y} C180 ${y - 22} 320 ${y + 18} 510 ${y + 3} S850 ${y - 12} 1040 ${y + 4}" stroke="${i % 4 ? '#c59864' : '#52331f'}" stroke-width="${i % 4 ? 0.7 : 1.2}" opacity="${i % 4 ? 0.13 : 0.2}" fill="none"/>`;
  }
  return `<defs>
    <radialGradient id="surround"><stop stop-color="#3b2e23"/><stop offset="1" stop-color="#171410"/></radialGradient>
    <radialGradient id="woodLight" cx="28%" cy="20%" r="90%"><stop stop-color="#b58250"/><stop offset="0.58" stop-color="#96623d"/><stop offset="1" stop-color="#71462b"/></radialGradient>
    <radialGradient id="rimLight" cx="25%" cy="10%" r="90%"><stop stop-color="#8d623f"/><stop offset="0.6" stop-color="#583a29"/><stop offset="1" stop-color="#33251b"/></radialGradient>
    <filter id="tableShadow" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="0" dy="14" stdDeviation="18" flood-color="#090706" flood-opacity="0.65"/></filter>
    <filter id="cardShadow" x="-30%" y="-30%" width="170%" height="180%"><feDropShadow dx="2" dy="4" stdDeviation="2.3" flood-color="#1b120b" flood-opacity="0.5"/></filter>
    <pattern id="grain" width="1000" height="1000" patternUnits="userSpaceOnUse">${grain}</pattern>
    <pattern id="diamonds" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="translate(2 -2)"><path d="M6 3 L9 6 L6 9 L3 6Z" fill="none" stroke="#d0d6db" stroke-width="0.6"/></pattern>
  </defs>`;
}

function face(code) {
  const suit = code.slice(-1);
  const rank = code.slice(0, -1);
  const ink = suit === 'h' || suit === 'd' ? red : '#191919';
  let center = '';
  if (['J', 'Q', 'K'].includes(rank)) {
    const half = `<path d="M27 69 L32 56 L43 51 H57 L68 56 L73 69Z" fill="${rank === 'Q' ? red : navy}"/><path d="M43 34 Q50 29 57 34 V46 L50 52 L43 46Z" fill="${ivory}" stroke="#524638" stroke-width="1"/><path d="M40 33 L38 24 L45 27 L50 20 L55 27 L62 24 L60 33Z" fill="#c6ad76" stroke="#524638"/><path d="M45 39 H47 M53 39 H55 M50 40 V44 M47 47 H53 M34 57 L57 69 M66 57 L43 69" fill="none" stroke="#8d7d67" stroke-width="1"/>`;
    center = `<rect x="24" y="19" width="52" height="102" fill="none" stroke="${ink}" stroke-width="0.7"/>${half}<g transform="translate(100 140) rotate(180)">${half}</g>`;
  } else if (rank === 'A') {
    center = `<text x="50" y="88" text-anchor="middle" font-size="53" fill="${ink}">${suits[suit]}</text>`;
  } else {
    const n = Number(rank);
    const rows = n <= 8 ? [35, 70, 105] : [32, 57, 83, 108];
    const points = rows.flatMap((y) => [33, 67].map((x) => [x, y]));
    if (n === 7) points.push([50, 52]);
    if (n === 8) points.push([50, 52], [50, 88]);
    if (n === 9) points.push([50, 70]);
    if (n === 10) points.push([50, 44], [50, 96]);
    center = points
      .map(
        ([x, y]) =>
          `<g transform="translate(${x} ${y}) rotate(${y > 70 ? 180 : 0})"><text y="6" text-anchor="middle" font-size="22" fill="${ink}">${suits[suit]}</text></g>`,
      )
      .join('');
  }
  const index = `<text x="7" y="21" font-size="19" font-weight="bold" fill="${ink}">${rank}</text><text x="8" y="37" font-size="17" fill="${ink}">${suits[suit]}</text>`;
  return `<g font-family="Georgia, serif">${rect(0, 2, 100, 140, '#c4b9a3', 6)}${rect(0, 0, 100, 140, ivory, 6, 'stroke="#bfb29d" stroke-width="0.7"')}${center}${index}<g transform="translate(100 140) rotate(180)">${index}</g></g>`;
}

function back() {
  return `${rect(0, 2, 100, 140, '#c4b9a3', 6)}${rect(0, 0, 100, 140, ivory, 6)}${rect(5, 5, 90, 130, navy, 3)}${rect(12, 12, 76, 116, 'url(#diamonds)', 1)}${rect(10, 10, 80, 120, 'none', 1, 'stroke="#e1e3df" stroke-width="0.9"')}${rect(15, 15, 70, 110, 'none', 0, 'stroke="#e1e3df" stroke-width="0.45"')}`;
}
const card = (x, y, width, rotation = 0, code = null) =>
  `<g transform="translate(${x} ${y}) rotate(${rotation}) scale(${width / 100})" filter="url(#cardShadow)"><g transform="translate(-50 -70)">${code ? face(code) : back()}</g></g>`;
function pile(x, y, width, count = 3) {
  return Array.from({ length: count }, (_, i) => card(x - i * 1.8, y - i * 2.1, width)).join('');
}
function tablet(cx, cy, rx, ry) {
  return `<ellipse cx="${cx}" cy="${cy + 12}" rx="${rx + 12}" ry="${ry + 12}" fill="#38271b" filter="url(#tableShadow)"/><ellipse cx="${cx}" cy="${cy + 4}" rx="${rx + 10}" ry="${ry + 8}" fill="url(#rimLight)"/><ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#woodLight)"/><ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#grain)"/><ellipse cx="${cx}" cy="${cy}" rx="${rx - 3}" ry="${ry - 3}" fill="none" stroke="#c39766" stroke-opacity="0.25"/>`;
}
function badge(x, y, label, sub, turn = false, mobile = false) {
  const w = mobile ? 84 : 118;
  return (
    rect(
      x - w / 2,
      y - 20,
      w,
      mobile ? 43 : 48,
      '#29221d',
      8,
      `stroke="${turn ? '#e9be70' : '#766047'}" stroke-width="${turn ? 1.6 : 0.7}"`,
    ) +
    text(x, y - 1, label, mobile ? 12 : 14, ivory, 'middle', 600) +
    text(x, y + 16, sub, mobile ? 10 : 12, turn ? '#e9be70' : muted, 'middle')
  );
}
function desktopSeats(n, large = false, dealing = false, procedure = false) {
  let body = '';
  const counts = large
    ? [20, 4, 3, 3]
    : n === 8
      ? [5, 2, 2, 2, 2, 2, 2, 2]
      : dealing
        ? [3, 3, 3, 3]
        : [7, 4, 3, 3];
  for (let i = 0; i < n; i++) {
    const a = (i * Math.PI * 2) / n;
    const vx = -Math.sin(a),
      vy = Math.cos(a);
    let x = 610 + vx * 450,
      y = 440 + vy * 343;
    if (n === 8 && i % 2 === 1) {
      x = i < 4 ? 260 : 960;
      y = i === 1 || i === 7 ? 718 : 162;
    }
    if (i !== 0) {
      for (let k = 0; k < Math.min(3, counts[i]); k++)
        body += card(610 + vx * 340 + (k - 1) * 15, 440 + vy * 275, 56, (-a * 180) / Math.PI);
    }
    if (!large) {
      for (const s of [-1, 1])
        body += card(
          610 + vx * 275 + s * Math.cos(a) * 30,
          440 + vy * 188 + s * Math.sin(a) * 30,
          i === 0 ? 48 : 43,
          (-a * 180) / Math.PI,
        );
    }
    const isTurn = i === 1 && !dealing && !procedure;
    if (i !== 0)
      body += badge(x, y, `Seat ${i + 1}`, `${counts[i]} cards${isTurn ? ' · Turn' : ''}`, isTurn);
  }
  return body;
}
function desktopHand(cards, large = false) {
  let body = '';
  if (large) {
    // A continuous scene-space scroll row, not pagination or compressed tiny cards.
    body += `<defs><clipPath id="handClip"><rect x="128" y="670" width="975" height="151"/></clipPath></defs><g clip-path="url(#handClip)">`;
    cards.forEach((code, i) => {
      body += card(177 + i * 98, 741, 84, 0, code);
    });
    body += '</g>';
    body +=
      button(150, 837, 88, 'Earlier') +
      text(610, 864, 'Seat 1 · you · 20 cards · scroll to reach every card', 14, muted, 'middle') +
      button(1000, 837, 88, 'Later');
  } else {
    cards.forEach((code, i) => {
      const offset = i - (cards.length - 1) / 2;
      body += card(610 + offset * 58, 729 + offset * offset * 2, 84, offset * 5, code);
    });
  }
  return body;
}
function desktopHud(n, mode, large) {
  let body = text(28, 36, 'Penky', 20, ivory, 'start', 600) + button(28, 59, 82, 'Room');
  body += rect(420, 18, 380, 43, '#29221d', 20, 'stroke="#65513d" stroke-width="0.6"');
  body += text(
    610,
    45,
    mode === 'dealing'
      ? 'Dealing'
      : mode === 'procedure'
        ? 'Procedure active · card actions unavailable'
        : `Round ${large ? 2 : n === 8 ? 1 : 3}   ·   Target ${n}   ·   Seat 2 turn`,
    14,
    ivory,
    'middle',
  );
  body += text(1305, 40, 'Connected', 12, muted, 'end');
  body += button(1326, 16, 86, 'Menu');
  body +=
    button(1228, 80, 84, 'Chat', mode === 'chat') +
    button(1320, 80, 92, 'Procedures', mode === 'procedure');
  body += button(24, 836, 108, 'Table details') + button(1298, 836, 114, 'Controls');
  if (!large)
    body += text(
      610,
      876,
      mode === 'dealing' ? 'Seat 1 · you · 3 cards' : `Seat 1 · you · ${n === 8 ? 5 : 7} cards`,
      13,
      muted,
      'middle',
    );
  return body;
}
function panel(mode) {
  let body = rect(
    1120,
    142,
    292,
    630,
    '#29221d',
    14,
    'stroke="#856b4d" stroke-width="0.8" filter="url(#tableShadow)"',
  );
  body +=
    text(1142, 177, mode === 'chat' ? 'Room chat' : 'Claim vote', 19, ivory, 'start', 600) +
    button(1344, 154, 48, 'Close');
  body += `<path d="M1142 212 H1390" stroke="#66513d"/>`;
  if (mode === 'chat') {
    body += text(1142, 245, 'Seat 3', 12, '#e9be70') + text(1142, 270, 'Ready when you are.', 15);
    body += text(1142, 320, 'Seat 2', 12, '#e9be70') + text(1142, 345, 'Nice table.', 15);
    body +=
      text(1142, 596, 'Message', 13, muted) +
      rect(1142, 611, 248, 83, '#1d1915', 8, 'stroke="#74614d"') +
      button(1300, 711, 90, 'Send');
  } else {
    body +=
      text(1142, 248, 'Response required', 14, '#e9be70') +
      text(1142, 284, '00:18 remaining', 24, ivory, 'start', 600);
    body +=
      text(1142, 331, 'Current claim', 13, muted) +
      text(1142, 360, 'Inspect the stated evidence', 14) +
      text(1142, 382, 'before answering.', 14);
    body +=
      button(1142, 421, 248, 'Vote yes') +
      button(1142, 477, 248, 'Vote no') +
      button(1142, 533, 248, 'Vote abstain');
    body +=
      text(1142, 639, 'Only your answer is shown.', 13, muted) +
      text(1142, 663, 'Closing does not pause the timer.', 12, muted);
  }
  return body;
}
function desktop(n = 4, mode = 'play', large = false) {
  const dealing = mode === 'dealing';
  let body = rect(0, 0, 1440, 900, 'url(#surround)', 0) + tablet(610, 440, 466, 403);
  body += desktopSeats(n, large, dealing, mode === 'procedure');
  // Empty zones remain labels, not phantom piles/targets. Synthetic counts total 36.
  if (dealing) {
    body +=
      pile(435, 426, 78, 4) +
      text(435, 514, 'Deck · 16', 13, ivory, 'middle') +
      button(386, 534, 98, 'Draw card');
    body +=
      text(610, 444, 'Table · 0', 13, '#e9d7ba', 'middle') +
      text(815, 444, 'Discard · 0', 13, '#e9d7ba', 'middle');
  } else {
    body += text(395, 438, 'Deck · 0', 13, '#e9d7ba', 'middle');
    const publicCards = large ? ['8c', '9c'] : n === 8 ? ['Ac'] : ['7c', '8c', '9c'];
    publicCards.forEach((code, i) => {
      body += card(590 + i * 23, 421 - i * 6, 78, i * 2, code);
    });
    body += text(610, 505, `Table · ${publicCards.length}`, 13, ivory, 'middle');
    if (n !== 8) body += pile(815, 421, 72, 3);
    body += text(
      815,
      n === 8 ? 438 : 505,
      `Discard · ${large ? 4 : n === 8 ? 0 : 8}`,
      13,
      ivory,
      'middle',
    );
    body += `<g${mode === 'procedure' ? ' opacity="0.45"' : ''}>${button(535, 525, 150, 'Take bottom card')}</g>`;
  }
  body += desktopHand(
    large
      ? allCards.slice(0, 20)
      : dealing
        ? regularHand.slice(0, 3)
        : n === 8
          ? regularHand.slice(0, 5)
          : regularHand,
    large,
  );
  body += desktopHud(n, mode, large);
  if (mode === 'chat' || mode === 'procedure') body += panel(mode);
  return body;
}
function mobile() {
  let body = rect(0, 0, 360, 800, 'url(#surround)', 0);
  body +=
    text(16, 32, 'Round 3 · Target 4', 14, ivory, 'start', 600) +
    text(16, 54, 'Seat 2 turn · Connected', 12, muted) +
    button(278, 16, 66, 'Room');
  body += tablet(180, 300, 169, 146);
  body +=
    badge(180, 116, 'Seat 3', '3 cards', false, true) +
    badge(48, 301, 'Seat 2', '4 cards · Turn', true, true) +
    badge(312, 301, 'Seat 4', '3 cards', false, true);
  for (const [x, y, rotation] of [
    [180, 174, 180],
    [67, 253, -90],
    [293, 253, 90],
  ]) {
    for (let i = 0; i < 3; i++) body += card(x + (i - 1) * 7, y, 28, rotation);
  }
  for (const [x, y, rotation] of [
    [180, 221, 180],
    [110, 351, -90],
    [250, 351, 90],
  ]) {
    for (const offset of [-14, 14]) body += card(x + offset, y, 22, rotation);
  }
  body += text(71, 386, 'Deck · 0', 11, ivory, 'middle');
  ['7c', '8c', '9c'].forEach((code, i) => {
    body += card(164 + i * 14, 311 - i * 3, 44, 0, code);
  });
  body += pile(286, 383, 39, 2) + text(286, 427, 'Discard · 8', 10, ivory, 'middle');
  body += button(105, 451, 150, 'Take bottom card');
  body += card(151, 402, 44) + card(209, 402, 44);
  body += text(180, 514, 'Your stumps · 2', 12, muted, 'middle');
  body += text(180, 552, 'Seat 1 · you', 14, ivory, 'middle', 600);
  // Foreground hand belongs to the same game composition, no website card/button box.
  for (let i = 0; i < regularHand.length; i++)
    body += card(78 + i * 96, 630, 80, 0, regularHand[i]);
  body +=
    button(16, 702, 56, 'Earlier') +
    text(180, 730, 'Your hand · 7 cards', 12, muted, 'middle') +
    button(288, 702, 56, 'Later');
  body +=
    button(12, 752, 64, 'Table') +
    button(84, 752, 56, 'Chat') +
    button(148, 752, 92, 'Procedures') +
    button(248, 752, 100, 'Controls');
  return body;
}

const cases = [
  [
    'desktop-four',
    1440,
    900,
    'Four-player active match; foreground physical hand, minimal HUD, empty deck and opaque discard',
    desktop(4),
  ],
  [
    'desktop-eight',
    1440,
    900,
    'Eight-player active match with stable clockwise seats and a five-card local hand',
    desktop(8),
  ],
  [
    'mobile',
    360,
    800,
    'Narrow four-player composition with full table overview and continuous full-size foreground hand scroll',
    mobile(),
  ],
  [
    'desktop-chat',
    1440,
    900,
    'Chat panel open in the spare screen margin; table and hand composition identical to desktop four',
    desktop(4, 'chat'),
  ],
  [
    'desktop-procedure',
    1440,
    900,
    'Procedure panel with projected illustrative timer and explicit voting; no live turn emphasis',
    desktop(4, 'procedure'),
  ],
  [
    'desktop-large-hand',
    1440,
    900,
    'Twenty-card local hand with full-size continuous scroll and all twenty cards reachable; no pagination',
    desktop(4, 'play', true),
  ],
  [
    'desktop-dealing',
    1440,
    900,
    'Dealing composition showing the physical face-down deck; no next-recipient or turn hint',
    desktop(4, 'dealing'),
  ],
];
for (const [name, width, height, description, body] of cases) {
  await writeFile(
    new URL(`${name}.svg`, root),
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="title description"><title id="title">Penky: ${name} concept mockup</title><desc id="description">Static design evidence, not the running game or integrated final assets. ${description}.</desc>${definitions()}${body}</svg>\n`,
  );
}
console.log('Wrote seven static SVG composition mockups; no runtime files changed.');
