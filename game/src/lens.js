// The code lens over play: a per-area colour grade, a soft vignette and low
// grain that changes on the stop-motion step (12 fps).
const GRADES = {
  warm: { tint: 'rgba(255,196,120,0.10)', mode: 'soft-light', vig: 0.34 },
  frost: { tint: 'rgba(170,200,235,0.13)', mode: 'soft-light', vig: 0.32 },
  grey: { tint: 'rgba(150,165,190,0.13)', mode: 'soft-light', vig: 0.34 },
  gold: { tint: 'rgba(255,200,130,0.12)', mode: 'soft-light', vig: 0.34 },
  dusk: { tint: 'rgba(90,110,170,0.16)', mode: 'multiply', vig: 0.42 },
  none: { tint: null, vig: 0.28 },
};
export const gradeFor = (name) => GRADES[name] || GRADES.none;

let vignette = null, grainTiles = [], vigFor = '';
function makeVignette(strength) {
  const c = document.createElement('canvas'); c.width = 960; c.height = 540;
  const x = c.getContext('2d');
  const g = x.createRadialGradient(480, 290, 220, 480, 290, 640);
  g.addColorStop(0, 'rgba(30,20,12,0)'); g.addColorStop(1, `rgba(30,20,12,${strength})`);
  x.fillStyle = g; x.fillRect(0, 0, 960, 540);
  return c;
}
function makeGrain() {
  const tiles = [];
  for (let k = 0; k < 4; k++) {
    const c = document.createElement('canvas'); c.width = 256; c.height = 256;
    const x = c.getContext('2d'); const d = x.createImageData(256, 256);
    for (let i = 0; i < d.data.length; i += 4) { const v = Math.random() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; }
    x.putImageData(d, 0, 0); tiles.push(c);
  }
  return tiles;
}

export function drawLens(ctx, grade, t, { grain = 0.015 } = {}) {
  if (grade.tint) {
    ctx.save(); ctx.globalCompositeOperation = grade.mode || 'soft-light';
    ctx.fillStyle = grade.tint; ctx.fillRect(0, 0, 960, 540);
    ctx.restore();
  }
  const key = String(grade.vig);
  if (vigFor !== key) { vignette = makeVignette(grade.vig); vigFor = key; }
  ctx.drawImage(vignette, 0, 0);
  if (grain > 0) {
    if (!grainTiles.length) grainTiles = makeGrain();
    const step = Math.floor(t * 12);
    const tile = grainTiles[step % grainTiles.length];
    ctx.save(); ctx.globalAlpha = grain * 2.2; ctx.globalCompositeOperation = 'overlay';
    const ox = (step * 73) % 256, oy = (step * 151) % 256;
    for (let y = -oy; y < 540; y += 256) for (let x = -ox; x < 960; x += 256) ctx.drawImage(tile, x, y);
    ctx.restore();
  }
}
