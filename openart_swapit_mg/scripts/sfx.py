"""Synthesised UI sounds, 48 kHz stereo, 6.0 s. Stem = SFX only; mix = levelled for under-music use."""
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt
SR = 48000; N = int(6.0 * SR)
rng = np.random.default_rng(7)
OUT = '/home/user/Testing-and-Spam-/openart_swapit_mg'
def bp(x, lo, hi, o=2): return sosfilt(butter(o, [lo, hi], 'bp', fs=SR, output='sos'), x)
def place(buf, snd, t, pan=0.0):
    i = int(round(t * SR)); n = min(len(snd), len(buf) - i)
    l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
    buf[i:i + n, 0] += snd[:n] * l * 1.414; buf[i:i + n, 1] += snd[:n] * r * 1.414

def click():
    n = int(0.045 * SR); t = np.arange(n) / SR
    noise = bp(rng.standard_normal(n), 2500, 7500) * np.exp(-t / 0.0028)
    tick = np.sin(2 * np.pi * 2100 * t) * np.exp(-t / 0.006) * 0.55
    body = np.sin(2 * np.pi * 520 * t) * np.exp(-t / 0.010) * 0.35
    s = noise * 0.9 + tick + body
    return s / np.abs(s).max()

def swish(dur):
    n = int(dur * SR); t = np.arange(n) / SR
    x = rng.standard_normal(n)
    lo = bp(x, 900, 3200, 2); hi = bp(x, 3000, 9000, 2)
    k = t / dur
    s = lo * (1 - k) * 0.8 + hi * (0.4 + 0.6 * k)
    env = np.sin(np.pi * np.clip(k, 0, 1)) ** 1.6
    s = s * env
    return s / np.abs(s).max()

def tick():
    n = int(0.018 * SR); t = np.arange(n) / SR
    s = bp(rng.standard_normal(n), 3000, 9000) * np.exp(-t / 0.0016) + np.sin(2 * np.pi * rng.uniform(2600, 3400) * t) * np.exp(-t / 0.003) * 0.4
    return s / np.abs(s).max()

def pop():
    n = int(0.09 * SR); t = np.arange(n) / SR
    f = 950 * np.exp(-t / 0.02) + 420
    ph = 2 * np.pi * np.cumsum(f) / SR
    s = np.sin(ph) * (1 - np.exp(-t / 0.0015)) * np.exp(-t / 0.022)
    return s / np.abs(s).max()

db = lambda d: 10 ** (d / 20)
stem = np.zeros((N, 2))
for t in (1.0, 2.0, 3.5):
    place(stem, click() * db(-14), t)
sw = swish(0.70) * db(-26)                 # brush swish 2.6-3.3 s, pans left to right with the stroke
i0 = int(2.6 * SR); n = len(sw); pan = np.linspace(-0.45, 0.45, n)
stem[i0:i0 + n, 0] += sw * np.cos((pan + 1) * np.pi / 4) * 1.414
stem[i0:i0 + n, 1] += sw * np.sin((pan + 1) * np.pi / 4) * 1.414
txt = 'Replace the marked area with attached'
for k in range(len(txt)):
    t = 4.3 + k / len(txt) * 1.0
    if txt[k] == ' ': lvl = -31
    else: lvl = -27 + rng.uniform(-2, 1.5)
    place(stem, tick() * db(lvl), t + rng.uniform(0, 0.004), pan=rng.uniform(-0.15, 0.15))
place(stem, pop() * db(-18), 5.4)
peak = 20 * np.log10(np.abs(stem).max())
sf.write(f'{OUT}/SwapIt_UI_sfx_stem.wav', stem.astype(np.float32), SR, subtype='PCM_24')
sf.write('work/sfx_mix.wav', stem.astype(np.float32), SR, subtype='PCM_24')
import pyloudnorm as pyln
print('peak dBFS', round(peak, 1), 'integrated LUFS', round(pyln.Meter(SR).integrated_loudness(stem), 1))
