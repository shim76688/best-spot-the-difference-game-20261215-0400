// Twin Pictures — a spot-the-difference game.
//
// Two procedurally painted pictures sit side by side; the right one hides a
// handful of seeded changes. Click either picture where they differ. Find
// them all before the clock runs out, across five scenes of rising count.

import { buildScene, SCENE_COUNT, PANEL_W, PANEL_H } from './scenes.js';

const VIEW_W = 1280;
const VIEW_H = 480;
const PANEL_Y = 84;
const LEFT_X = 14;
const RIGHT_X = VIEW_W - 14 - PANEL_W;
const DIFF_COUNTS = [5, 7, 8, 10, 12];

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const baseSeed = Number(params.get('seed') || 1) || 1;

const game = {
  screen: 'title', // title | play | complete | win | timeout
  sceneIndex: 0,
  scene: null,
  seed: baseSeed,
  score: 0,
  sceneScore: 0,
  mistakes: 0,
  hintsLeft: 3,
  timeLeft: 0,
  timeTotal: 0,
  toast: '',
  toastUntil: 0,
  marks: [], // transient wrong-click crosses {x,y,side,until}
  hintPulse: null, // {x,y,until}
  frozen: Boolean(shot),
  now: 0,
  streak: 0,
  lastFindAt: -99999,
  particles: [],
  shakeUntil: 0,
  muted: false,
  difficulty: 1, // 0 relaxed, 1 normal, 2 expert
  crosshair: { x: PANEL_W / 2, y: PANEL_H / 2, side: 'left', visible: false },
};

function remaining() {
  return game.scene.diffs.filter((d) => !d.found).length;
}

function startScene(index, keepScore = true) {
  game.sceneIndex = index;
  const diffCount = Math.max(3, DIFF_COUNTS[index] + (game.difficulty - 1) * 2);
  game.scene = buildScene(index, game.seed + index * 101, diffCount);
  game.hintsLeft = game.difficulty === 0 ? 5 : game.difficulty === 2 ? 2 : 3;
  game.streak = 0;
  game.particles = [];
  game.mistakes = 0;
  game.sceneScore = 0;
  game.timeTotal = (75 + DIFF_COUNTS[index] * 12) * (game.difficulty === 0 ? 1.5 : game.difficulty === 2 ? 0.75 : 1);
  game.timeLeft = game.timeTotal;
  game.marks = [];
  game.hintPulse = null;
  if (!keepScore) game.score = 0;
  game.screen = 'play';
  announce(`${game.scene.title}. Find ${game.scene.diffs.length} differences.`);
}

function announce(text) {
  if (statusEl) statusEl.textContent = text;
}

function toast(text) {
  game.toast = text;
  game.toastUntil = game.now + 2200;
  announce(text);
}

function panelAt(x, y) {
  if (y < PANEL_Y || y > PANEL_Y + PANEL_H) return null;
  if (x >= LEFT_X && x <= LEFT_X + PANEL_W) return { side: 'left', px: x - LEFT_X, py: y - PANEL_Y };
  if (x >= RIGHT_X && x <= RIGHT_X + PANEL_W) return { side: 'right', px: x - RIGHT_X, py: y - PANEL_Y };
  return null;
}

// Tiny WebAudio synth: no audio files, just oscillators with envelopes.
let audioCtx = null;
function tone(freq, delay, dur, type = 'sine', gain = 0.16) {
  if (game.muted || shot) return;
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    const t0 = audioCtx.currentTime + delay;
    const osc = audioCtx.createOscillator();
    const amp = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    amp.gain.setValueAtTime(gain, t0);
    amp.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(amp).connect(audioCtx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  } catch { /* sound is decoration; never break the game for it */ }
}
const sfx = {
  found(streak) { tone(660 + streak * 60, 0, 0.18); tone(990 + streak * 60, 0.09, 0.24); },
  wrong() { tone(160, 0, 0.22, 'square', 0.07); tone(120, 0.08, 0.26, 'square', 0.07); },
  hint() { tone(1180, 0, 0.3, 'triangle', 0.12); },
  win() { [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.13, 0.34, 'triangle', 0.18)); },
  lose() { [392, 330, 262].forEach((f, i) => tone(f, i * 0.16, 0.3, 'triangle', 0.14)); },
};

function burst(x, y) {
  for (let i = 0; i < 22; i++) {
    const a = (i / 22) * Math.PI * 2;
    const speed = 40 + Math.random() * 90;
    game.particles.push({
      x, y, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed - 30,
      born: game.now, life: 650 + Math.random() * 350,
      colour: ['#ffd94d', '#ff7bac', '#57c785', '#64c8ff'][i % 4],
    });
  }
}

function guess(px, py, side) {
  const hit = game.scene.diffs.find(
    (d) => !d.found && Math.hypot(d.x - px, d.y - py) <= d.r,
  );
  if (hit) {
    hit.found = true;
    hit.foundAt = game.now;
    game.streak = game.now - game.lastFindAt < 9000 ? game.streak + 1 : 0;
    game.lastFindAt = game.now;
    const gained = 100 + game.streak * 25;
    game.score += gained;
    game.sceneScore += gained;
    burst(hit.x, hit.y);
    sfx.found(game.streak);
    toast(`Found it — ${hit.label}.${game.streak > 0 ? ` Streak x${game.streak + 1}, +${gained}!` : ''} ${remaining()} to go.`);
    if (remaining() === 0) {
      const bonus = Math.round(game.timeLeft) * 5;
      game.score += bonus;
      game.sceneScore += bonus;
      game.screen = game.sceneIndex + 1 >= SCENE_COUNT ? 'win' : 'complete';
      sfx.win();
      announce(game.screen === 'win' ? 'You found every difference!' : 'Scene complete.');
    }
  } else {
    game.mistakes += 1;
    game.timeLeft = Math.max(0, game.timeLeft - 5);
    game.score = Math.max(0, game.score - 25);
    game.marks.push({ x: px, y: py, side, until: game.now + 700 });
    game.streak = 0;
    game.shakeUntil = game.now + 320;
    sfx.wrong();
    toast('Not there — minus 5 seconds.');
  }
}

function useHint() {
  if (game.screen !== 'play' || game.hintsLeft <= 0) return;
  const open = game.scene.diffs.filter((d) => !d.found);
  if (!open.length) return;
  const pick = open[Math.floor(Math.random() * open.length)];
  game.hintsLeft -= 1;
  game.score = Math.max(0, game.score - 50);
  game.hintPulse = { x: pick.x, y: pick.y, until: game.now + 2400 };
  sfx.hint();
  toast('Hint: look inside the pulsing ring.');
}

canvas.addEventListener('pointerdown', (event) => {
  const rect = canvas.getBoundingClientRect();
  const x = ((event.clientX - rect.left) / rect.width) * VIEW_W;
  const y = ((event.clientY - rect.top) / rect.height) * VIEW_H;
  if (game.screen === 'title') { startScene(0, false); return; }
  if (game.screen === 'complete') { startScene(game.sceneIndex + 1); return; }
  if (game.screen === 'win') { game.seed += 17; startScene(0, false); return; }
  if (game.screen === 'timeout') { startScene(game.sceneIndex); return; }
  if (game.screen === 'paused') { game.screen = 'play'; return; }
  if (game.screen !== 'play') return;
  if (y < PANEL_Y && x > VIEW_W - 250 && x < VIEW_W - 140) { useHint(); return; }
  if (y < PANEL_Y && x > VIEW_W - 130) { startScene(game.sceneIndex); return; }
  const panel = panelAt(x, y);
  if (panel) guess(panel.px, panel.py, panel.side);
});

window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (key === 'm') { game.muted = !game.muted; toast(game.muted ? 'Sound off.' : 'Sound on.'); return; }
  if (key === 'p' && (game.screen === 'play' || game.screen === 'paused')) {
    game.screen = game.screen === 'play' ? 'paused' : 'play';
    return;
  }
  if (game.screen === 'title' && ['1', '2', '3'].includes(key)) {
    game.difficulty = Number(key) - 1;
    return;
  }
  if (game.screen === 'play' && key.startsWith('arrow')) {
    event.preventDefault();
    const c = game.crosshair;
    c.visible = true;
    const step = event.shiftKey ? 42 : 14;
    if (key === 'arrowleft') { c.x -= step; if (c.x < 0) { c.side = 'left'; c.x = Math.max(0, c.x + PANEL_W); } }
    if (key === 'arrowright') { c.x += step; if (c.x > PANEL_W) { c.side = 'right'; c.x = Math.min(PANEL_W, c.x - PANEL_W); } }
    if (key === 'arrowup') c.y = Math.max(0, c.y - step);
    if (key === 'arrowdown') c.y = Math.min(PANEL_H, c.y + step);
    return;
  }
  if (game.screen === 'play' && key === 'enter' && game.crosshair.visible) {
    guess(game.crosshair.x, game.crosshair.y, game.crosshair.side);
    return;
  }
  if (key === 'h') useHint();
  else if (key === 'r' && game.screen === 'play') startScene(game.sceneIndex);
  else if (key === 'enter' || key === ' ') {
    if (game.screen === 'title') startScene(0, false);
    else if (game.screen === 'complete') startScene(game.sceneIndex + 1);
    else if (game.screen === 'win') { game.seed += 17; startScene(0, false); }
    else if (game.screen === 'timeout') startScene(game.sceneIndex);
  }
});

// ---------- drawing ----------

function rr(x, y, w, h, r, fill) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
}

function text(str, x, y, size, fill, align = 'left', weight = 700) {
  ctx.font = `${weight} ${size}px "Segoe UI", system-ui, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = fill;
  ctx.fillText(str, x, y);
}

function drawPanel(side, ox) {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 6;
  rr(ox, PANEL_Y, PANEL_W, PANEL_H, 14, '#ffffff');
  ctx.restore();
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(ox, PANEL_Y, PANEL_W, PANEL_H, 14);
  ctx.clip();
  ctx.translate(ox, PANEL_Y);
  game.scene.paint(ctx, side);
  for (const d of game.scene.diffs) {
    if (!d.found) continue;
    const age = d.foundAt === undefined ? 9999 : game.now - d.foundAt;
    const pop = age < 380 ? 1 + Math.sin((age / 380) * Math.PI) * 0.45 : 1;
    ctx.beginPath();
    ctx.arc(d.x, d.y, Math.max(24, d.r * 0.78) * pop, 0, Math.PI * 2);
    ctx.strokeStyle = '#ffcf3f';
    ctx.lineWidth = 7;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(d.x, d.y, Math.max(24, d.r * 0.78) * pop, 0, Math.PI * 2);
    ctx.strokeStyle = '#e2483d';
    ctx.lineWidth = 3.5;
    ctx.stroke();
  }
  if (game.hintPulse && game.now < game.hintPulse.until) {
    const t = 1 - (game.hintPulse.until - game.now) / 2400;
    const r = 26 + Math.sin(t * Math.PI * 6) * 10 + t * 18;
    ctx.beginPath();
    ctx.arc(game.hintPulse.x, game.hintPulse.y, r, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(64,200,255,0.95)';
    ctx.lineWidth = 4;
    ctx.setLineDash([10, 7]);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  for (const m of game.marks) {
    if (m.side !== side || game.now > m.until) continue;
    ctx.strokeStyle = '#e2483d';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(m.x - 13, m.y - 13); ctx.lineTo(m.x + 13, m.y + 13);
    ctx.moveTo(m.x + 13, m.y - 13); ctx.lineTo(m.x - 13, m.y + 13);
    ctx.stroke();
  }
  for (const pt of game.particles) {
    const age = (game.now - pt.born) / pt.life;
    if (age < 0 || age > 1) continue;
    ctx.globalAlpha = 1 - age;
    ctx.beginPath();
    ctx.arc(pt.x + (pt.vx * (game.now - pt.born)) / 1000,
      pt.y + (pt.vy * (game.now - pt.born)) / 1000 + age * age * 46,
      4.5 * (1 - age) + 1, 0, Math.PI * 2);
    ctx.fillStyle = pt.colour;
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  if (game.crosshair.visible && game.crosshair.side === side && game.screen === 'play') {
    const c = game.crosshair;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(c.x, c.y, 17, 0, Math.PI * 2);
    ctx.moveTo(c.x - 24, c.y); ctx.lineTo(c.x - 8, c.y);
    ctx.moveTo(c.x + 8, c.y); ctx.lineTo(c.x + 24, c.y);
    ctx.moveTo(c.x, c.y - 24); ctx.lineTo(c.x, c.y - 8);
    ctx.moveTo(c.x, c.y + 8); ctx.lineTo(c.x, c.y + 24);
    ctx.stroke();
  }
  ctx.restore();
  ctx.beginPath();
  ctx.roundRect(ox, PANEL_Y, PANEL_W, PANEL_H, 14);
  ctx.strokeStyle = 'rgba(255,255,255,0.85)';
  ctx.lineWidth = 3;
  ctx.stroke();
}

function drawHud() {
  const left = remaining();
  text('TWIN PICTURES', 18, 30, 25, '#ffffff', 'left', 800);
  text(`Scene ${game.sceneIndex + 1}/${SCENE_COUNT} · ${game.scene.title}`, 18, 58, 16, '#bcd2ea', 'left', 600);

  rr(VIEW_W / 2 - 150, 10, 300, 58, 29, left === 0 ? '#2e9e5b' : '#e2483d');
  text(left === 0 ? 'ALL FOUND!' : `${left} DIFFERENCE${left === 1 ? '' : 'S'} LEFT`,
    VIEW_W / 2, 40, 24, '#ffffff', 'center', 800);

  const mins = Math.floor(Math.max(0, game.timeLeft) / 60);
  const secs = Math.floor(Math.max(0, game.timeLeft) % 60);
  const urgent = game.timeLeft <= 20 && game.screen === 'play';
  text(`${mins}:${String(secs).padStart(2, '0')}`, VIEW_W / 2 - 205, 40, 26,
    urgent ? '#ff8a7a' : '#ffffff', 'center', 800);
  text(`Score ${game.score}`, VIEW_W / 2 + 215, 40, 21, '#ffd94d', 'center', 800);

  rr(VIEW_W - 248, 16, 104, 42, 12, game.hintsLeft > 0 ? '#2b6cb0' : '#4a5568');
  text(`Hint x${game.hintsLeft}`, VIEW_W - 196, 38, 18, '#ffffff', 'center', 700);
  rr(VIEW_W - 132, 16, 116, 42, 12, '#4a5568');
  text('Restart', VIEW_W - 74, 38, 18, '#ffffff', 'center', 700);

  // One dot per difference: gold when ringed, hollow while it still hides.
  const dots = game.scene.diffs;
  dots.forEach((d, i) => {
    const dx = VIEW_W / 2 - ((dots.length - 1) * 22) / 2 + i * 22;
    ctx.beginPath();
    ctx.arc(dx, 75, 6, 0, Math.PI * 2);
    if (d.found) { ctx.fillStyle = '#ffd94d'; ctx.fill(); }
    else { ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 2; ctx.stroke(); }
  });
  if (game.streak > 0 && game.screen === 'play') {
    text(`streak x${game.streak + 1}`, VIEW_W / 2 + 215, 62, 15, '#ff9f43', 'center', 800);
  }
  rr(LEFT_X, 72, VIEW_W - LEFT_X * 2, 6, 3, 'rgba(255,255,255,0.18)');
  const frac = Math.max(0, Math.min(1, game.timeLeft / game.timeTotal));
  rr(LEFT_X, 72, (VIEW_W - LEFT_X * 2) * frac, 6, 3, urgent ? '#ff6b57' : '#57c785');
}

function overlay(title, lines, button) {
  ctx.fillStyle = 'rgba(10,16,30,0.62)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  rr(VIEW_W / 2 - 340, 104, 680, 288, 22, 'rgba(18,28,48,0.96)');
  ctx.beginPath();
  ctx.roundRect(VIEW_W / 2 - 340, 104, 680, 288, 22);
  ctx.strokeStyle = 'rgba(255,217,77,0.7)';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  text(title, VIEW_W / 2, 152, 44, '#ffd94d', 'center', 800);
  lines.forEach((lineStr, i) => text(lineStr, VIEW_W / 2, 196 + i * 28, 19, '#e6eef8', 'center', 600));
  rr(VIEW_W / 2 - 130, 326, 260, 48, 24, '#e2483d');
  text(button, VIEW_W / 2, 351, 21, '#ffffff', 'center', 800);
}

function draw() {
  ctx.save();
  if (game.now < game.shakeUntil) {
    const k = (game.shakeUntil - game.now) / 320;
    ctx.translate(Math.sin(game.now / 18) * 5 * k, 0);
  }
  const g = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  g.addColorStop(0, '#16233d');
  g.addColorStop(1, '#0d1526');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  drawPanel('left', LEFT_X);
  drawPanel('right', RIGHT_X);
  drawHud();
  if (game.toast && game.now < game.toastUntil && game.screen === 'play') {
    rr(VIEW_W / 2 - 260, VIEW_H - 44, 520, 34, 17, 'rgba(10,16,30,0.82)');
    text(game.toast, VIEW_W / 2, VIEW_H - 26, 17, '#ffffff', 'center', 600);
  }
  if (game.screen === 'title') {
    overlay('Twin Pictures', [
      'Two pictures, a few sneaky changes.',
      'Click either picture where they differ.',
      'Wrong clicks cost 5 seconds. H = hint, R = restart.',
      'Five scenes: harbour, garden, market, kitchen, deep space.',
      `Difficulty: ${['Relaxed', 'Normal', 'Expert'][game.difficulty]} — press 1, 2 or 3 to change.`,
    ], 'Start playing');
  } else if (game.screen === 'complete') {
    overlay('Scene complete!', [
      `${game.scene.title} solved with ${game.mistakes} mistake${game.mistakes === 1 ? '' : 's'}.`,
      `Scene score ${game.sceneScore} · Total ${game.score}`,
      `Next scene hides ${DIFF_COUNTS[game.sceneIndex + 1]} differences.`,
    ], 'Next scene');
  } else if (game.screen === 'win') {
    overlay('You win!', [
      'Every difference in all five scenes, found.',
      `Final score ${game.score}`,
      'Play again for a fresh set of changes.',
    ], 'Play again');
  } else if (game.screen === 'paused') {
    overlay('Paused', [
      `${remaining()} differences still hiding in ${game.scene.title}.`,
      'Press P or click to keep looking.',
    ], 'Resume');
  } else if (game.screen === 'timeout') {
    overlay("Time's up!", [
      `${remaining()} difference${remaining() === 1 ? '' : 's'} stayed hidden in ${game.scene.title}.`,
      'The pictures reshuffle — try again.',
    ], 'Retry scene');
  }
  ctx.restore();
}

function resize() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = VIEW_W * dpr;
  canvas.height = VIEW_H * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
window.addEventListener('resize', resize);
resize();

// Screenshot staging: ?shot=play|start|play2|end&seed=N renders a real,
// deterministic mid-game state (some differences already ringed, several
// still hiding, counter visible) and freezes the clock.
function stageShot(name) {
  if (name === 'start') {
    startScene(0, false);
    game.scene.diffs.slice(0, 2).forEach((d) => { d.found = true; });
    game.score = 200;
    game.screen = 'title';
  } else if (name === 'play2') {
    startScene(4, false);
    game.scene.diffs.slice(0, 4).forEach((d) => { d.found = true; });
    game.score = 1840;
    game.timeLeft = 96;
    game.hintsLeft = 2;
    toast(`Found it — ${game.scene.diffs[3].label}. ${remaining()} to go.`);
  } else if (name === 'end') {
    startScene(1, false);
    game.scene.diffs.forEach((d) => { d.found = true; });
    game.score = 3260;
    game.sceneScore = 940;
    game.timeLeft = 54;
    game.screen = 'complete';
  } else {
    startScene(0, false);
    game.scene.diffs.slice(0, 3).forEach((d) => { d.found = true; });
    game.score = 320;
    game.timeLeft = 104;
    toast(`Found it — ${game.scene.diffs[2].label}. ${remaining()} to go.`);
  }
  game.now = 1000;
  game.toastUntil = game.now + 100000;
}

if (shot) {
  stageShot(shot);
  draw();
} else {
  startScene(0, false);
  game.screen = 'title';
  let last = performance.now();
  const frame = (t) => {
    const dt = Math.min(0.1, (t - last) / 1000);
    last = t;
    game.now = t;
    if (game.screen === 'play') {
      game.timeLeft -= dt;
      if (game.timeLeft <= 0) {
        game.timeLeft = 0;
        game.screen = 'timeout';
        sfx.lose();
        announce("Time's up.");
      }
    }
    draw();
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
