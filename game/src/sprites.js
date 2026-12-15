// Clay sprites: claygen's strips and their JSON. Each clip is one row of
// frames (or a grid, when repacked: cols/rows in the JSON). Drawn with the
// feet at the anchor, one pixelsPerMeter for the whole cast.
export const PPM = 314;

const sheets = {};   // name -> { meta, clips: { clip: { img, frames, fps, loop, cols } } }
const loading = {};
const BASE = 'assets/';

function loadImage(src) {
  return new Promise((res, rej) => {
    const im = new Image();
    im.decoding = 'async';
    im.onload = () => res(im);
    im.onerror = () => rej(new Error('image ' + src));
    im.src = src;
  });
}

// Load a sprite sheet (all clips, or just the listed ones). Loads of one sheet run one after another,
// and each adds the clips it asks for that aren't in yet, so an early load of a few clips (the loading
// screen's running Pooh) never leaves a later whole-sheet load with only those few.
export function loadSprite(name, dir = 'sprites', clips = null) {
  const key = dir + '/' + name;
  const wanted = (sh) => clips || Object.keys(sh.meta.clips);
  const have = sheets[key];
  if (have && wanted(have).every((c) => have.clips[c] || !have.meta.clips[c])) return Promise.resolve(have);
  const before = loading[key] || Promise.resolve();
  const p = before.catch(() => {}).then(async () => {
    const meta = sheets[key]?.meta || await (await fetch(`${BASE}${dir}/${name}.json`)).json();
    const sh = sheets[key] || { meta, clips: {}, name };
    await Promise.all(wanted(sh).map(async (c) => {
      if (sh.clips[c]) return;
      const m = meta.clips[c];
      if (!m) return;
      const file = m.files.right || m.files['front-right'] || Object.values(m.files)[0];
      const img = await loadImage(`${BASE}${dir}/${file}`);
      sh.clips[c] = { img, frames: m.frames, fps: m.fps, loop: m.loop, cols: m.cols || m.frames };
    }));
    sheets[key] = sh;
    return sh;
  });
  loading[key] = p;
  p.then(() => { if (loading[key] === p) delete loading[key]; }, () => { if (loading[key] === p) delete loading[key]; });
  return p;
}

export function sprite(name, dir = 'sprites') { return sheets[dir + '/' + name] || null; }

export function dropSprite(name, dir = 'sprites') { delete sheets[dir + '/' + name]; }

// Frame for a clip by time: loops wrap; one-shots hold their last frame.
export function frameAt(sh, clip, t) {
  const c = sh?.clips[clip];
  if (!c) return 0;
  const n = Math.floor(t * c.fps);
  return c.loop ? ((n % c.frames) + c.frames) % c.frames : Math.min(n, c.frames - 1);
}

// Draw one frame. heightM: the character's real height; x, y: the feet.
export function drawSprite(ctx, sh, clip, frame, x, y, { flip = false, heightM = null, scale = null, alpha = 1, sx = 1, sy = 1 } = {}) {
  if (!sh) return false;
  const c = sh.clips[clip] || sh.clips.idle || sh.clips.still || Object.values(sh.clips)[0];
  if (!c) return false;
  const m = sh.meta;
  const [fw, fh] = m.frame;
  const [ax, ay] = m.anchor;
  const s = scale ?? ((heightM ?? m.height) * PPM / m.heightPx);
  const col = frame % c.cols, row = Math.floor(frame / c.cols);
  ctx.save();
  if (alpha !== 1) ctx.globalAlpha *= alpha;
  ctx.translate(x, y);
  ctx.scale((flip ? -1 : 1) * s * sx, s * sy);
  ctx.drawImage(c.img, col * fw, row * fh, fw, fh, -ax, -ay, fw, fh);
  ctx.restore();
  return true;
}

// The on-screen size of a sheet (for layout): [width, height] in logical px.
export function spriteSize(sh, heightM = null) {
  const m = sh.meta;
  const s = (heightM ?? m.height) * PPM / m.heightPx;
  return [m.frame[0] * s, m.frame[1] * s, s];
}

const imgs = {};
export async function loadImg(path) {
  if (imgs[path]) return imgs[path];
  imgs[path] = await loadImage(BASE + path);
  return imgs[path];
}
export const img = (path) => imgs[path] || null;
