# The mix. python mix.py [music|all]
import numpy as np, soundfile as sf, os, sys, json, time
from scipy.signal import fftconvolve
from concurrent.futures import ThreadPoolExecutor
import tone as t
from tone import SR
from pedalboard import Pedalboard, Compressor, HighpassFilter, HighShelfFilter, LowShelfFilter, PeakFilter, Limiter, Gain
H = os.path.dirname(os.path.abspath(__file__)); DUR = 60.0; N = int((DUR + .5) * SR); Q = 1 / 6; rng = np.random.default_rng(8)
# stem: gain dB, pan -1..1, width, send to the hall, low cut
MIX = {'box': (3, 0, .5, .30, 160), 'cel': (1, -.25, .5, .34, 180), 'glk': (-9, .28, .4, .34, 400), 'xyl': (-9, .34, .4, .22, 200), 'harp': (-1, -.42, .6, .34, 120), 'tub': (-7, .1, .5, .5, 120),
 'pzv': (5, -.35, .6, .24, 160), 'pzc': (1, .30, .6, .20, 80), 'pzb': (-2, .12, .4, .14, 45), 'vn1': (-2, -.42, .7, .30, 180), 'vn2': (-4, -.18, .7, .30, 160), 'vla': (-4, .20, .7, .28, 110), 'vcl': (-2, .34, .6, .24, 60), 'cbs': (-2, .15, .3, .14, 32), 'slow': (-3, 0, 1, .36, 60), 'trm': (-3, -.1, 1, .30, 140), 'trb': (-1, .2, .5, .22, 34),
 'tpt': (-5, .14, .5, .34, 150), 'hrn': (-3, -.30, .6, .42, 90), 'tbn': (-3, .30, .6, .32, 50), 'tuba': (-3, .10, .3, .22, 30), 'mute': (-4, .1, .4, .3, 180), 'bsn': (1, .12, .4, .20, 55), 'cl': (-4, -.12, .4, .26, 120), 'picc': (-11, -.08, .4, .36, 400),
 'cho': (0, 0, 1, .46, 90), 'ooh': (0, 0, 1, .5, 90), 'timp': (-2, 0, .5, .30, 34), 'taiko': (-1, 0, .6, .26, 34), 'mar': (1, .25, .5, .22, 140), 'vib': (-6, -.2, .6, .3, 160), 'kit': (-4, 0, .8, .26, 40), 'jing': (-11, .2, .7, .2, 2500)}
db = lambda v: 10 ** (v / 20)
def pan2(x, p, w=1.0):
    m, s = x.mean(1), (x[:, 0] - x[:, 1]) / 2 * w; a = (p + 1) * np.pi / 4; return np.stack([m * np.cos(a) * 1.414 + s, m * np.sin(a) * 1.414 - s], 1)
class Bus:
    def __init__(s): s.x = np.zeros((N + 4 * SR, 2)); s.r = np.zeros((N + 4 * SR, 2))
    def put(s, y, at, g=1.0, p=0.0, send=0.0):  # at in seconds
        if y.ndim == 1: a = (p + 1) * np.pi / 4; y = np.stack([y * np.cos(a), y * np.sin(a)], 1) * 1.414
        i = int(round(at * SR));
        if i < 0: y = y[-i:]; i = 0
        k = min(len(y), len(s.x) - i)
        if k <= 0: return
        s.x[i:i + k] += y[:k] * g
        if send: s.r[i:i + k] += y[:k] * g * send
def load(st):
    x, sr = sf.read('%s/snd/stem/%s.wav' % (H, st), always_2d=True); x = x[:N] if len(x) >= N else np.pad(x, ((0, N - len(x)), (0, 0))); g, p, w, snd, cut = MIX[st]; x = t.hp(x, cut); x = pan2(x, p, w) * db(g); return st, x, snd
def drums():
    b = Bus(); K, S_, hh = t.kick(), t.snare(), [t.hat(1, d) for d in (.035, .04, .05)]; sh = [t.shake() for _ in range(5)]; op = t.hat(1, .3); sn = t.smp('perc_snap'); cl = t.smp('drum_cymbal_closed')
    def kick(bar, q, v=1.0): b.put(K, bar + q * Q, .62 * v, 0, .03)
    def snare(bar, q, v=1.0): b.put(S_, bar + q * Q, .42 * v, .02, .16)
    def hats(bar, v=1.0, roll=False):
        for i in range(12):
            a = (1 if i in (0, 6) else .72 if i % 3 == 0 else .42) * v * rng.uniform(.85, 1.1); b.put(hh[i % 3], bar + i * Q / 2 + rng.normal(0, .0012), .085 * a, .3 if i % 2 else -.12, .04)
        if roll:
            for i in range(9): b.put(hh[0], bar + (4 + i * 2 / 9) * Q, .05 + .006 * i, -.3 + i * .07, .04)
    def sub(bar, q, m, d, v=1.0): b.put(t.sub(m, d), bar + q * Q, .21 * v)
    for i, bar in enumerate(range(10, 14)):
        kick(bar, 0); kick(bar, 5, .72); snare(bar, 3); hats(bar, 1, i % 2); sub(bar, 0, [31, 29, 27, 26][i], .8); b.put(op, bar + 5 * Q, .045, .25, .1)
        if i in (1, 3): kick(bar, 1.5, .55)
    for i, bar in enumerate(range(14, 18)): b.put(t.boom(2.6, 96, [33, 30, 28, 30][i]), bar, .40, 0, .10); b.put(t.smp('misc_cineboom'), bar, .16 + .04 * i, 0, .1)
    for i, bar in enumerate(range(18, 22)):
        kick(bar, 0, .24); b.put(sn, bar + 3 * Q, .12, .2, .3); sub(bar, 0, [36, 31, 29, 31][i], .7, .34)
        for k in range(12): b.put(sh[k % 5], bar + k * Q / 2, .028 * (1.5 if k % 6 == 0 else 1 if k % 2 == 0 else .55), .35 - .06 * (k % 3), .05)
    for i, bar in enumerate(range(22, 26)): g = .6 + .13 * i; kick(bar, 0, g); kick(bar, 3, g * .8); sub(bar, 0, 26, .5, .6 + .12 * i); sub(bar, 3, 26, .45, .5 + .1 * i)
    for q in range(3): kick(26, q, 1); snare(26, q, .8)
    b.put(t.boom(3.2, 120, 38), 27, .42, 0, .12)
    for i, bar in enumerate(range(28, 32)):
        kick(bar, 0, .5); kick(bar, 2.5, .3); b.put(sn, bar + 3 * Q, .30, .12, .22); b.put(S_, bar + 3 * Q, .10, 0, .2); sub(bar, 0, [27, 29, 31, 26][i], .4, .5); sub(bar, 2.5, [27, 29, 31, 26][i], .22, .34)
        for k in range(12): b.put(sh[k % 5], bar + k * Q / 2, .036 * (1.5 if k % 6 == 0 else 1 if k % 2 == 0 else .5), -.3 + .05 * (k % 3), .05)
    for i, bar in enumerate(range(32, 35)):
        kick(bar, 0, 1); snare(bar, 0, .9); sub(bar, 0, [24, 26, 31][i], .5, .9)
        for k in range(2, 6): b.put(cl, bar + k * Q, .05, .2, .05)
    for bar in (35, 36): b.put(sn, bar + 3 * Q, .16, -.2, .3)
    for i, bar in enumerate(range(38, 42)):
        for q, v in ((0, 1), (1, .5), (2, .62), (4, .5), (5, .74)): kick(bar, q, v)
        snare(bar, 3); hats(bar, 1.15, True); sub(bar, 0, [31, 29, 27, 26][i], .8)
    for bar, q, v in ((42, 0, .5), (42, 3, .5), (43, 0, .55), (43, 3, .6)): kick(bar, q, v); sub(bar, q, 27 if bar == 42 else 29, .45, .5)
    for i, bar in enumerate(range(47, 54)):
        kick(bar, 0); kick(bar, 5, .72); snare(bar, 3); hats(bar, 1.1, i % 2 == 1); sub(bar, 0, [33, 31, 29, 28, 38 - 12 + 0, 33, 28][i], .85); b.put(op, bar + 5 * Q, .05, .25, .1)
        if i % 2: kick(bar, 1.5, .55)
        if i > 3: kick(bar, 2.5, .5); snare(bar, 5.5, .4)
    b.put(t.boom(3.6, 120, 29), 54, .62, 0, .14)
    for i, nme in enumerate(('drum_tom_hi_hard', 'drum_tom_mid_hard', 'drum_tom_lo_hard')):
        for bar, qs in ((9, (4 + i * .5,)), (13, (4 + i * .5,)), (46, (4 + i * .5,)), (53, (3 + i, 3.5 + i))):
            for q in qs: b.put(t.smp(nme), bar + q * Q, .34, -.4 + .4 * i, .16)
    return b
def ride(x, pts):  # a hand on the fader: [(second, dB)]
    tt = np.arange(len(x)) / SR; g = np.interp(tt, [p[0] for p in pts], [p[1] for p in pts]); return x * (10 ** (g / 20))[:, None]
def music():
    t0 = time.time(); b = Bus()
    with ThreadPoolExecutor(3) as ex: st = list(ex.map(load, MIX))
    for k, x, s in st:
        if k in ('vn1', 'vn2', 'vla', 'tpt', 'cho'): x = t.filt(x, 'low', 15000)
        b.put(x, 0, 1, 0, 0); b.r[:N] += x * s
    return b, {k: x for k, x, _ in st}
def master(x, target=-14.0, ceil=-1.0):
    import pyloudnorm as ln
    x = t.hp(x, 26); y = Pedalboard([Compressor(threshold_db=-15, ratio=1.9, attack_ms=22, release_ms=170), PeakFilter(cutoff_frequency_hz=310, gain_db=-1.6, q=.8), HighShelfFilter(cutoff_frequency_hz=8200, gain_db=1.8)])(x.T.astype(np.float32), SR).T
    m = ln.Meter(SR); g = target - m.integrated_loudness(y)
    for _ in range(4):
        z = Pedalboard([Gain(g), Limiter(threshold_db=ceil - .4, release_ms=90)])(y.T.astype(np.float32), SR).T; e = target - m.integrated_loudness(z); g += e
        if abs(e) < .08: break
    return z, g
HALL = None
def finish(dry, send):
    h = t.ir(2.9, .55); w = np.stack([fftconvolve(send[:, c], h[:, c])[:len(dry)] for c in range(2)], 1); w = t.hp(w, 170); return dry + w * .30
if __name__ == '__main__':
    b, st = music(); d = drums()
    RIDE = [(0, 12), (3.9, 12), (4, 6), (5.9, 7), (6, 12), (7.95, 13), (8.0, 2), (8.90, 0), (8.94, -70), (9.12, -70), (9.16, 6), (9.45, 2), (9.62, 0), (13.98, 0), (14, 2), (17.98, 2), (18.0, 5), (21.95, 6), (22, 1), (26.45, 0), (26.52, -26), (26.95, -40), (27.0, 3), (27.95, 3), (28, 6), (31.9, 6), (32, 3), (34.6, 3), (35, 9), (37.95, 10), (38, 0), (41.98, 0), (42, 5), (43.95, 4), (44, 9), (45.9, 11), (46.4, 6), (46.95, 0), (54, 0), (55.8, 2), (56, 6), (57, 11), (58, 13), (58.62, 13), (58.66, -70), (60.6, -70)]
    DR = [(0, 0), (8.90, 0), (8.94, -70), (9.5, -70), (9.55, 0), (26.45, 0), (26.52, -30), (26.95, -40), (27.0, 0), (60.6, 0)]
    b.x = ride(b.x, RIDE); b.r = ride(b.r, [(p, min(v, 8) if v > -60 else v) for p, v in RIDE]); d.x = ride(d.x, DR); d.r = ride(d.r, DR); np.save(H + '/snd/music.npy', np.stack([b.x, b.r]).astype(np.float32)); np.save(H + '/snd/drums.npy', np.stack([d.x, d.r]).astype(np.float32))
    x = finish(b.x + d.x, b.r + d.r)[:int(DUR * SR)]; z, g = master(x); sf.write(H + '/snd/music.wav', z, SR, subtype='PCM_24'); print('master gain', round(g, 2))
