// One input layer: keyboard, touch buttons and controllers all become the
// same actions. The game asks "is jump held?" and "was jump just pressed?".

const KEYMAP = {
  ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right',
  ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down',
  Space: 'jump', KeyZ: 'jump',
  Enter: 'ok', NumpadEnter: 'ok',
  Escape: 'back', KeyP: 'pause', KeyM: 'mute', Backspace: 'back',
};
const ACTIONS = ['left', 'right', 'up', 'down', 'jump', 'ok', 'back', 'pause', 'mute', 'pouch'];

export const input = {
  held: Object.fromEntries(ACTIONS.map((a) => [a, false])),
  pressed: Object.fromEntries(ACTIONS.map((a) => [a, false])),
  last: 'keyboard', // 'keyboard' | 'touch' | 'gamepad' | 'mouse'
  padId: '', padKind: 'xbox', padSeen: false, padConnected: false,
  anyPressed: false, // any key, tap or button this frame (title screen)
  menuRepeat: { dir: null, t: 0 },
  onDisconnect: null,
  blocked: () => false, // true while the bug report form or a notice is open
};
const sources = { key: {}, touch: {}, pad: {} };

function setAction(src, action, down) {
  const was = input.held[action];
  sources[src][action] = down;
  const now = !!(sources.key[action] || sources.touch[action] || sources.pad[action]);
  input.held[action] = now;
  if (now && !was) input.pressed[action] = true;
}

export function releaseAll() {
  for (const s of Object.values(sources)) for (const k in s) s[k] = false;
  for (const a of ACTIONS) input.held[a] = false;
}

// Called once per fixed update, after the game has read the presses.
export function clearPressed() {
  for (const a of ACTIONS) input.pressed[a] = false;
  input.anyPressed = false;
}

export function setupInput(canvas) {
  addEventListener('keydown', (e) => {
    if (input.blocked()) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    let a = KEYMAP[e.code];
    if (e.code === 'ArrowUp' || e.code === 'KeyW') { a = 'up'; if (!e.repeat) setAction('key', 'jump', true); }
    if ((e.code === 'Space' || e.code === 'KeyZ') && !e.repeat) setAction('key', 'ok', true);
    if ((e.code === 'ArrowDown' || e.code === 'KeyS') && !e.repeat) setAction('key', 'pouch', true); // Kanga and Roo's pouch (play reads it only for them)
    if (a) { e.preventDefault(); if (!e.repeat) setAction('key', a, true); }
    if (!e.repeat) input.anyPressed = true;
    input.last = 'keyboard';
  }, { passive: false });
  addEventListener('keyup', (e) => {
    if (input.blocked()) return;
    const a = KEYMAP[e.code];
    if (e.code === 'ArrowUp' || e.code === 'KeyW') setAction('key', 'jump', false);
    if (e.code === 'Space' || e.code === 'KeyZ') setAction('key', 'ok', false);
    if (e.code === 'ArrowDown' || e.code === 'KeyS') setAction('key', 'pouch', false);
    if (a) { setAction('key', a, false); e.preventDefault(); }
  });
  addEventListener('blur', releaseAll);
  addEventListener('gamepadconnected', (e) => { input.padConnected = true; });
  addEventListener('gamepaddisconnected', () => {
    input.padConnected = false;
    for (const a of ACTIONS) setAction('pad', a, false);
    input.onDisconnect?.();
  });
}

// Touch buttons: elements with data-act, several fingers at once.
export function setupTouch(root) {
  const active = new Map(); // pointerId -> action
  const press = (el, id) => {
    const a = el?.closest?.('[data-act]')?.dataset.act;
    if (!a) return;
    active.set(id, a); setAction('touch', a, true);
    input.last = 'touch'; input.anyPressed = true;
    el.closest('[data-act]').classList.add('down');
  };
  const release = (id) => {
    const a = active.get(id);
    if (!a) return;
    active.delete(id);
    if (![...active.values()].includes(a)) {
      setAction('touch', a, false);
      root.querySelector(`[data-act="${a}"]`)?.classList.remove('down');
    }
  };
  root.addEventListener('pointerdown', (e) => {
    if (input.blocked()) return;
    if (e.pointerType === 'mouse') return;
    e.preventDefault();
    try { e.target.releasePointerCapture?.(e.pointerId); } catch { /* fine */ }
    press(e.target, e.pointerId);
  }, { passive: false });
  root.addEventListener('pointermove', (e) => {
    if (!active.has(e.pointerId)) return;
    const el = document.elementFromPoint(e.clientX, e.clientY);
    const a = el?.closest?.('[data-act]')?.dataset.act;
    if (a !== active.get(e.pointerId)) { release(e.pointerId); if (a) press(el, e.pointerId); }
  });
  for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) root.addEventListener(ev, (e) => release(e.pointerId));
  root.addEventListener('touchstart', (e) => { if (!input.blocked()) e.preventDefault(); }, { passive: false });
  root.addEventListener('contextmenu', (e) => e.preventDefault());
}

// The controller in use: the last one with a button down or a stick moved, not the first listed. Some
// computers list one controller twice, and only one of the two ever changes.
let padIndex = null;
const lastAxes = {};
function activePad() {
  let pads = [];
  try { pads = [...(navigator.getGamepads?.() || [])].filter((p) => p?.connected); } catch { /* not allowed here */ }
  // A stick counts when it moves, not where it rests (one can rest off-center).
  const used = pads.find((p) => p.buttons.some((b) => b.pressed)
    || p.axes.some((a, i) => Math.abs(a - (lastAxes[p.index]?.[i] ?? a)) > 0.5));
  for (const p of pads) if (!lastAxes[p.index] || p === used) lastAxes[p.index] = [...p.axes];
  if (used) padIndex = used.index;
  return pads.find((p) => p.index === padIndex) || pads[0] || null;
}

// Controllers: read every update; never keep the Gamepad object.
let createDown = false; // Create (button 8) went down, and hasn't opened the bug report
let padPrev = [];
let wakeHeld = new Set(); // buttons held when the controller woke: ignored until let go
export function pollGamepad() {
  const pad = activePad();
  if (!pad) { padPrev = []; createDown = false; return; }
  if (!input.padSeen) {
    // The press that reveals the controller only wakes it: it presses nothing.
    input.padSeen = true; input.padConnected = true;
    padPrev = pad.buttons.map((b) => b.pressed);
    wakeHeld = new Set(pad.buttons.map((b, i) => (b.pressed ? i : -1)).filter((i) => i >= 0));
    setPadKind(pad.id);
    return;
  }
  setPadKind(pad.id);
  for (const i of [...wakeHeld]) if (!pad.buttons[i]?.pressed) wakeHeld.delete(i);
  const btn = (i) => !!pad.buttons[i]?.pressed && !wakeHeld.has(i);
  const ax = pad.axes[0] || 0, ay = pad.axes[1] || 0;
  const mag = Math.hypot(ax, ay);
  const sx = mag > 0.25 ? ax : 0, sy = mag > 0.25 ? ay : 0;
  const now = {
    left: btn(14) || sx < -0.4, right: btn(15) || sx > 0.4,
    up: btn(12) || sy < -0.5, down: btn(13) || sy > 0.5,
    jump: btn(0), ok: btn(0), back: btn(1), pause: btn(9),
    pouch: btn(2), // the left face button only: never the stick or d-pad, which would fire it while running
  };
  // Create counts as "any button" as it's let go: held for a second, it reports a bug instead (vendor/report.js).
  if (pad.buttons[8]?.pressed && !padPrev[8]) { createDown = true; if (!input.blocked()) input.last = 'gamepad'; }
  if (window.gameReport?.isOpen?.()) createDown = false;
  const createTap = createDown && !pad.buttons[8]?.pressed;
  if (createTap) createDown = false;
  const anyNew = createTap || pad.buttons.some((b, i) => i !== 8 && b.pressed && !padPrev[i]);
  padPrev = pad.buttons.map((b) => b.pressed);
  if (input.blocked()) {
    // Whatever's held now does nothing until it's let go, so the closing press does nothing else.
    for (const [a, v] of Object.entries(now)) sources.pad[a] = v;
    pad.buttons.forEach((b, i) => { if (b.pressed) wakeHeld.add(i); });
    if (anyNew && pad.buttons[1]?.pressed) { window.gameReport?.close?.(); window.otherDevices?.dismiss?.(); }
    else if (anyNew) window.otherDevices?.dismiss?.();
    return;
  }
  let changed = false;
  for (const [a, v] of Object.entries(now)) { if (!!sources.pad[a] !== v) changed = true; setAction('pad', a, v); }
  if (anyNew || (changed && mag > 0.5)) { input.last = 'gamepad'; input.anyPressed = input.anyPressed || anyNew; }
}

function setPadKind(id) {
  input.padId = id;
  if (/045e|xbox|xinput/i.test(id)) input.padKind = 'xbox';
  else if (/054c|dualsense|dualshock|playstation|wireless controller/i.test(id)) input.padKind = 'ps';
  else if (/057e|pro controller|joy-con/i.test(id)) input.padKind = 'nintendo';
  else input.padKind = 'xbox';
}

export function rumble(strong = 0.6, weak = 0.3, ms = 120) {
  if (input.last !== 'gamepad') return;
  try {
    activePad()?.vibrationActuator?.playEffect?.('dual-rumble', { duration: ms, strongMagnitude: strong, weakMagnitude: weak });
  } catch { /* no rumble */ }
}

// Menu navigation: one step, then repeat after 350 ms, every 120 ms.
export function holdMenuDir() {
  input.menuRepeat.hold = input.held.up ? 'up' : input.held.down ? 'down' : input.held.left ? 'left' : input.held.right ? 'right' : null;
}
export function menuDir(dt) {
  const d = input.held.up ? 'up' : input.held.down ? 'down' : input.held.left ? 'left' : input.held.right ? 'right' : null;
  const r = input.menuRepeat;
  // A direction already held when a menu opened (walking into a signpost) does nothing until let go.
  if (r.hold) { if (d === r.hold) return null; r.hold = null; }
  if (!d) { r.dir = null; return null; }
  if (d !== r.dir) { r.dir = d; r.t = 0.35; return d; }
  r.t -= dt;
  if (r.t <= 0) { r.t = 0.12; return d; }
  return null;
}
