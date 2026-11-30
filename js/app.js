// Main UI controller for Dream Portals v2:
// Portals, Night Library (Mix & Match), Sleep Proof Insights, Immersive Canvas Animations,
// Headphone/Speaker mix, Favorites, and Offline PWA caching.

import { PORTALS, PORTAL_BY_ID } from './portals.js';
import {
  EPISODES,
  EPISODE_BY_ID,
  LIBRARY_CATEGORIES,
  getAllEpisodeProgress,
  getEpisodeProgress,
  loadLibraryManifest,
} from './library.js';
import {
  recordSession,
  rateSession,
  dismissCheckIn,
  clearSleepLog,
  getPendingCheckIn,
  getSleepInsights,
  getSmartPick,
  getFavorites,
  toggleFavorite,
} from './sleep-log.js';
import { DreamAudioEngine } from './audio-engine.js';
import { NightVisualEngine } from './visuals.js';

const $ = (sel) => document.querySelector(sel);

// Navigation & main sections
const tabBtns = document.querySelectorAll('.tab-btn');
const views = {
  portals: $('#view-portals'),
  library: $('#view-library'),
  sleep: $('#view-sleep'),
};
const setupBar = $('#setup-bar');
const checkinCard = $('#checkin-card');
const smartPickSlot = $('#smart-pick-slot');
const portalGrid = $('#portal-grid');
const categoryBar = $('#category-bar');
const libraryGrid = $('#library-grid');
const librarySoundscapeSelect = $('#librarySoundscape');
const sleepInsightsRoot = $('#sleep-insights-root');

const stageReadout = $('#stage-readout');
const sessionStage = $('#session-stage');
const timerBadge = $('#timer-badge');
const destinationEl = $('#destination');
const pillUnwind = $('#pill-unwind');
const pillShuffle = $('#pill-shuffle');

// Bedside modal & controls
const night = $('#night');
const sceneCanvas = $('#scene-canvas');
const breathCue = $('#breath-cue');
const controls = $('#controls');
const veil = $('#veil');
const modeSelect = $('#displayMode');
const sessionModeSelect = $('#sessionMode');
const outputSelect = $('#outputMode');
const sessionOutputSelect = $('#sessionOutput');
const visualOptions = $('#visualOptions');
const brightnessInput = $('#brightness');
const brightnessValue = $('#brightnessValue');
const motionInput = $('#motion');
const breathModeSelect = $('#breathMode');

const episodeControls = $('#episode-controls');
const episodeScrubber = $('#episode-scrubber');
const epElapsed = $('#ep-elapsed');
const epDuration = $('#ep-duration');
const seekBackBtn = $('#seek-back');
const seekFwdBtn = $('#seek-fwd');
const sessionSoundscapeSelect = $('#sessionSoundscape');

const voiceMixInput = $('#voiceMix');
const bedMixInput = $('#bedMix');
const voiceMixValue = $('#voiceMixValue');
const bedMixValue = $('#bedMixValue');
const sleepTimerSelect = $('#sleepTimer');
const sessionTimerSelect = $('#sessionTimer');
const pauseBtn = $('#pause-btn');
const hideBtn = $('#hide');
const endBtn = $('#end');

let revealTimer = null;
let wakeLock = null;
let lastStatus = 'Ready for departure';
let activeTab = 'portals';
let selectedCategory = 'All';
let libraryManifest = {};
let isScrubbing = false;
let cachedAudioUrls = new Set();

const visuals = new NightVisualEngine(sceneCanvas, breathCue);

function formatClock(sec) {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const total = Math.floor(sec);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

function formatCountdown(ms) {
  const totalSec = Math.ceil(ms / 1000);
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

function formatRelativeDate(ts) {
  const d = new Date(ts);
  return d.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

function setStatus(text) {
  lastStatus = text;
  stageReadout.textContent = text;
  if (sessionStage) sessionStage.textContent = text;
}

// --- Screen Wake Lock ---
async function syncWakeLock(shouldHold) {
  if (!('wakeLock' in navigator)) return;
  if (shouldHold) {
    if (wakeLock && !wakeLock.released) return;
    try {
      wakeLock = await navigator.wakeLock.request('screen');
      wakeLock.addEventListener('release', () => {
        wakeLock = null;
      });
    } catch {}
  } else if (wakeLock) {
    try {
      await wakeLock.release();
    } catch {}
    wakeLock = null;
  }
}

function syncVisualsAndWakeLock() {
  const immersive = modeSelect.value === 'immersive';
  const active = engine.isPlaying && !engine.isPaused && night.open;
  syncWakeLock(active && immersive);

  if (active && immersive && document.visibilityState === 'visible') {
    const portalId = engine.activeSoundscapeId && engine.activeSoundscapeId !== 'none'
      ? engine.activeSoundscapeId
      : engine.activePortalId || 'moon_bus';
    const accent =
      engine.sessionKind === 'episode' && engine.activeEpisodeId
        ? EPISODE_BY_ID[engine.activeEpisodeId]?.accent
        : PORTAL_BY_ID[portalId]?.accent;
    visuals.configure({
      sceneId: portalId,
      accent: accent || '#7aa2f7',
      animate: motionInput.checked,
      breathMode: breathModeSelect.value,
    });
    visuals.start();
  } else {
    visuals.stop();
  }
}

document.addEventListener('visibilitychange', () => {
  syncVisualsAndWakeLock();
});

// --- Audio Engine ---
const engine = new DreamAudioEngine({
  onStatus: (text) => setStatus(text),
  onTimerTick: (remainingMs) => {
    if (!timerBadge) return;
    if (remainingMs > 0) {
      timerBadge.textContent = `Timer · ${formatCountdown(remainingMs)}`;
      timerBadge.hidden = false;
    } else {
      timerBadge.hidden = true;
      timerBadge.textContent = '';
    }
  },
  onEpisodeProgress: ({ currentTime, duration }) => {
    if (!episodeControls || episodeControls.hidden) return;
    if (!isScrubbing && duration > 0) {
      episodeScrubber.max = String(Math.floor(duration));
      episodeScrubber.value = String(Math.floor(currentTime));
    }
    epElapsed.textContent = formatClock(currentTime);
    epDuration.textContent = formatClock(duration);
  },
  onStateChange: ({ isPlaying, isPaused, kind, portal, episode }) => {
    document.querySelectorAll('.portal-row').forEach((row) => {
      const active = isPlaying && kind === 'portal' && portal && row.dataset.portal === portal.id;
      row.classList.toggle('playing', Boolean(active));
      const btn = row.querySelector('.portal-card');
      if (btn) btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });

    document.querySelectorAll('.episode-card').forEach((card) => {
      const active = isPlaying && kind === 'episode' && episode && card.dataset.episode === episode.id;
      card.classList.toggle('playing', Boolean(active));
    });

    if (pauseBtn) {
      pauseBtn.textContent = isPaused ? 'Resume' : 'Pause';
      pauseBtn.setAttribute('aria-pressed', isPaused ? 'true' : 'false');
    }

    if (!isPlaying) {
      clearTimeout(revealTimer);
      visuals.stop();
      if (night.open) night.close();
      syncWakeLock(false);
      renderCheckIn();
      renderLibraryCards();
      if (activeTab === 'sleep') renderSleepInsights();
      return;
    }

    if (!isPaused && lastStatus === 'Paused') {
      const title = portal ? portal.title : episode?.title || 'session';
      setStatus(`Continuing ${title}...`);
    }
    syncVisualsAndWakeLock();
  },
});

// --- Tabs ---
function switchTab(tabId) {
  activeTab = tabId;
  tabBtns.forEach((btn) => {
    const active = btn.dataset.tab === tabId;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-selected', active ? 'true' : 'false');
  });
  Object.entries(views).forEach(([key, el]) => {
    el.hidden = key !== tabId;
  });
  setupBar.hidden = tabId === 'sleep';
  if (tabId === 'sleep') renderSleepInsights();
  if (tabId === 'library') renderLibraryCards();
}

tabBtns.forEach((btn) => {
  btn.addEventListener('click', () => switchTab(btn.dataset.tab));
});

// --- Check-In Banner ---
function renderCheckIn() {
  const pending = getPendingCheckIn();
  if (!pending || engine.isPlaying) {
    checkinCard.hidden = true;
    checkinCard.replaceChildren();
    return;
  }

  checkinCard.hidden = false;
  checkinCard.innerHTML = '';

  const head = document.createElement('div');
  head.className = 'checkin-head';

  const left = document.createElement('div');
  const title = document.createElement('p');
  title.className = 'checkin-title';
  title.textContent = `How did "${pending.title}" work for you?`;
  const sub = document.createElement('p');
  sub.className = 'checkin-sub';
  sub.textContent = `Started ${formatRelativeDate(pending.startedAt)} · Tap to improve your Smart Pick`;
  left.append(title, sub);

  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.className = 'checkin-close';
  closeBtn.setAttribute('aria-label', 'Dismiss check-in');
  closeBtn.textContent = '×';
  closeBtn.addEventListener('click', () => {
    dismissCheckIn(pending.id);
    renderCheckIn();
  });

  head.append(left, closeBtn);

  const actions = document.createElement('div');
  actions.className = 'checkin-actions';
  [
    ['fast', 'Fell asleep fast'],
    ['slow', 'Took a while'],
    ['awake', 'Still awake'],
  ].forEach(([rating, label]) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'pill';
    btn.textContent = label;
    btn.addEventListener('click', () => {
      rateSession(pending.id, rating);
      renderCheckIn();
      renderSmartPick();
      if (activeTab === 'sleep') renderSleepInsights();
    });
    actions.appendChild(btn);
  });

  checkinCard.append(head, actions);
}

// --- Smart Pick ---
function renderSmartPick() {
  const { portal, reason } = getSmartPick();
  smartPickSlot.replaceChildren();
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'smart-pick';
  btn.style.setProperty('--portal-accent', portal.accent);
  btn.innerHTML = `
    <span>
      <span class="smart-pick-eyebrow">Smart Pick for Tonight</span>
      <span class="smart-pick-title">${portal.emoji} ${portal.title}</span>
      <span class="smart-pick-reason">${reason}</span>
    </span>
    <span class="smart-pick-go">Drift</span>
  `;
  btn.addEventListener('click', () => startPortal(portal.id));
  smartPickSlot.appendChild(btn);
}

// --- Portal Cards (with Favorites pinned to top) ---
function renderPortalCards() {
  const favs = getFavorites();
  const sorted = [...PORTALS].sort((a, b) => {
    const af = favs.has(`portal:${a.id}`) ? 1 : 0;
    const bf = favs.has(`portal:${b.id}`) ? 1 : 0;
    return bf - af;
  });

  const frag = document.createDocumentFragment();
  for (const portal of sorted) {
    const isFav = favs.has(`portal:${portal.id}`);
    const row = document.createElement('div');
    row.className = 'portal-row';
    if (engine.isPlaying && engine.sessionKind === 'portal' && engine.activePortalId === portal.id) {
      row.classList.add('playing');
    }
    row.dataset.portal = portal.id;
    row.style.setProperty('--portal-accent', portal.accent);

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'portal-card';
    btn.id = `${portal.id}-card`;
    btn.setAttribute('aria-pressed', row.classList.contains('playing') ? 'true' : 'false');

    const info = document.createElement('span');
    info.className = 'portal-info';

    const title = document.createElement('span');
    title.className = 'portal-title';
    title.textContent = `${portal.emoji} ${portal.title}`;

    const sub = document.createElement('span');
    sub.className = 'portal-sub';
    sub.textContent = portal.subtitle;

    info.append(title, sub);

    const dot = document.createElement('span');
    dot.className = 'status-dot';
    dot.setAttribute('aria-hidden', 'true');

    btn.append(info, dot);
    btn.addEventListener('click', () => startPortal(portal.id));

    const favBtn = document.createElement('button');
    favBtn.type = 'button';
    favBtn.className = `fav-btn${isFav ? ' is-fav' : ''}`;
    favBtn.setAttribute('aria-label', `${isFav ? 'Remove' : 'Add'} ${portal.title} favorite`);
    favBtn.setAttribute('aria-pressed', isFav ? 'true' : 'false');
    favBtn.textContent = isFav ? '★' : '☆';
    favBtn.addEventListener('click', () => {
      toggleFavorite(`portal:${portal.id}`);
      renderPortalCards();
      renderSmartPick();
    });

    row.append(btn, favBtn);
    frag.appendChild(row);
  }
  portalGrid.replaceChildren(frag);
}

// --- Night Library Controls & Cards ---
function populateSoundscapeSelects() {
  const baseOptions = [
    { value: 'default', label: 'Matched to episode (Recommended)' },
    { value: 'none', label: 'Voice only (quiet room)' },
    ...PORTALS.map((p) => ({ value: p.id, label: `${p.emoji} ${p.title}` })),
  ];

  librarySoundscapeSelect.replaceChildren();
  for (const opt of baseOptions) {
    const el = document.createElement('option');
    el.value = opt.value;
    el.textContent = opt.label;
    librarySoundscapeSelect.appendChild(el);
  }

  sessionSoundscapeSelect.replaceChildren();
  for (const opt of baseOptions.slice(1)) {
    const el = document.createElement('option');
    el.value = opt.value;
    el.textContent = opt.label;
    sessionSoundscapeSelect.appendChild(el);
  }
}

function renderCategories() {
  const frag = document.createDocumentFragment();
  for (const cat of LIBRARY_CATEGORIES) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `cat-chip${selectedCategory === cat ? ' active' : ''}`;
    btn.textContent = cat;
    btn.addEventListener('click', () => {
      selectedCategory = cat;
      renderCategories();
      renderLibraryCards();
    });
    frag.appendChild(btn);
  }
  categoryBar.replaceChildren(frag);
}

async function refreshCachedAudioSet() {
  cachedAudioUrls = new Set();
  if (!('caches' in window)) return;
  try {
    const cache = await caches.open('dream-portals-audio-v2');
    const keys = await cache.keys();
    for (const req of keys) {
      cachedAudioUrls.add(new URL(req.url).pathname);
    }
  } catch {}
}

async function saveEpisodeOffline(episode, btn) {
  if (!('caches' in window)) {
    setStatus('Offline storage not supported in this browser');
    return;
  }
  btn.disabled = true;
  btn.textContent = 'Saving...';
  try {
    const cache = await caches.open('dream-portals-audio-v2');
    const res = await fetch(episode.audioPath);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    await cache.put(episode.audioPath, res);
    await refreshCachedAudioSet();
    renderLibraryCards();
    setStatus(`Saved "${episode.title}" for Airplane Mode`);
  } catch {
    btn.disabled = false;
    btn.textContent = 'Retry save';
  }
}

function renderLibraryCards() {
  const favs = getFavorites();
  const progressMap = getAllEpisodeProgress();
  const filtered = EPISODES.filter(
    (e) => selectedCategory === 'All' || e.category === selectedCategory
  ).sort((a, b) => {
    const af = favs.has(`episode:${a.id}`) ? 1 : 0;
    const bf = favs.has(`episode:${b.id}`) ? 1 : 0;
    return bf - af;
  });

  const frag = document.createDocumentFragment();
  for (const ep of filtered) {
    const isFav = favs.has(`episode:${ep.id}`);
    const prog = progressMap[ep.id];
    const manifestEntry = libraryManifest[ep.id];
    const durLabel = manifestEntry?.durationSec
      ? `${Math.max(1, Math.round(manifestEntry.durationSec / 60))} min`
      : `~${ep.approxMin} min`;
    const isCached = Array.from(cachedAudioUrls).some((p) => p.endsWith(ep.audioPath));

    const card = document.createElement('article');
    card.className = 'episode-card';
    if (engine.isPlaying && engine.sessionKind === 'episode' && engine.activeEpisodeId === ep.id) {
      card.classList.add('playing');
    }
    card.dataset.episode = ep.id;
    card.style.setProperty('--portal-accent', ep.accent);

    const top = document.createElement('div');
    top.className = 'episode-top';

    const copy = document.createElement('div');
    const badges = document.createElement('div');
    badges.className = 'episode-badges';
    badges.innerHTML = `
      <span class="badge">${ep.emoji} ${ep.category}</span>
      <span class="badge badge-muted">${durLabel}</span>
      <span class="badge badge-muted">${ep.voiceLabel}</span>
    `;

    const title = document.createElement('h2');
    title.className = 'episode-title';
    title.textContent = ep.title;

    const desc = document.createElement('p');
    desc.className = 'episode-desc';
    desc.textContent = ep.subtitle;

    copy.append(badges, title, desc);

    const favBtn = document.createElement('button');
    favBtn.type = 'button';
    favBtn.className = `fav-btn${isFav ? ' is-fav' : ''}`;
    favBtn.setAttribute('aria-label', `${isFav ? 'Remove' : 'Add'} ${ep.title} favorite`);
    favBtn.textContent = isFav ? '★' : '☆';
    favBtn.addEventListener('click', () => {
      toggleFavorite(`episode:${ep.id}`);
      renderLibraryCards();
    });

    top.append(copy, favBtn);
    card.appendChild(top);

    if (prog && prog.duration > 0) {
      const bar = document.createElement('div');
      bar.className = 'episode-progress-bar';
      const fill = document.createElement('div');
      fill.className = 'episode-progress-fill';
      fill.style.width = `${Math.min(100, Math.round((prog.currentTime / prog.duration) * 100))}%`;
      bar.appendChild(fill);
      card.appendChild(bar);
    }

    const footer = document.createElement('div');
    footer.className = 'episode-footer';

    const playBtn = document.createElement('button');
    playBtn.type = 'button';
    playBtn.className = 'episode-play-btn';
    playBtn.id = `ep-play-${ep.id}`;
    playBtn.textContent = prog ? `Resume · ${formatClock(prog.currentTime)}` : 'Listen tonight';
    playBtn.addEventListener('click', () => startEpisode(ep.id));

    const offBtn = document.createElement('button');
    offBtn.type = 'button';
    offBtn.className = `offline-btn${isCached ? ' cached' : ''}`;
    offBtn.textContent = isCached ? 'Saved offline ✓' : 'Save offline';
    if (!isCached) {
      offBtn.addEventListener('click', () => saveEpisodeOffline(ep, offBtn));
    } else {
      offBtn.disabled = true;
    }

    footer.append(playBtn, offBtn);
    card.appendChild(footer);
    frag.appendChild(card);
  }

  libraryGrid.replaceChildren(frag);
}

// --- Sleep Log & Insights ---
function renderSleepInsights() {
  const stats = getSleepInsights();
  sleepInsightsRoot.replaceChildren();

  if (stats.totalSessions === 0) {
    const empty = document.createElement('div');
    empty.className = 'empty-state';
    empty.innerHTML =
      'No sleep sessions logged yet.<br>Start any Portal or Night Library episode tonight — next time you open the app, you can tap a 1-second sleep rating to discover what helps you fall asleep fastest.';
    sleepInsightsRoot.appendChild(empty);
    return;
  }

  const stack = document.createElement('div');
  stack.className = 'insights-stack';

  const statGrid = document.createElement('div');
  statGrid.className = 'stat-grid';
  statGrid.innerHTML = `
    <div class="stat-tile">
      <span class="stat-val">${stats.totalSessions}</span>
      <span class="stat-lbl">Sessions logged</span>
    </div>
    <div class="stat-tile">
      <span class="stat-val">${stats.fastRate !== null ? `${stats.fastRate}%` : '—'}</span>
      <span class="stat-lbl">Fell asleep fast</span>
    </div>
    <div class="stat-tile">
      <span class="stat-val">${stats.avgBedtime || '—'}</span>
      <span class="stat-lbl">Typical bedtime</span>
    </div>
  `;
  stack.appendChild(statGrid);

  if (stats.topItems.length) {
    const bestPanel = document.createElement('section');
    bestPanel.className = 'insight-panel';
    const h3 = document.createElement('h3');
    h3.textContent = 'What works best for you';
    bestPanel.appendChild(h3);

    for (const item of stats.topItems) {
      const row = document.createElement('div');
      row.className = 'insight-row';
      const left = document.createElement('div');
      left.innerHTML = `<div>${item.title}</div><div class="insight-meta">${item.plays} night${item.plays === 1 ? '' : 's'}${item.fast ? ` · ${item.fast} fast sleep` : ''}</div>`;
      const goBtn = document.createElement('button');
      goBtn.type = 'button';
      goBtn.className = 'offline-btn';
      goBtn.textContent = 'Play';
      goBtn.addEventListener('click', () => {
        if (item.kind === 'episode') startEpisode(item.itemId);
        else startPortal(item.itemId);
      });
      row.append(left, goBtn);
      bestPanel.appendChild(row);
    }
    stack.appendChild(bestPanel);
  }

  const recentPanel = document.createElement('section');
  recentPanel.className = 'insight-panel';
  const rh3 = document.createElement('h3');
  rh3.textContent = 'Recent nights';
  recentPanel.appendChild(rh3);

  const ratingLabels = { fast: 'Fell asleep fast', slow: 'Took a while', awake: 'Still awake' };
  for (const entry of stats.recent) {
    const row = document.createElement('div');
    row.className = 'insight-row';
    const left = document.createElement('div');
    left.innerHTML = `<div>${entry.title}</div><div class="insight-meta">${formatRelativeDate(entry.startedAt)}</div>`;

    const badge = document.createElement('span');
    badge.className = `rating-pill${entry.rating ? ` ${entry.rating}` : ''}`;
    badge.textContent = entry.rating ? ratingLabels[entry.rating] : 'Unrated';
    row.append(left, badge);
    recentPanel.appendChild(row);
  }
  stack.appendChild(recentPanel);

  const footer = document.createElement('div');
  footer.className = 'log-footer-actions';
  const clearBtn = document.createElement('button');
  clearBtn.type = 'button';
  clearBtn.className = 'offline-btn';
  clearBtn.textContent = 'Clear sleep log';
  clearBtn.addEventListener('click', () => {
    clearSleepLog();
    renderCheckIn();
    renderSmartPick();
    renderSleepInsights();
  });
  footer.appendChild(clearBtn);
  stack.appendChild(footer);

  sleepInsightsRoot.appendChild(stack);
}

// --- Pre-Flight Pills ---
function bindTogglePill(pill) {
  pill.addEventListener('click', () => {
    const active = pill.classList.toggle('active');
    pill.setAttribute('aria-pressed', active ? 'true' : 'false');
  });
}

// --- Display & Audio Preferences ---
sessionModeSelect.innerHTML = modeSelect.innerHTML;
sessionOutputSelect.innerHTML = outputSelect.innerHTML;
sessionTimerSelect.innerHTML = sleepTimerSelect.innerHTML;

function loadPreferences() {
  try {
    const display = JSON.parse(localStorage.getItem('dream-display') || '{}');
    modeSelect.value = display.mode === 'immersive' ? 'immersive' : 'sleep';
    brightnessInput.value = String(Number(display.brightness) || 55);
    motionInput.checked = display.motion !== false; // default gentle animation ON when in Immersive
    breathModeSelect.value = ['off', '4-6', '4-7-8'].includes(display.breathMode) ? display.breathMode : 'off';
  } catch {}

  try {
    const audio = JSON.parse(localStorage.getItem('dream-audio') || '{}');
    const voice = Number.isFinite(audio.voiceMix) ? audio.voiceMix : 100;
    const bed = Number.isFinite(audio.bedMix) ? audio.bedMix : 100;
    const timer = Number.isFinite(audio.sleepTimer) ? audio.sleepTimer : 0;
    const out = audio.outputMode === 'speaker' ? 'speaker' : 'headphones';
    voiceMixInput.value = String(Math.max(0, Math.min(150, voice)));
    bedMixInput.value = String(Math.max(0, Math.min(150, bed)));
    sleepTimerSelect.value = String(timer);
    sessionTimerSelect.value = String(timer);
    outputSelect.value = out;
    sessionOutputSelect.value = out;
  } catch {}
}

function applyDisplay() {
  sessionModeSelect.value = modeSelect.value;
  night.dataset.mode = modeSelect.value;
  night.style.setProperty('--brightness', String(Number(brightnessInput.value) / 100));
  if (brightnessValue) brightnessValue.textContent = `${Number(brightnessInput.value)}%`;
  visualOptions.hidden = modeSelect.value === 'sleep';
  syncVisualsAndWakeLock();
  try {
    localStorage.setItem(
      'dream-display',
      JSON.stringify({
        mode: modeSelect.value,
        brightness: Number(brightnessInput.value),
        motion: motionInput.checked,
        breathMode: breathModeSelect.value,
      })
    );
  } catch {}
}

function applyAudioPrefs(updateTimer = false) {
  const voicePct = Number(voiceMixInput.value);
  const bedPct = Number(bedMixInput.value);
  const timerMins = Number(sleepTimerSelect.value) || 0;
  const outputMode = outputSelect.value === 'speaker' ? 'speaker' : 'headphones';

  voiceMixValue.textContent = `${voicePct}%`;
  bedMixValue.textContent = `${bedPct}%`;
  sessionTimerSelect.value = String(timerMins);
  sessionOutputSelect.value = outputMode;

  engine.setVoiceMix(voicePct / 100);
  engine.setBedMix(bedPct / 100);
  engine.setOutputMode(outputMode);
  if (updateTimer && engine.isPlaying) {
    engine.setSleepTimer(timerMins);
  }

  try {
    localStorage.setItem(
      'dream-audio',
      JSON.stringify({
        voiceMix: voicePct,
        bedMix: bedPct,
        sleepTimer: timerMins,
        outputMode,
      })
    );
  } catch {}
}

// --- Night Overlay Controls ---
function hideControls() {
  controls.hidden = true;
  veil.focus({ preventScroll: true });
}

function scheduleHide(delayMs = 6000) {
  clearTimeout(revealTimer);
  if (engine.isPaused) return;
  revealTimer = setTimeout(hideControls, delayMs);
}

function showControls() {
  controls.hidden = false;
  pauseBtn.focus({ preventScroll: true });
  scheduleHide(6000);
}

function openNight({ title, accent, isEpisode = false, soundscapeId = 'moon_bus' }) {
  destinationEl.textContent = title;
  night.style.setProperty('--glow', accent || '#7aa2f7');
  episodeControls.hidden = !isEpisode;
  if (isEpisode) {
    sessionSoundscapeSelect.value = soundscapeId || 'none';
  }
  controls.hidden = false;
  if (!night.open) night.showModal();
  syncVisualsAndWakeLock();
  scheduleHide(4000);
}

function startPortal(portalId) {
  if (engine.isPlaying && engine.sessionKind === 'portal' && engine.activePortalId === portalId) {
    engine.stop('Journey ended');
    return;
  }
  const portal = PORTAL_BY_ID[portalId];
  if (!portal) return;

  const preflights = {
    unwind: pillUnwind.classList.contains('active'),
    shuffle: pillShuffle.classList.contains('active'),
  };
  const timerMins = Number(sleepTimerSelect.value) || 0;

  recordSession({
    kind: 'portal',
    itemId: portal.id,
    soundscapeId: portal.id,
    title: portal.title,
    timerMinutes: timerMins,
    preflights,
  });

  engine.start(portalId, preflights, timerMins);
  openNight({
    title: `${portal.emoji} ${portal.title}`,
    accent: portal.accent,
    isEpisode: false,
    soundscapeId: portal.id,
  });
}

function startEpisode(episodeId) {
  const ep = EPISODE_BY_ID[episodeId];
  if (!ep) return;

  const chosen = librarySoundscapeSelect.value;
  const soundscapeId = chosen === 'default' ? ep.defaultSoundscape : chosen;
  const savedProg = getEpisodeProgress(ep.id);
  const timerMins = Number(sleepTimerSelect.value) || 0;

  recordSession({
    kind: 'episode',
    itemId: ep.id,
    soundscapeId,
    title: ep.title,
    timerMinutes: timerMins,
  });

  epElapsed.textContent = formatClock(savedProg?.currentTime || 0);
  epDuration.textContent = formatClock(savedProg?.duration || libraryManifest[ep.id]?.durationSec || ep.approxMin * 60);
  episodeScrubber.value = String(savedProg?.currentTime || 0);

  engine.startEpisode(ep.id, soundscapeId, {
    startAt: savedProg?.currentTime || 0,
    sleepTimerMinutes: timerMins,
  });

  openNight({
    title: `${ep.emoji} ${ep.title}`,
    accent: ep.accent,
    isEpisode: true,
    soundscapeId,
  });
}

// --- Event Wiring ---
modeSelect.addEventListener('change', applyDisplay);
brightnessInput.addEventListener('input', applyDisplay);
motionInput.addEventListener('change', applyDisplay);
breathModeSelect.addEventListener('change', applyDisplay);
sessionModeSelect.addEventListener('change', () => {
  modeSelect.value = sessionModeSelect.value;
  applyDisplay();
});

voiceMixInput.addEventListener('input', () => applyAudioPrefs(false));
bedMixInput.addEventListener('input', () => applyAudioPrefs(false));
outputSelect.addEventListener('change', () => applyAudioPrefs(false));
sessionOutputSelect.addEventListener('change', () => {
  outputSelect.value = sessionOutputSelect.value;
  applyAudioPrefs(false);
});
sleepTimerSelect.addEventListener('change', () => applyAudioPrefs(true));
sessionTimerSelect.addEventListener('change', () => {
  sleepTimerSelect.value = sessionTimerSelect.value;
  applyAudioPrefs(true);
});

sessionSoundscapeSelect.addEventListener('change', () => {
  const nextBed = sessionSoundscapeSelect.value;
  engine.switchSoundscape(nextBed);
  syncVisualsAndWakeLock();
});

episodeScrubber.addEventListener('pointerdown', () => {
  isScrubbing = true;
});
episodeScrubber.addEventListener('input', () => {
  epElapsed.textContent = formatClock(Number(episodeScrubber.value));
});
episodeScrubber.addEventListener('change', () => {
  isScrubbing = false;
  engine.seekEpisode(Number(episodeScrubber.value));
});
seekBackBtn.addEventListener('click', () => engine.seekEpisodeBy(-15));
seekFwdBtn.addEventListener('click', () => engine.seekEpisodeBy(15));

veil.addEventListener('click', showControls);
hideBtn.addEventListener('click', hideControls);
endBtn.addEventListener('click', () => engine.stop('Journey ended'));
pauseBtn.addEventListener('click', () => {
  engine.togglePause();
  if (engine.isPaused) clearTimeout(revealTimer);
  else scheduleHide(5000);
});

controls.addEventListener('pointerdown', () => scheduleHide(6000));
controls.addEventListener('keydown', () => scheduleHide(6000));
controls.addEventListener('input', () => scheduleHide(6000));

night.addEventListener('cancel', (event) => {
  event.preventDefault();
  showControls();
});

night.addEventListener('keydown', (event) => {
  if (event.code === 'Space' && event.target === veil) {
    event.preventDefault();
    engine.togglePause();
    showControls();
  }
});

// --- Register Offline Service Worker ---
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}

// --- Boot ---
populateSoundscapeSelects();
renderCategories();
renderSmartPick();
renderPortalCards();
renderCheckIn();
bindTogglePill(pillUnwind);
bindTogglePill(pillShuffle);
loadPreferences();
applyDisplay();
applyAudioPrefs(false);

Promise.all([loadLibraryManifest(), refreshCachedAudioSet()]).then(([manifest]) => {
  libraryManifest = manifest || {};
  renderLibraryCards();
});
