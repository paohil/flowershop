// Flower catalog + an SVG bouquet illustrator.
// Every bouquet is drawn from code (no stock photos), so there are no image
// licensing issues. Run `npm run build:images` to regenerate SVG + PNG files.

const CATALOG = [
  {
    id: 'red-roses',
    name: 'Classic Red Roses',
    meaning: 'Deep, true love',
    blurb: 'A dozen velvety red roses — the timeless way to say "I love you."',
    flowers: ['rose'],
    palette: { base: '#c8102e', mid: '#a50d26', dark: '#7a0a1c', light: '#e8394f' },
    wrap: { back: '#2b2b2b', front: '#1c1c1c', fold: '#3a3a3a' },
    ribbon: '#e8c07a',
    filler: true,
  },
  {
    id: 'pink-peonies',
    name: 'Blush Peonies',
    meaning: 'Romance & a happy life together',
    blurb: 'Lush, ruffled peonies in soft blush pink. Pure romance.',
    flowers: ['peony'],
    palette: { base: '#f4a7b9', mid: '#ee8aa3', dark: '#d9667f', light: '#fcd5de' },
    wrap: { back: '#f7e1e4', front: '#f1cfd5', fold: '#e6b8c0' },
    ribbon: '#ffffff',
    filler: true,
  },
  {
    id: 'sunflowers',
    name: 'Sunny Sunflowers',
    meaning: 'Adoration & happiness',
    blurb: 'Big golden blooms for the person who lights up your days.',
    flowers: ['sunflower'],
    palette: { base: '#f7b500', mid: '#e89f00', dark: '#5a3410', light: '#ffd34d' },
    wrap: { back: '#c9a27a', front: '#b88d62', fold: '#a47a52' },
    ribbon: '#3f6b3a',
    filler: false,
  },
  {
    id: 'spring-tulips',
    name: 'Spring Tulips',
    meaning: 'Perfect love',
    blurb: 'A cheerful mix of pink, coral and purple tulips.',
    flowers: ['tulip'],
    palette: { base: '#f06292', mid: '#ff8a65', dark: '#9c4dcc', light: '#ffc1d6' },
    multi: true,
    wrap: { back: '#fff4e6', front: '#ffe8cc', fold: '#f2d3ad' },
    ribbon: '#f06292',
    filler: false,
  },
  {
    id: 'white-daisies',
    name: 'Fresh Daisies',
    meaning: 'Innocence & loyal love',
    blurb: 'Simple, sweet and bright — perfect for "just because."',
    flowers: ['daisy'],
    palette: { base: '#ffffff', mid: '#f4f4f4', dark: '#d8d8d8', light: '#ffd23f' },
    wrap: { back: '#cfe3f5', front: '#b9d5ee', fold: '#a3c3e0' },
    ribbon: '#ffd23f',
    filler: false,
  },
  {
    id: 'lavender',
    name: 'Lavender Dreams',
    meaning: 'Devotion & calm',
    blurb: 'Fragrant lavender bundled with soft lilac roses.',
    flowers: ['lavender', 'rose'],
    palette: { base: '#b39ddb', mid: '#9575cd', dark: '#6a4fa3', light: '#d9cdf0' },
    wrap: { back: '#ece6f5', front: '#e0d6f0', fold: '#cfc0e6' },
    ribbon: '#6a4fa3',
    filler: true,
  },
  {
    id: 'stargazer-lilies',
    name: 'Stargazer Lilies',
    meaning: 'Ambition & passion',
    blurb: 'Dramatic pink lilies with freckled petals that steal the show.',
    flowers: ['lily'],
    palette: { base: '#e7548c', mid: '#f48fb1', dark: '#b0245c', light: '#ffffff' },
    wrap: { back: '#e8f1ea', front: '#d6e8da', fold: '#bed8c4' },
    ribbon: '#b0245c',
    filler: true,
  },
  {
    id: 'wildflowers',
    name: 'Wildflower Mix',
    meaning: 'Free spirit & joy',
    blurb: 'A hand-picked meadow of daisies, tulips, lavender and roses.',
    flowers: ['daisy', 'tulip', 'lavender', 'rose', 'sunflower'],
    palette: { base: '#ff8a65', mid: '#f06292', dark: '#9c4dcc', light: '#ffd23f' },
    multi: true,
    wrap: { back: '#d9c4a5', front: '#c8ae88', fold: '#b39770' },
    ribbon: '#7a9a5c',
    filler: true,
  },
];

// Deterministic pseudo-random so the same bouquet always looks the same.
function rng(seed) {
  let s = 0;
  for (const ch of seed) s = (s * 31 + ch.charCodeAt(0)) >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

const f = (n) => Math.round(n * 10) / 10;

// ---- individual flower heads (drawn centered at 0,0) ----

function rose(r, c) {
  let s = `<circle r="${f(r)}" fill="${c.dark}"/>`;
  for (let i = 0; i < 5; i++) {
    s += `<ellipse cy="${f(-r * 0.42)}" rx="${f(r * 0.55)}" ry="${f(r * 0.58)}" fill="${c.base}" stroke="${c.dark}" stroke-width="1.2" transform="rotate(${i * 72})"/>`;
  }
  s += `<circle r="${f(r * 0.6)}" fill="${c.mid}" stroke="${c.dark}" stroke-width="1.2"/>`;
  s += `<path d="M${f(-r * 0.35)},${f(r * 0.05)} a${f(r * 0.35)},${f(r * 0.35)} 0 1,1 ${f(r * 0.5)},${f(r * 0.25)} M${f(-r * 0.12)},${f(-r * 0.02)} a${f(r * 0.18)},${f(r * 0.18)} 0 1,1 ${f(r * 0.24)},${f(r * 0.12)}" fill="none" stroke="${c.dark}" stroke-width="1.6" stroke-linecap="round"/>`;
  s += `<path d="M${f(-r * 0.7)},${f(-r * 0.2)} q${f(r * 0.2)},${f(-r * 0.5)} ${f(r * 0.6)},${f(-r * 0.55)}" fill="none" stroke="${c.light}" stroke-width="1.5" stroke-linecap="round" opacity=".7"/>`;
  return s;
}

function peony(r, c) {
  let s = `<circle r="${f(r)}" fill="${c.dark}"/>`;
  for (let i = 0; i < 9; i++) {
    s += `<ellipse cy="${f(-r * 0.55)}" rx="${f(r * 0.42)}" ry="${f(r * 0.48)}" fill="${c.mid}" transform="rotate(${i * 40})"/>`;
  }
  for (let i = 0; i < 7; i++) {
    s += `<ellipse cy="${f(-r * 0.32)}" rx="${f(r * 0.34)}" ry="${f(r * 0.38)}" fill="${c.base}" stroke="${c.mid}" stroke-width="1" transform="rotate(${i * 51 + 20})"/>`;
  }
  for (let i = 0; i < 5; i++) {
    s += `<ellipse cy="${f(-r * 0.14)}" rx="${f(r * 0.2)}" ry="${f(r * 0.24)}" fill="${c.light}" stroke="${c.base}" stroke-width="1" transform="rotate(${i * 72 + 10})"/>`;
  }
  s += `<circle r="${f(r * 0.12)}" fill="${c.base}"/>`;
  return s;
}

function sunflower(r, c) {
  let s = '';
  for (let i = 0; i < 20; i++) {
    s += `<ellipse cy="${f(-r * 0.62)}" rx="${f(r * 0.17)}" ry="${f(r * 0.42)}" fill="${i % 2 ? c.base : c.mid}" transform="rotate(${i * 18 + 9})"/>`;
  }
  for (let i = 0; i < 20; i++) {
    s += `<ellipse cy="${f(-r * 0.6)}" rx="${f(r * 0.15)}" ry="${f(r * 0.38)}" fill="${c.light}" transform="rotate(${i * 18})"/>`;
  }
  s += `<circle r="${f(r * 0.45)}" fill="${c.dark}"/>`;
  s += `<circle r="${f(r * 0.32)}" fill="#7a4a1a"/>`;
  for (let i = 0; i < 16; i++) {
    const a = i * 2.4, d = r * 0.07 * Math.sqrt(i + 1);
    s += `<circle cx="${f(Math.cos(a) * d)}" cy="${f(Math.sin(a) * d)}" r="${f(r * 0.035)}" fill="#3b2208"/>`;
  }
  return s;
}

function tulip(r, c) {
  return (
    `<path d="M${f(-r * 0.62)},${f(-r * 0.3)} C${f(-r * 0.75)},${f(r * 0.65)} ${f(r * 0.75)},${f(r * 0.65)} ${f(r * 0.62)},${f(-r * 0.3)} L${f(r * 0.4)},${f(-r * 0.85)} L${f(r * 0.18)},${f(-r * 0.35)} L0,${f(-r * 0.95)} L${f(-r * 0.18)},${f(-r * 0.35)} L${f(-r * 0.4)},${f(-r * 0.85)} Z" fill="${c.base}" stroke="${c.dark}" stroke-width="1.4" stroke-linejoin="round"/>` +
    `<path d="M${f(-r * 0.25)},${f(r * 0.35)} C${f(-r * 0.35)},${f(-r * 0.2)} ${f(-r * 0.15)},${f(-r * 0.6)} 0,${f(-r * 0.95)} C${f(r * 0.15)},${f(-r * 0.6)} ${f(r * 0.35)},${f(-r * 0.2)} ${f(r * 0.25)},${f(r * 0.35)} Z" fill="${c.light}" opacity=".55"/>`
  );
}

function daisy(r, c) {
  let s = '';
  for (let i = 0; i < 16; i++) {
    s += `<ellipse cy="${f(-r * 0.55)}" rx="${f(r * 0.15)}" ry="${f(r * 0.45)}" fill="#ffffff" stroke="#d9d9d9" stroke-width="1" transform="rotate(${i * 22.5})"/>`;
  }
  s += `<circle r="${f(r * 0.27)}" fill="#ffd23f" stroke="#e6a800" stroke-width="1.5"/>`;
  s += `<circle cx="${f(-r * 0.07)}" cy="${f(-r * 0.07)}" r="${f(r * 0.08)}" fill="#fff3b0"/>`;
  return s;
}

function lily(r, c) {
  let s = '';
  for (let i = 0; i < 6; i++) {
    s += `<g transform="rotate(${i * 60 + 30})">` +
      `<path d="M0,0 C${f(r * 0.5)},${f(-r * 0.25)} ${f(r * 0.4)},${f(-r * 0.8)} 0,${f(-r)} C${f(-r * 0.4)},${f(-r * 0.8)} ${f(-r * 0.5)},${f(-r * 0.25)} 0,0 Z" fill="${c.light}" stroke="${c.mid}" stroke-width="1"/>` +
      `<path d="M0,0 C${f(r * 0.32)},${f(-r * 0.3)} ${f(r * 0.24)},${f(-r * 0.72)} 0,${f(-r * 0.88)} C${f(-r * 0.24)},${f(-r * 0.72)} ${f(-r * 0.32)},${f(-r * 0.3)} 0,0 Z" fill="${c.base}"/>` +
      `<circle cy="${f(-r * 0.35)}" cx="${f(r * 0.05)}" r="${f(r * 0.03)}" fill="${c.dark}"/>` +
      `<circle cy="${f(-r * 0.5)}" cx="${f(-r * 0.05)}" r="${f(r * 0.025)}" fill="${c.dark}"/>` +
      `<line x1="0" y1="0" x2="${f(r * 0.1)}" y2="${f(-r * 0.55)}" stroke="#9ccc65" stroke-width="1.5" transform="rotate(30)"/>` +
      `<ellipse cx="${f(r * 0.1)}" cy="${f(-r * 0.58)}" rx="${f(r * 0.04)}" ry="${f(r * 0.08)}" fill="#d2691e" transform="rotate(30)"/>` +
      `</g>`;
  }
  s += `<circle r="${f(r * 0.1)}" fill="#c5e1a5"/>`;
  return s;
}

function lavender(r, c) {
  let s = `<line x1="0" y1="${f(r)}" x2="0" y2="${f(-r * 1.3)}" stroke="#6b8e4e" stroke-width="2"/>`;
  for (let i = 0; i < 9; i++) {
    const y = r * 0.8 - i * r * 0.26;
    const w = r * (0.22 - i * 0.012);
    s += `<ellipse cx="${f(-w * 0.8)}" cy="${f(y)}" rx="${f(w)}" ry="${f(w * 1.3)}" fill="${i % 2 ? c.mid : c.dark}" transform="rotate(-20 ${f(-w * 0.8)} ${f(y)})"/>`;
    s += `<ellipse cx="${f(w * 0.8)}" cy="${f(y - r * 0.1)}" rx="${f(w)}" ry="${f(w * 1.3)}" fill="${i % 2 ? c.dark : c.mid}" transform="rotate(20 ${f(w * 0.8)} ${f(y - r * 0.1)})"/>`;
  }
  return s;
}

const HEADS = { rose, peony, sunflower, tulip, daisy, lily, lavender };

// Slots for flower heads: [x, y, radius]
const SLOTS = [
  [200, 118, 38], [140, 142, 36], [262, 140, 36],
  [96, 196, 34], [304, 194, 34], [168, 192, 37],
  [234, 190, 37], [200, 240, 34], [124, 250, 32], [278, 248, 32],
];

function multiPalette(base, i) {
  const sets = [
    { base: '#f06292', mid: '#ec407a', dark: '#ad1457', light: '#ffc1d6' },
    { base: '#ff8a65', mid: '#ff7043', dark: '#d84315', light: '#ffccbc' },
    { base: '#ba68c8', mid: '#ab47bc', dark: '#6a1b9a', light: '#e1bee7' },
    { base: '#ffb74d', mid: '#ffa726', dark: '#e65100', light: '#ffe0b2' },
  ];
  return sets[i % sets.length];
}

function bouquetSVG(item) {
  const rand = rng(item.id);
  const { wrap, ribbon } = item;
  const out = [];
  out.push(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 480" width="400" height="480" role="img" aria-label="${item.name} bouquet">`);

  // back wrapping paper (collar behind flowers)
  out.push(`<path d="M58,190 L200,430 L342,190 Q300,150 270,200 Q240,140 200,190 Q160,140 130,200 Q100,150 58,190 Z" fill="${wrap.back}"/>`);

  // stems
  SLOTS.forEach(([x, y]) => {
    out.push(`<path d="M${x},${y} Q${f((x + 200) / 2 + (rand() - 0.5) * 20)},${f((y + 400) / 2)} 200,410" fill="none" stroke="#4f7a3a" stroke-width="3"/>`);
  });

  // leaves
  const leafAngles = [-55, -30, 30, 55, -75, 75];
  leafAngles.forEach((a, i) => {
    const x = 200 + (a < 0 ? -1 : 1) * (60 + i * 8);
    const y = 230 + (i % 3) * 18;
    out.push(`<ellipse cx="${x}" cy="${y}" rx="14" ry="38" fill="${i % 2 ? '#5d8a46' : '#6f9e55'}" transform="rotate(${a} ${x} ${y})"/>`);
  });

  // flower heads, back (top) to front (bottom)
  const order = SLOTS.map((s, i) => [s, i]).sort((a, b) => a[0][1] - b[0][1]);
  order.forEach(([[x, y, r], i]) => {
    const kind = item.flowers[i % item.flowers.length];
    const pal = item.multi && kind !== 'daisy' && kind !== 'lavender' && kind !== 'sunflower'
      ? multiPalette(item.palette, i)
      : item.palette;
    const rot = Math.round((rand() - 0.5) * 40);
    const scale = { sunflower: 1.05, lavender: 0.95, tulip: 1.25, lily: 1.15 }[kind] || 1;
    out.push(`<g transform="translate(${x},${y}) rotate(${rot})">${HEADS[kind](r * scale, pal)}</g>`);
  });

  // baby's breath filler
  if (item.filler) {
    for (let i = 0; i < 26; i++) {
      const x = 80 + rand() * 240, y = 100 + rand() * 170;
      out.push(`<circle cx="${f(x)}" cy="${f(y)}" r="${f(2.5 + rand() * 2.5)}" fill="#ffffff" stroke="#e6e6e6" stroke-width=".8"/>`);
    }
  }

  // front wrapping paper
  out.push(`<path d="M92,268 L200,462 L308,268 Q254,292 200,276 Q146,292 92,268 Z" fill="${wrap.front}"/>`);
  out.push(`<path d="M150,282 L200,462 M250,282 L200,462" stroke="${wrap.fold}" stroke-width="2" fill="none"/>`);

  // ribbon bow
  out.push(`<g transform="translate(200,352)">` +
    `<path d="M-6,4 L-26,58 L-14,52 L-8,64 L2,8 Z" fill="${ribbon}" stroke="rgba(0,0,0,.15)"/>` +
    `<path d="M6,4 L26,58 L14,52 L8,64 L-2,8 Z" fill="${ribbon}" stroke="rgba(0,0,0,.15)"/>` +
    `<ellipse cx="-24" cy="-6" rx="24" ry="13" fill="${ribbon}" stroke="rgba(0,0,0,.15)" transform="rotate(-18 -24 -6)"/>` +
    `<ellipse cx="24" cy="-6" rx="24" ry="13" fill="${ribbon}" stroke="rgba(0,0,0,.15)" transform="rotate(18 24 -6)"/>` +
    `<circle r="9" fill="${ribbon}" stroke="rgba(0,0,0,.2)"/>` +
    `</g>`);

  out.push('</svg>');
  return out.join('\n');
}

module.exports = { CATALOG, bouquetSVG };
