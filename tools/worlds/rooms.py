"""Original stereo sound design. Run from the project root with NumPy, SciPy and FFmpeg."""
from pathlib import Path
import subprocess
import numpy as np
from scipy import signal

SR = 24000
TAU = np.pi * 2
rng = np.random.default_rng(67303)
uniform = rng.uniform
sin = np.sin


def times(duration):
    return np.arange(round(duration*SR)) / SR


def band(t, low, high):
    filt = signal.butter(2, [low, high], fs=SR, btype="bandpass", output="sos")
    wave = signal.sosfilt(filt, rng.standard_normal(len(t)))
    return wave / np.std(wave)


def add(at, wave, pan=0):
    # Constant power panning, with small interaural delays for off-centre sounds.
    angle = (1 + pan)*np.pi/4
    offset = round(float(np.mean(pan))*.00052*SR)
    for ch, gain in enumerate((np.cos(angle), sin(angle))):
        start = round(at*SR) + max(0, offset if ch == 0 else -offset)
        count = min(len(track)-start, len(wave))
        if count > 0:
            track[start:start+count, ch] += (wave*gain)[:count]


def wash(t, low, high, level, pan=0, at=0):
    # Common centre under a diffuse stereo field. Slow random fluctuations.
    wave = band(t, low, high)
    for side in (-1, 1):
        mod = .85 + .12*sin(t*uniform(.23,.49)) + .1*sin(t*uniform(.07,.18)+side)
        add(at, (.55*wave + .74*band(t, low, high))*level*mod, side*.63 + pan)


def phase(freq):
    return TAU/SR * np.cumsum(freq)


def env(t):
    return sin(np.pi*t/t[-1])**2


def drop(at, freq, pan, strength, bubble=False):
    t = times(.19)
    # A short pitched resonance decays into the window or water.
    sweep = freq*(1 + (.29 if bubble else .018)*(1-np.exp(-t*49)))
    wave = sin(phase(sweep)) + .24*sin(phase(sweep*1.58))
    if not bubble:
        wave += .53*band(t, 750, 3700)*np.exp(-t*54)
    add(at, strength*wave*(1-np.exp(-t*700))*np.exp(-t*(34 if bubble else 55)), pan)


def ember(at, strength, pan, decay):
    t = times(.31)
    wave = .63*band(t, 360, 1850) + .28*band(t, 1800, 5100)
    wave += sin(TAU*uniform(150,375)*t)*.82
    add(at, wave*strength*np.exp(-t*decay)*(1-np.exp(-t*830)), pan)


def train(at, direction=1):
    t = times(15)
    # Muted rail vibration, paired wheel joints and receding electric motor.
    pan = direction*.82*np.tanh(.31*(t-7))
    motor = phase(131 - 7*pan*direction + 1.6*sin(t*.37))
    body = .51*band(t, 58, 178) + .32*band(t, 286, 615)
    body += .38*sin(motor) + .24*sin(motor*2.005) + .115*sin(motor*4.02)
    add(at, body*env(t), pan)
    u = times(.53)
    for beat in np.arange(1.6, 13.4, .92):
        for j in (0, .16):
            wave = band(u, 108, 570) + .24*band(u, 564, 1500)
            add(at+beat+j, wave*1.7*np.exp(-u*11)*(1-np.exp(-u*74)) *
                sin(np.pi*beat/15)**2, direction*.69*np.tanh(.33*(beat-7)))


def whale(at, start, peak, end, side):
    t = times(8.9)
    curve = np.interp(t,[0,1.8,3.4,6.9,8.9],[start,peak*.98,peak,end*1.08,end])
    phi = phase(curve + 1.45*sin(t*5.1) + .7*sin(t*11.5))
    song = sin(phi) + .36*sin(2*phi+.8*sin(t)) + .135*sin(3*phi) + .057*sin(5*phi)
    song *= env(t)**.83 * (.83+.11*sin(3*t)+.05*band(t, 50, 182))
    add(at, song, side*.68*sin(.26*t-1.18))
    # Diffuse decaying reflections in the water.
    for delay in np.geomspace(.085, 3, 24):
        add(at+delay, song*.12*np.exp(-delay*.93), uniform(-.95,.95))


def room(world, t):
    if world == "midnight_tokyo":
        wash(t, 58, 234, .30)
        wash(t, 270, 1240, .20)
        wash(t, 950, 4900, .103*(1+.15*sin(.23*t)))
        wash(t, 4600, 8550, .034)
        for _ in range(1830):
            drop(uniform(0, t[-1]), uniform(560,2950), uniform(-.96,.96), uniform(.08,.88))
        for at in [9,33,62,84]:
            u = times(12)
            add(at, env(u)*(.34*band(u, 88, 340)+.10*band(u, 500, 1160)), .7*sin(u*.29-1.57))
    elif world == "norwegian_cabin":
        wash(t, 59, 181, .29*(1+.23*sin(.91*t)), .25)
        wash(t, 180, 823, .136, .28)
        wash(t, 1050, 4500, .042*(1+.35*sin(1.05*t)), .21)
        wash(t, 235, 390, .113*(1+.43*sin(t*.28)), -.29)
        for _ in range(370):
            at = uniform(0,t[-1])
            for j in range(rng.integers(1,5)):
                ember(at+j*uniform(.04,.17), uniform(.1,1.13), uniform(.09,.81), uniform(34,119))
        for _ in range(280):
            drop(uniform(0, t[-1]), uniform(472,1020), uniform(-.9,-.18), uniform(.05,.29))
    else:
        swell = .73+.21*sin(t*.43)+.09*sin(t*.71)
        wash(t, 45, 144, .39*swell)
        wash(t, 148, 349, .177*(1.5-swell))
        wash(t, 346, 945, .066*swell)
        for i, freq in enumerate([110, 164.81, 220.32, 329.6]):
            add(0, (.109/(1+i*.52))*sin(TAU*freq*t+.41*sin(t*.57))*(.59+.38*sin(.17*t+i)), .54*sin(.11*t+i))
        for _ in range(32):
            at = uniform(0,t[-1])
            side = uniform(-.89,.89)
            for j in range(rng.integers(2,8)):
                drop(at+j*uniform(.09,.38), uniform(280,966), side, uniform(.031,.24), True)


def cue(world, num):
    if world == "midnight_tokyo":
        if num == 2:
            u = times(10)
            wash(u, 680, 2950, .18*env(u), -.19, 1)
            for at, freq in [(4.56,935),(4.82,795),(5.1,1051),(7.2,824)]:
                drop(at, freq, -.52, 1.16)
        else:
            train(1, 1 if num == 1 else -1)
    elif world == "norwegian_cabin":
        if num == 1:
            u = times(4.3)
            wash(u, 79, 349, .27*env(u), .31, .55)
            for at in [.95,1.8,1.92,2.1,2.35,3.03,3.12,3.6,4.23,4.89]:
                ember(at, uniform(.59,1.53), uniform(.26,.6), uniform(13,37))
        elif num == 2:
            u = times(11)
            wash(u, 106, 483, .43*env(u), -.32, .4)
            wash(u, 650, 1730, .12*env(u), -.22, .4)
            v = times(2.8)
            add(4.7, band(v, 103, 813)*env(v)*.68, -.58)
        else:
            u = times(3.9)
            phi = phase(163+14*sin(u*.98)+2*sin(8*u))
            add(2.45, (.5*sin(phi)+.21*sin(phi*2.08)+.29*band(u, 78, 244))*env(u)*
                (.51+.49*sin(phase(14+7*sin(u*2)))), -.16)
            for at in [3.21,3.64,4.45]:
                ember(at, .7, -.32, 15)
    elif num == 2:
        u = times(10)
        wash(u, 92, 257, .18*env(u), -.09, 1)
        for i in range(56):
            drop(uniform(1.5,9), uniform(402,1280), -.45+i/80, uniform(.17,.63), True)
    elif num == 1:
        whale(0, 123, 218, 98, 1)
        whale(5.8, 103, 142, 91, -1)
    else:
        whale(1.65, 187, 245, 156, -1)


def export(path, samples, lufs):
    # Apply a constant gain per file so quiet passages stay quiet.
    raw = (samples / np.max(np.abs(samples))*.85).astype("<f4").tobytes()
    read = ["ffmpeg", "-hide_banner", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-"]
    log = subprocess.run(read + ["-af","ebur128","-f","null","-"], input=raw, capture_output=True, check=True).stderr
    level = float(log.decode().rsplit("I:", 1)[1].split()[0])
    gain = min(-3.5, lufs-level)
    print(path, "LUFS", round(level+gain,1))
    subprocess.run(read+["-loglevel","error","-y","-af",f"volume={gain}dB","-b:a","112k",str(path)],input=raw,check=True)


for name in ("midnight_tokyo","norwegian_cabin","underwater_hotel"):
    folder = Path("audio") / name
    folder.mkdir(parents=True,exist_ok=True)
    timeline = times(102)
    track = np.zeros((len(timeline),2))
    room(name,timeline)
    # Join across a six-second equal-power overlap, retaining both channels.
    n = 6*SR
    angle = np.linspace(0,np.pi/2,n)[:,None]
    track[:n] = track[-n:]*np.cos(angle)+track[:n]*sin(angle)
    export(folder/"room.mp3", track[:-n], -22)
    for number in (1,2,3):
        track = np.zeros((17*SR,2))
        cue(name,number)
        export(folder/f"cue_{number}.mp3", track, [-23,-26,-28][number-1])
