// Main UI controller for Dream Portals v3:
// Yoga Nidra, Savasana, guided meditation & Night Library,
// Sound Portals, Sleep Log, Voice Pace, Auto-Rewind, OLED Auto-Dim,
// Offline PWA caching, and Dream Portals+ Stripe-ready Membership.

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
  PLANS,
  getMembership,
  isPro,
  isPortalLocked,
  isEpisodeLocked,
  startFreeTrial,
  redeemPassCode,
  getCheckoutUrl,
  checkUrlUnlock,
} from './membership.js';
import { DreamAudioEngine } from './audio-engine.js';
import { NightVisualEngine } from './visuals.js';

const AUDIO_CACHE_NAME = 'dream-portals-audio-v4';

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
  'Unlock the full collection of Yoga Nidra, Savasana, guided meditation, and Night Library listens. Mix any voice with any soundscape, or listen to the voice alone. No ads.';

const PLAY_ICON_SVG =
  '<svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="6 4 20 12 6 20 6 4"/></svg>';
const LOCK_ICON_SVG =
  '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>';

const $ = (sel) => document.querySelector(sel);

// Navigation & main sections
const tabBtns = document.querySelectorAll('.tab-btn');
const moodBtns = document.querySelectorAll('.mood-card[data-mood]');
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

// Membership modal & trigger
const plusTrigger = $('#plus-trigger');
const plusTriggerLabel = $('#plus-trigger-label');
const plusModal = $('#plus-modal');
const plusClose = $('#plus-close');
const plusContext = $('#plus-context');
const planGrid = $('#plan-grid');
const plusCta = $('#plus-cta');
const plusReassure = $('#plus-reassure');
const redeemForm = $('#redeem-form');
const redeemInput = $('#redeem-input');
const redeemMsg = $('#redeem-msg');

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
const hideBtn = $('#hide');
const endBtn = $('#end');

let revealTimer = null;
let wakeLock = null;
let lastStatus = 'Ready for rest';
let activeTab = 'library';
let selectedCategory = 'All';
let selectedPlanId = 'annual';
let voiceSpeed = 1;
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
      activeListenedSec = Math.max(activeListenedSec, currentTime);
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
      finalizeActiveSession();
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
  if (m.tier === 'pro') {
    plusTrigger.classList.add('is-pro');
    plusTriggerLabel.textContent = 'Plus Active';
  } else if (m.tier === 'trial') {
    plusTrigger.classList.add('is-pro');
    plusTriggerLabel.textContent = `Trial · ${m.daysLeft}d left`;
  } else {
    plusTrigger.classList.remove('is-pro');
    plusTriggerLabel.textContent = 'Portals+';
  }
}

function renderPlanCards() {
  const frag = document.createDocumentFragment();
  for (const plan of PLANS) {
    const selected = plan.id === selectedPlanId;
    const card = document.createElement('button');
    card.type = 'button';
    card.className = `plan-card${selected ? ' selected' : ''}`;
    card.setAttribute('role', 'radio');
    card.setAttribute('aria-checked', selected ? 'true' : 'false');

    const left = document.createElement('span');
    const nameRow = document.createElement('span');
    nameRow.className = 'plan-name-row';

    const nameEl = document.createElement('span');
    nameEl.className = 'plan-name';
    nameEl.textContent = plan.name;
    nameRow.appendChild(nameEl);

    if (plan.badge) {
      const badgeEl = document.createElement('span');
      badgeEl.className = 'plan-badge';
      badgeEl.textContent = plan.badge;
      nameRow.appendChild(badgeEl);
    }

    const subEl = document.createElement('span');
    subEl.className = 'plan-sub';
    subEl.textContent = plan.sub;
    left.append(nameRow, subEl);

    const right = document.createElement('span');
    right.className = 'plan-price-wrap';
    const priceEl = document.createElement('span');
    priceEl.className = 'plan-price';
    priceEl.textContent = plan.price;
    const cadenceEl = document.createElement('span');
    cadenceEl.className = 'plan-cadence';
    cadenceEl.textContent = plan.cadence;
    right.append(priceEl, cadenceEl);

    card.append(left, right);
    card.addEventListener('click', () => {
      selectedPlanId = plan.id;
      renderPlanCards();
    });
    frag.appendChild(card);
  }
  planGrid.replaceChildren(frag);

  const m = getMembership();
  const activePlan = PLANS.find((p) => p.id === selectedPlanId) || PLANS[0];
  const checkoutUrl = getCheckoutUrl(activePlan.id);

  if (m.tier === 'pro') {
    plusCta.textContent = 'Dream Portals+ Active — Continue';
    plusReassure.textContent = 'Thank you for supporting ad-free rest.';
  } else if (checkoutUrl) {
    plusCta.textContent = activePlan.cta;
    plusReassure.textContent = 'Apple Pay, Google Pay & cards via Stripe · Cancel anytime';
  } else if (m.tier === 'trial') {
    plusCta.textContent = `Continue 7-Day Trial (${m.daysLeft}d remaining)`;
    plusReassure.textContent = 'All 20 guided sessions & 10 portals are unlocked during your preview.';
  } else {
    plusCta.textContent =
      activePlan.id === 'annual' ? 'Start 7-Day Free Trial' : `${activePlan.cta} · Free 7-Day Preview`;
    plusReassure.textContent = 'Instant 7-day full access · Ready for Apple Pay & Stripe checkout';
  }
}

function openPlusModal(contextText = DEFAULT_PLUS_CONTEXT) {
  plusContext.textContent = contextText;
  redeemMsg.textContent = '';
  redeemMsg.className = 'redeem-msg';
  renderPlanCards();
  if (!plusModal.open) plusModal.showModal();
}

function refreshMembershipViews(statusMessage) {
  updateMembershipBadge();
  renderPlanCards();
  renderSmartPick();
  renderPortalCards();
  renderLibraryCards();
  if (statusMessage) setStatus(statusMessage);
}

// --- Tabs & Mood Quick-Start ---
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

moodBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    const mood = btn.dataset.mood;
    if (mood === 'portals') {
      switchTab('portals');
      views.portals.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }

    switchTab('library');
    if (mood === 'nidra') selectedCategory = 'Yoga Nidra';
    else if (mood === 'calm') selectedCategory = 'Meditation';
    else if (mood === 'stories') selectedCategory = 'History';
    else selectedCategory = 'All';

    renderCategories();
    renderLibraryCards();
    views.library.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
});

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

// --- Portal Cards (with Favorites pinned to top) ---
function renderPortalCards() {
  const favs = getFavorites();
  const pro = isPro();
  const sorted = [...PORTALS].sort((a, b) => {
    const af = favs.has(`portal:${a.id}`) ? 1 : 0;
    const bf = favs.has(`portal:${b.id}`) ? 1 : 0;
    if (bf !== af) return bf - af;
    const al = isPortalLocked(a.id) ? 1 : 0;
    const bl = isPortalLocked(b.id) ? 1 : 0;
    return al - bl;
  });

  const frag = document.createDocumentFragment();
  for (const portal of sorted) {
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

    const info = document.createElement('span');
    info.className = 'portal-info';

    const headLine = document.createElement('span');
    headLine.className = 'portal-head-line';

    const title = document.createElement('span');
    title.className = 'portal-title';
    title.textContent = `${portal.emoji} ${portal.title}`;
    headLine.appendChild(title);

    if (!pro) {
      const tier = document.createElement('span');
      tier.className = `tier-tag ${locked ? 'is-plus' : 'is-free'}`;
      tier.textContent = locked ? 'Plus' : 'Free';
      headLine.appendChild(tier);
    }

    const sub = document.createElement('span');
    sub.className = 'portal-sub';
    sub.textContent = portal.subtitle;

    info.append(headLine, sub);

    const indicator = document.createElement('span');
    if (locked) {
      indicator.style.color = 'var(--accent)';
      indicator.style.display = 'inline-flex';
      indicator.innerHTML = LOCK_ICON_SVG;
    } else {
      indicator.className = 'status-dot';
      indicator.setAttribute('aria-hidden', 'true');
    }

    btn.append(info, indicator);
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

    const sep2 = document.createElement('span');
    sep2.setAttribute('aria-hidden', 'true');
    sep2.textContent = '·';
    const voiceEl = document.createElement('span');
    voiceEl.textContent = ep.voiceLabel;

    metaLine.append(sep1, durEl, sep2, voiceEl);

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
}

// --- Sleep Log & Insights ---
function renderSleepInsights() {
  const stats = getSleepInsights();
  sleepInsightsRoot.replaceChildren();

  if (stats.totalSessions === 0) {
    const empty = document.createElement('div');
    empty.className = 'empty-state';
    empty.innerHTML =
      'No sleep sessions logged yet.<br>Start any Yoga Nidra, Night Library session, or Sound Portal tonight — next time you open the app, you can tap a 1-second sleep rating to discover what helps you fall asleep fastest.';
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
  } catch {}
  syncVoicePaceButtons();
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
  engine.setVoiceSpeed(voiceSpeed);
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
  night.style.setProperty('--glow', accent || '#dec08a');
  episodeControls.hidden = !isEpisode;
  if (isEpisode) {
    sessionSoundscapeSelect.value = soundscapeId || 'none';
  }
  controls.hidden = false;
  if (!night.open) night.showModal();
  syncVisualsAndWakeLock();
  scheduleHide(4500);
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
      `Unlock "${portal.title}" and all 10 sleep soundscapes, with separate voice and ambience controls.`
    );
    return;
  }

  const preflights = {
    unwind: pillUnwind.classList.contains('active'),
    shuffle: pillShuffle.classList.contains('active'),
  };
  const timerMins = Number(sleepTimerSelect.value) || 0;

  const portalSession = recordSession({
    kind: 'portal',
    itemId: portal.id,
    soundscapeId: portal.id,
    title: portal.title,
    timerMinutes: timerMins,
    preflights,
    voiceLabel: 'Soft female guide',
    voiceSpeed,
    outputMode: outputSelect.value === 'speaker' ? 'speaker' : 'headphones',
  });
  activeSessionId = portalSession.id;
  activeListenedSec = 0;
  activeDurationSec = 0;
  startListenTicker();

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
  const m = getMembership();
  if (m.tier === 'pro') {
    plusModal.close();
    return;
  }
  const checkoutUrl = getCheckoutUrl(selectedPlanId);
  if (checkoutUrl) {
    window.location.href = checkoutUrl;
    return;
  }
  if (m.tier === 'trial') {
    plusModal.close();
    return;
  }
  startFreeTrial();
  plusModal.close();
  refreshMembershipViews('7-day Dream Portals+ trial active — all 20 sessions & 10 portals unlocked.');
});

redeemForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const result = redeemPassCode(redeemInput.value);
  redeemMsg.textContent = result.message;
  redeemMsg.className = `redeem-msg ${result.ok ? 'ok' : 'err'}`;
  if (result.ok) {
    redeemInput.value = '';
    refreshMembershipViews('Dream Portals+ unlocked — welcome to uninterrupted rest.');
    setTimeout(() => {
      if (plusModal.open) plusModal.close();
    }, 650);
  }
});

// --- Register Offline Service Worker ---
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}

// --- Boot ---
const unlockedViaUrl = checkUrlUnlock();
updateMembershipBadge();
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
switchTab('library');
if (unlockedViaUrl) {
  setStatus('Welcome to Dream Portals+ — full library unlocked.');
}

Promise.all([loadLibraryManifest(), refreshCachedAudioSet()]).then(([manifest]) => {
  libraryManifest = manifest || {};
  renderLibraryCards();
});
