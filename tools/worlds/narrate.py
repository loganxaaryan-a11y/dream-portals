"""Render the Night Windows scripts with the existing Moon Bus narrator."""
from pathlib import Path
import subprocess
import numpy as np
from kokoro_onnx import Kokoro

RATE = 24000
voice = Kokoro("kokoro-v1.0.onnx", "voices-v1.0.bin")


def narrate(text):
    samples, rate = voice.create(text, voice="af_nicole", speed=0.78, lang="en-us")
    assert rate == RATE and np.isfinite(samples).all() and np.abs(samples).max() > .01
    duration = len(samples) / rate
    assert .65 < len(text.split()) / duration < 4.2, text
    edge = np.linspace(0, 1, 720)
    samples[:720] *= edge
    samples[-720:] *= edge[::-1]
    return samples


for script in sorted(Path(__file__).parent.glob("*.txt")):
    folder = Path("audio") / script.stem
    folder.mkdir(exist_ok=True, parents=True)
    parts = script.read_text().strip().split("\n\n")
    names = ["departure_1"] + [f"drift_{n:02}" for n in range(1, 15)] + ["lucid_seed_1"]
    for name, paragraph in zip(names, parts, strict=True):
        pieces = [np.zeros(7200)]
        for i, line in enumerate(paragraph.splitlines()):
            if i:
                pieces.append(np.zeros(int((1.6 + .29 * i) * RATE)))
            pieces.append(narrate(line))
        pieces.append(np.zeros(10080))
        track = np.concatenate(pieces).astype("<f4")
        print(script.stem, name, round(len(track)/RATE, 2), flush=True)
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(RATE),
                        "-ac", "1", "-i", "-", "-af",
                        "highpass=f=62,lowpass=f=9800,loudnorm=I=-24:TP=-4:LRA=9",
                        "-ar", str(RATE), "-b:a", "64k", str(folder / (name+".mp3"))],
                       input=track.tobytes(), check=True)
