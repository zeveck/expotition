// The six friends: how each moves. Pure logic (no DOM, no audio), so the
// Node solver runs the same code as the game.

export const G = 2200;            // gravity, px/s²
export const MAX_FALL = 900;
export const COYOTE = 0.1;
export const BUFFER = 0.12;
export const BUMP_GRACE = 1.2;
export const RESPAWN_GRACE = 0.5;

const v = (h) => Math.sqrt(2 * G * h);

export const FRIENDS = {
  pooh: {
    name: 'Pooh', speed: 230, jump: 150, w: 44, h: 100, air: 1600,
    item: 'honey', items: 'honey pots', itemOne: 'honey pot',
    knack: 'Floats on his balloon', line: 'Oh, bother!', pip: 'bassoon', rate: 1.0,
    colour: '#6E8FB0', jumpSfx: 'jump-medium',
  },
  piglet: {
    name: 'Piglet', speed: 250, jump: 120, w: 34, h: 62, air: 1700, scamper: 300,
    item: 'haycorn', items: 'haycorns', itemOne: 'haycorn',
    knack: 'A little second hop, and fits in burrows', line: 'Oh d-d-dear!', pip: 'recorder', rate: 1.25,
    colour: '#5E8A5A', jumpSfx: 'jump-light',
  },
  eeyore: {
    name: 'Eeyore', speed: 190, jump: 125, w: 70, h: 105, air: 1400, plod: 120,
    item: 'thistle', items: 'thistles', itemOne: 'thistle',
    knack: 'Plants his feet, and nothing moves him', line: 'Thought so.', pip: 'bassoon', rate: 0.8,
    colour: '#D2A93A', jumpSfx: 'jump-heavy',
  },
  owl: {
    name: 'Owl', speed: 160, airSpeed: 220, jump: 130, w: 44, h: 85, air: 1500,
    item: 'letter', items: 'letters', itemOne: 'letter',
    knack: 'Flaps up into the trees', line: 'Most Unpleasant!', pip: 'clarinet', rate: 0.9,
    colour: '#3F6E73', jumpSfx: 'jump-light',
  },
  rabbit: {
    name: 'Rabbit', speed: 300, jump: 140, w: 44, h: 100, air: 2600,
    item: 'carrot', items: 'carrots', itemOne: 'carrot',
    knack: 'Dives through snowdrifts', line: 'Well, really!', pip: 'clarinet', rate: 1.15,
    colour: '#D07A3A', jumpSfx: 'jump-medium',
  },
  kanga: {
    name: 'Kanga and Roo', plural: true, speed: 220, airSpeed: 270, jump: 150, w: 48, h: 110, air: 1600,
    item: 'sandwich', items: 'sandwiches', itemOne: 'sandwich',
    knack: 'Roo hops out to fit in small places', line: 'Gracious!', pip: 'bassoon', rate: 0.9,
    colour: '#46608A', jumpSfx: 'jump-heavy',
  },
  tigger: {
    name: 'Tigger', speed: 250, jump: 210, w: 44, h: 105, air: 1600,
    item: 'malt', items: 'jars of Extract of Malt', itemOne: 'jar of Extract of Malt',
    knack: 'Bounces higher and higher', line: 'Worraworraworra!', pip: 'recorder', rate: 1.0,
    colour: '#7A5A8E', jumpSfx: 'jump-medium',
  },
};
// Roo, out of Kanga's pouch: a body of his own, never chosen on his own (not in ORDER).
FRIENDS.roo = {
  name: 'Roo', speed: 240, jump: 100, w: 30, h: 50, air: 1800,
  item: 'sandwich', items: 'sandwiches', itemOne: 'sandwich',
  line: 'Oo!', pip: 'recorder', rate: 1.4, colour: '#46608A', jumpSfx: 'jump-light',
};
export const ORDER = ['pooh', 'piglet', 'eeyore', 'owl', 'rabbit', 'kanga', 'tigger'];

// A friend in play. x is the middle of the hitbox, y the feet.
export function makeFriend(id, x, y) {
  const s = FRIENDS[id];
  return {
    id, s, x, y, vx: 0, vy: 0, w: s.w, h: s.h, face: 1,
    grounded: true, support: null, coyote: 0, buffer: 0, jumpHeldSinceJump: false,
    rising: false, airPresses: 0, floating: false, gliding: false, flaps: 0,
    hop2: false, plonking: false, planted: false, diving: null,
    flinch: 0, grace: 0, bubble: null, fallState: null, lastSafe: null,
    tiggerPress: -1, // time since a fresh Jump press while falling (Tigger's bounce)
    springs: 0, bounceChain: 0, events: [], stepDist: 0, inGust: false, onIce: false, inThistle: false,
    t: 0, footing: y, lastAction: 'idle', actionT: 0, bumpsHere: 0,
  };
}

function emit(f, type, data) { f.events.push({ type, ...data }); }

// One fixed update. inp: { left, right, jump (held), jumpPressed (edge) }.
export function updateFriend(f, inp, world, dt) {
  f.t += dt;
  f.events.length = 0;
  const s = f.s;
  if (f.fallState) { // splash or poof, then back to a respawn marker
    f.fallState.t -= dt;
    if (f.fallState.t <= 0) world.respawn(f);
    return;
  }
  if (f.diving) { updateDive(f, world, dt); return; }
  if (f.grace > 0) f.grace -= dt;
  if (f.flinch > 0) f.flinch -= dt;

  const dir = (inp.right ? 1 : 0) - (inp.left ? 1 : 0);
  if (dir) f.face = dir;
  if (inp.jumpPressed) f.buffer = BUFFER; else f.buffer = Math.max(0, f.buffer - dt);

  // Eeyore: planted while Jump is held after a plonk.
  if (f.id === 'eeyore' && f.planted && !inp.jump) { f.planted = false; }

  // Surfaces under the feet.
  const surf = f.grounded ? world.surfaceAt(f) : null;
  f.onIce = !!(surf && surf.ice) && f.id !== 'eeyore';
  f.inThistle = !!(surf && surf.thistle) && f.id !== 'eeyore';

  // Horizontal speed.
  let top = s.speed;
  if (!f.grounded && s.airSpeed) top = s.airSpeed;
  if (f.id === 'piglet' && world.creatureNear(f.x, f.y, 240)) top = s.scamper;
  if (f.inThistle && f.grounded) top *= 0.6;
  if (f.planted) top = s.plod;
  if (f.flinch > 0.7) top *= 0.3;
  let target = dir * top;
  let acc = f.grounded ? 2400 : s.air;
  if (f.grounded && f.onIce) acc = dir ? 2400 * 0.25 : 2400 * 0.15;
  if (f.grounded && !f.onIce && !dir) acc = 3200;
  if (f.vx < target) f.vx = Math.min(target, f.vx + acc * dt);
  else if (f.vx > target) f.vx = Math.max(target, f.vx - acc * dt);

  // Gusts push everyone back except a planted Eeyore.
  const gust = world.gustAt(f);
  f.inGust = !!gust;
  let push = 0;
  if (gust && !(f.id === 'eeyore' && f.planted)) push = gust.dir * 340;

  // Move horizontally.
  const oldX = f.x;
  world.moveX(f, (f.vx + push) * dt);
  if (gust && push) { // never pushed back past the gust's start
    const lim = gust.dir < 0 ? gust.x1 - f.w / 2 - 2 : gust.x2 + f.w / 2 + 2;
    if (gust.dir < 0 && f.x < lim && oldX >= lim) f.x = lim;
    if (gust.dir > 0 && f.x > lim && oldX <= lim) f.x = lim;
  }
  if (f.grounded) f.stepDist += Math.abs(f.x - oldX);

  // Jumping and knacks.
  if (f.grounded) { f.coyote = COYOTE; f.airPresses = 0; f.flaps = 0; f.hop2 = false; }
  else f.coyote = Math.max(0, f.coyote - dt);

  if (f.id === 'rabbit' && inp.jumpPressed && f.grounded && dir) {
    const drift = world.driftAhead(f, dir);
    if (drift) { startDive(f, drift, dir, world); return; }
  }

  let jumped = false;
  if (f.buffer > 0 && (f.grounded || f.coyote > 0) && !f.plonking) {
    doJump(f, s.jump, world);
    jumped = true;
  } else if (inp.jumpPressed && !f.grounded && f.coyote <= 0) {
    airKnack(f, inp, world);
  }
  if (f.id === 'tigger' && !f.grounded) {
    if (inp.jumpPressed && f.vy > 0) f.tiggerPress = 0;
    else if (f.tiggerPress >= 0) f.tiggerPress += dt;
  }

  // Variable height: let go early and the rise is cut (a tap is about 45%).
  if (!inp.jump && f.rising && f.vy < 0) {
    const cut = -v(s.jump * 0.45);
    if (f.vy < cut) f.vy = cut;
    f.rising = false;
  }
  if (f.vy >= 0) f.rising = false;

  // Gravity and the floaty knacks.
  if (!f.grounded) {
    f.vy += G * dt;
    if (f.plonking) f.vy = 900;
    if (f.floating) { if (inp.jump && f.vy > 70) f.vy = 70; if (!inp.jump) { f.floating = false; emit(f, 'balloonAway'); } }
    if (f.gliding) { if (inp.jump && f.vy > 140) f.vy = 140; if (!inp.jump) f.gliding = false; }
    if (f.vy > MAX_FALL && !f.plonking) f.vy = MAX_FALL;
  }

  const wasGrounded = f.grounded;
  const vyBefore = f.vy;
  world.moveY(f, f.vy * dt);

  if (f.grounded && !wasGrounded) land(f, inp, world, vyBefore);
  if (!f.grounded && wasGrounded && !jumped) { f.coyote = COYOTE; }
  if (f.grounded) { f.footing = f.y; f.floating = false; f.gliding = false; f.plonking = false; }

  world.afterMove(f, dt);
}

function doJump(f, h, world, sfx = true) {
  f.vy = -v(h);
  f.grounded = false; f.support = null; f.coyote = 0; f.buffer = 0;
  f.rising = true; f.airPresses = 0; f.flaps = 0; f.hop2 = false;
  f.tiggerPress = -1;
  if (sfx) emit(f, 'jump');
  f.lastAction = 'jump'; f.actionT = f.t;
}

function airKnack(f, inp, world) {
  const s = f.s;
  f.airPresses++;
  switch (f.id) {
    case 'pooh':
      f.floating = true; f.rising = false;
      if (f.vy > 70) f.vy = 70;
      emit(f, 'balloonUp'); f.lastAction = 'float'; f.actionT = f.t;
      break;
    case 'piglet':
      if (!f.hop2) { f.hop2 = true; f.vy = -v(60); f.rising = false; emit(f, 'hop2'); f.lastAction = 'hop2'; f.actionT = f.t; }
      break;
    case 'eeyore':
      if (!f.plonking) { f.plonking = true; f.rising = false; f.vy = 900; emit(f, 'plonk'); f.lastAction = 'plonk'; f.actionT = f.t; }
      break;
    case 'owl':
      if (f.flaps < 4) {
        f.flaps++; f.vy = -v(70); f.rising = false; f.gliding = true;
        emit(f, 'flap'); f.lastAction = 'flap'; f.actionT = f.t;
      }
      break;
    default: break; // Rabbit and Tigger: their knacks live elsewhere
  }
}

function land(f, inp, world, vyBefore) {
  const s = f.s;
  f.lastAction = 'land'; f.actionT = f.t;
  emit(f, 'land', { hard: vyBefore > 700 });
  if (f.id === 'eeyore' && f.plonking) {
    f.plonking = false;
    if (inp.jump) { f.planted = true; emit(f, 'planted'); }
  }
  // Tigger's bounce: a fresh press just before landing, on ordinary ground.
  if (f.id === 'tigger' && f.tiggerPress >= 0 && f.tiggerPress <= BUFFER) {
    const sup = f.support;
    if (!sup || !(sup.stone || sup.bridge || sup.heff || world.isBank(f.x))) {
      // Each bounce in a row goes higher: 1.2, 1.35, then 1.5 times his jump (252, 283, 315 px).
      // Near a bank (the ground before water or a pit) the top step is held back, so a bounce never
      // carries him clear across the bank into the water.
      const cap = world.isBank(f.x + 70) || world.isBank(f.x - 70) ? 2 : 3;
      f.bounceChain = Math.min(f.bounceChain + 1, cap);
      doJump(f, s.jump * (1.05 + 0.15 * f.bounceChain), world, false);
      emit(f, 'bounce', { n: f.bounceChain }); f.lastAction = 'bounce'; f.actionT = f.t;
      f.buffer = 0;
      f.tiggerPress = -1;
      return;
    }
  }
  f.bounceChain = 0; // a landing without a bounce starts the run again
  f.tiggerPress = -1;
}

// Rabbit's dive: through the drift (or along its tunnel), then out the far side.
function startDive(f, drift, dir, world) {
  const path = [];
  const y = f.y;
  if (drift.tunnel) {
    path.push({ x: drift.x + drift.w / 2, y });
    for (const p of drift.tunnel.path || []) path.push(p);
    path.push({ x: drift.tunnel.x, y: drift.tunnel.y });
  } else {
    path.push({ x: dir > 0 ? drift.x + drift.w + f.w / 2 + 4 : drift.x - f.w / 2 - 4, y });
  }
  f.diving = { path, i: 0, dir, drift };
  f.vx = 0; f.vy = 0;
  emit(f, 'dive'); f.lastAction = 'dive'; f.actionT = f.t;
}

function updateDive(f, world, dt) {
  const d = f.diving;
  let step = f.s.speed * dt;
  while (step > 0 && d.i < d.path.length) {
    const p = d.path[d.i];
    const dx = p.x - f.x, dy = p.y - f.y, dist = Math.hypot(dx, dy);
    if (dist <= step) { f.x = p.x; f.y = p.y; step -= dist; d.i++; }
    else { f.x += (dx / dist) * step; f.y += (dy / dist) * step; step = 0; }
  }
  world.collectAt(f);
  if (d.i >= d.path.length) {
    f.diving = null;
    f.grounded = false; f.vy = -v(40); f.vx = d.dir * f.s.speed * 0.6; f.face = d.dir;
    emit(f, 'diveOut');
    f.lastAction = 'jump'; f.actionT = f.t;
  }
}

// A bump: a flinch, never a loss. Returns true if it happened.
export function bump(f, fromX, world) {
  if (f.grace > 0 || f.fallState || f.diving) return false;
  if (f.id === 'eeyore' && f.planted) return false;
  const dir = f.x < fromX ? -1 : 1;
  let dx = dir * 40;
  // Never pushed off the current support.
  if (f.grounded && f.support) {
    const sup = f.support;
    const lo = sup.x + 2, hi = sup.x + sup.w - 2;
    const nx = Math.max(lo, Math.min(hi, f.x + dx));
    dx = nx - f.x;
    if (sup.narrow || sup.stone || sup.heff || world.nearEdge(f.x + dx, 60)) dx = 0;
  } else if (world.nearEdge(f.x + dx, 60)) dx = 0;
  world.moveX(f, dx);
  f.flinch = 0.8; f.grace = BUMP_GRACE; f.vx = 0; f.bounceChain = 0;
  if (f.grounded && dx !== 0) { f.vy = -250; f.grounded = false; f.support = null; }
  f.bubble = { text: f.s.line, t: 1.6 };
  f.bumpsHere++;
  f.floating = false; f.gliding = false;
  emit(f, 'flinch');
  f.lastAction = 'flinch'; f.actionT = f.t;
  return true;
}

// Tigger's spring off a creature (with a fresh press). Returns true if it happened.
export function trySpring(f) {
  if (f.id !== 'tigger' || f.vy <= 0) return false;
  if (!(f.tiggerPress >= 0 && f.tiggerPress <= BUFFER)) return false;
  f.vy = -v(280); f.grounded = false; f.rising = false; f.tiggerPress = -1;
  f.springs++;
  emit(f, 'spring');
  f.lastAction = 'bounce'; f.actionT = f.t;
  return true;
}
