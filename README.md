# Dream Portals

An OLED-black, one-tap sleep journey & Night Library web app. Choose a guided ambient portal or a calm, Kokoro-voiced bedtime listen — paired with procedural soundscapes, OLED-safe Immersive animations, and local Sleep Proof insights.

Live site: <https://loganxaaryan-a11y.github.io/dream-portals/>

## Modes

### 1. Dream Portals (10 Zero-Thought Sleep Journeys)
1. **Bus to the Moon** — Low cabin hum, subtle binaural drift, soft starlight air hiss
2. **Train to the Rainforest** — Warm rain on a glass sleeper roof, organic rail clack, distant frogs and canopy breeze
3. **Sailboat on a Quiet Bay** — Cedar hull resonance, gentle water lap, night cove wind
4. **Desert Star-Dune Pavilion** — Dry sand breeze, warm earth drone, soft canvas billow
5. **Cloud Airship** — Soft twin-propeller beat, cloud mist brush, warm brass air register
6. **Cliffside Lighthouse Watch-Room** — Asymmetric distant surf, sea-fog draft through stone, whisper-quiet lens gear
7. **Attic Rain-Loft Library** — Skylight rain patter, timber thrum, sparse hearth embers
8. **Snowpiercer Observatory** — Heavy rail cadence, muffled blizzard wind, radiator warmth
9. **Lantern Canal** — Gentle oar dips, canal water lap, soft night air
10. **Deep-Space Nebula Cruiser** — Beatless brown-noise dust wash, low hull thrum, warm cabin air

Optional pre-flights: `+ 3m Body Unwind` (10 steps) and `+ 5m Mind Shuffle` (25 randomized cognitive shuffle prompts).

### 2. Night Library (14 Kokoro-Voiced Bedtime Episodes + Mix & Match)
Calm, intellectually soothing bedtime listens spanning **Philosophy**, **History**, **Psychology**, **Cosmology**, **Nature & Earth**, and **Stories & Myth** — voiced with Kokoro-82M (`bm_george` & `70% af_nicole + 30% af_heart` blend) and pairable with **any of the 10 procedural soundscapes** (or voice only), complete with scrubbing, auto-resume, and 1-tap offline caching.

### 3. Sleep Proof Log & Smart Pick
100% local, private next-morning 1-tap check-in (*Fell asleep fast / Took a while / Still awake*) that tracks which portals work best for you and powers **Smart Pick for Tonight**.

## Key Features
- **Immersive Animations Mode (`js/visuals.js`):** 10 bespoke, ultra-dim OLED `<canvas>` scenes + optional **Breathing Pacer** (`4–6 Calm` / `4–7–8 Deep`), while **Sleep Mode** remains true `#000` black with zero animation drain.
- **Headphone vs. Nightstand Speaker Mix:** Speaker mode filters sub-bass (`115 Hz` high-pass), removes binaural beats to avoid mono phase beating, adds subtle mid-range vocal clarity, and applies a gentle ceiling compressor.
- **Bedside Controls:** Pause/Resume (freezes Web Audio + timers + episodes), separate Voice & Ambience sliders, Sleep Timer (`15`/`30`/`45`/`60 min` with gentle 20s fade), Media Session lock-screen controls, Screen Wake Lock in Immersive mode, and Favorites.
- **Offline PWA (`sw.js`, `manifest.webmanifest`):** Caches the app shell and played/saved MP3s for Airplane Mode.

## Project Layout
- `index.html` / `styles.css` — OLED-black shell, 3-tab UI, and bedside playback modal
- `js/portals.js` — Declarative configuration and per-portal SFX cue maps
- `js/library.js` — Night Library catalog and playback resume storage
- `js/audio-engine.js` — Web Audio API soundscapes, narration player, Headphone/Speaker mix, live Mix & Match, sleep timer
- `js/visuals.js` — Procedural OLED `<canvas>` scenes & Breathing Pacer
- `js/sleep-log.js` — Local Sleep Proof check-in, insights, Smart Pick, and favorites
- `js/app.js` — Main UI controller and Service Worker registration
- `sw.js` / `manifest.webmanifest` / `icon.svg` — Offline PWA support
- `audio/` — Compressed 24 kHz mono 64 kbps MP3 voice clips (`audio/<portal>/`, `audio/preflight/`, `audio/library/`)
- `generate_night_library.py` — Reusable Kokoro-82M generator for adding new Night Library episodes

## Local Preview & Adding Episodes
Serve statically with any HTTP server:
```bash
python3 -m http.server 8080
```
To render new or updated Night Library episodes with Kokoro-82M:
```bash
python3 generate_night_library.py
```
