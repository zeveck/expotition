// Progress in localStorage, versioned, never trusted blindly.
import { ORDER } from './friends.js';

const KEY = 'expotition-v1';
const VERSION = 1;

export function freshSave() {
  const friends = {};
  for (const id of ORDER) friends[id] = { present: false, best: [0, 0, 0, 0], stars: [false, false, false, false], reached: 0 };
  return { v: VERSION, friends, storySeen: false, endingSeen: false, lastFriend: 'pooh', settings: { musicOff: false, soundOff: false, vibration: true } };
}

export function loadSave() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return freshSave();
    const s = JSON.parse(raw);
    if (!s || s.v !== VERSION) return freshSave();
    const base = freshSave();
    for (const id of ORDER) {
      const f = s.friends?.[id] || {};
      base.friends[id] = {
        present: !!f.present,
        best: [0, 1, 2, 3].map((i) => clampInt(f.best?.[i], 0, 5)),
        stars: [0, 1, 2, 3].map((i) => !!f.stars?.[i]),
        reached: clampInt(f.reached, 0, 3),
      };
    }
    base.storySeen = !!s.storySeen; base.endingSeen = !!s.endingSeen;
    base.lastFriend = ORDER.includes(s.lastFriend) ? s.lastFriend : 'pooh';
    const st = s.settings && typeof s.settings === 'object' ? s.settings : {};
    for (const k of Object.keys(base.settings)) if (typeof st[k] === 'boolean') base.settings[k] = st[k];
    return base;
  } catch { return freshSave(); }
}

function clampInt(v, lo, hi) { v = Math.round(Number(v) || 0); return Math.max(lo, Math.min(hi, v)); }

export function writeSave(s) {
  try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* private mode: play on */ }
}

export const totalBest = (f) => f.best.reduce((a, b) => a + b, 0);
export const allPresents = (s) => ORDER.every((id) => s.friends[id].present);
