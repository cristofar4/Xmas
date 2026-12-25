# music + drums + effects -> snd/film.wav at -14 LUFS, true peak -1 dB
import numpy as np, soundfile as sf, sys
from scipy.signal import resample_poly, butter, sosfilt
from scipy.ndimage import minimum_filter1d
import pyloudnorm as ln
from mix import finish, master, H, SR, DUR
def tp(x): return max(np.abs(resample_poly(x[:, c], 4, 1)).max() for c in range(2))
def true_limit(x, ceil=-1.05):  # looks at the wave between the samples, then turns the volume down just there
    c = 10 ** (ceil / 20); up = np.stack([np.abs(resample_poly(x[:, k], 4, 1)) for k in range(2)]).max(0); up = up[:len(x) * 4].reshape(-1, 4).max(1); up = np.maximum(up, np.maximum(np.roll(up, 1), np.roll(up, -1))); g = np.minimum(1, c / np.maximum(up, 1e-9)); L = 96; g = minimum_filter1d(g, 2 * L + 1); w = np.hanning(2 * L + 1); w /= w.sum(); g = np.convolve(np.pad(g, L, mode='edge'), w, 'valid')
    return x * g[:, None], 20 * np.log10(g.min())
if __name__ == '__main__':
    m, d, s = (np.load(H + '/snd/' + k + '.npy').astype(float) for k in ('music', 'drums', 'sfx')); n = min(m.shape[1], d.shape[1], s.shape[1]); m, d, s = m[:, :n], d[:, :n], s[:, :n]
    G = float(sys.argv[1]) if len(sys.argv) > 1 else 0.; s = s * 10 ** (G / 20)
    # the band leans back a touch whenever an effect speaks
    e = np.abs(s[0]).max(1); k = np.exp(-1 / (SR * .09)); b, a = [1 - k], [1, -k]; from scipy.signal import lfilter; env = lfilter(b, a, e); duck = 1 / (1 + 1.6 * np.clip(env - .02, 0, .35)); m = m * duck[None, :, None]
    x = finish(m[0] + d[0] + s[0], m[1] + d[1] + s[1])[:int(DUR * SR)]
    i0 = int(1799.2 / 30 * SR); x[i0:] *= np.linspace(1, 0, len(x) - i0)[:, None]
    z, g = master(x); z, r = true_limit(z); M = ln.Meter(SR); g2 = -14 - M.integrated_loudness(z); z, r2 = true_limit(z * 10 ** (min(g2, .6) / 20)); sf.write(H + '/snd/film.wav', z, SR, subtype='PCM_24')
    print('loudness', round(M.integrated_loudness(z), 2), 'LUFS; true peak', round(20 * np.log10(tp(z)), 2), 'dB; most the limiter took', round(min(r, r2), 1), 'dB')
