// Kanga and Roo's rules, in every area: Kanga alone never reaches Roo's sandwiches; Roo hops out at the
// basket, gets all three, and comes home from anywhere within 0.7 s; the leash; "not here" places; Roo at the
// signpost; Roo's falls pop him home. Usage: node tools/kanga-test.mjs
import { startArea, step, finished } from '../game/src/sim.js';
import { canHopOut, LEASH } from '../game/src/kanga.js';
const I = (o = {}) => ({ left: false, right: false, jump: false, jumpPressed: false, pouchPressed: false, ...o });
const run = (W, f, n, o) => { for (let i = 0; i < n; i++) step(W, f, I(i === 0 ? o : { ...o, jumpPressed: false, pouchPressed: false })); };
const place = (W, f, x) => { f.x = x; f.y = W.groundTopAt(x, 0); f.grounded = true; f.vx = 0; f.vy = 0; W.moveY(f, 0); };
let fails = 0; const check = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
for (let a = 1; a <= 4; a++) {
  const area = (await import(`../game/src/levels/area${a}.js`)).default;
  // 1. Kanga alone can't reach Roo's sandwiches: walk her back and forth over the nooks, jumping.
  { const { W, f } = startArea(area, 'kanga'); const n0 = W.nooks[0], n1 = W.nooks[1];
    place(W, f, W.basket.x);
    for (let k = 0; k < 6; k++) { run(W, f, 120, { left: true, jump: k % 2 === 1, jumpPressed: k % 2 === 1 }); run(W, f, 120, { right: true, jump: k % 2 === 0, jumpPressed: k % 2 === 0 }); }
    check(!W.items.some((i) => i.roo && i.got), `area ${a}: Kanga alone gets none of Roo's sandwiches`); }
  // 2. Roo out at the basket, into each nook to its far end, home from there within 0.7 s.
  { const { W, f } = startArea(area, 'kanga'); place(W, f, W.basket.x);
    run(W, f, 1, { pouchPressed: true }); run(W, f, 30, {});
    check(f.rooOut && f.roo, `area ${a}: Roo hops out at the basket`);
    run(W, f, 150, { left: true }); const inL = f.roo.x; run(W, f, 300, { right: true }); const inR = f.roo.x;
    check(inL < W.nooks[0].x + 60 && inR > W.nooks[1].x + W.nooks[1].w - 60, `area ${a}: Roo reaches both nooks' ends (${Math.round(inL)}, ${Math.round(inR)})`);
    const inNooks = W.items.filter((i) => i.roo && W.nooks.some((n) => i.x > n.x && i.x < n.x + n.w));
    check(inNooks.length === 2 && inNooks.every((i) => i.got), `area ${a}: Roo gets both nook sandwiches`);
    run(W, f, 1, { pouchPressed: true }); let t = 0; while (f.rooOut && t < 60) { run(W, f, 1, {}); t++; }
    check(!f.rooOut && t <= 42, `area ${a}: home from inside a nook in ${(t / 60).toFixed(2)} s`); }
  // 2b. Roo out just before Piglet's burrow, under the bank to its sandwich, and home.
  { const { W, f } = startArea(area, 'kanga'); const B = W.burrowSpot; place(W, f, B.x);
    check(canHopOut(W, f), `area ${a}: Roo may hop out before the burrow (x ${B.x})`);
    run(W, f, 1, { pouchPressed: true }); run(W, f, 30, {});
    const it = W.items.find((i) => i.roo && i.x > B.bank.x && i.x < B.bank.x + B.bank.w);
    let t = 0; while (!it.got && t < 240) { run(W, f, 1, { right: true }); t++; }
    check(it.got, `area ${a}: Roo walks under the bank and gets the burrow sandwich (x ${it.x})`);
    check(f.y === B.y, `area ${a}: Kanga stays put while Roo goes in`);
    run(W, f, 1, { pouchPressed: true }); let u = 0; while (f.rooOut && u < 60) { run(W, f, 1, {}); u++; }
    check(!f.rooOut && u <= 42, `area ${a}: home from the burrow in ${(u / 60).toFixed(2)} s`);
    // Kanga herself walking (not jumping) at the burrow is stopped at the bank's edge, never under it.
    place(W, f, B.x); let under = false; for (let k = 0; k < 120; k++) { run(W, f, 1, { right: true }); if (f.x > B.bank.x + 5 && f.y > B.bank.y) under = true; }
    check(!under && f.x < B.bank.x + 5, `area ${a}: Kanga can't walk into the burrow (stopped at ${Math.round(f.x)})`); }
  // 3. The leash, both ways.
  { const { W, f } = startArea(area, 'kanga'); let x0 = 500; for (; x0 < W.end.x; x0 += 20) { place(W, f, x0); if (canHopOut(W, f) && !W.solids.some((s) => !s.ground && s.x < x0 + 520 && s.x + s.w > x0 && s.y > -120) && W.groundTopAt(x0 + 500, 0) === f.y && !W.nearEdge(x0 + 250, 260)) break; }
    run(W, f, 1, { pouchPressed: true }); run(W, f, 30, {});
    run(W, f, 300, { right: true });
    check(Math.abs(f.roo.x - f.x) <= LEASH + 0.5, `area ${a}: leash holds to the right (${Math.round(f.roo.x - f.x)})`);
    run(W, f, 1, { pouchPressed: true }); run(W, f, 40, {}); check(!f.rooOut, `area ${a}: home from the leash`); }
  // 4. Not here: near an edge, by a creature, near the end, in the air.
  { const { W, f } = startArea(area, 'kanga');
    const e = W.edges[0]; if (e) { place(W, f, e.side === 'right' ? e.x - 60 : e.x + 60); check(!canHopOut(W, f), `area ${a}: not by an edge (x ${Math.round(f.x)})`); }
    const c = W.creatures.find((q) => q.type !== 'sleeper' && q.active); if (c) { const x = c.x + 100; place(W, f, x); if (f.grounded && f.support?.ground) check(!canHopOut(W, f), `area ${a}: not by a ${c.type}`); }
    place(W, f, W.end.x - 100); check(!canHopOut(W, f), `area ${a}: not by the signpost`);
    place(W, f, W.basket.x); run(W, f, 10, { jump: true, jumpPressed: true }); run(W, f, 1, { jump: true, pouchPressed: true }); check(!f.rooOut && !f.hop, `area ${a}: not in the air`); }
  // 5. Roo to the signpost goes home by himself, and only Kanga finishes.
  { const { W, f } = startArea(area, 'kanga'); const x = W.end.x - 300; place(W, f, x);
    const ok = canHopOut(W, f);
    if (ok) { run(W, f, 1, { pouchPressed: true }); run(W, f, 30, {}); let k = 0; while ((f.rooOut || f.hop) && k++ < 400) run(W, f, 1, f.hop ? {} : { right: true });
      check(!f.rooOut && !finished(W, f), `area ${a}: Roo at the signpost hops home; not finished until Kanga gets there`); }
    else console.log(`     area ${a}: (no hop-out spot 300 before the end to test the signpost)`); }
}
// 6. A fall: area 2's dip and area 4's stream, Roo pops home with nothing lost.
for (const a of [2, 4]) {
  const area = (await import(`../game/src/levels/area${a}.js`)).default;
  const { W, f } = startArea(area, 'kanga');
  // find a hop-out spot 160-400 px before an edge with a fall beyond
  let done = false;
  for (const e of W.edges.filter((q) => q.side === 'right' && !W.plats.some((p) => p.bridge && Math.abs(p.x - q.x) < 30))) {
    for (let x = e.x - 160; x > e.x - 420 && !done; x -= 10) { place(W, f, x); if (canHopOut(W, f)) {
      const got0 = W.items.filter((i) => i.got).length;
      run(W, f, 1, { pouchPressed: true }); run(W, f, 30, {}); f.roo.x = e.x - 10; run(W, f, 200, { right: true }); while (f.hop) run(W, f, 1, {});
      check(!f.rooOut && W.items.filter((i) => i.got).length >= got0, `area ${a}: Roo's fall at edge ${e.x} pops him home`); done = true; } }
    if (done) break;
  }
  if (!done) console.log(`     area ${a}: no spot found to test a fall`);
}
console.log(fails ? `${fails} FAILED` : "all passed"); process.exitCode = fails ? 1 : 0;
