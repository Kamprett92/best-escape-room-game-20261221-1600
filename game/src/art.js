// All art is drawn with canvas paths at runtime — no images, no network.
// One room, one frame: stone watch-room, arched window, desk, shelf, clock,
// painting, vent, keypad safe, and the iron-banded door with its three locks.
export const W = 1280, H = 720;

function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r);
  c.closePath();
}
function box(c, x, y, w, h, fill, stroke) {
  c.fillStyle = fill; c.fillRect(x, y, w, h);
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = 2; c.strokeRect(x, y, w, h); }
}
function circ(c, x, y, r, fill, stroke) {
  c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = 2; c.stroke(); }
}
function line(c, x1, y1, x2, y2, stroke, w = 2) {
  c.strokeStyle = stroke; c.lineWidth = w; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
}
function text(c, s, x, y, size, fill, align = 'center', weight = '700', font = 'Georgia, serif') {
  c.fillStyle = fill; c.textAlign = align; c.textBaseline = 'middle';
  c.font = `${weight} ${size}px ${font}`;
  c.fillText(s, x, y);
}
function grad(c, x, y, w, h, stops, vertical = true) {
  const g = vertical ? c.createLinearGradient(x, y, x, y + h) : c.createLinearGradient(x, y, x + w, y);
  for (const [o, col] of stops) g.addColorStop(o, col);
  c.fillStyle = g; c.fillRect(x, y, w, h);
  return g;
}
// Deterministic pseudo-random from a seed, so bricks and stars never swim.
function rng(seed) { let s = seed; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }

export function drawRoom(c, S, now) {
  const t = now / 1000;
  const dawn = S.escaped;
  // --- stone wall ---
  grad(c, 0, 0, W, 648, dawn ? [[0, '#4a4258'], [1, '#6b5a52']] : [[0, '#232838'], [0.6, '#2c3044'], [1, '#343248']]);
  const r = rng(42);
  c.strokeStyle = 'rgba(0,0,0,0.28)'; c.lineWidth = 2;
  for (let row = 0; row < 9; row++) {
    const y = 76 + row * 64;
    line(c, 0, y, W, y, 'rgba(0,0,0,0.28)', 2);
    for (let i = 0; i < 10; i++) {
      const x = ((i + (row % 2) * 0.5) * 140 + r() * 18) % W;
      line(c, x, y, x, y + 64, 'rgba(0,0,0,0.22)', 2);
    }
  }
  // warm lamp wash / cold moon wash
  const wash = c.createRadialGradient(200, 420, 40, 200, 420, 760);
  wash.addColorStop(0, S.flags.lampLit || dawn ? 'rgba(255,190,90,0.20)' : 'rgba(140,170,255,0.10)');
  wash.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = wash; c.fillRect(0, 0, W, 648);
  // --- floor boards ---
  grad(c, 0, 596, W, 52, [[0, '#4c3626'], [1, '#33241a']]);
  for (let i = 0; i < 16; i++) line(c, i * 84 + 20, 596, i * 84 - 30, 648, 'rgba(0,0,0,0.35)', 2);
  line(c, 0, 596, W, 596, '#1c1410', 3);
  drawRug(c, S);
  drawWindow(c, S, t);
  drawCoat(c, S);
  drawShelf(c, S);
  drawClock(c, S);
  drawPainting(c, S);
  drawVent(c, S);
  drawDesk(c, S, t);
  drawPlant(c, S, t);
  drawSafe(c, S, t);
  drawDoor(c, S, t);
  drawCat(c, S, t);
  // dust motes drifting in the lamplight
  c.fillStyle = 'rgba(255,225,170,0.35)';
  const dr = rng(7);
  for (let i = 0; i < 26; i++) {
    const x = (dr() * W + Math.sin(t * 0.24 + i) * 14 + W) % W;
    const y = 110 + ((dr() * 480 + t * 6 * (0.4 + dr())) % 500);
    c.beginPath(); c.arc(x, y, 1.4, 0, Math.PI * 2); c.fill();
  }
  // hover highlight
  if (S.hover && !S.overlay) {
    const h = S.hover;
    c.save();
    c.strokeStyle = 'rgba(255,205,110,0.95)'; c.lineWidth = 3;
    c.shadowColor = 'rgba(255,190,80,0.8)'; c.shadowBlur = 14;
    rr(c, h.x - 4, h.y - 4, h.w + 8, h.h + 8, 12); c.stroke();
    c.restore();
    const label = h.label;
    c.font = '700 17px Georgia, serif';
    const tw = c.measureText(label).width + 26;
    const lx = Math.min(Math.max(S.mouse.x - tw / 2, 8), W - tw - 8);
    const ly = Math.max(h.y - 46, 72);
    rr(c, lx, ly, tw, 34, 9); c.fillStyle = 'rgba(16,14,24,0.92)'; c.fill();
    c.strokeStyle = '#c9a45c'; c.lineWidth = 1.5; c.stroke();
    text(c, label, lx + tw / 2, ly + 18, 17, '#ffe2a8');
  }
}

function drawRug(c, S) {
  c.save();
  c.beginPath(); c.moveTo(560, 640); c.lineTo(600, 582); c.lineTo(860, 582); c.lineTo(900, 640); c.closePath();
  c.fillStyle = '#6e2f35'; c.fill();
  c.clip();
  c.strokeStyle = '#c9a45c'; c.lineWidth = 3;
  for (let i = 0; i < 5; i++) { c.beginPath(); c.ellipse(730, 612, 60 + i * 34, 12 + i * 7, 0, 0, Math.PI * 2); c.stroke(); }
  c.fillStyle = 'rgba(255,220,160,0.5)';
  for (let i = 0; i < 9; i++) circ(c, 600 + i * 33, 612, 3, 'rgba(255,220,160,0.55)');
  c.restore();
}

function drawWindow(c, S, t) {
  const x = 108, y = 104, w = 196, h = 286;
  // stone arch frame
  c.fillStyle = '#171a26';
  c.beginPath();
  c.moveTo(x - 14, y + h); c.lineTo(x - 14, y + 90);
  c.quadraticCurveTo(x + w / 2, y - 58, x + w + 14, y + 90);
  c.lineTo(x + w + 14, y + h); c.closePath(); c.fill();
  c.save();
  c.beginPath();
  c.moveTo(x, y + h); c.lineTo(x, y + 88);
  c.quadraticCurveTo(x + w / 2, y - 40, x + w, y + 88);
  c.lineTo(x + w, y + h); c.closePath(); c.clip();
  grad(c, x, y - 40, w, h + 40, S.escaped
    ? [[0, '#7fb2d9'], [0.55, '#f2c98a'], [1, '#e88f5f']]
    : [[0, '#0a1230'], [0.6, '#16264e'], [1, '#1d3a5f']]);
  const sr = rng(99);
  if (!S.escaped) for (let i = 0; i < 46; i++) circ(c, x + sr() * w, y + sr() * 190, sr() * 1.6 + 0.5, 'rgba(255,255,255,0.85)');
  // moon (or rising sun)
  circ(c, x + 138, y + 66, 27, S.escaped ? '#ffe9b0' : '#f4ecd2');
  if (!S.escaped) circ(c, x + 126, y + 58, 23, '#101c3e');
  // sea with shimmering path
  grad(c, x, y + 196, w, 96, S.escaped ? [[0, '#3d7ea6'], [1, '#265a7d']] : [[0, '#12294a'], [1, '#0a1a33']]);
  for (let i = 0; i < 22; i++) {
    const wy = y + 204 + i * 4, ww = 12 + i * 2.4;
    const wx = x + 138 + Math.sin(t * 1.6 + i * 1.7) * 8;
    line(c, wx - ww / 2, wy, wx + ww / 2, wy, S.escaped ? 'rgba(255,220,150,0.75)' : 'rgba(210,225,255,0.55)', 2);
  }
  // distant headland + tiny lighthouse beam
  c.fillStyle = S.escaped ? '#3a4a5a' : '#0c1626';
  c.beginPath(); c.moveTo(x, y + 196); c.lineTo(x + 66, y + 168); c.lineTo(x + 104, y + 196); c.closePath(); c.fill();
  const beamA = 0.5 + Math.sin(t * 0.7) * 0.5;
  c.fillStyle = `rgba(255,240,190,${0.10 + beamA * 0.13})`;
  c.beginPath(); c.moveTo(x + 58, y + 158); c.lineTo(x + w, y + 118 + beamA * 60); c.lineTo(x + w, y + 168 + beamA * 60); c.closePath(); c.fill();
  box(c, x + 52, y + 156, 12, 30, '#e8e2d2'); box(c, x + 52, y + 164, 12, 7, '#b8452f');
  c.restore();
  // mullions + sill
  line(c, x + w / 2, y + 26, x + w / 2, y + h, '#12141f', 7);
  line(c, x, y + 196, x + w, y + 196, '#12141f', 7);
  box(c, x - 20, y + h, w + 40, 14, '#3d2c1e', '#1c1410');
  // curtains
  for (const side of [0, 1]) {
    const cx = side ? x + w - 26 : x;
    grad(c, cx, y + 30, 26, 250, [[0, '#7a3340'], [1, '#55222d']], false);
    for (let i = 0; i < 4; i++) line(c, cx + 5 + i * 6, y + 34, cx + 5 + i * 6, y + 276, 'rgba(0,0,0,0.3)', 2);
  }
}

function drawCoat(c, S) {
  const x = 340, y = 150;
  circ(c, x + 18, y + 4, 6, '#c9a45c');
  c.fillStyle = '#2e4a4f';
  c.beginPath();
  c.moveTo(x + 18, y + 8); c.lineTo(x - 8, y + 42); c.lineTo(x - 14, y + 178);
  c.lineTo(x + 50, y + 178); c.lineTo(x + 44, y + 42); c.closePath(); c.fill();
  c.strokeStyle = '#1b2f33'; c.lineWidth = 2; c.stroke();
  line(c, x + 18, y + 16, x + 18, y + 174, '#1b2f33', 2);
  for (let i = 0; i < 4; i++) circ(c, x + 24, y + 52 + i * 30, 3.4, '#c9a45c');
  box(c, x - 6, y + 128, 22, 26, '#274045', '#1b2f33');
  if (!S.flags.gotMatches) box(c, x - 1, y + 120, 12, 12, '#d96f32', '#7a3a14');
  text(c, 'coat', x + 18, y + 196, 13, 'rgba(230,220,200,0.55)', 'center', '400', 'Georgia, serif');
}

function drawShelf(c, S) {
  const x = 452, y = 150, w = 164, h = 330;
  box(c, x, y, w, h, '#3a281a', '#1e140c');
  const cols = ['#8c3b34', '#2e5a6b', '#c9a45c', '#44583a', '#5d4470', '#a35d2d', '#33506e', '#7a3340'];
  const br = rng(5);
  for (let shelf = 0; shelf < 4; shelf++) {
    const sy = y + 14 + shelf * 80;
    let bx = x + 12;
    while (bx < x + w - 26) {
      const bw = 13 + br() * 12, bh = 52 + br() * 14;
      if (br() > 0.88) { bx += 16; continue; }
      box(c, bx, sy + 66 - bh, bw, bh, cols[Math.floor(br() * cols.length)]);
      line(c, bx + 3, sy + 66 - bh + 8, bx + bw - 3, sy + 66 - bh + 8, 'rgba(255,230,180,0.65)', 2);
      bx += bw + 3;
    }
    box(c, x + 6, sy + 66, w - 12, 8, '#54381f');
  }
  // jar + hourglass on top shelf area
  box(c, x + w - 42, y + 30, 20, 36, '#7a9ab5', '#4a6a82'); text(c, 'oil', x + w - 32, y + 49, 10, '#eaf4fa');
  text(c, 'logbooks', x + w / 2, y + h + 18, 13, 'rgba(230,220,200,0.55)', 'center', '400');
}

function drawClock(c, S) {
  const x = 700, y = 172, r = 58;
  circ(c, x, y, r + 8, '#4a3220', '#241708');
  circ(c, x, y, r, '#efe6cf');
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * Math.PI * 2;
    const big = i % 3 === 0;
    line(c, x + Math.sin(a) * (r - (big ? 14 : 9)), y - Math.cos(a) * (r - (big ? 14 : 9)),
      x + Math.sin(a) * (r - 4), y - Math.cos(a) * (r - 4), '#3a3226', big ? 4 : 2);
  }
  text(c, '12', x, y - r + 24, 17, '#3a3226');
  text(c, '6', x, y + r - 22, 17, '#3a3226');
  // Stopped at 7:42 — the clue in plain sight.
  const hourA = ((7 + 42 / 60) / 12) * Math.PI * 2;
  const minA = (42 / 60) * Math.PI * 2;
  line(c, x, y, x + Math.sin(hourA) * 30, y - Math.cos(hourA) * 30, '#22202a', 7);
  line(c, x, y, x + Math.sin(minA) * 44, y - Math.cos(minA) * 44, '#22202a', 5);
  circ(c, x, y, 6, '#b8452f');
  // pendulum case below
  box(c, x - 22, y + r + 4, 44, 74, '#4a3220', '#241708');
  line(c, x, y + r + 10, x, y + r + 58, '#c9a45c', 3);
  circ(c, x, y + r + 64, 11, '#c9a45c', '#8a6d2f');
  text(c, 'stopped 7:42', x, y + r + 96, 15, '#ffe2a8');
}

export function drawSymbol(c, name, x, y, s, col = '#ffe2a8') {
  c.save(); c.translate(x, y); c.strokeStyle = col; c.fillStyle = col; c.lineWidth = s * 0.11; c.lineCap = 'round';
  if (name === 'moon') {
    c.beginPath(); c.arc(0, 0, s * 0.42, Math.PI * 0.35, Math.PI * 1.65); c.stroke();
    c.beginPath(); c.arc(s * 0.22, 0, s * 0.34, Math.PI * 1.5, Math.PI * 0.5, true); c.stroke();
  } else if (name === 'wave') {
    c.beginPath();
    for (let i = 0; i <= 24; i++) { const px = -s * 0.45 + i / 24 * s * 0.9; const py = Math.sin(i / 24 * Math.PI * 2.4) * s * 0.2; i ? c.lineTo(px, py) : c.moveTo(px, py); }
    c.stroke();
    c.beginPath();
    for (let i = 0; i <= 24; i++) { const px = -s * 0.45 + i / 24 * s * 0.9; const py = s * 0.3 + Math.sin(i / 24 * Math.PI * 2.4 + 1) * s * 0.14; i ? c.lineTo(px, py) : c.moveTo(px, py); }
    c.stroke();
  } else if (name === 'star') {
    c.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5, rad = i % 2 ? s * 0.2 : s * 0.46;
      const px = Math.cos(a) * rad, py = Math.sin(a) * rad;
      i ? c.lineTo(px, py) : c.moveTo(px, py);
    }
    c.closePath(); c.fill();
  } else if (name === 'anchor') {
    line(c, 0, -s * 0.42, 0, s * 0.4, col, s * 0.11);
    line(c, -s * 0.26, -s * 0.18, s * 0.26, -s * 0.18, col, s * 0.11);
    c.beginPath(); c.arc(0, s * 0.05, s * 0.38, Math.PI * 0.15, Math.PI * 0.85); c.stroke();
    circ(c, 0, -s * 0.42, s * 0.1, null, col);
  } else if (name === 'gull') {
    c.beginPath(); c.arc(-s * 0.22, 0, s * 0.24, Math.PI * 1.15, Math.PI * 1.95); c.stroke();
    c.beginPath(); c.arc(s * 0.22, 0, s * 0.24, Math.PI * 1.05, Math.PI * 1.85); c.stroke();
  } else { // shell
    c.beginPath(); c.arc(0, s * 0.18, s * 0.4, Math.PI, 0); c.closePath(); c.stroke();
    for (let i = -2; i <= 2; i++) line(c, 0, s * 0.18, i * s * 0.17, -s * 0.2 + Math.abs(i) * s * 0.05, col, s * 0.07);
  }
  c.restore();
}

function drawPainting(c, S) {
  const x = 792, y = 104, w = 196, h = 150;
  box(c, x - 8, y - 8, w + 16, h + 16, '#6b4d22', '#3a2a10');
  grad(c, x, y, w, h, [[0, '#1b2c52'], [0.62, '#27506e'], [1, '#173d57']]);
  // three panels, three symbols, in order — the dial clue
  const names = ['moon', 'wave', 'star'];
  for (let i = 0; i < 3; i++) {
    const px = x + 12 + i * 60;
    rr(c, px, y + 16, 52, 92, 6);
    c.fillStyle = 'rgba(240,230,205,0.10)'; c.fill();
    c.strokeStyle = 'rgba(255,226,168,0.55)'; c.lineWidth = 1.5; c.stroke();
    drawSymbol(c, names[i], px + 26, y + 56, 44);
    text(c, names[i].toUpperCase(), px + 26, y + 94, 12, '#ffe2a8');
    if (i < 2) text(c, '\u2192', px + 56, y + 58, 18, '#c9a45c');
  }
  // painted sea at the bottom of the canvas
  c.strokeStyle = 'rgba(190,225,240,0.7)'; c.lineWidth = 2;
  for (let i = 0; i < 3; i++) {
    c.beginPath();
    for (let px = 0; px <= w - 16; px += 8) {
      const py = y + h - 24 + i * 8 + Math.sin(px / 22 + i * 2) * 2.6;
      px ? c.lineTo(x + 8 + px, py) : c.moveTo(x + 8, py);
    }
    c.stroke();
  }
  text(c, '\u201CThree signs over the water\u201D', x + w / 2, y + h + 24, 14, 'rgba(240,230,205,0.75)', 'center', '400');
}

function drawVent(c, S) {
  const x = 824, y = 300, w = 118, h = 92;
  box(c, x, y, w, h, '#14161f', '#05060a');
  if (S.flags.ventOpen) {
    grad(c, x + 6, y + 6, w - 12, h - 12, [[0, '#05070d'], [1, '#101623']]);
    if (!S.flags.gotFuse) {
      // the taped fuse glints in the duct
      circ(c, x + w / 2, y + h / 2, 17, 'rgba(255,210,120,0.22)');
      box(c, x + w / 2 - 20, y + h / 2 - 7, 40, 14, 'rgba(190,225,240,0.85)', '#7fa8b5');
      line(c, x + w / 2 - 14, y + h / 2, x + w / 2 + 14, y + h / 2, '#e08a3c', 3);
      text(c, 'something glints', x + w / 2, y + h + 18, 14, '#ffe2a8');
    }
    // grille swung open on its hinge
    c.save(); c.translate(x, y); c.transform(0.32, 0.06, 0, 1, 0, 0);
    box(c, -w, 0, w, h, 'rgba(70,76,92,0.9)', '#23262f');
    for (let i = 0; i < 5; i++) box(c, -w + 10, 10 + i * 16, w - 20, 7, '#23262f');
    c.restore();
  } else {
    box(c, x + 4, y + 4, w - 8, h - 8, '#454b5c', '#23262f');
    for (let i = 0; i < 5; i++) box(c, x + 14, y + 12 + i * 16, w - 28, 7, '#20242f');
    for (const [sx, sy] of [[x + 12, y + 12], [x + w - 12, y + 12], [x + 12, y + h - 12], [x + w - 12, y + h - 12]]) {
      circ(c, sx, sy, 5, '#c8ccd6', '#6a7080');
      line(c, sx - 3, sy, sx + 3, sy, '#454b5c', 2);
    }
  }
  text(c, 'vent', x + w / 2, y - 14, 13, 'rgba(230,220,200,0.55)', 'center', '400');
}

function drawDesk(c, S, t) {
  const x = 116, y = 452;
  // desktop + legs + drawer bank
  box(c, x, y, 344, 18, '#5d3f24', '#2e1d0f');
  box(c, x + 10, y + 18, 20, 126, '#4a3220');
  box(c, x + 238, y + 18, 212, 126, '#4a3220', '#2e1d0f');
  // drawer front
  const dx = 252, dy = 486, dw = 196, dh = 66;
  const open = S.flags.drawerOpen;
  box(c, dx, dy, dw, dh, open ? '#2e1d0f' : '#6b4a2a', '#2e1d0f');
  if (open) {
    box(c, dx + 8, dy + 8, dw - 16, dh - 16, '#1d130a');
    box(c, dx + 22, dy + 18, 70, 34, '#e8dfc8'); // tide tables
    text(c, 'TIDES', dx + 57, dy + 36, 13, '#5a4a30');
    text(c, 'open', dx + dw - 34, dy + 22, 13, '#9fd49a');
  } else {
    rr(c, dx + 10, dy + 10, dw - 20, dh - 20, 6);
    c.strokeStyle = '#3a2812'; c.lineWidth = 2; c.stroke();
    circ(c, dx + dw / 2, dy + 26, 9, '#c9a45c', '#8a6d2f');
    circ(c, dx + dw / 2, dy + 24, 3.4, '#241708');
    box(c, dx + dw / 2 - 2, dy + 26, 4, 8, '#241708');
    text(c, 'LOCK 1', dx + dw / 2, dy + dh - 13, 12, '#ffe2a8');
  }
  // oil lamp with flickering flame
  const lx = 186, ly = 452;
  if (S.flags.lampLit) {
    const flick = 0.9 + Math.sin(t * 11) * 0.06 + Math.sin(t * 23) * 0.04;
    const g = c.createRadialGradient(lx, ly - 46, 6, lx, ly - 46, 190 * flick);
    g.addColorStop(0, 'rgba(255,196,96,0.5)'); g.addColorStop(1, 'rgba(255,196,96,0)');
    c.fillStyle = g; c.fillRect(lx - 200, ly - 246, 400, 400);
    c.fillStyle = '#ffca6a';
    c.beginPath(); c.ellipse(lx, ly - 48, 7, 15 * flick, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#fff0c0';
    c.beginPath(); c.ellipse(lx, ly - 44, 3.4, 8, 0, 0, Math.PI * 2); c.fill();
  }
  c.strokeStyle = 'rgba(190,225,240,0.8)'; c.lineWidth = 2;
  rr(c, lx - 15, ly - 72, 30, 46, 9); c.stroke();
  box(c, lx - 20, ly - 26, 40, 12, '#8a6d2f', '#5a451a');
  box(c, lx - 26, ly - 14, 52, 14, '#6b5322', '#42330f');
  // logbook, mug, chart, quill
  box(c, 232, y - 16, 92, 16, '#7a3340', '#4a1e26');
  box(c, 238, y - 22, 80, 8, '#efe6cf');
  text(c, 'LOG', 278, y - 8, 12, '#ffe2a8');
  box(c, 348, y - 24, 26, 24, '#2e5a6b', '#18333d');
  c.beginPath(); c.arc(380, y - 12, 8, -1.2, 1.2); c.strokeStyle = '#2e5a6b'; c.lineWidth = 4; c.stroke();
  c.save(); c.translate(404, y - 6); c.rotate(-0.08);
  box(c, -34, -12, 68, 24, '#e8dfc8', '#b8a888');
  c.strokeStyle = '#7a9ab5'; c.lineWidth = 1.6;
  c.beginPath(); for (let i = 0; i <= 6; i++) { const px = -28 + i * 10; const py = Math.sin(i * 1.4) * 5; i ? c.lineTo(px, py) : c.moveTo(px, py); } c.stroke();
  c.restore();
  // chair
  box(c, 150, 512, 74, 12, '#4a3220');
  box(c, 156, 524, 10, 66, '#3a2818'); box(c, 208, 524, 10, 66, '#3a2818');
  box(c, 150, 452, 12, 62, '#4a3220'); box(c, 150, 462, 62, 10, '#54381f'); box(c, 150, 488, 62, 10, '#54381f');
}

function drawPlant(c, S, t) {
  const x = 524, y = 596;
  const sway = Math.sin(t * 0.9) * 2;
  c.strokeStyle = '#3f7a44'; c.lineWidth = 4; c.lineCap = 'round';
  for (let i = -3; i <= 3; i++) {
    c.beginPath();
    c.moveTo(x, y - 44);
    c.quadraticCurveTo(x + i * 12 + sway, y - 86, x + i * 17 + sway * 1.6, y - 104 + Math.abs(i) * 9);
    c.stroke();
    for (let j = 1; j <= 3; j++) {
      const px = x + i * (8 + j * 3) + sway, py = y - 58 - j * 14 + Math.abs(i) * 3;
      line(c, px, py, px - 11, py - 6, '#4c8a50', 3);
      line(c, px, py, px + 11, py - 6, '#4c8a50', 3);
    }
  }
  c.fillStyle = '#a3552f';
  c.beginPath(); c.moveTo(x - 34, y - 48); c.lineTo(x + 34, y - 48); c.lineTo(x + 26, y); c.lineTo(x - 26, y); c.closePath(); c.fill();
  box(c, x - 38, y - 58, 76, 14, '#b86438', '#7a3a1c');
  circ(c, x, y - 51, 30, null, null);
  if (!S.flags.gotBrass) {
    // a glint of brass in the soil
    circ(c, x + 14, y - 56, 8, 'rgba(255,214,120,0.35)');
    circ(c, x + 14, y - 56, 4, '#e8c26a');
  }
  text(c, 'fern', x, y + 18, 13, 'rgba(230,220,200,0.55)', 'center', '400');
}

function drawSafe(c, S, t) {
  const x = 792, y = 424, w = 196, h = 152;
  box(c, x - 6, y + h, w + 12, 12, '#241a10'); // plinth
  grad(c, x, y, w, h, [[0, '#4c5468'], [1, '#313847']]);
  c.strokeStyle = '#171b26'; c.lineWidth = 3; c.strokeRect(x, y, w, h);
  for (const [rx, ry] of [[x + 12, y + 12], [x + w - 12, y + 12], [x + 12, y + h - 12], [x + w - 12, y + h - 12]])
    circ(c, rx, ry, 4, '#9aa2b5');
  if (S.flags.safeOpen) {
    box(c, x + 14, y + 14, w - 86, h - 28, '#10131c', '#05070c');
    box(c, x + 20, y + h - 44, w - 98, 22, '#1e4d38'); // green felt
    if (!S.flags.gotIron) drawItemIcon(c, 'ironKey', x + 62, y + h - 62, 54);
    else text(c, 'empty', x + 62, y + h - 62, 14, 'rgba(230,220,200,0.6)', 'center', '400');
    // door swung open
    c.save(); c.translate(x + w - 70, y); c.transform(0.4, 0.05, 0, 1, 0, 0);
    box(c, 0, 6, 66, h - 12, '#454e63', '#171b26');
    circ(c, 33, h / 2, 17, null, '#c9a45c');
    c.restore();
    text(c, 'SAFE OPEN', x + 62, y + 30, 14, '#9fd49a');
  } else {
    // keypad panel
    rr(c, x + 20, y + 18, 92, 116, 10); c.fillStyle = '#1b1f2b'; c.fill();
    c.strokeStyle = '#0c0e14'; c.lineWidth = 2; c.stroke();
    const powered = S.flags.fuseIn;
    rr(c, x + 30, y + 28, 72, 26, 5);
    c.fillStyle = powered ? '#12351f' : '#0a0c12'; c.fill();
    text(c, powered ? '\u25CF \u25CF \u25CF' : '\u2014 \u2014 \u2014', x + 66, y + 42, 15, powered ? '#7fe08a' : '#4a5064', 'center', '700', 'monospace');
    for (let rI = 0; rI < 3; rI++) for (let cI = 0; cI < 3; cI++) {
      const bx = x + 32 + cI * 24, by = y + 62 + rI * 24;
      rr(c, bx, by, 19, 19, 4);
      c.fillStyle = powered ? '#39415a' : '#262b3a'; c.fill();
      text(c, String(rI * 3 + cI + 1), bx + 9.5, by + 10, 12, powered ? '#ffe2a8' : '#6a7086', 'center', '700', 'monospace');
    }
    // fuse slot + wheel
    rr(c, x + 128, y + 24, 48, 30, 6);
    c.fillStyle = '#141824'; c.fill(); c.strokeStyle = '#0c0e14'; c.stroke();
    if (powered) {
      box(c, x + 136, y + 33, 32, 12, 'rgba(190,225,240,0.9)', '#7fa8b5');
      line(c, x + 140, y + 39, x + 164, y + 39, '#e08a3c', 2.5);
    } else {
      const pulse = 0.55 + Math.sin(t * 3) * 0.35;
      text(c, 'FUSE?', x + 152, y + 40, 13, `rgba(255,170,90,${pulse})`, 'center', '700', 'monospace');
    }
    circ(c, x + 152, y + 100, 27, null, '#c9a45c');
    for (let i = 0; i < 3; i++) {
      const a = i / 3 * Math.PI * 2 + 0.5;
      line(c, x + 152, y + 100, x + 152 + Math.cos(a) * 27, y + 100 + Math.sin(a) * 27, '#c9a45c', 5);
    }
    circ(c, x + 152, y + 100, 7, '#c9a45c');
    text(c, 'LOCK 2 \u00B7 SAFE', x + 66, y + h - 8, 11, 'rgba(255,226,168,0.75)');
  }
}

function drawDoor(c, S, t) {
  const x = 1036, y = 104, w = 188, h = 492;
  box(c, x - 14, y - 14, w + 28, h + 14, '#241a10');
  if (S.escaped) {
    // open doorway full of dawn
    grad(c, x, y, w, h, [[0, '#ffe9b0'], [0.5, '#f7c98a'], [1, '#e89a68']]);
    circ(c, x + w / 2, y + 130, 44, '#fff6d8');
    c.fillStyle = 'rgba(70,90,110,0.85)';
    c.beginPath(); c.moveTo(x, y + 330); c.lineTo(x + 70, y + 280); c.lineTo(x + 130, y + 330); c.lineTo(x + w, y + 300); c.lineTo(x + w, y + h); c.lineTo(x, y + h); c.closePath(); c.fill();
    // the door itself, swung wide
    c.save(); c.translate(x + w, y); c.transform(0.3, 0.04, 0, 1, 0, 0);
    grad(c, 0, 0, w, h, [[0, '#5d3f24'], [1, '#45301c']], false);
    c.restore();
    text(c, 'DAWN', x + w / 2, y + 226, 26, '#7a4a20');
    return;
  }
  // planks
  for (let i = 0; i < 5; i++) {
    grad(c, x + i * (w / 5), y, w / 5, h, [[0, i % 2 ? '#5d4026' : '#654628'], [1, '#46301c']], false);
    line(c, x + i * (w / 5), y, x + i * (w / 5), y + h, '#2a1c0e', 3);
  }
  // iron bands + rivets
  for (const by of [y + 52, y + 232, y + h - 72]) {
    box(c, x, by, w, 26, '#2b2f3a', '#14161f');
    for (let i = 0; i < 6; i++) circ(c, x + 18 + i * 32, by + 13, 4, '#8b93a8');
  }
  // small barred window in the door
  rr(c, x + 58, y + 96, 72, 84, 8);
  c.fillStyle = '#0e1a30'; c.fill(); c.strokeStyle = '#14161f'; c.lineWidth = 3; c.stroke();
  circ(c, x + 108, y + 122, 12, '#f4ecd2'); circ(c, x + 102, y + 118, 10, '#0e1a30');
  for (let i = 0; i < 3; i++) line(c, x + 76 + i * 18, y + 98, x + 76 + i * 18, y + 178, '#3a4052', 5);
  // symbol dials (lock 3), readable in the frame
  const names = ['moon', 'wave', 'star', 'anchor', 'gull', 'shell'];
  text(c, 'LOCK 3', x + w / 2, y + 292, 13, '#ffe2a8');
  for (let i = 0; i < 3; i++) {
    const dx = x + 34 + i * 60, dy = y + 332;
    circ(c, dx, dy, 26, S.flags.dialSolved ? '#1e4d38' : '#1b1f2b', '#c9a45c');
    drawSymbol(c, names[S.dials[i]], dx, dy, 34, S.flags.dialSolved ? '#9fd49a' : '#ffe2a8');
  }
  // handle, keyhole, chain
  circ(c, x + w - 34, y + 392, 15, null, '#c9a45c');
  circ(c, x + w - 34, y + 392, 5, '#c9a45c');
  circ(c, x + w - 34, y + 432, 9, '#c9a45c', '#8a6d2f');
  circ(c, x + w - 34, y + 430, 3.6, '#14100a');
  box(c, x + w - 36, y + 432, 4, 9, '#14100a');
  if (!S.flags.dialSolved) {
    c.strokeStyle = '#6a7086'; c.lineWidth = 5;
    c.beginPath(); c.moveTo(x + 6, y + 392); c.quadraticCurveTo(x + w / 2, y + 428, x + w - 30, y + 392); c.stroke();
    rr(c, x + w / 2 - 17, y + 404, 34, 30, 6);
    c.fillStyle = '#8b93a8'; c.fill(); c.strokeStyle = '#454b5c'; c.lineWidth = 2; c.stroke();
    c.beginPath(); c.arc(x + w / 2, y + 404, 12, Math.PI, 0); c.strokeStyle = '#c8ccd6'; c.lineWidth = 5; c.stroke();
    circ(c, x + w / 2, y + 418, 4, '#22262f');
  } else {
    text(c, 'BOLT DRAWN', x + w / 2, y + 420, 15, '#9fd49a');
  }
  text(c, 'the way out', x + w / 2, y + h + 20, 13, 'rgba(230,220,200,0.55)', 'center', '400');
}

function drawCat(c, S, t) {
  const x = 978, y = 588;
  const breathe = Math.sin(t * 1.4) * 1.6;
  c.fillStyle = '#3a3f52';
  c.beginPath(); c.ellipse(x, y, 52, 24 + breathe * 0.4, 0, 0, Math.PI * 2); c.fill();
  circ(c, x - 42, y - 8, 19, '#454b63');
  // ears
  for (const s of [-1, 1]) {
    c.fillStyle = '#454b63';
    c.beginPath();
    c.moveTo(x - 42 + s * 14, y - 20); c.lineTo(x - 42 + s * 18, y - 36); c.lineTo(x - 42 + s * 3, y - 26);
    c.closePath(); c.fill();
  }
  // closed eye + tail curl
  line(c, x - 52, y - 8, x - 40, y - 8, '#14161f', 2.5);
  c.strokeStyle = '#454b63'; c.lineWidth = 9; c.lineCap = 'round';
  c.beginPath(); c.arc(x + 34, y + 4, 26, -0.4, 2.2); c.stroke();
  c.strokeStyle = 'rgba(255,255,255,0.16)'; c.lineWidth = 3;
  for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(x - 6 + i * 18, y - 2, 16, Math.PI * 1.15, Math.PI * 1.7); c.stroke(); }
  // sleep Zs
  const zp = (t * 0.5) % 1;
  text(c, 'z', x - 58, y - 44 - zp * 18, 15 + zp * 8, `rgba(200,215,255,${0.85 - zp * 0.7})`, 'center', '700');
  text(c, 'Biscuit', x, y + 38, 12, 'rgba(230,220,200,0.5)', 'center', '400');
}

export function drawItemIcon(c, id, x, y, s) {
  c.save(); c.translate(x, y);
  if (id === 'brassKey' || id === 'ironKey') {
    const col = id === 'brassKey' ? '#e8c26a' : '#aeb6c6';
    c.strokeStyle = col; c.lineWidth = s * 0.1; c.lineCap = 'round';
    c.beginPath(); c.arc(-s * 0.24, 0, s * 0.2, 0, Math.PI * 2); c.stroke();
    line(c, -s * 0.05, 0, s * 0.42, 0, col, s * 0.1);
    line(c, s * 0.28, 0, s * 0.28, s * 0.2, col, s * 0.09);
    line(c, s * 0.42, 0, s * 0.42, s * 0.26, col, s * 0.09);
  } else if (id === 'screwdriver') {
    line(c, -s * 0.4, s * 0.3, s * 0.12, -s * 0.22, '#c8ccd6', s * 0.09);
    c.save(); c.translate(s * 0.26, -s * 0.34); c.rotate(-Math.PI / 4);
    rr(c, -s * 0.1, -s * 0.26, s * 0.2, s * 0.52, s * 0.09);
    c.fillStyle = '#b8452f'; c.fill(); c.restore();
  } else if (id === 'fuse') {
    box(c, -s * 0.42, -s * 0.14, s * 0.84, s * 0.28, 'rgba(190,225,240,0.9)', '#7fa8b5');
    line(c, -s * 0.3, 0, s * 0.3, 0, '#e08a3c', s * 0.07);
    box(c, -s * 0.5, -s * 0.16, s * 0.1, s * 0.32, '#9aa2b5');
    box(c, s * 0.4, -s * 0.16, s * 0.1, s * 0.32, '#9aa2b5');
  } else if (id === 'note') {
    c.save(); c.rotate(-0.08);
    box(c, -s * 0.3, -s * 0.4, s * 0.6, s * 0.8, '#efe6cf', '#b8a888');
    for (let i = 0; i < 4; i++) line(c, -s * 0.2, -s * 0.24 + i * s * 0.17, s * 0.2 - (i % 2) * s * 0.12, -s * 0.24 + i * s * 0.17, '#7a6a4a', 2);
    c.restore();
  } else if (id === 'matches') {
    box(c, -s * 0.42, -s * 0.24, s * 0.84, s * 0.48, '#d96f32', '#7a3a14');
    box(c, -s * 0.42, -s * 0.24, s * 0.84, s * 0.14, '#8c3b34');
    line(c, -s * 0.1, -s * 0.24, s * 0.14, -s * 0.52, '#e8d8b0', s * 0.07);
    circ(c, s * 0.16, -s * 0.54, s * 0.09, '#b8452f');
  }
  c.restore();
}

// ---- HUD: objective, three-lock tracker, timer, message, inventory ----
export function drawHud(c, S, now, objectiveText) {
  grad(c, 0, 0, W, 64, [[0, 'rgba(10,11,18,0.96)'], [1, 'rgba(10,11,18,0.88)']]);
  line(c, 0, 64, W, 64, '#c9a45c', 2);
  text(c, 'THE KEEPER\u2019S LAST SHIFT', 22, 24, 21, '#ffe2a8', 'left');
  text(c, objectiveText, 22, 48, 15, '#cfd6e8', 'left', '400');
  // three locks tracker
  const locks = [
    ['Drawer', S.flags.drawerOpen], ['Safe', S.flags.safeOpen], ['Dial', S.flags.dialSolved],
  ];
  locks.forEach(([name, done], i) => {
    const x = 612 + i * 112;
    rr(c, x, 12, 102, 40, 9);
    c.fillStyle = done ? 'rgba(30,77,56,0.95)' : 'rgba(38,42,58,0.95)'; c.fill();
    c.strokeStyle = done ? '#7fe08a' : '#6a7086'; c.lineWidth = 1.6; c.stroke();
    text(c, done ? '\u2713 ' + name : '\uD83D\uDD12 ' + name, x + 51, 33, 15, done ? '#b8f0bc' : '#cfd6e8');
  });
  // timer + moves
  const elapsed = S.escaped ? S.finishedMs : (S.startedAt ? now - S.startedAt : 0);
  const mm = String(Math.floor(elapsed / 60000)).padStart(2, '0');
  const ss = String(Math.floor(elapsed / 1000) % 60).padStart(2, '0');
  text(c, `${mm}:${ss}  \u00B7  ${S.moves} moves`, 1136, 24, 15, '#cfd6e8', 'right', '700', 'monospace');
  // hint button
  rr(c, 1146, 14, 118, 40, 9);
  c.fillStyle = '#2b2f3a'; c.fill(); c.strokeStyle = '#c9a45c'; c.lineWidth = 1.6; c.stroke();
  // (timer text sits left of the button; button label:)
  text(c, 'HINT  (H)', 1205, 35, 15, '#ffe2a8');
  // message toast above the inventory
  if (S.started && !S.overlay) {
    c.font = '400 18px Georgia, serif';
    const tw = Math.min(c.measureText(S.message).width + 44, 1160);
    rr(c, (W - tw) / 2, 600, tw, 40, 11);
    c.fillStyle = 'rgba(13,13,22,0.93)'; c.fill();
    c.strokeStyle = '#c9a45c'; c.lineWidth = 1.6; c.stroke();
    text(c, S.message, W / 2, 621, 18, '#f4ecd2', 'center', '400');
  }
  drawInventory(c, S);
}

function drawInventory(c, S) {
  grad(c, 0, 648, W, 72, [[0, 'rgba(10,11,18,0.94)'], [1, 'rgba(10,11,18,0.98)']]);
  line(c, 0, 648, W, 648, '#c9a45c', 2);
  text(c, 'INVENTORY', 22, 676, 16, '#c9a45c', 'left');
  text(c, S.inventory.length ? 'click an item to examine it' : 'empty — search the room', 22, 698, 13, '#8b93a8', 'left', '400');
  const names = { brassKey: 'Brass key', screwdriver: 'Screwdriver', fuse: 'Glass fuse', note: 'Tide note', ironKey: 'Iron key', matches: 'Matches' };
  for (let i = 0; i < 6; i++) {
    const x = 300 + i * 116, y = 656;
    rr(c, x, y, 104, 56, 10);
    const id = S.inventory[i];
    c.fillStyle = id ? (S.selected === id ? 'rgba(90,70,30,0.95)' : 'rgba(43,47,58,0.95)') : 'rgba(24,26,36,0.8)';
    c.fill();
    c.strokeStyle = id ? '#c9a45c' : '#3a4052'; c.lineWidth = id ? 2 : 1.4;
    if (!id) c.setLineDash([5, 5]);
    c.stroke(); c.setLineDash([]);
    if (id) {
      drawItemIcon(c, id, x + 52, y + 20, 40);
      text(c, names[id], x + 52, y + 46, 12.5, '#f4ecd2');
    } else {
      text(c, '\u00B7', x + 52, y + 29, 20, '#454b5c');
    }
  }
  text(c, 'Esc closes panels \u00B7 Shift+R restarts', 1258, 684, 13, '#8b93a8', 'right', '400');
}

// ---- overlays: title, keypad, dial, win ----
export function drawOverlay(c, S, now, ui) {
  c.fillStyle = 'rgba(6,7,12,0.55)';
  c.fillRect(0, 64, W, 584);
  if (S.overlay === 'title') return drawTitle(c, S, ui);
  if (S.overlay === 'win') return drawWin(c, S, ui);
  // panel
  rr(c, 400, 138, 480, 452, 18);
  grad(c, 400, 138, 480, 452, [[0, '#232838'], [1, '#171b26']]);
  c.strokeStyle = '#c9a45c'; c.lineWidth = 2.5; c.stroke();
  const cb = ui.CLOSE_BTN;
  circ(c, cb.x + 22, cb.y + 22, 20, '#2b2f3a', '#c9a45c');
  text(c, '\u2715', cb.x + 22, cb.y + 23, 18, '#ffe2a8');
  if (S.overlay === 'keypad') drawKeypad(c, S, ui);
  if (S.overlay === 'dial') drawDial(c, S, ui);
}

function drawTitle(c, S, ui) {
  rr(c, 330, 150, 620, 452, 20);
  c.fillStyle = 'rgba(13,14,24,0.94)'; c.fill();
  c.strokeStyle = '#c9a45c'; c.lineWidth = 2.5; c.stroke();
  drawSymbol(c, 'moon', 640, 216, 54);
  text(c, 'THE KEEPER\u2019S', 640, 282, 46, '#ffe2a8');
  text(c, 'LAST SHIFT', 640, 332, 46, '#ffe2a8');
  text(c, 'Locked in your own lighthouse watch room at night.', 640, 384, 19, '#cfd6e8', 'center', '400');
  text(c, 'Three locks: a drawer, a keypad safe, a symbol dial.', 640, 412, 19, '#cfd6e8', 'center', '400');
  text(c, 'Every clue is hidden in plain sight. Escape before dawn.', 640, 440, 19, '#cfd6e8', 'center', '400');
  text(c, 'Click to search \u00B7 collect items \u00B7 H for a hint', 640, 476, 15, '#8b93a8', 'center', '400');
  const b = ui.START_BTN;
  rr(c, b.x, b.y, b.w, b.h, 14);
  grad(c, b.x, b.y, b.w, b.h, [[0, '#c9852f'], [1, '#9a5f1e']]);
  c.strokeStyle = '#ffe2a8'; c.lineWidth = 2; c.stroke();
  text(c, 'BEGIN THE SHIFT  \u2192', b.x + b.w / 2, b.y + b.h / 2 + 1, 22, '#fff6e0');
}

function drawKeypad(c, S, ui) {
  text(c, 'KEYPAD SAFE', 640, 182, 28, '#ffe2a8');
  text(c, 'Three digits. The room already told you them.', 640, 214, 16, '#cfd6e8', 'center', '400');
  rr(c, 520, 234, 240, 52, 10);
  c.fillStyle = '#0d2a18'; c.fill(); c.strokeStyle = '#2e7a4a'; c.lineWidth = 2; c.stroke();
  const shown = (S.keypadEntry + '\u2014\u2014\u2014').slice(0, 3).split('').join('  ');
  text(c, shown, 640, 261, 32, '#7fe08a', 'center', '700', 'monospace');
  for (const k of ui.KEYPAD_KEYS) {
    rr(c, k.x, k.y, k.w, k.h, 10);
    c.fillStyle = k.label === 'OK' ? '#1e4d38' : k.label === 'C' ? '#5a2a2a' : '#2b3044';
    c.fill(); c.strokeStyle = '#c9a45c'; c.lineWidth = 1.6; c.stroke();
    text(c, k.label, k.x + k.w / 2, k.y + k.h / 2 + 1, 24, '#ffe2a8', 'center', '700', 'monospace');
  }
}

function drawDial(c, S, ui) {
  text(c, 'THE DOOR DIALS', 640, 182, 28, '#ffe2a8');
  text(c, 'Three symbols, in the order the room shows them.', 640, 214, 16, '#cfd6e8', 'center', '400');
  for (let i = 0; i < 3; i++) {
    const x = 507 + i * 150, y = 382;
    circ(c, x, y, 62, '#1b1f2b', '#c9a45c');
    circ(c, x, y, 50, null, 'rgba(201,164,92,0.4)');
    drawSymbol(c, ui.SYMBOLS[S.dials[i]], x, y - 8, 72);
    text(c, ui.SYMBOLS[S.dials[i]].toUpperCase(), x, y + 38, 15, '#ffe2a8');
  }
  for (const b of ui.DIAL_BUTTONS) {
    rr(c, b.x, b.y, b.w, b.h, 10);
    c.fillStyle = '#2b3044'; c.fill(); c.strokeStyle = '#c9a45c'; c.lineWidth = 1.6; c.stroke();
    text(c, b.label, b.x + b.w / 2, b.y + b.h / 2 + 1, 20, '#ffe2a8');
  }
  text(c, 'Keys 1\u20133 turn a dial (Shift = back) \u00B7 Esc steps away', 640, 552, 15, '#8b93a8', 'center', '400');
}

function drawWin(c, S, ui) {
  rr(c, 340, 168, 600, 452, 20);
  c.fillStyle = 'rgba(20,16,12,0.94)'; c.fill();
  c.strokeStyle = '#e8c26a'; c.lineWidth = 2.5; c.stroke();
  drawSymbol(c, 'star', 640, 232, 56, '#ffd98a');
  text(c, 'YOU ESCAPED', 640, 296, 44, '#ffe9b0');
  text(c, 'Cold dawn air, gulls complaining, the light still turning.', 640, 340, 18, '#f4ecd2', 'center', '400');
  text(c, 'Biscuit follows you out like this was his plan all along.', 640, 368, 18, '#f4ecd2', 'center', '400');
  const secs = Math.round(S.finishedMs / 1000);
  const mm = String(Math.floor(secs / 60)).padStart(2, '0'), ss = String(secs % 60).padStart(2, '0');
  const stars = S.hints === 0 && secs < 420 ? 3 : S.hints <= 2 ? 2 : 1;
  text(c, '\u2605'.repeat(stars) + '\u2606'.repeat(3 - stars), 640, 420, 38, '#ffd98a');
  text(c, `Time ${mm}:${ss}   \u00B7   ${S.moves} moves   \u00B7   ${S.hints} hint${S.hints === 1 ? '' : 's'}`, 640, 466, 19, '#cfd6e8', 'center', '700', 'monospace');
  text(c, stars === 3 ? 'A keeper\u2019s escape: quick, clean, no hints.' : 'The dawn does not care how you got out. You are out.', 640, 500, 16, '#8b93a8', 'center', '400');
  const b = ui.AGAIN_BTN;
  rr(c, b.x, b.y, b.w, b.h, 14);
  grad(c, b.x, b.y, b.w, b.h, [[0, '#c9852f'], [1, '#9a5f1e']]);
  c.strokeStyle = '#ffe9b0'; c.lineWidth = 2; c.stroke();
  text(c, 'PLAY AGAIN  \u21BA', b.x + b.w / 2, b.y + b.h / 2 + 1, 21, '#fff6e0');
}
