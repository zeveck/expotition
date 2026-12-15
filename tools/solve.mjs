// Proves each area can be finished by each friend, with all of their things,
// by searching with the game's own update code. Writes solutions to
// game/src/data/solutions.js for the play-test's replay.
//
//   node tools/solve.mjs [area] [friend] [--plain]   (--plain: main path, no knacks, no items)
import { startArea, step, finished, DT } from '../game/src/sim.js';
import { ORDER } from '../game/src/friends.js';
import { writeFileSync, readFileSync, existsSync } from 'node:fs';

const args = process.argv.slice(2);
const plain = args.includes('--plain');
const pos = args.filter((a) => !a.startsWith('--'));
const areaIds = pos[0] && pos[0] !== 'all' ? [Number(pos[0])] : [1, 2, 3, 4];
const friends = pos[1] && pos[1] !== 'all' ? [pos[1]] : ORDER;
const MACRO = 6; // frames per decision (0.1 s)

const ACTIONS = {
  R: { right: 1 }, RJ: { right: 1, jump: 1, press: 1 }, RT: { right: 1, jump: 1, press: 1, tap: 1 }, RH: { right: 1, jump: 1 },
  L: { left: 1 }, LJ: { left: 1, jump: 1, press: 1 }, LH: { left: 1, jump: 1 },
  N: {}, NJ: { jump: 1, press: 1 }, NH: { jump: 1 },
};
const NAMES = Object.keys(ACTIONS);

function snapF(f) {
  const o = { ...f, events: [] };
  if (f.bubble) o.bubble = { ...f.bubble };
  if (f.diving) o.diving = { ...f.diving };
  if (f.fallState) o.fallState = { ...f.fallState };
  return o;
}

function runMacro(W, f, name, ctx) {
  const a = ACTIONS[name];
  for (let i = 0; i < MACRO; i++) {
    const inp = { left: !!a.left, right: !!a.right, jump: !!a.jump && !(a.tap && i > 0), jumpPressed: !!a.press && i === 0 };
    step(W, f, inp);
    for (const e of W.events) if (e.type === 'bump') ctx.bumps++;
    if (f.fallState) ctx.falls++;
  }
}

function allowed(name, f, W) {
  const a = ACTIONS[name];
  if (!plain || !a.press) return true;
  // Plain: a press only as an ordinary jump from the ground, never into a drift.
  if (!(f.grounded || f.coyote > 0)) return false;
  if (f.id === 'rabbit' && W.driftAhead(f, a.left ? -1 : 1)) return false;
  return true;
}

function key(f, W, got) {
  const near = W.creatures.some((c) => c.active && Math.abs(c.x - f.x) < 500);
  const tb = near ? Math.floor((W.t % 10) / 0.4) : 0;
  return [Math.round(f.x / 6), Math.round(f.y / 6), Math.round(f.vx / 50), Math.round(f.vy / 80), f.grounded ? 1 : 0,
    f.flaps, f.floating ? 1 : 0, f.gliding ? 1 : 0, f.planted ? 1 : 0, f.hop2 ? 1 : 0, f.plonking ? 1 : 0, f.diving ? f.diving.i + 1 : 0, f.fallState ? 1 : 0, f.bounceChain || 0, got, tb].join(',');
}

// A* toward one goal: an item index, or the end.
function search(W, f, goal, budget = 60000) {
  const speed = Math.max(f.s.speed, f.s.airSpeed || 0);
  const target = goal.item != null ? W.items[goal.item] : goal.mark ? goal.mark : { x: W.end.x, y: W.groundTopAt(W.end.x, 0) };
  const reached = (ff) => goal.item != null ? W.items[goal.item].got : goal.mark ? (ff.grounded && !ff.fallState && Math.abs(ff.x - goal.mark.x) < 40 && Math.abs(ff.y - goal.mark.y) < 4) : finished(W, ff);
  const h = (ff) => (Math.abs(target.x - ff.x) + Math.abs(target.y - (ff.y - ff.h / 2)) * 0.6) / speed;
  const open = []; // binary heap of nodes by cost
  const push = (n) => { open.push(n); let i = open.length - 1; while (i > 0) { const p = (i - 1) >> 1; if (open[p].c <= n.c) break; open[i] = open[p]; i = p; } open[i] = n; };
  const pop = () => { const top = open[0], last = open.pop(); if (open.length) { let i = 0; for (;;) { const l = 2 * i + 1, r = l + 1; let m = i; if (l < open.length && open[l].c < (m === i ? last.c : open[m].c)) m = l; if (r < open.length && open[r].c < (m === i ? last.c : open[m].c)) m = r; if (m === i) break; open[i] = open[m]; i = m; } open[i] = last; } return top; };
  const seen = new Set();
  const start = { f: snapF(f), w: W.snapshot(), path: [], g: 0, bumps: 0, falls: 0 };
  start.c = h(f); push(start);
  let n = 0;
  while (open.length && n < budget) {
    const node = pop(); n++;
    for (const name of NAMES) {
      const ff = snapF(node.f); W.restore(node.w);
      if (!allowed(name, ff, W)) continue;
      const ctx = { bumps: 0, falls: 0 };
      runMacro(W, ff, name, ctx);
      const got = W.items.filter((i) => i.got).length;
      const k = key(ff, W, got);
      if (seen.has(k)) continue;
      seen.add(k);
      const g = node.g + MACRO * DT + ctx.bumps * 3 + ctx.falls * 5;
      const child = { f: ff, w: W.snapshot(), path: node.path.concat(name), g, bumps: node.bumps + ctx.bumps, falls: node.falls + ctx.falls };
      if (reached(ff)) return { ...child, expanded: n };
      child.c = g + h(ff) * 1.15;
      push(child);
    }
  }
  return null;
}

function orderItems(W, f) {
  // Visit items left to right (routes are laid out that way), the end last.
  return W.items.map((it, i) => ({ i, x: it.x })).sort((a, b) => a.x - b.x).map((o) => o.i);
}

const results = {};
let ok = true;
for (const id of areaIds) {
  const area = (await import(`../game/src/levels/area${id}.js`)).default;
  for (const fr of friends) {
    const { W, f } = startArea(area, fr);
    // Checkpoints: the respawn markers, then the friend's items, in order of x.
    const marks = W.respawns.filter((m) => m.x > f.x + 20).map((m) => ({ mark: { x: m.x, y: m.y ?? W.groundTopAt(m.x, 0) }, x: m.x }));
    const its = plain ? [] : orderItems(W, f).map((i) => ({ item: i, x: W.items[i].x }));
    const goals = marks.concat(its).sort((a, b) => a.x - b.x);
    goals.push({ end: true });
    let path = [], bumps = 0, falls = 0, failed = null;
    const t0 = Date.now();
    for (const g of goals) {
      if (g.item != null && W.items[g.item].got) continue;
      const r = search(W, f, g);
      if (!r) { failed = g.item != null ? `item ${g.item} (${W.items[g.item].x}, ${W.items[g.item].y})` : g.mark ? `marker ${g.mark.x}` : 'the end'; break; }
      Object.assign(f, snapF(r.f)); W.restore(r.w);
      path = path.concat(r.path); bumps += r.bumps; falls += r.falls;
    }
    const got = W.items.filter((i) => i.got).length;
    const secs = (path.length * MACRO * DT).toFixed(1);
    const line = `area ${id} ${fr.padEnd(7)} ${plain ? 'plain' : 'all'}: ${failed ? 'FAILED at ' + failed : 'ok'}  items ${got}/${W.items.length}  ${secs}s  bumps ${bumps} falls ${falls}  (${((Date.now() - t0) / 1000).toFixed(1)}s search)`;
    console.log(line);
    if (failed) ok = false;
    results[`${id}:${fr}:${plain ? 'plain' : 'all'}`] = { path: path.join(' '), got, secs: Number(secs), bumps, falls, failed };
  }
}

// Merge into each area's saved solutions (one file per area, so areas can be solved in parallel).
for (const id of areaIds) {
  const file = new URL(`../game/src/data/solutions-a${id}.js`, import.meta.url);
  let saved = {};
  if (existsSync(file)) { try { saved = JSON.parse(readFileSync(file, 'utf8').replace(/^export default /, '').replace(/;\s*$/, '')); } catch { saved = {}; } }
  for (const [k, v] of Object.entries(results)) if (!v.failed && k.startsWith(id + ':')) saved[k] = { macro: MACRO, ...v };
  writeFileSync(file, 'export default ' + JSON.stringify(saved, null, 1) + ';\n');
}
process.exit(ok ? 0 : 1);
