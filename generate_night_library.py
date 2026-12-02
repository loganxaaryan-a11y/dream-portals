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
    {
        "id": "library_alexandria",
        "title": "The Lost Scrolls of Alexandria",
        "category": "History",
        "voice": "bm_george",
        "lang": "en-gb",
        "speed": 0.85,
        "script": """
Picture a warm Mediterranean night more than two thousand years ago, where the white limestone tower of the Pharos lighthouse casts a gentle amber shimmer across the harbor of Alexandria. [PAUSE: 2.2]
Inland from the quiet ships and salt breeze stood a marble colonnade shaded by tamarisk trees, known as the Mouseion — the shrine of the Muses. [PAUSE: 2.2]
And tucked beside its shaded walkways lay the Great Library, the most ambitious quiet room of the ancient world. [PAUSE: 2.2]

There were no bound books with spines and covers on those shelves. [PAUSE: 1.8]
Instead, cedarwood cubbies lined the cool stone walls, holding hundreds of thousands of pale papyrus rolls wrapped neatly in linen sleeves. [PAUSE: 2.2]
From each roll hung a small parchment tag, like a leaf on a twig, giving the author's name, the title, and the number of lines within. [PAUSE: 2.2]
The scent inside the halls was unmistakable: cedar oil to keep beetles away, dry reed fiber, pine-soot ink, and the faint salt coolness drifting in from the harbor. [PAUSE: 2.4]

The rulers of Egypt wanted a copy of every written thought on earth. [PAUSE: 1.8]
Whenever a merchant ship anchored in Alexandria, harbor scribes stepped politely aboard and borrowed any scrolls they found in the captain's chest. [PAUSE: 2.2]
They copied them carefully by hand on fresh Egyptian papyrus, returned the brand-new copy to the sailor, and placed the original inside the library marked simply: from the ships. [PAUSE: 2.4]

To keep order over so many rolls, a poet and scholar named Callimachus invented the first great catalog in history, called the Pinakes — one hundred and twenty scrolls listing works by poetry, astronomy, medicine, natural history, and law, alphabetized for the very first time. [PAUSE: 2.4]
Without ever leaving those shaded corridors, a reader could trace Homer's verses, Babylonian star charts, Indian botany, and early Greek geometry side by side. [PAUSE: 2.2]

Among the library's chief librarians was a remarkably patient thinker named Eratosthenes. [PAUSE: 2.0]
One afternoon, reading through old travel notes from southern Egypt, he came across a curious detail about a deep stone well in the town of Syene. [PAUSE: 2.2]
At noon on the summer solstice, the sun shone straight down to the very bottom of that well, leaving no shadow on its walls. [PAUSE: 2.0]
Eratosthenes knew that on the very same day in Alexandria, tall obelisks still cast a small, measurable shadow. [PAUSE: 2.2]
By simply measuring that angle — roughly one fiftieth of a circle — and knowing the walking distance south to Syene, he calculated the entire circumference of the Earth with astonishing accuracy, armed with nothing more than a stick, a shadow, and a quiet afternoon. [PAUSE: 2.6]

As dusk settled over Alexandria, the scholars set down their reed pens and walked slowly beneath the colonnade. [PAUSE: 2.0]
Oil lamps were lit along the reading benches, casting soft pools of honey light over unrolled scrolls. [PAUSE: 2.0]
No single catastrophe erased the library in one dramatic evening; rather, over several slow centuries, empires shifted, budgets faded, papyrus weathered, and copies dispersed to Pergamum, Constantinople, Baghdad, and distant monasteries. [PAUSE: 2.4]
Much of what was studied under those quiet marble arches still lives inside the books, maps, and constellations we carry today. [PAUSE: 2.2]

Let the hush of those cedarwood halls settle around you tonight. [PAUSE: 2.0]
Every scroll is rolled neatly back into its shelf, the harbor lamps burn low, and the ancient sea breathes slowly against the stone wall as you drift into sleep. [PAUSE: 3.0]
""",
    },
    {
        "id": "edo_night_watch",
        "title": "Night Watchmen of Old Edo",
        "category": "History",
        "voice": "nicole70_heart30",
        "lang": "en-us",
        "speed": 0.86,
        "script": """
Three hundred years ago, long before Tokyo had steel towers or electric trains, the city was called Edo — and by seventeen twenty it had quietly grown into one of the largest cities on Earth, home to more than a million people. [PAUSE: 2.4]
Yet at night, Edo was astonishingly peaceful. [PAUSE: 1.8]
Without neon signs or roaring engines, darkness returned completely to the canals, timber roofs, and willow-lined bridges as soon as the evening temple bells finished their slow, bronze chime. [PAUSE: 2.4]

Because Edo was built almost entirely of cedar wood, bamboo, and translucent paper screens, the city lived in deep respect for fire. [PAUSE: 2.0]
Every neighborhood had its own wooden gate at the end of the lane, called a kido, which closed gently around ten in the evening. [PAUSE: 2.0]
Once the heavy latch slid shut, only lanterns and soft footsteps moved along the packed-earth streets. [PAUSE: 2.2]

Walking those hushed lanes were the night watchmen — ordinary neighbors taking turns looking after one another while everyone else slept. [PAUSE: 2.2]
Each watchman carried a small folded paper lantern painted with his ward's emblem, glowing warm as a persimmon in the dark, and a pair of seasoned oak blocks called hyoshigi. [PAUSE: 2.4]
Every hundred paces, he tapped the two dry blocks softly together — clack, clack — and murmured a quiet reminder to check the brazier embers before bed. [PAUSE: 2.4]
To children tucked beneath thick cotton futons, that distant wooden rhythm was not an alarm at all; it was the sound of being watched over, steady and reassuring as a heartbeat in the dark. [PAUSE: 2.4]

Along the wider canal banks, a few small wooden carts still lingered into the late hours. [PAUSE: 2.0]
A buckwheat soba vendor pulled his lantern-lit stall slowly over the stone bridge, his tiny wind chime giving off a single soft note as the wheel turned. [PAUSE: 2.2]
Inside the broth kettle, simmered kelp and bonito sent up a faint ribbon of steam into the cool night air, warming a lone ferryman or late messenger before the stall rolled home. [PAUSE: 2.4]

High above the sleeping tiled roofs, watchtowers looked out over the dark ribbon of the Sumida River and the silent bay beyond. [PAUSE: 2.2]
Paper screens dimmed one by one as families banked their charcoal braziers in fine white ash, keeping a tiny glowing coal alive until morning tea. [PAUSE: 2.2]
A light drizzle sometimes began near midnight, pattering softly on cedar eaves and dripping from bamboo rain chains into stone basins below. [PAUSE: 2.4]

There was a quiet grace in how the whole city agreed to pause together when night fell. [PAUSE: 2.0]
Shops folded their indigo curtains inside. [PAUSE: 1.8]
Boats rested tied to mossy wooden pilings, rocking gently on the black canal water. [PAUSE: 2.0]
Nothing needed to be bought, answered, or hurried until the first crows called at dawn. [PAUSE: 2.2]

Let your own neighborhood grow just as quiet tonight. [PAUSE: 2.0]
The wooden gate at the end of the lane is closed, the embers are safely banked in warm ash, and you are free to rest deeply beneath your blankets until morning. [PAUSE: 3.0]
""",
    },
    {
        "id": "calm_biases",
        "title": "The Quiet Map of Cognitive Biases",
        "category": "Psychology",
        "voice": "bm_george",
        "lang": "en-gb",
        "speed": 0.85,
        "script": """
Have you ever noticed how a small daytime worry can grow twice its size the moment you turn off the bedside lamp? [PAUSE: 2.2]
Psychologists have spent decades studying why the human brain paints such convincing stories in the dark, and much of the answer comes down to gentle mental shortcuts called cognitive biases. [PAUSE: 2.4]
Understanding them is surprisingly soothing, because the instant you recognize a shortcut for what it is, its grip loosens. [PAUSE: 2.2]

Our minds process millions of signals every day, so evolution gave us quick rules of thumb to save energy. [PAUSE: 2.0]
Psychologists Daniel Kahneman and Amos Tversky called one of the most common shortcuts the availability heuristic. [PAUSE: 2.0]
Simply put, whatever memory comes to mind most easily feels more likely and more important than it actually is. [PAUSE: 2.2]
At night, when the room is quiet and nothing new is competing for attention, a single awkward sentence or an unfinished errand rises effortlessly to the surface. [PAUSE: 2.2]
Because it feels vivid and close, the brain mistakes vividness for urgency — even when the actual odds of trouble tomorrow are tiny. [PAUSE: 2.4]

Another gentle trick of the mind is the spotlight effect. [PAUSE: 1.8]
In classic experiments, researchers asked volunteers to walk into a room wearing an unusual shirt, and then guess how many people noticed it. [PAUSE: 2.0]
Almost everyone guessed that half the room was staring; in reality, barely a fraction of people even glanced up. [PAUSE: 2.2]
We live inside our own head every second, so we naturally assume everyone else is watching our smallest missteps under a bright stage light. [PAUSE: 2.2]
In truth, almost everyone else is warmly occupied inside their own thoughts, barely remembering the minor moments we replay at midnight. [PAUSE: 2.4]

Then there is negativity bias — an ancient guard dog left over from early human history. [PAUSE: 2.0]
For our ancestors, missing a pleasant berry bush cost almost nothing, while missing a rustle in the grass could cost everything. [PAUSE: 2.2]
So the brain learned to stick worried memories to velcro while letting ten quiet, ordinary good moments slide away like smooth glass. [PAUSE: 2.2]
When your mind pulls up the one small friction from today and skips the nine peaceful things that happened, nothing is wrong with you — your ancient guard dog is simply working an unnecessary night shift. [PAUSE: 2.6]

There is also a quiet bias called anchoring. [PAUSE: 1.8]
Whatever number, mood, or assumption enters the room first becomes an invisible anchor that tugs every later thought toward it. [PAUSE: 2.2]
If you glance at a clock at night and think, I will be exhausted tomorrow, that single anxious anchor pulls the whole evening tight. [PAUSE: 2.2]
Yet simply shifting the anchor to a softer thought — resting quietly in the dark is already restorative, even before sleep arrives — lets the nervous system exhale immediately. [PAUSE: 2.6]

Knowing these small habits of the mind turns late-night overthinking from a crisis into mild weather. [PAUSE: 2.0]
Oh, you can say quietly to yourself, that is just the spotlight effect. [PAUSE: 1.8]
That is just the availability shortcut speaking a little too loudly in a dark room. [PAUSE: 2.0]
You do not need to argue with a single thought or prove it wrong. [PAUSE: 2.0]
Just nod kindly to the guard dog, let it curl up by the foot of the bed, and drift smoothly into quiet, unbothered sleep. [PAUSE: 3.0]
""",
    },
    {
        "id": "deep_sea_trenches",
        "title": "Lanterns of the Midnight Zone",
        "category": "Nature & Earth",
        "voice": "nicole70_heart30",
        "lang": "en-us",
        "speed": 0.86,
        "script": """
Beneath the sunlit surface of the ocean lies the largest living habitat on Earth — a vast, hushed realm where wind never blows and seasons barely exist. [PAUSE: 2.2]
As you drift slowly downward past two hundred meters, the bright turquoise of daytime fades into a rich, calming sapphire known as the twilight zone. [PAUSE: 2.2]
A little deeper still, past one thousand meters, the last faint thread of sunlight disappears altogether, opening into the midnight zone. [PAUSE: 2.4]

Down here, there are no crashing waves, no passing storms, and no hurried tides. [PAUSE: 2.0]
The water holds a steady, cool stillness of just a few degrees above freezing, moving in slow global currents that can take a thousand years to complete a single quiet lap around the planet. [PAUSE: 2.4]

Through this velvet darkness drifts a constant, whisper-soft snowfall called marine snow. [PAUSE: 2.0]
Tiny pale flecks of ancient plankton, mineral dust, and microscopic shells sink gently downward from the sunlit ocean miles above, taking weeks to reach the seafloor. [PAUSE: 2.4]
It is a slow, endless winter of nourishment, feeding delicate glass sponges, sea lilies, and feather stars anchored peacefully along the muddy plains below. [PAUSE: 2.4]

Yet the midnight zone is not completely dark. [PAUSE: 1.8]
More than three quarters of the creatures who live in the deep ocean make their own cold, living light — bioluminescence. [PAUSE: 2.2]
Through a gentle chemical reaction that releases light without a trace of heat, translucent comb jellies ripple with soft ribbons of blue and indigo. [PAUSE: 2.2]
Tiny lanternfish shimmer like drifting constellations, and delicate deep-sea siphonophores trail pale curtains of sapphire glow through the black water. [PAUSE: 2.4]
Blue light travels farther through seawater than any other color, so the entire deep sea speaks in quiet shades of cobalt and silver. [PAUSE: 2.2]

Life here moves at a wonderfully unhurried pace. [PAUSE: 1.8]
The Greenland shark glides through cold Arctic depths at less than a mile an hour, living peacefully for three or four centuries. [PAUSE: 2.2]
Dumbo octopuses hover gently above the silt, flapping two soft ear-like fins with effortless grace. [PAUSE: 2.2]
And when a great whale reaches the end of its long life and sinks gently to the abyssal plain, it creates what oceanographers call a whale fall — a quiet oasis on the seafloor that sustains soft gardens of deep-sea life for fifty or even a hundred years. [PAUSE: 2.6]

Miles beneath the shipping lanes and weather maps, this calm dark ocean has kept its steady rhythm for hundreds of millions of years. [PAUSE: 2.2]
Nothing rushes down there, nothing clangs, and nothing asks for attention. [PAUSE: 2.0]
Let yourself float gently inside that same deep, weightless stillness tonight — surrounded by soft marine snow and faint blue stars as you sink effortlessly into sleep. [PAUSE: 3.0]
""",
    },
    {
        "id": "secret_trees",
        "title": "How Old Forests Share the Dark",
        "category": "Nature & Earth",
        "voice": "nicole70_heart30",
        "lang": "en-us",
        "speed": 0.86,
        "script": """
Walk quietly into an old-growth forest after dusk, and it can seem as though every tall cedar, fir, and beech tree stands completely alone in the dark. [PAUSE: 2.2]
Yet just a few inches beneath the damp moss and fallen pine needles lies one of the most generous and patient partnerships in all of nature. [PAUSE: 2.4]

Woven through the dark forest soil are miles of microscopic silver-white fungal threads called mycelium. [PAUSE: 2.0]
These delicate filaments wrap gently around the fine root tips of trees, forming a living exchange scientists call the mycorrhizal network. [PAUSE: 2.2]
The arrangement is remarkably simple and kind. [PAUSE: 1.8]
Tall trees reach high into the daytime canopy, turning sunlight and air into sweet liquid sugars through their leaves, and share a steady portion down into the soil with the fungi. [PAUSE: 2.4]
In return, the fungal threads — far finer than any root — reach into tiny damp pockets of mineral earth, drawing up water, phosphorus, and nitrogen to carry quietly back to the tree. [PAUSE: 2.4]

Even more remarkable is what happens between neighboring trees. [PAUSE: 2.0]
In deep forests of Douglas fir and paper birch, ecologists discovered that older, towering mother trees — whose crowns catch abundant light — gently channel extra carbon and water through the shared fungal web to small shaded saplings growing in the dim understory. [PAUSE: 2.6]
In autumn, when deciduous birches prepare to drop their golden leaves, they share surplus reserves with nearby evergreen firs; in spring, before the birches have unfolded new leaves, the firs quietly return the favor. [PAUSE: 2.4]

Along the misty Pacific coast, ancient coast redwoods perform another quiet miracle every evening. [PAUSE: 2.0]
Standing three hundred feet tall, some for more than two thousand years, they cannot easily pull every drop of water up from the ground during dry summer months. [PAUSE: 2.2]
So as cool ocean fog rolls inland after sunset, millions of fine redwood needles comb tiny water droplets directly from the passing mist. [PAUSE: 2.4]
The trees drink softly through their own leaves, while extra fog rain drips slowly down the grooved bark to water the ferns and sorrel resting around their roots. [PAUSE: 2.4]

Trees even appear to rest at night. [PAUSE: 1.8]
Using delicate laser measurements, European researchers noticed that after sunset, the branches of birch trees actually droop downward by a few gentle centimeters as water pressure relaxes through the trunk, rising slowly again just before sunrise. [PAUSE: 2.6]

Inside an old forest at midnight, there is no haste. [PAUSE: 2.0]
A fallen nurse log slowly becomes soft moss and rich soil over two centuries, cradling new seedlings along its ridge. [PAUSE: 2.2]
Roots hold the earth together in silence, fog drifts through high needles, and everything grows at the unhurried speed of rain and seasons. [PAUSE: 2.4]

Let your own shoulders soften like resting branches in the dark tonight. [PAUSE: 2.0]
Breathe in the cool, quiet air of the forest floor, and let sleep carry you gently through the night. [PAUSE: 3.0]
""",
    },
    {
        "id": "orpheus_constellations",
        "title": "The Night Sky of Greek Myth",
        "category": "Stories & Myth",
        "voice": "bm_george",
        "lang": "en-gb",
        "speed": 0.85,
        "script": """
Before maps were printed on paper or clocks ticked on bedside tables, the night sky was humanity's oldest storybook. [PAUSE: 2.2]
Shepherds resting on warm hillsides in ancient Greece, and sailors steering wooden hulls across the dark Aegean Sea, looked upward into a dome unmarred by city glare and stitched the bright stars into quiet, unforgettable shapes. [PAUSE: 2.4]

High in the northern sky, never dipping below the horizon, turns Ursa Major — the Great Bear — holding the familiar ladle of the seven bright stars. [PAUSE: 2.2]
According to old Greek myth, the nymph Callisto was transformed into a bear and lifted gently by Zeus into the starry north to keep her safe, circling forever around the steady pole star like a watchful guardian of the dark. [PAUSE: 2.4]
Right beside her sweeps Draco, the long winding dragon of stars, curving softly between the two Bears without ever breaking the stillness of the pole. [PAUSE: 2.2]

Across the pale band of the Milky Way gleams a small, delicate cluster of seven blue-white stars called the Pleiades — the Seven Sisters. [PAUSE: 2.2]
To ancient farmers and mariners, their quiet rise in late spring marked the opening of calm sailing seas, and their autumn descent signaled the time to store olives, mend nets, and settle indoors beside the winter hearth. [PAUSE: 2.4]
Even from the darkest hillside, most eyes count six bright points with a faint seventh shimmering just at the edge of sight, inspiring gentle legends across nearly every culture on Earth, from Greece to Japan, where they are called Subaru — gathered together. [PAUSE: 2.6]

In the warm summer sky shines Lyra, anchored by the crisp silver-blue star Vega. [PAUSE: 2.0]
Myth tells that Lyra is the golden harp of Orpheus, whose slow, tender music could calm rough seas, quiet restless winds, and lull fierce beasts into peaceful slumber. [PAUSE: 2.4]
When Orpheus's earthly journeys ended, the Muses lifted his harp carefully into the heavens so its quiet harmony would linger above every summer night. [PAUSE: 2.4]

And when winter cools the air, Orion steps smoothly above the eastern horizon — three even, luminous stars forming his belt, with warm reddish Betelgeuse resting on his shoulder and cool blue-white Rigel glowing at his foot. [PAUSE: 2.4]
Behind him follows Sirius, the brightest star in the entire night sky, sparkling calmly above dark rooftops and snowy fields. [PAUSE: 2.2]

What is most comforting about the constellations is their faithful, unhurried return. [PAUSE: 2.0]
Empires rise and dissolve, cities change their names, and centuries slip past like clouds, yet the same seven sisters, the same silver harp, and the same three belt stars glide smoothly across the dark vault above your window tonight. [PAUSE: 2.6]

Close your eyes and imagine that quiet star-filled dome turning imperceptibly overhead. [PAUSE: 2.0]
You are tucked safely beneath an ancient, familiar sky, with nothing left to navigate until morning. [PAUSE: 3.0]
""",
    },
    {
        "id": "starlight_clockmaker",
        "title": "The Watchmaker of Tidewater Point",
        "category": "Stories & Myth",
        "voice": "nicole70_heart30",
        "lang": "en-us",
        "speed": 0.86,
        "script": """
At the very end of a curving pebble lane, where the salt grass meets the granite cliff of Tidewater Point, stood a small stone cottage with pale blue shutters and a single warm window facing the bay. [PAUSE: 2.4]
Inside lived an old watchmaker named Arthur, whose hands were steady as driftwood and whose workshop smelled faintly of beeswax, cedar shavings, and sweet brass oil. [PAUSE: 2.2]

Arthur had long since stopped repairing hurried city pocket watches. [PAUSE: 1.8]
He had grown tired of instruments that urged people to rush for ferries or count down afternoons. [PAUSE: 2.0]
Instead, along his oak workbench rested gentler curiosities: brass barometers that measured only the approach of rain, wooden music boxes that played half a lullaby, and old harbor tide-clocks built to follow the patient pull of the moon rather than the rush of the sun. [PAUSE: 2.6]

One misty October evening, just as fog began drifting softly over the breakwater, an old harbor master left a tarnished brass tide-clock wrapped in faded sailcloth on Arthur's porch, with a short note tucked into the twine: it has not moved in twenty winters, take all the time you need. [PAUSE: 2.6]

Arthur brewed a quiet pot of chamomile tea, trimmed his green glass workbench lamp low, and lifted the round brass casing carefully onto a square of dark navy felt. [PAUSE: 2.2]
Across its enamel dial were no ordinary hours at all — only gentle painted swells of indigo water, a small silver crescent moon, and two words in faded gold leaf: High Tide and Low Tide. [PAUSE: 2.4]

With a tiny wooden peg and a drop of clear oil, Arthur lifted the back plate. [PAUSE: 2.0]
Nothing inside was broken. [PAUSE: 1.6]
The little brass wheels were simply dusted with dried sea salt and twenty years of quiet waiting. [PAUSE: 2.2]
Outside, distant surf rolled smoothly against the lower stones of the point, five seconds in, nine seconds back, steady as a sleeping breath. [PAUSE: 2.4]

Arthur worked slowly, without hurry. [PAUSE: 1.8]
He brushed each tiny gear tooth clean with a soft sable brush, polished the little balance wheel until it caught the warm green lamplight, and set each pivot gently back into its jeweled cradle. [PAUSE: 2.4]
He did not test it against a standard clock on the wall. [PAUSE: 1.8]
Instead, he opened the cottage window just an inch, listened to the soft sigh of the incoming tide below the cliff, and turned the little silver hand to match the dark water rising over the pebbles. [PAUSE: 2.6]

As he closed the brass back with a muffled click, the tide-clock gave a single, extraordinarily soft tick — slower than any ordinary clock, barely louder than a raindrop settling on a cedar shingle. [PAUSE: 2.4]
It did not hurry the night forward. [PAUSE: 1.8]
It simply kept quiet company with the moon and the sea. [PAUSE: 2.2]

Arthur rinsed his teacup, banked the small peat fire in the grate, and set the gleaming brass tide-clock on the windowsill where the fog light touched its enamel face. [PAUSE: 2.4]
Then he climbed beneath his heavy wool quilt, listening to the distant ocean swell and that faint, unhurried rhythm keeping time with the moon until morning. [PAUSE: 2.6]
Let the same coastal hush settle over your room tonight, gentle as fog rolling across quiet water as you drift into sleep. [PAUSE: 3.0]
""",
    },
    {
        "id": "how_stars_are_born",
        "title": "Inside a Stellar Nursery",
        "category": "Cosmology",
        "voice": "bm_george",
        "lang": "en-gb",
        "speed": 0.85,
        "script": """
If you look closely at the winter constellation of Orion on a clear night, just beneath the three bright stars of his belt sits a faint, misty smudge of pale light. [PAUSE: 2.2]
To the unaided eye it looks like a single soft star wrapped in silk, yet it is actually a vast cloud of cold gas and cosmic dust more than twenty light-years wide: the Orion Nebula, a quiet stellar nursery where new suns are gently taking shape. [PAUSE: 2.6]

Between the stars, space is not completely empty. [PAUSE: 1.8]
Drifting through the spiral arms of our Milky Way are immense molecular clouds — mostly ancient hydrogen left over from the earliest dawn of the universe, threaded with delicate grains of carbon, silicon, and water ice. [PAUSE: 2.4]
Inside the core of these clouds, temperatures hover just ten degrees above absolute zero, and everything moves with unimaginable patience. [PAUSE: 2.2]

For millions of years, a cloud can simply float in silence. [PAUSE: 2.0]
Then, perhaps nudged by the gentle passing ripple of a distant galactic arm, one denser pocket of gas begins to gather softly inward under its own gravity. [PAUSE: 2.4]
Nothing explodes or rushes. [PAUSE: 1.8]
Over hundreds of thousands of quiet years, the pocket draws itself closer, turning slowly like cream stirred once into dark tea, flattening into a wide, luminous disc of swirling dust. [PAUSE: 2.4]

Deep inside the warm center of that disc, pressure rises slowly, grain by grain, century by century, until the heart grows hot enough for hydrogen atoms to merge peacefully into helium. [PAUSE: 2.4]
At that calm threshold, a brand-new star ignites — not with a bang, but with a steady, golden glow that will shine faithfully for billions of years. [PAUSE: 2.4]
Meanwhile, out in the cooler outer rings of leftover dust, tiny grains gently cling together into pebbles, boulders, and eventually whole quiet worlds with oceans, atmospheres, and starry skies of their own. [PAUSE: 2.6]

Nearly five billion years ago, our own Sun was born inside just such a misty nursery, alongside hundreds of sibling stars that have since drifted gently apart across the galaxy. [PAUSE: 2.4]
Even more quietly astonishing is where the heavier elements in that nursery came from. [PAUSE: 2.0]
The oxygen you are breathing right now, the calcium in your bones, and the iron carried calmly through your bloodstream were all forged inside older, long-gone stars that gracefully returned their stardust to the clouds before Earth ever existed. [PAUSE: 2.6]

There is something deeply restful about cosmic time. [PAUSE: 2.0]
Out among the nebulae, a single gentle chapter takes a million years to turn. [PAUSE: 2.0]
Compared to that vast, unhurried rhythm, every tiny worry of a single Tuesday dissolves like mist. [PAUSE: 2.4]

Let yourself drift weightlessly among those soft clouds of starlight tonight. [PAUSE: 2.0]
Slow, ancient, peaceful, and held gently inside the quiet turning of the universe while you sleep. [PAUSE: 3.0]
""",
    },
    {
        "id": "nidra_deep_sleep",
        "title": "Yoga Nidra for Deep Sleep",
        "category": "Yoga Nidra",
        "voice": "bm_george",
        "lang": "en-gb",
        "speed": 0.81,
        "script": """
Welcome to Yoga Nidra for deep, restorative sleep. [PAUSE: 2.8]
Take a quiet moment now to arrange your body so that you feel completely supported. [PAUSE: 2.4]
Let the pillow cradle the weight of your head. [PAUSE: 2.2]
Allow your legs to rest comfortably apart, your feet falling softly outward. [PAUSE: 2.4]
Let your arms rest away from your sides, palms soft, fingers gently curled. [PAUSE: 2.8]
Close your eyes, and know that for the next quiet stretch of time, there is nothing you need to solve, earn, or hold together. [PAUSE: 3.2]

Take one slow, generous breath in through your nose. [PAUSE: 3.2]
And as you breathe out, let your shoulders melt down into the mattress. [PAUSE: 3.4]
One more slow inhale, feeling the ribcage widen gently. [PAUSE: 3.2]
And a long, unhurried exhale, releasing the whole weight of the day. [PAUSE: 3.8]

Now let your breath return to its own natural, effortless rhythm. [PAUSE: 2.8]
Notice the steady points of contact beneath you. [PAUSE: 2.4]
The back of your heels resting downward. [PAUSE: 2.2]
The calves, the backs of your thighs, and the heavy warmth of your pelvis. [PAUSE: 2.8]
Your shoulder blades, the backs of your hands, and the quiet weight of your skull. [PAUSE: 3.0]
The surface beneath you is completely steady. [PAUSE: 2.2]
You do not have to hold yourself up anymore. [PAUSE: 3.4]

Before we move through the body, sense a quiet inner sanctuary inside you — a place of simple safety and ease. [PAUSE: 2.8]
It might be a warm dimly lit room, a quiet forest clearing at dusk, or simply the feeling of being wrapped in a soft blanket. [PAUSE: 3.0]
Know that you can return to this felt sense of safety at any moment. [PAUSE: 3.2]

Now, if it feels natural, welcome a brief, heartfelt intention — your sankalpa — stated silently in the present tense. [PAUSE: 2.8]
Something simple, such as: I am safe, I am whole, and I rest deeply. [PAUSE: 3.2]
Repeat your quiet intention softly to yourself three times, without strain, as if placing a seed gently into warm dark soil. [PAUSE: 5.0]

Now we begin the rotation of consciousness through the body. [PAUSE: 2.4]
You do not need to move any muscle or try to relax. [PAUSE: 2.2]
Simply let your awareness touch each place lightly, like moonlight brushing across still water. [PAUSE: 3.0]

Bring your attention to your right hand. [PAUSE: 2.4]
Sense the right thumb. [PAUSE: 2.0]
Index finger. [PAUSE: 1.8]
Middle finger. [PAUSE: 1.8]
Ring finger. [PAUSE: 1.8]
Little finger. [PAUSE: 2.0]
The palm of the right hand, and the back of the right hand. [PAUSE: 2.4]
Right wrist, forearm, elbow, and upper arm. [PAUSE: 2.6]
The right shoulder, heavy and quiet. [PAUSE: 2.4]
Right side of the chest, right ribs, right waist, and right hip. [PAUSE: 2.8]
Right thigh, knee, shin, and calf. [PAUSE: 2.6]
Right ankle, heel, sole of the foot, and all five toes together. [PAUSE: 3.0]
Feel the entire right side of your body resting heavily and quietly. [PAUSE: 3.6]

Now bring your awareness gently to your left hand. [PAUSE: 2.4]
Sense the left thumb. [PAUSE: 2.0]
Index finger. [PAUSE: 1.8]
Middle finger. [PAUSE: 1.8]
Ring finger. [PAUSE: 1.8]
Little finger. [PAUSE: 2.0]
The palm of the left hand, and the back of the left hand. [PAUSE: 2.4]
Left wrist, forearm, elbow, and upper arm. [PAUSE: 2.6]
The left shoulder, soft and unburdened. [PAUSE: 2.4]
Left side of the chest, left ribs, left waist, and left hip. [PAUSE: 2.8]
Left thigh, knee, shin, and calf. [PAUSE: 2.6]
Left ankle, heel, sole of the foot, and all five toes together. [PAUSE: 3.0]
Feel the entire left side of your body resting heavily and quietly. [PAUSE: 3.6]

Now sense the back of the body as a single warm wave. [PAUSE: 2.4]
Heels, calves, hamstrings, lower back, mid-back, shoulder blades, back of the neck, and the back of the head. [PAUSE: 3.2]
Now sense the front of the body. [PAUSE: 2.2]
Crown of the head, forehead wide and smooth, eyebrows softening apart. [PAUSE: 2.8]
Both eyes resting quietly back in their sockets. [PAUSE: 2.6]
Cheeks, nose, lips, and the jaw gently unhinged, tongue resting softly on the floor of the mouth. [PAUSE: 3.2]
Throat, collarbones, heart center, and the soft rise and fall of the belly. [PAUSE: 3.2]
Now feel the whole body — the entire body at once — resting in quiet stillness. [PAUSE: 4.2]

Let your awareness rest gently on the natural tide of your breath. [PAUSE: 2.8]
Do not change it. Simply notice the belly rising on the inhale, and softening down on the exhale. [PAUSE: 3.2]
Count your breaths backward silently from nine down to one. [PAUSE: 2.6]
Inhale rising, exhale softening — nine. [PAUSE: 3.6]
Inhale rising, exhale softening — eight. [PAUSE: 3.8]
Inhale rising, exhale softening — seven. [PAUSE: 4.0]
If you lose count, smile inwardly — it simply means sleep is already welcoming you. [PAUSE: 4.5]

Now invite the sensation of gentle heaviness throughout the body. [PAUSE: 2.8]
As if your limbs were made of warm stone, sinking comfortably down into the earth. [PAUSE: 3.6]
Now sense the quiet opposite — a soft, effortless weightlessness. [PAUSE: 2.8]
As if your body were floating gently on warm dark water beneath a still night sky. [PAUSE: 3.6]
Rest in the spacious stillness where both heaviness and lightness dissolve together. [PAUSE: 4.0]

Silently remember your heartfelt intention one last time. [PAUSE: 2.8]
I am safe. I am whole. I rest deeply. [PAUSE: 3.8]

There is no need to return or wake from this practice. [PAUSE: 2.8]
Let my voice grow softer and drift away into the background sound. [PAUSE: 3.2]
Let every remaining thought loosen like mist over a quiet lake. [PAUSE: 3.4]
Rest deeply. Sleep well. Goodnight. [PAUSE: 4.5]
""",
    },
    {
        "id": "nidra_resilience",
        "title": "Yoga Nidra for Resilience & Integration",
        "category": "Yoga Nidra",
        "voice": "bm_george",
        "lang": "en-gb",
        "speed": 0.82,
        "script": """
Welcome to Yoga Nidra for resilience and nervous-system integration. [PAUSE: 2.6]
Find a comfortable position lying on your back, or seated with full support behind your head and spine. [PAUSE: 2.6]
Resilience is not the absence of stress or difficulty. [PAUSE: 2.2]
It is the quiet capacity of your nervous system to come home to steadiness, again and again. [PAUSE: 3.0]

Let your eyes close softly, or rest your gaze downward. [PAUSE: 2.4]
Notice the sounds in the room around you, simply arriving and passing without needing any story. [PAUSE: 2.8]
Now shift your attention inward to the solid ground beneath your body. [PAUSE: 2.6]
Feel gravity holding every bone, every joint, and every tired muscle. [PAUSE: 3.0]

Take a slow, unforced inhale through the nose. [PAUSE: 3.0]
And exhale slightly longer, letting the jaw unclench and the shoulders drop half an inch lower. [PAUSE: 3.4]
Again — breathing in calm steadiness. [PAUSE: 3.0]
Breathing out anything your body no longer needs to carry into this hour. [PAUSE: 3.6]

Now call to mind a quiet inner resource — a felt sense of grounding and safety. [PAUSE: 2.6]
It may be a memory of a peaceful place in nature, the warmth of sunlight on your skin, or the quiet presence of someone who cares for you. [PAUSE: 3.0]
Notice where in your body that feeling of ease lives — perhaps a warmth in the chest, or a softening across the belly. [PAUSE: 3.4]
Let that inner sanctuary anchor you throughout our practice. [PAUSE: 3.0]

Now welcome a brief intention for your resilience and integration. [PAUSE: 2.6]
Perhaps: I meet what arises with steadiness and clarity. [PAUSE: 3.0]
Or simply: My nervous system restores itself effortlessly. [PAUSE: 3.2]
Hold that intention lightly, without force, for a few quiet breaths. [PAUSE: 4.2]

Now let awareness travel steadily through the body, integrating each region with quiet presence. [PAUSE: 2.6]
Begin at the mouth — noticing the jaw, tongue, gums, and cheeks softening. [PAUSE: 2.6]
Notice both ears, the temples, the bridge of the nose, and the space behind the eyes. [PAUSE: 2.8]
Feel the forehead widen and smooth out. [PAUSE: 2.6]
Sense the back of the head resting heavily on its support. [PAUSE: 2.8]

Move awareness down the throat and into the right shoulder. [PAUSE: 2.4]
Right upper arm, elbow, forearm, wrist, and palm of the right hand. [PAUSE: 2.8]
All five fingers of the right hand glowing softly with quiet sensation. [PAUSE: 2.8]
Now shift across the collarbones to the left shoulder. [PAUSE: 2.4]
Left upper arm, elbow, forearm, wrist, and palm of the left hand. [PAUSE: 2.8]
All five fingers of the left hand resting open and warm. [PAUSE: 2.8]

Bring awareness into the center of the chest, the upper back, and the steady rhythm of the heart. [PAUSE: 3.0]
Sense the ribs expanding gently to the sides, the solar plexus softening, and the lower belly rising and falling. [PAUSE: 3.0]
Sense the pelvis, heavy and grounded. [PAUSE: 2.6]
Right hip, thigh, knee, calf, ankle, and the entire right foot. [PAUSE: 2.8]
Left hip, thigh, knee, calf, ankle, and the entire left foot. [PAUSE: 2.8]
Now feel the whole body — head to toes, front to back, left and right — resting as one unified, breathing whole. [PAUSE: 4.0]

Now notice your breath moving effortlessly through the nostrils. [PAUSE: 2.6]
Cool air entering on the inhale, warm air releasing on the exhale. [PAUSE: 3.0]
Notice the tiny, peaceful pause at the bottom of each out-breath — a still point where nothing is demanded of you. [PAUSE: 4.2]

Now invite the felt sense of warmth throughout the body — gentle, steady, restorative warmth, as if resting near evening embers. [PAUSE: 3.6]
Now invite the quiet opposite — a clean, refreshing coolness, like clear mountain air across your brow. [PAUSE: 3.6]
Notice how your awareness is wide enough to hold both warmth and coolness, tension and ease, effort and rest, without being overwhelmed by either. [PAUSE: 3.8]

Let your mind picture a tall, deep-rooted tree standing calmly in a twilight meadow. [PAUSE: 2.8]
A breeze passes through its upper leaves, moving them gently, while its trunk stays steady and its roots drink deeply from the cool dark earth below. [PAUSE: 3.6]
Weather passes through the sky, yet the sky itself remains clear, open, and undamaged. [PAUSE: 3.8]

Silently welcome your intention once more, feeling it settle deeply into your cells. [PAUSE: 3.2]
If you are listening at night, allow yourself to drift smoothly from this integrated stillness straight into deep sleep. [PAUSE: 3.2]
If you are resting during the day, take your time — deepen one gentle breath, wiggle your fingers and toes softly, and carry this quiet resilience with you into the hours ahead. [PAUSE: 4.2]
""",
    },
    {
        "id": "nidra_personal_restoration",
        "title": "Personal Restoration & Nervous System Reset (NSDR)",
        "category": "Yoga Nidra",
        "voice": "nicole70_heart30",
        "lang": "en-us",
        "speed": 0.83,
        "script": """
Welcome to Personal Restoration — a quiet non-sleep deep rest reset for mind and body. [PAUSE: 2.6]
Whether your day has been loud, demanding, or mentally crowded, give yourself permission to step completely off the clock for these next quiet minutes. [PAUSE: 2.8]

Settle back comfortably and allow your eyelids to close. [PAUSE: 2.4]
Take a gentle double inhale through your nose — one full breath, followed by a tiny extra sip of air at the top. [PAUSE: 3.0]
And now sigh out slowly through softened lips, letting all muscular holding dissolve. [PAUSE: 3.6]
Once more — a calm double inhale through the nose. [PAUSE: 2.8]
And a long, quiet exhale, letting the chest soften downward. [PAUSE: 3.6]

Feel the full weight of your body giving itself over to gravity. [PAUSE: 2.6]
Unclench the hinges of your jaw. [PAUSE: 2.4]
Let the tongue drop gently away from the roof of your mouth. [PAUSE: 2.6]
Soften the small muscles around the corners of your eyes. [PAUSE: 2.8]
Let your shoulders widen and sink back away from your ears. [PAUSE: 3.0]

Now let your attention sweep smoothly through the body like warm sunlight moving across a quiet floor. [PAUSE: 2.6]
Notice the crown of the head and the scalp relaxing. [PAUSE: 2.4]
The brow, eyelids, cheeks, and throat softening. [PAUSE: 2.6]
Notice both shoulders, heavy and warm. [PAUSE: 2.6]
Both upper arms, elbows, forearms, wrists, and palms resting completely still. [PAUSE: 3.0]
Notice the heart space and lungs moving easily without your effort. [PAUSE: 2.8]
Notice the abdomen softening, releasing any hidden knot of urgency. [PAUSE: 3.0]
Notice the lower back, hips, thighs, knees, calves, and the soles of both feet. [PAUSE: 3.2]

Feel the quiet hum of aliveness inside the stillness of your whole body. [PAUSE: 3.6]
Notice that even when you do absolutely nothing, your body knows exactly how to repair, recalibrate, and restore its own energy. [PAUSE: 3.4]

Rest your attention on five slow, effortless exhales. [PAUSE: 2.4]
Let each out-breath carry you a little deeper into quiet restoration. [PAUSE: 3.8]
Five. [PAUSE: 3.8]
Four. [PAUSE: 3.8]
Three. [PAUSE: 3.8]
Two. [PAUSE: 4.0]
One. [PAUSE: 4.5]

Stay nestled in this clear, unhurried quiet for a few timeless moments. [PAUSE: 4.5]
Nothing to chase. Nothing to fix. Simply restoring from the inside out. [PAUSE: 4.2]

When you are ready, you may either stay here and drift smoothly into sleep, or begin to invite one deeper breath into the lungs — feeling refreshed, clear-headed, and quietly restored. [PAUSE: 4.0]
""",
    },
    {
        "id": "savasana_winddown",
        "title": "Savasana — Post-Yoga Grounding & Release",
        "category": "Meditation",
        "voice": "nicole70_heart30",
        "lang": "en-us",
        "speed": 0.82,
        "script": """
Come into Savasana — resting flat on your back, letting your whole practice settle into stillness. [PAUSE: 2.8]
Allow your feet to open naturally toward the edges of the mat or mattress. [PAUSE: 2.4]
Turn your palms gently upward so the chest and collarbones remain open and unhurried. [PAUSE: 2.8]
Tuck your chin just a fraction of an inch so the back of your neck stays long and soft. [PAUSE: 2.8]

Take one deep, spacious breath in, feeling the echo of movement across your body. [PAUSE: 3.2]
And as you exhale, surrender every last trace of effort. [PAUSE: 3.6]
In yoga, Savasana is not an afterthought. [PAUSE: 2.2]
It is where the body absorbs the quiet wisdom of everything you just practiced. [PAUSE: 3.0]

Notice the heels resting heavily against the floor. [PAUSE: 2.6]
Let the ankles soften and the calves melt downward. [PAUSE: 2.6]
Let the backs of the knees open and the thighs grow warm and heavy. [PAUSE: 2.8]
Feel the pelvis settle like a wide bowl resting on solid earth. [PAUSE: 3.0]
Allow the lower belly to soften completely — no holding, no shaping the breath. [PAUSE: 3.2]

Feel the shoulder blades spread gently across the ground. [PAUSE: 2.8]
Let the upper arms, elbows, and wrists sink down with zero resistance. [PAUSE: 2.8]
Notice the subtle warmth or tingling in the palms of your hands and the tips of your fingers. [PAUSE: 3.2]
Soften the throat, soften the jaw, and let the eyes grow quiet and dark behind closed lids. [PAUSE: 3.4]

Now let go of controlling the breath altogether. [PAUSE: 2.8]
Allow yourself to be breathed — effortlessly, quietly, like gentle waves brushing a dark shore. [PAUSE: 4.0]
Every inhale arrives on its own. [PAUSE: 3.2]
Every exhale leaves on its own. [PAUSE: 3.8]

Rest here in open, spacious stillness. [PAUSE: 4.5]
Nothing left to stretch, nothing left to balance, nothing left to prove. [PAUSE: 4.0]
Only the quiet earth beneath you, the soft air around you, and the deep calm settling through every cell. [PAUSE: 4.5]
Rest as long as you wish. [PAUSE: 4.5]
""",
    },
    {
        "id": "meditation_body_scan",
        "title": "Classic Deep Body Scan Meditation",
        "category": "Meditation",
        "voice": "bm_george",
        "lang": "en-gb",
        "speed": 0.83,
        "script": """
Settle into stillness for a classic, grounded body scan meditation. [PAUSE: 2.6]
Whether you are lying down for sleep or sitting quietly at the end of the evening, let your posture feel dignified yet completely at ease. [PAUSE: 2.8]
Allow your eyes to close, and bring a warm, curious attention to the simple fact of being inside your body right now. [PAUSE: 3.0]

Start by noticing the breath moving gently in and out of the body. [PAUSE: 2.8]
No need to breathe deeply or force calm. [PAUSE: 2.2]
Simply notice each inhale arriving, and each exhale letting go. [PAUSE: 3.2]

Now guide your attention all the way up to the crown of your head. [PAUSE: 2.6]
Notice any sensation there — warmth, coolness, lightness, or simply quiet space. [PAUSE: 2.8]
Let awareness drift down across your forehead, smoothing away the day's concentration. [PAUSE: 2.8]
Feel the eyelids resting gently together, the muscles around the eyes loosening. [PAUSE: 2.8]
Soften the cheeks, the nostrils, and the jaw, allowing a tiny space between your upper and lower teeth. [PAUSE: 3.2]

Let your attention glide down the neck and across the tops of both shoulders. [PAUSE: 2.8]
So much of our unspoken tension gathers right here. [PAUSE: 2.4]
With your next exhale, invite the shoulders to drop and soften without force. [PAUSE: 3.4]

Notice both arms at once — upper arms, elbows, forearms, wrists, and hands. [PAUSE: 3.0]
Feel the warmth resting inside your palms. [PAUSE: 2.8]

Now bring warm awareness into the chest and upper back. [PAUSE: 2.6]
Feel the gentle rise and fall of the ribcage, sheltering the steady beat of your heart. [PAUSE: 3.2]
Let attention travel downward into the abdomen and lower back. [PAUSE: 2.8]
Allow the belly to be completely soft, rising easily as breath enters and settling quietly as breath leaves. [PAUSE: 3.4]

Now sense the hips and pelvis resting heavily against your support. [PAUSE: 2.8]
Move smoothly down through both thighs, noticing the weight of the muscles letting go. [PAUSE: 2.8]
Notice both knees, shins, and calves softening downward. [PAUSE: 2.8]
Finally, bring attention to both ankles, heels, arches, and all ten toes. [PAUSE: 3.2]

Now widen your awareness to hold the entire body at once — from the soles of your feet to the crown of your head. [PAUSE: 3.6]
Breathing quietly, resting steadily, completely anchored in the present moment. [PAUSE: 4.0]
If thoughts drift by, let them pass like distant traffic outside a quiet window, and gently return to the steady feel of the body breathing. [PAUSE: 4.2]
Rest peacefully. [PAUSE: 4.5]
""",
    },
    {
        "id": "meditation_478_anxiety",
        "title": "4-7-8 Breath & Quiet Mind Meditation",
        "category": "Meditation",
        "voice": "nicole70_heart30",
        "lang": "en-us",
        "speed": 0.83,
        "script": """
Welcome to 4-7-8 Breath and Open Awareness — a calm reset for a busy, racing mind. [PAUSE: 2.6]
When thoughts feel fast and loud at night, arguing with them only wakes the brain up further. [PAUSE: 2.4]
Instead, we gently signal safety directly through the breath, letting your nervous system shift gears on its own. [PAUSE: 3.0]

Let your shoulders drop and your eyes close softly. [PAUSE: 2.4]
We will move through four unhurried rounds of 4-7-8 breathing together — inhaling gently for four, resting softly for seven, and exhaling slowly for eight. [PAUSE: 2.8]
If any count ever feels too long, simply shorten it so your breath stays smooth and effortless. [PAUSE: 2.6]

Let's begin by exhaling completely through softly parted lips. [PAUSE: 3.0]

Round one. Inhale quietly through your nose — two, three, four. [PAUSE: 1.4]
Hold gently — two, three, four, five, six, seven. [PAUSE: 1.4]
Exhale slowly and smoothly — two, three, four, five, six, seven, eight. [PAUSE: 2.4]

Round two. Inhale softly — two, three, four. [PAUSE: 1.4]
Rest gently at the top — two, three, four, five, six, seven. [PAUSE: 1.4]
Exhale long and unhurried — two, three, four, five, six, seven, eight. [PAUSE: 2.6]

Round three. Inhale calmly — two, three, four. [PAUSE: 1.4]
Hold softly without tension — two, three, four, five, six, seven. [PAUSE: 1.4]
Exhale completely, shoulders melting — two, three, four, five, six, seven, eight. [PAUSE: 2.8]

Final round. Inhale smoothly — two, three, four. [PAUSE: 1.4]
Rest in the stillness — two, three, four, five, six, seven. [PAUSE: 1.4]
And release a long, soft exhale — two, three, four, five, six, seven, eight. [PAUSE: 3.4]

Now release all counting and let your breath settle into its own quiet rhythm. [PAUSE: 3.0]
Notice how much slower the room already feels. [PAUSE: 2.8]

For these remaining quiet minutes, rest in simple open awareness. [PAUSE: 2.6]
Imagine your mind is a wide night sky above a calm valley. [PAUSE: 2.8]
Whenever a thought, memory, or tomorrow's plan floats into view, you do not need to push it away or climb aboard it. [PAUSE: 2.8]
Simply notice it — ah, a thought — and let it drift slowly across the wide sky like a soft evening cloud. [PAUSE: 3.6]

Every sound, every breath, every passing thought comes and goes on its own. [PAUSE: 3.2]
And underneath all of it, your awareness remains calm, spacious, and unbothered. [PAUSE: 3.8]
Let yourself sink into that quiet sky now, safe and unhurried, as sleep gathers softly around you. [PAUSE: 4.5]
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
