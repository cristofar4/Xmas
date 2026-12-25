# The score: Shchedryk (Mykola Leontovych, 1916, public domain), arranged for this film. Sixty bars of 3/4, one bar = one second = thirty frames.
import mido, random, subprocess, os, sys
from concurrent.futures import ThreadPoolExecutor
SR = 48000; Q = 1 / 6; HERE = os.path.dirname(os.path.abspath(__file__)); SF = '/usr/share/sounds/sf3/MuseScore_General_Full.sf3'
random.seed(12)
O = [82, 0, 81, 82, 79, 0]; T = [86, 0, 84, 86, 82, 0]
UP = 2; FINALE = 47                      # the last chorus goes up a tone
S = {}                                   # stem -> list of notes; cc[stem] -> automation
INS = {  # name: (bank, program, velocity trim, humanise ms)
 'box': (0, 10, 0, 2), 'cel': (0, 8, 0, 4), 'glk': (0, 9, 0, 3), 'xyl': (0, 13, 0, 3), 'harp': (0, 46, 0, 6), 'tub': (0, 14, 0, 4),
 'pzv': (20, 45, 0, 6), 'pzc': (40, 45, 0, 6), 'pzb': (50, 45, 0, 6),
 'vn1': (20, 48, 0, 7), 'vn2': (25, 48, 0, 8), 'vla': (30, 48, 0, 8), 'vcl': (40, 48, 0, 8), 'cbs': (50, 48, 0, 8), 'slow': (0, 49, 0, 10), 'trm': (0, 44, 0, 8), 'trb': (50, 44, 0, 8),
 'tpt': (0, 56, 0, 5), 'hrn': (0, 60, 0, 7), 'tbn': (0, 57, 0, 6), 'tuba': (0, 58, 0, 6), 'mute': (0, 59, 0, 5), 'bsn': (0, 70, 0, 5), 'cl': (0, 71, 0, 5), 'picc': (0, 72, 0, 4),
 'cho': (0, 52, 0, 12), 'ooh': (0, 53, 0, 12), 'timp': (0, 47, 0, 4), 'taiko': (0, 116, 0, 4), 'hit': (0, 55, 0, 2), 'mar': (0, 12, 0, 4), 'vib': (0, 11, 0, 4)}
CC = {}
def n(st, bar, q, d, m, v):  # stem, bar, quaver, length in quavers, midi note, velocity
    if bar >= FINALE and st != 'taiko': m = m + UP
    S.setdefault(st, []).append((bar + q * Q, d * Q, m, max(1, min(127, int(v)))))
def ch(st, bar, q, d, ms, v):
    for m in ms: n(st, bar, q, d, m, v)
def line(st, bar, notes, v, oct=0, d=1, long=None):
    idx = [i for i, m in enumerate(notes) if m]
    for k, i in enumerate(idx):
        gap = (idx[k + 1] if k + 1 < len(idx) else 6) - i; n(st, bar, i, gap * long if long else d, notes[i] + oct, v * (1 if i == 0 else .86 if i == 4 else .78))
def swell(st, b0, b1, a, z, curve=1.6):  # volume automation, 0..1
    k = 24
    for i in range(k + 1): u = i / k; CC.setdefault(st, []).append((b0 + (b1 - b0) * u, a + (z - a) * u ** curve))
def level(st, b, v): CC.setdefault(st, []).append((b, v))
A_, B_, C_, D_ = [55, 62, 67, 70], [53, 58, 62, 65], [51, 58, 63, 67], [50, 55, 62, 67]; PROG = [A_, B_, C_, D_]; BASS = [43, 41, 39, 38]

# 0-3 the music box in the dark, one note, one bulb
for b in range(4): line('box', b, O, 74 + b * 4, long=1.6)
n('ooh', 2, 0, 12, 55, 30); n('ooh', 2, 3, 9, 62, 26); n('ooh', 3, 0, 6, 67, 30)
# 4-7 this is Norm. Something is awake behind him.
for i, b in enumerate(range(4, 8)):
    line('box', b, O, 84, long=1.4); line('pzv', b, O, 50, oct=-12); r = [55, 53, 51, 50][i]
    n('pzb', b, 0, 2, r - 12, 82); n('pzc', b, 0, 2, r, 74); n('pzc', b, 3, 1, r + 7 if i < 3 else r + 5, 52); n('pzc', b, 4, 1, r + 12, 58)
for k in range(12): n('trm', 6 + k // 6, k % 6, 1.2, 74 + (k + 1) // 2, 34 + 4 * k)      # it stands up, one leg at a time
n('trb', 6, 0, 12, 38, 52); swell('trm', 6, 9, .35, 1); swell('trb', 6, 9, .3, 1)
# 8 wings
ch('trm', 8, 0, 5.4, [62, 69, 74, 78, 81, 86], 108); n('trb', 8, 0, 5.4, 38, 110); n('trb', 8, 0, 5.4, 50, 104)
ch('hrn', 8, 0, 5.4, [50, 57, 62, 66], 104); ch('tbn', 8, 2, 3.4, [38, 45, 50, 54], 104); n('tuba', 8, 2, 3.4, 26, 106); swell('hrn', 8, 8.9, .15, 1, 1.3); swell('tbn', 8.3, 8.9, .2, 1)
for k in range(22): n('timp', 8, k * .25, .3, 38, 40 + k * 3.6)
for i, m in enumerate([62, 66, 69, 72, 74, 78, 81, 84, 86, 90, 93, 96]): n('harp', 8, 2.4 + i * .25, 2, m, 60 + i * 4)
# 9 ow. nothing at all, then two hits to throw us in
level('trm', 9, .8); level('trb', 9, .8); level('hrn', 9, .9); level('tbn', 9, .9)
n('mute', 9, 1, 1.6, 70, 58); n('mute', 9, 2.6, 1.8, 69, 50)

def tutti(b, i, top, v=108, chop=True, high=True):  # one bar of everybody
    P, r = PROG[i % 4], BASS[i % 4]
    line('vn1', b, top, v); line('vn2', b, top, v - 6, oct=-12); line('tpt', b, top, v - 4, oct=-12, d=.9)
    if high: line('picc', b, top, v - 24, oct=0); line('glk', b, top, v - 14, oct=0)
    line('xyl', b, O, v - 26); line('vla', b, O, v - 8, oct=-12)
    for k in range(6): n('vcl', b, k, .85, r + 12 if k not in (3,) else r + 19, v - (0 if k in (0, 3) else 16)); n('cbs', b, k, .85, r, v - (0 if k in (0, 3) else 14))
    ch('hrn', b, 0, 5.6, [P[1], P[2], P[3]], v - 12); ch('tbn', b, 0, 2.7, [r, r + 7, r + 12], v - 6); ch('tbn', b, 3, 2.6, [r, r + 7, r + 12], v - 8); n('tuba', b, 0, 2.8, r - 12, v - 4); n('tuba', b, 3, 2.6, r - 12, v - 8)
    ch('cho', b, 0, 6, [P[0], P[1], P[2], P[3], P[3] + 4 if i == 0 else P[3] + 5 if i == 1 else P[3] + 3], v - 4)
    n('timp', b, 0, 1, r, v - 4); n('timp', b, 5, 1, r, v - 22); n('taiko', b, 0, 1, 48, v); n('taiko', b, 3, 1, 55, v - 10); n('taiko', b, 5, 1, 48, v - 20); n('taiko', b, 5.5, 1, 52, v - 28)
# 10-13 the drop
for i in range(4): tutti(10 + i, i, T)
ch('tub', 10, 0, 6, [67, 79], 96); ch('tub', 12, 0, 6, [63, 75], 90)
# 14-17 the fog: one enormous thing a bar
for i, (r, c) in enumerate([(31, [43, 50, 55, 58, 62]), (27, [39, 46, 55, 58, 63]), (24, [36, 48, 55, 63, 67]), (26, [38, 50, 57, 62, 66])]):
    b = 14 + i; v = 112 + i * 3
    n('tuba', b, 0, 4.6, r, v); n('cbs', b, 0, 5, r + 12, v); n('cbs', b, 0, 5, r, v); ch('tbn', b, 0, 4.2, [r + 12, r + 19], v); ch('hrn', b, 0, 4, [r + 24, r + 31], v - 14); n('timp', b, 0, 2, r + 12, v); n('taiko', b, 0, 2, 41, 124); n('taiko', b, .16, 2, 36, 116)
    ch('cho', b, .5, 5.4, c, 82 + i * 6); n('box', b, 4 if i % 2 else 3, 3, [82, 79, 75, 78][i], 62); n('box', b, 5, 3, [81, 82, 79, 81][i], 50)
    n('trb', b, 1, 5, r + 12, 60)
# 18-21 the rooftops: every lit window is a note
ROOF = [([91, 0, 91, 89, 87, 0], 48, [60, 63, 67, 72, 75, 79]), ([86, 0, 86, 84, 82, 0], 43, [55, 62, 67, 70, 74, 79]), ([84, 0, 84, 86, 84, 0], 41, [53, 60, 65, 69, 72, 77]), ([79, 0, 79, 81, 82, 0], 43, [55, 62, 67, 70, 74, 79])]
for i, (m, r, h) in enumerate(ROOF):
    b = 18 + i; line('cel', b, m, 104, long=1.3); line('glk', b, m, 60); line('box', b, m, 66, oct=-12, long=1.3)
    for k, x in enumerate(h): n('harp', b, k, 3, x, 66 - 3 * (k % 3))
    n('pzb', b, 0, 2, r, 92); n('pzc', b, 0, 2, r + 12, 80); n('pzc', b, 3, 1, r + 19, 60); n('pzv', b, 4, 1, h[4], 56); n('pzv', b, 5, 1, h[3], 48); n('slow', b, 0, 6.2, h[2], 42); n('slow', b, 0, 6.2, h[3], 38)
# 22-26 pull. The scale climbs, everything leans back.
for i, tri in enumerate([[74, 76, 78], [79, 81, 82], [84, 82, 81], [79, 78, 81]]):
    b = 22 + i; v = 82 + i * 10
    for k, m in enumerate(tri):
        q = k * 2; n('vn1', b, q, 1.5, m, v); n('vn2', b, q, 1.5, m - 12, v); n('vla', b, q, 1.5, m - 12, v); n('vcl', b, q, 1.5, m - 24, v); n('hrn', b, q, 1.5, m - 12, v - 6); n('tbn', b, q, 1.4, m - 24, v - 2)
        if i > 1: n('tpt', b, q, 1.4, m, v - 4); n('picc', b, q, 1.4, m + 12, v - 16)
    for k in range(6): n('cbs', b, k, .8, 38, v - (2 if k % 3 == 0 else 14)); n('vcl', b, k + .5, .4, 50, v - 20)
    n('timp', b, 0, 1, 38, v + 6); n('timp', b, 3, 1, 38, v - 6); n('taiko', b, 0, 1, 43, v + 14); n('taiko', b, 3, 1, 48, v + 4)
    if i > 1: n('taiko', b, 1.5, 1, 50, v - 6); n('taiko', b, 4.5, 1, 52, v - 2); n('taiko', b, 5, 1, 52, v)
    ch('cho', b, 0, 2, [50, 57, 62, 66], v - 4); ch('cho', b, 3, 2, [50, 57, 62, 66], v - 8)
for k in range(6):
    if k < 3: n('vn1', 26, k, .9, [84, 86, 87][k], 118); n('vn2', 26, k, .9, [78, 81, 84][k], 114); n('tpt', 26, k, .8, [78, 81, 84][k], 112); n('tbn', 26, k, .8, [50, 54, 57][k], 112); n('taiko', 26, k, .6, 48 + 2 * k, 118); n('timp', 26, k, .6, 38, 110)
ch('trm', 25, 3, 5.8, [74, 78, 81, 84, 90], 112); swell('trm', 25.4, 26.5, .25, 1)
# 27 the glitter
ch('slow', 27, 0, 6.6, [43, 55, 59, 62, 67, 71, 74], 92); ch('cho', 27, 0, 6.4, [55, 59, 62, 67, 71, 74], 88); ch('tub', 27, 0, 7, [67, 79], 84); level('trm', 27, .8)
for i, m in enumerate([55, 59, 62, 67, 71, 74, 79, 83, 86, 91, 95, 98]): n('harp', 27, i * .34, 4, m, 88 - i * 2)
for i, m in enumerate([91, 95, 98, 103, 98, 95, 91, 86]): n('cel', 27, 1 + i * .5, 2, m, 78 - i * 4); n('glk', 27, 1.02 + i * .5, 2, m, 52 - i * 3)
# 28-31 wrap one. Light on its feet.
for i, (r, c) in enumerate([(39, [63, 67, 70]), (41, [65, 69, 72]), (43, [62, 67, 70]), (38, [62, 66, 69])]):
    b = 28 + i; line('pzv', b, O if i < 3 else [81, 0, 78, 81, 84, 0], 88, d=1); line('mar', b, O if i < 3 else [81, 0, 78, 81, 84, 0], 70, oct=-12); n('pzb', b, 0, 2, r, 104); n('pzc', b, 0, 2, r + 12, 90); n('pzb', b, 2.5, 1, r, 70); n('pzc', b, 4, 1, r + 7, 76)
    for q in (1, 3, 5): ch('pzc', b, q, .8, c, 54)
    ch('vib', b, 3, 3, c, 46); n('cl', b, 0, 2.6, c[1], 60); n('cl', b, 3, 2.6, c[2], 56)
    if i > 1: line('cel', b, O if i < 3 else [81, 0, 78, 81, 84, 0], 74, oct=12)
# 32-34 say freeze. Three flashes.
for i, c in enumerate([[36, 48, 55, 60, 63, 67, 72, 75], [38, 50, 57, 60, 66, 69, 74, 78], [31, 43, 55, 62, 67, 70, 79, 82]]):
    b = 32 + i; lo = [x for x in c if x < 52]; hi = [x for x in c if x >= 52]
    for st, ms, v in (('cbs', lo, 118), ('vcl', lo, 116), ('tbn', [x for x in c if 40 < x < 64], 118), ('hrn', [x for x in hi if x < 72], 112), ('vn1', hi, 118), ('vla', hi, 110), ('tpt', [x for x in hi if x > 62], 112), ('timp', lo[-1:], 120), ('xyl', hi[-2:], 108)): ch(st, b, 0, .7, ms, v)
    ch('trm', b, 1.5, 4.2, hi[-3:], 58); n('pzc', b, 3, 1, lo[-1] + 12, 62); n('pzc', b, 4, 1, lo[-1] + 19, 58); n('pzc', b, 5, 1, lo[-1] + 24, 66)
level('trm', 32, .7)
# 35-37 who are you? The tune, three octaves down, on tiptoe
line('bsn', 35, O, 104, oct=-36, d=.7); line('pzb', 35, O, 86, oct=-36); line('bsn', 36, O, 106, oct=-36, d=.7); line('pzb', 36, O, 88, oct=-36); line('cl', 36, O, 74, oct=-24, d=.7); line('pzc', 36, O, 70, oct=-24)
n('pzv', 35, 5, 1, 74, 50); n('pzv', 36, 1, 1, 74, 54); n('pzv', 36, 5, 1, 78, 58); n('bsn', 37, 0, 2.4, 38, 100); n('pzb', 37, 0, 1, 38, 92); n('trm', 37, 0, 2.8, 74, 62); n('trm', 37, 0, 2.8, 78, 58)
ch('glk', 37, 0, 5, [91, 98], 108); ch('cel', 37, 0, 5, [79, 86, 91], 92)
# 38-41 the race
for i in range(4):
    b = 38 + i; tutti(b, i, T if i < 3 else [86, 0, 84, 86, 91, 0], 112)
    for k in range(12): n('vn2', b, k * .5, .42, PROG[i][3] + (12 if k % 2 else 0), 92 - 8 * (k % 3 > 0)); n('vla', b, k * .5, .42, PROG[i][2] + (7 if k % 4 == 3 else 0), 88)
# 42-43 together: four mugs, four clinks, the chord fills up
for (b, q, c, v) in [(42, 0, [39, 51, 58], 74), (42, 3, [39, 51, 58, 63, 67], 82), (43, 0, [41, 53, 60, 65, 69], 90), (43, 3, [41, 53, 60, 65, 69, 72, 77], 100)]:
    ch('cho', b, q, 3.05, c[1:], v + 4); ch('slow', b, q, 3.05, c, v); ch('hrn', b, q, 2.9, c[1:4], v - 16); ch('harp', b, q, 3, [x + 12 for x in c[1:]], v - 10); n('pzb', b, q, 2, c[0], v + 6)
line('cel', 42, O, 74); line('cel', 43, [84, 0, 82, 84, 81, 0], 78)
# 44-46 the box runs down
for i, c in enumerate([[51, 58, 62, 67], [48, 58, 63, 67], [50, 57, 60, 66]]): ch('ooh', 44 + i, 0, 6.3, c, 44); ch('slow', 44 + i, 0, 6.3, c, 36)
line('box', 44, O, 82, long=2); line('box', 45, [86, 0, 84, 86, 82, 0], 74, long=2, oct=-12); n('box', 46, 0, 4, 81, 66); n('box', 46, 2.2, 4, 78, 54)
ch('trm', 46, 2.5, 3.5, [74, 78, 81, 84], 100); swell('trm', 46.4, 47, .06, 1, 2.2); swell('hrn', 46.5, 47, .1, 1); ch('hrn', 46, 3, 2.9, [50, 57, 60, 66], 104)
for k in range(12): n('timp', 46, 3 + k * .25, .3, 38, 40 + 6 * k)
# 47-53 everyone, a tone higher
for i in range(4): tutti(47 + i, i, T, 116)
TOP = [([91, 0, 91, 89, 87, 0], [48, 55, 60, 63], 36), ([86, 0, 86, 84, 82, 0], [43, 55, 62, 67], 43), ([78, 0, 81, 0, 84, 0], [50, 57, 60, 66], 38)]
for i, (m, c, r) in enumerate(TOP):
    b = 51 + i; v = 118
    for st, o, w in (('vn1', 0, 0), ('vn2', -12, 4), ('tpt', -12, 2), ('picc', 0, 20), ('glk', 0, 12), ('hrn', -24, 6)): line(st, b, m, v - w, oct=o, d=.95 if i < 2 else 1.8)
    line('xyl', b, O if i < 2 else [78, 78, 81, 81, 84, 84], v - 24); ch('cho', b, 0, 6.05, [x + 12 for x in c], v - 2); ch('tbn', b, 0, 2.8, [r + 12, r + 19], v - 4); ch('tbn', b, 3, 2.8, [r + 12, r + 19], v - 6); n('tuba', b, 0, 5.8, r - 12 if r > 38 else r, v)
    for k in range(6): n('cbs', b, k, .85, r, v - (0 if k in (0, 3) else 12)); n('vcl', b, k, .85, r + 12, v - 10); n('vla', b, k, .85, c[3], v - 12)
    n('timp', b, 0, 1, r + (12 if r < 38 else 0), v); n('timp', b, 3, 1, r + (12 if r < 38 else 0), v - 10); n('taiko', b, 0, 1, 48, v); n('taiko', b, 3, 1, 52, v - 6); n('taiko', b, 5, 1, 50, v - 14)
ch('tub', 47, 0, 6, [67, 79], 108); ch('tub', 49, 0, 6, [63, 75], 104); ch('tub', 51, 0, 6, [72, 84], 104); ch('tub', 52, 0, 6, [67, 79], 104); ch('tub', 53, 0, 6, [62, 74], 104)
for k in range(24): n('timp', 53, k * .25, .3, 38, 70 + 2 * k)
# 54-57 the end card opens up
ch('slow', 54, 0, 12.4, [39, 51, 58, 62, 67, 70, 74, 79], 100); ch('cho', 54, 0, 12.4, [51, 58, 62, 67, 70, 74], 104); ch('tub', 54, 0, 10, [63, 75, 79], 104); n('timp', 54, 0, 4, 39, 118); n('cbs', 54, 0, 3, 39, 118); n('taiko', 54, 0, 3, 41, 122); ch('hrn', 54, 0, 8, [58, 62, 67], 92); swell('hrn', 54, 55.6, 1, .3, 1)
for i, m in enumerate([51, 58, 62, 67, 70, 74, 79, 82, 86, 91, 94, 98]): n('harp', 54, i * .4, 5, m, 92 - i * 2)
ch('slow', 56, 0, 12, [43, 50, 57, 62, 67, 70], 74); ch('cho', 56, 0, 11, [55, 62, 67, 70], 66); swell('slow', 56, 58, 1, .0, .8); swell('cho', 56, 57.9, 1, .0, .8)
for b in (55, 56, 57): line('cel', b, O, 78 - 8 * (b - 55)); line('box', b, O, 80, long=1.6)
# 58 the last four notes. The last one never comes.
n('box', 58, 0, 3, 82, 84); n('box', 58, 2, 2, 81, 72); n('box', 58, 3, 3, 82, 76)

# ---- the back row: concert drums, cymbals, sleigh bells (drum channel, never transposed)
INS.update({'kit': (128, 48, 0, 3), 'jing': (128, 0, 0, 5)})
def k_(b, q, m, v, d=1): S.setdefault('kit', []).append((b + q * Q, d * Q, m, max(1, min(127, int(v)))))
def j_(b, q, v): S.setdefault('jing', []).append((b + q * Q, .9 * Q, 83, max(1, min(127, int(v)))))
for b in (10, 14, 27, 32, 33, 34, 38, 47, 51, 54): k_(b, 0, 57, 124, 12); k_(b, 0, 36, 120, 4)
for b in (12, 15, 16, 17, 40, 49, 53): k_(b, 0, 49, 104, 10); k_(b, 0, 35, 118, 4)
for b in list(range(10, 14)) + list(range(38, 42)) + list(range(47, 54)): k_(b, 3, 38, 104); k_(b, 4.5, 38, 40)
for i in range(48): k_(24 + i / 24, 0, 38, 26 + i * 1.9, .3)                       # the roll while he pulls
for q in (0, 1, 2): k_(26, q, 38, 118); k_(26, q, 36, 118)
for i in range(18): k_(8, 2.4 + i * .17, 38, 14 + i * 3.4, .2)
for q, v in ((4, 96), (4.5, 88), (5, 110), (5.5, 118)): k_(9, q, 38, v); k_(41, q, 38, v); k_(46, q, 38, v - 6)
for q in (3, 3.5, 4, 4.33, 4.66, 5, 5.25, 5.5, 5.75): k_(53, q, 38, 84 + q * 6); k_(13, q, 38, 60 + q * 8) if q > 3.9 else None
for b in list(range(28, 32)) + [42, 43]:
    for q in range(6): j_(b, q, 74 if q in (0, 3) else 48)
for b in range(47, 54):
    for q in range(6): j_(b, q, 96 if q in (0, 3) else 66)
for q in range(12): j_(27, q * .5, 78 - q * 4)
for q in range(14): j_(54, q * .5, 96 - q * 6)

def write(st):
    bk, pr, trim, hum = INS[st]; mid = mido.MidiFile(ticks_per_beat=960); tr = mido.MidiTrack(); mid.tracks.append(tr); TPS = 960 * 2  # 120 bpm: 1920 ticks a second
    ch_ = 9 if bk == 128 else 0
    ev = [(0, 0, mido.Message('control_change', control=0, value=0 if bk == 128 else bk)), (0, 1, mido.Message('program_change', program=pr)), (0, 2, mido.Message('control_change', control=11, value=int(127 * (CC.get(st, [(0, 1)])[0][1] if CC.get(st) and CC[st][0][0] == 0 else 1)))), (0, 2, mido.Message('control_change', control=7, value=108))]
    for t, v in CC.get(st, []): ev.append((int(t * TPS), 3, mido.Message('control_change', control=11, value=int(127 * max(0, min(1, v))))))
    if CC.get(st):  # after a swell the player goes back to normal
        pass
    for t, d, m, v in S.get(st, []):
        a = max(0, t + (random.gauss(0, hum) if t > .01 else 0) / 1000); vv = max(1, min(127, int(v + trim + random.gauss(0, 2.5)))); ev.append((int(a * TPS), 5, mido.Message('note_on', note=int(m), velocity=vv))); ev.append((int((a + d) * TPS) - 1, 4, mido.Message('note_off', note=int(m), velocity=0)))
    ev.sort(key=lambda e: (e[0], e[1])); last = 0
    for t, _, msg in ev: tr.append(msg.copy(time=max(0, t - last), channel=ch_)); last = max(last, t)
    p = '%s/snd/mid/%s.mid' % (HERE, st); mid.save(p); w = '%s/snd/stem/%s.wav' % (HERE, st)
    subprocess.run(['fluidsynth', '-ni', '-g', '0.45', '-r', str(SR), '-R', '0', '-C', '0', '-o', 'synth.polyphony=512', '-O', 'float', '-T', 'wav', '-F', w, SF, p], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); return st
if __name__ == '__main__':
    only = sys.argv[1:]; sts = [s for s in S if not only or s in only]
    with ThreadPoolExecutor(3) as ex: print(' '.join(ex.map(write, sts)))
