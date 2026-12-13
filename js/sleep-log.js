// Local, private sleep check-in, session history, favorites, and Tonight’s Pick.

import { PORTALS, PORTAL_BY_ID } from './portals.js';

const LOG_KEY = 'dream-sleep-log';
const FAV_KEY = 'dream-favorites';
const MAX_ENTRIES = 90;

const RATING_WEIGHT = { fast: 3, slow: 1, awake: -1 };
const VOICE_WEIGHT = { soothing: 1.5, okay: 0.3, harsh: -1.5, fast: -1, pauses: -0.7, clinical: -1.2 };
export const VOICE_FEELINGS = ['soothing', 'okay', 'harsh', 'fast', 'pauses', 'clinical'];
const MIN_LISTEN_FOR_VOICE_FEEDBACK = 45;

function readLog() {
  try {
    const arr = JSON.parse(localStorage.getItem(LOG_KEY) || '[]');
    return Array.isArray(arr) ? arr : [];
  } catch {
    return [];
  }
}

function writeLog(entries) {
  try {
    localStorage.setItem(LOG_KEY, JSON.stringify(entries.slice(0, MAX_ENTRIES)));
  } catch {}
}

export function recordSession({ kind, itemId, soundscapeId = null, title, timerMinutes = 0, preflights = {}, voiceLabel = null, voiceSpeed = 1, outputMode = null }) {
  const entries = readLog();
  const entry = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    kind,
    itemId,
    soundscapeId,
    title,
    timerMinutes,
    preflights: {
      unwind: Boolean(preflights.unwind),
      shuffle: Boolean(preflights.shuffle),
    },
    startedAt: Date.now(),
    rating: null,
    dismissed: false,
    voiceLabel,
    voiceSpeed,
    outputMode,
    listenedSec: 0,
    endedAt: null,
    completed: false,
    voiceFeedback: null,
    voiceDismissed: false,
  };
  entries.unshift(entry);
  writeLog(entries);
  return entry;
}

export function rateSession(sessionId, rating) {
  if (!['fast', 'slow', 'awake'].includes(rating)) return null;
  const entries = readLog();
  const item = entries.find((e) => e.id === sessionId);
  if (!item) return null;
  item.rating = rating;
  item.ratedAt = Date.now();
  item.dismissed = false;
  writeLog(entries);
  return item;
}

export function dismissCheckIn(sessionId) {
  const entries = readLog();
  const item = entries.find((e) => e.id === sessionId);
  if (!item) return;
  item.dismissed = true;
  writeLog(entries);
}

export function clearSleepLog() {
  writeLog([]);
}

export function getSleepLog() {
  return readLog();
}

export function updateSessionEnd(sessionId, { listenedSec = 0, completed = false } = {}) {
  const entries = readLog();
  const item = entries.find((e) => e.id === sessionId);
  if (!item) return null;
  item.listenedSec = Math.max(item.listenedSec || 0, Math.round(listenedSec));
  item.endedAt = Date.now();
  item.completed = Boolean(completed);
  writeLog(entries);
  return item;
}

export function recordVoiceFeedback(sessionId, feeling) {
  if (!VOICE_FEELINGS.includes(feeling)) return null;
  const entries = readLog();
  const item = entries.find((e) => e.id === sessionId);
  if (!item) return null;
  item.voiceFeedback = feeling;
  item.voiceRatedAt = Date.now();
  item.voiceDismissed = false;
  writeLog(entries);
  return item;
}

export function dismissVoiceFeedback(sessionId) {
  const entries = readLog();
  const item = entries.find((e) => e.id === sessionId);
  if (!item) return;
  item.voiceDismissed = true;
  writeLog(entries);
}

export function getPendingVoiceFeedback() {
  const entries = readLog();
  return (
    entries.find(
      (e) =>
        e.voiceLabel && !e.voiceFeedback &&
        !e.voiceDismissed &&
        (e.listenedSec || 0) >= MIN_LISTEN_FOR_VOICE_FEEDBACK
    ) || null
  );
}

export function getPendingCheckIn() {
  const entries = readLog();
  return entries.find((e) => !e.rating && !e.dismissed && e.listenedSec >= 120 && Date.now() - e.startedAt >= 3600000) || null;
}

export function getSleepInsights() {
  const entries = readLog();
  const rated = entries.filter((e) => e.rating);
  const fastCount = rated.filter((e) => e.rating === 'fast').length;
  const fastRate = rated.length ? Math.round((fastCount / rated.length) * 100) : null;

  // Typical bedtime hour (circular mean in minutes past midnight, shifted for late-night wrap)
  let avgBedtime = null;
  if (entries.length) {
    const mins = entries.map((e) => {
      const d = new Date(e.startedAt);
      const m = d.getHours() * 60 + d.getMinutes();
      return m < 720 ? m + 1440 : m; // treat 00:00–11:59 as after midnight
    });
    const mean = Math.round(mins.reduce((a, b) => a + b, 0) / mins.length) % 1440;
    const h24 = Math.floor(mean / 60);
    const m = mean % 60;
    const period = h24 >= 12 ? 'PM' : 'AM';
    const h12 = h24 % 12 || 12;
    avgBedtime = `${h12}:${String(m).padStart(2, '0')} ${period}`;
  }

  // Score each destination/episode by sleep proof outcomes
  const byItem = new Map();
  for (const e of entries) {
    const key = `${e.kind}:${e.itemId}`;
    const cur = byItem.get(key) || {
      key,
      kind: e.kind,
      itemId: e.itemId,
      title: e.title,
      plays: 0,
      rated: 0,
      fast: 0,
      score: 0,
    };
    cur.plays++;
    if (e.rating) {
      cur.rated++;
      if (e.rating === 'fast') cur.fast++;
      cur.score += RATING_WEIGHT[e.rating] || 0;
    }
    if (e.voiceFeedback) cur.score += VOICE_WEIGHT[e.voiceFeedback] || 0;
    byItem.set(key, cur);
  }

  const topItems = Array.from(byItem.values())
    .sort((a, b) => b.score - a.score || b.fast - a.fast || b.plays - a.plays)
    .slice(0, 4);

  return {
    totalSessions: entries.length,
    ratedSessions: rated.length,
    fastCount,
    fastRate,
    avgBedtime,
    topItems,
    recent: entries.slice(0, 12),
  };
}

export function getSmartPick() {
  const entries = readLog();
  const favs = getFavorites();

  // Rank portals by sleep-proof rating score, lightly penalizing immediate repeat from last night
  const lastId = entries[0]?.kind === 'portal' ? entries[0].itemId : null;
  const scores = new Map(PORTALS.map((p) => [p.id, 0]));

  for (const e of entries) {
    if (e.kind !== 'portal' || !scores.has(e.itemId)) continue;
    let w = e.rating ? RATING_WEIGHT[e.rating] : 0.4;
    if (e.voiceFeedback) w += VOICE_WEIGHT[e.voiceFeedback] || 0;
    scores.set(e.itemId, scores.get(e.itemId) + w);
  }
  for (const key of favs) {
    if (key.startsWith('portal:')) {
      const id = key.slice(7);
      if (scores.has(id)) scores.set(id, scores.get(id) + 1.5);
    }
  }
  if (lastId && scores.has(lastId)) {
    scores.set(lastId, scores.get(lastId) - 0.8);
  }

  let best = PORTALS[0];
  let bestScore = -Infinity;
  for (const p of PORTALS) {
    const s = scores.get(p.id);
    if (s > bestScore) {
      bestScore = s;
      best = p;
    }
  }

  const hasHistory = entries.some((e) => e.kind === 'portal' && e.rating);
  let reason = 'A calm favorite to start tonight';
  if (hasHistory && bestScore > 0) {
    reason = 'Highest fast-sleep match from your log';
  } else if (favs.has(`portal:${best.id}`)) {
    reason = 'From your pinned favorites';
  } else {
    // Rotate gently by day-of-year when brand new
    const dayIdx = Math.floor(Date.now() / 86400000) % PORTALS.length;
    best = PORTALS[dayIdx];
    reason = 'Tonight’s featured journey';
  }

  return { portal: PORTAL_BY_ID[best.id] || best, reason };
}

// --- Favorites ---
export function getFavorites() {
  try {
    const arr = JSON.parse(localStorage.getItem(FAV_KEY) || '[]');
    return new Set(Array.isArray(arr) ? arr : []);
  } catch {
    return new Set();
  }
}

export function isFavorite(key) {
  return getFavorites().has(key);
}

export function toggleFavorite(key) {
  const set = getFavorites();
  const next = !set.has(key);
  if (next) set.add(key);
  else set.delete(key);
  try {
    localStorage.setItem(FAV_KEY, JSON.stringify([...set]));
  } catch {}
  return next;
}
