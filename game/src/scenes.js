// Scene construction for Twin Pictures.
//
// A scene is a list of painted objects (see art.js) laid out on hand-placed
// slots for one of five themes. The left panel shows the objects as built;
// the right panel is a copy with N seeded mutations applied — an object
// removed, added, recoloured, moved, resized, or flipped to its variant.
// Each mutation records where it is so clicks can be judged.

import { paintObject, circ, ellipse, rect, poly, line } from './art.js';

export const PANEL_W = 612;
export const PANEL_H = 384;

// Small deterministic PRNG so a seed always builds the same pair of pictures.
export function mulberry(seed) {
  let a = seed >>> 0;
  return function next() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Colourways per object kind: [main, secondary] pairs a mutation can swap.
const COLOURS = {
  sun: [['#ffd94d', '#f5b93f'], ['#ffb84d', '#f2994a']],
  moon: [['#f4ecd8', '#1d2a4a'], ['#e8eef4', '#16213c']],
  cloud: [['#ffffff', '#dbe7f2'], ['#ffe9ec', '#f2c9d4'], ['#e6f0ff', '#c3d6f2']],
  bird: [['#3f7fbf', '#2b5a8a'], ['#e2483d', '#a8322a'], ['#7bc96f', '#4da65e'], ['#b565d8', '#8a44ad']],
  gull: [['#4a5a6b', '#33404f'], ['#ffffff', '#dbe7f2']],
  tree: [['#4da65e', '#3e8e4f'], ['#e8913a', '#c96f24'], ['#7bc96f', '#5da653'], ['#d86a9e', '#b44a7d']],
  pine: [['#2e6b4f', '#24573f'], ['#3e8e6e', '#2e6b4f']],
  bush: [['#5da653', '#4a8a42'], ['#7bc96f', '#5da653']],
  flower: [['#ff7bac', '#e2547e'], ['#b565d8', '#8a44ad'], ['#ff9f43', '#e07f2e'], ['#5db9e8', '#3f8fbf'], ['#e2483d', '#b8322a']],
  house: [['#f7e8c9', '#c9553e'], ['#d9ecf7', '#3f6f9f'], ['#f7d9d9', '#8a4a6b'], ['#e4f2d9', '#5d8a4a']],
  lighthouse: [['#e2483d', '#f4f1ea'], ['#3f7fbf', '#f4f1ea'], ['#33404f', '#f4f1ea']],
  boat: [['#c9553e', '#8a3a2a'], ['#3f7fbf', '#2b5a8a'], ['#2e9e8b', '#1f7263'], ['#e8a33d', '#b57a24']],
  lamp: [['#33404f', '#ffe9a3'], ['#5a3a6b', '#ffe9a3'], ['#2e6b4f', '#ffe9a3']],
  bench: [['#a06a3e', '#7a4f2c'], ['#3f7fbf', '#2b5a8a'], ['#c9553e', '#93392a']],
  kite: [['#e2483d', '#ffd94d'], ['#3f7fbf', '#7bc96f'], ['#b565d8', '#ff7bac']],
  balloon: [['#e2483d', '#a8322a'], ['#3f7fbf', '#2b5a8a'], ['#ffd94d', '#e0a92e'], ['#ff7bac', '#d6547e']],
  cat: [['#f2994a', '#d67f33'], ['#5a5a6b', '#43434f'], ['#f4f1ea', '#d8d2c4'], ['#8a6a4a', '#6b4f33']],
  stall: [['#e2483d', '#f7f3e8'], ['#2e9e8b', '#f7f3e8'], ['#3f7fbf', '#f7f3e8']],
  crate: [['#c99a5e', '#a67c44'], ['#a8b8c4', '#8496a6']],
  barrel: [['#a06a3e', '#7a4f2c'], ['#7a8a99', '#5d6d7d']],
  planet: [['#7a5fd0', '#b49ae8'], ['#d06a8a', '#f0b4c8'], ['#3f9fbf', '#9adcf0'], ['#e8913a', '#ffc98a']],
  rocket: [['#f2f6fa', '#e2483d'], ['#f2f6fa', '#3f7fbf'], ['#ffe9c9', '#2e9e8b']],
  satellite: [['#3f7fbf', '#c8d4e0'], ['#5a3a6b', '#c8d4e0']],
  star: [['#ffd94d', '#f5b93f'], ['#ffffff', '#dbe7f2'], ['#ffb4d8', '#e88ab8']],
  astronaut: [['#3f7fbf', '#e2483d'], ['#2e9e8b', '#ffd94d']],
  clock: [['#e2483d', '#8a5a34'], ['#3f7fbf', '#5a4028']],
  windowPane: [['#e2483d', '#8a5a34'], ['#3f7fbf', '#5a6b7d'], ['#7bc96f', '#6b4f33']],
  shelf: [['#8a5a34', '#6b4226'], ['#5a6b7d', '#43434f']],
  pot: [['#c9553e', '#93392a'], ['#3f7fbf', '#2b5a8a'], ['#e8a33d', '#b57a24']],
  tableSet: [['#fdfaf2', '#a06a3e'], ['#f7e8c9', '#7a4f2c']],
  fridge: [['#cfe0ea', '#a8c4d8'], ['#f2c9c9', '#d89a9a'], ['#c9e8d4', '#9ac8ae']],
  fountain: [['#b8c8d4', '#93a9ba'], ['#d8c8b8', '#b8a48c']],
  tent: [['#e8913a', '#c96f24'], ['#2e9e8b', '#1f7263'], ['#c9553e', '#93392a']],
  umbrella: [['#e2483d', '#a8322a'], ['#3f7fbf', '#2b5a8a'], ['#ffd94d', '#e0a92e']],
};

// Kinds whose painter has a meaningful on/off variant (lit window, flag,
// apples on the tree, ringed planet, ...).
const HAS_VARIANT = new Set([
  'tree', 'bush', 'house', 'lighthouse', 'boat', 'lamp', 'cat', 'stall',
  'crate', 'planet', 'satellite', 'astronaut', 'clock', 'windowPane',
  'shelf', 'tableSet', 'fridge', 'tent',
]);

const NAMES = {
  sun: 'the sun', moon: 'the moon', cloud: 'a cloud', bird: 'a bird',
  gull: 'a gull', tree: 'a tree', pine: 'a pine', bush: 'a bush',
  flower: 'a flower', house: 'a house', lighthouse: 'the lighthouse',
  boat: 'a boat', lamp: 'a lamp', bench: 'a bench', kite: 'a kite',
  balloon: 'a balloon', cat: 'the cat', stall: 'a market stall',
  crate: 'a crate', barrel: 'a barrel', planet: 'a planet',
  rocket: 'the rocket', satellite: 'a satellite', star: 'a star',
  astronaut: 'the astronaut', clock: 'the clock', windowPane: 'the window',
  shelf: 'the shelf', pot: 'a flower pot', tableSet: 'the table',
  fridge: 'the fridge', fountain: 'the fountain', tent: 'the tent',
  umbrella: 'an umbrella',
};

// Slot layouts: [kind, x, y, size]. Hand-placed so every composition reads
// well before any mutation is applied.
const THEMES = [
  {
    id: 'harbour', title: 'Harbour at Dawn', sky: ['#ffe3b3', '#a8dcf5'], ground: '#3f8fbf',
    slots: [
      ['sun', 86, 66, 30], ['cloud', 250, 52, 26], ['cloud', 470, 78, 32],
      ['gull', 350, 60, 16], ['gull', 420, 110, 13], ['gull', 180, 120, 12],
      ['lighthouse', 540, 205, 34], ['house', 120, 215, 40], ['house', 268, 228, 32],
      ['tree', 400, 215, 34], ['boat', 150, 315, 34], ['boat', 380, 330, 42],
      ['boat', 520, 305, 26], ['barrel', 60, 300, 20], ['crate', 320, 285, 20],
      ['lamp', 455, 255, 20], ['bird', 210, 160, 15], ['balloon', 90, 150, 16],
      ['cat', 480, 330, 18], ['flower', 40, 340, 13], ['bush', 340, 262, 20],
    ],
    extras: [['gull', 300, 140, 14], ['balloon', 560, 130, 15], ['crate', 210, 320, 18], ['bird', 500, 170, 14]],
  },
  {
    id: 'garden', title: 'The Old Garden', sky: ['#bfe8ff', '#eafaf0'], ground: '#79c25e',
    slots: [
      ['sun', 540, 60, 28], ['cloud', 150, 55, 30], ['cloud', 380, 42, 22],
      ['house', 300, 180, 46], ['tree', 90, 190, 44], ['tree', 515, 200, 38],
      ['pine', 185, 175, 36], ['pine', 430, 165, 30], ['fountain', 305, 305, 34],
      ['bench', 110, 315, 30], ['bench', 500, 320, 28], ['bush', 210, 275, 24],
      ['bush', 405, 280, 22], ['flower', 60, 300, 14], ['flower', 165, 345, 15],
      ['flower', 455, 350, 14], ['flower', 560, 285, 13], ['cat', 395, 335, 19],
      ['kite', 215, 95, 22], ['bird', 470, 120, 15], ['balloon', 70, 120, 15],
      ['lamp', 255, 300, 18], ['tent', 120, 250, 26],
    ],
    extras: [['flower', 350, 355, 14], ['bird', 320, 90, 14], ['balloon', 565, 160, 14], ['bush', 60, 255, 20]],
  },
  {
    id: 'market', title: 'Market Morning', sky: ['#ffe9c9', '#ffd9a8'], ground: '#d8b48c',
    slots: [
      ['sun', 70, 58, 26], ['cloud', 300, 45, 26], ['cloud', 520, 70, 24],
      ['house', 120, 150, 34], ['house', 500, 145, 36], ['stall', 175, 265, 44],
      ['stall', 445, 270, 46], ['umbrella', 310, 215, 34], ['crate', 70, 330, 22],
      ['crate', 545, 335, 20], ['barrel', 300, 325, 22], ['barrel', 370, 340, 18],
      ['lamp', 255, 180, 20], ['lamp', 360, 175, 18], ['cat', 210, 345, 18],
      ['balloon', 420, 110, 16], ['bird', 180, 90, 14], ['pot', 95, 255, 20],
      ['pot', 520, 240, 18], ['flower', 310, 300, 13], ['tree', 310, 130, 30],
    ],
    extras: [['balloon', 90, 140, 14], ['crate', 160, 350, 17], ['bird', 480, 95, 13], ['flower', 565, 300, 13]],
  },
  {
    id: 'kitchen', title: 'Cosy Kitchen', sky: ['#f7e3c3', '#efd3ac'], ground: '#b57a4a',
    slots: [
      ['windowPane', 130, 140, 42], ['clock', 330, 95, 30], ['shelf', 480, 120, 40],
      ['fridge', 545, 255, 42], ['tableSet', 270, 285, 46], ['pot', 70, 320, 24],
      ['pot', 450, 330, 20], ['cat', 150, 345, 20], ['lamp', 330, 185, 22],
      ['crate', 420, 250, 20], ['flower', 230, 150, 15], ['shelf', 480, 215, 34],
      ['balloon', 60, 90, 15], ['bird', 250, 80, 13], ['bench', 110, 255, 26],
      ['barrel', 360, 345, 18], ['umbrella', 205, 240, 24],
    ],
    extras: [['flower', 520, 350, 14], ['balloon', 430, 70, 14], ['cat', 330, 350, 17], ['pot', 180, 330, 18]],
  },
  {
    id: 'space', title: 'Deep Space', sky: ['#0d1530', '#1d2a4a'], ground: '#8a93a8',
    slots: [
      ['planet', 110, 105, 46], ['planet', 505, 90, 34], ['moon', 330, 70, 26],
      ['rocket', 300, 205, 40], ['satellite', 130, 235, 30], ['satellite', 490, 225, 26],
      ['astronaut', 420, 320, 30], ['astronaut', 180, 330, 24], ['star', 220, 70, 15],
      ['star', 420, 140, 13], ['star', 60, 190, 12], ['star', 560, 170, 14],
      ['star', 350, 300, 11], ['planet', 90, 320, 22], ['tent', 540, 325, 30],
      ['lamp', 270, 340, 18], ['crate', 355, 350, 18], ['cat', 480, 345, 16],
    ],
    extras: [['star', 160, 140, 13], ['satellite', 330, 130, 22], ['star', 540, 270, 12], ['planet', 430, 60, 18]],
  },
];

export const SCENE_COUNT = THEMES.length;
export function themeTitle(i) { return THEMES[i].title; }

function paintBackground(ctx, theme, seed) {
  const rng = mulberry(seed * 7919 + 13);
  const g = ctx.createLinearGradient(0, 0, 0, PANEL_H);
  g.addColorStop(0, theme.sky[0]);
  g.addColorStop(1, theme.sky[1]);
  rect(ctx, 0, 0, PANEL_W, PANEL_H, g);

  if (theme.id === 'harbour') {
    poly(ctx, [[0, 250], [150, 218], [330, 242], [612, 225], [612, 290], [0, 290]], '#8fb8a8');
    rect(ctx, 0, 285, PANEL_W, PANEL_H - 285, '#3f8fbf');
    const wg = ctx.createLinearGradient(0, 285, 0, PANEL_H);
    wg.addColorStop(0, 'rgba(255,255,255,0.25)');
    wg.addColorStop(1, 'rgba(20,70,120,0.35)');
    rect(ctx, 0, 285, PANEL_W, PANEL_H - 285, wg);
    for (let i = 0; i < 46; i++) {
      const x = rng() * PANEL_W, y = 292 + rng() * 84, w = 12 + rng() * 26;
      line(ctx, x, y, x + w, y, 'rgba(255,255,255,0.35)', 2.5);
    }
    rect(ctx, 0, 272, PANEL_W, 16, '#c9a876');
    for (let x = 8; x < PANEL_W; x += 34) line(ctx, x, 272, x, 288, 'rgba(120,85,45,0.5)', 2);
  } else if (theme.id === 'garden') {
    poly(ctx, [[0, 235], [180, 200], [420, 228], [612, 205], [612, 384], [0, 384]], '#8fd07a');
    rect(ctx, 0, 285, PANEL_W, 99, theme.ground);
    poly(ctx, [[265, 384], [300, 268], [330, 268], [375, 384]], '#e8d8b0');
    for (let i = 0; i < 70; i++) {
      const x = rng() * PANEL_W, y = 250 + rng() * 128;
      line(ctx, x, y, x - 3, y - 8 - rng() * 6, 'rgba(46,110,52,0.55)', 2);
      line(ctx, x, y, x + 3, y - 7 - rng() * 6, 'rgba(46,110,52,0.55)', 2);
    }
    for (let i = 0; i < 26; i++) {
      circ(ctx, rng() * PANEL_W, 262 + rng() * 112, 2.6,
        ['#ffffff', '#ffd94d', '#ffb4d8'][i % 3]);
    }
  } else if (theme.id === 'market') {
    poly(ctx, [[0, 205], [612, 190], [612, 384], [0, 384]], '#e8c9a0');
    rect(ctx, 0, 300, PANEL_W, 84, theme.ground);
    for (let i = 0; i < 40; i++) {
      ellipse(ctx, rng() * PANEL_W, 302 + rng() * 76, 16 + rng() * 18, 6 + rng() * 4,
        'rgba(150,110,70,0.35)');
    }
    for (let i = 0; i < 9; i++) {
      const x = 30 + i * 70;
      poly(ctx, [[x, 150 + Math.sin(i * 1.7) * 8], [x + 22, 150 + Math.sin((i + 0.5) * 1.7) * 8],
        [x + 11, 172 + Math.sin(i * 1.7) * 8]], ['#e2483d', '#ffd94d', '#3f7fbf', '#7bc96f'][i % 4]);
    }
    ctx.beginPath();
    ctx.moveTo(10, 148);
    for (let x = 10; x <= 602; x += 20) ctx.lineTo(x, 148 + Math.sin((x / 70) * 1.7) * 8);
    ctx.strokeStyle = 'rgba(90,70,50,0.6)';
    ctx.lineWidth = 2;
    ctx.stroke();
  } else if (theme.id === 'kitchen') {
    for (let x = 24; x < PANEL_W; x += 48) {
      for (let y = 24; y < 300; y += 48) circ(ctx, x, y, 3, 'rgba(180,130,80,0.28)');
    }
    rect(ctx, 0, 302, PANEL_W, 82, theme.ground);
    for (let x = 0; x < PANEL_W; x += 76) line(ctx, x, 302, x - 26, 384, 'rgba(110,70,35,0.45)', 3);
    line(ctx, 0, 302, PANEL_W, 302, 'rgba(110,70,35,0.6)', 4);
    ellipse(ctx, 290, 352, 190, 26, 'rgba(180,70,60,0.5)');
    ellipse(ctx, 290, 352, 150, 19, 'rgba(240,200,150,0.55)');
  } else if (theme.id === 'space') {
    for (let i = 0; i < 130; i++) {
      const x = rng() * PANEL_W, y = rng() * 310;
      circ(ctx, x, y, rng() * 1.8 + 0.6, `rgba(255,255,255,${0.35 + rng() * 0.6})`);
    }
    poly(ctx, [[0, 330], [140, 308], [330, 326], [480, 306], [612, 324], [612, 384], [0, 384]], theme.ground);
    for (let i = 0; i < 14; i++) {
      ellipse(ctx, rng() * PANEL_W, 330 + rng() * 46, 10 + rng() * 22, 4 + rng() * 5,
        'rgba(70,80,100,0.45)');
    }
  }
}

function makeObject(kind, x, y, s, rng, id) {
  const ways = COLOURS[kind] || [['#888888', '#666666']];
  const pick = Math.floor(rng() * ways.length);
  return {
    id, kind, x, y, s,
    color: ways[pick][0], color2: ways[pick][1], colourway: pick,
    flip: rng() < 0.5,
    variant: HAS_VARIANT.has(kind) ? rng() < 0.5 : false,
  };
}

/**
 * Build one scene pair. Returns { title, left, right, diffs, paint } where
 * diffs are { x, y, r, label, found } in panel coordinates.
 */
export function buildScene(themeIndex, seed, diffCount) {
  const theme = THEMES[themeIndex % THEMES.length];
  const rng = mulberry(seed * 104729 + themeIndex * 1299709 + 7);
  const left = theme.slots.map(([kind, x, y, s], i) =>
    makeObject(kind, x + (rng() - 0.5) * 10, y + (rng() - 0.5) * 8, s, rng, i));
  const right = left.map((o) => ({ ...o }));

  // Pick mutation targets spread across the picture.
  const order = left.map((_, i) => i);
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  const kinds = ['remove', 'recolor', 'move', 'resize', 'variant', 'add'];
  const diffs = [];
  const used = [];
  let extraIndex = 0;

  const taken = new Set();
  for (const minGap of [78, 52, 0]) {
   for (const idx of order) {
    if (diffs.length >= diffCount) break;
    if (taken.has(idx)) continue;
    const target = left[idx];
    if (used.some((u) => Math.hypot(u.x - target.x, u.y - target.y) < minGap)) continue;
    taken.add(idx);
    let mutation = kinds[diffs.length % kinds.length];
    if (mutation === 'variant' && !HAS_VARIANT.has(target.kind)) mutation = 'recolor';
    if (mutation === 'add' && extraIndex >= theme.extras.length) mutation = 'remove';
    const twin = right[idx];
    let label = '';
    let cx = target.x, cy = target.y;
    let r = Math.max(30, Math.min(56, target.s * 1.25));

    if (mutation === 'remove') {
      twin.hidden = true;
      label = `${NAMES[target.kind]} vanished`;
    } else if (mutation === 'recolor') {
      const ways = COLOURS[target.kind];
      const next = (target.colourway + 1 + Math.floor(rng() * (ways.length - 1))) % ways.length;
      twin.color = ways[next][0];
      twin.color2 = ways[next][1];
      twin.colourway = next;
      label = `${NAMES[target.kind]} changed colour`;
    } else if (mutation === 'move') {
      const dx = (rng() < 0.5 ? -1 : 1) * (36 + rng() * 18);
      const dy = (rng() - 0.5) * 26;
      twin.x = Math.max(36, Math.min(PANEL_W - 36, target.x + dx));
      twin.y = Math.max(36, Math.min(PANEL_H - 36, target.y + dy));
      cx = (target.x + twin.x) / 2;
      cy = (target.y + twin.y) / 2;
      r = Math.max(46, Math.hypot(twin.x - target.x, twin.y - target.y) / 2 + target.s * 0.8);
      label = `${NAMES[target.kind]} moved`;
    } else if (mutation === 'resize') {
      twin.s = target.s * (rng() < 0.5 ? 1.45 : 0.66);
      r = Math.max(34, Math.min(62, Math.max(target.s, twin.s) * 1.2));
      label = `${NAMES[target.kind]} changed size`;
    } else if (mutation === 'variant') {
      twin.variant = !target.variant;
      label = `${NAMES[target.kind]} looks different`;
    } else if (mutation === 'add') {
      const [kind, x, y, s] = theme.extras[extraIndex++];
      const added = makeObject(kind, x, y, s, rng, 1000 + extraIndex);
      right.push(added);
      cx = x; cy = y;
      r = Math.max(30, Math.min(52, s * 1.3));
      label = `an extra ${NAMES[kind].replace(/^(a|an|the) /, '')} appeared`;
    }
    used.push({ x: cx, y: cy });
    diffs.push({ x: cx, y: cy, r, label, found: false, mutation });
   }
  }

  return {
    title: theme.title,
    theme,
    left,
    right,
    diffs,
    paint(ctx, side) {
      paintBackground(ctx, theme, seed + themeIndex * 31);
      const objects = side === 'left' ? left : right;
      // Paint in slot order (roughly back to front as authored).
      for (const o of objects) if (!o.hidden) paintObject(ctx, o);
    },
  };
}
