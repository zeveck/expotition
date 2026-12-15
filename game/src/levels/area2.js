// Area 2: The Frosty Pines (frosty afternoon).
// World units: logical px. Ground top at y = 0; up is negative.
// ground: [x1, x2, top]; solids: boxes; plats: one-way tops.
//
// Layout, left to right:
//   380        start; Rabbit's snowdrift (520) tunnels under to a high log (760-990).
//   1140-1680  a pine-root bank: Piglet's burrow beneath it, Tigger's high branches
//              above it (bounce off the bank top), Piglet's hop ledge after it (1900).
//   2250-2787  a dip crossed on two pine branches (75 px gaps).
//   3250-3492  Pooh's pine (two branches) by the Heffalump Trap; his float
//              line carries him out over the Trap.
//   3500-3750  the Heffalump Trap: a Very Deep Pit with a sleeping Heffalump in it.
//   4290-4846  Eeyore's plodding line: a long branch walk in a snow gust.
//   5250-5450  the first ice patch. 5800-5920: bees round the second honey tree.
//   6150-6706  Owl's branch line, high in the pines. 6780: the signpost.
export default {
  id: 2, name: 'The Frosty Pines', length: 6950, killY: 420,
  look: { bg: 'bg-2', mid: 'mid-2', ground: 'ground-2', grade: 'frost', snow: 0, music: 'pines', amb: 'amb-snow', land: 'snow', pitWall: true },
  sub: 'goes very quietly',
  subPlural: 'go very quietly',
  start: { x: 380 },
  end: { x: 6780 },
  ground: [
    [-200, 2250, 0],
    [2787, 3500, 0],   // near edge of the Trap at 3500
    [3750, 7150, 0],   // far edge at 3750; flat for 300+ px beyond
  ],
  solids: [
    // The pine-root bank: a slab with a burrow (75 px high) beneath it.
    { x: 1280, y: -150, w: 400, h: 75, kind: 'bank', burrow: true },
    // The stump up to Eeyore's branch walk.
    { x: 4320, y: -80, w: 112, h: 80, kind: 'stump' },
    { x: 6250, y: -50, w: 160, h: 50, kind: 'log-short' },
  ],
  plats: [
    // A root step up onto the bank (Piglet walks under it).
    { x: 1140, y: -80, w: 140, kind: 'branch-short' },
    // Tigger's high branches above the bank: a bounce off the bank top reaches the first.
    { x: 1320, y: -380, w: 156, kind: 'branch-short' },
    { x: 1500, y: -460, w: 156, kind: 'branch-short' },
    { x: 1700, y: -400, w: 156, kind: 'branch-short' },
    // Piglet's hop ledge: his jump and his little second hop.
    { x: 1900, y: -170, w: 156, kind: 'branch-short' },
    // Two pine branches across the dip.
    { x: 2325, y: 0, w: 156, kind: 'branch-short' },
    { x: 2556, y: 0, w: 156, kind: 'branch-short' },
    // Pooh's pine: two branches by the Trap's edge; he floats out over the Trap from the top one.
    { x: 3250, y: -140, w: 156, kind: 'branch-short' },
    { x: 3336, y: -250, w: 156, kind: 'branch-short' },
    // Eeyore's plodding line: a long branch walk with a snow gust along it.
    // Eeyore hops up from the stump beneath it; the gust starts 150 px in.
    { x: 4290, y: -165, w: 278, kind: 'branch-long' },
    { x: 4568, y: -165, w: 278, kind: 'branch-long' },
    // Owl's branch line, high in the pines.
    { x: 6150, y: -260, w: 156, kind: 'branch-short' },
    { x: 6350, y: -360, w: 156, kind: 'branch-short' },
    { x: 6550, y: -300, w: 156, kind: 'branch-short' },
    // Rabbit's high log, where his tunnel comes up.
    { x: 760, y: -270, w: 230, kind: 'log-long' },
  ],
  drifts: [
    { x: 520, y: 0, w: 180, h: 60, kind: 'snow', tunnel: { path: [{ x: 700, y: 40 }, { x: 1080, y: 40 }, { x: 1110, y: -120 }], x: 960, y: -270 } },
  ],
  // Low edge at -190: walking on the stump or the ground keeps you out of it.
  gusts: [[4450, 4690, -1, -420, -190]],
  thistle: [],
  ice: [[5250, 5450]],
  water: [],
  creatures: [
    // The sleeping Heffalump: its back (a 170 px span) is 40 px below both edges.
    { type: 'sleeper', x: 3625, y: 40, span: 170 },
    { type: 'bee', x: 5800, y: -250, phase: 0 },
    { type: 'bee', x: 5920, y: -250, phase: 0.5 },
  ],
  respawn: [
    { x: 380, y: 0 }, { x: 760, y: 0 }, { x: 1100, y: 0 }, { x: 1480, y: -150 }, { x: 1800, y: 0 },
    { x: 2150, y: 0 }, { x: 2880, y: 0 }, { x: 3200, y: 0 }, { x: 3400, y: 0 },
    { x: 3910, y: 0 }, { x: 4270, y: 0 }, { x: 4670, y: 0 }, { x: 5060, y: 0 }, { x: 5200, y: 0 },
    { x: 5520, y: 0 }, { x: 5660, y: 0 }, { x: 6060, y: 0 }, { x: 6460, y: 0 },
  ],
  // Each friend's five things: [x, y, onTheirRoute]
  items: {
    pooh: [[3750, -345, 1], [3824, -315, 1], [3898, -285, 1], [610, -100], [5600, -40]],
    piglet: [[1350, -25, 1], [1600, -25, 1], [1978, -210, 1], [2403, -40], [4600, -40]],
    eeyore: [[4530, -265, 1], [4600, -265, 1], [4665, -265, 1], [2634, -40], [6000, -40]],
    owl: [[6228, -300, 1], [6428, -400, 1], [6628, -340, 1], [1000, -40], [4000, -40]],
    rabbit: [[760, 40, 1], [1040, 40, 1], [820, -310, 1], [3000, -40], [5700, -40]],
    kanga: [[1740, -25, 1, 1], [1410, -25, 1, 1], [2140, -25, 1, 1], [1480, -195], [4376, -175]],
    tigger: [[1398, -500, 1], [1578, -580, 1], [1778, -510, 1], [4376, -120], [5900, -40]],
  },
  // Kanga and Roo's run only: her basket (where she waits) and Roo's two hollow-log nooks.
  kanga: { burrow: 1150, basket: 1940, nooks: [[1690, 1890, 1], [1990, 2190, -1]] },
  scenery: [
    { kind: 'honey-tree', x: 5860, y: 0, back: true },
    { kind: 'signpost', x: 6780, y: 0 },
  ],
};
