// An Expotition to the North Pole: boot, loop, screens, menus, debug hook.
import { input, setupInput, setupTouch, pollGamepad, clearPressed, releaseAll, menuDir, holdMenuDir } from './input.js';
import { audio, unlockAudio, loadSounds, sfx, setMutes, loadMutes, resumeWanted, audioState, duckMusic, stopLoops } from './audio.js';
import { loadSave, writeSave, freshSave } from './save.js';
import { loadSprite, loadImg } from './sprites.js';
import { ORDER } from './friends.js';
import * as screens from './screens.js';
import { makePlay } from './play.js';

export const W = 960, H = 540;
export const game = {
  canvas: null, ctx: null, scale: 1, dpr: 1, cssW: 0, cssH: 0, offX: 0, offY: 0,
  screen: null, overlay: null, save: null, t: 0, frameLog: [],
  fade: 0, fadeDir: 0, fadeTo: null, fadeColor: '#2b2118',
  touch: false, debug: { quiet: false, frozen: false },
  pointer: { x: -1, y: -1, down: false, clicked: false },
  started: false, ignoreUntil: 0,
};

export const UI = { paper: '#F5ECD8', ink: '#3A2E25', red: '#B5483B', soft: '#7a6a58', gold: '#E2B54C', cream: '#EDE3CF' };

// ---------- Canvas and scaling ----------
function fit() {
  const c = game.canvas;
  const vw = innerWidth, vh = innerHeight;
  const s = Math.min(vw / W, vh / H);
  game.cssW = Math.round(W * s); game.cssH = Math.round(H * s);
  game.offX = Math.round((vw - game.cssW) / 2); game.offY = Math.round((vh - game.cssH) / 2);
  game.dpr = Math.min(devicePixelRatio || 1, 2);
  c.style.width = game.cssW + 'px'; c.style.height = game.cssH + 'px';
  c.style.left = game.offX + 'px'; c.style.top = game.offY + 'px';
  c.width = Math.round(game.cssW * game.dpr); c.height = Math.round(game.cssH * game.dpr);
  game.scale = s;
  // The bottom safe area (the home bar on phones), in logical px of the canvas: what reaches under it.
  let probe = document.getElementById('safe-probe');
  if (!probe) { probe = document.createElement('div'); probe.id = 'safe-probe'; probe.style.cssText = 'position:fixed;left:0;bottom:0;width:0;height:env(safe-area-inset-bottom,0px);visibility:hidden;pointer-events:none'; document.body.appendChild(probe); }
  const inset = probe.getBoundingClientRect().height || 0;
  game.safeBottom = Math.max(0, inset - (vh - game.offY - game.cssH)) / s;
  document.documentElement.style.setProperty('--gs', s);
  const wasPortrait = game.portrait;
  game.portrait = game.touch && vh > vw;
  if (game.portrait && !wasPortrait) { game.screen?.pause?.(); releaseAll(); }
  document.body.classList.toggle('portrait', !!game.portrait);
}

export function logicalScale() { return game.scale * game.dpr; }

// ---------- Screens ----------
// A screen: { name, enter?, update(dt), draw(ctx), buttons?, focus?, exit? }
export function go(next, { fade = true, color = '#2b2118' } = {}) {
  if (!fade) { switchTo(next); return; }
  if (game.fadeDir === 1) { game.fadeTo = next; return; }
  game.fadeTo = next; game.fadeDir = 1; game.fadeColor = color;
}
function switchTo(next) {
  const prev = game.screen;
  prev?.exit?.();
  game.screen = next; holdMenuDir();
  document.body.classList.toggle('on-title', next.name === 'title');
  // Cream bars round the loading card and title; the darker letterbox from the first screen after, under the fade.
  if (next.name !== 'loading' && next.name !== 'title') document.documentElement.style.background = document.body.style.background = '#2b2118';
  game.overlay = null;
  next.enter?.();
  game.ignoreUntil = game.t + 0.25;
  releaseMenuPresses();
}
function releaseMenuPresses() { input.pressed.ok = input.pressed.back = input.pressed.jump = false; game.pointer.clicked = false; }

export function openOverlay(ov) { holdMenuDir(); document.body.classList.remove('on-title'); game.overlay = ov; ov.enter?.(); game.ignoreUntil = game.t + 0.2; releaseMenuPresses(); }
export function closeOverlay() { const o = game.overlay; game.overlay = null; document.body.classList.toggle('on-title', game.screen?.name === 'title'); o?.exit?.(); game.ignoreUntil = game.t + 0.15; releaseMenuPresses(); }

export function persist() { writeSave(game.save); }

// ---------- Menus drawn on the canvas ----------
// buttons: [{ label, x, y, w, h, act, small?, disabled? }], with a focus index.
export function menuUpdate(m, dt) {
  const list = m.buttons.filter((b) => !b.hidden);
  if (!list.length) return;
  if (m.focus == null || m.focus >= list.length) m.focus = 0;
  if (game.t < game.ignoreUntil) { game.pointer.clicked = false; return; }
  const d = menuDir(dt);
  if (d) {
    const cur = list[m.focus];
    let best = null, bestScore = Infinity;
    for (let i = 0; i < list.length; i++) {
      if (i === m.focus) continue;
      const b = list[i];
      const dx = (b.x + b.w / 2) - (cur.x + cur.w / 2), dy = (b.y + b.h / 2) - (cur.y + cur.h / 2);
      const ok = d === 'up' ? dy < -4 : d === 'down' ? dy > 4 : d === 'left' ? dx < -4 : dx > 4;
      if (!ok) continue;
      const along = d === 'up' || d === 'down' ? Math.abs(dy) : Math.abs(dx);
      const across = d === 'up' || d === 'down' ? Math.abs(dx) : Math.abs(dy);
      const sc = along + across * 2.5;
      if (sc < bestScore) { bestScore = sc; best = i; }
    }
    if (best == null && (d === 'down' || d === 'right')) best = (m.focus + 1) % list.length;
    if (best == null && (d === 'up' || d === 'left')) best = (m.focus - 1 + list.length) % list.length;
    if (best !== m.focus) { m.focus = best; sfx('menu-move'); }
  }
  const p = game.pointer;
  let hover = -1;
  for (let i = 0; i < list.length; i++) { const b = list[i]; if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) hover = i; }
  if (hover >= 0 && p.moved) { if (m.focus !== hover) m.focus = hover; p.moved = false; }
  if (p.clicked) {
    p.clicked = false;
    // On touch, a friend is a card to read first: one tap shows them, a second starts.
    if (hover >= 0 && list[hover].friend && input.last === 'touch' && m.focus !== hover) { m.focus = hover; sfx('menu-move'); return; }
    if (hover >= 0 && !list[hover].disabled) { m.focus = hover; choose(m, list[hover]); return; }
  }
  if (input.pressed.ok) { const b = list[m.focus]; if (b && !b.disabled) choose(m, b); }
}
function choose(m, b) { sfx('menu-choose'); input.pressed.ok = false; b.act?.(); }

// ---------- Boot ----------
async function boot() {
  game.canvas = document.getElementById('game');
  game.ctx = game.canvas.getContext('2d');
  // Windows is a computer, whatever its browser says about touch (a touch still brings the touch prompts, by input.last)
  game.touch = !/Windows NT/.test(navigator.userAgent) && (matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window);
  document.body.classList.toggle('touch', game.touch);
  fit();
  addEventListener('resize', fit);
  addEventListener('orientationchange', () => setTimeout(fit, 100));
  setupInput(game.canvas);
  setupTouch(document.getElementById('touch'));
  setupPointer();
  input.onDisconnect = () => { if (game.screen?.name === 'play') game.screen.pause?.('Controller disconnected'); };
  input.blocked = () => !!(window.gameReport?.isOpen?.() || window.otherDevices?.isOpen?.());

  game.save = loadSave();
  loadMutes(game.save);
  setMutes(audio.musicMuted, audio.sfxMuted);

  // The loading screen draws while the title's art comes in.
  game.screen = screens.loading();
  requestAnimationFrame(frame);
  try {
    await Promise.all([document.fonts.load('48px "IM Fell English"'), document.fonts.load('24px "Patrick Hand"'), document.fonts.load('italic 40px "IM Fell English"')]);
  } catch { /* fallback fonts */ }
  game.fontsReady = true;
  const firstSounds = ['menu-move', 'menu-choose', 'music-title', 'page-swish'];
  const loads = [loadImg('bg/title-bg.jpg').catch(() => null), loadSounds(firstSounds)];
  for (const id of ORDER) {
    loads.push(loadSprite(id, 'sprites-3q', ['idle']).catch(() => loadSprite(id, 'sprites', ['idle'])));
    loads.push(loadSprite(id + '-hold', 'sprites-3q', ['idle']).catch(() => null));
  }
  loads.push(loadSprite('pooh', 'sprites', ['run', 'idle']));
  let done = 0;
  loads.forEach((p) => p.then(() => { done++; game.loadProgress = done / loads.length; }));
  await Promise.all(loads);
  game.loadProgress = 1;
  window.gameReport?.setup?.({
    game: 'An Expotition to the North Pole', key: 'expotition', visibility: 'on',
    state: () => window.__game.state(),
    pause: () => game.screen?.pause?.(),
    grab: () => new Promise((r) => game.canvas.toBlob(r, 'image/png')),
    releaseAll,
  });
  go(screens.title());
  // Everything else, behind the title.
  setTimeout(() => screens.preloadRest(), 300);
  setTimeout(() => window.gamePwa?.registerWorker?.(), 4000);
}

function setupPointer() {
  const toLogical = (e) => {
    const r = game.canvas.getBoundingClientRect();
    return { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H };
  };
  game.canvas.addEventListener('pointermove', (e) => { if (input.blocked()) return; const p = toLogical(e); game.pointer.x = p.x; game.pointer.y = p.y; game.pointer.moved = true; if (e.pointerType === 'mouse') input.lastMouse = true; });
  game.canvas.addEventListener('pointerdown', (e) => {
    if (input.blocked()) return;
    const p = toLogical(e); game.pointer.x = p.x; game.pointer.y = p.y; game.pointer.down = true;
    input.anyPressed = true;
    if (e.pointerType !== 'mouse') input.last = 'touch';
    firstInput();
  });
  game.canvas.addEventListener('pointerup', (e) => {
    if (input.blocked()) return;
    const p = toLogical(e); game.pointer.x = p.x; game.pointer.y = p.y; game.pointer.down = false; game.pointer.clicked = true;
  });
  addEventListener('keydown', () => firstInput());
  document.getElementById('touch').addEventListener('pointerdown', () => firstInput());
  addEventListener('visibilitychange', () => {
    if (document.hidden) { game.screen?.pause?.(); releaseAll(); audio.ctx?.suspend?.().catch(() => {}); }
    else if (audio.ctx && audio.ctx.state !== 'running') audio.ctx.resume().catch(() => {});
  });
  addEventListener('blur', () => { game.screen?.pause?.(); });
}

export function firstInput() {
  const was = audio.ready;
  unlockAudio();
  if (!was && audio.ready) resumeWanted();
}

// ---------- The loop ----------
let last = 0, acc = 0;
const STEP = 1 / 60;
function frame(now) {
  requestAnimationFrame(frame);
  if (!last) last = now;
  let dt = (now - last) / 1000; last = now;
  if (dt > 0.25) dt = 0.25;
  if (game.debug.frozen) dt = 0;
  acc += dt;
  while (acc >= STEP) { tick(STEP); acc -= STEP; }
  draw();
}

function tick(dt) {
  game.t += dt;
  pollGamepad();
  if (input.anyPressed && !audio.ready) firstInput();
  if (input.pressed.mute) { input.pressed.mute = false; toggleAllMute(); }
  if (game.fadeDir === 1) {
    game.fade = Math.min(1, game.fade + dt / 0.25);
    if (game.fade >= 1) { switchTo(game.fadeTo); game.fadeTo = null; game.fadeDir = -1; }
  } else if (game.fadeDir === -1) {
    game.fade = Math.max(0, game.fade - dt / 0.3);
    if (game.fade <= 0) game.fadeDir = 0;
  }
  if (game.overlay) game.overlay.update(dt);
  else game.screen?.update(dt);
  game.screen?.background?.(dt);
  clearPressed();
  game.pointer.clicked = false;
}

export function toggleAllMute() {
  const off = !(audio.musicMuted && audio.sfxMuted);
  setMutes(off, off);
  game.save.settings.musicOff = off; game.save.settings.soundOff = off;
  persist();
  game.toast = { text: off ? 'Sound off' : 'Sound on', t: 1.2 };
}

function draw() {
  const ctx = game.ctx;
  const k = game.scale * game.dpr;
  ctx.setTransform(k, 0, 0, k, 0, 0);
  ctx.imageSmoothingEnabled = true;
  try {
    game.screen?.draw(ctx);
    if (game.overlay) game.overlay.draw(ctx);
  } catch (e) {
    ctx.setTransform(k, 0, 0, k, 0, 0); ctx.globalAlpha = 1;
    if (!game.lastDrawError || game.t - game.lastDrawError > 2) { console.error(e); game.lastDrawError = game.t; }
  }
  if (game.toast) {
    game.toast.t -= 1 / 60;
    if (game.toast.t <= 0) game.toast = null;
    else screens.drawToast(ctx, game.toast.text);
  }
  if (game.fade > 0) { ctx.globalAlpha = game.fade; ctx.fillStyle = game.fadeColor; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
  const name = (game.fade >= 1 && game.fadeDir === 1 ? 'fade' : (game.screen?.name || 'none')) + (game.overlay ? '>' + game.overlay.name : '');
  logFrame(name);
  document.body.classList.toggle('playing', game.screen?.name === 'play' && !game.overlay && !game.screen.paused && !game.screen.scene);
}

function logFrame(name) {
  const fl = game.frameLog, l = fl[fl.length - 1];
  if (l && l[0] === name) l[1]++;
  else { fl.push([name, 1]); if (fl.length > 200) fl.shift(); }
}

// ---------- Debug hook (for play-testing) ----------
window.__game = {
  state: () => ({
    screen: game.screen?.name, overlay: game.overlay?.name || null, paused: !!game.screen?.paused,
    input: input.last, controller: input.padId || null,
    ...(game.screen?.state?.() || {}),
    presents: Object.fromEntries(ORDER.map((id) => [id, game.save.friends[id].present])),
  }),
  frames: () => game.frameLog,
  levels: () => 4,
  go: (where) => screens.debugGo(where),
  goToLevel: (n, friend = game.save.lastFriend) => go(makePlay(friend, n - 1, { single: false }), { fade: false }),
  audioState,
  buttons: () => {
    const s = game.overlay || game.screen;
    return (s?.buttons || []).filter((b) => !b.hidden).map((b) => ({ label: b.label, x: b.x, y: b.y, w: b.w, h: b.h }));
  },
  setSave: (obj) => { game.save = { ...freshSave(), ...obj, friends: { ...freshSave().friends, ...(obj.friends || {}) } }; persist(); },
  save: () => game.save,
  replay: (sol) => game.screen?.replay?.(sol),
  skipScene: () => game.screen?.skipScene?.(),
  step: (n = 1) => { for (let i = 0; i < n; i++) tick(STEP); draw(); },
  freeze: (on = true) => { game.debug.frozen = on; },
  set quiet(v) { game.debug.quiet = !!v; },
  get quiet() { return game.debug.quiet; },
};
window.__duck = duckMusic;
window.__stopLoops = stopLoops;

boot();
