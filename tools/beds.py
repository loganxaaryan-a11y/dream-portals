"""Reproduce the four loopable iOS beds. Requires numpy, scipy and ffmpeg."""
from pathlib import Path
import numpy as np
from scipy import signal
import subprocess
base = Path(__file__).resolve().parents[1] / 'ios' / 'Beds'
base.mkdir(exist_ok=True)
rng = np.random.default_rng(8317)
fs, duration = 24000, 24
n=fs*duration
t=np.arange(n)/fs
def sine(freq, phase=0):
    return np.sin(2*np.pi*freq*t+phase)
def noise(low, high):
    # Circular filtering in frequency space keeps the noise continuous across the join.
    freq = np.fft.rfftfreq(n,1/fs)
    mag=np.abs(signal.sosfreqz(signal.butter(3,[low,high],fs=fs,btype='bandpass',output='sos'), worN=freq, fs=fs)[1])
    x = np.fft.irfft(mag*np.fft.rfft(rng.standard_normal(n)))
    return x / np.std(x)
def bed(name):
    air=noise(80,950)
    if name=='cabin':
        ticks=np.zeros(n)
        for k in range(21):
            for gap in (0,.16):
                i=int(fs*(k*duration/21+gap))
                u=t[:int(.14*fs)]
                ticks[i:i+len(u)]+=np.exp(-u*35)*np.sin(2*np.pi*(160-110*u)*u)*.32
        return .42*noise(48,180)+.12*air+.2*sine(84)+.06*sine(126)+ticks
    if name=='rain':
        return .36*air+.14*noise(500,3100)+.035*noise(3100,6200)+.08*noise(900,1300)*noise(10,23)
    if name=='tide':
        surge=((sine(3/duration+.0, .3)+1)*.5)**2
        return .38*noise(46,240)*(.6+surge)+(.12+.42*surge)*air+.1*noise(600,2400)*surge
    return .38*noise(46,144)+.06*air+.16*sine(110,.2)+.085*sine(165,.1)+.068*sine(220,.1)*(1+.3*sine(1/8))
for name in ['cabin','rain','tide','orbit']:
    mono=bed(name)
    audio=np.column_stack([mono*.8+bed(name)*.2 for i in range(2)])
    audio=audio*(.067/np.std(audio))
    assert np.abs(audio).max()<.8
    subprocess.run(['ffmpeg','-y','-v','error','-f','f32le','-ar',str(fs),'-ac','2','-i','pipe:0','-c:a','aac','-b:a','64k',str(base/(name+'.m4a'))],input=audio.astype('<f4').tobytes(),check=True)
