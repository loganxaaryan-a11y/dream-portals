# Dream Portals for iPhone

The native app is an iPhone build for iOS 17 and later. All thirteen guided worlds and twenty library sessions play from the app bundle. Seven original loopable backgrounds can be mixed with narration. The browser version has separate procedural soundscapes and the optional sleep log.

<img alt="Tonight on the iPhone simulator, showing Night Windows, Midnight Tokyo, Norwegian Cabin and the Sounds only switch" src="docs/iphone.jpg" width="320">

[Simulator run and playback checks](https://github.com/loganxaaryan-a11y/dream-portals/actions/runs/49065595037) · [Open the iPhone screenshot](docs/iphone.jpg)

The unsigned build passed the simulator check. It loaded all 33 covers and opening recordings, checked all 60 Night Windows tracks, and played all three new journeys with and without narration. It confirmed that the stereo details paused and resumed with the story. The simulator also passed the existing checks for Bus to the Moon, saved mixes, seeking through a recording, stopping on a timer and blocking a locked session without an entitlement.

[Listen to the one-minute Night Windows sampler](https://loganxaaryan-a11y.github.io/dream-portals/docs/night-windows-preview.mp3). Tokyo opens the mix, the cabin follows at 0:24 and the hotel at 0:46. All three use the Moon Bus narrator, Kokoro af_nicole at 0.78 speed. The room sounds and effects are synthesized in `tools/worlds/rooms.py`.

Physical device playback, purchase testing and commercial rights checks remain open.

## First run

1. Check out the full repository, including the audio directory. Open `ios/DreamPortals.xcodeproj` in Xcode. Select an iPhone simulator and run DreamPortals. There are no external Swift packages.
2. Start Bus to the Moon, change the sound mix and save it. Return to Tonight and replay it. Try the Library with no background, then change to Rain and seek through the story.
3. For a physical device, choose your developer team in Signing & Capabilities and confirm a unique bundle identifier. The proposed identifier is `com.saucestudio.dreamportals`. Test hardware volume, headphones disconnecting, interruptions, offline launch, screen lock, sleep timer and background playback.
4. Before archiving, check the download size and every voice licence. All files under audio are included through an Xcode folder reference. Do not add unlicensed masters or private source material to this public repository.

## Subscription test

Seven worlds and eight library sessions stay free. Plus gives access to the remaining six worlds and twelve sessions. The local simulation uses the Canadian storefront, a monthly price of 3.99 and a one-month introductory trial. The website gives a separate browser-local 30-day preview with no billing.

- For local StoreKit testing, add `ios/DreamPortals.storekit` as a file reference with no target membership if it is absent from the project navigator. In Edit Scheme, select Run, Options, then choose this file under StoreKit Configuration. The product ID is `com.saucestudio.dreamportals.plus.monthly`.
- Check an eligible trial, an ineligible renewal, cancellation before checkout, a pending purchase, an expired subscription, refund, restore and loss of connectivity. Verify localized price, trial language and renewal terms on the sheet. A user who cannot load the product should still be able to play free sessions.
- Disable the local configuration before testing the real product in Apple's sandbox. Register the app and subscription group, set the actual price and participating storefronts, and create the one-month introductory offer in App Store Connect. If the identifier changes, update both the Swift constant and the test file. Configure agreements, tax and banking under the Apple account holder.
- Never treat a web preview as a receipt. StoreKit checks verified current entitlements. The web catalogue and existing MP3s are public. Put any future exclusive episodes in a separate licensed distribution channel. For new web-only paid recordings, verify purchases on a server and use authenticated delivery.

## Voice production

The existing audio remains the reference take. Natural, Soft and Clear on web are playback filters. The production helper creates a separate audition and does not replace a clip.

1. Run `python3 tools/narration.py` to count phrases and pauses in the Bus to the Moon opening. The default run makes no requests. A plain text script can also be passed with `--source`.
2. With a commercially cleared voice, an appropriate paid plan, FFmpeg and a local environment containing ELEVENLABS_API_KEY and ELEVENLABS_VOICE_ID, use `python3 tools/narration.py --render ../moon-audition.mp3`. This sends the selected script to ElevenLabs and spends credits. Keep output, credentials and rights records outside the public checkout.
3. Compare matched-volume takes on a speaker and headphones in a quiet room. Check consonants, breaths, pause lengths, transitions, artificial phrasing and distracting changes of tone. Audition a whole episode before committing to the voice. Re-time any sound cues affected by replacement clips.
4. The target master is approximately −24 LUFS and at most −3 dBTP before encoding. Recheck the encoded audio. Save the rights, voice identity, script and master hash alongside production records. Confirm commercial redistribution terms for the existing recordings separately.
5. Rebuild the native list after catalogue changes with `node tools/catalog.mjs`. To reproduce the four original background recordings use `python3 tools/beds.py` with NumPy, SciPy and FFmpeg. Run `node tests/web.mjs` and `node tests/windows.mjs` after changing the web catalogue.

## App Store draft

**Name**  Dream Portals

**Subtitle**  Sleep stories & soundscapes

**Promotional text**  Hear a train cross rainy Tokyo, a birch log settle in a Norwegian cabin, or a whale sing outside your underwater hotel. Save your favourite mix for tomorrow night.

**Description**

Choose a place to spend the night. Ride above the clouds, listen to rain in an attic library, or hear a story about the stars.

Try a guided journey, browse short bedtime stories and longer Yoga Nidra sessions, or let the background play on its own. Turn the voice and ambience up or down separately. Save a mix to start again in one tap.

Every recording travels with you. Listen offline, use lock-screen controls, or dim the display while the timer fades the sound.

Seven worlds and eight library sessions are included free. A monthly Dream Portals+ subscription unlocks the full collection. Eligible new subscribers see any introductory offer and their local renewal price before subscribing. Manage or cancel in your Apple Account.

**Launch checks**

Confirm the final title and availability in App Store Connect. Deliver ongoing value through new licensed releases before charging a recurring fee. Prepare device screenshots, the support URL and privacy disclosures. Review age rating, export compliance, content rights and subscription metadata. Test the signed build in TestFlight before submitting the app and subscription for review. No live offer or approval is implied by this draft.

[Privacy and support](https://loganxaaryan-a11y.github.io/dream-portals/privacy.html) · [Apple standard terms](https://www.apple.com/legal/internet-services/itunes/dev/stdeula/) · [StoreKit testing](https://developer.apple.com/documentation/xcode/setting-up-storekit-testing-in-xcode) · [Introductory offers](https://developer.apple.com/help/app-store-connect/manage-subscriptions/set-up-introductory-offers-for-auto-renewable-subscriptions/) · [App Review Guidelines](https://developer.apple.com/app-store/review/guidelines/) · [ElevenLabs voice API](https://elevenlabs.io/docs/api-reference/text-to-speech/convert)
