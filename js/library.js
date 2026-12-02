// Night Library catalog — 20 Kokoro-82M voiced Yoga Nidra, Meditation, Philosophy, History, Psychology, Cosmology, Nature & Bedtime Stories.

export const LIBRARY_CATEGORIES = [
  'All',
  'Yoga Nidra',
  'Meditation',
  'Philosophy',
  'History',
  'Psychology',
  'Cosmology',
  'Nature & Earth',
  'Stories & Myth',
];

export const EPISODES = [
  {
    id: 'nidra_deep_sleep',
    title: 'Yoga Nidra for Deep Sleep',
    subtitle: 'Trauma-informed 8-stage sleep nidra: inner sanctuary, sankalpa, right-to-left somatic body scan, breath countdown, and silent drift.',
    category: 'Yoga Nidra',
    emoji: '🌙',
    accent: '#7ec4a7',
    voiceLabel: 'George · Clinical Calm',
    defaultSoundscape: 'rainforest',
    audioPath: 'audio/library/nidra_deep_sleep.mp3',
    lpHz: 3300,
    approxMin: 9,
  },
  {
    id: 'nidra_resilience',
    title: 'Yoga Nidra for Resilience & Integration',
    subtitle: 'Nervous-system grounding, somatic integration, warmth and coolness opposites, and deep twilight steadiness for evening or afternoon.',
    category: 'Yoga Nidra',
    emoji: '🌿',
    accent: '#7ec4a7',
    voiceLabel: 'George · Clinical Calm',
    defaultSoundscape: 'attic_library',
    audioPath: 'audio/library/nidra_resilience.mp3',
    lpHz: 3300,
    approxMin: 8,
  },
  {
    id: 'nidra_personal_restoration',
    title: 'Personal Restoration & NSDR Reset',
    subtitle: 'Physiological sighs, jaw and shoulder release, and non-sleep deep rest to clear cortisol and restore calm mental clarity.',
    category: 'Yoga Nidra',
    emoji: '✨',
    accent: '#9bd8be',
    voiceLabel: 'Nicole & Heart · Warm Blend',
    defaultSoundscape: 'sailboat',
    audioPath: 'audio/library/nidra_personal_restoration.mp3',
    lpHz: 3400,
    approxMin: 6,
  },
  {
    id: 'savasana_winddown',
    title: 'Savasana — Post-Yoga Grounding & Release',
    subtitle: 'Unhurried corpse-pose surrender: melting every contact point into earth and letting the body absorb stillness effortlessly.',
    category: 'Meditation',
    emoji: '🕊️',
    accent: '#d9b77c',
    voiceLabel: 'Nicole & Heart · Warm Blend',
    defaultSoundscape: 'rainforest',
    audioPath: 'audio/library/savasana_winddown.mp3',
    lpHz: 3400,
    approxMin: 6,
  },
  {
    id: 'meditation_body_scan',
    title: 'Classic Deep Body Scan Meditation',
    subtitle: 'Grounded, zero-cliché mindfulness sweep from crown of head to soles of feet — quiet presence for evening wind-down.',
    category: 'Meditation',
    emoji: '🪷',
    accent: '#d9b77c',
    voiceLabel: 'George · Clinical Calm',
    defaultSoundscape: 'lantern',
    audioPath: 'audio/library/meditation_body_scan.mp3',
    lpHz: 3300,
    approxMin: 6,
  },
  {
    id: 'meditation_478_anxiety',
    title: '4-7-8 Breath & Quiet Mind Meditation',
    subtitle: 'Four gentle rounds of parasympathetic 4-7-8 breathing followed by wide-sky open awareness to quiet 2 AM overthinking.',
    category: 'Meditation',
    emoji: '🌬️',
    accent: '#8ab4e8',
    voiceLabel: 'Nicole & Heart · Warm Blend',
    defaultSoundscape: 'snowpiercer',
    audioPath: 'audio/library/meditation_478_anxiety.mp3',
    lpHz: 3400,
    approxMin: 6,
  },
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
    approxMin: 6,
  },
  {
    id: 'library_alexandria',
    title: 'The Lost Scrolls of Alexandria',
    subtitle: 'Cedarwood cubbies, harbor lamps, Eratosthenes measuring Earth with a shadow, and the quiet halls of the Mouseion.',
    category: 'History',
    emoji: '📜',
    accent: '#e8c07a',
    voiceLabel: 'George · Calm British',
    defaultSoundscape: 'attic_library',
    audioPath: 'audio/library/library_alexandria.mp3',
    lpHz: 3400,
    approxMin: 6,
  },
  {
    id: 'edo_night_watch',
    title: 'Night Watchmen of Old Edo',
    subtitle: 'Wooden clappers along dark canal lanes, persimmon paper lanterns, soba carts, and how a million-person city rested.',
    category: 'History',
    emoji: '🏮',
    accent: '#ffb86b',
    voiceLabel: 'Nicole & Heart · Warm Blend',
    defaultSoundscape: 'lantern',
    audioPath: 'audio/library/edo_night_watch.mp3',
    lpHz: 3500,
    approxMin: 6,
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
    id: 'calm_biases',
    title: 'The Quiet Map of Cognitive Biases',
    subtitle: 'Availability, anchoring, and the spotlight effect — why recognizing mental shortcuts quiets midnight overthinking.',
    category: 'Psychology',
    emoji: '🧭',
    accent: '#a0d8ff',
    voiceLabel: 'George · Calm British',
    defaultSoundscape: 'snowpiercer',
    audioPath: 'audio/library/calm_biases.mp3',
    lpHz: 3400,
    approxMin: 6,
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
    approxMin: 6,
  },
  {
    id: 'how_stars_are_born',
    title: 'Inside a Stellar Nursery',
    subtitle: 'Cold hydrogen clouds in Orion, the million-year birth of a sun, and how ancient stars forged the iron in our blood.',
    category: 'Cosmology',
    emoji: '✨',
    accent: '#c0a0ff',
    voiceLabel: 'George · Calm British',
    defaultSoundscape: 'nebula_cruiser',
    audioPath: 'audio/library/how_stars_are_born.mp3',
    lpHz: 3400,
    approxMin: 6,
  },
  {
    id: 'deep_sea_trenches',
    title: 'Lanterns of the Midnight Zone',
    subtitle: 'Marine snow, bioluminescent jellies, century-old whale falls, and timeless stillness miles beneath the waves.',
    category: 'Nature & Earth',
    emoji: '🌌',
    accent: '#7dcfff',
    voiceLabel: 'Nicole & Heart · Warm Blend',
    defaultSoundscape: 'sailboat',
    audioPath: 'audio/library/deep_sea_trenches.mp3',
    lpHz: 3500,
    approxMin: 6,
  },
  {
    id: 'secret_trees',
    title: 'How Old Forests Share the Dark',
    subtitle: 'Mycorrhizal fungal threads beneath mossy soil, redwoods drinking coastal fog, and branches resting at night.',
    category: 'Nature & Earth',
    emoji: '🌲',
    accent: '#73daca',
    voiceLabel: 'Nicole & Heart · Warm Blend',
    defaultSoundscape: 'rainforest',
    audioPath: 'audio/library/secret_trees.mp3',
    lpHz: 3500,
    approxMin: 6,
  },
  {
    id: 'bamboo_cutter',
    title: 'The Bamboo Cutter & the Moon',
    subtitle: 'A slow, atmospheric retelling of Japan’s oldest lunar folktale — misty groves and autumn moonlight.',
    category: 'Stories & Myth',
    emoji: '🎋',
    accent: '#ffb86b',
    voiceLabel: 'Nicole & Heart · Warm Blend',
    defaultSoundscape: 'lantern',
    audioPath: 'audio/library/bamboo_cutter.mp3',
    lpHz: 3500,
    approxMin: 8,
  },
  {
    id: 'orpheus_constellations',
    title: 'The Night Sky of Greek Myth',
    subtitle: 'How ancient sailors and shepherds stitched the Great Bear, the Seven Sisters, Lyra, and Orion into the dark.',
    category: 'Stories & Myth',
    emoji: '🌠',
    accent: '#e09a5a',
    voiceLabel: 'George · Calm British',
    defaultSoundscape: 'desert_caravan',
    audioPath: 'audio/library/orpheus_constellations.mp3',
    lpHz: 3400,
    approxMin: 6,
  },
  {
    id: 'starlight_clockmaker',
    title: 'The Watchmaker of Tidewater Point',
    subtitle: 'An original quiet bedtime story of a coastal watchmaker restoring a brass tide-clock that only keeps time with the moon.',
    category: 'Stories & Myth',
    emoji: '🕰️',
    accent: '#ffd166',
    voiceLabel: 'Nicole & Heart · Warm Blend',
    defaultSoundscape: 'lighthouse_watch',
    audioPath: 'audio/library/starlight_clockmaker.mp3',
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
