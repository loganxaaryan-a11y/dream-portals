#!/usr/bin/env python3
"""
Generate Kokoro-82M voiced Night Library episodes for Dream Portals.

Uses the Attic prosody recipe:
- 0.86x calm pace
- Custom voice blends (e.g. 70% af_nicole + 30% af_heart) and warm British lecture voice (bm_george)
- 150 ms cosine fade-in/out on every sentence
- -45 dBFS 400 Hz low-passed brown-noise room tone across pauses (never digital zero)
- Direct 64 kbps mono 24 kHz MP3 output via ffmpeg
"""

import json
import math
import os
import re
import subprocess
import sys
import tempfile
import numpy as np
import soundfile as sf
from scipy.signal import lfilter
from kokoro_onnx import Kokoro

SAMPLE_RATE = 24000
SPEED = 0.86
FADE_MS = 150
ROOM_TONE_RMS_DBFS = -45.0
PAUSE_SCALE = 0.90

BASE = os.path.dirname(os.path.abspath(__file__))
OUT_DIR = os.path.join(BASE, "audio", "library")
MODEL_DIR = os.environ.get("KOKORO_MODEL_DIR", "/tmp/kokoro-models")
MODEL_PATH = os.path.join(MODEL_DIR, "kokoro-v1.0.onnx")
VOICES_PATH = os.path.join(MODEL_DIR, "voices-v1.0.bin")

EPISODES = [
    {
        "id": "stoic_evening",
        "title": "Marcus Aurelius & the Quiet Mind",
        "category": "Philosophy",
        "voice": "bm_george",
        "lang": "en-gb",
        "speed": 0.85,
        "script": """
Settle into the dark for a moment, and let the day loosen its hold. [PAUSE: 2.2]
Nearly two thousand years ago, far from the marble forums of Rome, a tired man sat beside a small clay oil lamp inside a canvas tent. [PAUSE: 1.8]
Outside the tent flaps, the dark waters of the Danube moved slowly past winter reeds. [PAUSE: 1.8]
The man was Marcus Aurelius, Emperor of Rome, though nothing in the pages he opened that night was written for an empire. [PAUSE: 2.0]
He did not even give his notebook a title. [PAUSE: 1.6]
Later readers called it Meditations, yet in the original Greek it was simply addressed to himself. [PAUSE: 2.2]

When we think of ancient philosophy, we often imagine marble statues and public debates under a bright Mediterranean sun. [PAUSE: 1.8]
Yet the most enduring passages of Stoicism were written late at night, in quiet rooms, by someone trying to calm an overactive mind before sleep. [PAUSE: 2.2]
Marcus had every reason to lie awake. [PAUSE: 1.6]
He carried borders, plagues, betrayals, and the endless noise of court politics. [PAUSE: 1.8]
So each evening, before blowing out the lamp, he practiced a small discipline of setting things down. [PAUSE: 2.4]

The first habit of the Stoic evening is sorting the room of the mind into two quiet piles. [PAUSE: 2.0]
In one pile sits everything you can shape right now: your breath, your tone, your honesty, your willingness to rest. [PAUSE: 2.0]
In the other pile sits everything outside your hands: yesterday's mistakes, tomorrow's weather, the unspoken opinions of other people, and outcomes that have not yet arrived. [PAUSE: 2.2]
Epictetus, the former slave whose lectures Marcus carried in his kit bag, wrote that peace begins the instant we stop wrestling with things that were never ours to hold. [PAUSE: 2.4]
At night, there is nothing left to fix in that second pile. [PAUSE: 1.8]
It can wait safely on the floor outside the door until morning. [PAUSE: 2.4]

Another exercise Marcus returned to again and again is what scholars call the view from above. [PAUSE: 2.0]
When a worry feels enormous, it is usually because we are standing an inch away from it. [PAUSE: 1.8]
Marcus invited himself to drift slowly upward in imagination. [PAUSE: 1.8]
First above his own writing desk and the flickering flame. [PAUSE: 1.6]
Then above the quiet rows of tents, the silver bend of the river, and the dark forests stretching across the northern frontier. [PAUSE: 2.0]
Higher still, until the entire Mediterranean basin appeared like a calm saucer of dark glass, dotted with small coastal lamps, harbors, and sleeping towns. [PAUSE: 2.2]
From that quiet height, he watched generations rise and settle like leaves on a slow wind. [PAUSE: 2.0]
Not to feel small or bleak, but to feel relieved. [PAUSE: 1.8]
Whatever felt urgent at midday softens when seen beside the steady turn of the stars. [PAUSE: 2.4]

Marcus also wrote about what he called the inner citadel. [PAUSE: 1.8]
People look for retreats in the countryside, on the coast, or in the mountains, he observed. [PAUSE: 1.8]
Yet nowhere can a person find a quieter, more untroubled retreat than in their own mind. [PAUSE: 2.2]
Especially when they carry within themselves a few simple thoughts that, the moment they turn to them, restore complete ease. [PAUSE: 2.2]
He reminded himself that you do not need a ship to sail to a quiet island. [PAUSE: 1.8]
You can step inward at any hour, close the heavy wooden gate behind you, and let the outer noise grow muffled and distant. [PAUSE: 2.4]

Notice how gentle his real voice was. [PAUSE: 1.6]
Modern culture sometimes confuses Stoicism with coldness or rigid willpower. [PAUSE: 1.8]
Yet in his private pages, Marcus is remarkably patient with his own fatigue. [PAUSE: 1.8]
He reminds himself not to despise sleep, nor to resent the ordinary rhythms of a human body. [PAUSE: 2.0]
In the morning, he writes, when you are reluctant to rise, remember that you were made for the work of a human being. [PAUSE: 2.0]
And by the same law of nature, at night you were made for rest. [PAUSE: 2.2]
Even the olive ripens in its own season and falls effortlessly when it is ready. [PAUSE: 2.2]

Before sleep, Seneca — another Roman Stoic — kept a quiet evening review. [PAUSE: 2.0]
Once the lamp was extinguished and the house grew silent, he gently reviewed his day without harshness, as a fair friend would. [PAUSE: 2.0]
What habit did I soften today? Where did I act with patience? And where might I meet tomorrow with a steadier hand? [PAUSE: 2.2]
Then, having closed the ledger, he wrote: how peaceful is the sleep that follows self-examination, when the mind is praised or gently advised, and nothing is left tangled in the dark. [PAUSE: 2.6]

Let your own ledger close just as softly tonight. [PAUSE: 2.2]
Nothing more is asked of you in this hour. [PAUSE: 2.0]
The river outside the tent keeps flowing without your supervision. [PAUSE: 2.0]
The constellations turn smoothly overhead, as they did above Marcus by the Danube, and as they do tonight above your roof. [PAUSE: 2.4]
Set down every unfinished thought beside the door. [PAUSE: 2.2]
Let the breath grow slow, steady, and unhurried, and drift into the quiet citadel of sleep. [PAUSE: 3.0]
""",
    },
    {
        "id": "silk_road_caravans",
        "title": "Caravans of the Ancient Silk Road",
        "category": "History",
        "voice": "bm_george",
        "lang": "en-gb",
        "speed": 0.85,
        "script": """
Imagine the dry coolness of a desert evening, long after the midday heat has risen back into the sky. [PAUSE: 2.2]
For more than fifteen centuries, long before railways or ocean liners, a quiet web of unpaved tracks connected the markets of Chang'an in China to the stone ports of the Mediterranean. [PAUSE: 2.2]
We call it the Silk Road, though it was never a single highway. [PAUSE: 1.8]
It was a braided river of mountain passes, oasis towns, river crossings, and desert trails shifting gently with the seasons. [PAUSE: 2.2]

Most of the people who walked those roads never traveled the whole four thousand miles. [PAUSE: 1.8]
Instead, goods moved like a slow relay of patient hands. [PAUSE: 1.8]
A bolt of pale mulberry silk woven in Sichuan might travel by mule train to Dunhuang, be traded for jade or horses at Kashgar, cross the high passes of the Pamirs, and pause beneath the turquoise domes of Samarkand. [PAUSE: 2.4]
Months later, another merchant would carry it westward through Merv and Rayy toward Baghdad, Damascus, and Venice. [PAUSE: 2.2]
Alongside silk traveled paper, dried apricots, glass goblets from Syria, cobalt blue glaze from Persia, cinnamon bark, cardamom, astronomical tables, and quiet melodies carried on wooden lutes. [PAUSE: 2.4]

Across the great deserts of Central Asia, such as the Taklamakan and the Kyzylkum, experienced caravans rarely marched under the noon sun. [PAUSE: 2.0]
Instead, they moved in the cool dark between dusk and dawn. [PAUSE: 2.0]
Two-humped Bactrian camels stepped steadily over packed sand and gravel, their broad feet making a soft, muted whisper. [PAUSE: 2.0]
Around the neck of the lead camel hung a low bronze bell. [PAUSE: 1.8]
Its slow, unhurried note was not meant to wake anyone. [PAUSE: 1.6]
It simply let the animals and riders behind follow the steady cadence through the dark without straining their eyes. [PAUSE: 2.2]

Overhead, the desert sky served as a vast, luminous map. [PAUSE: 1.8]
Caravan guides knew the slow drift of Polaris, the turning arc of the Dipper, and the pale river of the Milky Way. [PAUSE: 2.0]
In the thin, dry air far from any city smoke, starlight alone was bright enough to outline the soft ridges of distant dunes. [PAUSE: 2.2]
Conversation faded early in the night. [PAUSE: 1.6]
Only the creak of leather saddlebags, the soft breathing of the animals, and the gentle rhythm of hooves remained. [PAUSE: 2.4]

Every twenty miles or so — roughly one day's steady walk — rose a remarkable sanctuary known as a caravanserai. [PAUSE: 2.2]
Built by sultans, governors, and wealthy guilds to protect travelers, a caravanserai looked from the outside like a low, square fortress of sun-baked brick or carved limestone. [PAUSE: 2.2]
It had a single arched gateway wide enough for loaded camels to pass through. [PAUSE: 1.8]
Once the heavy timber doors swung shut at dusk, the open desert wind stayed outside. [PAUSE: 2.2]

Inside, the courtyard opened wide to the night stars. [PAUSE: 1.8]
In the center stood a quiet stone cistern or fountain fed by underground water channels called qanats, bringing snowmelt miles beneath the desert floor. [PAUSE: 2.2]
Around the lower arcade rested the animals, with fresh hay, barley, and cool water. [PAUSE: 1.8]
Up a short stone stair ran a sheltered gallery of small vaulted sleeping chambers, each warmed by a modest hearth and lined with woven wool rugs. [PAUSE: 2.2]

There were no grand banquets in an ordinary caravanserai, just simple, deeply comforting fare. [PAUSE: 1.8]
Flatbread pulled warm from a clay oven, lentils simmered with cumin, dried figs, and small cups of fragrant tea. [PAUSE: 2.2]
Merchants who spoke Persian, Sogdian, Arabic, Mandarin, and Greek sat near the embers, trading news of road conditions, snow depths in the mountain passes, and the price of pepper in distant ports. [PAUSE: 2.4]
Stories drifted gently across languages, changing a little in every courtyard, like water taking the shape of a new basin. [PAUSE: 2.2]

As the night deepened, the courtyard lamps were trimmed low. [PAUSE: 1.8]
The scent of cedar smoke and warm wool settled into the cool stone walls. [PAUSE: 2.0]
Outside the thick ramparts, dry wind smoothed away the footprints of the day's caravan, leaving the dunes clean and unmarked. [PAUSE: 2.2]
Inside the small arched chamber, safe beneath thick stone and a quilt of woven felt, there was nowhere else to walk until morning. [PAUSE: 2.4]
You can rest in that same quiet courtyard tonight. [PAUSE: 2.0]
The gates are closed, the water in the fountain turns softly in the dark, and the long road can wait until sunrise. [PAUSE: 3.0]
""",
    },
    {
        "id": "sleeping_brain",
        "title": "How the Brain Tidies Up in Sleep",
        "category": "Psychology",
        "voice": "nicole70_heart30",
        "lang": "en-us",
        "speed": 0.86,
        "script": """
It is easy to imagine sleep as an empty pause, like turning off a lamp at the end of the evening. [PAUSE: 2.0]
Yet for the brain, sleep is one of the most graceful and restorative acts it ever performs. [PAUSE: 2.0]
The moment your eyelids settle and your attention stops scanning the room, an intricate night shift quietly begins. [PAUSE: 2.2]

During waking hours, your brain hums with fast, scattered electrical rhythms called beta waves, leaping from one task, conversation, or small worry to the next. [PAUSE: 2.0]
As you lie still in the dark and let your breathing slow, those quick ripples begin to smooth out into calm alpha waves. [PAUSE: 2.0]
Soon after, you cross the soft doorway of stage one sleep, where alpha fades into slow, dreamy theta waves. [PAUSE: 2.0]
This is the hypnagogic shore — the gentle borderland where loose images drift by without needing to make strict logical sense. [PAUSE: 2.2]

A little deeper in, stage two sleep arrives with a delicate signature called sleep spindles. [PAUSE: 1.8]
They are brief, silvery bursts of neural activity lasting barely a second, acting like quiet gatekeepers. [PAUSE: 2.0]
Spindles help shield your resting mind from minor outside sounds, while beginning the patient work of sorting what you learned during the day. [PAUSE: 2.2]

Then come the deep, rolling oceans of slow-wave sleep. [PAUSE: 2.0]
Billions of neurons begin firing together in synchronized, unhurried delta waves, rising and falling like a long coastal tide. [PAUSE: 2.2]
In this deep stillness, two extraordinary kinds of housekeeping take place. [PAUSE: 2.0]

The first is physical cleaning. [PAUSE: 1.6]
Every waking hour, active brain cells produce tiny microscopic leftovers from burning energy. [PAUSE: 1.8]
For a long time, scientists wondered how the brain cleared that dust away without a standard lymphatic system. [PAUSE: 2.0]
Only recently did researchers discover the glymphatic system — a hidden network of fluid channels that opens wide primarily during deep sleep. [PAUSE: 2.2]
As you drift into delta waves, supporting cells in the brain actually shrink slightly, widening the quiet spaces between them. [PAUSE: 2.0]
Clear cerebrospinal fluid then pulses gently through those widened channels, rinsing away the metabolic clutter of the day like cool rain washing a stone courtyard clean. [PAUSE: 2.4]

At the very same time, a second kind of tidying unfolds in your memory. [PAUSE: 2.0]
All day long, a small seahorse-shaped structure called the hippocampus holds fresh experiences in temporary storage, like a crowded desk covered in loose notes. [PAUSE: 2.2]
During deep slow-wave sleep, the hippocampus gently replays the day's patterns in quiet, compressed bursts, sending them outward to the vast library of the neocortex. [PAUSE: 2.4]
Useful connections are gently strengthened; unnecessary clutter is softly pruned away, leaving your mental desk clear and spacious for tomorrow. [PAUSE: 2.2]

Later in each ninety-minute cycle, the brain rises into REM sleep — the realm of vivid dreaming. [PAUSE: 2.0]
Here, something remarkably kind happens to emotional memory. [PAUSE: 1.8]
Neuroscientists have noticed that during REM sleep, the brain's main stress chemical, noradrenaline, drops almost completely silent. [PAUSE: 2.2]
In that calm, chemically safe theater, the mind can revisit tangled feelings or difficult moments from the day without triggering the body's alarm response. [PAUSE: 2.2]
Sleep researcher Matthew Walker calls this overnight therapy: by morning, you keep the insight and the lesson of an experience, while the sharp sting around it has quietly faded. [PAUSE: 2.4]

Across a full night, your brain moves through four or five of these gentle cycles. [PAUSE: 1.8]
Early cycles linger longer in deep physical restoration and fluid cleansing. [PAUSE: 1.8]
Later cycles near dawn spend more time in REM, weaving creative connections and soothing the emotional edges of memory. [PAUSE: 2.2]

Perhaps the most comforting truth of sleep science is that you do not have to manage a single step of this process. [PAUSE: 2.0]
You cannot force delta waves with effort, nor supervise the filing of a single memory. [PAUSE: 2.0]
Your only part is simply to step aside, let the body grow heavy against the mattress, and hand the keys over to the night shift. [PAUSE: 2.4]
Everything else knows exactly what to do. [PAUSE: 2.0]
Let your thoughts drift like loose leaves on slow water, and allow the quiet tide to carry you into rest. [PAUSE: 3.0]
""",
    },
    {
        "id": "voyager_interstellar",
        "title": "Voyager 1 Beyond the Sun",
        "category": "Cosmology",
        "voice": "bm_george",
        "lang": "en-gb",
        "speed": 0.85,
        "script": """
Far beyond the last faint warmth of our sun, drifting steadily through an ocean of darkness, travels the farthest human-made object in history. [PAUSE: 2.2]
Its name is Voyager 1, and it has been gliding quietly away from Earth since late summer of nineteen seventy-seven. [PAUSE: 2.2]

The mission began because of a rare celestial grace note. [PAUSE: 1.8]
Once every one hundred and seventy-six years, the four giant outer planets — Jupiter, Saturn, Uranus, and Neptune — arrange themselves along a gentle sweeping curve on the same side of the sun. [PAUSE: 2.4]
Mathematicians realized that a small spacecraft could use the gravity of one giant world like a quiet slingshot to swing smoothly toward the next, cutting decades off the journey. [PAUSE: 2.2]

Voyager 1 is a modest machine by modern standards. [PAUSE: 1.8]
Its onboard computers hold less memory than a single small photograph on a phone today. [PAUSE: 2.0]
Its main feature is a wide white dish antenna, three and a half meters across, kept faithfully pointed back toward Earth across billions of kilometers of empty space. [PAUSE: 2.2]
Three small plutonium batteries warm its instruments, dimming slowly year by year like embers in an iron stove. [PAUSE: 2.2]

In nineteen seventy-nine, Voyager reached Jupiter. [PAUSE: 1.8]
For the first time, humanity watched swirling bands of amber and ivory clouds in motion, and discovered active volcanoes glowing on the small sulfur moon Io. [PAUSE: 2.2]
A year and a half later, it glided past Saturn, revealing that the planet's golden rings were not a handful of solid bands, but thousands of delicate ringlets of water ice turning in silent harmony. [PAUSE: 2.4]
Then it dipped close to Titan, a hazy orange moon wrapped in a thick nitrogen atmosphere, before bending upward out of the flat plane of the planets toward the dark open sea beyond. [PAUSE: 2.4]

Ten years later, on Valentine's Day of nineteen ninety, when Voyager was already six billion kilometers from home, astronomer Carl Sagan persuaded the mission team to turn the spacecraft's camera backward one final time. [PAUSE: 2.4]
From that vast distance, the planets appeared as tiny grains of light scattered across black velvet. [PAUSE: 2.0]
Caught inside a faint, accidental ray of scattered sunlight sat a single pale blue dot, barely a fraction of a pixel wide. [PAUSE: 2.2]
Every ocean, every mountain range, every quiet bedroom, and every story ever told rested upon that gentle speck suspended in a sunbeam. [PAUSE: 2.4]
Moments after sending the portrait home, engineers switched off the camera forever to conserve power for the longer voyage ahead. [PAUSE: 2.2]

Bolted to Voyager's side sits a twelve-inch gold-plated copper disc: the Golden Record. [PAUSE: 2.0]
Protected by an aluminum cover etched with simple diagrams showing how to play it, the disc holds a quiet time capsule of Earth. [PAUSE: 2.2]
Greetings spoken in fifty-five languages. [PAUSE: 1.6]
The sound of wind, rain, surf breaking on a shore, footsteps, laughter, and the deep song of humpback whales. [PAUSE: 2.2]
Music from across the globe — Bach, Javanese gamelan, Peruvian panpipes, Navajo night chants, and blind blues guitar. [PAUSE: 2.2]
Even the recorded brainwaves and heartbeat of a young woman thinking quietly about the world she loved. [PAUSE: 2.4]

In August of twenty twelve, Voyager 1 slipped past the heliopause — the invisible shore where the warm wind of our sun finally gives way to the cold, ancient plasma between the stars. [PAUSE: 2.4]
Today, radio signals traveling at the speed of light take nearly twenty-three hours just to whisper one way between Voyager and the giant dish antennas waiting on Earth. [PAUSE: 2.2]
Eventually, in a few more years, its last small warmth will fade and its radio will grow silent. [PAUSE: 2.0]
Yet Voyager will not stop. [PAUSE: 1.6]
There is no friction in the dark between the stars to slow it down. [PAUSE: 2.0]
In roughly forty thousand years, it will drift peacefully past another small star in the constellation Camelopardalis, still carrying the sound of rain and whalesong in complete stillness. [PAUSE: 2.4]

Let your own thoughts drift with that same effortless momentum tonight. [PAUSE: 2.2]
No engines roaring, no course corrections needed. [PAUSE: 1.8]
Just a quiet, weightless glide through velvet darkness, safely carried forward while you sleep. [PAUSE: 3.0]
""",
    },
    {
        "id": "bamboo_cutter",
        "title": "The Bamboo Cutter & the Moon",
        "category": "Stories",
        "voice": "nicole70_heart30",
        "lang": "en-us",
        "speed": 0.86,
        "script": """
Long ago, at the edge of a quiet valley in ancient Japan, lived an old bamboo cutter named Taketori. [PAUSE: 2.2]
Every morning, while mist still curled low among the cedar roots, he walked into the green hillside groves to gather slender stalks for baskets, sieves, and woven trays. [PAUSE: 2.2]
His life was modest, steady, and unhurried, measured by the rustle of leaves and the slow turning of the seasons. [PAUSE: 2.2]

One pale morning, deep in a hushed hollow of the grove, he noticed a single stalk of bamboo glowing softly from within. [PAUSE: 2.0]
It was not a bright or startling light, but a warm, gentle radiance, like moonlight resting inside frosted glass. [PAUSE: 2.0]
Curious and careful, the old man cut the stalk cleanly at its base. [PAUSE: 1.8]
Nestled inside the smooth hollow joint sat a tiny child no taller than his thumb, bright-eyed and completely peaceful. [PAUSE: 2.2]

He cupped her softly in both palms and carried her home through the damp grass to his wife. [PAUSE: 2.0]
They placed her inside a small woven basket lined with soft silk cloth, and raised her as their own daughter. [PAUSE: 2.0]
From that morning onward, whenever the old man returned to the grove, he occasionally found small beads of pale gold tucked inside the bamboo joints, until their little timber house was warm, comfortable, and never again worried for winter rice or firewood. [PAUSE: 2.4]

The child grew quickly, and within three quiet seasons she became a graceful young woman whom they named Kaguya-hime — the Shining Princess of the Slender Bamboo. [PAUSE: 2.2]
Even on rainy evenings when no lantern was lit, her presence seemed to soften every dark corner of the wooden room, lifting heaviness from anyone who sat beside the hearth. [PAUSE: 2.2]

Word of her gentle radiance drifted over the hills to the capital, and noble suitors began to arrive at the bamboo fence. [PAUSE: 2.0]
Kaguya-hime wished only to remain in the quiet house with the old couple who had loved her, so she gave each suitor an impossible quest drawn from distant legends: a stone bowl from India, a jeweled branch from a mythical island in the eastern sea, a robe spun from fire-proof silk, a jewel gleaming beneath a dragon's chin, and a swallow's quiet shell. [PAUSE: 2.6]
One by one, the suitors drifted away, and peace returned to the garden, where crickets sang beneath the veranda and plum blossoms fell onto dark moss. [PAUSE: 2.2]

Yet as the years turned, the old couple noticed a gentle change whenever the summer moons grew full. [PAUSE: 2.0]
Kaguya-hime would sit quietly by the open wooden lattice, gazing up at the silver disk sailing above the pines, her eyes full of quiet longing. [PAUSE: 2.2]
At last, on an August evening when cicadas were falling silent in the hills, she spoke softly to her foster parents. [PAUSE: 2.0]
I am not of this earth, she told them gently. [PAUSE: 1.8]
My home lies in the quiet capital of the Moon. [PAUSE: 1.8]
For a small span of seasons I was sent to rest beneath your roof, and now, on the night of the harvest full moon, my people will come to guide me home. [PAUSE: 2.4]

When that fifteenth night of the eighth month arrived, the sky cleared to a deep, velvet indigo. [PAUSE: 2.0]
The harvest moon rose round and luminous over the dark ridge of the bamboo forest. [PAUSE: 2.0]
Around midnight, a soft silver cloud drifted down from the heights, floating a few feet above the garden stones, silent as falling snow. [PAUSE: 2.2]
The gates of the house swung open of their own accord, without a creak or sound of wind. [PAUSE: 2.0]

Before stepping into the pale light, Kaguya-hime folded her soft silk cloak and left a gentle letter of gratitude for the old bamboo cutter and his wife, along with a small porcelain vial of the elixir of quiet longevity. [PAUSE: 2.4]
When the feathered robe of the Moon was draped lightly over her shoulders, every earthly sorrow dissolved like morning mist. [PAUSE: 2.2]
The silver cloud lifted smoothly above the cedar canopy, rising slowly into the vast, starry quiet until it blended seamlessly with the moonlight. [PAUSE: 2.4]

The old couple, wishing only to honor her memory, asked for the letter and the small vial to be carried to the highest mountain in the land — the snowy summit closest to the sky. [PAUSE: 2.2]
And the storytellers of old Japan say that on clear, windless nights, a faint wisp of white mist still rises gently from the peak of Mount Fuji, drifting upward toward the quiet moon. [PAUSE: 2.4]

Let the silver hush of that autumn garden settle around you now. [PAUSE: 2.0]
The bamboo leaves sway slowly in the cool air, the lantern inside the house is dimmed low, and the moonlight rests gently across the dark floor as you drift into sleep. [PAUSE: 3.0]
""",
    },
    {
        "id": "tao_water",
        "title": "Water & Stillness — Notes from the Tao",
        "category": "Philosophy",
        "voice": "nicole70_heart30",
        "lang": "en-us",
        "speed": 0.86,
        "script": """
More than two thousand five hundred years ago, according to legend, an old archivist named Laozi grew tired of the restless clamor of the royal court and rode slowly westward toward the mountain pass. [PAUSE: 2.2]
Before he vanished into the misty peaks, the keeper of the border gate asked him to leave behind a small record of what he had learned about living in peace. [PAUSE: 2.2]
Laozi paused, wrote eighty-one brief, lyrical verses — barely five thousand characters in all — and then continued quietly into the hills. [PAUSE: 2.2]
That slender book became known as the Tao Te Ching, and few texts in human history are better companions for the quiet hour before sleep. [PAUSE: 2.4]

At the heart of the Tao sits a single, endlessly gentle teacher: water. [PAUSE: 2.0]
The highest goodness, Laozi writes, is like water. [PAUSE: 1.8]
Water nourishes ten thousand things without ever competing or demanding applause. [PAUSE: 2.0]
It flows effortlessly to the low, quiet places that proud people overlook. [PAUSE: 2.0]
It never argues with a boulder in its path; it simply curves smoothly around the stone, pools patiently in the hollow, and continues downhill toward the sea. [PAUSE: 2.4]
Nothing in the world is softer or more yielding than water, yet over the slow turn of centuries, nothing wears down hard rock more surely. [PAUSE: 2.2]

Think of how often we try to conquer sleep the way we conquer a daytime errand — pushing, checking the clock, trying harder to switch our thoughts off. [PAUSE: 2.2]
Laozi offers the opposite wisdom, a principle called wu wei: effortless action, or acting without forcing. [PAUSE: 2.2]
In one of the most calming questions in all of philosophy, he asks: who can make muddy water clear? [PAUSE: 2.0]
If you stir it with a stick or scoop at it with your hands, the silt only rises thicker. [PAUSE: 2.0]
Wait quietly, Laozi answers. [PAUSE: 1.8]
Leave the basin undisturbed, and through stillness alone, the mud slowly settles to the bottom, and the water becomes clear by itself. [PAUSE: 2.4]

Your mind at the end of a full day is simply a basin of stirred water. [PAUSE: 2.0]
Fragments of conversations, loose plans, and half-formed ideas float softly in the current. [PAUSE: 2.0]
You do not need to chase them out or sort every grain of sand tonight. [PAUSE: 2.0]
Simply stop stirring the basin. [PAUSE: 2.0]
Rest your hands at your sides, let the breath flow in and out without force, and notice how naturally the water begins to clear. [PAUSE: 2.4]

Another cherished image in the Tao is the value of empty space. [PAUSE: 2.0]
Thirty spokes meet at the hub of a wooden wheel, Laozi observes, yet it is the empty hollow in the center that lets the wheel turn. [PAUSE: 2.2]
We shape soft clay into a tea bowl, yet it is the quiet emptiness inside that makes the bowl useful. [PAUSE: 2.2]
We cut doors and windows into the timber walls of a room, yet it is the open space within that lets us live and rest there. [PAUSE: 2.2]
In the same way, the silent intervals between your thoughts — and the quiet hours of night between two busy days — are not wasted emptiness. [PAUSE: 2.2]
They are the very space that holds your whole life together. [PAUSE: 2.4]

Laozi also speaks of returning to the uncarved block — a piece of raw cedar wood before anyone has chiselled it into a tool or a title. [PAUSE: 2.2]
All day long, we wear carved shapes: our jobs, our schedules, our roles, our carefully polished answers. [PAUSE: 2.0]
Sleep is the nightly permission to lay down every carved edge and return for a few hours to something simple, warm, and unshaped. [PAUSE: 2.4]

Look around at nature in the dark. [PAUSE: 1.8]
Trees do not strain to grow overnight. [PAUSE: 1.6]
Tides do not hurry to reach the shore. [PAUSE: 1.8]
Mountains do not worry about holding themselves upright until dawn. [PAUSE: 2.0]
Nature does not hurry, yet everything is accomplished. [PAUSE: 2.4]

Let yourself become like water in a quiet stone basin tonight. [PAUSE: 2.2]
Soft, low, unhurried, and completely at ease. [PAUSE: 2.0]
Stop stirring the surface, let every grain of the day drift gently to the floor, and rest in the clear stillness of sleep. [PAUSE: 3.0]
""",
    },
]


def cosine_fade(audio: np.ndarray, fade_ms: int = FADE_MS) -> np.ndarray:
    fs = int(SAMPLE_RATE * fade_ms / 1000.0)
    if len(audio) < fs * 2:
        return audio
    out = audio.copy()
    ramp = (0.5 - 0.5 * np.cos(np.linspace(0, math.pi, fs))).astype(np.float32)
    out[:fs] *= ramp
    out[-fs:] *= ramp[::-1]
    return out


def one_pole_lowpass(x: np.ndarray, fc: float, fs: int = SAMPLE_RATE) -> np.ndarray:
    alpha = 1.0 - math.exp(-2.0 * math.pi * fc / fs)
    return lfilter([alpha], [1.0, -(1.0 - alpha)], x.astype(np.float64)).astype(np.float32)


def make_room_tone(n_samples: int, rng: np.random.Generator) -> np.ndarray:
    if n_samples <= 0:
        return np.zeros(0, dtype=np.float32)
    white = rng.standard_normal(n_samples).astype(np.float64)
    brown = np.cumsum(white)
    brown -= np.linspace(brown[0], brown[-1], n_samples)
    brown = one_pole_lowpass(brown.astype(np.float32), 400.0).astype(np.float64)
    rms = np.sqrt(np.mean(brown ** 2)) or 1.0
    target = 10 ** (ROOM_TONE_RMS_DBFS / 20.0)
    return (brown / rms * target).astype(np.float32)


def parse_segments(marked: str):
    tokens = re.split(r"(\[PAUSE:\s*\d+(?:\.\d+)?\])", marked.strip())
    segments = []
    current = ""
    for tok in tokens:
        tok = tok.strip()
        if not tok:
            continue
        m = re.match(r"\[PAUSE:\s*(\d+(?:\.\d+)?)\]", tok)
        if m:
            pause_sec = float(m.group(1)) * PAUSE_SCALE
            if current.strip():
                segments.append((current.strip(), pause_sec))
                current = ""
        else:
            current = f"{current} {tok}".strip() if current else tok
    if current.strip():
        segments.append((current.strip(), 2.0))
    return segments


def resolve_voice(kokoro: Kokoro, voice_spec: str):
    if voice_spec == "nicole70_heart30":
        v1 = kokoro.get_voice_style("af_nicole")
        v2 = kokoro.get_voice_style("af_heart")
        return (0.70 * v1 + 0.30 * v2).astype(np.float32)
    return kokoro.get_voice_style(voice_spec)


def render_episode(kokoro: Kokoro, ep: dict) -> float:
    out_mp3 = os.path.join(OUT_DIR, f"{ep['id']}.mp3")
    voice_style = resolve_voice(kokoro, ep["voice"])
    segments = parse_segments(ep["script"])
    rng = np.random.default_rng(abs(hash(ep["id"])) % (2**32))

    chunks = [make_room_tone(int(SAMPLE_RATE * 0.8), rng)]
    for text, pause_sec in segments:
        samples, sr = kokoro.create(text, voice=voice_style, speed=ep["speed"], lang=ep["lang"])
        if sr != SAMPLE_RATE:
            raise RuntimeError(f"Unexpected sample rate {sr}")
        samples = samples.astype(np.float32)
        samples = cosine_fade(samples, FADE_MS)
        chunks.append(samples)
        chunks.append(make_room_tone(int(SAMPLE_RATE * pause_sec), rng))

    full = np.concatenate(chunks)
    # Gentle normalization to -1.5 dBFS peak so voice stays calm and consistent across episodes
    peak = float(np.max(np.abs(full))) or 1.0
    target_peak = 10 ** (-1.5 / 20.0)
    if peak > target_peak:
        full = full * (target_peak / peak)

    duration_sec = len(full) / SAMPLE_RATE

    with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as tmp:
        tmp_wav = tmp.name
    try:
        sf.write(tmp_wav, full, SAMPLE_RATE, subtype="PCM_16")
        cmd = [
            "ffmpeg", "-y", "-v", "error",
            "-i", tmp_wav,
            "-ac", "1", "-ar", str(SAMPLE_RATE),
            "-c:a", "libmp3lame", "-b:a", "64k",
            out_mp3,
        ]
        res = subprocess.run(cmd, capture_output=True, text=True)
        if res.returncode != 0:
            raise RuntimeError(f"ffmpeg failed for {ep['id']}: {res.stderr}")
    finally:
        if os.path.exists(tmp_wav):
            os.remove(tmp_wav)

    size_kb = os.path.getsize(out_mp3) / 1024
    print(f"Rendered {ep['id']}.mp3 — {duration_sec/60:.1f} min ({size_kb:.0f} KB)", flush=True)
    return round(duration_sec, 1)


def probe_duration(mp3_path: str) -> float:
    res = subprocess.run(
        [
            "ffprobe", "-v", "error",
            "-show_entries", "format=duration",
            "-of", "default=noprint_wrappers=1:nokey=1",
            mp3_path,
        ],
        capture_output=True,
        text=True,
    )
    return round(float(res.stdout.strip()), 1)


def main():
    os.makedirs(OUT_DIR, exist_ok=True)
    only = set(sys.argv[1:])
    kokoro = Kokoro(MODEL_PATH, VOICES_PATH)

    manifest = {}
    manifest_path = os.path.join(OUT_DIR, "manifest.json")
    if os.path.exists(manifest_path):
        try:
            with open(manifest_path) as f:
                manifest = json.load(f)
        except Exception:
            manifest = {}

    for ep in EPISODES:
        mp3_path = os.path.join(OUT_DIR, f"{ep['id']}.mp3")
        if ep["id"] not in manifest and os.path.exists(mp3_path):
            try:
                manifest[ep["id"]] = {"durationSec": probe_duration(mp3_path), "voice": ep["voice"]}
            except Exception:
                pass
        if only and ep["id"] not in only:
            continue
        dur = render_episode(kokoro, ep)
        manifest[ep["id"]] = {"durationSec": dur, "voice": ep["voice"]}
        with open(manifest_path, "w") as f:
            json.dump(manifest, f, indent=2)

    with open(manifest_path, "w") as f:
        json.dump(manifest, f, indent=2)
    print("Done! Manifest updated:", manifest_path)


if __name__ == "__main__":
    main()
