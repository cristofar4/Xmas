# A small box of home-made sounds. Everything here is synthesised, apart from a few public domain (CC0) drum hits.
import numpy as np, soundfile as sf, os
from scipy.signal import butter, sosfilt, sosfiltfilt, fftconvolve, stft, istft, resample_poly
SR = 48000; rng = np.random.default_rng(3); LIB = '/usr/share/sonic-pi/samples/'
T = lambda d: np.arange(int(d * SR)) / SR
def filt(x, kind, f, order=2, zero=False): s = butter(order, np.array(f) / (SR / 2), kind, output='sos'); return (sosfiltfilt if zero else sosfilt)(s, x, axis=0)
hp = lambda x, f, o=2: filt(x, 'high', f, o); lp = lambda x, f, o=2: filt(x, 'low', f, o); bp = lambda x, a, b, o=2: filt(x, 'band', [a, b], o)
noise = lambda d: rng.standard_normal(int(d * SR))
def env(d, a=.002, k=6.0): t = T(d); return np.minimum(1, t / a) * np.exp(-k * t / d)
def fade(x, i=.002, o=.01): n, m = int(i * SR), int(o * SR); x = x.copy(); x[:n] *= np.linspace(0, 1, n); x[-m:] *= np.linspace(1, 0, m); return x
def norm(x, p=1.0): return x * p / (np.abs(x).max() + 1e-9)
_c = {}
def smp(name, rate=1.0):
    if name not in _c:
        x, sr = sf.read(LIB + name + '.flac', always_2d=True); x = x.mean(1)
        if sr != SR: x = resample_poly(x, SR, sr)
        _c[name] = norm(x)
    x = _c[name]
    if rate != 1: x = np.interp(np.arange(0, len(x) - 1, rate), np.arange(len(x)), x)
    return x
def sweep(d, f0, f1, k=5): t = T(d); f = f1 + (f0 - f1) * np.exp(-k * t / d * 3); return np.sin(2 * np.pi * np.cumsum(f) / SR)
def kick(p=1.0): d = .42; x = sweep(d, 185, 46, 5.5) * env(d, .001, 5.2); x += .35 * hp(noise(d), 2500) * env(d, .0005, 70); x = np.tanh(x * 2.1) * .8; s = smp('bd_haus'); x[:min(len(x), len(s))] += .38 * s[:len(x)]; return norm(fade(x, .0005, .05), p)
def snare(p=1.0): d = .34; x = .55 * np.sin(2 * np.pi * 186 * T(d)) * env(d, .001, 16) + .4 * np.sin(2 * np.pi * 331 * T(d)) * env(d, .001, 22) + .8 * hp(noise(d), 1400) * env(d, .001, 8); s = smp('sn_dolf'); n = min(len(x), len(s)); x[:n] += .8 * s[:n]; s = smp('perc_snap'); n = min(len(x), len(s)); x[:n] += .5 * s[:n]; return norm(fade(np.tanh(x * 1.4)), p)
def hat(p=1.0, d=.05): t = T(d); x = sum(np.sign(np.sin(2 * np.pi * f * t + i)) for i, f in enumerate((2050, 3110, 4170, 5370, 6790, 8310))) / 6 + noise(d); return norm(hp(x, 7600, 4) * env(d, .0008, 6), p)
def shake(p=1.0, d=.07): e = np.sin(np.pi * np.linspace(0, 1, int(d * SR)) ** .7) ** 2; return norm(bp(noise(d), 5200, 11500) * e, p)
def boom(d=2.4, f0=110, f1=31, p=1.0, dirt=1.8): x = sweep(d, f0, f1, 7) * env(d, .002, 4.2); x = np.tanh(x * dirt); x += .3 * lp(noise(d), 160) * env(d, .002, 9); x += .16 * bp(noise(d), 300, 2200) * env(d, .001, 40); return norm(fade(x, .001, .2), p)
def sub(m, d, p=1.0): f = 440 * 2 ** ((m - 69) / 12); t = T(d); ph = 2 * np.pi * np.cumsum(f * (1 + 1.6 * np.exp(-t / .018))) / SR; x = np.tanh(np.sin(ph) * 1.7) + .12 * np.sin(2 * ph) + .06 * np.sin(3 * ph); return norm(fade(x * np.minimum(1, t / .003) * np.exp(-t * 1.1 / d), .001, .03), p)
def whoosh(d=.6, f0=300, f1=3200, peak=.6, width=.55, p=1.0, air=.25, down=False):  # noise pushed through a moving window
    x = noise(d + .1); f, t, Z = stft(x, SR, nperseg=1024, noverlap=768); u = np.clip(t / d, 0, 1); c = np.interp(u, [0, peak, 1], [f0, f1, f0 * .7 if not down else f1 * .5]); L = np.log(np.maximum(f, 20))[:, None]; g = np.exp(-((L - np.log(c)[None]) / width) ** 2) + air * np.exp(-((L - np.log(c * 3)[None]) / (width * 1.2)) ** 2)
    a = np.where(u < peak, (u / peak) ** 2.2, np.exp(-(u - peak) / (1 - peak + 1e-6) * 3.4)); _, y = istft(Z * g * a[None], SR, nperseg=1024, noverlap=768); return norm(fade(y[:int(d * SR)], .01, .04), p)
def riser(d=1.0, p=1.0, f0=220, oct=2.2): t = T(d); u = t / d; x = hp(noise(d), 500) * u ** 2.4 * .5; ph = 2 * np.pi * np.cumsum(f0 * 2 ** (oct * u ** 1.4)) / SR; s = sum(np.sin(ph * (1 + .004 * i) * m) / m for i, m in enumerate((1, 1.003, 2, 3.01, 4))); x += .22 * s * u ** 2; w = .6 + .4 * np.sin(2 * np.pi * np.cumsum(6 + 22 * u) / SR); return norm(fade(x * w, .02, .006), p)
def tink(f=2600, d=.7, p=1.0, bright=1.0): t = T(d); x = sum(a * np.sin(2 * np.pi * f * r * t + r) * np.exp(-t * k / d) for r, a, k in ((1, 1, 6), (2.76, .5 * bright, 9), (5.4, .28 * bright, 14), (8.93, .12 * bright, 22)) if f * r < 20000); return norm(fade(x, .0008, .02), p)
def tine(m, d=1.8, p=1.0): f = 440 * 2 ** ((m - 69) / 12); t = T(d); x = sum(a * np.sin(2 * np.pi * f * r * t) * np.exp(-t * 5.2 / (d * k)) for r, a, k in ((1, 1, 1), (2, .3, .55), (3.01, .13, .32), (5.43, .13, .1), (8.9, .06, .05)) if f * r < 18000); x[:240] += .12 * hp(noise(.005), 4000)[:240] * np.linspace(1, 0, 240); return norm(fade(x, .001, .05), p)
def tick(f=1800, d=.05, p=1.0, q=8): x = bp(noise(d), f * (1 - .5 / q), min(f * (1 + .5 / q), 21000)) * env(d, .0004, 9); return norm(x, p)
def wood(f=900, d=.09, p=1.0): t = T(d); x = (np.sin(2 * np.pi * f * t) + .5 * np.sin(2 * np.pi * f * 2.42 * t) + .25 * np.sin(2 * np.pi * f * 4.1 * t)) * np.exp(-t * 60) + .3 * hp(noise(d), 2000) * np.exp(-t * 400); return norm(fade(x, .0004, .01), p)
def crunch(p=1.0, d=.32):
    x = np.zeros(int(d * SR) + 9000)
    for i in range(46): a = int(abs(rng.normal(0, .055)) * SR); g = tink(rng.uniform(2600, 9200), rng.uniform(.02, .16), rng.uniform(.1, .7)); x[a:a + len(g)] += g[:len(x) - a]
    for i in range(20): a = int(abs(rng.normal(0, .035)) * SR); g = tick(rng.uniform(900, 5200), .03, rng.uniform(.3, 1), 3); x[a:a + len(g)] += g[:len(x) - a]
    b = sweep(.16, 240, 70) * env(.16, .001, 7); x[:len(b)] += 1.3 * b; return norm(fade(np.tanh(x * .9), .0004, .05), p)
def creak(d=.5, p=1.0, f0=46, f1=90):
    t = T(d); f = (f0 + (f1 - f0) * (t / d)) * (1 + .18 * np.interp(t, np.linspace(0, d, 14), rng.standard_normal(14))); ph = np.cumsum(f) / SR; x = np.diff(np.floor(ph), prepend=0) * rng.uniform(.5, 1, len(t)); y = 0
    # stick and slip, heard through a thick rope
    for a, b, g in ((380, 620, 1), (900, 1300, .8), (2100, 2900, .35)): y = y + g * bp(x, a, b)
    return norm(fade(y * np.sin(np.pi * t / d) ** .6, .01, .03), p)
def thud(p=1.0, f=95, d=.3): return norm(fade(sweep(d, f * 1.8, f * .6) * env(d, .001, 7) + .35 * lp(noise(d), 700) * env(d, .001, 26), .0005, .03), p)
def paper(d=.4, p=1.0):
    x = np.zeros(int(d * SR) + 6000)
    for i in range(int(38 * d / .4)): a = int(rng.uniform(0, d) * SR); L = rng.uniform(.006, .05); g = hp(noise(L), rng.uniform(1500, 5000)) * env(L, .001, 5) * rng.uniform(.15, 1); x[a:a + len(g)] += g[:len(x) - a]
    return norm(fade(x, .002, .05), p)
def tap(p=1.0, f=1150): d = .07; return norm(fade(sweep(d, f, f * .62) * env(d, .001, 7) + .18 * hp(noise(d), 3000) * env(d, .0005, 40), .0005, .01), p)
def key(p=1.0): d = .05; return norm(tick(rng.uniform(2300, 3600), d, 1, 3) + .7 * wood(rng.uniform(240, 330), d, 1), p)
def shutter(p=1.0):
    x = np.zeros(int(.3 * SR))
    # two curtains and a little motor
    for a, g in ((0, 1), (.062, .8)): c = tick(3100, .03, g, 2) + .7 * wood(620, .03, g); i = int(a * SR); x[i:i + len(c)] += c
    m = bp(noise(.16), 900, 2600) * (.5 + .5 * np.sign(np.sin(2 * np.pi * 74 * T(.16)))) * env(.16, .02, 3); i = int(.09 * SR); x[i:i + len(m)] += .16 * m; return norm(x, p)
def charge(d=.8, p=1.0): t = T(d); return norm(fade(np.sin(2 * np.pi * np.cumsum(3200 + 6200 * (t / d) ** .6) / SR) * (t / d) ** .5, .03, .05), p)
def engine(d=.9, f=96, p=1.0, dop=.13): t = T(d) - d / 2; v = np.tanh(t * 7); ph = 2 * np.pi * np.cumsum(f * (1 - dop * v)) / SR; x = sum(np.sin(ph * k + k * k) / k ** .8 for k in range(1, 26)); x = np.tanh(x * .8) + .25 * bp(noise(d), 700, 3500); x = lp(x, 3800); return norm(fade(x / (1 + (t * 7.5) ** 2), .03, .08), p)
def clink(p=1.0, f=2100):
    x = tink(f, .5, 1, .8); y = tink(f * 1.47, .32, .6, .5); x[:len(y)] += y; w = wood(780, .05, .4); x[:len(w)] += w; return norm(x, p)
def wind(d, p=1.0): x = noise(d); f, t, Z = stft(x, SR, nperseg=2048); k = max(4, int(d * 1.3)); c = np.interp(t, np.linspace(0, d, k), rng.uniform(320, 900, k)); g = np.interp(t, np.linspace(0, d, k), rng.uniform(.35, 1, k)); L = np.log(np.maximum(f, 20))[:, None]; _, y = istft(Z * np.exp(-((L - np.log(c)[None]) / .5) ** 2) * g[None], SR, nperseg=2048); return norm(fade(y[:int(d * SR)], .3, .4), p)
def flap(p=1.0, d=.3): return norm(lp(noise(d), 420) * np.sin(np.pi * np.linspace(0, 1, int(d * SR)) ** .6) ** 2 + .22 * hp(noise(d), 3500) * np.sin(np.pi * np.linspace(0, 1, int(d * SR)) ** .5) ** 3 * rng.uniform(.2, 1, int(d * SR)), p)
def twang(p=1.0): d = .7; t = T(d); f = 150 * np.exp(-t * 2.6) + 60; x = sum(np.sin(2 * np.pi * np.cumsum(f * k) / SR) / k for k in range(1, 9)) * np.exp(-t * 7) * (1 + .6 * np.sin(2 * np.pi * 21 * t)); c = np.zeros(len(x)); k = hp(noise(.03), 1200) * env(.03, .0004, 6); c[:len(k)] = 1.6 * k; return norm(fade(x * .8 + c, .0004, .1), p)
def ir(d=2.6, bright=.5, pre=.018, seed=1):  # a hall that does not exist
    r = np.random.default_rng(seed); n = int(d * SR); out = np.zeros((n, 2)); t = np.arange(n) / SR
    for c in range(2):
        w = r.standard_normal(n); y = np.zeros(n)
        for lo, hi, rt in ((20, 250, 1.0), (250, 1200, 1.0), (1200, 4000, .72), (4000, 11000, .72 * bright)): y += (bp(w, lo, hi) if lo > 20 else lp(w, hi)) * np.exp(-6.9 * t / (d * rt))
        e = np.zeros(n)
        for k in range(14): a = int((pre * .5 + r.uniform(.004, .07)) * SR); e[a] += r.choice([-1, 1]) * np.exp(-a / SR * 18) * 9
        y = np.concatenate([np.zeros(int(pre * SR)), y])[:n]; out[:, c] = y + e
    return out / np.sqrt((out ** 2).sum(0)).mean()
