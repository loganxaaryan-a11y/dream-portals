# Dream Portals

[Open Dream Portals](https://loganxaaryan-a11y.github.io/dream-portals/) to listen to guided meditations, bedtime stories and background sounds. Try a train ride through the rainforest, listen to rain over Tokyo or follow a Yoga Nidra practice.

## Listening options

- **Tonight** opens with a featured journey, shortcuts to the collection and your recently played sessions.
- **Journeys** brings together all 13 destinations. Choose a narrated story or listen to the sounds alone. Before a guided journey, you can add a three-minute body relaxation exercise or a five-minute word exercise.
- **Library** includes 20 sessions, from guided breathing and Savasana to stories about history, nature and space. Listen to the narration on its own or pair it with any of the 13 soundscapes.
- **My Sleep** keeps your favourites, saved mix and sleep log together. Rate how quickly you fell asleep. Your ratings stay on your device and help the app suggest a session for the next night.

Adjust the voice and background volume separately, choose headphones or a speaker, and save a favourite mix. The screen goes black by default. Choose Immersive for an animated scene and an optional breathing guide.

The automatic timer stops at the end of a recording or after 30 minutes of background sounds alone. You can also set a timer for 5, 15, 30, 45 or 60 minutes.

## Web preview

Seven journeys and eight library sessions are free. A 30-day preview in your browser includes the full collection and offline saving for library sessions. It ends automatically without a charge. The website does not take payments.

To listen offline, select **Save offline** in the library and wait for confirmation. Playing a journey online does not save every clip. See [Privacy and support](privacy.html) for details about browser storage.

## Night Windows

[Listen to the one-minute stereo preview](https://loganxaaryan-a11y.github.io/dream-portals/docs/night-windows-preview.mp3) or open a journey below.

| Start | Journey | Sounds |
| --- | --- | --- |
| 0:00 | [Midnight Tokyo](https://loganxaaryan-a11y.github.io/dream-portals/?world=midnight_tokyo) | Rain against glass and a passing train |
| 0:24 | [Norwegian Cabin](https://loganxaaryan-a11y.github.io/dream-portals/?world=norwegian_cabin) | A birch log settling in the stove |
| 0:46 | [Underwater Hotel](https://loganxaaryan-a11y.github.io/dream-portals/?world=underwater_hotel) | A whale singing outside the window |

## Development

- `index.html` / `night.css` / `styles.css`  •  page layout, tabs and playback controls
- `js/portals.js`  •  journey settings and sound effect cues
- `js/library.js`  •  Night Library catalog and playback resume storage
- `js/audio-engine.js`  •  Web Audio API soundscapes, narration player, audio mixing, sleep timer
- `js/visuals.js`  •  animated scenes and breathing guide
- `js/sleep-log.js`  •  Local sleep check-in, history, Tonight’s Pick, and favorites
- `js/app.js`  •  Main UI controller and Service Worker registration
- `sw.js` / `manifest.webmanifest` / `icon.svg`  •  Offline PWA support
- `audio/`  •  Compressed 24 kHz mono 64 kbps MP3 voice clips (`audio/<portal>/`, `audio/preflight/`, `audio/library/`)

### Testing and releases

Use Node.js 22 or later. From a full checkout, run `node tests/web.mjs` and `node tests/windows.mjs`. Run `node tools/catalog.mjs` to refresh the iPhone catalogue.

When changing app code or offline assets, increment the shell version in `sw.js`. Keep the audio cache intact so listeners retain saved sessions.

The public website cannot restrict access to audio files or enforce paid access. Publish only recordings cleared for public distribution.

### iPhone

Open `ios/DreamPortals.xcodeproj` in Xcode with the complete audio directory checked out. The [iPhone release guide](RELEASE.md) covers local StoreKit testing, the proposed monthly plan, voice production and the App Store draft.

### Night Windows audio

Each script in `tools/worlds` contains an opening, 14 scenes and a closing line. Sound effects play during the opening and scenes five and ten. A 96-second stereo loop runs independently. In sounds-only mode, the interval between effects varies.

The recordings use the same Kokoro voice and speed as Bus to the Moon. Playback requires no live voice service. The audio workflow produces 60 MP3 files on a separate branch for review before release.

