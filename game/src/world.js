// One area of the Forest in play: collision, surfaces, creatures, items and
// respawning. Pure logic (no DOM, no audio): the Node solver runs it too.
import { bump, trySpring, RESPAWN_GRACE } from './friends.js';

const box = (f) => ({ l: f.x - f.w / 2, r: f.x + f.w / 2, t: f.y - f.h, b: f.y });
const overlapX = (b, o) => b.r > o.x && b.l < o.x + o.w;

export function makeWorld(area, friendId, opts = {}) {
  const W = {
    area, friendId, t: 0,
    solids: [], plats: [], drifts: [], water: area.water || [], gusts: [],
    ice: area.ice || [], thistle: area.thistle || [],
    items: (area.items[friendId] || []).map((p, i) => ({ x: p[0], y: p[1], i, got: false, route: !!p[2], roo: !!p[3] })),
    respawns: (area.respawn || []).slice().sort((a, b) => a.x - b.x),
    creatures: [], events: [], killY: area.killY ?? 700,
    end: area.end, pole: area.pole, length: area.length,
    banks: [], edges: [],
  };
  for (const g of area.ground) W.solids.push({ x: g[0], y: g[2], w: g[1] - g[0], h: 3000, ground: true, kind: g[3] || 'ground' });
  for (const s of area.solids || []) W.solids.push({ ...s });
  // Kanga and Roo's run only: Roo's nooks, hollow logs 200 long and 90 tall with a 60 px space inside,
  // open at one end (open: 1 opens to the right). Kanga (110 tall) can't get in; Roo (50) can.
  W.nooks = [];
  if (friendId === 'kanga' && area.kanga) {
    for (const [x1, x2, open] of area.kanga.nooks) {
      const gy = topAt(W, (x1 + x2) / 2, 0);
      const roof = { x: x1, y: gy - 90, w: x2 - x1, h: 30, kind: 'nook', open, gy };
      const wall = { x: open > 0 ? x1 : x2 - 20, y: gy - 60, w: 20, h: 60, kind: 'nook-wall' };
      W.solids.push(roof, wall); W.nooks.push(roof);
    }
    W.basket = { x: area.kanga.basket, y: topAt(W, area.kanga.basket, 0) };
    // No respawn inside a hollow log: markers under a nook give way to the basket (wide, still ground).
    W.respawns = W.respawns.filter((m) => !W.nooks.some((n) => m.x > n.x - 30 && m.x < n.x + n.w + 30));
    W.respawns.push({ x: W.basket.x, y: W.basket.y });
    // Piglet's burrow: Kanga lets Roo out just before its bank, and he fetches the sandwich under it.
    // (Kanga is too tall for the burrow, so no respawn for her under a burrow bank either.)
    if (area.kanga.burrow != null) {
      // The nearest burrow bank ahead of the spot (each area has one; fail loudly if a level loses it).
      const bank = W.solids.filter((s) => s.burrow && s.x > area.kanga.burrow).sort((p, q) => p.x - q.x)[0];
      if (!bank) throw new Error(`kanga.burrow ${area.kanga.burrow}: no burrow bank after it`);
      W.burrowSpot = { x: area.kanga.burrow, y: topAt(W, area.kanga.burrow, 0), bank };
      W.respawns = W.respawns.filter((m) => !W.solids.some((s) => s.burrow && m.x > s.x - 20 && m.x < s.x + s.w + 20 && (m.y ?? 0) >= s.y + s.h));
      W.respawns.push({ x: W.burrowSpot.x, y: W.burrowSpot.y });
    }
    W.respawns.sort((p, q) => p.x - q.x);
  }
  for (const p of area.plats || []) {
    const q = { ...p, baseY: p.y };
    if (q.kind === 'stone') q.stone = true;
    if (q.kind === 'bridge') q.bridge = true;
    if (q.w < 200) q.narrow = true;
    W.plats.push(q);
  }
  for (const d of area.drifts || []) {
    const s = { x: d.x, y: d.y - d.h, w: d.w, h: d.h, drift: true, kind: d.kind || null, tunnel: d.tunnel || null };
    W.solids.push(s); W.drifts.push(s);
  }
  for (const g of area.gusts || []) W.gusts.push({ x1: g[0], x2: g[1], dir: g[2] ?? -1, y1: g[3] ?? -2000, y2: g[4] ?? 2000 });
  // Edges with water or a pit beyond them, and the banks before them (no Tigger bounce there).
  computeEdges(W);
  for (const c of area.creatures || []) W.creatures.push(makeCreature(c, W));

  W.surfaceAt = (f) => {
    const s = { ice: false, thistle: false };
    if (!f.support || !f.support.ground) return s;
    for (const r of W.ice) if (f.x > r[0] && f.x < r[1]) s.ice = true;
    for (const r of W.thistle) if (f.x > r[0] && f.x < r[1]) s.thistle = true;
    return s;
  };
  W.creatureNear = (x, y, d) => W.creatures.some((c) => c.active && Math.abs(c.x - x) < d && Math.abs((c.y ?? y) - y) < d);
  W.gustAt = (f) => W.gusts.find((g) => f.x + f.w / 2 > g.x1 && f.x - f.w / 2 < g.x2 && f.y > g.y1 && f.y - f.h < g.y2) || null;
  W.isBank = (x) => W.banks.some((b) => x > b[0] && x < b[1]);
  W.driftAhead = (f, dir) => {
    const b = box(f);
    return W.drifts.find((d) => Math.abs(d.y + d.h - f.y) < 6 &&
      (dir > 0 ? Math.abs(d.x - b.r) < 6 : Math.abs(d.x + d.w - b.l) < 6)) || null;
  };
  W.groundTopAt = (x, near) => topAt(W, x, near);
  W.nearEdge = (x, d) => {
    for (const e of W.edges) if (Math.abs(x - e.x) < d) return true;
    return false;
  };

  W.moveX = (f, dx) => {
    if (!dx) return;
    f.x += dx;
    const b = box(f);
    for (const s of W.solids) {
      if (b.r <= s.x || b.l >= s.x + s.w || b.b <= s.y + 0.5 || b.t >= s.y + s.h) continue;
      if (dx > 0) f.x = s.x - f.w / 2; else f.x = s.x + s.w + f.w / 2;
      f.vx = 0;
      b.l = f.x - f.w / 2; b.r = f.x + f.w / 2;
    }
    if (f.x < f.w / 2) f.x = f.w / 2;
    if (f.x > W.length - f.w / 2) f.x = W.length - f.w / 2;
    if (f.grounded) checkSupport(W, f);
  };

  W.moveY = (f, dy) => {
    const prevB = f.y;
    f.y += dy;
    const b = box(f);
    if (dy > 0) {
      let best = null;
      for (const s of W.solids) {
        if (b.r <= s.x || b.l >= s.x + s.w) continue;
        if (prevB <= s.y + 0.5 && f.y >= s.y) if (!best || s.y < best.y) best = s;
      }
      for (const p of W.plats) {
        if (prevB > p.y + 0.5 || f.y < p.y) continue;
        if (overlapX(b, p)) { if (!best || p.y < best.y) best = p; continue; }
        // Landing assist: nudge a near miss onto a stone or narrow ledge.
        if ((p.stone || p.narrow || p.heff) && prevB < p.y - 0.5 && f.y - p.y < 12) {
          if (b.r > p.x - 24 && b.l < p.x + p.w + 24) {
            f.x = b.r <= p.x ? p.x - f.w / 2 + 2 : p.x + p.w + f.w / 2 - 2;
            b.l = f.x - f.w / 2; b.r = f.x + f.w / 2;
            if (!best || p.y < best.y) best = p;
          }
        }
      }
      if (best) { f.y = best.y; f.vy = 0; f.grounded = true; f.support = best; }
      else { f.grounded = false; f.support = null; }
    } else if (dy < 0) {
      for (const s of W.solids) {
        if (b.r <= s.x || b.l >= s.x + s.w) continue;
        const bottom = s.y + s.h;
        if (prevB - f.h >= bottom - 0.5 && b.t < bottom) { f.y = bottom + f.h; f.vy = 0; f.rising = false; }
      }
      f.grounded = false; f.support = null;
    } else if (f.grounded) checkSupport(W, f);
  };

  W.collectAt = (f) => {
    const b = box(f);
    for (const it of W.items) {
      if (it.got) continue;
      if (it.x > b.l - 18 && it.x < b.r + 18 && it.y > b.t - 18 && it.y < b.b + 18) {
        it.got = true;
        W.events.push({ type: 'pickup', x: it.x, y: it.y, n: W.items.filter((q) => q.got).length });
      }
    }
  };

  W.afterMove = (f, dt) => {
    // Remember the last still, solid ground for respawning.
    if (f.grounded && f.support && f.support.ground) f.lastStillX = f.x;
    W.collectAt(f);
    // Falls: into water or out of the bottom of the world.
    if (!f.fallState) {
      for (const w of W.water) {
        if (f.x > w[0] && f.x < w[1] && f.y > w[2] + 26) { f.fallState = { kind: 'splash', t: 0.6, x: f.x, y: w[2] }; W.events.push({ type: 'splash', x: f.x, y: w[2] }); break; }
      }
      if (!f.fallState && f.y > W.killY) { f.fallState = { kind: 'poof', t: 0.6, x: f.x, y: f.y }; W.events.push({ type: 'poof', x: f.x, y: W.killY }); }
    }
    // Creatures: a bump, or Tigger's spring.
    if (!f.fallState) {
      const b = box(f);
      for (const c of W.creatures) {
        if (!c.active || !c.hit) continue;
        const h = c.hit;
        if (b.r < h.l || b.l > h.r || b.b < h.t || b.t > h.b) continue;
        if (f.vy > 0 && b.b - h.t < 30 && (c.type === 'woozle' || c.type === 'heffalump') && trySpring(f)) {
          c.onSpring?.(W); W.events.push({ type: 'spring', x: c.x, y: h.t, who: c.type });
          continue;
        }
        if (c.harmless) continue;
        if (bump(f, c.x, W)) { c.onBump?.(W, f); W.events.push({ type: 'bump', x: f.x, y: f.y - f.h, who: c.type }); }
      }
    }
  };

  W.respawn = (f) => {
    const from = f.lastStillX ?? f.x;
    let m = W.respawns[0];
    for (const r of W.respawns) if (r.x <= from + 1) m = r;
    f.x = m.x; f.y = m.y ?? topAt(W, m.x, -200);
    f.vx = 0; f.vy = 0; f.grounded = true; f.fallState = null;
    f.floating = false; f.gliding = false; f.plonking = false; f.planted = false; f.bounceChain = 0;
    checkSupport(W, f);
    f.grace = RESPAWN_GRACE; f.flinch = 0; f.footing = f.y;
    W.events.push({ type: 'respawn', x: f.x, y: f.y });
  };

  // Moving things: bobbing stones, the breathing Heffalump, creatures.
  W.update = (dt, f) => {
    W.t += dt;
    for (const p of W.plats) {
      let ny = p.baseY;
      if (p.bob) ny = p.baseY + Math.round(Math.sin((W.t / p.bob.period + (p.bob.phase || 0)) * Math.PI * 2) * p.bob.amp);
      if (p.heff) ny = p.baseY + (p.heff.offsets[Math.floor(W.t * 3) % p.heff.offsets.length] || 0);
      if (ny !== p.y) {
        const dy = ny - p.y; p.y = ny;
        if (f && f.grounded && f.support === p) f.y += dy;
      }
    }
    for (const c of W.creatures) c.update(dt, W, f);
  };

  // Snapshots for the solver (and "Look again"): everything that changes.
  W.snapshot = () => ({
    t: W.t, got: W.items.map((i) => i.got), py: W.plats.map((p) => p.y),
    cr: W.creatures.map((c) => { const o = {}; for (const k in c) if (typeof c[k] !== 'function' && k !== 'plat') o[k] = c[k] && typeof c[k] === 'object' ? { ...c[k] } : c[k]; return o; }),
  });
  W.restore = (s) => {
    W.t = s.t; s.got.forEach((g, i) => { W.items[i].got = g; }); s.py.forEach((y, i) => { W.plats[i].y = y; });
    s.cr.forEach((o, i) => {
      const c = W.creatures[i];
      for (const k in c) if (typeof c[k] !== 'function' && k !== 'plat' && !(k in o)) delete c[k]; // anything set since (an "oh!" timer) goes too
      for (const k in o) c[k] = o[k] && typeof o[k] === 'object' ? { ...o[k] } : o[k];
    });
    W.events.length = 0;
  };

  W.state = () => ({ t: W.t, got: W.items.filter((i) => i.got).length, of: W.items.length });
  return W;
}

function topAt(W, x, near = -100000) {
  let best = null;
  for (const s of W.solids) if (x >= s.x && x <= s.x + s.w && s.ground) { if (best === null || Math.abs(s.y - near) < Math.abs(best - near)) best = s.y; }
  return best ?? 0;
}

function checkSupport(W, f) {
  const b = box(f);
  let sup = null;
  for (const s of W.solids) if (b.r > s.x && b.l < s.x + s.w && Math.abs(s.y - f.y) < 1.5) { sup = s; break; }
  if (!sup) for (const p of W.plats) if (b.r > p.x && b.l < p.x + p.w && Math.abs(p.y - f.y) < 1.5) { sup = p; break; }
  if (sup) { f.support = sup; f.y = sup.y; }
  else { f.grounded = false; f.support = null; }
}

function computeEdges(W) {
  const g = W.solids.filter((s) => s.ground).sort((a, b) => a.x - b.x);
  for (let i = 0; i < g.length - 1; i++) {
    const a = g[i], b = g[i + 1];
    if (b.x > a.x + a.w + 4) { // a gap: water or a pit beyond these edges
      W.edges.push({ x: a.x + a.w, side: 'right' }, { x: b.x, side: 'left' });
      W.banks.push([a.x + a.w - 240, a.x + a.w + 1], [b.x - 1, b.x + 60]);
    }
  }
}

// ---------- Creatures ----------

function makeCreature(c, W) {
  const k = { ...c, active: true, x: c.x, y: c.y, face: 1, clip: 'walk', clipT: 0, hit: null };
  const setClip = (name) => { if (k.clip !== name) { k.clip = name; k.clipT = 0; } };
  switch (c.type) {
    case 'bee': {
      const per = c.period || 5;
      k.update = (dt) => {
        k.clipT += dt;
        const a = ((W.t / per) + (c.phase || 0)) * Math.PI * 2;
        const nx = c.x + Math.sin(a) * (c.rx ?? 60);
        k.face = nx > k.x ? 1 : -1;
        k.x = nx; k.y = c.y + Math.sin(a * 2) * (c.ry ?? 26);
        k.hit = { l: k.x - 13, r: k.x + 13, t: k.y - 24, b: k.y };
      };
      setClip('fly');
      break;
    }
    case 'woozle': {
      k.dir = 1; k.pause = 0;
      k.update = (dt) => {
        k.clipT += dt;
        if (k.oh > 0) { k.oh -= dt; setClip('oh'); }
        else if (k.pause > 0) { k.pause -= dt; setClip('sniff'); }
        else {
          setClip('walk');
          k.x += k.dir * 45 * dt;
          if (k.x > c.x2) { k.x = c.x2; k.dir = -1; k.pause = 1.5; }
          if (k.x < c.x1) { k.x = c.x1; k.dir = 1; k.pause = 1.5; }
          k.face = k.dir;
        }
        k.hit = { l: k.x - 25, r: k.x + 25, t: k.y - 55, b: k.y };
      };
      k.x = c.x1 + (c.start || 0);
      k.onBump = () => { k.oh = 0.6; k.clipT = 0; W.events.push({ type: 'creatureOh', who: 'woozle', x: k.x, y: k.y }); };
      k.onSpring = k.onBump;
      break;
    }
    case 'heffalump': { // awake: ambles, sits to look at the snow
      k.mode = 'walk'; k.timer = 3; k.dir = c.dir || 1;
      k.update = (dt, W2, f) => {
        k.clipT += dt;
        k.timer -= dt;
        const overl = f && k.hit && f.x + f.w / 2 > k.hit.l && f.x - f.w / 2 < k.hit.r;
        if (k.mode === 'walk') {
          setClip('walk');
          k.x += k.dir * 40 * dt;
          if (k.x > c.x2) { k.x = c.x2; k.dir = -1; }
          if (k.x < c.x1) { k.x = c.x1; k.dir = 1; }
          k.face = k.dir;
          if (k.timer <= 0) { k.mode = 'sit'; k.timer = 3; k.clipT = 0; }
        } else {
          setClip(k.ohT > 0 ? 'oh' : 'sit');
          if (k.ohT > 0) k.ohT -= dt;
          if (k.timer <= 0 && !overl) { k.mode = 'walk'; k.timer = 3; }
        }
        k.harmless = k.mode !== 'walk';
        k.hit = { l: k.x - 85, r: k.x + 85, t: k.y - 200, b: k.y };
      };
      k.onBump = () => { k.mode = 'sit'; k.timer = 3; k.ohT = 0.5; k.clipT = 0; W.events.push({ type: 'creatureOh', who: 'heffalump', x: k.x, y: k.y }); };
      k.onSpring = () => { W.events.push({ type: 'creatureOh', who: 'heffalump', x: k.x, y: k.y }); };
      break;
    }
    case 'sleeper': { // the sleeping Heffalump in the Trap: its back is a platform
      const plat = { x: c.x - c.span / 2, y: c.y, baseY: c.y, w: c.span, heff: { offsets: c.offsets || [0, -2, -4, -5, -3, -1] }, kind: 'heff' };
      W.plats.push(plat);
      k.plat = plat; k.harmless = true; k.hit = null;
      k.update = (dt, W2, f) => {
        k.clipT += dt; setClip('sleep');
        if (f && f.grounded && f.support === plat && !k.mumbled) { k.mumbled = true; W.events.push({ type: 'mumble', x: k.x, y: k.y }); }
        if (f && f.support !== plat) k.mumbled = false;
      };
      break;
    }
    case 'clump': { // snow that slides off a branch as you pass under
      k.state = 'idle'; k.timer = 0; k.fy = c.y;
      k.update = (dt, W2, f) => {
        k.clipT += dt;
        k.hit = null;
        if (k.state === 'idle') {
          k.fy = c.y;
          if (f && Math.abs(f.x - c.x) < 110 && f.y > c.y) { k.state = 'warn'; k.timer = 0.6; W.events.push({ type: 'clumpWarn', x: c.x, y: c.y }); }
        } else if (k.state === 'warn') {
          k.timer -= dt; if (k.timer <= 0) { k.state = 'fall'; k.vy = 0; }
        } else if (k.state === 'fall') {
          k.vy += 1400 * dt; k.fy += k.vy * dt;
          k.hit = { l: c.x - 20, r: c.x + 20, t: k.fy, b: k.fy + 30 };
          if (k.fy + 30 >= c.ground) { k.fy = c.ground - 30; k.state = 'melt'; k.timer = 1.4; W.events.push({ type: 'clumpLand', x: c.x, y: c.ground }); }
        } else if (k.state === 'melt') {
          k.timer -= dt; if (k.timer <= 0) { k.state = 'gone'; k.timer = 5; }
        } else if (k.state === 'gone') {
          k.timer -= dt; if (k.timer <= 0 && (!f || Math.abs(f.x - c.x) > 200)) k.state = 'idle';
        }
      };
      break;
    }
    default:
      k.update = () => {};
  }
  return k;
}
