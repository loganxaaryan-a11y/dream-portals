/* ==========================================================================
   Dream Portals — Nocturnal Audio Engine, Rituals & Immersive Canvas
   Zero dependencies · Pure Web Audio API + Canvas · GitHub Pages static-ready
   ========================================================================== */

(() => {
  'use strict';

  // --------------------------------------------------------------------------
  // 1. Portal Catalog & Bespoke Minimal SVG Emblems
  // --------------------------------------------------------------------------

  const ICONS = {
    moon_bus: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M19 14.5A7.5 7.5 0 1 1 9.5 5a6 6 0 0 0 9.5 9.5Z"/><circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" stroke="none"/><path d="M4 20h16"/></svg>`,
    rainforest: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 19c2-6 7-11 13-13-1 6-5 11-11 13H6Z"/><path d="M6 19l5-5"/><path d="M7 5v2M11 3v2M4 9v2"/></svg>`,
    sailboat: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v12"/><path d="M12 5l6.5 9H12"/><path d="M4 17.5c2 1.2 4 1.2 6 0s4-1.2 6 0 4 1.2 4 0"/><path d="M5.5 16h13l-1.5 2H7l-1.5-2Z"/></svg>`,
    desert_caravan: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M2 18c3.5-3 6.5-3 10 0s6.5 3 10 0"/><path d="M7 15l5-7 5 7"/><path d="M12 4v1.5M18 6.5l.6.6M6 7l.5.5"/></svg>`,
    airship: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="12" cy="10" rx="8" ry="4.5"/><path d="M9.5 14.5v2.5h5v-2.5"/><path d="M4.5 8.5L2.5 7v6l2-1.5"/><path d="M4 20h16"/></svg>`,
    lighthouse_watch: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 20l1.2-11h3.6L15 20"/><path d="M9.5 9h5l-.8-3.5h-3.4L9.5 9Z"/><path d="M12 3v2.5"/><path d="M16.5 7l4-1.5M16.5 8.5l4 1.5"/><path d="M6 20h12"/></svg>`,
    attic_library: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5L12 4l9 6.5"/><path d="M6 19V11h12v8"/><path d="M9.5 19v-5.5M12 19v-5.5M14.5 19v-5.5"/><path d="M4 19h16"/></svg>`,
    snowpiercer: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="5" width="14" height="11" rx="3"/><path d="M5 11h14"/><path d="M8.5 16l-2 4M15.5 16l2 4"/><circle cx="9" cy="13.5" r="0.7" fill="currentColor" stroke="none"/><circle cx="15" cy="13.5" r="0.7" fill="currentColor" stroke="none"/></svg>`,
    lantern: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v2"/><rect x="8" y="5" width="8" height="10" rx="4"/><path d="M12 15v2"/><path d="M5 20c2.2-1 4.4-1 7 0s4.8 1 7 0"/></svg>`,
    nebula_cruiser: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><ellipse cx="12" cy="12" rx="9" ry="3.8" transform="rotate(-24 12 12)"/><circle cx="18.5" cy="6.5" r="0.8" fill="currentColor" stroke="none"/><circle cx="6" cy="17.5" r="0.7" fill="currentColor" stroke="none"/></svg>`,
    thermal: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M8 11c0-1.5 1-2.2 1-3.8S8 5.2 8 4"/><path d="M12 11c0-1.5 1-2.2 1-3.8S12 5.2 12 4"/><path d="M16 11c0-1.5 1-2.2 1-3.8S16 5.2 16 4"/><path d="M4 15.5c2.2-1.1 4.4-1.1 6.6 0s4.4 1.1 6.6 0 2.2-.6 2.8-.3"/><path d="M5 19h14"/></svg>`,
    deep_sea: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="5"/><path d="M7.5 13c1.5-.9 3-.9 4.5 0s3 .9 4.5 0"/><circle cx="12" cy="4" r="0.6" fill="currentColor" stroke="none"/><circle cx="12" cy="20" r="0.6" fill="currentColor" stroke="none"/></svg>`,
    library: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="5" width="12" height="15" rx="2"/><path d="M10 3v2M14 3v2"/><path d="M9 10h6M9 13.5h6M9 17h4"/></svg>`,
    greenhouse: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19a8 8 0 0 1 16 0"/><path d="M4 19h16"/><path d="M12 11v8"/><path d="M12 15.5c1.8-1.5 3-1.5 4-1.5-.3 1.8-1.5 3-4 3.5"/><path d="M12 16.5c-1.5-1.2-2.6-1.2-3.5-1.2.3 1.5 1.3 2.5 3.5 3"/></svg>`
  };

  const PORTALS = [
    {
      key: 'moon_bus',
      title: 'Bus to the Moon',
      subtitle: 'Low cabin hum · Quiet starlight drift',
      duration: '~20 min',
      tag: 'Space cabin',
      categories: ['cabins', 'open'],
      tintVar: '--tint-moon',
      rgb: [183, 194, 214],
      scene: 'moon',
      folder: 'audio/moon_bus',
      legacyMoon: true,
      lpHz: 2800,
      gains: { dep: 0.85, drift: 0.78, seed: 0.55 },
      gaps: { early: [12, 19], late: [12, 19], seed: [20, 26] }
    },
    {
      key: 'rainforest',
      title: 'Train to the Rainforest',
      subtitle: 'Warm rain on roof · Organic rail rhythm',
      duration: '~30 min',
      tag: 'Rain & rails',
      categories: ['water', 'cabins'],
      tintVar: '--tint-rainforest',
      rgb: [127, 179, 156],
      scene: 'rainforest',
      folder: 'audio/rainforest',
      lpHz: 2800,
      gains: { dep: 0.85, drift: 0.76, seed: 0.55 },
      gaps: { early: [10, 17], late: [17, 28], seed: [22, 28] },
      atmo: { dep: 0.8, early: 1.0, late: null, lucid: 0.4 },
      phaseLabel: 'Rainforest Drift',
      pauseNote: 'Rain & Rails'
    },
    {
      key: 'sailboat',
      title: 'Sailboat on a Quiet Bay',
      subtitle: 'Water lap · Hull creak · Night wind',
      duration: '~30 min',
      tag: 'Quiet water',
      categories: ['water', 'open'],
      tintVar: '--tint-sailboat',
      rgb: [138, 180, 201],
      scene: 'sailboat',
      folder: 'audio/sailboat',
      lpHz: 2600,
      gains: { dep: 0.84, drift: 0.75, seed: 0.52 },
      gaps: { early: [12, 19], late: [20, 30], seed: [24, 30] },
      atmo: { dep: 0.85, early: 1.0, late: 0.75, lucid: 0.38 },
      phaseLabel: 'Sailboat Drift',
      pauseNote: 'Water & Wind'
    },
    {
      key: 'desert_caravan',
      title: 'Desert Star-Dune Pavilion',
      subtitle: 'Dry sand breeze · Warm canvas · Night stars',
      duration: '~32 min',
      tag: 'Dry breeze',
      categories: ['open'],
      tintVar: '--tint-desert',
      rgb: [213, 154, 98],
      scene: 'desert',
      folder: 'audio/desert_caravan',
      lpHz: 2500,
      gains: { dep: 0.83, drift: 0.74, seed: 0.52 },
      gaps: { early: [14, 21], late: [22, 33], seed: [25, 32] },
      atmo: { dep: 0.85, early: 0.95, late: 0.80, lucid: 0.45 },
      phaseLabel: 'Star-Dune Drift',
      pauseNote: 'Night Breeze'
    },
    {
      key: 'airship',
      title: 'Cloud Airship',
      subtitle: 'Soft propeller beat · Cloud mist · Warm air',
      duration: '~30 min',
      tag: 'Cloud drift',
      categories: ['cabins', 'open'],
      tintVar: '--tint-airship',
      rgb: [201, 188, 167],
      scene: 'airship',
      folder: 'audio/cloud_airship',
      lpHz: 2700,
      gains: { dep: 0.85, drift: 0.75, seed: 0.54 },
      gaps: { early: [11, 18], late: [19, 29], seed: [22, 28] },
      atmo: { dep: 0.85, early: 1.0, late: 0.70, lucid: 0.35 },
      phaseLabel: 'Airship Drift',
      pauseNote: 'Cloud Mist'
    },
    {
      key: 'lighthouse_watch',
      title: 'Cliffside Lighthouse Watch-Room',
      subtitle: 'Distant surf · Stone tower · Slow light sweep',
      duration: '~34 min',
      tag: 'Ocean surf',
      categories: ['water', 'cabins'],
      tintVar: '--tint-lighthouse',
      rgb: [225, 190, 116],
      scene: 'lighthouse',
      folder: 'audio/lighthouse_watch',
      lpHz: 2100,
      gains: { dep: 0.82, drift: 0.72, seed: 0.48 },
      gaps: { early: [16, 24], late: [25, 36], seed: [28, 36] },
      atmo: { dep: 0.75, early: 0.85, late: 0.65, lucid: 0.30 },
      phaseLabel: 'Lighthouse Drift',
      pauseNote: 'Distant Surf'
    },
    {
      key: 'attic_library',
      title: 'Attic Rain-Loft Library',
      subtitle: 'Skylight rain · Hearth embers · Old books',
      duration: '~30 min',
      tag: 'Rain & hearth',
      categories: ['water', 'cabins'],
      tintVar: '--tint-attic',
      rgb: [214, 164, 108],
      scene: 'attic',
      folder: 'audio/attic_library_blend_test',
      lpHz: 3500,
      gains: { dep: 0.76, drift: 0.68, seed: 0.50 },
      gaps: { early: [10, 16], late: [18, 27], seed: [22, 28] },
      atmo: { dep: 0.80, early: 1.0, late: 0.80, lucid: 0.40 },
      phaseLabel: 'Rain-Loft Drift',
      pauseNote: 'Skylight Rain'
    },
    {
      key: 'snowpiercer',
      title: 'Snowpiercer Observatory',
      subtitle: 'Heavy rails · Blizzard hush · Radiator warmth',
      duration: '~30 min',
      tag: 'Winter rails',
      categories: ['cabins'],
      tintVar: '--tint-snowpiercer',
      rgb: [156, 185, 207],
      scene: 'snowpiercer',
      folder: 'audio/snowpiercer',
      lpHz: 2550,
      gains: { dep: 0.85, drift: 0.75, seed: 0.53 },
      gaps: { early: [11, 17], late: [19, 29], seed: [23, 30] },
      atmo: { dep: 0.85, early: 1.0, late: 0.80, lucid: 0.38 },
      phaseLabel: 'Snowpiercer Drift',
      pauseNote: 'Rails & Snow'
    },
    {
      key: 'lantern',
      title: 'Lantern Canal',
      subtitle: 'Oar dip · Canal lap · Night air',
      duration: '~30 min',
      tag: 'Canal water',
      categories: ['water', 'open'],
      tintVar: '--tint-lantern',
      rgb: [223, 159, 100],
      scene: 'lantern',
      folder: 'audio/lantern_canal',
      lpHz: 2750,
      gains: { dep: 0.84, drift: 0.75, seed: 0.53 },
      gaps: { early: [12, 18], late: [20, 30], seed: [24, 30] },
      atmo: { dep: 0.80, early: 0.95, late: 0.75, lucid: 0.38 },
      phaseLabel: 'Lantern Drift',
      pauseNote: 'Oar & Water'
    },
    {
      key: 'nebula_cruiser',
      title: 'Deep-Space Nebula Cruiser',
      subtitle: 'Beatless dust wash · Warm cabin air · Starlight',
      duration: '~32 min',
      tag: 'Beatless space',
      categories: ['open', 'cabins'],
      tintVar: '--tint-nebula',
      rgb: [185, 166, 144],
      scene: 'nebula',
      folder: 'audio/nebula_cruiser',
      lpHz: 2850,
      gains: { dep: 0.84, drift: 0.75, seed: 0.52 },
      gaps: { early: [13, 20], late: [21, 32], seed: [25, 32] },
      atmo: { dep: 0.80, early: 0.95, late: 0.75, lucid: 0.40 },
      phaseLabel: 'Nebula Drift',
      pauseNote: 'Cosmic Wash'
    },
    {
      key: 'thermal',
      title: 'High-Altitude Thermal Springs',
      subtitle: 'Warm mineral water · Cedar warmth · Snow hush',
      duration: '~30 min',
      tag: 'Warm springs',
      categories: ['water', 'open'],
      tintVar: '--tint-thermal',
      rgb: [217, 149, 122],
      scene: 'thermal',
      folder: 'audio/thermal_springs',
      lpHz: 2650,
      gains: { dep: 0.84, drift: 0.75, seed: 0.52 },
      gaps: { early: [11, 18], late: [19, 29], seed: [23, 30] },
      atmo: { dep: 0.80, early: 0.95, late: 0.72, lucid: 0.36 },
      phaseLabel: 'Thermal Drift',
      pauseNote: 'Warm Water'
    },
    {
      key: 'deep_sea',
      title: 'Deep Sea Observatory',
      subtitle: 'Tidal surge · Silt hush · Deep hull hum',
      duration: '~32 min',
      tag: 'Abyssal calm',
      categories: ['water', 'cabins'],
      tintVar: '--tint-deepsea',
      rgb: [123, 166, 191],
      scene: 'deep_sea',
      folder: 'audio/deep_sea',
      lpHz: 2500,
      gains: { dep: 0.84, drift: 0.74, seed: 0.52 },
      gaps: { early: [13, 20], late: [21, 32], seed: [25, 32] },
      atmo: { dep: 0.80, early: 0.95, late: 0.75, lucid: 0.38 },
      phaseLabel: 'Abyssal Drift',
      pauseNote: 'Tidal Surge'
    },
    {
      key: 'library',
      title: 'Midnight Library Elevator',
      subtitle: 'Cable hum · Rain on glass · Hearth embers',
      duration: '~30 min',
      tag: 'Rain & glass',
      categories: ['water', 'cabins'],
      tintVar: '--tint-library',
      rgb: [216, 181, 125],
      scene: 'library',
      folder: 'audio/library_elevator',
      lpHz: 2700,
      gains: { dep: 0.84, drift: 0.75, seed: 0.53 },
      gaps: { early: [11, 18], late: [19, 29], seed: [23, 30] },
      atmo: { dep: 0.80, early: 1.0, late: 0.76, lucid: 0.38 },
      phaseLabel: 'Library Drift',
      pauseNote: 'Rain & Cable'
    },
    {
      key: 'greenhouse',
      title: 'Orbital Glasshouse Conservatory',
      subtitle: 'Dome hum · Soft misting · Stone rill',
      duration: '~30 min',
      tag: 'Glass dome',
      categories: ['water', 'cabins', 'open'],
      tintVar: '--tint-greenhouse',
      rgb: [140, 184, 152],
      scene: 'greenhouse',
      folder: 'audio/asteroid_greenhouse',
      lpHz: 2750,
      gains: { dep: 0.84, drift: 0.75, seed: 0.53 },
      gaps: { early: [12, 19], late: [20, 30], seed: [24, 30] },
      atmo: { dep: 0.80, early: 0.95, late: 0.72, lucid: 0.36 },
      phaseLabel: 'Glasshouse Drift',
      pauseNote: 'Mist & Rill'
    }
  ];

  const PORTAL_MAP = Object.fromEntries(PORTALS.map((p) => [p.key, p]));

  // Described-action SFX cue maps (strictly scoped per portal)
  const RAINFOREST_SFX_CUES = {
    departure_1: [{ type: 'door_slide', delay: 3.8, gain: 0.11 }],
    departure_2: [{ type: 'wood_creak', delay: 11.0, gain: 0.08 }],
    departure_3: [{ type: 'canopy_swell', delay: 12.0, gain: 0.09 }],
    drift_01: [{ type: 'tree_wind', delay: 1.5, gain: 0.07 }],
    drift_05: [{ type: 'tree_wind', delay: 1.8, gain: 0.06 }],
    drift_06: [{ type: 'canopy_swell', delay: 1.0, gain: 0.08 }],
    drift_08: [{ type: 'tree_wind', delay: 1.5, gain: 0.06 }],
    drift_10: [{ type: 'wood_creak', delay: 1.2, gain: 0.08 }],
    drift_11: [{ type: 'bridge_hollow', delay: 1.5, gain: 0.09 }],
    drift_14: [{ type: 'tree_wind', delay: 1.5, gain: 0.06 }],
    drift_16: [{ type: 'tree_wind', delay: 2.0, gain: 0.06 }],
    drift_18: [{ type: 'tree_wind', delay: 1.5, gain: 0.07 }],
    drift_20: [{ type: 'bridge_hollow', delay: 1.5, gain: 0.07 }],
    drift_23: [{ type: 'tree_wind', delay: 1.2, gain: 0.07 }],
    drift_25: [{ type: 'canopy_swell', delay: 1.2, gain: 0.07 }],
    drift_29: [{ type: 'tree_wind', delay: 1.5, gain: 0.06 }]
  };

  const LIBRARY_SFX_CUES = {
    departure_1: [{ type: 'door_slide', delay: 5.2, gain: 0.08 }],
    drift_01: [{ type: 'floor_pass_hush', delay: 1.8, gain: 0.06 }],
    drift_06: [{ type: 'floor_pass_hush', delay: 1.8, gain: 0.06 }],
    drift_15: [{ type: 'floor_pass_hush', delay: 1.8, gain: 0.06 }],
    drift_21: [{ type: 'floor_pass_hush', delay: 1.8, gain: 0.06 }],
    drift_02: [{ type: 'ember_settle', delay: 2.0, gain: 0.05 }],
    drift_13: [{ type: 'ember_settle', delay: 2.0, gain: 0.05 }],
    drift_29: [{ type: 'ember_settle', delay: 2.0, gain: 0.05 }],
    drift_05: [{ type: 'page_rustle', delay: 2.2, gain: 0.05 }],
    drift_23: [{ type: 'page_rustle', delay: 2.2, gain: 0.05 }],
    drift_03: [{ type: 'rain_glass_swell', delay: 1.8, gain: 0.07 }],
    drift_16: [{ type: 'rain_glass_swell', delay: 1.8, gain: 0.07 }],
    drift_28: [{ type: 'rain_glass_swell', delay: 1.8, gain: 0.07 }]
  };

  const SNOWPIERCER_SFX_CUES = {
    departure_1: [{ type: 'door_slide', delay: 5.0, gain: 0.08 }],
    drift_02: [{ type: 'radiator_warm_hiss', delay: 1.8, gain: 0.05 }],
    drift_14: [{ type: 'radiator_warm_hiss', delay: 1.8, gain: 0.05 }],
    drift_22: [{ type: 'radiator_warm_hiss', delay: 1.8, gain: 0.05 }],
    drift_01: [{ type: 'blizzard_gust_muffled', delay: 1.8, gain: 0.07 }],
    drift_07: [{ type: 'blizzard_gust_muffled', delay: 1.8, gain: 0.07 }],
    drift_17: [{ type: 'blizzard_gust_muffled', delay: 1.8, gain: 0.07 }],
    drift_06: [{ type: 'wood_creak', delay: 1.8, gain: 0.07 }],
    drift_08: [{ type: 'wood_creak', delay: 1.8, gain: 0.07 }],
    drift_11: [{ type: 'bridge_hollow', delay: 1.8, gain: 0.08 }],
    drift_20: [{ type: 'bridge_hollow', delay: 1.8, gain: 0.08 }]
  };

  const LANTERN_SFX_CUES = {
    departure_1: [{ type: 'oar_dip_glide', delay: 24.5, gain: 0.07 }],
    drift_01: [{ type: 'tree_wind', delay: 1.8, gain: 0.06 }],
    drift_16: [{ type: 'tree_wind', delay: 1.8, gain: 0.06 }],
    drift_21: [{ type: 'tree_wind', delay: 1.8, gain: 0.06 }],
    drift_02: [{ type: 'bridge_hollow', delay: 1.8, gain: 0.08 }],
    drift_14: [{ type: 'bridge_hollow', delay: 1.8, gain: 0.08 }],
    drift_27: [{ type: 'bridge_hollow', delay: 1.8, gain: 0.08 }],
    drift_03: [{ type: 'oar_dip_glide', delay: 1.8, gain: 0.06 }, { type: 'wood_creak', delay: 1.8, gain: 0.06 }],
    drift_20: [{ type: 'oar_dip_glide', delay: 1.8, gain: 0.06 }, { type: 'wood_creak', delay: 1.8, gain: 0.06 }],
    drift_23: [{ type: 'oar_dip_glide', delay: 1.8, gain: 0.06 }, { type: 'wood_creak', delay: 1.8, gain: 0.06 }],
    drift_10: [{ type: 'soft_frog', delay: 2.0, gain: 0.04 }]
  };

  const CUE_MAPS = {
    rainforest: RAINFOREST_SFX_CUES,
    library: LIBRARY_SFX_CUES,
    snowpiercer: SNOWPIERCER_SFX_CUES,
    lantern: LANTERN_SFX_CUES
  };

  // --------------------------------------------------------------------------
  // 2. Persisted Preferences & State
  // --------------------------------------------------------------------------

  const STORAGE_KEY = 'dream-portals-prefs-v2';

  function loadPrefs() {
    const defaults = {
      mode: 'sleep',
      brightness: 55,
      motion: false,
      breathing: false,
      unwind: false,
      shuffle: false,
      timer: 'full',
      voiceVol: 100,
      bedVol: 100,
      favorites: [],
      lastPortal: null,
      standaloneBed: 'rain',
      mixer: { rain: 45, water: 0, surf: 0, rails: 25, cabin: 35, wind: 0, hearth: 20, night: 0 },
      savedMix: null
    };
    try {
      const legacy = JSON.parse(localStorage.getItem('dream-display') || '{}');
      const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      return {
        ...defaults,
        mode: stored.mode || (legacy.mode === 'immersive' ? 'immersive' : 'sleep'),
        brightness: Number(stored.brightness ?? legacy.brightness ?? 55),
        motion: Boolean(stored.motion ?? legacy.motion ?? false),
        breathing: Boolean(stored.breathing ?? false),
        unwind: Boolean(stored.unwind ?? false),
        shuffle: Boolean(stored.shuffle ?? false),
        timer: stored.timer || 'full',
        voiceVol: Number(stored.voiceVol ?? 100),
        bedVol: Number(stored.bedVol ?? 100),
        favorites: Array.isArray(stored.favorites) ? stored.favorites : [],
        lastPortal: stored.lastPortal || null,
        standaloneBed: stored.standaloneBed || 'rain',
        mixer: { ...defaults.mixer, ...(stored.mixer || {}) },
        savedMix: stored.savedMix || null
      };
    } catch {
      return defaults;
    }
  }

  let prefs = loadPrefs();
  function savePrefs() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
      localStorage.setItem('dream-display', JSON.stringify({
        mode: prefs.mode,
        brightness: prefs.brightness,
        motion: prefs.motion
      }));
    } catch {}
  }

  // --------------------------------------------------------------------------
  // 3. Audio Session Runtime State
  // --------------------------------------------------------------------------

  let audioCtx = null;
  let masterGain = null;
  let bedMidFilter = null;
  let bedFilter = null;
  let bedUserGain = null;
  let voiceBusGain = null;
  let sharedNoiseBuffer = null;
  let sharedBrownBuffer = null;

  let isPlaying = false;
  let isPaused = false;
  let activeSessionKind = null; // 'portal' | 'quiet_mind' | 'mixer'
  let activePortal = null;
  let activeSceneType = 'moon';
  let activeSceneRgb = [183, 194, 214];
  let sessionToken = 0;

  let currentVoiceSource = null;
  let currentVoiceGainNode = null;
  let skipWaitResolver = null;
  let sfxTimeouts = [];

  // Portal-specific nodes & timers
  let rainFilterNode = null;
  let rainGainNode = null;
  let insectMasterGain = null;
  let clackTimeoutId = null;
  let insectTimeoutId = null;
  let leafTimeoutId = null;
  let frogTimeoutId = null;
  let atmosphereLevel = 1.0;

  let moonPingTimeoutId = null;
  let moonPingEnabled = true;
  let moonAirGainNode = null;

  let sailboatWaterGainNode = null;
  let sailboatWindGainNode = null;
  let sailboatCabinGainNode = null;
  let sailboatCreakTimeoutId = null;

  let desertBreezeGainNode = null;
  let desertEarthGainNode = null;
  let desertBillowTimeoutId = null;

  let airshipCreakTimeoutId = null;
  let airshipPropGainNode = null;
  let airshipMistGainNode = null;
  let airshipWarmGainNode = null;

  let lighthouseFogGainNode = null;
  let lighthouseSurfTimeoutId = null;
  let lighthouseGearTimeoutId = null;

  let atticRainGainNode = null;
  let atticTimberGainNode = null;
  let atticResGainNode = null;
  let atticHearthTimeoutId = null;

  let snowWindGainNode = null;
  let snowRadiatorGainNode = null;
  let snowCabinGainNode = null;
  let snowRailTimeoutId = null;

  let lanternWaterGainNode = null;
  let lanternHullGainNode = null;
  let lanternOarTimeoutId = null;
  let lanternCricketTimeoutId = null;
  let lanternFrogTimeoutId = null;

  let nebulaWashGainNode = null;
  let nebulaThrumGainNode = null;
  let nebulaVentGainNode = null;

  let thermalWaterGainNode = null;
  let thermalSnowGainNode = null;
  let thermalCabinGainNode = null;
  let thermalSteamTimeoutId = null;

  let deepCabinGainNode = null;
  let deepSiltGainNode = null;
  let deepSurgeTimeoutId = null;
  let deepCanyonTimeoutId = null;

  let libraryHumGainNode = null;
  let libraryRainGainNode = null;
  let libraryRainFilterNode = null;
  let libraryFloorTimeoutId = null;
  let libraryHearthTimeoutId = null;

  let greenHumGainNode = null;
  let greenRillGainNode = null;
  let greenLeafGainNode = null;
  let greenMistTimeoutId = null;
  let greenBreezeTimeoutId = null;

  let sailboatLatePhase = false;
  let airshipLatePhase = false;
  let desertLatePhase = false;
  let atticLatePhase = false;
  let lighthouseLatePhase = false;
  let lanternLatePhase = false;

  // Session progress & sleep timer state
  let elapsedSec = 0;
  let sleepRemainingSec = null; // null when timer === 'full'
  let sleepTotalSec = null;
  let sleepFading = false;
  let sessionClockInterval = null;
  let fadeOutTimeoutId = null;
  let totalSteps = 20;
  let completedSteps = 0;

  // Standalone Mixer runtime
  let mixerCtx = null;
  let mixerMaster = null;
  let mixerNodes = {};
  let mixerTimers = [];
  let mixerActive = false;

  // Wake Lock
  let wakeLockSentinel = null;

  // --------------------------------------------------------------------------
  // 4. Utilities
  // --------------------------------------------------------------------------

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

  function formatTime(totalSeconds) {
    const s = Math.max(0, Math.floor(totalSeconds));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
  }

  function createPinkNoiseBuffer(ctx, seconds = 18) {
    const bufferSize = ctx.sampleRate * seconds;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = buffer.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      output[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.03;
      b6 = white * 0.115926;
    }
    return buffer;
  }

  function createBrownNoiseBuffer(ctx, seconds = 18) {
    const bufferSize = ctx.sampleRate * seconds;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = buffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      lastOut = (lastOut + (0.02 * white)) / 1.02;
      output[i] = lastOut;
    }
    return buffer;
  }

  // Pause-aware, skip-aware wait
  function waitSeconds(sec, token) {
    return new Promise((resolve) => {
      let remainingMs = Math.max(0, sec * 1000);
      let lastTick = performance.now();
      let done = false;

      function finish(ok) {
        if (done) return;
        done = true;
        if (skipWaitResolver === onSkip) skipWaitResolver = null;
        clearInterval(iv);
        resolve(ok);
      }

      function onSkip() {
        finish(isPlaying && token === sessionToken);
      }
      skipWaitResolver = onSkip;

      const iv = setInterval(() => {
        if (!isPlaying || token !== sessionToken) {
          finish(false);
          return;
        }
        const now = performance.now();
        if (!isPaused) {
          remainingMs -= (now - lastTick);
        }
        lastTick = now;
        if (remainingMs <= 0) {
          finish(true);
        }
      }, 150);
    });
  }

  // --------------------------------------------------------------------------
  // 5. Audio Bus, Eyelid Filter, Sidechain Ducking & Balance Controls
  // --------------------------------------------------------------------------

  function initAudioBuses() {
    bedMidFilter = audioCtx.createBiquadFilter();
    bedMidFilter.type = 'peaking';
    bedMidFilter.frequency.value = 600;
    bedMidFilter.Q.value = 0.7;
    bedMidFilter.gain.value = 0;

    bedFilter = audioCtx.createBiquadFilter();
    bedFilter.type = 'lowpass';
    bedFilter.frequency.value = 1600;

    bedUserGain = audioCtx.createGain();
    bedUserGain.gain.value = Math.max(0.0001, prefs.bedVol / 100);

    bedMidFilter.connect(bedFilter);
    bedFilter.connect(bedUserGain);
    bedUserGain.connect(audioCtx.destination);

    voiceBusGain = audioCtx.createGain();
    voiceBusGain.gain.value = Math.max(0.0001, prefs.voiceVol / 100);
    voiceBusGain.connect(audioCtx.destination);

    sharedNoiseBuffer = createPinkNoiseBuffer(audioCtx, 18);
    sharedBrownBuffer = createBrownNoiseBuffer(audioCtx, 18);
  }

  function applyLiveBalances() {
    if (!audioCtx || sleepFading) return;
    const now = audioCtx.currentTime;
    if (bedUserGain) {
      bedUserGain.gain.cancelScheduledValues(now);
      bedUserGain.gain.setValueAtTime(bedUserGain.gain.value, now);
      bedUserGain.gain.linearRampToValueAtTime(Math.max(0.0001, prefs.bedVol / 100), now + 0.15);
    }
    if (voiceBusGain) {
      voiceBusGain.gain.cancelScheduledValues(now);
      voiceBusGain.gain.setValueAtTime(voiceBusGain.gain.value, now);
      voiceBusGain.gain.linearRampToValueAtTime(Math.max(0.0001, prefs.voiceVol / 100), now + 0.15);
    }
  }

  function setEyelidPhase(phase, token) {
    if (token !== sessionToken || !audioCtx || !bedFilter) return;
    const target = phase === 'departure' ? 1600 : phase === 'early' ? 1100 : phase === 'late' ? 700 : 380;
    const now = audioCtx.currentTime;
    bedFilter.frequency.cancelScheduledValues(now);
    bedFilter.frequency.setValueAtTime(bedFilter.frequency.value, now);
    bedFilter.frequency.linearRampToValueAtTime(target, now + 3);
  }

  function duckBed(on, token) {
    if (token !== sessionToken || !audioCtx || !bedMidFilter) return;
    const now = audioCtx.currentTime;
    bedMidFilter.gain.cancelScheduledValues(now);
    bedMidFilter.gain.setValueAtTime(bedMidFilter.gain.value, now);
    if (on) bedMidFilter.gain.linearRampToValueAtTime(-1.5, now + 0.6);
    else bedMidFilter.gain.linearRampToValueAtTime(0, now + 1.5);
  }

  // --------------------------------------------------------------------------
  // 6. Described-Action Subtle Cues (Sleep-Safe, Low-Passed, <=80ms Attack)
  // --------------------------------------------------------------------------

  function schedulePortalCues(cueMap, clipKey, token) {
    if (!cueMap || !cueMap[clipKey]) return;
    cueMap[clipKey].forEach((cue) => {
      const tid = setTimeout(() => {
        if (isPaused) return;
        if (['floor_pass_hush', 'ember_settle', 'page_rustle', 'rain_glass_swell', 'radiator_warm_hiss', 'blizzard_gust_muffled', 'oar_dip_glide', 'soft_frog'].includes(cue.type)) {
          triggerPortalCue(cue.type, cue.gain, token);
        } else {
          triggerSubtleCue(cue.type, cue.gain, token);
        }
      }, cue.delay * 1000);
      sfxTimeouts.push(tid);
    });
  }

  function triggerPortalCue(type, peakGain, token) {
    if (!isPlaying || isPaused || token !== sessionToken || !audioCtx || !masterGain) return;
    const now = audioCtx.currentTime;
    function noiseBurst(filterType, freq, q, dur, peak) {
      const src = audioCtx.createBufferSource();
      src.buffer = sharedNoiseBuffer;
      const f = audioCtx.createBiquadFilter();
      f.type = filterType;
      f.frequency.value = freq;
      f.Q.value = q;
      const g = audioCtx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(peak, now + dur * 0.4);
      g.gain.exponentialRampToValueAtTime(0.001, now + dur);
      src.connect(f); f.connect(g); g.connect(masterGain);
      src.start(now); src.stop(now + dur + 0.1);
    }
    if (type === 'floor_pass_hush') {
      noiseBurst('bandpass', 300, 1.5, 1.8, peakGain);
    } else if (type === 'page_rustle') {
      noiseBurst('bandpass', 1100, 1.0, 2.2, peakGain);
    } else if (type === 'ember_settle') {
      [0, 0.38, 0.84].forEach((off) => {
        const o = audioCtx.createOscillator();
        const g = audioCtx.createGain();
        o.type = 'triangle';
        o.frequency.setValueAtTime(260 + Math.random() * 110, now + off);
        g.gain.setValueAtTime(0.001, now + off);
        g.gain.linearRampToValueAtTime(peakGain * 0.65, now + off + 0.08);
        g.gain.exponentialRampToValueAtTime(0.001, now + off + 0.24);
        o.connect(g); g.connect(masterGain);
        o.start(now + off); o.stop(now + off + 0.26);
      });
    } else if (type === 'rain_glass_swell') {
      if (libraryRainFilterNode) {
        libraryRainFilterNode.frequency.cancelScheduledValues(now);
        libraryRainFilterNode.frequency.setValueAtTime(libraryRainFilterNode.frequency.value, now);
        libraryRainFilterNode.frequency.linearRampToValueAtTime(1400, now + 0.9);
        libraryRainFilterNode.frequency.linearRampToValueAtTime(1150, now + 1.8);
      } else {
        noiseBurst('bandpass', 1150, 1.0, 1.8, peakGain);
      }
    } else if (type === 'radiator_warm_hiss') {
      noiseBurst('lowpass', 950, 0.7, 1.8, peakGain);
    } else if (type === 'blizzard_gust_muffled') {
      const src = audioCtx.createBufferSource();
      src.buffer = sharedNoiseBuffer;
      const f = audioCtx.createBiquadFilter();
      f.type = 'bandpass'; f.Q.value = 1.2;
      f.frequency.setValueAtTime(220, now);
      f.frequency.linearRampToValueAtTime(420, now + 0.9);
      f.frequency.linearRampToValueAtTime(220, now + 1.8);
      const g = audioCtx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(peakGain, now + 0.7);
      g.gain.exponentialRampToValueAtTime(0.001, now + 1.8);
      src.connect(f); f.connect(g); g.connect(masterGain);
      src.start(now); src.stop(now + 1.9);
    } else if (type === 'oar_dip_glide') {
      const src = audioCtx.createBufferSource();
      src.buffer = sharedNoiseBuffer;
      const f = audioCtx.createBiquadFilter();
      f.type = 'bandpass'; f.frequency.value = 280; f.Q.value = 1.5;
      const g = audioCtx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(peakGain, now + 0.4);
      g.gain.exponentialRampToValueAtTime(0.001, now + 1.6);
      src.connect(f); f.connect(g); g.connect(masterGain);
      src.start(now); src.stop(now + 1.7);

      const o = audioCtx.createOscillator();
      const og = audioCtx.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(90, now + 0.8);
      o.frequency.linearRampToValueAtTime(60, now + 1.6);
      og.gain.setValueAtTime(0.001, now + 0.8);
      og.gain.linearRampToValueAtTime(peakGain * 0.6, now + 1.0);
      og.gain.exponentialRampToValueAtTime(0.001, now + 1.7);
      o.connect(og); og.connect(masterGain);
      o.start(now + 0.8); o.stop(now + 1.8);
    } else if (type === 'soft_frog') {
      [0, 0.5].forEach((off) => {
        const o = audioCtx.createOscillator();
        const g = audioCtx.createGain();
        o.type = 'triangle';
        o.frequency.setValueAtTime(185, now + off);
        g.gain.setValueAtTime(0.001, now + off);
        g.gain.linearRampToValueAtTime(peakGain, now + off + 0.08);
        g.gain.exponentialRampToValueAtTime(0.001, now + off + 0.28);
        o.connect(g); g.connect(masterGain);
        o.start(now + off); o.stop(now + off + 0.3);
      });
    }
  }

  function triggerSubtleCue(type, peakGain = 0.08, token) {
    if (!isPlaying || isPaused || token !== sessionToken || !audioCtx || !masterGain) return;
    const now = audioCtx.currentTime;

    if (type === 'door_slide') {
      const src = audioCtx.createBufferSource();
      src.buffer = sharedNoiseBuffer;
      const filter = audioCtx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(380, now);
      filter.frequency.exponentialRampToValueAtTime(160, now + 1.5);
      filter.Q.value = 2.5;
      const gain = audioCtx.createGain();
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(peakGain, now + 0.4);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 1.6);
      src.connect(filter); filter.connect(gain); gain.connect(masterGain);
      src.start(now); src.stop(now + 1.7);

      const latchOsc = audioCtx.createOscillator();
      const latchGain = audioCtx.createGain();
      latchOsc.type = 'sine';
      latchOsc.frequency.setValueAtTime(68, now + 1.45);
      latchOsc.frequency.exponentialRampToValueAtTime(34, now + 1.65);
      latchGain.gain.setValueAtTime(0.001, now + 1.45);
      latchGain.gain.linearRampToValueAtTime(peakGain * 1.1, now + 1.53);
      latchGain.gain.exponentialRampToValueAtTime(0.001, now + 1.72);
      latchOsc.connect(latchGain); latchGain.connect(masterGain);
      latchOsc.start(now + 1.45); latchOsc.stop(now + 1.75);
    } else if (type === 'tree_wind') {
      const src = audioCtx.createBufferSource();
      src.buffer = sharedNoiseBuffer;
      const filter = audioCtx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(220, now);
      filter.frequency.linearRampToValueAtTime(340, now + 2.2);
      filter.frequency.linearRampToValueAtTime(190, now + 5.0);
      filter.Q.value = 1.8;
      const gain = audioCtx.createGain();
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(peakGain, now + 1.8);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 5.0);
      src.connect(filter); filter.connect(gain); gain.connect(masterGain);
      src.start(now); src.stop(now + 5.1);
    } else if (type === 'wood_creak') {
      const osc = audioCtx.createOscillator();
      const filter = audioCtx.createBiquadFilter();
      const gain = audioCtx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(135, now);
      osc.frequency.linearRampToValueAtTime(98, now + 1.2);
      osc.frequency.linearRampToValueAtTime(118, now + 2.4);
      filter.type = 'lowpass'; filter.frequency.value = 260;
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(peakGain * 0.5, now + 0.8);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 2.4);
      osc.connect(filter); filter.connect(gain); gain.connect(masterGain);
      osc.start(now); osc.stop(now + 2.5);
    } else if (type === 'canopy_swell' && rainFilterNode) {
      rainFilterNode.frequency.cancelScheduledValues(now);
      rainFilterNode.frequency.setValueAtTime(rainFilterNode.frequency.value, now);
      rainFilterNode.frequency.linearRampToValueAtTime(1450, now + 2.0);
      rainFilterNode.frequency.linearRampToValueAtTime(1050, now + 4.5);
    } else if (type === 'bridge_hollow') {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(48, now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(peakGain, now + 1.8);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 5.5);
      osc.connect(gain); gain.connect(masterGain);
      osc.start(now); osc.stop(now + 5.6);
    }
  }

  // --------------------------------------------------------------------------
  // 7. All 10 Preserved Portal Soundscapes (with loop & isolation fixes)
  // --------------------------------------------------------------------------

  function scheduleMoonPing(token) {
    if (!isPlaying || token !== sessionToken || !audioCtx || !masterGain || !moonPingEnabled) return;
    moonPingTimeoutId = setTimeout(() => {
      if (!isPlaying || token !== sessionToken || !audioCtx || !masterGain || !moonPingEnabled) return;
      if (!isPaused) {
        const now = audioCtx.currentTime;
        const osc = audioCtx.createOscillator();
        const g = audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(700 + Math.random() * 80, now);
        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(0.010, now + 0.3);
        g.gain.exponentialRampToValueAtTime(0.001, now + 2.0);
        osc.connect(g); g.connect(masterGain);
        osc.start(now); osc.stop(now + 2.1);
      }
      scheduleMoonPing(token);
    }, randomBetween(30000, 60000));
  }

  function startLunarBusSoundscape(token) {
    masterGain = audioCtx.createGain();
    masterGain.gain.setValueAtTime(0.01, audioCtx.currentTime);
    masterGain.gain.linearRampToValueAtTime(0.25, audioCtx.currentTime + 4);
    masterGain.connect(bedMidFilter);

    const subOsc = audioCtx.createOscillator();
    subOsc.type = 'sine';
    subOsc.frequency.value = 55;
    subOsc.connect(masterGain);
    subOsc.start();

    const merger = audioCtx.createChannelMerger(2);
    const leftOsc = audioCtx.createOscillator();
    const rightOsc = audioCtx.createOscillator();
    const binauralGain = audioCtx.createGain();
    binauralGain.gain.value = 0.08;
    leftOsc.frequency.value = 110;
    rightOsc.frequency.value = 114;
    leftOsc.connect(merger, 0, 0);
    rightOsc.connect(merger, 0, 1);
    merger.connect(binauralGain);
    binauralGain.connect(masterGain);
    leftOsc.start();
    rightOsc.start();

    // Fixed: loop = true so cabin air masking continues seamlessly past 18s
    const airSrc = audioCtx.createBufferSource();
    airSrc.buffer = sharedNoiseBuffer;
    airSrc.loop = true;
    const airFilter = audioCtx.createBiquadFilter();
    airFilter.type = 'lowpass';
    airFilter.frequency.value = 600;
    moonAirGainNode = audioCtx.createGain();
    moonAirGainNode.gain.value = 0.04;
    airSrc.connect(airFilter);
    airFilter.connect(moonAirGainNode);
    moonAirGainNode.connect(masterGain);
    airSrc.start();

    moonPingEnabled = true;
    scheduleMoonPing(token);
  }

  function setAtmosphereLevel(level, token) {
    if (token !== sessionToken) return;
    atmosphereLevel = level;
    if (!audioCtx) return;
    const now = audioCtx.currentTime;
    if (rainGainNode) {
      const rainTarget = 0.45 + level * 0.30;
      rainGainNode.gain.cancelScheduledValues(now);
      rainGainNode.gain.setValueAtTime(rainGainNode.gain.value, now);
      rainGainNode.gain.linearRampToValueAtTime(rainTarget, now + 3);
    }
    if (insectMasterGain) {
      insectMasterGain.gain.cancelScheduledValues(now);
      insectMasterGain.gain.setValueAtTime(insectMasterGain.gain.value, now);
      insectMasterGain.gain.linearRampToValueAtTime(0.06 * level, now + 3);
    }
  }

  function scheduleLeafRustle(token) {
    if (!isPlaying || token !== sessionToken || !audioCtx) return;
    leafTimeoutId = setTimeout(() => {
      if (!isPlaying || token !== sessionToken || !audioCtx) return;
      if (!isPaused && sharedNoiseBuffer && insectMasterGain) {
        const now = audioCtx.currentTime;
        const src = audioCtx.createBufferSource();
        src.buffer = sharedNoiseBuffer;
        const filter = audioCtx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(450 + Math.random() * 300, now);
        filter.frequency.linearRampToValueAtTime(850, now + 1.2);
        filter.frequency.linearRampToValueAtTime(500, now + 2.5);
        filter.Q.value = 1.2;
        const g = audioCtx.createGain();
        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(0.03 * atmosphereLevel, now + 0.9);
        g.gain.exponentialRampToValueAtTime(0.001, now + 2.6);
        src.connect(filter); filter.connect(g); g.connect(insectMasterGain);
        src.start(now); src.stop(now + 2.7);
      }
      scheduleLeafRustle(token);
    }, randomBetween(9000, 18000));
  }

  function scheduleFrog(token) {
    if (!isPlaying || token !== sessionToken || !audioCtx) return;
    frogTimeoutId = setTimeout(() => {
      if (!isPlaying || token !== sessionToken || !audioCtx) return;
      if (!isPaused && insectMasterGain) {
        const now = audioCtx.currentTime;
        [0, 0.35].forEach((off) => {
          const osc = audioCtx.createOscillator();
          const g = audioCtx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(170 + Math.random() * 30, now + off);
          g.gain.setValueAtTime(0.001, now + off);
          g.gain.linearRampToValueAtTime(0.016 * atmosphereLevel, now + off + 0.08);
          g.gain.exponentialRampToValueAtTime(0.001, now + off + 0.28);
          osc.connect(g); g.connect(insectMasterGain);
          osc.start(now + off); osc.stop(now + off + 0.3);
        });
      }
      scheduleFrog(token);
    }, randomBetween(20000, 40000));
  }

  function startRainforestSoundscape(token) {
    masterGain = audioCtx.createGain();
    masterGain.gain.setValueAtTime(0.01, audioCtx.currentTime);
    masterGain.gain.linearRampToValueAtTime(0.28, audioCtx.currentTime + 4);
    masterGain.connect(bedMidFilter);

    const cabinOsc = audioCtx.createOscillator();
    cabinOsc.type = 'sine';
    cabinOsc.frequency.value = 62;
    const cabinGain = audioCtx.createGain();
    cabinGain.gain.value = 0.42;
    cabinOsc.connect(cabinGain); cabinGain.connect(masterGain); cabinOsc.start();

    const merger = audioCtx.createChannelMerger(2);
    const leftOsc = audioCtx.createOscillator();
    const rightOsc = audioCtx.createOscillator();
    const binauralGain = audioCtx.createGain();
    binauralGain.gain.value = 0.05;
    leftOsc.frequency.value = 108;
    rightOsc.frequency.value = 112;
    leftOsc.connect(merger, 0, 0); rightOsc.connect(merger, 0, 1);
    merger.connect(binauralGain); binauralGain.connect(masterGain);
    leftOsc.start(); rightOsc.start();

    const rainSource = audioCtx.createBufferSource();
    rainSource.buffer = sharedNoiseBuffer;
    rainSource.loop = true;
    rainFilterNode = audioCtx.createBiquadFilter();
    rainFilterNode.type = 'lowpass';
    rainFilterNode.frequency.value = 1250;

    const rainLfo = audioCtx.createOscillator();
    const rainLfoGain = audioCtx.createGain();
    rainLfo.type = 'sine';
    rainLfo.frequency.value = 0.07;
    rainLfoGain.gain.value = 120;
    rainLfo.connect(rainLfoGain); rainLfoGain.connect(rainFilterNode.frequency); rainLfo.start();

    rainGainNode = audioCtx.createGain();
    rainGainNode.gain.value = 0.55;
    insectMasterGain = audioCtx.createGain();
    insectMasterGain.gain.value = 0.03;
    insectMasterGain.connect(masterGain);
    rainSource.connect(rainFilterNode); rainFilterNode.connect(rainGainNode); rainGainNode.connect(masterGain);
    rainSource.start();

    function scheduleNextRailClack() {
      if (!isPlaying || token !== sessionToken || !audioCtx) return;
      clackTimeoutId = setTimeout(() => {
        if (!isPlaying || token !== sessionToken || !audioCtx) return;
        if (!isPaused) {
          const now = audioCtx.currentTime;
          const baseFreq = randomBetween(73, 82);
          const pairGap = 0.20 + Math.random() * 0.05;
          const clackStrength = (0.10 + Math.random() * 0.04) * (0.4 + atmosphereLevel * 0.6);
          [0, pairGap].forEach((offset, idx) => {
            const osc = audioCtx.createOscillator();
            const clickGain = audioCtx.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(baseFreq - idx * 4, now + offset);
            osc.frequency.exponentialRampToValueAtTime(36, now + offset + 0.075);
            clickGain.gain.setValueAtTime(0.001, now + offset);
            clickGain.gain.linearRampToValueAtTime(clackStrength, now + offset + 0.08);
            clickGain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.095);
            osc.connect(clickGain); clickGain.connect(masterGain);
            osc.start(now + offset); osc.stop(now + offset + 0.11);
          });
        }
        scheduleNextRailClack();
      }, randomBetween(2150, 2850));
    }
    scheduleNextRailClack();
    setAtmosphereLevel(0.5, token);
    scheduleLeafRustle(token);
    scheduleFrog(token);
  }

  function setSailboatAtmosphereLevel(level, token) {
    if (token !== sessionToken || !audioCtx) return;
    atmosphereLevel = level;
    const now = audioCtx.currentTime;
    if (sailboatWaterGainNode) {
      sailboatWaterGainNode.gain.cancelScheduledValues(now);
      sailboatWaterGainNode.gain.setValueAtTime(sailboatWaterGainNode.gain.value, now);
      sailboatWaterGainNode.gain.linearRampToValueAtTime(0.22 + level * 0.30, now + 3);
    }
    if (sailboatWindGainNode) {
      sailboatWindGainNode.gain.cancelScheduledValues(now);
      sailboatWindGainNode.gain.setValueAtTime(sailboatWindGainNode.gain.value, now);
      sailboatWindGainNode.gain.linearRampToValueAtTime(0.02 + level * 0.04, now + 3);
    }
    if (sailboatCabinGainNode) {
      sailboatCabinGainNode.gain.cancelScheduledValues(now);
      sailboatCabinGainNode.gain.setValueAtTime(sailboatCabinGainNode.gain.value, now);
      sailboatCabinGainNode.gain.linearRampToValueAtTime(0.09 + level * 0.15, now + 3);
    }
  }

  function scheduleSailboatCreak(token) {
    if (!isPlaying || token !== sessionToken || !audioCtx) return;
    const nextMs = sailboatLatePhase ? randomBetween(16000, 24000) : randomBetween(10000, 15000);
    sailboatCreakTimeoutId = setTimeout(() => {
      if (!isPlaying || token !== sessionToken || !audioCtx) return;
      if (!isPaused && masterGain) {
        const now = audioCtx.currentTime;
        const osc = audioCtx.createOscillator();
        const filter = audioCtx.createBiquadFilter();
        const gain = audioCtx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(105, now);
        osc.frequency.linearRampToValueAtTime(82, now + 1.0);
        osc.frequency.linearRampToValueAtTime(96, now + 2.0);
        filter.type = 'lowpass'; filter.frequency.value = 220;
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.05 * atmosphereLevel, now + 0.7);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 2.1);
        osc.connect(filter); filter.connect(gain); gain.connect(masterGain);
        osc.start(now); osc.stop(now + 2.2);
      }
      scheduleSailboatCreak(token);
    }, nextMs);
  }

  function startSailboatSoundscape(token) {
    masterGain = audioCtx.createGain();
    masterGain.gain.setValueAtTime(0.01, audioCtx.currentTime);
    masterGain.gain.linearRampToValueAtTime(0.28, audioCtx.currentTime + 4);
    masterGain.connect(bedMidFilter);

    const cabinOsc = audioCtx.createOscillator();
    cabinOsc.type = 'sine'; cabinOsc.frequency.value = 58;
    sailboatCabinGainNode = audioCtx.createGain(); sailboatCabinGainNode.gain.value = 0.27;
    cabinOsc.connect(sailboatCabinGainNode); sailboatCabinGainNode.connect(masterGain); cabinOsc.start();

    const waterSource = audioCtx.createBufferSource();
    waterSource.buffer = sharedNoiseBuffer; waterSource.loop = true;
    const waterFilter = audioCtx.createBiquadFilter();
    waterFilter.type = 'lowpass'; waterFilter.frequency.value = 320;
    sailboatWaterGainNode = audioCtx.createGain(); sailboatWaterGainNode.gain.value = 0.50;
    const waterLfo = audioCtx.createOscillator();
    const waterLfoGain = audioCtx.createGain();
    waterLfo.type = 'sine'; waterLfo.frequency.value = 0.08; waterLfoGain.gain.value = 0.06;
    waterLfo.connect(waterLfoGain); waterLfoGain.connect(sailboatWaterGainNode.gain); waterLfo.start();
    waterSource.connect(waterFilter); waterFilter.connect(sailboatWaterGainNode); sailboatWaterGainNode.connect(masterGain);
    waterSource.start();

    const windSource = audioCtx.createBufferSource();
    windSource.buffer = sharedNoiseBuffer; windSource.loop = true; windSource.playbackRate.value = 0.7;
    const windFilter = audioCtx.createBiquadFilter();
    windFilter.type = 'bandpass'; windFilter.frequency.value = 300; windFilter.Q.value = 1.0;
    const windLfo = audioCtx.createOscillator();
    const windLfoGain = audioCtx.createGain();
    windLfo.type = 'sine'; windLfo.frequency.value = 0.05; windLfoGain.gain.value = 80;
    windLfo.connect(windLfoGain); windLfoGain.connect(windFilter.frequency); windLfo.start();
    sailboatWindGainNode = audioCtx.createGain(); sailboatWindGainNode.gain.value = 0.06;
    windSource.connect(windFilter); windFilter.connect(sailboatWindGainNode); sailboatWindGainNode.connect(masterGain);
    windSource.start();

    setSailboatAtmosphereLevel(0.55, token);
    sailboatLatePhase = false;
    scheduleSailboatCreak(token);
  }

  function setDesertAtmosphereLevel(level, token) {
    if (token !== sessionToken || !audioCtx) return;
    atmosphereLevel = level;
    const now = audioCtx.currentTime;
    if (desertBreezeGainNode) {
      desertBreezeGainNode.gain.cancelScheduledValues(now);
      desertBreezeGainNode.gain.setValueAtTime(desertBreezeGainNode.gain.value, now);
      desertBreezeGainNode.gain.linearRampToValueAtTime(0.20 + level * 0.25, now + 3);
    }
    if (desertEarthGainNode) {
      desertEarthGainNode.gain.cancelScheduledValues(now);
      desertEarthGainNode.gain.setValueAtTime(desertEarthGainNode.gain.value, now);
      desertEarthGainNode.gain.linearRampToValueAtTime(0.12 + level * 0.10, now + 3);
    }
  }

  function scheduleDesertBillow(token) {
    if (!isPlaying || token !== sessionToken || !audioCtx) return;
    desertBillowTimeoutId = setTimeout(() => {
      if (!isPlaying || token !== sessionToken || !audioCtx) return;
      if (!isPaused && masterGain) {
        const now = audioCtx.currentTime;
        const o = audioCtx.createOscillator();
        const g = audioCtx.createGain();
        o.type = 'sine';
        o.frequency.setValueAtTime(65, now);
        o.frequency.linearRampToValueAtTime(48, now + 2.8);
        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(0.05 * atmosphereLevel, now + 1.0);
        g.gain.exponentialRampToValueAtTime(0.001, now + 2.8);
        o.connect(g); g.connect(masterGain); o.start(now); o.stop(now + 2.9);
      }
      scheduleDesertBillow(token);
    }, desertLatePhase ? randomBetween(16000, 22000) : randomBetween(11000, 16000));
  }

  function startDesertSoundscape(token) {
    masterGain = audioCtx.createGain();
    masterGain.gain.setValueAtTime(0.01, audioCtx.currentTime);
    masterGain.gain.linearRampToValueAtTime(0.28, audioCtx.currentTime + 4);
    masterGain.connect(bedMidFilter);

    const breeze = audioCtx.createBufferSource();
    breeze.buffer = sharedBrownBuffer; breeze.loop = true;
    const bf = audioCtx.createBiquadFilter(); bf.type = 'bandpass'; bf.frequency.value = 240; bf.Q.value = 1.0;
    const bl = audioCtx.createOscillator(); const blg = audioCtx.createGain();
    bl.type = 'sine'; bl.frequency.value = 0.0625; blg.gain.value = 40;
    bl.connect(blg); blg.connect(bf.frequency); bl.start();
    desertBreezeGainNode = audioCtx.createGain(); desertBreezeGainNode.gain.value = 0.40;
    breeze.connect(bf); bf.connect(desertBreezeGainNode); desertBreezeGainNode.connect(masterGain); breeze.start();

    const earthGain = audioCtx.createGain(); earthGain.gain.value = 0.20; desertEarthGainNode = earthGain;
    earthGain.connect(masterGain);
    [52, 78].forEach((freq) => {
      const o = audioCtx.createOscillator(); o.type = 'sine'; o.frequency.value = freq; o.connect(earthGain); o.start();
    });
    setDesertAtmosphereLevel(0.65, token);
    desertLatePhase = false;
    scheduleDesertBillow(token);
  }

  function setAirshipAtmosphereLevel(level, token) {
    if (token !== sessionToken || !audioCtx) return;
    atmosphereLevel = level;
    const now = audioCtx.currentTime;
    if (airshipPropGainNode) {
      airshipPropGainNode.gain.cancelScheduledValues(now);
      airshipPropGainNode.gain.setValueAtTime(airshipPropGainNode.gain.value, now);
      airshipPropGainNode.gain.linearRampToValueAtTime(0.06 + level * 0.10, now + 3);
    }
    if (airshipMistGainNode) {
      airshipMistGainNode.gain.cancelScheduledValues(now);
      airshipMistGainNode.gain.setValueAtTime(airshipMistGainNode.gain.value, now);
      airshipMistGainNode.gain.linearRampToValueAtTime(0.02 + level * 0.04, now + 3);
    }
    if (airshipWarmGainNode) {
      airshipWarmGainNode.gain.cancelScheduledValues(now);
      airshipWarmGainNode.gain.setValueAtTime(airshipWarmGainNode.gain.value, now);
      airshipWarmGainNode.gain.linearRampToValueAtTime(0.03 + level * 0.04, now + 3);
    }
  }

  function scheduleAirshipCreak(token) {
    if (!isPlaying || token !== sessionToken || !audioCtx) return;
    airshipCreakTimeoutId = setTimeout(() => {
      if (!isPlaying || token !== sessionToken || !audioCtx) return;
      if (!isPaused && masterGain) {
        const now = audioCtx.currentTime;
        const o = audioCtx.createOscillator();
        const f = audioCtx.createBiquadFilter();
        const g = audioCtx.createGain();
        o.type = 'triangle';
        o.frequency.setValueAtTime(110, now);
        o.frequency.linearRampToValueAtTime(92, now + 1.0);
        o.frequency.linearRampToValueAtTime(104, now + 2.0);
        f.type = 'lowpass'; f.frequency.value = 220;
        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(0.05 * atmosphereLevel, now + 0.7);
        g.gain.exponentialRampToValueAtTime(0.001, now + 2.1);
        o.connect(f); f.connect(g); g.connect(masterGain); o.start(now); o.stop(now + 2.2);
      }
      scheduleAirshipCreak(token);
    }, airshipLatePhase ? randomBetween(18000, 26000) : randomBetween(11000, 16000));
  }

  function startAirshipSoundscape(token) {
    masterGain = audioCtx.createGain();
    masterGain.gain.setValueAtTime(0.01, audioCtx.currentTime);
    masterGain.gain.linearRampToValueAtTime(0.28, audioCtx.currentTime + 4);
    masterGain.connect(bedMidFilter);

    const m1 = audioCtx.createChannelMerger(2);
    const p1 = audioCtx.createOscillator();
    const p2 = audioCtx.createOscillator();
    airshipPropGainNode = audioCtx.createGain(); airshipPropGainNode.gain.value = 0.17;
    p1.frequency.value = 52; p2.frequency.value = 53.2;
    p1.connect(m1, 0, 0); p2.connect(m1, 0, 1); m1.connect(airshipPropGainNode); airshipPropGainNode.connect(masterGain);
    p1.start(); p2.start();

    const mist = audioCtx.createBufferSource(); mist.buffer = sharedNoiseBuffer; mist.loop = true;
    const mf = audioCtx.createBiquadFilter(); mf.type = 'bandpass'; mf.frequency.value = 300; mf.Q.value = 1.0;
    const ml = audioCtx.createOscillator(); const mlg = audioCtx.createGain();
    ml.type = 'sine'; ml.frequency.value = 0.05; mlg.gain.value = 80;
    ml.connect(mlg); mlg.connect(mf.frequency); ml.start();
    airshipMistGainNode = audioCtx.createGain(); airshipMistGainNode.gain.value = 0.06;
    mist.connect(mf); mf.connect(airshipMistGainNode); airshipMistGainNode.connect(masterGain); mist.start();

    const warm = audioCtx.createOscillator(); warm.type = 'sine'; warm.frequency.value = 88;
    airshipWarmGainNode = audioCtx.createGain(); airshipWarmGainNode.gain.value = 0.06;
    warm.connect(airshipWarmGainNode); airshipWarmGainNode.connect(masterGain); warm.start();

    setAirshipAtmosphereLevel(0.5, token);
    airshipLatePhase = false;
    scheduleAirshipCreak(token);
  }

  function setLighthouseAtmosphereLevel(level, token) {
    if (token !== sessionToken || !audioCtx) return;
    atmosphereLevel = level;
    const now = audioCtx.currentTime;
    if (lighthouseFogGainNode) {
      lighthouseFogGainNode.gain.cancelScheduledValues(now);
      lighthouseFogGainNode.gain.setValueAtTime(lighthouseFogGainNode.gain.value, now);
      lighthouseFogGainNode.gain.linearRampToValueAtTime(0.02 + level * 0.03, now + 3);
    }
  }

  function scheduleLighthouseSurf(token) {
    if (!isPlaying || token !== sessionToken || !audioCtx) return;
    lighthouseSurfTimeoutId = setTimeout(() => {
      if (!isPlaying || token !== sessionToken || !audioCtx) return;
      if (!isPaused && masterGain) {
        const now = audioCtx.currentTime;
        const src = audioCtx.createBufferSource(); src.buffer = sharedBrownBuffer;
        const f = audioCtx.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 1.0;
        f.frequency.setValueAtTime(90, now);
        f.frequency.linearRampToValueAtTime(240, now + 5);
        f.frequency.linearRampToValueAtTime(80, now + 14);
        const g = audioCtx.createGain();
        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(0.08 * atmosphereLevel, now + 5);
        g.gain.exponentialRampToValueAtTime(0.001, now + 14);
        src.connect(f); f.connect(g); g.connect(masterGain); src.start(now); src.stop(now + 14.1);
      }
      scheduleLighthouseSurf(token);
    }, 14000);
  }

  function scheduleLighthouseGear(token) {
    if (!isPlaying || token !== sessionToken || !audioCtx) return;
    lighthouseGearTimeoutId = setTimeout(() => {
      if (!isPlaying || token !== sessionToken || !audioCtx) return;
      if (!isPaused && masterGain) {
        const now = audioCtx.currentTime;
        const o = audioCtx.createOscillator();
        const g = audioCtx.createGain();
        o.type = 'sine'; o.frequency.value = 110;
        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(0.015 * atmosphereLevel, now + 1.0);
        g.gain.exponentialRampToValueAtTime(0.001, now + 2.5);
        o.connect(g); g.connect(masterGain); o.start(now); o.stop(now + 2.6);
      }
      scheduleLighthouseGear(token);
    }, 14000);
  }

  function startLighthouseSoundscape(token) {
    masterGain = audioCtx.createGain();
    masterGain.gain.setValueAtTime(0.01, audioCtx.currentTime);
    masterGain.gain.linearRampToValueAtTime(0.28, audioCtx.currentTime + 4);
    masterGain.connect(bedMidFilter);

    const fog = audioCtx.createBufferSource(); fog.buffer = sharedBrownBuffer; fog.loop = true;
    const ff = audioCtx.createBiquadFilter(); ff.type = 'bandpass'; ff.frequency.value = 210; ff.Q.value = 1.0;
    lighthouseFogGainNode = audioCtx.createGain(); lighthouseFogGainNode.gain.value = 0.04;
    fog.connect(ff); ff.connect(lighthouseFogGainNode); lighthouseFogGainNode.connect(masterGain); fog.start();

    setLighthouseAtmosphereLevel(0.60, token);
    lighthouseLatePhase = false;
    scheduleLighthouseSurf(token);
    scheduleLighthouseGear(token);
  }

  function setAtticAtmosphereLevel(level, token) {
    if (token !== sessionToken || !audioCtx) return;
    atmosphereLevel = level;
    const now = audioCtx.currentTime;
    if (atticRainGainNode) {
      atticRainGainNode.gain.cancelScheduledValues(now);
      atticRainGainNode.gain.setValueAtTime(atticRainGainNode.gain.value, now);
      atticRainGainNode.gain.linearRampToValueAtTime(0.11 + level * 0.21, now + 3);
    }
    if (atticTimberGainNode) {
      atticTimberGainNode.gain.cancelScheduledValues(now);
      atticTimberGainNode.gain.setValueAtTime(atticTimberGainNode.gain.value, now);
      atticTimberGainNode.gain.linearRampToValueAtTime(0.075 + level * 0.11, now + 3);
    }
    if (atticResGainNode) {
      atticResGainNode.gain.cancelScheduledValues(now);
      atticResGainNode.gain.setValueAtTime(atticResGainNode.gain.value, now);
      atticResGainNode.gain.linearRampToValueAtTime(0.05 + level * 0.05, now + 3);
    }
  }

  function scheduleAtticHearth(token) {
    if (!isPlaying || token !== sessionToken || !audioCtx) return;
    atticHearthTimeoutId = setTimeout(() => {
      if (!isPlaying || token !== sessionToken || !audioCtx) return;
      if (!isPaused && masterGain) {
        const now = audioCtx.currentTime;
        const src = audioCtx.createBufferSource(); src.buffer = sharedNoiseBuffer;
        const f = audioCtx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 600;
        const g = audioCtx.createGain();
        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(0.025 * atmosphereLevel, now + 0.5);
        g.gain.exponentialRampToValueAtTime(0.001, now + 2.0);
        src.connect(f); f.connect(g); g.connect(masterGain); src.start(now); src.stop(now + 2.1);
      }
      scheduleAtticHearth(token);
    }, randomBetween(15000, 30000));
  }

  function startAtticSoundscape(token) {
    masterGain = audioCtx.createGain();
    masterGain.gain.setValueAtTime(0.01, audioCtx.currentTime);
    masterGain.gain.linearRampToValueAtTime(0.28, audioCtx.currentTime + 4);
    masterGain.connect(bedMidFilter);

    const rain = audioCtx.createBufferSource(); rain.buffer = sharedNoiseBuffer; rain.loop = true;
    const rf = audioCtx.createBiquadFilter(); rf.type = 'lowpass'; rf.frequency.value = 1350;
    atticRainGainNode = audioCtx.createGain(); atticRainGainNode.gain.value = 0.35;
    rain.connect(rf); rf.connect(atticRainGainNode); atticRainGainNode.connect(masterGain); rain.start();

    const timber = audioCtx.createBufferSource(); timber.buffer = sharedBrownBuffer; timber.loop = true;
    const tf = audioCtx.createBiquadFilter(); tf.type = 'lowpass'; tf.frequency.value = 320;
    atticTimberGainNode = audioCtx.createGain(); atticTimberGainNode.gain.value = 0.15;
    timber.connect(tf); tf.connect(atticTimberGainNode); atticTimberGainNode.connect(masterGain); timber.start();

    const res = audioCtx.createOscillator(); res.type = 'sine'; res.frequency.value = 64;
    atticResGainNode = audioCtx.createGain(); atticResGainNode.gain.value = 0.08;
    res.connect(atticResGainNode); atticResGainNode.connect(masterGain); res.start();

    setAtticAtmosphereLevel(0.5, token);
    atticLatePhase = false;
    scheduleAtticHearth(token);
  }

  function setSnowAtmosphereLevel(level, token) {
    if (token !== sessionToken || !audioCtx) return;
    atmosphereLevel = level;
    const now = audioCtx.currentTime;
    if (snowWindGainNode) {
      snowWindGainNode.gain.cancelScheduledValues(now);
      snowWindGainNode.gain.setValueAtTime(snowWindGainNode.gain.value, now);
      snowWindGainNode.gain.linearRampToValueAtTime(0.03 + level * 0.05, now + 3);
    }
    if (snowRadiatorGainNode) {
      snowRadiatorGainNode.gain.cancelScheduledValues(now);
      snowRadiatorGainNode.gain.setValueAtTime(snowRadiatorGainNode.gain.value, now);
      snowRadiatorGainNode.gain.linearRampToValueAtTime(0.01 + level * 0.02, now + 3);
    }
    if (snowCabinGainNode) {
      snowCabinGainNode.gain.cancelScheduledValues(now);
      snowCabinGainNode.gain.setValueAtTime(snowCabinGainNode.gain.value, now);
      snowCabinGainNode.gain.linearRampToValueAtTime(0.15 + level * 0.15, now + 3);
    }
  }

  function scheduleSnowRail(token) {
    if (!isPlaying || token !== sessionToken || !audioCtx) return;
    snowRailTimeoutId = setTimeout(() => {
      if (!isPlaying || token !== sessionToken || !audioCtx) return;
      if (!isPaused && masterGain) {
        const now = audioCtx.currentTime;
        const base = randomBetween(58, 66);
        const pairGap = 0.28;
        const strength = (0.10 + Math.random() * 0.03) * (0.4 + atmosphereLevel * 0.6);
        [0, pairGap].forEach((off, idx) => {
          const o = audioCtx.createOscillator();
          const g = audioCtx.createGain();
          o.type = 'triangle';
          o.frequency.setValueAtTime(base - idx * 3, now + off);
          o.frequency.exponentialRampToValueAtTime(32, now + off + 0.09);
          g.gain.setValueAtTime(0.001, now + off);
          g.gain.linearRampToValueAtTime(strength, now + off + 0.08);
          g.gain.exponentialRampToValueAtTime(0.001, now + off + 0.11);
          o.connect(g); g.connect(masterGain); o.start(now + off); o.stop(now + off + 0.13);
        });
      }
      scheduleSnowRail(token);
    }, randomBetween(3200, 4200));
  }

  function startSnowSoundscape(token) {
    masterGain = audioCtx.createGain();
    masterGain.gain.setValueAtTime(0.01, audioCtx.currentTime);
    masterGain.gain.linearRampToValueAtTime(0.28, audioCtx.currentTime + 4);
    masterGain.connect(bedMidFilter);

    const cabin = audioCtx.createOscillator(); cabin.type = 'sine'; cabin.frequency.value = 54;
    snowCabinGainNode = audioCtx.createGain(); snowCabinGainNode.gain.value = 0.27;
    cabin.connect(snowCabinGainNode); snowCabinGainNode.connect(masterGain); cabin.start();

    const wind = audioCtx.createBufferSource(); wind.buffer = sharedNoiseBuffer; wind.loop = true;
    const wf = audioCtx.createBiquadFilter(); wf.type = 'bandpass'; wf.frequency.value = 320; wf.Q.value = 1.0;
    const wl = audioCtx.createOscillator(); const wlg = audioCtx.createGain();
    wl.type = 'sine'; wl.frequency.value = 0.06; wlg.gain.value = 100;
    wl.connect(wlg); wlg.connect(wf.frequency); wl.start();
    snowWindGainNode = audioCtx.createGain(); snowWindGainNode.gain.value = 0.075;
    wind.connect(wf); wf.connect(snowWindGainNode); snowWindGainNode.connect(masterGain); wind.start();

    const rad = audioCtx.createBufferSource(); rad.buffer = sharedNoiseBuffer; rad.loop = true;
    const rf = audioCtx.createBiquadFilter(); rf.type = 'lowpass'; rf.frequency.value = 950;
    snowRadiatorGainNode = audioCtx.createGain(); snowRadiatorGainNode.gain.value = 0.03;
    rad.connect(rf); rf.connect(snowRadiatorGainNode); snowRadiatorGainNode.connect(masterGain); rad.start();

    setSnowAtmosphereLevel(0.55, token);
    scheduleSnowRail(token);
  }

  function setLanternAtmosphereLevel(level, token) {
    if (token !== sessionToken || !audioCtx) return;
    atmosphereLevel = level;
    const now = audioCtx.currentTime;
    if (lanternWaterGainNode) {
      lanternWaterGainNode.gain.cancelScheduledValues(now);
      lanternWaterGainNode.gain.setValueAtTime(lanternWaterGainNode.gain.value, now);
      lanternWaterGainNode.gain.linearRampToValueAtTime(0.18 + level * 0.30, now + 3);
    }
    if (lanternHullGainNode) {
      lanternHullGainNode.gain.cancelScheduledValues(now);
      lanternHullGainNode.gain.setValueAtTime(lanternHullGainNode.gain.value, now);
      lanternHullGainNode.gain.linearRampToValueAtTime(0.05 + level * 0.15, now + 3);
    }
  }

  function scheduleLanternOar(token) {
    if (!isPlaying || token !== sessionToken || !audioCtx) return;
    lanternOarTimeoutId = setTimeout(() => {
      if (!isPlaying || token !== sessionToken || !audioCtx) return;
      if (!isPaused && masterGain) {
        const now = audioCtx.currentTime;
        const src = audioCtx.createBufferSource(); src.buffer = sharedNoiseBuffer;
        const f = audioCtx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 280; f.Q.value = 1.5;
        const g = audioCtx.createGain();
        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(0.06 * atmosphereLevel, now + 0.4);
        g.gain.exponentialRampToValueAtTime(0.001, now + 1.6);
        src.connect(f); f.connect(g); g.connect(masterGain); src.start(now); src.stop(now + 1.7);
      }
      scheduleLanternOar(token);
    }, lanternLatePhase ? randomBetween(9500, 13000) : randomBetween(6500, 9000));
  }

  function scheduleLanternFrog(token) {
    if (!isPlaying || token !== sessionToken || !audioCtx) return;
    lanternFrogTimeoutId = setTimeout(() => {
      if (!isPlaying || token !== sessionToken || !audioCtx) return;
      if (!isPaused && masterGain) {
        const now = audioCtx.currentTime;
        [0, 0.35].forEach((off) => {
          const o = audioCtx.createOscillator();
          const g = audioCtx.createGain();
          o.type = 'triangle'; o.frequency.setValueAtTime(180, now + off);
          g.gain.setValueAtTime(0.001, now + off);
          g.gain.linearRampToValueAtTime(0.016 * atmosphereLevel, now + off + 0.08);
          g.gain.exponentialRampToValueAtTime(0.001, now + off + 0.28);
          o.connect(g); g.connect(masterGain); o.start(now + off); o.stop(now + off + 0.3);
        });
      }
      scheduleLanternFrog(token);
    }, randomBetween(25000, 45000));
  }

  function startLanternSoundscape(token) {
    masterGain = audioCtx.createGain();
    masterGain.gain.setValueAtTime(0.01, audioCtx.currentTime);
    masterGain.gain.linearRampToValueAtTime(0.28, audioCtx.currentTime + 4);
    masterGain.connect(bedMidFilter);

    const water = audioCtx.createBufferSource(); water.buffer = sharedNoiseBuffer; water.loop = true;
    const wf = audioCtx.createBiquadFilter(); wf.type = 'lowpass'; wf.frequency.value = 320;
    lanternWaterGainNode = audioCtx.createGain(); lanternWaterGainNode.gain.value = 0.50;
    water.connect(wf); wf.connect(lanternWaterGainNode); lanternWaterGainNode.connect(masterGain); water.start();

    const hullOsc = audioCtx.createOscillator(); hullOsc.type = 'sine'; hullOsc.frequency.value = 48;
    lanternHullGainNode = audioCtx.createGain(); lanternHullGainNode.gain.value = 0.12;
    hullOsc.connect(lanternHullGainNode); lanternHullGainNode.connect(masterGain); hullOsc.start();

    setLanternAtmosphereLevel(0.5, token);
    lanternLatePhase = false;
    scheduleLanternOar(token);
    scheduleLanternFrog(token);
  }

  function setNebulaAtmosphereLevel(level, token) {
    if (token !== sessionToken || !audioCtx) return;
    atmosphereLevel = level;
    const now = audioCtx.currentTime;
    if (nebulaWashGainNode) {
      nebulaWashGainNode.gain.cancelScheduledValues(now);
      nebulaWashGainNode.gain.setValueAtTime(nebulaWashGainNode.gain.value, now);
      nebulaWashGainNode.gain.linearRampToValueAtTime(0.20 + level * 0.20, now + 3);
    }
    if (nebulaThrumGainNode) {
      nebulaThrumGainNode.gain.cancelScheduledValues(now);
      nebulaThrumGainNode.gain.setValueAtTime(nebulaThrumGainNode.gain.value, now);
      nebulaThrumGainNode.gain.linearRampToValueAtTime(0.12 + level * 0.10, now + 3);
    }
    if (nebulaVentGainNode) {
      nebulaVentGainNode.gain.cancelScheduledValues(now);
      nebulaVentGainNode.gain.setValueAtTime(nebulaVentGainNode.gain.value, now);
      nebulaVentGainNode.gain.linearRampToValueAtTime(0.02 + level * 0.02, now + 3);
    }
  }

  function startNebulaSoundscape(token) {
    masterGain = audioCtx.createGain();
    masterGain.gain.setValueAtTime(0.01, audioCtx.currentTime);
    masterGain.gain.linearRampToValueAtTime(0.28, audioCtx.currentTime + 4);
    masterGain.connect(bedMidFilter);

    const washGain = audioCtx.createGain(); washGain.gain.value = 0.35;
    nebulaWashGainNode = washGain; washGain.connect(masterGain);
    [140, 220].forEach((freq) => {
      const src = audioCtx.createBufferSource(); src.buffer = sharedBrownBuffer; src.loop = true; src.playbackRate.value = 0.8;
      const f = audioCtx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = freq;
      const lfo = audioCtx.createOscillator(); const lg = audioCtx.createGain();
      lfo.type = 'sine'; lfo.frequency.value = 0.045; lg.gain.value = 20;
      lfo.connect(lg); lg.connect(f.frequency); lfo.start();
      src.connect(f); f.connect(washGain); src.start();
    });

    const thrumGain = audioCtx.createGain(); thrumGain.gain.value = 0.20;
    nebulaThrumGainNode = thrumGain; thrumGain.connect(masterGain);
    [40, 80].forEach((freq) => {
      const o = audioCtx.createOscillator(); o.type = 'sine'; o.frequency.value = freq; o.connect(thrumGain); o.start();
    });
    const tl = audioCtx.createOscillator(); const tlg = audioCtx.createGain();
    tl.type = 'sine'; tl.frequency.value = 0.05; tlg.gain.value = 0.03;
    tl.connect(tlg); tlg.connect(thrumGain.gain); tl.start();

    const vent = audioCtx.createBufferSource(); vent.buffer = sharedNoiseBuffer; vent.loop = true;
    const vf = audioCtx.createBiquadFilter(); vf.type = 'lowpass'; vf.frequency.value = 380;
    nebulaVentGainNode = audioCtx.createGain(); nebulaVentGainNode.gain.value = 0.03;
    vent.connect(vf); vf.connect(nebulaVentGainNode); nebulaVentGainNode.connect(masterGain); vent.start();

    setNebulaAtmosphereLevel(0.5, token);
  }

  // --- Thermal Springs (Portal 11) ---
  function setThermalAtmosphereLevel(level, token) {
    if (token !== sessionToken || !audioCtx) return;
    atmosphereLevel = level;
    const now = audioCtx.currentTime;
    if (thermalWaterGainNode) {
      thermalWaterGainNode.gain.cancelScheduledValues(now);
      thermalWaterGainNode.gain.setValueAtTime(thermalWaterGainNode.gain.value, now);
      thermalWaterGainNode.gain.linearRampToValueAtTime(0.32 + level * 0.28, now + 3);
    }
    if (thermalSnowGainNode) {
      thermalSnowGainNode.gain.cancelScheduledValues(now);
      thermalSnowGainNode.gain.setValueAtTime(thermalSnowGainNode.gain.value, now);
      thermalSnowGainNode.gain.linearRampToValueAtTime(0.04 + level * 0.04, now + 3);
    }
    if (thermalCabinGainNode) {
      thermalCabinGainNode.gain.cancelScheduledValues(now);
      thermalCabinGainNode.gain.setValueAtTime(thermalCabinGainNode.gain.value, now);
      thermalCabinGainNode.gain.linearRampToValueAtTime(0.18 + level * 0.14, now + 3);
    }
  }

  function scheduleThermalSteam(token) {
    if (!isPlaying || token !== sessionToken || !audioCtx) return;
    thermalSteamTimeoutId = setTimeout(() => {
      if (!isPlaying || isPaused || token !== sessionToken || !audioCtx || !masterGain) {
        if (isPlaying && token === sessionToken) scheduleThermalSteam(token);
        return;
      }
      const now = audioCtx.currentTime;
      const src = audioCtx.createBufferSource();
      src.buffer = sharedNoiseBuffer;
      const f = audioCtx.createBiquadFilter();
      f.type = 'bandpass'; f.frequency.value = 620; f.Q.value = 0.9;
      const g = audioCtx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.04 * atmosphereLevel, now + 2.4);
      g.gain.exponentialRampToValueAtTime(0.001, now + 5.6);
      src.connect(f); f.connect(g); g.connect(masterGain);
      src.start(now); src.stop(now + 5.8);
      scheduleThermalSteam(token);
    }, randomBetween(14000, 26000));
  }

  function startThermalSoundscape(token) {
    masterGain = audioCtx.createGain();
    masterGain.gain.setValueAtTime(0.01, audioCtx.currentTime);
    masterGain.gain.linearRampToValueAtTime(0.28, audioCtx.currentTime + 4);
    masterGain.connect(bedMidFilter);

    const cabin = audioCtx.createOscillator();
    cabin.type = 'sine'; cabin.frequency.value = 60;
    thermalCabinGainNode = audioCtx.createGain();
    thermalCabinGainNode.gain.value = 0.25;
    cabin.connect(thermalCabinGainNode); thermalCabinGainNode.connect(masterGain); cabin.start();

    const water = audioCtx.createBufferSource();
    water.buffer = sharedBrownBuffer; water.loop = true;
    const wf = audioCtx.createBiquadFilter();
    wf.type = 'bandpass'; wf.frequency.value = 460; wf.Q.value = 0.75;
    thermalWaterGainNode = audioCtx.createGain();
    thermalWaterGainNode.gain.value = 0.46;
    const wl = audioCtx.createOscillator();
    const wlg = audioCtx.createGain();
    wl.type = 'sine'; wl.frequency.value = 0.16; wlg.gain.value = 0.05;
    wl.connect(wlg); wlg.connect(thermalWaterGainNode.gain); wl.start();
    water.connect(wf); wf.connect(thermalWaterGainNode); thermalWaterGainNode.connect(masterGain); water.start();

    const snow = audioCtx.createBufferSource();
    snow.buffer = sharedNoiseBuffer; snow.loop = true; snow.playbackRate.value = 0.6;
    const sf = audioCtx.createBiquadFilter();
    sf.type = 'bandpass'; sf.frequency.value = 340; sf.Q.value = 1.0;
    thermalSnowGainNode = audioCtx.createGain();
    thermalSnowGainNode.gain.value = 0.06;
    snow.connect(sf); sf.connect(thermalSnowGainNode); thermalSnowGainNode.connect(masterGain); snow.start();

    setThermalAtmosphereLevel(0.5, token);
    scheduleThermalSteam(token);
  }

  // --- Deep Sea Observatory (Portal 12) ---
  function setDeepSeaAtmosphereLevel(level, token) {
    if (token !== sessionToken || !audioCtx) return;
    atmosphereLevel = level;
    const now = audioCtx.currentTime;
    if (deepSiltGainNode) {
      deepSiltGainNode.gain.cancelScheduledValues(now);
      deepSiltGainNode.gain.setValueAtTime(deepSiltGainNode.gain.value, now);
      deepSiltGainNode.gain.linearRampToValueAtTime(0.035 + level * 0.035, now + 3);
    }
    if (deepCabinGainNode) {
      deepCabinGainNode.gain.cancelScheduledValues(now);
      deepCabinGainNode.gain.setValueAtTime(deepCabinGainNode.gain.value, now);
      deepCabinGainNode.gain.linearRampToValueAtTime(0.18 + level * 0.14, now + 3);
    }
  }

  function scheduleDeepSurge(token) {
    if (!isPlaying || token !== sessionToken || !audioCtx) return;
    deepSurgeTimeoutId = setTimeout(() => {
      if (!isPlaying || isPaused || token !== sessionToken || !audioCtx || !masterGain) {
        if (isPlaying && token === sessionToken) scheduleDeepSurge(token);
        return;
      }
      const now = audioCtx.currentTime;
      const src = audioCtx.createBufferSource();
      src.buffer = sharedBrownBuffer;
      const f = audioCtx.createBiquadFilter();
      f.type = 'bandpass'; f.Q.value = 1.0;
      f.frequency.setValueAtTime(120, now);
      f.frequency.linearRampToValueAtTime(260, now + 6);
      f.frequency.linearRampToValueAtTime(120, now + 12);
      const g = audioCtx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.09 * atmosphereLevel, now + 6);
      g.gain.exponentialRampToValueAtTime(0.001, now + 12);
      src.connect(f); f.connect(g); g.connect(masterGain);
      src.start(now); src.stop(now + 12.1);
      scheduleDeepSurge(token);
    }, 12000);
  }

  function scheduleDeepCanyon(token) {
    if (!isPlaying || token !== sessionToken || !audioCtx) return;
    deepCanyonTimeoutId = setTimeout(() => {
      if (!isPlaying || isPaused || token !== sessionToken || !audioCtx || !masterGain) {
        if (isPlaying && token === sessionToken) scheduleDeepCanyon(token);
        return;
      }
      const now = audioCtx.currentTime;
      const o = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      o.type = 'sine'; o.frequency.value = 42;
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.06 * atmosphereLevel, now + 2.0);
      g.gain.exponentialRampToValueAtTime(0.001, now + 6);
      o.connect(g); g.connect(masterGain);
      o.start(now); o.stop(now + 6.1);
      scheduleDeepCanyon(token);
    }, randomBetween(25000, 40000));
  }

  function startDeepSeaSoundscape(token) {
    masterGain = audioCtx.createGain();
    masterGain.gain.setValueAtTime(0.01, audioCtx.currentTime);
    masterGain.gain.linearRampToValueAtTime(0.28, audioCtx.currentTime + 4);
    masterGain.connect(bedMidFilter);

    const cabin = audioCtx.createOscillator();
    cabin.type = 'sine'; cabin.frequency.value = 58;
    deepCabinGainNode = audioCtx.createGain();
    deepCabinGainNode.gain.value = 0.25;
    cabin.connect(deepCabinGainNode); deepCabinGainNode.connect(masterGain); cabin.start();

    const silt = audioCtx.createBufferSource();
    silt.buffer = sharedBrownBuffer; silt.loop = true;
    const sf = audioCtx.createBiquadFilter();
    sf.type = 'lowpass'; sf.frequency.value = 210;
    deepSiltGainNode = audioCtx.createGain();
    deepSiltGainNode.gain.value = 0.055;
    silt.connect(sf); sf.connect(deepSiltGainNode); deepSiltGainNode.connect(masterGain); silt.start();

    const purr = audioCtx.createBufferSource();
    purr.buffer = sharedNoiseBuffer; purr.loop = true; purr.playbackRate.value = 0.5;
    const pf = audioCtx.createBiquadFilter();
    pf.type = 'lowpass'; pf.frequency.value = 380;
    const pg = audioCtx.createGain(); pg.gain.value = 0.04;
    purr.connect(pf); pf.connect(pg); pg.connect(masterGain); purr.start();

    setDeepSeaAtmosphereLevel(0.5, token);
    scheduleDeepSurge(token);
    scheduleDeepCanyon(token);
  }

  // --- Midnight Library Elevator (Portal 13) ---
  function setLibraryAtmosphereLevel(level, token) {
    if (token !== sessionToken || !audioCtx) return;
    atmosphereLevel = level;
    const now = audioCtx.currentTime;
    if (libraryHumGainNode) {
      libraryHumGainNode.gain.cancelScheduledValues(now);
      libraryHumGainNode.gain.setValueAtTime(libraryHumGainNode.gain.value, now);
      libraryHumGainNode.gain.linearRampToValueAtTime(0.18 + level * 0.14, now + 3);
    }
    if (libraryRainGainNode) {
      libraryRainGainNode.gain.cancelScheduledValues(now);
      libraryRainGainNode.gain.setValueAtTime(libraryRainGainNode.gain.value, now);
      libraryRainGainNode.gain.linearRampToValueAtTime(0.32 + level * 0.26, now + 3);
    }
  }

  function scheduleLibraryFloor(token) {
    if (!isPlaying || token !== sessionToken || !audioCtx) return;
    libraryFloorTimeoutId = setTimeout(() => {
      if (!isPlaying || isPaused || token !== sessionToken || !audioCtx || !masterGain) {
        if (isPlaying && token === sessionToken) scheduleLibraryFloor(token);
        return;
      }
      const now = audioCtx.currentTime;
      const src = audioCtx.createBufferSource();
      src.buffer = sharedBrownBuffer;
      const f = audioCtx.createBiquadFilter();
      f.type = 'bandpass'; f.Q.value = 1.2;
      f.frequency.setValueAtTime(210, now);
      f.frequency.linearRampToValueAtTime(380, now + 1.0);
      f.frequency.linearRampToValueAtTime(210, now + 2.0);
      const g = audioCtx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.055 * atmosphereLevel, now + 1.0);
      g.gain.exponentialRampToValueAtTime(0.001, now + 2.1);
      src.connect(f); f.connect(g); g.connect(masterGain);
      src.start(now); src.stop(now + 2.2);
      scheduleLibraryFloor(token);
    }, randomBetween(7500, 11500));
  }

  function scheduleLibraryHearth(token) {
    if (!isPlaying || token !== sessionToken || !audioCtx) return;
    libraryHearthTimeoutId = setTimeout(() => {
      if (!isPlaying || isPaused || token !== sessionToken || !audioCtx || !masterGain) {
        if (isPlaying && token === sessionToken) scheduleLibraryHearth(token);
        return;
      }
      const now = audioCtx.currentTime;
      [0, 0.44].forEach((off) => {
        const o = audioCtx.createOscillator();
        const g = audioCtx.createGain();
        o.type = 'triangle';
        o.frequency.setValueAtTime(340 + Math.random() * 240, now + off);
        g.gain.setValueAtTime(0.001, now + off);
        g.gain.linearRampToValueAtTime(0.022 * atmosphereLevel, now + off + 0.08);
        g.gain.exponentialRampToValueAtTime(0.001, now + off + 0.24);
        o.connect(g); g.connect(masterGain);
        o.start(now + off); o.stop(now + off + 0.26);
      });
      scheduleLibraryHearth(token);
    }, randomBetween(10000, 19000));
  }

  function startLibrarySoundscape(token) {
    masterGain = audioCtx.createGain();
    masterGain.gain.setValueAtTime(0.01, audioCtx.currentTime);
    masterGain.gain.linearRampToValueAtTime(0.28, audioCtx.currentTime + 4);
    masterGain.connect(bedMidFilter);

    const hum = audioCtx.createOscillator();
    hum.type = 'sine'; hum.frequency.value = 56;
    libraryHumGainNode = audioCtx.createGain();
    libraryHumGainNode.gain.value = 0.24;
    hum.connect(libraryHumGainNode); libraryHumGainNode.connect(masterGain); hum.start();

    const rain = audioCtx.createBufferSource();
    rain.buffer = sharedBrownBuffer; rain.loop = true;
    libraryRainFilterNode = audioCtx.createBiquadFilter();
    libraryRainFilterNode.type = 'lowpass'; libraryRainFilterNode.frequency.value = 1150;
    libraryRainGainNode = audioCtx.createGain();
    libraryRainGainNode.gain.value = 0.45;
    rain.connect(libraryRainFilterNode); libraryRainFilterNode.connect(libraryRainGainNode); libraryRainGainNode.connect(masterGain); rain.start();

    setLibraryAtmosphereLevel(0.5, token);
    scheduleLibraryFloor(token);
    scheduleLibraryHearth(token);
  }

  // --- Orbital Glasshouse Conservatory (Portal 14) ---
  function setGreenAtmosphereLevel(level, token) {
    if (token !== sessionToken || !audioCtx) return;
    atmosphereLevel = level;
    const now = audioCtx.currentTime;
    if (greenHumGainNode) {
      greenHumGainNode.gain.cancelScheduledValues(now);
      greenHumGainNode.gain.setValueAtTime(greenHumGainNode.gain.value, now);
      greenHumGainNode.gain.linearRampToValueAtTime(0.18 + level * 0.14, now + 3);
    }
    if (greenRillGainNode) {
      greenRillGainNode.gain.cancelScheduledValues(now);
      greenRillGainNode.gain.setValueAtTime(greenRillGainNode.gain.value, now);
      greenRillGainNode.gain.linearRampToValueAtTime(0.05 + level * 0.05, now + 3);
    }
    if (greenLeafGainNode) {
      greenLeafGainNode.gain.cancelScheduledValues(now);
      greenLeafGainNode.gain.setValueAtTime(greenLeafGainNode.gain.value, now);
      greenLeafGainNode.gain.linearRampToValueAtTime(0.045 + level * 0.045, now + 3);
    }
  }

  function scheduleGreenMist(token) {
    if (!isPlaying || token !== sessionToken || !audioCtx) return;
    greenMistTimeoutId = setTimeout(() => {
      if (!isPlaying || isPaused || token !== sessionToken || !audioCtx || !masterGain) {
        if (isPlaying && token === sessionToken) scheduleGreenMist(token);
        return;
      }
      const now = audioCtx.currentTime;
      const src = audioCtx.createBufferSource();
      src.buffer = sharedNoiseBuffer;
      const f = audioCtx.createBiquadFilter();
      f.type = 'lowpass'; f.frequency.value = 1250;
      const g = audioCtx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.075 * atmosphereLevel, now + 3);
      g.gain.exponentialRampToValueAtTime(0.001, now + 6.2);
      src.connect(f); f.connect(g); g.connect(masterGain);
      src.start(now); src.stop(now + 6.4);
      scheduleGreenMist(token);
    }, randomBetween(24000, 38000));
  }

  function scheduleGreenBreeze(token) {
    if (!isPlaying || token !== sessionToken || !audioCtx) return;
    greenBreezeTimeoutId = setTimeout(() => {
      if (!isPlaying || isPaused || token !== sessionToken || !audioCtx || !masterGain) {
        if (isPlaying && token === sessionToken) scheduleGreenBreeze(token);
        return;
      }
      const now = audioCtx.currentTime;
      const src = audioCtx.createBufferSource();
      src.buffer = sharedNoiseBuffer;
      const f = audioCtx.createBiquadFilter();
      f.type = 'bandpass'; f.frequency.value = 460; f.Q.value = 0.9;
      const g = audioCtx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.04 * atmosphereLevel, now + 2.0);
      g.gain.exponentialRampToValueAtTime(0.001, now + 4.8);
      src.connect(f); f.connect(g); g.connect(masterGain);
      src.start(now); src.stop(now + 5.0);
      scheduleGreenBreeze(token);
    }, randomBetween(13000, 24000));
  }

  function startGreenSoundscape(token) {
    masterGain = audioCtx.createGain();
    masterGain.gain.setValueAtTime(0.01, audioCtx.currentTime);
    masterGain.gain.linearRampToValueAtTime(0.28, audioCtx.currentTime + 4);
    masterGain.connect(bedMidFilter);

    const hum = audioCtx.createOscillator();
    hum.type = 'sine'; hum.frequency.value = 50;
    greenHumGainNode = audioCtx.createGain();
    greenHumGainNode.gain.value = 0.24;
    hum.connect(greenHumGainNode); greenHumGainNode.connect(masterGain); hum.start();

    const rill = audioCtx.createBufferSource();
    rill.buffer = sharedBrownBuffer; rill.loop = true;
    const rf = audioCtx.createBiquadFilter();
    rf.type = 'bandpass'; rf.frequency.value = 420; rf.Q.value = 1.0;
    greenRillGainNode = audioCtx.createGain();
    greenRillGainNode.gain.value = 0.07;
    rill.connect(rf); rf.connect(greenRillGainNode); greenRillGainNode.connect(masterGain); rill.start();

    const leaf = audioCtx.createBufferSource();
    leaf.buffer = sharedNoiseBuffer; leaf.loop = true; leaf.playbackRate.value = 0.7;
    const lf = audioCtx.createBiquadFilter();
    lf.type = 'bandpass'; lf.frequency.value = 300; lf.Q.value = 1.0;
    greenLeafGainNode = audioCtx.createGain();
    greenLeafGainNode.gain.value = 0.06;
    leaf.connect(lf); lf.connect(greenLeafGainNode); greenLeafGainNode.connect(masterGain); leaf.start();

    setGreenAtmosphereLevel(0.5, token);
    scheduleGreenMist(token);
    scheduleGreenBreeze(token);
  }

  const SOUNDSCAPE_STARTERS = {
    moon_bus: startLunarBusSoundscape,
    rainforest: startRainforestSoundscape,
    sailboat: startSailboatSoundscape,
    desert_caravan: startDesertSoundscape,
    airship: startAirshipSoundscape,
    lighthouse_watch: startLighthouseSoundscape,
    attic_library: startAtticSoundscape,
    snowpiercer: startSnowSoundscape,
    lantern: startLanternSoundscape,
    nebula_cruiser: startNebulaSoundscape,
    thermal: startThermalSoundscape,
    deep_sea: startDeepSeaSoundscape,
    library: startLibrarySoundscape,
    greenhouse: startGreenSoundscape
  };

  const ATMO_SETTERS = {
    rainforest: setAtmosphereLevel,
    sailboat: setSailboatAtmosphereLevel,
    desert_caravan: setDesertAtmosphereLevel,
    airship: setAirshipAtmosphereLevel,
    lighthouse_watch: setLighthouseAtmosphereLevel,
    attic_library: setAtticAtmosphereLevel,
    snowpiercer: setSnowAtmosphereLevel,
    lantern: setLanternAtmosphereLevel,
    nebula_cruiser: setNebulaAtmosphereLevel,
    thermal: setThermalAtmosphereLevel,
    deep_sea: setDeepSeaAtmosphereLevel,
    library: setLibraryAtmosphereLevel,
    greenhouse: setGreenAtmosphereLevel
  };

  // --------------------------------------------------------------------------
  // 8. Voice Player & Unified Journey Sequencer
  // --------------------------------------------------------------------------

  async function playVoicePath(filePath, volume = 0.85, token = sessionToken, clipKey = null, cueMap = null, lpHz = 2800) {
    if (!isPlaying || token !== sessionToken) return false;
    try {
      const response = await fetch(filePath);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const arrayBuffer = await response.arrayBuffer();
      if (!isPlaying || token !== sessionToken || !audioCtx) return false;
      const audioBuffer = await audioCtx.decodeAudioData(arrayBuffer);

      return new Promise((resolve) => {
        if (!isPlaying || token !== sessionToken || !audioCtx) return resolve(false);

        const source = audioCtx.createBufferSource();
        source.buffer = audioBuffer;

        const lowpass = audioCtx.createBiquadFilter();
        lowpass.type = 'lowpass';
        lowpass.frequency.value = lpHz;

        const voiceGain = audioCtx.createGain();
        const now = audioCtx.currentTime;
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
        voiceGain.connect(voiceBusGain);

        currentVoiceSource = source;
        currentVoiceGainNode = voiceGain;

        source.onended = () => {
          if (currentVoiceSource === source) {
            currentVoiceSource = null;
            currentVoiceGainNode = null;
          }
          duckBed(false, token);
          resolve(true);
        };

        duckBed(true, token);
        source.start();

        // Fixed isolation: only fire cues from this portal's explicit cueMap
        if (cueMap && clipKey) {
          schedulePortalCues(cueMap, clipKey, token);
        }
      });
    } catch (e) {
      duckBed(false, token);
      console.warn(`Skipped missing clip: ${filePath}`);
      return false;
    }
  }

  function updatePhaseStatus(text) {
    const stageEl = document.getElementById('stage-readout');
    const sessionPhaseEl = document.getElementById('session-phase');
    if (stageEl) stageEl.textContent = text;
    if (sessionPhaseEl) sessionPhaseEl.textContent = text;
  }

  function updateProgress(done, total) {
    completedSteps = done;
    totalSteps = Math.max(1, total);
    const pct = Math.min(100, Math.round((completedSteps / totalSteps) * 100));
    const fill = document.getElementById('progress-fill');
    if (fill) fill.style.width = `${pct}%`;
  }

  async function runPreflights(token, stepOffset = 0, total = 20) {
    let step = stepOffset;
    if (prefs.unwind && isPlaying && token === sessionToken) {
      for (let i = 1; i <= 10; i++) {
        if (!isPlaying || token !== sessionToken) return step;
        const stepNum = String(i).padStart(2, '0');
        updatePhaseStatus(`Pre-Flight · Body Unwind (${i}/10)`);
        updateProgress(++step, total);
        await playVoicePath(`audio/preflight/body_unwind/step_${stepNum}.wav`, 0.82, token);
        if (!isPlaying || token !== sessionToken) return step;
        await waitSeconds(randomBetween(7, 10), token);
      }
    }

    if (prefs.shuffle && isPlaying && token === sessionToken) {
      const pool = Array.from({ length: 40 }, (_, i) => String(i + 1).padStart(2, '0'));
      const tonightObjects = shuffle(pool).slice(0, 25);
      for (let i = 0; i < tonightObjects.length; i++) {
        if (!isPlaying || token !== sessionToken) return step;
        updatePhaseStatus(`Pre-Flight · Mind Shuffle (${i + 1}/25)`);
        updateProgress(++step, total);
        await playVoicePath(`audio/preflight/mind_shuffle/obj_${tonightObjects[i]}.wav`, 0.78, token);
        if (!isPlaying || token !== sessionToken) return step;
        await waitSeconds(randomBetween(6, 10), token);
      }
    }
    return step;
  }

  async function runPortalSequence(portal, token) {
    const preflightSteps = (prefs.unwind ? 10 : 0) + (prefs.shuffle ? 25 : 0);
    const driftCount = portal.legacyMoon ? 6 : 18;
    const total = preflightSteps + 1 + driftCount + 2; // dep + drifts + lucid + fade
    let step = 0;
    updateProgress(0, total);
    updatePhaseStatus(`Settling into ${portal.title}…`);

    if (!(await waitSeconds(3, token))) return;
    step = await runPreflights(token, step, total);
    if (!isPlaying || token !== sessionToken) return;

    const cueMap = CUE_MAPS[portal.key] || null;
    const setAtmo = ATMO_SETTERS[portal.key];

    if (portal.legacyMoon) {
      if (masterGain && audioCtx) {
        masterGain.gain.linearRampToValueAtTime(0.25, audioCtx.currentTime + 3);
      }
      setEyelidPhase('departure', token);
      updatePhaseStatus('Phase 1 · Boarding & Grounding');
      updateProgress(++step, total);
      await playVoicePath('audio/moon_bus/departure.wav', portal.gains.dep, token);

      const driftClips = shuffle(['drift_1', 'drift_2', 'drift_3', 'drift_4', 'drift_5', 'drift_6']);
      for (let i = 0; i < driftClips.length; i++) {
        if (!isPlaying || token !== sessionToken) return;
        if (i === 0) setEyelidPhase('early', token);
        if (i === 3) {
          moonPingEnabled = false;
          clearTimeout(moonPingTimeoutId);
          setEyelidPhase('late', token);
        }
        updatePhaseStatus(`Phase 2 · Lunar Drift (${i + 1}/${driftClips.length}) · Ambient Pause`);
        if (!(await waitSeconds(randomBetween(portal.gaps.early[0], portal.gaps.early[1]), token))) return;
        updatePhaseStatus(`Phase 2 · Lunar Drift (${i + 1}/${driftClips.length})`);
        updateProgress(++step, total);
        await playVoicePath(`audio/moon_bus/${driftClips[i]}.wav`, portal.gains.drift, token);
      }

      if (!isPlaying || token !== sessionToken) return;
      if (masterGain && audioCtx) {
        masterGain.gain.linearRampToValueAtTime(0.15, audioCtx.currentTime + 3);
      }
      setEyelidPhase('lucid', token);
      updatePhaseStatus('Phase 3 · Deepening Hypnagogia');
      if (!(await waitSeconds(randomBetween(portal.gaps.seed[0], portal.gaps.seed[1]), token))) return;
      updatePhaseStatus('Phase 3 · Planting Lucid Seed');
      updateProgress(++step, total);
      await playVoicePath('audio/moon_bus/lucid_seed.wav', portal.gains.seed, token);

      fadeOutSoundscape(token, total);
      return;
    }

    // Standard 36-clip portals (3 departures, 30 drifts -> deal 18, 3 lucid seeds)
    const depChoice = randomBetween(1, 3);
    const depKey = `departure_${depChoice}`;
    if (setAtmo && portal.atmo?.dep != null) setAtmo(portal.atmo.dep, token);
    setEyelidPhase('departure', token);
    updatePhaseStatus(`Phase 1 · Boarding ${portal.title}`);
    updateProgress(++step, total);

    const playedDep = await playVoicePath(
      `${portal.folder}/${depKey}.wav`,
      portal.gains.dep,
      token,
      depKey,
      cueMap,
      portal.lpHz
    );
    if (!playedDep && depChoice !== 1 && isPlaying && token === sessionToken) {
      await playVoicePath(`${portal.folder}/departure_1.wav`, portal.gains.dep, token, 'departure_1', cueMap, portal.lpHz);
    }

    const allDrifts = Array.from({ length: 30 }, (_, i) => `drift_${String(i + 1).padStart(2, '0')}`);
    const tonightDrifts = shuffle(allDrifts).slice(0, 18);

    for (let i = 0; i < tonightDrifts.length; i++) {
      if (!isPlaying || token !== sessionToken) return;
      const range = i < 8 ? portal.gaps.early : portal.gaps.late;
      const gap = randomBetween(range[0], range[1]);
      updatePhaseStatus(`Phase 2 · ${portal.phaseLabel} (${i + 1}/${tonightDrifts.length}) · ${portal.pauseNote}`);
      if (!(await waitSeconds(gap, token))) return;

      if (i === 0) {
        if (setAtmo && portal.atmo?.early != null) setAtmo(portal.atmo.early, token);
        setEyelidPhase('early', token);
      }
      if (i === 8) {
        if (setAtmo && portal.atmo?.late != null) setAtmo(portal.atmo.late, token);
        setEyelidPhase('late', token);
        if (portal.key === 'sailboat') sailboatLatePhase = true;
        if (portal.key === 'desert_caravan') desertLatePhase = true;
        if (portal.key === 'airship') airshipLatePhase = true;
        if (portal.key === 'lighthouse_watch') lighthouseLatePhase = true;
        if (portal.key === 'attic_library') atticLatePhase = true;
        if (portal.key === 'lantern') lanternLatePhase = true;
      }

      const clipKey = tonightDrifts[i];
      updatePhaseStatus(`Phase 2 · ${portal.phaseLabel} (${i + 1}/${tonightDrifts.length})`);
      updateProgress(++step, total);
      await playVoicePath(`${portal.folder}/${clipKey}.wav`, portal.gains.drift, token, clipKey, cueMap, portal.lpHz);
    }

    if (!isPlaying || token !== sessionToken) return;
    if (setAtmo && portal.atmo?.lucid != null) setAtmo(portal.atmo.lucid, token);
    setEyelidPhase('lucid', token);
    updatePhaseStatus('Phase 3 · Deepening Hypnagogia');
    if (!(await waitSeconds(randomBetween(portal.gaps.seed[0], portal.gaps.seed[1]), token))) return;

    const seedChoice = randomBetween(1, 3);
    updatePhaseStatus('Phase 3 · Planting Lucid Seed');
    updateProgress(++step, total);
    await playVoicePath(`${portal.folder}/lucid_seed_${seedChoice}.wav`, portal.gains.seed, token, null, null, portal.lpHz);

    fadeOutSoundscape(token, total);
  }

  function fadeOutSoundscape(token, total = 20) {
    if (!isPlaying || token !== sessionToken || !audioCtx || !masterGain) return;
    updatePhaseStatus('Phase 4 · 8-Minute Fade to Silence');
    updateProgress(total, total);
    const fadeSeconds = 480;
    const now = audioCtx.currentTime;
    masterGain.gain.cancelScheduledValues(now);
    masterGain.gain.setValueAtTime(masterGain.gain.value, now);
    masterGain.gain.linearRampToValueAtTime(0.0001, now + fadeSeconds);
    fadeOutTimeoutId = setTimeout(() => {
      if (isPlaying && token === sessionToken) stopSession('Session complete — Goodnight');
    }, fadeSeconds * 1000);
  }

  // --------------------------------------------------------------------------
  // 9. Standalone Quiet Mind Runner (Body Unwind / Cognitive Shuffler)
  // --------------------------------------------------------------------------

  function startQuietMindBed(bedKey) {
    masterGain = audioCtx.createGain();
    masterGain.gain.setValueAtTime(0.01, audioCtx.currentTime);
    masterGain.gain.linearRampToValueAtTime(bedKey === 'none' ? 0.0001 : 0.24, audioCtx.currentTime + 3);
    masterGain.connect(bedMidFilter);

    if (bedKey === 'brown') {
      const src = audioCtx.createBufferSource(); src.buffer = sharedBrownBuffer; src.loop = true;
      const f = audioCtx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 340;
      const g = audioCtx.createGain(); g.gain.value = 0.55;
      src.connect(f); f.connect(g); g.connect(masterGain); src.start();
    } else if (bedKey === 'rain') {
      const src = audioCtx.createBufferSource(); src.buffer = sharedNoiseBuffer; src.loop = true;
      const f = audioCtx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 1150;
      const g = audioCtx.createGain(); g.gain.value = 0.42;
      src.connect(f); f.connect(g); g.connect(masterGain); src.start();
    } else if (bedKey === 'bay') {
      const src = audioCtx.createBufferSource(); src.buffer = sharedNoiseBuffer; src.loop = true;
      const f = audioCtx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 320;
      const g = audioCtx.createGain(); g.gain.value = 0.48;
      const lfo = audioCtx.createOscillator(); const lg = audioCtx.createGain();
      lfo.type = 'sine'; lfo.frequency.value = 0.08; lg.gain.value = 0.06;
      lfo.connect(lg); lg.connect(g.gain); lfo.start();
      src.connect(f); f.connect(g); g.connect(masterGain); src.start();
    }
  }

  async function startQuietMindSession(kind) {
    stopMixerPreview();
    if (isPlaying) stopSession('Switching ritual');

    isPlaying = true;
    isPaused = false;
    activeSessionKind = 'quiet_mind';
    activePortal = null;
    const token = ++sessionToken;

    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') {
      try { await audioCtx.resume(); } catch {}
    }
    initAudioBuses();

    const bedKey = prefs.standaloneBed || 'rain';
    startQuietMindBed(bedKey);

    const isUnwind = kind === 'unwind';
    const title = isUnwind ? 'Body Unwind' : 'Mind Shuffle';
    activeSceneType = bedKey === 'rain' ? 'attic' : bedKey === 'bay' ? 'sailboat' : 'nebula';
    activeSceneRgb = isUnwind ? [217, 170, 108] : [138, 180, 201];

    openNightModal(title, isUnwind ? 'Progressive muscular release' : 'Cognitive shuffler');
    startSessionClock(token);
    updateMediaSession(title, 'Quiet Mind Ritual');

    if (!(await waitSeconds(2, token))) return;

    if (isUnwind) {
      const total = 11;
      for (let i = 1; i <= 10; i++) {
        if (!isPlaying || token !== sessionToken) return;
        const stepNum = String(i).padStart(2, '0');
        updatePhaseStatus(`Body Unwind · Step ${i} of 10`);
        updateProgress(i, total);
        await playVoicePath(`audio/preflight/body_unwind/step_${stepNum}.wav`, 0.84, token);
        if (!isPlaying || token !== sessionToken) return;
        await waitSeconds(randomBetween(7, 10), token);
      }
    } else {
      const pool = Array.from({ length: 40 }, (_, i) => String(i + 1).padStart(2, '0'));
      const tonightObjects = shuffle(pool).slice(0, 25);
      const total = 26;
      for (let i = 0; i < tonightObjects.length; i++) {
        if (!isPlaying || token !== sessionToken) return;
        updatePhaseStatus(`Mind Shuffle · Cue ${i + 1} of 25`);
        updateProgress(i + 1, total);
        await playVoicePath(`audio/preflight/mind_shuffle/obj_${tonightObjects[i]}.wav`, 0.80, token);
        if (!isPlaying || token !== sessionToken) return;
        await waitSeconds(randomBetween(6, 10), token);
      }
    }

    if (!isPlaying || token !== sessionToken) return;
    setEyelidPhase('lucid', token);
    updatePhaseStatus('Ritual complete · Gentle fade to silence');
    updateProgress(1, 1);
    const now = audioCtx.currentTime;
    masterGain.gain.cancelScheduledValues(now);
    masterGain.gain.setValueAtTime(masterGain.gain.value, now);
    masterGain.gain.linearRampToValueAtTime(0.0001, now + 45);
    fadeOutTimeoutId = setTimeout(() => {
      if (isPlaying && token === sessionToken) stopSession('Quiet Mind complete — Goodnight');
    }, 45000);
  }

  // --------------------------------------------------------------------------
  // 10. Standalone Sound Mixer (8 Blendable Sleep-Safe Procedural Layers)
  // --------------------------------------------------------------------------

  const MIXER_CHANNELS = [
    { id: 'rain', label: 'Skylight Rain', hint: 'Diffused glass patter' },
    { id: 'water', label: 'Bay Water Lap', hint: '320 Hz gentle tidal swell' },
    { id: 'surf', label: 'Distant Surf', hint: 'Slow cliff-base roll-in' },
    { id: 'rails', label: 'Sleeper Rails', hint: 'Soft low rail rhythm' },
    { id: 'cabin', label: 'Warm Cabin Hum', hint: '56 Hz resonance & drift' },
    { id: 'wind', label: 'Desert Night Wind', hint: 'Dry brown-noise horizon sweep' },
    { id: 'hearth', label: 'Hearth Embers', hint: 'Low-passed 600 Hz warmth' },
    { id: 'night', label: 'Night Canal & Frogs', hint: 'Distant nocturnal air' }
  ];

  const MIXER_PRESETS = {
    rainy_sleeper: { label: 'Rainy Sleeper', values: { rain: 65, water: 0, surf: 0, rails: 45, cabin: 50, wind: 0, hearth: 0, night: 15 } },
    stormy_attic: { label: 'Stormy Attic', values: { rain: 75, water: 0, surf: 0, rails: 0, cabin: 35, wind: 25, hearth: 55, night: 0 } },
    quiet_cove: { label: 'Quiet Cove', values: { rain: 0, water: 65, surf: 40, rails: 0, cabin: 25, wind: 20, hearth: 0, night: 25 } },
    deep_space: { label: 'Deep Space Drift', values: { rain: 0, water: 0, surf: 0, rails: 0, cabin: 70, wind: 55, hearth: 0, night: 0 } }
  };

  function buildMixerGraph(ctx, destNode, valuesObj, isRunningFn, timerStore) {
    const pink = createPinkNoiseBuffer(ctx, 18);
    const brown = createBrownNoiseBuffer(ctx, 18);
    const gains = {};

    // 1. Skylight Rain
    {
      const src = ctx.createBufferSource(); src.buffer = pink; src.loop = true;
      const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 1280;
      const lfo = ctx.createOscillator(); const lg = ctx.createGain();
      lfo.type = 'sine'; lfo.frequency.value = 0.06; lg.gain.value = 110;
      lfo.connect(lg); lg.connect(f.frequency); lfo.start();
      const g = ctx.createGain(); g.gain.value = (valuesObj.rain / 100) * 0.28;
      src.connect(f); f.connect(g); g.connect(destNode); src.start();
      gains.rain = { node: g, max: 0.28 };
    }

    // 2. Bay Water Lap
    {
      const src = ctx.createBufferSource(); src.buffer = pink; src.loop = true;
      const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 320;
      const g = ctx.createGain(); g.gain.value = (valuesObj.water / 100) * 0.34;
      src.connect(f); f.connect(g); g.connect(destNode); src.start();
      gains.water = { node: g, max: 0.34 };
    }

    // 3. Distant Surf (slow swelling brown noise)
    {
      const g = ctx.createGain(); g.gain.value = (valuesObj.surf / 100) * 0.30;
      g.connect(destNode);
      gains.surf = { node: g, max: 0.30 };
      const tickSurf = () => {
        if (!isRunningFn()) return;
        const t = setTimeout(() => {
          if (!isRunningFn()) return;
          if (!isPaused && valuesObj.surf > 0) {
            const now = ctx.currentTime;
            const src = ctx.createBufferSource(); src.buffer = brown;
            const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 1.0;
            f.frequency.setValueAtTime(90, now);
            f.frequency.linearRampToValueAtTime(230, now + 4.5);
            f.frequency.linearRampToValueAtTime(80, now + 13);
            const eg = ctx.createGain();
            eg.gain.setValueAtTime(0.001, now);
            eg.gain.linearRampToValueAtTime(0.65, now + 4.5);
            eg.gain.exponentialRampToValueAtTime(0.001, now + 13);
            src.connect(f); f.connect(eg); eg.connect(g);
            src.start(now); src.stop(now + 13.2);
          }
          tickSurf();
        }, 12500);
        timerStore.push(t);
      };
      // Trigger an initial wave immediately if active
      if (valuesObj.surf > 0) {
        const now = ctx.currentTime;
        const src = ctx.createBufferSource(); src.buffer = brown;
        const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 1.0;
        f.frequency.setValueAtTime(90, now); f.frequency.linearRampToValueAtTime(230, now + 4.5); f.frequency.linearRampToValueAtTime(80, now + 13);
        const eg = ctx.createGain();
        eg.gain.setValueAtTime(0.001, now); eg.gain.linearRampToValueAtTime(0.65, now + 4.5); eg.gain.exponentialRampToValueAtTime(0.001, now + 13);
        src.connect(f); f.connect(eg); eg.connect(g); src.start(now); src.stop(now + 13.2);
      }
      tickSurf();
    }

    // 4. Sleeper Rails
    {
      const g = ctx.createGain(); g.gain.value = (valuesObj.rails / 100) * 0.25;
      g.connect(destNode);
      gains.rails = { node: g, max: 0.25 };
      const tickRail = () => {
        if (!isRunningFn()) return;
        const t = setTimeout(() => {
          if (!isRunningFn()) return;
          if (!isPaused && valuesObj.rails > 0) {
            const now = ctx.currentTime;
            const base = randomBetween(62, 74);
            [0, 0.24].forEach((off, idx) => {
              const o = ctx.createOscillator(); const eg = ctx.createGain();
              o.type = 'triangle';
              o.frequency.setValueAtTime(base - idx * 4, now + off);
              o.frequency.exponentialRampToValueAtTime(34, now + off + 0.085);
              eg.gain.setValueAtTime(0.001, now + off);
              eg.gain.linearRampToValueAtTime(0.45, now + off + 0.08);
              eg.gain.exponentialRampToValueAtTime(0.001, now + off + 0.11);
              o.connect(eg); eg.connect(g); o.start(now + off); o.stop(now + off + 0.13);
            });
          }
          tickRail();
        }, randomBetween(2600, 3400));
        timerStore.push(t);
      };
      tickRail();
    }

    // 5. Warm Cabin Hum
    {
      const g = ctx.createGain(); g.gain.value = (valuesObj.cabin / 100) * 0.18;
      const o1 = ctx.createOscillator(); o1.type = 'sine'; o1.frequency.value = 56;
      const o2 = ctx.createOscillator(); o2.type = 'sine'; o2.frequency.value = 112;
      const o2g = ctx.createGain(); o2g.gain.value = 0.25;
      o1.connect(g); o2.connect(o2g); o2g.connect(g); g.connect(destNode);
      o1.start(); o2.start();
      gains.cabin = { node: g, max: 0.18 };
    }

    // 6. Desert Night Wind
    {
      const src = ctx.createBufferSource(); src.buffer = brown; src.loop = true;
      const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 240; f.Q.value = 1.0;
      const lfo = ctx.createOscillator(); const lg = ctx.createGain();
      lfo.type = 'sine'; lfo.frequency.value = 0.055; lg.gain.value = 55;
      lfo.connect(lg); lg.connect(f.frequency); lfo.start();
      const g = ctx.createGain(); g.gain.value = (valuesObj.wind / 100) * 0.30;
      src.connect(f); f.connect(g); g.connect(destNode); src.start();
      gains.wind = { node: g, max: 0.30 };
    }

    // 7. Hearth Embers
    {
      const src = ctx.createBufferSource(); src.buffer = brown; src.loop = true;
      const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 520;
      const g = ctx.createGain(); g.gain.value = (valuesObj.hearth / 100) * 0.24;
      src.connect(f); f.connect(g); g.connect(destNode); src.start();
      gains.hearth = { node: g, max: 0.24 };
      const tickEmber = () => {
        if (!isRunningFn()) return;
        const t = setTimeout(() => {
          if (!isRunningFn()) return;
          if (!isPaused && valuesObj.hearth > 0) {
            const now = ctx.currentTime;
            const es = ctx.createBufferSource(); es.buffer = pink;
            const ef = ctx.createBiquadFilter(); ef.type = 'lowpass'; ef.frequency.value = 600;
            const eg = ctx.createGain();
            eg.gain.setValueAtTime(0.001, now);
            eg.gain.linearRampToValueAtTime(0.32, now + 0.5);
            eg.gain.exponentialRampToValueAtTime(0.001, now + 2.0);
            es.connect(ef); ef.connect(eg); eg.connect(g); es.start(now); es.stop(now + 2.1);
          }
          tickEmber();
        }, randomBetween(10000, 22000));
        timerStore.push(t);
      };
      tickEmber();
    }

    // 8. Night Canal & Frogs
    {
      const g = ctx.createGain(); g.gain.value = (valuesObj.night / 100) * 0.16;
      g.connect(destNode);
      gains.night = { node: g, max: 0.16 };
      const tickFrog = () => {
        if (!isRunningFn()) return;
        const t = setTimeout(() => {
          if (!isRunningFn()) return;
          if (!isPaused && valuesObj.night > 0) {
            const now = ctx.currentTime;
            [0, 0.36].forEach((off) => {
              const o = ctx.createOscillator(); const eg = ctx.createGain();
              o.type = 'triangle'; o.frequency.setValueAtTime(175 + Math.random() * 20, now + off);
              eg.gain.setValueAtTime(0.001, now + off);
              eg.gain.linearRampToValueAtTime(0.28, now + off + 0.08);
              eg.gain.exponentialRampToValueAtTime(0.001, now + off + 0.28);
              o.connect(eg); eg.connect(g); o.start(now + off); o.stop(now + off + 0.3);
            });
          }
          tickFrog();
        }, randomBetween(14000, 28000));
        timerStore.push(t);
      };
      tickFrog();
    }

    return gains;
  }

  function ensureMixerPreview() {
    if (mixerActive && mixerCtx) {
      if (mixerCtx.state === 'suspended') mixerCtx.resume().catch(() => {});
      return;
    }
    if (isPlaying) stopSession('Switched to Sound Mixer');
    mixerCtx = new (window.AudioContext || window.webkitAudioContext)();
    mixerMaster = mixerCtx.createGain();
    mixerMaster.gain.setValueAtTime(0.001, mixerCtx.currentTime);
    mixerMaster.gain.linearRampToValueAtTime(1.0, mixerCtx.currentTime + 1.2);
    const lp = mixerCtx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 1600;
    mixerMaster.connect(lp);
    lp.connect(mixerCtx.destination);
    mixerActive = true;
    mixerNodes = buildMixerGraph(mixerCtx, mixerMaster, prefs.mixer, () => mixerActive && !!mixerCtx, mixerTimers);
    updateMixerPreviewButton();
  }

  function stopMixerPreview() {
    mixerActive = false;
    mixerTimers.forEach(clearTimeout);
    mixerTimers = [];
    mixerNodes = {};
    if (mixerCtx) {
      try { mixerCtx.close(); } catch {}
      mixerCtx = null;
      mixerMaster = null;
    }
    updateMixerPreviewButton();
  }

  function syncMixerNodeLevels() {
    if (!mixerActive || !mixerCtx) return;
    const now = mixerCtx.currentTime;
    Object.entries(mixerNodes).forEach(([id, entry]) => {
      const target = Math.max(0.0001, (prefs.mixer[id] / 100) * entry.max);
      entry.node.gain.cancelScheduledValues(now);
      entry.node.gain.setValueAtTime(entry.node.gain.value, now);
      entry.node.gain.linearRampToValueAtTime(target, now + 0.18);
    });
  }

  function updateMixerPreviewButton() {
    const btn = document.getElementById('mixer-preview-btn');
    if (!btn) return;
    btn.textContent = mixerActive ? 'Stop Preview' : 'Preview Mix';
    btn.classList.toggle('active', mixerActive);
  }

  async function startMixerSleepSession() {
    const hasAny = Object.values(prefs.mixer).some((v) => v > 0);
    if (!hasAny) {
      applyMixerPreset('rainy_sleeper', false);
    }
    stopMixerPreview();
    if (isPlaying) stopSession('Switching to custom mix');

    isPlaying = true;
    isPaused = false;
    activeSessionKind = 'mixer';
    activePortal = null;
    const token = ++sessionToken;

    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') {
      try { await audioCtx.resume(); } catch {}
    }
    initAudioBuses();

    masterGain = audioCtx.createGain();
    masterGain.gain.setValueAtTime(0.01, audioCtx.currentTime);
    masterGain.gain.linearRampToValueAtTime(0.95, audioCtx.currentTime + 3);
    masterGain.connect(bedMidFilter);

    buildMixerGraph(audioCtx, masterGain, prefs.mixer, () => isPlaying && token === sessionToken && !!audioCtx, sfxTimeouts);

    // Pick a fitting ambient canvas scene based on loudest channel
    const loudest = Object.entries(prefs.mixer).sort((a, b) => b[1] - a[1])[0]?.[0] || 'rain';
    const sceneLookup = {
      rain: 'attic', water: 'sailboat', surf: 'lighthouse', rails: 'snowpiercer',
      cabin: 'moon', wind: 'desert', hearth: 'attic', night: 'lantern'
    };
    activeSceneType = sceneLookup[loudest] || 'nebula';
    activeSceneRgb = [217, 170, 108];

    // If user left timer on 'full', give custom soundscape a generous 45m sleep timer or continuous option
    openNightModal('Custom Soundscape', 'Continuous nocturnal blend');
    updatePhaseStatus('Custom Soundscape · Live Mix');
    updateProgress(0, 100);
    startSessionClock(token);
    updateMediaSession('Custom Soundscape', 'Dream Portals Mixer');
  }

  // --------------------------------------------------------------------------
  // 11. Sleep Timer, Session Clock, Pause/Resume, Skip & Stop
  // --------------------------------------------------------------------------

  function configureSleepTimerFromPref() {
    if (prefs.timer === 'full') {
      sleepRemainingSec = null;
      sleepTotalSec = null;
    } else {
      const mins = Number(prefs.timer);
      if (Number.isFinite(mins) && mins > 0) {
        sleepTotalSec = mins * 60;
        sleepRemainingSec = mins * 60;
      } else {
        sleepRemainingSec = null;
        sleepTotalSec = null;
      }
    }
    sleepFading = false;
    renderSessionClock();
  }

  function startSessionClock(token) {
    clearInterval(sessionClockInterval);
    elapsedSec = 0;
    configureSleepTimerFromPref();

    sessionClockInterval = setInterval(() => {
      if (!isPlaying || token !== sessionToken) {
        clearInterval(sessionClockInterval);
        return;
      }
      if (isPaused) return;
      elapsedSec++;

      if (sleepRemainingSec !== null) {
        sleepRemainingSec = Math.max(0, sleepRemainingSec - 1);
        if (activeSessionKind === 'mixer' && sleepTotalSec) {
          updateProgress(sleepTotalSec - sleepRemainingSec, sleepTotalSec);
        }
        // Smooth 60-second sleep timer fade-out
        if (!sleepFading && sleepRemainingSec <= 60 && sleepRemainingSec > 0 && audioCtx) {
          sleepFading = true;
          const fadeDur = sleepRemainingSec;
          const now = audioCtx.currentTime;
          updatePhaseStatus('Sleep Timer · Fading to Silence');
          if (bedUserGain) {
            bedUserGain.gain.cancelScheduledValues(now);
            bedUserGain.gain.setValueAtTime(bedUserGain.gain.value, now);
            bedUserGain.gain.linearRampToValueAtTime(0.0001, now + fadeDur);
          }
          if (voiceBusGain) {
            voiceBusGain.gain.cancelScheduledValues(now);
            voiceBusGain.gain.setValueAtTime(voiceBusGain.gain.value, now);
            voiceBusGain.gain.linearRampToValueAtTime(0.0001, now + Math.min(fadeDur, 20));
          }
        }
        if (sleepRemainingSec <= 0) {
          stopSession('Sleep timer complete — Goodnight');
          return;
        }
      }
      renderSessionClock();
    }, 1000);
  }

  function renderSessionClock() {
    const el = document.getElementById('session-clock');
    if (!el) return;
    if (sleepRemainingSec !== null) {
      el.textContent = `-${formatTime(sleepRemainingSec)}`;
    } else {
      el.textContent = formatTime(elapsedSec);
    }
  }

  async function togglePause() {
    if (!isPlaying || !audioCtx) return;
    isPaused = !isPaused;
    if (isPaused) {
      try { await audioCtx.suspend(); } catch {}
      releaseWakeLock();
    } else {
      try { await audioCtx.resume(); } catch {}
      if (prefs.mode === 'immersive') requestWakeLock();
    }
    const btn = document.getElementById('pause-btn');
    if (btn) btn.textContent = isPaused ? 'Resume' : 'Pause';
    if ('mediaSession' in navigator) {
      navigator.mediaSession.playbackState = isPaused ? 'paused' : 'playing';
    }
    scheduleHide();
  }

  function skipCurrentStep() {
    if (!isPlaying) return;
    if (skipWaitResolver) {
      skipWaitResolver();
    } else if (currentVoiceSource && audioCtx) {
      try {
        if (currentVoiceGainNode) {
          const now = audioCtx.currentTime;
          currentVoiceGainNode.gain.cancelScheduledValues(now);
          currentVoiceGainNode.gain.setValueAtTime(currentVoiceGainNode.gain.value, now);
          currentVoiceGainNode.gain.linearRampToValueAtTime(0.0001, now + 0.12);
        }
        const src = currentVoiceSource;
        setTimeout(() => { try { src.stop(); } catch {} }, 130);
      } catch {}
    }
    scheduleHide();
  }

  function stopSession(message = 'Session paused') {
    clearTimeout(revealTimer);
    clearInterval(sessionClockInterval);
    clearTimeout(fadeOutTimeoutId);
    stopCanvasLoop();
    stopBreathingGuide();
    releaseWakeLock();

    const night = document.getElementById('night');
    if (night && night.open) night.close();

    isPlaying = false;
    isPaused = false;
    activeSessionKind = null;
    activePortal = null;
    sessionToken++;

    if (skipWaitResolver) {
      const fn = skipWaitResolver;
      skipWaitResolver = null;
      fn();
    }

    document.querySelectorAll('.portal-card.playing').forEach((c) => c.classList.remove('playing'));
    const stageEl = document.getElementById('stage-readout');
    if (stageEl) stageEl.textContent = message;

    const pauseBtn = document.getElementById('pause-btn');
    if (pauseBtn) pauseBtn.textContent = 'Pause';

    if (currentVoiceSource) {
      try { currentVoiceSource.stop(); } catch {}
      currentVoiceSource = null;
      currentVoiceGainNode = null;
    }

    clearTimeout(clackTimeoutId);
    clearTimeout(moonPingTimeoutId); moonPingEnabled = true; moonAirGainNode = null;
    clearTimeout(insectTimeoutId);
    clearTimeout(leafTimeoutId);
    clearTimeout(frogTimeoutId);
    clearTimeout(sailboatCreakTimeoutId);
    sailboatWaterGainNode = null; sailboatWindGainNode = null; sailboatCabinGainNode = null;
    clearTimeout(desertBillowTimeoutId); desertBreezeGainNode = null; desertEarthGainNode = null;
    clearTimeout(airshipCreakTimeoutId); airshipPropGainNode = null; airshipMistGainNode = null; airshipWarmGainNode = null;
    clearTimeout(lighthouseSurfTimeoutId); clearTimeout(lighthouseGearTimeoutId); lighthouseFogGainNode = null;
    clearTimeout(atticHearthTimeoutId); atticRainGainNode = null; atticTimberGainNode = null; atticResGainNode = null;
    clearTimeout(snowRailTimeoutId); snowWindGainNode = null; snowRadiatorGainNode = null; snowCabinGainNode = null;
    clearTimeout(lanternOarTimeoutId); clearTimeout(lanternCricketTimeoutId); clearTimeout(lanternFrogTimeoutId);
    lanternWaterGainNode = null; lanternHullGainNode = null;
    nebulaWashGainNode = null; nebulaThrumGainNode = null; nebulaVentGainNode = null;
    clearTimeout(thermalSteamTimeoutId); thermalWaterGainNode = null; thermalSnowGainNode = null; thermalCabinGainNode = null;
    clearTimeout(deepSurgeTimeoutId); clearTimeout(deepCanyonTimeoutId); deepCabinGainNode = null; deepSiltGainNode = null;
    clearTimeout(libraryFloorTimeoutId); clearTimeout(libraryHearthTimeoutId); libraryHumGainNode = null; libraryRainGainNode = null; libraryRainFilterNode = null;
    clearTimeout(greenMistTimeoutId); clearTimeout(greenBreezeTimeoutId); greenHumGainNode = null; greenRillGainNode = null; greenLeafGainNode = null;
    rainGainNode = null; rainFilterNode = null; insectMasterGain = null;
    atmosphereLevel = 1.0;
    bedMidFilter = null; bedFilter = null; bedUserGain = null; voiceBusGain = null; masterGain = null;

    sfxTimeouts.forEach(clearTimeout);
    sfxTimeouts = [];

    if (audioCtx) {
      try { audioCtx.close(); } catch {}
      audioCtx = null;
    }

    if ('mediaSession' in navigator) {
      navigator.mediaSession.playbackState = 'none';
    }
  }

  async function startPortal(portalKey) {
    stopMixerPreview();
    if (isPlaying) {
      const wasSame = activePortal === portalKey;
      stopSession('Journey ended');
      if (wasSame) return;
    }

    const portal = PORTAL_MAP[portalKey];
    if (!portal) return;

    prefs.lastPortal = portalKey;
    savePrefs();
    renderContinueBanner();

    isPlaying = true;
    isPaused = false;
    activeSessionKind = 'portal';
    activePortal = portalKey;
    activeSceneType = portal.scene;
    activeSceneRgb = portal.rgb;

    const currentToken = ++sessionToken;
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') {
      try { await audioCtx.resume(); } catch {}
    }
    initAudioBuses();

    const card = document.querySelector(`.portal-card[data-portal="${portalKey}"]`);
    if (card) card.classList.add('playing');

    const startSoundscape = SOUNDSCAPE_STARTERS[portalKey];
    if (startSoundscape) startSoundscape(currentToken);

    openNightModal(portal.title, portal.subtitle);
    startSessionClock(currentToken);
    updateMediaSession(portal.title, 'Dream Portals');

    runPortalSequence(portal, currentToken);
  }

  // --------------------------------------------------------------------------
  // 12. Wake Lock & Media Session API
  // --------------------------------------------------------------------------

  async function requestWakeLock() {
    if (!('wakeLock' in navigator) || wakeLockSentinel) return;
    try {
      wakeLockSentinel = await navigator.wakeLock.request('screen');
      wakeLockSentinel.addEventListener('release', () => { wakeLockSentinel = null; });
    } catch {}
  }

  function releaseWakeLock() {
    if (wakeLockSentinel) {
      try { wakeLockSentinel.release(); } catch {}
      wakeLockSentinel = null;
    }
  }

  function updateMediaSession(title, artist) {
    if (!('mediaSession' in navigator)) return;
    try {
      navigator.mediaSession.metadata = new MediaMetadata({ title, artist, album: 'Dream Portals' });
      navigator.mediaSession.playbackState = 'playing';
      navigator.mediaSession.setActionHandler('play', () => { if (isPaused) togglePause(); });
      navigator.mediaSession.setActionHandler('pause', () => { if (!isPaused) togglePause(); });
      navigator.mediaSession.setActionHandler('stop', () => stopSession('Journey ended'));
    } catch {}
  }

  // --------------------------------------------------------------------------
  // 13. Bespoke Portal Nocturnal Canvas (Immersive Mode) & 4-7-8 Breathing
  // --------------------------------------------------------------------------

  let canvasRaf = null;
  let canvasParticles = [];
  let canvasStartTime = 0;

  function initCanvasParticles(sceneType, w, h) {
    canvasParticles = [];
    const count = sceneType === 'rainforest' || sceneType === 'attic' || sceneType === 'library' ? 52
      : sceneType === 'snowpiercer' ? 58
      : sceneType === 'lantern' ? 14
      : sceneType === 'airship' || sceneType === 'thermal' || sceneType === 'greenhouse' ? 18
      : 48;

    for (let i = 0; i < count; i++) {
      canvasParticles.push({
        x: Math.random() * w,
        y: Math.random() * h,
        r: Math.random() * 2 + 0.6,
        vx: (Math.random() - 0.5) * 0.25,
        vy: Math.random() * 0.55 + 0.15,
        phase: Math.random() * Math.PI * 2,
        alpha: Math.random() * 0.45 + 0.15
      });
    }
  }

  function drawSceneFrame(ts) {
    const canvas = document.getElementById('scene-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth;
    const h = window.innerHeight;

    if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      initCanvasParticles(activeSceneType, w, h);
    }

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const t = (ts - canvasStartTime) / 1000;
    const [r, g, b] = activeSceneRgb;

    // Deep obsidian base
    ctx.fillStyle = '#030306';
    ctx.fillRect(0, 0, w, h);

    // Gentle ambient horizon glow
    const grad = ctx.createRadialGradient(w * 0.58, h * 0.34, 10, w * 0.58, h * 0.34, Math.max(w, h) * 0.62);
    grad.addColorStop(0, `rgba(${r}, ${g}, ${b}, 0.22)`);
    grad.addColorStop(0.55, `rgba(${Math.round(r * 0.4)}, ${Math.round(g * 0.4)}, ${Math.round(b * 0.45)}, 0.08)`);
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    const moving = prefs.motion && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const dt = moving ? 1 : 0;

    if (activeSceneType === 'lighthouse') {
      // Slow 14-second warm light beam sweep across dark fog
      const sweep = Math.sin(t * ((Math.PI * 2) / 14));
      const bx = w * (0.5 + sweep * 0.42);
      const beam = ctx.createRadialGradient(bx, h * 0.36, 12, bx, h * 0.36, w * 0.48);
      beam.addColorStop(0, `rgba(${r}, ${g}, ${b}, 0.22)`);
      beam.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = beam;
      ctx.fillRect(0, 0, w, h);
    }

    if (activeSceneType === 'rainforest' || activeSceneType === 'attic' || activeSceneType === 'library') {
      // Soft diagonal warm rain streaks
      ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, 0.16)`;
      ctx.lineWidth = 1;
      for (const p of canvasParticles) {
        if (dt) {
          p.y += p.vy * 2.2;
          p.x -= 0.25;
          if (p.y > h + 20) { p.y = -20; p.x = Math.random() * (w + 60); }
        }
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x - 4, p.y + 18 + p.r * 5);
        ctx.stroke();
      }
      if (activeSceneType === 'attic' || activeSceneType === 'library') {
        // Warm hearth ember glow along bottom edge
        const emberPulse = 0.11 + Math.sin(t * 0.5) * 0.03;
        const eg = ctx.createRadialGradient(w * 0.32, h * 0.92, 10, w * 0.32, h * 0.92, h * 0.48);
        eg.addColorStop(0, `rgba(218, 138, 72, ${emberPulse})`);
        eg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = eg;
        ctx.fillRect(0, 0, w, h);
      }
      if (activeSceneType === 'library') {
        // Slowly passing warm brass floor-beam horizon bars
        for (let i = 0; i < 4; i++) {
          const fy = ((h - ((t * 14 + i * (h / 4)) % (h + 80))) + h) % (h + 80) - 40;
          ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, 0.065)`;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(w * 0.16, fy);
          ctx.lineTo(w * 0.84, fy);
          ctx.stroke();
        }
      }
    } else if (activeSceneType === 'sailboat' || activeSceneType === 'lantern') {
      // Moonlit water shimmer / drifting paper lanterns
      const horizonY = h * 0.62;
      for (let i = 0; i < 10; i++) {
        const y = horizonY + i * ((h - horizonY) / 10);
        const wave = Math.sin(t * 0.45 + i * 0.8) * 18;
        ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${0.09 - i * 0.005})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(w * 0.18 + wave, y);
        ctx.lineTo(w * 0.82 + wave, y);
        ctx.stroke();
      }
      if (activeSceneType === 'lantern') {
        for (const p of canvasParticles) {
          if (dt) {
            p.x += 0.12 + p.r * 0.05;
            p.y += Math.sin(t * 0.4 + p.phase) * 0.08;
            if (p.x > w + 40) p.x = -40;
          }
          const ly = h * 0.45 + (p.y / h) * (h * 0.35);
          const lg = ctx.createRadialGradient(p.x, ly, 1, p.x, ly, 16 + p.r * 6);
          lg.addColorStop(0, `rgba(235, 168, 92, ${p.alpha * 0.55})`);
          lg.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = lg;
          ctx.beginPath();
          ctx.arc(p.x, ly, 16 + p.r * 6, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    } else if (activeSceneType === 'thermal') {
      // Warm mineral pool glow + rising soft steam plumes
      const poolGlow = ctx.createRadialGradient(w * 0.5, h * 0.88, 12, w * 0.5, h * 0.88, Math.max(w, h) * 0.52);
      poolGlow.addColorStop(0, `rgba(${r}, ${g}, ${b}, 0.16)`);
      poolGlow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = poolGlow;
      ctx.fillRect(0, 0, w, h);
      for (const p of canvasParticles) {
        if (dt) {
          p.y -= 0.18 + p.vy * 0.12;
          p.x += Math.sin(t * 0.35 + p.phase) * 0.18;
          if (p.y < -120) { p.y = h + 80; p.x = Math.random() * w; }
        }
        const sg = ctx.createRadialGradient(p.x, p.y, 8, p.x, p.y, 70 + p.r * 35);
        sg.addColorStop(0, `rgba(${r}, ${g}, ${b}, 0.045)`);
        sg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = sg;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 70 + p.r * 35, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (activeSceneType === 'deep_sea') {
      // Abyssal slow current lines + drifting bioluminescent silt motes
      for (let i = 0; i < 6; i++) {
        const y = h * 0.22 + i * (h * 0.12);
        const drift = Math.sin(t * 0.25 + i * 1.1) * 26;
        ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, 0.055)`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, y + drift * 0.3);
        ctx.quadraticCurveTo(w * 0.5, y - drift, w, y + drift * 0.3);
        ctx.stroke();
      }
      for (const p of canvasParticles) {
        if (dt) {
          p.y -= 0.1 + p.vy * 0.08;
          p.x += Math.sin(t * 0.3 + p.phase) * 0.16;
          if (p.y < -10) { p.y = h + 10; p.x = Math.random() * w; }
        }
        const glow = 0.45 + Math.sin(t * 0.5 + p.phase) * 0.45;
        ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${p.alpha * glow * 0.65})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * 0.9, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (activeSceneType === 'snowpiercer') {
      // Gentle nocturnal snowfall
      for (const p of canvasParticles) {
        if (dt) {
          p.y += p.vy * 0.85;
          p.x -= 0.45 + Math.sin(t * 0.5 + p.phase) * 0.2;
          if (p.y > h + 10) { p.y = -10; p.x = Math.random() * w; }
          if (p.x < -10) p.x = w + 10;
        }
        ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${p.alpha * 0.55})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * 0.9, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (activeSceneType === 'airship' || activeSceneType === 'greenhouse') {
      // Slow luminous cloud mist wisps (plus faint dome arc ribs for Orbital Glasshouse)
      if (activeSceneType === 'greenhouse') {
        ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, 0.08)`;
        ctx.lineWidth = 1;
        const radius = Math.max(w, h) * 0.62;
        ctx.beginPath();
        ctx.arc(w * 0.5, h * 0.92, radius, Math.PI * 1.12, Math.PI * 1.88);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(w * 0.5, h * 0.92, radius * 0.78, Math.PI * 1.12, Math.PI * 1.88);
        ctx.stroke();
      }
      for (const p of canvasParticles) {
        if (dt) {
          p.x += 0.14 + p.r * 0.04;
          if (p.x > w + 180) p.x = -180;
        }
        const cg = ctx.createRadialGradient(p.x, p.y, 10, p.x, p.y, 90 + p.r * 45);
        cg.addColorStop(0, `rgba(${r}, ${g}, ${b}, 0.055)`);
        cg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = cg;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 90 + p.r * 45, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      // Moon, Desert, Nebula — quiet breathing starfield
      for (const p of canvasParticles) {
        if (dt) {
          p.x += p.vx * 0.2;
          p.y -= p.vy * 0.12;
          if (p.y < -8) p.y = h + 8;
          if (p.x < -8) p.x = w + 8;
          if (p.x > w + 8) p.x = -8;
        }
        const twinkle = 0.65 + Math.sin(t * 0.6 + p.phase) * 0.35;
        ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${p.alpha * twinkle * 0.7})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * 0.8, 0, Math.PI * 2);
        ctx.fill();
      }
      if (activeSceneType === 'desert') {
        // Soft desert dune horizon silhouette
        ctx.fillStyle = 'rgba(10, 8, 7, 0.75)';
        ctx.beginPath();
        ctx.moveTo(0, h);
        ctx.lineTo(0, h * 0.78);
        ctx.quadraticCurveTo(w * 0.3, h * 0.70, w * 0.56, h * 0.79);
        ctx.quadraticCurveTo(w * 0.8, h * 0.85, w, h * 0.75);
        ctx.lineTo(w, h);
        ctx.closePath();
        ctx.fill();
      }
    }
  }

  function startCanvasLoop() {
    stopCanvasLoop();
    const night = document.getElementById('night');
    if (!night || !night.open || prefs.mode !== 'immersive') return;
    canvasStartTime = performance.now();
    initCanvasParticles(activeSceneType, window.innerWidth, window.innerHeight);

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!prefs.motion || reduced) {
      drawSceneFrame(canvasStartTime);
      return;
    }

    function loop(ts) {
      if (!night.open || prefs.mode !== 'immersive' || !prefs.motion) return;
      drawSceneFrame(ts);
      canvasRaf = requestAnimationFrame(loop);
    }
    canvasRaf = requestAnimationFrame(loop);
  }

  function stopCanvasLoop() {
    if (canvasRaf) {
      cancelAnimationFrame(canvasRaf);
      canvasRaf = null;
    }
  }

  // 4-7-8 Breathing Halo Loop (4s inhale · 7s hold · 8s exhale = 19s cycle)
  let breathRaf = null;
  let breathOrigin = 0;

  function startBreathingGuide() {
    stopBreathingGuide();
    const night = document.getElementById('night');
    const ring = document.getElementById('breath-ring');
    const label = document.getElementById('breath-label');
    if (!night || !night.open || !prefs.breathing || prefs.mode !== 'immersive') return;

    breathOrigin = performance.now();
    function tick(ts) {
      if (!night.open || !prefs.breathing || prefs.mode !== 'immersive') return;
      const sec = ((ts - breathOrigin) / 1000) % 19;
      let scale = 0.72;
      let phase = 'inhale';
      if (sec < 4) {
        const p = sec / 4;
        const eased = 0.5 - Math.cos(p * Math.PI) / 2;
        scale = 0.72 + eased * 0.42;
        phase = 'inhale';
      } else if (sec < 11) {
        scale = 1.14;
        phase = 'hold';
      } else {
        const p = (sec - 11) / 8;
        const eased = 0.5 - Math.cos(p * Math.PI) / 2;
        scale = 1.14 - eased * 0.42;
        phase = 'exhale';
      }
      if (ring) ring.style.transform = `scale(${scale.toFixed(3)})`;
      if (label && label.textContent !== phase) label.textContent = phase;
      breathRaf = requestAnimationFrame(tick);
    }
    breathRaf = requestAnimationFrame(tick);
  }

  function stopBreathingGuide() {
    if (breathRaf) {
      cancelAnimationFrame(breathRaf);
      breathRaf = null;
    }
  }

  // --------------------------------------------------------------------------
  // 14. UI Rendering, Night Veil & Event Wiring
  // --------------------------------------------------------------------------

  let currentFilter = 'all';
  let revealTimer = null;

  function renderPortalGrid() {
    const grid = document.getElementById('portal-grid');
    const empty = document.getElementById('portal-empty');
    if (!grid) return;

    grid.innerHTML = '';
    let visibleCount = 0;

    PORTALS.forEach((portal) => {
      const isFav = prefs.favorites.includes(portal.key);
      const matches = currentFilter === 'all'
        || (currentFilter === 'saved' && isFav)
        || portal.categories.includes(currentFilter);

      if (!matches) return;
      visibleCount++;

      const card = document.createElement('div');
      card.className = 'portal-card';
      card.id = `card-${portal.key}`;
      card.dataset.portal = portal.key;
      card.setAttribute('role', 'button');
      card.setAttribute('tabindex', '0');
      card.style.setProperty('--portal-tint', `var(${portal.tintVar})`);
      if (activePortal === portal.key && isPlaying) card.classList.add('playing');

      card.innerHTML = `
        <div class="portal-emblem" aria-hidden="true">${ICONS[portal.key] || ''}</div>
        <div class="portal-body">
          <div class="portal-title-row">
            <h2>${portal.title}</h2>
          </div>
          <span class="portal-subtitle">${portal.subtitle}</span>
          <div class="portal-meta">
            <span>${portal.duration}</span>
            <span class="portal-meta-sep">·</span>
            <span>${portal.tag}</span>
          </div>
        </div>
        <div class="portal-actions">
          <button type="button" class="fav-btn ${isFav ? 'saved' : ''}" aria-label="${isFav ? 'Remove from saved' : 'Save destination'}" title="${isFav ? 'Saved' : 'Save'}">
            <svg viewBox="0 0 24 24" fill="${isFav ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
              <path d="M12 3.5l2.6 5.3 5.9.8-4.3 4.2 1 5.9-5.2-2.8-5.2 2.8 1-5.9-4.3-4.2 5.9-.8L12 3.5z"/>
            </svg>
          </button>
          <span class="status-dot" aria-hidden="true"></span>
        </div>
      `;

      const favBtn = card.querySelector('.fav-btn');
      favBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleFavorite(portal.key);
      });

      card.addEventListener('click', () => startPortal(portal.key));
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          startPortal(portal.key);
        }
      });

      grid.appendChild(card);
    });

    if (empty) empty.hidden = visibleCount > 0;
    updateSavedCount();
  }

  function toggleFavorite(portalKey) {
    const idx = prefs.favorites.indexOf(portalKey);
    if (idx >= 0) prefs.favorites.splice(idx, 1);
    else prefs.favorites.push(portalKey);
    savePrefs();
    renderPortalGrid();
  }

  function updateSavedCount() {
    const el = document.getElementById('saved-count');
    if (el) el.textContent = prefs.favorites.length > 0 ? String(prefs.favorites.length) : '';
  }

  function renderContinueBanner() {
    const banner = document.getElementById('continue-banner');
    const titleEl = document.getElementById('continue-title');
    if (!banner || !titleEl) return;
    const portal = prefs.lastPortal ? PORTAL_MAP[prefs.lastPortal] : null;
    if (!portal) {
      banner.hidden = true;
      return;
    }
    banner.hidden = false;
    titleEl.textContent = portal.title;
  }

  function renderMixerChannels() {
    const grid = document.getElementById('mixer-grid');
    if (!grid) return;
    grid.innerHTML = '';

    MIXER_CHANNELS.forEach((ch) => {
      const val = prefs.mixer[ch.id] ?? 0;
      const card = document.createElement('div');
      card.className = `mixer-channel ${val > 0 ? 'lit' : ''}`;
      card.id = `mixer-ch-${ch.id}`;
      card.innerHTML = `
        <div class="mixer-channel-head">
          <div class="mixer-channel-title">
            <strong>${ch.label}</strong>
            <span>${ch.hint}</span>
          </div>
          <span class="mixer-pct" id="mixer-pct-${ch.id}">${val}%</span>
        </div>
        <input type="range" id="mixer-range-${ch.id}" min="0" max="100" value="${val}" aria-label="${ch.label} level">
      `;

      const input = card.querySelector('input');
      input.addEventListener('input', () => {
        const nextVal = Number(input.value);
        prefs.mixer[ch.id] = nextVal;
        card.classList.toggle('lit', nextVal > 0);
        const pctEl = document.getElementById(`mixer-pct-${ch.id}`);
        if (pctEl) pctEl.textContent = `${nextVal}%`;
        document.querySelectorAll('[data-preset], #load-saved-mix-btn').forEach((b) => b.classList.remove('active'));
        savePrefs();
        if (nextVal > 0 && !mixerActive) {
          ensureMixerPreview();
        } else {
          syncMixerNodeLevels();
        }
      });

      grid.appendChild(card);
    });
  }

  function applyMixerPreset(presetKey, autoPlay = true) {
    const values = presetKey === 'saved'
      ? prefs.savedMix
      : presetKey === 'clear'
        ? { rain: 0, water: 0, surf: 0, rails: 0, cabin: 0, wind: 0, hearth: 0, night: 0 }
        : MIXER_PRESETS[presetKey]?.values;

    if (!values) return;
    prefs.mixer = { ...values };
    savePrefs();
    renderMixerChannels();
    document.querySelectorAll('[data-preset]').forEach((b) => {
      b.classList.toggle('active', b.dataset.preset === presetKey && presetKey !== 'clear');
    });
    const loadSavedBtn = document.getElementById('load-saved-mix-btn');
    if (loadSavedBtn) loadSavedBtn.classList.toggle('active', presetKey === 'saved');

    if (presetKey === 'clear') {
      stopMixerPreview();
    } else if (autoPlay) {
      ensureMixerPreview();
      syncMixerNodeLevels();
    }
  }

  function applyDisplayUI() {
    const night = document.getElementById('night');
    const modeSel = document.getElementById('displayMode');
    const sessionModeSel = document.getElementById('sessionMode');
    const brightnessInput = document.getElementById('brightness');
    const brightnessVal = document.getElementById('brightness-val');
    const motionCheck = document.getElementById('motion');
    const breathCheck = document.getElementById('breathing');
    const visualOptions = document.getElementById('visualOptions');

    if (modeSel) modeSel.value = prefs.mode;
    if (sessionModeSel) sessionModeSel.value = prefs.mode;
    if (brightnessInput) brightnessInput.value = prefs.brightness;
    if (brightnessVal) brightnessVal.textContent = `${prefs.brightness}%`;
    if (motionCheck) motionCheck.checked = prefs.motion;
    if (breathCheck) breathCheck.checked = prefs.breathing;

    if (night) {
      night.dataset.mode = prefs.mode;
      night.classList.toggle('moving', prefs.motion);
      night.classList.toggle('breathing', prefs.breathing);
      night.style.setProperty('--brightness', prefs.brightness / 100);
    }
    if (visualOptions) {
      visualOptions.hidden = prefs.mode === 'sleep';
    }

    if (night && night.open) {
      if (prefs.mode === 'immersive') {
        startCanvasLoop();
        if (prefs.breathing) startBreathingGuide(); else stopBreathingGuide();
        if (!isPaused) requestWakeLock();
      } else {
        stopCanvasLoop();
        stopBreathingGuide();
        releaseWakeLock();
      }
    }
    savePrefs();
  }

  function hideControls() {
    const controls = document.getElementById('controls');
    const night = document.getElementById('night');
    const veil = document.getElementById('veil');
    if (controls) controls.hidden = true;
    if (night) night.classList.add('controls-hidden');
    if (veil) veil.focus();
  }

  function showControls() {
    const controls = document.getElementById('controls');
    const night = document.getElementById('night');
    if (controls) controls.hidden = false;
    if (night) night.classList.remove('controls-hidden');
    scheduleHide();
  }

  function scheduleHide() {
    clearTimeout(revealTimer);
    revealTimer = setTimeout(hideControls, 6500);
  }

  function openNightModal(title, initialSub) {
    const night = document.getElementById('night');
    const dest = document.getElementById('destination');
    const phase = document.getElementById('session-phase');
    const skipBtn = document.getElementById('skip-btn');
    const voiceField = document.getElementById('voice-balance-field');

    if (dest) dest.textContent = title;
    if (phase) phase.textContent = initialSub;
    if (skipBtn) skipBtn.hidden = activeSessionKind === 'mixer';
    if (voiceField) voiceField.hidden = activeSessionKind === 'mixer';

    if (night && !night.open) {
      night.showModal();
    }
    applyDisplayUI();
    showControls();
    clearTimeout(revealTimer);
    revealTimer = setTimeout(hideControls, 4000);
  }

  function switchTab(tabName) {
    document.querySelectorAll('.mode-tab').forEach((btn) => {
      const active = btn.dataset.tab === tabName;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', String(active));
    });
    document.querySelectorAll('.view-panel').forEach((panel) => {
      panel.hidden = panel.id !== `view-${tabName}`;
    });
    if (tabName !== 'mixer' && mixerActive) {
      stopMixerPreview();
    }
  }

  // --------------------------------------------------------------------------
  // 15. Bootstrap on DOMContentLoaded
  // --------------------------------------------------------------------------

  document.addEventListener('DOMContentLoaded', () => {
    // Wire Mode Tabs
    document.querySelectorAll('.mode-tab').forEach((btn) => {
      btn.addEventListener('click', () => switchTab(btn.dataset.tab));
    });

    // Wire Pre-Flight Toggles (persisted!)
    const pillUnwind = document.getElementById('pill-unwind');
    const pillShuffle = document.getElementById('pill-shuffle');
    if (pillUnwind) {
      pillUnwind.classList.toggle('active', prefs.unwind);
      pillUnwind.setAttribute('aria-pressed', String(prefs.unwind));
      pillUnwind.addEventListener('click', () => {
        prefs.unwind = !prefs.unwind;
        pillUnwind.classList.toggle('active', prefs.unwind);
        pillUnwind.setAttribute('aria-pressed', String(prefs.unwind));
        savePrefs();
      });
    }
    if (pillShuffle) {
      pillShuffle.classList.toggle('active', prefs.shuffle);
      pillShuffle.setAttribute('aria-pressed', String(prefs.shuffle));
      pillShuffle.addEventListener('click', () => {
        prefs.shuffle = !prefs.shuffle;
        pillShuffle.classList.toggle('active', prefs.shuffle);
        pillShuffle.setAttribute('aria-pressed', String(prefs.shuffle));
        savePrefs();
      });
    }

    // Surprise Me button
    const surpriseBtn = document.getElementById('surprise-btn');
    if (surpriseBtn) {
      surpriseBtn.addEventListener('click', () => {
        const pool = PORTALS.filter((p) => p.key !== prefs.lastPortal);
        const pick = pool[Math.floor(Math.random() * pool.length)] || PORTALS[0];
        startPortal(pick.key);
      });
    }

    // Continue Last Ritual button
    const continueBtn = document.getElementById('continue-btn');
    if (continueBtn) {
      continueBtn.addEventListener('click', () => {
        if (prefs.lastPortal && PORTAL_MAP[prefs.lastPortal]) {
          startPortal(prefs.lastPortal);
        }
      });
    }

    // Filter pills
    document.querySelectorAll('.filter-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        currentFilter = btn.dataset.filter;
        document.querySelectorAll('.filter-btn').forEach((b) => b.classList.toggle('active', b === btn));
        renderPortalGrid();
      });
    });

    // Display & Timer selectors (home + session modal synced)
    const displayMode = document.getElementById('displayMode');
    const sessionMode = document.getElementById('sessionMode');
    const sleepTimerHome = document.getElementById('sleepTimerHome');
    const sleepTimerSession = document.getElementById('sleepTimerSession');
    const brightness = document.getElementById('brightness');
    const motion = document.getElementById('motion');
    const breathing = document.getElementById('breathing');

    if (displayMode) {
      displayMode.addEventListener('change', () => {
        prefs.mode = displayMode.value;
        applyDisplayUI();
      });
    }
    if (sessionMode) {
      sessionMode.addEventListener('change', () => {
        prefs.mode = sessionMode.value;
        applyDisplayUI();
        scheduleHide();
      });
    }

    function syncTimers(val) {
      prefs.timer = val;
      if (sleepTimerHome) sleepTimerHome.value = val;
      if (sleepTimerSession) sleepTimerSession.value = val;
      savePrefs();
      if (isPlaying) configureSleepTimerFromPref();
    }

    if (sleepTimerHome) {
      sleepTimerHome.value = prefs.timer;
      sleepTimerHome.addEventListener('change', () => syncTimers(sleepTimerHome.value));
    }
    if (sleepTimerSession) {
      sleepTimerSession.value = prefs.timer;
      sleepTimerSession.addEventListener('change', () => {
        syncTimers(sleepTimerSession.value);
        scheduleHide();
      });
    }

    if (brightness) {
      brightness.addEventListener('input', () => {
        prefs.brightness = Number(brightness.value);
        applyDisplayUI();
        scheduleHide();
      });
    }
    if (motion) {
      motion.addEventListener('change', () => {
        prefs.motion = motion.checked;
        applyDisplayUI();
        scheduleHide();
      });
    }
    if (breathing) {
      breathing.addEventListener('change', () => {
        prefs.breathing = breathing.checked;
        applyDisplayUI();
        scheduleHide();
      });
    }

    // Voice & Soundscape Balance Sliders
    const voiceSlider = document.getElementById('voice-vol');
    const voiceValEl = document.getElementById('voice-vol-val');
    const bedSlider = document.getElementById('bed-vol');
    const bedValEl = document.getElementById('bed-vol-val');

    if (voiceSlider) {
      voiceSlider.value = prefs.voiceVol;
      if (voiceValEl) voiceValEl.textContent = prefs.voiceVol === 0 ? 'Muted' : `${prefs.voiceVol}%`;
      voiceSlider.addEventListener('input', () => {
        prefs.voiceVol = Number(voiceSlider.value);
        if (voiceValEl) voiceValEl.textContent = prefs.voiceVol === 0 ? 'Muted' : `${prefs.voiceVol}%`;
        applyLiveBalances();
        savePrefs();
        scheduleHide();
      });
    }
    if (bedSlider) {
      bedSlider.value = prefs.bedVol;
      if (bedValEl) bedValEl.textContent = `${prefs.bedVol}%`;
      bedSlider.addEventListener('input', () => {
        prefs.bedVol = Number(bedSlider.value);
        if (bedValEl) bedValEl.textContent = `${prefs.bedVol}%`;
        applyLiveBalances();
        savePrefs();
        scheduleHide();
      });
    }

    // Session Veil controls
    const veil = document.getElementById('veil');
    const controls = document.getElementById('controls');
    const night = document.getElementById('night');

    if (veil) veil.addEventListener('click', () => {
      if (controls && controls.hidden) showControls();
      else hideControls();
    });
    if (controls) {
      controls.addEventListener('pointerdown', scheduleHide);
      controls.addEventListener('keydown', scheduleHide);
      controls.addEventListener('input', scheduleHide);
    }
    if (night) {
      night.addEventListener('cancel', (e) => {
        e.preventDefault();
        if (controls && controls.hidden) showControls();
        else hideControls();
      });
      night.addEventListener('keydown', (e) => {
        if (e.key === ' ' && e.target === veil) {
          e.preventDefault();
          togglePause();
        }
      });
    }

    document.getElementById('pause-btn')?.addEventListener('click', togglePause);
    document.getElementById('skip-btn')?.addEventListener('click', skipCurrentStep);
    document.getElementById('hide')?.addEventListener('click', hideControls);
    document.getElementById('end')?.addEventListener('click', () => stopSession('Journey ended'));

    // Quiet Mind Standalone Controls
    const standaloneBed = document.getElementById('standaloneBed');
    if (standaloneBed) {
      standaloneBed.value = prefs.standaloneBed;
      standaloneBed.addEventListener('change', () => {
        prefs.standaloneBed = standaloneBed.value;
        savePrefs();
      });
    }
    document.getElementById('start-unwind-btn')?.addEventListener('click', () => startQuietMindSession('unwind'));
    document.getElementById('start-shuffle-btn')?.addEventListener('click', () => startQuietMindSession('shuffle'));

    // Sound Mixer Controls
    document.querySelectorAll('[data-preset]').forEach((btn) => {
      btn.addEventListener('click', () => applyMixerPreset(btn.dataset.preset));
    });
    const loadSavedBtn = document.getElementById('load-saved-mix-btn');
    if (loadSavedBtn) {
      loadSavedBtn.hidden = !prefs.savedMix;
      loadSavedBtn.addEventListener('click', () => applyMixerPreset('saved'));
    }
    document.getElementById('save-mix-btn')?.addEventListener('click', (e) => {
      prefs.savedMix = { ...prefs.mixer };
      savePrefs();
      if (loadSavedBtn) loadSavedBtn.hidden = false;
      const btn = e.currentTarget;
      const orig = btn.textContent;
      btn.textContent = 'Mix Saved';
      setTimeout(() => { btn.textContent = orig; }, 1600);
    });
    document.getElementById('mixer-preview-btn')?.addEventListener('click', () => {
      if (mixerActive) stopMixerPreview();
      else ensureMixerPreview();
    });
    document.getElementById('mixer-sleep-btn')?.addEventListener('click', startMixerSleepSession);

    // Resize redraw for static immersive frame
    window.addEventListener('resize', () => {
      if (night && night.open && prefs.mode === 'immersive' && !prefs.motion) {
        drawSceneFrame(performance.now());
      }
    });

    // Initial render
    applyDisplayUI();
    renderContinueBanner();
    renderPortalGrid();
    renderMixerChannels();
  });
})();
