// Night Library catalog — Kokoro-82M voiced bedtime stories, philosophy, history, psychology, and cosmology.

export const LIBRARY_CATEGORIES = [
  'All',
  'Philosophy',
  'History',
  'Psychology',
  'Cosmology',
  'Stories',
];

export const EPISODES = [
  {
    id: 'stoic_evening',
    title: 'Marcus Aurelius & the Quiet Mind',
    subtitle: 'Evening reflections from a tent by the Danube — sorting what you hold and closing the day’s ledger.',
    category: 'Philosophy',
    emoji: '🏛️',
    accent: '#e8c07a',
    voiceLabel: 'George · Calm British',
    defaultSoundscape: 'attic_library',
    audioPath: 'audio/library/stoic_evening.mp3',
    lpHz: 3400,
    approxMin: 7,
  },
  {
    id: 'silk_road_caravans',
    title: 'Caravans of the Ancient Silk Road',
    subtitle: 'Dusk marches under Polaris, stone caravanserais, saffron tea, and quiet courtyards beyond Samarkand.',
    category: 'History',
    emoji: '🐪',
    accent: '#e09a5a',
    voiceLabel: 'George · Calm British',
    defaultSoundscape: 'desert_caravan',
    audioPath: 'audio/library/silk_road_caravans.mp3',
    lpHz: 3400,
    approxMin: 7,
  },
  {
    id: 'sleeping_brain',
    title: 'How the Brain Tidies Up in Sleep',
    subtitle: 'Alpha to delta tides, memory replay, the glymphatic night wash, and why REM softens emotional edges.',
    category: 'Psychology',
    emoji: '🧠',
    accent: '#73daca',
    voiceLabel: 'Nicole & Heart · Warm Blend',
    defaultSoundscape: 'rainforest',
    audioPath: 'audio/library/sleeping_brain.mp3',
    lpHz: 3500,
    approxMin: 7,
  },
  {
    id: 'voyager_interstellar',
    title: 'Voyager 1 Beyond the Sun',
    subtitle: 'A 176-year alignment, Saturn’s ice rings, the Pale Blue Dot, and a Golden Record drifting between stars.',
    category: 'Cosmology',
    emoji: '🛰️',
    accent: '#a78bfa',
    voiceLabel: 'George · Calm British',
    defaultSoundscape: 'nebula_cruiser',
    audioPath: 'audio/library/voyager_interstellar.mp3',
    lpHz: 3400,
    approxMin: 7,
  },
  {
    id: 'bamboo_cutter',
    title: 'The Bamboo Cutter & the Moon',
    subtitle: 'A slow, atmospheric retelling of Japan’s oldest lunar folktale — misty groves and autumn moonlight.',
    category: 'Stories',
    emoji: '🎋',
    accent: '#ffb86b',
    voiceLabel: 'Nicole & Heart · Warm Blend',
    defaultSoundscape: 'lantern',
    audioPath: 'audio/library/bamboo_cutter.mp3',
    lpHz: 3500,
    approxMin: 7,
  },
  {
    id: 'tao_water',
    title: 'Water & Stillness — Notes from the Tao',
    subtitle: 'Wu wei, letting muddy water clear on its own, the value of empty space, and the uncarved block.',
    category: 'Philosophy',
    emoji: '🌊',
    accent: '#7dcfff',
    voiceLabel: 'Nicole & Heart · Warm Blend',
    defaultSoundscape: 'sailboat',
    audioPath: 'audio/library/tao_water.mp3',
    lpHz: 3500,
    approxMin: 7,
  },
];

export const EPISODE_BY_ID = Object.fromEntries(EPISODES.map((e) => [e.id, e]));

const PROGRESS_KEY = 'dream-library-progress';

export function getAllEpisodeProgress() {
  try {
    return JSON.parse(localStorage.getItem(PROGRESS_KEY) || '{}');
  } catch {
    return {};
  }
}

export function getEpisodeProgress(id) {
  const map = getAllEpisodeProgress();
  return map[id] || null;
}

export function saveEpisodeProgress(id, currentTime, duration) {
  if (!id || !Number.isFinite(currentTime) || !Number.isFinite(duration) || duration <= 0) return;
  const map = getAllEpisodeProgress();
  // Clear progress if finished (within last 12s)
  if (currentTime >= duration - 12 || currentTime < 5) {
    delete map[id];
  } else {
    map[id] = { currentTime: Math.floor(currentTime), duration: Math.round(duration), updatedAt: Date.now() };
  }
  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(map));
  } catch {}
}

export async function loadLibraryManifest() {
  try {
    const res = await fetch('audio/library/manifest.json');
    if (!res.ok) return {};
    return await res.json();
  } catch {
    return {};
  }
}
