// Web Audio API soundscape, portal narration, and Night Library episode engine for Dream Portals.
// Supports Headphone vs Speaker mix conditioning, live Mix & Match soundscapes,
// voice prefetching & retry, pause/resume across audio + timers, sleep timer fade, and Media Session.

import { AUDIO_EXT, PORTAL_BY_ID } from './portals.js';
import { EPISODE_BY_ID, saveEpisodeProgress } from './library.js';

function shuffle(array) {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function randomBetween(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function rampParam(param, target, durationSec, now) {
  param.cancelScheduledValues(now);
  param.setValueAtTime(param.value, now);
  param.linearRampToValueAtTime(target, now + durationSec);
}

// Generate a tiny 1-second silent PCM WAV data URI for mobile Media Session / background keepalive.
function createSilentWavUrl() {
  const sampleRate = 8000;
  const numSamples = sampleRate;
  const buffer = new ArrayBuffer(44 + numSamples * 2);
  const view = new DataView(buffer);
  const writeStr = (offset, str) => {
    for (let i = 0; i < str.length; i++) view.setUint8(offset + i, str.charCodeAt(i));
  };
  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + numSamples * 2, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, numSamples * 2, true);
  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  }
  return `data:audio/wav;base64,${btoa(binary)}`;
}

// Cache raw Float32 noise arrays per sample rate so switching portals avoids recomputing 1.7M samples.
const noiseDataCache = new Map();

function getPinkNoiseBuffer(ctx, seconds = 18) {
  const key = `pink:${ctx.sampleRate}:${seconds}`;
  let data = noiseDataCache.get(key);
  const size = Math.floor(ctx.sampleRate * seconds);
  if (!data) {
    data = new Float32Array(size);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < size; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.03;
      b6 = white * 0.115926;
    }
    noiseDataCache.set(key, data);
  }
  const buffer = ctx.createBuffer(1, size, ctx.sampleRate);
  buffer.copyToChannel(data, 0);
  return buffer;
}

function getBrownNoiseBuffer(ctx, seconds = 18) {
  const key = `brown:${ctx.sampleRate}:${seconds}`;
  let data = noiseDataCache.get(key);
  const size = Math.floor(ctx.sampleRate * seconds);
  if (!data) {
    data = new Float32Array(size);
    let lastOut = 0;
    for (let i = 0; i < size; i++) {
      const white = Math.random() * 2 - 1;
      lastOut = (lastOut + 0.02 * white) / 1.02;
      data[i] = lastOut;
    }
    noiseDataCache.set(key, data);
  }
  const buffer = ctx.createBuffer(1, size, ctx.sampleRate);
  buffer.copyToChannel(data, 0);
  return buffer;
}

export class DreamAudioEngine {
  constructor({ onStatus, onStateChange, onTimerTick, onEpisodeProgress } = {}) {
    this.onStatus = onStatus || (() => {});
    this.onStateChange = onStateChange || (() => {});
    this.onTimerTick = onTimerTick || (() => {});
    this.onEpisodeProgress = onEpisodeProgress || (() => {});

    this.audioCtx = null;
    this.voiceBusGain = null;
    this.clipFilter = null;
    this.voicePresence = null;
    this.bedBusGain = null;
    this.bedHighpass = null;
    this.bedMidFilter = null;
    this.bedFilter = null;
    this.outputLimiter = null;
    this.masterGain = null;

    this.pinkBuffer = null;
    this.brownBuffer = null;

    this.isPlaying = false;
    this.isPaused = false;
    this.sessionKind = null; // 'portal' | 'episode'
    this.activePortalId = null;
    this.activeEpisodeId = null;
    this.activeSoundscapeId = null; // portal id or 'none'
    this.sessionToken = 0;
    this.soundscapeToken = 0;
    this.currentVoiceSource = null;

    // Night Library episode streaming audio element
    this.episodeEl = null;
    this.episodeSourceNode = null;
    this.episodeLpNode = null;
    this.episodeProgressTimer = null;

    // User mix & output settings
    this.voiceMix = 1.0;
    this.bedMix = 1.0;
    this.outputMode = 'headphones'; // 'headphones' | 'speaker'

    // Managed pausable timers (sequence waits, SFX cues, recurring ambience, fade end)
    this.timers = new Set();
    this.pendingWait = null;

    // Sleep timer state
    this.sleepTimerMinutes = 0;
    this.sleepRemainingMs = 0;
    this.sleepIntervalId = null;
    this.sleepFadeTriggered = false;

    // Decoded AudioBuffer prefetch cache (bounded to 4 clips)
    this.clipCache = new Map();

    // Per-soundscape live nodes & stop list (allows seamless live Mix & Match switching)
    this.atmosphereLevel = 1.0;
    this.latePhase = false;
    this.nodes = {};
    this.soundscapeSources = [];
    this.binauralGains = [];
    this.setPortalAtmosphere = null;

    // Mobile background keepalive audio element
    this.keepaliveEl = null;
    this.silentWavUrl = null;
  }

  // --- Pausable Timer Management ---
  schedule(fn, delayMs, token = this.sessionToken, group = 'session') {
    const entry = {
      fn,
      token,
      group,
      soundscapeToken: this.soundscapeToken,
      remaining: Math.max(0, delayMs),
      startedAt: performance.now(),
      id: null,
      done: false,
    };
    const arm = () => {
      if (entry.done || entry.token !== this.sessionToken) return;
      if (entry.group === 'soundscape' && entry.soundscapeToken !== this.soundscapeToken) return;
      entry.startedAt = performance.now();
      entry.id = setTimeout(() => {
        entry.done = true;
        this.timers.delete(entry);
        if (!this.isPlaying || this.isPaused || entry.token !== this.sessionToken) return;
        if (entry.group === 'soundscape' && entry.soundscapeToken !== this.soundscapeToken) return;
        entry.fn();
      }, entry.remaining);
    };
    entry.arm = arm;
    this.timers.add(entry);
    if (!this.isPaused) arm();
    return entry;
  }

  pauseAllTimers() {
    const now = performance.now();
    for (const entry of this.timers) {
      if (entry.id !== null) {
        clearTimeout(entry.id);
        entry.id = null;
        entry.remaining = Math.max(0, entry.remaining - (now - entry.startedAt));
      }
    }
  }

  resumeAllTimers() {
    for (const entry of this.timers) {
      if (!entry.done && entry.id === null && entry.token === this.sessionToken) {
        entry.arm();
      }
    }
  }

  clearSoundscapeTimers() {
    for (const entry of Array.from(this.timers)) {
      if (entry.group === 'soundscape') {
        entry.done = true;
        if (entry.id !== null) clearTimeout(entry.id);
        this.timers.delete(entry);
      }
    }
  }

  clearAllTimers() {
    for (const entry of this.timers) {
      entry.done = true;
      if (entry.id !== null) clearTimeout(entry.id);
    }
    this.timers.clear();
    if (this.pendingWait) {
      const resolve = this.pendingWait;
      this.pendingWait = null;
      resolve(false);
    }
  }

  waitSeconds(sec, token) {
    if (!this.isPlaying || token !== this.sessionToken) return Promise.resolve(false);
    return new Promise((resolve) => {
      this.pendingWait = resolve;
      this.schedule(
        () => {
          if (this.pendingWait === resolve) this.pendingWait = null;
          resolve(this.isPlaying && token === this.sessionToken);
        },
        sec * 1000,
        token,
        'session'
      );
    });
  }

  // --- User Mix & Headphone/Speaker Conditioning ---
  // Frequency shaping only. Never pitch-shift the spoken performance.
  setTone(tone) {
    this.tone = tone;
    const filter = this.episodeLpNode || this.clipFilter;
    if (filter && this.audioCtx) rampParam(filter.frequency, this.toneHz(), 0.25, this.audioCtx.currentTime);
  }

  toneHz() {
    if (this.tone === 'velvet') return 3200;
    if (this.tone === 'clear') return 9000;
    return 5700;
  }

  setVoiceMix(level) {
    this.voiceMix = Math.max(0, Math.min(1.5, Number(level)));
    if (!this.sleepFadeTriggered && this.voiceBusGain && this.audioCtx) {
      rampParam(this.voiceBusGain.gain, this.voiceMix, 0.12, this.audioCtx.currentTime);
    }
  }

  setBedMix(level) {
    this.bedMix = Math.max(0, Math.min(1.5, Number(level)));
    if (this.bedBusGain && this.audioCtx) {
      rampParam(this.bedBusGain.gain, this.bedMix, 0.12, this.audioCtx.currentTime);
    }
  }

  setVoiceSpeed(rate) {
    const clamped = Math.max(0.75, Math.min(1.15, Number(rate) || 1));
    this.voiceSpeed = clamped;
    if (this.episodeEl) {
      try {
        this.episodeEl.preservesPitch = true;
        this.episodeEl.playbackRate = clamped;
      } catch {}
    }
  }

  setOutputMode(mode) {
    this.outputMode = mode === 'speaker' ? 'speaker' : 'headphones';
    this._applyOutputMode();
  }

  _applyOutputMode() {
    if (!this.audioCtx) return;
    const now = this.audioCtx.currentTime;
    const isSpeaker = this.outputMode === 'speaker';

    // Speaker mode removes sub-bass rumble (<115 Hz) phone speakers cannot reproduce cleanly
    if (this.bedHighpass) {
      rampParam(this.bedHighpass.frequency, isSpeaker ? 115 : 12, 0.3, now);
    }
    // Speaker mode adds gentle mid-range vocal clarity so nightstand volume stays soft yet intelligible
    if (this.voicePresence) {
      rampParam(this.voicePresence.gain, isSpeaker ? 2.5 : 0, 0.3, now);
    }
    // Speaker mode drops binaural beat oscillators to prevent mono speaker phase-beating
    for (const item of this.binauralGains) {
      rampParam(item.node.gain, isSpeaker ? 0.0001 : item.baseGain, 0.35, now);
    }
    // Gentle ceiling compressor in speaker mode so nightstand audio never startles a room
    if (this.outputLimiter) {
      this.outputLimiter.threshold.setValueAtTime(isSpeaker ? -16 : -2, now);
      this.outputLimiter.ratio.setValueAtTime(isSpeaker ? 4 : 1.2, now);
    }
  }

  // --- Sleep Timer (Staggered Voice-First Fade) ---
  setSleepTimer(minutes) {
    if (this.sleepFadeTriggered && this.audioCtx) {
      const now = this.audioCtx.currentTime;
      if (this.voiceBusGain) rampParam(this.voiceBusGain.gain, this.voiceMix, 1, now);
      if (this.masterGain) rampParam(this.masterGain.gain, this.initialBedLevel, 1, now);
    }
    this.sleepTimerMinutes = Math.max(0, Number(minutes) || 0);
    this.sleepFadeTriggered = false;
    clearInterval(this.sleepIntervalId);
    this.sleepIntervalId = null;

    if (!this.isPlaying || this.sleepTimerMinutes === 0) {
      this.sleepRemainingMs = 0;
      this.onTimerTick(0);
      return;
    }

    this.sleepRemainingMs = this.sleepTimerMinutes * 60 * 1000;
    this.onTimerTick(this.sleepRemainingMs);
    this._startSleepCountdown(this.sessionToken);
  }

  _startSleepCountdown(token) {
    clearInterval(this.sleepIntervalId);
    let lastTick = performance.now();
    this.sleepIntervalId = setInterval(() => {
      const now = performance.now();
      const delta = now - lastTick;
      lastTick = now;
      if (!this.isPlaying || token !== this.sessionToken) {
        clearInterval(this.sleepIntervalId);
        this.sleepIntervalId = null;
        return;
      }
      if (this.isPaused) return;

      this.sleepRemainingMs = Math.max(0, this.sleepRemainingMs - delta);
      this.onTimerTick(this.sleepRemainingMs);

      // Staggered fade: start 45s before timer ends — voice fades gently first (10s), ambience dissolves smoothly over full 45s
      if (!this.sleepFadeTriggered && this.sleepRemainingMs <= 45000) {
        this.sleepFadeTriggered = true;
        this._triggerSleepTimerFade(token, Math.max(4, this.sleepRemainingMs / 1000));
      }
      if (this.sleepRemainingMs <= 0) {
        clearInterval(this.sleepIntervalId);
        this.sleepIntervalId = null;
        this.stop('Sleep timer complete — Goodnight');
      }
    }, 500);
  }

  _triggerSleepTimerFade(token, fadeSeconds) {
    if (!this.audioCtx || token !== this.sessionToken) return;
    const now = this.audioCtx.currentTime;
    this.onStatus('Voice softening first · ambience fading to silence...');
    if (this.voiceBusGain) rampParam(this.voiceBusGain.gain, 0.0001, Math.min(fadeSeconds * 0.35, 10), now);
    if (this.masterGain) rampParam(this.masterGain.gain, 0.0001, fadeSeconds, now);
  }

  // --- Keepalive & Media Session ---
  _startKeepalive() {
    try {
      if (!this.keepaliveEl) {
        this.silentWavUrl = createSilentWavUrl();
        const el = document.createElement('audio');
        el.src = this.silentWavUrl;
        el.loop = true;
        el.setAttribute('playsinline', '');
        el.volume = 0.001;
        this.keepaliveEl = el;
      }
      const p = this.keepaliveEl.play();
      if (p && typeof p.catch === 'function') p.catch(() => {});
    } catch {}
  }

  _pauseKeepalive() {
    try {
      if (this.keepaliveEl) this.keepaliveEl.pause();
    } catch {}
  }

  _updateMediaSession(meta, state) {
    if (!('mediaSession' in navigator)) return;
    try {
      if (state === 'none' || !meta) {
        navigator.mediaSession.playbackState = 'none';
        return;
      }
      if (typeof MediaMetadata !== 'undefined') {
        navigator.mediaSession.metadata = new MediaMetadata({
          title: meta.title,
          artist: meta.artist || 'Dream Portals',
          album: meta.subtitle || '',
          artwork: [{ src: 'og-image.jpg', sizes: '1200x630', type: 'image/jpeg' }],
        });
      }
      navigator.mediaSession.playbackState = state;
      navigator.mediaSession.setActionHandler('play', () => this.resume());
      navigator.mediaSession.setActionHandler('pause', () => this.pause());
      navigator.mediaSession.setActionHandler('stop', () => this.stop('Journey ended'));
      navigator.mediaSession.setActionHandler('seekbackward', () => this.seekEpisodeBy(-15));
      navigator.mediaSession.setActionHandler('seekforward', () => this.seekEpisodeBy(15));
    } catch {}
  }

  // --- Audio Bus Initialization ---
  _initBuses() {
    const ctx = this.audioCtx;

    this.outputLimiter = ctx.createDynamicsCompressor();
    this.outputLimiter.knee.value = 18;
    this.outputLimiter.attack.value = 0.015;
    this.outputLimiter.release.value = 0.25;
    this.outputLimiter.connect(ctx.destination);

    this.bedHighpass = ctx.createBiquadFilter();
    this.bedHighpass.type = 'highpass';
    this.bedHighpass.frequency.value = 12;

    this.bedMidFilter = ctx.createBiquadFilter();
    this.bedMidFilter.type = 'peaking';
    this.bedMidFilter.frequency.value = 600;
    this.bedMidFilter.Q.value = 0.7;
    this.bedMidFilter.gain.value = 0;

    this.bedFilter = ctx.createBiquadFilter();
    this.bedFilter.type = 'lowpass';
    this.bedFilter.frequency.value = 1600;

    this.bedBusGain = ctx.createGain();
    this.bedBusGain.gain.value = this.bedMix;

    this.voicePresence = ctx.createBiquadFilter();
    this.voicePresence.type = 'peaking';
    this.voicePresence.frequency.value = 1800;
    this.voicePresence.Q.value = 0.8;
    this.voicePresence.gain.value = 0;

    this.voiceBusGain = ctx.createGain();
    this.voiceBusGain.gain.value = this.voiceMix;

    this.bedHighpass.connect(this.bedMidFilter);
    this.bedMidFilter.connect(this.bedFilter);
    this.bedFilter.connect(this.bedBusGain);
    this.bedBusGain.connect(this.outputLimiter);

    // Smooth louder syllables before the user volume and fade stages.
    const voiceLevel = ctx.createDynamicsCompressor();
    voiceLevel.threshold.value = -20;
    voiceLevel.knee.value = 10;
    voiceLevel.ratio.value = 2;
    voiceLevel.attack.value = 0.012;
    voiceLevel.release.value = 0.28;
    this.voicePresence.connect(voiceLevel);
    voiceLevel.connect(this.voiceBusGain);
    this.voiceBusGain.connect(this.outputLimiter);

    this._applyOutputMode();
  }

  setEyelidPhase(phase, token) {
    if (token !== this.sessionToken || !this.audioCtx || !this.bedFilter) return;
    const target = PORTAL_BY_ID[this.activeSoundscapeId]?.ordered
      ? ({ departure: 9100, early: 7600, late: 4900, lucid: 3300 })[phase]
      : phase === 'departure' ? 1600 : phase === 'early' ? 1100 : phase === 'late' ? 700 : 380;
    rampParam(this.bedFilter.frequency, target, 3, this.audioCtx.currentTime);
  }

  duckBed(on, token) {
    if (token !== this.sessionToken || !this.audioCtx || !this.bedMidFilter) return;
    rampParam(this.bedMidFilter.gain, on ? -1.8 : 0, on ? 0.6 : 1.5, this.audioCtx.currentTime);
  }

  // --- Clip Prefetching & Portal Voice Playback ---
  async _loadClipBuffer(filePath, token) {
    const cached = this.clipCache.get(filePath);
    if (cached && cached.ctx === this.audioCtx) {
      return cached.promise;
    }

    const ctx = this.audioCtx;
    const promise = (async () => {
      let lastError;
      for (let attempt = 0; attempt < 2; attempt++) {
        try {
          if (token !== this.sessionToken || !this.audioCtx || this.audioCtx !== ctx) return null;
          const response = await fetch(filePath);
          if (!response.ok) throw new Error(`HTTP ${response.status}`);
          const arrayBuffer = await response.arrayBuffer();
          if (token !== this.sessionToken || !this.audioCtx || this.audioCtx !== ctx) return null;
          return await ctx.decodeAudioData(arrayBuffer);
        } catch (err) {
          lastError = err;
          if (attempt === 0) await new Promise((r) => setTimeout(r, 450));
        }
      }
      throw lastError;
    })();

    if (this.clipCache.size >= 4) {
      const oldestKey = this.clipCache.keys().next().value;
      this.clipCache.delete(oldestKey);
    }
    this.clipCache.set(filePath, { ctx, promise });
    promise.catch(() => {
      if (this.clipCache.get(filePath)?.promise === promise) this.clipCache.delete(filePath);
    });
    return promise;
  }

  prefetchClip(filePath, token) {
    if (!filePath || !this.isPlaying || token !== this.sessionToken || !this.audioCtx) return;
    this._loadClipBuffer(filePath, token).catch(() => {});
  }

  async playVoicePath(filePath, volume = 0.85, token = this.sessionToken, clipKey = null, cueMap = null, lpHz = 2800) {
    if (!this.isPlaying || token !== this.sessionToken || !this.audioCtx) return false;
    try {
      const audioBuffer = await this._loadClipBuffer(filePath, token);
      if (!audioBuffer || !this.isPlaying || token !== this.sessionToken || !this.audioCtx) return false;
      this.clipCache.delete(filePath);

      return await new Promise((resolve) => {
        if (!this.isPlaying || token !== this.sessionToken || !this.audioCtx) return resolve(false);

        const source = this.audioCtx.createBufferSource();
        source.buffer = audioBuffer;

        const lowpass = this.audioCtx.createBiquadFilter();
        lowpass.type = 'lowpass';
        this.clipFilter = lowpass;
        lowpass.frequency.value = this.toneHz();

        const voiceGain = this.audioCtx.createGain();
        const now = this.audioCtx.currentTime;
        const dur = audioBuffer.duration;
        const fadeSec = Math.min(0.18, dur * 0.2);

        voiceGain.gain.setValueAtTime(0.001, now);
        voiceGain.gain.linearRampToValueAtTime(volume, now + fadeSec);
        if (dur > fadeSec * 2) {
          voiceGain.gain.setValueAtTime(volume, now + dur - fadeSec);
          voiceGain.gain.linearRampToValueAtTime(0.001, now + dur);
        }

        source.connect(lowpass);
        lowpass.connect(voiceGain);
        voiceGain.connect(this.voicePresence);

        this.currentVoiceSource = source;
        source.onended = () => {
          if (this.currentVoiceSource === source) this.currentVoiceSource = null;
          this.duckBed(false, token);
          resolve(this.isPlaying && token === this.sessionToken);
        };

        this.duckBed(true, token);
        source.start();
        const room = PORTAL_BY_ID[this.activePortalId];
        const number = room?.roomCues?.[clipKey];
        if (number && this.activeSoundscapeId === room.id) {
          this._playRoomDetail(room, number, token);
        }

        if (cueMap && clipKey && cueMap[clipKey]) {
          this._schedulePortalCues(cueMap[clipKey], token);
        }
      });
    } catch (e) {
      this.duckBed(false, token);
      console.warn(`Skipped missing clip: ${filePath}`, e);
      return false;
    }
  }

  // --- Described-Action SFX Cues ---
  _schedulePortalCues(cues, token) {
    for (const cue of cues) {
      this.schedule(() => this._triggerCue(cue.type, cue.gain, token), cue.delay * 1000, token, 'soundscape');
    }
  }

  _triggerCue(type, peakGain = 0.08, token) {
    if (!this.isPlaying || this.isPaused || token !== this.sessionToken || !this.audioCtx || !this.masterGain) return;
    const ctx = this.audioCtx;
    const now = ctx.currentTime;
    const pink = this.pinkBuffer;

    const noiseBurst = (filterType, freq, q, dur, peak) => {
      if (!pink) return;
      const src = ctx.createBufferSource();
      src.buffer = pink;
      const f = ctx.createBiquadFilter();
      f.type = filterType;
      f.frequency.value = freq;
      f.Q.value = q;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(peak, now + dur * 0.4);
      g.gain.exponentialRampToValueAtTime(0.001, now + dur);
      src.connect(f);
      f.connect(g);
      g.connect(this.masterGain);
      src.start(now);
      src.stop(now + dur + 0.1);
    };

    if (type === 'door_slide' && pink) {
      const src = ctx.createBufferSource();
      src.buffer = pink;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(380, now);
      filter.frequency.exponentialRampToValueAtTime(160, now + 1.5);
      filter.Q.value = 2.5;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(peakGain, now + 0.4);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 1.6);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);
      src.start(now);
      src.stop(now + 1.7);

      const latchOsc = ctx.createOscillator();
      const latchGain = ctx.createGain();
      latchOsc.type = 'sine';
      latchOsc.frequency.setValueAtTime(68, now + 1.45);
      latchOsc.frequency.exponentialRampToValueAtTime(34, now + 1.65);
      latchGain.gain.setValueAtTime(0.001, now + 1.45);
      latchGain.gain.linearRampToValueAtTime(peakGain * 1.1, now + 1.53);
      latchGain.gain.exponentialRampToValueAtTime(0.001, now + 1.72);
      latchOsc.connect(latchGain);
      latchGain.connect(this.masterGain);
      latchOsc.start(now + 1.45);
      latchOsc.stop(now + 1.75);
    } else if (type === 'tree_wind' && pink) {
      const src = ctx.createBufferSource();
      src.buffer = pink;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(220, now);
      filter.frequency.linearRampToValueAtTime(340, now + 2.2);
      filter.frequency.linearRampToValueAtTime(190, now + 5.0);
      filter.Q.value = 1.8;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(peakGain, now + 1.8);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 5.0);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);
      src.start(now);
      src.stop(now + 5.1);
    } else if (type === 'wood_creak') {
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(135, now);
      osc.frequency.linearRampToValueAtTime(98, now + 1.2);
      osc.frequency.linearRampToValueAtTime(118, now + 2.4);
      filter.type = 'lowpass';
      filter.frequency.value = 260;
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(peakGain * 0.5, now + 0.8);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 2.4);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 2.5);
    } else if (type === 'canopy_swell' && this.nodes.rainFilter) {
      const freq = this.nodes.rainFilter.frequency;
      freq.cancelScheduledValues(now);
      freq.setValueAtTime(freq.value, now);
      freq.linearRampToValueAtTime(1450, now + 2.0);
      freq.linearRampToValueAtTime(1050, now + 4.5);
    } else if (type === 'bridge_hollow') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(48, now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(peakGain, now + 1.8);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 5.5);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 5.6);
    } else if (type === 'radiator_warm_hiss') {
      noiseBurst('lowpass', 950, 0.7, 1.8, peakGain);
    } else if (type === 'blizzard_gust_muffled' && pink) {
      const src = ctx.createBufferSource();
      src.buffer = pink;
      const f = ctx.createBiquadFilter();
      f.type = 'bandpass';
      f.Q.value = 1.2;
      f.frequency.setValueAtTime(220, now);
      f.frequency.linearRampToValueAtTime(420, now + 0.9);
      f.frequency.linearRampToValueAtTime(220, now + 1.8);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(peakGain, now + 0.7);
      g.gain.exponentialRampToValueAtTime(0.001, now + 1.8);
      src.connect(f);
      f.connect(g);
      g.connect(this.masterGain);
      src.start(now);
      src.stop(now + 1.9);
    } else if (type === 'oar_dip_glide' && pink) {
      const src = ctx.createBufferSource();
      src.buffer = pink;
      const f = ctx.createBiquadFilter();
      f.type = 'bandpass';
      f.frequency.value = 280;
      f.Q.value = 1.5;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(peakGain, now + 0.4);
      g.gain.exponentialRampToValueAtTime(0.001, now + 1.6);
      src.connect(f);
      f.connect(g);
      g.connect(this.masterGain);
      src.start(now);
      src.stop(now + 1.7);

      const o = ctx.createOscillator();
      const og = ctx.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(90, now + 0.8);
      o.frequency.linearRampToValueAtTime(60, now + 1.6);
      og.gain.setValueAtTime(0.001, now + 0.8);
      og.gain.linearRampToValueAtTime(peakGain * 0.6, now + 1.0);
      og.gain.exponentialRampToValueAtTime(0.001, now + 1.7);
      o.connect(og);
      og.connect(this.masterGain);
      o.start(now + 0.8);
      o.stop(now + 1.8);
    } else if (type === 'soft_frog') {
      [0, 0.5].forEach((off) => {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = 'triangle';
        o.frequency.setValueAtTime(185, now + off);
        g.gain.setValueAtTime(0.001, now + off);
        g.gain.linearRampToValueAtTime(peakGain, now + off + 0.08);
        g.gain.exponentialRampToValueAtTime(0.001, now + off + 0.28);
        o.connect(g);
        g.connect(this.masterGain);
        o.start(now + off);
        o.stop(now + off + 0.3);
      });
    }
  }

  // --- Soundscape Lifecycle (supports live Mix & Match switching) ---
  _teardownSoundscape() {
    this.soundscapeToken++;
    this.clearSoundscapeTimers();

    for (const src of this.soundscapeSources) {
      try {
        src.stop();
      } catch {}
      try {
        src.disconnect();
      } catch {}
    }
    this.soundscapeSources = [];
    this.binauralGains = [];
    this.nodes = {};
    this.setPortalAtmosphere = null;

    if (this.masterGain) {
      try {
        this.masterGain.disconnect();
      } catch {}
      this.masterGain = null;
    }
  }

  _trackSource(node) {
    this.soundscapeSources.push(node);
    return node;
  }

  _trackBinaural(gainNode, baseGain) {
    gainNode.gain.value = this.outputMode === 'speaker' ? 0.0001 : baseGain;
    this.binauralGains.push({ node: gainNode, baseGain });
  }

  switchSoundscape(portalId) {
    if (!this.isPlaying || !this.audioCtx) return;
    this.activeSoundscapeId = portalId || 'none';
    this._teardownSoundscape();
    if (this.activeSoundscapeId !== 'none') {
      this._startSoundscape(this.activeSoundscapeId, this.sessionToken, this.sessionKind === 'episode' ? 0.20 : null);
    }
  }

  async _playRoomDetail(room, number, token) {
    const version = this.soundscapeToken;
    const path = room.audioDir + '/cue_' + number + '.mp3';
    try {
      const buffer = await this._loadClipBuffer(path, token);
      if (!buffer || version !== this.soundscapeToken || token !== this.sessionToken) return;
      const detail = this._trackSource(this.audioCtx.createBufferSource());
      detail.buffer = buffer;
      detail.connect(this.masterGain);
      detail.onended = () => {
        detail.disconnect();
        this.soundscapeSources = this.soundscapeSources.filter(item => item !== detail);
      };
      detail.start();
    } catch (error) {
      console.warn('Room detail unavailable', path, error);
    }
  }

  async _startRoom(room, token, standalone) {
    const version = this.soundscapeToken;
    const ctx = this.audioCtx;
    const path = room.audioDir + '/room.mp3';
    const current = () => this.isPlaying && this.sessionToken === token && this.soundscapeToken === version;
    try {
      const buffer = await this._loadClipBuffer(path, token);
      if (!buffer || !current()) return;
      this.clipCache.delete(path);
      const layer = this._trackSource(ctx.createBufferSource());
      layer.buffer = buffer;
      layer.loop = true;
      // Keep the soundscape slider independent of the centred narrator.
      const fade = ctx.createGain();
      fade.gain.setValueAtTime(0, ctx.currentTime);
      fade.gain.linearRampToValueAtTime(1, ctx.currentTime + 1.75);
      layer.connect(fade).connect(this.masterGain);
      layer.start();
      if (standalone) {
        let number = 1;
        const playNext = () => {
          if (!current() || this.sleepFadeTriggered) return;
          this._playRoomDetail(room, number, token);
          number = number % 3 + 1;
          this.schedule(playNext, randomBetween(64,113)*1000, token, 'soundscape');
        };
        this.schedule(playNext, 3000, token, 'soundscape');
      }
    } catch (error) {
      if (!current()) return;
      if (this.sessionKind === 'episode') this.switchSoundscape('none');
      else this.stop('Could not load this soundscape. Check your connection and try again.');
    }
  }

  _startSoundscape(portalId, token, targetMasterGain = null, standalone = false) {
    const ctx = this.audioCtx;
    const now = ctx.currentTime;
    this.soundscapeToken++;
    this.nodes = {};
    this.latePhase = false;
    this.atmosphereLevel = 1.0;

    const baseLevel = targetMasterGain ?? (portalId === 'moon_bus' ? 0.25 : 0.28);
    // Keep stereo details and ambience about 10 dB lower underneath speech.
    const baseGain = PORTAL_BY_ID[portalId]?.ordered && !standalone ? baseLevel * (9 / 28) : baseLevel;
    this.initialBedLevel = baseGain;
    this.masterGain = ctx.createGain();
    this.masterGain.gain.setValueAtTime(0.01, now);
    this.masterGain.gain.linearRampToValueAtTime(baseGain, now + 3.5);
    this.masterGain.connect(this.bedHighpass);

    const portal = PORTAL_BY_ID[portalId];
    rampParam(this.bedFilter.frequency, portal?.ordered ? 9100 : 1600, 0.25, now);
    if (portal?.ordered) {
      this.roomReady = this._startRoom(portal, token, standalone || this.sessionKind === 'episode');
      return;
    }
    this.pinkBuffer = getPinkNoiseBuffer(ctx, 18);
    if (['desert_caravan', 'lighthouse_watch', 'attic_library', 'nebula_cruiser'].includes(portalId)) {
      this.brownBuffer = getBrownNoiseBuffer(ctx, 18);
    }

    switch (portalId) {
      case 'moon_bus':
        this._buildMoonBus(token, baseGain);
        break;
      case 'rainforest':
        this._buildRainforest(token);
        break;
      case 'sailboat':
        this._buildSailboat(token);
        break;
      case 'desert_caravan':
        this._buildDesert(token);
        break;
      case 'airship':
        this._buildAirship(token);
        break;
      case 'lighthouse_watch':
        this._buildLighthouse(token);
        break;
      case 'attic_library':
        this._buildAttic(token);
        break;
      case 'snowpiercer':
        this._buildSnowpiercer(token);
        break;
      case 'lantern':
        this._buildLantern(token);
        break;
      case 'nebula_cruiser':
        this._buildNebula();
        break;
    }
  }

  _buildMoonBus(token, baseGain = 0.25) {
    const ctx = this.audioCtx;
    const subOsc = this._trackSource(ctx.createOscillator());
    subOsc.type = 'sine';
    subOsc.frequency.value = 55;
    subOsc.connect(this.masterGain);
    subOsc.start();

    const merger = ctx.createChannelMerger(2);
    const leftOsc = this._trackSource(ctx.createOscillator());
    const rightOsc = this._trackSource(ctx.createOscillator());
    const binauralGain = ctx.createGain();
    this._trackBinaural(binauralGain, 0.08);
    leftOsc.frequency.value = 110;
    rightOsc.frequency.value = 114;
    leftOsc.connect(merger, 0, 0);
    rightOsc.connect(merger, 0, 1);
    merger.connect(binauralGain);
    binauralGain.connect(this.masterGain);
    leftOsc.start();
    rightOsc.start();

    const airSrc = this._trackSource(ctx.createBufferSource());
    airSrc.buffer = this.pinkBuffer;
    airSrc.loop = true;
    const airFilter = ctx.createBiquadFilter();
    airFilter.type = 'lowpass';
    airFilter.frequency.value = 600;
    const airGain = ctx.createGain();
    airGain.gain.value = 0.04;
    airSrc.connect(airFilter);
    airFilter.connect(airGain);
    airGain.connect(this.masterGain);
    airSrc.start();

    this.nodes.moonPingEnabled = true;
    const schedulePing = () => {
      if (!this.isPlaying || token !== this.sessionToken || !this.nodes.moonPingEnabled) return;
      this.schedule(
        () => {
          if (!this.nodes.moonPingEnabled || !this.audioCtx || !this.masterGain) return;
          const t = this.audioCtx.currentTime;
          const osc = this.audioCtx.createOscillator();
          const g = this.audioCtx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(700 + Math.random() * 80, t);
          g.gain.setValueAtTime(0.001, t);
          g.gain.linearRampToValueAtTime(0.01, t + 0.3);
          g.gain.exponentialRampToValueAtTime(0.001, t + 2.0);
          osc.connect(g);
          g.connect(this.masterGain);
          osc.start(t);
          osc.stop(t + 2.1);
          schedulePing();
        },
        randomBetween(30000, 60000),
        token,
        'soundscape'
      );
    };
    schedulePing();

    this.setPortalAtmosphere = (level) => {
      this.atmosphereLevel = level;
      if (!this.audioCtx || !this.masterGain) return;
      rampParam(this.masterGain.gain, baseGain * level, 3, this.audioCtx.currentTime);
    };
  }

  _buildRainforest(token) {
    const ctx = this.audioCtx;
    const cabinOsc = this._trackSource(ctx.createOscillator());
    cabinOsc.type = 'sine';
    cabinOsc.frequency.value = 62;
    const cabinGain = ctx.createGain();
    cabinGain.gain.value = 0.42;
    cabinOsc.connect(cabinGain);
    cabinGain.connect(this.masterGain);
    cabinOsc.start();

    const merger = ctx.createChannelMerger(2);
    const leftOsc = this._trackSource(ctx.createOscillator());
    const rightOsc = this._trackSource(ctx.createOscillator());
    const binauralGain = ctx.createGain();
    this._trackBinaural(binauralGain, 0.05);
    leftOsc.frequency.value = 108;
    rightOsc.frequency.value = 112;
    leftOsc.connect(merger, 0, 0);
    rightOsc.connect(merger, 0, 1);
    merger.connect(binauralGain);
    binauralGain.connect(this.masterGain);
    leftOsc.start();
    rightOsc.start();

    const rainSource = this._trackSource(ctx.createBufferSource());
    rainSource.buffer = this.pinkBuffer;
    rainSource.loop = true;
    const rainFilter = ctx.createBiquadFilter();
    rainFilter.type = 'lowpass';
    rainFilter.frequency.value = 1250;
    this.nodes.rainFilter = rainFilter;

    const rainLfo = this._trackSource(ctx.createOscillator());
    const rainLfoGain = ctx.createGain();
    rainLfo.type = 'sine';
    rainLfo.frequency.value = 0.07;
    rainLfoGain.gain.value = 120;
    rainLfo.connect(rainLfoGain);
    rainLfoGain.connect(rainFilter.frequency);
    rainLfo.start();

    const rainGain = ctx.createGain();
    rainGain.gain.value = 0.55;
    const insectGain = ctx.createGain();
    insectGain.gain.value = 0.03;
    insectGain.connect(this.masterGain);
    rainSource.connect(rainFilter);
    rainFilter.connect(rainGain);
    rainGain.connect(this.masterGain);
    rainSource.start();

    const scheduleClack = () => {
      if (!this.isPlaying || token !== this.sessionToken) return;
      this.schedule(
        () => {
          if (!this.audioCtx || !this.masterGain) return;
          const t = this.audioCtx.currentTime;
          const baseFreq = randomBetween(73, 82);
          const pairGap = 0.2 + Math.random() * 0.05;
          const strength = (0.1 + Math.random() * 0.04) * (0.4 + this.atmosphereLevel * 0.6);

          [0, pairGap].forEach((offset, idx) => {
            const osc = this.audioCtx.createOscillator();
            const g = this.audioCtx.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(baseFreq - idx * 4, t + offset);
            osc.frequency.exponentialRampToValueAtTime(34, t + offset + 0.16);
            g.gain.setValueAtTime(0.001, t + offset);
            g.gain.linearRampToValueAtTime(strength, t + offset + 0.08);
            g.gain.exponentialRampToValueAtTime(0.001, t + offset + 0.17);
            osc.connect(g);
            g.connect(this.masterGain);
            osc.start(t + offset);
            osc.stop(t + offset + 0.19);
          });
          scheduleClack();
        },
        randomBetween(2150, 2850),
        token,
        'soundscape'
      );
    };

    const scheduleLeaf = () => {
      if (!this.isPlaying || token !== this.sessionToken) return;
      this.schedule(
        () => {
          if (!this.audioCtx) return;
          const t = this.audioCtx.currentTime;
          const src = this.audioCtx.createBufferSource();
          src.buffer = this.pinkBuffer;
          const f = this.audioCtx.createBiquadFilter();
          f.type = 'bandpass';
          f.frequency.setValueAtTime(450 + Math.random() * 300, t);
          f.frequency.linearRampToValueAtTime(850, t + 1.2);
          f.frequency.linearRampToValueAtTime(500, t + 2.5);
          f.Q.value = 1.2;
          const g = this.audioCtx.createGain();
          g.gain.setValueAtTime(0.001, t);
          g.gain.linearRampToValueAtTime(0.03 * this.atmosphereLevel, t + 0.9);
          g.gain.exponentialRampToValueAtTime(0.001, t + 2.6);
          src.connect(f);
          f.connect(g);
          g.connect(insectGain);
          src.start(t);
          src.stop(t + 2.7);
          scheduleLeaf();
        },
        randomBetween(9000, 18000),
        token,
        'soundscape'
      );
    };

    const scheduleFrog = () => {
      if (!this.isPlaying || token !== this.sessionToken) return;
      this.schedule(
        () => {
          if (!this.audioCtx) return;
          const t = this.audioCtx.currentTime;
          [0, 0.35].forEach((off) => {
            const osc = this.audioCtx.createOscillator();
            const g = this.audioCtx.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(170 + Math.random() * 30, t + off);
            g.gain.setValueAtTime(0.001, t + off);
            g.gain.linearRampToValueAtTime(0.016 * this.atmosphereLevel, t + off + 0.08);
            g.gain.exponentialRampToValueAtTime(0.001, t + off + 0.28);
            osc.connect(g);
            g.connect(insectGain);
            osc.start(t + off);
            osc.stop(t + off + 0.3);
          });
          scheduleFrog();
        },
        randomBetween(20000, 40000),
        token,
        'soundscape'
      );
    };

    this.setPortalAtmosphere = (level) => {
      this.atmosphereLevel = level;
      if (!this.audioCtx) return;
      const t = this.audioCtx.currentTime;
      rampParam(rainGain.gain, 0.45 + level * 0.3, 3, t);
      rampParam(insectGain.gain, 0.06 * level, 3, t);
    };

    this.setPortalAtmosphere(0.5);
    scheduleClack();
    scheduleLeaf();
    scheduleFrog();
  }

  _buildSailboat(token) {
    const ctx = this.audioCtx;
    const cabinOsc = this._trackSource(ctx.createOscillator());
    cabinOsc.type = 'sine';
    cabinOsc.frequency.value = 58;
    const cabinGain = ctx.createGain();
    cabinGain.gain.value = 0.27;
    cabinOsc.connect(cabinGain);
    cabinGain.connect(this.masterGain);
    cabinOsc.start();

    const waterSource = this._trackSource(ctx.createBufferSource());
    waterSource.buffer = this.pinkBuffer;
    waterSource.loop = true;
    const waterFilter = ctx.createBiquadFilter();
    waterFilter.type = 'lowpass';
    waterFilter.frequency.value = 320;
    const waterGain = ctx.createGain();
    waterGain.gain.value = 0.5;
    const waterLfo = this._trackSource(ctx.createOscillator());
    const waterLfoGain = ctx.createGain();
    waterLfo.type = 'sine';
    waterLfo.frequency.value = 0.08;
    waterLfoGain.gain.value = 0.06;
    waterLfo.connect(waterLfoGain);
    waterLfoGain.connect(waterGain.gain);
    waterLfo.start();
    waterSource.connect(waterFilter);
    waterFilter.connect(waterGain);
    waterGain.connect(this.masterGain);
    waterSource.start();

    const windSource = this._trackSource(ctx.createBufferSource());
    windSource.buffer = this.pinkBuffer;
    windSource.loop = true;
    windSource.playbackRate.value = 0.7;
    const windFilter = ctx.createBiquadFilter();
    windFilter.type = 'bandpass';
    windFilter.frequency.value = 300;
    windFilter.Q.value = 1.0;
    const windLfo = this._trackSource(ctx.createOscillator());
    const windLfoGain = ctx.createGain();
    windLfo.type = 'sine';
    windLfo.frequency.value = 0.05;
    windLfoGain.gain.value = 80;
    windLfo.connect(windLfoGain);
    windLfoGain.connect(windFilter.frequency);
    windLfo.start();
    const windGain = ctx.createGain();
    windGain.gain.value = 0.06;
    windSource.connect(windFilter);
    windFilter.connect(windGain);
    windGain.connect(this.masterGain);
    windSource.start();

    const scheduleCreak = () => {
      if (!this.isPlaying || token !== this.sessionToken) return;
      const delay = this.latePhase ? randomBetween(16000, 24000) : randomBetween(10000, 15000);
      this.schedule(
        () => {
          if (!this.audioCtx || !this.masterGain) return;
          const t = this.audioCtx.currentTime;
          const osc = this.audioCtx.createOscillator();
          const filter = this.audioCtx.createBiquadFilter();
          const gain = this.audioCtx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(105, t);
          osc.frequency.linearRampToValueAtTime(82, t + 1.0);
          osc.frequency.linearRampToValueAtTime(96, t + 2.0);
          filter.type = 'lowpass';
          filter.frequency.value = 220;
          gain.gain.setValueAtTime(0.001, t);
          gain.gain.linearRampToValueAtTime(0.05 * this.atmosphereLevel, t + 0.7);
          gain.gain.exponentialRampToValueAtTime(0.001, t + 2.1);
          osc.connect(filter);
          filter.connect(gain);
          gain.connect(this.masterGain);
          osc.start(t);
          osc.stop(t + 2.2);
          scheduleCreak();
        },
        delay,
        token,
        'soundscape'
      );
    };

    this.setPortalAtmosphere = (level) => {
      this.atmosphereLevel = level;
      if (!this.audioCtx) return;
      const t = this.audioCtx.currentTime;
      rampParam(waterGain.gain, 0.22 + level * 0.3, 3, t);
      rampParam(windGain.gain, 0.02 + level * 0.04, 3, t);
      rampParam(cabinGain.gain, 0.09 + level * 0.15, 3, t);
    };

    this.setPortalAtmosphere(0.55);
    scheduleCreak();
  }

  _buildDesert(token) {
    const ctx = this.audioCtx;
    const breeze = this._trackSource(ctx.createBufferSource());
    breeze.buffer = this.brownBuffer;
    breeze.loop = true;
    const bf = ctx.createBiquadFilter();
    bf.type = 'bandpass';
    bf.frequency.value = 240;
    bf.Q.value = 1.0;
    const bl = this._trackSource(ctx.createOscillator());
    const blg = ctx.createGain();
    bl.type = 'sine';
    bl.frequency.value = 0.0625;
    blg.gain.value = 40;
    bl.connect(blg);
    blg.connect(bf.frequency);
    bl.start();
    const breezeGain = ctx.createGain();
    breezeGain.gain.value = 0.4;
    breeze.connect(bf);
    bf.connect(breezeGain);
    breezeGain.connect(this.masterGain);
    breeze.start();

    const earthGain = ctx.createGain();
    earthGain.gain.value = 0.2;
    earthGain.connect(this.masterGain);
    [52, 78].forEach((freq) => {
      const o = this._trackSource(ctx.createOscillator());
      o.type = 'sine';
      o.frequency.value = freq;
      o.connect(earthGain);
      o.start();
    });

    const scheduleBillow = () => {
      if (!this.isPlaying || token !== this.sessionToken) return;
      const delay = this.latePhase ? randomBetween(16000, 22000) : randomBetween(11000, 16000);
      this.schedule(
        () => {
          if (!this.audioCtx || !this.masterGain) return;
          const t = this.audioCtx.currentTime;
          const o = this.audioCtx.createOscillator();
          const g = this.audioCtx.createGain();
          o.type = 'sine';
          o.frequency.setValueAtTime(65, t);
          o.frequency.linearRampToValueAtTime(48, t + 2.8);
          g.gain.setValueAtTime(0.001, t);
          g.gain.linearRampToValueAtTime(0.05 * this.atmosphereLevel, t + 1.0);
          g.gain.exponentialRampToValueAtTime(0.001, t + 2.8);
          o.connect(g);
          g.connect(this.masterGain);
          o.start(t);
          o.stop(t + 2.9);
          scheduleBillow();
        },
        delay,
        token,
        'soundscape'
      );
    };

    this.setPortalAtmosphere = (level) => {
      this.atmosphereLevel = level;
      if (!this.audioCtx) return;
      const t = this.audioCtx.currentTime;
      rampParam(breezeGain.gain, 0.2 + level * 0.25, 3, t);
      rampParam(earthGain.gain, 0.12 + level * 0.1, 3, t);
    };

    this.setPortalAtmosphere(0.65);
    scheduleBillow();
  }

  _buildAirship(token) {
    const ctx = this.audioCtx;
    const merger = ctx.createChannelMerger(2);
    const p1 = this._trackSource(ctx.createOscillator());
    const p2 = this._trackSource(ctx.createOscillator());
    const propGain = ctx.createGain();
    this._trackBinaural(propGain, 0.17);
    p1.frequency.value = 52;
    p2.frequency.value = 53.2;
    p1.connect(merger, 0, 0);
    p2.connect(merger, 0, 1);
    merger.connect(propGain);
    propGain.connect(this.masterGain);
    p1.start();
    p2.start();

    const mist = this._trackSource(ctx.createBufferSource());
    mist.buffer = this.pinkBuffer;
    mist.loop = true;
    const mf = ctx.createBiquadFilter();
    mf.type = 'bandpass';
    mf.frequency.value = 300;
    mf.Q.value = 1.0;
    const ml = this._trackSource(ctx.createOscillator());
    const mlg = ctx.createGain();
    ml.type = 'sine';
    ml.frequency.value = 0.05;
    mlg.gain.value = 80;
    ml.connect(mlg);
    mlg.connect(mf.frequency);
    ml.start();
    const mistGain = ctx.createGain();
    mistGain.gain.value = 0.06;
    mist.connect(mf);
    mf.connect(mistGain);
    mistGain.connect(this.masterGain);
    mist.start();

    const warm = this._trackSource(ctx.createOscillator());
    warm.type = 'sine';
    warm.frequency.value = 88;
    const warmGain = ctx.createGain();
    warmGain.gain.value = 0.06;
    warm.connect(warmGain);
    warmGain.connect(this.masterGain);
    warm.start();

    const scheduleCreak = () => {
      if (!this.isPlaying || token !== this.sessionToken) return;
      const delay = this.latePhase ? randomBetween(18000, 26000) : randomBetween(11000, 16000);
      this.schedule(
        () => {
          if (!this.audioCtx || !this.masterGain) return;
          const t = this.audioCtx.currentTime;
          const o = this.audioCtx.createOscillator();
          const f = this.audioCtx.createBiquadFilter();
          const g = this.audioCtx.createGain();
          o.type = 'triangle';
          o.frequency.setValueAtTime(110, t);
          o.frequency.linearRampToValueAtTime(92, t + 1.0);
          o.frequency.linearRampToValueAtTime(104, t + 2.0);
          f.type = 'lowpass';
          f.frequency.value = 220;
          g.gain.setValueAtTime(0.001, t);
          g.gain.linearRampToValueAtTime(0.05 * this.atmosphereLevel, t + 0.7);
          g.gain.exponentialRampToValueAtTime(0.001, t + 2.1);
          o.connect(f);
          f.connect(g);
          g.connect(this.masterGain);
          o.start(t);
          o.stop(t + 2.2);
          scheduleCreak();
        },
        delay,
        token,
        'soundscape'
      );
    };

    this.setPortalAtmosphere = (level) => {
      this.atmosphereLevel = level;
      if (!this.audioCtx) return;
      const t = this.audioCtx.currentTime;
      const propTarget = this.outputMode === 'speaker' ? 0.0001 : 0.06 + level * 0.1;
      rampParam(propGain.gain, propTarget, 3, t);
      rampParam(mistGain.gain, 0.02 + level * 0.04, 3, t);
      rampParam(warmGain.gain, 0.03 + level * 0.04, 3, t);
    };

    this.setPortalAtmosphere(0.5);
    scheduleCreak();
  }

  _buildLighthouse(token) {
    const ctx = this.audioCtx;
    const fog = this._trackSource(ctx.createBufferSource());
    fog.buffer = this.brownBuffer;
    fog.loop = true;
    const ff = ctx.createBiquadFilter();
    ff.type = 'bandpass';
    ff.frequency.value = 210;
    ff.Q.value = 1.0;
    const fogGain = ctx.createGain();
    fogGain.gain.value = 0.04;
    fog.connect(ff);
    ff.connect(fogGain);
    fogGain.connect(this.masterGain);
    fog.start();

    const scheduleSurf = (initialDelay = null) => {
      if (!this.isPlaying || token !== this.sessionToken) return;
      const delay =
        initialDelay !== null
          ? initialDelay
          : this.latePhase
            ? randomBetween(15000, 19500)
            : randomBetween(13000, 16500);
      this.schedule(
        () => {
          if (!this.audioCtx || !this.masterGain) return;
          const t = this.audioCtx.currentTime;
          const src = this.audioCtx.createBufferSource();
          src.buffer = this.brownBuffer;
          const f = this.audioCtx.createBiquadFilter();
          f.type = 'bandpass';
          f.Q.value = 1.0;
          f.frequency.setValueAtTime(90, t);
          f.frequency.linearRampToValueAtTime(240, t + 5);
          f.frequency.linearRampToValueAtTime(80, t + 14);
          const g = this.audioCtx.createGain();
          g.gain.setValueAtTime(0.001, t);
          g.gain.linearRampToValueAtTime(0.08 * this.atmosphereLevel, t + 5);
          g.gain.exponentialRampToValueAtTime(0.001, t + 14);
          src.connect(f);
          f.connect(g);
          g.connect(this.masterGain);
          src.start(t);
          src.stop(t + 14.1);
          scheduleSurf();
        },
        delay,
        token,
        'soundscape'
      );
    };

    const scheduleGear = (initialDelay = null) => {
      if (!this.isPlaying || token !== this.sessionToken) return;
      const delay =
        initialDelay !== null
          ? initialDelay
          : this.latePhase
            ? randomBetween(17000, 22000)
            : randomBetween(14500, 18500);
      this.schedule(
        () => {
          if (!this.audioCtx || !this.masterGain) return;
          const t = this.audioCtx.currentTime;
          const o = this.audioCtx.createOscillator();
          const g = this.audioCtx.createGain();
          o.type = 'sine';
          o.frequency.value = 110;
          g.gain.setValueAtTime(0.001, t);
          g.gain.linearRampToValueAtTime(0.015 * this.atmosphereLevel, t + 1.0);
          g.gain.exponentialRampToValueAtTime(0.001, t + 2.5);
          o.connect(g);
          g.connect(this.masterGain);
          o.start(t);
          o.stop(t + 2.6);
          scheduleGear();
        },
        delay,
        token,
        'soundscape'
      );
    };

    this.setPortalAtmosphere = (level) => {
      this.atmosphereLevel = level;
      if (!this.audioCtx) return;
      rampParam(fogGain.gain, 0.02 + level * 0.03, 3, this.audioCtx.currentTime);
    };

    this.setPortalAtmosphere(0.6);
    scheduleSurf(1200);
    scheduleGear(6500);
  }

  _buildAttic(token) {
    const ctx = this.audioCtx;
    const rain = this._trackSource(ctx.createBufferSource());
    rain.buffer = this.pinkBuffer;
    rain.loop = true;
    const rf = ctx.createBiquadFilter();
    rf.type = 'lowpass';
    rf.frequency.value = 1350;
    const rainGain = ctx.createGain();
    rainGain.gain.value = 0.35;
    rain.connect(rf);
    rf.connect(rainGain);
    rainGain.connect(this.masterGain);
    rain.start();

    const timber = this._trackSource(ctx.createBufferSource());
    timber.buffer = this.brownBuffer;
    timber.loop = true;
    const tf = ctx.createBiquadFilter();
    tf.type = 'lowpass';
    tf.frequency.value = 320;
    const timberGain = ctx.createGain();
    timberGain.gain.value = 0.15;
    timber.connect(tf);
    tf.connect(timberGain);
    timberGain.connect(this.masterGain);
    timber.start();

    const res = this._trackSource(ctx.createOscillator());
    res.type = 'sine';
    res.frequency.value = 64;
    const resGain = ctx.createGain();
    resGain.gain.value = 0.08;
    res.connect(resGain);
    resGain.connect(this.masterGain);
    res.start();

    const scheduleHearth = () => {
      if (!this.isPlaying || token !== this.sessionToken) return;
      const delay = this.latePhase ? randomBetween(22000, 36000) : randomBetween(15000, 30000);
      this.schedule(
        () => {
          if (!this.audioCtx || !this.masterGain) return;
          const t = this.audioCtx.currentTime;
          const src = this.audioCtx.createBufferSource();
          src.buffer = this.pinkBuffer;
          const f = this.audioCtx.createBiquadFilter();
          f.type = 'lowpass';
          f.frequency.value = 600;
          const g = this.audioCtx.createGain();
          g.gain.setValueAtTime(0.001, t);
          g.gain.linearRampToValueAtTime(0.025 * this.atmosphereLevel, t + 0.5);
          g.gain.exponentialRampToValueAtTime(0.001, t + 2.0);
          src.connect(f);
          f.connect(g);
          g.connect(this.masterGain);
          src.start(t);
          src.stop(t + 2.1);
          scheduleHearth();
        },
        delay,
        token,
        'soundscape'
      );
    };

    this.setPortalAtmosphere = (level) => {
      this.atmosphereLevel = level;
      if (!this.audioCtx) return;
      const t = this.audioCtx.currentTime;
      rampParam(rainGain.gain, 0.11 + level * 0.21, 3, t);
      rampParam(timberGain.gain, 0.075 + level * 0.11, 3, t);
      rampParam(resGain.gain, 0.05 + level * 0.05, 3, t);
    };

    this.setPortalAtmosphere(0.5);
    scheduleHearth();
  }

  _buildSnowpiercer(token) {
    const ctx = this.audioCtx;
    const cabin = this._trackSource(ctx.createOscillator());
    cabin.type = 'sine';
    cabin.frequency.value = 54;
    const cabinGain = ctx.createGain();
    cabinGain.gain.value = 0.27;
    cabin.connect(cabinGain);
    cabinGain.connect(this.masterGain);
    cabin.start();

    const wind = this._trackSource(ctx.createBufferSource());
    wind.buffer = this.pinkBuffer;
    wind.loop = true;
    const wf = ctx.createBiquadFilter();
    wf.type = 'bandpass';
    wf.frequency.value = 320;
    wf.Q.value = 1.0;
    const wl = this._trackSource(ctx.createOscillator());
    const wlg = ctx.createGain();
    wl.type = 'sine';
    wl.frequency.value = 0.06;
    wlg.gain.value = 100;
    wl.connect(wlg);
    wlg.connect(wf.frequency);
    wl.start();
    const windGain = ctx.createGain();
    windGain.gain.value = 0.075;
    wind.connect(wf);
    wf.connect(windGain);
    windGain.connect(this.masterGain);
    wind.start();

    const rad = this._trackSource(ctx.createBufferSource());
    rad.buffer = this.pinkBuffer;
    rad.loop = true;
    const rf = ctx.createBiquadFilter();
    rf.type = 'lowpass';
    rf.frequency.value = 950;
    const radGain = ctx.createGain();
    radGain.gain.value = 0.03;
    rad.connect(rf);
    rf.connect(radGain);
    radGain.connect(this.masterGain);
    rad.start();

    const scheduleRail = () => {
      if (!this.isPlaying || token !== this.sessionToken) return;
      this.schedule(
        () => {
          if (!this.audioCtx || !this.masterGain) return;
          const t = this.audioCtx.currentTime;
          const base = randomBetween(58, 66);
          const pairGap = 0.28;
          const strength = (0.1 + Math.random() * 0.03) * (0.4 + this.atmosphereLevel * 0.6);
          [0, pairGap].forEach((off, idx) => {
            const o = this.audioCtx.createOscillator();
            const g = this.audioCtx.createGain();
            o.type = 'triangle';
            o.frequency.setValueAtTime(base - idx * 3, t + off);
            o.frequency.exponentialRampToValueAtTime(30, t + off + 0.18);
            g.gain.setValueAtTime(0.001, t + off);
            g.gain.linearRampToValueAtTime(strength, t + off + 0.08);
            g.gain.exponentialRampToValueAtTime(0.001, t + off + 0.19);
            o.connect(g);
            g.connect(this.masterGain);
            o.start(t + off);
            o.stop(t + off + 0.21);
          });
          scheduleRail();
        },
        randomBetween(3200, 4200),
        token,
        'soundscape'
      );
    };

    this.setPortalAtmosphere = (level) => {
      this.atmosphereLevel = level;
      if (!this.audioCtx) return;
      const t = this.audioCtx.currentTime;
      rampParam(windGain.gain, 0.03 + level * 0.05, 3, t);
      rampParam(radGain.gain, 0.01 + level * 0.02, 3, t);
      rampParam(cabinGain.gain, 0.15 + level * 0.15, 3, t);
    };

    this.setPortalAtmosphere(0.55);
    scheduleRail();
  }

  _buildLantern(token) {
    const ctx = this.audioCtx;
    const water = this._trackSource(ctx.createBufferSource());
    water.buffer = this.pinkBuffer;
    water.loop = true;
    const wf = ctx.createBiquadFilter();
    wf.type = 'lowpass';
    wf.frequency.value = 320;
    const waterGain = ctx.createGain();
    waterGain.gain.value = 0.5;
    water.connect(wf);
    wf.connect(waterGain);
    waterGain.connect(this.masterGain);
    water.start();

    const hullOsc = this._trackSource(ctx.createOscillator());
    hullOsc.type = 'sine';
    hullOsc.frequency.value = 48;
    const hullGain = ctx.createGain();
    hullGain.gain.value = 0.12;
    hullOsc.connect(hullGain);
    hullGain.connect(this.masterGain);
    hullOsc.start();

    const scheduleOar = () => {
      if (!this.isPlaying || token !== this.sessionToken) return;
      const delay = this.latePhase ? randomBetween(9500, 13000) : randomBetween(6500, 9000);
      this.schedule(
        () => {
          if (!this.audioCtx || !this.masterGain) return;
          const t = this.audioCtx.currentTime;
          const src = this.audioCtx.createBufferSource();
          src.buffer = this.pinkBuffer;
          const f = this.audioCtx.createBiquadFilter();
          f.type = 'bandpass';
          f.frequency.value = 280;
          f.Q.value = 1.5;
          const g = this.audioCtx.createGain();
          g.gain.setValueAtTime(0.001, t);
          g.gain.linearRampToValueAtTime(0.06 * this.atmosphereLevel, t + 0.4);
          g.gain.exponentialRampToValueAtTime(0.001, t + 1.6);
          src.connect(f);
          f.connect(g);
          g.connect(this.masterGain);
          src.start(t);
          src.stop(t + 1.7);
          scheduleOar();
        },
        delay,
        token,
        'soundscape'
      );
    };

    const scheduleFrog = () => {
      if (!this.isPlaying || token !== this.sessionToken) return;
      this.schedule(
        () => {
          if (!this.audioCtx || !this.masterGain) return;
          const t = this.audioCtx.currentTime;
          [0, 0.35].forEach((off) => {
            const o = this.audioCtx.createOscillator();
            const g = this.audioCtx.createGain();
            o.type = 'triangle';
            o.frequency.setValueAtTime(180, t + off);
            g.gain.setValueAtTime(0.001, t + off);
            g.gain.linearRampToValueAtTime(0.016 * this.atmosphereLevel, t + off + 0.08);
            g.gain.exponentialRampToValueAtTime(0.001, t + off + 0.28);
            o.connect(g);
            g.connect(this.masterGain);
            o.start(t + off);
            o.stop(t + off + 0.3);
          });
          scheduleFrog();
        },
        randomBetween(25000, 45000),
        token,
        'soundscape'
      );
    };

    this.setPortalAtmosphere = (level) => {
      this.atmosphereLevel = level;
      if (!this.audioCtx) return;
      const t = this.audioCtx.currentTime;
      rampParam(waterGain.gain, 0.18 + level * 0.3, 3, t);
      rampParam(hullGain.gain, 0.05 + level * 0.15, 3, t);
    };

    this.setPortalAtmosphere(0.5);
    scheduleOar();
    scheduleFrog();
  }

  _buildNebula() {
    const ctx = this.audioCtx;
    const washGain = ctx.createGain();
    washGain.gain.value = 0.35;
    washGain.connect(this.masterGain);
    [140, 220].forEach((freq) => {
      const src = this._trackSource(ctx.createBufferSource());
      src.buffer = this.brownBuffer;
      src.loop = true;
      src.playbackRate.value = 0.8;
      const f = ctx.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.value = freq;
      const lfo = this._trackSource(ctx.createOscillator());
      const lg = ctx.createGain();
      lfo.type = 'sine';
      lfo.frequency.value = 0.045;
      lg.gain.value = 20;
      lfo.connect(lg);
      lg.connect(f.frequency);
      lfo.start();
      src.connect(f);
      f.connect(washGain);
      src.start();
    });

    const thrumGain = ctx.createGain();
    thrumGain.gain.value = 0.2;
    thrumGain.connect(this.masterGain);
    [40, 80].forEach((freq) => {
      const o = this._trackSource(ctx.createOscillator());
      o.type = 'sine';
      o.frequency.value = freq;
      o.connect(thrumGain);
      o.start();
    });
    const tl = this._trackSource(ctx.createOscillator());
    const tlg = ctx.createGain();
    tl.type = 'sine';
    tl.frequency.value = 0.05;
    tlg.gain.value = 0.03;
    tl.connect(tlg);
    tlg.connect(thrumGain.gain);
    tl.start();

    const vent = this._trackSource(ctx.createBufferSource());
    vent.buffer = this.pinkBuffer;
    vent.loop = true;
    const vf = ctx.createBiquadFilter();
    vf.type = 'lowpass';
    vf.frequency.value = 380;
    const ventGain = ctx.createGain();
    ventGain.gain.value = 0.03;
    vent.connect(vf);
    vf.connect(ventGain);
    ventGain.connect(this.masterGain);
    vent.start();

    this.setPortalAtmosphere = (level) => {
      this.atmosphereLevel = level;
      if (!this.audioCtx) return;
      const t = this.audioCtx.currentTime;
      rampParam(washGain.gain, 0.2 + level * 0.2, 3, t);
      rampParam(thrumGain.gain, 0.12 + level * 0.1, 3, t);
      rampParam(ventGain.gain, 0.02 + level * 0.02, 3, t);
    };

    this.setPortalAtmosphere(0.5);
  }

  // --- Portal Journey Sequence Runner ---
  async _runPreflights({ unwind, shuffle: doShuffle }, nextClipPath, token) {
    if (unwind && this.isPlaying && token === this.sessionToken) {
      for (let i = 1; i <= 10; i++) {
        if (!this.isPlaying || token !== this.sessionToken) return;
        const stepNum = String(i).padStart(2, '0');
        const nextStep =
          i < 10
            ? `audio/preflight/body_unwind/step_${String(i + 1).padStart(2, '0')}.${AUDIO_EXT}`
            : !doShuffle
              ? nextClipPath
              : null;
        this.onStatus(`Pre-Flight: Body Unwind (${i}/10)`);
        if (nextStep) this.prefetchClip(nextStep, token);
        await this.playVoicePath(`audio/preflight/body_unwind/step_${stepNum}.${AUDIO_EXT}`, 0.82, token);
        if (!this.isPlaying || token !== this.sessionToken) return;
        if (!(await this.waitSeconds(randomBetween(7, 10), token))) return;
      }
    }

    if (doShuffle && this.isPlaying && token === this.sessionToken) {
      const pool = Array.from({ length: 40 }, (_, i) => String(i + 1).padStart(2, '0'));
      const tonightObjects = shuffle(pool).slice(0, 25);
      for (let i = 0; i < tonightObjects.length; i++) {
        if (!this.isPlaying || token !== this.sessionToken) return;
        const nextObj =
          i + 1 < tonightObjects.length
            ? `audio/preflight/mind_shuffle/obj_${tonightObjects[i + 1]}.${AUDIO_EXT}`
            : nextClipPath;
        this.onStatus(`Pre-Flight: Mind Shuffle (${i + 1}/${tonightObjects.length})`);
        if (nextObj) this.prefetchClip(nextObj, token);
        await this.playVoicePath(
          `audio/preflight/mind_shuffle/obj_${tonightObjects[i]}.${AUDIO_EXT}`,
          0.78,
          token
        );
        if (!this.isPlaying || token !== this.sessionToken) return;
        if (!(await this.waitSeconds(randomBetween(6, 10), token))) return;
      }
    }
  }

  async _runPortalSequence(portal, preflights, token) {
    const depChoice = portal.ordered ? 1 : randomBetween(1, 3);
    const depKey = `departure_${depChoice}`;
    const depPath = `${portal.audioDir}/${depKey}.${AUDIO_EXT}`;

    if (preflights.unwind) {
      this.prefetchClip(`audio/preflight/body_unwind/step_01.${AUDIO_EXT}`, token);
    } else {
      this.prefetchClip(depPath, token);
    }

    this.onStatus(`Settling into ${portal.title}...`);
    if (portal.ordered) {
      this.prefetchClip(portal.audioDir + '/cue_1.mp3', token);
      await this.roomReady;
      if (!this.isPlaying || token !== this.sessionToken) return;
    }
    if (!(await this.waitSeconds(3, token))) return;

    await this._runPreflights(preflights, depPath, token);
    if (!this.isPlaying || token !== this.sessionToken) return;

    if (portal.atmosphere.departure !== null && this.setPortalAtmosphere) {
      this.setPortalAtmosphere(portal.atmosphere.departure);
    }
    this.setEyelidPhase('departure', token);
    this.onStatus(portal.ordered ? portal.boardingLabel : `Phase 1: ${portal.boardingLabel}...`);

    const allDrifts = Array.from(
      { length: portal.driftPool },
      (_, i) => `drift_${String(i + 1).padStart(2, '0')}`
    );
    const tonightDrifts = portal.ordered ? allDrifts : shuffle(allDrifts).slice(0, portal.driftCount);
    const seedChoice = portal.ordered ? 1 : randomBetween(1, 3);
    const seedPath = `${portal.audioDir}/lucid_seed_${seedChoice}.${AUDIO_EXT}`;

    const playedDep = await this.playVoicePath(
      depPath,
      portal.volumes.departure,
      token,
      depKey,
      portal.cueMap,
      portal.lpHz
    );
    if (!playedDep && portal.ordered && this.isPlaying && token === this.sessionToken) {
      this.stop('Narration unavailable. Try again or choose Sounds only.');
      return;
    }
    if (!playedDep && depChoice !== 1 && this.isPlaying && token === this.sessionToken) {
      await this.playVoicePath(
        `${portal.audioDir}/departure_1.${AUDIO_EXT}`,
        portal.volumes.departure,
        token,
        'departure_1',
        portal.cueMap,
        portal.lpHz
      );
    }

    for (let i = 0; i < tonightDrifts.length; i++) {
      if (!this.isPlaying || token !== this.sessionToken) return;
      const clipKey = tonightDrifts[i];
      const clipPath = `${portal.audioDir}/${clipKey}.${AUDIO_EXT}`;
      this.prefetchClip(clipPath, token);
      const detail = portal.roomCues?.[clipKey];
      if (detail) this.prefetchClip(portal.audioDir + '/cue_' + detail + '.mp3', token);

      const [minGap, maxGap] = i < portal.lateIndex ? portal.gaps.early : portal.gaps.late;
      const gap = randomBetween(minGap, maxGap);
      this.onStatus(portal.ordered ? (i < portal.lateIndex ? portal.driftLabel : portal.pauseNote) : `Phase 2: ${portal.driftLabel} (${i + 1}/${tonightDrifts.length}) — ${portal.pauseNote}`);
      if (!(await this.waitSeconds(gap, token))) return;

      if (i === 0) {
        if (portal.atmosphere.early !== null && this.setPortalAtmosphere) {
          this.setPortalAtmosphere(portal.atmosphere.early);
        }
        this.setEyelidPhase('early', token);
      }
      if (i === portal.lateIndex) {
        this.latePhase = true;
        if (portal.id === 'moon_bus') this.nodes.moonPingEnabled = false;
        if (portal.atmosphere.late !== null && this.setPortalAtmosphere) {
          this.setPortalAtmosphere(portal.atmosphere.late);
        }
        this.setEyelidPhase('late', token);
      }

      this.onStatus(portal.ordered ? (i < portal.lateIndex ? portal.driftLabel : portal.pauseNote) : `Phase 2: ${portal.driftLabel} (${i + 1}/${tonightDrifts.length})`);
      await this.playVoicePath(clipPath, portal.volumes.drift, token, clipKey, portal.cueMap, portal.lpHz);
    }

    if (!this.isPlaying || token !== this.sessionToken) return;
    if (portal.atmosphere.lucid !== null && this.setPortalAtmosphere) {
      this.setPortalAtmosphere(portal.atmosphere.lucid);
    }
    this.setEyelidPhase('lucid', token);
    this.prefetchClip(seedPath, token);
    this.onStatus(portal.ordered ? 'Settling into the quiet' : 'Phase 3: Deepening Hypnagogia...');
    if (!(await this.waitSeconds(randomBetween(portal.gaps.seed[0], portal.gaps.seed[1]), token))) return;

    this.onStatus(portal.ordered ? 'Goodnight' : 'Phase 3: Planting Lucid Seed...');
    await this.playVoicePath(seedPath, portal.volumes.seed, token, null, null, portal.lpHz);

    if (token !== this.sessionToken || !this.isPlaying) return;
    if (portal.ordered && this.sleepTimerMinutes > 0) {
      this.onStatus(portal.pauseNote);
      return;
    }
    this._fadeOutSoundscape(token, 480, portal.ordered ? 'Fading into silence' : 'Phase 4: 8-Minute Soundscape Fade to Silence');
  }

  _fadeOutSoundscape(token, fadeSeconds = 480, label = 'Fading to silence...') {
    if (!this.isPlaying || token !== this.sessionToken || !this.audioCtx) return;
    if (!this.masterGain) {
      this.stop('Session complete — Goodnight');
      return;
    }
    this.onStatus(label);
    rampParam(this.masterGain.gain, 0.0001, fadeSeconds, this.audioCtx.currentTime);
    this.schedule(
      () => {
        if (this.isPlaying && token === this.sessionToken) {
          this.stop('Session complete — Goodnight');
        }
      },
      fadeSeconds * 1000,
      token,
      'session'
    );
  }

  // --- Night Library Episode Seeking ---
  seekEpisode(seconds) {
    if (this.sessionKind !== 'episode' || !this.episodeEl) return;
    const dur = this.episodeEl.duration;
    if (!Number.isFinite(dur) || dur <= 0) return;
    const clamped = Math.max(0, Math.min(dur - 0.5, Number(seconds)));
    this.episodeEl.currentTime = clamped;
    this.onEpisodeProgress({ currentTime: clamped, duration: dur });
  }

  seekEpisodeBy(deltaSec) {
    if (this.sessionKind !== 'episode' || !this.episodeEl) return;
    this.seekEpisode((this.episodeEl.currentTime || 0) + deltaSec);
  }

  // --- Public Lifecycle API ---
  start(portalId, preflights = { unwind: false, shuffle: false }, sleepTimerMinutes = 0) {
    const portal = PORTAL_BY_ID[portalId];
    if (!portal) return false;

    if (this.isPlaying) this.stop('');

    this.isPlaying = true;
    this.isPaused = false;
    this.sessionKind = 'portal';
    this.activePortalId = portalId;
    this.activeEpisodeId = null;
    this.activeSoundscapeId = portalId;
    const token = ++this.sessionToken;

    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    this.audioCtx = new AudioCtx();
    if (this.audioCtx.state === 'suspended') {
      this.audioCtx.resume().catch(() => {});
    }

    this._initBuses();
    this._startSoundscape(portalId, token, null, preflights.soundsOnly);
    this._startKeepalive();
    this._updateMediaSession({ title: portal.title, subtitle: portal.subtitle }, 'playing');

    this.setSleepTimer(sleepTimerMinutes);
    this.onStateChange({ isPlaying: true, isPaused: false, kind: 'portal', portal, episode: null, soundscapeId: portalId });
    if (preflights.soundsOnly) {
      this.onStatus('Sounds only');
    } else {
      this._runPortalSequence(portal, preflights, token);
    }
    return true;
  }

  startEpisode(episodeId, soundscapeId = null, { startAt = 0, sleepTimerMinutes = 0 } = {}) {
    const episode = EPISODE_BY_ID[episodeId];
    if (!episode) return false;

    if (this.isPlaying) this.stop('');

    const bedId = soundscapeId === null ? episode.defaultSoundscape : soundscapeId;
    this.isPlaying = true;
    this.isPaused = false;
    this.sessionKind = 'episode';
    this.activePortalId = null;
    this.activeEpisodeId = episodeId;
    this.activeSoundscapeId = bedId || 'none';
    const token = ++this.sessionToken;

    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    this.audioCtx = new AudioCtx();
    if (this.audioCtx.state === 'suspended') {
      this.audioCtx.resume().catch(() => {});
    }

    this._initBuses();
    if (this.activeSoundscapeId !== 'none') {
      this._startSoundscape(this.activeSoundscapeId, token, 0.20);
      this.setEyelidPhase('early', token);
      this.duckBed(true, token);
    }

    // Stream episode audio through Web Audio low-pass + voice bus
    const el = document.createElement('audio');
    el.src = episode.audioPath;
    el.preload = 'auto';
    el.setAttribute('playsinline', '');
    el.crossOrigin = 'anonymous';
    el.preservesPitch = true;
    el.playbackRate = this.voiceSpeed || 1;
    this.episodeEl = el;

    const srcNode = this.audioCtx.createMediaElementSource(el);
    const lp = this.audioCtx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = this.toneHz();
    srcNode.connect(lp);
    lp.connect(this.voicePresence);
    this.episodeSourceNode = srcNode;
    this.episodeLpNode = lp;

    el.addEventListener('loadedmetadata', () => {
      if (token !== this.sessionToken) return;
      if (startAt > 5 && Number.isFinite(el.duration) && startAt < el.duration - 15) {
        el.currentTime = startAt;
      }
      this.onEpisodeProgress({ currentTime: el.currentTime || 0, duration: el.duration || 0 });
    });

    el.addEventListener('ended', () => {
      if (!this.isPlaying || token !== this.sessionToken) return;
      saveEpisodeProgress(episode.id, el.duration || 0, el.duration || 0);
      this.duckBed(false, token);
      if (this.activeSoundscapeId !== 'none' && this.masterGain) {
        this.setEyelidPhase('lucid', token);
        this._fadeOutSoundscape(token, 180, 'Story complete — 3-Minute Soundscape Fade');
      } else {
        this.stop('Story complete — Goodnight');
      }
    });

    el.addEventListener('error', () => {
      if (token !== this.sessionToken) return;
      this.stop('Audio unavailable. Check your connection or play a saved session.');
    });

    const playPromise = el.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(err => {
        if (token === this.sessionToken && err.name !== 'AbortError') this.stop('Playback could not start. Try again.');
      });
    }

    clearInterval(this.episodeProgressTimer);
    this.episodeProgressTimer = setInterval(() => {
      if (!this.isPlaying || token !== this.sessionToken || !this.episodeEl) return;
      const cur = this.episodeEl.currentTime || 0;
      const dur = this.episodeEl.duration || 0;
      if (dur > 0) {
        this.onEpisodeProgress({ currentTime: cur, duration: dur });
        if (!this.isPaused) saveEpisodeProgress(episode.id, cur, dur);
      }
    }, 500);

    this._updateMediaSession(
      { title: episode.title, artist: `Dream Portals · ${episode.category}`, subtitle: 'Dream Portals' },
      'playing'
    );
    this.onStatus(episode.category);
    this.setSleepTimer(sleepTimerMinutes);

    this.onStateChange({
      isPlaying: true,
      isPaused: false,
      kind: 'episode',
      portal: null,
      episode,
      soundscapeId: this.activeSoundscapeId,
    });
    return true;
  }

  pause() {
    if (!this.isPlaying || this.isPaused) return;
    this.isPaused = true;
    this.pauseAllTimers();
    if (this.episodeEl && !this.episodeEl.paused) {
      try {
        this.episodeEl.pause();
      } catch {}
    }
    if (this.audioCtx && this.audioCtx.state === 'running') {
      this.audioCtx.suspend().catch(() => {});
    }
    this._pauseKeepalive();

    const portal = this.activePortalId ? PORTAL_BY_ID[this.activePortalId] : null;
    const episode = this.activeEpisodeId ? EPISODE_BY_ID[this.activeEpisodeId] : null;
    this._updateMediaSession(portal || episode, 'paused');
    this.onStatus('Paused');
    this.onStateChange({
      isPlaying: true,
      isPaused: true,
      kind: this.sessionKind,
      portal,
      episode,
      soundscapeId: this.activeSoundscapeId,
    });
  }

  resume() {
    if (!this.isPlaying || !this.isPaused) return;
    this.isPaused = false;
    if (this.audioCtx && this.audioCtx.state === 'suspended') {
      this.audioCtx.resume().catch(() => {});
    }
    if (this.episodeEl && this.sessionKind === 'episode') {
      const p = this.episodeEl.play();
      if (p && typeof p.catch === 'function') p.catch(() => {});
    } else {
      this._startKeepalive();
    }
    this.resumeAllTimers();

    const portal = this.activePortalId ? PORTAL_BY_ID[this.activePortalId] : null;
    const episode = this.activeEpisodeId ? EPISODE_BY_ID[this.activeEpisodeId] : null;
    this._updateMediaSession(portal || episode, 'playing');
    this.onStateChange({
      isPlaying: true,
      isPaused: false,
      kind: this.sessionKind,
      portal,
      episode,
      soundscapeId: this.activeSoundscapeId,
    });
  }

  togglePause() {
    if (this.isPaused) this.resume();
    else this.pause();
  }

  stop(message = 'Journey ended') {
    const wasPlaying = this.isPlaying;
    if (this.sessionKind === 'episode' && this.episodeEl && this.activeEpisodeId) {
      saveEpisodeProgress(this.activeEpisodeId, this.episodeEl.currentTime || 0, this.episodeEl.duration || 0);
    }

    this.isPlaying = false;
    this.isPaused = false;
    this.sessionKind = null;
    this.activePortalId = null;
    this.activeEpisodeId = null;
    this.activeSoundscapeId = null;
    this.sessionToken++;

    this.clearAllTimers();
    this._teardownSoundscape();
    clearInterval(this.sleepIntervalId);
    this.sleepIntervalId = null;
    this.sleepRemainingMs = 0;
    this.sleepFadeTriggered = false;
    this.onTimerTick(0);

    clearInterval(this.episodeProgressTimer);
    this.episodeProgressTimer = null;

    if (this.episodeEl) {
      try {
        this.episodeEl.pause();
        this.episodeEl.removeAttribute('src');
        this.episodeEl.load();
      } catch {}
      this.episodeEl = null;
    }
    if (this.episodeSourceNode) {
      try {
        this.episodeSourceNode.disconnect();
      } catch {}
      this.episodeSourceNode = null;
    }
    if (this.episodeLpNode) {
      try {
        this.episodeLpNode.disconnect();
      } catch {}
      this.episodeLpNode = null;
    }

    if (this.currentVoiceSource) {
      try {
        this.currentVoiceSource.onended = null;
        this.currentVoiceSource.stop();
      } catch {}
      this.currentVoiceSource = null;
    }

    this.clipCache.clear();
    this.bedHighpass = null;
    this.bedMidFilter = null;
    this.bedFilter = null;
    this.bedBusGain = null;
    this.clipFilter = null;
    this.voicePresence = null;
    this.voiceBusGain = null;
    this.outputLimiter = null;
    this.atmosphereLevel = 1.0;
    this.latePhase = false;

    if (this.audioCtx) {
      const ctx = this.audioCtx;
      this.audioCtx = null;
      ctx.close().catch(() => {});
    }

    this._pauseKeepalive();
    this._updateMediaSession(null, 'none');

    if (message) this.onStatus(message);
    if (wasPlaying) {
      this.onStateChange({
        isPlaying: false,
        isPaused: false,
        kind: null,
        portal: null,
        episode: null,
        soundscapeId: null,
      });
    }
  }
}
