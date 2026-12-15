// The fixed-step play update shared by the game and the Node solver.
import { makeFriend, updateFriend } from './friends.js';
import { makeWorld } from './world.js';
import { stepKanga } from './kanga.js';

export const DT = 1 / 60;

export function startArea(area, friendId) {
  const W = makeWorld(area, friendId);
  const sx = area.start.x;
  const f = makeFriend(friendId, sx, W.groundTopAt(sx, area.start.y ?? 0));
  f.lastStillX = sx;
  W.moveY(f, 0);
  return { W, f };
}

// inp: { left, right, jump, jumpPressed, pouchPressed (Kanga and Roo only) }
export function step(W, f, inp) {
  W.events.length = 0;
  if (f.id === 'kanga') { stepKanga(W, f, inp, DT); return; }
  W.update(DT, f);
  updateFriend(f, inp, W, DT);
}

// Only Kanga finishes, with Roo home.
export const finished = (W, f) => !f.fallState && !f.rooOut && !f.hop && f.x >= W.end.x - 20 && f.grounded;
