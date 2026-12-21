// The Keeper's Last Shift — a one-room escape game in a single frame.
// You are the lighthouse keeper, locked in your own watch room at night.
// Three locks stand between you and the dawn: a desk drawer, a keypad safe,
// and a symbol dial on the iron-banded door. Every clue is in plain sight.
import { drawRoom, drawOverlay, drawHud, W, H } from './art.js';
import { blip, clunk, chime, fanfare } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
const params = new URLSearchParams(location.search);
const shot = params.get('shot') || '';

export const CODE = '742';                 // the stopped clock: 7:42
export const DIAL_ANSWER = [0, 1, 2];      // moon, wave, star — the painting, left to right
export const SYMBOLS = ['moon', 'wave', 'star', 'anchor', 'gull', 'shell'];

export function freshState() {
  return {
    started: false, escaped: false, overlay: 'title',
    inventory: [], selected: null,
    flags: {},
    keypadEntry: '', dials: [3, 4, 5],
    message: 'The door has slammed shut. Dawn is coming — find a way out.',
    messageAt: 0, moves: 0, hints: 0, startedAt: 0, finishedMs: 0,
    hover: null, mouse: { x: 0, y: 0 }, shake: 0, flash: 0,
  };
}
let S = freshState();

const ITEM_NAMES = {
  brassKey: 'Brass key', screwdriver: 'Screwdriver', fuse: 'Glass fuse',
  note: 'Tide note', ironKey: 'Iron door key', matches: 'Matches',
};
export function itemName(id) { return ITEM_NAMES[id] || id; }

function say(msg) {
  S.message = msg;
  S.messageAt = performance.now();
  statusEl.textContent = msg;
}
function give(id, msg) {
  if (!S.inventory.includes(id)) S.inventory.push(id);
  say(msg);
  chime();
}
function has(id) { return S.inventory.includes(id); }
function flag(name) { return !!S.flags[name]; }
function setFlag(name) { S.flags[name] = true; }

// Every clickable thing in the room, in room coordinates (1280x720).
export const HOTSPOTS = [
  { id: 'window', x: 108, y: 104, w: 196, h: 286, label: 'Arched window' },
  { id: 'coat', x: 322, y: 150, w: 74, h: 190, label: 'Keeper\u2019s coat' },
  { id: 'clock', x: 636, y: 108, w: 128, h: 128, label: 'Stopped clock' },
  { id: 'painting', x: 792, y: 104, w: 196, h: 150, label: 'Seascape painting' },
  { id: 'shelf', x: 452, y: 150, w: 164, h: 330, label: 'Bookshelf' },
  { id: 'lamp', x: 150, y: 368, w: 86, h: 96, label: 'Oil lamp' },
  { id: 'drawer', x: 252, y: 486, w: 196, h: 66, label: 'Desk drawer' },
  { id: 'desk', x: 116, y: 452, w: 344, h: 40, label: 'Watch desk' },
  { id: 'plant', x: 478, y: 492, w: 92, h: 104, label: 'Potted fern' },
  { id: 'vent', x: 824, y: 300, w: 118, h: 92, label: 'Wall vent' },
  { id: 'safe', x: 792, y: 424, w: 196, h: 152, label: 'Keypad safe' },
  { id: 'rug', x: 560, y: 578, w: 330, h: 62, label: 'Woven rug' },
  { id: 'cat', x: 902, y: 540, w: 122, h: 62, label: 'Biscuit the cat' },
  { id: 'door', x: 1036, y: 104, w: 188, h: 492, label: 'Iron-banded door' },
];

function objective() {
  if (S.escaped) return 'You are out. The light is yours again.';
  if (!flag('drawerOpen')) return 'Lock 1 of 3 — get the desk drawer open.';
  if (!flag('ventOpen')) return 'Lock 2 of 3 — something in here can open the vent.';
  if (!flag('fuseIn')) return 'Lock 2 of 3 — the safe keypad needs power.';
  if (!flag('safeOpen')) return 'Lock 2 of 3 — a code hidden in plain sight opens the safe.';
  if (!flag('dialSolved')) return 'Lock 3 of 3 — set the door dials as the painting shows.';
  return 'All three locks are beaten — use the iron key on the door.';
}

function hint() {
  S.hints++;
  if (!flag('gotBrass')) say('Hint: keepers hide spare keys where they water. Try the fern.');
  else if (!flag('drawerOpen')) say('Hint: the brass key fits the desk drawer.');
  else if (!flag('ventOpen')) say('Hint: four screws hold the vent. You now own the tool for them.');
  else if (!flag('gotFuse')) say('Hint: look inside the open vent.');
  else if (!flag('fuseIn')) say('Hint: the glass fuse belongs in the safe\u2019s empty slot.');
  else if (!flag('safeOpen')) say('Hint: the clock stopped at the moment that matters. Three digits.');
  else if (!flag('gotIron')) say('Hint: take what the safe was guarding.');
  else if (!flag('dialSolved')) say('Hint: moon, then wave, then star — read the painting left to right.');
  else say('Hint: turn the iron key in the door.');
  blip(520);
}

function interact(id) {
  S.moves++;
  switch (id) {
    case 'plant':
      if (!flag('gotBrass')) { setFlag('gotBrass'); give('brassKey', 'Buried in the fern\u2019s soil: a small brass key.'); }
      else say('Just damp soil and one very smug fern.');
      break;
    case 'coat':
      if (!flag('gotMatches')) { setFlag('gotMatches'); give('matches', 'In the coat pocket: a dry box of matches.'); }
      else say('Lint, a button, and the smell of sea salt.');
      break;
    case 'drawer':
      if (flag('drawerOpen')) say('The drawer holds tide tables and a stub of pencil.');
      else if (has('brassKey')) {
        setFlag('drawerOpen'); clunk();
        give('screwdriver', 'The brass key turns. Inside: a screwdriver and a folded tide note.');
        if (!has('note')) S.inventory.push('note');
      } else { S.shake = 6; clunk(); say('Locked. A small brass keyhole — the key must be somewhere in this room.'); }
      break;
    case 'desk':
      say('Logbook, cold tea, and a chart of tonight\u2019s tides. Nothing that opens a door.');
      break;
    case 'lamp':
      if (has('matches') && !flag('lampLit')) { setFlag('lampLit'); say('You strike a match. The lamp flares — the whole room sharpens.'); chime(); }
      else say(flag('lampLit') ? 'The lamp burns steady and gold.' : 'The oil lamp is unlit. It wants a match.');
      break;
    case 'shelf':
      say('Almanacs, a dictionary, and "Knots for the Patient". One spine is worn: the tide tables.');
      break;
    case 'clock':
      say('The clock stopped at 7:42 — the minute the door slammed. Its hands have not moved since.');
      blip(660);
      break;
    case 'painting':
      say('A seascape in three panels: a MOON, a WAVE, a STAR. Someone painted them in that order on purpose.');
      blip(660);
      break;
    case 'window':
      say(S.escaped ? 'Dawn over a flat, kind sea.' : 'Moonlight on black water. The rocks below say: not this way out.');
      break;
    case 'vent':
      if (flag('ventOpen')) {
        if (!flag('gotFuse')) { setFlag('gotFuse'); give('fuse', 'Behind the vent grille: a glass fuse, taped there for emergencies.'); }
        else say('An empty duct, smelling of dust and gulls.');
      } else if (has('screwdriver')) {
        setFlag('ventOpen'); clunk();
        say('Four screws out. The vent grille swings open — something glints inside.');
      } else { S.shake = 6; say('A vent grille, held by four screws. Fingernails will not do it.'); }
      break;
    case 'safe':
      if (flag('safeOpen')) {
        if (!flag('gotIron')) { setFlag('gotIron'); give('ironKey', 'Inside the safe, on green felt: the heavy iron door key.'); }
        else say('The safe is empty but for the felt it lined.');
      } else if (!flag('fuseIn')) {
        if (has('fuse')) {
          setFlag('fuseIn'); S.inventory = S.inventory.filter(i => i !== 'fuse');
          S.overlay = 'keypad'; S.keypadEntry = ''; chime();
          say('The fuse clicks in. The keypad wakes, blinking for a three-digit code.');
        } else { S.shake = 6; say('A keypad safe — dead. An empty fuse slot gapes beside the keys.'); }
      } else { S.overlay = 'keypad'; S.keypadEntry = ''; blip(440); }
      break;
    case 'rug':
      say('Under the rug: floorboards, and a chalk arrow pointing at the fern. Past you was helpful.');
      break;
    case 'cat':
      say('Biscuit opens one eye, judges your progress, and goes back to sleep.');
      blip(300);
      break;
    case 'door':
      if (!flag('dialSolved')) { S.overlay = 'dial'; blip(440); say('Three symbol dials guard the bolt. The painting must know the order.'); }
      else if (has('ironKey')) escape();
      else say('The dials are set and the bolt is drawn — but the keyhole still wants its iron key.');
      break;
  }
}

function escape() {
  S.escaped = true;
  S.overlay = 'win';
  S.finishedMs = S.startedAt ? performance.now() - S.startedAt : 0;
  fanfare();
  say('The iron key turns. Cold dawn air — you are out, keeper.');
}

function pressKeypad(d) {
  if (d === 'C') { S.keypadEntry = ''; blip(300); return; }
  if (d === 'OK') {
    if (S.keypadEntry === CODE) {
      setFlag('safeOpen'); S.overlay = null; clunk(); chime();
      say('7-4-2. The safe sighs open. Something heavy glints on green felt.');
    } else {
      S.shake = 10; S.keypadEntry = ''; clunk();
      say('Wrong code. The keypad buzzes, unimpressed. What time did the door slam?');
    }
    return;
  }
  if (S.keypadEntry.length < 3) { S.keypadEntry += d; blip(700 + Number(d) * 30); }
}

function turnDial(i, dir) {
  S.dials[i] = (S.dials[i] + dir + SYMBOLS.length) % SYMBOLS.length;
  blip(500 + i * 90);
  if (S.dials.every((v, k) => v === DIAL_ANSWER[k])) {
    setFlag('dialSolved'); S.overlay = null; clunk(); chime();
    say('Moon, wave, star. Deep in the door, the bolt draws back with a clang.');
  }
}

function startGame() {
  S.started = true;
  S.overlay = null;
  if (!S.startedAt) S.startedAt = performance.now();
  blip(880);
}
function restart() {
  S = freshState();
  startGame();
  say('Locked in again. The fern looks innocent. It is not.');
}

// ---- input: mouse hit-testing in room coordinates, keyboard for overlays ----
function toRoom(ev) {
  const r = canvas.getBoundingClientRect();
  const scale = Math.min(r.width / W, r.height / H);
  const ox = (r.width - W * scale) / 2, oy = (r.height - H * scale) / 2;
  return { x: (ev.clientX - r.left - ox) / scale, y: (ev.clientY - r.top - oy) / scale };
}
function hotspotAt(p) {
  // Small, specific things win over the big furniture behind them.
  const order = ['cat', 'plant', 'drawer', 'lamp', 'vent', 'safe', 'clock', 'painting', 'coat', 'shelf', 'desk', 'window', 'rug', 'door'];
  for (const id of order) {
    const h = HOTSPOTS.find(o => o.id === id);
    if (p.x >= h.x && p.x <= h.x + h.w && p.y >= h.y && p.y <= h.y + h.h) return h;
  }
  return null;
}
// Overlay button geometry, shared with art.js through these exports.
export const KEYPAD_KEYS = [];
for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) {
  const labels = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', 'OK'];
  KEYPAD_KEYS.push({ label: labels[r * 3 + c], x: 520 + c * 84, y: 300 + r * 72, w: 72, h: 60 });
}
export const DIAL_BUTTONS = [0, 1, 2].flatMap(i => [
  { dial: i, dir: 1, x: 452 + i * 150, y: 268, w: 110, h: 44, label: '\u25B2' },
  { dial: i, dir: -1, x: 452 + i * 150, y: 452, w: 110, h: 44, label: '\u25BC' },
]);
export const CLOSE_BTN = { x: 852, y: 150, w: 44, h: 44 };
export const START_BTN = { x: 490, y: 520, w: 300, h: 64 };
export const AGAIN_BTN = { x: 490, y: 540, w: 300, h: 60 };
export const HINT_BTN = { x: 1146, y: 14, w: 118, h: 40 };

function inRect(p, r) { return p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h; }

canvas.addEventListener('pointermove', ev => {
  S.mouse = toRoom(ev);
  S.hover = S.overlay ? null : hotspotAt(S.mouse);
});
canvas.addEventListener('pointerdown', ev => {
  const p = toRoom(ev);
  S.mouse = p;
  if (S.overlay === 'title') { if (inRect(p, START_BTN)) startGame(); return; }
  if (S.overlay === 'win') { if (inRect(p, AGAIN_BTN)) restart(); return; }
  if (S.overlay === 'keypad') {
    if (inRect(p, CLOSE_BTN)) { S.overlay = null; return; }
    const k = KEYPAD_KEYS.find(b => inRect(p, b));
    if (k) pressKeypad(k.label);
    return;
  }
  if (S.overlay === 'dial') {
    if (inRect(p, CLOSE_BTN)) { S.overlay = null; return; }
    const b = DIAL_BUTTONS.find(o => inRect(p, o));
    if (b) turnDial(b.dial, b.dir);
    return;
  }
  if (inRect(p, HINT_BTN)) { hint(); return; }
  // Inventory slots: clicking selects (and examining the note reads it).
  const slot = inventorySlotAt(p);
  if (slot) {
    S.selected = slot;
    if (slot === 'note') say('Tide note, in your hand: "Safe code = the minute the light went out. Dials = the painting."');
    else say(itemName(slot) + ' — click where it belongs and it will be used.');
    blip(600);
    return;
  }
  const h = hotspotAt(p);
  if (h) interact(h.id);
});
export function inventorySlotAt(p) {
  for (let i = 0; i < S.inventory.length; i++) {
    const r = { x: 300 + i * 116, y: 656, w: 104, h: 56 };
    if (inRect(p, r)) return S.inventory[i];
  }
  return null;
}
window.addEventListener('keydown', ev => {
  if (S.overlay === 'title' && (ev.key === 'Enter' || ev.key === ' ')) { startGame(); return; }
  if (S.overlay === 'win' && (ev.key === 'Enter' || ev.key === 'r' || ev.key === 'R')) { restart(); return; }
  if (ev.key === 'Escape' && (S.overlay === 'keypad' || S.overlay === 'dial')) { S.overlay = null; return; }
  if (S.overlay === 'keypad') {
    if (/^[0-9]$/.test(ev.key)) pressKeypad(ev.key);
    else if (ev.key === 'Backspace') S.keypadEntry = S.keypadEntry.slice(0, -1);
    else if (ev.key === 'Enter') pressKeypad('OK');
    return;
  }
  if (S.overlay === 'dial') {
    const i = ['1', '2', '3'].indexOf(ev.key);
    if (i >= 0) turnDial(i, ev.shiftKey ? -1 : 1);
    return;
  }
  if (ev.key === 'h' || ev.key === 'H') hint();
  if ((ev.key === 'r' || ev.key === 'R') && ev.shiftKey) restart();
});

// ---- screenshot states: real game states, posed for the dossier ----
function poseShot(name) {
  S = freshState();
  if (name === 'start') return; // title over the untouched room
  S.started = true; S.overlay = null; S.startedAt = performance.now() - 184000;
  setFlag('gotMatches'); setFlag('lampLit'); setFlag('gotBrass'); setFlag('drawerOpen');
  S.inventory = ['matches', 'brassKey', 'screwdriver', 'note'];
  S.moves = 9;
  if (name === 'play') {
    say('The drawer gave up a screwdriver and a tide note. That vent looks loose\u2026');
    S.hover = HOTSPOTS.find(h => h.id === 'vent');
    S.mouse = { x: 884, y: 346 };
    return;
  }
  setFlag('ventOpen'); setFlag('gotFuse'); setFlag('fuseIn');
  S.moves = 14;
  if (name === 'keypad') {
    S.overlay = 'keypad'; S.keypadEntry = '74';
    say('The fuse clicks in. The keypad wakes, blinking for a three-digit code.');
    return;
  }
  if (name === 'end') {
    setFlag('safeOpen'); setFlag('gotIron'); setFlag('dialSolved');
    S.inventory.push('ironKey');
    S.dials = [...DIAL_ANSWER];
    S.moves = 21; S.hints = 1;
    S.escaped = true; S.overlay = 'win'; S.finishedMs = 402000;
    say('The iron key turns. Cold dawn air — you are out, keeper.');
  }
}
if (shot) poseShot(shot);

// ---- render loop ----
function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.floor(innerWidth * dpr);
  canvas.height = Math.floor(innerHeight * dpr);
}
window.addEventListener('resize', resize);
resize();

let last = performance.now();
function frame(now) {
  const dt = Math.min(50, now - last); last = now;
  const r = canvas.getBoundingClientRect();
  const scale = Math.min(r.width / W, r.height / H) * (canvas.width / r.width);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#0b0e16';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.translate((canvas.width - W * scale) / 2, (canvas.height - H * scale) / 2);
  ctx.scale(scale, scale);
  if (S.shake > 0) { ctx.translate((Math.random() - 0.5) * S.shake, (Math.random() - 0.5) * S.shake); S.shake *= 0.82; if (S.shake < 0.4) S.shake = 0; }
  drawRoom(ctx, S, now);
  drawHud(ctx, S, now, objective());
  if (S.overlay) drawOverlay(ctx, S, now, { KEYPAD_KEYS, DIAL_BUTTONS, CLOSE_BTN, START_BTN, AGAIN_BTN, SYMBOLS, itemName });
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
window.__keeper = { get state() { return S; }, interact, pressKeypad, turnDial, startGame };
