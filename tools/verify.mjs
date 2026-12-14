// Replays every recorded route from a fresh start, in one continuous run, as the game does,
// and reports items, bumps, falls and whether it finishes. Usage: node tools/verify.mjs [area] [friend]
import { startArea, step, finished } from '../game/src/sim.js';
import { ORDER } from '../game/src/friends.js';
import SOL from '../game/src/data/solutions.js';
const RP = { R: { right: 1 }, RJ: { right: 1, jump: 1, press: 1 }, RT: { right: 1, jump: 1, press: 1, tap: 1 }, RH: { right: 1, jump: 1 },
  L: { left: 1 }, LJ: { left: 1, jump: 1, press: 1 }, LH: { left: 1, jump: 1 }, N: {}, NJ: { jump: 1, press: 1 }, NH: { jump: 1 } };
const [onlyArea, onlyFriend] = process.argv.slice(2);
let bad = 0;
for (let id = 1; id <= 4; id++) {
  if (onlyArea && +onlyArea !== id) continue;
  const area = (await import(`../game/src/levels/area${id}.js`)).default;
  for (const fr of ORDER) {
    if (onlyFriend && onlyFriend !== fr) continue;
    for (const kind of ['plain', 'all']) {
      const sol = SOL[`${id}:${fr}:${kind}`]; if (!sol) { console.log(`area ${id} ${fr} ${kind}: MISSING`); bad++; continue; }
      const { W, f } = startArea(area, fr); let bumps = 0, falls = 0, done = false, at = [];
      for (const s of sol.path.split(' ').filter(Boolean)) {
        const a = RP[s] || {};
        for (let k = 0; k < (sol.macro || 6); k++) {
          step(W, f, { left: !!a.left, right: !!a.right, jump: !!a.jump && !(a.tap && k > 0), jumpPressed: !!a.press && k === 0 });
          for (const e of W.events) if (e.type === 'bump') { bumps++; at.push(Math.round(f.x)); }
          if (f.fallState && !f._fc) { falls++; f._fc = 1; } else if (!f.fallState) f._fc = 0;
          if (finished(W, f)) { done = true; break; }
        }
        if (done) break;
      }
      const got = W.items.filter((i) => i.got).length;
      const ok = done && (kind === 'plain' || got === W.items.length);
      if (!ok || bumps) bad++;
      console.log(`area ${id} ${fr.padEnd(7)} ${kind.padEnd(5)}: ${done ? 'finishes' : 'DOES NOT FINISH'}  items ${got}/${W.items.length}  bumps ${bumps}${at.length ? ' at x ' + at.join(',') : ''}  falls ${falls}`);
    }
  }
}
process.exitCode = bad ? 1 : 0;
