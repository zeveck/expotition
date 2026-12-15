// The solver's moves, shared by tools/solve.mjs, tools/verify.mjs and the replay in play.js, so the
// three never drift apart. Each move is held for MACRO frames (0.1 s).
export const MACRO = 6;
export const ACTIONS = {
  R: { right: 1 }, RJ: { right: 1, jump: 1, press: 1 }, RT: { right: 1, jump: 1, press: 1, tap: 1 }, RH: { right: 1, jump: 1 },
  L: { left: 1 }, LJ: { left: 1, jump: 1, press: 1 }, LH: { left: 1, jump: 1 },
  N: {}, NJ: { jump: 1, press: 1 }, NH: { jump: 1 },
  P: { pouch: 1 }, // Kanga and Roo: the pouch button (Roo out, or Roo home)
};
// The input for frame k (0..MACRO-1) of a move.
export function inputFor(name, k) {
  const a = ACTIONS[name] || {};
  return { left: !!a.left, right: !!a.right, jump: !!a.jump && !(a.tap && k > 0), jumpPressed: !!a.press && k === 0, pouchPressed: !!a.pouch && k === 0 };
}
