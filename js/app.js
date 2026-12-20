// Main UI controller for Dream Portals v3:
// Yoga Nidra, Savasana, guided meditation & Night Library,
// Sound Portals, Sleep Log, Voice Pace, Auto-Rewind, OLED Auto-Dim,
// Offline PWA caching, and Dream Portals+ browser preview.

import { PORTALS, PORTAL_BY_ID, NIGHT_WINDOWS } from './portals.js';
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
  updateSessionEnd,
  recordVoiceFeedback,
  dismissVoiceFeedback,
  getPendingVoiceFeedback,
  rateSession,
  dismissCheckIn,
  clearSleepLog,
  getPendingCheckIn,
  getSleepInsights,
  getSmartPick,
  getFavorites,
  toggleFavorite,
} from './sleep-log.js';
import {
  getMembership,
  isPro,
  isPortalLocked,
  isEpisodeLocked,
  startFreeTrial,
} from './membership.js';
import { DreamAudioEngine } from './audio-engine.js';
import { NightVisualEngine } from './visuals.js';

const AUDIO_CACHE_NAME = 'dream-portals-audio-v5';

// Active session tracking for immediate voice feedback (ask after one real listen)
let activeSessionId = null;
let activeListenedSec = 0;
let activeDurationSec = 0;
let listenTicker = null;

function startListenTicker() {
  stopListenTicker();
  listenTicker = setInterval(() => {
    if (engine.isPlaying && !engine.isPaused) activeListenedSec += 5;
  }, 5000);
}

function stopListenTicker() {
  if (listenTicker) clearInterval(listenTicker);
  listenTicker = null;
}

function finalizeActiveSession() {
  stopListenTicker();
  if (!activeSessionId) return;
  const completed =
    activeDurationSec > 0 && activeListenedSec >= Math.max(0, activeDurationSec - 8);
  updateSessionEnd(activeSessionId, { listenedSec: activeListenedSec, completed });
  activeSessionId = null;
  activeListenedSec = 0;
  activeDurationSec = 0;
}
const DEFAULT_PLUS_CONTEXT =
  'Unlock the full collection of Yoga Nidra, Savasana, guided meditation, and Night Library listens. Mix any voice with any soundscape, or listen to the voice alone.';

const PLAY_ICON_SVG =
  '<svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="6 4 20 12 6 20 6 4"/></svg>';
const LOCK_ICON_SVG =
  '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>';

const $ = (sel) => document.querySelector(sel);

// Navigation & main sections
const tabBtns = document.querySelectorAll('.tab-btn');
const views = {
  portals: $('#view-portals'),
  library: $('#view-library'),
  sleep: $('#view-sleep'),
};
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

// Membership modal & trigger
const plusTrigger = $('#plus-trigger');
const plusTriggerLabel = $('#plus-trigger-label');
const plusModal = $('#plus-modal');
const plusClose = $('#plus-close');
const plusContext = $('#plus-context');
const plusCta = $('#plus-cta');
const plusReassure = $('#plus-reassure');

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
const paceBtns = document.querySelectorAll('.pace-btn[data-speed]');
const sessionSoundscapeSelect = $('#sessionSoundscape');

const voiceMixInput = $('#voiceMix');
const bedMixInput = $('#bedMix');
const voiceMixValue = $('#voiceMixValue');
const bedMixValue = $('#bedMixValue');
const sleepTimerSelect = $('#sleepTimer');
const sessionTimerSelect = $('#sessionTimer');
const pauseBtn = $('#pause-btn');
const breathQuickBtn = $('#breath-quick');
const sessionClockEl = $('#session-clock');
const hideBtn = $('#hide');
const endBtn = $('#end');

const worldFilterBtns = [...document.querySelectorAll('#world-filters [data-world-filter]')];
const worldEmpty = $('#world-empty');
const surpriseBtn = $('#surprise-btn');
const librarySearchInput = $('#library-search');
const libraryEmpty = $('#library-empty');

const WORLD_MOODS = {
  midnight_tokyo: ['water', 'cabins'],
  norwegian_cabin: ['cabins', 'open'],
  underwater_hotel: ['water', 'cabins'],
  moon_bus: ['cabins', 'open'],
  rainforest: ['water', 'cabins'],
  sailboat: ['water', 'open'],
  desert_caravan: ['open'],
  airship: ['cabins', 'open'],
  lighthouse_watch: ['water', 'cabins'],
  attic_library: ['water', 'cabins'],
  snowpiercer: ['cabins'],
  lantern: ['water', 'open'],
  nebula_cruiser: ['open', 'cabins'],
};

let revealTimer = null;
let wakeLock = null;
let lastStatus = 'Ready for rest';
let activeTab = 'portals';
const practices = new Set(['Yoga Nidra', 'Meditation']);
const shelves = {
  meditations: {
    title: 'Meditations',
    note: 'Settle in with Yoga Nidra, Savasana, a body scan or guided breathing.',
    category: 'All',
  },
  library: {
    title: 'Stories & Ideas',
    note: 'Fall asleep to folklore, philosophy and quiet explorations of history, nature and space.',
    category: 'All',
  },
};
let shelf = shelves.library;
function belongsToShelf(category) {
  return practices.has(category) === (shelf === shelves.meditations);
}
let selectedWorldFilter = 'all';
let librarySearchQuery = '';
let voiceSpeed = 1;
let libraryManifest = {};
let isScrubbing = false;
let cachedAudioUrls = new Set();
let elapsedSessionSec = 0;
let sessionClockInterval = null;

function startSessionClock() {
  stopSessionClock();
  elapsedSessionSec = 0;
  if (sessionClockEl) sessionClockEl.textContent = '0:00';
  sessionClockInterval = setInterval(() => {
    if (engine.isPlaying && !engine.isPaused) {
      elapsedSessionSec += 1;
      if (sessionClockEl) sessionClockEl.textContent = formatClock(elapsedSessionSec);
    }
  }, 1000);
}

function stopSessionClock() {
  if (sessionClockInterval) clearInterval(sessionClockInterval);
  sessionClockInterval = null;
}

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
  const breathActive = breathModeSelect.value !== 'off';
  const active = engine.isPlaying && !engine.isPaused && night.open;
  night.dataset.breath = breathActive ? 'on' : 'off';
  syncWakeLock(active && (immersive || breathActive));

  if (active && (immersive || breathActive) && document.visibilityState === 'visible') {
    const portalId =
      engine.activeSoundscapeId && engine.activeSoundscapeId !== 'none'
        ? engine.activeSoundscapeId
        : engine.activePortalId || 'moon_bus';
    const accent =
      engine.sessionKind === 'episode' && engine.activeEpisodeId
        ? EPISODE_BY_ID[engine.activeEpisodeId]?.accent
        : PORTAL_BY_ID[portalId]?.accent;
    visuals.configure({
      sceneId: portalId,
      accent: accent || '#dec08a',
      animate: motionInput.checked,
      breathMode: breathModeSelect.value,
      breathOnly: !immersive,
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
    if (duration > 0) {
      activeDurationSec = duration;

    }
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
      renderMix();
      finalizeActiveSession();
      stopSessionClock();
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

// --- Dream Portals+ Membership UI ---
function updateMembershipBadge() {
  const m = getMembership();
  plusTrigger.classList.toggle('is-pro',m.tier === 'trial');
  plusTriggerLabel.textContent = m.tier === 'trial' ? m.daysLeft + 'd left' : 'Portals+';
}
function openPlusModal(contextText = DEFAULT_PLUS_CONTEXT) {
  const m = getMembership();
  plusContext.textContent = m.available ? contextText : m.daysLeft
    ? `You have ${m.daysLeft} days left on this browser. Enjoy the full collection.`
    : 'Your preview has ended. You can keep seven worlds and eight library sessions free.';
  plusCta.textContent = m.available ? 'Start 30-day preview' : 'Back to listening';
  plusReassure.textContent = 'No card, charges or automatic renewal. This preview is saved in this browser only.';
  if (!plusModal.open) plusModal.showModal();
}
function refreshMembershipViews(statusMessage) {
  updateMembershipBadge();
  renderSmartPick();
  renderPortalCards();
  renderLibraryCards();
  if (statusMessage) setStatus(statusMessage);
}

function switchTab(tabId) {
  activeTab = tabId;
  tabBtns.forEach((btn) => {
    const active = btn.dataset.tab === tabId;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-selected', active ? 'true' : 'false');
  });
  Object.entries(views).forEach(([key, el]) => {
    el.hidden = key !== (shelves[tabId] ? 'library' : tabId);
  });
  renderMix();
  if (tabId === 'sleep') renderSleepInsights();
  if (shelves[tabId]) {
    shelf = shelves[tabId];
    views.library.setAttribute('aria-labelledby', 'tab-' + tabId);
    $('#listen-heading').textContent = shelf.title;
    $('#listen-note').textContent = shelf.note;
    libraryGrid.setAttribute('aria-label', shelf.title);
    if (librarySearchInput) {
      librarySearchInput.placeholder =
        tabId === 'meditations'
          ? 'Search Yoga Nidra, Savasana, breathing…'
          : 'Search stories, philosophy, history, space…';
    }
    renderCategories();
    renderLibraryCards();
  }
}

tabBtns.forEach((btn) => {
  btn.addEventListener('click', () => switchTab(btn.dataset.tab));
});

tabBtns.forEach((button,i) => button.addEventListener('keydown',e=>{
  if(!['ArrowLeft','ArrowRight'].includes(e.key)) return;
  e.preventDefault();
  const target=tabBtns[(i+(e.key==='ArrowRight'?1:tabBtns.length-1))%tabBtns.length];
  target.focus();
  target.click();
}));

// --- Check-In Banner ---
function renderCheckIn() {
  // Immediate voice feedback comes first: catch a bad voice after one session,
  // not several nights later. Sleep-outcome check-in follows after.
  const pendingVoice = !engine.isPlaying ? getPendingVoiceFeedback() : null;
  if (pendingVoice) {
    checkinCard.hidden = false;
    checkinCard.replaceChildren();

    const head = document.createElement('div');
    head.className = 'checkin-head';
    const left = document.createElement('div');
    const title = document.createElement('p');
    title.className = 'checkin-title';
    title.textContent = 'How did that voice feel?';
    const sub = document.createElement('p');
    sub.className = 'checkin-sub';
    sub.textContent = `"${pendingVoice.title}" · One tap helps pick better nights`;
    left.append(title, sub);
    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'checkin-close';
    closeBtn.setAttribute('aria-label', 'Dismiss voice feedback');
    closeBtn.textContent = '×';
    closeBtn.addEventListener('click', () => {
      dismissVoiceFeedback(pendingVoice.id);
      renderCheckIn();
    });
    head.append(left, closeBtn);

    const actions = document.createElement('div');
    actions.className = 'checkin-actions';
    [
      ['soothing', 'Soothing'],
      ['okay', 'Okay'],
      ['harsh', 'Too harsh'],
      ['fast', 'Too fast'],
      ['pauses', 'Pauses weird'],
      ['clinical', 'Too clinical'],
    ].forEach(([feeling, label]) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn-secondary';
      btn.textContent = label;
      btn.addEventListener('click', () => {
        recordVoiceFeedback(pendingVoice.id, feeling);
        renderCheckIn();
        renderSmartPick();
        if (activeTab === 'sleep') renderSleepInsights();
      });
      actions.appendChild(btn);
    });

    checkinCard.append(head, actions);
    return;
  }

  const pending = getPendingCheckIn();
  if (!pending || engine.isPlaying) {
    checkinCard.hidden = true;
    checkinCard.replaceChildren();
    return;
  }

  checkinCard.hidden = false;
  checkinCard.replaceChildren();

  const head = document.createElement('div');
  head.className = 'checkin-head';

  const left = document.createElement('div');
  const title = document.createElement('p');
  title.className = 'checkin-title';
  title.textContent = `How did "${pending.title}" work for you?`;
  const sub = document.createElement('p');
  sub.className = 'checkin-sub';
  sub.textContent = `Started ${formatRelativeDate(pending.startedAt)} · Tap to help choose tonight’s pick`;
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
    btn.className = 'btn-secondary';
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

// --- Tonight’s Pick ---
function renderSmartPick() {
  const { portal, reason } = getSmartPick();
  smartPickSlot.hidden = getFavorites().size === 0 || portal.id === featured.id;
  const locked = isPortalLocked(portal.id);
  smartPickSlot.replaceChildren();
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'smart-pick';
  btn.style.setProperty('--portal-accent', portal.accent);
  btn.innerHTML = `
    <span>
      <span class="smart-pick-eyebrow">Tonight’s Pick</span>
      <span class="smart-pick-title">${portal.emoji} ${portal.title}</span>
      <span class="smart-pick-reason">${reason}</span>
    </span>
    <span class="smart-pick-go">${locked ? `${LOCK_ICON_SVG} Unlock` : `${PLAY_ICON_SVG} Drift`}</span>
  `;
  btn.addEventListener('click', () => startPortal(portal.id));
  smartPickSlot.appendChild(btn);
}

// --- Portal Cards (with Favorites pinned to top & mood filtering) ---
function renderPortalCards() {
  const favs = getFavorites();
  const starred = favs.has('portal:' + featured.id);
  const favorite = $('#feature-fav');
  favorite.setAttribute('aria-label', (starred ? 'Remove ' : 'Add ') + featured.title + ' favorite');
  favorite.setAttribute('aria-pressed', String(starred));
  favorite.textContent = starred ? '★' : '☆';

  const sorted = [...PORTALS].sort((a, b) => {
    const af = favs.has(`portal:${a.id}`) ? 1 : 0;
    const bf = favs.has(`portal:${b.id}`) ? 1 : 0;
    if (bf !== af) return bf - af;
    const al = isPortalLocked(a.id) ? 1 : 0;
    const bl = isPortalLocked(b.id) ? 1 : 0;
    return al - bl;
  });

  const filtered = sorted.filter((portal) => {
    if (selectedWorldFilter === 'all' && portal.id === featured.id) return false;
    if (selectedWorldFilter === 'saved') return favs.has(`portal:${portal.id}`);
    if (selectedWorldFilter !== 'all') {
      return (WORLD_MOODS[portal.id] || []).includes(selectedWorldFilter);
    }
    return true;
  });

  const frag = document.createDocumentFragment();
  for (const portal of filtered) {
    const isFav = favs.has(`portal:${portal.id}`);
    const locked = isPortalLocked(portal.id);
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

    const media = document.createElement('span');
    media.className = 'world-media';

    const art = document.createElement('img');
    art.alt = '';
    art.loading = 'lazy';
    art.src = 'covers/' + portal.id + '.webp';
    media.appendChild(art);

    if (locked) {
      const tier = document.createElement('span');
      tier.className = 'world-tier-badge';
      tier.textContent = 'Plus';
      media.appendChild(tier);
    }

    const info = document.createElement('span');
    info.className = 'portal-info';

    const headLine = document.createElement('span');
    headLine.className = 'portal-head-line';

    const title = document.createElement('span');
    title.className = 'portal-title';
    title.textContent = portal.title;
    headLine.appendChild(title);

    const sub = document.createElement('span');
    sub.className = 'portal-sub';
    sub.textContent = portal.subtitle;

    info.append(headLine, sub);

    const indicator = document.createElement('span');
    indicator.className = `world-play${locked ? ' is-locked' : ''}`;
    indicator.setAttribute('aria-hidden', 'true');
    indicator.innerHTML = locked ? LOCK_ICON_SVG : PLAY_ICON_SVG;

    btn.append(media, info, indicator);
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
  if (worldEmpty) worldEmpty.hidden = filtered.length > 0;
}

// --- Night Library Controls & Cards ---
function populateSoundscapeSelects() {
  const baseOptions = [
    { value: 'default', label: 'Matched to session' },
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
  const favs = getFavorites();
  const favCount = EPISODES.filter((e) => belongsToShelf(e.category) && favs.has(`episode:${e.id}`)).length;
  const cats = ['All', 'Favorites', ...LIBRARY_CATEGORIES.filter((c) => c !== 'All' && belongsToShelf(c))];
  const frag = document.createDocumentFragment();
  for (const cat of cats) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `cat-chip${shelf.category === cat ? ' active' : ''}`;
    btn.textContent = cat === 'Favorites' && favCount > 0 ? `Favorites · ${favCount}` : cat;
    btn.setAttribute('aria-pressed', String(shelf.category === cat));
    btn.addEventListener('click', () => {
      shelf.category = cat;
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
    const cache = await caches.open(AUDIO_CACHE_NAME);
    const keys = await cache.keys();
    for (const req of keys) {
      cachedAudioUrls.add(new URL(req.url).pathname);
    }
  } catch {}
}

async function saveEpisodeOffline(episode, btn) {
  if (!isPro()) {
    openPlusModal(
      'Save any Yoga Nidra, meditation, or Night Library episode for true Airplane Mode offline playback with Dream Portals+.'
    );
    return;
  }
  if (!('caches' in window)) {
    setStatus('Offline storage not supported in this browser');
    return;
  }
  btn.disabled = true;
  btn.textContent = 'Saving...';
  try {
    const cache = await caches.open(AUDIO_CACHE_NAME);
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
  const pro = isPro();
  const progressMap = getAllEpisodeProgress();
  const q = librarySearchQuery.trim().toLowerCase();
  const filtered = EPISODES.filter((e) => {
    if (!belongsToShelf(e.category)) return false;
    const matchesCat =
      shelf.category === 'All'
        ? true
        : shelf.category === 'Favorites'
          ? favs.has(`episode:${e.id}`)
          : e.category === shelf.category;
    if (!matchesCat) return false;
    if (!q) return true;
    return `${e.title} ${e.subtitle} ${e.category}`.toLowerCase().includes(q);
  }).sort((a, b) => {
    const af = favs.has(`episode:${a.id}`) ? 1 : 0;
    const bf = favs.has(`episode:${b.id}`) ? 1 : 0;
    return bf - af || Number(isEpisodeLocked(a.id)) - Number(isEpisodeLocked(b.id));
  });

  const frag = document.createDocumentFragment();
  for (const ep of filtered) {
    const isFav = favs.has(`episode:${ep.id}`);
    const locked = isEpisodeLocked(ep.id);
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
    card.dataset.category = ep.category;
    card.style.setProperty('--portal-accent', ep.accent);

    const top = document.createElement('div');
    top.className = 'episode-top';

    const copy = document.createElement('div');
    copy.className = 'episode-copy';

    const metaLine = document.createElement('div');
    metaLine.className = 'episode-meta-line';

    const catTag = document.createElement('span');
    catTag.className = 'cat-tag';
    catTag.textContent = ep.category;
    metaLine.appendChild(catTag);

    const sep1 = document.createElement('span');
    sep1.setAttribute('aria-hidden', 'true');
    sep1.textContent = '·';
    const durEl = document.createElement('span');
    durEl.textContent = durLabel;

    metaLine.append(sep1, durEl);

    if (!pro) {
      const tier = document.createElement('span');
      tier.className = `tier-tag ${locked ? 'is-plus' : 'is-free'}`;
      tier.textContent = locked ? 'Plus' : 'Free';
      metaLine.appendChild(tier);
    }

    const title = document.createElement('h2');
    title.className = 'episode-title';
    title.textContent = ep.title;

    const desc = document.createElement('p');
    desc.className = 'episode-desc';
    desc.textContent = ep.subtitle;

    copy.append(metaLine, title, desc);

    const favBtn = document.createElement('button');
    favBtn.type = 'button';
    favBtn.className = `fav-btn${isFav ? ' is-fav' : ''}`;
    favBtn.setAttribute('aria-label', `${isFav ? 'Remove' : 'Add'} ${ep.title} favorite`);
    favBtn.setAttribute('aria-pressed', isFav ? 'true' : 'false');
    favBtn.textContent = isFav ? '★' : '☆';
    favBtn.addEventListener('click', () => {
      toggleFavorite(`episode:${ep.id}`);
      renderCategories();
      renderLibraryCards();
    });

    const art = document.createElement('img');
    art.alt = '';
    art.loading = 'lazy';
    art.src = coverFor(ep);
    top.append(art, copy, favBtn);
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
    playBtn.className = `episode-play-btn${locked ? ' is-locked' : ''}`;
    playBtn.id = `ep-play-${ep.id}`;
    if (locked) {
      playBtn.innerHTML = `${LOCK_ICON_SVG}<span>Unlock with Plus</span>`;
    } else if (prog) {
      playBtn.innerHTML = `${PLAY_ICON_SVG}<span>Resume · ${formatClock(prog.currentTime)}</span>`;
    } else {
      const label =
        ep.category === 'Yoga Nidra' || ep.category === 'Meditation' ? 'Begin session' : 'Listen tonight';
      playBtn.innerHTML = `${PLAY_ICON_SVG}<span>${label}</span>`;
    }
    playBtn.addEventListener('click', () => startEpisode(ep.id));

    const offBtn = document.createElement('button');
    offBtn.type = 'button';
    offBtn.className = `offline-btn${isCached ? ' cached' : ''}`;
    if (!pro) {
      offBtn.textContent = 'Offline · Plus';
      offBtn.addEventListener('click', () => saveEpisodeOffline(ep, offBtn));
    } else if (isCached) {
      offBtn.textContent = 'Saved offline ✓';
      offBtn.disabled = true;
    } else {
      offBtn.textContent = 'Save offline';
      offBtn.addEventListener('click', () => saveEpisodeOffline(ep, offBtn));
    }

    footer.append(playBtn, offBtn);
    card.appendChild(footer);
    frag.appendChild(card);
  }

  libraryGrid.replaceChildren(frag);
  if (libraryEmpty) {
    libraryEmpty.hidden = filtered.length > 0;
    libraryEmpty.textContent =
      shelf.category === 'Favorites' && !q
        ? `No favorites in ${shelf.title} yet. Tap the star on any session to save it here.`
        : `No sessions in ${shelf.title} match that search. Try clearing the search or choosing another topic.`;
  }
}

// --- Sleep Log & Insights ---
function renderSleepInsights() {
  const stats = getSleepInsights();
  sleepInsightsRoot.replaceChildren();

  if (stats.totalSessions === 0) {
    const empty = document.createElement('div');
    empty.className = 'empty-state empty-sleep';
    empty.innerHTML = `
      <span class="empty-moon" aria-hidden="true">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
          <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
        </svg>
      </span>
      <h3>Your nights, remembered softly</h3>
      <p>Start any Sleep Portal, Meditation, or Stories &amp; Ideas session tonight. Next time you open Dream Portals, a one-tap morning check-in helps surface what helps you fall asleep fastest.</p>
      <div class="empty-actions">
        <button type="button" class="btn-secondary" data-jump="portals">Portals</button>
        <button type="button" class="btn-secondary" data-jump="meditations">Meditations</button>
        <button type="button" class="btn-secondary" data-jump="library">Stories &amp; Ideas</button>
      </div>
    `;
    empty.querySelectorAll('[data-jump]').forEach((btn) => {
      btn.addEventListener('click', () => switchTab(btn.dataset.jump));
    });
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
      left.textContent = item.title;
      const meta = document.createElement('div');
      meta.className = 'insight-meta';
      meta.textContent = item.plays+' sessions · '+item.fast+' quick rests';
      left.append(meta);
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
    left.textContent = entry.title;
    const meta = document.createElement('div');
    meta.className = 'insight-meta';
    meta.textContent = formatRelativeDate(entry.startedAt);
    left.append(meta);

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
    if (!confirm('Clear the sleep history on this device?')) return;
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

function syncVoicePaceButtons() {
  paceBtns.forEach((btn) => {
    const active = Math.abs(Number(btn.dataset.speed) - voiceSpeed) < 0.01;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-pressed', active ? 'true' : 'false');
  });
}

function loadPreferences() {
  try {
    const display = JSON.parse(localStorage.getItem('dream-display') || '{}');
    modeSelect.value = display.mode === 'immersive' ? 'immersive' : 'sleep';
    brightnessInput.value = String(Number(display.brightness) || 55);
    motionInput.checked = display.motion !== false;
    breathModeSelect.value = ['off', '4-6', '4-7-8'].includes(display.breathMode) ? display.breathMode : 'off';
  } catch {}

  try {
    const audio = JSON.parse(localStorage.getItem('dream-audio') || '{}');
    const voice = Number.isFinite(audio.voiceMix) ? audio.voiceMix : 100;
    const bed = Number.isFinite(audio.bedMix) ? audio.bedMix : 100;
    const timer = Number.isFinite(audio.sleepTimer) ? audio.sleepTimer : 0;
    const out = audio.outputMode === 'speaker' ? 'speaker' : 'headphones';
    const speed = [0.85, 0.92, 1].includes(Number(audio.voiceSpeed)) ? Number(audio.voiceSpeed) : 1;
    voiceMixInput.value = String(Math.max(0, Math.min(150, voice)));
    bedMixInput.value = String(Math.max(0, Math.min(150, bed)));
    sleepTimerSelect.value = String(timer);
    sessionTimerSelect.value = String(timer);
    outputSelect.value = out;
    sessionOutputSelect.value = out;
    voiceSpeed = speed;
    $('#tone').value = ['velvet','clear'].includes(audio.tone) ? audio.tone : 'natural';
  } catch {}
  syncVoicePaceButtons();
}

function syncBreathQuickBtn() {
  if (!breathQuickBtn) return;
  const mode = breathModeSelect.value;
  const active = mode !== 'off';
  breathQuickBtn.classList.toggle('active', active);
  breathQuickBtn.setAttribute('aria-pressed', String(active));
  breathQuickBtn.textContent = mode === '4-6' ? '4–6' : mode === '4-7-8' ? '4–7–8' : 'Breath';
}

function applyDisplay() {
  sessionModeSelect.value = modeSelect.value;
  night.dataset.mode = modeSelect.value;
  night.style.setProperty('--brightness', String(Number(brightnessInput.value) / 100));
  if (brightnessValue) brightnessValue.textContent = `${Number(brightnessInput.value)}%`;
  visualOptions.hidden = modeSelect.value === 'sleep';
  syncBreathQuickBtn();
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
  const tone = $('#tone').value;
  $('#timer-open span').textContent = Number(sleepTimerSelect.value) ? sleepTimerSelect.value+' min' : 'Timer';
  engine.setTone(tone);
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
  engine.setVoiceSpeed(voiceSpeed);
  if (updateTimer && engine.isPlaying) {
    engine.setSleepTimer(timerMins || (soundsOnly && engine.sessionKind === 'portal' ? 30 : 0));
  }

  try {
    localStorage.setItem(
      'dream-audio',
      JSON.stringify({
        tone,
        voiceMix: voicePct,
        bedMix: bedPct,
        sleepTimer: timerMins,
        outputMode,
        voiceSpeed,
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
  if (engine.isPaused || $('#fine').open || isScrubbing) return;
  revealTimer = setTimeout(hideControls, delayMs);
}

function showControls() {
  controls.hidden = false;
  pauseBtn.focus({ preventScroll: true });
  scheduleHide(6000);
}

function openNight({ title, accent, isEpisode = false, soundscapeId = 'moon_bus' }) {
  destinationEl.textContent = title;
  const ambientOnly = soundsOnly && !isEpisode;
  $('#playing-cover').src = isEpisode ? coverFor(EPISODE_BY_ID[engine.activeEpisodeId]) : 'covers/'+soundscapeId+'.webp';
  $('#tone-wrap').hidden = ambientOnly;
  voiceMixInput.closest('label').hidden = ambientOnly;
  $('#save-mix').textContent = 'Save this mix';
  $('#fine').open = false;
  controls.scrollTop=0;
  night.style.setProperty('--glow', accent || '#dec08a');
  episodeControls.hidden = !isEpisode;
  if (isEpisode) {
    sessionSoundscapeSelect.value = soundscapeId || 'none';
  }
  controls.hidden = false;
  if (!night.open) night.showModal();
  startSessionClock();
  syncBreathQuickBtn();
  syncVisualsAndWakeLock();
  scheduleHide(10000);
}

function startPortal(portalId) {
  if (engine.isPlaying && engine.sessionKind === 'portal' && engine.activePortalId === portalId) {
    engine.stop('Journey ended');
    return;
  }
  const portal = PORTAL_BY_ID[portalId];
  if (!portal) return;

  if (isPortalLocked(portal.id)) {
    openPlusModal(
      `Unlock "${portal.title}" and all ${PORTALS.length} sleep soundscapes, with separate voice and ambience controls.`
    );
    return;
  }

  const preflights = {
    soundsOnly,
    unwind: !soundsOnly && pillUnwind.classList.contains('active'),
    shuffle: !soundsOnly && pillShuffle.classList.contains('active'),
  };
  const timerMins = Number(sleepTimerSelect.value) || 0;

  const portalSession = recordSession({
    kind: 'portal',
    itemId: portal.id,
    soundscapeId: portal.id,
    title: portal.title,
    timerMinutes: timerMins || (soundsOnly ? 30 : 0),
    preflights,
    voiceLabel: soundsOnly ? null : 'Soft female guide',
    voiceSpeed,
    outputMode: outputSelect.value === 'speaker' ? 'speaker' : 'headphones',
  });
  activeSessionId = portalSession.id;
  activeListenedSec = 0;
  activeDurationSec = 0;
  startListenTicker();

  if(soundsOnly && Number(bedMixInput.value) === 0) bedMixInput.value = '70';
  if(!soundsOnly && !Number(voiceMixInput.value)) voiceMixInput.value='85';
  applyAudioPrefs();
  engine.start(portalId, preflights, timerMins || (soundsOnly ? 30 : 0));
  openNight({
    title: portal.title,
    accent: portal.accent,
    isEpisode: false,
    soundscapeId: portal.id,
  });
}

function startEpisode(episodeId) {
  const ep = EPISODE_BY_ID[episodeId];
  if (!ep) return;

  if (isEpisodeLocked(ep.id)) {
    openPlusModal(
      `Unlock "${ep.title}" and all 20 Yoga Nidra, Savasana, guided meditation, and Night Library sessions.`
    );
    return;
  }

  const chosen = librarySoundscapeSelect.value;
  const soundscapeId = chosen === 'default' ? ep.defaultSoundscape : chosen;
  const savedProg = getEpisodeProgress(ep.id);
  const timerMins = Number(sleepTimerSelect.value) || 0;

  // Bedside Auto-Rewind: pull back 2m on long resumes so you never lose the thread
  let startAt = savedProg?.currentTime || 0;
  let resumeNote = '';
  if (startAt > 150) {
    startAt = Math.max(0, startAt - 120);
    resumeNote = 'Resuming 2m back so you never lose the thread';
  } else if (startAt > 20) {
    startAt = Math.max(0, startAt - 15);
    resumeNote = 'Resuming 15s back for a gentle re-entry';
  }

  const episodeSession = recordSession({
    kind: 'episode',
    itemId: ep.id,
    soundscapeId,
    title: ep.title,
    timerMinutes: timerMins,
    voiceLabel: ep.voiceLabel,
    voiceSpeed,
    outputMode: outputSelect.value === 'speaker' ? 'speaker' : 'headphones',
  });
  activeSessionId = episodeSession.id;
  activeListenedSec = 0;
  activeDurationSec = libraryManifest[ep.id]?.durationSec || ep.approxMin * 60;
  startListenTicker();

  epElapsed.textContent = formatClock(startAt);
  epDuration.textContent = formatClock(savedProg?.duration || libraryManifest[ep.id]?.durationSec || ep.approxMin * 60);
  episodeScrubber.value = String(Math.floor(startAt));

  if (!Number(voiceMixInput.value) && (soundscapeId==='none'|| !Number(bedMixInput.value))) {
    voiceMixInput.value='85';
    applyAudioPrefs();
  }
  engine.startEpisode(ep.id, soundscapeId, {
    startAt,
    sleepTimerMinutes: timerMins,
  });
  engine.setVoiceSpeed(voiceSpeed);

  openNight({
    title: ep.title,
    accent: ep.accent,
    isEpisode: true,
    soundscapeId,
  });

  if (resumeNote) setStatus(resumeNote);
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

paceBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    voiceSpeed = Number(btn.dataset.speed) || 1;
    syncVoicePaceButtons();
    applyAudioPrefs(false);
  });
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
endBtn.addEventListener('click', () => engine.stop('Session ended'));
pauseBtn.addEventListener('click', () => {
  engine.togglePause();
  if (engine.isPaused) clearTimeout(revealTimer);
  else scheduleHide(5000);
});

if (breathQuickBtn) {
  breathQuickBtn.addEventListener('click', () => {
    const order = ['off', '4-6', '4-7-8'];
    const idx = order.indexOf(breathModeSelect.value);
    breathModeSelect.value = order[(idx + 1) % order.length];
    applyDisplay();
    scheduleHide(6000);
  });
}

worldFilterBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    selectedWorldFilter = btn.dataset.worldFilter || 'all';
    worldFilterBtns.forEach((b) => {
      const active = b === btn;
      b.classList.toggle('active', active);
      b.setAttribute('aria-pressed', String(active));
    });
    renderPortalCards();
  });
});

if (surpriseBtn) {
  surpriseBtn.addEventListener('click', () => {
    const available = PORTALS.filter((p) => !isPortalLocked(p.id));
    if (!available.length) return;
    const pick = available[Math.floor(Math.random() * available.length)];
    startPortal(pick.id);
  });
}

if (librarySearchInput) {
  librarySearchInput.addEventListener('input', () => {
    librarySearchQuery = librarySearchInput.value;
    renderLibraryCards();
  });
}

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

// Dream Portals+ modal events
plusTrigger.addEventListener('click', () => openPlusModal());
plusClose.addEventListener('click', () => plusModal.close());
plusModal.addEventListener('click', (event) => {
  if (event.target === plusModal) plusModal.close();
});

plusCta.addEventListener('click', () => {
  if (getMembership().available && !startFreeTrial()) {
    plusReassure.textContent='Allow local browser storage to start your preview.';
    return;
  }
  plusModal.close();
  refreshMembershipViews();
});
document.addEventListener('visibilitychange', () => {
  if(!document.hidden && !engine.isPlaying) { refreshMembershipViews(); renderCheckIn(); }
});

function coverFor(ep) {
  const image = ep.defaultSoundscape === 'none' ? (ep.category === 'Meditation' ? 'sailboat' : 'airship') : ep.defaultSoundscape;
  return 'covers/' + image + '.webp';
}

let soundsOnly = false;
const windowButtons = [...document.querySelectorAll('#window-picker button')];
const feature = $('#feature');
let featured = NIGHT_WINDOWS[0];
function showWindow(id) {
  featured = NIGHT_WINDOWS.find(item => item.id === id) || NIGHT_WINDOWS[0];
  feature.dataset.world = featured.id;
  feature.style.setProperty('--accent', featured.accent);
  feature.style.backgroundImage = 'url("covers/' + featured.id + '.webp")';
  $('#featured-title').textContent = featured.title;
  $('.feature-copy p').textContent = soundsOnly ? featured.subtitle : featured.description;
  for (const button of windowButtons) {
    button.setAttribute('aria-pressed', String(button.dataset.world === featured.id));
  }
}
for (const button of windowButtons) {
  button.onclick = () => {
    showWindow(button.dataset.world);
    const url = new URL(location.href);
    url.searchParams.set('world', featured.id);
    history.replaceState(null, '', url);
    renderPortalCards();
    renderSmartPick();
  };
}
$('#feature-fav').onclick = () => {
  toggleFavorite('portal:' + featured.id);
  renderPortalCards();
  renderSmartPick();
};
showWindow(new URLSearchParams(location.search).get('world'));

function changeJourneyMode(ambient) {
  soundsOnly = ambient;
  $('.feature-copy p').textContent = ambient ? featured.subtitle : featured.description;
  $('#narrated').setAttribute('aria-pressed', String(!ambient));
  $('#ambient').setAttribute('aria-pressed', String(ambient));
  $('#ambient-note').hidden = !ambient;
  $('#board span').textContent = ambient ? 'Play sounds' : 'Play journey';
  $('.toggles').hidden = ambient;
  $('#preferences h3').hidden = ambient;
}
$('#ambient').onclick = () => changeJourneyMode(true);
$('#narrated').onclick = () => changeJourneyMode(false);
$('#tone').onchange = () => applyAudioPrefs();
$('#board').onclick = () => startPortal(featured.id);
$('#fine').ontoggle = () => scheduleHide(7000);
for(const button of document.querySelectorAll('#timer-open,.quiet-footer .settings-btn,.world-head .settings-btn')) {
  button.onclick = () => $('#preferences').showModal();
}

const MIX_KEY = 'dream-saved-mix-v1';
function readMix() {
  try { return JSON.parse(localStorage.getItem(MIX_KEY)); } catch { return null; }
}
function renderMix() {
  const mix = readMix();
  const item = mix && (mix.episode ? EPISODE_BY_ID[mix.id] : PORTAL_BY_ID[mix.id]);
  $('#saved').hidden = !item || activeTab !== 'portals';
  if (item) $('#replay').textContent = '▶   My mix  ·  ' + item.title + (mix.ambient ? '  ·  Sounds only' : '');
}
$('#save-mix').onclick = () => {
  const episode = engine.sessionKind === 'episode';
  const mix = {
    episode, id:episode ? engine.activeEpisodeId : engine.activePortalId,
    bed:engine.activeSoundscapeId, ambient:!episode && soundsOnly,
    tone:$('#tone').value, timer:sleepTimerSelect.value, output:outputSelect.value,
    voice:voiceMixInput.value, ambience:bedMixInput.value, speed:voiceSpeed,
    display:modeSelect.value, unwind:pillUnwind.classList.contains('active'), shuffle:pillShuffle.classList.contains('active'),
  };
  try {
    localStorage.setItem(MIX_KEY,JSON.stringify(mix));
    $('#save-mix').textContent = 'Saved to Portals';
    renderMix();
  } catch { $('#save-mix').textContent = 'Storage unavailable'; }
};
$('#forget').onclick = () => {
  localStorage.removeItem(MIX_KEY);
  renderMix();
};
$('#replay').onclick = () => {
  const mix = readMix();
  if(!mix) return;
  if(mix.episode ? isEpisodeLocked(mix.id) : isPortalLocked(mix.id)) return openPlusModal();
  changeJourneyMode(mix.ambient);
  voiceMixInput.value = mix.voice;
  bedMixInput.value = mix.ambience;
  sleepTimerSelect.value = mix.timer;
  outputSelect.value = mix.output;
  modeSelect.value = mix.display;
  $('#tone').value = mix.tone;
  voiceSpeed = mix.speed;
  syncVoicePaceButtons();
  for (const [pill,value] of [[pillUnwind,mix.unwind],[pillShuffle,mix.shuffle]]) {
    pill.classList.toggle('active',!!value);
    pill.setAttribute('aria-pressed',String(!!value));
  }
  applyDisplay();
  applyAudioPrefs();
  if(mix.episode) {
    const old = librarySoundscapeSelect.value;
    librarySoundscapeSelect.value = mix.bed;
    startEpisode(mix.id);
    librarySoundscapeSelect.value = old;
  } else startPortal(mix.id);
};

// --- Register Offline Service Worker ---
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}

// --- Boot ---
updateMembershipBadge();
populateSoundscapeSelects();
renderSmartPick();
renderPortalCards();
renderCheckIn();
bindTogglePill(pillUnwind);
bindTogglePill(pillShuffle);
loadPreferences();
applyDisplay();
applyAudioPrefs(false);
switchTab('portals');

Promise.all([loadLibraryManifest(), refreshCachedAudioSet()]).then(([manifest]) => {
  libraryManifest = manifest || {};
  renderLibraryCards();
});
