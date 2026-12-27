// The play screen: one friend in one area. Uses the shared sim (sim.js) for
// movement, and draws the painted set, the clay puppets and the HUD.
import { game, go, openOverlay, closeOverlay, persist, menuUpdate, UI, W as VW, H as VH } from './main.js';
import { input, rumble } from './input.js';
import { sfx, sfxAt, loopVol, playMusic, playAmb, loadSounds, stopLoops, duckMusic, audio, setMutes } from './audio.js';
import { loadSprite, sprite, drawSprite, frameAt, loadImg, img, PPM } from './sprites.js';
import { startArea, step, finished, DT } from './sim.js';
import { FRIENDS, ORDER } from './friends.js';
import { activeBody, canHopOut, hopPos, LEASH } from './kanga.js';
import { inputFor } from './macros.js';
import * as screens from './screens.js';
import { drawLens, gradeFor } from './lens.js';
import META from './data/sprite-meta.js';

const AREA_COUNT = 4;
const areaCache = {};
export async function loadArea(i) {
  if (!areaCache[i]) areaCache[i] = (await import(`./levels/area${i + 1}.js`)).default;
  return areaCache[i];
}

const ITEM_PROP = { pooh: 'honey-pot', piglet: 'haycorn', eeyore: 'thistle', owl: 'letter', rabbit: 'carrot', kanga: 'sandwich', tigger: 'malt-jar' };
export const itemProp = (id) => ITEM_PROP[id];

// ---------- End-of-area scenes (areas 1 to 3) ----------
// Each friend's three-quarter scene clip, its sound at 1.4 s, and a line for each area.
const SCENE = {
  pooh: { clip: 'eat', sfx: ['pickup-honey', 0.5] },
  piglet: { clip: 'count', sfx: ['pickup-haycorn', 0.5] },
  eeyore: { clip: 'munch', sfx: ['thistle-rustle', 0.8] },
  owl: { clip: 'read', sfx: ['pickup-letter', 0.8] },
  rabbit: { clip: 'list', sfx: ['page-swish', 0.5] },
  kanga: { clip: 'tidy', sfx: ['pickup-sandwich', 0.5] },
  tigger: { clip: 'bounce', sfx: ['tigger-bounce', 0.8] },
};
export const SCENE_LINES = {
  pooh: ['So Pooh sat down by the signpost and had a little something, to keep him going, because it was still nearly a long way.', 'Pooh had a very small smackerel under the pines, which is the quietest kind, so as not to wake anything that was Sleeping.', 'Pooh counted the Woozles twice and got a different number each time, so he had a little something to help him think.'],
  piglet: ['Piglet counted everything twice, to be sure, and found that he had been a Very Brave Animal all morning, or nearly.', 'Piglet had tiptoed past a whole Heffalump, and he told himself it hadn\'t been so very big, really, for a Heffalump.', 'Piglet looked back at the Woozle tracks and decided that, now he came to think of it, he had hardly been frightened at all.'],
  eeyore: ['Eeyore ate a thistle slowly, because somebody had to, and said that as Woods went it hadn\'t been the worst.', 'Eeyore said the pines had been cold and the snow had been wet, which was just what he\'d expected, so he wasn\'t disappointed.', 'Eeyore looked at all the Woozle footprints and said that some people had a great many friends, and went on munching.'],
  owl: ['Owl read a letter to himself, upside down, and said it was clearly about Expotitions, which was what he\'d thought all along.', 'Owl told nobody in particular that a pine is a kind of tree, and then read the next bit of his letter, which was longer.', 'Owl said that Woozle, properly spelt, has a great many letters in it, and that he would write them all down presently.'],
  rabbit: ['Rabbit made a list of Things Done and a list of Things Still To Do, and was pleased to see that the second one was shorter.', 'Rabbit wrote PINES, QUIETLY, DONE at the bottom of his list and underlined it twice, because that is what Organizing is.', 'Rabbit counted the Woozles, wrote down a number, crossed it out, and decided it was the sort of thing for a Committee.'],
  kanga: ['Kanga tidied Roo\'s ears, which had got untidy in the Wood, and Roo said he wasn\'t a bit tired, and yawned.', 'Roo wanted to know whether Heffalumps liked sandwiches, and Kanga said they would talk about it after his rest.', 'Roo said he had very nearly seen a Woozle, and Kanga said that was quite near enough for one day, dear.'],
  tigger: ['Tigger bounced on the spot to show that Tiggers don\'t get tired, and then bounced a bit more in case anybody hadn\'t seen.', 'Tigger had been quiet for nearly all of the pines, which he said was the longest anybody had ever been quiet, ever.', 'Tigger said Woozles were the sort of thing Tiggers weren\'t afraid of, mostly, and bounced to show how much he wasn\'t.'],
};
// A scene lasts long enough to read its line: it shows at 0.8 s, then about a second for every three words (at least 4.5 s in all).
const SCENE_LEN = 4.5;
const sceneLen = (line) => Math.max(SCENE_LEN, 1.8 + line.split(/\s+/).length / 3);
const PICKUP_SFX = { pooh: 'pickup-honey', piglet: 'pickup-haycorn', eeyore: 'pickup-thistle', owl: 'pickup-letter', rabbit: 'pickup-carrot', kanga: 'pickup-sandwich', tigger: 'pickup-malt' };
const PROP_DIR = 'props';
const SCENERY_DIR = 'props';

// Sounds each area needs.
const PLAY_SOUNDS = ['jump-light', 'jump-medium', 'jump-heavy', 'land-snow', 'land-leaf', 'footstep-snow', 'balloon-up', 'balloon-away', 'owl-flap',
  'rabbit-dig', 'piglet-hop', 'eeyore-plant', 'ice-slip', 'flinch-bonk', 'pip-bassoon', 'pip-clarinet', 'pip-recorder', 'woozle-hoot', 'woozle-oh',
  'heffalump-mumble', 'heffalump-oh', 'splash', 'pit-poof', 'stone-bob', 'snow-clump-fall', 'tigger-bounce', 'tally-flourish', 'thistle-rustle',
  'bee-buzz', 'heffalump-snore', 'owl-glide', 'present-found', 'gold-ribbon', 'pickup-honey', 'pickup-haycorn', 'pickup-thistle', 'pickup-letter', 'pickup-carrot', 'pickup-malt', 'pickup-sandwich', 'roo-squeak', 'page-swish'];

export function areaAssets(area, friendId) {
  const L = area.look;
  const list = [
    loadImg(`bg/${L.bg}.${L.bg === 'bg-1' ? 'png' : 'jpg'}`), loadImg(`bg/${L.mid}.png`), loadImg(`bg/${L.ground}.png`),
    loadImg(`bg/endcap-${area.id}.png`), loadImg(`bg/endcap-${area.id}-left.png`),
    loadSprite(friendId), loadSprite(ITEM_PROP[friendId], PROP_DIR),
    loadSprite(area.look.snow ? 'signpost-snowy' : 'signpost', PROP_DIR),
    loadSounds([`music-${L.music}`, L.amb, ...PLAY_SOUNDS]),
  ];
  if (friendId === 'pooh') list.push(loadSprite('balloon', PROP_DIR));
  if (friendId === 'kanga') {
    const sn = area.look.snow ? '-snowy' : '';
    list.push(loadSprite('roo'), loadSprite('kanga-alone'), loadSprite('nook' + sn, PROP_DIR).catch(() => null), loadSprite('basket' + sn, PROP_DIR).catch(() => null));
  }
  list.push(loadImg('bg/pit-wall.png'));
  if (area.id <= 3) list.push(loadSprite(friendId + '-scene', 'sprites-3q').catch(() => null), loadSprite(friendId, 'sprites-3q').catch(() => null));
  const kinds = new Set((area.creatures || []).map((c) => (c.type === 'sleeper' ? 'heffalump' : c.type)));
  for (const k of kinds) if (k !== 'clump') list.push(loadSprite(k));
  for (const s of area.scenery || []) if (s.kind === 'house') list.push(loadImg('bg/house.png'));
  if (area.pole) list.push(loadSprite('pole', PROP_DIR));
  list.push(loadSprite('redbreast', PROP_DIR).catch(() => null));
  for (const k of sceneryKinds(area)) list.push(loadSprite(k, SCENERY_DIR).catch(() => null));
  return Promise.all(list.map((p) => p.catch?.(() => null) ?? p));
}

// Scenery prop sprites (from the scenery helper); code-drawn shapes stand in until they exist.
const SOLID_PROP = { 'log-short': 'log-short', 'log-long': 'log-long', stump: 'stump', 'branch-short': 'branch-short', 'branch-long': 'branch-long', stone: 'stone', bridge: 'log-long', bank: null };
function sceneryKinds(area) {
  const s = new Set();
  const snowy = area.look.snow ? '-snowy' : '';
  for (const o of [...(area.solids || []), ...(area.plats || [])]) { const k = SOLID_PROP[o.kind]; if (k) { s.add(k); if (snowy && k !== 'stone') s.add(k + snowy); } }
  for (const d of area.drifts || []) s.add((d.kind ? d.kind !== 'leaves' : area.id >= 2 || area.look.snow) ? 'drift' : 'leaf-pile');
  if ((area.thistle || []).length) s.add('thistle-patch');
  if ((area.creatures || []).some((c) => c.type === 'clump')) s.add('snow-clump');
  for (const sc of area.scenery || []) if (sc.kind === 'honey-tree') s.add('honey-tree');
  return [...s];
}
const prop = (name) => sprite(name, SCENERY_DIR);
const NOOK_OPENS_LEFT = true; // the nook sprite is rendered open at its left end, closed at its right

// ---------- The play screen ----------
export function makePlay(friendId, areaIndex, opts = {}) {
  const S = {
    name: 'play', friendId, areaIndex, single: !!opts.single, lookAgain: !!opts.lookAgain, paused: false, scene: null,
    ready: false, area: null, W: null, f: null, cam: { x: 0, y: -378, foot: 0, yFrac: 0.7 },
    parts: [], streak: 0, streakT: 0, bumps: 0, clipT: 0, clip: 'idle', stepAcc: 0, frame: 0,
    squash: 0, cardT: 1.8, teachShown: false, teachT: 0, endT: -1, done: false, replaying: null,
    footprints: [], prints: [], snow: [], leaves: [], redbreast: null, buttons: [],
  };

  S.enter = async () => {
    stopLoops();
    const area = await loadArea(areaIndex);
    S.area = area;
    await areaAssets(area, friendId);
    const { W, f } = startArea(area, friendId);
    S.W = W; S.f = f; S.k = f; // S.k: the friend (Kanga, for Kanga and Roo); S.f: the body being moved
    document.body.classList.toggle('kanga-run', friendId === 'kanga');
    S.cam.x = clampCamX(f.x - VW * 0.4); S.cam.foot = f.y; S.cam.y = f.y - VH * camFrac();
    S.ready = true;
    playMusic(`music-${area.look.music}`); playAmb(area.look.amb);
    const sv = game.save.friends[friendId];
    if (!S.single) { sv.reached = Math.max(0, areaIndex); persist(); }
    game.save.lastFriend = friendId; persist();
    initWeather(S);
    // Pause button, top right (always on screen).
    S.hudButtons = [{ label: 'Pause', x: VW - 66, y: 10, w: 56, h: 56, act: () => S.pause() }];
  };
  S.skipScene = () => endScene(S);
  S.exit = () => { window.gameReport?.resumed(); stopLoops(); duckMusic(false); document.body.classList.remove('kanga-run'); };

  const camFrac = () => (input.last === 'touch' || game.touch && input.last !== 'gamepad' && input.last !== 'keyboard' ? 0.58 : 0.7);
  const clampCamX = (x) => Math.max(0, Math.min((S.area?.length ?? 7000) - VW, x));

  S.pause = (why) => {
    if (!S.ready || S.paused || S.done || game.overlay) return;
    S.paused = true; duckMusic(true);
    for (const n of ['bee-buzz', 'heffalump-snore', 'owl-glide']) loopVol(n, 0);
    window.gameReport?.snapshot?.();
    openOverlay(pauseMenu(S, why));
  };
  S.resume = () => { S.paused = false; duckMusic(false); window.gameReport?.resumed?.(); closeOverlay(); };

  S.update = (dt) => {
    if (!S.ready) return;
    if (S.cardT > 0) S.cardT -= dt;
    if (!S.scene && (input.pressed.pause || input.pressed.back)) { input.pressed.pause = input.pressed.back = false; if (!S.done) { S.pause(); return; } }
    // The pause button on the canvas.
    if (game.pointer.clicked && !S.done) {
      const b = S.hudButtons[0], p = game.pointer;
      if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) { game.pointer.clicked = false; S.pause(); return; }
    }
    if (S.done) {
      S.endT += dt; S.f.vx = 0; animate(S, dt, 0, true); updateParts(S, dt);
      if (S.scene) { updateScene(S, dt); return; }
      if (S.presentIn != null && (S.presentIn -= dt) <= 0) { S.presentIn = null; go(screens.presentFound(S.friendId, S.presentGot)); }
      return;
    }
    let inp;
    if (S.replaying) inp = replayInput(S);
    else inp = { left: input.held.left, right: input.held.right, jump: input.held.jump, jumpPressed: input.pressed.jump, pouchPressed: friendId === 'kanga' && input.pressed.pouch };
    if (S.cardT > 1.2 && !S.replaying) inp = { left: false, right: false, jump: false, jumpPressed: false };
    const W = S.W, K = S.k;
    let f = S.f;
    const wasGrounded = f.grounded, oldX = f.x, vyBefore = f.vy;
    step(W, K, inp);
    const evs = [...W.events, ...K.events];
    if (K.roo && K.roo !== f) evs.push(...K.roo.events);
    if (f !== K && f.events) evs.push(...f.events);
    handleEvents(S, evs, vyBefore);
    if (friendId === 'kanga') {
      // The body being moved: Roo while he's out, otherwise Kanga.
      const A = activeBody(K);
      if (A !== S.f) { S.f = A; f = A; S.clip = ''; S.cam.foot = A.y; }
      kangaUpdate(S, dt);
    }
    // Stop-motion stepping: runs and walks step by distance; others by time.
    animate(S, dt, Math.abs(f.x - oldX), wasGrounded);
    if (S.squash > 0) S.squash -= dt;
    else if (S.squash < 0 && f.grounded) S.squash = Math.min(0, S.squash + dt * 0.5); // a stretch eases back on the ground
    if (f.bubble) { f.bubble.t -= dt; if (f.bubble.t <= 0) f.bubble = null; }
    if (S.k !== f && S.k.bubble) { S.k.bubble.t -= dt; if (S.k.bubble.t <= 0) S.k.bubble = null; }
    // Anyone but Eeyore stuck in a gust says so, so it's clear the way on is lower down.
    S.windyT = Math.max(0, (S.windyT || 0) - dt);
    if (f.id !== 'eeyore' && !S.replaying && f.grounded && W.gustAt(f)) {
      S.gustHold = (S.gustHold || 0) + dt;
      if (S.gustHold > 1.2 && !f.bubble && S.windyT === 0) { f.bubble = { text: 'Too windy up here! Better go down.', t: 3 }; S.windyT = 10; }
    } else S.gustHold = Math.max(0, (S.gustHold || 0) - dt * 0.5); // pushed back and forth at the edge still counts
    if (!f.inThistle) S.thistleAcc = 30;
    if (f.inThistle && f.grounded && Math.abs(f.x - oldX) > 0.3) {
      S.thistleAcc = (S.thistleAcc || 0) + Math.abs(f.x - oldX);
      if (S.thistleAcc > 60) { S.thistleAcc = 0; sfx('thistle-rustle', { vol: 0.35, rate: 0.9 + Math.random() * 0.2 }); }
    }
    if (S.streakT > 0) { S.streakT -= dt; if (S.streakT <= 0) S.streak = 0; }
    // Breath in the cold, and footprints in the snow.
    const cold = S.area.id >= 2;
    if (cold && !f.diving && !f.fallState) {
      S.breathT = (S.breathT ?? 1) - dt;
      if (S.breathT <= 0) { S.breathT = 1.4 + Math.random() * 0.6; S.parts.push({ x: f.x + f.face * f.w * 0.45, y: f.y - f.h * 0.78, vx: f.face * 22 + f.vx * 0.3, vy: -14, r: 5, t: 0, life: 1.1, col: 'rgba(255,255,255,0.7)', g: -10, kind: 'puff' }); }
    }
    if (S.area.look.snow && f.grounded && f.support?.ground && Math.abs(f.vx) > 30) {
      S.printAcc = (S.printAcc || 0) + Math.abs(f.x - oldX);
      if (S.printAcc > 34) { S.printAcc = 0; S.prints.push({ x: f.x + (S.printSide = -(S.printSide || 1)) * 5, y: f.y, t: 0, w: f.id === 'piglet' ? 4 : f.id === 'eeyore' ? 7 : 6 }); if (S.prints.length > 60) S.prints.shift(); }
    }
    for (const fp of S.prints) fp.t += dt;
    S.prints = S.prints.filter((fp) => fp.t < 5);
    updateCamera(S, dt);
    updateParts(S, dt);
    updateWeather(S, dt);
    updateLoops(S);
    // Teaching hint.
    const teach = S.area.teach?.[friendId];
    if (teach && areaIndex === 0) {
      // Hidden while the friend is up where the hint would cover them.
      // (The box ends by about y 170; it fades out slowly, so a quick hop or bounce only dims it.)
      const near = f.x > teach.x - 160 && f.x < teach.x + 420 && f.y - f.h - S.cam.y > 176;
      S.teachT = Math.max(0, Math.min(1, S.teachT + (near ? dt * 3 : -dt * 1.2)));
    }
    if (finished(W, S.k) && !S.done) finishArea(S);
  };

  S.draw = (ctx) => {
    if (!S.ready) { screens.drawLoadingCard(ctx, 'Off we go...'); return; }
    drawWorld(ctx, S);
    const hudA = S.scene ? Math.max(0, 1 - S.scene.t / 0.3) : 1;
    if (hudA > 0) { ctx.save(); ctx.globalAlpha = hudA; drawHUD(ctx, S); ctx.restore(); }
    if (S.scene) drawSceneStrip(ctx, S);
    if (S.cardT > 0) drawAreaCard(ctx, S);
  };

  S.state = () => S.ready ? {
    area: areaIndex + 1, areaName: S.area.name, friend: friendId, single: S.single,
    x: Math.round(S.f.x), y: Math.round(S.f.y), vx: Math.round(S.f.vx), vy: Math.round(S.f.vy), grounded: S.f.grounded,
    got: S.W.items.filter((i) => i.got).length, of: S.W.items.length, bumps: S.bumps, done: S.done,
    flinch: S.f.flinch > 0, clip: S.clip, frame: S.frame, end: S.W.end.x, camX: Math.round(S.cam.x), camY: Math.round(S.cam.y),
    creatures: S.W.creatures.map((c) => [c.type, Math.round(c.x), Math.round(c.y)]), fall: S.f.fallState?.kind || null, diving: !!S.f.diving,
    replaying: !!S.replaying, replayLeft: S.replaying ? S.replaying.steps.length - S.replaying.i : 0,
    scene: S.scene ? { t: Math.round(S.scene.t * 100) / 100, friend: S.scene.friend, area: S.scene.area } : null,
    rooOut: !!S.k.rooOut, hop: S.k.hop?.kind || null, active: S.f === S.k ? S.k.id : 'roo', kangaX: Math.round(S.k.x), kangaY: Math.round(S.k.y),
  } : { area: areaIndex + 1, loading: true };

  // Replay a solver solution: { path: 'R RJ ...', macro: 6 }
  S.replay = (sol) => {
    const { W, f } = startArea(S.area, friendId); S.W = W; S.f = f; S.k = f; S.bumps = 0; S.done = false; S.presentIn = null; S.parts = []; S.scene = null;
    S.cam.x = clampCamX(f.x - VW * 0.4); S.cam.foot = f.y; S.cam.y = f.y - VH * 0.7;
    S.replaying = { steps: sol.path.split(' ').filter(Boolean), macro: sol.macro || 6, i: 0, k: 0 }; S.cardT = 0; return true; };

  S.buttonsFor = () => S.hudButtons;
  Object.defineProperty(S, 'buttons', { get: () => S.hudButtons || [] });
  return S;
}

// ---------- Replay ----------
function replayInput(S) {
  const r = S.replaying;
  if (r.i >= r.steps.length) { S.replaying = null; return { left: false, right: false, jump: false, jumpPressed: false }; }
  const inp = inputFor(r.steps[r.i], r.k);
  r.k++; if (r.k >= r.macro) { r.k = 0; r.i++; }
  return inp;
}

// ---------- Kanga and Roo ----------
function kangaUpdate(S, dt) {
  const K = S.k;
  S.kangaT = (S.kangaT || 0) + dt;
  // The touch pouch button: dimmed where Roo can't come out.
  const btn = document.querySelector('#touch [data-act=pouch]');
  if (btn) btn.classList.toggle('dim', !K.rooOut && !K.hop && !canHopOut(S.W, K));
  if (S.leashPrompt > 0) { S.leashPrompt -= dt; if (S.leashPrompt <= 0) S.leashShownT = 1; }
  if (S.leashShownT > 0) S.leashShownT -= dt * 2;
  // By the basket for the first time, with Roo home: a nudge.
  const b = S.W.basket;
  const nookLeft = b && S.W.items.some((i) => i.roo && !i.got && S.W.nooks.some((n) => i.x > n.x && i.x < n.x + n.w));
  if (b && nookLeft && !(S.cardT > 0) && !K.rooOut && !S.basketSaid && Math.abs(K.x - b.x) < 120 && K.grounded) { S.basketSaid = true; K.bubble = { text: 'Roo could fit in those hollow logs, I expect.', t: 3.2 }; }
  // Just before Piglet's burrow, the first time: another nudge (the snowy areas' banks are under larch and pine roots).
  const bu = S.W.burrowSpot;
  const burrowLeft = bu && S.W.items.some((i) => i.roo && !i.got && i.x > bu.bank.x && i.x < bu.bank.x + bu.bank.w);
  const busy = (K.bubble && K.bubble.t > 0) || S.cardT > 0;
  if (bu && burrowLeft && !busy && !K.rooOut && !S.burrowSaid && K.x > bu.x - 100 && K.x < bu.bank.x && K.grounded) { S.burrowSaid = true; K.bubble = { text: 'Roo could fit under those roots, I expect.', t: 3.2 }; }
}
function kangaEvent(S, e) {
  const K = S.k;
  const say = (text, key, gap, t = 2.4) => { if ((S[key] ?? -99) + gap <= (S.kangaT || 0)) { S[key] = S.kangaT || 0; K.bubble = { text, t }; } };
  switch (e.type) {
    case 'rooOut': sfx('roo-squeak', { rate: 1.15 }); if (K.bubble?.text.startsWith('Roo could fit')) K.bubble = null; break;
    case 'rooLanded': puff(S, K.roo.x, K.roo.y, S.area.id >= 2 ? '#F2EEE6' : '#B98C55', 4); break;
    case 'rooIn': sfx('roo-squeak', { rate: 0.95 }); if (e.why === 'first') K.bubble = { text: "Look at me, I'm first!", t: 2.2 }; break;
    case 'rooHome': S.squash = 0.06; break;
    case 'rooSqueak': sfx('roo-squeak', { rate: 1.3, vol: 0.6 }); break;
    case 'notHere': sfx('roo-squeak', { rate: 1.25, vol: 0.7 }); S.squash = -0.07; say('Not here, Roo dear.', 'notHereAt', 4, 1.8); break;
    case 'leash':
      if (!S.leashed) { S.leashed = true; S.leashPrompt = 3; }
      say('Not too far, Roo dear!', 'leashAt', 6); break;
  }
}

// ---------- Animation ----------
function chooseClip(S) {
  const f = S.f, id = f.id;
  if (f.flinch > 0.2) return 'flinch';
  if (f.diving) return 'dive';
  if (f.fallState) return 'fall';
  if (S.done) return 'cheer';
  if (id === 'eeyore' && f.planted) return 'plant';
  if (!f.grounded) {
    if (id === 'pooh' && f.floating) return 'float';
    if (id === 'owl' && f.gliding) return f.t - f.actionT < 0.35 && f.lastAction === 'flap' ? 'flap' : 'glide';
    if (id === 'piglet' && f.hop2 && f.t - f.actionT < 0.35) return 'hop2';
    if (id === 'tigger' && f.lastAction === 'bounce' && f.t - f.actionT < 0.4) return 'bounce';
    return f.vy < 0 ? 'jump' : 'fall';
  }
  const sp = Math.abs(f.vx);
  if (sp > 20) {
    if (id === 'owl') return 'walk';
    if (id === 'rabbit' || id === 'kanga') return 'run';
    // Never a clip that isn't loaded: a missing walk would leave the friend sliding in one frozen pose.
    return sp > f.s.speed * 0.62 || !sprite(id)?.clips.walk ? 'run' : 'walk';
  }
  return 'idle';
}
function animate(S, dt, dist, wasGrounded) {
  const sh = sprite(S.f.id);
  const clip = chooseClip(S);
  if (clip !== S.clip) { S.clip = clip; S.clipT = 0; S.stepAcc = 0; S.frame = 0; }
  const c = sh?.clips[clip];
  if (!c) return;
  if ((clip === 'run' || clip === 'walk') && S.f.grounded) {
    // One frame per stretch of ground: full speed steps at about 20 fps (on twos-ish, never above 24).
    const per = Math.max(S.f.s.speed / 20, 8);
    S.stepAcc += dist;
    while (S.stepAcc >= per) { S.stepAcc -= per; S.frame = (S.frame + 1) % c.frames; }
  } else {
    S.clipT += dt;
    S.frame = frameAt(sh, clip, S.clipT);
  }
}

// ---------- Events: sound and sparkle ----------
function handleEvents(S, evs, vyBefore) {
  const f = S.f, cx = S.cam.x, L = S.area.look;
  for (const e of evs) {
    switch (e.type) {
      case 'jump': sfx(f.s.jumpSfx, { rate: 0.95 + Math.random() * 0.1 }); S.squash = -0.08; break;
      case 'land':
        if (vyBefore > 250) { const sn = S.area.id >= 2; sfx(sn ? 'land-snow' : 'land-leaf', { vol: Math.min(1, vyBefore / 700) }); S.squash = 0.1; puff(S, f.x, f.y, sn ? '#F2EEE6' : '#B98C55', 6); }
        break;
      case 'balloonUp': sfx('balloon-up'); break;
      case 'balloonAway': sfx('balloon-away', { vol: 0.5 }); break;
      case 'hop2': sfx('piglet-hop'); puff(S, f.x, f.y, '#E9C9B8', 4); break;
      case 'plonk': break;
      case 'planted': sfx('eeyore-plant'); puff(S, f.x, f.y, S.area.id >= 2 ? '#F2EEE6' : '#B98C55', 10); S.squash = 0.14; break;
      case 'flap': sfx('owl-flap', { rate: 0.95 + f.flaps * 0.04 }); feathers(S, f.x, f.y - f.h * 0.6); break;
      case 'dive': sfx('rabbit-dig'); puff(S, f.x, f.y, S.area.id >= 2 ? '#F2EEE6' : '#C08A3E', 12); break;
      case 'diveOut': puff(S, f.x, f.y, S.area.id >= 2 ? '#F2EEE6' : '#C08A3E', 10); break;
      case 'bounce': case 'spring': sfx('tigger-bounce', { rate: e.type === 'spring' ? 0.9 : 0.92 + 0.08 * (e.n || 1) }); S.squash = 0.12; break;
      case 'flinch':
        sfx('flinch-bonk'); setTimeout(() => sfx('pip-' + f.s.pip, { rate: f.s.rate }), 120);
        S.bumps++; if (game.save.settings.vibration !== false) rumble(0.5, 0.25, 140);
        break;
      case 'bump': stars(S, e.x, e.y); break;
      case 'pickup': {
        S.streak = S.streakT > 0 ? S.streak + 1 : 0; S.streakT = 3;
        sfx(PICKUP_SFX[S.friendId], { rate: 1 + Math.min(S.streak, 6) * 0.06 });
        sparkle(S, e.x, e.y - 18, '#F0D27A', 12); S.hudPop = 0.4;
        break;
      }
      case 'splash': sfxAt('splash', e.x, cx); splash(S, e.x, e.y); break;
      case 'poof': sfx('pit-poof'); puff(S, e.x, e.y - 40, '#E8DCC8', 14); break;
      case 'respawn': puff(S, e.x, e.y, '#F3EBDD', 8); break;
      case 'creatureOh': sfxAt(e.who === 'woozle' ? 'woozle-oh' : 'heffalump-oh', e.x, cx); break;
      case 'mumble': sfxAt('heffalump-mumble', e.x, cx); break;
      case 'clumpWarn': sfxAt('thistle-rustle', e.x, cx, { vol: 0.6 }); break;
      case 'rooOut': case 'rooLanded': case 'rooIn': case 'rooHome': case 'rooSqueak': case 'notHere': case 'leash': kangaEvent(S, e); break;
      case 'clumpLand': sfxAt('snow-clump-fall', e.x, cx); puff(S, e.x, e.y, '#F2EEE6', 10); break;
    }
  }
}

function updateLoops(S) {
  const f = S.f, W = S.W, cx = S.cam.x + VW / 2;
  let bee = 0, snore = 0;
  for (const c of W.creatures) {
    const d = Math.abs(c.x - cx);
    if (c.type === 'bee') bee = Math.max(bee, d < 300 ? 1 : Math.max(0, 1 - (d - 300) / 400));
    if (c.type === 'sleeper') snore = Math.max(snore, d < 300 ? 1 : Math.max(0, 1 - (d - 300) / 500));
  }
  loopVol('bee-buzz', bee * 0.8);
  loopVol('heffalump-snore', snore * 0.8);
  loopVol('owl-glide', f.id === 'owl' && f.gliding && !f.grounded ? 0.7 : 0);
}

// ---------- Particles ----------
function puff(S, x, y, col, n) { for (let i = 0; i < n; i++) S.parts.push({ x: x + (Math.random() - 0.5) * 30, y: y - 4, vx: (Math.random() - 0.5) * 140, vy: -Math.random() * 120, r: 4 + Math.random() * 6, t: 0, life: 0.5 + Math.random() * 0.3, col, g: 300, kind: 'puff' }); }
function sparkle(S, x, y, col, n) { for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, s = 80 + Math.random() * 120; S.parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 40, r: 3 + Math.random() * 3, t: 0, life: 0.5 + Math.random() * 0.3, col, g: 120, kind: 'spark' }); } }
function stars(S, x, y) { for (let i = 0; i < 4; i++) { const a = -Math.PI / 2 + (i - 1.5) * 0.6; S.parts.push({ x, y, vx: Math.cos(a) * 90, vy: Math.sin(a) * 90, r: 6, t: 0, life: 0.6, col: '#F0D27A', g: 0, kind: 'star' }); } }
function feathers(S, x, y) { for (let i = 0; i < 2; i++) S.parts.push({ x: x + (Math.random() - 0.5) * 30, y, vx: (Math.random() - 0.5) * 60, vy: 20 + Math.random() * 30, r: 5, t: 0, life: 1.2, col: '#8C6A48', g: 30, kind: 'feather', rot: Math.random() * 6 }); }
function splash(S, x, y) { for (let i = 0; i < 16; i++) S.parts.push({ x: x + (Math.random() - 0.5) * 30, y, vx: (Math.random() - 0.5) * 220, vy: -150 - Math.random() * 250, r: 3 + Math.random() * 4, t: 0, life: 0.7, col: '#BFD6E4', g: 1100, kind: 'puff' }); }
function updateParts(S, dt) {
  for (const p of S.parts) { p.t += dt; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.97; if (p.kind === 'feather') p.rot += dt * 3; }
  S.parts = S.parts.filter((p) => p.t < p.life);
}
function drawParts(ctx, S) {
  for (const p of S.parts) {
    const a = 1 - p.t / p.life;
    ctx.globalAlpha = Math.max(0, a);
    ctx.fillStyle = p.col;
    if (p.kind === 'star') { drawStar(ctx, p.x, p.y, p.r * (0.6 + a * 0.6)); }
    else if (p.kind === 'feather') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(Math.sin(p.rot) * 0.8); ctx.beginPath(); ctx.ellipse(0, 0, 7, 2.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
    else { ctx.beginPath(); ctx.arc(p.x, p.y, p.r * (p.kind === 'puff' ? 1 + (1 - a) * 0.6 : a), 0, Math.PI * 2); ctx.fill(); }
  }
  ctx.globalAlpha = 1;
}
export function drawStar(ctx, x, y, r) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
  ctx.closePath(); ctx.fill();
}

// ---------- Weather (snow, leaves) ----------
function initWeather(S) {
  S.snow = []; S.leaves = [];
  const n = S.area.look.snow ? Math.round(70 * S.area.look.snow) : 0;
  for (let i = 0; i < n; i++) S.snow.push({ x: Math.random() * VW, y: Math.random() * VH, r: 1.5 + Math.random() * 2.5, far: Math.random() < 0.5, ph: Math.random() * 6 });
  if (S.area.id === 1) for (let i = 0; i < 8; i++) S.leaves.push({ x: Math.random() * VW, y: Math.random() * VH, ph: Math.random() * 6, col: ['#C8792E', '#D9A441', '#A65A2A'][i % 3] });
}
function updateWeather(S, dt) {
  const dx = S.cam.dx || 0;
  for (const s of S.snow) {
    const k = s.far ? 0.5 : 1;
    s.y += (24 + s.r * 10) * k * dt; s.x += Math.sin(S.W.t * 0.8 + s.ph) * 10 * dt - dx * (s.far ? 0.4 : 0.9);
    if (s.y > VH + 5) { s.y = -5; s.x = Math.random() * VW; }
    s.x = ((s.x % VW) + VW) % VW;
  }
  for (const l of S.leaves) {
    l.y += 30 * dt; l.x += (Math.sin(S.W.t * 1.3 + l.ph) * 30 - 20) * dt - dx * 0.8;
    if (l.y > VH + 10) { l.y = -10; l.x = Math.random() * VW; }
    l.x = ((l.x % VW) + VW) % VW;
  }
}
function drawWeather(ctx, S, far) {
  ctx.fillStyle = '#FBF8F2';
  for (const s of S.snow) if (s.far === far) { ctx.globalAlpha = far ? 0.55 : 0.9; ctx.beginPath(); ctx.arc(s.x, s.y, far ? s.r * 0.7 : s.r, 0, Math.PI * 2); ctx.fill(); }
  ctx.globalAlpha = 1;
  if (!far) for (const l of S.leaves) { ctx.save(); ctx.translate(l.x, l.y); ctx.rotate(Math.sin(S.W.t * 2 + l.ph)); ctx.fillStyle = l.col; ctx.beginPath(); ctx.ellipse(0, 0, 6, 3, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
}

// ---------- Camera ----------
function updateCamera(S, dt) {
  const f = S.f, c = S.cam;
  // Horizontal: the friend at about 40% across, leading where they face.
  const lead = f.face > 0 ? 0.4 : 0.6;
  let tx = Math.max(0, Math.min(S.area.length - VW, f.x - VW * lead));
  // Roo far out of the pouch: frame the middle of Roo and Kanga, so both stay in view.
  if (S.k && S.k.rooOut && f !== S.k && Math.abs(f.x - S.k.x) > 250) tx = Math.max(0, Math.min(S.area.length - VW, (f.x + S.k.x) / 2 - VW / 2));
  const ox = c.x;
  c.x += (tx - c.x) * Math.min(1, dt * 3.2);
  c.dx = c.x - ox;
  // Vertical: follow the last footing; dead zone above it; follow falls below.
  if (f.grounded && !f.fallState) c.foot = f.y;
  if (S.k && S.k.rooOut && f !== S.k) c.foot = Math.max(c.foot, S.k.y); // the lower footing: Kanga's
  const frac = (input.last === 'touch' ? 0.58 : 0.7);
  c.yFrac += (frac - c.yFrac) * Math.min(1, dt);
  let ty = c.foot - VH * c.yFrac;
  const headTop = f.y - f.h;
  const rising = !f.grounded && f.y < c.foot - 40;
  const margin = rising ? 170 : 80; // in the air above the footing (flaps, floats, springs): show what's above
  if (headTop - margin < ty) ty = headTop - margin;
  if (f.y > c.foot + 40 && !f.fallState) ty = Math.max(ty, f.y - VH * c.yFrac); // falling below
  if (c.yFrac < 0.66) {
    // On touch, keep the ground ahead above the touch buttons, even while standing up high.
    const g = Math.max(S.W.groundTopAt(f.x, 0), S.W.groundTopAt(f.x + f.face * 220, 0));
    ty = Math.max(ty, Math.min(g - (VH - 150), headTop - 80));
  }
  ty = Math.min(ty, 230 - VH); // never below the ground strip's depth: no bare fill in a fall
  ty = Math.max(ty, -VH * 0.7 - 640);
  c.y += (ty - c.y) * Math.min(1, dt * 3.5);
}

// ---------- Drawing the world ----------
function drawWorld(ctx, S) {
  const { cam, area } = S, L = area.look;
  // Far backdrop at 0.12, drawn 600 tall.
  const bg = img(`bg/${L.bg}.${L.bg === 'bg-1' ? 'png' : 'jpg'}`);
  ctx.fillStyle = L.sky || '#E9DCC0'; ctx.fillRect(0, 0, VW, VH);
  if (bg) {
    const h = 600, w = bg.width * h / bg.height;
    const restY = -378; // the camera's usual y
    const bx = -cam.x * 0.12, by = Math.min(0, -50 - (cam.y - restY) * 0.12);
    ctx.drawImage(bg, bx, by, w, h);
  }
  // Far haze, then far snow.
  ctx.fillStyle = L.haze || 'rgba(245,236,216,0.18)'; ctx.fillRect(0, 0, VW, VH);
  drawWeather(ctx, S, true);
  // Mid layer at 0.5, tiling.
  const mid = img(`bg/${L.mid}.png`);
  if (mid) {
    // Its bottom stays below the ground line and its top above the screen's top, stretching a little
    // taller when the camera is high, so neither edge ever shows.
    const w = mid.width * 480 / mid.height;
    const base = Math.max(-cam.y + 20, (-cam.y - 378) * 0.5 + 404);
    const h = Math.max(480, base + 10);
    let x0 = -((cam.x * 0.5) % w); if (x0 > 0) x0 -= w;
    ctx.globalAlpha = 0.92;
    // Some mid layers are trees with no ground under them (their back row ends 15% up from the bottom):
    // give those a far ground of their own, the area's ground art in small, so no trunk stands on air.
    if (midNeedsGround(mid)) drawFarGround(ctx, S, -cam.x * 0.5, base - h + h * 0.85);
    for (let x = x0; x < VW; x += w - 1) ctx.drawImage(mid, x, base - h, w, h);
    ctx.globalAlpha = 1;
    ctx.fillStyle = L.haze2 || 'rgba(245,236,216,0.10)'; ctx.fillRect(0, 0, VW, VH);
  }
  ctx.save();
  ctx.translate(-Math.round(cam.x * 10) / 10, -Math.round(cam.y * 10) / 10);
  if (S.scene) {
    // The scene: zoom gently (1 to 1.12, easing out) about the friend's chest.
    const u = Math.min(1, S.scene.t / 1.2), z = 1 + 0.12 * (1 - (1 - u) ** 3);
    const px = S.f.x, py = S.f.y - S.f.h * 0.55;
    ctx.translate(px, py); ctx.scale(z, z); ctx.translate(-px, -py);
  }
  const vis = { l: cam.x - 300, r: cam.x + VW + 300 };
  // Background scenery.
  for (const s of area.scenery || []) if (s.x > vis.l - 600 && s.x < vis.r + 600) drawScenery(ctx, S, s, true);
  // Water.
  for (const w of S.W.water) if (w[1] > vis.l && w[0] < vis.r) drawWater(ctx, S, w);
  // Pits between ground runs (not water): a dark shaft of earth.
  const gr = S.W.solids.filter((g) => g.ground).sort((a, b) => a.x - b.x);
  for (let i = 0; i < gr.length - 1; i++) {
    const a = gr[i], b = gr[i + 1], x1 = a.x + a.w, x2 = b.x;
    if (x2 < vis.l || x1 > vis.r) continue;
    if (x2 <= x1 + 4) {
      // Two runs meeting at different heights: earth behind the seam, so no sky shows between their painted edges.
      if (Math.abs(a.y - b.y) > 2) { const im = img(`bg/${S.area.look.ground}.png`); ctx.fillStyle = im ? groundFill(im, S.area.look.ground) : '#5a3d28'; ctx.fillRect(x1 - 40, Math.max(a.y, b.y) + 6, 80, 900); }
      continue;
    }
    if (S.W.water.some((w) => w[0] < x2 && w[1] > x1)) continue;
    // From the lower side's top: above that the pit is open air (from the higher side it drew a dark block over the lower ground).
    const top = Math.max(a.y, b.y) + 20;
    const g = ctx.createLinearGradient(0, top, 0, top + 260);
    g.addColorStop(0, '#3b281b'); g.addColorStop(1, '#1d130c');
    ctx.fillStyle = g; ctx.fillRect(x1 - 6, top, x2 - x1 + 12, 900);
    const pw = img('bg/pit-wall.png');
    if (pw) {
      // Earth walls down each side of the pit, clipped to it, so a pit is soil, not a hole in the picture.
      ctx.save(); ctx.beginPath(); ctx.rect(x1 - 6, top - 20, x2 - x1 + 12, 900); ctx.clip();
      const k = 0.5, w = pw.width * k, h = pw.height * k;
      // The art's soil edge is 150 px in (at half size): put it 22 px into the pit from each side.
      for (let y = a.y - 4; y < a.y + 700; y += h - 2) ctx.drawImage(pw, x1 + 22 - 150, y, w, h);
      ctx.save(); ctx.translate(x2 + 128, 0); ctx.scale(-1, 1);
      for (let y = b.y - 4; y < b.y + 700; y += h - 2) ctx.drawImage(pw, 0, y, w, h);
      ctx.restore();
      const sh = ctx.createLinearGradient(0, top, 0, top + 300);
      sh.addColorStop(0, 'rgba(20,12,6,0.15)'); sh.addColorStop(1, 'rgba(20,12,6,0.8)');
      ctx.fillStyle = sh; ctx.fillRect(x1 - 6, top - 20, x2 - x1 + 12, 900);
      ctx.restore();
    }
  }
  // Ground.
  for (const s of S.W.solids) if (s.ground && s.x + s.w > vis.l && s.x < vis.r) drawGround(ctx, S, s);
  // Footprints.
  for (const fp of S.prints) { ctx.fillStyle = `rgba(120,130,150,${0.35 * (1 - fp.t / 5)})`; ctx.beginPath(); ctx.ellipse(fp.x, fp.y + 2, fp.w, 2.2, 0, 0, Math.PI * 2); ctx.fill(); }
  // Thistles, gust streams.
  for (const t of S.W.thistle) if (t[1] > vis.l && t[0] < vis.r) drawThistles(ctx, S, t);
  for (const s of area.scenery || []) if (s.x > vis.l - 300 && s.x < vis.r + 300) drawScenery(ctx, S, s, false);
  // Solids and platforms.
  for (const s of S.W.solids) if (!s.ground && !s.drift && s.x + s.w > vis.l && s.x < vis.r) drawSolid(ctx, S, s);
  for (const p of S.W.plats) if (!p.heff && p.x + p.w > vis.l && p.x < vis.r) drawPlat(ctx, S, p);
  for (const d of S.W.drifts) if (d.x + d.w > vis.l && d.x < vis.r) drawDrift(ctx, S, d);
  // Signpost or pole at the end.
  drawEndMarker(ctx, S);
  // Items.
  const ip = sprite(ITEM_PROP[S.friendId], PROP_DIR);
  for (const it of S.W.items) {
    if (it.got || it.x < vis.l || it.x > vis.r) continue;
    const bob = Math.sin(S.W.t * 2.4 + it.i) * 4;
    shadow(ctx, it.x, groundBelow(S, it.x, it.y), 16, 0.18);
    drawSprite(ctx, ip, 'still', 0, it.x, it.y + bob, { scale: 0.115 * PPM / ip.meta.heightPx * 1.25 });
  }
  // Creatures.
  for (const c of S.W.creatures) if (c.x > vis.l - 200 && c.x < vis.r + 200) drawCreature(ctx, S, c);
  // Kanga and Roo: the basket, Kanga waiting, Roo mid-hop.
  if (S.k?.id === 'kanga') drawKangaExtras(ctx, S);
  // The friend.
  drawFriend(ctx, S);
  for (const t of S.W.thistle) if (t[1] > vis.l && t[0] < vis.r) drawThistles(ctx, S, t, true);
  drawParts(ctx, S);
  // Gust streams in front.
  for (const g of S.W.gusts) if (g.x2 > vis.l && g.x1 < vis.r) drawGust(ctx, S, g);
  ctx.restore();
  drawWeather(ctx, S, false);
  drawLens(ctx, gradeFor(L.grade), game.t);
}

function groundBelow(S, x, y) {
  let best = 100000;
  for (const s of S.W.solids) if (x >= s.x && x <= s.x + s.w && s.y >= y - 2 && s.y < best) best = s.y;
  for (const p of S.W.plats) if (x >= p.x && x <= p.x + p.w && p.y >= y - 2 && p.y < best) best = p.y;
  return best;
}
function shadow(ctx, x, y, rx, a = 0.22) {
  if (y > 5000) return;
  ctx.fillStyle = `rgba(40,28,18,${a})`;
  ctx.beginPath(); ctx.ellipse(x, y + 1, rx, rx * 0.28, 0, 0, Math.PI * 2); ctx.fill();
}

const groundCols = {};
function groundFill(im, key) {
  if (groundCols[key]) return groundCols[key];
  try {
    const c = document.createElement('canvas'); c.width = 8; c.height = 8;
    const x = c.getContext('2d'); x.drawImage(im, 0, im.height - 40, im.width, 40, 0, 0, 8, 8);
    const d = x.getImageData(0, 0, 8, 8).data; let r = 0, g = 0, b = 0;
    for (let i = 0; i < d.length; i += 4) { r += d[i]; g += d[i + 1]; b += d[i + 2]; }
    const n = d.length / 4; groundCols[key] = `rgb(${r / n | 0},${g / n | 0},${b / n | 0})`;
  } catch { groundCols[key] = '#5a3e2a'; }
  return groundCols[key];
}
// Does a mid layer's art stop short of its bottom edge (trees standing on nothing)? Checked once per picture.
const midGroundCache = new WeakMap();
function midNeedsGround(mid) {
  if (midGroundCache.has(mid)) return midGroundCache.get(mid);
  let need = false;
  try {
    const c = document.createElement('canvas'); c.width = 256; c.height = 8;
    const g = c.getContext('2d'); g.drawImage(mid, 0, mid.height - 8, mid.width, 8, 0, 0, 256, 8);
    const d = g.getImageData(0, 4, 256, 1).data; let n = 0;
    for (let i = 3; i < d.length; i += 4) if (d[i] > 128) n++;
    need = n / 256 < 0.6;
  } catch (e) { need = false; }
  midGroundCache.set(mid, need);
  return need;
}
// The far ground: the area's ground strip, small and hazed, its far edge on the given line.
function drawFarGround(ctx, S, x0, line) {
  // Scrolls with the trees above it (x0 is the mid layer's own unwrapped offset), so trunks stay put on it.
  const im = img(`bg/${S.area.look.ground}.png`);
  if (!im) return;
  const k = 0.3, tw = im.width * k, th = im.height * k;
  const y0 = line - 56 * k;
  // Earth under the strip starts behind it, so no seam shows where the strip ends.
  ctx.fillStyle = groundFill(im, S.area.look.ground); ctx.fillRect(0, y0 + th * 0.6, VW, VH);
  let x = x0 % tw; if (x > 0) x -= tw;
  for (; x < VW; x += tw - 0.5) ctx.drawImage(im, x, y0, tw, th);
  // Haze that fades in from the far edge, so it never draws a straight line across the backdrop.
  const g = ctx.createLinearGradient(0, y0, 0, y0 + th * 0.7);
  g.addColorStop(0, 'rgba(245,238,226,0)'); g.addColorStop(1, 'rgba(245,238,226,0.36)');
  ctx.fillStyle = g; ctx.fillRect(0, y0, VW, VH - y0);
}
const GROUND_LINE_ROW = 82; // in the ground strip art's own pixels
function drawGround(ctx, S, s) {
  const L = S.area.look;
  const im = img(`bg/${L.ground}.png`);
  const capR = img(`bg/endcap-${S.area.id}.png`), capL = img(`bg/endcap-${S.area.id}-left.png`);
  if (!im) { ctx.fillStyle = '#6b4a30'; ctx.fillRect(s.x, s.y, s.w, 600); return; }
  // The strip's painted top surface runs from row 56 (its far edge) to about row 108 (its front lip):
  // the walking line sits about halfway across it, so feet stand on the ground, not on its far edge.
  const k = 0.5, tw = im.width * k, th = im.height * k, top = GROUND_LINE_ROW * k;
  const y0 = s.y - top;
  const hasL = s.x > -100, hasR = s.x + s.w < S.area.length + 100;
  const capW = 128 * k;
  const x1 = s.x + (hasL ? capW : 0), x2 = s.x + s.w - (hasR ? capW : 0);
  // Deep fill below the strip.
  ctx.fillStyle = groundFill(im, L.ground);
  ctx.fillRect(s.x + 4, y0 + th - 2, s.w - 8, 900);
  ctx.save(); ctx.beginPath(); ctx.rect(x1, y0 - 40, x2 - x1, th + 60); ctx.clip();
  let tx = Math.floor(x1 / tw) * tw;
  for (; tx < x2; tx += tw - 0.5) ctx.drawImage(im, tx, y0, tw, th);
  ctx.restore();
  if (hasL && capL) { ctx.drawImage(capL, s.x, y0, capW, th); ctx.fillStyle = groundFill(im, L.ground); ctx.fillRect(s.x + 6, y0 + th - 2, capW, 900); }
  if (hasR && capR) { ctx.drawImage(capR, x2, y0, capW, th); }
}
function drawWater(ctx, S, w) {
  // A cold stream in clay: deep blue-grey bands with soft rolled ripples, stepped on twos like the puppets.
  const x0 = w[0] - 10, x1 = w[1] + 10, y0 = w[2], t = Math.floor(S.W.t * 12) / 12;
  const g = ctx.createLinearGradient(0, y0, 0, y0 + 220);
  g.addColorStop(0, '#A9C4D0'); g.addColorStop(0.25, '#7F9FB0'); g.addColorStop(1, '#3E5A6A');
  ctx.fillStyle = g; ctx.fillRect(x0, y0, x1 - x0, 600);
  // Rolled bands of darker and lighter clay, drifting gently.
  for (let b = 0; b < 4; b++) {
    const by = y0 + 22 + b * 34, amp = 4 - b * 0.6, sp = 0.5 + b * 0.15;
    ctx.fillStyle = b % 2 ? 'rgba(40,70,90,0.18)' : 'rgba(225,238,242,0.16)';
    ctx.beginPath(); ctx.moveTo(x0, by + 18);
    for (let x = x0; x <= x1; x += 10) ctx.lineTo(x, by + Math.sin(x * 0.03 + t * sp + b) * amp);
    ctx.lineTo(x1, by + 18); ctx.closePath(); ctx.fill();
  }
  // The surface: a pale rolled lip, with thumb-pressed highlights.
  ctx.fillStyle = '#C9DCE3';
  ctx.beginPath(); ctx.moveTo(x0, y0 + 8);
  for (let x = x0; x <= x1; x += 8) ctx.lineTo(x, y0 + Math.sin(x * 0.05 + t * 1.6) * 2.2);
  ctx.lineTo(x1, y0 + 8); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  for (let x = x0 + 20; x < x1; x += 46) { const off = Math.sin(x * 0.7) * 10; ctx.beginPath(); ctx.ellipse(x + off + Math.sin(t * 0.9 + x) * 4, y0 + 14 + (x % 3) * 9, 10, 2.2, 0, 0, Math.PI * 2); ctx.fill(); }
  // Frosted ice at each bank.
  for (const ex of [w[0], w[1]]) {
    const dir = ex === w[0] ? 1 : -1;
    ctx.fillStyle = 'rgba(240,246,248,0.9)';
    ctx.beginPath(); ctx.moveTo(ex - dir * 6, y0 - 2); ctx.quadraticCurveTo(ex + dir * 26, y0 - 3, ex + dir * 40, y0 + 3); ctx.lineTo(ex - dir * 6, y0 + 7); ctx.closePath(); ctx.fill();
  }
}
function clayRect(ctx, x, y, w, h, top, side, r = 10) {
  ctx.fillStyle = side; roundRect(ctx, x, y, w, h, r); ctx.fill();
  ctx.fillStyle = top; roundRect(ctx, x + 2, y, w - 4, Math.min(h, 14), r); ctx.fill();
  ctx.strokeStyle = 'rgba(40,25,15,0.25)'; ctx.lineWidth = 2; roundRect(ctx, x, y, w, h, r); ctx.stroke();
}
export function roundRect(ctx, x, y, w, h, r) { ctx.beginPath(); rrPath(ctx, x, y, w, h, r); }
function rrPath(ctx, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
// Props drawn as stills, scaled so their walkable top lines up with the collision top.
function drawPropOver(ctx, S, name, x, y, w) {
  const nm = S.area.look.snow && prop(name + '-snowy') ? name + '-snowy' : name;
  const sh = prop(nm);
  if (!sh) return false;
  const m = sh.meta, fit = META['props/' + nm];
  if (!fit) return false;
  // Fit the visible width to the collision width, and the walkable top to y.
  const scale = (w + 8) / (fit.right - fit.left);
  const walk = fit.walk ?? fit.top;
  const footY = y + (m.anchor[1] - walk) * scale;
  const cx = x + w / 2 + (m.anchor[0] - (fit.left + fit.right) / 2) * scale;
  drawSprite(ctx, sh, 'still', 0, cx, footY, { scale });
  return true;
}
function drawSolid(ctx, S, s) {
  if (s.kind === 'nook-wall') return; // drawn with its log
  if (s.kind === 'nook') {
    const sh = sprite(S.area.look.snow ? 'nook-snowy' : 'nook', PROP_DIR) || sprite('nook', PROP_DIR);
    if (sh) {
      // The log's opening faces the basket: flipped when it opens to the left. Bottom on the ground, 200 long.
      drawSprite(ctx, sh, 'still', 0, s.x + s.w / 2, s.gy, { flip: (s.open < 0) !== !!NOOK_OPENS_LEFT });
    } else {
      // Stand-in: a hollow log in code.
      ctx.fillStyle = '#6B4A30'; ctx.beginPath(); rrPath(ctx, s.x, s.y, s.w, s.gy - s.y, 30); ctx.fill();
      ctx.fillStyle = '#2E2219'; ctx.beginPath(); rrPath(ctx, s.x + (s.open > 0 ? 20 : 0), s.y + 30, s.w - 20, s.gy - s.y - 30, 18); ctx.fill();
    }
    return;
  }
  if (s.kind === 'bank') {
    // An earthy bank in the area's own ground texture, with a burrow underneath.
    const im = img(`bg/${S.area.look.ground}.png`);
    const k = 0.5, top = 56 * k;
    const shape = () => {
      ctx.beginPath();
      rrPath(ctx, s.x - 8, s.y - 2, s.w + 16, s.h + 6, 24);
      rrPath(ctx, s.x - 14, s.y + 10, 72, s.h + 75 - 6, 22);
      rrPath(ctx, s.x + s.w - 58, s.y + 10, 72, s.h + 75 - 6, 22);
    };
    // The burrow's dark inside first, then the earth around it.
    const snowBank = S.area.id >= 2;
    const g = ctx.createLinearGradient(0, s.y + s.h, 0, s.y + s.h + 75);
    // Earth under the roots everywhere (a pale blue-grey here read as a hole in the picture); a cooler earth in the snow.
    g.addColorStop(0, snowBank ? '#1a1613' : '#1e140d'); g.addColorStop(0.6, snowBank ? '#2e2823' : '#33231a'); g.addColorStop(1, snowBank ? '#4a4038' : '#4a3424');
    ctx.fillStyle = g; ctx.beginPath(); rrPath(ctx, s.x + 34, s.y + s.h - 10, s.w - 68, 85, 26); ctx.fill();
    // A soft lit floor at the tunnel's foot.
    ctx.fillStyle = snowBank ? 'rgba(200,196,190,0.22)' : 'rgba(150,110,70,0.3)';
    ctx.beginPath(); ctx.ellipse(s.x + s.w / 2, s.y + s.h + 73, s.w / 2 - 50, 6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.save(); shape(); ctx.clip();
    ctx.fillStyle = '#6A4A31'; ctx.fillRect(s.x - 20, s.y - 10, s.w + 40, s.h + 100);
    if (im) { const tw = im.width * k, th = im.height * k; for (let x = Math.floor(s.x / tw) * tw - tw; x < s.x + s.w + 20; x += tw - 0.5) ctx.drawImage(im, x, s.y - top - 4, tw, th); }
    else { ctx.fillStyle = '#6A4A31'; ctx.fillRect(s.x - 20, s.y - 10, s.w + 40, s.h + 100); }
    // A soft shade under the slab, where the burrow's roof is.
    const sg = ctx.createLinearGradient(0, s.y + s.h - 20, 0, s.y + s.h + 4);
    sg.addColorStop(0, 'rgba(30,18,10,0)'); sg.addColorStop(1, 'rgba(30,18,10,0.45)');
    ctx.fillStyle = sg; ctx.fillRect(s.x + 50, s.y + s.h - 20, s.w - 100, 24);
    ctx.restore();
    // A few roots dangling into the burrow.
    ctx.strokeStyle = '#4a3222'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    for (let x = s.x + 90; x < s.x + s.w - 80; x += 70) { ctx.beginPath(); ctx.moveTo(x, s.y + s.h); ctx.quadraticCurveTo(x + 8, s.y + s.h + 14, x + 2, s.y + s.h + 22 + ((x * 7) % 10)); ctx.stroke(); }
    return;
  }
  if (drawPropOver(ctx, S, SOLID_PROP[s.kind] || s.kind, s.x, s.y, s.w)) return;
  if (s.kind === 'stump') clayRect(ctx, s.x, s.y, s.w, s.h + 4, '#C9A878', '#7A5536', 16);
  else clayRect(ctx, s.x, s.y, s.w, s.h, '#9A7350', '#7A5536', 22);
}
function drawPlat(ctx, S, p) {
  if (drawPropOver(ctx, S, SOLID_PROP[p.kind] || p.kind, p.x, p.y, p.w)) return;
  if (p.kind === 'stone') { ctx.fillStyle = '#8E8A82'; ctx.beginPath(); ctx.ellipse(p.x + p.w / 2, p.y + 14, p.w / 2, 22, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#B4AFA4'; ctx.beginPath(); ctx.ellipse(p.x + p.w / 2, p.y + 6, p.w / 2 - 6, 10, 0, 0, Math.PI * 2); ctx.fill(); return; }
  if (p.kind === 'stump') { clayRect(ctx, p.x, p.y, p.w, -p.y + 2, '#C9A878', '#7A5536', 16); return; }
  if (p.kind === 'bridge') { clayRect(ctx, p.x, p.y, p.w, 18, '#A88058', '#7A5536', 6); return; }
  // Branch or log.
  const h = p.kind.startsWith('log') ? 34 : 20;
  clayRect(ctx, p.x, p.y, p.w, h, '#8F6B48', '#6E4E33', h / 2);
  if (S.area.look.snow) { ctx.fillStyle = '#F4F0E8'; roundRect(ctx, p.x + 4, p.y - 6, p.w - 8, 10, 5); ctx.fill(); }
}
function drawDrift(ctx, S, d) {
  const snowy = d.kind ? d.kind !== 'leaves' : S.area.id >= 2 || !!S.area.look.snow;
  const name = snowy ? 'drift' : 'leaf-pile';
  if (drawPropOver(ctx, S, name, d.x, d.y, d.w)) return;
  ctx.fillStyle = snowy ? '#F1EDE5' : '#C27A35';
  ctx.beginPath(); ctx.ellipse(d.x + d.w / 2, d.y + d.h, d.w / 2 + 8, d.h + 6, 0, Math.PI, 0); ctx.fill();
  if (!snowy) {
    for (let i = 0; i < 14; i++) { const a = Math.PI + (i / 13) * Math.PI, rr = 0.6 + ((i * 37) % 10) / 25; ctx.fillStyle = ['#D9A441', '#A65A2A', '#E0B04A'][i % 3]; ctx.beginPath(); ctx.ellipse(d.x + d.w / 2 + Math.cos(a) * d.w / 2 * rr, d.y + d.h + Math.sin(a) * d.h * rr, 9, 5, a, 0, Math.PI * 2); ctx.fill(); }
  }
}
function drawThistles(ctx, S, t, front = false) {
  if (prop('thistle-patch')) {
    // Friends are seen in the patch, not walking past it (Eeyore too, though he isn't slowed). Each row's
    // clay base is sunk below the clip at the ground line.
    const sh = prop('thistle-patch'), gy = S.W.groundTopAt((t[0] + t[1]) / 2, 0);
    ctx.save(); ctx.beginPath(); ctx.rect(t[0] - 60, gy - 200, t[1] - t[0] + 120, 202); ctx.clip();
    // Rows of different heights give the patch depth: a tall row at the back and a middle row behind
    // the friend, and a sparse front row at the feet with gaps, so the walking legs stay in view.
    const sc = sh.meta.height * PPM / sh.meta.heightPx;
    if (front) for (let x = t[0] + 70; x < t[1] - 20; x += 130) drawSprite(ctx, sh, 'still', 0, x, gy + 20, { scale: sc * 1.05 });
    else {
      for (let x = t[0] + 20; x < t[1]; x += 80) drawSprite(ctx, sh, 'still', 0, x, gy + 21, { scale: sc * 1.7 });
      for (let x = t[0] + 55; x < t[1] - 10; x += 95) drawSprite(ctx, sh, 'still', 0, x, gy + 17, { scale: sc * 1.35 });
    }
    ctx.restore();
    return;
  }
  if (front) return;
  for (let x = t[0] + 10; x < t[1]; x += 26) {
    const gy = S.W.groundTopAt(x, 0);
    ctx.strokeStyle = '#5E7A3E'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, gy); ctx.lineTo(x + Math.sin(x) * 4, gy - 22); ctx.stroke();
    ctx.fillStyle = '#8A5A9A'; ctx.beginPath(); ctx.arc(x + Math.sin(x) * 4, gy - 26, 6, 0, Math.PI * 2); ctx.fill();
  }
}
function drawGust(ctx, S, g) {
  const n = 14, t = S.W.t;
  ctx.fillStyle = S.area.id >= 2 ? 'rgba(250,248,242,0.85)' : '#C8792E';
  for (let i = 0; i < n; i++) {
    const span = g.x2 - g.x1;
    const u = ((i * 0.618 + t * 0.55) % 1);
    const x = g.dir < 0 ? g.x2 - u * span : g.x1 + u * span;
    const y = g.y1 + 40 + ((i * 53) % Math.max(40, (Math.min(g.y2, 0) - g.y1 - 60))) + Math.sin(t * 3 + i) * 8;
    ctx.save(); ctx.translate(x, y); ctx.rotate(t * 4 + i);
    ctx.beginPath(); ctx.ellipse(0, 0, 6, 3, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  }
  ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 2;
  for (let i = 0; i < 4; i++) {
    const u = ((i * 0.37 + t * 0.4) % 1), x = g.dir < 0 ? g.x2 - u * (g.x2 - g.x1) : g.x1 + u * (g.x2 - g.x1);
    const y = g.y1 + 70 + i * 40;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x - g.dir * 30, y - 8, x - g.dir * 60, y); ctx.stroke();
  }
}
function drawScenery(ctx, S, s, back) {
  if (!!s.back !== back && s.kind !== 'house') return;
  if (s.kind === 'house') {
    if (!back) return;
    const im = img('bg/house.png'); if (!im) return;
    const h = 520, w = im.width * h / im.height;
    ctx.drawImage(im, s.x - w / 2, s.y - h + 18, w, h);
    // The name over the door, as in the book: Mr Sanders.
    const k = h / im.height;
    ctx.save(); ctx.translate(s.x - w / 2 + 300 * k, s.y - h + 18 + 517 * k); ctx.rotate(-0.025);
    ctx.font = '17px "Patrick Hand"'; ctx.fillStyle = '#3A2E25'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('MR SANDERS', 0, 0); ctx.restore();
    return;
  }
  if (s.kind === 'honey-tree') {
    const sh = prop('honey-tree');
    if (sh) { drawSprite(ctx, sh, 'still', 0, s.x, s.y + 6, {}); return; }
    ctx.fillStyle = '#7A5536'; roundRect(ctx, s.x - 40, s.y - 420, 80, 424, 30); ctx.fill();
    ctx.fillStyle = '#3A2A1C'; ctx.beginPath(); ctx.ellipse(s.x, s.y - 300, 14, 20, 0, 0, Math.PI * 2); ctx.fill();
  }
}
function drawEndMarker(ctx, S) {
  const W = S.W;
  if (S.area.pole) {
    const sh = sprite('pole', PROP_DIR);
    if (sh) {
      const gy = W.groundTopAt(W.pole.x, 0);
      shadow(ctx, W.pole.x, gy, 60, 0.2);
      drawSprite(ctx, sh, 'still', 0, W.pole.x, gy + 6, { scale: 0.65 * PPM / sh.meta.heightPx * 1.5 });
      // Christopher Robin's sign, lettered on the board's face.
      const k = 0.65 * PPM / sh.meta.heightPx * 1.5;
      const bx = W.pole.x + (129.5 - sh.meta.anchor[0]) * k, by = gy + 6 + (144 - sh.meta.anchor[1]) * k;
      ctx.save(); ctx.font = '28px "Patrick Hand"'; ctx.fillStyle = '#3a2414'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('NORTH', bx, by - 15); ctx.fillText('POLE', bx, by + 17); ctx.restore();
    }
    return; // the Pole is this area's signpost
  }
  const name = S.area.look.snow ? 'signpost-snowy' : 'signpost';
  const sh = sprite(name, PROP_DIR);
  if (!sh) return;
  const x = W.end.x + 40, gy = W.groundTopAt(x, 0);
  shadow(ctx, x, gy, 30, 0.2);
  const k = 0.45 * PPM / sh.meta.heightPx * 1.1;
  drawSprite(ctx, sh, 'still', 0, x, gy + 4, { scale: k });
  // Lettered like Christopher Robin's signs: where it points.
  const word = { 1: 'PINES', 2: 'SPINNEY', 3: 'STREAM' }[S.area.id];
  if (word) {
    const bx = x + (84 - sh.meta.anchor[0]) * k, by = gy + 4 + (78 - sh.meta.anchor[1]) * k;
    ctx.save(); ctx.translate(bx, by); ctx.rotate(-0.03);
    ctx.font = '19px "Patrick Hand"'; ctx.fillStyle = '#3a2414'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(word, -3, 1); ctx.restore();
  }
}

const CREATURE_H = { bee: 0.12, woozle: null, heffalump: null };
function drawCreature(ctx, S, c) {
  if (c.type === 'clump') {
    if (c.state === 'gone') return;
    const y = c.state === 'idle' || c.state === 'warn' ? c.y + (c.state === 'warn' ? Math.sin(S.W.t * 40) * 2 : 0) : c.fy;
    const a = c.state === 'melt' ? Math.max(0, c.timer / 1.4) : 1;
    ctx.globalAlpha = a; ctx.fillStyle = '#F4F1EA';
    ctx.beginPath(); ctx.ellipse(c.x, y + 15, 22, 14, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#DCD6CB'; ctx.beginPath(); ctx.ellipse(c.x, y + 22, 18, 6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;
    if (c.state === 'warn' || c.state === 'fall') shadow(ctx, c.x, c.ground ?? groundBelow(S, c.x, c.y + 40), 20, 0.25);
    return;
  }
  const name = c.type === 'sleeper' ? 'heffalump' : c.type;
  const sh = sprite(name);
  if (!sh) return;
  let y = c.y;
  let x = c.x;
  if (c.type === 'sleeper') { y = c.plat.baseY + 142; x = c.x - 51; } // its back is 135-165 px above its feet: the flat platform sits near the lower part
  // A pair of Woozles shares one patrol: the one that started first walks a step further back (higher, smaller,
  // drawn first), so when they meet one passes behind the other instead of through it. Looks only: bumps are unchanged.
  const back = c.type === 'woozle' && S.W.creatures.some((o) => o !== c && o.type === 'woozle' && o.x1 === c.x1 && o.x2 === c.x2 && (o.start || 0) > (c.start || 0));
  if (back) y -= 13;
  if (c.type !== 'bee') shadow(ctx, c.x, c.type === 'sleeper' ? y : y, c.type === 'bee' ? 10 : back ? 54 : 60, 0.2);
  else shadow(ctx, c.x, groundBelow(S, c.x, c.y), 9, 0.12);
  const clip = c.clip in sh.clips ? c.clip : Object.keys(sh.clips)[0];
  const fr = frameAt(sh, clip, c.clipT);
  const scale = back ? (sh.meta.height * PPM / sh.meta.heightPx) * 0.9 : undefined;
  drawSprite(ctx, sh, clip, fr, x, y, { flip: c.face < 0, heightM: CREATURE_H[c.type] || null, ...(scale ? { scale } : {}) });
}

function drawKangaExtras(ctx, S) {
  const K = S.k, W = S.W;
  if (W.basket) {
    const bs = sprite(S.area.look.snow ? 'basket-snowy' : 'basket', PROP_DIR) || sprite('basket', PROP_DIR);
    if (bs) drawSprite(ctx, bs, 'still', 0, W.basket.x - 70, W.basket.y + 2, {});
  }
  const alone = sprite('kanga-alone'), roo = sprite('roo');
  if (K.hop) {
    // Kanga stands (empty pouch) while Roo hops out or home along his arc.
    if (alone) drawSprite(ctx, alone, 'idle', frameAt(alone, 'idle', S.W.t), K.x, K.y, { flip: K.face < 0 });
    const p = hopPos(K.hop), clip = K.hop.kind === 'out' ? 'hop-out' : 'hop-in';
    if (roo) drawSprite(ctx, roo, clip, Math.min((roo.clips[clip]?.frames || 1) - 1, Math.floor(p.u * (roo.clips[clip]?.frames || 1))), p.x, p.y, { flip: K.hop.face < 0 });
    // Roo's own words ("I'm first!") ride with him on the hop home; anything else stays over Kanga.
    if (K.bubble) {
      const roos = K.hop.kind === 'in' && K.hop.why === 'first';
      drawBubble(ctx, roos ? p.x : K.x, roos ? p.y - 84 : K.y - K.h - 34, K.bubble.text, Math.min(1, K.bubble.t * 4));
    }
    return;
  }
  if (K.rooOut && S.f !== K) {
    shadow(ctx, K.x, K.y, K.w * 0.7, 0.25);
    if (alone) drawSprite(ctx, alone, 'wait', frameAt(alone, 'wait', S.W.t), K.x, K.y, { flip: K.face < 0 });
    else { ctx.fillStyle = K.s.colour; ctx.fillRect(K.x - K.w / 2, K.y - K.h, K.w, K.h); }
    if (K.bubble) drawBubble(ctx, K.x, K.y - K.h - 34, K.bubble.text, Math.min(1, K.bubble.t * 4));
  }
}

function drawFriend(ctx, S) {
  const f = S.f;
  if (f.hop) return; // drawn by drawKangaExtras while Roo hops
  if (f.fallState) {
    if (f.fallState.kind === 'poof') return;
  }
  const sh = sprite(f.id);
  const gy = groundBelow(S, f.x, f.y);
  const dh = Math.max(0, gy - f.y);
  if (!f.fallState) shadow(ctx, f.x, gy, f.w * 0.7 * Math.max(0.4, 1 - dh / 400), 0.25 * Math.max(0.3, 1 - dh / 400));
  if (!sh) { ctx.fillStyle = f.s.colour; ctx.fillRect(f.x - f.w / 2, f.y - f.h, f.w, f.h); return; }
  // Squash and stretch.
  const q = S.squash;
  const sx = q > 0 ? 1 + q : q < 0 ? 1 + q * 0.6 : 1, sy = q > 0 ? 1 - q : q < 0 ? 1 - q : 1;
  let x = f.x;
  // Standing on the very end of a log or branch: draw the feet over its end, not beside it.
  const sp = f.grounded && f.support && !f.support.ground ? f.support : null;
  if (sp) x = Math.max(sp.x + 6, Math.min(sp.x + sp.w - 6, x));
  if (f.flinch > 0.5) x += Math.sin(f.t * 60) * 2.5;
  // Blink while the grace lasts (a gentle pulse, not a harsh flicker).
  const alpha = f.grace > 0 && f.flinch <= 0 ? 0.65 + 0.35 * Math.abs(Math.sin(f.t * 10)) : 1;
  // Pooh's balloon.
  if (f.id === 'pooh' && f.floating) {
    const b = sprite('balloon', PROP_DIR);
    if (b) drawSprite(ctx, b, 'still', 0, x + f.face * 6, f.y - f.h * 0.72 + Math.sin(f.t * 3) * 2, { flip: f.face < 0, scale: 0.29 * PPM / b.meta.heightPx * 1.0 });
  }
  if (f.diving) {
    // Under the leaves or snow: a little travelling hump shows where Rabbit is.
    const gy = S.W.groundTopAt(f.x, 0), sn = S.area.id >= 2;
    const wob = Math.floor(S.W.t * 12) % 2;
    ctx.fillStyle = sn ? '#EEE9E0' : '#8A5A34';
    ctx.beginPath(); ctx.ellipse(f.x, gy + 2, 30, 13 + wob, 0, Math.PI, 0); ctx.fill();
    ctx.fillStyle = sn ? '#FFFFFF' : '#C98A3E';
    for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.ellipse(f.x - 18 + i * 12, gy - 6 - ((i + wob) % 2) * 4, 5, 3, i, 0, Math.PI * 2); ctx.fill(); }
    if (Math.random() < 0.25) puff(S, f.x - f.face * 20, gy - 4, sn ? '#F2EEE6' : '#B98C55', 1);
    return;
  }
  if (S.scene && S.scene.t >= 0.5) {
    // A stop-motion cut to the friend's three-quarter scene clip (or their three-quarter idle).
    const ss = sprite(S.friendId + '-scene', 'sprites-3q'), q = sprite(S.friendId, 'sprites-3q');
    const c = SCENE[S.friendId].clip;
    const use = ss && ss.clips[c] ? [ss, c] : q ? [q, q.clips.cheer ? 'cheer' : 'idle'] : null;
    if (use) {
      const [spr, clip] = use;
      drawSprite(ctx, spr, clip, frameAt(spr, clip, S.scene.t - 0.5), x, f.y, { scale: spr.meta.height * PPM / spr.meta.heightPx });
      return;
    }
  }
  drawSprite(ctx, sh, S.clip, S.frame, x, f.y, { flip: f.face < 0, sx, sy, alpha });
  if (f.bubble) drawBubble(ctx, x, f.y - f.h - 34, f.bubble.text, Math.min(1, f.bubble.t * 4));
}

export function drawBubble(ctx, x, y, text, a = 1) {
  ctx.save(); ctx.globalAlpha = a;
  ctx.font = '26px "Patrick Hand"';
  const w = ctx.measureText(text).width + 28, h = 40;
  ctx.fillStyle = 'rgba(58,46,37,0.18)'; roundRect(ctx, x - w / 2 + 3, y - h + 4, w, h, 14); ctx.fill();
  ctx.fillStyle = UI.paper; roundRect(ctx, x - w / 2, y - h, w, h, 14); ctx.fill();
  ctx.beginPath(); ctx.moveTo(x - 8, y - 1); ctx.lineTo(x + 2, y + 12); ctx.lineTo(x + 10, y - 1); ctx.fill();
  ctx.strokeStyle = 'rgba(58,46,37,0.35)'; ctx.lineWidth = 1.5; roundRect(ctx, x - w / 2, y - h, w, h, 14); ctx.stroke();
  ctx.fillStyle = UI.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y - h / 2 + 1);
  ctx.restore();
}

// ---------- HUD ----------
function drawHUD(ctx, S) {
  const W = S.W;
  const got = W.items.filter((i) => i.got).length;
  // Item and count, top left.
  ctx.save();
  const pop = S.hudPop > 0 ? (S.hudPop -= 1 / 60, 1 + S.hudPop * 0.5) : 1;
  ctx.fillStyle = 'rgba(245,236,216,0.88)'; roundRect(ctx, 12, 12, 158, 52, 16); ctx.fill();
  const ip = sprite(ITEM_PROP[S.friendId], PROP_DIR);
  if (ip) drawSprite(ctx, ip, 'still', 0, 44, 56, { scale: 0.115 * PPM / ip.meta.heightPx * 1.0 * pop });
  ctx.fillStyle = UI.ink; ctx.font = '30px "Patrick Hand"'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
  ctx.fillText(`${got} of ${W.items.length}`, 80, 39);
  // Four area dots, top centre.
  const sv = game.save.friends[S.friendId];
  for (let i = 0; i < AREA_COUNT; i++) {
    const x = VW / 2 - 45 + i * 30, y = 30;
    ctx.fillStyle = i === S.areaIndex ? UI.red : i < S.areaIndex ? '#8E7A64' : 'rgba(245,236,216,0.85)';
    ctx.strokeStyle = UI.ink; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(x, y, i === S.areaIndex ? 9 : 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }
  // Pause button, top right.
  const b = S.hudButtons[0];
  ctx.fillStyle = 'rgba(245,236,216,0.88)'; roundRect(ctx, b.x, b.y, b.w, b.h, 16); ctx.fill();
  ctx.fillStyle = UI.ink; roundRect(ctx, b.x + 18, b.y + 16, 7, 24, 3); ctx.fill(); roundRect(ctx, b.x + 31, b.y + 16, 7, 24, 3); ctx.fill();
  ctx.restore();
  // Teaching hint.
  const teach = S.area.teach?.[S.friendId];
  // Roo at the leash comes first (the one-time prompt was used up unseen under the area 1 teaching hint).
  if (S.leashPrompt > 0 && !S.paused && !game.overlay) screens.drawHint(ctx, 'Press {R} to call Roo home', Math.min(1, S.leashPrompt * 2));
  else if (teach && S.teachT > 0 && !S.paused && !game.overlay && !(S.cardT > 0)) screens.drawHint(ctx, teach.text, S.teachT * (S.leashShownT > 0 ? Math.max(0, 1 - S.leashShownT) : 1));
}

function drawAreaCard(ctx, S) {
  const t = S.cardT, a = t > 1.4 ? 1 : Math.min(1, t / 0.5);
  ctx.save(); ctx.globalAlpha = a;
  // A paper strip high on the screen, clear of the friend, in ink like a chapter heading.
  const cy = 150;
  screens.paper(ctx, VW / 2 - 330, cy - 64, 660, 128, 18);
  ctx.fillStyle = UI.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = '54px "IM Fell English"'; ctx.fillText(S.area.name, VW / 2, cy - 14);
  ctx.font = 'italic 26px "IM Fell English"'; ctx.fillStyle = UI.soft; ctx.fillText(`in which ${FRIENDS[S.friendId].name} ${FRIENDS[S.friendId].plural ? (S.area.subPlural || 'set out') : (S.area.sub || 'sets out')}`, VW / 2, cy + 34);
  ctx.restore();
}

// ---------- Finishing an area ----------
function finishArea(S) {
  S.done = true; S.endT = 0;
  const got = S.W.items.filter((i) => i.got).length;
  const sv = game.save.friends[S.friendId];
  sv.best[S.areaIndex] = Math.max(sv.best[S.areaIndex], got);
  const noBump = S.bumps === 0;
  if (noBump) sv.stars[S.areaIndex] = true;
  const last = S.areaIndex === AREA_COUNT - 1;
  if (!S.single) sv.reached = last ? 0 : S.areaIndex + 1;
  if (last && !S.single) sv.present = true; // saved now, not after the pause before the present screen
  persist();
  sfx('tally-flourish', { vol: got === S.W.items.length ? 1 : 0.5 });
  if (got === S.W.items.length) sparkle(S, S.f.x, S.f.y - S.f.h, '#F0D27A', 24);
  if (last && !S.single) {
    S.presentIn = 0.9; S.presentGot = got; // counted in update, so leaving or pausing in the gap cancels it
    return;
  }
  S.tally = () => openOverlay(screens.tallyCard(S, got, S.W.items.length, noBump, last));
  // Areas 1 to 3 end with a little scene: the first time this friend finishes the area, and after that
  // only on a full run (never after "Look again", nor in a "Go to" run).
  const seen = sv.scenesSeen?.[S.areaIndex];
  if (S.areaIndex < 3 && (!seen || (!S.single && !S.lookAgain))) {
    if (sv.scenesSeen) { sv.scenesSeen[S.areaIndex] = true; persist(); }
    S.scene = { t: 0, friend: S.friendId, area: S.areaIndex + 1, held: true, said: 0 };
    return;
  }
  S.tally();
}
function updateScene(S, dt) {
  const sc = S.scene;
  sc.t += dt;
  if (sc.t >= 0.8 && sc.said < 1) { sc.said = 1; sfx('page-swish', { vol: 0.4 }); }
  if (sc.t >= 1.4 && sc.said < 2) { sc.said = 2; const [n, v] = SCENE[S.friendId].sfx; sfx(n, { vol: v }); }
  // Anything held when the scene began is ignored until it's let go; then a fresh press skips (after 0.5 s).
  const anyHeld = Object.values(input.held).some(Boolean) || game.pointer.down;
  if (sc.held && !anyHeld) sc.held = false;
  const press = input.anyPressed || game.pointer.clicked || Object.values(input.pressed).some(Boolean);
  const skip = sc.t > 0.5 && !sc.held && press;
  if (skip) { for (const k in input.pressed) input.pressed[k] = false; input.anyPressed = false; game.pointer.clicked = false; }
  if (skip || sc.t >= sceneLen(SCENE_LINES[S.friendId][S.areaIndex])) endScene(S);
}
export function endScene(S) {
  if (!S.scene) return;
  S.scene = null;
  S.tally();
}
function drawSceneStrip(ctx, S) {
  const sc = S.scene;
  const u = Math.min(1, Math.max(0, (sc.t - 0.8) / 0.25));
  if (u <= 0) return;
  const e = 1 - (1 - u) * (1 - u);
  const w = 800, h = 92, x = (VW - w) / 2;
  const y = VH - 24 - (game.safeBottom || 0) - h + (1 - e) * (h + 30);
  ctx.save();
  ctx.globalAlpha = e;
  screens.paper(ctx, x, y, w, h, 14);
  const line = SCENE_LINES[S.friendId][S.areaIndex];
  const lines = screens.wrap(ctx, line, w - 60, 25).slice(0, 2);
  ctx.fillStyle = UI.ink; ctx.font = '25px "Patrick Hand"'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  lines.forEach((l, k) => ctx.fillText(l, VW / 2, y + h / 2 + (k - (lines.length - 1) / 2) * 30));
  ctx.restore();
}
export const nextArea = (S) => {
  if (S.single) go(screens.selectScreen());
  else go(makePlay(S.friendId, S.areaIndex + 1));
};

// ---------- Pause ----------
function pauseMenu(S, why) {
  const items = [
    ['Resume', () => S.resume()],
    ['Restart this Area', () => { S.paused = false; closeOverlay(); go(makePlay(S.friendId, S.areaIndex, { single: S.single })); }],
    ['Choose a Friend', () => { closeOverlay(); go(screens.selectScreen()); }],
    [() => audio.musicMuted ? 'Music: off' : 'Music: on', () => { setMutes(!audio.musicMuted, audio.sfxMuted); game.save.settings.musicOff = audio.musicMuted; persist(); }],
    [() => audio.sfxMuted ? 'Sound: off' : 'Sound: on', () => { setMutes(audio.musicMuted, !audio.sfxMuted); game.save.settings.soundOff = audio.sfxMuted; persist(); }],
    ['How to Play', () => openOverlay(screens.howToPlay(() => openOverlay(pauseMenu(S)), true))],
  ];
  if (window.gameReport?.shown?.()) items.push(['Report a bug', () => window.gameReport.open()]);
  return screens.menuOverlay('Paused', why || `${FRIENDS[S.friendId].name} ${FRIENDS[S.friendId].plural ? 'are' : 'is'} having a little rest.`, items, () => S.resume());
}
