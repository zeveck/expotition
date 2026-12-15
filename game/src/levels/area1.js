// Area 1: The Hundred Acre Wood (golden late autumn, morning).
// World units: logical px. Ground top at y = 0; up is negative.
// ground: [x1, x2, top]; solids: boxes; plats: one-way tops.
export default {
  id: 1, name: 'The Hundred Acre Wood', length: 7000, killY: 420,
  look: { bg: 'bg-1', mid: 'mid-1', ground: 'ground-1', grade: 'warm', snow: 0, music: 'wood', amb: 'amb-wood', land: 'leaf' },
  start: { x: 380 },
  end: { x: 6800 },
  ground: [
    [-200, 1900, 0],
    [1980, 3100, 0],
    [3100, 4000, -70],
    [4085, 5400, 0],
    [5480, 7200, 0],
  ],
  solids: [
    { x: 900, y: -50, w: 160, h: 50, kind: 'log-short' },
    // Piglet's bank: a slab with a burrow (75 px high) beneath it.
    { x: 2300, y: -150, w: 500, h: 75, kind: 'bank', burrow: true },
    { x: 3440, y: -120, w: 160, h: 50, kind: 'log-short' },
    { x: 4300, y: -80, w: 110, h: 80, kind: 'stump' },
  ],
  plats: [
    // Pooh's float line: a stump and a branch over the first pit.
    { x: 1150, y: -80, w: 110, kind: 'stump' },
    { x: 1290, y: -165, w: 160, kind: 'branch-short' },
    // A root step up onto Piglet's bank (Piglet walks under it).
    { x: 2170, y: -80, w: 120, kind: 'branch-short' },
    // Tigger's high ledges above the bank.
    { x: 2450, y: -330, w: 160, kind: 'branch-short' },
    { x: 2700, y: -410, w: 160, kind: 'branch-short' },
    // Rabbit's ledge, where his tunnel comes up.
    { x: 3720, y: -270, w: 230, kind: 'log-long' },
    // Eeyore's plodding line: a long branch walk with a leaf gust.
    { x: 4400, y: -165, w: 280, kind: 'branch-long' },
    { x: 4680, y: -165, w: 280, kind: 'branch-long' },
    { x: 4960, y: -165, w: 260, kind: 'branch-long' },
    // Owl's branch line, high in the trees.
    { x: 5820, y: -260, w: 160, kind: 'branch-short' },
    { x: 6030, y: -340, w: 160, kind: 'branch-short' },
    { x: 6240, y: -300, w: 160, kind: 'branch-short' },
  ],
  drifts: [
    { x: 3170, y: -70, w: 200, h: 70, kind: 'leaves', tunnel: { path: [{ x: 3320, y: -30 }, { x: 3600, y: -30 }, { x: 3760, y: -200 }], x: 3780, y: -270 } },
  ],
  gusts: [[4570, 5050, -1, -420, -190]],
  thistle: [[5600, 5800]],
  ice: [],
  water: [],
  creatures: [
    { type: 'bee', x: 3460, y: -256, phase: 0 },
    { type: 'bee', x: 3580, y: -256, phase: 0.5 },
  ],
  respawn: [
    { x: 380, y: 0 }, { x: 800, y: 0 }, { x: 1300, y: 0 }, { x: 1800, y: 0 },
    { x: 2080, y: 0 }, { x: 2900, y: 0 }, { x: 3130, y: -70 }, { x: 3700, y: -70 }, { x: 3900, y: -70 },
    { x: 4200, y: 0 }, { x: 4700, y: 0 }, { x: 5300, y: 0 }, { x: 5580, y: 0 },
    { x: 6000, y: 0 }, { x: 6400, y: 0 }, { x: 6750, y: 0 },
  ],
  // Each friend's five things: [x, y, onTheirRoute]
  items: {
    pooh: [[1560, -205, 1], [1700, -165, 1], [1840, -125, 1], [2600, -195], [5900, -40]],
    piglet: [[2400, -25, 1], [2550, -25, 1], [2700, -25, 1], [1200, -40], [6100, -40]],
    eeyore: [[4850, -205, 1], [5000, -205, 1], [5150, -205, 1], [5650, -30], [5750, -30]],
    owl: [[5900, -305, 1], [6110, -385, 1], [6320, -345, 1], [1000, -40], [3000, -40]],
    rabbit: [[3320, -30, 1], [3600, -30, 1], [3835, -315, 1], [4600, -40], [6500, -40]],
    kanga: [[5850, -25, 1, 1], [2430, -25, 1, 1], [6250, -25, 1, 1], [2550, -195], [4450, -210]],
    tigger: [[2530, -375, 1], [2780, -455, 1], [2950, -260, 1], [1500, -40], [6000, -40]],
  },
  // Kanga and Roo's run only: her basket (where she waits) and Roo's two hollow-log nooks.
  kanga: { burrow: 2200, basket: 6050, nooks: [[5800, 6000, 1], [6100, 6300, -1]] },
  // The current friend's one teaching spot (area 1 only).
  teach: {
    pooh: { x: 1080, text: 'Press {J} again in the air to float on the balloon!' },
    piglet: { x: 2080, text: 'Piglet is Very Small: he fits in the burrow. Press {J} again in the air for a little hop!' },
    eeyore: { x: 4210, text: 'Up on the branch, hop and press {J} again to plant your feet, and keep holding it!' },
    owl: { x: 700, text: 'Press {J} in the air to flap. Keep holding it to glide! Letters are kept up high.' },
    rabbit: { x: 2980, text: 'Run at the leaf pile and press {J} to dive in!' },
    kanga: { x: 700, text: 'Press {R} to let Roo hop out: he fits in small places! Press {R} again to call him home.' },
    tigger: { x: 2050, text: 'Press {J} just before you land to bounce!' },
  },
  scenery: [
    { kind: 'house', x: 170, y: 0 },
    { kind: 'honey-tree', x: 3500, y: -70, back: true },
    { kind: 'signpost', x: 6800, y: 0 },
  ],
};
