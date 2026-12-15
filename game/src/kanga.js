// Kanga and Roo: one friend, two bodies. Kanga is the friend `f`; while Roo is out of the pouch he is
// `f.roo`, a body of his own, and he's the one the input moves (the "active" body). Kanga waits where
// she sat, untouched. Pure logic (no DOM, no audio): the solver runs it too.
import { makeFriend, updateFriend } from './friends.js';

export const LEASH = 450;       // how far across Roo may go from Kanga
export const LEASH_UP = 200;    // and how far above her feet
const HOP_OUT = 0.4, HOP_IN = 0.6;

// The body the player is moving.
export const activeBody = (f) => (f.rooOut && !f.hop ? f.roo : f);

function emit(f, type, data) { f.events.push({ type, ...data }); }

// May Roo come out here? Only where a respawn marker could stand: still, plain, wide ground.
export function canHopOut(W, f) {
  if (!f.grounded || f.fallState || f.diving || f.flinch > 0 || f.hop) return false;
  const sup = f.support;
  if (!sup || !sup.ground) return false;
  if (f.onIce || f.inThistle || W.gustAt(f)) return false;
  if (W.nearEdge(f.x, 150)) return false;
  if (f.x > W.end.x - 200) return false;
  if (W.creatures.some((c) => c.active && Math.abs(c.x - f.x) < 300)) return false;
  return true;
}

// Where Roo lands: a step ahead of Kanga if that's the same ground with nothing in the way, else at her feet.
function landingX(W, f) {
  const x = f.x + f.face * 40, sup = f.support;
  if (sup && x - 15 > sup.x && x + 15 < sup.x + sup.w && W.groundTopAt(x, f.y) === f.y) {
    const clear = !W.solids.some((s) => !s.ground && x + 15 > s.x && x - 15 < s.x + s.w && s.y < f.y && s.y + s.h > f.y - 50);
    if (clear) return x;
  }
  return f.x;
}

function startHopOut(W, f) {
  const lx = landingX(W, f);
  f.hop = { kind: 'out', t: 0, dur: HOP_OUT, x0: f.x + f.face * 10, y0: f.y - 72, x1: lx, y1: f.y, peak: 40, face: f.face };
  f.vx = 0;
  emit(f, 'rooOut');
}

function startHopIn(W, f, why = 'called') {
  const r = f.roo;
  const x0 = r ? r.x : f.x, y0 = r ? r.y : f.y;
  f.hop = { kind: 'in', t: 0, dur: HOP_IN, x0, y0, x1: f.x + f.face * 10, y1: f.y - 72, peak: 60, face: r ? (f.x >= x0 ? 1 : -1) : f.face, why };
  emit(f, 'rooIn', { why });
}

// Roo's place along a hop: a little arc.
export function hopPos(h) {
  const u = Math.min(1, h.t / h.dur);
  const x = h.x0 + (h.x1 - h.x0) * u;
  const top = Math.min(h.y0, h.y1) - h.peak;
  // A parabola through (0, y0), (1, y1) with its highest point near `top`.
  const y = (1 - u) * (1 - u) * h.y0 + 2 * u * (1 - u) * (2 * top - (h.y0 + h.y1) / 2) + u * u * h.y1;
  return { x, y, u };
}

export function stepKanga(W, f, inp, DT) {
  // A scripted hop: nobody moves; the world goes on.
  if (f.hop) {
    f.events.length = 0;
    W.update(DT, f.rooOut ? f.roo : f);
    f.t += DT;
    const h = f.hop;
    h.t += DT;
    if (f.roo) { const p = hopPos(h); f.roo.x = p.x; f.roo.y = p.y; }
    if (h.t >= h.dur) {
      f.hop = null;
      if (h.kind === 'out') {
        const r = makeFriend('roo', h.x1, h.y1);
        r.face = h.face; r.lastStillX = h.x1; r.footing = h.y1; r.grace = 0.3;
        W.moveY(r, 0);
        f.roo = r; f.rooOut = true;
        emit(f, 'rooLanded');
      } else {
        f.roo = null; f.rooOut = false;
        emit(f, 'rooHome');
      }
    }
    return;
  }

  if (!f.rooOut) {
    W.update(DT, f);
    updateFriend(f, inp, W, DT);
    if (inp.pouchPressed) {
      if (!f.grounded) emit(f, 'rooSqueak');
      else if (canHopOut(W, f)) startHopOut(W, f);
      else emit(f, 'notHere');
    }
    return;
  }

  // Roo is out: he moves, Kanga waits.
  f.events.length = 0;
  f.t += DT;
  const r = f.roo;
  W.update(DT, r);
  // A fall pops him straight home: never a respawn, nothing lost.
  // (A small tolerance, so float drift can never let the timer run out in updateFriend and respawn him.)
  if (r.fallState && r.fallState.t <= DT + 1e-6) {
    r.fallState = null;
    startHopIn(W, f, 'fell');
    return;
  }
  const oldX = r.x;
  updateFriend(r, inp, W, DT);
  // The leash.
  if (Math.abs(r.x - f.x) > LEASH) {
    r.x = Math.abs(oldX - f.x) <= LEASH ? f.x + Math.sign(r.x - f.x) * LEASH : oldX;
    r.vx = 0;
    emit(f, 'leash');
  }
  if (f.y - r.y > LEASH_UP && r.vy < 0) { r.vy = 0; r.rising = false; emit(f, 'leash'); }
  if (inp.pouchPressed && !r.fallState) { startHopIn(W, f); return; }
  // At the signpost (or the Pole) first: he hops home by himself.
  if (!r.fallState && Math.abs(r.x - W.end.x) < 60) { emit(f, 'rooFirst'); startHopIn(W, f, 'first'); }
}

// Copies for the solver's search: Roo and the hop are objects of their own.
export function snapKanga(o, f) {
  if (f.roo) {
    const r = { ...f.roo, events: [] };
    if (f.roo.bubble) r.bubble = { ...f.roo.bubble };
    if (f.roo.fallState) r.fallState = { ...f.roo.fallState };
    o.roo = r;
  }
  if (f.hop) o.hop = { ...f.hop };
  return o;
}
