// Replays every recorded route from a fresh start, in one continuous run, as the game does,
// and reports items, bumps, falls and whether it finishes. Usage: node tools/verify.mjs [area] [friend]
import { startArea, step, finished } from '../game/src/sim.js';
import { ORDER } from '../game/src/friends.js';
import SOL from '../game/src/data/solutions.js';
import { inputFor } from '../game/src/macros.js';
import { activeBody } from '../game/src/kanga.js';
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
        for (let k = 0; k < (sol.macro || 6); k++) {
          step(W, f, inputFor(s, k));
          const A = activeBody(f);
          for (const e of W.events) if (e.type === 'bump') { bumps++; at.push(Math.round(A.x)); }
          if (A.fallState && !A._fc) { falls++; A._fc = 1; } else if (!A.fallState) A._fc = 0;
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
