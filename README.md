# Dream Portals

An OLED-black, one-tap sleep journey & Night Library web app. Choose a guided sleep journey or a calm bedtime listen, paired with quiet soundscapes, gentle night visuals, and a private sleep log.

Live site: <https://loganxaaryan-a11y.github.io/dream-portals/>

## Modes

### 1. Dream Portals (13 Sleep Journeys)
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
11. **Midnight Tokyo** — Rain on the window, passing trains and distant traffic
12. **Norwegian Cabin** — A birch fire, snow in the pines and a settling timber
13. **Underwater Hotel** — A whale and her calf, silver fish and slow currents

Optional pre-flights: `+ 3m Body Unwind` (10 steps) and `+ 5m Mind Shuffle` (25 randomized cognitive shuffle prompts).

### 2. Night Library (20 Guided Sessions & Bedtime Listens + Mix & Match)
Calm bedtime listens across **Philosophy**, **History**, **Psychology**, **Cosmology**, **Nature & Earth**, and **Stories & Myth**. Pair any listen with **any of the 13 soundscapes**, or listen to the voice alone. Includes scrubbing, gentle resume, and offline saving.

### 3. Sleep Log & Tonight’s Pick
A private, on-device morning check-in (*Fell asleep fast / Took a while / Still awake*) that remembers which journeys work best for you and suggests **Tonight’s Pick**.

## Key Features
- **Immersive Animations Mode (`js/visuals.js`):** 13 gentle, ultra-dim OLED night scenes + optional **Breathing Pacer** (`4–6 Calm` / `4–7–8 Deep`), while **Sleep Mode** remains true `#000` black with no animation.
- **Headphone vs. Nightstand Speaker Mix:** Speaker mode filters sub-bass (`115 Hz` high-pass), removes binaural beats to avoid mono phase beating, adds subtle mid-range vocal clarity, and applies a gentle ceiling compressor.
- **Bedside Controls:** Pause/Resume (freezes Web Audio + timers + episodes), separate Voice & Ambience sliders, Sleep Timer (`5`/`15`/`30`/`45`/`60 min` with gentle 20s fade), Media Session lock-screen controls, Screen Wake Lock in Immersive mode, and Favorites.
- **Offline PWA (`sw.js`, `manifest.webmanifest`):** Caches the app shell and explicitly saved library MP3s for Airplane Mode.

## Project Layout
- `index.html` / `night.css` / `styles.css` — OLED-black shell, 3-tab UI, and bedside playback modal
- `js/portals.js` — Declarative configuration and per-portal SFX cue maps
- `js/library.js` — Night Library catalog and playback resume storage
- `js/audio-engine.js` — Web Audio API soundscapes, narration player, Headphone/Speaker mix, live Mix & Match, sleep timer
- `js/visuals.js` — Procedural OLED `<canvas>` scenes & Breathing Pacer
- `js/sleep-log.js` — Local sleep check-in, history, Tonight’s Pick, and favorites
- `js/app.js` — Main UI controller and Service Worker registration
- `sw.js` / `manifest.webmanifest` / `icon.svg` — Offline PWA support
- `audio/` — Compressed 24 kHz mono 64 kbps MP3 voice clips (`audio/<portal>/`, `audio/preflight/`, `audio/library/`)

## Web preview

Tonight offers guided journeys or sounds alone. The automatic timer ends at the track boundary or runs for 30 minutes for standalone ambience. Save a bedside mix to replay it with your voice tone, levels, timer, display and background. The filters change the existing sound, not the speaker.

Seven worlds and eight sessions are free. The other sessions and offline saves have a 30-day, browser-local preview. There is no purchase, renewal or billing on the website. A public static host cannot protect the recordings or enforce paid access. Do not ship commercial masters to this public directory without distribution rights.

Run `node tests/web.mjs` with Node 22 or later from this directory. Bump the shell version in sw.js whenever changing the offline assets or app code. Preserve the audio cache for saved sessions.

## iPhone

Open `ios/DreamPortals.xcodeproj` in Xcode with the complete audio directory checked out. Read the [iPhone release guide](RELEASE.md) for local StoreKit testing, the proposed monthly plan, voice production and the App Store draft.

### Night Windows

[Listen to the one-minute stereo preview](https://loganxaaryan-a11y.github.io/dream-portals/docs/night-windows-preview.mp3)

- [Midnight Tokyo](https://loganxaaryan-a11y.github.io/dream-portals/?world=midnight_tokyo) opens the sampler with rain and a passing train.
- [Norwegian Cabin](https://loganxaaryan-a11y.github.io/dream-portals/?world=norwegian_cabin) starts at 0:24 with a birch log settling in the stove.
- [Underwater Hotel](https://loganxaaryan-a11y.github.io/dream-portals/?world=underwater_hotel) starts at 0:46 with a whale singing beyond the window.

Choose Tokyo, Cabin or Ocean at the top of Tonight. Each has a guided story and a stereo ambience mode. Pick Immersive in playback settings for the moving scene. The default display goes black. For a direct link use the world selector and copy the page address.

The scripts in `tools/worlds` are ordered by paragraph. The first paragraph plays as the arrival, followed by 14 scenes and a closing line. Cues accompany the opening, fifth scene and tenth scene. The 96-second stereo room loops independently and the soundscape volume controls all effects. In sounds-only mode, the time between details varies. Narration uses the same Kokoro voice and speed as Bus to the Moon, rendered once with no runtime voice service.

The audio workflow builds 60 MP3 files in a separate review branch. Check the audio before incorporating it into a release. Use `node tests/web.mjs`, `node tests/windows.mjs` and `node tools/catalog.mjs` from the repository root to check a full checkout and refresh the iPhone catalogue.
