// Progress in localStorage, versioned, never trusted blindly.
import { ORDER } from './friends.js';

const KEY = 'expotition-v1';
const VERSION = 2; // 2: Kanga and Roo join, endingSeen became endingSeenCount, scenesSeen added (version 1 saves are carried over)
const SIX = ['pooh', 'piglet', 'eeyore', 'owl', 'rabbit', 'tigger'];

export function freshSave() {
  const friends = {};
  for (const id of ORDER) friends[id] = { present: false, best: [0, 0, 0, 0], stars: [false, false, false, false], reached: 0, scenesSeen: [false, false, false] };
  return { v: VERSION, friends, storySeen: false, endingSeenCount: 0, lastFriend: 'pooh', settings: { musicOff: false, soundOff: false, vibration: true } };
}

export function loadSave() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return freshSave();
    const s = JSON.parse(raw);
    if (!s || (s.v !== VERSION && s.v !== 1)) return freshSave();
    const base = freshSave();
    for (const id of ORDER) {
      const f = s.friends?.[id] || {};
      base.friends[id] = {
        present: !!f.present,
        best: [0, 1, 2, 3].map((i) => clampInt(f.best?.[i], 0, 5)),
        stars: [0, 1, 2, 3].map((i) => !!f.stars?.[i]),
        reached: clampInt(f.reached, 0, 3),
        scenesSeen: [0, 1, 2].map((i) => !!f.scenesSeen?.[i]),
      };
    }
    base.storySeen = !!s.storySeen;
    // How many presents the last ending seen had: 0, 6 (the first six friends) or 7.
    const n = s.v === 1 ? (s.endingSeen || SIX.every((id) => s.friends?.[id]?.present) ? 6 : 0) : clampInt(s.endingSeenCount, 0, 7);
    base.endingSeenCount = n >= 7 ? 7 : n >= 6 ? 6 : 0;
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
export const presentCount = (s) => ORDER.filter((id) => s.friends[id].present).length;
// "Open the Presents" stays for anyone who has had it: all seven home, or an ending already seen.
export const canOpenPresents = (s) => allPresents(s) || s.endingSeenCount >= 6;
// The six who were there before Kanga and Roo all have their presents (and Kanga and Roo don't yet).
export const kangaWaiting = (s) => SIX.every((id) => s.friends[id].present) && !s.friends.kanga.present;
