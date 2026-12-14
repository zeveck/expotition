// Web Audio for everything: music loops that crossfade, ambience beds,
// overlapping effects, sounds by distance, and remembered mutes.
const SFX_VOL = {
  'pickup-honey': 0.7, 'pickup-haycorn': 0.7, 'pickup-thistle': 0.7, 'pickup-letter': 0.7, 'pickup-carrot': 0.7, 'pickup-malt': 0.7,
  'footstep-snow': 0.25, 'land-snow': 0.45, 'land-leaf': 0.45, 'menu-move': 0.35, 'menu-choose': 0.5,
  'pip-bassoon': 0.45, 'pip-clarinet': 0.45, 'pip-recorder': 0.45, 'bee-buzz': 0.5, 'heffalump-snore': 0.6,
  'owl-glide': 0.35, 'thistle-rustle': 0.3, 'flinch-bonk': 0.6,
};
const MUSIC_VOL = 0.42, AMB_VOL = 0.9;

export const audio = {
  ctx: null, master: null, musicGain: null, sfxGain: null,
  buffers: {}, music: null, musicName: null, amb: null, ambName: null, loops: {},
  musicMuted: false, sfxMuted: false, ready: false,
};

export function loadMutes(save) {
  audio.musicMuted = !!save.settings?.musicOff;
  audio.sfxMuted = !!save.settings?.soundOff;
}

// Create or resume the context on the first input.
export function unlockAudio() {
  if (!audio.ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    audio.ctx = new AC();
    audio.master = audio.ctx.createGain(); audio.master.connect(audio.ctx.destination);
    audio.musicGain = audio.ctx.createGain(); audio.musicGain.connect(audio.master);
    audio.sfxGain = audio.ctx.createGain(); audio.sfxGain.connect(audio.master);
    applyMutes();
    for (const [n, ab] of Object.entries(pendingDecode)) fetched[n] = decode(n, ab);
  }
  if (audio.ctx.state !== 'running') audio.ctx.resume().catch(() => {});
  audio.ready = true;
}

function applyMutes() {
  if (!audio.ctx) return;
  const t = audio.ctx.currentTime;
  audio.musicGain.gain.setTargetAtTime(audio.musicMuted ? 0 : 1, t, 0.05);
  audio.sfxGain.gain.setTargetAtTime(audio.sfxMuted ? 0 : 1, t, 0.05);
}
export function setMutes(music, sfx) { audio.musicMuted = music; audio.sfxMuted = sfx; applyMutes(); }

const pendingDecode = {};
const fetched = {};
async function decode(name, ab) {
  try { audio.buffers[name] = await audio.ctx.decodeAudioData(ab.slice(0)); } catch { /* skip */ }
  delete pendingDecode[name];
}

// Fetch sounds now; decode once the context exists.
export function loadSounds(names) {
  return Promise.all(names.map(async (n) => {
    if (audio.buffers[n] || fetched[n]) return fetched[n];
    const path = n.startsWith('music-') ? `assets/audio/music/${n}.mp3` : `assets/audio/sfx/${n}.mp3`;
    fetched[n] = (async () => {
      try {
        const ab = await (await fetch(path)).arrayBuffer();
        if (audio.ctx) await decode(n, ab); else pendingDecode[n] = ab;
      } catch { /* missing sound: stay quiet */ }
    })();
    return fetched[n];
  }));
}

// One-shot effect. opts: { vol, rate, pan }
export function sfx(name, opts = {}) {
  const a = audio;
  if (!a.ctx || !a.buffers[name] || a.sfxMuted) return;
  const src = a.ctx.createBufferSource();
  src.buffer = a.buffers[name];
  src.playbackRate.value = opts.rate || 1;
  const g = a.ctx.createGain();
  g.gain.value = (SFX_VOL[name] ?? 0.6) * (opts.vol ?? 1);
  let node = g;
  if (opts.pan && a.ctx.createStereoPanner) { const p = a.ctx.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, opts.pan)); g.connect(p); node = p; }
  src.connect(g); node.connect(a.sfxGain);
  src.start();
}

// A sound from a place in the world: quieter further from the camera's middle.
export function sfxAt(name, x, camX, opts = {}) {
  const d = Math.abs(x - (camX + 480));
  if (d > 900) return;
  const vol = d < 400 ? 1 : 1 - (d - 400) / 500;
  sfx(name, { ...opts, vol: (opts.vol ?? 1) * vol, pan: (x - camX - 480) / 700 });
}

// Looping effects with a volume set every frame (bee buzz, snore, glide).
export function loopVol(name, vol) {
  const a = audio;
  if (!a.ctx || !a.buffers[name]) return;
  let l = a.loops[name];
  if (!l && vol > 0.01) {
    const src = a.ctx.createBufferSource(); src.buffer = a.buffers[name]; src.loop = true;
    const g = a.ctx.createGain(); g.gain.value = 0;
    src.connect(g); g.connect(a.sfxGain); src.start();
    l = a.loops[name] = { src, g };
  }
  if (l) l.g.gain.setTargetAtTime(vol * (SFX_VOL[name] ?? 0.6), a.ctx.currentTime, 0.08);
}
export function stopLoops() {
  for (const [n, l] of Object.entries(audio.loops)) { try { l.src.stop(); } catch { /* done */ } delete audio.loops[n]; }
}

function startTrack(name, gainNode, vol, fade) {
  const a = audio;
  const src = a.ctx.createBufferSource(); src.buffer = a.buffers[name]; src.loop = true;
  const g = a.ctx.createGain(); g.gain.value = 0.0001;
  src.connect(g); g.connect(gainNode); src.start();
  g.gain.setTargetAtTime(vol, a.ctx.currentTime, fade / 3);
  return { src, g, name };
}
function stopTrack(tr, fade) {
  if (!tr) return;
  const t = audio.ctx.currentTime;
  tr.g.gain.cancelScheduledValues(t);
  tr.g.gain.setTargetAtTime(0.0001, t, fade / 3);
  try { tr.src.stop(t + fade + 0.2); } catch { /* done */ }
}

// Music: one track at a time, crossfading; never two copies.
export function playMusic(name, fade = 1.5) {
  const a = audio;
  a.musicName = name;
  if (!a.ctx) return;
  if (a.music?.name === name) return;
  if (!a.buffers[name]) { loadSounds([name]).then(() => { if (a.buffers[name] && a.musicName === name && a.music?.name !== name) playMusic(name, fade); }); return; }
  stopTrack(a.music, fade);
  a.music = name ? startTrack(name, a.musicGain, MUSIC_VOL, fade) : null;
}
export function stopMusic(fade = 1) { stopTrack(audio.music, fade); audio.music = null; audio.musicName = null; }
export function duckMusic(on) {
  const a = audio; if (!a.ctx || !a.music) return;
  a.music.g.gain.setTargetAtTime(on ? MUSIC_VOL * 0.3 : MUSIC_VOL, a.ctx.currentTime, 0.15);
}

export function playAmb(name, fade = 2) {
  const a = audio;
  a.ambName = name;
  if (!a.ctx) return;
  if (a.amb?.name === name) return;
  if (name && !a.buffers[name]) { loadSounds([name]).then(() => { if (a.buffers[name] && a.ambName === name && a.amb?.name !== name) playAmb(name, fade); }); return; }
  stopTrack(a.amb, fade);
  a.amb = name ? startTrack(name, a.sfxGain, AMB_VOL, fade) : null;
}

// After unlocking, start whatever should already be playing.
export function resumeWanted() {
  const m = audio.musicName, am = audio.ambName;
  audio.musicName = null; audio.ambName = null;
  if (m) playMusic(m, 1);
  if (am) playAmb(am, 1);
}

export function audioState() {
  return { context: audio.ctx?.state || 'none', musicMuted: audio.musicMuted, sfxMuted: audio.sfxMuted, music: audio.music?.name || null, amb: audio.amb?.name || null, loops: Object.keys(audio.loops) };
}
