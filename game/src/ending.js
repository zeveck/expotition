// The ending: Christopher Robin's door at dusk, the presents opened (six, or seven with Kanga and Roo),
// and one long red muffler for everybody. Any button advances a line.
import { game, go, persist, UI, W as VW, H as VH } from './main.js';
import { input } from './input.js';
import { sfx, playMusic, playAmb, loadSounds } from './audio.js';
import { loadSprite, sprite, drawSprite, frameAt, loadImg, img, PPM } from './sprites.js';
import { FRIENDS, ORDER } from './friends.js';
import { totalBest } from './save.js';
import { drawLens, gradeFor } from './lens.js';
import { paper, wrap, richLine } from './screens.js';

const GIFT = { pooh: 'honey-pot', piglet: 'haycorn', eeyore: 'thistle', owl: 'letter', rabbit: 'carrot', kanga: 'mittens', tigger: 'malt-jar' };
const LINES = {
  pooh: ['"It\'s a pot of honey," said Pooh, "which is the best sort of present, because you can share it."', '"Twenty pots," said Pooh, "and hardly any of them licked."'],
  piglet: ['"A haycorn," said Piglet. "I planted one once. It d-didn\'t come up, but I\'m sure this one will."', '"I found all of them," said Piglet, "even the ones near the Woozles."'],
  eeyore: ['"A thistle," said Eeyore. "Nobody ever gives anybody thistles. Which is why I did."', '"Every single thistle," said Eeyore. "Not that anybody counted."'],
  owl: ['It was a letter. It said A HAPY CRISMUS, and Christopher Robin said it was the best spelling he had ever seen.', '"Twenty letters," said Owl, "which is very nearly the whole alphabet."'],
  rabbit: ['"A carrot," said Rabbit, "chosen and Organized."', '"All twenty," said Rabbit, "in order of size."'],
  kanga: ['"Mittens, dear," said Kanga, "to keep your hands warm." "Look at me opening!" said Roo.', '"Twenty sandwiches," said Roo, "and I only ate the crusts."'],
  tigger: ['"Extract of Malt!" said Tigger. "That\'s what Tiggers like best, so it\'s what everybody likes best."', '"Twenty jars," said Tigger, "and I only bounced on three of them."'],
};

// Where each friend stands: six in a row, or seven staggered two deep (odd places a step behind).
function rowPos(k, n) {
  if (n >= 7) return { x: 40 + k * 104, y: k % 2 ? 482 : 505, sc: k % 2 ? 0.9 : 0.96 };
  return { x: 70 + k * 116, y: 500 - (k % 2) * 10, sc: 1 };
}

export function endingScreen() {
  // Everybody who has brought a present (six, for a player from before Kanga and Roo, or all seven).
  const cast = ORDER.filter((id) => game.save.friends[id].present);
  const steps = [];
  steps.push({ say: 'Christopher Robin came out into the snow, and there were all his friends, each holding something behind them. Or in front of them. Or on their back.', hold: true });
  steps.push({ say: '"We went to the North Pole," said Pooh. "It was an Expotition."', who: 'pooh', give: true });
  for (const id of cast) {
    steps.push({ open: id, say: LINES[id][0], who: id });
    if (totalBest(game.save.friends[id]) >= 20) steps.push({ say: LINES[id][1], who: id, gold: id });
  }
  steps.push({ say: 'Then Christopher Robin went in, and came out again with a parcel of his own: one present for everybody.', who: 'robin', parcel: true });
  steps.push({ say: 'It was a long red muffler, long enough to go round all of them at once.', who: 'robin', muffler: true });
  steps.push({ end: true, say: '...and they all went in for something to eat, because it was, as Pooh said, very nearly Eleven o\'Clock.' });

  const opened = {};
  const S = {
    name: 'ending', t: 0, i: 0, lineT: 0, buttons: [],
    enter() {
      playMusic('music-pole'); playAmb(null);
      loadImg('bg/bg-end.jpg'); loadImg('bg/robin-door.png');
      loadSprite('robin'); loadSprite('robin', 'sprites-3q'); loadSprite('robin-hold', 'sprites-3q').catch(() => null); loadSprite('muffler-ends', 'props'); loadSprite('big-parcel', 'props');
      for (const id of ORDER) { loadSprite(id); loadSprite(id, 'sprites-3q'); loadSprite(id + '-hold', 'sprites-3q'); loadSprite('present-' + id, 'props'); loadSprite(GIFT[id], 'props/gift').catch(() => loadSprite(GIFT[id], 'props')); }
      loadSounds(['door-creak', 'lid-pop', 'gift-rise', 'muffler-harp', 'paper-tear']).then(() => sfx('door-creak'));
      game.save.endingSeenCount = Math.max(game.save.endingSeenCount || 0, cast.length >= 7 ? 7 : 6); persist();
    },
    update(dt) {
      S.t += dt; S.lineT += dt;
      if (S.lineT > 0.5 && (input.pressed.ok || input.pressed.jump || game.pointer.clicked || input.pressed.back)) {
        game.pointer.clicked = false;
        const back = input.pressed.back; input.pressed.back = false;
        if (back || steps[S.i].end) { game.ignoreUntil = game.t + 1.3; import('./screens.js').then((m) => go(m.selectScreen())); return; }
        S.i++; S.lineT = 0;
        const st = steps[S.i];
        if (st.open) { opened[st.open] = S.t; sfx('lid-pop'); setTimeout(() => sfx('gift-rise'), 250); }
        if (st.parcel) sfx('paper-tear');
        if (st.muffler) sfx('muffler-harp');
      }
    },
    draw(ctx) {
      const st = steps[S.i];
      const bg = img('bg/bg-end.jpg');
      if (bg) { const s = Math.max(VW / bg.width, VH / bg.height); ctx.drawImage(bg, (VW - bg.width * s) / 2, (VH - bg.height * s) / 2, bg.width * s, bg.height * s); }
      // Lamplight: a warm glow that changes slowly, on every other stop-motion frame.
      const step = Math.floor(S.t * 6);
      const flick = 1 + (((step * 9301 + 49297) % 233280) / 233280 - 0.5) * 0.2;
      const g = ctx.createRadialGradient(800, 330, 10, 800, 330, 380);
      g.addColorStop(0, `rgba(255,200,120,${0.32 * flick})`); g.addColorStop(1, 'rgba(255,200,120,0)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, VW, VH);
      // Christopher Robin by his door.
      const robin = sprite('robin', 'sprites-3q') || sprite('robin');
      const kneel = st.open || st.parcel;
      const rc = kneel ? 'open' : st.end || st.muffler ? 'cheer' : 'idle';
      if (robin) { ctx.fillStyle = 'rgba(20,20,40,0.25)'; ctx.beginPath(); ctx.ellipse(820, 492, 54, 11, 0, 0, Math.PI * 2); ctx.fill(); drawSprite(ctx, robin, rc in robin.clips ? rc : 'idle', frameAt(robin, rc in robin.clips ? rc : 'idle', kneel ? Math.min(S.lineT, 0.8) : S.t), 820, 490, { flip: true, scale: (robin.meta.height * PPM / robin.meta.heightPx) * 0.95 }); }
      // The friends in a row, presents in front.
      // The back row first, so the front row stands in front of it.
      const order = cast.map((id, k) => [id, k]).sort((a, b) => (b[1] % 2) - (a[1] % 2));
      order.forEach(([id, k]) => {
        const { x, y, sc } = rowPos(k, cast.length);
        const holding = S.i === 0 || (st.give && S.lineT < 0.67);
        const sh = holding ? (sprite(id + '-hold', 'sprites-3q') || sprite(id, 'sprites-3q')) : (sprite(id, 'sprites-3q') || sprite(id));
        const cheer = !holding && st.who === id && S.lineT < 1.2;
        let clip = holding ? (st.give ? 'give' : 'idle') : cheer ? 'cheer' : 'idle';
        if (sh && !sh.clips[clip]) clip = 'idle';
        ctx.fillStyle = 'rgba(20,20,40,0.25)'; ctx.beginPath(); ctx.ellipse(x, y, 34, 8, 0, 0, Math.PI * 2); ctx.fill();
        if (sh) drawSprite(ctx, sh, clip, frameAt(sh, clip, clip === 'idle' ? S.t + k : S.lineT), x, y, { scale: (sh.meta.height * PPM / sh.meta.heightPx) * sc });
        const pr = sprite('present-' + id, 'props');
        const ox = x + (cast.length >= 7 ? 52 : 40), oy = y + (cast.length >= 7 ? 22 : 16);
        if (pr && !holding) {
          const clip = Object.keys(pr.clips)[0];
          const f = opened[id] != null ? Math.min(pr.clips[clip].frames - 1, Math.floor((S.t - opened[id]) * 12)) : 0;
          // Eeyore is long: his lid flies the other way, into the gap ahead of him, not back across his legs.
          drawSprite(ctx, pr, clip, f, ox, oy, { scale: cast.length >= 7 ? 0.44 : 0.52, flip: id === 'eeyore' });
        }
        if (opened[id] != null) {
          const gs = sprite(GIFT[id], 'props/gift') || sprite(GIFT[id], 'props');
          const rise = Math.min(1, (S.t - opened[id]) / 0.8);
          if (gs) drawSprite(ctx, gs, 'still', 0, ox, oy - (cast.length >= 7 ? 26 + rise * 20 : 30 + rise * 26), { scale: (gs.meta.height * PPM / gs.meta.heightPx) * (totalBest(game.save.friends[id]) >= 20 ? 1.5 : 1.2) * (cast.length >= 7 ? 0.68 : 1) });
        }
      });
      // Christopher Robin's own parcel at his feet: shut while he brings it, opening for the muffler.
      const bp = sprite('big-parcel', 'props');
      const pi = steps.findIndex((x) => x.parcel);
      if (bp && pi >= 0 && S.i >= pi) {
        const n = bp.clips.open.frames;
        const f = S.i > pi ? Math.min(n - 1, Math.floor((S.i === pi + 1 ? S.lineT : 9) * 12)) : 0;
        drawSprite(ctx, bp, 'open', f, cast.length >= 7 ? 792 : 766, 504, { scale: (bp.meta.height * PPM / bp.meta.heightPx) * 0.62 });
      }
      if (S.i >= steps.length - 2) drawMuffler(ctx);
      // Snow.
      ctx.fillStyle = 'rgba(250,248,242,0.85)';
      for (let k = 0; k < 60; k++) { const x = (k * 157 + Math.sin(S.t * 0.6 + k) * 20) % VW, y = (k * 97 + S.t * (20 + (k % 5) * 6)) % VH; ctx.beginPath(); ctx.arc(x, y, 1.5 + (k % 3), 0, Math.PI * 2); ctx.fill(); }
      drawLens(ctx, gradeFor('dusk'), game.t);
      // The words.
      ctx.save();
      const BH = st.end ? 150 : 104;
      paper(ctx, 60, 18, VW - 120, BH, 16);
      ctx.fillStyle = UI.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      if (st.end) { ctx.font = '52px "IM Fell English"'; ctx.fillText('The End', VW / 2, 60); }
      const lines = wrap(ctx, st.say, VW - 200, 25);
      ctx.font = '25px "Patrick Hand"';
      const mid = st.end ? 112 : 18 + (BH - 22) / 2;
      lines.forEach((l, k) => ctx.fillText(l, VW / 2, mid + (k - (lines.length - 1) / 2) * 30));
      ctx.restore();
      // How to go on, like the story's pages.
      if (S.lineT > 0.8) richLine(ctx, input.last === 'touch' ? 'Tap to go on' : 'Press {J} to go on', VW / 2, 18 + BH + 22, 22, UI.paper);
      ctx.save();
      ctx.restore();
    },
  };
  // The long muffler: a knitted red band through everybody's chests.
  function drawMuffler(ctx) {
    // Chest heights above the feet, by friend, so it goes round each one, not across faces.
    const CHEST = { pooh: 72, piglet: 30, eeyore: 80, owl: 58, rabbit: 70, kanga: 92, tigger: 78 };
    const pts = cast.map((id, k) => { const p = rowPos(k, cast.length); return [p.x, p.y - (CHEST[id] || 55) * p.sc]; });
    pts.push([812, 360]);
    ctx.save();
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const path = () => { ctx.beginPath(); ctx.moveTo(pts[0][0] - 16, pts[0][1] + 4); for (let k = 0; k < pts.length; k++) { const [x, y] = pts[k]; const nx = pts[k + 1]; if (nx) ctx.quadraticCurveTo(x, y + 10, (x + nx[0]) / 2, (y + nx[1]) / 2 + 14); else ctx.lineTo(x, y); } };
    // A knitted muffler: a soft shadow, the red wool, cream bands, then rows of little stitches.
    ctx.strokeStyle = 'rgba(40,20,20,0.35)'; ctx.lineWidth = 30; ctx.translate(0, 4); path(); ctx.stroke(); ctx.translate(0, -4);
    ctx.strokeStyle = '#8f342b'; ctx.lineWidth = 27; path(); ctx.stroke();
    ctx.strokeStyle = '#B5483B'; ctx.lineWidth = 22; path(); ctx.stroke();
    ctx.lineCap = 'butt';
    ctx.strokeStyle = '#EADBC0'; ctx.lineWidth = 22; ctx.setLineDash([10, 70]); path(); ctx.stroke();
    ctx.strokeStyle = '#B5483B'; ctx.lineWidth = 22; ctx.setLineDash([3, 4, 3, 70]); ctx.lineDashOffset = -3; path(); ctx.stroke();
    ctx.lineDashOffset = 0;
    ctx.strokeStyle = 'rgba(255,225,205,0.35)'; ctx.lineWidth = 8; ctx.setLineDash([4, 4]); path(); ctx.stroke();
    ctx.strokeStyle = 'rgba(90,25,20,0.35)'; ctx.lineWidth = 2; ctx.setLineDash([2, 5]); ctx.translate(0, 7); path(); ctx.stroke(); ctx.translate(0, -14); path(); ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
    // Fringed ends: one hanging at Pooh's end, one down Christopher Robin's front.
    const fringe = (x, y, dx, dy) => {
      ctx.save(); ctx.lineCap = 'round';
      ctx.strokeStyle = '#8f342b'; ctx.lineWidth = 22; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + dx, y + dy); ctx.stroke();
      ctx.strokeStyle = '#B5483B'; ctx.lineWidth = 18; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + dx, y + dy); ctx.stroke();
      ctx.strokeStyle = '#EADBC0'; ctx.lineWidth = 18; ctx.lineCap = 'butt'; ctx.beginPath(); ctx.moveTo(x + dx * 0.55, y + dy * 0.55); ctx.lineTo(x + dx * 0.7, y + dy * 0.7); ctx.stroke();
      ctx.strokeStyle = '#9c3a30'; ctx.lineWidth = 2.5; ctx.lineCap = 'round';
      for (let k = -3; k <= 3; k++) { const fx = x + dx + k * 3, fy = y + dy + 2; ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(fx + k * 0.6, fy + 12 + Math.abs(k) % 2 * 3); ctx.stroke(); }
      ctx.restore();
    };
    fringe(pts[0][0] - 16, pts[0][1] + 4, -6, 46);
    const r = pts[pts.length - 1];
    fringe(r[0] + 2, r[1] + 2, 10, 58);
  }
  return S;
}
