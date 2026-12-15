// Area 4: The Stream (deep snow, golden late light). Ends at the North Pole.
// World units: logical px. Ground top at y = 0; up is negative.
// ground: [x1, x2, top]; solids: boxes; plats: one-way tops.
//
// Layout, left to right:
//   400-1300   bank A: Piglet's burrow under a root bank, his hop ledge
//              above it, and Pooh's launch branch by the water.
//   1300-1600  the log bridge over the stream; Pooh's float line above it.
//   1600-3150  bank B: Rabbit's drift tunnel up to a log ledge; the awake
//              Heffalump ambling well away from the water; Tigger's high
//              ledges, reached by springing off it.
//   3150-4450  stepping stones: 2 still, an island, 2 bobbing; Owl's branch
//              line high above.
//   4450-5730  bank C: Eeyore's snow gust along a branch walk; a Woozle.
//   5730-6480  stepping stones: 3, the middle one bobbing, between Woozles.
//   6480-      bank D: a Woozle, the signpost and the North Pole.
export default {
  id: 4, name: 'The Stream', length: 7000, killY: 420,
  look: { bg: 'bg-4', mid: 'mid-4', ground: 'ground-4', grade: 'gold', snow: 0.6, music: 'stream', amb: 'amb-stream', land: 'snow' },
  sub: 'reaches the North Pole',
  subPlural: 'reach the North Pole',
  start: { x: 400 },
  end: { x: 6860 },
  pole: { x: 6950 },
  ground: [
    [-200, 1300, 0],
    [1600, 3150, 0],
    [3675, 3925, 0],
    [4450, 5730, 0],
    [6480, 7200, 0],
  ],
  solids: [
    // Piglet's root bank: a slab with a burrow (75 px high) beneath it.
    { x: 550, y: -150, w: 400, h: 75, kind: 'bank', burrow: true },
    // A stump to hop over, and Eeyore's way up to the branch walk.
    { x: 4570, y: -80, w: 112, h: 80, kind: 'stump' },
  ],
  plats: [
    // A root step up onto the bank (Piglet walks under it).
    { x: 430, y: -80, w: 120, kind: 'branch-short' },
    // Piglet's hop ledge, high over the root bank.
    { x: 760, y: -290, w: 156, kind: 'branch-short' },
    // Pooh's launch branch for the float over the bridge.
    { x: 1080, y: -140, w: 156, kind: 'branch-short' },
    // The log bridge.
    { x: 1280, y: 0, w: 340, kind: 'bridge' },
    // Rabbit's ledge, where his tunnel comes up.
    { x: 2200, y: -270, w: 296, kind: 'log-long' },
    // Tigger's high ledges beyond the Heffalump.
    { x: 2770, y: -400, w: 156, kind: 'branch-short' },
    { x: 2990, y: -500, w: 156, kind: 'branch-short' },
    // Stepping stones: two still, the island, two bobbing.
    { x: 3225, y: 0, w: 150, kind: 'stone' },
    { x: 3450, y: 0, w: 150, kind: 'stone' },
    { x: 4000, y: 0, w: 150, kind: 'stone', bob: { amp: 8, period: 3, phase: 0 } },
    { x: 4225, y: 0, w: 150, kind: 'stone', bob: { amp: 8, period: 3, phase: 0.5 } },
    // Owl's branch line, high over the stones.
    { x: 3180, y: -190, w: 156, kind: 'branch-short' },
    { x: 3460, y: -300, w: 156, kind: 'branch-short' },
    { x: 3700, y: -360, w: 156, kind: 'branch-short' },
    // Eeyore's branch walk through the snow gust.
    { x: 4690, y: -165, w: 280, kind: 'branch-long' },
    { x: 4970, y: -165, w: 280, kind: 'branch-long' },
    // The last stones, between the Woozles.
    { x: 5805, y: 0, w: 150, kind: 'stone' },
    { x: 6030, y: 0, w: 150, kind: 'stone', bob: { amp: 8, period: 3, phase: 0.25 } },
    { x: 6255, y: 0, w: 150, kind: 'stone' },
  ],
  drifts: [
    { x: 1880, y: 0, w: 240, h: 60, kind: 'snow', tunnel: { path: [{ x: 2050, y: 40 }, { x: 2170, y: 40 }, { x: 2210, y: -200 }], x: 2235, y: -270 } },
  ],
  gusts: [[4740, 5140, -1, -420, -215]],
  thistle: [],
  ice: [],
  water: [[1300, 1600, 40], [3150, 3675, 40], [3925, 4450, 40], [5730, 6480, 40]],
  creatures: [
    { type: 'heffalump', x: 2610, y: 0, x1: 2610, x2: 2710, dir: 1 },
    { type: 'woozle', x1: 5390, x2: 5550, y: 0, start: 0 },
    { type: 'woozle', x1: 6660, x2: 6760, y: 0, start: 50 },
  ],
  respawn: [
    { x: 400, y: 0 }, { x: 800, y: -150 }, { x: 1200, y: 0 },
    { x: 1690, y: 0 }, { x: 1850, y: 0 }, { x: 2240, y: 0 }, { x: 2460, y: 0 }, { x: 2860, y: 0 }, { x: 3050, y: 0 },
    { x: 3800, y: 0 },
    { x: 4530, y: 0 }, { x: 4960, y: 0 }, { x: 5300, y: 0 }, { x: 5640, y: 0 },
    { x: 6550, y: 0 },
  ],
  // Each friend's five things: [x, y, onTheirRoute]
  items: {
    pooh: [[1460, -340, 1], [1570, -290, 1], [1650, -280, 1], [2250, -40], [5680, -40]],
    piglet: [[620, -25, 1], [720, -25, 1], [840, -360, 1], [2000, -100], [5100, -40]],
    eeyore: [[4800, -260, 1], [4880, -260, 1], [4950, -260, 1], [3000, -40], [6530, -40]],
    owl: [[3260, -240, 1], [3540, -345, 1], [3780, -405, 1], [1000, -40], [4626, -120]],
    rabbit: [[2080, 40, 1], [2150, 40, 1], [2230, -340, 1], [1450, -40], [3850, -40]],
    kanga: [[4750, -25, 1, 1], [680, -25, 1, 1], [5150, -25, 1, 1], [750, -195], [4626, -175]],
    tigger: [[2700, -430, 1], [2850, -445, 1], [3070, -550, 1], [3720, -40], [4500, -40]],
  },
  // Kanga and Roo's run only: her basket (where she waits) and Roo's two hollow-log nooks.
  kanga: { burrow: 420, basket: 4950, nooks: [[4700, 4900, 1], [5000, 5200, -1]] },
  scenery: [],
};
