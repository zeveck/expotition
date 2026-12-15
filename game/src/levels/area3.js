// Area 3: The Larch Spinney (falling snow, overcast).
// World units: logical px. Ground top at y = 0; up is negative.
// ground: [x1, x2, top]; solids: boxes; plats: one-way tops.
// New here: two pairs of Woozles (each pair under two fallen larch logs, which
// are the way past), snowdrifts, a burrow under larch roots, and snow clumps
// that slide off branches as you pass under.
export default {
  id: 3, name: 'The Larch Spinney', length: 7000, killY: 420,
  look: { bg: 'bg-3', mid: 'mid-3', ground: 'ground-3', grade: 'grey', snow: 1, music: 'spinney', amb: 'amb-snow', land: 'snow' },
  sub: 'meets some Woozles',
  subPlural: 'meet some Woozles',
  start: { x: 380 },
  end: { x: 6800 },
  ground: [
    [-200, 1200, 0],
    [1200, 1560, -80], // an 80 px step up (a larch bank), then the first pit
    [1645, 3060, 0],
    [3130, 3990, -50], // a gap and a step: 70 across, 50 up
    [4075, 4880, 0],
    [4960, 5900, 0],
    [5900, 6450, -70], // a 70 px step up, no gap
    [6535, 7200, 0],
  ],
  solids: [
    // Larch roots with a burrow (75 px) beneath: Piglet's line.
    { x: 2480, y: -150, w: 440, h: 75, kind: 'bank', burrow: true },
    // A stump before Eeyore's branch walk.
    { x: 5090, y: -80, w: 112, h: 80, kind: 'stump' },
  ],
  plats: [
    // Pooh's float line: two branches up from the bank, then a long float over the pit.
    { x: 1340, y: -165, w: 156, kind: 'branch-short' },
    { x: 1500, y: -245, w: 156, kind: 'branch-short' },
    // A root step up onto the larch roots (Piglet walks under it).
    { x: 2350, y: -80, w: 120, kind: 'branch-short' },
    // Woozle pair 1: two fallen logs over their patrol, an 80 px hop between them.
    { x: 3270, y: -120, w: 160, kind: 'log-short' },
    { x: 3510, y: -120, w: 160, kind: 'log-short' },
    // Tigger's high ledges: a spring off a Woozle (or a bounce off a log) reaches them.
    { x: 3460, y: -340, w: 156, kind: 'branch-short' },
    { x: 3650, y: -410, w: 156, kind: 'branch-short' },
    // Rabbit's ledge, where his tunnel comes up.
    { x: 4740, y: -280, w: 296, kind: 'log-long' },
    // Eeyore's plodding line: a long branch walk in a snow gust.
    { x: 5210, y: -165, w: 278, kind: 'branch-long' },
    { x: 5488, y: -165, w: 156, kind: 'branch-short' },
    // Woozle pair 2: two fallen logs over their patrol.
    { x: 5960, y: -140, w: 160, kind: 'log-short' },
    { x: 6200, y: -140, w: 160, kind: 'log-short' },
    // Owl's branch line, high in the larches, gliding down past the last pit.
    { x: 6200, y: -350, w: 156, kind: 'branch-short' },
    { x: 6410, y: -420, w: 156, kind: 'branch-short' },
    { x: 6620, y: -370, w: 156, kind: 'branch-short' },
    // High branches the snow clumps hang from.
    { x: 772, y: -352, w: 156, kind: 'branch-short' },
    { x: 2632, y: -452, w: 156, kind: 'branch-short' },
    { x: 4182, y: -352, w: 156, kind: 'branch-short' },
  ],
  drifts: [
    // A small drift on the way in (Rabbit can dive straight through it).
    { x: 500, y: 0, w: 160, h: 60, kind: 'snow' },
    // Rabbit's drift: a tunnel under the snow, up to the log ledge.
    { x: 4400, y: 0, w: 200, h: 70, kind: 'snow', tunnel: { path: [{ x: 4620, y: 40 }, { x: 4780, y: 40 }, { x: 4860, y: -200 }], x: 4870, y: -280 } },
  ],
  // Gust on the branch level only (bodies above y -180), 300 px from the pit edge.
  gusts: [[5260, 5580, -1, -420, -180]],
  thistle: [],
  ice: [],
  water: [],
  creatures: [
    // Pair 1 (G3, edges at 3130 and 3990): patrol 3340-3540, under the logs.
    { type: 'woozle', x1: 3340, x2: 3540, y: -50, start: 0 },
    { type: 'woozle', x1: 3340, x2: 3540, y: -50, start: 110 },
    // Pair 2 (G6, step at 5900, pit edge at 6450): patrol 6030-6230.
    { type: 'woozle', x1: 6030, x2: 6230, y: -70, start: 40 },
    { type: 'woozle', x1: 6030, x2: 6230, y: -70, start: 160 },
    // Snow clumps (fall after a 0.6 s warning; gone for a while after).
    { type: 'clump', x: 850, y: -330, ground: 0 },
    { type: 'clump', x: 2710, y: -430, ground: -150 },
    { type: 'clump', x: 4260, y: -330, ground: 0 },
  ],
  respawn: [
    { x: 380, y: 0 }, { x: 740, y: 0 }, { x: 1140, y: 0 }, { x: 1480, y: -80 },
    { x: 2270, y: 0 }, { x: 2980, y: 0 },
    { x: 3205, y: -50 }, { x: 3700, y: -50 }, { x: 3910, y: -50 },
    { x: 4150, y: 0 }, { x: 4350, y: 0 }, { x: 4680, y: 0 }, { x: 4800, y: 0 },
    { x: 5040, y: 0 }, { x: 5400, y: 0 }, { x: 5680, y: 0 },
    { x: 5860, y: 0 }, { x: 6370, y: -70 },
    { x: 6620, y: 0 },
  ],
  // Each friend's five things: [x, y, onTheirRoute]
  items: {
    pooh: [[1930, -400, 1], [2030, -360, 1], [2130, -320, 1], [2770, -190], [5480, -40]],
    piglet: [[2570, -25, 1], [2700, -25, 1], [2830, -25, 1], [1420, -120], [6680, -40]],
    eeyore: [[5330, -250, 1], [5450, -250, 1], [5560, -250, 1], [760, -40], [4680, -40]],
    owl: [[6278, -395, 1], [6488, -465, 1], [6698, -415, 1], [1780, -40], [4180, -40]],
    rabbit: [[4620, 40, 1], [4780, 40, 1], [4960, -320, 1], [3250, -90], [6370, -110]],
    kanga: [[1850, -25, 1, 1], [2610, -25, 1, 1], [2250, -25, 1, 1], [1420, -210], [5146, -175]],
    tigger: [[3538, -470, 1], [3640, -540, 1], [3728, -480, 1], [520, -100], [5650, -40]],
  },
  // Kanga and Roo's run only: her basket (where she waits) and Roo's two hollow-log nooks.
  kanga: { burrow: 2380, basket: 2050, nooks: [[1800, 2000, 1], [2100, 2300, -1]] },
  scenery: [
    { kind: 'signpost', x: 6800, y: 0 },
  ],
};
