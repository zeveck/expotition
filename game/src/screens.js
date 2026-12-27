// Every screen that isn't play: loading, title, story, choose a friend,
// tally card, present found, pause-style menus, how to play, settings, credits.
import { game, go, openOverlay, closeOverlay, persist, menuUpdate, UI, W as VW, H as VH, firstInput } from './main.js';
import { input } from './input.js';
import { sfx, playMusic, playAmb, loadSounds, audio, setMutes } from './audio.js';
import { loadSprite, sprite, drawSprite, frameAt, loadImg, img, PPM } from './sprites.js';
import { FRIENDS, ORDER } from './friends.js';
import { makePlay, loadArea, itemProp, roundRect, drawStar, nextArea, drawBubble } from './play.js';
import { allPresents, totalBest, freshSave, canOpenPresents, kangaWaiting } from './save.js';
import { drawLens, gradeFor } from './lens.js';
import { endingScreen } from './ending.js';

export const AREA_NAMES = ['The Hundred Acre Wood', 'The Frosty Pines', 'The Larch Spinney', 'The Stream'];
const SHORT = ['the Wood', 'the Frosty Pines', 'the Larch Spinney', 'the Stream'];

// ---------- Shared drawing ----------
export function text(ctx, s, x, y, { size = 26, font = 'Patrick Hand', color = UI.ink, align = 'center', base = 'middle', italic = false, max = 0 } = {}) {
  ctx.font = `${italic ? 'italic ' : ''}${size}px "${font}"`;
  ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = base;
  if (max) ctx.fillText(s, x, y, max); else ctx.fillText(s, x, y);
}
export function wrap(ctx, s, maxW, size = 26, font = 'Patrick Hand') {
  ctx.font = `${size}px "${font}"`;
  const out = []; let line = '';
  for (const w of s.split(' ')) {
    const t = line ? line + ' ' + w : w;
    if (ctx.measureText(t.replace(/\{[JR]\}/g, 'Space')).width > maxW && line) { out.push(line); line = w; } else line = t;
  }
  if (line) out.push(line);
  // Never leave one lone word on the last line: narrow the width until it has company.
  if (out.length > 1 && !out[out.length - 1].includes(' ') && maxW > 120 && !wrap.inner) {
    wrap.inner = true;
    try { for (let w = maxW - 10; w > maxW * 0.55; w -= 10) { const t = wrap(ctx, s, w, size, font); if (t.length === out.length && t[t.length - 1].includes(' ')) return t; } }
    finally { wrap.inner = false; }
  }
  return out;
}
export function paper(ctx, x, y, w, h, r = 18, a = 1) {
  ctx.save();
  const base = ctx.globalAlpha; // a fading caller (a hint, the area card) fades the paper too
  ctx.fillStyle = 'rgba(43,33,24,0.22)'; roundRect(ctx, x + 4, y + 6, w, h, r); ctx.fill();
  ctx.globalAlpha = base * a; ctx.fillStyle = UI.paper; roundRect(ctx, x, y, w, h, r); ctx.fill();
  ctx.globalAlpha = base; ctx.strokeStyle = 'rgba(58,46,37,0.28)'; ctx.lineWidth = 2; roundRect(ctx, x, y, w, h, r); ctx.stroke();
  ctx.restore();
}
export function drawButton(ctx, b, focused) {
  const lab = typeof b.label === 'function' ? b.label() : b.label;
  if (b.link) {
    // A link inside a line of text: underlined, in the accent colour; focus gets a soft highlight.
    ctx.save();
    if (focused) { ctx.fillStyle = 'rgba(181,72,59,0.14)'; roundRect(ctx, b.x - 6, b.y, b.w + 12, b.h, 8); ctx.fill(); }
    ctx.font = `${b.size}px "Patrick Hand"`; ctx.fillStyle = UI.red; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillText(lab, b.x, b.y + b.h / 2);
    ctx.fillRect(b.x, b.y + b.h / 2 + b.size * 0.42, b.w, 1.5);
    ctx.restore();
    return;
  }
  ctx.save();
  const lift = focused ? -2 : 0;
  ctx.fillStyle = 'rgba(43,33,24,0.25)'; roundRect(ctx, b.x + 2, b.y + 5, b.w, b.h, 16); ctx.fill();
  ctx.fillStyle = focused ? UI.red : UI.paper; roundRect(ctx, b.x, b.y + lift, b.w, b.h, 16); ctx.fill();
  ctx.strokeStyle = focused ? '#7d2f26' : 'rgba(58,46,37,0.4)'; ctx.lineWidth = 2; roundRect(ctx, b.x, b.y + lift, b.w, b.h, 16); ctx.stroke();
  text(ctx, lab, b.x + b.w / 2, b.y + b.h / 2 + lift + 1, { size: b.size || 28, color: focused ? UI.paper : (b.disabled ? UI.soft : UI.ink), max: b.w - 20 });
  ctx.restore();
}
function drawButtons(ctx, m) {
  const list = m.buttons.filter((b) => !b.hidden);
  list.forEach((b, i) => drawButton(ctx, b, i === m.focus && showFocus()));
}
const showFocus = () => input.last !== 'touch';

// A button glyph for the current input (drawn shapes: the fonts lack ✕ and arrows).
export function jumpGlyph() {
  if (input.last === 'gamepad') return input.padKind === 'ps' ? 'cross' : input.padKind === 'nintendo' ? 'B' : 'A';
  if (input.last === 'touch' || (game.touch && input.last !== 'keyboard')) return 'touch';
  return 'Space';
}
// The pouch button (Kanga and Roo): ↓ on keys, the left face button on a controller, the pouch button on touch.
export function pouchGlyph() {
  if (input.last === 'gamepad') return input.padKind === 'ps' ? 'square' : input.padKind === 'nintendo' ? 'Y' : 'X';
  if (input.last === 'touch' || (game.touch && input.last !== 'keyboard')) return 'pouch';
  return 'down';
}
export function drawGlyph(ctx, g, x, y, size = 26) {
  // Returns the width used. x is the left edge, y the middle.
  ctx.save();
  if (g === 'cross') {
    const r = size * 0.62;
    ctx.fillStyle = '#2b2b33'; ctx.beginPath(); ctx.arc(x + r, y, r, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#9fb7e6'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    const k = r * 0.45;
    ctx.beginPath(); ctx.moveTo(x + r - k, y - k); ctx.lineTo(x + r + k, y + k); ctx.moveTo(x + r + k, y - k); ctx.lineTo(x + r - k, y + k); ctx.stroke();
    ctx.restore(); return r * 2;
  }
  if (g === 'circle') {
    const r = size * 0.62;
    ctx.fillStyle = '#2b2b33'; ctx.beginPath(); ctx.arc(x + r, y, r, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#e69f9f'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x + r, y, r * 0.45, 0, Math.PI * 2); ctx.stroke();
    ctx.restore(); return r * 2;
  }
  if (g === 'square') {
    const r = size * 0.62;
    ctx.fillStyle = '#2b2b33'; ctx.beginPath(); ctx.arc(x + r, y, r, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#e6a0d0'; ctx.lineWidth = 3; const k = r * 0.42; ctx.strokeRect(x + r - k, y - k, k * 2, k * 2);
    ctx.restore(); return r * 2;
  }
  if (g === 'pouch') { // the touch pouch button: Roo's head
    const r = size * 0.66;
    ctx.fillStyle = 'rgba(245,236,216,0.95)'; ctx.strokeStyle = UI.ink; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(x + r, y, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    drawRooHead(ctx, x + r, y + r * 0.1, r * 0.55);
    ctx.restore(); return r * 2;
  }
  if (g === 'touch') {
    const r = size * 0.66;
    ctx.fillStyle = 'rgba(245,236,216,0.95)'; ctx.strokeStyle = UI.ink; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(x + r, y, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = UI.ink; ctx.beginPath(); ctx.moveTo(x + r, y - r * 0.5); ctx.lineTo(x + r + r * 0.45, y + r * 0.25); ctx.lineTo(x + r - r * 0.45, y + r * 0.25); ctx.closePath(); ctx.fill();
    ctx.restore(); return r * 2;
  }
  if (g === 'left' || g === 'right' || g === 'up' || g === 'down') {
    const w = size * 1.2;
    ctx.fillStyle = UI.paper; ctx.strokeStyle = UI.ink; ctx.lineWidth = 2; roundRect(ctx, x, y - size * 0.6, w, size * 1.2, 6); ctx.fill(); ctx.stroke();
    ctx.translate(x + w / 2, y); ctx.rotate({ right: 0, down: Math.PI / 2, left: Math.PI, up: -Math.PI / 2 }[g]);
    ctx.fillStyle = UI.ink; ctx.beginPath(); ctx.moveTo(size * 0.3, 0); ctx.lineTo(-size * 0.2, -size * 0.28); ctx.lineTo(-size * 0.2, size * 0.28); ctx.closePath(); ctx.fill();
    ctx.restore(); return w;
  }
  // A key cap or a lettered round button.
  ctx.font = `${size * 0.8}px "Patrick Hand"`;
  const tw = ctx.measureText(g).width;
  const round = g.length === 1 && input.last === 'gamepad';
  const w = round ? size * 1.24 : tw + 18;
  ctx.fillStyle = round ? '#2b2b33' : UI.paper; ctx.strokeStyle = UI.ink; ctx.lineWidth = 2;
  if (round) { ctx.beginPath(); ctx.arc(x + w / 2, y, w / 2, 0, Math.PI * 2); ctx.fill(); }
  else { roundRect(ctx, x, y - size * 0.6, w, size * 1.2, 6); ctx.fill(); ctx.stroke(); }
  ctx.fillStyle = round ? '#e8e8ea' : UI.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(g, x + w / 2, y + 1);
  ctx.restore(); return w;
}
// A little clay-coloured Roo head, for the pouch button and its glyph.
export function drawRooHead(ctx, x, y, r) {
  ctx.save();
  ctx.fillStyle = '#C9AA92'; ctx.strokeStyle = '#3A2E25'; ctx.lineWidth = Math.max(1, r * 0.12);
  for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(x + s * r * 0.55, y - r * 0.95, r * 0.28, r * 0.6, s * 0.35, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
  ctx.beginPath(); ctx.arc(x, y, r * 0.78, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#3A2E25';
  for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(x + s * r * 0.3, y - r * 0.12, r * 0.11, 0, Math.PI * 2); ctx.fill(); }
  ctx.beginPath(); ctx.arc(x, y + r * 0.3, r * 0.13, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}
// Text with {J} (jump) and {R} (the pouch) tokens drawn as the current input's glyphs. Centred at x.
export function richLine(ctx, s, x, y, size = 26, color = UI.ink) {
  const parts = s.split(/(\{[JR]\})/);
  const glyphs = { '{J}': jumpGlyph(), '{R}': pouchGlyph() };
  ctx.font = `${size}px "Patrick Hand"`;
  const gwOf = (g) => { const c = document.createElement('canvas').getContext('2d'); c.font = `${size * 0.8}px "Patrick Hand"`; return g === 'cross' || g === 'touch' || g === 'square' || g === 'pouch' ? size * 1.3 : ['left', 'right', 'up', 'down'].includes(g) ? size * 1.2 : g.length === 1 ? size * 1.24 : c.measureText(g).width + 18; };
  const widths = parts.map((p) => glyphs[p] ? gwOf(glyphs[p]) + 8 : ctx.measureText(p).width);
  let cx = x - widths.reduce((a, b) => a + b, 0) / 2;
  parts.forEach((p, i) => {
    if (glyphs[p]) drawGlyph(ctx, glyphs[p], cx + 4, y, size);
    else text(ctx, p, cx, y, { size, color, align: 'left' });
    cx += widths[i];
  });
}
export function drawHint(ctx, s, a) {
  ctx.save(); ctx.globalAlpha = a;
  const lines = wrap(ctx, s, 640, 26);
  const h = 22 + lines.length * 34;
  paper(ctx, VW / 2 - 360, 78, 720, h, 16);
  lines.forEach((l, i) => richLine(ctx, l, VW / 2, 78 + 28 + i * 34, 26));
  ctx.restore();
}
export function drawToast(ctx, s) {
  ctx.save();
  ctx.font = '26px "Patrick Hand"';
  const w = ctx.measureText(s).width + 40;
  paper(ctx, VW / 2 - w / 2, VH - 80, w, 48, 16);
  text(ctx, s, VW / 2, VH - 56, { size: 26 });
  ctx.restore();
}
export function drawLoadingCard(ctx, s) {
  ctx.fillStyle = '#2b2118'; ctx.fillRect(0, 0, VW, VH);
  text(ctx, s, VW / 2, VH / 2, { size: 30, color: UI.paper, italic: true, font: 'IM Fell English' });
}

// Three-quarter presentation sprites (fall back to the side view).
export function present3q(id, hold = false) {
  return (hold && sprite(id + '-hold', 'sprites-3q')) || sprite(id, 'sprites-3q') || sprite(id);
}
function drawPuppet(ctx, id, x, y, t, { hold = false, flip = false, scale = 1, clip = 'idle' } = {}) {
  const sh = present3q(id, hold);
  if (!sh) return;
  const c = sh.clips[clip] ? clip : 'idle';
  const k = (sh.meta.height * PPM / sh.meta.heightPx) * scale;
  drawSprite(ctx, sh, c, frameAt(sh, c, t), x, y, { flip, scale: k });
}
function shadowAt(ctx, x, y, rx, a = 0.22) { ctx.fillStyle = `rgba(40,28,18,${a})`; ctx.beginPath(); ctx.ellipse(x, y + 1, rx, rx * 0.26, 0, 0, Math.PI * 2); ctx.fill(); }
function cover(ctx, im, a = 1) {
  if (!im) { ctx.fillStyle = '#E9DCC0'; ctx.fillRect(0, 0, VW, VH); return; }
  const s = Math.max(VW / im.width, VH / im.height);
  ctx.globalAlpha = a; ctx.drawImage(im, (VW - im.width * s) / 2, (VH - im.height * s) / 2, im.width * s, im.height * s); ctx.globalAlpha = 1;
}
function logo(ctx, y, size = 64) {
  ctx.save();
  ctx.shadowColor = 'rgba(245,236,216,0.9)'; ctx.shadowBlur = 18;
  text(ctx, 'An Expotition', VW / 2, y, { size: size * 0.62, font: 'IM Fell English', italic: true });
  text(ctx, 'to the North Pole', VW / 2, y + size * 0.82, { size, font: 'IM Fell English' });
  ctx.restore();
}

// Menu overlays: a paper card with a column of buttons.
export function menuOverlay(title, sub, items, onBack, { w = 420, head = 0, compact = false, foot = 0 } = {}) {
  // compact: smaller buttons and title, for a long menu with lines under it (Settings), so it fits the screen.
  // A menu that wouldn't fit at full size (the pause menu with "Report a bug") goes compact by itself.
  if (!compact && Math.max(120, (VH - (items.length * 60 - 10 + head)) / 2 + 40) + items.length * 60 - 10 + head + 24 + foot > VH - 12) compact = true;
  const bh = compact ? 40 : 50, gap = compact ? 6 : 10, above = compact ? (sub ? 86 : 66) : 96;
  const total = items.length * (bh + gap) - gap + head;
  const top = compact ? Math.round((VH - (above + total + 24 + foot)) / 2) + above : Math.max(120, (VH - total) / 2 + 40);
  const m = {
    name: 'menu', focus: 0,
    buttons: items.map(([label, act], i) => ({ label, act, x: VW / 2 - w / 2 + 30, y: top + head + i * (bh + gap), w: w - 60, h: bh })),
    update(dt) {
      if (input.pressed.back || input.pressed.pause) { input.pressed.back = input.pressed.pause = false; onBack?.(); return; }
      menuUpdate(m, dt);
    },
    draw(ctx) {
      ctx.fillStyle = 'rgba(30,22,15,0.5)'; ctx.fillRect(0, 0, VW, VH);
      paper(ctx, VW / 2 - w / 2, top - above, w, total + above + 24 + foot, 22);
      text(ctx, title, VW / 2, top - (compact ? (sub ? 58 : 38) : 62), { size: compact ? 34 : 40, font: 'IM Fell English' });
      if (sub) text(ctx, sub, VW / 2, top - (compact ? 20 : 24), { size: 24, color: UI.soft, max: w - 30 });
      drawButtons(ctx, m);
    },
  };
  return m;
}

// ---------- Loading ----------
export function loading() {
  return {
    name: 'loading',
    update() {},
    draw(ctx) {
      ctx.fillStyle = UI.paper; ctx.fillRect(0, 0, VW, VH);
      // Plain paper until the fonts are in, then the whole card at once (no jump).
      if (!game.fontsReady) return;
      logo(ctx, 110, 72);
      const p = game.loadProgress || 0;
      ctx.fillStyle = 'rgba(58,46,37,0.15)'; roundRect(ctx, 280, 380, 400, 14, 7); ctx.fill();
      ctx.fillStyle = UI.red; roundRect(ctx, 280, 380, Math.max(14, 400 * p), 14, 7); ctx.fill();
      const sh = sprite('pooh');
      if (sh?.clips.run) drawSprite(ctx, sh, 'run', Math.floor(game.t * 14) % sh.clips.run.frames, 280 + 400 * p, 372, { scale: 0.42 });
    },
  };
}

// ---------- Title ----------
export function title() {
  const S = {
    name: 'title', focus: 0, t: 0,
    buttons: [
      { label: 'Play', x: VW / 2 - 110, y: 238, w: 220, h: 56, size: 32, act: () => { if (!game.save.storySeen) go(story(() => go(selectScreen()))); else go(selectScreen()); } },
      { label: 'How to Play', x: VW / 2 - 330, y: 306, w: 200, h: 50, act: () => openOverlay(howToPlay(() => closeOverlay())) },
      { label: 'Settings', x: VW / 2 - 100, y: 306, w: 200, h: 50, act: () => openOverlay(settings(() => closeOverlay())) },
      { label: 'Credits', x: VW / 2 + 130, y: 306, w: 200, h: 50, act: () => openOverlay(credits(() => closeOverlay())) },
    ],
    enter() {
      playMusic('music-title'); playAmb(null);
      if (game.touch && document.fullscreenEnabled) S.buttons.push({ label: () => document.fullscreenElement ? 'Window' : 'Full screen', x: VW - 186, y: 16, w: 170, h: 46, size: 24, act: () => { if (document.fullscreenElement) document.exitFullscreen?.(); else document.documentElement.requestFullscreen?.({ navigationUI: 'hide' }).then(() => screen.orientation?.lock?.('landscape').catch(() => {})).catch(() => {}); } });
    },
    update(dt) { S.t += dt; if (updateNoteClicked()) return; menuUpdate(S, dt); },
    draw(ctx) {
      cover(ctx, img('bg/title-bg.jpg'));
      // The seven friends in the snow, three-quarter on. Kanga stands a step back and is drawn first on the
      // right, so her long tail tucks behind Tigger instead of across him.
      const xs = [100, 205, 310, 415, 590, 710, 830], ys = [500, 515, 505, 512, 505, 490, 500];
      const drawOrder = [0, 1, 2, 3, 5, 4, 6];
      for (const i of drawOrder) {
        const id = ORDER[i];
        const has = game.save.friends[id].present;
        shadowAt(ctx, xs[i], ys[i], 40);
        drawPuppet(ctx, id, xs[i], ys[i], S.t + i * 0.37, { hold: has, flip: i >= 4, scale: id === 'kanga' ? 0.97 : 1.0 });
      }
      logo(ctx, 110, 72);
      drawButtons(ctx, S);
      drawUpdateNote(ctx, true);
      if (!audio.ready && Math.sin(S.t * 3) > -0.3) text(ctx, game.touch ? 'Tap to begin' : 'Press any key, tap or press a button', VW / 2, 372, { size: 24, color: UI.ink });
      drawLens(ctx, gradeFor('none'), game.t);
    },
  };
  return S;
}

// "Update ready: Restart", on calm screens only.
export function drawUpdateNote(ctx, top = false) {
  const P = window.gamePwa;
  const note = P?.currentNotice?.() || (P?.ready ? 'Update ready: tap here, or Restart in Settings' : null);
  if (!note) return;
  ctx.save(); ctx.font = '22px "Patrick Hand"';
  const w = ctx.measureText(note).width + 30;
  // On the title it sits top left, clear of the corner links and the friends.
  const x = top ? 16 : VW - w - 16, y = top ? 16 : VH - 52;
  paper(ctx, x, y, w, 38, 12);
  text(ctx, note, x + w / 2, y + 19, { size: 22 });
  ctx.restore();
  updateNoteBox = { x, y, w, h: 38 };
}
let updateNoteBox = null;
export function updateNoteClicked() {
  const P = window.gamePwa, b = updateNoteBox, p = game.pointer;
  if (!P?.ready || !b) return false;
  if (p.clicked && p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) { p.clicked = false; P.restart(() => persist()); return true; }
  return false;
}

// ---------- Story ----------
const STORY = [
  { h: 'Chapter One', t: 'It was nearly Christmas in the Forest, and the snow had come down in the night, very quietly, so as not to wake anybody.', who: ['pooh', 'piglet'] },
  { h: 'In which Pooh has an Idea', t: '"We ought to give Christopher Robin a present," said Pooh. "Something Large and Important, with a ribbon." And Kanga said Roo could come too, if he was good.', who: ['pooh', 'piglet', 'rabbit', 'kanga'], xs: [290, 430, 570, 710] },
  { h: 'In which Owl Knows', t: 'Owl said that the best presents were kept at the North Pole, which Pooh had Discovered once already, so it oughtn\'t to be hard to find again.', who: ['owl', 'eeyore', 'tigger'] },
];
export function story(then) {
  const S = {
    name: 'story', page: 0, t: 0, buttons: [],
    enter() { game.save.storySeen = true; persist(); },
    update(dt) {
      S.t += dt;
      if (S.t < 0.3) return;
      if (input.pressed.back) { input.pressed.back = false; then(); return; }
      if (input.pressed.ok || input.pressed.jump || game.pointer.clicked || input.pressed.right) {
        input.pressed.ok = input.pressed.jump = input.pressed.right = false; game.pointer.clicked = false;
        sfx('page-swish');
        S.page++; S.t = 0;
        if (S.page >= STORY.length) then();
      }
    },
    draw(ctx) {
      const p = STORY[Math.min(S.page, STORY.length - 1)];
      ctx.fillStyle = '#E8DCC2'; ctx.fillRect(0, 0, VW, VH);
      paper(ctx, 60, 30, VW - 120, VH - 60, 10, 1);
      // The picture: a crop of the title backdrop with the friends in it.
      const im = img('bg/title-bg.jpg');
      // A crop of the title backdrop's snowy floor, so the friends stand on the snow.
      const PH = 220;
      ctx.save(); roundRect(ctx, 110, 60, VW - 220, PH, 8); ctx.clip();
      if (im) { const sx = [200, 700, 1200][Math.min(S.page, 2)]; ctx.drawImage(im, sx, 709, 700, 700 * PH / (VW - 220), 110, 60, VW - 220, PH); }
      p.who.forEach((id, i) => { const x = p.xs ? p.xs[i] : 330 + i * 150; shadowAt(ctx, x, 262, 30); drawPuppet(ctx, id, x, 262, game.t + i, { flip: i === p.who.length - 1 && i > 0, scale: 0.8 }); });
      ctx.restore();
      ctx.strokeStyle = 'rgba(58,46,37,0.5)'; ctx.lineWidth = 2; roundRect(ctx, 110, 60, VW - 220, PH, 8); ctx.stroke();
      text(ctx, p.h, VW / 2, 318, { size: 38, font: 'IM Fell English' });
      wrap(ctx, p.t, 720, 27).forEach((l, i) => text(ctx, l, VW / 2, 360 + i * 32, { size: 27 }));
      text(ctx, `${Math.min(S.page + 1, 3)} of 3`, VW - 120, VH - 52, { size: 24, color: UI.soft, align: 'right' });
      richLine(ctx, input.last === 'touch' ? 'Tap to turn the page' : 'Press {J} to turn the page', VW / 2, VH - 52, 24, UI.soft);
    },
  };
  return S;
}

// ---------- Choose a Friend ----------
export function selectScreen() {
  const xs = ORDER.map((_, i) => 100 + i * 126);
  const PS = 0.85; // seven friends: puppets and mounds a little smaller
  const footY = 368;
  const S = {
    name: 'select', t: 0, focus: ORDER.indexOf(game.save.lastFriend), stepT: ORDER.map(() => 0),
    buttons: [],
    enter() {
      playMusic('music-title'); playAmb(null);
      loadImg('bg/bg-select.jpg'); loadSprite('mound', 'props'); loadSprite('rosette', 'props');
      for (const id of ORDER) { loadSprite(itemProp(id), 'props'); loadSprite('present-' + id, 'props'); }
      build();
    },
    update(dt) {
      S.t += dt;
      if (input.pressed.back) { input.pressed.back = false; go(title()); return; }
      menuUpdate(S, dt);
      S.stepT = S.stepT.map((v, i) => Math.max(0, Math.min(1, v + (i === S.focus ? dt * 5 : -dt * 5))));
    },
    draw(ctx) {
      cover(ctx, img('bg/bg-select.jpg'));
      text(ctx, 'Choose a Friend', VW / 2, 52, { size: 48, font: 'IM Fell English' });
      if (kangaWaiting(game.save)) { paper(ctx, VW / 2 - 190, 82, 380, 40, 12); text(ctx, 'Kanga and Roo would like to come too', VW / 2, 102, { size: 24 }); }
      ORDER.forEach((id, i) => {
        const st = S.stepT[i], x = xs[i], y = footY + st * 14;
        const mound = sprite('mound', 'props');
        if (mound) drawSprite(ctx, mound, 'still', 0, x, y + 16, { scale: 0.56 * PS });
        shadowAt(ctx, x, y, 36);
        const has = game.save.friends[id].present;
        drawPuppet(ctx, id, x, y, S.t + i * 0.41, { hold: has, scale: (0.92 + st * 0.08) * PS, flip: i >= 4 });
        if (has && totalBest(game.save.friends[id]) >= 20) {
          const r = sprite('rosette', 'props'); if (r) drawSprite(ctx, r, 'still', 0, x, y - (present3q(id, true)?.meta ? present3q(id, true).meta.height * PPM * 0.92 * PS : 94) - 12, { scale: 0.62 * PS });
        }
        if (!has && game.save.friends[id].reached > 0) { ctx.fillStyle = UI.red; drawStar(ctx, x + 44, y - 20, 0); }
      });
      // The label for the focused friend.
      const id = ORDER[S.focus] ?? ORDER[0];
      const F = FRIENDS[id], sv = game.save.friends[id];
      paper(ctx, 130, 410, 700, 118, 16);
      text(ctx, F.name, 160, 438, { size: 34, align: 'left', font: 'IM Fell English' });
      text(ctx, F.knack, 160, 474, { size: 24, align: 'left', color: UI.soft, max: 420 });
      const best = totalBest(sv);
      text(ctx, `Loves ${F.items}`, 160, 506, { size: 24, align: 'left', max: 400 });
      text(ctx, `Best: ${best} of 20`, 800, 438, { size: 26, align: 'right' });
      for (let a = 0; a < 4; a++) {
        const cx = 620 + a * 56, cy = 488;
        ctx.fillStyle = sv.best[a] >= 5 ? UI.gold : sv.best[a] > 0 ? '#D9C9A8' : 'rgba(58,46,37,0.12)';
        ctx.strokeStyle = UI.ink; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(cx, cy, 18, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        text(ctx, String(sv.best[a]), cx, cy + 1, { size: 24 });
        if (sv.stars[a]) { ctx.fillStyle = UI.red; drawStar(ctx, cx + 16, cy - 16, 8); }
      }
      drawButtons(ctx, { ...S, buttons: S.buttons.filter((b) => !b.friend) , focus: S.focus - ORDER.length });
      // Focus ring under the chosen friend (not for touch).
      if (showFocus() && S.focus < ORDER.length) { ctx.strokeStyle = UI.red; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(xs[S.focus], footY + 18, 46, 11, 0, 0, Math.PI * 2); ctx.stroke(); }
      drawLens(ctx, gradeFor('none'), game.t);
    },
  };
  function build() {
    S.buttons = ORDER.map((id, i) => ({ label: FRIENDS[id].name, friend: true, x: xs[i] - 58, y: 160, w: 116, h: 230, act: () => choose(id) }));
    S.buttons.push({ label: 'Back', x: 20, y: 20, w: 110, h: 46, size: 24, act: () => go(title()) });
    if (canOpenPresents(game.save)) S.buttons.push({ label: 'Open the Presents', x: VW - 270, y: 20, w: 250, h: 46, size: 24, act: () => go(endingScreen()) });
  }
  function choose(id) {
    const sv = game.save.friends[id], F = FRIENDS[id];
    game.save.lastFriend = id; persist();
    if (sv.present) {
      const items = [[`Start from the beginning`, () => { closeOverlay(); go(makePlay(id, 0)); }]];
      AREA_NAMES.forEach((n, a) => items.push([`Go to ${SHORT[a]} (${sv.best[a]} of 5)`, () => { closeOverlay(); go(makePlay(id, a, { single: true })); }]));
      items.push(['Back', () => closeOverlay()]);
      openOverlay(menuOverlay(F.name, `${F.name} ${F.plural ? 'have' : 'has'} found a present. Off again?`, items, () => closeOverlay(), { w: 560 }));
    } else if (sv.reached > 0) {
      openOverlay(menuOverlay(F.name, null, [
        [`Carry on from ${SHORT[sv.reached]}`, () => { closeOverlay(); go(makePlay(id, sv.reached)); }],
        [`Start again from the beginning`, () => { closeOverlay(); go(makePlay(id, 0)); }],
        ['Back', () => closeOverlay()],
      ], () => closeOverlay(), { w: 560 }));
    } else go(makePlay(id, 0));
  }
  return S;
}

// ---------- Tally card (at each signpost) ----------
export function tallyCard(P, got, of, noBump, last) {
  const F = FRIENDS[P.friendId];
  const items = [];
  if (P.single) items.push(['Back to the friends', () => { closeOverlay(); go(selectScreen()); }]);
  else items.push(['On we go', () => { closeOverlay(); nextArea(P); }]);
  items.push(['Look again', () => { closeOverlay(); go(makePlay(P.friendId, P.areaIndex, { single: P.single, lookAgain: true })); }]);
  const lines = 1 + (got === of ? 1 : 0) + (noBump ? 1 : 0);
  const m = menuOverlay(AREA_NAMES[P.areaIndex], null, items, null, { w: 480, head: lines * 36 + 10 });
  const base = m.draw;
  m.name = 'tally'; m.t = 0;
  const up = m.update;
  m.update = (dt) => { m.t += dt; if (m.t > 0.6) up(dt); };
  m.draw = (ctx) => {
    base(ctx);
    let y = m.buttons[0].y - lines * 36 - 10 + 8;
    const word = got === 1 ? F.itemOne : F.items;
    text(ctx, `${got} of ${of} ${word}`, VW / 2, y, { size: 30, max: 420 }); y += 36;
    if (got === of) { text(ctx, 'Every single one!', VW / 2, y, { size: 26, color: UI.red }); y += 36; }
    if (noBump) { ctx.fillStyle = UI.red; drawStar(ctx, VW / 2 - 110, y, 11); text(ctx, 'Not a single bump!', VW / 2 + 10, y, { size: 26 }); }
  };
  return m;
}

// ---------- Present found ----------
export function presentFound(id, gotHere) {
  const F = FRIENDS[id], sv = game.save.friends[id];
  sv.present = true; sv.reached = 0; persist();
  const total = totalBest(sv);
  const S = {
    name: 'present', t: 0, buttons: [],
    enter() { playMusic('music-pole'); sfx('present-found'); if (total >= 20) setTimeout(() => sfx('gold-ribbon'), 1400); loadSprite('present-' + id, 'props'); },
    update(dt) {
      S.t += dt;
      if (S.t > 1.5 && (input.pressed.ok || input.pressed.jump || game.pointer.clicked)) {
        game.pointer.clicked = false;
        // All seven home and the seven-present ending not yet seen: it plays now.
        if (allPresents(game.save) && (game.save.endingSeenCount || 0) < 7) go(endingScreen());
        else go(selectScreen());
      }
    },
    draw(ctx) {
      cover(ctx, img('bg/bg-4.jpg') || img('bg/title-bg.jpg'));
      ctx.fillStyle = 'rgba(255,240,210,0.18)'; ctx.fillRect(0, 0, VW, VH);
      shadowAt(ctx, 300, 470, id === 'owl' ? 44 : 60);
      // Owl carries his present in his talons: on the ground he looked to be standing on it, so he hovers, bobbing.
      const lift = id === 'owl' ? 34 + Math.sin(S.t * 2.2) * 5 : 0;
      drawPuppet(ctx, id, 300, 470 - lift, S.t, { hold: true, scale: 1.3, clip: 'idle' });
      // Sparkles.
      for (let i = 0; i < 14; i++) { const a = i * 2.4 + S.t * 0.6, r = 90 + (i * 23) % 70; ctx.globalAlpha = 0.5 + 0.5 * Math.sin(S.t * 3 + i); ctx.fillStyle = UI.gold; drawStar(ctx, 300 + Math.cos(a) * r, 330 + Math.sin(a) * r * 0.7, 6); }
      ctx.globalAlpha = 1;
      paper(ctx, 470, 120, 440, 300, 18);
      // A long name (Kanga and Roo) sets the heading a little smaller, so it stays on two lines.
      const head = `${F.name} ${F.plural ? 'have' : 'has'} found a present for Christopher Robin!`;
      let hs = 34, lines = wrap(ctx, head, 380, hs, 'IM Fell English');
      if (lines.length > 2) { hs = 30; lines = wrap(ctx, head, 400, hs, 'IM Fell English'); }
      const lh = hs + 8;
      lines.forEach((l, i) => text(ctx, l, 690, 170 + i * lh, { size: hs, font: 'IM Fell English' }));
      const extra = { pooh: 'which he will try not to eat', piglet: 'which he is keeping very safe', eeyore: 'which nobody had noticed', owl: 'which he will read aloud', rabbit: 'all properly Organized', kanga: 'which Roo has been told are for later', tigger: 'which Tiggers like best' }[id];
      const body = wrap(ctx, total > 0 ? `and ${total} of 20 ${F.items}, ${extra}.` : `and a great deal of ${id === 'kanga' ? 'hopping' : 'walking'}.`, 400, 26);
      const by = 180 + lines.length * lh + 16;
      body.forEach((l, i) => text(ctx, l, 690, by + i * 32, { size: 26 }));
      if (total >= 20) text(ctx, 'A gold ribbon!', 690, Math.max(380, by + body.length * 32 + 12), { size: 28, color: UI.red });
      if (S.t > 1.5) richLine(ctx, input.last === 'touch' ? 'Tap to go on' : 'Press {J} to go on', 690, 470, 24, UI.ink);
    },
  };
  return S;
}

// ---------- How to Play ----------
export function howToPlay(onBack, inPause = false) {
  const S = {
    name: 'howto', focus: 0, buttons: [{ label: 'Back', x: VW / 2 - 90, y: VH - 64, w: 180, h: 44, act: () => onBack() }],
    update(dt) { if (input.pressed.back || input.pressed.pause) { input.pressed.back = input.pressed.pause = false; onBack(); return; } menuUpdate(S, dt); },
    draw(ctx) {
      ctx.fillStyle = 'rgba(30,22,15,0.55)'; ctx.fillRect(0, 0, VW, VH);
      paper(ctx, 50, 14, VW - 100, VH - 24, 20);
      text(ctx, 'How to Play', VW / 2, 56, { size: 40, font: 'IM Fell English' });
      const dev = input.last === 'gamepad' ? 'pad' : (input.last === 'touch' || (game.touch && input.last !== 'keyboard')) ? 'touch' : 'keys';
      let y = 104;
      ctx.save();
      if (dev === 'keys') {
        let x = 90; x += drawGlyph(ctx, 'left', x, y, 24) + 6; x += drawGlyph(ctx, 'right', x, y, 24) + 6;
        text(ctx, 'or A D to walk.', x + 4, y, { size: 24, align: 'left' });
        let x2 = 500; x2 += drawGlyph(ctx, 'Space', x2, y, 24) + 6; x2 += drawGlyph(ctx, 'up', x2, y, 24) + 6;
        text(ctx, 'or W to jump.', x2 + 4, y, { size: 24, align: 'left' });
      } else if (dev === 'touch') {
        text(ctx, 'The arrows in the corner walk. The big round button jumps.', VW / 2, y, { size: 24 });
      } else {
        const g = jumpGlyph();
        text(ctx, 'Stick or D-pad to walk.', 90, y, { size: 24, align: 'left' });
        let x = 420; x += drawGlyph(ctx, g, x, y, 24) + 8; text(ctx, 'jumps,', x, y, { size: 24, align: 'left' });
        x += 70; text(ctx, 'Options pauses.', x, y, { size: 24, align: 'left' });
      }
      ctx.restore();
      text(ctx, 'Hold jump to go higher. Each friend has a knack of their own:', VW / 2, 146, { size: 24, color: UI.soft });
      const knacks = {
        pooh: 'Press again in the air to float on his balloon.', piglet: 'A little second hop, and fits in burrows.',
        eeyore: 'Press again to plonk down; keep holding to stay planted.', owl: 'Press in the air to flap (four times); hold to glide.',
        rabbit: 'Run at a leaf pile or snowdrift and press jump to dive through.', tigger: 'Press just before landing to bounce: higher and higher!',
      };
      // The pouch control, in words (the fonts have no arrows or pad shapes).
      const pg = pouchGlyph();
      const pouchName = { down: 'Down (or S)', square: 'Square', X: 'X', Y: 'Y', pouch: 'The Roo button' }[pg] || 'Down';
      knacks.kanga = `${pouchName}: Roo hops out and fits in small places. Again: home.`;
      // Seven friends: two columns, four rows.
      ORDER.forEach((id, i) => {
        const col = i % 2, row = Math.floor(i / 2);
        const x = 90 + col * 400, yy = 172 + row * 66;
        const sh = sprite(id);
        if (sh) drawSprite(ctx, sh, 'idle', frameAt(sh, 'idle', game.t), x + 22, yy + 40, { scale: 0.22 });
        text(ctx, FRIENDS[id].name, x + 70, yy, { size: 24, align: 'left' });
        wrap(ctx, knacks[id], 320, 20).slice(0, 2).forEach((l, k) => text(ctx, l, x + 70, yy + 21 + k * 19, { size: 20, align: 'left', color: UI.soft }));
      });
      text(ctx, 'Nobody ever gets hurt. A bump just makes you flinch.', VW / 2, 436, { size: 26, color: UI.red });
      if (dev !== 'pad') text(ctx, game.touch ? 'Plug in a controller and press any button to play with it.' : 'Plug in a controller and press any button (best in Chrome or Edge).' + (window.gameReport?.shown?.() ? ' Ctrl+Shift+F: report a bug.' : ''), VW / 2, 463, { size: 22, color: UI.soft, max: VW - 140 });
      else if (window.gameReport?.shown?.()) text(ctx, `Hold ${{ ps: 'Create', nintendo: 'the minus button' }[input.padKind] || 'View'} for a second: report a bug.`, VW / 2, 463, { size: 22, color: UI.soft, max: VW - 140 });
      drawButtons(ctx, S);
    },
  };
  return S;
}

// ---------- Settings ----------
export function settings(onBack) {
  let sure = 0;
  const st = game.save.settings;
  const items = [
    [() => `Music: ${audio.musicMuted ? 'off' : 'on'}`, () => { setMutes(!audio.musicMuted, audio.sfxMuted); st.musicOff = audio.musicMuted; persist(); }],
    [() => `Sound: ${audio.sfxMuted ? 'off' : 'on'}`, () => { setMutes(audio.musicMuted, !audio.sfxMuted); st.soundOff = audio.sfxMuted; persist(); }],
    [() => `Vibration: ${st.vibration ? 'on' : 'off'}`, () => { st.vibration = !st.vibration; persist(); }],
  ];
  const P = window.gamePwa;
  if (P?.showApp?.()) {
    // Says Installed (and does nothing) if it's installed while this menu is open.
    if (P.canInstall?.()) items.push([() => P.canInstall?.() ? 'Install as an app' : 'Installed', () => { if (P.canInstall?.()) P.install(); }]);
    items.push([() => P.statusLine?.() || 'Check for updates', () => { if (P.ready) P.restart?.(() => persist()); else P.check?.(true); }]);
  }
  if (window.gameReport?.shown?.()) items.push(['Report a bug', () => window.gameReport.open()]);
  items.push([() => sure === 0 ? 'Forget my progress' : sure === 1 ? 'Really forget it all?' : 'Forgotten.', () => {
    if (sure === 0) sure = 1;
    else if (sure === 1) { const keep = game.save.settings; game.save = freshSave(); game.save.settings = keep; persist(); sure = 2; }
  }]);
  items.push(['Back', () => onBack()]);
  const P2 = window.gamePwa, nLines = (P2?.versionLine ? 1 : 0) + (P2?.showApp?.() && P2.iosHint?.() ? 1 : 0);
  const m = menuOverlay('Settings', null, items, onBack, { w: 440, compact: true, foot: nLines * 24 });
  m.name = 'settings';
  const base = m.draw;
  m.draw = (ctx) => {
    base(ctx);
    const last = m.buttons[m.buttons.length - 1];
    const lines = [];
    if (P?.showApp?.() && P.iosHint?.()) lines.push('To install, tap Share, then Add to Home Screen');
    if (P?.versionLine) lines.push(P.versionLine());
    lines.forEach((l, i) => text(ctx, l, VW / 2, last.y + last.h + 20 + i * 24, { size: 21, color: UI.soft }));
  };
  return m;
}

// ---------- Credits ----------
export function credits(onBack) {
  const open = (url) => () => window.open(url, '_blank', 'noopener');
  // Each line: [segments, size, colour]; a segment is text, or { link, url } drawn as an underlined link.
  const LINES = [
    [['An idea by Rich Conlan'], 28, UI.ink],
    [['Made with ', { link: 'gamegen', url: 'https://github.com/zeveck/gamegen' }], 24, UI.ink],
    [['Clay figures sculpted in code with ', { link: 'claygen', url: 'https://github.com/zeveck/claygen' }], 24, UI.soft],
    [['After Winnie-the-Pooh by A. A. Milne (1926)'], 24, UI.ink],
    [['and The House at Pooh Corner (1928),'], 24, UI.ink],
    [['with drawings by E. H. Shepard'], 24, UI.ink],
    [['Fonts: IM Fell English and Patrick Hand (SIL Open Font License)'], 22, UI.soft],
  ];
  const links = [];
  LINES.forEach(([segs, size]) => segs.forEach((g) => { if (typeof g === 'object') links.push({ label: g.link, link: true, size, x: -999, y: -999, w: 1, h: size + 8, act: open(g.url) }); }));
  const S = {
    name: 'credits', focus: links.length,
    buttons: [...links, { label: 'Back', x: VW / 2 - 90, y: VH - 116, w: 180, h: 50, act: () => onBack() }],
    update(dt) { if (input.pressed.back) { input.pressed.back = false; onBack(); return; } menuUpdate(S, dt); },
    draw(ctx) {
      ctx.fillStyle = 'rgba(30,22,15,0.55)'; ctx.fillRect(0, 0, VW, VH);
      paper(ctx, 110, 24, VW - 220, VH - 48, 20);
      text(ctx, 'Credits', VW / 2, 62, { size: 40, font: 'IM Fell English' });
      let li = 0;
      LINES.forEach(([segs, size, colour], i) => {
        const y = 122 + i * 42;
        ctx.save(); ctx.font = `${size}px "Patrick Hand"`;
        const ws = segs.map((g) => ctx.measureText(typeof g === 'object' ? g.link : g).width);
        ctx.restore();
        let x = VW / 2 - ws.reduce((a, b) => a + b, 0) / 2;
        segs.forEach((g, k) => {
          if (typeof g === 'object') { const b = links[li++]; b.x = x; b.y = y - b.h / 2; b.w = ws[k]; }
          else text(ctx, g, x, y, { size, color: colour, align: 'left' });
          x += ws[k];
        });
      });
      drawButtons(ctx, S);
    },
  };
  return S;
}

// ---------- Loading the rest behind the title ----------
export async function preloadRest() {
  loadImg('bg/bg-select.jpg'); loadSprite('mound', 'props'); loadSprite('rosette', 'props');
  for (const id of ORDER) { loadSprite(id).catch(() => null); loadSprite(itemProp(id), 'props').catch(() => null); }
  try { const { areaAssets } = await import('./play.js'); const a = await loadArea(0); for (const id of ORDER) areaAssets(a, id); } catch { /* later */ }
}

// ---------- Debug: jump to any screen ----------
export function debugGo(where) {
  const map = {
    title: () => go(title(), { fade: false }),
    story: () => go(story(() => go(selectScreen())), { fade: false }),
    select: () => go(selectScreen(), { fade: false }),
    howto: () => openOverlay(howToPlay(() => closeOverlay())),
    settings: () => openOverlay(settings(() => closeOverlay())),
    credits: () => openOverlay(credits(() => closeOverlay())),
    ending: () => go(endingScreen(), { fade: false }),
  };
  const m = /^present:(\w+)$/.exec(where);
  if (m) { go(presentFound(m[1], 5), { fade: false }); return true; }
  if (map[where]) { map[where](); return true; }
  return false;
}
