# Dream Portals

An OLED-first nocturnal sleep web app — one-tap guided drift journeys, a standalone **Quiet Mind** cognitive shuffler & body unwind ritual, and a live procedural **Sound Mixer**, all synthesized client-side with Web Audio and fading gently to silence.

Live: [https://loganxaaryan-a11y.github.io/dream-portals/](https://loganxaaryan-a11y.github.io/dream-portals/)

## What's Inside

### 14 Guided Dream Portals
Each destination combines a bespoke procedural Web Audio soundscape (brown/pink noise, progressive eyelid low-pass filtering, voice sidechain ducking, 80ms+ gentle attack floor) with randomized voice segments so no two nights sound identical:

1. **Bus to the Moon** — Low cabin hum · Quiet starlight drift
2. **Train to the Rainforest** — Warm rain on roof · Organic rail rhythm
3. **Sailboat on a Quiet Bay** — Water lap · Hull creak · Night wind
4. **Desert Star-Dune Pavilion** — Dry sand breeze · Warm canvas · Night stars
5. **Cloud Airship** — Soft propeller beat · Cloud mist · Warm air
6. **Cliffside Lighthouse Watch-Room** — Distant surf · Stone tower · Slow light sweep
7. **Attic Rain-Loft Library** — Skylight rain · Hearth embers · Old books
8. **Snowpiercer Observatory** — Heavy rails · Blizzard hush · Radiator warmth
9. **Lantern Canal** — Oar dip · Canal lap · Night air
10. **Deep-Space Nebula Cruiser** — Beatless dust wash · Warm cabin air · Starlight
11. **High-Altitude Thermal Springs** — Warm mineral water · Cedar warmth · Snow hush
12. **Deep Sea Observatory** — Tidal surge · Silt hush · Deep hull hum
13. **Midnight Library Elevator** — Cable hum · Rain on glass · Hearth embers
14. **Orbital Glasshouse Conservatory** — Dome hum · Soft misting · Stone rill

### Rituals & Controls
- **Pre-Flight Add-Ons:** `+ 3m Body Unwind` (10 progressive release cues) and `+ 5m Mind Shuffle` (25 randomized cognitive-shuffling cues from a 40-clip pool), remembered across sessions.
- **Quiet Mind (Standalone):** Run Body Unwind or Mind Shuffle on its own with an optional gentle background soundscape.
- **Sound Mixer (Standalone):** Blend 8 procedural nocturnal layers (Skylight Rain, Bay Water Lap, Distant Surf, Sleeper Rails, Warm Cabin Hum, Desert Night Wind, Hearth Embers, Night Canal & Frogs) with curated presets and custom saved mixes.
- **OLED Night Session Veil:**
  - **Sleep Mode:** Pure `#000000` black screen once controls dim.
  - **Immersive Mode:** Low-luminance, portal-specific nocturnal HTML5 Canvas scenes with brightness control, optional gentle motion, and an optional **4-7-8 breathing halo**.
  - **Live Bedside Controls:** Pause/Resume, Next/Skip, independent **Voice** and **Soundscape** balance sliders, Sleep Timer (Full journey, 15m, 30m, 45m, 60m) with smooth fade-out, Wake Lock, and lock-screen Media Session controls.

## Files

- `index.html` — App shell and semantic structure
- `styles.css` — Nocturnal OLED-first CSS design system
- `app.js` — Web Audio soundscapes, journey sequencer, Quiet Mind, Sound Mixer, and Immersive Canvas renderer
- `audio/` — Pre-generated Kokoro voice clips for all portals and pre-flight rituals
- `generate_*.py` — Voice generation scripts

## Run Locally

Serve the repository folder over HTTP (needed so `fetch()` can load `.wav` voice clips):

```bash
python3 -m http.server 8080
```

Then open `http://localhost:8080`.
