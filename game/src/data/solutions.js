// All recorded level solutions (written by tools/solve.mjs), for replays.
import a1 from './solutions-a1.js';
const all = { ...a1 };
for (const n of [2, 3, 4]) { try { Object.assign(all, (await import(`./solutions-a${n}.js`)).default); } catch { /* not solved yet */ } }
export default all;
