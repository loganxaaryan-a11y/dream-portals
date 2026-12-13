// Night Library catalog — 20 guided listens: Yoga Nidra, Meditation, Philosophy, History, Psychology, Cosmology, Nature & Bedtime Stories.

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
    subtitle: 'Count your breaths, then bring your attention to each part of your body.',
    category: 'Yoga Nidra',
    emoji: '🌙',
    accent: '#7ec4a7',
    voiceLabel: 'Soft female guide',
    defaultSoundscape: 'none',
    audioPath: 'audio/library/nidra_deep_sleep.mp3',
    lpHz: 3300,
    approxMin: 22,
  },
  {
    id: 'nidra_resilience',
    title: 'Yoga Nidra for Steady Rest',
    subtitle: 'Notice warmth and coolness as you follow your breath.',
    category: 'Yoga Nidra',
    emoji: '🌿',
    accent: '#7ec4a7',
    voiceLabel: 'Soft female guide',
    defaultSoundscape: 'none',
    audioPath: 'audio/library/nidra_resilience.mp3',
    lpHz: 3300,
    approxMin: 11,
  },
  {
    id: 'nidra_personal_restoration',
    title: 'Deep Rest Reset',
    subtitle: 'Set an intention, scan your body and picture a series of restful scenes.',
    category: 'Yoga Nidra',
    emoji: '✨',
    accent: '#9bd8be',
    voiceLabel: 'Soft female guide',
    defaultSoundscape: 'none',
    audioPath: 'audio/library/nidra_personal_restoration.mp3',
    lpHz: 3400,
    approxMin: 31,
  },
  {
    id: 'savasana_winddown',
    title: 'Savasana After Yoga',
    subtitle: 'Rest on your back after yoga and feel where your body meets the floor or bed.',
    category: 'Meditation',
    emoji: '🕊️',
    accent: '#d9b77c',
    voiceLabel: 'Soft female guide',
    defaultSoundscape: 'none',
    audioPath: 'audio/library/savasana_winddown.mp3',
    lpHz: 3400,
    approxMin: 5,
  },
  {
    id: 'meditation_body_scan',
    title: 'Deep Body Scan',
    subtitle: 'Follow a guided body scan from head to toe.',
    category: 'Meditation',
    emoji: '🪷',
    accent: '#d9b77c',
    voiceLabel: 'Soft female guide',
    defaultSoundscape: 'none',
    audioPath: 'audio/library/meditation_body_scan.mp3',
    lpHz: 3300,
    approxMin: 7,
  },
  {
    id: 'meditation_478_anxiety',
    title: '4-7-8 Breath & Quiet Mind',
    subtitle: 'Practise four rounds of 4-7-8 breathing, then rest in silence.',
    category: 'Meditation',
    emoji: '🌬️',
    accent: '#8ab4e8',
    voiceLabel: 'Soft female guide',
    defaultSoundscape: 'none',
    audioPath: 'audio/library/meditation_478_anxiety.mp3',
    lpHz: 3400,
    approxMin: 6,
  },
  {
    id: 'stoic_evening',
    title: 'Marcus Aurelius & the Quiet Mind',
    subtitle: 'By the Danube, Marcus Aurelius reflects on what he can control and what he can leave until morning.',
    category: 'Philosophy',
    emoji: '🏛️',
    accent: '#e8c07a',
    voiceLabel: 'Evening narration',
    defaultSoundscape: 'attic_library',
    audioPath: 'audio/library/stoic_evening.mp3',
    lpHz: 3400,
    approxMin: 7,
  },
  {
    id: 'tao_water',
    title: 'Water and Stillness in the Tao',
    subtitle: 'A Taoist reflection on effortless action, illustrated by a bowl of muddy water left to settle.',
    category: 'Philosophy',
    emoji: '🌊',
    accent: '#7dcfff',
    voiceLabel: 'Soft female guide',
    defaultSoundscape: 'sailboat',
    audioPath: 'audio/library/tao_water.mp3',
    lpHz: 3500,
    approxMin: 7,
  },
  {
    id: 'silk_road_caravans',
    title: 'Caravans of the Ancient Silk Road',
    subtitle: 'Follow a caravan past Samarkand as travellers navigate by the stars and stop for saffron tea.',
    category: 'History',
    emoji: '🐪',
    accent: '#e09a5a',
    voiceLabel: 'Evening narration',
    defaultSoundscape: 'desert_caravan',
    audioPath: 'audio/library/silk_road_caravans.mp3',
    lpHz: 3400,
    approxMin: 6,
  },
  {
    id: 'library_alexandria',
    title: 'The Lost Scrolls of Alexandria',
    subtitle: 'Visit the library of Alexandria and learn how Eratosthenes used shadows to measure the Earth.',
    category: 'History',
    emoji: '📜',
    accent: '#e8c07a',
    voiceLabel: 'Evening narration',
    defaultSoundscape: 'attic_library',
    audioPath: 'audio/library/library_alexandria.mp3',
    lpHz: 3400,
    approxMin: 6,
  },
  {
    id: 'edo_night_watch',
    title: 'Night Watchmen of Old Edo',
    subtitle: 'Walk the canals of old Edo with the night watchmen, past lanterns and late-night soba carts.',
    category: 'History',
    emoji: '🏮',
    accent: '#ffb86b',
    voiceLabel: 'Soft female guide',
    defaultSoundscape: 'lantern',
    audioPath: 'audio/library/edo_night_watch.mp3',
    lpHz: 3500,
    approxMin: 6,
  },
  {
    id: 'sleeping_brain',
    title: 'How the Brain Rests in Sleep',
    subtitle: 'Explore the role of sleep in memory and emotion.',
    category: 'Psychology',
    emoji: '🧠',
    accent: '#73daca',
    voiceLabel: 'Soft female guide',
    defaultSoundscape: 'rainforest',
    audioPath: 'audio/library/sleeping_brain.mp3',
    lpHz: 3500,
    approxMin: 7,
  },
  {
    id: 'calm_biases',
    title: 'The Quiet Map of Cognitive Biases',
    subtitle: 'Why do we jump to conclusions? Explore the mental shortcuts behind everyday judgments.',
    category: 'Psychology',
    emoji: '🧭',
    accent: '#a0d8ff',
    voiceLabel: 'Evening narration',
    defaultSoundscape: 'snowpiercer',
    audioPath: 'audio/library/calm_biases.mp3',
    lpHz: 3400,
    approxMin: 6,
  },
  {
    id: 'voyager_interstellar',
    title: 'Voyager 1 Beyond the Sun',
    subtitle: 'Follow Voyager 1 past Saturn and into interstellar space with the Golden Record on board.',
    category: 'Cosmology',
    emoji: '🛰️',
    accent: '#a78bfa',
    voiceLabel: 'Evening narration',
    defaultSoundscape: 'nebula_cruiser',
    audioPath: 'audio/library/voyager_interstellar.mp3',
    lpHz: 3400,
    approxMin: 6,
  },
  {
    id: 'how_stars_are_born',
    title: 'Inside a Stellar Nursery',
    subtitle: 'See how stars form in the gas clouds of Orion and where the iron in our blood comes from.',
    category: 'Cosmology',
    emoji: '✨',
    accent: '#c0a0ff',
    voiceLabel: 'Evening narration',
    defaultSoundscape: 'nebula_cruiser',
    audioPath: 'audio/library/how_stars_are_born.mp3',
    lpHz: 3400,
    approxMin: 6,
  },
  {
    id: 'deep_sea_trenches',
    title: 'Lanterns of the Midnight Zone',
    subtitle: 'Descend into the deep ocean to meet glowing jellyfish and the creatures that feed on whale remains.',
    category: 'Nature & Earth',
    emoji: '🌌',
    accent: '#7dcfff',
    voiceLabel: 'Soft female guide',
    defaultSoundscape: 'sailboat',
    audioPath: 'audio/library/deep_sea_trenches.mp3',
    lpHz: 3500,
    approxMin: 6,
  },
  {
    id: 'secret_trees',
    title: 'How Old Forests Share the Dark',
    subtitle: 'Explore an old forest after dark, from the moss around its roots to the fog in its branches.',
    category: 'Nature & Earth',
    emoji: '🌲',
    accent: '#73daca',
    voiceLabel: 'Soft female guide',
    defaultSoundscape: 'rainforest',
    audioPath: 'audio/library/secret_trees.mp3',
    lpHz: 3500,
    approxMin: 6,
  },
  {
    id: 'bamboo_cutter',
    title: 'The Bamboo Cutter & the Moon',
    subtitle: 'In this Japanese folktale, a bamboo cutter finds a tiny girl inside a glowing stalk.',
    category: 'Stories & Myth',
    emoji: '🎋',
    accent: '#ffb86b',
    voiceLabel: 'Soft female guide',
    defaultSoundscape: 'lantern',
    audioPath: 'audio/library/bamboo_cutter.mp3',
    lpHz: 3500,
    approxMin: 8,
  },
  {
    id: 'orpheus_constellations',
    title: 'The Night Sky of Greek Myth',
    subtitle: 'Hear the Greek myths behind the Great Bear, the Seven Sisters, Lyra and Orion.',
    category: 'Stories & Myth',
    emoji: '🌠',
    accent: '#e09a5a',
    voiceLabel: 'Evening narration',
    defaultSoundscape: 'desert_caravan',
    audioPath: 'audio/library/orpheus_constellations.mp3',
    lpHz: 3400,
    approxMin: 6,
  },
  {
    id: 'starlight_clockmaker',
    title: 'The Watchmaker of Tidewater Point',
    subtitle: 'A coastal watchmaker repairs a brass tide clock that keeps time with the moon.',
    category: 'Stories & Myth',
    emoji: '🕰️',
    accent: '#ffd166',
    voiceLabel: 'Soft female guide',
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
