// Procedural painters for Twin Pictures. Every object in a scene is drawn
// from primitives (paths, gradients, shadows) — no image assets anywhere.
// An object is { kind, x, y, s, color, color2, flip, variant } where (x, y)
// is its centre in panel coordinates and s is a rough half-size in pixels.

function circ(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

function ellipse(ctx, x, y, rx, ry, fill, rot = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

function rect(ctx, x, y, w, h, fill) {
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, w, h);
}

function rrect(ctx, x, y, w, h, r, fill) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
}

function poly(ctx, pts, fill) {
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

function line(ctx, x1, y1, x2, y2, stroke, w) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = w;
  ctx.lineCap = 'round';
  ctx.stroke();
}

function shadow(ctx, x, y, rx) {
  ellipse(ctx, x, y, rx, rx * 0.22, 'rgba(20,30,50,0.18)');
}

const PAINTERS = {
  sun(ctx, o) {
    const g = ctx.createRadialGradient(o.x, o.y, o.s * 0.2, o.x, o.y, o.s * 1.9);
    g.addColorStop(0, 'rgba(255,214,90,0.55)');
    g.addColorStop(1, 'rgba(255,214,90,0)');
    circ(ctx, o.x, o.y, o.s * 1.9, g);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + 0.4;
      line(ctx, o.x + Math.cos(a) * o.s * 1.15, o.y + Math.sin(a) * o.s * 1.15,
        o.x + Math.cos(a) * o.s * 1.5, o.y + Math.sin(a) * o.s * 1.5, '#f5b93f', o.s * 0.16);
    }
    circ(ctx, o.x, o.y, o.s, o.color);
    circ(ctx, o.x - o.s * 0.3, o.y - o.s * 0.3, o.s * 0.55, 'rgba(255,255,255,0.35)');
  },

  moon(ctx, o) {
    circ(ctx, o.x, o.y, o.s, o.color);
    circ(ctx, o.x + o.s * 0.45, o.y - o.s * 0.25, o.s * 0.85, o.color2);
    circ(ctx, o.x - o.s * 0.35, o.y + o.s * 0.3, o.s * 0.16, 'rgba(0,0,0,0.12)');
    circ(ctx, o.x - o.s * 0.1, o.y - o.s * 0.45, o.s * 0.12, 'rgba(0,0,0,0.12)');
  },

  cloud(ctx, o) {
    const c = o.color;
    ellipse(ctx, o.x, o.y + o.s * 0.25, o.s * 1.25, o.s * 0.5, 'rgba(90,110,140,0.18)');
    circ(ctx, o.x - o.s * 0.7, o.y + o.s * 0.15, o.s * 0.55, c);
    circ(ctx, o.x - o.s * 0.15, o.y - o.s * 0.25, o.s * 0.75, c);
    circ(ctx, o.x + o.s * 0.55, o.y - o.s * 0.05, o.s * 0.62, c);
    circ(ctx, o.x + o.s * 1.0, o.y + o.s * 0.2, o.s * 0.42, c);
    rrect(ctx, o.x - o.s * 1.15, o.y + o.s * 0.05, o.s * 2.3, o.s * 0.55, o.s * 0.3, c);
  },

  bird(ctx, o) {
    const f = o.flip ? -1 : 1;
    ellipse(ctx, o.x, o.y, o.s * 0.9, o.s * 0.55, o.color, -0.25 * f);
    circ(ctx, o.x + f * o.s * 0.8, o.y - o.s * 0.45, o.s * 0.42, o.color);
    poly(ctx, [[o.x + f * o.s * 1.1, o.y - o.s * 0.5], [o.x + f * o.s * 1.65, o.y - o.s * 0.3],
      [o.x + f * o.s * 1.05, o.y - o.s * 0.15]], '#f2994a');
    circ(ctx, o.x + f * o.s * 0.9, o.y - o.s * 0.55, o.s * 0.1, '#1c2430');
    ellipse(ctx, o.x - f * o.s * 0.1, o.y - o.s * 0.1, o.s * 0.55, o.s * 0.3, o.color2, -0.5 * f);
    poly(ctx, [[o.x - f * o.s * 0.8, o.y], [o.x - f * o.s * 1.5, o.y - o.s * 0.45],
      [o.x - f * o.s * 1.35, o.y + o.s * 0.3]], o.color2);
  },

  gull(ctx, o) {
    const w = o.s;
    ctx.beginPath();
    ctx.arc(o.x - w * 0.55, o.y, w * 0.55, Math.PI * 1.15, Math.PI * 1.95);
    ctx.arc(o.x + w * 0.55, o.y, w * 0.55, Math.PI * 1.05, Math.PI * 1.85);
    ctx.strokeStyle = o.color;
    ctx.lineWidth = Math.max(2, w * 0.16);
    ctx.lineCap = 'round';
    ctx.stroke();
  },

  tree(ctx, o) {
    shadow(ctx, o.x, o.y + o.s * 1.55, o.s * 1.1);
    poly(ctx, [[o.x - o.s * 0.16, o.y + o.s * 1.55], [o.x + o.s * 0.16, o.y + o.s * 1.55],
      [o.x + o.s * 0.08, o.y + o.s * 0.2], [o.x - o.s * 0.08, o.y + o.s * 0.2]], '#7a4a2b');
    line(ctx, o.x, o.y + o.s * 0.5, o.x - o.s * 0.7, o.y - o.s * 0.2, '#7a4a2b', o.s * 0.14);
    line(ctx, o.x, o.y + o.s * 0.35, o.x + o.s * 0.75, o.y - o.s * 0.35, '#7a4a2b', o.s * 0.14);
    circ(ctx, o.x - o.s * 0.75, o.y - o.s * 0.35, o.s * 0.72, o.color2);
    circ(ctx, o.x + o.s * 0.75, o.y - o.s * 0.4, o.s * 0.78, o.color2);
    circ(ctx, o.x, o.y - o.s * 0.85, o.s * 0.95, o.color);
    circ(ctx, o.x - o.s * 0.35, o.y - o.s * 1.05, o.s * 0.5, 'rgba(255,255,255,0.18)');
    if (o.variant) {
      for (const [dx, dy] of [[-0.6, -0.5], [0.3, -1.1], [0.75, -0.25], [-0.1, -0.35], [0.55, -0.8]]) {
        circ(ctx, o.x + dx * o.s, o.y + dy * o.s, o.s * 0.13, '#e2483d');
      }
    }
  },

  pine(ctx, o) {
    shadow(ctx, o.x, o.y + o.s * 1.6, o.s * 0.9);
    rect(ctx, o.x - o.s * 0.12, o.y + o.s * 1.1, o.s * 0.24, o.s * 0.55, '#6b4226');
    for (let i = 0; i < 3; i++) {
      const w = o.s * (1.15 - i * 0.28);
      const top = o.y - o.s * (1.5 - i * 0.75);
      poly(ctx, [[o.x - w, top + o.s * 1.05], [o.x + w, top + o.s * 1.05], [o.x, top]], i === 1 ? o.color2 : o.color);
    }
  },

  bush(ctx, o) {
    shadow(ctx, o.x, o.y + o.s * 0.55, o.s * 1.15);
    circ(ctx, o.x - o.s * 0.65, o.y + o.s * 0.15, o.s * 0.6, o.color2);
    circ(ctx, o.x + o.s * 0.65, o.y + o.s * 0.15, o.s * 0.62, o.color2);
    circ(ctx, o.x, o.y - o.s * 0.25, o.s * 0.8, o.color);
    if (o.variant) {
      for (const [dx, dy] of [[-0.5, -0.3], [0.15, -0.65], [0.6, -0.15], [-0.05, 0.05]]) {
        circ(ctx, o.x + dx * o.s, o.y + dy * o.s, o.s * 0.14, '#ff7bac');
        circ(ctx, o.x + dx * o.s, o.y + dy * o.s, o.s * 0.06, '#ffe08a');
      }
    }
  },

  flower(ctx, o) {
    line(ctx, o.x, o.y + o.s * 1.3, o.x, o.y + o.s * 0.25, '#3e8e4f', Math.max(2, o.s * 0.14));
    ellipse(ctx, o.x - o.s * 0.35, o.y + o.s * 0.85, o.s * 0.4, o.s * 0.18, '#4da65e', -0.6);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      ellipse(ctx, o.x + Math.cos(a) * o.s * 0.45, o.y + Math.sin(a) * o.s * 0.45,
        o.s * 0.42, o.s * 0.26, o.color, a);
    }
    circ(ctx, o.x, o.y, o.s * 0.32, '#ffd94d');
  },

  house(ctx, o) {
    const w = o.s * 2.1, h = o.s * 1.5;
    shadow(ctx, o.x, o.y + h * 0.62, w * 0.62);
    rect(ctx, o.x - w / 2, o.y - h * 0.1, w, h * 0.72, o.color);
    rect(ctx, o.x - w / 2, o.y - h * 0.1, w, h * 0.1, 'rgba(0,0,0,0.12)');
    poly(ctx, [[o.x - w * 0.62, o.y - h * 0.08], [o.x + w * 0.62, o.y - h * 0.08], [o.x, o.y - h * 0.78]], o.color2);
    rect(ctx, o.x + w * 0.24, o.y - h * 0.72, w * 0.14, h * 0.34, '#9a6a4a');
    rrect(ctx, o.x - w * 0.13, o.y + h * 0.12, w * 0.26, h * 0.5, 3, '#6b4226');
    circ(ctx, o.x + w * 0.07, o.y + h * 0.38, 2.5, '#ffd94d');
    for (const dx of [-0.34, 0.34]) {
      rrect(ctx, o.x + dx * w - w * 0.11, o.y + h * 0.02, w * 0.22, h * 0.3, 2,
        o.variant ? '#ffe9a3' : '#bfe3f2');
      line(ctx, o.x + dx * w, o.y + h * 0.02, o.x + dx * w, o.y + h * 0.32, 'rgba(60,50,40,0.55)', 2);
      line(ctx, o.x + dx * w - w * 0.11, o.y + h * 0.17, o.x + dx * w + w * 0.11, o.y + h * 0.17, 'rgba(60,50,40,0.55)', 2);
    }
  },

  lighthouse(ctx, o) {
    const w = o.s * 0.85, h = o.s * 2.9;
    shadow(ctx, o.x, o.y + h * 0.52, w * 1.1);
    for (let i = 0; i < 4; i++) {
      const t0 = i / 4, t1 = (i + 1) / 4;
      const w0 = w * (1 - t0 * 0.35), w1 = w * (1 - t1 * 0.35);
      const y0 = o.y + h * 0.5 - t0 * h * 0.82, y1 = o.y + h * 0.5 - t1 * h * 0.82;
      poly(ctx, [[o.x - w0 / 2, y0], [o.x + w0 / 2, y0], [o.x + w1 / 2, y1], [o.x - w1 / 2, y1]],
        i % 2 ? '#f4f1ea' : o.color);
    }
    rrect(ctx, o.x - w * 0.42, o.y - h * 0.44, w * 0.84, h * 0.14, 3, '#33404f');
    rrect(ctx, o.x - w * 0.3, o.y - h * 0.58, w * 0.6, h * 0.15, 3, o.variant ? '#ffe9a3' : '#9fc6d8');
    poly(ctx, [[o.x - w * 0.45, o.y - h * 0.58], [o.x + w * 0.45, o.y - h * 0.58], [o.x, o.y - h * 0.74]], '#33404f');
    if (o.variant) {
      const g = ctx.createLinearGradient(o.x, o.y - h * 0.5, o.x + o.s * 3.4, o.y - h * 0.2);
      g.addColorStop(0, 'rgba(255,233,163,0.5)');
      g.addColorStop(1, 'rgba(255,233,163,0)');
      poly(ctx, [[o.x, o.y - h * 0.55], [o.x + o.s * 3.4, o.y - h * 0.75], [o.x + o.s * 3.4, o.y - h * 0.05]], g);
    }
  },

  boat(ctx, o) {
    const f = o.flip ? -1 : 1;
    ellipse(ctx, o.x, o.y + o.s * 0.75, o.s * 1.5, o.s * 0.22, 'rgba(255,255,255,0.35)');
    poly(ctx, [[o.x - o.s * 1.35, o.y + o.s * 0.1], [o.x + o.s * 1.35, o.y + o.s * 0.1],
      [o.x + o.s * 0.95, o.y + o.s * 0.72], [o.x - o.s * 0.95, o.y + o.s * 0.72]], o.color);
    rect(ctx, o.x - o.s * 1.35, o.y - o.s * 0.02, o.s * 2.7, o.s * 0.16, o.color2);
    line(ctx, o.x, o.y + o.s * 0.1, o.x, o.y - o.s * 1.75, '#6b4226', Math.max(2.5, o.s * 0.1));
    poly(ctx, [[o.x + f * o.s * 0.08, o.y - o.s * 1.7], [o.x + f * o.s * 0.08, o.y - o.s * 0.15],
      [o.x + f * o.s * 1.05, o.y - o.s * 0.15]], '#f7f3e8');
    poly(ctx, [[o.x - f * o.s * 0.08, o.y - o.s * 1.45], [o.x - f * o.s * 0.08, o.y - o.s * 0.15],
      [o.x - f * o.s * 0.8, o.y - o.s * 0.15]], o.color2);
    if (o.variant) {
      poly(ctx, [[o.x, o.y - o.s * 1.78], [o.x + f * o.s * 0.55, o.y - o.s * 1.62], [o.x, o.y - o.s * 1.45]], '#e2483d');
    }
  },

  lamp(ctx, o) {
    shadow(ctx, o.x, o.y + o.s * 1.6, o.s * 0.55);
    rect(ctx, o.x - o.s * 0.09, o.y - o.s * 0.6, o.s * 0.18, o.s * 2.2, '#33404f');
    rrect(ctx, o.x - o.s * 0.32, o.y + o.s * 1.45, o.s * 0.64, o.s * 0.18, 3, '#33404f');
    if (o.variant) {
      const g = ctx.createRadialGradient(o.x, o.y - o.s * 0.95, 2, o.x, o.y - o.s * 0.95, o.s * 1.7);
      g.addColorStop(0, 'rgba(255,220,130,0.65)');
      g.addColorStop(1, 'rgba(255,220,130,0)');
      circ(ctx, o.x, o.y - o.s * 0.95, o.s * 1.7, g);
    }
    circ(ctx, o.x, o.y - o.s * 0.95, o.s * 0.42, o.variant ? '#ffe9a3' : '#cfe0ea');
    poly(ctx, [[o.x - o.s * 0.55, o.y - o.s * 1.25], [o.x + o.s * 0.55, o.y - o.s * 1.25], [o.x, o.y - o.s * 1.65]], o.color);
  },

  bench(ctx, o) {
    shadow(ctx, o.x, o.y + o.s * 0.75, o.s * 1.35);
    for (let i = 0; i < 3; i++) rrect(ctx, o.x - o.s * 1.3, o.y - o.s * (0.75 - i * 0.3), o.s * 2.6, o.s * 0.2, 3, o.color);
    rrect(ctx, o.x - o.s * 1.35, o.y + o.s * 0.18, o.s * 2.7, o.s * 0.22, 3, o.color2);
    for (const dx of [-1.05, 1.05]) rect(ctx, o.x + dx * o.s - 3, o.y + o.s * 0.35, 6, o.s * 0.45, '#33404f');
  },

  kite(ctx, o) {
    const f = o.flip ? -1 : 1;
    ctx.beginPath();
    ctx.moveTo(o.x, o.y + o.s * 0.9);
    ctx.quadraticCurveTo(o.x - f * o.s * 0.9, o.y + o.s * 1.8, o.x - f * o.s * 0.4, o.y + o.s * 2.7);
    ctx.strokeStyle = 'rgba(40,50,70,0.6)';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    poly(ctx, [[o.x, o.y - o.s], [o.x + o.s * 0.72, o.y], [o.x, o.y + o.s * 0.95], [o.x - o.s * 0.72, o.y]], o.color);
    poly(ctx, [[o.x, o.y - o.s], [o.x + o.s * 0.72, o.y], [o.x, o.y]], o.color2);
    poly(ctx, [[o.x, o.y + o.s * 0.95], [o.x - o.s * 0.72, o.y], [o.x, o.y]], 'rgba(255,255,255,0.35)');
    for (let i = 0; i < 3; i++) {
      const t = 0.35 + i * 0.3;
      const bx = o.x - f * o.s * (0.75 * t), by = o.y + o.s * (0.9 + 1.7 * t);
      poly(ctx, [[bx - 7, by], [bx + 7, by - 5], [bx + 7, by + 5]], i % 2 ? o.color : o.color2);
    }
  },

  balloon(ctx, o) {
    ctx.beginPath();
    ctx.moveTo(o.x, o.y + o.s * 1.05);
    ctx.quadraticCurveTo(o.x + o.s * 0.5, o.y + o.s * 1.7, o.x + o.s * 0.1, o.y + o.s * 2.4);
    ctx.strokeStyle = 'rgba(40,50,70,0.55)';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ellipse(ctx, o.x, o.y, o.s * 0.82, o.s * 1.0, o.color);
    ellipse(ctx, o.x - o.s * 0.3, o.y - o.s * 0.35, o.s * 0.26, o.s * 0.45, 'rgba(255,255,255,0.45)', -0.4);
    poly(ctx, [[o.x - o.s * 0.14, o.y + o.s * 0.95], [o.x + o.s * 0.14, o.y + o.s * 0.95], [o.x, o.y + o.s * 1.18]], o.color2);
  },

  cat(ctx, o) {
    const f = o.flip ? -1 : 1;
    shadow(ctx, o.x, o.y + o.s * 0.85, o.s * 1.0);
    ctx.beginPath();
    ctx.arc(o.x - f * o.s * 0.85, o.y + o.s * 0.25, o.s * 0.55, Math.PI * 0.4, Math.PI * 1.5);
    ctx.strokeStyle = o.color;
    ctx.lineWidth = o.s * 0.28;
    ctx.lineCap = 'round';
    ctx.stroke();
    ellipse(ctx, o.x, o.y + o.s * 0.3, o.s * 0.85, o.s * 0.62, o.color);
    circ(ctx, o.x + f * o.s * 0.62, o.y - o.s * 0.35, o.s * 0.52, o.color);
    poly(ctx, [[o.x + f * o.s * 0.25, o.y - o.s * 0.7], [o.x + f * o.s * 0.38, o.y - o.s * 1.15], [o.x + f * o.s * 0.62, o.y - o.s * 0.78]], o.color);
    poly(ctx, [[o.x + f * o.s * 0.68, o.y - o.s * 0.8], [o.x + f * o.s * 0.95, o.y - o.s * 1.1], [o.x + f * o.s * 1.02, o.y - o.s * 0.55]], o.color);
    circ(ctx, o.x + f * o.s * 0.78, o.y - o.s * 0.4, o.s * 0.09, '#1c2430');
    if (o.variant) rrect(ctx, o.x + f * o.s * 0.3, o.y - o.s * 0.05, o.s * 0.55, o.s * 0.18, 4, '#e2483d');
    for (const dx of [-0.45, 0.45]) rrect(ctx, o.x + dx * o.s - o.s * 0.14, o.y + o.s * 0.62, o.s * 0.28, o.s * 0.3, 4, o.color2);
  },

  stall(ctx, o) {
    const w = o.s * 2.6, h = o.s * 1.9;
    shadow(ctx, o.x, o.y + h * 0.55, w * 0.58);
    rect(ctx, o.x - w / 2, o.y - h * 0.05, w, h * 0.6, '#8a5a34');
    rect(ctx, o.x - w / 2, o.y - h * 0.05, w, h * 0.12, '#a06a3e');
    for (const dx of [-0.46, 0.46]) rect(ctx, o.x + dx * w - 3, o.y - h * 0.55, 6, h * 0.55, '#6b4226');
    for (let i = 0; i < 6; i++) {
      const x0 = o.x - w * 0.58 + (i * w * 1.16) / 6;
      poly(ctx, [[x0, o.y - h * 0.42], [x0 + (w * 1.16) / 6, o.y - h * 0.42],
        [o.x + (x0 - o.x) * 0.82 + (w * 0.95) / 6, o.y - h * 0.78], [o.x + (x0 - o.x) * 0.82, o.y - h * 0.78]],
        i % 2 ? '#f7f3e8' : o.color);
      circ(ctx, x0 + (w * 1.16) / 12, o.y - h * 0.42, w * 0.045, i % 2 ? '#f7f3e8' : o.color);
    }
    const goods = ['#e2483d', '#f2994a', '#ffd94d', '#7bc96f', '#b565d8'];
    for (let i = 0; i < 5; i++) {
      const gx = o.x - w * 0.38 + i * w * 0.19;
      circ(ctx, gx, o.y - h * 0.16, o.s * 0.2, goods[(i + (o.variant ? 2 : 0)) % goods.length]);
      circ(ctx, gx + o.s * 0.14, o.y - h * 0.28, o.s * 0.17, goods[(i + 1) % goods.length]);
    }
  },

  crate(ctx, o) {
    shadow(ctx, o.x, o.y + o.s * 0.8, o.s * 1.0);
    rrect(ctx, o.x - o.s * 0.85, o.y - o.s * 0.75, o.s * 1.7, o.s * 1.55, 4, o.color);
    for (const t of [-0.35, 0.05, 0.45]) rect(ctx, o.x - o.s * 0.85, o.y + t * o.s, o.s * 1.7, 3, 'rgba(70,45,20,0.45)');
    line(ctx, o.x - o.s * 0.85, o.y - o.s * 0.75, o.x + o.s * 0.85, o.y + o.s * 0.8, 'rgba(70,45,20,0.4)', 4);
    line(ctx, o.x + o.s * 0.85, o.y - o.s * 0.75, o.x - o.s * 0.85, o.y + o.s * 0.8, 'rgba(70,45,20,0.4)', 4);
    if (o.variant) {
      circ(ctx, o.x - o.s * 0.3, o.y - o.s * 0.95, o.s * 0.3, '#e2483d');
      circ(ctx, o.x + o.s * 0.25, o.y - o.s * 1.0, o.s * 0.32, '#f2994a');
      circ(ctx, o.x, o.y - o.s * 1.2, o.s * 0.3, '#ffd94d');
    }
  },

  barrel(ctx, o) {
    shadow(ctx, o.x, o.y + o.s * 1.05, o.s * 0.85);
    ellipse(ctx, o.x, o.y, o.s * 0.78, o.s * 1.05, o.color);
    ellipse(ctx, o.x, o.y - o.s * 1.02, o.s * 0.62, o.s * 0.2, o.color2);
    for (const t of [-0.55, 0, 0.55]) {
      ctx.beginPath();
      ctx.ellipse(o.x, o.y + t * o.s, o.s * (0.78 - Math.abs(t) * 0.12), o.s * 0.18, 0, 0.15, Math.PI - 0.15);
      ctx.strokeStyle = 'rgba(50,35,20,0.55)';
      ctx.lineWidth = 4;
      ctx.stroke();
    }
  },

  planet(ctx, o) {
    const g = ctx.createRadialGradient(o.x - o.s * 0.4, o.y - o.s * 0.4, o.s * 0.2, o.x, o.y, o.s * 1.25);
    g.addColorStop(0, o.color2);
    g.addColorStop(1, o.color);
    circ(ctx, o.x, o.y, o.s, g);
    ellipse(ctx, o.x - o.s * 0.3, o.y + o.s * 0.25, o.s * 0.35, o.s * 0.18, 'rgba(255,255,255,0.25)', -0.4);
    ellipse(ctx, o.x + o.s * 0.35, o.y - o.s * 0.4, o.s * 0.28, o.s * 0.15, 'rgba(0,0,0,0.15)', 0.3);
    if (o.variant) {
      ctx.beginPath();
      ctx.ellipse(o.x, o.y + o.s * 0.12, o.s * 1.65, o.s * 0.42, -0.22, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255,217,150,0.9)';
      ctx.lineWidth = o.s * 0.2;
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(o.x, o.y + o.s * 0.12, o.s * 1.65, o.s * 0.42, -0.22, Math.PI * 1.02, Math.PI * 1.98);
      ctx.strokeStyle = 'rgba(255,240,200,0.95)';
      ctx.stroke();
    }
  },

  rocket(ctx, o) {
    const f = o.flip ? -1 : 1;
    ctx.save();
    ctx.translate(o.x, o.y);
    ctx.rotate(f * 0.5);
    poly(ctx, [[-o.s * 0.32, o.s * 0.75], [o.s * 0.32, o.s * 0.75], [0, o.s * 1.75]], '#f2994a');
    poly(ctx, [[-o.s * 0.2, o.s * 0.75], [o.s * 0.2, o.s * 0.75], [0, o.s * 1.35]], '#ffd94d');
    poly(ctx, [[-o.s * 0.42, o.s * 0.25], [-o.s * 0.95, o.s * 0.95], [-o.s * 0.35, o.s * 0.85]], o.color2);
    poly(ctx, [[o.s * 0.42, o.s * 0.25], [o.s * 0.95, o.s * 0.95], [o.s * 0.35, o.s * 0.85]], o.color2);
    ctx.beginPath();
    ctx.moveTo(0, -o.s * 1.6);
    ctx.quadraticCurveTo(o.s * 0.55, -o.s * 0.7, o.s * 0.48, o.s * 0.8);
    ctx.lineTo(-o.s * 0.48, o.s * 0.8);
    ctx.quadraticCurveTo(-o.s * 0.55, -o.s * 0.7, 0, -o.s * 1.6);
    ctx.fillStyle = o.color;
    ctx.fill();
    circ(ctx, 0, -o.s * 0.45, o.s * 0.3, '#8fd3f4');
    ctx.beginPath();
    ctx.arc(0, -o.s * 0.45, o.s * 0.3, 0, Math.PI * 2);
    ctx.strokeStyle = '#5a6b7d';
    ctx.lineWidth = 3;
    ctx.stroke();
    rect(ctx, -o.s * 0.48, o.s * 0.45, o.s * 0.96, o.s * 0.18, o.color2);
    ctx.restore();
  },

  satellite(ctx, o) {
    const f = o.flip ? -1 : 1;
    ctx.save();
    ctx.translate(o.x, o.y);
    ctx.rotate(f * -0.35);
    for (const d of [-1, 1]) {
      rrect(ctx, d * o.s * 0.55 - (d < 0 ? o.s * 1.15 : 0), -o.s * 0.42, o.s * 1.15, o.s * 0.84, 4, o.color);
      for (let i = 1; i < 4; i++) line(ctx, d * o.s * 0.55 + d * i * o.s * 0.29, -o.s * 0.42,
        d * o.s * 0.55 + d * i * o.s * 0.29, o.s * 0.42, 'rgba(255,255,255,0.5)', 2);
    }
    rrect(ctx, -o.s * 0.45, -o.s * 0.62, o.s * 0.9, o.s * 1.24, 6, o.color2);
    circ(ctx, 0, -o.s * 0.25, o.s * 0.2, o.variant ? '#ff5d5d' : '#8fd3f4');
    line(ctx, 0, o.s * 0.62, 0, o.s * 1.15, '#c8d4e0', 3);
    circ(ctx, 0, o.s * 1.22, o.s * 0.13, '#ffd94d');
    ctx.restore();
  },

  star(ctx, o) {
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const r = i % 2 ? o.s * 0.45 : o.s;
      pts.push([o.x + Math.cos(a) * r, o.y + Math.sin(a) * r]);
    }
    poly(ctx, pts, o.color);
  },

  astronaut(ctx, o) {
    const f = o.flip ? -1 : 1;
    rrect(ctx, o.x - o.s * 0.95, o.y - o.s * 0.75, o.s * 0.55, o.s * 1.35, 8, o.color2);
    line(ctx, o.x - o.s * 0.45, o.y + o.s * 0.55, o.x - o.s * 0.75, o.y + o.s * 1.35, '#e8eef4', o.s * 0.42);
    line(ctx, o.x + o.s * 0.4, o.y + o.s * 0.55, o.x + o.s * 0.85, o.y + o.s * 1.2, '#e8eef4', o.s * 0.42);
    line(ctx, o.x + f * o.s * 0.55, o.y - o.s * 0.35, o.x + f * o.s * 1.25, o.y - o.s * 0.95, '#e8eef4', o.s * 0.4);
    line(ctx, o.x - f * o.s * 0.55, o.y - o.s * 0.3, o.x - f * o.s * 1.05, o.y + o.s * 0.35, '#e8eef4', o.s * 0.4);
    rrect(ctx, o.x - o.s * 0.62, o.y - o.s * 0.8, o.s * 1.24, o.s * 1.5, o.s * 0.4, '#f2f6fa');
    rrect(ctx, o.x - o.s * 0.34, o.y - o.s * 0.25, o.s * 0.68, o.s * 0.55, 5, o.color);
    circ(ctx, o.x - o.s * 0.16, o.y - o.s * 0.08, o.s * 0.09, '#ff5d5d');
    circ(ctx, o.x + o.s * 0.14, o.y - o.s * 0.08, o.s * 0.09, '#7bc96f');
    circ(ctx, o.x, o.y - o.s * 1.25, o.s * 0.62, '#f2f6fa');
    ellipse(ctx, o.x + f * o.s * 0.08, o.y - o.s * 1.22, o.s * 0.44, o.s * 0.38, '#2b4a6b');
    ellipse(ctx, o.x - f * o.s * 0.12, o.y - o.s * 1.38, o.s * 0.18, o.s * 0.12, 'rgba(255,255,255,0.65)', -0.5);
    if (o.variant) {
      line(ctx, o.x + f * o.s * 1.25, o.y - o.s * 0.95, o.x + f * o.s * 1.25, o.y - o.s * 1.9, '#c8d4e0', 3);
      poly(ctx, [[o.x + f * o.s * 1.25, o.y - o.s * 1.9], [o.x + f * o.s * 1.95, o.y - o.s * 1.72],
        [o.x + f * o.s * 1.25, o.y - o.s * 1.52]], '#e2483d');
    }
  },

  clock(ctx, o) {
    circ(ctx, o.x, o.y, o.s, o.color2);
    circ(ctx, o.x, o.y, o.s * 0.86, '#fdfaf2');
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      line(ctx, o.x + Math.cos(a) * o.s * 0.72, o.y + Math.sin(a) * o.s * 0.72,
        o.x + Math.cos(a) * o.s * 0.8, o.y + Math.sin(a) * o.s * 0.8, '#4a4238', 2.5);
    }
    const ha = o.variant ? -0.6 : 2.4, ma = o.variant ? 1.9 : -1.2;
    line(ctx, o.x, o.y, o.x + Math.cos(ha) * o.s * 0.45, o.y + Math.sin(ha) * o.s * 0.45, '#33291d', 5);
    line(ctx, o.x, o.y, o.x + Math.cos(ma) * o.s * 0.68, o.y + Math.sin(ma) * o.s * 0.68, o.color, 3.5);
    circ(ctx, o.x, o.y, 4, '#33291d');
  },

  windowPane(ctx, o) {
    const w = o.s * 1.7, h = o.s * 2.1;
    rrect(ctx, o.x - w / 2 - 5, o.y - h / 2 - 5, w + 10, h + 10, 6, o.color2);
    const g = ctx.createLinearGradient(o.x, o.y - h / 2, o.x, o.y + h / 2);
    if (o.variant) { g.addColorStop(0, '#ffe9a3'); g.addColorStop(1, '#f7b955'); }
    else { g.addColorStop(0, '#a8dcf5'); g.addColorStop(1, '#e3f4fb'); }
    rect(ctx, o.x - w / 2, o.y - h / 2, w, h, g);
    if (!o.variant) {
      circ(ctx, o.x - w * 0.25, o.y - h * 0.28, o.s * 0.28, '#ffd94d');
      ellipse(ctx, o.x + w * 0.2, o.y - h * 0.18, o.s * 0.42, o.s * 0.18, 'rgba(255,255,255,0.9)');
      poly(ctx, [[o.x - w / 2, o.y + h / 2], [o.x - w * 0.1, o.y + h * 0.12], [o.x + w * 0.25, o.y + h / 2]], '#7bc96f');
      poly(ctx, [[o.x + w * 0.05, o.y + h / 2], [o.x + w * 0.38, o.y + h * 0.2], [o.x + w / 2, o.y + h / 2]], '#5da653');
    }
    line(ctx, o.x, o.y - h / 2, o.x, o.y + h / 2, o.color2, 5);
    line(ctx, o.x - w / 2, o.y, o.x + w / 2, o.y, o.color2, 5);
    poly(ctx, [[o.x - w / 2, o.y - h / 2], [o.x - w * 0.18, o.y - h / 2], [o.x - w * 0.3, o.y + h * 0.1], [o.x - w / 2, o.y + h * 0.1]], o.color);
    poly(ctx, [[o.x + w / 2, o.y - h / 2], [o.x + w * 0.18, o.y - h / 2], [o.x + w * 0.3, o.y + h * 0.1], [o.x + w / 2, o.y + h * 0.1]], o.color);
  },

  shelf(ctx, o) {
    const w = o.s * 2.6;
    for (const dy of [-0.55, 0.45]) {
      rrect(ctx, o.x - w / 2, o.y + dy * o.s, w, o.s * 0.16, 3, o.color2);
      const cols = ['#e2483d', '#3f7fbf', '#7bc96f', '#f2994a', '#b565d8', '#ffd94d'];
      let bx = o.x - w / 2 + 8;
      for (let i = 0; i < 6; i++) {
        const bw = o.s * (0.22 + ((i * 37 + (dy > 0 ? 11 : 0)) % 10) / 60);
        const bh = o.s * (0.62 + ((i * 53) % 10) / 45);
        if (o.variant && dy < 0 && i === 3) {
          rrect(ctx, bx, o.y + dy * o.s - o.s * 0.42, o.s * 0.5, o.s * 0.42, 4, '#fdfaf2');
          circ(ctx, bx + o.s * 0.25, o.y + dy * o.s - o.s * 0.62, o.s * 0.16, '#e2483d');
        } else {
          rrect(ctx, bx, o.y + dy * o.s - bh, bw, bh, 2, cols[(i + (dy > 0 ? 3 : 0)) % cols.length]);
        }
        bx += bw + 5;
      }
    }
  },

  pot(ctx, o) {
    shadow(ctx, o.x, o.y + o.s * 0.95, o.s * 1.05);
    poly(ctx, [[o.x - o.s * 0.75, o.y - o.s * 0.15], [o.x + o.s * 0.75, o.y - o.s * 0.15],
      [o.x + o.s * 0.55, o.y + o.s * 0.9], [o.x - o.s * 0.55, o.y + o.s * 0.9]], o.color);
    rrect(ctx, o.x - o.s * 0.85, o.y - o.s * 0.32, o.s * 1.7, o.s * 0.22, 4, o.color2);
    for (const [dx, dy, c] of [[-0.4, -0.75, '#ff7bac'], [0, -1.0, '#e2483d'], [0.42, -0.72, '#ffd94d'], [-0.15, -0.6, '#b565d8']]) {
      line(ctx, o.x, o.y - o.s * 0.3, o.x + dx * o.s, o.y + dy * o.s, '#3e8e4f', 3);
      circ(ctx, o.x + dx * o.s, o.y + dy * o.s, o.s * 0.24, c);
      circ(ctx, o.x + dx * o.s, o.y + dy * o.s, o.s * 0.1, '#fff3c4');
    }
  },

  tableSet(ctx, o) {
    shadow(ctx, o.x, o.y + o.s * 1.15, o.s * 1.9);
    for (const dx of [-1.35, 1.35]) {
      rrect(ctx, o.x + dx * o.s - o.s * 0.32, o.y - o.s * 0.55, o.s * 0.64, o.s * 1.0, 5, o.color2);
      rrect(ctx, o.x + dx * o.s - o.s * 0.38, o.y + o.s * 0.35, o.s * 0.76, o.s * 0.18, 4, o.color2);
      rect(ctx, o.x + dx * o.s - o.s * 0.3, o.y + o.s * 0.5, 5, o.s * 0.65, '#5a4028');
      rect(ctx, o.x + dx * o.s + o.s * 0.22, o.y + o.s * 0.5, 5, o.s * 0.65, '#5a4028');
    }
    ellipse(ctx, o.x, o.y + o.s * 0.05, o.s * 1.55, o.s * 0.42, o.color);
    ellipse(ctx, o.x, o.y - o.s * 0.05, o.s * 1.55, o.s * 0.42, o.color2);
    rect(ctx, o.x - 4, o.y + o.s * 0.25, 8, o.s * 0.85, '#5a4028');
    ellipse(ctx, o.x, o.y - o.s * 0.22, o.s * 0.62, o.s * 0.24, '#fdfaf2');
    circ(ctx, o.x - o.s * 0.3, o.y - o.s * 0.42, o.s * 0.24, '#e2483d');
    circ(ctx, o.x + o.s * 0.05, o.y - o.s * 0.52, o.s * 0.26, '#f2994a');
    circ(ctx, o.x + o.s * 0.38, o.y - o.s * 0.4, o.s * 0.23, '#ffd94d');
    if (o.variant) {
      rrect(ctx, o.x + o.s * 0.95, o.y - o.s * 0.55, o.s * 0.34, o.s * 0.42, 4, '#3f7fbf');
      ctx.beginPath();
      ctx.arc(o.x + o.s * 1.36, o.y - o.s * 0.34, o.s * 0.16, -1.2, 1.2);
      ctx.strokeStyle = '#3f7fbf';
      ctx.lineWidth = 4;
      ctx.stroke();
    }
  },

  fridge(ctx, o) {
    const w = o.s * 1.35, h = o.s * 2.7;
    shadow(ctx, o.x, o.y + h * 0.52, w * 0.62);
    rrect(ctx, o.x - w / 2, o.y - h / 2, w, h, 8, o.color);
    line(ctx, o.x - w / 2, o.y - h * 0.14, o.x + w / 2, o.y - h * 0.14, 'rgba(0,0,0,0.18)', 3);
    rrect(ctx, o.x + w * 0.32, o.y - h * 0.42, 5, h * 0.2, 2, 'rgba(0,0,0,0.35)');
    rrect(ctx, o.x + w * 0.32, o.y - h * 0.06, 5, h * 0.24, 2, 'rgba(0,0,0,0.35)');
    const magnets = ['#e2483d', '#ffd94d', '#3f7fbf', '#7bc96f'];
    magnets.forEach((c, i) => {
      if (o.variant && i === 2) return;
      circ(ctx, o.x - w * 0.28 + (i % 2) * w * 0.3, o.y - h * 0.36 + Math.floor(i / 2) * h * 0.14, 6, c);
    });
    rrect(ctx, o.x - w * 0.34, o.y + h * 0.08, w * 0.5, h * 0.3, 3, '#fdfaf2');
    for (let i = 0; i < 4; i++) line(ctx, o.x - w * 0.28, o.y + h * (0.15 + i * 0.06), o.x + w * 0.1, o.y + h * (0.15 + i * 0.06), '#9db3c4', 2.5);
  },

  fountain(ctx, o) {
    shadow(ctx, o.x, o.y + o.s * 1.05, o.s * 1.7);
    ellipse(ctx, o.x, o.y + o.s * 0.75, o.s * 1.65, o.s * 0.45, o.color2);
    ellipse(ctx, o.x, o.y + o.s * 0.62, o.s * 1.45, o.s * 0.36, '#8fd3f4');
    rect(ctx, o.x - o.s * 0.16, o.y - o.s * 0.55, o.s * 0.32, o.s * 1.25, o.color2);
    ellipse(ctx, o.x, o.y - o.s * 0.5, o.s * 0.85, o.s * 0.26, o.color2);
    ellipse(ctx, o.x, o.y - o.s * 0.58, o.s * 0.7, o.s * 0.2, '#8fd3f4');
    circ(ctx, o.x, o.y - o.s * 1.05, o.s * 0.22, o.color);
    for (const d of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(o.x, o.y - o.s * 1.0);
      ctx.quadraticCurveTo(o.x + d * o.s * 0.9, o.y - o.s * 1.25, o.x + d * o.s * 1.25, o.y + o.s * 0.55);
      ctx.strokeStyle = 'rgba(150,215,250,0.85)';
      ctx.lineWidth = 3.5;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(o.x + d * o.s * 0.6, o.y - o.s * 0.5);
      ctx.quadraticCurveTo(o.x + d * o.s * 1.15, o.y - o.s * 0.55, o.x + d * o.s * 1.4, o.y + o.s * 0.6);
      ctx.stroke();
    }
  },

  tent(ctx, o) {
    shadow(ctx, o.x, o.y + o.s * 0.95, o.s * 1.6);
    poly(ctx, [[o.x - o.s * 1.55, o.y + o.s * 0.95], [o.x + o.s * 1.55, o.y + o.s * 0.95], [o.x, o.y - o.s * 1.25]], o.color);
    poly(ctx, [[o.x, o.y - o.s * 1.25], [o.x + o.s * 1.55, o.y + o.s * 0.95], [o.x + o.s * 0.35, o.y + o.s * 0.95]], o.color2);
    poly(ctx, [[o.x - o.s * 0.45, o.y + o.s * 0.95], [o.x + o.s * 0.45, o.y + o.s * 0.95], [o.x, o.y - o.s * 0.25]],
      o.variant ? '#ffe9a3' : '#3a2c22');
    if (o.variant) {
      line(ctx, o.x, o.y - o.s * 1.25, o.x, o.y - o.s * 1.75, '#6b4226', 3);
      poly(ctx, [[o.x, o.y - o.s * 1.75], [o.x + o.s * 0.62, o.y - o.s * 1.58], [o.x, o.y - o.s * 1.4]], '#e2483d');
    }
  },

  umbrella(ctx, o) {
    shadow(ctx, o.x, o.y + o.s * 1.55, o.s * 1.15);
    line(ctx, o.x, o.y - o.s * 0.2, o.x, o.y + o.s * 1.5, '#6b4226', 5);
    for (let i = 0; i < 6; i++) {
      const a0 = Math.PI + (i * Math.PI) / 6, a1 = Math.PI + ((i + 1) * Math.PI) / 6;
      ctx.beginPath();
      ctx.moveTo(o.x, o.y - o.s * 0.55);
      ctx.arc(o.x, o.y - o.s * 0.2, o.s * 1.45, a0, a1);
      ctx.closePath();
      ctx.fillStyle = i % 2 ? '#f7f3e8' : o.color;
      ctx.fill();
    }
    circ(ctx, o.x, o.y - o.s * 1.68, 5, o.color2);
  },
};

export function paintObject(ctx, o) {
  const fn = PAINTERS[o.kind];
  if (fn) fn(ctx, o);
}

export { circ, ellipse, rect, rrect, poly, line };
